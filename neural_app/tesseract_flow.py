"""Bounded, source-preserving projections of the three cube streams."""
import collections
import hashlib
import json
import threading
import time

from .logic_cube import transform


WINDOW_BITS = 256
PHASES = (0, .15, .4, .7, 1)
LABELS = {'G': 'good', 'E': 'evil', '?': 'unknown'}


def _channel(ident, source):
    return {'id': ident, 'source': source, 'input_digest': bytes(32),
            'inputs': 0, 'lines': collections.deque(maxlen=40), 'latest': {},
            'published': None, 'manual_bits': ''}


def _project(bits, labels):
    if not bits:
        return '', '', [], None
    result = transform(bits, labels)
    mask, output = result['mask'], result['output_bits']
    phases = []
    for fraction in PHASES:
        covered = round(len(bits) * fraction)
        phase_bits = output[:covered] + bits[covered:]
        phases.append({'logic_fraction': fraction, 'covered': covered,
                       'bits': phase_bits, 'ones': phase_bits.count('1'),
                       'flips': mask[:covered].count('1')})
    return output, mask, phases, {k: result[k] for k in ('holds', 'flips', 'unresolved', 'roundtrip')}


class TesseractFlow:
    def __init__(self, runtime, bus, omni, start=True):
        self.runtime, self.bus, self.omni = runtime, bus, omni
        self.lock = threading.RLock()
        self.step_lock = threading.Lock()
        self.halt = threading.Event()
        self.sequence = self.received = 0
        self.last_error = self.last_input = None
        self.channels = [_channel('1', 'App-state cube'), _channel('2', 'Stochastic cube'),
                         _channel('3', 'Omni spectrum cube')]
        self.combined = _channel('combined', 'Combined three tesseract windows')
        if start:
            threading.Thread(target=self.loop, daemon=True, name='tesseract-flow').start()

    def observe(self, event):
        origin = event.get('origin')
        payload = event.get('payload')
        payload = payload if isinstance(payload, dict) else {}
        if origin == 'tesseract-flow' or (origin == 'flow-backbone' and
                                          payload.get('source_origin') == 'tesseract-flow'):
            return
        target = event.get('target', 'all')
        requested = payload.get('tesseract_channel', 'all')
        if target not in ('all', 'tesseract', 'tesseract-1', 'tesseract-2',
                          'tesseract-3', 'tesseract-combined'):
            return
        if requested not in ('all', 'combined', '1', '2', '3'):
            return
        raw = json.dumps(event, sort_keys=True, default=str, separators=(',', ':')).encode()
        with self.lock:
            self.received += 1
            self.last_input = {key: event.get(key) for key in ('sequence', 'origin', 'time')}
            addressed = [c for c in self.channels
                         if requested in ('all', 'combined', c['id'])
                         and target in ('all', 'tesseract', 'tesseract-combined', 'tesseract-'+c['id'])]
            for c in [*addressed, self.combined]:
                c['input_digest'] = hashlib.sha256(c['input_digest'] + raw).digest()
                c['inputs'] += 1
                if origin == 'tesseract-user' and isinstance(payload.get('text'), str):
                    raw_input = payload['text'].encode('utf-8')[:WINDOW_BITS // 8]
                    c['manual_bits'] = ''.join(f'{byte:08b}' for byte in raw_input)

    def _sources(self):
        cube = self.runtime.logic_cube().view()
        circuit = cube.get('stochastic') or {}
        omni = self.omni.view().get('latest') or {}
        state_bits = cube.get('state_bits') or ''
        stochastic = circuit.get('input_bits') or circuit.get('output_bits') or ''
        codes = circuit.get('label_codes') or ''
        if not circuit.get('input_bits'):
            codes = ''  # Older circuit exports may contain already transformed bits.
        omni_bits = omni.get('bits') or ''
        return [(state_bits, ''), (stochastic, codes), (omni_bits, '')]

    def _snapshot(self, channel, bits, codes, source_size, missing=()):
        labels = [LABELS.get(code, 'unknown') for code in codes[:len(bits)]]
        labels.extend(['unknown'] * (len(bits) - len(labels)))
        output, mask, spectrum, assessment = _project(bits, labels)
        digest = hashlib.sha256(bits.encode()).hexdigest()
        text = ' '.join(f'{int(output[i:i+8], 2):02X}' for i in range(0, len(output), 8))
        signature = (digest, mask, source_size, tuple(missing))
        if channel['latest'].get('signature') != signature:
            row = {'cycle': self.sequence, 'time': time.time(), 'source': channel['source'],
                   'source_bits': source_size, 'window_bits': len(bits), 'source_sha256': digest,
                   'source_available': bool(bits) and not missing, 'missing_sources': list(missing),
                   'input_bits': bits, 'bits': output, 'mask': mask, 'text': text,
                   'spectrum': spectrum, 'assessment': assessment, 'signature': signature,
                   'provenance': 'derived-cube-byte-projection'}
            channel['latest'] = row
            if output:
                channel['lines'].append({'cycle': self.sequence, 'text': text})
        row = channel['latest']
        row['received'] = channel['inputs']
        row['manual_bits'] = channel['manual_bits']
        row['input_sha256'] = channel['input_digest'].hex() if channel['inputs'] else None
        return row

    def step(self):
        with self.step_lock:
            sources = self._sources()
            with self.lock:
                self.sequence += 1
                windows = [(bits[:WINDOW_BITS], codes[:WINDOW_BITS]) for bits, codes in sources]
                rows = [(c, self._snapshot(c, bits, codes, len(source[0])))
                        for c, (bits, codes), source in zip(self.channels, windows, sources)]
                missing = [c['source'] for c, row in rows if not row['source_available']]
                combined_bits = ''.join(bits for bits, _ in windows)
                combined_codes = ''.join(codes.ljust(len(bits), '?') for bits, codes in windows)
                rows.append((self.combined, self._snapshot(
                    self.combined, combined_bits, combined_codes, sum(len(s[0]) for s in sources), missing)))
            for channel, row in rows:
                if not row['bits'] or channel['published'] == row['signature']:
                    continue
                receipt = self.bus.publish({'target': 'all', 'kind': 'stage-output',
                    'origin': 'tesseract-flow', 'payload': {
                        'tesseract_channel': channel['id'], 'cycle': row['cycle'],
                        'source_sha256': row['source_sha256'], 'source_available': row['source_available'],
                        'bits': row['bits'], 'labels': ['unknown'] * len(row['bits']), 'text': row['text'],
                        'provenance': row['provenance'], 'stochastic': False,
                        'filter': 'Upstream working-bit decisions already applied. Hold this output for review.'}})
                with self.lock:
                    channel['published'] = row['signature']
                    row['bus_receipt'] = receipt['event']['sequence']

    def loop(self):
        while not self.halt.is_set():
            try:
                self.step()
                self.last_error = None
            except Exception as error:
                self.last_error = type(error).__name__ + ': ' + str(error)[:180]
            self.halt.wait(2)

    def view(self):
        def snapshot(c):
            latest = {k: v for k, v in c['latest'].items() if k != 'signature'}
            return {'id': c['id'], 'source': c['source'], 'latest': latest, 'lines': list(c['lines'])}

        with self.lock:
            return {'sequence': self.sequence, 'received': self.received,
                    'last_input': self.last_input, 'error': self.last_error,
                    'channels': [snapshot(c) for c in self.channels], 'combined': snapshot(self.combined),
                    'scope': 'Bounded exact cube windows and declared hold/flip projections. Bus input provenance is recorded separately.'}

    def close(self):
        self.halt.set()

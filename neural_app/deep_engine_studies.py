"""Recurring, bounded studies of original engines on the coordinator worker."""
import json
import time
from threading import Lock

INTERVAL = 10
STATIONS = {
    'postscarcity': ('Postscarcity Observatory', 'postscarcity-forecast',
                    'Compare the preserved forecast with its simulation rule reference.'),
    'inference-lab': ('Inference Lab', 'desktop-java-41-0',
                      'Rotate a cube through the original Java screen projection.'),
    'core-logic': ('Core Logic Flux', 'core-dynamics',
                   'Trace the original feedback engine through changing signals.'),
    'knowledge-backbone': ('Knowledge Backbone', 'backbone-worker',
                           'Map attributed study notes to themes and retain the passage references.'),
    'flux-bus': ('Flux Bus', 'flux',
                 'Watch bit 10 flip in both registers and check every neighboring bit.'),
    'inference-observatory': ('Inference Observatory', 'inference-observatory-intent',
                              'Exercise the original intent screen with different exploitation and uplift inputs.'),
}
CASES = ('Baseline', 'Changed conditions', 'Boundary case', 'Counterexample')
CUBE = [[x, y, z] for x in (-75, 75) for y in (-75, 75) for z in (-75, 75)]


def operands(station, case):
    if station == 'postscarcity':
        return dict(access=24 + case * 16, comfort=36 + case * 13, transition=15 + case * 17,
                    automation=48 + case * 11, valve=case != 2, gate=case < 2)
    if station == 'inference-lab':
        return dict(points=CUBE, rx=0.18 + case * 0.24, ry=0.4 + case * 0.22, center=[180, 125])
    if station == 'core-logic':
        signals = ([0, .4, .8, 1, .5, 0, -.4, -.8, -1, -.5, 0],
                   [1, -1] * 5, [1] * 5 + [-1] * 6, [0] * 4 + [.25, -.25] * 3)[case]
        return {'signals': signals}
    if station == 'knowledge-backbone':
        notes = [
            ('Provision', 'Food security and access to shared resources protect human dignity through compassion and cooperation.'),
            ('Evidence', 'Verify the source and keep uncertainty visible in a claim. Honesty belongs in the evidence record.'),
            ('Stewardship', 'Conserve energy and reduce waste through repair and reuse. Stewardship includes sustainability.'),
            ('Learning', 'Test a proposed correction and keep a record of the evidence. Learning depends on humility.'),
            ('Handoff', 'A food handoff is complete when the receiving party confirms receipt. Cooperation includes mutual accountability.'),
        ]
        return {'passages': [
            dict(id=f'study-{index}', title=title, author='Neural App study fixtures',
                 reference=f'Study note {index + 1}', source='Local study set', text=note, kind='user-note')
            for index, (title, note) in enumerate(notes[:case + 2])
        ]}
    if station == 'flux-bus':
        return {'ice': [int(bit) for bit in ('01010101010101', '00000000000000',
                                            '11111111111111', '00000000001000')[case]],
                'fire': [int(bit) for bit in ('10101010101010', '11111111111111',
                                             '00000000000000', '11111111110111')[case]],
                'return_registers': True}
    return dict(intent='profit_over_life' if case == 3 else 'Review a shared provision proposal',
                exploitation_index=.35 if case == 1 else 0, human_uplift_index=[.85, .85, 0, .95][case],
                resource_efficiency=[.62, .74, 0, .95][case])


def normalized(output):
    return {key: value for key, value in output.items() if key not in ('latency_ms', 'activations')}


class DeepEngineStudies:
    def __init__(self, coordinator):
        self.coordinator = coordinator
        self.path = coordinator.runtime.data / 'deep-engine-studies.json'
        self.lock = Lock()
        self.run_lock = Lock()
        self.cursor = 0
        self.running = None
        self.error = None
        self.rows = {}
        try:
            saved = json.loads(self.path.read_text(encoding='utf-8'))
            if isinstance(saved, dict):
                self.rows = {key: row for key, row in saved.items()
                             if key in STATIONS and isinstance(row, dict)}
        except (OSError, ValueError):
            pass

    def verified_examples(self, route):
        with self.lock:
            return [example for station, (_, task, _) in STATIONS.items() if task == route
                    for example in self.rows.get(station, {}).get('evidence', {}).values()]

    def snapshot(self):
        with self.lock:
            return {'enabled': self.coordinator.enabled, 'interval': INTERVAL, 'model_calls': 0,
                    'running': self.running, 'scheduler_error': self.error, 'stations': [
                        {'id': key, 'title': title, 'route': route, 'description': description,
                         **self.rows.get(key, {})}
                        for key, (title, route, description) in STATIONS.items()]}

    def tick(self):
        station = tuple(STATIONS)[self.cursor]
        if self.run_lock.acquire(blocking=False):
            try:
                self.run_locked(station)
                self.cursor = (self.cursor + 1) % len(STATIONS)
                self.error = None
            except Exception as error:
                self.error = str(error)[:240]
                self.cursor = (self.cursor + 1) % len(STATIONS)
            finally:
                self.run_lock.release()

    def run(self, station):
        if not isinstance(station, str) or station not in STATIONS:
            raise ValueError('Choose a listed study station.')
        if not self.run_lock.acquire(blocking=False):
            raise ValueError('A study is already running. Try again shortly.')
        try:
            self.run_locked(station)
        finally:
            self.run_lock.release()
        return self.snapshot()

    def run_locked(self, station):
        if not self.coordinator.enabled or self.coordinator.stop.is_set():
            raise ValueError('Start the Tesseract Processing Core to run studies.')
        title, route, description = STATIONS[station]
        with self.lock:
            previous = self.rows.get(station, {})
            attempt = previous.get('attempts', 0)
            case = attempt % len(CASES)
            self.running = station
        try:
            inputs = operands(station, case)
            result = self.coordinator.processing.run_original_tasks({route: inputs})['results'][0]
            verified = result['verified'] is True
            evidence = dict(previous.get('evidence', {}))
            example = {'scenario': CASES[case], 'inputs': inputs,
                       'result': normalized(result['output'])} if verified else None
            new_example = verified and evidence.get(str(case)) != example
            receipt = {'at': time.time(), 'scenario': CASES[case], 'inputs': inputs, **result,
                       'learned': new_example}
            if new_example:
                source = 'deep-engine-study/' + station
                self.coordinator.learning.ingest({
                    'source': source, 'kind': 'verified-study-example', 'provenance': 'observed',
                    'label': title + ' / ' + CASES[case], 'text': json.dumps(example, sort_keys=True),
                    'outcome': description,
                })
                self.coordinator.bus.publish({
                    'origin': source, 'target': 'all', 'kind': 'stage-output',
                    'payload': {'engine': title, 'route': route, 'scenario': CASES[case],
                                'result': example['result'], 'checks': result['checks'],
                                'verified': True, 'stochastic': False, 'model_calls': 0},
                })
                evidence[str(case)] = example
            row = {'attempts': attempt + 1, 'verified': previous.get('verified', 0) + int(verified),
                   'evidence': evidence, 'recent': [receipt, *previous.get('recent', [])[:7]]}
            with self.lock:
                updated = dict(self.rows, **{station: row})
                temporary = self.path.with_suffix('.tmp')
                temporary.write_text(json.dumps(updated, ensure_ascii=False, allow_nan=False), encoding='utf-8')
                temporary.replace(self.path)
                self.rows = updated
        finally:
            with self.lock:
                self.running = None

"""Bounded, local teaching and engine coordination."""
from collections import deque
from hashlib import sha256
from html.parser import HTMLParser
import json
import re
from threading import Event, Lock, Thread
import time

from .ambient_bus import STAGES
from .deep_engine_studies import DeepEngineStudies, INTERVAL
from .original_teaching import ADAPTERS
from .original_tasks import TASKS
from .java_original_tasks import TRANSLATOR_SECTIONS
from .general_processing_core import GeneralProcessingCore
from .runtime import SECTIONS
from .website_engines import ENGINES, JAVA_ENGINES, run

RUNTIME_STUDIES = (
    'signals', 'translation', 'classifier', 'core', 'suite', 'alignment',
    'dualrail', 'inference', 'virtue_text', 'reference', 'wooden_cup',
    'matter_spirit', 'discipline', 'intent_channel', 'living_circuit',
    'watts_study', 'gnostic_four', 'matrix_study', 'academy',
    'focus_study', 'runinplace', 'care', 'intent_dispatch', 'causal',
    'karmic_welfare', 'platform_alignment', 'unified', 'sovereign',
    'infrastructure', 'super_mesh', 'iching', 'source_atlas', 'outreach',
    'theology', 'beacon', 'flux', 'profiles', 'scenario', 'field', 'x4_economy',
)


def runtime_input(engine, lesson, runtime=None):
    text = (lesson['text'] or lesson['id'])[:450]
    # Route a short observation through each engine's existing public contract.
    body = {'text': text}
    if engine == 'signals':
        body['bits'] = ''.join(f'{byte:08b}' for byte in text.encode()[:32])
    if engine == 'classifier':
        body['batches'] = 0
    if engine == 'runinplace':
        body['text'] = text.encode()[:360].decode(errors='ignore')
    if engine == 'intent_dispatch':
        body['tasks'] = [{
            'id': 'local-lesson-review', 'need': .5, 'benefit': .5, 'confidence': 1,
            'life_protecting': True, 'authorized': True, 'reachable': True, 'capable': True,
            'checks': dict.fromkeys(('truthful', 'non_harm', 'consent', 'privacy',
                                     'fairness', 'repairable', 'reviewed'), True),
        }]
    if engine == 'karmic_welfare':
        body['options'] = {'karmic_welfare': {
            'network_entities': [
                {'id': 'sample-lesson-register', 'alignment': 'good',
                 'metric_value': len(text.encode('utf-8'))},
                {'id': 'sample-discard-register', 'alignment': 'evil', 'metric_value': 1},
            ],
        }}
    if engine == 'academy':
        body.update(lesson=lesson['id'], scope=lesson['scope'])
    if engine == 'iching':
        body.update(mode='adapted', question=f'What change supports care? {text}')
    if engine == 'outreach':
        body['nodes'] = [{'id': 'local-review', 'consent': True, 'reachable': True,
                          'need': .5, 'urgency': .5, 'existing_access': 1.0}]
    if engine == 'theology':
        body['topic'] = 'care'
    if engine == 'beacon':
        body.update(source='local', target='local', execute_local=False)
    if engine == 'flux':
        body['options'] = {'input_mask': sha256(text.encode()).digest()[0]}
    if engine == 'source_atlas' and runtime is not None:
        records = sorted(runtime.source_atlas().records)
        if records:
            index = int.from_bytes(sha256(text.encode()).digest()[:4], 'big')
            body['id'] = records[index % len(records)]
    if engine == 'field':
        body['command'] = 'pulse'
    return body


class LessonText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.depth = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in {'style', 'script', 'svg'}:
            self.depth += 1

    def handle_endtag(self, tag):
        if tag in {'style', 'script', 'svg'}:
            self.depth = max(0, self.depth - 1)

    def handle_data(self, data):
        if not self.depth and data.strip():
            self.parts.append(data.strip())


def teaching_catalogue(assets):
    curriculum = (assets / 'guided_curriculum.js').read_text(encoding='utf-8')
    stages = re.findall(r'^\s*stage\((.*)\),?$', curriculum, re.MULTILINE)
    ids = {}
    for stage in stages:
        fields = re.findall(r"""(["'])(.*?)\1(?=\s*,|\s*$)""", stage)
        if len(fields) >= 7:
            ids.update({key: fields[1][1] for key in fields[-1][1].split()})
    routes = json.loads((assets / 'lesson-routes.json').read_text(encoding='utf-8'))['routes']
    for key in routes:
        ids.setdefault(key, 'Registered teaching')
    for key, stage in ids.items():
        path = routes.get(key, {}).get('module', '')
        if not re.fullmatch(r'[a-z0-9_-]+\.js', path):
            yield {'id': key, 'stage': stage, 'text': '', 'scope': 'curriculum reference'}
            continue
        try:
            module = (assets / path).read_text(encoding='utf-8')
        except OSError:
            yield {'id': key, 'stage': stage, 'text': '', 'scope': 'source unavailable'}
            continue
        parser = LessonText()
        parser.feed(module.replace(r'\n', '\n').replace(r'\"', '"'))
        paragraphs = [part for part in parser.parts if not part.startswith(('const ', 'export ', 'return '))]
        yield {'id': key, 'stage': stage, 'text': ' '.join(paragraphs)[:1600], 'scope': 'registered lesson excerpt'}


def paired_input(engine, lesson, public_count):
    text = lesson['text'] or lesson['id']
    words = text.split()
    digest = sha256(text.encode()).digest()
    if engine == 'constraints':
        return {'domains': {'read': [1, 2, 3], 'reflect': [1, 2, 3]},
                'constraints': [{'kind': 'all_different', 'variables': ['read', 'reflect']}],
                'objective': {'direction': 'maximise', 'terms': {'read': 1 + len(words) % 4, 'reflect': 1}},
                'node_limit': 128}
    if engine == 'deliberation':
        samples = [word for word in words if word.isascii() and word.isalpha()]
        samples = (samples + ['Read', 'Care', 'Listen', 'Reflect'])[:4]
        pairs = [{'input': ' ' + word.upper() + ' ', 'output': word.lower()} for word in samples]
        return {'examples': pairs[:2], 'holdout': pairs[2:], 'operations': ['upper', 'strip', 'lower']}
    if engine == 'deduction':
        return {'premises': ['teaching_available', {'implies': ['teaching_available', 'review_available']}],
                'query': 'review_available'}
    if engine == 'counterfactual':
        return {'values': {'reference': public_count > 0}, 'equations': {'compare': 'reference'},
                'outcome': 'compare', 'interventions': [{'name': 'Without reference', 'set': {'reference': False}}]}
    if engine == 'java-feedback':
        return {'bits': f'{digest[0] & 63:06b}'}
    if engine == 'java-spectral':
        return {'amplitudes': [value / 255 for value in digest[:4]]}
    if engine == 'java-ternary':
        return {'clarity': min(len(words) / 80, 1), 'floor': bool(lesson['text'])}
    return {'bits': ''.join(f'{value:08b}' for value in digest[:2])}


class WholeEngineCoordinator:
    def __init__(self, runtime, assets, components, knowledge, learning, bus):
        self.runtime, self.assets, self.components = runtime, assets, components
        self.knowledge, self.learning, self.bus = knowledge, learning, bus
        self.lock, self.wake, self.stop = Lock(), Event(), Event()
        self.enabled = False
        self.sequence = 0
        self.attempt = 0
        self.runtime_cursor = 0
        self.original_cursor = 0
        self.processing = GeneralProcessingCore(runtime, paired_input)
        self.deep_studies = DeepEngineStudies(self)
        self.runtime_pending = None
        self.history = deque(maxlen=32)
        self.receipts = {}
        self.coverage = []
        self.sources = {}
        self.current_teaching = None
        self.ambient_investigation = None
        self.error = ''
        self.core = {'phase': 'idle', 'attempt': 0, 'trace': []}
        self.worker = Thread(target=self.loop, daemon=True, name='whole-engine-coordinator')
        self.worker.start()

    def receive_ambient_investigation(self, evidence, four_way_review):
        result = self.processing.assess_ambient_investigation(evidence)
        if result is None:
            return None
        receipt = {**result, 'source': 'Whole Engine Sphere', 'extended_capture': evidence['sequence'],
                   'original_capture': evidence['original_field'].get('capture'),
                   'four_way_review': four_way_review}
        with self.lock:
            previous = self.ambient_investigation
            if previous is None or receipt['extended_capture'] >= previous['extended_capture']:
                self.ambient_investigation = receipt
        return receipt

    def current_ambient_investigation(self):
        with self.lock:
            return self.ambient_investigation

    def configure(self, enabled, *, immediate=True):
        if type(enabled) is not bool:
            raise ValueError('Choose Start or Pause.')
        with self.lock:
            self.enabled = enabled
        if immediate:
            self.wake.set()
        return self.view()

    def observe(self, key, status):
        with self.lock:
            if (status == 'native sample recorded with teaching context'
                    and key in self.receipts
                    and (key.removeprefix('section/') in ADAPTERS
                         or self.receipts[key]['status'] == 'verified explicit task')):
                return
            self.receipts[key] = {'status': str(status)[:64], 'time': time.time()}

    def loop(self):
        next_study = time.monotonic() + 1
        last_whole = time.monotonic()
        while not self.stop.is_set():
            pace = self.runtime.settings.get('pace', 'low')
            delay = {'low': 120, 'medium': 15, 'high': 5}.get(pace, 120)
            now = time.monotonic()
            next_whole = last_whole + delay
            signalled = self.wake.wait(max(0, min(next_study, next_whole, now + delay) - now))
            self.wake.clear()
            if self.stop.is_set():
                break
            now = time.monotonic()
            if not self.enabled:
                next_study, last_whole = now + INTERVAL, now
                continue
            if now >= next_study:
                self.deep_studies.tick()
                next_study = time.monotonic() + INTERVAL
            if self.enabled and not self.stop.is_set() and (signalled or now >= next_whole):
                try:
                    self.cycle()
                except Exception as error:
                    with self.lock:
                        self.error = str(error)[:240]
                        self.core['phase'] = 'failed'
                last_whole = time.monotonic()

    def mark_phase(self, phase):
        with self.lock:
            self.core['phase'] = phase
            self.core['trace'].append({'phase': phase, 'time': time.time()})

    def engine_catalogue(self):
        catalogue = [{'id': key, 'name': title, 'kind': 'Runtime'} for key, title in SECTIONS.items()]
        catalogue += [{'id': 'section/' + row['id'], 'name': row['name'], 'kind': row['kind'].title()}
                      for row in self.components()]
        catalogue += [{'id': 'bus/' + key, 'name': key, 'kind': 'Ambient bus'} for key in STAGES]
        catalogue += [{'id': 'paired/' + key, 'name': key, 'kind': 'Paired Java' if key in JAVA_ENGINES else 'Paired Python'}
                      for key in ENGINES]
        return list({row['id']: row for row in catalogue}.values())

    def cycle(self):
        self.collect_runtime()
        if self.attempt % len(ENGINES) == 0 or not self.coverage:
            catalogue = self.engine_catalogue()
            lessons = list(teaching_catalogue(self.assets))
            with self.lock:
                self.coverage = catalogue
            self.lessons = sorted(lessons, key=lambda row: not row['text'])
        if not self.lessons:
            raise ValueError('No teaching routes found')
        lesson = self.lessons[(self.attempt // len(ENGINES)) % len(self.lessons)]
        engine = tuple(ENGINES)[self.attempt % len(ENGINES)]
        sources = [row for row in self.knowledge.balanced() if str(row['url']).startswith('https://')]
        feed = [row for row in self.knowledge.status if row.get('status') in {'received', 'unavailable'}]
        terms = set(re.findall(r'[a-z]{5,}', (lesson['id'] + ' ' + lesson['text']).lower()))
        ranked = sorted(sources, key=lambda row: -len(terms.intersection(
            re.findall(r'[a-z]{5,}', (row['title'] + ' ' + row['excerpt']).lower()))))
        references = [{key: row[key] for key in ('title', 'url', 'source')} for row in ranked[:3]
                      if terms.intersection(re.findall(r'[a-z]{5,}', (row['title'] + ' ' + row['excerpt']).lower()))]
        with self.lock:
            if not self.enabled or self.stop.is_set():
                return
            self.current_teaching = {'id': lesson['id'], 'scope': lesson['scope'],
                                     'sha256': sha256((lesson['text'] or lesson['id']).encode()).hexdigest()}
            self.core = {'phase': 'idle', 'attempt': self.attempt + 1, 'trace': [],
                         'lesson': lesson['id'], 'engine': engine, 'scope': lesson['scope']}
        self.attempt += 1
        self.mark_phase('dispatch')
        try:
            output = run({'engine': engine, 'input': paired_input(engine, lesson, len(references))})
        except Exception as error:
            self.observe('paired/' + engine, 'calculation unavailable: ' + str(error))
            raise
        self.mark_phase('receive_result')
        encoded = json.dumps(output['result'], ensure_ascii=False, allow_nan=False)
        digest = sha256(encoded.encode()).hexdigest()
        result = {'engine': engine, 'runtime': output['runtime'], 'lesson': lesson['id'],
                  'scope': lesson['scope'], 'references': references, 'result': encoded[:2000],
                  'lesson_sample': lesson['text'][:320], 'result_sha256': digest, 'time': time.time(),
                  'decision': 'Compare the attributed references' if references else 'Review the teaching on its own'}
        self.mark_phase('review')
        self.learning.ingest({'source': 'whole-engine/' + engine, 'kind': 'study-receipt',
                              'provenance': 'observed', 'text': lesson['id'] + ' ' + digest,
                              'outcome': 'Completed bounded local calculation'})
        self.bus.publish({'target': 'all', 'kind': 'reference', 'origin': 'whole-engine-coordinator',
                          'payload': {'lesson': lesson['id'], 'excerpt': lesson['text'][:600],
                                      'scope': lesson['scope'], 'sources': references,
                                      'engine': engine, 'result_sha256': digest, 'decision': result['decision'],
                                      'stochastic': False}})
        self.mark_phase('publish')
        self.observe('paired/' + engine, 'completed study calculation')
        with self.lock:
            self.sequence += 1
            self.history.appendleft(result)
            self.sources = {'teaching_count': len(self.lessons), 'public_reference_count': len(sources),
                            'feed_status': feed, 'feed_interval_seconds': self.knowledge.config['interval_seconds'],
                            'feeds_enabled': self.knowledge.config['enabled']}
            self.error = ''
        self.run_original_study(lesson)
        if self.runtime_pending is None and not self.runtime.queue.qsize():
            section = RUNTIME_STUDIES[self.runtime_cursor % len(RUNTIME_STUDIES)]
            try:
                study = runtime_input(section, lesson, self.runtime)
                if section == 'alignment':
                    study['options'] = {'preserve_teaching_excerpt': True}
                job = self.runtime.submit(section, study)
            except ValueError:
                return
            self.runtime_cursor += 1
            self.runtime_pending = (job['id'], section, lesson['id'])
            self.observe(section, 'study job queued')

    def review_authorization(self, body):
        return {'authorization_review': self.processing.review_authorization(body)}

    def run_original_tasks(self, tasks, *, stage='all'):
        report = self.processing.run_original_tasks(tasks)
        verified = [row for row in report['results'] if row['action_controls']['use_result']['can'] == 1]
        for row in report['results']:
            self.observe(row['route'], 'verified explicit task' if row['verified'] else row['status'])
        if verified:
            # Share measured calculation outputs, never submitted prose, code or HTML.
            metrics = {}
            for row in verified:
                name = row['route'].removeprefix('section/')
                output = row['output']
                if name == 'flux':
                    metrics[name] = output['REGISTRY_DUMP']
                elif name == 'academy':
                    metrics[name] = {'quiz_score': output['score'], 'quiz_total': output['total']}
                elif name == 'backbone':
                    metrics[name] = {'mapped_passages': output['total_passages'], 'theme_links': len(output['edges'])}
                elif name == 'backbone-worker':
                    metrics[name] = {'summarized_passages': output['passage_count'], 'themes': len(output['themes'])}
                elif name == 'creator':
                    metrics[name] = {'literal_screen_passed': output['rule_passed']}
                elif name == 'dualrail':
                    metrics[name] = {'output_ones': sum(output['grounded_output_stream'])}
                elif name == 'scanner':
                    metrics[name] = {'extracted_characters': len(output['text'])}
                elif name == 'scarcity-simulation':
                    metrics[name] = {'simulated_floor': output['simulation']['eco_floor_security']}
                elif name == 'lan':
                    metrics[name] = {'entropy_bits': output['entropy_bits'],
                                     'above_threshold_bins': sum(output['binary'])}
                elif name == 'planetary':
                    metrics[name] = {'formatted_event_count': output['event_count']}
                elif name == 'manifold':
                    metrics[name] = {'rated_adapters': output['rated_adapters'],
                                     'total_receive_bytes_per_second': sum(r['receive_rate'] for r in output['adapters'])}
                elif name == 'localbus':
                    metrics[name] = {'activity_index': output['activity_index'],
                                     'normalized_network_input': output['network_input']}
                elif name in TRANSLATOR_SECTIONS:
                    metrics[name] = {'bit_count': output['bit_count'], 'trit_count': output['trit_count']}
                elif name == 'godmind-java':
                    metrics[name] = {'simulated_active_nodes': output['active_nodes'],
                                     'simulated_mean_activation': output['mean_activation']}
                elif name == 'quantum-browser':
                    metrics[name] = {'waveform_sample_count': output['sample_count']}
                elif name == 'quantum-mind':
                    metrics[name] = {'cpu_percent': output['cpu_percent']}
                elif name == 'beacon-runemcorbit':
                    metrics[name] = {'simulated_terminal_ones': output['terminal_ones']}
                elif name == 'beacon-run':
                    metrics[name] = {'planned_used_cores': output['used_cores'],
                                     'reserved_cores': output['reserved_cores']}
                elif name == 'desktop-java-41-0':
                    metrics[name] = {'projected_points': output['point_count']}
                elif name == 'desktop-java-37-0':
                    metrics[name] = {'matching_cycles': output['match_count']}
                elif name == 'desktop-java-57-0':
                    metrics[name] = {'inverted_cells': output['cells']}
                elif name == 'beacon-run7.8resonance':
                    metrics[name] = {'calculated_cells': output['cell_count']}
                elif name == 'system-grid':
                    metrics[name] = {'projected_points': output['point_count']}
                elif name == 'desktop-java-58-0':
                    metrics[name] = {'proximity_edges': output['edge_count']}
                elif name == 'desktop-java-21-0':
                    metrics[name] = {'map_hits': output['hit_count']}
                elif name == 'desktop-java-18-0':
                    metrics[name] = {'simulated_pulse_strength': output['simulated_strength']}
                elif name == 'allprev':
                    metrics[name] = {'filtered_display_activity': output['activity'],
                                     'input_samples': output['sample_count']}
                elif name == 'desktop-java-50-0':
                    metrics[name] = {'projected_phases': output['phase_count']}
                elif name == 'desktop-java-8-0':
                    metrics[name] = {'projected_mesh_points': output['point_count']}
                elif name == 'desktop-java-10-0':
                    metrics[name] = {'interference': output['interference'], 'purity': output['purity']}
                elif name == 'desktop-java-16-0':
                    metrics[name] = {'frame_count': output['frame_count']}
                elif name == 'beacon-rungen':
                    metrics[name] = {'cell_count': output['cell_count']}
                elif name == 'beacon-rununmod':
                    metrics[name] = {'one_count': output['one_count']}
                elif name == 'beacon-runjavaflux':
                    metrics[name] = {'cell_count': output['cell_count']}
                elif name == 'desktop-java-28-0':
                    metrics[name] = {'marker_count': output['marker_count']}
                elif name == 'desktop-java-69-0':
                    metrics[name] = {'shape_count': output['shape_count']}
                elif name == 'desktop-java-78-0':
                    metrics[name] = {'on_count': output['on_count']}
                elif name == 'desktop-java-32-0':
                    metrics[name] = {'point_count': output['point_count']}
                elif name == 'desktop-java-90-0':
                    metrics[name] = {'colored_count': output['colored_count']}
                elif name == 'desktop-java-48-0':
                    metrics[name] = {'display_x': output['x']}
                elif name == 'desktop-java-61-0':
                    metrics[name] = {'final_kmh': output['final_kmh']}
                elif name == 'desktop-java-15-0':
                    metrics[name] = {'cell_count': output['cell_count']}
                elif name == 'desktop-java-43-0':
                    metrics[name] = {'used_mib': output['used_mib']}
                elif name == 'desktop-java-34-0':
                    metrics[name] = {'pillar_count': output['pillar_count']}
                elif name == 'desktop-java-44-0':
                    metrics[name] = {'envelope_width': output['width']}
                elif name == 'desktop-java-49-0':
                    metrics[name] = {'point_count': output['point_count']}
                elif name == 'desktop-java-56-0':
                    metrics[name] = {'sample_count': output['sample_count']}
                elif name == 'desktop-java-20-0':
                    metrics[name] = {'node_count': output['node_count']}
                elif name == 'desktop-java-30-0':
                    metrics[name] = {'final_utilization': output['final_utilization']}
                elif name == 'desktop-java-6-0':
                    metrics[name] = {'row_count': output['row_count']}
                elif name == 'desktop-java-35-0':
                    metrics[name] = {'sample_count': output['sample_count']}
                elif name == 'desktop-java-83-0':
                    metrics[name] = {'phase_count': output['phase_count']}
                elif name == 'desktop-java-12-0':
                    metrics[name] = {'edge_count': output['edge_count']}
                elif name == 'desktop-java-51-0':
                    metrics[name] = {'simulated_total': output['simulated_total']}
                elif name == 'desktop-java-62-0':
                    metrics[name] = {'tick_count': output['tick_count']}
                elif name == 'beacon-runbackbone':
                    metrics[name] = {'serialized_fields': output['field_count']}
            receipt = self.bus.publish({'target': 'all', 'kind': 'stage-output', 'origin': 'original-task-adapters',
                'payload': {'stage': stage, 'provenance': 'checked-original-engine-calculation',
                            'stochastic': False, 'verified_count': len(verified),
                            'verified_routes': [row['route'] for row in verified], 'calculation_metrics': metrics}})
            report['intelligence_event'] = receipt['event']['sequence']
        return report

    def process(self, body):
        if isinstance(body, dict) and set(body) == {'original_inputs'}:
            return self.run_original_tasks(body['original_inputs'])
        if isinstance(body, dict) and set(body) == {'authorization_review'}:
            return self.review_authorization(body['authorization_review'])
        if isinstance(body, dict) and set(body) == {'online_action'}:
            return self.processing.run_online_action(body['online_action'])
        if not isinstance(body, dict) or 'text' not in body or set(body) - {'text', 'inputs'}:
            raise ValueError('Supply a text input for general processing.')
        report = self.processing.process(body['text'], inputs=body.get('inputs'))
        for row in report['results']:
            self.observe(row['route'], 'completed general calculation' if row['status'] == 'complete'
                         else 'general calculation ' + row['status'])
        adapted = dict(self.processing.routes(False))
        lane = getattr(getattr(self.runtime, 'component_host', None), 'original_lane', None)
        observations = lane.view()['rows'] if lane is not None else {}
        report['catalogue'] = [
            {**row, 'routing': 'explicit task adapter' if row['id'] in TASKS else
             'adapter' if 'section/' + row['id'] in adapted else 'section-specific contract',
             'observation': {key: observations.get(row['id'], {}).get(key)
                             for key in ('status', 'cycles', 'receipt')}}
            for row in self.components() if row['kind'] in ('python', 'java') or row['id'] in TASKS
        ]
        return report

    def run_original_study(self, lesson):
        routes = self.processing.routes(False)
        index = self.original_cursor % len(routes)
        batch = [routes[(index + offset) % len(routes)] for offset in range(min(3, len(routes)))]
        try:
            report = self.processing.process((lesson['text'] or lesson['id'])[:240],
                                             routes=batch, label=lesson['id'], scope=lesson['scope'])
        except ValueError:
            return
        self.original_cursor += len(batch)
        for row in report['results']:
            key = row['route']
            section = key.removeprefix('section/')
            if row['status'] != 'complete' or row['output'] is None:
                self.observe(key, 'Original section ' + row['status'])
                continue
            value = row['output']
            encoded = json.dumps(value, ensure_ascii=False, allow_nan=False)
            digest = sha256(encoded.encode()).hexdigest()
            try:
                receipt = self.runtime.component_result(
                    section, {'source': 'coordinator teaching study', 'lesson': lesson['id'],
                              'scope': lesson['scope'], 'input_sha256': value['input_sha256']}, value)
            except Exception as error:
                self.observe(key, 'Teaching receipt error: ' + str(error))
                continue
            self.observe(key, 'completed study calculation')
            with self.lock:
                self.sequence += 1
                self.history.appendleft({
                    'engine': key, 'runtime': 'original component', 'lesson': lesson['id'],
                    'scope': lesson['scope'], 'references': [], 'result': encoded[:2000],
                    'decision': f'Recorded original component result {receipt}', 'time': time.time(),
                    'result_sha256': digest,
                })


    def collect_runtime(self):
        if self.runtime_pending is None:
            return
        ident, section, lesson = self.runtime_pending
        try:
            job = self.runtime.result(ident)
        except ValueError:
            self.runtime_pending = None
            self.observe(section, 'study receipt no longer retained')
            return
        if job['status'] in {'queued', 'running'}:
            return
        self.runtime_pending = None
        if job['status'] != 'complete':
            self.observe(section, 'study error: ' + job.get('error', 'unknown error'))
            return
        value = job.get('result')
        if isinstance(value, dict):
            status = str(value.get('status', ''))
            if status.casefold().startswith('awaiting'):
                required = value.get('required') or status.replace('_', ' ')
                self.observe(section, f'Waiting for input: {required}')
                return
            if status.casefold() in {'partial', 'error', 'failed'}:
                self.observe(section, f'Incomplete study result: {status}')
                return
        self.observe(section, 'completed study calculation')
        output = json.dumps(job.get('result'), ensure_ascii=False, allow_nan=False)
        digest = sha256(output.encode()).hexdigest()
        self.bus.publish({'target': 'all', 'kind': 'reference', 'origin': 'whole-engine-coordinator',
                          'payload': {'engine': section, 'lesson': lesson, 'receipt': job.get('receipt'),
                                      'result_sha256': digest, 'scope': 'runtime study job', 'stochastic': False}})
        receipt = {'engine': section, 'runtime': 'shared desktop scheduler', 'lesson': lesson,
                   'scope': 'runtime study job', 'references': [], 'result': json.dumps(
                       {'receipt': job.get('receipt'), 'result': job.get('result')}, ensure_ascii=False)[:2000],
                   'decision': 'Retain the local calculation receipt', 'time': time.time(),
                   'result_sha256': digest}
        with self.lock:
            self.sequence += 1
            self.history.appendleft(receipt)

    def view(self):
        activity = self.bus.activity()
        catalogue = self.coverage or self.engine_catalogue()
        with self.runtime.lock:
            recorded = {key: {'status': 'runtime receipt', 'receipt': value['receipt']}
                        for key, value in self.runtime.latest.items() if 'receipt' in value}
        with self.lock:
            return {'enabled': self.enabled, 'sequence': self.sequence, 'error': self.error,
                    'sources': self.sources, 'recent': list(self.history),
                    'ambient_investigation': self.ambient_investigation,
                    'core': {**self.core, 'trace': list(self.core['trace'])},
                    'engines': [{**row, 'activity': self.receipts.get(row['id']) or recorded.get(row['id']) or activity.get(row['id'].removeprefix('bus/')),
                                 'mode': ('explicit task adapter' if row['id'].startswith('section/') and row['id'].removeprefix('section/') in TASKS
                                          else 'scheduled adapter' if row['id'].startswith('paired/') or row['id'] in RUNTIME_STUDIES or row['id'].removeprefix('section/') in ADAPTERS
                                          else 'native sample with teaching context' if row['id'].startswith('section/')
                                          else 'runtime observation')}
                                for row in catalogue]}

    def close(self):
        self.stop.set()
        self.wake.set()
        self.worker.join(2)
        self.processing.close()

    def teaching_context(self):
        with self.lock:
            return dict(self.current_teaching) if self.enabled and self.current_teaching else None

    def summary(self):
        view = self.view()
        groups = {}
        for row in view['engines']:
            counters = groups.setdefault(row['kind'], {'mapped': 0, 'scheduled': 0, 'completed': 0})
            counters['mapped'] += 1
            counters['scheduled'] += row['mode'] == 'scheduled adapter'
            counters['completed'] += (row['activity'] or {}).get('status') == 'completed study calculation'
        feed_receipts = self.knowledge.status
        return {'running': view['enabled'], 'completed': view['sequence'], 'groups': groups,
                'feeds_received': sum(row.get('status') == 'received' for row in feed_receipts),
                'feed_items': sum(row.get('items', 0) for row in feed_receipts if row.get('status') == 'received')}

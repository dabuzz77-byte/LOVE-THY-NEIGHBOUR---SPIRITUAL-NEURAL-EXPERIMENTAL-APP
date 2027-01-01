"""Bounded local fan-out for the imported apps with explicit calculation adapters."""

from concurrent.futures import ThreadPoolExecutor
import json
from threading import Lock
from math import isfinite
from time import monotonic

from .authorization_review import review
from .emerge_outcome import emerge
from .intelligence_action_controls import controls
from .ambient_hypothesis_switches import action_state
from .original_teaching import ADAPTERS, study
from .original_tasks import JAVA_TASKS, TASKS
from .website_engines import ENGINES, JAVA_ENGINES, run


class GeneralProcessingCore:
    def __init__(self, runtime, paired_input):
        self.runtime = runtime
        self.paired_input = paired_input
        self.python = ThreadPoolExecutor(max_workers=3, thread_name_prefix='general-python')
        self.java = ThreadPoolExecutor(max_workers=1, thread_name_prefix='general-java')
        self.paired = ThreadPoolExecutor(max_workers=1, thread_name_prefix='general-paired')
        self.batch_lock = Lock()

    @staticmethod
    def assess_ambient_investigation(evidence):
        """Select a bounded follow-up from matched losses supplied by Whole Engine Sphere."""
        scores = evidence.get('mse_ms_squared') or {}
        required = ('cpu_only', 'cpu_core_peak', 'cpu_and_saturated_share', 'rolling_mean', 'persistence')
        switches = evidence.get('hypothesis_switches') or {}
        if evidence.get('status') == 'unavailable' and switches:
            return {'decision': 'await-fresh-evidence', 'replication_queue': [],
                    'eligible_hypotheses': [], 'hypothesis_switches': switches, 'matched_forecasts': 0,
                    'next_test': 'Wait for a fresh uninterrupted capture window.',
                    'model_calls': 0, 'external_action': False}
        if evidence.get('scored', 0) < 24 or any(
            type(scores.get(key)) not in (int, float) or not isfinite(scores[key]) or scores[key] < 0
            for key in required
        ):
            return None
        comparator = min(('cpu_only', 'rolling_mean', 'persistence'), key=scores.get)
        reference = scores[comparator]
        if scores['cpu_and_saturated_share'] < .95 * reference:
            action = 'replicate-saturated-share'
            next_test = 'Repeat CPU plus saturated-share forecasting on a fresh workload, using the same baseline.'
        elif scores['cpu_core_peak'] < .95 * reference:
            action = 'replicate-core-peak'
            next_test = 'Repeat the busiest-core gain on a fresh workload before relying on it.'
        elif evidence.get('coverage_checks', 0) >= 12 and (evidence.get('observed_coverage') or 0) < .7:
            action = 'check-delay-range'
            next_test = 'Check whether the delay range misses consistently under a separate workload.'
        else:
            action = 'keep-comparator-test-spikes'
            next_test = 'Keep the simpler forecast and separately score rare delay spikes on the next workload.'
        spikes = evidence.get('spike_forecast')
        if spikes and spikes.get('status') == 'no-baseline-advantage':
            next_test = 'Keep the simpler spike probability and retest on a separate workload.'
        elif spikes and spikes.get('status') == 'candidate-ahead':
            next_test = 'Replicate the spike probability advantage on a separate workload.'
        queue = [name for name, state in switches.items()
                 if (state['actions']['replication']['can'] == 1 if 'actions' in state
                     else state['enable_bit'] == 1 and state['phase'] == 'replication')]
        if queue:
            next_test = 'Automatically score the queued replication on the next disjoint passive capture window.'
        eligible = [name for name in queue if (
            switches[name]['actions']['forecast_use']['can'] == 1 if 'actions' in switches[name]
            else switches[name]['replication_result'] is True)]
        point_candidates = [name for name in eligible if name in scores]
        point = min(point_candidates, key=scores.get) if point_candidates else None
        spike_scores = (spikes or {}).get('brier_scores') or {}
        spike_baselines = ('historical_frequency', 'repeat_last_state')
        spike_baseline = min(spike_baselines, key=spike_scores.get) if all(
            name in spike_scores for name in spike_baselines) else 'historical_frequency'
        shadow_decisions = {
            'timer_delay': {'baseline_only': comparator, 'with_replication': point or comparator,
                            'score': 'squared error'},
            'delay_spike': {'baseline_only': spike_baseline,
                            'with_replication': ('load_conditioned' if 'load_conditioned_spike' in eligible
                                                 else spike_baseline),
                            'score': 'Brier score'},
        }
        return {'hypothesis_switches': switches, 'replication_queue': queue,
                'eligible_hypotheses': eligible, 'shadow_decisions': shadow_decisions,
                'emerge': {name: emerge(state.get('replication_result'), scope='Passive forecast replication',
                                         evidence=state.get('last_window')) for name, state in switches.items()},
                'forecast_actions': evidence.get('forecast_actions', {}),
                'spike_forecast': spikes, 'decision': action, 'recommended_comparator': comparator, 'next_test': next_test,
                'matched_forecasts': evidence['scored'],
                'mse_ms_squared': {key: scores[key] for key in required},
                'target': 'next local timer delay', 'external_action': False, 'model_calls': 0}

    @staticmethod
    def routes(include_paired=True):
        originals = [('section/' + section, 'Java' if section.startswith('desktop-java-') else 'Python')
                     for section in ADAPTERS]
        paired = [('paired/' + engine, 'Java' if engine in JAVA_ENGINES else 'Python')
                  for engine in ENGINES]
        return originals + paired if include_paired else originals

    def calculate(self, route, language, packet, operands):
        started = monotonic()
        group, target = route.split('/', 1)
        host = getattr(self.runtime, 'component_host', None)
        paused = group == 'section' and host is not None and target in host.paused
        if action_state(0 if paused else 1)['can'] != 1:
            return {'route': route, 'language': language, 'status': 'paused'}
        try:
            if group == 'section':
                if target in TASKS:
                    result, checks = TASKS[target](operands)
                    verified = bool(checks) and all(checks.values())
                    return {'route': route, 'language': language, 'input_mode': 'native operands',
                            'status': 'complete' if verified else 'check_failed',
                            'verified': verified, 'checks': checks, 'output': result,
                            'elapsed_ms': round(1000 * (monotonic() - started), 1)}
                result = study(target, packet)
            else:
                data = operands if operands is not None else self.paired_input(target, packet, 0)
                result = run({'engine': target, 'input': data}, wait=True)['result']
            # Keep complete bounded outputs in the response while insulating other routes
            # from unexpected adapter return types.
            encoded = json.dumps(result, ensure_ascii=False, allow_nan=False)
            return {'route': route, 'language': language, 'status': 'complete',
                    'input_mode': 'native operands' if operands is not None else
                    'adapted text' if group == 'section' else 'study contract',
                    'elapsed_ms': round(1000 * (monotonic() - started), 1),
                    'output': result if len(encoded) <= 24000 else None,
                    'output_preview': encoded[:2000] if len(encoded) > 24000 else None}
        except Exception as error:
            return {'route': route, 'language': language, 'status': 'error', 'error': str(error)[:240]}

    def run_original_tasks(self, tasks):
        if not isinstance(tasks, dict) or not tasks or any(
                key not in TASKS or not isinstance(value, dict) for key, value in tasks.items()):
            raise ValueError('Supply explicit task JSON for: ' + ', '.join(TASKS))
        if len(json.dumps(tasks, allow_nan=False).encode()) > 64000:
            raise ValueError('The batch accepts up to 64 KB of native operands.')
        if not self.batch_lock.acquire(blocking=False):
            raise ValueError('A processing batch is running. Try again after it finishes.')
        try:
            futures = []
            for key, value in tasks.items():
                language = 'Java' if key in JAVA_TASKS else 'Qt/Python' if key == 'flux' else 'Python'
                pool = self.java if language == 'Java' else self.python
                futures.append(pool.submit(self.calculate, 'section/' + key, language, None, value))
            rows = [self.review_calculation(future.result()) for future in futures]
        finally:
            self.batch_lock.release()
        for row in rows:
            row.setdefault('verified', None)
        return {'results': rows, 'counts': {status: sum(row['status'] == status for row in rows)
                for status in ('complete', 'check_failed', 'paused', 'error')},
                'verified_count': sum(row['verified'] is True for row in rows), 'model_calls': 0}

    @staticmethod
    def review_calculation(row):
        verified = row.get('verified')
        allowed_test = row['status'] != 'paused'
        source = 'Local adapter receipt: ' + row['route']
        assessment = review({'domain': 'learning', 'goal': 'Review the bounded calculation and its result',
                             'operation': 'Test the registered local adapter', 'target': row['route'],
                             'evidence': [{'bit': 'outcome_verified', 'value': verified,
                                           'source': source, 'status': 'observed'}]})
        return {**row, 'four_way_review': assessment,
                'emerge': emerge(verified, scope='Registered local calculation checks', evidence=row.get('checks')),
                'action_controls': controls(
            testing=allowed_test, use_result=verified, proposed=('testing', 'use_result'),
            source=source), 'model_calls': 0}

    @staticmethod
    def review_authorization(body):
        assessment = review(body)
        bits = assessment['bits']
        against = (bits['authority_in_scope'] is False or bits['action_harmful'] is True
                   or bits['abusive_or_deceptive_conduct'] is True)
        assessment['action_controls'] = controls(
            use_result=bits['outcome_verified'], take_action=False if against else None,
            proposed=('take_action',), source='Attributed Four Way review; no executor checked')
        assessment['emerge'] = emerge(None, scope='Attributed review only; executor outcome unverified')
        return assessment

    @staticmethod
    def run_online_action(body):
        from .online_autonomy import run
        return {'online_action': run(body)}

    def process(self, text=None, *, routes=None, label='general-app-input', scope='local general processing', inputs=None,
                authorization_review=None):
        if authorization_review is not None:
            if text is not None or inputs is not None or routes is not None:
                raise ValueError('Submit an authorization review separately from a calculation batch')
            return {'authorization_review': self.review_authorization(authorization_review)}
        if not isinstance(text, str) or not 1 <= len(text.strip()) <= 240:
            raise ValueError('Enter 1–240 characters for the processing core.')
        if inputs is None:
            inputs = {}
        if not isinstance(inputs, dict) or any(key not in ENGINES or not isinstance(value, dict)
                                              for key, value in inputs.items()):
            raise ValueError('Supply named JSON operands only for supported paired engines.')
        if len(json.dumps(inputs, allow_nan=False).encode()) > 64000:
            raise ValueError('The batch accepts up to 64 KB of native operands.')
        if not self.batch_lock.acquire(blocking=False):
            raise ValueError('A processing batch is running. Try again after it finishes.')
        try:
            packet = {'id': label, 'text': text.strip(), 'scope': scope}
            selected = self.routes() if routes is None else routes
            futures = []
            for route, language in selected:
                pool = self.paired if route.startswith('paired/') else self.java if language == 'Java' else self.python
                futures.append(pool.submit(self.calculate, route, language, packet, inputs.get(route.removeprefix("paired/"))))
            results = [self.review_calculation(future.result()) for future in futures]
            return {'input_length': len(packet['text']), 'results': results, 'model_calls': 0,
                    'counts': {status: sum(row['status'] == status for row in results)
                               for status in ('complete', 'paused', 'error')}}
        finally:
            self.batch_lock.release()

    def close(self):
        with self.batch_lock:
            for pool in (self.python, self.java, self.paired):
                pool.shutdown(wait=True, cancel_futures=True)

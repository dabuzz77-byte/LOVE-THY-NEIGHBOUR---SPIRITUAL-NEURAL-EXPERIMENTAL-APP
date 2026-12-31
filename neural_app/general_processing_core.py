"""Bounded local fan-out for the imported apps with explicit calculation adapters."""

from concurrent.futures import ThreadPoolExecutor
import json
from threading import Lock
from time import monotonic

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
    def routes(include_paired=True):
        originals = [('section/' + section, 'Java' if section.startswith('desktop-java-') else 'Python')
                     for section in ADAPTERS]
        paired = [('paired/' + engine, 'Java' if engine in JAVA_ENGINES else 'Python')
                  for engine in ENGINES]
        return originals + paired if include_paired else originals

    def calculate(self, route, language, packet, operands):
        started = monotonic()
        group, target = route.split('/', 1)
        try:
            if group == 'section':
                host = getattr(self.runtime, 'component_host', None)
                if host is not None and target in host.paused:
                    return {'route': route, 'language': language, 'status': 'paused'}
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
            rows = [future.result() for future in futures]
        finally:
            self.batch_lock.release()
        for row in rows:
            row.setdefault('verified', None)
        return {'results': rows, 'counts': {status: sum(row['status'] == status for row in rows)
                for status in ('complete', 'check_failed', 'paused', 'error')},
                'verified_count': sum(row['verified'] is True for row in rows)}

    @staticmethod
    def review_authorization(body):
        from .authorization_review import review
        return review(body)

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
            results = [future.result() for future in futures]
            return {'input_length': len(packet['text']), 'results': results,
                    'counts': {status: sum(row['status'] == status for row in results)
                               for status in ('complete', 'paused', 'error')}}
        finally:
            self.batch_lock.release()

    def close(self):
        with self.batch_lock:
            for pool in (self.python, self.java, self.paired):
                pool.shutdown(wait=True, cancel_futures=True)

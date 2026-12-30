"""Finite, in-memory desktop calculations exposed by the local website bridge."""
import json
from threading import BoundedSemaphore

from .boolean_counterfactual import solve as counterfactual
from .constraint_reasoning import solve as constraints
from .deliberation import Deliberation
from .general_reasoning import deduction
from .website_java import JAVA_ENGINES


def deliberate(spec):
    service = Deliberation()
    try:
        service.submit({'question': 'Website example contract', 'spec': spec,
                        'candidate_limit': 256, 'cpu_budget_ms': 300})
        task = next(iter(service.tasks.values()))
        while task['status'] == 'running':
            service.advance(8)
        return {key: task[key] for key in ('status', 'solution', 'tested', 'rejected',
                                           'acceptance_reveals', 'result', 'conclusion') if key in task}
    finally:
        service.close()


ENGINES = {'constraints': constraints, 'deliberation': deliberate,
           'deduction': deduction, 'counterfactual': counterfactual, **JAVA_ENGINES}
_SLOT = BoundedSemaphore(1)


def run(body, *, wait=False):
    if not isinstance(body, dict) or not isinstance(body.get('engine'), str) or not isinstance(body.get('input'), dict):
        raise ValueError('Choose an engine and supply a JSON object.')
    engine = body['engine']
    if engine not in ENGINES:
        raise ValueError('This engine is unavailable through the website connection.')
    data = body['input']
    if len(json.dumps(data, allow_nan=False).encode()) > 16000:
        raise ValueError('The website bridge accepts up to 16 KB per request.')
    if engine == 'constraints':
        limit = data.get('node_limit', 12000)
        if type(limit) is not int or not 1 <= limit <= 12000:
            raise ValueError('Use a node limit of 1 to 12,000.')
        data = {**data, 'node_limit': limit}
    acquired = _SLOT.acquire(timeout=10) if wait else _SLOT.acquire(blocking=False)
    if not acquired:
        raise ValueError('A desktop bridge calculation is already running.')
    try:
        runtime = 'desktop-java' if engine in JAVA_ENGINES else 'desktop-python'
        return {'engine': engine, 'runtime': runtime, 'result': ENGINES[engine](data)}
    finally:
        _SLOT.release()

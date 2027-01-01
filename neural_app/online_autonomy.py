"""Execute an explicitly configured, read-only online operation."""
import json
import os
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener

from .authorization_review import review
from .emerge_outcome import emerge
from .intelligence_action_controls import controls


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def configured_grant():
    override = os.environ.get('NEURAL_ONLINE_HEAD_URL')
    if override is not None:
        return override
    path = Path(__file__).resolve().parents[1] / 'data' / 'online-autonomy.json'
    try:
        data = json.loads(path.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return None
    if isinstance(data, dict) and type(data.get('head_url')) is str:
        return data['head_url']
    return None


def run(body):
    if not isinstance(body, dict) or not {'goal', 'target', 'operation'} <= body.keys() or (
            body.keys() - {'goal', 'target', 'operation', 'evidence'}):
        raise ValueError('Supply goal, target, operation and optional evidence')
    assessment = review({'domain': 'online_action', **body})
    target = assessment['target']
    operation = assessment['operation']
    grant = configured_grant()
    url = urlsplit(target)
    exact_https = (url.scheme == 'https' and bool(url.hostname) and not url.username
                   and not url.password and not url.fragment and not url.query
                   and url.port in (None, 443) and not any(c.isspace() for c in target))
    authority = None
    if 'authority_in_scope' not in assessment['conflicts']:
        if assessment['bits']['authority_in_scope'] is False or not exact_https or operation != 'HEAD':
            authority = False
        elif grant:
            authority = target == grant
    assessment['bits']['authority_in_scope'] = authority
    assessment['bits']['outcome_verified'] = None
    assessment['scope'] = 'Execution authority is checked against the local exact HTTPS HEAD grant.'
    bits = assessment['bits']
    allowed = (authority is True and not assessment['conflicts']
               and bits['action_beneficial'] is True and bits['action_harmful'] is False
               and bits['abusive_or_deceptive_conduct'] is not True
               and bits['barrier_protective'] is not True)
    blocked = (authority is False or bits['action_beneficial'] is False
               or bits['action_harmful'] is True or bits['abusive_or_deceptive_conduct'] is True
               or bits['barrier_protective'] is True)
    action = True if allowed else False if blocked else None
    source = 'Local exact HTTPS HEAD grant and Four Way Review'
    result = {'status': 'held_for_review', 'authorization_review': assessment, 'receipt': None,
              'action_controls': controls(take_action=action, proposed=('take_action',), source=source),
              'emerge': emerge(None, scope='Scoped read-only HTTPS response'), 'model_calls': 0}
    if result['action_controls']['take_action']['can'] != 1:
        return result

    assessment['execution_authorized'] = True
    assessment['actions_executed'] = 1
    try:
        opener = build_opener(ProxyHandler({}), NoRedirect())
        with opener.open(Request(target, method='HEAD'), timeout=4) as response:
            result.update(status='completed', receipt={'http_status': response.status})
            bits['outcome_verified'] = True
    except HTTPError as error:
        with error:
            result.update(status='remote_rejected', receipt={'http_status': error.code})
    except (URLError, OSError):
        result['status'] = 'unavailable'
    use_result = True if result['status'] == 'completed' else False if result['status'] == 'remote_rejected' else None
    result['emerge'] = emerge(use_result, scope='Scoped read-only HTTPS response', evidence=result['receipt'])
    result['action_controls'] = controls(use_result=use_result, take_action=action,
                                        proposed=('use_result','take_action'), source=source)
    return result

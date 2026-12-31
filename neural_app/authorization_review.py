"""Review supplied authorization evidence without dispatching the reviewed action."""

from .decision_framework import AUTHORIZATION_REVIEW


DOMAINS = ('learning', 'coding', 'engine_bus', 'online_action', 'provision')
BITS = ('barrier_protective', 'barrier_blocks_benefit', 'action_beneficial',
        'action_harmful', 'abusive_or_deceptive_conduct', 'authority_in_scope', 'outcome_verified')
EVIDENCE_STATES = ('observed', 'reported', 'hypothesis', 'disputed')


def review(body):
    required = {'domain', 'goal', 'operation', 'target'}
    if not isinstance(body, dict) or not required <= body.keys() or body.keys() - required - {'evidence'}:
        raise ValueError('Supply domain, goal, operation, target and optional evidence')
    if body['domain'] not in DOMAINS:
        raise ValueError('Choose a supported authorization domain')
    for field in ('goal', 'operation', 'target'):
        if not isinstance(body[field], str) or not 1 <= len(body[field].strip()) <= 500:
            raise ValueError('Provide a concrete ' + field + ' of up to 500 characters')
    evidence = body.get('evidence', [])
    if not isinstance(evidence, list) or len(evidence) > 30:
        raise ValueError('Supply up to 30 attributed evidence entries')

    grouped = {bit: [] for bit in BITS}
    for row in evidence:
        if not isinstance(row, dict) or set(row) != {'bit', 'value', 'source', 'status'}:
            raise ValueError('Evidence requires bit, value, source and status')
        if row['bit'] not in BITS or row['status'] not in EVIDENCE_STATES:
            raise ValueError('Use a recognized bit and evidence status')
        if row['value'] is not None and type(row['value']) is not bool:
            raise ValueError('Evidence values must be true, false or null')
        if not isinstance(row['source'], str) or not 1 <= len(row['source'].strip()) <= 300:
            raise ValueError('Supply a short evidence source or receipt reference')
        grouped[row['bit']].append(dict(row))

    bits = {}
    conflicts = []
    for bit, rows in grouped.items():
        observed = {row['value'] for row in rows if row['status'] == 'observed' and row['value'] is not None}
        if len(observed) > 1 or any(row['status'] == 'disputed' for row in rows):
            conflicts.append(bit)
        bits[bit] = next(iter(observed)) if len(observed) == 1 and bit not in conflicts else None

    barrier = {
        (True, False): 'true_good',
        (False, True): 'false_evil',
    }.get((bits['barrier_protective'], bits['barrier_blocks_benefit']))
    action = {
        (True, False): 'true_good',
        (True, True): 'false_good',
    }.get((bits['action_beneficial'], bits['action_harmful']))
    if bits['action_harmful'] is True and bits['abusive_or_deceptive_conduct'] is True:
        action = 'true_evil'
    next_checks = []
    if bits['authority_in_scope'] is not True:
        next_checks.append('Confirm who can grant permission for this exact target and operation.')
    if barrier == 'false_evil':
        next_checks.append('Document the challenged barrier and seek an authorized alternative or review.')
    if bits['action_harmful'] is True:
        next_checks.append('Pause the proposal and compare a less harmful option with inaction.')
    if bits['outcome_verified'] is not True:
        next_checks.append('Use the actual executor receipt or outcome observation to check completion.')
    return {
        'domain': body['domain'], 'goal': body['goal'].strip(), 'operation': body['operation'].strip(),
        'target': body['target'].strip(), 'bits': bits, 'conflicts': conflicts,
        'cast_back': grouped,
        'four_way': {key: AUTHORIZATION_REVIEW[key] for key in ('true_good', 'false_good', 'false_evil', 'true_evil')},
        'verdicts': {'barrier': barrier, 'proposed_action': action},
        'next_checks': next_checks,
        'execution_authorized': False, 'actions_executed': 0, 'model_calls': 0,
        'scope': 'Assessment of attributed inputs. Observed is a supplied evidence label. '
                 'The review neither authenticates evidence nor grants execution authority.',
    }

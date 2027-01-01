"""Local, bounded provision planning and outcome review."""
import re

from .emerge_outcome import emerge
from .intelligence_action_controls import controls

PLANS = {
    'food': (
        'Check a local food bank, community pantry or council food assistance service for same-day collection.',
        'Ask whether it is open today, whether a referral is needed, and whether you can get there.',
        'If it is closed or inaccessible, ask a local community service about same-day alternatives.'),
    'benefits': (
        'Find the requested action, deadline and contact channel on the letter.',
        'Write down the deadline and use the issuing agency’s official contact channel to clarify anything unclear.',
        'If the deadline is close and you cannot get through, ask a local welfare adviser for help as soon as possible.'),
    'learning': (
        'Choose one task you can finish using material or tools you already have.',
        'Define one checkable outcome for this session and save your progress locally.',
        'If the current tool is unavailable, use your notes and local resources to complete the smallest independent part.'),
    'other': (
        'Name the most immediate need and one person or service that could help.',
        'Write a one-sentence request and identify how to reach the person or service.',
        'If that route fails, choose the next reachable option and reassess the urgency.'),
}
TERMS = {
    'food': r'\b(food|hungry|meal|groceries|pantry)\b',
    'benefits': r'\b(benefits?|welfare|appeal|deadline|notice)\b',
    'learning': r'\b(study|learn(?:ing)?|course|tutorial|credits?|tools?)\b',
}
OUTCOMES = {
    'pending': 'Check whether the next step was available and what happened when you tried it.',
    'helped': 'Ask whether the help met the immediate need and what support is still needed.',
    'blocked': 'Identify the barrier and try the fallback if it is reachable.',
    'worsened': 'Pause the proposed step, identify the new harm, and choose a way to repair or prevent it.',
}

def _check_reference(receipt, lookup):
    """Accept only an existing reviewed reference. Its text stays in the receipt."""
    if type(receipt) is not int or not 1 <= receipt <= 2**63 - 1:
        raise ValueError('Use a valid Assistant Flux receipt number.')
    stored = lookup(receipt) if lookup else None
    result = stored.get('result') if isinstance(stored, dict) else None
    if (not isinstance(result, dict) or stored.get('id') != receipt
            or stored.get('section') != 'assistant-flux'
            or result.get('kind') != 'assistant-reference'
            or result.get('review') != 'user-approved'
            or result.get('source') not in ('configured-provider', 'manual-handoff')
            or result.get('verified_fact') is not False
            or not isinstance(result.get('finding'), str)
            or not 1 <= len(result['finding'].strip()) <= 4000):
        raise ValueError('Select a reviewed Assistant Flux receipt.')


def review(body, *, lookup_receipt=None):
    if not isinstance(body, dict):
        raise ValueError('Provide a need and planning options.')
    need = body.get('need', '')
    area = body.get('area', 'auto')
    urgency = body.get('urgency', 'soon')
    outcome = body.get('outcome', 'pending')
    assistant_receipt = body.get('assistant_receipt')
    if not isinstance(need, str) or not 1 <= len(need.strip()) <= 1200:
        raise ValueError('Describe the need in up to 1,200 characters.')
    if area not in ('auto', *PLANS) or urgency not in ('soon', 'today', 'immediate-danger') or outcome not in tuple(OUTCOMES):
        raise ValueError('Choose a supported need, urgency and outcome.')
    if assistant_receipt is not None:
        _check_reference(assistant_receipt, lookup_receipt)
    if area == 'auto':
        area = next((name for name, pattern in TERMS.items() if re.search(pattern, need, re.I)), 'other')
    option, action, fallback = PLANS[area]
    if outcome == 'blocked':
        option, action = 'Switch to the fallback after checking what blocked the first option.', fallback
    if outcome == 'worsened':
        option, action = 'Prioritize repair and protection.', OUTCOMES[outcome]
    if urgency == 'immediate-danger':
        option = 'Immediate human help'
        action = 'Contact your local emergency service now or get help from someone nearby who can act immediately.'
        fallback = 'Move to a safer place if possible and seek in-person help.'
    return {
        'area': area, 'urgency': urgency, 'outcome': outcome,
        'choice': {'selected': option, 'fallback': fallback},
        'action': {'next_step': action, 'externally_executed': False},
        'consequence': {'follow_up': OUTCOMES[outcome], 'reported_outcome': outcome, 'independently_verified': False,
                        'assistant_reference_receipt': assistant_receipt},
        'four_way': {
            'true_good': 'The person receives help they need and retain their choice about what to do.',
            'false_good': 'A plausible referral fails through cost, travel, eligibility or availability.',
            'false_evil': 'A workable option is dismissed before checking the person’s actual circumstances.',
            'true_evil': 'The response knowingly deceives, coerces or exploits someone seeking help.',
        },
        'action_controls': controls(testing=True, take_action=False if outcome == 'worsened' else None,
                                    proposed=('take_action',), source='Local Daily Provision plan'),
        'authority_in_scope': None, 'model_calls': 0,
        'emerge': emerge(None, scope='Guidance outcome pending confirmation', evidence=outcome),
        'orientation': 'Daily bread, dignity, voluntary action and repair. Count the effect on the person.',
    }

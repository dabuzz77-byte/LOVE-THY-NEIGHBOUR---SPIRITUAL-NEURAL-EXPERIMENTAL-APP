"""Independent action gates shared by the two intelligence cores."""
from .ambient_hypothesis_switches import action_state
from .components.family_7.graphical_app.bit_rules import evaluate_bits


def controls(*, testing=None, use_result=None, take_action=None, proposed=(), source):
    decisions = {}
    for name, verdict in (('testing', testing), ('use_result', use_result), ('take_action', take_action)):
        bit = None if verdict is None else int(verdict)
        decision = action_state(bit)
        if bit is not None:
            repair = name in proposed and bit == 0
            trace = evaluate_bits({'bits': str(1 if repair else bit),
                                   'classifications': 'E' if repair else 'G',
                                   'highest_virtue': None, 'evidence': source, 'sweeps': 2})
            decision['good_holds_evil_flips'] = trace['bit_trace'][0]
        else:
            decision['good_holds_evil_flips'] = {'input': None, 'output': None,
                                                 'classification': '?', 'operation': 'hold', 'resolved': False}
        decisions[name] = decision
    return decisions

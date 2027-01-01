"""Reversible per-hypothesis controls with disjoint prospective test windows."""
from dataclasses import dataclass, field
from statistics import mean

from .authorization_review import review
from .emerge_outcome import emerge
from .components.family_7.graphical_app.bit_rules import evaluate_bits


@dataclass
class Hypothesis:
    enabled: int = 0
    supported: bool | None = None
    last_replication: bool | None = None
    window: list = field(default_factory=list)
    window_start: int | None = None
    last_window: dict | None = None
    phase: str = 'discovery'
    queued_after: int | None = None
    transition_review: dict | None = None


def action_state(can):
    """Only a resolved positive bit permits its local action."""
    return {'can': can, 'decision': {1: 'do', 0: 'do-not', None: 'hold'}[can]}


def action_bits(state):
    if state.phase == 'replication':
        return {'replication': action_state(1),
                'forecast_use': action_state(1 if state.last_replication is True else 0)}
    disabled = None if state.supported is None else 0
    return {'replication': action_state(disabled), 'forecast_use': action_state(disabled)}


class HypothesisSwitches:
    WINDOW = 24

    def __init__(self, names):
        self.states = {name: Hypothesis() for name in names}
        self.sequence = 0

    def observe(self, sequence, point_losses, spike_score):
        if sequence <= self.sequence:
            return
        self.sequence = sequence
        for name, state in self.states.items():
            spike = name == 'load_conditioned_spike'
            losses = spike_score['losses'] if spike and spike_score else point_losses if not spike else None
            if not losses:
                continue
            if spike:
                row = (losses['load_conditioned'], losses['historical_frequency'],
                       losses['repeat_last_state'], spike_score['spike'])
            else:
                row = (losses[name], losses['rolling_mean'], losses['persistence'], False)
            if state.phase == "replication" and action_bits(state)["replication"]["can"] != 1:
                continue
            if not state.window:
                state.window_start = sequence
            state.window.append(row)
            if len(state.window) == self.WINDOW:
                self._finish(name, state, sequence, spike)

    def _finish(self, name, state, sequence, spike):
        model, mean_baseline, last_baseline = (mean(column) for column in tuple(zip(*state.window))[:3])
        count = sum(row[3] for row in state.window)
        best = min(mean_baseline, last_baseline)
        passed = None if spike and not 3 <= count < self.WINDOW else best > 1e-12 and model < .95 * best
        tested_phase = state.phase
        previous_bit = state.enabled
        before = action_bits(state)
        receipt = f'Ambient {name} captures {state.window_start}–{sequence}'
        assessment = review({'domain': 'learning', 'goal': 'Assess the hypothesis enable bit',
                             'operation': 'Score an already-running passive capture window',
                             'target': name,
                             'evidence': [{'bit': 'outcome_verified', 'value': passed,
                                           'source': receipt, 'status': 'observed'}]})
        # Only the challenged active bit is a repair target. Error is not a moral finding.
        label = 'E' if previous_bit and passed is False else 'G' if passed is not None else '?'
        proposed_bit = 1 if passed is True else previous_bit
        bit_rule = evaluate_bits({'bits': str(proposed_bit), 'classifications': label,
                                  'highest_virtue': None, 'evidence': receipt, 'sweeps': 2})
        state.transition_review = {
            'four_way_review': assessment,
            'good_holds_evil_flips': bit_rule,
            'assessment': 'true_good' if passed is True
                          else ('false_good' if previous_bit else None),
            'scope': 'Repair applies only to an unsupported active forecast selection.',
        }
        state.last_window = {'start_capture': state.window_start, 'end_capture': sequence,
                             'phase': tested_phase, 'scored': self.WINDOW,
                             'loss': model, 'baseline_loss': best, 'passed': passed,
                             'spikes': count if spike else None}
        state.window.clear()
        state.window_start = None
        state.supported = passed
        if tested_phase == 'replication':
            state.last_replication = passed
        if passed is True:
            state.enabled = int(bit_rule['output_bits'])
            if tested_phase != 'replication':
                state.last_replication = None
            state.phase = 'replication'
            state.queued_after = sequence
        else:
            state.enabled = int(bit_rule['output_bits']) if passed is False else 0
            state.phase = 'discovery'
            state.queued_after = None
        transitions = {}
        for operation, after in action_bits(state).items():
            old_bit = before[operation]['can']
            new_bit = after['can']
            transition = {'before': old_bit, 'after': new_bit, 'decision': after['decision']}
            if new_bit is not None:
                flip = old_bit == 1 and new_bit == 0
                proposed = old_bit if flip else new_bit
                rule = evaluate_bits({'bits': str(proposed), 'classifications': 'E' if flip else 'G',
                                      'highest_virtue': None, 'evidence': receipt, 'sweeps': 2})
                transition['bit_trace'] = rule['bit_trace'][0]
            transitions[operation] = transition
        state.transition_review['action_transitions'] = transitions

    def interrupt(self):
        """A data gap invalidates pending evidence without recording a failure."""
        for state in self.states.values():
            state.window.clear()
            state.window_start = None
            state.enabled = 0
            state.supported = None
            state.last_replication = None
            state.transition_review = None
            state.phase = 'discovery'
            state.queued_after = None

    def view(self):
        return {
            name: {'enable_bit': state.enabled, 'actions': action_bits(state), 'evidence': state.supported,
                   'replication_result': state.last_replication,
                   'emerge': emerge(state.last_replication, scope='Passive forecast replication',
                                    evidence=state.last_window if state.last_window and state.last_window['phase'] == 'replication' else None),
                   'phase': state.phase, 'queued_after_capture': state.queued_after,
                   'fresh_scores': len(state.window), 'required_scores': self.WINDOW,
                   'last_window': state.last_window, 'transition_review': state.transition_review}
            for name, state in self.states.items()
        }

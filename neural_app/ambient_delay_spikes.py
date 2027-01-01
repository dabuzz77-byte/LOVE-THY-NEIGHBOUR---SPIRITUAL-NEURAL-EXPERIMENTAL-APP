"""Forecast rare local timer overruns with a threshold frozen before scoring."""
from collections import deque
from math import ceil
from statistics import mean


class DelaySpikeStudy:
    def __init__(self):
        self.delays = deque(maxlen=64)
        self.events = deque(maxlen=96)
        self.scores = deque(maxlen=128)
        self.pending = None

    def observe(self, delay, cpu_pct=None, saturated_share=None):
        if delay is None:
            self.pending = None
            return {'status': 'unavailable', 'scored': len(self.scores)}
        latest = None
        if self.pending is not None:
            threshold, busy, forecasts = self.pending
            event = delay > threshold
            latest = {'threshold_ms': threshold, 'delay_ms': delay, 'spike': event,
                      'losses': {name: (probability - event)**2
                                 for name, probability in forecasts.items()}}
            self.scores.append(latest)
            self.events.append((busy, event))

        self.delays.append(delay)
        self.pending = None
        if len(self.delays) >= 16:
            ordered = sorted(self.delays)
            threshold = ordered[ceil(.9 * len(ordered)) - 1]
            busy = cpu_pct >= 50. or saturated_share >= .125
            frequency = (1 + sum(event for _, event in self.events)) / (2 + len(self.events))
            similar = [event for old_busy, event in self.events if old_busy == busy]
            conditional = (sum(similar) + 8 * frequency) / (len(similar) + 8)
            self.pending = (threshold, busy, {
                'load_conditioned': conditional, 'historical_frequency': frequency,
                'repeat_last_state': float(self.events[-1][1]) if self.events else frequency,
            })

        spikes = sum(row['spike'] for row in self.scores)
        losses = {key: mean(row['losses'][key] for row in self.scores)
                  for key in self.scores[-1]['losses']} if self.scores else {}
        status = 'collecting'
        if len(self.scores) >= 24 and 3 <= spikes < len(self.scores):
            best = min(losses['historical_frequency'], losses['repeat_last_state'])
            status = ('candidate-ahead' if losses['load_conditioned'] < .95 * best
                      else 'no-baseline-advantage')
        return {'status': status, 'scored': len(self.scores), 'spikes': spikes,
                'brier_scores': losses, 'last_score': latest,
                'next_threshold_ms': self.pending[0] if self.pending else None,
                'next_probabilities': self.pending[2] if self.pending else None,
                'scope': 'Next delay exceeds the previously frozen rolling 90th percentile. Predictive comparison only.'}

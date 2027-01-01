"""Prequential comparison of CPU and memory features on one measured target."""
from collections import deque
from statistics import mean
import math


class SlowdownForecast:
    def __init__(self):
        self.training = deque(maxlen=64)
        self.errors = deque(maxlen=128)
        self.previous = None

    @staticmethod
    def _predict(rows, features, columns):
        targets = [target for _, target in rows]
        target_mean = mean(targets)
        centers = [mean(x[i] for x, _ in rows) for i in columns]
        centered = [[x[i] - center for x, _ in rows] for i, center in zip(columns, centers)]
        gains = [sum(v * (y - target_mean) for v, y in zip(col, targets)) for col in centered]
        variances = [sum(v*v for v in col) + .01 for col in centered]
        if len(columns) == 1:
            weights = [gains[0] / variances[0]]
        else:
            cross = sum(a*b for a, b in zip(*centered))
            det = variances[0]*variances[1] - cross*cross
            weights = [(gains[0]*variances[1] - gains[1]*cross)/det,
                       (gains[1]*variances[0] - gains[0]*cross)/det]
        return max(0., target_mean + sum(w*(features[i] - c)
                                        for w, i, c in zip(weights, columns, centers)))

    def observe(self, cpu, memory, delay):
        values = (cpu, memory, delay)
        if any(value is None or not math.isfinite(value) for value in values):
            self.previous = None
            return {'status': 'unavailable', 'scored': len(self.errors)}
        features = (cpu / 100., memory / 100.)
        if self.previous is not None:
            old_features, forecasts = self.previous
            if forecasts is not None:
                self.errors.append({key: (prediction - delay)**2
                                    for key, prediction in forecasts.items()})
            self.training.append((old_features, delay))

        forecasts = None
        if len(self.training) >= 12:
            rows = list(self.training)
            forecasts = {'cpu_only': self._predict(rows, features, (0,)),
                         'memory_only': self._predict(rows, features, (1,)),
                         'combined': self._predict(rows, features, (0, 1)),
                         'rolling_mean': mean(y for _, y in rows),
                         'persistence': delay}
        self.previous = (features, forecasts)
        result = {'status': 'collecting', 'scored': len(self.errors), 'latest_delay_ms': delay,
                  'target': 'Local timer delay above a requested 10 ms sleep',
                  'scope': 'Predictive association at capture cadence. No causal attribution.'}
        if self.errors:
            scores = {key: mean(row[key] for row in self.errors) for key in self.errors[-1]}
            result['mse_ms_squared'] = scores
            if len(self.errors) >= 24:
                best_other = min(score for key, score in scores.items() if key != 'combined')
                result['status'] = ('combined-ahead' if scores['combined'] < .95 * best_other
                                    else 'no-combined-advantage')
                result['best_comparator'] = min((key for key in scores if key != 'combined'), key=scores.get)
        return result

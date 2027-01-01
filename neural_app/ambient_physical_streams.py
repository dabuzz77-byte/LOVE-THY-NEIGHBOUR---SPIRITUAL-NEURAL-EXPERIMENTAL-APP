"""Local measured telemetry and seeded controls for next-sample forecasting."""
from collections import deque
from statistics import mean
import math
import random
import threading
import time

from .ambient_slowdown import SlowdownForecast


class RollingForecast:
    def __init__(self, adaptive=False):
        self.adaptive = adaptive
        self.candidate_errors = deque(maxlen=24)
        self.candidates = None
        self.selected = "AR(1)"
        self.values = deque(maxlen=48)
        self.errors = deque(maxlen=32)
        self.pending = None

    def observe(self, value):
        if value is None or not math.isfinite(value):
            self.pending = None
            self.values.clear()
            self.errors.clear()
            self.candidate_errors.clear()
            self.candidates = None
            self.selected = "AR(1)"
            return {'status': 'unavailable', 'scored': 0}
        if self.pending is not None:
            self.errors.append(tuple((value - prediction)**2 for prediction in self.pending))
        if self.candidates is not None:
            self.candidate_errors.append({name: (estimate - value)**2
                                          for name, estimate in self.candidates.items()})
        self.values.append(value)
        if len(self.values) >= 8:
            past, following = list(self.values)[:-1], list(self.values)[1:]
            x_mean, y_mean = mean(past), mean(following)
            variance = sum((x - x_mean)**2 for x in past)
            covariance = sum((x - x_mean)*(y - y_mean) for x, y in zip(past, following))
            slope = max(-1., min(1., covariance / variance)) if variance else 0.
            forecast = y_mean + slope * (value - x_mean)
            average = mean(self.values)
            self.candidates = {
                "AR(1)": forecast,
                "Rolling mean": average,
                "Last value": value,
                "Recent mean": mean(list(self.values)[-5:]),
            }
            if self.adaptive and len(self.candidate_errors) >= 8:
                self.selected = min(self.candidates, key=lambda name: mean(
                    row[name] for row in self.candidate_errors))
            self.pending = (self.candidates[self.selected], average, value)

        report = {'status': 'collecting', 'latest': value, 'scored': len(self.errors),
                  'next_predictor': self.selected}
        if self.errors:
            model, average, persistence = map(mean, zip(*self.errors))
            best = min(average, persistence)
            report.update(model_mse=model, mean_mse=average, persistence_mse=persistence,
                          last_squared_errors=dict(zip(
                              ('model', 'mean', 'persistence'), self.errors[-1])),
                          last_ar1_squared_error=self.candidate_errors[-1]['AR(1)'])
            if len(self.errors) >= 12:
                if best <= 1e-12:
                    status = 'baseline-already-exact'
                else:
                    status = 'model-ahead' if model < .95 * best else 'no-baseline-advantage'
                report.update(status=status, gain_over_best=best - model)
        if self.adaptive and self.pending is not None:
            # Keep scoring the challenger even when the safer baseline is preferred.
            supported = report['status'] == 'model-ahead'
            if supported:
                recommendation = self.selected
                recommended_value = self.pending[0]
            else:
                recommendation = "Rolling mean"
                recommended_value = self.pending[1]
            report.update(recommended_predictor=recommendation,
                          recommended_next_value=recommended_value)
        return report


class PhysicalStreamStudy:
    def __init__(self, sensors, delay_probe=None):
        self.delay_probe = delay_probe
        self.slowdown = SlowdownForecast()
        self.sensors = sensors
        self.lock = threading.Lock()
        self.streams = {}
        self.rng = random.Random(58391)
        self.ar = 0.
        self.samples = 0
        self.last_clock = None
        self.latest = None

    def capture(self):
        with self.lock:
            now = time.monotonic()
            if self.latest is not None and now - self.last_clock < .25:
                return {**self.latest, 'fresh': False}
            gap = self.last_clock is not None and now - self.last_clock > 3.
            if gap:
                self.streams.clear()
                self.slowdown = SlowdownForecast()
            values = self.sensors()
            white = self.rng.gauss(0., 1.)
            self.ar = .8 * self.ar + .6 * self.rng.gauss(0., 1.)
            regime = (1 if (self.samples // 12) % 2 else -1) + .3 * self.rng.gauss(0., 1.)
            self.samples += 1
            self.last_clock = now
            controls = {'White noise': white, 'Autoregressive noise': self.ar, 'Shifting mean': regime}
            output = {}
            for origin, sources in (('local telemetry', values), ('seeded control', controls)):
                for name, value in sources.items():
                    learner = self.streams.setdefault(name, RollingForecast(adaptive=name == 'CPU busy (%)'))
                    output[name] = {'origin': origin, **learner.observe(value)}
            delay = self.delay_probe() if self.delay_probe else None
            slowdown = self.slowdown.observe(values.get('CPU busy (%)'), values.get('Memory used (%)'), delay)
            self.latest = {'capture': self.samples, 'fresh': True, 'gap_reset': gap,
                           'sources': output, 'slowdown_forecast': slowdown, 'model_calls': 0, 'observed_at': time.time(),
                           'scope': 'Next sample, scored before fit; rolling errors are descriptive.'}
            return self.latest

    def evidence(self):
        """Share measured-source evidence without initiating another capture."""
        with self.lock:
            if self.latest is None:
                return {'status': 'waiting', 'sources': {}}
            report = self.latest
            age = time.monotonic() - self.last_clock
            sources = {}
            for name, row in report['sources'].items():
                if row['origin'] != 'local telemetry':
                    continue
                fields = ('status', 'scored', 'latest', 'model_mse', 'mean_mse',
                          'persistence_mse', 'recommended_predictor')
                sources[name] = {key: row[key] for key in fields if key in row}
                if age > 30 and sources[name]['status'] != 'unavailable':
                    sources[name]['status'] = 'stale'
            return {'status': 'fresh' if age <= 30 else 'stale',
                    'capture': report['capture'], 'observed_at': report['observed_at'],
                    'sources': sources, 'slowdown_forecast': report['slowdown_forecast'] if age <= 30 else None,
                    'external_action': False, 'model_calls': 0}


def read_host_telemetry():
    """Read local OS counters and sensors when the platform exposes them."""
    try:
        import psutil
    except ImportError:
        return dict.fromkeys(('CPU busy (%)', 'Memory used (%)', 'CPU clock (MHz)',
                              'Battery charge (%)', 'Thermal sensor (°C)'))

    def read(fn):
        try:
            return fn()
        except (AttributeError, OSError, psutil.Error, StopIteration):
            return None

    return {
        'CPU busy (%)': read(lambda: psutil.cpu_percent(interval=.05)),
        'Memory used (%)': read(lambda: psutil.virtual_memory().percent),
        'CPU clock (MHz)': read(lambda: psutil.cpu_freq().current),
        'Battery charge (%)': read(lambda: psutil.sensors_battery().percent),
        'Thermal sensor (°C)': read(lambda: next(
            entry.current for key, entries in sorted(psutil.sensors_temperatures().items())
            for entry in entries if entry.current is not None)),
    }

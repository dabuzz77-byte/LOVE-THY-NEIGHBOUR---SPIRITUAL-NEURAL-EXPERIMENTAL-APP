"""Continuously test supplemental slowdown hypotheses beside the original field."""
from collections import deque
from random import Random
from statistics import mean, quantiles
from threading import Event, Lock, Thread
import math
import time

from .ambient_slowdown import SlowdownForecast
from .ambient_delay_spikes import DelaySpikeStudy
from .ambient_hypothesis_switches import HypothesisSwitches


class ExtendedAmbientField:
    def __init__(self, sample, original_evidence, interval=1.):
        self.sample = sample
        self.original_evidence = original_evidence
        self.interval = interval
        self.lock = Lock()
        self.stop = Event()
        self.thread = Thread(target=self._run, name='ambient-extended-field', daemon=True)
        self.training = deque(maxlen=64)
        self.errors = deque(maxlen=128)
        self.residuals = deque(maxlen=64)
        self.coverage = deque(maxlen=128)
        self.spike_study = DelaySpikeStudy()
        self.pending = None
        self.sequence = 0
        self.latest = None
        self.seed = 62493
        self.hypotheses = {
            'cpu_only': (0,), 'memory_only': (1,), 'core_peak_only': (2,),
            'cpu_memory': (0, 1), 'cpu_core_peak': (0, 2), 'memory_core_peak': (1, 2),
            'saturated_cpu_share': (3,), 'cpu_and_saturated_share': (0, 3),
        }
        order = list(self.hypotheses)
        randomizer = Random(self.seed)
        randomizer.shuffle(order)
        self.workload_order = ['idle', 'steady CPU', 'bursty CPU and memory']
        randomizer.shuffle(self.workload_order)
        self.hypotheses = {name: self.hypotheses[name] for name in order}
        self.switches = HypothesisSwitches((*self.hypotheses, "load_conditioned_spike"))

    def start(self):
        self.thread.start()

    def close(self):
        self.stop.set()
        if self.thread.is_alive():
            self.thread.join(timeout=2.)

    def _run(self):
        while not self.stop.is_set():
            try:
                self.observe(self.sample())
            except (OSError, RuntimeError, ValueError):
                self.observe(None)
            self.stop.wait(self.interval)

    def observe(self, sample):
        if sample is None or not all(math.isfinite(value) for value in sample):
            self.pending = None
            self.switches.interrupt()
            with self.lock:
                self.latest = {'status': 'unavailable', 'sequence': self.sequence,
                               'spike_forecast': self.spike_study.observe(None),
                               'hypothesis_switches': self.switches.view()}
            return
        cpu, memory, core, delay, saturated_share = sample
        spike_forecast = self.spike_study.observe(delay, cpu, saturated_share)
        features = (cpu / 100., memory / 100., core / 100., saturated_share)
        scored_errors = None
        if self.pending:
            previous, forecasts, band = self.pending
            if forecasts:
                scored_errors = {name: (estimate - delay)**2 for name, estimate in forecasts.items()}
                self.errors.append(scored_errors)
                self.residuals.append(delay - forecasts['rolling_mean'])
                if band:
                    self.coverage.append(band[0] <= delay <= band[1])
            self.training.append((previous, delay))

        forecasts, band = None, None
        if len(self.training) >= 12:
            rows = list(self.training)
            forecasts = {name: SlowdownForecast._predict(rows, features, columns)
                         for name, columns in self.hypotheses.items()}
            forecasts.update(rolling_mean=mean(y for _, y in rows), persistence=delay)
            if len(self.residuals) >= 16:
                cuts = quantiles(self.residuals, n=10, method='inclusive')
                center = forecasts['rolling_mean']
                band = [max(0., center + cuts[0]), max(0., center + cuts[-1])]
        self.pending = features, forecasts, band
        scores = ({name: mean(row[name] for row in self.errors) for name in self.errors[-1]}
                  if self.errors else {})
        compared = len(self.errors) >= 24
        winner = min(scores, key=scores.get) if compared else None
        base = min(scores['rolling_mean'], scores['persistence']) if compared else None
        beats_baseline = bool(winner in self.hypotheses and scores[winner] < .95 * base)
        if not compared:
            next_test = 'Gather more matched future observations.'
        elif beats_baseline:
            next_test = f'Retest {winner.replace("_", " ")} under a separate workload.'
        else:
            next_test = 'Keep the best baseline and compare a fresh window with a different workload.'
        self.sequence += 1
        self.switches.observe(self.sequence, scored_errors, spike_forecast.get('last_score'))
        switches = self.switches.view()
        forecast_actions = {}
        if forecasts:
            baseline = min(('rolling_mean', 'persistence'), key=lambda key: scores.get(key, float('inf')))
            eligible = [name for name in self.hypotheses
                        if switches[name]['actions']['forecast_use']['can'] == 1]
            selected = min(eligible, key=scores.get) if eligible else baseline
            forecast_actions['timer_delay'] = {
                'selected': selected, 'value': forecasts[selected], 'baseline': baseline,
                'can': switches[selected]['actions']['forecast_use']['can'] if eligible else None,
                'uses_hypothesis': bool(eligible), 'committed_after_capture': self.sequence,
            }
        probabilities = spike_forecast.get('next_probabilities')
        if probabilities:
            losses = spike_forecast['brier_scores']
            baseline = min(('historical_frequency', 'repeat_last_state'),
                           key=lambda key: losses.get(key, float('inf')))
            can = switches['load_conditioned_spike']['actions']['forecast_use']['can']
            selected = 'load_conditioned' if can == 1 else baseline
            forecast_actions['delay_spike'] = {
                'selected': selected, 'value': probabilities[selected], 'baseline': baseline,
                'can': can, 'uses_hypothesis': can == 1, 'committed_after_capture': self.sequence,
            }
        with self.lock:
            self.latest = {
                'status': ('candidate-ahead' if beats_baseline else 'baseline-retained') if compared else 'collecting',
                'sequence': self.sequence, 'observed_at': time.time(),
                'features': {'cpu_pct': cpu, 'memory_pct': memory, 'busiest_logical_cpu_pct': core, 'saturated_logical_cpu_share': saturated_share},
                'scored': len(self.errors), 'mse_ms_squared': scores, 'lowest_error': winner,
                'last_squared_errors': scored_errors, 'spike_forecast': spike_forecast,
                'core_ablation_gain': (scores['cpu_only'] - scores['cpu_core_peak']) if compared else None,
                'saturated_share_gain': (scores['cpu_only'] - scores['cpu_and_saturated_share']) if compared else None,
                'typical_delay_ms': forecasts['rolling_mean'] if forecasts else None,
                'next_delay_band_ms': band, 'nominal_coverage': .8,
                'observed_coverage': mean(self.coverage) if self.coverage else None,
                'coverage_checks': len(self.coverage), 'hypothesis_seed': self.seed,
                'hypothesis_order': list(self.hypotheses), 'hypothesis_switches': switches, 'forecast_actions': forecast_actions,
                'proposed_workload_order': list(self.workload_order), 'next_test': next_test,
            }

    def view(self):
        with self.lock:
            latest = dict(self.latest or {'status': 'waiting', 'sequence': 0})
        return {**latest, 'original_field': self.original_evidence(), 'model_calls': 0,
                'external_action': False,
                'scope': 'Passive local timer measurements. Seeded hypothesis order; no workload changed.'}

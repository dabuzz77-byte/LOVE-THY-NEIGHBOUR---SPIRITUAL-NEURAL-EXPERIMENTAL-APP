"""Explicit ambient sources feeding bounded native thinking and forecast checks."""
from collections import OrderedDict, defaultdict, deque
from datetime import datetime, timezone
import copy
import math
from threading import Lock
import time

from .authorization_review import review
from .section_mind import SectionMind

# Each adapter preserves its own measurement basis and units.
LANES = {
    'atmosphere': ('Atmosphere', 'Published model estimates', 'Track weather changes and coverage.', 10800),
    'solarobservatory': ('Solar observatory', 'Provider measurements', 'Check solar wind and magnetic changes on their own timescales.', 1800),
    'routermonitor': ('Router and Wi-Fi', 'Local measurements', 'Compare later latency and traffic with their own baselines.', 30),
    'systemfractal': ('System fractal', 'Local measurements', 'Distinguish resource pressure from a proposed diagnosis.', 90),
    'particleflux': ('Ambient field', 'Generated signal', 'Study the composition of generated character samples.', 60),
    'ambientcombined': ('Combined cursor cloud', 'Generated signal', 'Test the next capture of the visualizer’s selected streams.', 60),
    'animalcams': ('Animal live cams', 'Provider page context', 'Track which public camera pages have usable descriptions.', 3600),
    'ambientflowsummary': ('Ambient flow summary', 'Transport receipts', 'Check how many named inputs have fresh delivery receipts.', 30),
}


def timestamp(value, *, provider_utc=False):
    if isinstance(value, str):
        try:
            stamp = datetime.fromisoformat(value.replace('Z', '+00:00'))
            if stamp.tzinfo is None and provider_utc:
                stamp = stamp.replace(tzinfo=timezone.utc)
            return stamp.timestamp() if stamp.tzinfo is not None else None
        except (ValueError, OverflowError, OSError):
            return None
    return value if type(value) in (int, float) and math.isfinite(value) else None


def usable(value):
    return type(value) in (int, float) and math.isfinite(value) and abs(value) <= 1e90


def source_metric(source, label, unit, value, observed_at, sequence):
    return dict(source=source, label=label, unit=unit, value=value, observed_at=timestamp(observed_at, provider_utc=source.startswith(('Open-Meteo', 'NOAA SWPC'))),
                sequence=sequence)


class AmbientMind:
    cadence = 5
    stream_limit = 28

    def __init__(self, atmosphere, rails, router, system, video, physical_streams=None):
        self.physical_streams = physical_streams
        self.extended_field = None
        self.atmosphere, self.rails, self.router = atmosphere, rails, router
        self.system, self.video = system, video
        self.section = SectionMind()
        self.lock = Lock()
        self.next_at = 0
        self.rows = {}
        self.history = defaultdict(lambda: deque(maxlen=24))
        self.last_samples = OrderedDict()
        self.latest_streams = {}
        self.generated_streams = OrderedDict()
        self.combined_stream = None
        self.weather_cache = None
        self.sequence = 0

    def weather(self):
        if not self.atmosphere.enabled:
            return []
        sequence = self.atmosphere.sequence
        if self.weather_cache is None or self.weather_cache['sequence'] != sequence:
            self.weather_cache = self.atmosphere.signal()
        signal = self.weather_cache
        baseline = signal['balanced_baseline']
        return [
            source_metric('Open-Meteo coarse grid', 'Area-weighted temperature', '°C',
                          baseline['global'].get('temperature_2m', {}).get('area_weighted_mean'),
                          signal['source_time'], signal['source_time']),
            source_metric('Open-Meteo coarse grid', 'Temperature area coverage', '%',
                          100 * baseline['global'].get('temperature_2m', {}).get('global_area_coverage_fraction', 0),
                          signal['source_time'], signal['source_time']),
        ]

    def solar(self):
        if not self.atmosphere.enabled:
            return []
        metrics = []
        with self.rails.lock:
            for key, field, label, unit in (
                    ('solar_plasma', 'proton_speed', 'Solar wind proton speed', 'km/s'),
                    ('solar_magnetic', 'bt', 'Magnetic field magnitude', 'nT')):
                snapshot = self.rails.sources.get(key, {})
                rows = snapshot.get('raw')
                if not isinstance(rows, list):
                    continue
                for row in reversed(rows[-24:]):
                    if not isinstance(row, dict):
                        continue
                    try:
                        value = float(row.get(field))
                    except (TypeError, ValueError):
                        continue
                    if usable(value) and timestamp(row.get('time_tag'), provider_utc=True) is not None:
                        metrics.append(source_metric('NOAA SWPC ' + key, label, unit, value,
                                                     row['time_tag'], row['time_tag']))
                        break
        return metrics

    def network(self):
        if not self.router.enabled:
            return []
        with self.router.lock:
            row = self.router.history[-1] if self.router.history else {}
        return [source_metric('Local router', label, unit, value, row.get('time'), row.get('time'))
                for label, unit, value in (
                    ('Probe latency', 'ms', row.get('probe', {}).get('latency_ms')),
                    ('Received traffic', 'bytes/s', row.get('bytes_received_per_second')))]

    def resources(self):
        row = self.system.view()
        return [source_metric('System fractal aggregate', label, '%', row.get('metrics', {}).get(field),
                              row.get('time'), row.get('sequence'))
                for label, field in (('CPU load', 'cpu_percent'), ('Memory load', 'memory_percent'))]

    def generated(self, origin, event):
        payload = event.get('payload', {}) if event else {}
        text = payload.get('text')
        if (payload.get('stochastic') is not True or payload.get('predefined_text') is not False
                or payload.get('contains_model_text') is not False or not isinstance(text, str) or not text):
            return []
        sample = text[:4096]
        source = (payload.get('name') or origin) if origin == 'ambient-source-stream' else origin
        if not isinstance(source, str):
            return []
        source = source[:100]
        metrics = [('Sample length', 'characters', len(sample)),
                   ('Distinct characters', 'characters', len(set(sample))),
                   ('Binary character share', '%', 100 * sum(c in '01' for c in sample) / len(sample))]
        if len(sample) > 1:
            metrics.append(('Adjacent characters repeated', '%',
                            100 * sum(a == b for a, b in zip(sample, sample[1:])) / (len(sample) - 1)))
        return [source_metric(source, label, unit, value, event['time'], event['sequence'])
                for label, unit, value in metrics]

    def cameras(self):
        if not self.video.enabled:
            return []
        with self.video.lock:
            records = list(self.video.records.values())
        found = [r for r in records if r.get('status') == 'source-page-retrieved'
                 and time.time() - r.get('checked', 0) <= LANES['animalcams'][3]]
        checked = max((r.get('checked', 0) for r in records), default=None)
        return [source_metric('Official camera provider pages', 'Fresh page descriptions', 'pages',
                              len(found), checked, (checked, len(found)))]

    def observe(self, event):
        origin = event['origin']
        if origin not in ('ambient-source-stream', 'combined-3d-cloud', 'global-atmosphere',
                          'ambience-dual-rail', 'ambient-video-context', 'system-fractal'):
            return
        payload = event['payload']
        record = {key: event[key] for key in ('sequence', 'time')}
        if origin in ('ambient-source-stream', 'combined-3d-cloud'):
            if not isinstance(payload, dict):
                return
            record['payload'] = {key: payload.get(key) for key in
                                 ('name', 'stochastic', 'predefined_text', 'contains_model_text')}
            text = payload.get('text')
            if not (payload.get('stochastic') is True and payload.get('predefined_text') is False
                    and payload.get('contains_model_text') is False and isinstance(text, str) and text):
                return
            record['payload']['text'] = text[:4096]
            if origin == 'ambient-source-stream':
                name = payload.get('name')
                if not isinstance(name, str) or not name.strip():
                    return
                record['payload']['name'] = name.strip()[:100]
                with self.lock:
                    name = record['payload']['name']
                    prior = self.generated_streams.get(name)
                    self.latest_streams[origin] = {'sequence': event['sequence'], 'time': event['time']}
                    if prior and prior['payload']['text'] == record['payload']['text']:
                        # An identical delivery is transport activity, not a second observation.
                        return
                    self.generated_streams[name] = record
                    self.generated_streams.move_to_end(name)
                    while len(self.generated_streams) > self.stream_limit:
                        self.generated_streams.popitem(last=False)
                return
            else:
                with self.lock:
                    prior = self.combined_stream
                    if not prior or prior['payload']['text'] != record['payload']['text']:
                        self.combined_stream = record
                    self.latest_streams[origin] = {'sequence': event['sequence'], 'time': event['time']}
                return
        with self.lock:
            self.latest_streams[origin] = record

    def tick(self):
        now = time.monotonic()
        if now < self.next_at:
            return
        self.next_at = now + self.cadence
        moment = time.time()
        with self.lock:
            latest = dict(self.latest_streams)
            generated = list(self.generated_streams.values())
            combined = self.combined_stream
        active = [event for event in latest.values()
                  if moment - event['time'] <= LANES['ambientflowsummary'][3]]
        flow = [source_metric('Authenticated local ambient bus', 'Fresh source routes', 'routes',
                              len(active), moment, tuple(sorted(event['sequence'] for event in active)))]
        inputs = {
            'atmosphere': self.weather(), 'solarobservatory': self.solar(), 'routermonitor': self.network(),
            'systemfractal': self.resources(), 'animalcams': self.cameras(), 'ambientflowsummary': flow,
            'particleflux': [item for event in reversed(generated)
                             for item in self.generated('ambient-source-stream', event)],
            'ambientcombined': self.generated('combined-3d-cloud', combined),
        }
        rows = {}
        for key, (title, basis, question, max_age) in LANES.items():
            metrics = []
            for item in inputs[key]:
                if not usable(item['value']) or item['observed_at'] is None:
                    continue
                stamp = item['observed_at']
                fresh = -60 <= moment - stamp <= max_age
                identity = (key, item['source'], item['label'])
                # Context can be counted and timestamped. It is not a forecast of animal activity.
                forecast = None
                if key not in ('animalcams', 'ambientflowsummary') and fresh:
                    old = self.last_samples.get(identity)
                    sample_id = item['sequence']
                    if old is None or stamp >= old[0] and sample_id != old[1]:
                        checked = self.section.process({
                            'id': key + '/' + item['label'], 'source': item['source'],
                            'parent_event': item['sequence'], 'title': title,
                            'observations': [{'path': [item['label'], item['unit']], 'value': item['value']}],
                        })
                        forecast = checked['forecast_tests'][0]
                        self.last_samples[identity] = (stamp, sample_id, forecast)
                        self.last_samples.move_to_end(identity)
                        self.history[identity].append(item['value'])
                    else:
                        forecast = old[2]
                metrics.append({**item, 'fresh': fresh, 'forecast': forecast,
                                'history': list(self.history.get(identity, ()))})
            fresh_count = sum(item['fresh'] for item in metrics)
            state = ('context' if key == 'animalcams' else 'checked') if fresh_count else (
                'stale' if metrics else 'waiting')
            rows[key] = {'id': key, 'title': title, 'basis': basis, 'question': question,
                         'status': state, 'metrics': metrics, 'fresh_metrics': fresh_count}
        while len(self.last_samples) > 128:
            identity = next(iter(self.last_samples))
            self.last_samples.pop(identity)
            self.history.pop(identity, None)
        with self.lock:
            self.rows = rows
            self.sequence += 1

    def view(self):
        with self.lock:
            rows = copy.deepcopy(list(self.rows.values()))
            sequence = self.sequence
        if not rows:
            rows = [{'id': key, 'title': title, 'basis': basis, 'question': question,
                     'status': 'waiting', 'metrics': [], 'fresh_metrics': 0}
                    for key, (title, basis, question, _) in LANES.items()]
        now = time.time()
        for row in rows:
            cutoff = LANES[row['id']][3]
            for metric in row['metrics']:
                metric['fresh'] &= -60 <= now - metric['observed_at'] <= cutoff
                if not metric['fresh']:
                    metric['forecast'] = None
            row['fresh_metrics'] = sum(metric['fresh'] for metric in row['metrics'])
            if row['metrics'] and not row['fresh_metrics']:
                row['status'] = 'stale'
        tested = sum(metric['forecast']['tested'] for row in rows for metric in row['metrics']
                     if metric.get('forecast'))
        guard = review({'domain': 'learning', 'goal': 'Evaluate locally available ambient observations',
                        'operation': 'Read, compare and forecast source-specific signals', 'target': 'Ambient Thinking Mind'})
        agenda = []
        for row in rows:
            for metric in row['metrics']:
                check = (metric.get('forecast') or {}).get('previous_test')
                if metric['fresh'] and check and check['anomaly']:
                    agenda.append({'lane': row['id'], 'priority': 0, 'title': metric['label'] + ' changed unexpectedly',
                                   'detail': 'Compare the next reading at the same source before drawing a conclusion.'})
            if row['status'] == 'stale':
                agenda.append({'lane': row['id'], 'priority': 1, 'title': row['title'] + ' is stale',
                               'detail': 'Wait for a current provider reading before scoring another estimate.'})
            elif row['status'] == 'waiting':
                agenda.append({'lane': row['id'], 'priority': 2, 'title': row['title'] + ' is waiting',
                               'detail': 'Inspect the source for an available observation.'})
        extension = self.extended_field.view() if self.extended_field else None
        if extension is not None:
            extension['original_ambient_context'] = {
                'sequence': sequence,
                'lanes': [{'id': row['id'], 'status': row['status'],
                           'fresh_metrics': row['fresh_metrics']} for row in rows],
            }
        return {'sequence': sequence, 'cadence_seconds': self.cadence, 'lanes': rows,
                'attention': sorted(agenda, key=lambda item: item['priority'])[:4],
                'fresh_lanes': sum(bool(row['fresh_metrics']) for row in rows),
                'rolling_forecast_checks': tested, 'four_way_review': guard, 'model_calls': 0,
                'physical_forecast_evidence': self.physical_streams.evidence() if self.physical_streams else None,
                'extended_field': extension}

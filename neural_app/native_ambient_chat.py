"""Answer explicit ambient questions from the Thinking Mind's checked receipts."""
import re
from datetime import datetime, timezone

SOURCES = {
    'atmosphere': r'\b(?:weather|atmospher\w*|temperatures?|humidity)\b',
    'solarobservatory': r'\b(?:solar|proton|solar wind|magnetic field|space weather)\b',
    'routermonitor': r'\b(?:router|wi-?fi|probe latency|network traffic|received traffic|gateway)\b',
    'systemfractal': r'\b(?:cpu|processor load|system load|memory (?:load|use|usage|forecast)|ram|resource pressure|machine resources)\b',
    'particleflux': r'\b(?:ambient field|particle field|generated characters|particle stream)\b',
    'ambientcombined': r'\b(?:cursor(?:s| cloud)?|combined cloud|visualizer(?:’s|\x27s)? captures?)\b',
    'animalcams': r'\b(?:animal cams?|wildlife|animals?|camera (?:pages?|feeds?|streams?)|zoo cams?)\b',
    'ambientflowsummary': r'\b(?:ambient bus|source routes?|bus arrivals|ambient delivery|transport receipts?)\b',
}
QUESTION = re.compile(
    r'^(?:please\s+)?(?:what|what\x27s|which|why|how|is|are|has|have|did|does|do|can|could|'
    r'show|check|tell|give|report|compare|list|summari[sz]e|read)\b', re.I)
LOCAL = re.compile(r'\b(?:current|latest|local|live|recent|readings?|samples?|fresh|stale|measur\w*|'
                   r'checked|monitor|right now|our|my|forecast|predict|observ\w*|evidence|receipts?)\b')
ALL = re.compile(r'\b(?:ambient (?:checks?|inputs?|lanes?|sources?|signals?|readings?)|ambient thinking mind|extended ambient field)\b')
FORECAST = re.compile(r'\b(?:forecast|predict\w*|estimate|next reading|error|trend|baseline|slowdowns?|timer delay|hypothes\w*|replicat\w*|enable bits?)\b')
AVAILABILITY = re.compile(r'\b(?:fresh|stale|available|unavailable|missing|waiting|next checks?)\b')
CAUSAL = re.compile(r'\b(?:why|cause\w*|explain\w*|because|responsible|driving|reason for)\b')


def fmt(value):
    return f'{value:,.4g}'


def metric_answer(metric, prediction):
    name, unit = metric['label'], metric['unit']
    stamp = datetime.fromtimestamp(metric['observed_at'], timezone.utc).strftime('%b %d %H:%M:%S UTC')
    if not metric['fresh']:
        return f'{name}: the last retained reading was {fmt(metric["value"])} {unit} at {stamp}. It is stale.'
    line = f'{name}: {fmt(metric["value"])} {unit} at {stamp}.'
    if prediction:
        forecast = metric.get('forecast')
        if not forecast:
            return line + ' There is no current estimate for this measurement.'
        method = 'last reading' if forecast['method'] == 'persistence' else 'recent trend'
        line += f' Next reading estimate: {fmt(forecast["next_prediction"])} {unit}, using the {method}.'
        previous = forecast.get('previous_test')
        if previous:
            line += (f' The previous estimate missed by {fmt(previous["absolute_error"])} {unit}. '
                     f'Recent scored comparisons: {forecast["tested"]}.')
        else:
            line += ' The next independent capture will provide the first check.'
    return line


def answer(text, mind):
    if mind is None or len(text) > 1800:
        return None
    query = text.strip().lower().replace('’', "'")
    if not QUESTION.match(query):
        return None
    selection = [key for key, pattern in SOURCES.items() if re.search(pattern, query)]
    all_sources = bool(ALL.search(query))
    if not selection and not all_sources:
        return None
    if not all_sources and not LOCAL.search(query) and not (
            set(selection) & {'routermonitor', 'ambientcombined', 'ambientflowsummary'}
            or AVAILABILITY.search(query)):
        return None
    report = mind.view()
    brief = not selection or len(selection) > 4
    lanes = [row for row in report['lanes'] if brief or row['id'] in selection]
    prediction = bool(FORECAST.search(query))
    physical = report.get('physical_forecast_evidence') if prediction and (brief or 'systemfractal' in selection or 'particleflux' in selection) else None
    # Weather mentions in “space weather” refer to solar observations unless terrestrial weather was requested too.
    if 'space weather' in query and 'solarobservatory' in selection and not re.search(
            r'\b(?:terrestrial|local weather|atmosphere|humidity|temperatures?)\b', query):
        lanes = [row for row in lanes if row['id'] != 'atmosphere']
    lines = []
    statuses = {'waiting':'waiting for a usable observation', 'stale':'latest observations are stale',
                'context':'fresh provider-page context', 'checked':'fresh checked input'}
    if brief:
        lines.append(f'{report["fresh_lanes"]} of {len(report["lanes"])} ambient lanes have fresh inputs.')
    for lane in lanes:
        lines.append(f'{lane["title"]} · {lane["basis"]} · {statuses[lane["status"]]}.')
        if not brief:
            metrics = lane['metrics']
            if lane['id'] == 'particleflux':
                sources = list(dict.fromkeys(metric['source'] for metric in metrics))
                named = [source for source in sources if source.lower() in query]
                shown = named or sources[:3]
                if sources:
                    lines.append(f'{len(sources)} named software streams retained. Showing {len(shown)}; each is compared with its own prior captures.')
                metrics = [metric for metric in metrics if metric['source'] in shown]
            for metric in metrics:
                if lane['id'] == 'particleflux':
                    lines.append(metric['source'] + ' · ' + metric_answer(metric, prediction))
                    continue
                lines.append(metric_answer(metric, prediction))
        if lane['id'] == 'animalcams' and not brief:
            lines.append('The receipts describe provider pages. Animal activity, video, and sound are unobserved here.')
        if lane['id'] == 'atmosphere' and not brief:
            lines.append('This is a coarse source-reported weather grid, with coverage shown separately.')
    if physical:
        if physical['status'] == 'fresh':
            lines.append('Live local forecast comparison · capture ' + str(physical['capture']) + '.')
            slowdown = physical.get('slowdown_forecast')
            if slowdown and re.search(r'\b(?:slowdowns?|timer delay|together|jointly)\b', query):
                lines.append(f'Timer slowdown: {slowdown["status"]}; {slowdown["scored"]} matched forecasts.')
                scores = slowdown.get('mse_ms_squared', {})
                if scores:
                    lines.append('Squared error (ms²): ' + ', '.join(
                        name.replace('_', ' ') + ' ' + fmt(mse) for name, mse in scores.items()) + '.')
                lines.append('The target is local timer delay. This tests prediction and leaves the cause unresolved.')
            for name, row in physical['sources'].items():
                if ('cpu' in query or 'processor' in query) and not name.startswith('CPU'):
                    continue
                if ('memory' in query or 'ram' in query) and not ('cpu' in query or 'processor' in query) and not name.startswith('Memory'):
                    continue
                line = name + ': ' + row['status'].replace('-', ' ') + '.'
                if 'model_mse' in row:
                    line += (f' {row["scored"]} next-sample scores. Squared error: '
                             f'{fmt(row["model_mse"])} model, {fmt(row["mean_mse"])} rolling mean, '
                             f'{fmt(row["persistence_mse"])} last value.')
                if 'recommended_predictor' in row:
                    line += ' Recommended: ' + row['recommended_predictor'] + '.'
                lines.append(line)
        else:
            lines.append('Live local forecast comparison is ' + physical['status'] + '. Start a fresh capture in Ambient Field.')
    extension = report.get('extended_field')
    if prediction and extension and re.search(r'\b(?:hypothes\w*|replicat\w*|enable bit|extended field)\b', query):
        controls = extension.get('hypothesis_switches', {})
        queued = [name.replace('_', ' ') for name, row in controls.items() if row.get('actions', {}).get('replication', {}).get('can') == 1]
        usable_forecasts = [name.replace('_', ' ') for name, row in controls.items()
                            if row.get('actions', {}).get('forecast_use', {}).get('can') == 1]
        unknown = sum(row['evidence'] is None for row in controls.values())
        lines.append(f'Extended Ambient Field: {len(controls)} hypothesis switches, {unknown} unresolved. ' +
                     ('Passive replication queued for ' + ', '.join(queued) + '.' if queued else 'No replication currently queued.'))
        lines.append('Forecast use permitted for ' + ', '.join(usable_forecasts) + '.' if usable_forecasts else 'Hypothesis forecast use is held; the baseline remains selected.')
    else:
        controls = None
    if CAUSAL.search(query):
        lines.append('These checks describe observations and forecast errors. A cause would require separate evidence or a controlled comparison.')
    if AVAILABILITY.search(query) and 'next check' in query:
        lines.extend(item['detail'] for item in report.get('attention', [])
                     if brief or item['lane'] in selection)
    lines.append('Four Way Review applied. Authority remains unknown, and no action was authorized.')
    return {'answer':'\n'.join(lines), 'status':'complete', 'model_calls':0,
            'ambient_receipt':{'sequence':report['sequence'], 'physical_forecast':physical, 'hypothesis_switches':controls, 'lanes':[{
                'id':lane['id'], 'status':lane['status'],
                'receipts':[{'source':metric['source'], 'sequence':metric['sequence'],
                             'observed_at':metric['observed_at'], 'fresh':metric['fresh']}
                            for metric in lane['metrics']]} for lane in lanes]},
            'four_way_review':report['four_way_review']}

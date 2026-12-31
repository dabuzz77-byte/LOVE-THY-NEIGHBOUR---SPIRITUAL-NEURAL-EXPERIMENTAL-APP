"""Retrieve existing evidence, run bounded checks, and separate findings from hypotheses."""
import math
import re
import time
from statistics import mean
from urllib.parse import urlsplit

from .deep_engine_studies import STATIONS, operands
from .native_ambient_chat import SOURCES, fmt

ROUTES = {
    'flux-bus': r'\b(?:registers?)\b.*\b(?:bits?|flip\w*|invert\w*)\b|\b(?:bits?|flip\w*|invert\w*)\b.*\bregisters?\b',
    'postscarcity': r'\b(?:postscarcity|post-scarcity|forecast|simulation|provision model)\b.*\b(?:food|pantry|scarcity|comfort|automation|provision|access)\b|\b(?:food|pantry|scarcity|comfort|automation|provision|access)\b.*\b(?:forecast|simulation|model)\b',
    'inference-observatory': r'\b(?:intent screen|quarantin\w*|uplift|exploitation index)\b',
}
STOP = set('what which when why how this that with from do does did have about show would could can should under use check compare proof really current local latest likely reason data evidence available evidence tells tell say the and are was our for into result'.split())


def words(text):
    return set(re.findall(r'[a-z][a-z0-9]{2,}', text.lower())) - STOP


def compatible_urls(url):
    try:
        target = urlsplit(url)
        return target.scheme in ('http','https') and bool(target.hostname) and not target.username and not target.password
    except (TypeError, ValueError):
        return False


def evidence_row(source, kind, detail, check, passed, role, reference=None):
    return {'source':source,'kind':kind,'detail':detail,'check':check,'passed':passed,
            'role':role,'reference':reference}


def owning_route(question):
    return next((name for name, pattern in ROUTES.items() if re.search(pattern,question,re.I)), None)


def run_probe(question, coordinator):
    station = owning_route(question)
    if not station:
        return None
    title, route, _ = STATIONS[station]
    samples = []
    for case in (0, 1):
        values = operands(station,case)
        for attempt in range(12):
            try:
                result = coordinator.run_original_tasks({route:values})['results'][0]
                samples.append({'label':f'Controlled fixture {case + 1}','inputs':values,
                                'output':result.get('output'),'verified':result['verified'] is True,
                                'checks':result.get('checks',{})})
                break
            except ValueError as error:
                if 'processing batch is running' not in str(error).lower() or attempt==11:
                    return {'station':station,'route':route,'title':title,'samples':samples,
                            'error':str(error)}
                time.sleep(.15)
    return {'station':station,'route':route,'title':title,'samples':samples}


def checked_probe(probe):
    if not probe:
        return [], None
    rows = []
    gaps = []
    for sample in probe['samples']:
        output = sample['output'] or {}
        expected = sample['inputs']
        independent = None
        detail = 'The engine did not return a complete receipt.'
        if probe['station']=='flux-bus' and 'updated_registers' in output:
            indexes = {rail:[i for i,(a,b) in enumerate(zip(expected[rail],bits)) if a != int(b)]
                       for rail,bits in output['updated_registers'].items()}
            independent = (set(indexes)=={'ice','fire'} and
                           all(len(output['updated_registers'][rail])==14 and changes==[10]
                               for rail,changes in indexes.items()))
            detail = ', '.join(rail + ' changed at ' + ', '.join(map(str, positions))
                               for rail,positions in indexes.items()) + '.'
        elif probe['station']=='postscarcity' and 'predicted' in output:
            predicted, reference = output['predicted'],output['rule_reference']
            if predicted and set(predicted)==set(reference):
                gaps.append(mean(abs(value-reference[key]) for key,value in predicted.items()))
                independent = all(math.isfinite(value) for value in (*predicted.values(),*reference.values()))
                detail = f'Forecast and its internal rule reference differ by {fmt(gaps[-1])} percentage points on average.'
        elif probe['station']=='inference-observatory' and 'decision' in output:
            should_block = expected['exploitation_index'] > 0
            observed_block = output['decision']=='QUARANTINED'
            independent = observed_block==should_block
            detail = 'The fixture with exploitation was quarantined.' if should_block and observed_block else (
                f"The fixture with exploitation index {fmt(expected['exploitation_index'])} produced {output['decision']}.")
        passed = sample['verified'] and independent is True
        rows.append(evidence_row(probe['title'],'controlled local fixture', detail,
                                 'Recomputed from the returned values and checked against the supplied fixture.',
                                 passed,'experiment',sample['label']))
    if probe.get('error'):
        rows.append(evidence_row(probe['title'],'controlled local fixture',
                     probe['error'],'The probe did not complete.',False,'experiment'))
    if not rows:
        return rows, None
    clean = sum(row['passed'] is True for row in rows)
    if probe['station']=='flux-bus' and clean==len(rows):
        result = f'In {clean} controlled register cases, only zero-based index 10 changed in both registers.'
    elif probe['station']=='postscarcity' and gaps and clean==len(rows):
        result = f'Across {clean} controlled simulations, the forecast differed from its own rule reference by {fmt(mean(gaps))} percentage points on average. These checks do not estimate real pantry demand.'
    elif probe['station']=='inference-observatory' and clean==len(rows):
        result = 'The two controlled cases distinguish the fixture with reported exploitation from the one without it. A real proposal requires independently grounded inputs.'
    else:
        result = f'{clean} of {len(rows)} controlled checks passed. An incomplete or failed check leaves the result unresolved.'
    return rows, result


def public_rows(question, candidates):
    terms = words(question)
    seen = set()
    ranked = []
    for row in candidates:
        excerpt = row.get('excerpt') or ''
        if not compatible_urls(row.get('url')) or not excerpt.strip():
            continue
        found = terms & words(row['title']+' '+excerpt)
        if len(found) < min(2,len(terms)) or not found:
            continue
        sentences = re.split(r'(?<=[.!?])\s+',excerpt)
        passage = max(sentences,key=lambda text:len(words(text)&found)).strip()
        normalized = ' '.join(passage.lower().split())
        if normalized in seen or not words(passage)&found:
            continue
        seen.add(normalized)
        ranked.append((len(found),row,passage))
    ranked.sort(key=lambda item:item[0],reverse=True)
    return [evidence_row(row['source'],'retained public excerpt',passage[:380],
                         'Matched question terms and deduplicated excerpt text. Source claims remain attributed.',
                         None,'source-study',row['url']) for _,row,passage in ranked[:3]]


def investigate(question, ambient, lessons, public, probe):
    query = question.casefold()
    causal = bool(re.search(r'\b(?:why|caus\w+|responsible|driving|because|due to|attribut\w*)\b',query))
    match = [key for key, pattern in SOURCES.items() if re.search(pattern,query)]
    if 'space weather' in query and not re.search(r'\b(?:temperature|humidity|atmosphere|land)\b',query):
        match = [key for key in match if key!='atmosphere']
    rows, outcome = checked_probe(probe)
    readings = []
    waiting = []
    for lane in ambient['lanes']:
        if lane['id'] not in match:
            continue
        valid = []
        for metric in lane['metrics']:
            if not metric['fresh'] or not math.isfinite(metric['value']):
                continue
            label = metric['label']
            detail = f'{label}: {fmt(metric["value"])} {metric["unit"]}.'
            valid.append(detail)
            readings.append(evidence_row(metric['source'],lane['basis'],detail,
                'Receipt has a finite value, declared unit and current source timestamp.',True,
                'original',f'{metric["observed_at"]} / {metric["sequence"]}'))
            old = (metric.get('forecast') or {}).get('previous_test')
            if old:
                residual = abs(old['observed']-old['predicted'])
                readings.append(evidence_row(metric['source'],'same-series forecast check',
                    f'{label}: the stored estimate missed by {fmt(residual)} {metric["unit"]}.',
                    'Recomputed absolute error from the forecast and observed value.',
                    math.isclose(residual,old['absolute_error'],rel_tol=1e-9,abs_tol=1e-12),
                    'consequence-study',str(metric['sequence'])))
        if not valid:
            waiting.append(lane['title'])
    rows.extend(readings)
    definitions = public_rows(question,public)
    rows.extend(definitions)
    rows.extend(evidence_row(row['id'],'curriculum perspective',row['text'][:300],
                             'Matched curriculum excerpt; use it as a lens, not as a measured observation.',
                             None,'source-study','#'+row['id']) for row in lessons[:3])
    if outcome:
        status = 'checked-local-probe' if all(row['passed'] for row in rows if row['kind']=='controlled local fixture') else 'probe-unresolved'
        answer = outcome
        next_check = 'Compare the finding with observations from the actual situation before applying it outside the fixture.'
    elif match:
        available = [row['detail'] for row in readings if row['role']=='original']
        answer = ' '.join(available) if available else 'The relevant local sources have no fresh usable readings.'
        if waiting:
            answer += ' Waiting for: ' + ', '.join(waiting) + '.'
        if causal:
            answer += ' The checks do not identify the cause.'
        status = 'cause-unresolved' if causal else 'checked-observations' if available else 'evidence-needed'
        if 'routermonitor' in match:
            next_check = 'Measure the same connection during the reported symptom, then compare the local gateway with an upstream observation. This separates local delay from delay beyond the gateway.'
        else:
            next_check = 'Compare another timestamp from the same source, then seek an independent observation if the question concerns a cause.'
    elif definitions:
        status = 'attributed-source-context'
        answer = 'Relevant retained source context: ' + ' '.join(row['source']+': '+row['detail'] for row in definitions[:2])
        next_check = 'Check whether the source directly covers the setting in the question, and seek independent evidence before making a stronger claim.'
    elif lessons:
        status = 'teaching-context'
        answer = 'Retrieved curriculum context from ' + ', '.join(row['id'].replace('-',' ') for row in lessons[:2]) + '. A situation-specific conclusion still needs evidence.'
        next_check = 'Identify the people affected, name the available choices, and check which unmet need each choice would address.'
    else:
        status = 'evidence-needed'
        answer = 'Available app records did not substantiate an answer to this question.'
        next_check = 'Identify a relevant source or a measurable observation that would distinguish the plausible explanations.'
    return {'items':rows[:24],'finding':{'status':status,'kind':'self-investigation','answer':answer,'next':next_check},
            'scope':'Local retained sources and safe bounded fixture checks. Availability, arithmetic and source relevance do not establish a real-world cause.',
            'model_calls':0}

"""Shared case analysis with explicit evidence lineage and per-role contributions."""
from collections import Counter
import re

from .decision_reasoning import compare, compile_frame as compile_decision
from .diagnostic_reasoning import diagnose, compile_frame as compile_diagnostic
from .open_reasoning import new_frame, outcome_comparison, put
from .sphere_functions import PROFILES

FIELDS = {
    'facts':'facts', 'evidence':'evidence', 'observed':'evidence', 'assumptions':'assumptions',
    'constraints':'constraints', 'options':'options', 'criteria':'criteria', 'priority':'priority',
    'goal':'goal', 'predictions':'predictions', 'observations':'observations',
}
LABEL = re.compile(r'^(' + '|'.join(FIELDS) + r')\s*:\s*(.*)$', re.I)


def make_frame(question, records):
    frame = new_frame(question)
    frame['predictions'], frame['observations'] = [], []
    for record in records:
        field = 'evidence'
        for line in record['text'].splitlines():
            line = line.strip()
            if not line:
                continue
            label = LABEL.fullmatch(line)
            if label:
                field, line = FIELDS[label[1].lower()], label[2]
            if line:
                put(frame, field, line)
    return frame


def conclusion(frame, causal):
    diagnostic = compile_diagnostic(frame)
    if diagnostic:
        if 'clarification' in diagnostic:
            return {'status':'needs-clarification','answer':diagnostic['clarification'],'kind':'diagnostic'}
        report = diagnose(diagnostic['model'])
        remaining = report['remaining']
        return {'status':report['status'], 'kind':'diagnostic', 'remaining':remaining,
                'eliminated':[row['name'] for row in report['hypotheses'] if row['status']=='eliminated'],
                'answer':('Still compatible or unresolved: ' + ', '.join(remaining) + '.'
                          if remaining else 'None of the supplied explanations fits the observations.'),
                'next':report['next_step'],'report':report}
    paired = outcome_comparison(frame)
    if paired:
        if paired['status']=='conflicting-observations':
            return {'status':'conflicting-observations','kind':'paired',
                    'answer':'The stated measurements conflict. The observed difference is unresolved.',
                    'next':'Identify the source and time for each conflicting reading.','report':paired}
        unit = ' percentage points' if paired['unit']=='%' else ' '+paired['unit'] if paired['unit'] else ''
        return {'status':'observed-difference','kind':'paired',
                'answer':f"Observed difference in {paired['measure']}: {paired['difference']}{unit} with minus without. Causation remains unresolved.",
                'next':'Check how groups or time periods were selected and what else changed.', 'report':paired}
    decision = compile_decision(frame)
    if decision:
        if 'clarification' in decision:
            return {'status':'needs-clarification','answer':decision['clarification'],'kind':'decision'}
        report = compare(decision['model'])
        best = report['robust_best_under_declared_criteria']
        frontier = report['pareto_frontier']
        return {'status':report['status'],'kind':'decision','remaining':frontier,
                'answer':('Robustly better under the supplied criteria: '+', '.join(best)+'.' if best else
                          'Undominated options: '+(', '.join(frontier) or 'none established')+'.'),
                'next':report['next_step'],'report':report}
    if causal:
        return {'status':'native-causal-judgment','kind':'causal','answer':causal['answer'],
                'next':'Look for a controlled comparison or a competing explanation.'}
    count = len(frame['facts']) + len(frame['evidence'])
    if frame['kind'] in ('explanation','troubleshooting'):
        next_check = 'Name competing explanations and what each would predict under the same conditions.'
    elif frame['kind'] == 'decision':
        next_check = 'Supply the alternatives, the requirements, and comparable evidence for each option.'
    else:
        next_check = 'Supply a concrete observation or a success condition that can be checked.'
    return {'status':'evidence-needed','kind':'open',
            'answer':f'{count} supplied observation or fact entries are retained. A conclusion needs a checkable comparison or prediction.',
            'next':next_check}


def collaborate(question, records, lessons, audit, causal, calculation, previous=None, *, investigation=None):
    superseded = {row['supersedes'] for row in records if row.get('supersedes') is not None}
    active = [row for row in records if row['id'] not in superseded]
    frame = make_frame(question, active)
    finding = conclusion(frame, causal)
    acquired = investigation['items'] if investigation else []
    if (investigation is not None and finding['status']=='evidence-needed'
            and (not active or any(row['passed'] is not None for row in acquired))):
        finding = investigation['finding']
    guard = finding['status'] in ('evidence-needed','needs-clarification','conflicting-observations')
    baseline = conclusion(make_frame(question, []), causal) if active else finding
    group_sizes = Counter(row['source'] for row in active)
    linked_sources = len(group_sizes)
    tested_predictions = (finding.get('report') or {}).get('hypotheses', [])
    gaps = sum(bool(row['missing_predictions']) for row in tested_predictions)
    reversed_change = (previous is not None and previous.get('remaining') != finding.get('remaining')
                       and bool(superseded))
    reduced = {
        'original': ('recorded', f'{len(active)} active attributed submissions; {len(frame["facts"])} facts stated and {len(frame["evidence"])} observation notes. Supplied claims are unverified.'),
        'selected': ('applied', f'Compared {len(frame["options"])} declared options under the {finding["kind"]} procedure.'),
        'combined': ('applied', 'Joined the current question, supplied evidence and role-owned checks under one case ID.'),
        'unmodulated': ('applied', previous['answer'] if previous else 'No earlier conclusion exists for this case.'),
        'choice-study': ('applied', f'Surviving options: {", ".join(finding.get("remaining", [])) or "none established"}.'),
        'action-study': ('checked' if calculation and calculation.get('verified') else 'waiting',
                         calculation['answer'] if calculation else 'A bounded calculation can be requested. No activity was dispatched by this case.'),
        'consequence-study': ('checked' if audit else 'waiting',
                              f'{sum(row["passed"] for row in audit)} of {len(audit)} forecast errors matched recomputation.' if audit else 'No fresh forecast comparison is in this case.'),
        'source-study': ('applied' if acquired or lessons else 'waiting',
                         'Curriculum context: '+', '.join(row['id'] for row in lessons) if lessons else f'{len(acquired)} retrieved evidence records, with source and check attached.'),
        'neural-space': ('applied', f'{linked_sources} attributed submission sources; source independence is not inferred.'),
        'potential-zero': ('applied', 'Without any submissions, the same native procedure concludes: '+baseline['answer']),
        'inverse-combined': ('applied' if superseded else 'waiting',
                             f'{len(superseded)} earlier submissions excluded from this revision and retained for inspection.'
                             if superseded else 'No evidence has been replaced.'),
        'neural-combined': ('applied', f'{len(active)} active submissions are associated with {linked_sources} source labels.'),
        'neural-inverse': ('applied' if group_sizes else 'waiting',
                           'Source labels with multiple submissions: '+(', '.join(
                               key for key, count in group_sizes.items() if count>1) or 'none')+'.'),
        'neural-all-three': ('applied', f'{len(records)} submissions retained, {len(active)} active, {linked_sources} attributed sources.'),
        'mind-improvement': ('applied' if reversed_change else 'waiting',
                             'Replacing an observation changed which options fit the supplied predictions.'
                             if reversed_change else 'No correction-driven change in surviving options in this revision.'),
        'spectrum-logic': ('applied' if tested_predictions else 'waiting',
                           f'{gaps} of {len(tested_predictions)} candidates lack a prediction for at least one observed probe.'
                           if tested_predictions else 'There are no explicit candidate predictions to check.'),
        'souls-digits-research': ('applied' if frame['constraints'] else 'waiting',
                                 'Supplied requirements: '+ ' / '.join(frame['constraints']) if frame['constraints']
                                 else 'No explicit constraints about welfare, resources or rights were submitted.'),
        'experiment': ('waiting' if guard else 'applied', finding.get('next') or finding['answer']),
        'self-analysis': ('applied', 'Checkable conclusion and evidence alignment reviewed. ' + (
            'A gap or conflict prevents a determination.' if guard else 'The result is scoped to the supplied evidence.')),
        'synthesis': ('applied', finding['answer']),
        'whole-mind-study': ('applied', 'Assembled the role contributions into one revision and kept the earlier conclusion available.'),
        'choice-action-consequence': ('applied', 'Joined the available choices, calculation receipt if supplied, and comparison result.'),
        'thought-cloud': ('applied', f"Working case holds {sum(len(frame[key]) for key in ('constraints','assumptions','evidence','observations'))} constraints, assumptions and observations."),
    }
    for lane in ('original','source-study','experiment','consequence-study'):
        used = [row for row in acquired if row['role']==lane]
        if used:
            prior_status, prior_text = reduced[lane]
            reduced[lane] = ('checked' if any(row['passed'] is not None for row in used) else prior_status,
                             prior_text + f' Found {len(used)} evidence records: ' +
                             ', '.join(dict.fromkeys(row['source'] for row in used)) + '.')
    contributions = [{'id':lane,'role':role,'status':reduced[lane][0],'contribution':reduced[lane][1]}
                     if lane in reduced else {'id':lane,'role':role,'status':'not requested',
                       'contribution':'This role did not provide an independent check for the current question.'}
                     for lane,(role,_) in PROFILES.items()]
    changed = bool(previous and (previous['answer'],previous['status']) != (finding['answer'],finding['status']))
    sources = Counter(row['source'] for row in active)
    return {'finding':finding,'contributions':contributions,
            'sources':[{'name':key,'submissions':value} for key,value in sources.items()],
            'delta':{'changed':changed,'before':previous['answer'] if previous else None,
                     'after':finding['answer'],
                     'removed_options':sorted(set(previous.get('remaining',[]))-set(finding.get('remaining',[]))) if previous else []},
            'scope':'User submissions are attributed observations or claims. A comparison can narrow an explanation without establishing causation.',
            'model_calls':0}

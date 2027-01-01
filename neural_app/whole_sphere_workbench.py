"""Cross-engine reasoning cases for the Whole Engine Sphere."""
from collections import Counter, deque
from datetime import datetime, timezone
from functools import cached_property
import re
from math import isclose
from threading import Lock
import time
from uuid import uuid4

from .authorization_review import review
from .broad_reasoning import causal_question
from .native_ambient_chat import answer as answer_ambient
from .native_engine_routing import run_request
from .sphere_functions import PROFILES
from .sphere_collaboration import collaborate
from .sphere_self_investigation import investigate, run_probe
from .whole_engine_coordinator import teaching_catalogue

STOP = set('what which when why how this that with from do does did have about show would could can should for the and are was our use check unknown imaginary toward'.split())
REGISTRY = {
    'curriculum': ('Curriculum', 'Registered teachings and excerpts', 'curriculum'),
    'engines': ('Processing cores', 'Original adapters, paired engines and verified task receipts', 'wholeenginecoordinator'),
    'ambient': ('Ambient Thinking Mind', 'Fresh measurements, source context and generated streams', 'ambientmind'),
    'native': ('Native deliberation', 'Tasks, trials and verified solutions', 'nativeonlychat'),
    'spheres': ('Sphere functions', 'Evidence, geometry, synthesis and consequence checks', 'expressionsphere'),
}
ANGLES = (
    ('What parts of the app can verify a proposed result?', ('engines', 'native', 'spheres')),
    ('Which recent observations are usable and what is still missing?', ('ambient', 'spheres')),
    ('How do the teachings about mercy and provision shape the questions we test?', ('curriculum', 'engines')),
)


def terms(value):
    return {word for word in re.findall(r'[a-z0-9]+', value.casefold()) if len(word) > 2 and word not in STOP}


class WholeSphereWorkbench:
    def __init__(self, coordinator, circuit, ambient):
        self.coordinator, self.circuit, self.ambient = coordinator, circuit, ambient
        self.lock = Lock()
        self.sequence = 0
        self.last_audit = None
        self.last_mismatch = None
        self.lesson_cursor = 0
        self.reviewed_teachings = set()
        self.next_at = 0
        self.history = deque(maxlen=12)
        self.current = None
        self.last_overview = None
        self.pinned = None

    @cached_property
    def lessons(self):
        return [{**row, 'terms': terms(row['id'] + ' ' + row['stage'] + ' ' + row['text']),
                 'identity': terms(row['id'] + ' ' + row['stage'])}
                for row in teaching_catalogue(self.coordinator.assets)]

    @cached_property
    def lesson_frequency(self):
        return Counter(term for lesson in self.lessons for term in lesson['terms'])

    def find_lessons(self, question):
        keys = terms(question)
        frequency = self.lesson_frequency
        ranked = sorted(((-sum((3 if key in row['identity'] else 1) / (1 + frequency[key]) ** .5
                               for key in keys & row['terms']), row['id'], row) for row in self.lessons if row['text'] and len(keys & row['terms']) >= min(2, len(keys))),
                        key=lambda item: item[:2])
        return [{key: row[key] for key in ('id', 'stage', 'scope', 'text')} | {
            'terms_matched': sorted(keys & row['terms'])}
                for score, _, row in ranked[:4] if score < 0 and row['text']]

    def snapshot(self):
        coordinator = self.coordinator.view()
        ambient = self.ambient.view()
        deep = self.coordinator.deep_studies.snapshot()
        sphere_service = self.circuit.sphere_functions
        with sphere_service.lock:
            lanes = [
                {'id': key, 'role': spec[0], 'status': record.get('status', 'waiting'),
                 'revision': record.get('revision', 0), 'updated_at': record.get('updated_at'),
                 'evidence': (record.get('result') or {}).get('evidence_status', {}),
                 'next_check': record.get('next_step')}
                for key, spec in PROFILES.items() for record in (sphere_service.records.get(key, {}),)
            ]
        deliberation = self.circuit.whole_mind_study.deliberation.view(compact=True)
        groups = Counter(row['kind'] for row in coordinator['engines'])
        status = Counter((row['activity'] or {}).get('status', 'observed') for row in coordinator['engines'] if row['activity'])
        comparisons = []
        for lane in ambient['lanes']:
            for metric in lane['metrics']:
                prediction = (metric.get('forecast') or {}).get('previous_test')
                if not metric['fresh'] or not prediction:
                    continue
                residual = abs(prediction['observed'] - prediction['predicted'])
                comparisons.append({'source':metric['source'],'label':metric['label'],
                                    'receipt':metric['sequence'],'predicted':prediction['predicted'],
                                    'observed':prediction['observed'],'error':residual,'unit':metric['unit'],
                                    'passed':isclose(residual,prediction['absolute_error'],rel_tol=1e-9,abs_tol=1e-12)})
        return {
            'forecast_checks':comparisons[:8],
            'public_evidence':self.coordinator.knowledge.balanced()[:64],
            'sources': {
                'curriculum': {'total':len(self.lessons), 'excerpts':sum(bool(row['text']) for row in self.lessons)},
                'engines': {'total':len(coordinator['engines']), 'with_receipts':sum(status.values()),
                            'verified_tasks':status['verified explicit task'],
                            'study_count':sum(row.get('verified',0) for row in deep['stations']),
                            'study_examples':sum(len(row.get('evidence',{})) for row in deep['stations']),
                            'groups':dict(groups), 'sequence':coordinator['sequence']},
                'ambient': {'total':len(ambient['lanes']), 'fresh':ambient['fresh_lanes'],
                            'forecast_checks':ambient['rolling_forecast_checks'],
                            'physical_forecast':ambient.get('physical_forecast_evidence'),
                            'extended_field':ambient.get('extended_field')},
                'native': {'total':len(deliberation['tasks']),
                           'verified':sum(t['status']=='verified' for t in deliberation['tasks']),
                           'sequence':deliberation['sequence']},
                'spheres': {'total':len(lanes), 'processed':sum(row['status']=='processed' for row in lanes),
                            'errors':sum(row['status']=='error' for row in lanes)},
            },
            'lanes': lanes,
        }

    def reason(self, question, snapshot, families, performed=None, anchor=None, probe=None):
        sources = snapshot['sources']
        lessons = self.find_lessons(question) if 'curriculum' in families else []
        if anchor is not None:
            selected = {key:anchor[key] for key in ('id','stage','scope','text')}
            lessons = [selected, *(row for row in lessons if row['id'] != anchor['id'])][:4]
        ambient = answer_ambient(question,self.ambient) if 'ambient' in families else None
        current_ambient = self.ambient.view() if 'ambient' in families else None
        checks = []
        if 'engines' in families:
            engine = sources['engines']
            checks.append({'family':'engines','kind':'coverage',
                           'result':f"{engine['with_receipts']} of {engine['total']} mapped engines have activity receipts. "
                                    f"The six study stations have retained {engine['study_examples']} distinct verified examples.",
                           'next':'Use the exact route and independent checks for the operation under study.'})
        if 'ambient' in families:
            summary = sources['ambient']
            checks.append({'family':'ambient','kind':'observation',
                           'result':ambient['answer'] if ambient else
                                    f"{summary['fresh']} of {summary['total']} ambient lanes have fresh input. "
                                    f"Their current rolling windows contain {summary['forecast_checks']} forecast comparisons.",
                           'receipt':ambient.get('ambient_receipt') if ambient else None,
                           'next':'Check freshness, units and source before using an observation to answer the question.'})
            extension = current_ambient.get('extended_field')
            if extension:
                checks.append({'family':'ambient','kind':'extended field experiment',
                               'result':f"Automatic extended capture {extension['sequence']} · {extension['status']}.",
                               'receipt':extension, 'next':extension.get('next_test', 'Wait for a current capture.')})
        causal = causal_question(question) if 'native' in families else None
        if 'native' in families:
            count = sources['native']
            checks.append({'family':'native','kind':'task ledger',
                           'result':f"The native deliberation ledger holds {count['total']} task records, "
                                    f"of which {count['verified']} have verified status.",
                           'next':'Compare the relevant task result with its completion condition.'})
            if causal is not None:
                checks.append({'family':'native','kind':'causal judgment',
                               'result':causal['answer'],
                               'next':'Test an alternative explanation before making a real-world causal claim.'})
        if 'spheres' in families:
            info = sources['spheres']
            checks.append({'family':'spheres','kind':'processing',
                           'result':f"{info['processed']} of {info['total']} sphere roles have processed records; {info['errors']} report errors.",
                           'next':'Inspect the role that owns the check and look for a task receipt or independent observation.'})
        if 'curriculum' in families:
            checks.append({'family':'curriculum','kind':'teaching context',
                           'result':f"{len(lessons)} lexically matched lesson excerpts from the local curriculum." if lessons
                                    else 'No matching excerpt was retrieved for this question.',
                           'next':'Use the teaching as a lens for framing the question and comparing consequences.'})
        alternatives = [
            {'claim':'The available result is internally consistent.',
             'test':'Recalculate a recorded forecast error or inspect the original engine’s completion checks.'},
            {'claim':'The result could be incomplete because a source is missing or stale.',
             'test':'Wait for a current observation on the same source and unit before scoring a new result.'},
            {'claim':'An apparent agreement may reuse the same source.',
             'test':'Compare a separately retrieved observation and check that its lineage differs.'},
        ]
        ambient_audit = snapshot['forecast_checks'] if 'ambient' in families else []
        investigation = investigate(question,self.ambient.view(),
                                   lessons,snapshot.get('public_evidence',[]),probe)
        verified = performed['verified'] if performed is not None else None
        probe_checks = [item['passed'] for item in investigation['items'] if item['kind']=='controlled local fixture']
        if performed is None and probe_checks:
            verified = all(probe_checks)
        four_way = review({'domain':'learning','goal':question[:500],
                           'operation':'Compare attributed app observations and a bounded result if requested',
                           'target':'Whole Engine Sphere','evidence':[
                               {'bit':'outcome_verified','value':verified,'source':'Original task result' if performed else 'Bounded fixture cross-checks',
                                'status':'observed'}] if verified is not None else []})
        if performed and verified:
            status = 'verified calculation'
            gap = 'Apply the result only within the supplied inputs and the original adapter’s checks.'
        elif performed:
            status = performed['status']
            gap = 'Resolve the missing inputs or failed calculation checks before treating the proposal as complete.'
        elif ambient_audit:
            status = 'forecast arithmetic checked' if all(row['passed'] for row in ambient_audit) else 'forecast arithmetic mismatch'
            gap = 'The arithmetic check verifies the reported error. Another independent capture is needed to test the next estimate.'
        else:
            status = 'evidence assembled'
            gap = ('The records establish what was observed and which checks ran. For a claim about the world, '
                   'identify a separate observation that could confirm or contradict it.')
        physical = ambient['ambient_receipt']['physical_forecast'] if ambient else None
        if performed is None and not probe_checks and physical and physical['status'] == 'fresh':
            slowdown = physical.get('slowdown_forecast')
            about_slowdown = slowdown and any(term in question.lower() for term in ('slowdown', 'timer delay'))
            if about_slowdown:
                if slowdown['status'] == 'combined-ahead':
                    gap = 'Replicate the joint forecast advantage under a different workload before using it.'
                else:
                    gap = 'Keep the strongest matched comparator and test joint CPU and memory forecasting on another workload.'
            selected = 'Memory used (%)' if 'memory' in question.lower() else 'CPU busy (%)'
            observation = physical['sources'].get(selected)
            if not about_slowdown and observation and observation['status'] == 'no-baseline-advantage':
                gap = f'{selected}: keep the better baseline and score the challenger on another workload.'
            elif not about_slowdown and observation and observation['status'] == 'model-ahead':
                gap = f'{selected}: repeat under a different workload before relying on the measured advantage.'
        if performed is None and not probe_checks and 'ambient' in families:
            extension = current_ambient.get('extended_field')
            if extension and any(word in question.lower() for word in ('slowdown', 'per-core', 'extended field')):
                gap = extension.get('next_test', gap)
        handoff = None
        if 'ambient' in families and 'spheres' in families:
            extension = current_ambient.get('extended_field')
            if extension and extension.get('status') in ('candidate-ahead', 'baseline-retained', 'unavailable'):
                handoff = self.coordinator.receive_ambient_investigation(extension, four_way)
                if handoff and performed is None and not probe_checks and any(
                    word in question.lower() for word in ('slowdown', 'per-core', 'extended field', 'timer delay')
                ):
                    gap = handoff['next_test']
        roles = {'curriculum':('source-study', 'synthesis'), 'engines':('action-study','experiment'),
                 'ambient':('consequence-study','original'), 'native':('whole-mind-study','choice-study'),
                 'spheres':('synthesis','self-analysis')}
        targets = {role for family in families for role in roles[family]}
        role_receipts = [{key:row[key] for key in ('id','role','status','revision','next_check')}
                         for row in snapshot['lanes'] if row['id'] in targets]
        return {'question':question,'status':status,'families':list(families),'checks':checks,'role_receipts':role_receipts,
                'lessons':lessons,'calculation':performed,'investigation':investigation,'probe':probe,'causal_judgment':causal,'four_way_review':four_way,
                'next_test':gap,'ambient_intelligence_handoff':handoff, 'emerge': (handoff or {}).get('emerge'),'alternatives':alternatives,'forecast_audit':ambient_audit,
                'model_calls':0,'time':datetime.now(timezone.utc).isoformat()}

    def tick(self):
        now = time.monotonic()
        if now < self.next_at:
            return
        self.next_at = now + 12
        snapshot = self.snapshot()
        with self.lock:
            index = self.sequence % (len(ANGLES) + 1)
            focus = self.pinned
        mismatch = tuple((item['source'],item['label'],item['receipt']) for item in snapshot['forecast_checks']
                         if not item['passed'])
        anchor = None
        physical = snapshot['sources']['ambient']['physical_forecast']
        if mismatch and mismatch != self.last_mismatch:
            self.last_mismatch = mismatch
            question, families = 'Which reported forecast errors disagree with recomputation?', ('ambient','spheres')
        elif index % 2 == 0 and physical and physical['status'] == 'fresh' and physical['capture'] != getattr(self, 'last_physical_capture', None):
            self.last_physical_capture = physical['capture']
            question, families = 'How does the current CPU forecast compare with the baselines?', ('ambient','spheres')
        elif index % 3 == 1 and (snapshot['sources']['ambient'].get('extended_field') or {}).get('scored', 0) >= 24:
            question, families = 'What should the extended field test next about timer slowdown?', ('ambient','spheres')
        elif index == len(ANGLES) and self.lessons:
            anchor = self.lessons[self.lesson_cursor % len(self.lessons)]
            self.lesson_cursor += 1
            question = 'How can we test a practical implication of ' + anchor['id'].replace('-', ' ') + '?'
            families = ('curriculum','engines','native','spheres')
        else:
            question, families = ANGLES[index % len(ANGLES)]
        current = self.reason(question,snapshot,families,anchor=anchor)
        followup = (self.reason(focus['question'],snapshot,focus['families'],focus['calculation'],probe=focus.get('probe'))
                    if focus is not None else None)
        if focus is not None and followup is not None:
            followup['shared_case'] = self.refresh_case(followup,focus['shared_case'])
        with self.lock:
            if self.pinned is focus and followup is not None:
                self.pinned = followup
            self.sequence += 1
            if anchor is not None:
                self.reviewed_teachings.add(anchor['id'])
            snapshot['sources']['curriculum']['reviewed'] = len(self.reviewed_teachings)
            self.last_overview = snapshot
            self.current = current
        audit = current['forecast_audit']
        identity = tuple((row['source'],row['label'],row['receipt'],row['passed']) for row in audit)
        if identity and identity != self.last_audit:
            self.last_audit = identity
            self.circuit.bus.publish({'origin':'whole-sphere-workbench','target':'all','kind':'stage-output',
                                      'payload':{'forecast_checks':len(audit),'passed':sum(row['passed'] for row in audit),
                                                 'processing_receipt':True,'model_calls':0,'stochastic':False,
                                                 'provenance':'independent arithmetic check of observed forecast residuals'}})


    def refresh_case(self, entry, shared, records=None):
        revised = records is not None
        evidence = records if revised else shared['evidence']
        prior = (shared['analysis']['finding'] if revised and shared.get('analysis')
                 else shared.get('previous_finding'))
        analysis = collaborate(entry['question'], evidence, entry['lessons'], entry['forecast_audit'],
                               entry['causal_judgment'], entry['calculation'], prior, investigation=entry['investigation'])
        previous_analysis = shared.get('analysis')
        if previous_analysis and not revised:
            analysis['delta'] = previous_analysis['delta']
        revision = shared['revision']+int(revised)
        trail = list(shared.get('trail',[]))
        if revised:
            trail.append({'revision':revision,'submission':evidence[-1]['id'],
                          'source':evidence[-1]['source'],**analysis['delta']})
        return {**shared,'revision':revision,'evidence':evidence,'analysis':analysis,'trail':trail,
                'previous_finding':prior}

    def add_evidence(self, body):
        text, source = body.get('text'), body.get('source') or 'User submission'
        if (not isinstance(text,str) or not 1<=len(text.strip())<=4000 or
                not isinstance(source,str) or not 1<=len(source.strip())<=120 or
                type(body.get('revision')) is not int):
            raise ValueError('Supply an attributed evidence update and the current revision.')
        with self.lock:
            current = self.pinned
            snapshot = self.last_overview
        if current is None:
            raise ValueError('Start a focused case before adding evidence.')
        shared = current['shared_case']
        if body.get('case_id') != shared['id'] or body.get('revision') != shared['revision']:
            raise ValueError('The focused case changed. Review the latest revision before submitting evidence.')
        records = list(shared['evidence'])
        if len(records)>=24:
            raise ValueError('This case has reached its 24-submission limit.')
        supersedes = body.get('supersedes')
        if supersedes is not None and (type(supersedes) is not int or
                not any(row['id']==supersedes for row in records) or
                any(row.get('supersedes')==supersedes for row in records)):
            raise ValueError('Select an active submission number to replace.')
        records.append({'id':len(records)+1,'source':source.strip(),'text':text.strip(),
                        'supersedes':supersedes})
        entry = self.reason(current['question'],snapshot or self.snapshot(),current['families'],current['calculation'],probe=current.get('probe'))
        entry['shared_case'] = self.refresh_case(entry,shared,records)
        with self.lock:
            active = self.pinned['shared_case'] if self.pinned else {}
            if active.get('id') != shared['id'] or active.get('revision') != shared['revision']:
                raise ValueError('The focused case changed during this update. Review the latest revision.')
            self.pinned = entry
        return entry

    def submit(self, body):
        question = body.get('question')
        run = body.get('run', False)
        if not isinstance(question,str) or not 1 <= len(question.strip()) <= 500 or type(run) is not bool:
            raise ValueError('Provide a question of 1 to 500 characters and a calculation choice.')
        question = question.strip()
        with self.lock:
            snapshot = self.last_overview
        if snapshot is None:
            snapshot = self.snapshot()
        calculation = None
        if run:
            result = run_request(question,self.coordinator)
            if result is None:
                calculation = {'answer':'This request did not match a supported original calculation.',
                               'status':'no matching route','verified':None,'checks':{}}
            else:
                text, receipt = result
                calculation = {'answer':text[:2200],'route':receipt.get('route'),
                               'status':receipt.get('status','unknown'),
                               'verified':True if receipt.get('verified') is True else
                                          False if receipt.get('status')=='check_failed' else None,
                               'checks':receipt.get('checks',{})}
        probe = run_probe(question,self.coordinator) if not run else None
        entry = self.reason(question,snapshot,tuple(REGISTRY),calculation,probe=probe)
        entry['shared_case'] = self.refresh_case(entry,{'id':uuid4().hex,'revision':0,'evidence':[]})
        with self.lock:
            self.pinned = entry
            self.history.appendleft({'question':question,'status':entry['status'],'time':entry['time']})
        return entry

    def view(self):
        with self.lock:
            snapshot, current, pinned, sequence = self.last_overview,self.current,self.pinned,self.sequence
            history = list(self.history)
        return {'sequence':sequence,'coverage':(snapshot or {}).get('sources',{}),
                'lanes':(snapshot or {}).get('lanes',[]) or [{'id':key,'role':value[0],'status':'waiting'}
                                                            for key,value in PROFILES.items()],
                'families':{key:{'title':title,'description':detail,'page':page}
                            for key,(title,detail,page) in REGISTRY.items()},
                'current':current,'pinned':pinned,'recent':history,'model_calls':0}

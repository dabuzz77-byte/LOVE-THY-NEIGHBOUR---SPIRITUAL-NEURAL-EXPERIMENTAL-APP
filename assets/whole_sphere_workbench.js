const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const words = value => String(value ?? '').replaceAll('-', ' ').replaceAll('_', ' ');
const number = value => new Intl.NumberFormat(undefined, {maximumFractionDigits: 3}).format(value);
const labels = {curriculum:'Read teachings',engines:'Run and verify',ambient:'Observe',native:'Test procedures',spheres:'Compare and synthesize'};
const marks = {curriculum:'01',engines:'02',ambient:'03',native:'04',spheres:'05'};

function cardValues(key, coverage) {
  const rows = {
    curriculum:[['Registered teachings','total'],['Available excerpts','excerpts'],['Reviewed this session','reviewed']],
    engines:[['Mapped engines','total'],['With activity receipts','with_receipts'],['Verified study examples','study_examples']],
    ambient:[['Source lanes','total'],['Fresh lanes','fresh'],['Recent forecast checks','forecast_checks']],
    native:[['Deliberation tasks','total'],['Verified','verified']],
    spheres:[['Roles','total'],['Processed','processed'],['Errors','errors']],
  }[key];
  return rows.map(([label, field]) =>
    '<div><dt>' + label + '</dt><dd>' + (coverage?.[field] ?? '–') + '</dd></div>').join('');
}

function renderCollaboration(shared) {
  if(!shared)return '';
  const {analysis,evidence,revision}=shared;
  const finding=analysis.finding, delta=analysis.delta;
  const superseded=new Set(evidence.map(row=>row.supersedes).filter(value=>value!=null));
  return '<section class="wse-collaboration"><header class="wse-case-header"><h3>Shared conclusion</h3>'+
    '<span>Revision '+revision+' · '+esc(words(finding.status))+'</span></header><p>'+esc(finding.answer)+'</p>'+
    (finding.next ? '<p class="wse-next">'+esc(finding.next)+'</p>' : '')+
    (delta.before===null ? '' : '<div class="wse-delta"><strong>'+ (delta.changed?'Conclusion changed':'Conclusion held') +
      '</strong><dl><div><dt>Before</dt><dd>'+esc(delta.before)+'</dd></div><div><dt>After</dt><dd>'+
      esc(delta.after)+'</dd></div></dl></div>') +
    '<details><summary>What each sphere contributed</summary><div class="wse-contributions">'+
    analysis.contributions.map(row=>'<article data-role-status="'+esc(row.status)+'"><button type="button" data-open-role="'+
      esc(row.id)+'">'+esc(words(row.id))+'</button><small>'+esc(row.status)+'</small><p>'+esc(row.contribution)+'</p></article>').join('')+
    '</div></details><details><summary>Evidence history · '+evidence.length+' submissions</summary>'+
    (evidence.length?'<ol>'+evidence.map(row=>'<li><strong>'+esc(row.source)+'</strong>'+
      (superseded.has(row.id)?' · Replaced':row.supersedes?' · Replaces '+row.supersedes:'')+
      '<p>'+esc(row.text)+'</p></li>').join('')+'</ol>':'<p>There are no evidence submissions yet.</p>')+
    '</details><details><summary>Conclusion history · '+shared.trail.length+' updates</summary><ol>'+
    shared.trail.map(row=>'<li><strong>Revision '+row.revision+' · '+esc(row.source)+'</strong><p>'+
       esc(row.before)+' → '+esc(row.after)+'</p></li>').join('')+'</ol></details></section>';
}

function renderInvestigation(investigation) {
  if (!investigation) return '';
  const records=investigation.items;
  return '<section class="wse-found"><h3>Evidence the spheres found</h3><p>'+
    esc(investigation.scope)+'</p>'+
    (records.length ? '<div class="wse-evidence">'+records.map(record=>
      '<article><h4>'+esc(record.source)+'</h4><small>'+esc(record.kind)+' · '+
      (record.passed===true?'Check passed':record.passed===false?'Check failed':'Attributed context')+
      '</small><p>'+esc(record.detail)+'</p><small>'+esc(record.check)+'</small>'+
      (record.reference ? '<p><small>Reference '+esc(record.reference)+'</small></p>':'')+'</article>').join('')+'</div>' :
      '<p>No matching local evidence passed the retrieval checks.</p>')+
    '<p class="wse-next">'+esc(investigation.finding.next)+'</p></section>';
}

function renderCase(entry, familyTitles) {
  if (!entry) return '<p>Waiting for the next scheduled cross-engine case.</p>';
  const lessons = entry.lessons.map(row => '<article><h4><a href="#' + esc(row.id) + '">' +
    esc(words(row.id)) + '</a></h4><small>' + esc(row.stage) + ' · ' + esc(row.scope) + '</small><p>' +
    esc(row.text.slice(0,520)) + (row.text.length > 520 ? '…' : '') + '</p></article>').join('');
  const checks = entry.checks.map(row => '<article><h4>' + esc(familyTitles[row.family]?.title) +
    '</h4><small>' + esc(row.kind) + '</small><p>' + esc(row.result) + '</p><small>' +
    esc(row.next) + '</small></article>').join('');
  const calculations = entry.calculation ? '<section><h3>Local calculation</h3><p>' +
    esc(entry.calculation.answer) + '</p><ul>' + Object.entries(entry.calculation.checks).map(([key,value]) =>
      '<li>' + esc(words(key)) + ' · ' + (value ? 'Passed' : 'Failed') + '</li>').join('') + '</ul></section>' : '';
  const audit = entry.forecast_audit.length ? '<section><h3>Forecast arithmetic checks</h3><div class="wse-table">' +
    '<table><thead><tr><th>Observation</th><th>Predicted</th><th>Observed</th><th>Recomputed error</th><th>Check</th></tr></thead><tbody>' +
    entry.forecast_audit.map(row => '<tr><th>' + esc(row.label) + '<small>' + esc(row.source) + '</small></th><td>' +
      number(row.predicted) + '</td><td>' + number(row.observed) + '</td><td>' + number(row.error) +
      ' ' + esc(row.unit) + '</td><td>' + (row.passed ? 'Matches' : 'Mismatch') + '</td></tr>').join('') +
    '</tbody></table></div></section>' : '';
  const roleLinks = entry.role_receipts.map(row => '<button type="button" data-open-role="' + esc(row.id) +
    '"><strong>' + esc(words(row.id)) + '</strong><small>' + esc(words(row.status)) +
    (row.revision ? ' · revision ' + row.revision : '') + '</small></button>').join('');
  const guard=entry.four_way_review;
  return '<header class="wse-case-header"><h3>' + esc(entry.question) + '</h3><span>' + esc(entry.status) +
    '</span></header>' + renderCollaboration(entry.shared_case) + renderInvestigation(entry.investigation) + '<div class="wse-evidence">' + checks + '</div>' + calculations + audit +
    (lessons ? '<section><h3>Related teaching excerpts</h3><div class="wse-evidence">' + lessons + '</div></section>' : '') +
    '<details><summary>Participating sphere roles</summary><div class="wse-role-links">' + roleLinks + '</div></details>' +
    '<details><summary>Alternative explanations and checks</summary><ul>' + entry.alternatives.map(
      item => '<li><strong>' + esc(item.claim) + '</strong><p>' + esc(item.test) + '</p></li>').join('') +
    '</ul></details><details><summary>Four Way Review</summary><dl>' + Object.entries(guard.four_way).map(
      ([key,value]) => '<div><dt>' + esc(words(key)) + '</dt><dd>' + esc(value) + '</dd></div>').join('') +
    '</dl><p>Authority is unknown. No action authorized. ' + entry.model_calls +
    ' model calls for this case.</p></details><p class="wse-next">' + esc(entry.next_test) + '</p>';
}

export function mountWholeSphereWorkbench(host, api, mountSphere, mountWorkspace) {
  let dead=false, busy=false, mounted=null, generation=0, report=null, version=null, activeFamily='';
  host.innerHTML = '<section class="whole-sphere"><header class="wse-hero"><div><p>Intelligence Engine</p>' +
    '<h2>Whole Engine Sphere</h2><p>Follow teachings, observations and engine results into a shared reasoning case.</p></div>' +
    '<div class="wse-status" role="status">Loading engine coverage…</div></header>' +
    '<section class="wse-map" aria-label="Connected reasoning sources"><div class="wse-hub"><span>Whole Engine</span>' +
    '<strong>Reasoning case</strong><small>Source → check → consequence</small></div><div class="wse-orbit"></div></section>' +
    '<section class="wse-section"><h3>Investigate a question</h3><form class="wse-form">' +
    '<label>Question<input name="question" maxlength="500" required placeholder="How do mercy and daily provision shape what we should test?"></label>' +
    '<button type="submit">Compare evidence</button><button type="submit" name="calculate" value="true">Run a supported calculation</button>' +
    '</form><p class="wse-feedback" role="status"></p><div class="wse-case"></div>'+
    '<form class="wse-submit-evidence" hidden><h3>Add evidence to this case</h3>'+
    '<label>Evidence or notes <textarea name="text" rows="4" maxlength="4000" required placeholder="With reminders, attendance was 28 people."></textarea></label>'+
    '<p>Enter observations in plain language. You can also label lines Options, Predictions, Observations, or Constraints.</p>'+
    '<details><summary>Examples and corrections</summary><p>Options: Fan noise; Pump noise</p><p>Predictions: Fan noise | quiet when fan stops = true</p><p>Observations: quiet when fan stops = true</p>'+
    '<label>Replace submission number <input name="supersedes" type="number" min="1"></label></details>'+
    '<label>Source <input name="source" maxlength="120" placeholder="Your observation, report, or test"></label>'+
    '<button type="submit">Reconsider with evidence</button></form></section>' +
    '<section class="wse-section"><div class="wse-lane-header"><div><h3>Sphere roles</h3>' +
    '<p>Select a role to inspect its live sphere and evidence.</p></div><label>Filter roles<input class="wse-filter" type="search" placeholder="Choice, topology, synthesis…"></label></div>' +
    '<div class="wse-roles" aria-label="Sphere roles"></div><div class="wse-sphere"></div></section></section>';
  const root=host.querySelector('.whole-sphere');
  const query=selector=>root.querySelector(selector);
  const form=query('form'), evidenceForm=query('.wse-submit-evidence'), caseView=query('.wse-case'), roles=query('.wse-roles'), sphereHost=query('.wse-sphere');
  const caseStatus=query('.wse-feedback');
  const workspace=document.createElement('details');
  workspace.className='wse-advanced';
  workspace.innerHTML='<summary>Native reasoning workspace and typed experiments</summary>';
  host.append(workspace);
  let workspaceCleanup=null;
  workspace.addEventListener('toggle',()=>{
    if(workspace.open && workspaceCleanup===null) workspaceCleanup=mountWorkspace(workspace,api);
  });

  function showCase(entry){
    const opened=Array.from(caseView.querySelectorAll('details'), node=>node.open);
    caseView.innerHTML=renderCase(entry,report?.families || {});
    evidenceForm.hidden=!entry?.shared_case;
    caseView.querySelectorAll('details').forEach((node,index)=>node.open=Boolean(opened[index]));
    for(const button of caseView.querySelectorAll('[data-open-role]')){
      button.onclick=()=>{void chooseRole(button.dataset.openRole);sphereHost.scrollIntoView({block:'start'});};
    }
  }
  function listRoles(){
    const filter=query('.wse-filter').value.toLowerCase().trim();
    for(const button of roles.querySelectorAll('button')){
      const lane=report?.lanes.find(item=>item.id===button.dataset.role);
      if(!lane)continue;
      button.hidden=filter && !words(lane.id + ' '+lane.role).includes(filter);
      button.dataset.status=lane.status;
      button.setAttribute('aria-pressed',String(activeFamily===lane.id));
      button.querySelector('small').textContent=words(lane.status);
    }
  }
  async function chooseRole(id){
    const request=++generation;
    if(mounted){mounted();mounted=null;}
    const target=document.createElement('div');
    sphereHost.replaceChildren(target);
    activeFamily=id;
    listRoles();
    try{
      const done=await mountSphere(target,api,id);
      if(dead || request!==generation){done?.();return;}
      mounted=done;
    } catch(error){
      if(!dead && request===generation) target.textContent=error.message;
    }
  }
  let pinned=null, selectedCase='', mutation=0, writing=false;
  async function refresh(){
    if(dead||busy||writing||document.hidden)return;
    busy=true;
    const readRevision=mutation;
    try{
      const next=await api('whole-sphere-workbench');
      if(dead||readRevision!==mutation||writing)return;
      report=next;
      if(!roles.childElementCount){
        for(const lane of report.lanes){
          const button=document.createElement('button');
          button.type='button';button.dataset.role=lane.id;
          button.innerHTML='<strong>'+esc(words(lane.id))+'</strong><small></small>';
          button.onclick=()=>chooseRole(lane.id);roles.append(button);
        }
      }
      listRoles();
      if(version===report.sequence)return;
      version=report.sequence;
      query('.wse-status').textContent=report.sequence+' study cycles · '+report.model_calls+' model calls';
      query('.wse-orbit').innerHTML=Object.entries(report.families).map(([key,family])=>
        '<article class="wse-node wse-'+key+'"><header><small>'+labels[key]+'</small><h3><a href="#'+
        esc(family.page)+'">'+esc(family.title)+'</a></h3></header><dl>'+
        cardValues(key,report.coverage[key])+'</dl></article>').join('');
      if(report.pinned) pinned=report.pinned;
      const candidate=(!selectedCase && pinned) || report.current;
      if(candidate) showCase(candidate);
    }catch(error){if(!dead && error.name!=='AbortError') query('.wse-status').textContent=error.message;}
    finally{busy=false;}
  }
  query('.wse-filter').oninput=listRoles;
  form.onsubmit=async event=>{
    event.preventDefault();
    const question=form.elements.question.value.trim();
    if(!question||writing)return;
    writing=true;mutation++;
    for(const button of form.querySelectorAll('button'))button.disabled=true;
    caseStatus.textContent='Checking local evidence…';
    try{
      const entry=await api('whole-sphere-workbench/focus',{question,run:event.submitter?.value==='true'});
      if(!dead){pinned=entry;selectedCase='';showCase(entry);caseStatus.textContent='Focused case retained.';}
    }catch(error){if(!dead)caseStatus.textContent=error.message;}
    finally{writing=false;if(!dead)for(const button of form.querySelectorAll('button'))button.disabled=false;}
  };
  evidenceForm.onsubmit=async event=>{
    event.preventDefault();
    const state=pinned?.shared_case;
    if(!state || selectedCase || writing)return;
    const button=evidenceForm.querySelector('button[type=submit]');
    const text=evidenceForm.elements.text.value.trim();
    if(!text)return;
    writing=true;mutation++;button.disabled=true;
    try{
      const replace=evidenceForm.elements.supersedes.value;
      pinned=await api('whole-sphere-workbench/evidence',{case_id:state.id,revision:state.revision,
        text,source:evidenceForm.elements.source.value.trim(),supersedes:replace ? Number(replace) : null});
      if(!dead){
        showCase(pinned);evidenceForm.elements.text.value='';evidenceForm.elements.supersedes.value='';
        caseStatus.textContent='Evidence retained. Revision '+pinned.shared_case.revision+' checked.';
      }
    } catch(error){if(!dead)caseStatus.textContent=error.message;}
    finally{writing=false;if(!dead)button.disabled=false;}
  };
  const auto=document.createElement('button');
  auto.type='button';auto.className='wse-auto';auto.textContent='Show automatic study';
  auto.onclick=()=>{selectedCase='automatic';showCase(report?.current);caseStatus.textContent='Showing the scheduled study.';};
  form.append(auto);
  void refresh();
  const timer=setInterval(refresh,5000);
  return ()=>{dead=true;generation++;clearInterval(timer);mounted?.();workspaceCleanup?.();};
}

let current;
export function mountDailyProvision(host, api, navigate) {
  host.innerHTML = `<section class="panel pad">
    <h2>Daily Provision Guide</h2>
    <p>Daily bread, dignity and repair. Describe one need and the guide will find a practical next step, suggest a fallback and help you check what happened.</p>
    <label class="field">What do you need?<textarea data-need maxlength="1200" placeholder="For example, I need food tonight. Leave out names and private details."></textarea></label>
    <label class="field">Kind of help<select data-area><option value="auto">Identify from my description</option><option value="food">Food</option><option value="benefits">Benefits letter</option><option value="learning">Learning or tools</option><option value="other">Other</option></select></label>
    <label class="field">Urgency<select data-urgency><option value="soon">Soon</option><option value="today">Today</option><option value="immediate-danger">Someone is in immediate danger</option></select></label>
    <label class="field">What happened?<select data-outcome><option value="pending">I haven’t tried the step yet</option><option value="helped">It helped</option><option value="blocked">I couldn’t get help</option><option value="worsened">It made things worse</option></select></label>
    <p role="status" data-status>Enter a need to begin.</p>
    <div data-results hidden>
      <h3>Choice</h3><p data-choice></p>
      <h3>Action</h3><p data-action></p><p data-fallback></p>
      <h3>Consequence</h3><p data-consequence></p>
      <details><summary>Four-way assessment</summary><dl data-fourway></dl></details>
      <button data-flux>Review this plan in Assistant Flux</button>
      <p data-reference hidden></p>
    </div>
    <p>Planning and sphere updates happen locally. The guide checks paths and next steps. Confirm service details with the provider.</p>
  </section>`;
  const get=name=>host.querySelector('[data-'+name+']');
  const state=current??={need:'',area:'auto',urgency:'soon',outcome:'pending',ref:null};
  const fields=['need','area','urgency','outcome'];
  for(const name of fields)get(name).value=state[name];
  let timer, generation=0, stopped=false, report;
  async function update(ticket){
    if(!state.need.trim()){get('status').textContent='Enter a need to begin.';return;}
    try{
      const input=Object.fromEntries(fields.map(name=>[name,state[name]]));
      if(state.ref)input.assistant_receipt=state.ref.receipt;
      const result=await api('daily-provision',input);
      if(stopped||ticket!==generation)return;
      report=result;
      get('choice').textContent=result.choice.selected;
      get('action').textContent=result.action.next_step;
      get('fallback').textContent='Fallback: '+result.choice.fallback;
      get('consequence').textContent=result.consequence.follow_up;
      get('fourway').replaceChildren();
      for(const [key,label] of Object.entries({true_good:'True good',false_good:'False good',false_evil:'Falsely condemned good',true_evil:'True evil'})){
        const term=document.createElement('dt'),definition=document.createElement('dd');
        term.textContent=label;definition.textContent=result.four_way[key];get('fourway').append(term,definition);
      }
      get('reference').hidden=!state.ref;
      get('reference').textContent=state.ref?'Reviewed Assistant Flux finding (receipt '+state.ref.receipt+'): '+state.ref.note:'';
      get('results').hidden=false;
      get('status').textContent='Updated Choice, Action and Consequence spheres.';
    }catch(error){if(!stopped&&ticket===generation)get('status').textContent=error.message;}
  }
  function schedule(){
    clearTimeout(timer);
    report=null;
    get('results').hidden=true;
    const ticket=++generation;
    timer=setTimeout(()=>update(ticket),state.urgency==='immediate-danger'?0:350);
  }
  for(const name of fields)get(name).addEventListener(name==='need'?'input':'change',()=>{
    if(name==='need'){state.ref=null;state.outcome='pending';get('outcome').value='pending';}
    state[name]=get(name).value;schedule();
  });
  get('flux').onclick=()=>{
    if(!report)return;
    const linkedState=state, linkedNeed=state.need;
    const {area,urgency,outcome,choice,action,consequence}=report;
    window.dailyProvisionFlux={
      packet:'Review this Daily Provision Guide plan. Check practical barriers, cost of delay, and a better next step if needed. Treat availability as unconfirmed.\n'+JSON.stringify({area,urgency,outcome,choice,action,consequence},null,2),
      receive(finding){if(linkedState.need===linkedNeed)linkedState.ref=finding;}
    };
    navigate('assistantflux');
  };
  schedule();
  return ()=>{stopped=true;clearTimeout(timer);};
}

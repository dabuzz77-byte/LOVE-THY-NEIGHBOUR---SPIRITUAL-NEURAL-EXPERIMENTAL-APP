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
  </section><section class="panel pad" data-food-pilot></section>`;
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
  const disposePilot = mountFoodPilot(get('food-pilot'));
  return ()=>{stopped=true;clearTimeout(timer);disposePilot();};
}

const FOOD_PILOT_KEY = 'neural-food-handoff-v1';
const FOOD_STAGES = ['proposed', 'accepted', 'received'];

export function advanceFoodHandoff(record, next, evidence, now = new Date().toISOString()) {
  if (typeof evidence !== 'string' || !evidence.trim() || evidence.trim().length > 120) {
    throw Error('Enter a short confirmation reference, without any personal details.');
  }
  if (next === 'issue') {
    if (!record || record.stage === 'cancelled') throw Error('This handoff cannot receive an issue.');
  } else if (next === 'cancelled') {
    if (!record || !['proposed', 'accepted'].includes(record.stage)) throw Error('Only open handoffs can be cancelled.');
  } else if (!record || !FOOD_STAGES.includes(record.stage) || FOOD_STAGES[FOOD_STAGES.indexOf(record.stage) + 1] !== next || record.review?.decision !== 'ready' || record.events.some(event => event.stage === 'issue')) {
    throw Error('This handoff cannot advance. Check its current stage and review.');
  }
  return {...record, stage: next === 'issue' ? record.stage : next,
    events: [...record.events, {stage: next, reference: evidence.trim(), at: now}]};
}

function mountFoodPilot(host) {
  host.innerHTML = `<h2>Food Aid Handoff Pilot</h2>
    <p>Use this with a participating pantry or mutual-aid coordinator. Agree arrangements directly with them. Confirmations are recorded by the coordinator. Connect the same private workspace on each device to see the shared log.</p>
    <p>Use a case code and non-personal references. Keep names, addresses, contact details and other private information out of this log.</p>
        <form data-food-connect>
      <label class="field">Private workspace key<input type="password" name="key" autocomplete="off" spellcheck="false"></label>
      <button type="submit">Connect</button>
      <button type="button" data-food-new>Create private workspace</button>
      <button type="button" data-food-copy hidden>Copy workspace key</button>
      <button type="button" data-food-disconnect hidden>Disconnect</button>
      <p role="status" data-food-sync></p>
    </form>
    <form data-create-food>
      <label class="field">Case code<input name="code" required maxlength="24" placeholder="F-001"></label>
      <label class="field">Food offer and collection plan<input name="offer" required maxlength="160" placeholder="One pantry parcel, collection agreed with coordinator"></label>
      <fieldset><legend>Four-Way Review</legend>
        <label class="field">True good · What need would this meet?<input name="good" required maxlength="160"></label>
        <label class="field">False good · What could make the offer fail?<input name="falseGood" required maxlength="160"></label>
        <label class="field">False evil · What workable option or person might be overlooked?<input name="falseEvil" required maxlength="160"></label>
        <label class="field">True evil · What harm or coercion would stop this handoff?<input name="evil" required maxlength="160"></label>
        <label class="field">Review decision<select name="decision" required><option value="">Select</option><option value="ready">Consent and safe arrangements confirmed</option><option value="hold">Hold for review</option></select></label>
      </fieldset>
      <button type="submit">Record proposed handoff</button>
    </form>
    <p role="status" data-food-status></p>
    <h3>Handoff log</h3><div data-food-rows></div>`;
  const form = host.querySelector('[data-create-food]');
  const status = host.querySelector('[data-food-status]');
  const rows = host.querySelector('[data-food-rows]');
  const connection = host.querySelector('[data-food-connect]');
  const sync = host.querySelector('[data-food-sync]');
  const keyField = connection.elements.key;
  const copy = connection.querySelector('[data-food-copy]');
  const disconnect = connection.querySelector('[data-food-disconnect]');
  const keyStorage = FOOD_PILOT_KEY + ':workspace';
  const endpoint = 'https://buzdyganofgod.freehosting.dev/food-handoff-sync.php';
  let key = sessionStorage.getItem(keyStorage) || '';
  let shared = null;
  let closed = false;
  let operation = Promise.resolve();
  function serialize(action) {
    const result = operation.then(action);
    operation = result.catch(() => {});
    return result;
  }
  const serviceOrigin = new URL(endpoint).origin;
  let bridge;
  function openBridge() {
    if (location.origin === serviceOrigin || (bridge && !bridge.closed)) return;
    bridge = window.open(serviceOrigin + '/food-handoff-bridge.html', 'neural-food-handoff-bridge');
  }
  async function request(action, workspace, data = {}) {
    const packet = {action, key: workspace, ...data};
    if (location.origin !== serviceOrigin) {
      if (!bridge || bridge.closed) throw Error('Connect again to open the Daily Provision connection window.');
      return new Promise((resolve, reject) => {
        const requestId = crypto.randomUUID();
        const send = () => bridge.postMessage({kind:'food-handoff-request',id:requestId,packet},serviceOrigin);
        const interval = setInterval(send, 400);
        const timeout = setTimeout(() => finish(Error('The Daily Provision connection window did not respond.')), 12000);
        function finish(error, result) {
          clearInterval(interval);
          clearTimeout(timeout);
          window.removeEventListener('message', receive);
          if (error) reject(error);
          else resolve(result);
        }
        function receive(event) {
          if (event.origin !== serviceOrigin || event.source !== bridge || event.data?.kind !== 'food-handoff-response' || event.data.id !== requestId) return;
          const result = event.data.result;
          if (result?.error) finish(Error(result.error));
          else if (!Array.isArray(result?.records) || !Number.isInteger(result?.revision)) finish(Error('Invalid shared workspace response.'));
          else finish(null, result);
        }
        window.addEventListener('message', receive);
        send();
      });
    }
    const response = await fetch(endpoint, {
      method: 'POST', credentials: 'include', cache: 'no-store',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: new URLSearchParams({packet: JSON.stringify({action, key: workspace, ...data})}),
      signal: AbortSignal.timeout(10000)
    });
    let payload; try { payload = await response.json(); } catch { throw Error('Hosting response HTTP ' + response.status + ' was not JSON.'); }
    if (!response.ok) throw Error(payload.error || 'Shared handoff service unavailable.');
    if (!Array.isArray(payload.records) || !Number.isInteger(payload.revision)) throw Error('Invalid shared workspace response.');
    return payload;
  }
  function describeConnection(message) {
    sync.textContent = message;
    copy.hidden = disconnect.hidden = !key;
  }
  function refreshShared() {
    return serialize(async () => {
      if (!key || closed) return;
      try {
        const result = await request('read', key);
        if (closed) return;
        const changed = !shared || shared.revision !== result.revision;
        shared = result;
        describeConnection('Shared workspace connected.');
        if (changed) render();
      } catch {
        describeConnection('Could not refresh the shared log. Try again or reconnect.');
      }
    });
  }
  function connect(workspace) {
    if (!/^[a-f0-9]{64}$/.test(workspace)) {
      describeConnection('Enter the private workspace key from the other device.');
      return;
    }
    openBridge();
    serialize(async () => {
      try {
        const result = await request('read', workspace);
        if (closed) return;
        sessionStorage.setItem(keyStorage, workspace);
        key = workspace;
        shared = result;
        keyField.value = '';
        describeConnection('Shared workspace connected. Copy the key to connect another device.');
        render();
      } catch (error) {
        describeConnection(error.message);
      }
    });
  }
  connection.onsubmit = event => { event.preventDefault(); connect(keyField.value.trim().toLowerCase()); };
  connection.querySelector('[data-food-new]').onclick = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    connect(Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join(''));
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(key);
      describeConnection('Key copied. Share it privately with the coordinator.');
    } catch {
      keyField.value = key;
      keyField.focus();
      keyField.select();
      describeConnection('Copy the selected key with your keyboard.');
    }
  };
  disconnect.onclick = () => serialize(() => {
    key = '';
    shared = null;
    sessionStorage.removeItem(keyStorage);
    keyField.value = '';
    describeConnection('Local log. Connect a workspace to sync across devices.');
    render();
  });
  const read = () => key ? (shared?.records || []) : JSON.parse(localStorage.getItem(FOOD_PILOT_KEY) || '[]');
  async function update(change) {
    await serialize(async () => {
      if (closed) return;
      if (key) {
        const fresh = await request('read', key);
        const records = fresh.records;
        change(records);
        shared = await request('write', key, {revision: fresh.revision, records});
      } else {
        const save = () => {
          const records = read();
          change(records);
          localStorage.setItem(FOOD_PILOT_KEY, JSON.stringify(records));
        };
        if (navigator.locks) await navigator.locks.request(FOOD_PILOT_KEY, save);
        else save();
      }
      if (!closed) render();
    });
  }
  function text(tag, value, parent) {
    const element = document.createElement(tag);
    element.textContent = value;
    parent.append(element);
    return element;
  }
  function render() {
    rows.replaceChildren();
    const records = read();
    if (!records.length) text('p', 'No handoffs recorded yet.', rows);
    for (const record of records.reverse()) {
      const section = text('section', '', rows);
      section.className = 'panel pad';
      text('h4', record.code + ' · ' + record.stage, section);
      text('p', record.offer, section);
      const review = text('details', '', section);
      text('summary', 'Four-Way Review and event history', review);
      text('p', 'Review decision: ' + (record.review.decision === 'ready' ? 'Ready' : 'Hold'), review);
      for (const [key, label] of Object.entries({good:'True good', falseGood:'False good', falseEvil:'False evil', evil:'True evil'})) {
        text('p', label + ' · ' + record.review[key], review);
      }
      const history = text('ol', '', review);
      for (const event of record.events) {
        text('li', event.stage + ' · ' + new Date(event.at).toLocaleString() + ' · ' + event.reference, history);
      }
      const issue = record.events.some(event => event.stage === 'issue');
      if (issue) text('p', 'Issue reported. Review the confirmation before counting the result.', section);
      if (record.stage === 'cancelled') continue;
      const field = text('label', 'Confirmation or issue reference ', section);
      field.className = 'field';
      const input = text('input', '', field);
      input.maxLength = 120;
      const canAdvance = !issue && record.review.decision === 'ready';
      const actions = [];
      if (record.stage === 'proposed' && canAdvance) actions.push(['accepted', 'Record acceptance']);
      if (record.stage === 'accepted' && canAdvance) actions.push(['received', 'Record receipt']);
      if (record.stage !== 'received') actions.push(['cancelled', 'Cancel handoff']);
      actions.push(['issue', 'Flag a correction']);
      text('p', 'For acceptance, enter the participant or advocate’s confirmation code. For receipt, enter the recipient or advocate’s handoff confirmation code.', section);
      for (const [next, label] of actions) {
        const button = text('button', label, section);
        button.onclick = async () => {
          try {
            await update(records => {
              const index = records.findIndex(item => item.code === record.code);
              if (index < 0 || records[index].events.length !== record.events.length) throw Error('The record changed. Check the latest entry.');
              records[index] = advanceFoodHandoff(records[index], next, input.value);
            });
            status.textContent = 'Recorded ' + label.toLowerCase().replace(/^record /, '') + ' for ' + record.code + '.';
          } catch (error) { status.textContent = error.message; }
        };
      }
    }
  }
  form.onsubmit = async event => {
    event.preventDefault();
    const data = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    try {
      if (!/^[A-Za-z0-9_-]{1,24}$/.test(data.code)) throw Error('Use 1–24 letters, numbers, hyphens or underscores for the case code.');
      if (Object.values(data).some(value => !value)) throw Error('Complete the offer and each review field.');
      await update(records => {
        if (records.some(record => record.code.toLowerCase() === data.code.toLowerCase())) throw Error('Choose an unused case code.');
        const {code, offer, ...review} = data;
        records.push({code, offer, review, stage:'proposed', events:[{stage:'proposed', reference:'Coordinator recorded the proposal', at:new Date().toISOString()}]});
      });
      form.reset();
      status.textContent = 'Proposed handoff recorded.';
    } catch (error) { status.textContent = error.message; }
  };
  const refresh = event => { if (!key && event.key === FOOD_PILOT_KEY) render(); };
  window.addEventListener('storage', refresh);
  try { render(); } catch { status.textContent = 'The food handoff log could not be read on this device.'; }
  if (key && location.origin === serviceOrigin) refreshShared();
  else if (key) { keyField.value = key; describeConnection('Select Connect to reopen the Daily Provision connection window.'); }
  else describeConnection('Local log. Connect a workspace to sync across devices.');
  const poll = setInterval(refreshShared, 5000);
  return () => {
    closed = true;
    clearInterval(poll);
    window.removeEventListener('storage', refresh);
  };
}
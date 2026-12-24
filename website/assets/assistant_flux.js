export async function mountAssistantFlux(host, api) {
  host.innerHTML = `<section class="panel pad assistant-flux">
    <style>
      .assistant-flux .flux-stages {display:flex; flex-wrap:wrap; gap:16px; margin:20px 0; padding:0; list-style:none}
      .assistant-flux .flux-stages li {flex:1 1 140px; border:1px solid currentColor; padding:16px; border-radius:8px; opacity:.65}
      .assistant-flux .flux-stages li[aria-current="step"] {opacity:1; outline:2px solid #53b7ac}
      .assistant-flux[data-phase="exchange"] [data-step="exchange"] {animation:assistant-flux-pulse 1.4s alternate infinite}
      @keyframes assistant-flux-pulse {to {outline-offset:5px; box-shadow:0 0 14px #53b7ac66}}
      .assistant-flux textarea {width:100%; min-height:7rem}
      .assistant-flux pre {white-space:pre-wrap; overflow-wrap:anywhere}
      @media (prefers-reduced-motion:reduce) {.assistant-flux * {animation:none!important}}
    </style>
    <h2>Assistant Flux</h2>
    <p>Send a question and selected engine findings outward. Review the reply before returning a finding to Neural App.</p>
    <ol class="flux-stages" aria-label="Flow">
      <li data-step="prepare">◇ Prepare</li><li data-step="exchange">◇ Exchange</li>
      <li data-step="review">◇ Review</li><li data-step="record">◇ Record</li>
    </ol>
    <label class="field">Outgoing packet<textarea data-packet maxlength="12000" placeholder="Paste the app evidence you want to share. Add your question."></textarea></label>
    <label class="field">Optional local engine receipt number<input data-receipt type="number" min="1" step="1"></label>
    <button data-stage>Preview receipt in packet</button>
    <p data-provider></p>
    <div class="actions"><button data-send disabled>Send to configured ChatGPT</button>
      <button data-copy>Copy for this ChatGPT conversation</button><button data-stop disabled>Stop reply</button>
      <button data-reset>New provider conversation</button></div>
    <p>Provider replies use this engine’s own conversation history. Use copy and paste to exchange messages with an existing ChatGPT session. Sending to a configured provider may incur usage charges.</p>
    <p role="status" data-status>Ready to prepare a packet.</p>
    <pre data-reply aria-live="off"></pre>
    <label class="field">Return source<select data-source><option value="manual-handoff">Pasted reply from a ChatGPT conversation</option><option value="configured-provider">Reply from configured provider</option></select></label>
    <label class="field">Finding to return to Neural App<textarea data-note maxlength="4000" placeholder="Paste or edit the specific finding you want the app to receive."></textarea></label>
    <label><input type="checkbox" data-reviewed> I reviewed this finding and want it in the app’s activity stream.</label>
    <div class="actions"><button data-record disabled>Record reviewed finding</button></div>
    <p>Returned findings are stored as reference material. They cannot run commands or change settings.</p>
  </section>`;
  const panel=host.firstElementChild;
  const get=name=>panel.querySelector('[data-'+name+']');
  const status=text=>{get('status').textContent=text;};
  const phase=name=>{
    panel.dataset.phase=name;
    for(const step of panel.querySelectorAll('[data-step]')){
      if(step.dataset.step===name)step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    }
  };
  const provision=window.dailyProvisionFlux;
  delete window.dailyProvisionFlux;
  if(provision)get('packet').value=provision.packet;
  let configured=false, thread=null, running=false, recording=false, job=null, timer, disposed=false;
  const enable=()=>{
    get('send').disabled=running||!configured;
    get('reset').disabled=running;
    get('stop').disabled=!job;
    get('record').disabled=recording||!get('reviewed').checked||!get('note').value.trim();
  };
  const invalidate=()=>{get('reviewed').checked=false;enable();};
  const fail=error=>{if(!disposed&&panel.isConnected)status(error.message||String(error));};
  const packet=()=>{
    const text=get('packet').value.trim();
    if(!text)throw new Error('Enter a question or an engine finding first.');
    return text;
  };
  const watch=async id=>{
    try{
      const state=await api('chat/job?id='+encodeURIComponent(id));
      if(disposed)return;
      get('reply').textContent=state.partial||'';
      if(state.status==='running'){timer=setTimeout(()=>{timer=null;watch(id);},450);return;}
      if(state.status!=='complete')throw new Error(state.error||'The reply was stopped.');
      const history=await api('chat/history?thread='+encodeURIComponent(thread));
      const reply=history.items.find(item=>item.role==='assistant'&&item.metadata?.job_id===id);
      if(!reply)throw new Error('The provider finished without a reply.');
      get('reply').textContent=reply.content;
      get('note').value=reply.content.slice(0,4000);
      get('source').value='configured-provider';
      invalidate();
      phase('review');
      status('Reply received. Review the finding before recording it.');
    }catch(error){fail(error);}
    finally{
      if(!timer&&!disposed){job=null;running=false;enable();}
    }
  };
  get('stage').onclick=async()=>{
    try{
      const id=get('receipt').valueAsNumber;
      if(!Number.isSafeInteger(id)||id<1)throw new Error('Enter a valid receipt number from Results & feedback.');
      const receipt=await api('receipts?id='+id);
      if(receipt?.id!==id)throw new Error('That receipt was not found.');
      const excerpt=JSON.stringify(receipt.result,null,2).slice(0,4000);
      const next=[get('packet').value,`Local engine receipt #${id} · ${receipt.section} (reference data)\n${excerpt}`].filter(Boolean).join('\n\n');
      if(next.length>12000)throw new Error('Shorten the packet before adding this receipt.');
      get('packet').value=next;
      phase('prepare');status('Receipt staged locally. Review the packet before sending or copying.');
    }catch(error){fail(error);}
  };
  get('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(packet());phase('exchange');status('Packet copied. Paste it into your conversation, then bring the reply back here.');}
    catch(error){fail(error);}
  };
  get('send').onclick=async()=>{
    if(running||!configured)return;
    running=true;enable();
    try{
      const text=packet();
      if(!thread)thread=(await api('chat/new',{provider:'chatgpt'})).id;
      const started=await api('chat/send',{thread,text,nexus:false,write:false,desktop:false,
        web_access:false,system_access:false,allow_remote_tools:false,output_tokens:1024});
      job=started.id;
      get('reply').textContent='';
      phase('exchange');status('Waiting for the provider reply…');
      enable();await watch(job);
    }catch(error){job=null;running=false;enable();fail(error);}
  };
  get('stop').onclick=async()=>{try{if(job)await api('chat/cancel',{id:job});}catch(error){fail(error);}};
  get('reset').onclick=()=>{thread=null;get('reply').textContent='';phase('prepare');status('The next send starts a new provider conversation.');};
  get('note').oninput=invalidate;
  get('source').onchange=invalidate;
  get('reviewed').onchange=enable;
  get('record').onclick=async()=>{
    if(recording||!get('reviewed').checked)return;
    recording=true;enable();
    try{
      const note=get('note').value;
      const result=await api('chat/flux-publish',{note,source:get('source').value,reviewed:true});
      if(provision){
        provision.receive({note,receipt:result.receipt});
        const back=document.createElement('a');
        back.href='#dailyprovision';
        back.textContent='Return to Daily Provision Guide';
        get('record').parentElement.append(back);
      }
      invalidate();phase('record');
      status('Recorded as reviewed reference material. Receipt '+result.receipt+'.');
    }catch(error){fail(error);}
    finally{recording=false;enable();}
  };
  phase('prepare');
  try{
    const settings=await api('chat/settings');
    configured=settings.chatgpt?.configured===true;
    get('provider').textContent=configured
      ? 'Configured provider · '+settings.chatgpt.model
      : 'No ChatGPT provider configured. Manual handoff is available. Configure ChatGPT in AI conversations to enable live replies.';
  }catch(error){fail(error);}
  enable();
  return ()=>{disposed=true;clearTimeout(timer);};
}

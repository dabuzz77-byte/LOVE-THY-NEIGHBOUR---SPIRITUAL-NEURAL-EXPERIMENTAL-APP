import {mountAppActivity} from './app-activity-view.js?v=20261224-broadcast-1';
import {requestJSON} from './request_json.js?v=20261212-fetch-recovery';
import {PublicSignalEngine} from './public-signal-core.js?v=20261205';
import {mountCompactEngines} from './compact-engines.js?v=2';
let shared;
async function engine(){if(!shared)shared=new PublicSignalEngine(await requestJSON(new URL('./public-engine-sections.json',import.meta.url)));return shared;}
export async function mountPublicEngine(host,selected='all'){
 const e=await engine();
 if(!host.isConnected)return ()=>{};
 let disposed=false,raf=0,timer=0,token=null,remoteSequence=0,version=0,sending=false,requestBusy=false;
 const requests=new Set();
 host.innerHTML=`<style>
#content :is([data-activity-panel],[data-public-engine]){background:linear-gradient(115deg,#17393f,#132933);color:#f2f5ef;border:1px solid #395659;padding:clamp(16px,3vw,32px);margin:0 0 18px;min-width:0;line-height:1.6}
#content :is([data-activity-panel],[data-public-engine]) h2{font:600 clamp(24px,2.35vw,34px)/1.2 Georgia,serif;letter-spacing:-.02em;margin:6px 0 9px;color:#fff6df}
#content :is([data-activity-panel],[data-public-engine]) .kicker{font-size:11px;letter-spacing:.16em;color:#efd39a;font-weight:700}
#content :is([data-activity-panel],[data-public-engine]) .actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0}
#content :is([data-activity-panel],[data-public-engine]) button{font:600 14px/1.35 system-ui;border:1px solid #70918f;border-radius:9px;padding:10px 15px;min-height:42px;background:#193940;color:#f4f6f0;cursor:pointer}
#content :is([data-activity-panel],[data-public-engine]) :is([data-send],[data-pair],[data-connect]){background:#bce5d6;color:#0f3436;border-color:#bce5d6}
#content :is([data-activity-panel],[data-public-engine]) button:enabled:hover{background:#efd39a;color:#102e35}
#content :is([data-activity-panel],[data-public-engine]) button:disabled{opacity:.62;cursor:default}
#content :is([data-activity-panel],[data-public-engine]) :focus-visible{outline:3px solid #ffe1a6;outline-offset:2px}
#content :is([data-activity-panel],[data-public-engine]) summary{cursor:pointer;padding:9px 0;font-size:15px;font-weight:600}
#content :is([data-activity-panel],[data-public-engine]) details{border-top:1px solid #426069;margin:12px 0 0}
#content :is([data-activity-panel],[data-public-engine]) :is([data-status],[data-metrics],[data-description]){font-size:15px;color:#cfe6e2}
#content [data-activity-panel] [data-status]{display:inline-block;padding:5px 10px;border:1px solid #537776;border-radius:9px;margin:3px 0;background:#122d34}
#content [data-activity-panel] [data-screen-view]:fullscreen{background:#10242c;display:grid;place-items:center;overflow:auto}
#content [data-activity-panel] [data-screen-view]:fullscreen img{max-height:85vh;object-fit:contain}
#content :is([data-activity-panel],[data-public-engine]) :is(textarea,input[type=search],select,pre){font-size:16px;min-width:0;max-width:100%;background:#0e252d;color:#e7f2ed;box-sizing:border-box;border:1px solid #4c7476;border-radius:10px;padding:11px}
#content [data-public-engine] :is(input,textarea)::placeholder{color:#aac4c2}
#content [data-public-engine] option{color:#e7f2ed;background:#0e252d;padding:5px 7px}
#content [data-public-engine] option:checked{background:#356364;color:white}
#content [data-public-engine] label{font-size:15px;line-height:1.8}
#content [data-public-engine] input[type=checkbox]{accent-color:#ccebdc;width:17px;height:17px;vertical-align:middle}
#content [data-public-engine] [data-result-note]:empty{display:none}
#content [data-public-engine] pre{font-size:14px;padding:16px;line-height:1.65}
</style><section class="panel pad" data-public-engine style="line-height:1.65">
 <div class="kicker">PUBLIC ENGINE · BROWSER WORKSPACE</div>
 <h2>Explore a signal</h2>
 <p>Choose a section, enter a phrase and follow how its bytes travel through the map. The browser calculates binary, ternary and entropy locally. The desktop app runs its own models and tools.</p>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,265px),1fr));gap:20px">
  <div>
   <label>Find a section<input data-search type="search" placeholder="Search all sections" style="width:100%"></label>
   <select data-sections size="7" aria-label="All app sections" style="width:100%;margin:10px 0"></select>
   <p data-description></p>
  </div>
  <div>
   <canvas data-graph width="900" height="540" style="width:100%;display:block;border-radius:16px" aria-label="Signal map. A ring marks your selection and gold marks the most recent destinations."></canvas>
   <p data-metrics role="status"></p>
   <label><input type="checkbox" data-motion> Animate activity</label>
  </div>
 </div>
 <label>Input text<textarea data-input style="width:100%" rows="2" placeholder="Type a phrase to see how it travels"></textarea></label>
 <label><input type="checkbox" data-all> Send to all section nodes</label>
 <div class="actions"><button data-send>Process input</button><button data-sample>Generate random sample</button><button data-copy disabled>Copy result</button></div>
 <p data-result-note role="status"></p>
 <pre data-output hidden style="max-height:300px;white-space:pre-wrap;overflow-wrap:anywhere;overflow:auto"></pre>
 <details><summary>Two-way website ingestion</summary>
  <p>Connect to exchange input and results with this visitor session. The host remembers up to 32 events and expires them after 30 idle minutes. Keep passwords and private information out of this session.</p>
  <div class="actions"><button data-connect>Connect website session</button><button data-disconnect disabled>Disconnect</button></div>
  <p data-status role="status">Processing locally in this browser.</p>
  <details><summary>Connection details</summary><code data-endpoint></code><pre data-contract style="white-space:pre-wrap"></pre></details>
 </details></section>`;
 const workspace=host.querySelector('[data-public-engine]');
 const compact=document.createElement('section');
 compact.className='panel pad';
 compact.dataset.publicEngine='compact';
 workspace.before(compact);
 mountCompactEngines(compact);
 const q=s=>workspace.querySelector(s),list=q('[data-sections]'),canvas=q('[data-graph]'),ctx=canvas.getContext('2d');
 const note=q('[data-result-note]'), output=q('[data-output]'),status=q('[data-status]'),all=q('[data-all]');
 const mirrorHost=document.createElement('div');host.prepend(mirrorHost);const stopMirror=mountAppActivity(mirrorHost);
 let current=e.sections.find(s=>s.id===selected)||e.sections[0],copyValue='';
 all.checked=selected==='all';
 const motion=q('[data-motion]');motion.checked=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const points=e.sections.map((s,i)=>{
  const a=i*2.39996,r=34+Math.sqrt((i+1)/e.sections.length)*196;
  return {id:s.id,x:450+Math.cos(a)*r*1.68,y:270+Math.sin(a)*r};
 });
 function graph(pulse=false){
  cancelAnimationFrame(raf);
  const start=performance.now(),animate=motion.checked&&pulse;
  function paint(now){
   if(disposed||document.hidden)return;
   const step=animate?Math.max(0,Math.min(1,(now-start)/850)):1;
   const bg=ctx.createRadialGradient(450,270,4,450,270,490);
   bg.addColorStop(0,'#204953');bg.addColorStop(1,'#0b1e2c');ctx.fillStyle=bg;ctx.fillRect(0,0,900,540);
   for(const r of [70,115,160,205,245]){ctx.strokeStyle='#a6e7d41c';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(450,270,r*1.68,r,0,0,Math.PI*2);ctx.stroke();}
   function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
   for(const p of points){
    const active=e.sequence>0&&e.nodes.get(p.id).last===e.sequence,chosen=p.id===current.id;
    ctx.beginPath();ctx.moveTo(450,270);ctx.lineTo(p.x,p.y);ctx.strokeStyle=active?'#e6c58451':chosen?'#86edda93':'#b1d4da12';ctx.lineWidth=chosen?2:1;ctx.stroke();
    if(active&&step<1)dot(450+(p.x-450)*step,270+(p.y-270)*step,3.5,'#ffeab1');
    dot(p.x,p.y,active?5:3.5,active?'#f8d68d':'#88b6bf');
    if(chosen){ctx.strokeStyle='#bbfff1';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,12,0,7);ctx.stroke();}
   }
   dot(450,270,24,'#f8d68d22');dot(450,270,11,'#ffebc3');
   if(step<1)raf=requestAnimationFrame(paint);
  }
  paint(start);
 }
 function controls(){
  const blocked=sending||(!currentMatch()&&!all.checked);
  q('[data-send]').disabled=blocked;q('[data-sample]').disabled=blocked;
 }
 function currentMatch(){return list.value===current.id;}
 function describe(){
  q('[data-description]').textContent=!list.options.length?'No matching sections. Try a different search.':
   (all.checked?'All '+e.nodes.size+' sections':current.title)+' · '+(all.checked?'Each node receives a copy of this input.':current.description||current.group);
  controls();graph();
 }
 function options(){
  const term=q('[data-search]').value.toLowerCase().trim();
  const matches=e.sections.filter(s=>(s.title+' '+s.group+' '+s.id).toLowerCase().includes(term));
  if(matches.length&&!matches.includes(current))current=matches[0];
  list.replaceChildren(...matches.map(s=>new Option(s.title,s.id,false,s.id===current.id)));
  describe();
 }
 q('[data-search]').oninput=options;
 list.onchange=()=>{current=e.sections.find(s=>s.id===list.value)||current;all.checked=false;describe();};
 all.onchange=describe;motion.onchange=()=>graph(true);options();
 const endpoint=new URL('./public-engine.php',location.href);
 q('[data-endpoint]').textContent=endpoint.href;
 q('[data-contract]').textContent='GET returns the session token and history.\nPOST JSON with X-Public-Token and the session cookie.\n'+JSON.stringify({text:'Hello',targets:'all'},null,2);
 function show(ev){
  const n=ev.targets.length,r=ev.result;
  copyValue=JSON.stringify(ev,null,2);q('[data-copy]').disabled=false;
  output.hidden=false;
  const clip=value=>value.length>512?value.slice(0,512)+'…':value;
  output.textContent=['Input    '+clip(ev.text),'Binary   '+clip(r.bits),'Ternary  '+clip(r.trits),r.bits.length>512?'Copy result for all digits and destinations.':''].filter(Boolean).join('\n');
  q('[data-metrics]').textContent=n+' of '+e.nodes.size+' nodes reached · '+r.bytes+(r.bytes===1?' byte · ':' bytes · ')+r.entropy.toFixed(3)+' bits per byte · input '+e.sequence;
  graph(true);
 }
 const handler=event=>show(event.detail);e.addEventListener('signal',handler);
 q('[data-metrics]').textContent=e.nodes.size+' nodes · the ring marks your selection';
 q('[data-copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(copyValue);if(!disposed)note.textContent='Full result copied.';}
  catch{if(!disposed){output.textContent=copyValue;note.textContent='Select the full result below to copy it.';}}
 };
 async function remote(options={}){
  const ctrl=new AbortController();requests.add(ctrl);
  try{return await requestJSON(endpoint,{credentials:'same-origin',cache:'no-store',timeoutMs:10000,signal:ctrl.signal,...options});}
  finally{requests.delete(ctrl);}
 }
 function disconnect(message){
  version++;token=null;clearTimeout(timer);for(const r of requests)r.abort();
  requestBusy=false;sending=false;controls();q('[data-connect]').disabled=false;q('[data-disconnect]').disabled=true;status.textContent=message;
 }
 function valid(v){return !disposed&&v===version;}
 function schedule(){clearTimeout(timer);if(!disposed&&token&&!document.hidden)timer=setTimeout(poll,5000);}
 function receive(data){
  if(data.token!==token){disconnect('Session expired. Reconnect to exchange new input.');return;}
  for(const item of data.events||[])if(item.sequence>remoteSequence){
   e.ingest({...item,source:'website-session'});remoteSequence=item.sequence;
  }
 }
 async function poll(){
  if(disposed||!token||document.hidden)return;
  if(requestBusy||sending){schedule();return;}
  const v=version;requestBusy=true;
  try{
   const d=await remote();if(!valid(v)||sending)return;
   receive(d);if(valid(v))status.textContent='Connected · '+remoteSequence+' website inputs.';
  }catch{if(valid(v))status.textContent='Website session unavailable. Trying again automatically.';}
  finally{if(valid(v)){requestBusy=false;schedule();}}
 }
 async function send(text){
  if(sending||disposed)return;
  note.textContent='';
  if(!text.trim()){note.textContent='Type a phrase or generate a sample first.';return;}
  const v=version,payload={text,targets:all.checked?'all':[current.id],source:'visitor'};
  let localEvent;
  try{localEvent=e.ingest(payload);}catch(err){note.textContent=err.message;return;}
  if(!token){note.textContent='Processed here in your browser.';return;}
  sending=true;controls();
  try{
   const d=await remote({method:'POST',headers:{'Content-Type':'application/json','X-Public-Token':token},body:JSON.stringify({text,targets:payload.targets})});
   if(!valid(v))return;
   if(!Number.isInteger(d.sequence)||!d.result)throw Error('No receipt.');
   // A visitor can have several tabs. Recover intermediate inputs without replaying this one.
   if(d.sequence>remoteSequence+1){
    const delta=await remote();if(!valid(v))return;
    receive({...delta,events:(delta.events||[]).filter(x=>x.sequence<d.sequence)});
    if(!valid(v))return;
    show(localEvent);
   }
   remoteSequence=d.sequence;status.textContent='Website returned analysis for input '+d.sequence+'.';
  }catch{if(valid(v))status.textContent='Processed locally. No website confirmation received.';}
  finally{if(valid(v)){sending=false;controls();schedule();}}
 }
 q('[data-send]').onclick=()=>send(q('[data-input]').value);
 q('[data-sample]').onclick=()=>{const text=Array.from(crypto.getRandomValues(new Uint8Array(64)),x=>String.fromCharCode(33+x%94)).join('');q('[data-input]').value=text;send(text);};
 q('[data-connect]').onclick=async()=>{
  const v=++version;q('[data-connect]').disabled=true;q('[data-disconnect]').disabled=false;
  status.textContent='Connecting to your website session…';
  try{
   const d=await remote();if(!valid(v))return;
   if(!d.token)throw Error('Session unavailable.');
   token=d.token;remoteSequence=Number(d.sequence)||0;status.textContent='Connected. Only new input will be exchanged.';schedule();
  }catch{if(valid(v))disconnect('Website session unavailable. Browser processing is ready.');}
 };
 q('[data-disconnect]').onclick=()=>disconnect('Disconnected. Processing locally in this browser.');
 function visibility(){if(document.hidden){clearTimeout(timer);cancelAnimationFrame(raf);}else{graph();poll();}}
 document.addEventListener('visibilitychange',visibility);
 return()=>{disposed=true;disconnect('');stopMirror();cancelAnimationFrame(raf);e.removeEventListener('signal',handler);document.removeEventListener('visibilitychange',visibility);};
}

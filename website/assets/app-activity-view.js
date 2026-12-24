import {mountLiveFlow} from './live_flow_atlas.js';

export function lastUpdate(value){
 if (value==null || !Number.isFinite(Number(value))) return '';
 const secs=Math.max(0, Math.floor(Number(value)));
 if(secs<5)return 'just now';
 for(const [period,unit] of [[86400,'day'],[3600,'hour'],[60,'minute'],[1,'second']]){
  if(secs>=period){const n=Math.floor(secs/period);return n+' '+unit+(n===1?'':'s')+' ago';}
 }
}
export function mountAppActivity(host){
 host.innerHTML=`<section class="panel pad" data-activity-panel>
 <div class="kicker">DESKTOP BROADCAST</div>
 <h2 data-source>Shared app</h2>
 <p data-status role="status">Checking for activity…</p>
 <section data-screen-view>
   <p data-screen-message></p>
   <img data-screen-image hidden alt="Engine screen received from the connected app" style="max-width:100%;height:auto;border:1px solid #b6a879;border-radius:12px">
   <button data-fullscreen hidden>Expand engine screen</button>
 </section>
 <div class="actions"><button data-pair>Connect my app</button><button data-shared>Use shared app view</button><button data-check>Check again</button></div>
 <div data-pairing hidden>
   <p>In your desktop app, open <strong>Connect to website</strong> and paste this private code. Keep it to yourself. It lets a desktop publish activity to this channel. Sharing a screen is a separate choice.</p>
   <textarea data-code readonly aria-label="Desktop connection code" style="width:100%;min-height:90px"></textarea>
   <button data-copy>Copy connection code</button><span role="status" data-copy-state></span>
 </div>
 <details data-map><summary>Activity map and counters</summary><div data-atlas></div></details>
 <details><summary>How the screen works</summary>
  <p>The broadcast follows the section open in the connected desktop app. Choosing a study on this page changes your browser workspace below. The broadcast is view only.</p>
  <p>For your own screen, connect your app, then choose <strong>Share live engine screen</strong> in its connection panel. Share only a window you want your paired browser to see.</p>
 </details></section>`;
 const q=s=>host.querySelector(s), status=q('[data-status]'), image=q('[data-screen-image]'), panel=q('[data-map]');
 let dead=false,timer,controller,epoch=0,pair=null,atlas=null,snapshot=null;
 try{const value=JSON.parse(localStorage.getItem('neural-activity-pair')||'null');if(value?.channel&&value?.view_key)pair=value;}catch{}
 function drawMap(){
  if(!panel.open||dead||document.hidden||!snapshot){
   atlas?.dispose();atlas=null;q('[data-atlas]').replaceChildren();
   if(panel.open&&!snapshot)q('[data-atlas]').textContent='Waiting for the first activity snapshot.';
   return;
  }
  if(!atlas)atlas=mountLiveFlow(q('[data-atlas]'));
  atlas.update(snapshot);
 }
 panel.ontoggle=drawMap;
 function clearCapture(){
  snapshot=null;drawMap();image.hidden=true;image.removeAttribute('src');q('[data-fullscreen]').hidden=true;
  q('[data-screen-message]').textContent='';
 }
 function source(){
  q('[data-source]').textContent=pair?'Your paired app':'Author’s shared app';
  q('[data-shared]').hidden=!pair;
 }
 async function request(url,opts={}){
  const r=await fetch(url,{...opts,cache:'no-store',referrerPolicy:'no-referrer'});
  if(!(r.headers.get('content-type')||'').includes('application/json'))throw Error('The broadcast service is unavailable.');
  const d=await r.json();if(!r.ok||d.error)throw Error(d.error||'Connection unavailable');return d;
 }
 function cancel(){epoch++;clearTimeout(timer);controller?.abort();}
 async function poll(){
  cancel();if(dead||document.hidden)return;
  const id=epoch, abort=new AbortController();controller=abort;
  const expire=setTimeout(()=>abort.abort(),10000);
  try{
   const url=new URL('../activity-relay.php',import.meta.url);
   if(pair){url.searchParams.set('channel',pair.channel);url.searchParams.set('key',pair.view_key);}
   const r=await request(url,{signal:abort.signal});if(dead||id!==epoch)return;
   const age=lastUpdate(r.age_seconds), online=!!(r.online&&r.snapshot);
   status.textContent=(online?'Live':r.snapshot?'Offline':'Waiting for a connection')+(r.snapshot&&age?' · Last update '+age:'');
   snapshot=r.snapshot;drawMap();
   const picture=snapshot?.visual?.image,hasImage=typeof picture==='string'&&picture.startsWith('data:image/jpeg;base64,');
   if(hasImage){if(image.getAttribute('src')!==picture)image.src=picture;}else image.removeAttribute('src');
   image.hidden=!hasImage;q('[data-fullscreen]').hidden=!hasImage;
   q('[data-screen-message]').textContent=online
    ?(hasImage?'Live engine screen':'Counters are live. No screen is being shared.')
    :(hasImage?'Last received screen. The broadcast has stopped.':'The browser workspace below is ready to use.');
  }catch{
   if(!dead&&id===epoch){
    status.textContent='Broadcast unavailable · checking again automatically';
    q('[data-screen-message]').textContent=snapshot?'Showing the last received snapshot.':'The browser workspace below is ready to use.';
   }
  }finally{
   clearTimeout(expire);
   if(!dead&&id===epoch&&!document.hidden)timer=setTimeout(poll,4000);
  }
 }
 const visible=()=>{drawMap();if(document.hidden)cancel();else poll();};
 document.addEventListener('visibilitychange',visible);
 q('[data-check]').onclick=poll;
 const pairing=q('[data-pairing]'),code=q('[data-code]'),pairButton=q('[data-pair]');
 let pairingGeneration=0;
 pairButton.onclick=async()=>{
  if(!pairing.hidden&&code.value){code.focus();code.select();return;}
  const id=++pairingGeneration;pairButton.disabled=true;cancel();status.textContent='Preparing a connection code…';
  try{
   const r=await request(new URL('../activity-relay.php',import.meta.url),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'pair'}),signal:AbortSignal.timeout(12000)});
   if(dead||id!==pairingGeneration)return;
   if(!r.channel||!r.view_key||!r.publish_key)throw Error('The host could not create a pairing code.');
   pair={channel:r.channel,view_key:r.view_key};clearCapture();source();
   try{localStorage.setItem('neural-activity-pair',JSON.stringify(pair));}catch{}
   code.value=JSON.stringify({channel:r.channel,publish_key:r.publish_key});
   pairing.hidden=false;status.textContent='Waiting for your desktop app to connect.';poll();
  }catch(e){if(!dead&&id===pairingGeneration){status.textContent=e.message;timer=setTimeout(poll,12000);}}
  finally{if(!dead&&id===pairingGeneration)pairButton.disabled=false;}
 };
 q('[data-copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(code.value);q('[data-copy-state]').textContent=' Code copied.';}
  catch{code.select();q('[data-copy-state]').textContent=' Select Copy to copy the code.';}
 };
 q('[data-shared]').onclick=()=>{
  ++pairingGeneration;pairButton.disabled=false;pair=null;
  try{localStorage.removeItem('neural-activity-pair');}catch{}
  pairing.hidden=true;code.value='';q('[data-copy-state]').textContent='';
  clearCapture();source();status.textContent='Checking the shared broadcast…';poll();
 };
 q('[data-fullscreen]').onclick=()=>q('[data-screen-view]').requestFullscreen?.().catch(()=>{});
 source();poll();
 return()=>{dead=true;++pairingGeneration;cancel();atlas?.dispose();code.value='';document.removeEventListener('visibilitychange',visible);};
}

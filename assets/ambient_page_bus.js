export function busFrame(payload){
 const text=typeof payload==='string'?payload:JSON.stringify(payload??''),bytes=new TextEncoder().encode(text.slice(0,4096));
 const valid=values=>Array.isArray(values)&&values.length&&values.every(v=>typeof v==='number'&&Number.isFinite(v));
 const waves=valid(payload?.samples)?[payload.samples]:Array.isArray(payload?.frames)?payload.frames.filter(f=>f?.enabled!==false&&valid(f?.samples)).slice(0,32).map(f=>f.samples):[];
 const samples=Array.from({length:128},(_,i)=>waves.length?waves.reduce((sum,w)=>sum+Math.max(-1,Math.min(1,w[i%w.length])),0)/waves.length:bytes.length?(bytes[i%bytes.length]/127.5-1)*.08:0);
 return {text,bytes,samples,rms:Math.sqrt(samples.reduce((s,v)=>s+v*v,0)/samples.length),bit:payload?.bit===0||payload?.bit===1?payload.bit:bytes.length?bytes[0]&1:0,sample_source:waves.length?'numeric-waveform':'text-projection'};
}
// Learned forecasts remain derived signals, never new random observations.
export function learnedPredictionFrame(event,now=Date.now()){
 const p=event.payload;
 if(event.origin!=='ambient-learned-prediction'||event.kind!=='stage-output'||p?.processing_receipt!==true)return null;
 const stale=typeof event.time==='number'&&Number.isFinite(event.time)&&(now-event.time*1000>=30000||event.time*1000-now>5000);
 if(stale||p.selected_predictor==='baseline')return {...busFrame({samples:[0]}),sample_source:'learned-forecast',predictor:'baseline',source:p.source,stochastic:false,enabled:false};
 let value;
 if(p.selected_predictor?.startsWith('representation/'))value=p.representation_prediction?.forecast_normalized_byte;
 else if(p.selected_predictor==='temporal')value=p.temporal_prediction?.forecast_normalized_byte;
 else if(p.selected_predictor==='symbolic'){
  if(!Number.isInteger(p.symbolic_byte)||p.symbolic_byte<0||p.symbolic_byte>255)return null;
  value=p.symbolic_byte/127.5-1;
 }else return null;
 if(typeof value!=='number'||!Number.isFinite(value)||value< -1||value>1)return null;
 return {...busFrame({samples:Array(128).fill(value*.05)}),sample_source:'learned-forecast',predictor:p.selected_predictor,source:p.source,stochastic:false,enabled:true};
}
// A stage must explicitly opt into generated outputs; receipts cannot feed back.
export function routePageEvent(event, receivers) {
 const payload=event.payload;
 const prediction=learnedPredictionFrame(event);
 if(event.kind==='control'||(payload?.processing_receipt&&!prediction))return [];
 const generated=payload?.stochastic===true&&payload.predefined_text===false&&payload.contains_model_text===false&&typeof payload.text==='string';
 const eligible=receivers.filter(item=>
  (event.target==='all'||(item.targets||[item.id]).includes(event.target))&&
  (prediction?item.predictionOutputs===true:event.kind!=='stage-output'||(item.generatedOutputs===true&&generated)));
 if(!eligible.length)return [];
 const frame=prediction||busFrame(payload),coverage=[];
 for(const item of eligible){
  try{item.receive(frame,event);coverage.push({id:item.id,mode:item.mode,status:'applied'});}
  catch(e){coverage.push({id:item.id,mode:item.mode,status:'error',error:String(e.message||e)});}
 }
 return coverage;
}
export function createPredictionLease(expire,now=()=>Date.now(),ttl=30000){
 let last=null;
 return {observe(event){const frame=learnedPredictionFrame(event,now());if(frame)last=frame.enabled?(typeof event.time==='number'&&Number.isFinite(event.time)?Math.min(now(),event.time*1000):now()):null;},
  check(){if(last!==null&&now()-last>=ttl){last=null;expire();return true;}return false;}};
}
export function startPageBus(api,receivers,status){
 let dead=false,polling=false,sequence=0;const activity=new Map();
 const lease=createPredictionLease(()=>{routePageEvent({target:'all',kind:'stage-output',origin:'ambient-learned-prediction',payload:{processing_receipt:true,selected_predictor:'baseline',source:'expired forecast'}},receivers);status.textContent='Learned forecast expired · ambient generation continues';});
 async function poll(){
  if(dead)return;lease.check();if(polling)return;polling=true;
  try{
   const r=await api('ambient-bus?after='+sequence);if(dead)return;
   if(r.sequence<sequence)sequence=0;
   for(const event of r.events||[]){
    sequence=Math.max(sequence,event.sequence);
    const coverage=routePageEvent(event,receivers);lease.observe(event);
    for(const row of coverage)activity.set(row.id,{...row,sequence:event.sequence});
    if(coverage.length){
     status.textContent='Ambient bus '+event.sequence+' · '+coverage.filter(c=>c.status==='applied').length+'/'+coverage.length+' routes applied · '+activity.size+'/'+receivers.length+' routes reached';
     status.title=JSON.stringify([...activity.values()]);
    }
   }
  }catch(e){if(!dead)status.textContent='Page-wide bus: '+e.message;}
  finally{polling=false;}
 }
 const timer=setInterval(poll,1000);poll();return()=>{dead=true;clearInterval(timer);};
}

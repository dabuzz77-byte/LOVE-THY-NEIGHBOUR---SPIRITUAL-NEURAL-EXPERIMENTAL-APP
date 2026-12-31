// Source-only bridge: generated characters stay separate from model/authored text.
export function generatedStreams(payload) {
 const rows=Array.isArray(payload?.sources)?payload.sources:[payload];
 return rows.filter(s=>s&&s.stochastic===true&&s.predefined_text===false&&s.contains_model_text===false&&typeof s.text==='string')
  .map(s=>({...s,name:String(s.name||'generated stream').slice(0,100),text:s.text.slice(0,4096)}));
}
export function streamWindow(sources,offset=0,limit=32){
 const eligible=generatedStreams({sources});
 if(!eligible.length)return [];
 const start=((offset%eligible.length)+eligible.length)%eligible.length;
 return Array.from({length:Math.min(limit,eligible.length)},(_,i)=>eligible[(start+i)%eligible.length]);
}
export function createAmbientStreamLink(api,now=()=>Date.now()) {
 const sent=new Map();let sequence=0;
 return async sources=>{
  let captures=0,receipt=null;const errors=[];
  for(const source of generatedStreams({sources})) {
   const previous=sent.get(source.name);
   if(!source.text||(previous?.text===source.text&&now()-previous.time<30000))continue;
   // One bounded source per envelope, so Unicode cannot overflow the bus limit.
   try{receipt=await api('ambient-bus',{target:'all',kind:'stage-output',origin:'ambient-source-stream',payload:{...source,source_sequence:++sequence,provenance:'captured-generated-characters'}});
   if(!receipt.accepted)throw Error(receipt.error||'Source stream was not accepted');
   sent.set(source.name,{text:source.text,time:now()});captures++;
   }catch(error){errors.push({source:source.name,error:String(error.message||error).slice(0,200)});}
  }
  while(sent.size>64)sent.delete(sent.keys().next().value);
  return {captures,sequence,errors,receipt:receipt?.event?.sequence};
 };
}

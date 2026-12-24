// Revalidate source, then import by its content digest instead of a fixed release label.
const probes=new Map();
export async function loadFreshModule(specifier,baseURL=import.meta.url,options={}){
 const url=new URL(specifier,baseURL),key=url.href;
 if(probes.has(key))return probes.get(key);
 const task=(async()=>{
  const response=await (options.fetcher||fetch)(url,{cache:'no-store',signal:AbortSignal.timeout(options.timeoutMs||10000)});
  if(!response.ok)throw Error('Lesson update check failed (HTTP '+response.status+').');
  const source=await response.text();
  if(/^\s*(?:<!doctype|<html)/i.test(source))throw Error('The host returned a page instead of lesson code.');
  const bytes=new TextEncoder().encode(source);
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const version=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  url.searchParams.set('content',version);
  const module=await (options.importer||(u=>import(u)))(url.href);
  return {module,version};
 })();
 probes.set(key,task);try{return await task;}finally{probes.delete(key);}
}

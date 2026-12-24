// Check for changed wording without re-importing unchanged code on each visit.
const probes=new Map(),retryUrls=new Map();
async function sourceOf(url,options){
 const request=options.fetcher||fetch;
 for(let n=0;n<2;n++){
  const target=new URL(url.href);
  if(n)target.searchParams.set('recheck',String(Date.now()));
  try{
   const response=await request(target,{cache:'no-store',signal:AbortSignal.timeout(options.timeoutMs||10000)});
   if(!response.ok){
    if(!n&&[502,503,504].includes(response.status))continue;
    throw Error('Lesson update check failed (HTTP '+response.status+').');
   }
   const source=await response.text();
   if(!source.trim()||/^\s*</.test(source)||response.headers.get('content-type')?.includes('text/html')){
    if(!n)continue;
    throw Error('The host returned a page instead of lesson code.');
   }
   return source;
  }catch(error){if(n||!(error instanceof TypeError))throw error;}
 }
}
async function importCurrent(url,key,version,importer){
 // Failed imports can stay cached by URL until the window closes. Keep the
 // successful retry's identity until the source actually changes again.
 const previous=retryUrls.get(key);
 if(previous?.version===version)url.searchParams.set('retry',previous.value);
 else retryUrls.delete(key);
 try{return await importer(url.href);}
 catch(error){
  if(!(error instanceof TypeError||error instanceof SyntaxError))throw error;
  const attempt=(previous?.attempt||0)+1;
  const value=Date.now()+'-'+attempt;
  retryUrls.set(key,{version,value,attempt});
  url.searchParams.set('retry',value);
  return importer(url.href);
 }
}
async function fingerprint(bytes){
 if(globalThis.crypto?.subtle){
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 }
 // LAN HTTP contexts may not expose Web Crypto. This is only a cache key.
 let h=2166136261;
 for(const byte of bytes)h=Math.imul(h^byte,16777619);
 return 'lan-'+bytes.length+'-'+(h>>>0).toString(16);
}
export async function loadFreshModule(specifier,baseURL=import.meta.url,options={}){
 const url=new URL(specifier,baseURL),key=url.href;
 if(probes.has(key))return probes.get(key);
 const task=(async()=>{
  const source=await sourceOf(url,options);
  const version=await fingerprint(new TextEncoder().encode(source));
  url.searchParams.set('content',version);
  const module=await importCurrent(url,key,version,options.importer||(u=>import(u)));
  return {module,version};
 })();
 probes.set(key,task);try{return await task;}finally{probes.delete(key);}
}

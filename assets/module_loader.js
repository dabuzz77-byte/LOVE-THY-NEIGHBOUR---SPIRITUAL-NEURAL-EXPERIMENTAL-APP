import {loadFreshModule} from './fresh_module.js?v=20261224-live-lessons';
const release='20261212-response-recovery';
const pending=new Map();
export async function loadModule(specifier,baseURL=import.meta.url,options={}){
 if(!options.importer)return (await loadFreshModule(specifier,baseURL,options)).module;
 const importer=options.importer||(url=>import(url));const url=new URL(specifier,baseURL);url.searchParams.set('release',release);const key=url.href;
 if(!options.importer&&pending.has(key))return pending.get(key);
 const operation=(async()=>{let last;for(let attempt=0;attempt<2;attempt++){
  const target=new URL(key);if(attempt)target.searchParams.set('fresh',String(Date.now()));
  try{return await importer(target.href);}catch(error){last=error;const transient=error instanceof TypeError||error instanceof SyntaxError||/unexpected token|module script|dynamically imported|loading chunk/i.test(error.message||'');if(!transient)throw error;if(attempt===0)continue;}
 }
 const name=url.pathname.split('/').pop();throw new Error('The lesson file '+name+' could not load correctly after a fresh download. The host may have returned an error page instead of code. Please reload or retry.',{cause:last});})();
 if(!options.importer)pending.set(key,operation);try{return await operation;}catch(error){pending.delete(key);throw error;}
}

import {requestJSON} from './request_json.js?v=20261212-response-recovery';
import {loadModule} from './module_loader.js?v=20261212-response-recovery';
let cached=null,loadedAt=0;
export async function loadRegisteredLesson(id){
 if(!cached||Date.now()-loadedAt>30000){
  cached=await requestJSON(new URL('./lesson-routes.json',import.meta.url),{cache:'no-store'});loadedAt=Date.now();
 }
 const entry=cached.routes?.[id];if(!entry)return null;
 if(!/^[a-z0-9_-]+\.js$/.test(entry.module)||!/^mount[A-Za-z0-9]+$/.test(entry.mount))throw Error('Invalid lesson registration: '+id);
 const url=new URL('./'+entry.module,import.meta.url);url.searchParams.set('v',entry.revision||cached.revision);
 const module=await loadModule(url.href);if(typeof module[entry.mount]!=='function')throw Error('The lesson module is incomplete: '+id);
 return module[entry.mount];
}

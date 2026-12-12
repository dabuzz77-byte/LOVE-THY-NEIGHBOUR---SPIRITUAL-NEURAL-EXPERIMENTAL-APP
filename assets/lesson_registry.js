let cached=null,loadedAt=0;
export async function loadRegisteredLesson(id){
 if(!cached||Date.now()-loadedAt>30000){
  const response=await fetch(new URL('./lesson-routes.json',import.meta.url),{cache:'no-store'});
  if(!response.ok)throw Error('The lesson registry could not load (HTTP '+response.status+'). Please retry.');
  cached=await response.json();loadedAt=Date.now();
 }
 const entry=cached.routes?.[id];if(!entry)return null;
 if(!/^[a-z0-9_-]+\.js$/.test(entry.module)||!/^mount[A-Za-z0-9]+$/.test(entry.mount))throw Error('Invalid lesson registration: '+id);
 const url=new URL('./'+entry.module,import.meta.url);url.searchParams.set('v',entry.revision||cached.revision);
 const module=await import(url.href);if(typeof module[entry.mount]!=='function')throw Error('The lesson module is incomplete: '+id);
 return module[entry.mount];
}

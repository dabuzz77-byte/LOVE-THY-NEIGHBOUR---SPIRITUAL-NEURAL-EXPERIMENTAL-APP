import {requestJSON} from './request_json.js?v=20261212-response-recovery';
import {loadFreshModule} from './fresh_module.js?v=20261224-reader-2';
function prepareLessonVideos(host){
 for(const frame of host.querySelectorAll('iframe[data-lesson-video]')){
  const src=frame.getAttribute('data-lesson-video');let url;
  try{url=new URL(src,document.baseURI);}catch{continue;}
  if(!['www.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)||!url.pathname.startsWith('/embed/'))continue;
  const label=frame.title||'lesson video';
  const controls=document.createElement('div');
  controls.className='study-video-controls';
  const button=document.createElement('button'),unload=document.createElement('button');
  button.type='button';button.className='study-video-start';button.textContent='Load '+label;
  unload.type='button';unload.textContent='Stop and unload video';
  unload.setAttribute('aria-label','Stop and unload '+label);unload.hidden=true;
  frame.replaceWith(controls);controls.append(button,unload);
  button.onclick=()=>{
   url.searchParams.set('autoplay','1');
   const permissions=(frame.getAttribute('allow')||'').split(';').map(value=>value.trim()).filter(Boolean);
   if(!permissions.includes('autoplay'))permissions.push('autoplay');
   frame.setAttribute('allow',permissions.join('; '));
   frame.src=url.href;button.hidden=true;unload.hidden=false;
   controls.insertBefore(frame,unload);frame.focus();
  };
  unload.onclick=()=>{
   frame.remove();frame.removeAttribute('src');
   unload.hidden=true;button.hidden=false;button.focus();
  };
 }
}
async function readLesson(id){
 const catalogue=await requestJSON(new URL('./lesson-routes.json',import.meta.url),{cache:'no-store',timeoutMs:10000});
 const entry=catalogue.routes?.[id];if(!entry)return null;
 if(!/^[a-z0-9_-]+\.js$/.test(entry.module)||!/^mount[A-Za-z0-9]+$/.test(entry.mount))throw Error('Invalid lesson registration: '+id);
 const result=await loadFreshModule(new URL('./'+entry.module,import.meta.url));
 if(typeof result.module[entry.mount]!=='function')throw Error('The lesson module is incomplete: '+id);
 return {mount:result.module[entry.mount],version:entry.module+':'+entry.mount+':'+result.version};
}
export async function loadRegisteredLesson(id){
 const initial=await readLesson(id);if(!initial)return null;
 return async function mountUpdatingLesson(host,...args){
  let stopped=false,busy=false,dirty=false,current=initial,dispose=null,pending=null;
  const content=document.createElement('div'),notice=document.createElement('div');
  notice.setAttribute('role','status');notice.hidden=true;host.replaceChildren(notice,content);
  dispose=await current.mount(content,...args);prepareLessonVideos(content);
  const changed=()=>{dirty=true;};content.addEventListener('input',changed);content.addEventListener('change',changed);
  async function apply(next){
   const draft=document.createElement('div');let nextDispose;
   try{nextDispose=await next.mount(draft,...args);prepareLessonVideos(draft);}catch(error){draft.remove();throw error;}
   if(stopped||!host.isConnected){if(typeof nextDispose==='function')nextDispose();return;}
   const x=window.scrollX,y=window.scrollY,top=content.getBoundingClientRect().top;
   if(typeof dispose==='function')try{dispose();}catch(error){console.warn('Lesson cleanup:',error);}
   dispose=nextDispose;content.replaceChildren(draft);current=next;pending=null;dirty=false;notice.hidden=true;
   window.scrollTo(x,y+content.getBoundingClientRect().top-top);
  }
  async function check(){
   if(stopped||busy||document.hidden||!host.isConnected)return;busy=true;
   try{
    const next=await readLesson(id);if(stopped||!host.isConnected||!next)return;if(next.version===current.version){pending=null;notice.replaceChildren();notice.hidden=true;return;}
    pending=next;
    if(dirty||content.querySelector('iframe')||[...content.querySelectorAll('video,audio')].some(el=>!el.paused)||content.contains(document.activeElement)&&document.activeElement.matches('input,textarea,select,[contenteditable=true]')){
     notice.replaceChildren(document.createTextNode('An update is ready. Load it when you finish your activity. '));
     const button=document.createElement('button');button.textContent='Load updated lesson';button.onclick=async()=>{if(!pending||busy||stopped)return;busy=true;button.disabled=true;try{await apply(pending);}catch(error){showError(error);}finally{busy=false;}};notice.append(button);notice.hidden=false;
    }else await apply(next);
   }catch(error){showError(error);}finally{busy=false;}
  }
  function showError(error){if(stopped)return;notice.textContent='Update check unavailable. The current lesson remains open; checking again automatically.';notice.hidden=false;console.warn('Lesson freshness:',error);}
  const timer=setInterval(check,60000);window.addEventListener('focus',check);window.addEventListener('pageshow',check);document.addEventListener('visibilitychange',check);
  return ()=>{stopped=true;clearInterval(timer);window.removeEventListener('focus',check);window.removeEventListener('pageshow',check);document.removeEventListener('visibilitychange',check);content.removeEventListener('input',changed);content.removeEventListener('change',changed);for(const frame of content.querySelectorAll('iframe[data-lesson-video]'))frame.remove();if(typeof dispose==='function')dispose();};
 };
}

export async function requestJSON(input,options={}){
 const {fetcher=(...args)=>fetch(...args),timeoutMs=20000,retries=1,...init}=options;
 const read=!init.method||init.method.toUpperCase()==='GET';
 for(let attempt=0;;attempt++){
  const controller=new AbortController();let expired=false;
  const abort=()=>controller.abort();init.signal?.addEventListener('abort',abort,{once:true});if(init.signal?.aborted)controller.abort();
  const timer=setTimeout(()=>{expired=true;controller.abort();},timeoutMs);
  try{
   const response=await fetcher(input,{...init,...(read?{cache:attempt?'reload':(init.cache||'no-cache')}:{}),signal:controller.signal});
   if(read&&[502,503,504].includes(response.status)&&attempt<retries)continue;
   if(!response.ok)throw Error('The server could not load this resource (HTTP '+response.status+'). Please retry.');
   const type=response.headers.get('content-type')||'';
   if(!type.includes('json')){if(read&&attempt<retries)continue;throw Error('The server returned a page instead of the expected data. Please retry; hosting may be temporarily unavailable.');}
   let value;try{value=await response.json();}catch(error){if(error instanceof SyntaxError){if(read&&attempt<retries)continue;throw Error('The server returned an invalid data response instead of the expected JSON. Please retry; hosting may be temporarily unavailable.',{cause:error});}throw error;}
   return value;
  }catch(error){
   if(init.signal?.aborted)throw error;
   if(read&&attempt<retries&&(expired||error instanceof TypeError))continue;
   if(expired)throw Error('The connection timed out. Please retry when the service is available.');
   if(error instanceof TypeError)throw Error('Connection unavailable. Check that the app service or website is running, then retry.');
   throw error;
  }finally{clearTimeout(timer);init.signal?.removeEventListener('abort',abort);}
 }
}

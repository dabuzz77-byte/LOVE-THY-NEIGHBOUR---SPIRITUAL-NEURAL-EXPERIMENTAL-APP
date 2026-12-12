let active=true,busy=false,last=0;const status=document.querySelector('#status');
const local=origin=>/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin);
document.querySelector('#stop').onclick=()=>{active=false;status.textContent='Publishing stopped. You can close this window.';if(window.opener)window.opener.postMessage({type:'neural-activity-stopped'},'*');};
window.addEventListener('message',async event=>{
 if(!active||busy||event.source!==window.opener||!local(event.origin)||event.data?.type!=='neural-activity-snapshot'||Date.now()-last<2000)return;
 const {connection,snapshot}=event.data;if(!connection?.enabled||!snapshot)return;busy=true;last=Date.now();
 try{const r=await fetch('activity-relay.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'publish',channel:connection.channel,key:connection.publish_key,snapshot}),signal:AbortSignal.timeout(10000)});if(!(r.headers.get('content-type')||'').includes('application/json'))throw Error('Hosting connection is temporarily unavailable.');const d=await r.json();if(!r.ok||!d.ok)throw Error(d.error||'Update rejected');status.textContent='Connected · live app update received '+new Date(d.received*1000).toLocaleTimeString();event.source.postMessage({type:'neural-activity-received',at:d.received},event.origin);}catch(e){status.textContent='Reconnecting · '+e.message;}finally{busy=false;}
});
if(window.opener)window.opener.postMessage({type:'neural-activity-ready'},'*');

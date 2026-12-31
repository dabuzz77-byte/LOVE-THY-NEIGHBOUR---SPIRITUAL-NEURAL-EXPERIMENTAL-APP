// Only displays text explicitly returned by a model's reasoning channel.
export function showModelReasoning(value,path){
 if(/chat\/send|chat-start|chat\/new/.test(path)){document.querySelector('[data-model-reasoning]')?.remove();return;}
 if(!/chat\/job|chat-status|chat\/export|chat\/history/.test(path))return;
 let text=value.thinking;
 if(!text){const rows=value.messages||value.items||[];text=[...rows].reverse().find(r=>r.metadata?.model_reasoning)?.metadata.model_reasoning;}
 if(typeof text!=='string'||!text)return;
 let box=document.querySelector('[data-model-reasoning]');
 if(!box){box=document.createElement('details');box.dataset.modelReasoning='';box.open=true;box.style.cssText='position:fixed;bottom:12px;right:18px;width:min(540px,80vw);max-height:40vh;overflow:auto;z-index:1000;background:#edf3f7;color:#173247;border:1px solid #65859a;border-radius:12px;padding:12px;box-shadow:0 5px 25px #0003';const heading=document.createElement('summary');heading.textContent='Model-provided thinking · expand / collapse';const pre=document.createElement('pre');pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.5 system-ui';box.append(heading,pre);document.body.append(box);}
 box.querySelector('pre').textContent=text.slice(0,131072);
}

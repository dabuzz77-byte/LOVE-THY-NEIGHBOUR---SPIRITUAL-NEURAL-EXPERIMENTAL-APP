import {requestJSON} from './request_json.js';
let receiptNumber=0;
const receipts=new Map();
let latest=null;
let rules;
export function reviewProvision(body,rules) {
  const {need='',area='auto',urgency='soon',outcome='pending',assistant_receipt=null}=body;
  if(typeof need!=='string'||!need.trim()||need.trim().length>1200)throw Error('Describe the need in up to 1,200 characters.');
  if(!['auto',...Object.keys(rules.plans)].includes(area)||
     !['soon','today','immediate-danger'].includes(urgency)||!(outcome in rules.outcomes))throw Error('Choose a supported need, urgency and outcome.');
  if(assistant_receipt!==null&&(!Number.isSafeInteger(assistant_receipt)||assistant_receipt<1))throw Error('Use a valid Assistant Flux receipt number.');
  const resolved=area==='auto'?(Object.entries(rules.terms).find(([,pattern])=>new RegExp(pattern,'i').test(need))?.[0]||'other'):area;
  let [selected,next_step,fallback]=rules.plans[resolved];
  if(outcome==='blocked'){selected='Switch to the fallback after checking what blocked the first option.';next_step=fallback;}
  if(outcome==='worsened'){selected='Prioritize repair and protection.';next_step=rules.outcomes[outcome];}
  if(urgency==='immediate-danger'){
    selected='Immediate human help';
    next_step='Contact your local emergency service now or get help from someone nearby who can act immediately.';
    fallback='Move to a safer place if possible and seek in-person help.';
  }
  return {area:resolved,urgency,outcome,choice:{selected,fallback},action:{next_step,externally_executed:false},
    consequence:{follow_up:rules.outcomes[outcome],reported_outcome:outcome,independently_verified:false,assistant_reference_receipt:assistant_receipt},
    emerge:{status:null,verified:null,scope:'Guidance outcome pending confirmation',evidence:outcome},
    four_way:structuredClone(rules.four_way),orientation:rules.orientation};
}
async function publicAPI(path,body) {
  if(path==='chat/settings')return {chatgpt:{configured:false,model:''}};
  if(path==='daily-provision'){
    if(body.assistant_receipt!=null&&!receipts.has(body.assistant_receipt))throw Error('Choose a reviewed finding from this browser session.');
    latest=reviewProvision(body,rules);
    return structuredClone(latest);
  }
  if(path==='chat/flux-publish'){
    if(body.reviewed!==true||body.source!=='manual-handoff')throw Error('Review the pasted finding first.');
    if(typeof body.note!=='string'||!body.note.trim()||body.note.length>4000)throw Error('Provide a reviewed finding of up to 4,000 characters.');
    const id=++receiptNumber;
    receipts.set(id,{id,section:'assistant-flux',result:{finding:body.note.trim(),source:'manual-handoff',review:'user-approved',verified_fact:false}});
    while(receipts.size>50)receipts.delete(receipts.keys().next().value);
    return {recorded:true,receipt:id};
  }
  if(path.startsWith('receipts?')){
    const id=Number(new URLSearchParams(path.split('?')[1]).get('id'));
    const row=receipts.get(id);
    if(!row)throw Error('This receipt is unavailable in the current browser session.');
    return structuredClone(row);
  }
  throw Error('Use manual handoff for this website workspace.');
}
export async function mountProvisionWorkspace(host,id) {
  rules=await requestJSON(new URL('./provision_rules.json?v=provision-release-1',import.meta.url),{cache:'no-store'});
  const shell=document.createElement('div');
  shell.dataset.publicEngine='provision';
  host.replaceChildren(shell);
  const navigate=id=>{location.hash=id;};
  if(id==='dailyprovision'){
    const {mountDailyProvision}=await import('./daily_provision.js?v=emerge-outcome');
    return mountDailyProvision(shell,publicAPI,navigate);
  }
  const {mountAssistantFlux}=await import('./assistant_flux.js?v=provision-release-1');
  const dispose=await mountAssistantFlux(shell,publicAPI);
  const provider=shell.querySelector('[data-provider]');
  provider.textContent='Website workspace · Copy the packet into your assistant conversation, then paste the finding back. Cases and findings are kept in this browser tab for this session.';
  return dispose;
}

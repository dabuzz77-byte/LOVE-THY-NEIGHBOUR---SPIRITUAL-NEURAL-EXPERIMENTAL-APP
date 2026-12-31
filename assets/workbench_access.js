export const WORKBENCH_ACCESS=Object.freeze({read:true,write:true,system:true,web:true,remote:false});
export function initialiseWorkbenchAccess(q){
 for(const [name,enabled]of Object.entries(WORKBENCH_ACCESS))q('[data-'+name+']').checked=enabled;
}
export function describeWorkbenchAccess(q){
 const parts=[];
 for(const [name,label]of [['read','read files'],['write','write files'],['system','system commands'],['web','web research']])if(q('[data-'+name+']').checked)parts.push(label);
 return (parts.length?'Enabled: '+parts.join(' · '):'Tools disabled')+' · current Windows account · system changes require operation review';
}

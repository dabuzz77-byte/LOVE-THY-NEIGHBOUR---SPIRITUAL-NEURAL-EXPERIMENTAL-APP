// Exact installed model names are passed through unchanged.
export function chooseWorkbenchModel(catalog,provider,saved=''){
 const locals=catalog.local_models||[],configured=catalog.providers?.[provider]?.model||'';
 if(saved&&(locals.includes(saved)||saved===configured))return saved;
 if(provider==='qwen')return locals.find(n=>/qwen/i.test(n)&&/hauhau/i.test(n))||locals.find(n=>/qwen/i.test(n))||configured;
 if(provider==='llama')return locals.includes(configured)?configured:locals.find(n=>/llama3\.2/i.test(n))||locals.find(n=>/llama/i.test(n))||configured;
 return configured||locals[0]||'';
}
export function hauhauModel(catalog){return (catalog.local_models||[]).find(n=>/qwen/i.test(n)&&/hauhau/i.test(n))||null;}

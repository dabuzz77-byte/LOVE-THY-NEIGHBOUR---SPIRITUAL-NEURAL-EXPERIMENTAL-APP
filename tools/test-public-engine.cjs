// Offline browser integration test. No remote calls, real credentials or saved profile.
// Run with Node, Playwright and CHROME set to your Chrome executable if needed.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.env.NEURAL_WEBSITE_ROOT||path.join(__dirname,'../website')),base='http://localhost:8857';
const types={'.html':'text/html','.json':'application/json','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png'};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:820},reducedMotion:'reduce',serviceWorkers:'block'}),errors=[];
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.lastCopy=s}});});
  const pic='data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  let receipt=0,events=[],relayError=false,sent=0;
  await p.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url());
   if(url.origin!==base)return route.abort();
   const name=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));
   const json=d=>route.fulfill({json:d});
   if(name==='activity-relay.php'){
    if(relayError)return route.fulfill({status:503,body:'Offline'});
    if(req.method()==='POST')return json({channel:'mock',view_key:'reader',publish_key:'publisher'});
    return url.searchParams.get('channel')==='mock'?json({online:false,snapshot:null}):json({online:false,age_seconds:988668,snapshot:{bus:{sequence:101},visual:{image:pic}}});
   }
   if(name==='public-engine.php'){
    if(req.method()==='POST'){
     sent++;const payload=req.postDataJSON();
     assert.equal(req.headers()['x-public-token'],'test');assert.deepEqual(payload.targets,['periodicstudy']);
     const ev={...payload,sequence:++receipt,result:{bytes:Buffer.byteLength(payload.text)}};events.push(ev);return json(ev);
    }
    return json({token:'test',events,sequence:receipt});
   }
   const f=path.resolve(root,name);
   if(!f.startsWith(root+path.sep)||name.endsWith('.php')||!fs.existsSync(f))return route.fulfill({status:404,body:'Missing in test'});
   return route.fulfill({path:f,contentType:types[path.extname(f)]||'application/octet-stream'});
  });
  await p.goto(base+'/#engine-periodicstudy',{waitUntil:'domcontentloaded'});
  const q=s=>p.locator('[data-public-engine] '+s),m=s=>p.locator('[data-activity-panel] '+s);
  const waitText=async (locator,part)=>locator.filter({hasText:part}).waitFor({state:'attached'});
  await waitText(m('[data-status]'),'11 days ago');
  assert.equal(await q('[data-sections]').inputValue(),'periodicstudy');
  assert.equal(await q('[data-motion]').isChecked(),false);
  assert.equal(await q('[data-all]').isChecked(),false);
  await q('[data-input]').fill('A');
  await q('[data-send]').click();
  await waitText(q('[data-metrics]'),'1 of 176');
  await q('[data-copy]').click();let result=await p.evaluate(()=>JSON.parse(window.lastCopy));
  assert.equal(result.result.bits,'01000001');assert.deepEqual(result.targets,['periodicstudy']);
  assert.equal(sent,0);
  await q('[data-search]').fill('nomatchingtitlezz');assert.ok(await q('[data-send]').isDisabled());
  await q('[data-search]').fill('');
  await q('[data-all]').check();await q('[data-send]').click();await waitText(q('[data-metrics]'),'176 of 176');
  await q('[data-all]').uncheck();
  if(process.env.ENGINE_SHOT){await q('[data-graph]').scrollIntoViewIfNeeded();await p.screenshot({path:process.env.ENGINE_SHOT});}
  await m('[data-pair]').click();await m('[data-code]').waitFor({state:'visible'});
  assert.ok(await m('[data-screen-image]').isHidden());
  await m('[data-copy]').click();assert.equal(await p.evaluate(()=>JSON.parse(window.lastCopy).publish_key),'publisher');
  await m('[data-shared]').click();await waitText(m('[data-status]'),'11 days ago');
  assert.equal(await m('[data-code]').inputValue(),'');
  await q('details > summary').first().click();await q('[data-connect]').click();
  await waitText(q('[data-status]'),'Connected');await waitText(m('[data-status]'),'Offline');
  await q('[data-input]').fill('test');await q('[data-send]').click();await waitText(q('[data-status]'),'returned analysis');
  assert.equal(sent,1);
  events.push({sequence:++receipt,text:'hello from another tab',targets:['periodicstudy']});
  await q('[data-output]').filter({hasText:'hello from another tab'}).waitFor({state:'visible',timeout:8500});
  await waitText(q('[data-metrics]'),'input 4');
  await q('[data-disconnect]').click();await waitText(q('[data-status]'),'Disconnected');
  relayError=true;await m('[data-check]').click();await waitText(m('[data-status]'),'unavailable');
  await waitText(q('[data-status]'),'Disconnected');
  await q('[data-send]').click();assert.equal(sent,1);
  await p.locator('#nav [data-view="matterantimatter"]').evaluate(el=>el.click());
  await p.waitForSelector('#content[data-render-ready="matterantimatter"]');
  assert.equal(await q('[data-graph]').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS: single and all routing, result copy, pairing isolation, stale screen clearance, receipt, remote arrival, disconnect, offline and lesson return.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});


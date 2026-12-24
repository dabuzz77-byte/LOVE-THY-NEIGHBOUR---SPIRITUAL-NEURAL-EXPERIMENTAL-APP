// Run with Node 22+. Set GC_BROWSER=1 to also exercise the UI in an isolated
// Playwright context. GC_CHROME can specify a locally installed Chrome binary.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import {buildCurriculum,guidedIds,mergeProgress} from '../assets/guided_curriculum.js';
import {readingIds} from '../assets/learning_support.js';

const app=new URL('../',import.meta.url);
const site=existsSync(new URL('../website/lesson-catalogue.json',import.meta.url))?new URL('../website/',import.meta.url):new URL('../../Neural Lessons Website/',import.meta.url);
const read=(root,file)=>readFileSync(new URL(file,root),'utf8');
const catalogue=JSON.parse(read(site,'lesson-catalogue.json'));
const sections=groups=>groups.flatMap(([,rows])=>rows.map(([id,title])=>({id,title,subtitle:catalogue.descriptions[id]?.[1]||''})));
const webSections=sections(catalogue.groups);
const key='neural-guided-curriculum-v1';

test('Complete shared reading sequence, no duplicate routes, all registered lessons have guides',()=>{
 const context={window:{}};
 runInNewContext(read(app,'assets/navigation_groups.js'),context);
 const src=read(app,'ui/app.js');
 const menu=runInNewContext(src.slice(src.indexOf('const navGroups='),src.indexOf('const descriptions='))+';navGroups',context);
 for(const rows of [sections(menu),webSections]){
  const stages=buildCurriculum(rows),ids=stages.flatMap(s=>s.lessons.map(l=>l.id));
  const expected=new Set(rows.map(l=>l.id).filter(id=>id!=='curriculum'));
  assert.deepEqual(new Set(ids),expected);
  assert.equal(ids.length,expected.size);
  assert.equal(stages.at(-1).id,'apply');
  assert.deepEqual(ids.filter(id=>guidedIds.includes(id)),guidedIds);
  assert.equal(ids[ids.indexOf('khaybarzaynab')+1],'shamegenie');
  assert.ok(ids.indexOf('christbuddha')<ids.indexOf('brahmacharya'));
  assert.ok(ids.indexOf('protectivefear')<ids.indexOf('discipline'));
 }
 const entries=sections(catalogue.groups.filter(([name])=>!name.startsWith('PUBLIC ENGINE')));
 assert.deepEqual(new Set(guidedIds),new Set(entries.map(l=>l.id).filter(id=>id!=='curriculum')));
 for(const root of [app,site]){
  const routes=JSON.parse(read(root,'assets/lesson-routes.json')).routes;
  for(const id of Object.keys(routes))assert.ok(readingIds.includes(id),id);
 }
 for(const file of ['assets/guided_curriculum.js','assets/learning_support.js'])assert.equal(read(app,file),read(site,file));
});

test('Restore adds known reviews and empty notes only, without replacing the current stage',()=>{
 const state={selected:'self',done:{care:true},notes:{self:'Original'}};
 const data={format:key,done:{care:false,friendteacher:true,matterantimatter:'false',missing:true},notes:{self:'Other',ground:'Hello',missing:'skip',field:'a'.repeat(12001)}};
 const stages=buildCurriculum(webSections);
 assert.deepEqual(mergeProgress(state,data,stages),{reviews:1,notes:1,conflicts:2});
 assert.deepEqual(state,{selected:'self',done:{care:true,friendteacher:true},notes:{self:'Original',ground:'Hello'}});
 assert.throws(()=>mergeProgress(state,{...data,format:'foreign'},stages));
 assert.throws(()=>mergeProgress(state,{...data,notes:[]},stages));
});

test('Reader experience, export, recovery, responsive layout and unavailable storage',{skip:!process.env.GC_BROWSER},async()=>{
 const {chromium}=createRequire(import.meta.url)('playwright');
 const browser=await chromium.launch({headless:true,executablePath:process.env.GC_CHROME});
 try{
  for(const root of [app,site]){
   const page=await browser.newPage({viewport:{width:1200,height:900}});
   page.setDefaultTimeout(4000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><body class="golden-light"><main style="margin-left:0"><div id="content"></div></main></body>'});
    if(path==='/style.css')return route.fulfill({contentType:'text/css',body:read(root,root===app?'ui/style.css':'style.css')});
    if(['/assets/guided_curriculum.js','/assets/learning_support.js'].includes(path))return route.fulfill({contentType:'text/javascript',body:read(root,path.slice(1))});
    return route.abort();
   });
   await page.goto('https://example.test/');
   await page.evaluate(async({rows,key})=>{
    const {mountGuidedCurriculum}=await import('/assets/guided_curriculum.js?content=test');
    const {installLessonCompanion}=await import('/assets/learning_support.js');
    const host=document.querySelector('#content');
    let dispose;
    window.mount=()=>{dispose?.();dispose=mountGuidedCurriculum(host,rows);};
    window.lesson=id=>{dispose?.();host.replaceChildren();installLessonCompanion(host,id);};
    localStorage.setItem(key,JSON.stringify({done:{beginnerpath:true},notes:{ground:'Original'},selected:'ground'}));
    window.mount();
   },{rows:webSections,key});
   const q=s=>page.locator(s);
   assert.match(await q('.gc-progress').innerText(),/^1 \/ 147 guided/);
   await q('.gc-search').fill('Antimatter');
   assert.ok(await q('[data-lesson="matterantimatter"]').isVisible());
   await q('.gc-resume').click();
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.lesson),'glossary');
   await q('[data-done="glossary"]').check();
   await page.evaluate(()=>window.lesson('matterantimatter'));
   await q('[data-guided-review]').check();
   assert.equal(await q('.lc-links a').last().getAttribute('href'),'#chnofaith');
   await page.evaluate(()=>window.mount());
   assert.equal(await q('[data-done="matterantimatter"]').isChecked(),true);
   await q('.gc-filter').selectOption('reviewed');
   assert.equal(await q('.gc-lesson').count(),1);
   await q('[data-done="matterantimatter"]').click();
   assert.equal(await q('[data-done="matterantimatter"]').count(),0);
   assert.equal(await q('.gc-rail [aria-current=true]').getAttribute('data-stage'),'ground');
   await q('.gc-clear').first().click();
   assert.equal(await q('.gc-notes').inputValue(),'Original');
   const raw={format:key,done:{matterantimatter:true},notes:{ground:'Different',field:'</textarea><script>broken()</script>'}};
   await q('.gc-file').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(raw))});
   await q('.gc-message').filter({hasText:'Imported 1'}).waitFor();
   assert.equal(await q('.gc-notes').inputValue(),'Original');
   await q('.gc-rail [data-stage=field]').click();
   assert.equal(await q('.gc-notes').inputValue(),raw.notes.field);
   await q('.gc-notes').fill('New note');
   const pending=page.waitForEvent('download');
   await q('.gc-export').click();
   const download=await pending;
   const exported=JSON.parse(readFileSync(await download.path(),'utf8'));
   assert.equal(exported.notes.field,'New note');
   assert.equal(exported.done.matterantimatter,true);
   await q('.gc-rail [data-stage=further]').click();
   assert.equal(await q('.gc-lesson').count(),10);
   const first=await q('.gc-lesson').first().getAttribute('data-lesson');
   await q('[data-page="1"]').first().click();
   assert.notEqual(await q('.gc-lesson').first().getAttribute('data-lesson'),first);
   await page.setViewportSize({width:360,height:820});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.evaluate(key=>{localStorage.setItem(key,'broken');window.mount();},key);
   assert.match(await q('.gc-status').innerText(),/only in this tab/);
   await q('[data-done="friendteacher"]').check();
   await page.evaluate(()=>window.lesson('friendteacher'));
   assert.equal(await q('[data-guided-review]').isChecked(),true);
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),'broken');
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close();}
});

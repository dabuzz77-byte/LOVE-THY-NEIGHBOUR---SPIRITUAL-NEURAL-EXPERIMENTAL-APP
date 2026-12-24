import {curriculumStages,guidedIds,readProgress,recordReview} from './guided_curriculum.js?v=20261224-guided-progress';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const path=[['friendteacher','Begin as a friend','Dignity before attainment.','Notice how the author describes teaching as friendship.','Offer one act of kindness without seeking status.','What makes a teacher trustworthy?'],['mustardseed','Give the small seed room','Growth begins with a small intention.','Follow the seed-to-tree illustration.','Choose one manageable promise for today.','What would keeping it look like?'],['protectivefear','Turn warning into wisdom','Protective fear can become respect and wise bravery.','Follow the illustrated stages rather than rushing to fearlessness.','Name one boundary that protects yourself or another.','What does courage preserve?'],['achilles','Make strength trustworthy','Power carries responsibility for vulnerable life.','Find the glowing heel and the sheltering tree.','Keep a boundary, a promise or an act of repair.','Who benefits from the way I use my strength?'],['onemany','One, with Many centres','Empathy honours another being’s experience.','Trace a path from one centre of experience to another.','Listen to someone without finishing their story for them.','What did I learn about their point of view?'],['internalark','Extend care to living beings','Love becomes shelter through attention and conduct.','Study the Ark imagery and the lives it holds.','Learn one animal’s actual needs; help at an appropriate distance.','What does care require of me here?'],['oceanmercy','Return to forgiveness','Mercy and repair belong together.','Follow the drop-and-ocean image.','Choose one small repair or release one act of self-condemnation.','What responsibility remains alongside forgiveness?'],['emergentmoment','Meet this moment','Let attention become a loving response.','Explore the clock, seed and parallel lives; music is optional.','Notice one living being and choose a kind, truthful action.','What will I carry into the rest of today?']];
const terms=[
['Mustard seed','The lesson’s image for faith that begins small and grows through attention, practice and loving conduct.','Christian imagery; the app develops its own teaching around it.','mustardseed'],
['Flower Monkey','The author’s affectionate name for a vulnerable, embodied human with capacity for growth.','Author’s vocabulary.','flowermonkey'],
['Jacob’s ladder','An image of spiritual growth and increasing responsibility.','Biblical image, extended by the author; traditions interpret it differently.','ladderfaith'],
['Faith','Trust and committed orientation toward the good, expressed through practice.','Used in several spiritual traditions with different meanings.','faithpractice'],
['Emanation','In the author’s language, the outward expression of spiritual intention from the centre of self.','Spiritual vocabulary in this app.','ambientstudy'],
['Field','A word used for the surrounding environment, a physical field in technical explanations, or spiritual connectedness in the author’s teaching.','Read the immediate context: physical description, visual model or spiritual interpretation.','phonefield'],
['Local / non-local','Near and distant connection in the author’s reflections; technical physics uses these words more narrowly.','The lesson’s genre and source explain which meaning is intended.','emergentmoment'],
['One and Many','Shared reality considered alongside distinct centres of experience and perspective.','The author’s unifying spiritual interpretation.','onemany'],
['Karma','Action and consequence; the app also uses it for moral and spiritual relationships.','Hindu, Buddhist and Jain accounts differ; the app offers a comparative reading.','beliefkarma'],
['Deficiency','Lack or unmet need in the author’s account of vulnerability, desire and conflict.','Author’s organising concept; it does not assign guilt to poverty or need.','primality'],
['Primality','The app’s word for survival pressures and responses examined alongside compassion and responsibility.','Author’s vocabulary.','primality'],
['Sin','A moral or spiritual wrong, examined through its consequences for beings and their relationships.','Traditions differ; the app centres love, accountability and repair.','sinlesson'],
['Demiurge','A creator figure appearing in differing ancient philosophical and Gnostic accounts.','The author also uses this image to interpret inward opposition and temptation.','gloomdiscernment'],
['Mara','A figure associated with temptation and obstacles in Buddhist narratives.','Compared with other figures in the app without making their traditions identical.','edentrial'],
['Satan','An adversarial figure understood in different ways across religious texts and traditions.','The app explores temptation, conscience and the refusal of harmful bargains.','stonesbread'],
['Gnosis','Spiritual knowledge or insight, especially in the traditions studied here.','Historical Gnostic groups held diverse teachings.','gnosisempire'],
['Purification','A practice of clarifying intention and relinquishing harmful conduct.','Here growth includes nourishment, rest and accountability; pain is not a required test.','prayersislam'],
['Internal Ark','The author’s image of love offering inward shelter to living beings.','A spiritual image that also invites practical care.','internalark'],
['Protective fear','A warning response that may develop into discernment, respect and wise bravery.','A practical distinction taught in this app.','protectivefear'],
['Four-way assessment','Examine true good, false good, true evil and false evil, considering action, inaction, alternatives and repair.','An ethical reflection tool; conclusions can be revisited.','souls'],
['Souls over digits','The principle that systems and resources should serve the welfare and dignity of living beings.','The author’s ethical priority.','souls'],
['Chaos / order','Unpredictability and pattern, used in visual models and spiritual reflection.','Neither word alone determines moral goodness.','chaoswill'],
['Testimony','A person’s account of their own experience.','Hear its meaning and suffering respectfully; distinguish it from a source quotation or a general instruction.','inwardappearance'],
['Analogy','An image that helps explain a relationship, such as Achilles’ heel or a growing tree.','Ask which feature the comparison illuminates.','achilles'],
['Practice','A chosen exercise or action that puts a lesson into daily life.','Adapt it to your circumstances and remain free to pause.','faithpractice'],
['Repair','Acknowledging a wrong and taking a concrete step to reduce its effects.','A bridge between moral reflection and conduct.','oceanmercy'],
['Bit / stochastic','A bit is a two-state data unit; stochastic processes involve probability.','Computational vocabulary used by the optional engine studies.','fluxgrid'],
['Model','A simplified representation used to illustrate or explore an idea.','Notice what the model includes, omits and measures.','matterspirit']];
const style=`.lg{max-width:1060px;margin:auto;color:#213c48;background:#f3eee2;padding:30px;border:1px solid #b39a62;border-radius:22px;font:17px/1.8 Georgia,serif}.lg h2{font-size:clamp(32px,5vw,54px);line-height:1.15}.lg h3{color:#294f5d}.lg a{color:#174f70;text-decoration:underline}.lg .lg-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.lg .lg-card{padding:22px;border:1px solid #b0a17d;border-radius:14px;background:#fffaf0}.lg label{display:block;font-size:16px;color:#26404d;cursor:pointer}.lg label input[type=checkbox]{width:20px;height:20px;vertical-align:middle;accent-color:#225753}.lg{overflow-wrap:anywhere}.lg input[type=search]{width:100%;padding:13px;background:white;color:#153844;border:1px solid #607c83;border-radius:8px;font:16px system-ui}.lg button,.lg .lg-link{display:inline-block;padding:11px 16px;margin:6px 6px 6px 0;border-radius:8px;border:1px solid #315567;background:#294956;color:white;font:600 15px system-ui}.lg small{color:#405965}.lg .lg-progress{padding:16px;background:#e1eadf;border-radius:12px}.lg :focus-visible,.lesson-companion :focus-visible{outline:3px solid #267294;outline-offset:3px}.lg svg{width:100%;height:auto;background:#142b38;border-radius:14px}.lesson-companion{margin:18px 0;padding:20px;border:1px solid #9f8a58;border-radius:14px;background:#f0e8d5;color:#213e4c;font:16px/1.75 system-ui}.lesson-companion summary{cursor:pointer;font-weight:700}.lesson-companion a{color:#174f70;text-decoration:underline}.lesson-companion .lc-grid{display:grid;grid-template-columns:1fr 1fr;gap:15px}.lesson-companion h3{font-size:18px;color:#214d5c}.lg-flow{stroke-dasharray:8 12;animation:lgmove 8s linear infinite}@keyframes lgmove{to{stroke-dashoffset:-200}}@media(prefers-reduced-motion:reduce){.lg-flow{animation:none}}@media(max-width:700px){.lg{padding:20px}.lg .lg-grid,.lesson-companion .lc-grid{grid-template-columns:1fr}}`;
export function mountBeginnerPath(host){let done={};try{done=JSON.parse(localStorage.getItem('neural-beginner-v1')||'{}')||{};}catch{}host.innerHTML=`<style>${style}</style><article class="lg"><p>START HERE · EIGHT GENTLE STEPS</p><h2>Begin with love.<br>Grow through practice.</h2><p>A short entrance to the larger collection. Try one lesson at a time, with about five to ten minutes for reading and one small action afterwards. There is no deadline, rank or test of spiritual worth.</p><svg viewBox="0 0 1000 180" role="img" aria-label="Eight steps from friendship through faith, wisdom, strength, empathy, care, mercy and presence"><path class="lg-flow" d="M60 75H940" stroke="#d7c18b" stroke-width="3" fill="none"/>${['FRIEND','SEED','WISDOM','STRENGTH','EMPATHY','CARE','MERCY','NOW'].map((t,i)=>`<circle cx="${60+i*125}" cy="75" r="${12+i*2}" fill="#d6c28d"/><text x="${60+i*125}" y="139" text-anchor="middle" fill="#fff0cc" font-size="14">${t}</text>`).join('')}</svg><p class="lg-progress" aria-live="polite"></p><div class="lg-grid">${path.map(([id,title,lesson,visual,practice,reflection],i)=>`<section class="lg-card"><small>STEP ${i+1} / 8</small><h3>${title}</h3><p><strong>Teaching:</strong> ${lesson}</p><p><strong>Illustration:</strong> ${visual}</p><p><strong>Practice:</strong> ${practice}</p><p><strong>Reflection:</strong> ${reflection}</p><a class="lg-link" href="#${id}">Open lesson →</a><label><input data-beginner="${id}" type="checkbox" ${done[id]===true?'checked':''}> I have read and reflected</label></section>`).join('')}</div><p><a href="#mysticforest">A story companion: the Mystic’s guide through the dark forest →</a></p><h3>How to read the collection</h3><p>Look for the speaker and form: a source tradition, the author’s interpretation, personal testimony, a scientific explanation or a visual analogy. Each can serve a different purpose. A comparison invites understanding while preserving the distinct voices of the traditions involved.</p><p>Take practices at a comfortable pace. Growth does not require injury, deprivation or proving your worth through pain. Keep your freedom to pause, return or choose another lesson. Reflect on conduct without assigning collective guilt to a community.</p><p><a href="#glossary">Open the glossary →</a> · <a href="#curriculum">Continue to the full curriculum →</a></p><h3>Carry one thing into life</h3><p>What is one useful, compassionate change you can make today? Return later to ask what actually helped.</p></article>`;const update=()=>host.querySelector('.lg-progress').textContent=`${path.filter(([id])=>done[id]===true).length} / 8 steps reflected on · saved on this device when browser storage is available.`;host.onchange=ev=>{if(!ev.target.matches('[data-beginner]'))return;done[ev.target.dataset.beginner]=ev.target.checked;try{localStorage.setItem('neural-beginner-v1',JSON.stringify(done));}catch{host.querySelector('.lg-progress').textContent='Storage is unavailable; progress lasts for this visit.';return;}update();};update();return()=>{host.onchange=null;host.replaceChildren();};}
export function mountGlossary(host){host.innerHTML=`<style>${style}</style><article class="lg"><p>WORDS · CONTEXT · CONNECTIONS</p><h2>A shared vocabulary.</h2><p>Short definitions for the language of the lessons. These describe usage in this app; a linked tradition may give a term a different or more detailed meaning.</p><label>Find a term<input type="search" placeholder="Try faith, field, karma or testimony…"></label><p class="lg-count" role="status"></p><div class="lg-grid"></div><h3>Reading voices with care</h3><p><strong>Source:</strong> what a text or tradition says. <strong>Interpretation:</strong> how the author reads it. <strong>Testimony:</strong> what someone reports experiencing. <strong>Analogy:</strong> a comparison. <strong>Scientific explanation:</strong> a description supported by the cited research or measurements.</p><p><a href="#beginnerpath">Beginner path →</a> · <a href="#curriculum">Full curriculum →</a></p></article>`;const paint=()=>{const q=host.querySelector('input').value.toLowerCase().trim(),rows=terms.filter(t=>t.join(' ').toLowerCase().includes(q));host.querySelector('.lg-count').textContent=`${rows.length} of ${terms.length} terms`;host.querySelector('.lg-grid').innerHTML=rows.length?rows.map(([term,meaning,context,id])=>`<section class="lg-card"><h3>${escape(term)}</h3><p>${escape(meaning)}</p><small>${escape(context)}</small><p><a href="#${id}">Explore the related lesson →</a></p></section>`).join(''):'<p>No matching terms. Try another word.</p>';};host.querySelector('input').oninput=paint;paint();return()=>host.replaceChildren();}
// Use the reading order itself as the source of truth for the study guide.
// The path and glossary have their own guidance but still get a review control.
export const readingIds=guidedIds.filter(id=>id!=='beginnerpath'&&id!=='glossary');

export function installLessonCompanion(host,id){
 // An older open WebView can fetch lesson updates but may not expose Reload.
 // Leave the user's page and answers intact until they choose to refresh.
 if(host && !document.querySelector('link[href*="reader.css"]') && !document.getElementById('readerUpgrade')){
  const button=document.createElement('button');
  button.id='readerUpgrade';button.type='button';button.textContent='Update reading tools in this window';
  button.title='Reload this section after saving your work';
  button.onclick=()=>location.reload();
  host.before(button);
 }
 if(!host||host.querySelector('.lesson-companion')||!guidedIds.includes(id))return;
 const stage=curriculumStages.find(s=>s.routes.includes(id));
 const ids=Array.isArray(window.NEURAL_LESSON_IDS)?guidedIds.filter(x=>window.NEURAL_LESSON_IDS.includes(x)):guidedIds;
 const i=ids.indexOf(id);
 if(!stage||i===-1)return;
 const box=document.createElement('section');
 box.className='lesson-companion';
 box.setAttribute('aria-label','Guided curriculum');
 const link=(target,label)=>target?`<a href="#${escape(target)}">${label}</a>`:'';
 box.innerHTML=`<style>${style}
  .lesson-companion .lc-links,.lesson-companion .lc-review{display:flex;align-items:center;flex-wrap:wrap;gap:10px 18px}
  .lesson-companion .lc-links a{padding:8px 0;color:#124a65}
  .lesson-companion .lc-review label{display:flex;gap:10px;align-items:center;color:#163d43;font-size:16px;cursor:pointer;min-height:44px}
  .lesson-companion .lc-review input[type=checkbox]{width:20px;height:20px;accent-color:#225753;flex:none}
  .lesson-companion .lc-status{font-size:14px;color:#415760}
  .lesson-companion details{margin:12px 0;padding:12px 0;border-block:1px solid #c9bea3}
  .lesson-companion details summary{font-size:16px;color:#214d5c}
  .lesson-companion .lc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .lesson-companion,.lg{overflow-wrap:anywhere}
  @media(max-width:700px){.lesson-companion .lc-grid{grid-template-columns:1fr}}
 </style>
 <strong>Guided curriculum · ${i+1} of ${ids.length}</strong><br>${escape(stage.title)}
 ${readingIds.includes(id)?`<details>
  <summary>A short guide to studying this lesson</summary>
  <div class="lc-grid">
   <section><h3>1 · Teaching</h3><p>${escape(stage.goal)}</p></section>
   <section><h3>2 · Illustration</h3><p>Choose one diagram, scene or image. Explain what it represents in your own words. Is it an analogy, testimony or an explanation from a source?</p></section>
   <section><h3>3 · Practice</h3><p>${escape(stage.practice)}</p></section>
   <section><h3>4 · Reflection</h3><p>${escape(stage.question)}</p></section>
  </div>
  <p>Read as a fellow learner. Compassion includes yourself. You may pause or adapt a practice. Consider the effects on the beings involved and revisit conclusions when needed.</p>
  <div class="lc-links"><a href="#beginnerpath">Beginner path</a><a href="#glossary">Glossary</a></div>
 </details>`:''}
 <div class="lc-review">
  <label><input type="checkbox" data-guided-review> Mark this lesson as reviewed</label>
  <span class="lc-status" role="status"></span>
 </div>
 <div class="lc-links">
  ${link(ids[i-1],'← Previous lesson')}
  <a href="#curriculum">Full curriculum</a>
  ${link(ids[i+1],'Next lesson →')}
 </div>`;
 const check=box.querySelector('[data-guided-review]');
 function show({data,temporary}){
  check.checked=data.done[id]===true;
  const n=ids.filter(x=>data.done[x]===true).length;
  box.querySelector('.lc-status').textContent=`${n} / ${ids.length} reviewed · ${temporary?'Temporary progress. Export from the curriculum before leaving.':'Saved in this browser.'}`;
 }
 check.addEventListener('change',()=>show(recordReview(id,check.checked,stage.id)));
 show(readProgress());
 host.append(box);
}

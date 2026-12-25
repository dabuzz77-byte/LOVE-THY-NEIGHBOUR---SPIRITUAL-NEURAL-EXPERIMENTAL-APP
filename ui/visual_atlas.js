/* One lightweight stage for the active section; measured counters, illustrative geometry. */
(()=>{
 const stage=document.querySelector('#sectionStage');if(!stage)return;
 stage.innerHTML=`<div class="va-stage"><div class="va-annotation"><span class="va-kicker">NEURAL NEXUS / SECTION ATLAS</span><h2 id="vaTitle">Shared intelligence</h2><p id="vaDescription">One workspace. Connected processing.</p><div class="va-tags" id="vaTags"></div></div><canvas id="vaCanvas" role="img" aria-label="Animated section diagram driven by shared runtime activity"></canvas><div class="va-bottom"><span id="vaReadout" role="status">Awaiting runtime measurements</span><div class="va-controls"><button id="vaMotion" aria-pressed="false">Pause motion</button><label>Detail<select id="vaQuality" aria-label="Animation detail"><option value="low">Light</option><option value="balanced" selected>Balanced</option><option value="rich">Detailed</option></select></label></div></div><div class="va-caption" id="vaCaption">Illustrated process geometry · live counters from the shared runtime</div></div>`;
 const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),motion=stage.querySelector('#vaMotion'),quality=stage.querySelector('#vaQuality');
 let state=null,view='home',kind='neural',phase=0,last=0,dirty=true,visible=true,moving=!reduced.matches,pointer={x:0,y:0},frame;
 let engineActivity={points:[],sequence:0},engineBusy=false,engineLastSequence=0,enginePulse=0;
 async function pollEngineActivity(){if(engineBusy||document.hidden||!visible)return;engineBusy=true;try{const response=await fetch('/api/engine-visual-summary',{headers:{'X-Neural-Token':window.NEURAL_TOKEN}});if(!response.ok)throw new Error('Activity unavailable');const v=await response.json();enginePulse=Math.min(1,Math.max(0,v.sequence-engineLastSequence)/5);engineLastSequence=v.sequence;engineActivity=v;stage.querySelector('#vaCaption').textContent=`Whole-engine influence · ${v.sources} sources · ${v.experiments} synthesis tests · ${v.connections} recorded routing links`;dirty=true;}catch(e){enginePulse=0;}finally{engineBusy=false;}}
 const engineActivityTimer=setInterval(pollEngineActivity,2000);pollEngineActivity();window.addEventListener('pagehide',()=>clearInterval(engineActivityTimer),{once:true});
 const themes={
  neural:['Neural architecture','Connections, feedback and shared learning.',['ACTIVATION','FEEDBACK','LEARNING']],
  stellar:['Stellar formation','Hydrogen, orbital structure and the Earth model.',['HYDROGEN','STAR','EARTH']],
  mesh:['Connected systems','Infrastructure, routes and participating nodes.',['INFRASTRUCTURE','ROUTES','END USERS']],
  circuit:['Exact transport','Structured inputs, encoded states and checked results.',['BINARY','TERNARY','QUTRIT']],
  nature:['Living relationships','Branching structure, renewal and reciprocal care.',['ROOTS','RELATIONSHIPS','RENEWAL']],
  study:['Knowledge into practice','Sources, reflection and a considered response.',['SOURCE','DISCERNMENT','PRACTICE']],
  economy:['Provision and resilience','Resource flows, protected capacity and useful output.',['RESOURCES','RESERVES','PROVISION']],
  sphere:['Centre and circumference','An illustrated map of attention and relationships.',['CENTRE','SURROUNDINGS','WORLD']]
 };
 function choose(v){if(/hydrogen|sovereign|stellar|scenario/.test(v))return'stellar';if(/mesh|monitor|beacon|network|google|devices|intersect/.test(v))return'mesh';if(/translation|flux|logiccube|runinplace|suite|signals|automatic|alignment|components|sourceatlas/.test(v))return'circuit';if(/care|livingcircuit|zhuan/.test(v))return'nature';if(/economy|souls|unified|welfare/.test(v))return'economy';if(/sphere|faithalchemy|intentchannel|discipline/.test(v))return'sphere';if(/nde|prayersislam|originals|study|voices|iching|theology|wooden|faith|matter|golden|causal|academy|virtue/.test(v))return'study';return'neural'}
 const mobileLabel=document.createElement('label'),mobileSelect=document.createElement('select');mobileLabel.className='va-mobile-menu';mobileSelect.setAttribute('aria-label','Choose a section');mobileLabel.append('Choose a section',mobileSelect);document.querySelector('body>aside .brand').after(mobileLabel);mobileSelect.onchange=()=>document.querySelector(`#nav button[data-view="${mobileSelect.value}"]`)?.click();
 function change(v){view=v||'home';kind=choose(view);const t=themes[kind];stage.dataset.scene=kind;stage.querySelector('#vaTitle').textContent=t[0];stage.querySelector('#vaDescription').textContent=t[1];stage.querySelector('#vaTags').replaceChildren(...t[2].map(s=>{let n=document.createElement('span');n.textContent=s;return n}));if(!mobileSelect.options.length)document.querySelectorAll('#nav button[data-view]').forEach(b=>{const o=document.createElement('option');o.value=b.dataset.view;o.textContent=b.textContent;mobileSelect.append(o)});mobileSelect.value=view;dirty=true;}
 function label(){motion.textContent=moving?'Pause motion':'Resume motion';motion.setAttribute('aria-pressed',String(!moving));}
 motion.onclick=()=>{moving=!moving;dirty=true;label()};quality.onchange=()=>dirty=true;reduced.addEventListener('change',()=>{moving=!reduced.matches;dirty=true;label()});label();
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;dirty=true;scheduleFrame()},{rootMargin:'60px'}).observe(stage);
 canvas.onpointermove=e=>{const r=canvas.getBoundingClientRect();pointer={x:(e.clientX-r.left)/r.width-.5,y:(e.clientY-r.top)/r.height-.5};dirty=true};canvas.onpointerleave=()=>{pointer={x:0,y:0};dirty=true};
 document.addEventListener('neural-view-change',e=>change(e.detail.view));
 document.addEventListener('neural-runtime-snapshot',e=>{state=e.detail;dirty=true;const o=state.observatory||{},l=state.learning||{};stage.querySelector('#vaReadout').textContent=`${(state.field?.ticks||0).toLocaleString()} field ticks · ${(l.updates||0).toLocaleString()} learned updates · ${(o.completed||0).toLocaleString()} recorded results · ${state.queue||0} queued`;});
 function line(points,color='#789faf',width=1,alpha=1){ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.globalAlpha=1;}
 function dot(x,y,r,color='#c1e3ef',glow=false){if(glow){const g=ctx.createRadialGradient(x,y,0,x,y,r*7);g.addColorStop(0,color+'65');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*7,0,Math.PI*2);ctx.fill()}ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 function ellipse(x,y,rx,ry,rotation=0,color='#83a5b4',alpha=.4){ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.strokeStyle=color;ctx.globalAlpha=alpha;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
 function draw(now){
  const w=Math.max(300,canvas.clientWidth),h=canvas.clientHeight||420,dpr=Math.min(devicePixelRatio||1,quality.value==='rich'?2:quality.value==='low'?1:1.5);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#101b26');bg.addColorStop(.6,'#152b3d');bg.addColorStop(1,'#08131e');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const cx=w*(w<560?.71:.64)+pointer.x*10,cy=h*.49+pointer.y*7,r=Math.min(167,w*(w<560?.2:.26)),values=state?.field?.values||[],count=quality.value==='low'?48:96;
  const halo=ctx.createRadialGradient(cx,cy,5,cx,cy,r*1.8);halo.addColorStop(0,'#91c9e329');halo.addColorStop(.5,'#6aaccb10');halo.addColorStop(1,'#6aaccb00');ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#89a7bc0b';ctx.lineWidth=.5;for(let x=0;x<w;x+=36)line([[x,0],[x,h]],'#98afc8',.5,.07);for(let y=0;y<h;y+=36)line([[0,y],[w,y]],'#98afc8',.5,.07);
  for(let i=0;i<62;i++)dot((i*173+31)%w,(i*83+19)%h,i%9===0?1.2:.6,'#87a5b8');
  const orbit=phase*(.06+.025*enginePulse);
  if(kind==='neural'||kind==='sphere'||kind==='mesh'){
   const nodes=Array.from({length:count},(_,i)=>{const y=1-2*(i+.5)/count,a=i*2.399963+orbit,z=Math.sqrt(1-y*y)*Math.cos(a),x=Math.sqrt(1-y*y)*Math.sin(a);return{x:cx+x*r,y:cy+y*r*.91,z,v:Math.min(1,Math.abs(values[i%96]||0)),index:i}});
   if(kind==='sphere'){for(let i=0;i<8;i++)ellipse(cx,cy,r,r*Math.abs(Math.cos(i*Math.PI/8)),0,'#b7d5e2',.2);ellipse(cx,cy,r*1.22,r*.3,-.25,'#c9dfeb',.5);}
   nodes.forEach((n,i)=>{for(const step of kind==='mesh'?[7,17]:[1,13,29]){const b=nodes[(i+step)%count];line([[n.x,n.y],[b.x,b.y]],'#9bcbe0',.5+n.v*.6,.06+(n.v+b.v)*.1);if((i+step)%13===0){const t=(phase*.12+i*.073)%1;dot(n.x+(b.x-n.x)*t,n.y+(b.y-n.y)*t,1.7,'#d9eef7',true)}}});
   nodes.sort((a,b)=>a.z-b.z).forEach(n=>dot(n.x,n.y,1+(n.z+1)*.75+n.v*1.5,n.index%13===0?'#e3d2a8':'#a6d9ef',n.v>.7));
   ellipse(cx,cy,r*1.2,r*.37,.32,'#80bbd5',.7);ellipse(cx,cy,r*1.28,r*.42,-.42,'#c4d9e4',.35);
   if(kind==='mesh')for(let i=0;i<8;i++){const a=i*Math.PI/4+orbit*.2,x=cx+Math.cos(a)*r*1.42,y=cy+Math.sin(a)*r*1.1;line([[cx,y],[x,y]],'#88aaba',1,.4);ctx.strokeStyle='#a2c3d3';ctx.strokeRect(x-5,y-5,10,10);}
   if(kind==='sphere'){ellipse(cx,cy,38,38,0,'#e4eef5',.7);dot(cx,cy-9,9,'#dbeaf1',true);line([[cx,cy],[cx,cy+25],[cx-17,cy+35],[cx,cy+25],[cx+17,cy+35]],'#e0ebf2',3,.8);}
  }else if(kind==='stellar'){
   for(let j=0;j<4;j++)ellipse(cx,cy,r*(.6+j*.23),r*(.18+j*.07),-.3,'#9ac4d8',.3);
   const sun=ctx.createRadialGradient(cx,cy,0,cx,cy,r*.45);sun.addColorStop(0,'#f8fbff');sun.addColorStop(.3,'#e5d4a6');sun.addColorStop(.7,'#b1965770');sun.addColorStop(1,'#b1965700');ctx.fillStyle=sun;ctx.beginPath();ctx.arc(cx,cy,r*.45,0,Math.PI*2);ctx.fill();
   for(let j=0;j<5;j++){const a=orbit*(1-j*.12)+j*1.9;dot(cx+Math.cos(a)*r*(.6+j*.23),cy+Math.sin(a)*r*(.18+j*.07),j===3?10:3+j,'#96d4ea',true)}
   for(let i=0;i<36;i++){const a=i*Math.PI/18;line([[cx+Math.cos(a)*r*.2,cy+Math.sin(a)*r*.2],[cx+Math.cos(a+.12*Math.sin(phase*.2+i))*r*.49,cy+Math.sin(a)*r*.49]],'#e1d1a4',.5,.2)}
  }else if(kind==='nature'){
   function branch(x,y,len,a,depth){if(!depth)return;const ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len;line([[x,y],[ex,ey]],depth>3?'#c2d5dc':'#91b6b0',depth*.55,.35+depth*.08);if(depth<3){ellipse(ex,ey,7,3,a,'#9ac6bd',.65);dot(ex,ey,1.2,'#cee6dc')}branch(ex,ey,len*.71,a-.45+.04*Math.sin(phase*.3+depth),depth-1);branch(ex,ey,len*.73,a+.45,depth-1)}
   branch(cx,cy+125,79,-Math.PI/2,7);for(let i=0;i<13;i++)line([[cx,cy+125],[cx+(i-6)*9,cy+155],[cx+(i-6)*20,cy+175]],'#769f9d',1,.3);ellipse(cx,cy+153,r*1.2,27,0,'#8ba7b0',.4);
   for(let i=0;i<24;i++){const a=i*2.4+orbit,t=(phase*.04+i*.07)%1;dot(cx+Math.cos(a)*r*t,cy+140-t*270,1.5,'#bddde0',true)}
  }else if(kind==='study'){
   ctx.save();ctx.translate(cx,cy);ctx.scale(r/167,r/167);ctx.transform(1,.1,0,1,0,0);for(const side of [-1,1]){ctx.fillStyle='#b9d0dd14';ctx.strokeStyle='#a4c1d3';ctx.beginPath();ctx.moveTo(0,-66);ctx.quadraticCurveTo(side*72,-105,side*139,-65);ctx.lineTo(side*139,95);ctx.quadraticCurveTo(side*69,60,0,102);ctx.closePath();ctx.fill();ctx.stroke();for(let j=0;j<9;j++)line([[side*18,-41+j*14],[side*117,-39+j*14]],'#a6c1ce',.8,.35)}ctx.restore();
   for(let i=0;i<5;i++)ellipse(cx,cy-15,r*(.8+i*.1),r*(.3+i*.04),-.4,'#9fbecf',.2);for(let i=0;i<12;i++){const a=i*Math.PI/6+orbit;dot(cx+Math.cos(a)*r*1.1,cy+Math.sin(a)*r*.53,2,'#d6e9f1',true)}
  }else{
   const cols=kind==='economy'?4:5,start=cx-r*1.25,step=r*2.5/(cols-1),names=kind==='economy'?['SOURCE','RESERVE','MATCH','PROVISION']:['INPUT','BINARY','TERNARY','QUTRIT','RESULT'];
   for(let i=0;i<cols;i++){const x=start+i*step,y=cy+(i%2?30:-30);ctx.fillStyle='#203849';ctx.strokeStyle='#829eae';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x-31,y-37,62,74,10);ctx.fill();ctx.stroke();for(let j=0;j<5;j++)line([[x-18,y-20+j*10],[x+18,y-20+j*10]],'#a0c6d7',1,.2+((state?.field?.bits?.[(i*5+j)%96]||0)? .6:0));ctx.fillStyle='#b8cbd7';ctx.textAlign='center';ctx.font='8px system-ui';ctx.fillText(names[i],x,y+58);if(i){const px=x-step,py=cy+((i-1)%2?30:-30);line([[px+31,py],[x-step/2,py],[x-step/2,y],[x-31,y]],'#8bb7ca',1,.6);const t=(phase*.14+i*.2)%1;dot(px+31+(step-62)*t,py+(y-py)*t,2,'#e0eff6',true)}}
   for(let j=0;j<9;j++)line([[start-35,cy-110+j*25],[cx+r*1.4,cy-110+j*25]],'#b4d2df',.4,.06);
  }
  // Live synthesis points overlay the existing section artwork without replacing its theme.
  const livePoints=(engineActivity.points||[]).map(p=>{const a=phase*.06,x=p.point[0]*Math.cos(a)-p.point[2]*Math.sin(a),z=p.point[0]*Math.sin(a)+p.point[2]*Math.cos(a);return {x:cx+x*r*.8,y:cy+p.point[1]*r*.8,z,selected:p.selected};});
  livePoints.forEach((p,i)=>{if(i&&p.selected)line([[livePoints[i-1].x,livePoints[i-1].y],[p.x,p.y]],'#b3deef',.7,.12+enginePulse*.16);dot(p.x,p.y,p.selected?2.2:1.1,'#c4e6f4',p.selected&&enginePulse>.2)});
  // Fine architectural registration marks frame the drawing without competing with labels.
  for(const x of [18,w-18])for(const y of [18,h-18]){const dx=x<30?1:-1,dy=y<30?1:-1;line([[x+dx*16,y],[x,y],[x,y+dy*16]],'#92aab9',1,.5)}
 }
 function scheduleFrame(){
  if(document.hidden||!visible){
   if(frame)cancelAnimationFrame(frame);
   frame=0;return;
  }
  if(!frame)frame=requestAnimationFrame(loop);
 }
 function loop(now){
  frame=0;
  if(document.hidden||!visible)return;
  const ms=quality.value==='rich'?33:quality.value==='low'?100:50;
  if(now-last>=ms){
   const dt=Math.min(.12,(now-last)/1000);last=now;
   if(moving)phase+=dt;
   if(moving||dirty){draw(now);dirty=false;}
  }
  scheduleFrame();
 }
 change(location.hash.slice(1));scheduleFrame();
 // Pause decorative SVG animation outside the viewport; keep original controls untouched.
 const animated=new Set(),observer=new IntersectionObserver(entries=>{entries.forEach(e=>e.target.classList.toggle('va-visible',e.isIntersecting))},{rootMargin:'80px'});
 function observe(){for(const item of animated)if(!item.isConnected){observer.unobserve(item);animated.delete(item)}document.querySelectorAll('#content .ms-art,#content .lesson-art').forEach(e=>{if(!animated.has(e)){animated.add(e);observer.observe(e)}})}
 new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('.ms-art,.lesson-art')||n.querySelector?.('.ms-art,.lesson-art')))))observe()}).observe(document.querySelector('#content'),{childList:true,subtree:true});
 document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('va-document-hidden',document.hidden);dirty=true;scheduleFrame()});
})();

/* BEGIN SECTION RESEARCH MESH: explicit public search links, no background requests. */
(()=>{
 const root=document.querySelector('#content'),stage=document.querySelector('#sectionStage');if(!root||!stage)return;
 const terms={
 userintent:['Short Circuit 1986 Number 5 input learning ethics artificial intelligence life'],nde:'near death experiences love peace cross cultural research primary accounts',prayersislam:'interfaith prayer peace compassion Islam Christianity',home:'integrated neural software architecture shared inference learning',pipeline:'machine learning pipeline provenance feedback',translation:'binary balanced ternary Fourier qutrit encoding',classifier:'neural network classification backpropagation',field:'recurrent neural network dynamics',signals:'signal processing hydrogen spectral lines',flux:'binary state transitions logic circuits',suite:'register machine bitwise operations',unified:'resource allocation infrastructure resilience',platform_alignment:'platform governance accountability human rights',karmic_welfare:'welfare ethics harm prevention resource allocation',virtue_text:'ethical reasoning text analysis',reference:'signal harmonics mathematical reference',core:'feedback control systems',profiles:'adaptive optimisation model parameters',sovereign:'hydrogen stellar formation Earth biosphere model',scenario:'scenario analysis uncertainty forecasting',alignment:'ethical evaluation evidence outcomes',dualrail:'dual rail binary logic',inference:'inference routing model interoperability',academy:'learning curriculum assessment',logiccube:'binary XOR stochastic processes state visualisation',originals:'source provenance digital preservation',faithalchemy:'prayer faith spiritual discipline compassion',focusstudy:'systems design energy conservation feedback',runinplace:'command interpreter bitwise register machine',workvisual:'process observability data provenance',matrixstudy:'The Matrix philosophy autonomy systems',economymesh:'resource economy production chains resilience',meshmonitor:'network infrastructure end users consent',palantirmonitor:'Palantir Foundry API documentation',geminimonitor:'Google Gemini API documentation',gemmawork:'Gemma model evaluation development review',automaticflow:'bounded workflow scheduling inference pipeline',wattsstudy:'Alan Watts official lectures bibliography',intentchannel:'prayer intention religious practice',iching:'I Ching Book of Changes James Legge hexagrams',fourvoices:'Apocryphon John Gospel Mary Thomas Dialogue Saviour',livingcircuit:'ecology cybernetics water phase changes silicon',discipline:'Bushido Bagua mindfulness ethical discipline',woodencup:'humility spiritual value Holy Grail cup',matterspirit:'philosophy mind matter religious ethics',goldenbridge:'comparative religion Gnosticism Abrahamic traditions',beacon:'authenticated publish subscribe inference network',faithpractice:'faith courage empathy practice',theology:'Islam Christianity comparative theology primary texts',sphereintent:'Earth ecology systems relationships',zhuan:'Zhuan Falun Falun Gong religious freedom',souls:'Fresco Fuller Tesla resource access human dignity',care:'animal welfare compassion vulnerable communities',fluxgrid:'binary encoding XOR state visualisation',causal:'religious ethics repentance nonviolence',components:'integrated application engines source code',sourceatlas:'Java graphics source code libraries',modelintersect:'local language model interoperability Ollama',googleworkspace:'Google account data export Takeout privacy',activity:'Google My Activity data export',devices:'opt in device messaging offline access',localbridge:'local loopback authenticated processing pipeline',graphics:'scientific visualisation diagram design',chat:'language model privacy inference',receipts:'data provenance audit receipts',network:'authenticated local networking TCP UDP',settings:'software resource limits model learning settings',migration:'software migration functional parity testing'};
 const providers={google:'https://www.google.com/search?q=',duck:'https://duckduckgo.com/?q=',bing:'https://www.bing.com/search?q='};
 const clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,240);
 const url=(q,p='google')=>providers[p]+encodeURIComponent(clean(q));
 document.title='Neural App · Prayer & Learning';
 const prayer=document.createElement('details');prayer.id='prayerOrientation';prayer.className='panel pad';
 prayer.innerHTML='<summary>Prayer orientation · Earth, universe and all beings</summary><p>This workspace joins prayer, study and shared learning. The author directs prayer toward the whole of creation: provision, peace, forgiveness, protection and renewal. The diagrams express that intention; actual computation and network delivery retain their own recorded status.</p><p><a href="#prayersislam" id="prayerOpen">Open Prayers for Islam · Swan Heaven Gate</a></p>';
 stage.before(prayer);prayer.querySelector('a').onclick=e=>{e.preventDefault();document.querySelector("#nav button[data-view='prayersislam']")?.click()};
 const subtitle=document.querySelector('body>aside .brand small');if(subtitle)subtitle.textContent='PRAYER · STUDY · SHARED LEARNING';
 const box=document.createElement('section');box.className='panel pad research-mesh';box.setAttribute('aria-label','Relevant research links');
 box.innerHTML=`<style>.research-mesh{margin:20px 0}.research-mesh .rm-fields{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:14px}.research-mesh input{width:100%;box-sizing:border-box}.research-mesh .rm-links{display:flex;gap:14px;flex-wrap:wrap;margin-top:15px}.research-mesh small{display:block;line-height:1.7;margin-top:12px;opacity:.8}.rm-chapter{font:12px/1.5 system-ui;display:inline-block;margin:0 0 12px;overflow-wrap:anywhere}@media(max-width:600px){.research-mesh .rm-fields{grid-template-columns:minmax(0,1fr)}}</style><div class="kicker">SECTION → TERMS → PUBLIC SOURCES</div><h2>Research mesh</h2><p id="rmContext"></p><div class="rm-fields"><label class="field">Editable public search terms<input id="rmTerms" aria-label="Editable public search terms" maxlength="240" autocomplete="off"></label><label class="field">Search provider<select id="rmProvider" aria-label="Search provider"><option value="google">Google</option><option value="duck">DuckDuckGo</option><option value="bing">Bing</option></select></label></div><div class="rm-links"><a id="rmSearch" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Search these terms ↗</a><a id="rmSources" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Find primary sources ↗</a><a id="rmCritical" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" hidden>Critical study of Islamic doctrines ↗</a></div><small>Terms are suggested from section titles and topic mappings. Links open only when selected. Private text, account activity, input fields and model outputs are not harvested. The chosen search service handles the query under its own settings. Search results and criticism require source review; no external author is automatically affiliated with this app.</small><details><summary>Cross-section research map</summary><div id="rmMap" class="rm-links"></div></details>`;
 stage.after(box);
 const q=s=>box.querySelector(s);let view='',context='';
 function links(){const value=clean(q('#rmTerms').value),p=q('#rmProvider').value;for(const [id,suffix] of [['rmSearch',''],['rmSources',' primary sources original text official documentation']]){const a=q('#'+id);if(value){a.href=url(value+suffix,p);a.removeAttribute('aria-disabled')}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true')}}q('#rmCritical').href=url('Islam doctrines critical analysis apostasy slavery women rights primary texts scholarly responses',p);}
 function update(v,sub=''){
  view=v||'home';const button=document.querySelector(`#nav button[data-view="${view}"]`),label=clean(button?.textContent||view);context=clean(sub);
  q('#rmContext').textContent=context?label+' / '+context:label;
  q('#rmTerms').value=clean(context?context+' '+(terms[view]||label):(terms[view]||label));
  q('#rmCritical').hidden=!/theology|causal|fourvoices|matterspirit|faithalchemy|woodencup|discipline/.test(view);
  links();if(!q('#rmMap').childElementCount)document.querySelectorAll('#nav button[data-view]').forEach(b=>{const a=document.createElement('a');a.textContent=b.textContent;a.href=url(terms[b.dataset.view]||b.textContent);a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';q('#rmMap').append(a)});
 }
 q('#rmTerms').oninput=links;q('#rmProvider').onchange=links;
 document.addEventListener('neural-view-change',e=>update(e.detail.view));
 document.addEventListener('neural-search-context',e=>update(document.body.dataset.view||view,e.detail.title));
 root.addEventListener('click',e=>{const chapter=e.target.closest('[data-chapter]');if(chapter)update(view,chapter.textContent)});
 let scheduled=false;
 function chapters(){scheduled=false;root.querySelectorAll('section[id^="ms-"] > h2').forEach(h=>{if(h.parentElement.querySelector(':scope > .rm-chapter'))return;const a=document.createElement('a');a.className='rm-chapter';a.textContent='Search sources for this lesson ↗';a.href=url(h.textContent+' primary sources');a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';h.after(a)});}
 new MutationObserver(()=>{if(!scheduled){scheduled=true;queueMicrotask(chapters)}}).observe(root,{childList:true,subtree:true});
 update(document.body.dataset.view||location.hash.slice(1)||'home');
})();
/* END SECTION RESEARCH MESH */


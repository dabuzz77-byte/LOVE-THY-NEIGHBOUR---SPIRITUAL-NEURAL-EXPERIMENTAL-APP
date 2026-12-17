const teachings = [
  {
    title: 'The lesson at the crystal basin',
    image: 'mystic_teaching_frames.webp',
    description: 'A robed Mystic teaches Jen and Kira beside a carved basin, using a golden seed and a violet crystal shard.',
    steps: [
      ['Listen','The Mystic makes room for a question','Jen and Kira sit beside the basin. The elder lowers an open hand and gives them time to look.'],
      ['See the seed','A seed small enough to overlook','The Mystic reveals a seed above the stone. Jen leans in. Kira watches the light gather around it.'],
      ['Hold it in trust','Faith is placed in the learner’s hands','Kira cups the seed while Jen brings the crystal shard closer. What was shown to them is now theirs to tend.'],
      ['Choose together','The choice they make together','They bring the seed and shard together. The basin brightens as the Mystic opens his hands. Guidance has become a choice they make together.'],
    ],
  },
  {
    title: 'The lesson from the stone bed',
    image: 'mystic_stone_bed_frames.webp',
    description: 'An elderly Mystic rests on a carved stone bed, then leans over the edge to teach Jen and Kira beside a green bowl.',
    steps: [
      ['Come near','The elder is resting','Jen and Kira come to the side of the stone bed. The cave is quiet enough that they can hear the water in the bowl.'],
      ['Meet his gaze','The Mystic leans toward them','The elder props himself on one arm and looks from Jen to Kira. They come nearer so that he can speak gently.'],
      ['See the circle','A ripple passes between them','The Mystic gestures over the bowl. Together they watch a small disturbance spread into rings. The lesson begins with what they can all see.'],
      ['Answer together','The next act belongs to them','Jen and Kira bring their hands near the water and look at one another. The Mystic has given them something to consider. The choice of how to act on it is theirs.'],
    ],
  },
];

function teachingFigure({title, description, steps}) {
  return `<figure class="mf-teaching">
    <h3>${title}</h3>
    <div class="mf-screen">
      <canvas data-mf-previous width="1080" height="540" aria-hidden="true" hidden></canvas>
      <canvas width="1080" height="540" role="img" aria-label="${description}" hidden></canvas>
      <div class="mf-sparks" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="--x:${(i*31.7)%99}%;--y:${(i*17.9)%94}%;--speed:${3+i%5}s;--delay:-${i%7}s"></i>`).join('')}</div>
    </div>
    <figcaption><strong data-mf-title>${steps[0][1]}</strong><span data-mf-line>${steps[0][2]}</span></figcaption>
    <div class="mf-tabs" role="group" aria-label="${title}">
      ${steps.map(([label], index) => `<button type="button" data-mf-scene="${index}" aria-pressed="${index===0}">${label}</button>`).join('')}
      <button data-mf-play type="button">Pause scene</button>
    </div>
    <p class="mf-credit">An imagined teaching scene with Jen and Kira from <em>The Dark Crystal</em>.</p>
  </figure>`;
}

export function mountMysticForest(host){
const phases=[['past','The forest behind you','The path you have survived','Bring patience to the learner you once were. Name one wound without making it your identity. Carry forward the wisdom that protects life; leave room for mercy and repair.','What from my past needs kindness, and what have I learned to choose differently?'],['present','The step beneath you','Where choice becomes conduct','Attend to the being before you. Notice the impulse, the need and the likely consequence. Let the mustard seed grow through one truthful, compassionate action.','What is the good I can choose in this moment?'],['future','The clearing before you','The future you help cultivate','Let hope guide preparation. Choose companions who honour freedom, promises and tenderness. Build the next part of your life through repeated acts of care.','What kind of life will this choice help grow—for me and for others?']];
host.innerHTML=`<article class="mystic-forest"><style>
.mystic-forest{max-width:1120px;margin:auto;overflow:hidden;border-radius:24px;border:1px solid #b89d67;background:#122a2b;color:#f7edd6;font:18px/1.85 Georgia,serif}.mystic-forest *{box-sizing:border-box}.mf-head{padding:36px;background:radial-gradient(ellipse at top right,#92936a55,transparent 70%)}.mf-kicker{font:12px system-ui;letter-spacing:.2em;color:#e8d39d}.mystic-forest h2{font-size:clamp(34px,5vw,62px);line-height:1.13;margin:16px 0}.mystic-forest h3{color:#ffe3a5;font-size:26px;margin:0 0 10px}.mf-law{padding:22px 28px;background:#e8dcc0;color:#243d3b;text-align:center;font-size:clamp(23px,3vw,33px)}.mf-images{display:grid;grid-template-columns:1fr 1fr;gap:18px;padding:25px}.mf-images figure{margin:0;overflow:hidden;border:1px solid #8d9475;border-radius:15px;background:#233a36}.mf-images img{display:block;width:100%;height:275px;object-fit:cover}.mf-images figcaption{padding:15px;font-size:15px;line-height:1.7}.mf-art{width:100%;height:auto;display:block}.mf-body{padding:28px;display:grid;grid-template-columns:1fr 1fr;gap:18px}.mf-card{padding:24px;background:#1e3938;border:1px solid #7c8c71;border-radius:15px}.mf-card p{margin:8px 0}.mf-path{padding:28px}.mf-tabs{display:flex;flex-wrap:wrap;gap:10px;margin:15px 0}.mystic-forest button{padding:12px 18px;border:1px solid #c5b47e;background:#243e3d;color:#fff0ce;border-radius:9px;font:600 15px system-ui;cursor:pointer}.mystic-forest button[aria-pressed=true]{background:#e6d49d;color:#18312f}.mf-stage{padding:24px;border-left:4px solid #d4ba7d;background:#1c3635;min-height:200px}.mf-prayer{padding:30px;text-align:center;background:#203631}.mf-poem{font-style:italic;font-size:23px;text-align:center;padding:30px}.mf-symbols{font-size:27px;letter-spacing:.18em;line-height:2}.mystic-forest a{color:#ffe2a3;text-decoration:underline}.mystic-forest :focus-visible{outline:3px solid #c9e4d2;outline-offset:3px}.mf-mist{animation:mf-drift 9s ease-in-out infinite alternate}.mf-glow{transform-origin:560px 270px;animation:mf-breathe 5s ease-in-out infinite}.mf-flow{stroke-dasharray:7 14;animation:mf-travel 9s linear infinite}.mystic-forest.paused *{animation-play-state:paused!important}@keyframes mf-drift{to{transform:translateX(25px);opacity:.35}}@keyframes mf-breathe{50%{opacity:.5;transform:scale(1.05)}}@keyframes mf-travel{to{stroke-dashoffset:-210}}@media(prefers-reduced-motion:reduce){.mystic-forest *{animation:none!important}}@media(max-width:700px){.mf-images,.mf-body{grid-template-columns:1fr;padding:18px}.mf-head,.mf-path{padding:23px}.mf-images img{height:auto}}

.mf-head{padding:clamp(22px,5vw,58px);background:radial-gradient(ellipse at 75% 10%,#665d7066,transparent 61%),linear-gradient(155deg,#172a2f,#101f27)}
.mf-head p:not(.mf-kicker){max-width:57ch}.mf-law{background:#dbccaa;color:#233630}.mf-card{background:linear-gradient(145deg,#263e3a,#1c3232)}
.mf-teaching{margin:0;padding:clamp(18px,4vw,36px);background:#14282b}.mf-teaching h3{font-size:clamp(25px,4vw,41px);line-height:1.2}
.mf-screen{position:relative;overflow:hidden;isolation:isolate;aspect-ratio:2/1;border:1px solid #aa927166;border-radius:15px;background:radial-gradient(ellipse at 55% 65%,#555540,#14242b 72%)}
.mf-screen canvas{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover}.mf-screen canvas[hidden]{display:none}
.mf-screen::after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 45px #171c27aa}
.mf-sparks{position:absolute;inset:0;pointer-events:none}.mf-sparks i{position:absolute;left:var(--x);top:var(--y);width:3px;height:3px;border-radius:50%;background:#fff1bb;box-shadow:0 0 10px #eecf8d;animation:mf-spark var(--speed) ease-in-out infinite alternate;animation-delay:var(--delay)}
@keyframes mf-spark{from{transform:translate(0,10px);opacity:.12}to{transform:translate(12px,-22px);opacity:.85}}
.mf-teaching figcaption{margin:.85rem 0 .1rem}.mf-teaching figcaption strong{display:block;color:#ffe3ad}.mf-teaching .mf-tabs{margin-bottom:0}
.mf-teaching .mf-credit{font-size:15px;color:#ddceb6}.mf-teaching canvas+.mf-sparks{opacity:.75}
.mystic-forest .mf-teaching button{color:#fff0ce!important;background:#243e3d!important}.mystic-forest .mf-teaching button[aria-pressed=true]{background:#e6d49d!important;color:#18312f!important}
.mf-study-drawing summary{padding:14px 28px;color:#f1dea8;cursor:pointer}
@media(max-width:560px){.mf-screen{aspect-ratio:1.6}.mf-teaching button{padding:8px 11px}}
</style><header class="mf-head"><p class="mf-kicker">THE MYSTIC · THE LEARNER · THE MUSTARD SEED</p><h2>A guide through<br>the dark forest.</h2><p>A companion lesson for the soul’s journey: the forest of the past, the choices of the present and the clearing still to come. Inspired by the Mystics of <em>The Dark Crystal</em> and the author’s teaching of growing faith.</p><div class="mf-symbols" aria-label="Christianity, Judaism, Islam, Hinduism, Buddhism, Sikhism, Taoism and Shinto">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</div></header>
<div class="mf-law"><strong>Know good and evil.<br>Choose good.</strong></div>
${teachings.map(teachingFigure).join('')}
<div class="mf-images"><figure><img src="./assets/mystic-guide-reference.png" alt="A Mystic from The Dark Crystal bends gently toward a young learner beside a bowl, suggesting patient guidance." loading="lazy"><figcaption><strong>The guide meets the learner.</strong> A supplied still from <em>The Dark Crystal</em>. The film and characters belong to their respective rights holders; this lesson offers its own interpretation.</figcaption></figure><figure><img src="./assets/mystic-forest-reference.png" alt="A shadowed forest path opens toward a bright clearing among tall trees." loading="lazy"><figcaption><strong>The forest is not the end of the path.</strong> Forest reference supplied by the author. Past, present and possibility meet in the learner’s next step.</figcaption></figure></div>
<details class="mf-study-drawing"><summary>Explore the symbolic forest drawing</summary><svg class="mf-art" viewBox="0 0 1100 530" role="img" aria-label="An original symbolic forest: a robed guide offers a small golden seed to a learner. An inner tree reflects into an outer tree, a crystal shines beside the path, and two companions walk toward a clearing."><defs><linearGradient id="mf-night"><stop stop-color="#101d25"/><stop offset="1" stop-color="#637c74"/></linearGradient><radialGradient id="mf-light"><stop stop-color="#fff4c6" stop-opacity=".9"/><stop offset="1" stop-color="#dce6bb" stop-opacity="0"/></radialGradient></defs><rect width="1100" height="530" fill="url(#mf-night)"/><circle class="mf-glow" cx="850" cy="220" r="220" fill="url(#mf-light)"/><g stroke="#152c2d" fill="none">${[40,140,250,380,690,990,1060].map((x,i)=>`<path d="M${x} 470Q${x+20} 240 ${x-15} 0M${x+8} 250L${x-60} 110M${x+4} 180L${x+70} 65" stroke-width="${i%2?22:30}"/>`).join('')}</g><g class="mf-mist" fill="#b7c9bd" opacity=".2"><ellipse cx="520" cy="330" rx="350" ry="40"/><ellipse cx="730" cy="200" rx="280" ry="30"/></g><path d="M280 530Q680 320 855 240Q880 380 950 530" fill="#9eac8e" opacity=".35"/><path class="mf-flow" d="M335 468Q660 330 854 244" fill="none" stroke="#eddca3" stroke-width="3"/>
<g fill="#827c60" stroke="#d5c296" stroke-width="2"><path d="M136 446Q140 288 205 275Q260 300 275 443Z"/><ellipse cx="201" cy="255" rx="36" ry="41"/><path d="M221 309Q270 337 306 325L310 338Q266 358 216 334Z"/></g><g fill="#acc0b0" stroke="#e1dec3" stroke-width="2"><circle cx="337" cy="319" r="20"/><path d="M316 346Q336 333 357 346L368 432H305Z"/><path d="M316 357L300 334"/></g><ellipse class="mf-glow" cx="303" cy="327" rx="9" ry="13" fill="#fff0b4"/>
<g stroke="#d5d5ab" fill="none" stroke-width="3"><circle cx="555" cy="245" r="83"/><path d="M555 295V207M555 247L521 218M555 230L589 199M555 210L549 190"/><path d="M555 358V435M555 398L521 421M555 413L589 443" opacity=".65"/><path d="M461 326H650" stroke-dasharray="4 7"/></g><g fill="#c7d3b0"><ellipse cx="523" cy="214" rx="20" ry="9"/><ellipse cx="582" cy="200" rx="23" ry="10"/></g><path d="M681 404L705 342 734 392 714 445Z" fill="#a2c8cc" stroke="#e9e7cb" stroke-width="2"/><path class="mf-glow" d="M705 342L709 399 714 445M681 404L734 392" stroke="#fff1bc" fill="none"/><g fill="#eadfbd"><circle cx="846" cy="314" r="12"/><path d="M833 330H859L866 385H825Z"/><circle cx="885" cy="315" r="12"/><path d="M873 331H896L905 385H866Z"/><path d="M854 348L877 348" stroke="#eadfbd" stroke-width="7"/></g><g fill="#fff1cb" text-anchor="middle" font-family="Georgia"><text x="232" y="493" font-size="20">GUIDANCE · NEVER DOMINATION</text><text x="555" y="143" font-size="23">INNER ↔ OUTER</text><text x="555" y="325" font-size="15">REFLECTION · CHOICE · RESPONSE</text><text x="870" y="458" font-size="22">TRUE LOVE · SHARED FREEDOM</text><text x="550" y="42" font-size="24">THE SEED GROWS THROUGH THE CHOICES WE LIVE</text></g></svg></details>
<div class="mf-path"><label style="font:14px system-ui"><input data-pause type="checkbox"> Pause forest animation</label><h3>Past · present · future</h3><p>The mystic accompanies the learner without taking ownership of their path. Choose the part of the forest you wish to contemplate.</p><div class="mf-tabs" role="group" aria-label="Choose a part of the journey">${phases.map(([id,label],i)=>`<button data-phase="${i}" aria-pressed="${i===1}">${label}</button>`).join('')}</div><div class="mf-stage" aria-live="polite"></div></div>
<div class="mf-body"><section class="mf-card"><h3>The mystic and the mustard seed</h3><p>The guide recognises a small beginning that deserves patience. Faith may first appear as a fragile willingness to trust, learn and choose good. The teacher’s task is to help that seed take root in the learner’s own life.</p><p>In this teaching, mastery inspires another person to grow in self-mastery. The learner remains a person with a voice, boundaries and choices.</p></section><section class="mf-card"><h3>Inner is outer · outer is inner</h3><p>The author offers these words as a spiritual lens for the soul journey. What we encounter can stir memory, fear, tenderness and hope within us. What we cultivate within can become visible through our words, attention and treatment of living beings.</p><p>Read the two trees in the illustration together: receive the world with awareness; answer it with love. Each encounter is an opportunity to refine the response.</p></section><section class="mf-card"><h3>The Dark Crystal · a story of healing</h3><p>In the film, Jen is raised by the Mystics, and urSu sends him on the quest to heal the Crystal. Jen and Kira’s shared journey places courage and companionship within a story of a wounded world and restoration.</p><p>This lesson draws from the patient guide, the broken crystal and the quest for healing: recognise what is fractured, seek understanding and let growing strength serve life.</p><p><a href="https://www.darkcrystal.com/mythology/characters/urskeks/urru/" target="_blank" rel="noopener noreferrer">Official Mystics background ↗</a> · <a href="https://www.darkcrystal.com/mythology/characters/gelfling/jen/" target="_blank" rel="noopener noreferrer">Jen’s journey ↗</a></p></section><section class="mf-card"><h3>Choosing true love</h3><p>Look for love in how a person treats a living being: tenderness, honesty, respect for freedom and a willingness to make repair. Let affection grow alongside mutual understanding and freely chosen commitment.</p><p>True love does not need a captive. The companions in the clearing walk beside each other. Let the wish for a beloved deepen patience and care, including care for yourself.</p></section><section class="mf-card"><h3>Knowing good and evil · choosing good</h3><p>Discern the difference between protection and control, love and exploitation, correction and humiliation. Then choose the good in the next act available to you.</p><ul><li><strong>True good:</strong> guidance that protects dignity and helps another grow.</li><li><strong>False good:</strong> domination presented as spiritual teaching.</li><li><strong>True evil:</strong> deliberate cruelty or exploitation of vulnerability.</li><li><strong>False evil:</strong> condemning innocent vulnerability, difference or honest learning.</li></ul></section><section class="mf-card"><h3>One practice for the next clearing</h3><p><strong>Teaching:</strong> growth should make love more trustworthy.</p><p><strong>Illustration:</strong> follow the seed from guide to learner, then trace the path to the two companions.</p><p><strong>Practice:</strong> choose one act of patience, protection or repair today.</p><p><strong>Reflection:</strong> did my response increase another being’s freedom, safety or dignity?</p></section></div>
<div class="mf-poem">The elder did not own the road,<br>nor ask the seed to bloom on cue.<br>He kept a lamp beside the wood<br>and let the morning enter through.<br><br>The learner chose a gentler hand,<br>a truth that gave another room;<br>and where two lives could freely stand,<br>the mustard tree began to bloom.<p style="font:14px system-ui">Original poem for this lesson</p></div>
<footer class="mf-prayer"><h3>A prayer before the next step</h3><p>Our Father, guide us through what we remember, what we meet and what we are becoming.<br>Help us know good and evil, and choose good.<br>Let our faith grow into patience, courage and true love.<br>Lead us not into temptation, but deliver us from evil. Amen.</p><div class="mf-symbols" aria-label="Faith traditions">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</div><p><a href="#beginnerpath">Beginner path</a> · <a href="#mustardseed">The mustard seed</a> · <a href="#aughralesson">Aughra</a> · <a href="#glossary">Glossary</a></p></footer></article>`;
// Resolve assets relative to the app/site root, including nested entry pages.
host.querySelectorAll('img[src^="./assets/"]').forEach(img=>img.src=new URL(img.getAttribute('src'),location.href).href);
const stage=host.querySelector('.mf-stage');function show(i){const p=phases[i];stage.innerHTML=`<h3>${p[2]}</h3><p>${p[3]}</p><p><strong>Reflection:</strong> ${p[4]}</p>`;host.querySelectorAll('[data-phase]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));}host.querySelectorAll('[data-phase]').forEach(b=>b.onclick=()=>show(Number(b.dataset.phase)));host.querySelector('[data-pause]').onchange=e=>host.querySelector('article').classList.toggle('paused',e.target.checked);
show(1);
const disposeTeachings = [...host.querySelectorAll('.mf-teaching')].map((figure, index) => mountTeaching(figure, teachings[index]));
return () => {
  disposeTeachings.forEach(dispose => dispose());
  host.replaceChildren();
};
}

function mountTeaching(teaching, {image, steps: story}) {
const canvas = teaching.querySelector('canvas[role="img"]');
const ctx = canvas.getContext('2d');
const previous = teaching.querySelector('[data-mf-previous]');
const previousContext = previous.getContext('2d');
const storyboard = new Image();
const sceneButtons = [...teaching.querySelectorAll('[data-mf-scene]')];
const motionButton = teaching.querySelector('[data-mf-play]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let playing = !reduced;
let inView = false;
let selected = 0;
let timer;
let ready = false;
let painted = false;
let dissolve;
function selectScene(index) {
  selected = index;
  teaching.dataset.scene = String(index);
  teaching.querySelector('[data-mf-title]').textContent = story[index][1];
  teaching.querySelector('[data-mf-line]').textContent = story[index][2];
  sceneButtons.forEach((button, position) => button.setAttribute('aria-pressed', String(index === position)));
  if (!ready) return;
  if (painted && !reduced && previousContext) {
    dissolve?.cancel();
    previousContext.drawImage(canvas, 0, 0);
    previous.hidden = false;
    dissolve = canvas.animate([{opacity: 0}, {opacity: 1}], {duration: 520, easing: 'ease-in-out'});
  }
  const cellWidth = storyboard.naturalWidth / 2;
  const cellHeight = storyboard.naturalHeight / 2;
  const width = Math.min(cellWidth - 6, (cellHeight - 6) * canvas.width / canvas.height);
  const height = Math.min(cellHeight - 6, (cellWidth - 6) * canvas.height / canvas.width);
  ctx.drawImage(storyboard, (index % 2) * cellWidth + (cellWidth - width) / 2,
    Math.floor(index / 2) * cellHeight + (cellHeight - height) / 2,
    width, height, 0, 0, canvas.width, canvas.height);
  painted = true;
}
function syncScene() {
  clearInterval(timer);
  teaching.classList.toggle('paused', !(playing && inView));
  motionButton.textContent = playing ? 'Pause scene' : 'Play scene';
  if (playing && inView && ready) timer = setInterval(() => selectScene((selected + 1) % story.length), 3500);
}
sceneButtons.forEach((button, index) => button.addEventListener('click', () => {
  playing = false;
  selectScene(index);
  syncScene();
}));
motionButton.addEventListener('click', () => {
  playing = !playing;
  syncScene();
});
const observer = new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncScene();
}, {threshold:.25});
observer.observe(canvas.parentElement);
storyboard.onload = () => {
  if (!ctx) return;
  ready = true;
  selectScene(selected);
  canvas.hidden = false;
  syncScene();
};
selectScene(0);
syncScene();
storyboard.src = new URL('./' + image, import.meta.url).href;
return () => {
  storyboard.onload = null;
  dissolve?.cancel();
  observer.disconnect();
  clearInterval(timer);
};
}


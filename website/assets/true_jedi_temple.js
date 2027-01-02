const asset = name => new URL(name, import.meta.url).href;
const films = [
  ['I · The Phantom Menace', 'Qui-Gon sees a person where others see a slave. Anakin’s separation from his mother leaves a fear that training alone cannot settle. Ask what care the child still needs.'],
  ['II · Attack of the Clones', 'Anakin’s grief after his mother dies turns into vengeance against the Tusken community. The Republic also accepts an army bred for war. In both stories, urgency makes a grave choice feel inevitable.'],
  ['III · Revenge of the Sith', 'Anakin’s wish to save Padmé becomes a willingness to control and destroy. Palpatine presents the new Empire as security. The promise sounds protective while its methods destroy the people and freedoms it claims to protect.'],
  ['IV · A New Hope', 'The Death Star brings technological power to its extreme. Alderaan reveals what that power serves. Luke takes a different kind of risk in the trench, trusting what he has learned while relying on his companions.'],
  ['V · The Empire Strikes Back', 'In the cave on Dagobah, Luke strikes a vision of Vader and finds his own face beneath the mask. The shadow gives him a chance to see what fear might make of him.'],
  ['VI · Return of the Jedi', 'Luke sees the resemblance between his own mechanical hand and his father’s severed hand. He throws away his saber. Vader then chooses to save his son. Mercy leaves room for a choice that domination could never produce.']
];
const cases = [
  ['Light · Good', 'Life', 'Tell the truth about harm and give people a way to repair it.'],
  ['Darkness · Good', 'Life', 'Stay with grief long enough to hear what it asks of you. Protect someone quietly.'],
  ['Light · Evil', 'Death', 'Present coercion as public safety. Use an admirable cause to hide abuse.'],
  ['Darkness · Evil', 'Death', 'Indulge cruelty in secret or turn grief into revenge.']
];
const sithSource = 'https://commons.wikimedia.org/wiki/File:Sith_Emblem_(Star_Wars).svg';
export function mountTrueJediTemple(host) {
  const lesson = document.createElement('article');
  lesson.className = 'panel pad true-jedi-temple';
  lesson.innerHTML = `
<style>
.true-jedi-temple {--ink:#e5eff0;--rule:#425970;--quiet:#b6cbd2;--gold:#f1dab1;background:#122133;color:var(--ink);max-width:1100px;margin-inline:auto;line-height:1.65}
.true-jedi-temple h2,.true-jedi-temple h3 {color:var(--gold);line-height:1.2}
.true-jedi-temple h2 {font:600 clamp(1.5rem,3vw,2.2rem) Georgia,serif;margin:1.6em 0 .5em}
.true-jedi-temple p {max-width:78ch}
.true-jedi-temple figure {margin:1.25rem 0}
.true-jedi-temple figcaption {color:var(--quiet);font-size:.92rem;margin-top:.55rem}
.true-jedi-temple a {color:#abe0e4;text-underline-offset:.2em}
.true-jedi-temple .temple-art {display:block;width:100%;border:1px solid var(--rule);border-radius:14px}
.true-jedi-temple .temple-grid {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:.8rem}
.true-jedi-temple .temple-grid > div {background:#1b3044;border:1px solid var(--rule);border-radius:10px;padding:1rem}
.true-jedi-temple .temple-grid h3 {margin:.15em 0 .45em}
.true-jedi-temple .temple-grid p {margin:.35em 0 0}
.true-jedi-temple .emblems {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;gap:.5rem;align-items:center;margin:1rem 0}
.true-jedi-temple .emblems img {display:block;width:min(100%,104px);height:auto;aspect-ratio:1;object-fit:contain;margin:0 auto .4rem}
.true-jedi-temple .emblem-plate {width:fit-content;margin:auto;padding:.35rem;border-radius:10px;background:#c7d1d2;color:#122133}
.true-jedi-temple .emblem-plate a {color:#162c43}
.true-jedi-temple .temple-flow {display:flex;flex-wrap:wrap;gap:.5rem;padding:0;list-style:none}
.true-jedi-temple .temple-flow li {border:1px solid var(--rule);background:#20374a;border-radius:5px;padding:.35rem .7rem}
.true-jedi-temple .temple-flow li + li::before {content:"→ ";color:#afd0d7}
.true-jedi-temple .temple-links {display:flex;gap:.9rem;flex-wrap:wrap}
.true-jedi-temple .practice {border-left:3px solid #b2a3d7;padding-left:1.25rem}
</style>
<p><strong>Stand in darkness. Cleanse the shadow. Choose what gives life.</strong> In this temple reading of <em>Star Wars</em> Episodes I–VI, the Force gives us a language for the relationship between inner choice and life around us. Light and darkness describe conditions in which we meet that choice. Good and evil describe what our will serves there.</p>
<figure><img class="temple-art" src="${asset('temple-force-threshold.jpg')}" width="1774" height="887" alt="A lone figure stands beside a river before a vast black stone sanctuary cut into the mountainside."/><figcaption>The same current crosses daylight and shadow. In this reading of the Force, the whole scene belongs to one field of life. At the threshold, the traveller still has to choose what their will serves.</figcaption></figure>
<figure>
  <div class="emblems">
    <div class="emblem-plate"><img src="${asset('jedi-order-emblem.svg')}" alt="Jedi Order emblem"/>Jedi Order</div>
    <div><img src="${asset('temple-seal.svg')}" alt="A seed beneath a star between two equal paths"/>Temple seal</div>
    <div class="emblem-plate"><img src="${asset('sith-order-emblem.svg')}" alt="Sith Order emblem"/>Sith Order</div>
  </div>
  <figcaption>The Jedi and Sith emblems identify traditions in the story and carry equal visual weight here. Neither emblem assigns a moral verdict. The original temple seal joins two paths around a mustard seed. The star gives both paths one direction, the way of life. <a href="${sithSource}">Sith emblem source</a></figcaption>
</figure>
<h2>The notebook symbols in one map</h2>
<figure>
  <a href="${asset('temple-force-notebook-map.svg')}" target="_blank" rel="noopener noreferrer"><img class="temple-art" src="${asset('temple-force-notebook-map.svg')}" width="1200" height="900" loading="lazy" alt="The bounded sphere, two-pointing decagram, and rose over ripples form a path from attention to choice to consequences. A return arrow and Four Way Review join the three steps."/></a>
  <figcaption>The centre is where you notice what is moving in you. The two halves of the decagram put both light and darkness under the same test, with the cross at the centre. The rose and ripples show care taking form and reaching others. The Flux Stream arrow brings their experience back into your next decision.</figcaption>
</figure>
<details><summary>Compare the original notebook studies</summary>
<ul>
<li><a href="${asset('sphere-of-potential-centre-field-return-study.html')}" target="_blank" rel="noopener noreferrer">Sphere of Potential · Centre, Field and Return</a> · The centre, bounded field, and linked points.</li>
<li><a href="${asset('decagram-descent-and-ascent.svg')}" target="_blank" rel="noopener noreferrer">The Decagram · Descent and Ascent</a> · The two directions meet at the cross.</li>
<li><a href="${asset('the-rose-the-ripple-and-the-stars-study.html')}" target="_blank" rel="noopener noreferrer">The Rose, the Ripple and the Stars</a> · Attention becomes care with a reach beyond the self.</li>
<li><a href="${asset('flux-stream-notebook.svg')}" target="_blank" rel="noopener noreferrer">Flux Stream · Order and Discernment</a> · Bring the outcome back for review.</li>
<li><a href="${asset('can-will-am-is.svg')}" target="_blank" rel="noopener noreferrer">Can · Will · Am · Is</a> · Move from capacity and intention to practice and outcome.</li>
</ul></details>
<h2>Light and darkness under either principle</h2>
<figure aria-label="Four Way Review of light and darkness">
  <div class="temple-grid">${cases.map(([name, outcome, example]) => `<div><h3>${name}</h3><strong>${outcome}</strong><p>${example}</p></div>`).join('')}</div>
  <figcaption>Adapted from the Decagram and Four Way Review. Light and darkness each appear on both sides of the moral test. In the app’s terms, good holds, evil calls for repair, and what is unknown stays open to evidence.</figcaption>
</figure>
<p>Shadow is what I avoid seeing in myself. Cleansing it means admitting the fear, resentment, or desire for control. I can feel the whole weight of anger and still choose to protect someone. The plank-and-speck teaching in <em>The Way of Life</em> puts the first work at home. I examine what drives my own judgment before I act on someone else’s faults.</p>
<h2>Six films, six tests of the will</h2>
<div class="temple-grid">${films.map(([title, reading]) => `<div><h3>${title}</h3><p>${reading}</p></div>`).join('')}</div>
<h2>Spirit, will and technology</h2>
<p>In the author’s reading of <em>The Flight of Dragons</em>, the good in a person’s nature grows through action. As the will serves life, it gains patience, clarity and the ability to care. The author calls that spiritual gain and field alignment. Evil can spend those same capacities on domination until the person loses the ability to hear or care for others. Technology can reproduce an outward effect or manufacture its appearance. A convincing display gives us little evidence about the will behind it.</p>
<figure aria-label="Two paths from intention to observable effects">
  <ol class="temple-flow"><li>Spirit received</li><li>Will discerned</li><li>Care put into practice</li><li>Fruit checked</li></ol>
  <ol class="temple-flow"><li>Effect desired</li><li>Technology applied</li><li>Effect produced</li><li>Purpose and consequences checked</li></ol>
  <figcaption>Both paths can involve tools. A prosthesis can restore movement, and a food-aid system can make a handoff easier. The same capacity to measure or persuade can be used to control. Ask who benefits, who bears the cost, and who can say no.</figcaption>
</figure>
<h2>The author’s workshop</h2>
<p>The Moses Branch, Tesla Rod, author’s bokken and Faith Pistol give four different forms to the same question. When the author brings an object into prayer or reflection, what does his attention and will become capable of doing for life? Read the branch as simplicity, the rod as sustained attention, the bokken as restraint, and the flintlock form as a test of what the outward appearance of power brings up in us.</p>
<h2>Temple practice · Centre, field and return</h2>
<figure class="practice">
  <ol>
    <li><strong>Centre.</strong> Pray “Thy will be done” and name one situation where fear or the need to control is active.</li>
    <li><strong>Enter the shadow.</strong> Ask what hurt or uncertainty you can acknowledge. Leave another person’s motives open when you lack evidence.</li>
    <li><strong>Test the will.</strong> Read the four cases above. Ask what would protect life, preserve another person’s freedom, or repair a real injury.</li>
    <li><strong>Plant one seed.</strong> Translate <em>Can · Will · Am · Is</em> into one doable act. Listen, tell the truth, bring food, apologize, or respect a boundary.</li>
    <li><strong>Return and read the fruit.</strong> As in <em>Sphere of Potential</em>, trace the ripple back to its centre. Look at what happened, listen to those affected, and change course if the effect was harmful.</li>
  </ol>
  <figcaption>The mustard seed grows through repeated choices. The next choice remains open to a person even after a grave wrong.</figcaption>
</figure>
<h2>Listen alongside the lesson</h2>
<p>Listen to the two pieces and notice what each atmosphere invites you to feel. Can a darker sound make room for grief or courage? Can a brighter sound make a questionable intention feel reassuring? Bring the same question to both pieces. What will I choose to do with what I feel?</p>
<p class="temple-links"><a href="https://www.youtube.com/watch?v=vc0Y8F2bx24&amp;t=241s" target="_blank" rel="noopener noreferrer">Peaceful Jedi Ambient Music · 4:01</a><a href="https://www.youtube.com/watch?v=8FlB-TGK1xk" target="_blank" rel="noopener noreferrer">Darth Revan Meditation · 0:00</a></p>
<p><small>Film references <a href="https://www.starwars.com/databank/jedi-order">Jedi Order</a>, <a href="https://www.starwars.com/databank/sith">Sith Order</a>, <a href="https://www.starwars.com/databank/cave-of-evil">Dagobah cave</a>, <a href="https://www.starwars.com/databank/darth-vader">Darth Vader</a>. The temple’s spiritual framework is the author’s interpretation.</small></p>
`;
  host.replaceChildren(lesson);
  return () => lesson.remove();
}


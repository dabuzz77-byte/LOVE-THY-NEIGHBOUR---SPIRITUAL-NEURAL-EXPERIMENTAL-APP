export function mountFieldOfFaith(host) {
  host.innerHTML = `<style>.field-faith .pair,.field-faith .cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}.field-faith .cards article,.field-faith .panel{padding:1rem 1.2rem;background:#1b3038;border:1px solid #42616a;border-radius:14px}.field-faith figure{margin:0}.field-faith img{display:block;width:100%;max-height:670px;object-fit:contain;border-radius:14px;background:#202c31}.field-faith figcaption,.field-faith small{color:#bdcece}.field-faith svg{width:100%;height:auto;display:block}.field-faith svg text{font-family:system-ui,sans-serif}.field-faith button{background:#244550;color:#effaf7;border:1px solid #8bcbca;border-radius:8px;padding:.55rem .8rem;font:inherit;margin:.15rem .4rem .15rem 0;cursor:pointer}.field-faith button[aria-pressed=true]{background:#c7ebe4;color:#13252b}.field-faith button:focus-visible{outline:3px solid #f0c697;outline-offset:2px}.field-faith table{width:100%;border-collapse:collapse}.field-faith th,.field-faith td{text-align:left;vertical-align:top;padding:.55rem;border-bottom:1px solid #486570}.field-faith blockquote{border-left:3px solid #8bcbca;padding-left:1rem;margin-left:0}@media(max-width:650px){.field-faith .pair,.field-faith .cards{grid-template-columns:1fr}}
</style><article class="panel pad field-faith">

<p class="intro">An illustrated study of the object you call the Field Faith Pistol, Blaster, or Disruptor, and the choice its Tool Mode represents.</p>
<p><strong>Lesson question.</strong> When you feel the urge to project force into a situation, can you interrupt your own reaction long enough to see what would help?</p>

<h2>The photographed object</h2>
<div class="pair">
<figure><img src="assets/field-of-faith-photo.webp" alt="Full photographed object with dark wrapping, copper-colored windings, two clear containers, a blue circuit board and a curved metal-colored plate"><figcaption>The supplied object with its surroundings tidied.</figcaption></figure>
<div>
<h3>What the photograph shows</h3>
<ul>
<li><strong>Upper end.</strong> A dark wrapped extension, several adjacent cylindrical shapes, an angular metal-colored piece, and a copper-colored ring winding.</li>
<li><strong>Midsection.</strong> Dark overlapping wrap, a small exposed blue circuit board, and two narrow cylindrical forms with a short winding nearby.</li>
<li><strong>Lower half.</strong> Two transparent bottle-like pieces, additional copper-colored loops, a curved brass-colored plate, and a rectangular module held by wrapping near the bend.</li>
</ul>
<p>The wrap conceals much of the interior. The photo establishes the visible arrangement. It leaves the materials, wiring, intended functions, and operating condition uncertain. Keep the object unpowered for this lesson and use the photograph as the reference.</p>
</div>
</div>

<h2>Local field and non-local concern</h2>
<figure class="panel">
<svg viewBox="0 0 800 365" role="img" aria-label="A solid inner circle represents immediate conditions that can be observed. A dashed outer circle represents distant people and places remembered in prayer.">
<circle cx="400" cy="185" r="159" fill="none" stroke="#e8b47d" stroke-width="2" stroke-dasharray="6 8"/>
<circle cx="400" cy="185" r="99" fill="#25454e" stroke="#8bcbca" stroke-width="2"/>
<circle cx="400" cy="185" r="11" fill="#f0c697"/>
<g text-anchor="middle" font-size="22" fill="#e8f0ec"><text x="400" y="135">LOCAL</text><text x="400" y="225">Observe here</text><text x="400" y="310">Intercede across distance</text></g>
<g text-anchor="middle" font-size="18" fill="#f0c697"><text x="148" y="174">Distant people</text><text x="650" y="174">Distant places</text></g>
<g stroke="#e8b47d" stroke-dasharray="5 7"><path d="M211 185h30m318 0h30"/></g>
</svg>
<figcaption>The solid ring marks conditions you can observe directly. The dashed ring represents the reach of concern and prayer.</figcaption>
</figure>
<p><strong>Local</strong> can mean a physical field studied with a defined source and a suitable detector. In this practice it also means the immediate situation available to your senses. <strong>Non-local</strong> describes whom your concern can include when they are absent. A prayer for someone far away can guide a call, a practical offer, or sustained care. The photo provides no evidence of a physical remote effect, and the dashed ring carries no claim about signal transmission.</p>

<h2>Disruptor and Tool Mode</h2>
<div class="cards">
<article><h3>Disruptor · Interrupt the reaction</h3><p>Notice the moment when fear, anger, or urgency begins to choose for you. Settle your posture, name the impulse, and ask what needs protection. If the fear is protective, give its warning a concrete check.</p></article>
<article><h3>Tool Mode · Make a repair</h3><p>Look for one response that can benefit someone and whose effect you can check. Examples include moving a trip hazard, asking what help is wanted, or replacing harsh words with a clear boundary.</p></article>
</div>
<figure class="panel" style="margin-top:1rem">
<svg viewBox="0 0 780 150" role="img" aria-label="Tool Mode sequence: pause, observe, choose, act, and check.">
<path d="M80 65h620" stroke="#8bcbca" stroke-width="3"/>
<g fill="#244550" stroke="#8bcbca" stroke-width="2"><circle cx="80" cy="65" r="27"/><circle cx="235" cy="65" r="27"/><circle cx="390" cy="65" r="27"/><circle cx="545" cy="65" r="27"/><circle cx="700" cy="65" r="27"/></g>
<g fill="#f0c697" font-size="22" text-anchor="middle"><text x="80" y="72">1</text><text x="235" y="72">2</text><text x="390" y="72">3</text><text x="545" y="72">4</text><text x="700" y="72">5</text></g>
<g fill="#e8f0ec" font-size="19" text-anchor="middle"><text x="80" y="123">Pause</text><text x="235" y="123">Observe</text><text x="390" y="123">Choose</text><text x="545" y="123">Act</text><text x="700" y="123">Check</text></g>
</svg>
<figcaption>The work begins with the impulse you can interrupt and ends with the consequence you can check.</figcaption>
</figure>

<h2>Practise the switch</h2>
<div class="panel">
<p>Choose a situation and walk it through Tool Mode.</p>
<button type="button" data-case="room" aria-pressed="true">A shared room</button>
<button type="button" data-case="conflict" aria-pressed="false">A tense exchange</button>
<button type="button" data-case="distance" aria-pressed="false">Someone far away</button>
<p id="case" aria-live="polite">Pause when you feel irritated. Observe whether the walkway is obstructed. If appropriate, move the obstruction or tell the person responsible. Check whether everyone can pass comfortably.</p>
</div>
<h2>Keep a record of what happened</h2>
<table><thead><tr><th>Prompt</th><th>Example</th></tr></thead><tbody>
<tr><td>What did I observe?</td><td>The person stopped speaking and stepped back.</td></tr>
<tr><td>What did I infer?</td><td>I thought they wanted space. I still needed to ask.</td></tr>
<tr><td>What did I choose freely?</td><td>I lowered my voice and asked whether they wanted a break.</td></tr>
<tr><td>What fruit could I check?</td><td>They asked for ten minutes, and we returned to the conversation afterward.</td></tr>
</tbody></table>
<h2>Faith by its fruits</h2>
<p><em>Peace Heals</em> asks you to listen to protective fear. <em>Free Will and Guidance</em> asks you to receive guidance while keeping responsibility for your choice. <em>The Plain Cup</em> asks whose life is served. Together they give Tool Mode a test. After your action, ask the person affected what helped, and be willing to revise your account in light of their answer.</p>
<blockquote>Father, help me pause where I would react, see what is happening, and give the care I intend a form someone can receive. Amen.</blockquote>
</article>`;
  const examples={
   room:'Pause when you feel irritated. Observe whether the walkway is obstructed. If appropriate, move the obstruction or tell the person responsible. Check whether everyone can pass comfortably.',
   conflict:'Pause before replying. Name the boundary you need in one sentence. Ask whether the other person wants a moment before continuing. Check whether the boundary was understood.',
   distance:'Name the person or place in prayer. Choose one ordinary channel for care, such as a welcome message or an offer of help. Let the recipient tell you what they need.'
  };
  for(const button of host.querySelectorAll('[data-case]')){
   button.addEventListener('click',()=>{
    for(const option of host.querySelectorAll('[data-case]')) option.setAttribute('aria-pressed',String(option===button));
    host.querySelector('#case').textContent=examples[button.dataset.case];
   });
  }
}

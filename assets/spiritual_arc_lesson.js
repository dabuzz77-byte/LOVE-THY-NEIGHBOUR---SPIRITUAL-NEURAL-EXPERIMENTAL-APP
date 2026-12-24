const cases = {
  shelter: {
    sense: 'A neighbour is overwhelmed and needs somewhere quiet to sit.',
    ark: 'Hold their dignity and listen for the help they actually want.',
    forge: 'Use the suit’s hands to offer a seat or a glass of water, then give them room to choose.',
    return: 'Ask whether the offer helped. Let their answer change what you do next.'
  },
  boundary: {
    sense: 'Anger rises when you see someone being humiliated.',
    ark: 'Keep the person being harmed at the centre of the concern.',
    forge: 'Use the suit’s shield to set a clear boundary, stand beside the person, or seek help.',
    return: 'Ask whether the person is safer and has more room to speak for themselves.'
  },
  repair: {
    sense: 'You notice that your own sharp words left someone hurt.',
    ark: 'Bring the hurt and your part in it into prayer without dressing it up.',
    forge: 'Use the visor to see what happened clearly, then use the hands to offer a specific repair.',
    return: 'Listen for what still needs attention and change the next repeated behaviour.'
  }
};

export function mountSpiritualArc(host) {
  host.innerHTML = `<article class="panel pad" style="max-width:980px;margin:auto;line-height:1.75">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <p class="kicker">FAITH WORKSHOP · ATTENTION, POWER AND SERVICE</p>
    <h2>The Arc Within · Forging the Suit of Faith</h2>
    <p>Imagine a workshop after everyone else has gone home. On the bench is a question: what would you build if its strength had to make life more bearable for someone else? In the author’s spiritual workshop, the Iron Man image gives that question a visible form. The arc reactor is a picture of faith held steadily at the heart. The suit is what that faith becomes as you learn to see, bear weight, protect, and act.</p>
    <h3>At the workbench · Tony Stark’s Concentration Mix</h3>
    <p><a href="https://www.youtube.com/watch?v=LVbUNRwpXzw" target="_blank" rel="noopener noreferrer">Open Tony Stark’s Concentration Mix on its original YouTube page ↗</a></p>
    <p><strong>A shout-out to the wonderful Robert Downey Jr.</strong> Thank you for bringing Tony Stark to life with such wit, restless curiosity, and vulnerability. You made the workshop feel like a place where someone could joke, fail, and try again. And you gave the suit its heart by letting us see the person inside it reckon with what his inventions could do and choose what they should serve.</p>
    <p>At the workbench, choose one need you want to understand. Return to that need whenever your attention drifts toward imagining a grander suit. Before leaving the bench, name a single act of care you can carry out.</p>
    <style>
      .arc-workshop .arc-flow{stroke-dasharray:7 16;animation:arc-travel 5s linear infinite}
      .arc-workshop .arc-heart{transform-origin:360px 193px;animation:arc-breathe 4s ease-in-out infinite}
      .arc-workshop .arc-orbit{transform-origin:360px 193px;animation:arc-turn 30s linear infinite}
      .arc-workshop.paused *{animation-play-state:paused!important}
      @keyframes arc-travel{to{stroke-dashoffset:-184}}
      @keyframes arc-breathe{50%{opacity:.95;transform:scale(1.08)}}
      @keyframes arc-turn{to{transform:rotate(360deg)}}
      @media(prefers-reduced-motion:reduce){.arc-workshop *{animation:none!important}}
    </style>
    <div class="arc-workshop" data-arc-animation>
    <p><button type="button" data-arc-pause aria-pressed="false">Pause animation</button> <span>Silent workshop · prayer → discernment → service → learning</span></p>
    <figure style="margin:1.6rem 0">
      <svg viewBox="0 0 720 390" role="img" aria-labelledby="faith-core-title faith-core-desc" style="display:block;width:100%;height:auto;border-radius:18px;background:#11232c">
        <title id="faith-core-title">How the Ark, Arc and suit carry faith into action</title>
        <desc id="faith-core-desc">A bright centre represents the heart in prayer. An inner ring represents the Ark that holds a concern. An outer ring represents the skills built through practice. Arrows show an act of care going outward and a consequence returning to inform the next choice.</desc>
        <defs>
          <radialGradient id="faith-core-light"><stop stop-color="#fff4c8"/><stop offset=".24" stop-color="#a8e9db"/><stop offset="1" stop-color="#172b34" stop-opacity="0"/></radialGradient>
          <marker id="faith-core-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="m1 1 7 4-7 4" fill="none" stroke="#dfc58c" stroke-width="1.5"/></marker>
        </defs>
        <rect x="17" y="17" width="686" height="356" rx="22" fill="none" stroke="#779995"/>
        <circle class="arc-heart" cx="360" cy="193" r="133" fill="url(#faith-core-light)" opacity=".67"/>
        <circle class="arc-orbit" cx="360" cy="193" r="116" fill="none" stroke="#8ccfc3" stroke-width="2" stroke-dasharray="4 7"/>
        <circle cx="360" cy="193" r="79" fill="none" stroke="#eed3a0" stroke-width="2"/>
        <circle cx="360" cy="193" r="40" fill="#193d43" stroke="#ccede0" stroke-width="3"/>
        <path d="M360 174v32m-12-21h24" stroke="#fff1c6" stroke-width="3" stroke-linecap="round"/>
        <path class="arc-flow" d="M115 151h119M486 151h119M596 253Q360 394 124 253" fill="none" stroke="#dfc58c" stroke-width="2" marker-end="url(#faith-core-arrow)"/>
        <g fill="#f8efd7" font-family="system-ui,sans-serif" text-anchor="middle">
          <text x="360" y="49" font-size="22" font-weight="700">The workshop of faith</text>
          <text x="160" y="125" font-size="17">Sense a need</text><text x="560" y="125" font-size="17">Offer an act</text>
          <text x="360" y="249" font-size="16">Ark · hold in love</text><text x="360" y="290" font-size="16">Suit · put the skill to work</text>
          <text x="360" y="347" font-size="17">Learn from what happens</text>
        </g>
      </svg>
      <figcaption>The Ark holds what love has noticed. The Arc carries that love into action. The suit is made of the skills and boundaries that let you follow through.</figcaption>
    </figure>
    <figure style="margin:1.6rem 0">
      <svg viewBox="0 0 800 490" role="img" aria-labelledby="arc-suit-title arc-suit-desc" style="width:100%;display:block;background:#101c28;border-radius:18px">
        <title id="arc-suit-title">The suit of faith, from heart to helping hands</title>
        <desc id="arc-suit-desc">An upright ceremonial suit surrounds a glowing heart. The visor stands for truth, the chest for faith, the open hands for service, and the feet for grounded action. Moving light traces the connections.</desc>
        <defs><radialGradient id="arc-chest-glow"><stop stop-color="#fff9dc"/><stop offset=".3" stop-color="#9fe8ed"/><stop offset="1" stop-color="#17323c"/></radialGradient></defs>
        <g fill="none" stroke="#c8ad78" stroke-width="3" stroke-linejoin="round">
          <path fill="#344852" d="M368 65h64l15 45-15 42h-64l-15-42zM350 160l-32 25 20 132 32 26h60l32-26 20-132-32-25z"/>
          <path fill="#253a45" d="M317 190l-28 22-32 108 27 12 43-88M483 190l28 22 32 108-27 12-43-88M370 343l-12 91h32l10-78 10 78h32l-12-91M358 434l-13 20h47v-20M410 434v20h47l-15-20"/>
          <path d="M367 112h23m20 0h23M384 137h32M257 320l-13 17 19 14 21-19M543 320l13 17-19 14-21-19"/>
          <circle cx="400" cy="231" r="35" fill="url(#arc-chest-glow)" stroke="#c5f6ed"/>
          <path class="arc-flow" stroke="#a3e9e2" d="M400 196v-36M365 231l-57 0-37 93M435 231h57l37 93M400 266v64l-24 96M400 330l24 96"/>
          <path stroke="#fff1ca" d="M400 216v30m-11-20h22"/>
          <path stroke-width="1" d="M120 105h215M470 105h207M100 239h190M510 239h180M120 400h210M470 400h220"/>
        </g>
        <g fill="#f1ead7" font-family="system-ui,sans-serif" font-size="18">
          <text x="30" y="90">Visor · truthful sight</text><text x="485" y="90">Attention · listen first</text>
          <text x="30" y="222">Shield · protection</text><text x="530" y="222">Hands · service</text>
          <text x="30" y="382">Feet · one real step</text><text x="510" y="382">Joints · humility</text>
          <text x="400" y="35" text-anchor="middle" font-size="24">Receive strength. Give it a purpose.</text>
          <text x="400" y="480" text-anchor="middle" font-size="15">A spiritual workshop visualization · the heart governs the suit</text>
        </g>
      </svg>
      <figcaption>Build inward steadiness, then give each outward capability a loving purpose. Return to the person affected and learn whether it helped.</figcaption>
    </figure>
    </div>
    <h3>Form the reactor · Centre, return, refine</h3>
    <p>Choose a concern small enough to name. Hold it at the centre in prayer: <em>Thy will be done.</em> The <a href="#internalark">Internal Ark</a> is the shelter you make within yourself for a life you might otherwise pass by. The <a href="#toruslesson">Ark-to-Arc teaching</a> pictures love moving out toward that life and returning through what you learn. The spiritual reactor is the name this lesson gives that repeated return. A moment of faith becomes a habit of receiving, acting, listening, and returning to prayer.</p>
    <p>The app’s ambient engines furnish a visual analogy. A flow can carry a great deal of variation, and the thinking engines ask which pattern deserves attention. Here the <a href="#hydrafear">Hydra of Fear</a> supplies the signals. Concern, anger, or apprehension can tell you where to look. Discernment decides which signal points to a need and what response actually serves it.</p>
    <h3>Forge the suit · Give each part a job</h3>
    <dl>
      <dt><strong>The visor · Truthfulness</strong></dt><dd>See what is happening. Hear the person affected before deciding what their experience means.</dd>
      <dt><strong>The chest · The mustard seed</strong></dt><dd>Protect the small act of faith that can survive a hard day. Give it a rhythm of prayer, action, and return.</dd>
      <dt><strong>The joints · Humility</strong></dt><dd>Stay able to turn. The strongest response may need to change when another person tells you what you overlooked.</dd>
      <dt><strong>The shield · Boundaries</strong></dt><dd>Stand beside the threatened person. Keep their safety and freedom at the centre of the response.</dd>
      <dt><strong>The hands · Works of the will</strong></dt><dd>Translate the prayer into something another being can receive. In <a href="#worksofwill">Begin with Bread</a>, the first great wonder is that someone hungry gets fed.</dd>
    </dl>
    <h3>Test the suit in the workshop</h3>
    <p>Try one situation. The sequence adapts the engine’s Choice, Action and Consequence studies to the lesson. Choose a response, imagine carrying it out, then ask whose life it changes and how you could tell.</p>
    <div role="group" aria-label="Choose a workshop situation" style="display:flex;flex-wrap:wrap;gap:.55rem">
      <button type="button" data-arc-case="shelter" aria-pressed="true">Offer shelter</button>
      <button type="button" data-arc-case="boundary" aria-pressed="false">Set a boundary</button>
      <button type="button" data-arc-case="repair" aria-pressed="false">Make repair</button>
    </div>
    <dl aria-live="polite" style="border-left:3px solid #a3c8b7;padding-left:1rem">
      <dt><strong>Sense</strong></dt><dd data-arc-output="sense"></dd>
      <dt><strong>Hold in the Ark</strong></dt><dd data-arc-output="ark"></dd>
      <dt><strong>Act through the Arc</strong></dt><dd data-arc-output="forge"></dd>
      <dt><strong>Read the consequence</strong></dt><dd data-arc-output="return"></dd>
    </dl>
    <h3>The fit of the armour</h3>
    <p>The <a href="#faithworkshop">Faith Workshop</a> asks whether the armour you offer helps another person grow their own strength. Here that becomes the final fitting. Can you carry another person’s pain for a little while and still listen to them? Can you set a boundary without taking away their voice? Can you change course when your help lands differently than intended? The suit fits when strength leaves the other person with more room to live.</p>
    <p><strong>Closing prayer.</strong> Christ, keep the centre of this work in love. Give me clear sight, hands that can help, and joints that can bend when I have misjudged. Let what I make in faith become bread, shelter, or room for another person to grow. Amen.</p>
    <p><a href="#faithworkshop">The Faith Workshop</a> · <a href="#focusstudy">Focused workshop · suit &amp; reactor</a></p>
  </article>`;

  const animation = host.querySelector('[data-arc-animation]');
  const pause = host.querySelector('[data-arc-pause]');
  function toggleMotion() {
    const paused = animation.classList.toggle('paused');
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? 'Resume animation' : 'Pause animation';
  }
  pause.addEventListener('click', toggleMotion);

  const buttons = host.querySelectorAll('[data-arc-case]');
  function showCase(id) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.arcCase === id));
    }
    for (const output of host.querySelectorAll('[data-arc-output]')) {
      output.textContent = cases[id][output.dataset.arcOutput];
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => showCase(button.dataset.arcCase));
  }
  showCase('shelter');
  return () => { pause.removeEventListener('click', toggleMotion); animation.classList.add('paused'); };
}

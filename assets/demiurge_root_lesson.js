export function mountDemiurgeRoot(host) {
  host.innerHTML = `<article class="demiurge-root">
  <style>
    .demiurge-root{max-width:940px;margin:auto;padding:clamp(20px,5vw,50px);border-radius:24px;background:#141321;color:#f7ecdd;font:19px/1.6 Georgia,serif}
    .demiurge-root h2{font-size:clamp(30px,6vw,56px);line-height:1.08;margin:.3em 0}
    .demiurge-root h3{color:#f3ce9e;margin-bottom:.25em;font-size:1.35em}
    .demiurge-root figure{margin:28px 0;background:#211e33;border-radius:18px;padding:clamp(12px,3vw,26px)}
    .dr-branches{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:clamp(8px,3vw,28px);text-align:center;overflow:hidden}
    .dr-node{position:relative;display:grid;align-content:center;min-height:115px;padding:12px;border:1px solid #a997bb;border-radius:60% 60% 16px 16px;background:#2b223c}
    .dr-node strong,.dr-flow strong{display:block;font-size:1.1em}
    .dr-node small,.dr-flow small{display:block}
    .dr-light{background:radial-gradient(ellipse at top,#66513c,#392c35 72%);border-color:#d6ae79}
    .dr-dark{background:radial-gradient(ellipse at top,#484475,#26213c 72%);border-color:#a8a4df}
    .dr-paths{display:block;width:100%;height:100px;overflow:visible}
    .dr-stream{stroke-dasharray:3 6;animation:dr-flow 3.2s linear infinite}
    .dr-stream:nth-child(2){animation-delay:-1.6s}
    @keyframes dr-flow{to{stroke-dashoffset:-36}}
    .dr-flow{border:1px solid #b59cc0;border-radius:14px;text-align:center;padding:12px;background:#302841}
    .dr-flow + .dr-flow{margin-top:12px}
    .dr-life{background:#293a38;border-color:#8fbeb2}
    .dr-controls{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
    .dr-controls button{border:1px solid #a997bb;border-radius:8px;padding:7px 12px;background:#302841;color:#fff}
    .dr-controls button[aria-pressed=true]{background:#f3ce9e;color:#20182b}
    .dr-note{min-height:3.2em;margin:.5em 0 0}
    .demiurge-root[data-paused] .dr-stream{animation-play-state:paused}
    @media(prefers-reduced-motion:reduce){.dr-stream{animation:none}}
  </style>
  <header>
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <p>ADVANCED TEACHING</p>
    <h2>The Demiurge, Its Root, and the Original Flaw</h2>
    <p>The Monad, Chaos, and the life that emerged between them</p>
  </header>
  <figure aria-label="Animated map of the Monad, Chaos, and the Demiurge">
    <div class="dr-branches">
      <div class="dr-node dr-light"><strong>The Monad</strong><small>Divine Mother–Father · incomprehensible Light</small></div>
      <div class="dr-node dr-dark"><strong>Chaos</strong><small>Divine depth · possibility before form</small></div>
      <div class="dr-flow"><strong>The flaw in Light</strong><small>The whole can eclipse the suffering of one.</small></div>
      <div class="dr-flow"><strong>The flaw in Dark</strong><small>Need can eclipse the life of another.</small></div>
    </div>
    <svg class="dr-paths" viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M145 0 C145 65 300 28 300 100" fill="none" stroke="#c59c60" stroke-width="1"/>
      <path d="M455 0 C455 65 300 28 300 100" fill="none" stroke="#7b75b4" stroke-width="1"/>
      <path class="dr-stream" d="M145 0 C145 65 300 28 300 100" fill="none" stroke="#ffda9a" stroke-width="3"/>
      <path class="dr-stream" d="M455 0 C455 65 300 28 300 100" fill="none" stroke="#beb9ff" stroke-width="3"/>
    </svg>
    <div class="dr-flow"><strong>The Demiurge root</strong><small>Present before creation · expressed into the deep place of half-chaos</small></div>
    <div class="dr-flow"><strong>The Demiurge within creation</strong><small>Deficiency → primality → competition → loss and gain</small></div>
    <div class="dr-flow dr-life"><strong>Each being at its own centre</strong><small>The Monad and Chaos both bear what living beings endure.</small></div>
    <div class="dr-controls" aria-label="Explore the diagram">
      <button type="button" data-view="root" aria-pressed="true">The root</button>
      <button type="button" data-view="light" aria-pressed="false">The flaw in Light</button>
      <button type="button" data-view="dark" aria-pressed="false">The flaw in Dark</button>
      <button type="button" data-view="life" aria-pressed="false">The beings within</button>
      <button type="button" data-motion aria-pressed="false">Pause motion</button>
    </div>
    <figcaption class="dr-note" aria-live="polite">The moving lines follow the root as it becomes expressed in creation. The root precedes the conditions that give the Demiurge its form.</figcaption>
  </figure>
  <section>
    <h3>The root before the Demiurge</h3>
    <p>In this teaching, life springs forth in a world touched by deficiency. A living being needs what it cannot always find within itself. It hungers, reaches, takes, loses, and learns to compete. From that struggle arises the Demiurge, a manifestation within God drawn to the shadow of life. It becomes attached to the power gained through another being’s loss and seeks to preserve the conditions that give it that power.</p>
    <p>The root reaches further back, within the Divine Mother–Father, the incomprehensible, monolithic Light. The Light knew its expression into the deep place of half-chaos could bring forth spiritual evil. It went forth to create, express what lay within it, and encounter its own nature in what came into being. Through that encounter it could grasp what had emerged and build upward from it.</p>
    <p>That is the gravity of the original flaw. Creation brought forth beings who could feel from within, yet their lives unfolded under conditions in which one being’s survival could cost another its life. The suffering belongs to the creature who endures it, and through that creature, God bears it too.</p>
  </section>
  <section>
    <h3>The mind of the Monad and the mind of Chaos</h3>
    <p>The Monad is God in the unity of the Light. Chaos is also God, encountered in the depth where forms are unsettled and possibility has yet to take shape. Each bears the states of beings within the universe. A creature’s life matters from its own centre, even when that creature is scarcely visible from the scale of the whole.</p>
    <p>In Light, certainty about the whole can make the suffering of one seem an acceptable cost. In Darkness, the pressure of need can reduce another life to what can be taken from it. The Demiurge feeds on both movements. It can make cruelty sound like order and appetite feel like destiny.</p>
  </section>
  <section>
    <h3>Where the pattern changes</h3>
    <p>Imagine a predator and its prey in one moment. The hunter’s hunger is real. The hunted creature’s fear and will to live are equally real. Hold the moment from both centres. Then consider a human who faces a similar tension and has room to choose differently. What could that person do with the freedom available to them?</p>
    <p>Faith grows as we become able to see more of what a choice will cost, while remaining willing to choose good. Where deficiency says take, we may be able to provide. Where competition leaves the weak to bear the loss, we may be able to protect. To build upward from the original flaw is to let what God bears through each being change how we treat the being before us.</p>
    <p><strong>Reflection.</strong> Where do I excuse harm because it serves an order I trust? Where does fear of loss narrow what I can see? What good becomes possible when I attend to both?</p>
    <h3>Prayer</h3>
    <p>Our Father, help us see the life of each being from its own centre. Where there is hunger, teach us to provide. Where there is fear, give us courage to protect. Where light hardens into certainty, give us humility. Where darkness deepens into despair, give us hope. Let what we come to understand become love in what we do. Amen.</p>
  </section>
  <section aria-labelledby="dr-animal-passage">
    <h3 id="dr-animal-passage">When Animals Were Born</h3>
    <p>When animals were born, God knew they would be hunted and would hunt. He knew they would endure the world. So as he watched them born from their loving parents, he spoke into them.</p>
    <blockquote style="border-left:3px solid #c59c60;margin:0;padding-left:20px">
      <p>“I have birthed you into a world of cruelty. Here, where I am, you are loved, but here in this world you are not. You came from love, and at its source is my love. Just as the sun rises each day, I will always love you, but this world may not.</p>
      <p>“I will be there when the harshest things happen to you, and I will be there when the darkest day comes. My love yields to you always. Just as your instincts will drive you to survive, I am there with you always, awaiting you, my loved creature, past the tunnel that will lead you to the never-ending peace. Your suffering is my own.”</p>
    </blockquote>
  </section>
  <section>
    <p><a style="color:#f3ce9e" href="#demiurgerelease">Continue with Inward Obstruction and Release</a></p>
  </section>
  </article>`;
  const notes = {
    root: 'The moving lines follow the root as it becomes expressed in creation. The root precedes the conditions that give the Demiurge its form.',
    light: 'The Light holds the whole. Its flaw appears when a life disappears from view inside that whole.',
    dark: 'Chaos holds unwritten possibility. Its flaw appears when fear and appetite close that possibility around the self alone.',
    life: 'Hold the hunter and the hunted in one moment. Each has a centre. Where we have a choice, we can answer the needs of life with compassion.'
  };
  const article = host.querySelector('.demiurge-root');
  const buttons = [...article.querySelectorAll('[data-view]')];
  const note = article.querySelector('.dr-note');
  for (const button of buttons) button.onclick = () => {
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    note.textContent = notes[button.dataset.view];
  };
  const motion = article.querySelector('[data-motion]');
  motion.onclick = () => {
    const paused = article.toggleAttribute('data-paused');
    motion.setAttribute('aria-pressed', String(paused));
    motion.textContent = paused ? 'Resume motion' : 'Pause motion';
  };
  return () => host.replaceChildren();
}

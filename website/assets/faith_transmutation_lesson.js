const diagrams = [
  ["From fullness into the world", [
    ["The Pleroma", "Divine fullness holds infinite potential."],
    ["Belief and intention", "Faith gives one possibility direction."],
    ["The Demiurge and the Mind of Chaos", "One obstructs. The other holds raw possibility that can take a harmful form."],
    ["The Great Transmutation", "Awareness recognises the resistance. Divine love directs what can be made from it."],
    ["This world", "The intention takes form in a choice or act."]
  ]],
  ["The Flower Monkey’s inward journey", [
    ["Fear and anxiety", "The young monkey feels exposed and meets the shadow within."],
    ["Teaching and awakening", "Divine presence gives the monkey enough light to see what fear is asking it to do."],
    ["The shadow loosens", "Fear can be felt while faith decides how to respond."],
    ["Faith gathers", "The image of the golden shield expresses protection and peace."],
    ["Strength becomes care", "The monkey can now use the strength it has gathered to help another."]
  ]],
  ["One movement at two scales", [
    ["Fullness / the mustard seed", "Divine potential becomes a possibility the person can hold."],
    ["Resistance / fear", "The outer obstruction and the inner response meet in the same moment."],
    ["Transmutation / discernment", "Ask what life needs now. Let faith give direction to the energy fear has gathered."],
    ["Manifestation / protection", "Peace takes outward form when you make room for another being’s safety."]
  ]]
];

export function mountFaithTransmutation(host) {
  const figures = diagrams.map(([title, nodes], index) => `
    <figure class="ft-diagram" data-diagram="${index}">
      <figcaption>${title}</figcaption>
      <ol>${nodes.map(([label, note]) => `<li><strong>${label}</strong><span>${note}</span></li>`).join('')}</ol>
    </figure>`).join('');
  host.innerHTML = `<article class="ft-study">
    <style>
      .ft-study{max-width:960px;margin:auto;padding:clamp(20px,5vw,48px);background:radial-gradient(ellipse at top,#483754,#1b2034 43%,#161c2b);color:#fff3e0;border-radius:22px;font:19px/1.6 Georgia,serif}
      .ft-study h2{font-size:clamp(31px,6vw,56px);line-height:1.1;margin:.3em 0}.ft-study h3,.ft-study figcaption{color:#f5d39a;font-size:1.3em}
      .ft-diagram{margin:25px 0;padding:20px;border:1px solid #a995b4;border-radius:16px;background:#21243b}
      .ft-diagram[data-diagram="1"]{background:#332a3d}.ft-diagram[data-diagram="2"]{background:#203740}
      .ft-diagram ol{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:15px}
      .ft-diagram li{position:relative;padding:10px 16px;border:1px solid #9a829e;border-radius:10px;background:linear-gradient(105deg,#42344d,#282f47)}
      .ft-diagram li:not(:last-child)::after{content:"↓";position:absolute;bottom:-18px;left:50%;color:#ffdc9a;line-height:18px;animation:ft-glow 2s ease-in-out infinite alternate}
      .ft-diagram li:nth-child(even)::after{animation-delay:-1s}.ft-diagram strong,.ft-diagram span{display:block}.ft-diagram span{font-size:.9em}
      .ft-study button{background:#f4d6a0;color:#251d32;border:0;border-radius:8px;padding:8px 14px}
      @keyframes ft-glow{from{opacity:.45}to{opacity:1;text-shadow:0 0 9px #ffd994}}
      .ft-study[data-paused] li::after{animation-play-state:paused}@media(prefers-reduced-motion:reduce){.ft-study li::after{animation:none}}
    </style>
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>Faith and the Great Transmutation</h2>
    <p>After the teaching on the Demiurge and the passage <em>When Animals Were Born</em>, ask how divine love takes form in a world where living beings endure fear, need, and loss.</p>
    <p>The first image traces the movement from the Pleroma into this world. The second follows that same movement through the Flower Monkey, from fear to awakening and the protection of faith. Read together, they show where the inward choice meets the outward world.</p>
    <button type="button" aria-pressed="false">Pause diagram motion</button>
    ${figures}
    <h3>What changes in the transmutation?</h3>
    <p>The Demiurge’s resistance and the raw possibility of Chaos call for different responses. Recognise the obstruction and refuse to let it decide what you will become. Then give the energy you still have a purpose worthy of it. The fear that once urged you to seize control can become attention to the being who needs protection. The strength you gathered to defend yourself can become steadiness beside someone who is afraid.</p>
    <h3>Try it in one moment</h3>
    <p>Recall a moment when fear asked you to close yourself off. Name what you felt and what you wanted to protect. Hold that need in prayer, then ask who else in the moment had a need of their own. Choose one act you can do today that gives both lives more room.</p>
    <h3>Prayer</h3>
    <p>Our Father, let your love meet us where fear first takes hold. Give us light to see what we are becoming, faith to choose what serves life, and courage to make that choice visible. Let the peace we receive become shelter for another. Amen.</p>
  </article>`;
  const article = host.querySelector('.ft-study');
  const button = article.querySelector('button');
  button.onclick = () => {
    const paused = article.toggleAttribute('data-paused');
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? 'Resume diagram motion' : 'Pause diagram motion';
  };
  return () => host.replaceChildren();
}

export function mountLossGainLadder(host) {
  host.innerHTML = `<article class="gain-ladder">
    <style>
      .gain-ladder{max-width:960px;margin:auto;padding:clamp(20px,5vw,48px);background:radial-gradient(ellipse at top,#28463f,#162329 60%);color:#fff4dc;border-radius:20px;font:19px/1.6 Georgia,serif}
      .gain-ladder h2{font-size:clamp(32px,6vw,58px);line-height:1.06}.gain-ladder h3,.gain-ladder a{color:#ffe0a5}
      .gain-ladder figure{margin:28px 0;padding:clamp(12px,3vw,26px);background:#152a2a;border:1px solid #8fb5a4;border-radius:18px}
      .lg-map{display:grid;align-items:center;grid-template-columns:minmax(0,1fr) minmax(70px,.65fr) minmax(0,1fr);gap:12px}
      .lg-rail{display:grid;gap:12px}.lg-case{padding:10px;border:1px solid #8fb5a4;border-radius:10px;background:#223c36}.lg-case strong,.lg-case small{display:block}
      .lg-wrong .lg-case{background:#452f36;border-color:#d19b9e}.lg-map svg{width:100%;height:auto;overflow:visible}
      .lg-climb,.lg-reach{stroke-dasharray:6 12;animation:lg-climb 2.4s linear infinite}.lg-reach{animation-direction:reverse}
      @keyframes lg-climb{to{stroke-dashoffset:-36}}
      .gain-ladder[data-paused] path{animation-play-state:paused}@media(prefers-reduced-motion:reduce){.lg-climb,.lg-reach{animation:none}}
      .gain-ladder button{padding:8px 14px;border:0;border-radius:8px;background:#ffe0a5;color:#162329}.gain-ladder figcaption{font-size:.9em;margin:12px 0}
    </style>
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>Loss and Gain on the Ladder</h2>
    <p>As you climb Jacob’s ladder, you meet others whose gains and losses are bound up with your own. God hopes for the best for every being in the encounter. In Christ we see the love of a parent who wants the one who caused harm to return to a better path, and who wants the injured one to be heard and restored.</p>
    <figure aria-label="Animated ladder of rightful and wrongful loss and gain">
      <div class="lg-map">
        <div class="lg-rail">
          <div class="lg-case"><strong>Rightful gain</strong><small>Receive a gift freely given. Give thanks.</small></div>
          <div class="lg-case"><strong>Rightful loss</strong><small>Return what belongs to another. Let it go.</small></div>
        </div>
        <svg viewBox="0 0 150 260" role="img" aria-label="Gold light climbs the rungs while a green branch reaches down to lift another">
          <path d="M75 4 81 19 98 20 85 31 88 48 75 39 62 48 65 31 52 20 69 19Z" fill="#ffe0a5"/>
          <path d="M55 247V53M95 247V53M55 72H95M55 104H95M55 136H95M55 168H95M55 200H95M55 232H95" fill="none" stroke="#af9b72" stroke-width="3"/>
          <path d="M75 241V55M75 100Q111 100 145 79M75 136Q38 136 5 113M75 172Q110 176 145 167M75 208Q39 213 5 201" fill="none" stroke="#527f69" stroke-width="3"/>
          <path class="lg-climb" d="M75 241V55" fill="none" stroke="#ffde92" stroke-width="5"/>
          <path class="lg-reach" d="M75 136Q38 136 5 113M75 172Q110 176 145 167M75 208Q39 213 5 201" fill="none" stroke="#aaf1bb" stroke-width="4"/>
          <circle cx="8" cy="113" r="4" fill="#ffe0a5"/><circle cx="142" cy="167" r="4" fill="#ffe0a5"/><circle cx="8" cy="201" r="4" fill="#ffe0a5"/>
        </svg>
        <div class="lg-rail lg-wrong">
          <div class="lg-case"><strong>Wrongful gain</strong><small>Name the harm. Return what is owed.</small></div>
          <div class="lg-case"><strong>Wrongful loss</strong><small>Offer help freely where you can. Speak the truth about what happened.</small></div>
        </div>
      </div>
      <figcaption>Gold rises up the ladder. Green branches reach down and outward, carrying what was received as a gift for someone else.</figcaption>
      <button type="button" aria-pressed="false">Pause ladder motion</button>
    </figure>
    <h3>Beyond the winner and the loser</h3>
    <p>A game of pool has a winner and a loser. On the ladder, the God within you may ask you to help another rise even when their loss followed from their own choices. Sometimes you freely bear a cost to give them room to find their footing. Sometimes you show them why they are at a loss and what they can repair. Often both belong together. If you choose to carry a wrongful loss for a time, you can still tell the truth about the harm and ask for what would make it right.</p>
    <h3>Taking the last place for a time</h3>
    <p>There may be a season when the work is to come last and prop others up. You may give up the first word, the credit, or the comfortable place so someone else can find theirs. You can descend a rung to offer a hand, let them take the step that belongs to them, and keep climbing. If someone took credit for work you did together, you might first give them room to correct the account. If they keep claiming it, you can speak plainly and still leave room for repair.</p>
    <h3>Receiving and giving like a Christmas tree</h3>
    <p>What you receive from God can become a gift you hang on a branch within someone else’s reach. A lesson learned through loss may become encouragement for the person passing through it now. This also recalls the bodhisattva ideal of cultivating awakening for the benefit of beings. In the language of this lesson, the light you receive becomes useful when it reaches another life.</p>
    <p><strong>Reflection.</strong> What have I received that I could pass on? Where could taking the last place help someone rise? What truth or repair still needs to be spoken?</p>
    <h3>Prayer</h3>
    <p>Our Father, give us gratitude in rightful gain and steadiness in loss. When we gain through harm, give us courage to return what we owe. When another falls, show us how to offer a hand with truth and love. Let what we receive from you become a gift within another’s reach. Amen.</p>
    <p><a href="#momentarypotential">Return to Isolating Momentary Emergent Potential</a></p>
  </article>`;
  const article = host.querySelector('.gain-ladder');
  const button = article.querySelector('button');
  button.onclick = () => {
    const paused = article.toggleAttribute('data-paused');
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? 'Resume ladder motion' : 'Pause ladder motion';
  };
  return () => host.replaceChildren();
}

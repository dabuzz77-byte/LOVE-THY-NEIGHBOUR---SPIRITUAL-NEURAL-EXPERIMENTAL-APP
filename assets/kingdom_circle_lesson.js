import { mountAuthorsBokken } from "./authors_bokken.js?v=1";

export function mountKingdomCircle(host) {
  host.innerHTML = `<article class="panel pad kingdom-circle-lesson" style="max-width:940px;margin:auto;line-height:1.75">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>Unlocking the Kingdom of Heaven · Circle Walking</h2>
    <p>Bring one concern for the world into prayer with Christ in mind. Walk around it as a Bagua practitioner, meet it with the restraint of the Bushido teaching, and let the still point show you how to respond. In the author’s reading, Taoist <em>wu wei</em> gives the stop its ease, Buddhist compassion gives the encounter its patience, and Christ gives the practice its direction.</p>

<style>
.kingdom-circle-lesson .kc-visuals{color:#f3ebdc}
.kc-visuals figure{margin:1.5rem 0}
.kc-visuals figure img{filter:none}
.kc-art-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:1rem}
.kc-art-pair figure{margin:0;overflow:hidden;background:#17242a;border:1px solid #665d4b;border-radius:.75rem}
.kc-art-pair img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:cover}
.kc-art-pair figcaption{padding:.65rem .9rem}
.kc-map{border-radius:.8rem;overflow:hidden;background:#111e24;border:1px solid #665d4b;padding:clamp(.85rem,3vw,1.7rem)}
.kc-map svg{display:block;width:100%;height:auto;max-height:28rem}
.kc-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.7rem;padding:0;list-style:none}
.kc-steps li{border-top:1px solid #9d8360;padding:.5rem .15rem}
.kc-steps strong{display:block;color:#f5d9a6}
.kc-visuals .kc-map .kingdom-motion{margin-right:.7rem;background:#23353c;color:#fff}
.kc-map figcaption,.kc-map [role=status]{color:#dfd5c4}
</style>
<section class="kc-visuals" aria-label="Circle walking artwork and animated prayer diagram">
  <div class="kc-art-pair">
    <figure><img src="./assets/circle-walking-sanctuary.webp" alt="A robed practitioner carrying a wooden bokken low while walking around a cross in a stone chapel"><figcaption>Carry the wooden bokken at rest as you walk with Christ at the centre.</figcaption></figure>
    <figure><img src="./assets/circle-walking-stillness.webp" alt="A practitioner kneeling before a cross at dawn with a wooden bokken resting across his lap"><figcaption>Let the wooden bokken rest as you turn inward in prayer.</figcaption></figure>
  </div>
  <figure class="kc-map">
    <svg viewBox="0 0 680 410" role="img" aria-labelledby="kc-map-title kc-map-desc">
      <title id="kc-map-title">Circle walking and the Heaven–Earth line</title>
      <desc id="kc-map-desc">A point of light follows an oval around a cross, stops on the circuit, and a separate line descends and returns between Heaven and Earth.</desc>
      <defs><radialGradient id="kc-altar-light"><stop stop-color="#f2c27e" stop-opacity=".34"/><stop offset="1" stop-color="#f2c27e" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="340" cy="212" rx="300" ry="175" fill="url(#kc-altar-light)"/>
      <ellipse cx="340" cy="222" rx="244" ry="103" fill="none" stroke="#82745e" stroke-width="1"/>
      <path data-kc-orbit d="M 584 222 A 244 103 0 1 1 96 222 A 244 103 0 1 1 584 222" fill="none" stroke="#dbc093" stroke-opacity=".76" stroke-width="2"/>
      <path d="M340 136v135m-44-89h88" fill="none" stroke="#f9e6c1" stroke-width="7" stroke-linecap="round"/>
      <g transform="translate(211 222)" role="img" aria-label="Yin and yang beside the cross"><circle r="22" fill="#f5e3c5"/><path d="M0-22a22 22 0 0 1 0 44 11 11 0 0 1 0-22 11 11 0 0 0 0-22Z" fill="#22333b"/><circle cy="-11" r="3.4" fill="#22333b"/><circle cy="11" r="3.4" fill="#f5e3c5"/><circle r="22" fill="none" stroke="#d1b583"/><text y="42" fill="#f2e6cf" font-family="Georgia,serif" font-size="14" text-anchor="middle">Yin and yang</text></g><path d="M584 126v192" fill="none" stroke="#a39480" stroke-width="1" stroke-dasharray="3 7"/>
      <path data-kc-axis d="M584 126v192" fill="none" stroke="#fff1d0" stroke-width="3" stroke-linecap="round" opacity="0"/>
      <circle data-kc-halo cx="584" cy="222" r="17" fill="#ffe4aa" opacity=".16"/>
      <circle data-kc-light cx="584" cy="222" r="5" fill="#fff4d5"/>
      <g fill="#f2e6cf" font-family="Georgia,serif" font-size="20" text-anchor="middle">
        <text x="584" y="108">Heaven</text><text x="584" y="346">Earth</text><text x="340" y="303">Christ at the centre</text>
      </g>
    </svg>
    <figcaption>The moving light marks the walk. The yin and yang beside the cross recalls the balance of movement and stillness in the Bagua practice. It stops on the circle while the separate line traces the prayer down to the need on Earth and back up to Heaven.</figcaption>
    <ol class="kc-steps">
      <li><strong>Name the concern</strong>What is fear asking you to notice or protect?</li>
      <li><strong>Walk the circle</strong>See the concern from several sides.</li>
      <li><strong>Stop and face inward</strong>Let the moment of stillness arrive.</li>
      <li><strong>Pray down and back</strong>See the need and entrust it to Christ.</li>
      <li><strong>Return in love</strong>Take one practical act of care.</li>
    </ol>
    <button type="button" class="kingdom-motion">Play animation</button><span role="status" data-kc-status>Still view</span>
  </figure>
<figure class="kc-map" aria-labelledby="kc-places-title">
<h3 id="kc-places-title">The Bagua circle · here and far away</h3>
<svg viewBox="0 0 680 432" role="img" aria-label="Eight named Bagua trigrams surrounding Christ and the local walking circle, with a dotted outer boundary for distant places held in prayer">
<ellipse cx="340" cy="209" rx="280" ry="193" fill="#152934" stroke="#8eaaae" stroke-dasharray="4 7"/>
<circle cx="340" cy="208" r="144" fill="none" stroke="#a48962"/>
<circle cx="340" cy="208" r="85" fill="#1f3137" stroke="#e4c494" stroke-width="2"/>
<path d="M340 158v74m-25-48h50" fill="none" stroke="#fff0cf" stroke-width="6" stroke-linecap="round"/>
<g fill="#f2e4ca" font-family="Georgia,serif" text-anchor="middle">
<text x="340" y="256" font-size="16">Your circle here</text>
<text x="123" y="179" font-size="16">Across the sea</text><text x="557" y="179" font-size="16">A town far away</text>
<text x="124" y="260" font-size="16">A known home</text><text x="556" y="260" font-size="16">An unseen life</text>
<text x="340" y="391" font-size="17">The non-local world · distant places held in prayer</text>
</g><g transform="translate(340 64)"><circle r="31" fill="#20343d" stroke="#c6ab7e"/><path d="M-13 -14h26M-13 -7h26M-13 0h26" stroke="#f4deba" stroke-width="3"/><text y="16" fill="#f4e4c8" font-size="13" text-anchor="middle">Heaven</text></g><g transform="translate(441.82337649086287 106.17662350913716)"><circle r="31" fill="#20343d" stroke="#c6ab7e"/><path d="M-13 -14h9m8 0h9M-13 -7h26M-13 0h26" stroke="#f4deba" stroke-width="3"/><text y="16" fill="#f4e4c8" font-size="13" text-anchor="middle">Lake</text></g><g transform="translate(484 208)"><circle r="31" fill="#20343d" stroke="#c6ab7e"/><path d="M-13 -14h26M-13 -7h9m8 0h9M-13 0h26" stroke="#f4deba" stroke-width="3"/><text y="16" fill="#f4e4c8" font-size="13" text-anchor="middle">Fire</text></g><g transform="translate(441.82337649086287 309.82337649086287)"><circle r="31" fill="#20343d" stroke="#c6ab7e"/><path d="M-13 -14h9m8 0h9M-13 -7h9m8 0h9M-13 0h26" stroke="#f4deba" stroke-width="3"/><text y="16" fill="#f4e4c8" font-size="13" text-anchor="middle">Thunder</text></g><g transform="translate(340 352)"><circle r="31" fill="#20343d" stroke="#c6ab7e"/><path d="M-13 -14h26M-13 -7h26M-13 0h9m8 0h9" stroke="#f4deba" stroke-width="3"/><text y="16" fill="#f4e4c8" font-size="13" text-anchor="middle">Wind</text></g><g transform="translate(238.17662350913716 309.82337649086287)"><circle r="31" fill="#20343d" stroke="#c6ab7e"/><path d="M-13 -14h9m8 0h9M-13 -7h26M-13 0h9m8 0h9" stroke="#f4deba" stroke-width="3"/><text y="16" fill="#f4e4c8" font-size="13" text-anchor="middle">Water</text></g><g transform="translate(196 208.00000000000003)"><circle r="31" fill="#20343d" stroke="#c6ab7e"/><path d="M-13 -14h26M-13 -7h9m8 0h9M-13 0h9m8 0h9" stroke="#f4deba" stroke-width="3"/><text y="16" fill="#f4e4c8" font-size="13" text-anchor="middle">Mountain</text></g><g transform="translate(238.17662350913713 106.17662350913716)"><circle r="31" fill="#20343d" stroke="#c6ab7e"/><path d="M-13 -14h9m8 0h9M-13 -7h9m8 0h9M-13 0h9m8 0h9" stroke="#f4deba" stroke-width="3"/><text y="16" fill="#f4e4c8" font-size="13" text-anchor="middle">Earth</text></g></svg>
<figcaption>Start with where you actually stand. Use the eight stations as different ways of noticing one concern. Bring a particular place or life to mind, near or distant, and ask what can be entrusted to Christ and what act of care you can carry out. The place labels are examples for prayer. They are not geographic assignments for the trigrams.</figcaption>
</figure>
  <p><strong>Where the cycle of pain can turn.</strong> Notice the pain borne, hear the grievance, face the truth, and begin repair.</p>
</section>    <div data-authors-bokken></div>
    <h3>Walkthrough</h3>
    <ol>
      <li><strong>Name one concern.</strong> The <a href="#hydrafear">Hydra of Fear</a> is a map of what rises around it. Name one head, such as urgency, anger or dread. Ask whose life it alerts you to and what you still need to understand.</li>
      <li><strong>Walk the circle.</strong> Follow the <a href="#discipline">Bushido and Bagua practice</a> around a clear circle at an easy pace. The physical <a href="#ritualbokken">ritual bokken</a> serves as a ceremonial object, unpowered and at rest, clear of people and bodies. Let your concern stay in view as you observe it from different sides.</li>
      <li><strong>Stop when the moment comes.</strong> There is no required lap count. In the spirit of <em>wu wei</em>, let the stop arrive naturally. Stay on the circle and face its centre. With the bokken, trace a straight vertical line in the air from Heaven to Earth, then draw it upward along the same path. Downward, ask where the need is and how it meets what you sense locally. Upward, return that concern and your intention to Christ. The distant focus of the prayer is what the author calls the non-local field.</li>
      <li><strong>Turn the line inward.</strong> In the author’s account, “soft seppuku” involves actual contact between his wooden bokken and his body. He describes this contact, and the firmness and pain he has sometimes experienced, in connection with what he calls releasing blockages and opening to the faith light of Heaven with Christ in mind. The exercise illustrated here adapts that inward turn into a contact-free practice. Stand, kneel, sit, or lie down without guilt. If discomfort is already present, acknowledge it honestly and offer it in prayer. Firmness can mean staying present, naming what hurts, and giving yourself permission to change posture or pause. The prayer asks Christ to meet you where you are.</li>
      <li><strong>Let the Kingdom take form.</strong> Ask, “Christ, what is mine to do?” Choose one act that gives another being room to live or grow. It might be providing a meal, listening closely, or keeping a promise. The inward opening has a practical fruit when the person you held in prayer receives care.</li>
    </ol>
    <h3>Read the companion diagrams</h3>
    <p>Use the Hydra to name the concern, the Bagua diagram to read the circle, and the ritual bokken teaching to understand the physical object’s place in the practice.</p>
    <figure><img src="./assets/bushido-bagua-field-practice.svg" alt="Bushido and Bagua diagram showing the circle as a guide for disciplined attention" loading="lazy" style="display:block;width:100%;height:auto"><figcaption>The companion diagram for Bushido and Bagua.</figcaption></figure>
    <h3>When pain calls for pain</h3>
    <p>The body bears costs that are easy to overlook. In the food chain, what feeds one creature can cost another its life. In human encounters, hurt can make us want someone else to feel the same pain. In the author’s language of karma, the circle gives us time to see that impulse and ask what the grievance actually calls for.</p>
    <p>At the centre, hear a grievance when someone voices it. If a grievance comes to mind in prayer about a distant concern, hold it with care and give the person room to speak for themselves. Take the pain seriously, ask what happened, and name the harm clearly. Firmness may mean protecting someone, setting a boundary, or asking the person responsible to answer for what they did.</p>
    <p><strong>Clearing personal karma starts with answering for your own part.</strong> Acknowledge what you did, make the repair you can, and change what you carry into the next encounter. Where you are the one who was hurt, you can relinquish the wish to return pain and still keep a firm boundary. With Christ in mind, let truth determine what you pass on.</p>
    <h3>When love asks for firmness</h3>
    <p><strong>Denying necessary pain and firmness can be evil when it means abandoning someone who needs our courage.</strong> Telling the truth, grieving honestly, or standing beside someone who is being harmed can cost us. In circle walking, the firm step may be to face a truth we would rather avoid, then stay present long enough to answer it with care. Christ’s cross gives this lesson its image of love willing to bear a cost.</p>
    <blockquote><p>“I told you to take up your cross. I’m still allowed to help you carry it.”</p><footer>— Christ, in an imagined moment of gentle humour for this lesson</footer></blockquote>
    <h3>Closing prayer</h3>
    <p>Christ, meet me at the centre. Let me face fear with courage and bring strength to the places that need tenderness. Let thy will come down into the need before me. Receive what I cannot carry, and show me the act of love I can do today. Amen.</p>
  </article>`;

  mountAuthorsBokken(host.querySelector("[data-authors-bokken]"));
  const map = host.querySelector('.kc-map');
  const path = map.querySelector('[data-kc-orbit]');
  const axis = map.querySelector('[data-kc-axis]');
  const light = map.querySelector('[data-kc-light]');
  const halo = map.querySelector('[data-kc-halo]');
  const status = map.querySelector('[data-kc-status]');
  const button = map.querySelector('.kingdom-motion');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 26000;
  let frame;
  let previous;
  let elapsed = 0;
  function render(time) {
    if (previous !== undefined) elapsed += time - previous;
    previous = time;
    const seconds = (elapsed % duration) / 1000;
    const progress = Math.min(seconds / 14, 1);
    const point = path.getPointAtLength(path.getTotalLength() * progress);
    for (const element of [light, halo]) {
      element.setAttribute('cx', point.x);
      element.setAttribute('cy', point.y);
    }
    const fraction = Math.max(0, Math.min(1, (seconds - 16) / 3));
    const returning = Math.max(0, Math.min(1, (seconds - 19) / 3));
    axis.style.opacity = seconds >= 16 ? '1' : '0';
    axis.style.strokeDasharray = '192';
    axis.style.strokeDashoffset = String(192 * (1 - fraction + returning));
    const phase = seconds < 14 ? 'Walk the circle' : seconds < 16 ? 'Face the centre' : seconds < 19 ? 'Pray toward the need' : seconds < 22 ? 'Entrust it to Christ' : 'Return with one act of care';
    if (status.textContent !== phase) status.textContent = phase;
    frame = requestAnimationFrame(render);
  }
  function pause() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    previous = undefined;
  }
  function syncMotion() {
    pause();
    button.disabled = motion.matches;
    button.textContent = 'Play animation';
    status.textContent = motion.matches ? 'Still view · reduced motion is enabled' : 'Still view';
  }
  button.addEventListener('click', () => {
    if (frame !== undefined) {
      pause();
      button.textContent = 'Resume animation';
      status.textContent = 'Paused';
    } else {
      button.textContent = 'Pause animation';
      frame = requestAnimationFrame(render);
    }
  });
  motion.addEventListener('change', syncMotion);
  syncMotion();
  return () => { pause(); motion.removeEventListener('change', syncMotion); };
}


export function mountRoomToThrive(host) {
  host.innerHTML = `<article class="panel pad" style="max-width:880px;margin:auto;line-height:1.75">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <p class="kicker">FAITH &amp; LIFE · CONSCIENCE AND PROTECTION</p>
    <h2>Room to Live and Thrive</h2>
    <p>In David’s reflections on an online debate, one conviction stands out. Jewish people deserve a place to live and thrive, and so do Palestinians. A child’s need for safety is immediate. Their right to grow up carries the same weight whichever family they belong to.</p>
    <h3>The lion stands beside the lamb</h3>
    <p>The lion represents the courage to stand beside someone whom others would threaten. The lamb represents the life that needs shelter, including the frightened person on the other side of a dispute. If a religious argument is used to justify killing or coercing someone for their beliefs, challenge that argument directly. Preserve the dignity and freedom of the person you address.</p>
    <style>
      .thrive-scene { margin: 1.45rem 0 1.8rem; }
      .thrive-window { position: relative; overflow: hidden; isolation: isolate; border-radius: 1rem; border: 1px solid #cbb487; background: #30291f; }
      .thrive-window img { display: block; width: 100%; height: auto; transform-origin: 54% 48%; animation: thrive-breathe 18s ease-in-out infinite alternate; }
      .thrive-sun, .thrive-air { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
      .thrive-sun { background: radial-gradient(ellipse at 76% 17%, #ffdf9c55, transparent 56%); mix-blend-mode: screen; animation: thrive-light 11s ease-in-out infinite alternate; }
      .thrive-air g { animation: thrive-drift 10s ease-in-out infinite; }
      .thrive-air g:nth-child(2) { animation-delay: -4s; animation-duration: 13s; }
      .thrive-scene[data-paused] * { animation-play-state: paused; }
      .thrive-scene figcaption { margin: .65rem 0; }
      @keyframes thrive-breathe { from { transform: scale(1); } to { transform: scale(1.055); } }
      @keyframes thrive-light { from { opacity: .25; } to { opacity: .85; } }
      @keyframes thrive-drift { 0%, 100% { transform: translate(-12px, 20px); opacity: 0; } 35%, 62% { opacity: .7; } 80% { transform: translate(12px, -25px); opacity: 0; } }
      @media (prefers-reduced-motion: reduce) { .thrive-scene:not([data-motion-override]) * { animation-play-state: paused; } }
    </style>
    <figure class="thrive-scene" aria-labelledby="thrive-caption">
      <div class="thrive-window">
        <img src="./assets/room-to-thrive-garden.webp" width="1672" height="941" alt="A lion stands calmly beside a lamb. Beyond them, children play together in a sunny garden." loading="lazy" decoding="async">
        <div class="thrive-sun" aria-hidden="true"></div>
        <svg class="thrive-air" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
          <g fill="#ffebba">
            <circle cx="160" cy="367" r="2"/><circle cx="410" cy="365" r="1.6"/><circle cx="570" cy="342" r="2"/>
            <circle cx="694" cy="369" r="1.8"/><circle cx="820" cy="301" r="2"/><circle cx="920" cy="416" r="1.7"/>
          </g>
          <g fill="#fff4d8">
            <circle cx="262" cy="405" r="1.7"/><circle cx="497" cy="431" r="1.8"/><circle cx="620" cy="390" r="1.5"/>
            <circle cx="740" cy="432" r="2"/><circle cx="882" cy="377" r="1.4"/>
          </g>
        </svg>
      </div>
      <figcaption id="thrive-caption"><strong>Room for every child.</strong> The lion stands beside the lamb. In the garden behind them, children of different families can play, make friends and grow up in safety.</figcaption>
      <button type="button" class="thrive-motion">Pause animation</button>
    </figure>
    <h3>Put down the sword</h3>
    <p>At his arrest, Jesus tells a follower to put away the sword (Matthew 26:52). Read that command alongside the call to love your enemies. Give someone in danger practical help. Seek evidence before assigning responsibility. Hold people accountable for their own conduct. Where anger has become contempt, repentance begins with changing how you speak and what you do next.</p>
    <h3>One prayer, room for every conscience</h3>
    <p>The author turns toward prayer and remembers the Muslim who is afraid, too. Each person must be free to pray, question, change their convictions, or hold none. Before joining an argument, ask whose life your words will protect and whether your words leave that person room to answer freely.</p>
    <h3>Closing prayer</h3>
    <p>Our Father, give every child a place to sleep in peace and room to grow. Give us courage to stand beside the threatened, honesty to face our own wrongdoing, and the strength to lay down revenge. Teach us to love our neighbour when it costs us something. Amen.</p>
    <p><a href="#truthwithoutcruelty">Related lesson · Truth Without Cruelty</a></p>
  </article>`;
  const figure = host.querySelector(".thrive-scene");
  const control = figure.querySelector(".thrive-motion");
  function setPaused(paused) {
    figure.toggleAttribute("data-paused", paused);
    control.textContent = paused ? "Play animation" : "Pause animation";
  }
  setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  control.addEventListener("click", () => {
    figure.setAttribute("data-motion-override", "");
    setPaused(!figure.hasAttribute("data-paused"));
  });
}


export function mountDarkIrony(host) {
  host.innerHTML = `<article class="panel pad" style="max-width:900px;margin:auto;line-height:1.75">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <p class="kicker">FAITH &amp; LIFE · DARK IRONY AND ACCOUNTABILITY</p>
    <h2>God’s Dark Sense of Humour · When Sin Calls Itself Holy</h2>
    <p>In the author’s teaching, dark humour can bring a hard truth to light. Someone may give cruelty a holy name and expect the name to settle the matter. Irony can make the excuse speak long enough for us to hear exactly what it permits. Then comes the turn. We look again at the person whose body and dignity were made to bear the cost.</p>
    <style>
      .irony-art { margin: 1.4rem 0; }
      .irony-art svg { display: block; width: 100%; height: auto; border-radius: 1rem; background: #17262d; }
      .irony-art .irony-veil { transform-box: fill-box; animation: irony-lift 11s ease-in-out infinite; }
      .irony-art .irony-light { animation: irony-glow 7s ease-in-out infinite alternate; }
      .irony-art .irony-cross { transform-box: fill-box; transform-origin: center; animation: irony-help 7s ease-in-out infinite alternate; }
      .irony-art[data-dark-paused] :is(.irony-veil,.irony-light,.irony-cross) { animation-play-state: paused; }
      @keyframes irony-lift { 0%,18% { transform: translateY(0); opacity: 1; } 50%,83% { transform: translateY(-56px); opacity: .16; } 100% { transform: translateY(0); opacity: 1; } }
      @keyframes irony-glow { from { opacity: .42; } to { opacity: .88; } }
      @keyframes irony-help { from { transform: translateY(3px) rotate(-1deg); } to { transform: translateY(-3px) rotate(1deg); } }
    </style>
    <figure class="irony-art">
      <svg viewBox="0 0 720 540" role="img" aria-labelledby="irony-title irony-desc">
        <title id="irony-title">The excuse falls away and Christ helps bear the cross</title>
        <desc id="irony-desc">A gold veil marked Holy lifts to reveal a person who has been hurt. Below, on a road at dawn, Christ puts a hand beneath the wooden cross beside the person carrying it.</desc>
        <defs>
          <linearGradient id="irony-sky" x2="0" y2="1" gradientUnits="objectBoundingBox">
            <stop stop-color="#20313d"/><stop offset="1" stop-color="#725443"/>
          </linearGradient>
          <radialGradient id="irony-dawn"><stop stop-color="#f8d18c" stop-opacity=".82"/><stop offset="1" stop-color="#f8d18c" stop-opacity="0"/></radialGradient>
          <linearGradient id="irony-gilt" x2="1" y2="1">
            <stop stop-color="#5c422c"/><stop offset=".55" stop-color="#dbb77c"/><stop offset="1" stop-color="#674831"/>
          </linearGradient>
        </defs>
        <rect x="15" y="15" width="690" height="510" rx="24" fill="#14272f" stroke="#9f855b"/>
        <path d="M35 261h650" stroke="#9f855b" stroke-opacity=".65"/>
        <g font-family="Georgia,serif" fill="#fff1d5" text-anchor="middle">
          <text x="360" y="50" font-size="25">When the excuse falls away</text>
          <text x="151" y="234" font-size="16">The excuse speaks</text>
          <text x="360" y="234" font-size="16">Irony lifts the veil</text>
          <text x="568" y="234" font-size="16">See who bore the cost</text>
        </g>
        <path d="M246 151h32m-7-5 7 5-7 5M441 151h32m-7-5 7 5-7 5" fill="none" stroke="#c9ab76" stroke-width="2"/>
        <path d="M92 199v-62a59 59 0 1 1 118 0v62Z" fill="#2d383c" stroke="#bd9a62"/>
        <path d="M117 130h68v46h-68z" fill="#503a2f" stroke="#d4ac6d"/>
        <text x="151" y="159" fill="#ffe9be" font-size="20" text-anchor="middle" font-family="Georgia,serif">“Holy”</text>
        <ellipse class="irony-light" cx="360" cy="160" rx="77" ry="61" fill="url(#irony-dawn)"/>
        <g fill="none" stroke="#f0d3a2" stroke-width="2">
          <path d="M302 195v-61a58 58 0 0 1 116 0v61Z"/>
          <path d="M339 185q4-25 22-24 16 1 22 24"/><circle cx="361" cy="148" r="11"/>
        </g>
        <g class="irony-veil">
          <path d="M306 127q54 19 108 0v49q-55 24-108 0Z" fill="url(#irony-gilt)" stroke="#e9d09f"/>
          <text x="360" y="161" fill="#261f1a" font-size="18" text-anchor="middle" font-family="Georgia,serif">“Holy”</text>
        </g>
        <path d="M514 200v-64a54 54 0 0 1 108 0v64Z" fill="#35494a" stroke="#bd9a62"/>
        <circle cx="569" cy="138" r="13" fill="#d1a77d"/>
        <path d="M541 185q7-28 28-28t27 28" fill="#855e50" stroke="#d1a77d" stroke-width="2"/>
        <path d="M559 178q12-10 21-2" fill="none" stroke="#dfb58d" stroke-width="3" stroke-linecap="round"/>
        <path d="M36 506V304q324-24 648 0v202Z" fill="url(#irony-sky)"/>
        <ellipse class="irony-light" cx="495" cy="369" rx="166" ry="113" fill="url(#irony-dawn)"/>
        <path d="M37 460q109-65 211-35 90 22 163-14 141-71 273-9v105H37Z" fill="#58443b"/>
        <path d="M169 506q110-59 249-70 42-4 93-28-71 46-147 98Z" fill="#ab805e" opacity=".55"/>
        <text x="360" y="291" text-anchor="middle" fill="#fff1d5" font-size="24" font-family="Georgia,serif">The hand that helps</text>
        <g class="irony-cross" stroke-linecap="round">
          <path d="M291 332l133 151m-164-91 100-84" stroke="#493127" stroke-width="18"/>
          <path d="M291 332l133 151m-164-91 100-84" stroke="#af8054" stroke-width="12"/>
          <path d="M293 334l129 146m-158-90 93-79" stroke="#dfb584" stroke-width="1.5" opacity=".65"/>
        </g>
        <g stroke-linejoin="round">
          <path d="M245 414q25-16 53-7l31 50-59 18-37-26Z" fill="#344b51" stroke="#91a6a4" stroke-width="2"/>
          <path d="M270 471l-8 26m36-33 14 30" stroke="#c5a181" stroke-width="6" stroke-linecap="round"/>
          <path d="M248 396q-6-15 7-24 14-6 23 8l3 10-8 14-14-1Z" fill="#c99b77"/>
          <path d="M245 390q-3-16 13-22 12-2 19 9l-11 1-9 10Z" fill="#302b29"/>
          <path d="M270 418l24-23 21-5" fill="none" stroke="#c99b77" stroke-width="7" stroke-linecap="round"/>
          <path d="M387 405q20-18 39-4l21 63-35 17-34-15Z" fill="#d4c3a0" stroke="#f0dec0" stroke-width="2"/>
          <path d="M416 413l11 54m-40-23 20 19" fill="none" stroke="#9b7860" stroke-width="2"/>
          <path d="M394 396q-10-11-3-23 8-12 24-7 11 5 12 16l-6 15-15 5Z" fill="#c99b77"/>
          <path d="M391 392q-9-16 1-25 10-9 24-3l10 10-10-1-13 5-4 16 10 4-8 5Z" fill="#513b31"/>
          <path d="M400 416l-23 17-17-15m56 5-14 26-15-12" fill="none" stroke="#c99b77" stroke-width="7" stroke-linecap="round"/>
        </g>
      </svg>
      <figcaption>The first scene makes the turn in the satire visible. The second imagines Christ stepping alongside the person who bears the cross and helping with its weight.</figcaption>
      <button type="button" class="irony-motion">Pause animation</button>
    </figure>
    <h3>Let the excuse reveal itself</h3>
    <blockquote><p>“Yes, yessssss. Call it holy and surely there’s no need to ask who got hurt.”</p><footer>— An example of the author’s exaggerated assent as satire</footer></blockquote>
    <p>The drawn-out agreement is the voice of the excuse. The next sentence has to make the turn unmistakable. <strong>A voice that calls murder holy is doing the devil’s work, however sacred its language sounds.</strong> Ask who was harmed, who authorized the act, and which claim was used to excuse it. People answer for their own choices. A doctrine used to bless harm can be examined just as directly.</p>
    <h3>The cross and the hand that helps</h3>
    <blockquote><p>“I told you to take up your cross. I’m still allowed to help you carry it.”</p><footer>— Christ, in an imagined moment of gentle humour for this lesson</footer></blockquote>
    <p>The joke turns on a familiar evasion. It is easy to praise another person’s endurance when you are leaving them to bear the cost. In the author’s reading, Christ’s line has a sting for the bystander and tenderness for the person who suffers. Sometimes love asks for firmness and for accepting a cost ourselves. Sometimes the firm act is to step in and help carry what another person is already bearing.</p>
    <h3>Take the insight back into the world</h3>
    <ol>
      <li><strong>Name the excuse.</strong> What words made the harm sound righteous?</li>
      <li><strong>Make the turn clear.</strong> If you use irony, give the listener a plain sentence that says what you mean.</li>
      <li><strong>Return to the person who bore the cost.</strong> Ask what protection, truth, accountability, or repair they need. Choose one response that actually helps.</li>
    </ol>
    <p><a href="#kingdomcircle">Previous lesson · Unlocking the Kingdom of Heaven · Circle Walking</a></p>
  </article>`;
  const figure = host.querySelector(".irony-art");
  const button = figure.querySelector(".irony-motion");
  function setPaused(paused) {
    figure.toggleAttribute("data-dark-paused", paused);
    button.textContent = paused ? "Play animation" : "Pause animation";
  }
  setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  button.addEventListener("click", () => setPaused(!figure.hasAttribute("data-dark-paused")));
}


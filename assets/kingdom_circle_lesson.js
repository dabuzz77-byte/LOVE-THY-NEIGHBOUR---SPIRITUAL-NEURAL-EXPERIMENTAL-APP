export function mountKingdomCircle(host) {
  host.innerHTML = `<article class="panel pad kingdom-circle-lesson" style="max-width:940px;margin:auto;line-height:1.75">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>Unlocking the Kingdom of Heaven · Circle Walking</h2>
    <p>Bring one concern for the world into prayer with Christ in mind. Walk around it as a Bagua practitioner, meet it with the restraint of the Bushido teaching, and let the still point show you how to respond. In the author’s reading, Taoist <em>wu wei</em> gives the stop its ease, Buddhist compassion gives the encounter its patience, and Christ gives the practice its direction.</p>
    <style>
      .kingdom-circle-lesson { color:#161616; background:#fff; color-scheme:light; }
      .kingdom-circle-lesson :is(h2,h3,figcaption,blockquote,footer,li,p,strong,em) { color:inherit; }
      .kingdom-circle-lesson a { color:#252525; text-decoration:underline; }
      .kingdom-circle-lesson blockquote { border-color:#767676; background:#eee; }
      .kingdom-circle-lesson button { background:#242424; color:#fff; border:1px solid #666; }
      .kingdom-circle-lesson img { filter:grayscale(1); }
      .kingdom-circle-lesson :focus-visible { outline:2px solid #555; outline-offset:3px; }
      .kingdom-performance { margin:1.5rem 0; }
      .kingdom-sequence .kc-trace { animation: kc-flow 9s linear infinite; }
      .kingdom-sequence .kc-centre { transform-box: fill-box; transform-origin: center; animation: kc-breathe 5s ease-in-out infinite alternate; }
      .kingdom-sequence[data-paused] .kc-trace, .kingdom-sequence[data-paused] .kc-centre { animation-play-state: paused; }
      .kc-walker {
        offset-path: path("M 0 0 C 0 31 -51 55 -113 55 C -175 55 -226 31 -226 0 C -226 -31 -175 -55 -113 -55 C -51 -55 0 -31 0 0");
        offset-rotate: 0deg; offset-anchor: 0px 0px;
        animation: kc-walk 20s linear infinite;
      }
      .kc-walking-pose { animation: kc-walking-pose 20s step-end infinite; }
      .kc-walking-body { animation:kc-walking-heading 20s step-end infinite; }
      .kc-drawing-pose { animation: kc-drawing-pose 20s step-end infinite; }
      .kc-leg { transform-origin: 0 -31px; animation: kc-step .88s ease-in-out infinite alternate; }
      .kc-leg-back { animation-delay: -.88s; }
      .kc-blade { animation: kc-blade 20s ease-in-out infinite; }
      .kc-arm { animation: kc-arm 20s ease-in-out infinite; }
      .kc-down, .kc-up { stroke-dasharray: 108; animation: kc-down 20s ease-in-out infinite; }
      .kc-up { animation-name: kc-up; }
      .kc-inward { transform-box: fill-box; transform-origin: center; animation: kc-breathe 4s ease-in-out infinite alternate; }
      .kingdom-circle-lesson[data-paused] .kingdom-performance * { animation-play-state: paused; }
      @keyframes kc-walk { 0% { offset-distance:0%; } 60%,100% { offset-distance:100%; } }
      @keyframes kc-walking-pose { 0% { visibility:visible; } 60%,100% { visibility:hidden; } }
      @keyframes kc-walking-heading { 0% { transform:scale(-.76,.76); } 30%,100% { transform:scale(.76); } }
      @keyframes kc-drawing-pose { 0% { visibility:hidden; } 60%,100% { visibility:visible; } }
      @keyframes kc-step { from { transform:rotate(-12deg); } to { transform:rotate(12deg); } }
      @keyframes kc-blade {
        0%,60% { transform:translateY(-9px); } 67% { transform:translateY(-54px); }
        81% { transform:translateY(54px); } 95%,100% { transform:translateY(-54px); }
      }
      @keyframes kc-arm {
        0%,60% { d:path("M -13 -70 Q -28 -44 -42 -9"); }
        67% { d:path("M -13 -70 Q -27 -62 -42 -54"); }
        81% { d:path("M -13 -70 Q -27 24 -42 54"); }
        95%,100% { d:path("M -13 -70 Q -27 -62 -42 -54"); }
      }
      @keyframes kc-down { 0%,67% { stroke-dashoffset:108; opacity:0; } 68% { opacity:1; } 81%,100% { stroke-dashoffset:0; opacity:1; } }
      @keyframes kc-up { 0%,81% { stroke-dashoffset:108; opacity:0; } 82% { opacity:1; } 95%,100% { stroke-dashoffset:0; opacity:1; } }
      @media (prefers-reduced-motion:reduce) {
        .kingdom-circle-lesson[data-paused] .kc-walking-pose { visibility:hidden; animation:none; }
        .kingdom-circle-lesson[data-paused] .kc-drawing-pose { visibility:visible; animation:none; }
        .kingdom-circle-lesson[data-paused] :is(.kc-down,.kc-up) { animation:none; }
      }
      @keyframes kc-flow { to { stroke-dashoffset: -72; } }
      @keyframes kc-breathe { to { transform: scale(1.35); opacity: .36; } }
    </style>
    <figure class="kingdom-sequence" style="margin:1.5rem 0">
      <svg viewBox="0 0 720 775" role="img" aria-labelledby="kingdom-circle-title kingdom-circle-desc" style="display:block;width:100%;height:auto;border-radius:16px;background:#1d1d1d">
        <title id="kingdom-circle-title">Circle walking · The path from concern to care</title>
        <desc id="kingdom-circle-desc">Five stages trace a circuit around Christ at the centre. Name the Hydra of Fear, walk the Bagua circle, stop when ready, pray along the Heaven–Earth line, and return with one act of care. The lower panels show the posture options and the inward prayer.</desc>
        <defs>
          <radialGradient id="kingdom-circle-glow"><stop stop-color="#7d7d7d" stop-opacity=".47"/><stop offset="1" stop-color="#1d1d1d" stop-opacity="0"/></radialGradient>
          <pattern id="kingdom-circle-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#bebebe" stroke-opacity=".08"/></pattern>
          <marker id="kingdom-light-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="m1 1 7 4-7 4" fill="none" stroke="#cccccc" stroke-width="1.6"/></marker>
          <marker id="kingdom-grey-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="m1 1 7 4-7 4" fill="none" stroke="#c6c6c6" stroke-width="1.6"/></marker>
        </defs>
        <rect x="14" y="14" width="692" height="747" rx="22" fill="url(#kingdom-circle-grid)" stroke="#5a5a5a"/>
        <circle cx="360" cy="278" r="232" fill="url(#kingdom-circle-glow)"/>
        <g font-family="system-ui,sans-serif" text-anchor="middle">
          <text x="360" y="48" fill="#f4f4f4" font-size="23" font-weight="700">Unlocking the Kingdom of Heaven</text>
          <text x="360" y="73" fill="#d0d0d0" font-size="15">Bagua circle walking · prayer · care</text>
          <ellipse cx="360" cy="270" rx="291" ry="144" fill="none" stroke="#7d7d7d" stroke-width="2"/>
          <ellipse class="kc-trace" cx="360" cy="270" rx="271" ry="126" fill="none" stroke="#c7c7c7" stroke-width="2" stroke-dasharray="3 9" opacity=".77"/>
          <path d="M95 208Q116 151 225 131M495 131Q592 145 626 207M623 332Q595 385 490 405M226 404Q122 386 91 331" fill="none" stroke="#c6c6c6" stroke-width="2.5" marker-end="url(#kingdom-grey-arrow)"/>
          <path d="M350 134V405" stroke="#cccccc" stroke-width="3" marker-end="url(#kingdom-light-arrow)"/>
          <path class="kc-trace" d="M370 405V134" stroke="#c6c6c6" stroke-width="3" marker-end="url(#kingdom-grey-arrow)"/>
          <text x="360" y="110" fill="#cccccc" font-size="17" font-weight="700">HEAVEN</text>
          <text x="360" y="439" fill="#c6c6c6" font-size="17" font-weight="700">EARTH</text>
          <circle class="kc-centre" cx="360" cy="269" r="51" fill="none" stroke="#bebebe" opacity=".7"/><circle cx="360" cy="269" r="47" fill="#242424" stroke="#bebebe" stroke-width="2"/>
          <path d="M360 241v30m-11-20h22" fill="none" stroke="#cccccc" stroke-width="3"/>
          <text x="360" y="291" fill="#f4f4f4" font-size="13" font-weight="700">CHRIST</text>
          <g fill="#292929" stroke="#949494">
            <rect x="42" y="213" width="236" height="84" rx="13"/><rect x="80" y="315" width="226" height="72" rx="13"/>
            <rect x="442" y="213" width="236" height="84" rx="13"/><rect x="414" y="315" width="226" height="72" rx="13"/>
          </g>
          <g fill="#f4f4f4" font-size="17" font-weight="700">
            <text x="160" y="241">1 · Name the Hydra</text><text x="193" y="343">2 · Walk the circle</text>
            <text x="560" y="241">3 · Stop in stillness</text><text x="527" y="343">5 · Return in love</text>
          </g>
          <g fill="#d0d0d0" font-size="14">
            <text x="160" y="265">What is fear asking me</text><text x="160" y="283">to notice or protect?</text>
            <text x="193" y="365">See the concern from several sides.</text>
            <text x="560" y="265">Let the stop arrive naturally.</text><text x="560" y="283">Keep the bokken at rest.</text>
            <text x="527" y="365">Choose one act of practical care.</text>
          </g>
          <rect x="38" y="464" width="644" height="65" rx="12" fill="#2f2f2f" stroke="#888888"/>
          <text x="360" y="487" fill="#cccccc" font-size="17" font-weight="700">4 · Pray down and back along one axis</text>
          <text x="360" y="511" fill="#f4f4f4" font-size="14">Down · Where is the need?   Up · What can I entrust to God?</text>
          <rect x="38" y="541" width="644" height="62" rx="12" fill="#292929" stroke="#949494"/>
          <text x="360" y="565" fill="#f4f4f4" font-size="16" font-weight="700">Turn inward with Christ in mind</text>
          <text x="360" y="587" fill="#d0d0d0" font-size="14">Stand, sit, kneel, or lie down · Acknowledge what hurts · Pray</text>
          <text x="360" y="640" fill="#f4f4f4" font-size="18" font-weight="700">Where the cycle of pain can turn</text>
          <g fill="#2e2e2e" stroke="#949494">
            <rect x="39" y="660" width="146" height="60" rx="10"/><rect x="205" y="660" width="146" height="60" rx="10"/>
            <rect x="371" y="660" width="146" height="60" rx="10"/><rect x="537" y="660" width="146" height="60" rx="10"/>
          </g>
          <g fill="#f4f4f4" font-size="14" font-weight="700">
            <text x="112" y="684">Pain is borne</text><text x="278" y="684">Grievance is heard</text>
            <text x="444" y="684">Truth is faced</text><text x="610" y="684">Repair begins</text>
          </g>
          <g fill="#d0d0d0" font-size="12">
            <text x="112" y="705">Notice the cost</text><text x="278" y="705">Give it words</text>
            <text x="444" y="705">Own your part</text><text x="610" y="705">Protect, make amends</text>
          </g>
          <path class="kc-trace" d="M112 735H610" fill="none" stroke="#cccccc" stroke-width="2" stroke-dasharray="4 8" marker-end="url(#kingdom-light-arrow)"/>
        </g>
      </svg>
      <figcaption>The circle gives you several views of one concern. The vertical line brings prayer down to the need on Earth and carries what you discover back to God.</figcaption>
      <button type="button" class="kingdom-motion">Pause animations</button>
    </figure>
    <figure class="kingdom-performance">
      <svg viewBox="0 0 720 305" role="img" aria-labelledby="kc-demo-title kc-demo-desc" style="display:block;width:100%;height:auto;border-radius:16px;background:#1d1d1d">
        <title id="kc-demo-title">A practitioner walks the circle and turns inward</title>
        <desc id="kc-demo-desc">At left, a person carries a wooden bokken around the circle, then stops facing the centre. Without stepping inward, the practitioner lowers the bokken tip along a straight line from Heaven to Earth, then raises it along the same line. At right, a kneeling practitioner holds the wooden bokken with its rounded tip pointing inward. A pale pulse marks their inward attention.</desc>
        <rect x="15" y="16" width="340" height="272" rx="18" fill="#292929" stroke="#707070"/>
        <rect x="365" y="16" width="340" height="272" rx="18" fill="#292929" stroke="#707070"/>
        <g fill="#f4f4f4" font-family="system-ui,sans-serif" text-anchor="middle">
          <text x="185" y="50" font-size="19" font-weight="700">Walk · face the centre</text>
          <text x="535" y="50" font-size="19" font-weight="700">Turn inward · stay with Christ</text>
          <text x="185" y="262" font-size="14">From the circle, draw down and back up.</text>
          <text x="535" y="262" font-size="14">Notice what hurts. Bring it into prayer.</text>
        </g>
        <ellipse cx="185" cy="157" rx="119" ry="61" fill="#242424" stroke="#8b8b8b" stroke-width="1"/><ellipse cx="185" cy="157" rx="113" ry="55" fill="#393939" stroke="#b3b3b3" stroke-dasharray="4 7"/><ellipse cx="185" cy="157" rx="25" ry="12" fill="none" stroke="#878787"/>
        <defs>
          <g id="kc-robe" stroke-linecap="round" stroke-linejoin="round">
            <path d="M-7-84Q-13-83-18-74L-19-59-15-50-20-24Q-5-21 1-23L17-22 14-49 16-64Q14-76 6-80L2-84Z" fill="#191919" stroke="#909090" stroke-width=".85"/>
            <path d="M-7-83-1-72 6-80M-1-72 6-59 3-50M-16-50l29 1M-11-45l-5 20M0-44l-3 18m11-18 4 19M-15-71l-1 15" fill="none" stroke="#717171" stroke-width=".9"/>
            <path d="M-6-84l1-7 8-1 1 9-4 4Z" fill="#878787"/>
            <path d="M-9-92q-3-4-2-9 2-8 10-9 8 0 10 7l1 5 3 3-3 1-1 5-4 3-6-2-4-4Z" fill="#b6b6b6" stroke="#b6b6b6" stroke-width=".6"/>
            <path d="M-10-94q-5-8 0-13 4-5 11-4 6 1 8 6-6-3-11-1l-4 5-1 7Z" fill="#141414"/>
            <path d="M5-99l3-.5m-2 9 2-.5" fill="none" stroke="#4d4d4d" stroke-width=".7"/>
          </g>
          <path id="kc-leg-shape" d="M-7-30H4L3-4l10 2q4 3-1 4H-5Z" fill="#202020" stroke="#929292" stroke-width="1"/>
        </defs>
        <circle cx="185" cy="157" r="4" fill="#d7d7d7"/>
        <path class="kc-down" d="M185 103V211" fill="none" stroke="#999" stroke-width="2"/>
        <path class="kc-up" d="M185 211V103" fill="none" stroke="#fff" stroke-width="1.5"/>
        <g transform="translate(298 157)">
          <g class="kc-walker">
            <g class="kc-walking-pose">
              <g class="kc-walking-body">
              <ellipse cy="5" rx="21" ry="4" fill="#101010" opacity=".72"/>
              <g class="kc-leg kc-leg-back"><use href="#kc-leg-shape" x="5"/></g>
              <g class="kc-leg"><use href="#kc-leg-shape" x="-7"/></g>
              <use href="#kc-robe"/>
              <path d="M10-71Q14-58 23-49" fill="none" stroke="#777" stroke-width="10" stroke-linecap="round"/>
              <path d="M22-50Q31-36 41-23" fill="none" stroke="#ddd" stroke-width="3" stroke-linecap="round"/>
              <circle cx="23" cy="-49" r="3" fill="#bcbcbc"/>
              </g>
            </g>
          </g>
          <g class="kc-drawing-pose">
            <ellipse cy="5" rx="22" ry="4" fill="#101010" opacity=".72"/>
            <use href="#kc-leg-shape" x="-10"/><use href="#kc-leg-shape" x="4"/>
            <use href="#kc-robe" transform="scale(-1 1)"/>
            <path class="kc-arm" d="M-13-70Q-27-62-42-54" fill="none" stroke="#828282" stroke-width="9" stroke-linecap="round"/>
            <g class="kc-blade">
              <path d="M-36 0Q-75 2-113 0" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/>
              <path d="M-36 0Q-75 2-113 0" fill="none" stroke="#e0e0e0" stroke-width="2.5" stroke-linecap="round"/>
              <circle cx="-42" r="3.5" fill="#bcbcbc"/>
            </g>
          </g>
        </g>
        <path d="M535 74v153" fill="none" stroke="#aeaeae" stroke-width="2" stroke-dasharray="3 6"/>
        <path d="M535 70v15m-6-9h12" stroke="#cccccc" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="539" cy="219" rx="71" ry="13" fill="#1d1d1d" stroke="#878787"/><ellipse cx="539" cy="219" rx="60" ry="9" fill="none" stroke="#5d5d5d"/>
        <circle class="kc-inward" cx="536" cy="159" r="28" fill="none" stroke="#cccccc" stroke-width="2"/>
        <g stroke-linejoin="round" stroke-linecap="round">
          <path d="M513 138q-15 12-13 34l-10 18-25 21 17 10 41-2q24 3 54-6l-27-12-6-21q4-23-16-39Z" fill="#343434" stroke="#9c9c9c" stroke-width="1.6"/>
          <path d="M514 140q3 12 19 21l12 3m-31-12-11 30-14 15m34-19q-7 25-24 36m42-29 9 18 22 10m-55-7 18 9" fill="none" stroke="#848484" stroke-width="1.6"/>
          <path d="M500 194q4 8 18 10l-13 14-23 2m57-21 15 14" fill="none" stroke="#8f8f8f" stroke-width="1.3"/>
          <path d="M513 140l3-13 9-1 4 15-6 9Z" fill="#767676"/>
          <path d="M511 127q-4-9 1-16 5-7 14-4 6 2 8 9l2 7 4 3-4 2-2 6-6 3-6-3-3-5Z" fill="#9e9e9e" stroke="#c1c1c1" stroke-width="1.1"/>
          <path d="M511 128q-6-5-6-14 1-10 9-14 11-5 21 7l2 6q-8-5-16-1l-6 7-1 9Z" fill="#212121"/>
          <path d="M508 113q7-10 18-9" fill="none" stroke="#606060" stroke-width="1.3"/>
          <path d="M533 121l5 2m-4 9 4-1" fill="none" stroke="#404040" stroke-width="1.2"/>
          <path d="M505 146q-5 11 5 22l14 5 12-11-4-6-12 5-4-11Z" fill="#484848" stroke="#8f8f8f" stroke-width="1.4"/>
          <path d="M521 155Q540 173 565 179L584 181" fill="none" stroke="#858585" stroke-width="12"/>
          <path d="M603 195Q577 185 552 163" fill="none" stroke="#111111" stroke-width="7"/>
          <path d="M601 194Q577 184 552 163" fill="none" stroke="#dddddd" stroke-width="3.5"/>
          <path d="M580 179q5-3 9 2l4 5-4 4-9-5Z" fill="#bcbcbc" stroke="#303030" stroke-width="1"/>
        </g>
        <circle cx="536" cy="159" r="4" fill="#f3f3f3"/>
      </svg>
      <figcaption>The practitioner carries the bokken around the circle, stops on the circle and faces inward. The bokken tip traces one straight line from Heaven to Earth, then returns upward along the same line. In the inward scene, the kneeling practitioner turns the rounded wooden tip toward their body. Stand, sit, kneel, or lie down as your body allows.</figcaption>
    </figure>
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
  const figure = host.querySelector(".kingdom-sequence");
  const control = figure.querySelector(".kingdom-motion");
  function setPaused(paused) {
    figure.toggleAttribute("data-paused", paused);
    figure.closest("article").toggleAttribute("data-paused", paused);
    control.textContent = paused ? "Play animations" : "Pause animations";
  }
  setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  control.addEventListener("click", () => setPaused(!figure.hasAttribute("data-paused")));
}

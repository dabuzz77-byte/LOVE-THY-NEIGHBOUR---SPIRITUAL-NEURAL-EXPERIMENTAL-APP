export function mountAngerForLove(host) {
  host.innerHTML = `<article class="anger-love">
    <style>
      .anger-love{max-width:960px;margin:auto;border-radius:18px;overflow:hidden;background:#f8f1e6;color:#32313a;font:19px/1.65 Georgia,serif}
      .anger-love header,.anger-love section{padding:clamp(20px,4vw,42px)}
      .anger-love header{color:#fff5dd;background:radial-gradient(ellipse at 80% 110%,#884e36,#242237 70%)}
      .anger-love h2{font-size:clamp(36px,7vw,70px);line-height:1.06;margin:.3em 0}
      .anger-love h3{font-size:27px;line-height:1.2;margin:.25em 0}
      .anger-love a{color:#20516b}
      .anger-love ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;list-style:none;padding:0}
      .anger-love li{padding:17px;border:1px solid #ba9779;border-top:4px solid #955139;border-radius:9px;background:#fffaf1}
      .anger-love li strong{display:block;font-size:24px}
      .anger-diagram{margin:0 0 1.4rem}
      .anger-diagram svg{display:block;width:100%;height:auto;border-radius:15px;background:#172236}
      .anger-diagram figcaption{margin-top:.65rem;font-size:.9em}
      .anger-tools{display:flex;flex-wrap:wrap;gap:.5em;margin:.7em 0}
      .anger-tools button{padding:.45em .7em;border:1px solid #9e7855;border-radius:6px;background:#fffaf1!important;color:#32313a!important;cursor:pointer}
      .anger-tools button[aria-pressed="true"]{background:#283b50!important;color:#fff4d9!important}
      .anger-tools button:focus-visible{outline:2px solid #965434;outline-offset:3px}
      .anger-diagram [data-response]{opacity:.28;transition:opacity .55s ease}
      .anger-diagram[data-focus="protection"] [data-response="protection"],
      .anger-diagram[data-focus="truth"] [data-response="truth"],
      .anger-diagram[data-focus="accountability"] [data-response="accountability"]{opacity:1}
      .anger-diagram .ember{transform-box:fill-box;transform-origin:center;animation:anger-ember 3.5s ease-in-out infinite alternate}
      .anger-diagram .current{stroke-dasharray:8 13;animation:anger-current 3s linear infinite}
      .anger-diagram[data-motion="paused"] *{animation-play-state:paused}
      @keyframes anger-ember{to{transform:translateY(-14px);opacity:.35}}
      @keyframes anger-current{to{stroke-dashoffset:-42}}
      @media(prefers-reduced-motion:reduce){.anger-diagram *{animation:none!important;transition:none!important}}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>Anger for the Sake of Love</h2>
      <p>God’s anger can be infinite for the sake of love, because no victim’s suffering ever stops mattering.</p>
    </header>
    <section>
      <figure class="anger-diagram" data-focus="protection">
        <svg viewBox="0 0 960 550" role="img" aria-label="A person sits in a pool of warm light at the centre. Ember currents become a shelter, an open record of testimony, and balanced scales.">
          <defs>
            <radialGradient id="angerNight"><stop stop-color="#35445c"/><stop offset="1" stop-color="#151e32"/></radialGradient>
            <radialGradient id="angerHalo"><stop stop-color="#f7bf79" stop-opacity=".8"/><stop offset="1" stop-color="#d8744b" stop-opacity="0"/></radialGradient>
            <linearGradient id="angerCloak" x2="1" y2="1"><stop stop-color="#94b7b4"/><stop offset="1" stop-color="#395770"/></linearGradient>
            <linearGradient id="angerGold" x2="0" y2="1"><stop stop-color="#fff0c4"/><stop offset="1" stop-color="#e39864"/></linearGradient>
          </defs>
          <rect width="960" height="550" fill="url(#angerNight)"/>
          <g fill="#f2c799">
            ${Array.from({length:60},(_,i)=>`<circle cx="${(i*137.5)%960}" cy="${(i*89.6)%550}" r="${i%9===0?2:1}" opacity="${.17+i%5*.12}"/>`).join('')}
          </g>
          <circle cx="480" cy="293" r="182" fill="url(#angerHalo)"/>
          <g fill="none" stroke="#e8bc86" opacity=".35">
            <ellipse cx="480" cy="390" rx="149" ry="29"/><ellipse cx="480" cy="390" rx="193" ry="42"/>
            <path d="M318 462Q480 482 642 462"/>
          </g>
          <g data-response="protection" fill="none" stroke="#a1e1ce" stroke-width="3" stroke-linecap="round">
            <path class="current" d="M403 302Q351 262 284 280T214 274"/>
            <circle cx="175" cy="265" r="92" fill="#1a3345"/>
            <path d="M118 272Q175 192 232 272M135 261Q175 212 215 261" stroke-width="5"/>
            <path d="M137 264v42h76v-42M162 306v-33h26v33"/>
            <path d="M151 322h48" opacity=".6"/>
            <text x="175" y="383" text-anchor="middle" fill="#e2fff2" stroke="none" font-family="Georgia,serif" font-size="25">Protection</text>
          </g>
          <g data-response="truth" fill="none" stroke="#ffe3a4" stroke-width="3" stroke-linecap="round">
            <path class="current" d="M480 252Q453 231 480 206V159"/>
            <circle cx="480" cy="110" r="78" fill="#26334a"/>
            <path d="M480 98q-20-16-47-8v48q28-8 47 8q21-16 47-8V90q-27-8-47 8v48"/>
            <path d="M445 106l23 4m-23 9 23 4m25-13 23-4m-23 17 23-4"/>
            <path d="M480 53v14m-25-7 7 11m43-11-7 11" stroke-width="2"/>
            <text x="480" y="211" text-anchor="middle" fill="#fff1cb" stroke="none" font-family="Georgia,serif" font-size="25">Truth</text>
          </g>
          <g data-response="accountability" fill="none" stroke="#e1bcec" stroke-width="3" stroke-linecap="round">
            <path class="current" d="M556 302Q609 262 676 280T747 274"/>
            <circle cx="785" cy="265" r="92" fill="#2a2e4c"/>
            <path d="M785 212v96m-30 7h60m-68-83h76m-76 0-21 45h42zm76 0-21 45h42z"/>
            <path d="M725 277q23 25 44 0m32 0q23 25 44 0"/>
            <circle cx="785" cy="213" r="5" fill="#e1bcec"/>
            <text x="785" y="383" text-anchor="middle" fill="#f8e3ff" stroke="none" font-family="Georgia,serif" font-size="25">Accountability</text>
          </g>
          <g class="ember" fill="url(#angerGold)">
            <circle cx="406" cy="289" r="4"/><circle cx="433" cy="243" r="3"/><circle cx="545" cy="261" r="4"/>
            <circle cx="565" cy="311" r="3"/><circle cx="414" cy="350" r="3"/><circle cx="523" cy="226" r="2"/>
          </g>
          <ellipse cx="480" cy="397" rx="79" ry="15" fill="#1e293c" opacity=".9"/>
          <circle cx="480" cy="314" r="78" fill="none" stroke="#ffdfaa" stroke-opacity=".52"/>
          <path d="M426 384Q428 341 456 322Q481 304 508 323Q533 341 537 384Q485 417 426 384Z" fill="url(#angerCloak)" stroke="#dbdbc2" stroke-opacity=".6"/>
          <path d="M438 375Q454 389 480 380Q503 372 521 377M457 343q8 20 26 30" fill="none" stroke="#c8e0cf" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
          <path d="M454 299Q451 276 470 267Q494 258 505 283L502 306Q496 322 480 322Q463 319 457 305Z" fill="#ca9978"/>
          <path d="M453 297Q444 278 459 265Q471 254 490 260Q509 267 508 291Q494 280 486 274Q472 287 453 297Z" fill="#403449"/>
          <path d="M471 301q4 2 7 0m9 0q4 2 7 0" fill="none" stroke="#694b4e" stroke-width="1.6" stroke-linecap="round"/>
          <text x="480" y="463" text-anchor="middle" fill="#fff1cc" font-family="Georgia,serif" font-size="27">The person who suffered</text>
        </svg>
        <div class="anger-tools" role="group" aria-label="Explore the three responses">
          <button type="button" data-choice="protection" aria-pressed="true">Protection</button>
          <button type="button" data-choice="truth" aria-pressed="false">Truth</button>
          <button type="button" data-choice="accountability" aria-pressed="false">Accountability</button>
          <button type="button" data-anger-motion>Pause motion</button>
        </div>
        <figcaption>Anger gains its direction from love for the person at the centre.</figcaption>
      </figure>
      <h3>The life that still matters</h3>
      <p>In this lesson, infinite anger begins with the worth of a single life. God holds the frightened child, the grieving family, and the person whose testimony was ignored in view. Time may pass. Others may move on. What happened still matters, and the person who endured it still deserves care.</p>
      <p>In the Atlas lesson, the weight of creation becomes visible in the lives that bear it. Here the question is what love does once it feels that weight. Anger gives urgency to the work of protecting the person, telling the truth, and making sure responsibility is faced.</p>
      <ol aria-label="How anger becomes action">
        <li><strong>Protection</strong> Take a disclosure seriously. Help the person get to safety, bring in people who can protect them, and reduce the chance that anyone else will face the same harm.</li>
        <li><strong>Truth</strong> Hear the person in their own words. Preserve what can be established, make room for what remains uncertain, and name the harm as clearly as the evidence allows.</li>
        <li><strong>Accountability</strong> Follow responsibility to the people who acted and the institutions that enabled it. Secure consequences through fair processes, repair what can be repaired, and check that the changes actually protect people.</li>
      </ol>
    </section>
    <section>
      <h3>When the first alarm has passed</h3>
      <p>Imagine someone reports harm and is finally taken seriously. Love remains with them after the immediate danger ends. Someone follows up. Someone checks whether the institution did what it promised. Someone helps the person regain choices that were taken from them. This is how anger can become steadfast care.</p>
      <p><strong>Reflect.</strong> Who needs protection now? What truth needs to be heard and established? Who must answer for what happened, and what would show that the response has made someone safer?</p>
      <p><a href="#atlasweight">Atlas and the Weight of the World</a> · <a href="#harmreturns">Where the Harm Returns</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
  </article>`;
  const figure = host.querySelector('.anger-diagram');
  const choices = [...figure.querySelectorAll('[data-choice]')];
  const motion = figure.querySelector('[data-anger-motion]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reduced;
  let visible = false;
  let timer;
  let selected = 0;

  function select(index) {
    selected = index;
    figure.dataset.focus = choices[index].dataset.choice;
    choices.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
  }
  function sync() {
    clearInterval(timer);
    figure.dataset.motion = paused || !visible ? 'paused' : 'playing';
    motion.textContent = paused ? 'Play motion' : 'Pause motion';
    if (!paused && visible) timer = setInterval(() => select((selected + 1) % choices.length), 3800);
  }
  choices.forEach((button, index) => button.addEventListener('click', () => {
    paused = true;
    select(index);
    sync();
  }));
  motion.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {threshold:.2});
  observer.observe(figure.querySelector('svg'));
  sync();
  return () => {
    observer.disconnect();
    clearInterval(timer);
    host.replaceChildren();
  };
}

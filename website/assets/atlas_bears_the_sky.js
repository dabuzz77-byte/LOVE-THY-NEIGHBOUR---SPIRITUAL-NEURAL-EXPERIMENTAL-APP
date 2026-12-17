export function mountAtlasBearsTheSky(host) {
  host.innerHTML = `<article class="atlas-lesson">
    <style>
      .atlas-lesson{max-width:960px;margin:auto;border-radius:18px;overflow:hidden;background:#f5efe2;color:#30333e;font:19px/1.65 Georgia,serif}
      .atlas-lesson header,.atlas-lesson section{padding:clamp(20px,4vw,42px)}
      .atlas-lesson header{color:#fff4d9;background:radial-gradient(ellipse at 80% 110%,#695664,#202b43 72%)}
      .atlas-lesson h2{font-size:clamp(38px,7vw,72px);line-height:1.05;margin:.25em 0}
      .atlas-lesson h3{font-size:27px;line-height:1.2;margin:.2em 0}
      .atlas-lesson a{color:#215569}
      .atlas-lesson dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin:0}
      .atlas-lesson dl div{padding:16px;border:1px solid #ac947b;border-top:3px solid #986b49;border-radius:8px;background:#fffaf0}
      .atlas-lesson dt{font-weight:700}
      .atlas-lesson dd{margin:.3em 0 0}
      .atlas-art{margin:0 0 1.3em}
      .atlas-art svg{display:block;width:100%;height:auto;border-radius:14px;background:#10182c}
      .atlas-art figcaption{margin-top:.55em;font-size:.9em}
      .atlas-controls{display:flex;flex-wrap:wrap;gap:.45em;margin-top:.6em}
      .atlas-controls button{background:#fffaf0;color:#30333e;border:1px solid #927358;border-radius:6px;padding:.45em .75em;cursor:pointer}
      .atlas-controls button[aria-pressed="true"]{background:#263751;color:#fff4d9}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>Atlas and the Weight of the World</h2>
      <p>What does it mean to call God great when a life is under strain?</p>
    </header>
    <section>
      <h3>Look at the shoulders</h3>
      <figure class="atlas-art">
        <svg viewBox="0 0 960 510" role="img" aria-label="Atlas bears a star-filled celestial vault. The view moves inside to a grieving person being held, a whale in dark water, and a young plant finding light.">
          <defs>
            <radialGradient id="atlasSky"><stop stop-color="#374a78"/><stop offset="1" stop-color="#10182c"/></radialGradient>
            <radialGradient id="atlasVault" cx=".35" cy=".27"><stop stop-color="#5a8499"/><stop offset=".65" stop-color="#25365f"/><stop offset="1" stop-color="#191d40"/></radialGradient>
            <linearGradient id="atlasBronze" x2="1" y2="1"><stop stop-color="#f0c088"/><stop offset=".5" stop-color="#a16c50"/><stop offset="1" stop-color="#493746"/></linearGradient>
            <linearGradient id="atlasWater" x2="0" y2="1"><stop stop-color="#62aeb1"/><stop offset="1" stop-color="#101f3a"/></linearGradient>
            <linearGradient id="atlasForest" x2="0" y2="1"><stop stop-color="#435c53"/><stop offset="1" stop-color="#152d29"/></linearGradient>
            <clipPath id="atlasSphere"><circle cx="480" cy="161" r="126"/></clipPath>
          </defs>
          <rect width="960" height="510" fill="url(#atlasSky)"/>
          <g fill="#f5dfb0">
            ${Array.from({length:84},(_,i)=>`<circle cx="${(i*137.51)%960}" cy="${(i*89.63)%405}" r="${i%12===0?1.9:.7}" opacity="${.22+(i%6)*.11}"/>`).join('')}
          </g>
          <g data-atlas-exterior>
            <path d="M0 458Q136 405 249 454Q377 498 494 451Q642 406 754 451Q861 411 960 438V510H0Z" fill="#262737"/>
            <path d="M224 480L294 445L366 456L440 443L503 462L613 444L727 478Z" fill="#48414a" stroke="#91745e"/>
            <circle cx="480" cy="161" r="134" fill="none" stroke="#e9c488" opacity=".52"/>
            <circle cx="480" cy="161" r="126" fill="url(#atlasVault)" stroke="#f1d4a2" stroke-width="2"/>
            <g clip-path="url(#atlasSphere)" fill="none" stroke="#d5b98c" opacity=".55">
              <ellipse cx="480" cy="161" rx="128" ry="38" transform="rotate(-24 480 161)"/>
              <ellipse cx="480" cy="161" rx="57" ry="126" transform="rotate(-24 480 161)"/>
              <path d="M382 122l38-26 30 21 20-38 35 26m-81 115 40-19 30 19 36-34 37 9"/>
            </g>
            <g fill="#fff1c8">
              <circle cx="382" cy="122" r="3"/><circle cx="420" cy="96" r="3"/><circle cx="450" cy="117" r="2.5"/>
              <circle cx="470" cy="79" r="2.5"/><circle cx="505" cy="105" r="3"/><circle cx="424" cy="220" r="3"/>
              <circle cx="464" cy="201" r="2.5"/><circle cx="494" cy="220" r="3"/><circle cx="530" cy="186" r="3"/>
            </g>
            <g fill="url(#atlasBronze)" stroke="#f0bf8d" stroke-opacity=".62" stroke-width="2">
              <path d="M425 316Q402 313 390 291L369 247Q363 235 372 224Q380 222 387 232L416 270L445 293Z"/>
              <path d="M527 317Q555 310 568 284L591 246Q600 232 592 223Q584 221 577 233L546 269L515 294Z"/>
              <path d="M445 286Q467 276 491 283L520 288Q543 309 528 340L506 371Q482 389 445 373Q430 344 427 319Q427 297 445 286Z"/>
              <path d="M490 363Q529 350 558 370Q581 387 562 410L529 446L583 450Q597 459 585 466L501 467Q480 463 491 438L524 397L480 395Z"/>
              <path d="M449 362Q420 374 394 408Q369 435 329 444Q313 450 326 461L405 463Q437 451 459 428L487 385Z"/>
              <path d="M461 296Q452 283 463 270Q476 258 490 268Q502 278 501 292L492 318Q480 325 469 314Z"/>
            </g>
            <path d="M455 368Q475 381 513 365L500 394Q473 404 438 386Z" fill="#51425c"/>
            <path d="M462 274Q475 254 493 268L502 283Q485 274 474 287L463 288Z" fill="#51404a"/>
            <path d="M434 306Q446 291 465 295m36 1q12 0 24 11m-50 14q1 24-12 46m30-45q-2 25-15 44" fill="none" stroke="#653e3d" stroke-width="3" opacity=".8"/>
          </g>
          <g data-atlas-interior opacity="0">
            <rect width="960" height="510" rx="14" fill="#111d32"/>
            <g transform="translate(44 68)">
              <rect width="278" height="369" rx="18" fill="#493b52" stroke="#a88d85"/>
              <circle cx="147" cy="141" r="83" fill="#d5a475" opacity=".8"/>
              <path d="M34 330Q42 210 94 200Q137 203 156 274L158 331Z" fill="#25314a"/>
              <path d="M124 331Q130 230 191 209Q234 215 250 331Z" fill="#354e59"/>
              <ellipse cx="94" cy="184" rx="24" ry="30" fill="#a4705e"/>
              <ellipse cx="183" cy="192" rx="23" ry="29" transform="rotate(-19 183 192)" fill="#be8d6c"/>
              <path d="M79 169Q93 138 113 158L121 179Q105 162 84 180Z" fill="#2d2a3b"/>
              <path d="M163 179Q168 150 192 162Q212 173 207 198Q198 180 179 180Z" fill="#403745"/>
              <path d="M84 230Q121 272 174 248" fill="none" stroke="#bb876c" stroke-width="13" stroke-linecap="round"/>
            </g>
            <g transform="translate(341 68)">
              <rect width="278" height="369" rx="18" fill="url(#atlasWater)" stroke="#8ab6b5"/>
              <path d="M50 0L91 0L227 334L192 334ZM111 0L133 0L267 319L237 319Z" fill="#edecb8" opacity=".2"/>
              <path d="M26 204Q39 171 95 163Q152 157 206 191Q230 205 250 184L242 204L257 223Q232 218 209 208Q150 228 89 222Q46 222 26 204Z" fill="#9ebac4" stroke="#cfdfd9"/>
              <path d="M118 212Q95 259 62 270Q72 243 82 212Z" fill="#698f9e"/>
              <circle cx="55" cy="200" r="3" fill="#253747"/>
              <path d="M41 210Q70 223 111 215" fill="none" stroke="#cfdfd9" opacity=".7"/>
            </g>
            <g transform="translate(638 68)">
              <rect width="278" height="369" rx="18" fill="url(#atlasForest)" stroke="#8fa78c"/>
              <path d="M126 0H181L232 308H73Z" fill="#f7e3a2" opacity=".26"/>
              <path d="M0 275Q48 252 93 292Q137 270 172 290Q232 249 278 270V369H0Z" fill="#293d37"/>
              <path d="M0 308L87 298L122 317L96 350H0ZM159 322L199 295L278 305V369H178Z" fill="#756e60"/>
              <path d="M137 318Q149 272 142 222" fill="none" stroke="#86bc83" stroke-width="5"/>
              <path d="M143 254Q101 250 95 217Q131 215 143 254ZM143 235Q155 195 187 197Q186 228 143 235Z" fill="#a3c988" stroke="#d3dda1"/>
            </g>
            <g fill="#fff3d8" font-family="Georgia,serif" font-size="20" text-anchor="middle">
              <text x="183" y="469">Grief held in company</text><text x="480" y="469">A life in deep water</text><text x="777" y="469">Life reaching for light</text>
            </g>
          </g>
        </svg>
        <div class="atlas-controls" role="group" aria-label="Atlas illustration">
          <button type="button" data-atlas-outer aria-pressed="true">Atlas and the heavens</button>
          <button type="button" data-atlas-inner aria-pressed="false">The beings within</button>
          <button type="button" data-atlas-replay>Replay zoom</button>
        </div>
        <figcaption>The weight appears first on Atlas’s shoulders. Within the heavens, it is felt in each life.</figcaption>
      </figure>
      <p>In Greek myth, Atlas is the Titan who bears the heavens. Imagine the vault above him and the pressure on his shoulders. The author uses that image to ask what it means for God to bear creation. In his understanding of oneness, the weight is felt from within each being, where fear, grief and love are actually experienced.</p>
      <p><a href="https://www.getty.edu/cona/CONAIconographyRecord.aspx?iconid=901001326" target="_blank" rel="noopener">Getty · Atlas supporting the heavens on his shoulders ↗</a></p>
    </section>
    <section>
      <h3>What does greatness name?</h3>
      <p><em>Allāhu akbar</em> is the Arabic declaration commonly rendered “God is the greatest.” The author’s challenge concerns the meaning of greatness in that declaration. For him, a picture of Allah as beyond suffering leaves the decisive question unanswered. Who feels what happens to the beings of this world? His answer is that the God of heaven, hell and earth bears it with them.</p>
      <p><a href="https://en.wikipedia.org/wiki/Takbir" target="_blank" rel="noopener">Takbīr · the phrase and its use ↗</a></p>
      <h3>Christ and the suffering of creation</h3>
      <p>In the author’s reading, Christ’s suffering reaches as far as suffering itself. He connects his critique of a God conceived as untouched by suffering with his reading of the Islamic account of the crucifixion. For him, to see Christ suffer is to see God bearing creation from within. The grieving person and the whale each bring that question back to a particular life.</p>
      <dl>
        <div><dt>The words</dt><dd>What does the speaker mean by divine greatness?</dd></div>
        <div><dt>The weight</dt><dd>Where does that understanding place God when a being suffers?</dd></div>
        <div><dt>The choice</dt><dd>Does the belief move the speaker toward the life that needs care?</dd></div>
      </dl>
    </section>
    <section>
      <h3>When the meaning changes</h3>
      <p>The author distinguishes two ways someone might move between the God they were taught to describe and the God they seek in prayer. One person may be sincerely discovering a different understanding of God, and that discovery can change their relationship to what they inherited. Another may shift definitions to defend a conclusion and leave the suffering itself unanswered. The same words can be spoken in either case. Listen to what the person means, and follow that meaning through to what they are prepared to bear, protect or repair.</p>
      <p><strong>Reflect.</strong> Think of a word you use for God. If you stood beside a being who was afraid or in pain, what would that word ask of you?</p>
      <p><a href="#moteocean">A Mote in the Ocean</a> · <a href="#harmreturns">Where the Harm Returns</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
  </article>`;
  const exterior = host.querySelector('[data-atlas-exterior]');
  const interior = host.querySelector('[data-atlas-interior]');
  const outerButton = host.querySelector('[data-atlas-outer]');
  const innerButton = host.querySelector('[data-atlas-inner]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let transition;

  function show(which, animate = false) {
    if (transition !== undefined) cancelAnimationFrame(transition);
    const inside = which === 'inside';
    outerButton.setAttribute('aria-pressed', String(!inside));
    innerButton.setAttribute('aria-pressed', String(inside));
    function paint(progress) {
      const eased = progress * progress * (3 - 2 * progress);
      const reveal = Math.max(0, (eased - .42) / .58);
      const scale = 1 + eased * 4.7;
      exterior.setAttribute('transform', `translate(480 ${161 + 94 * eased}) scale(${scale}) translate(-480 -161)`);
      exterior.setAttribute('opacity', String(1 - reveal));
      interior.setAttribute('opacity', String(reveal));
    }
    if (!inside || !animate || reduced) {
      paint(inside ? 1 : 0);
      return;
    }
    let began;
    function advance(now) {
      began ??= now;
      const p = Math.min(1, Math.max(0, (now - began - 1400) / 3000));
      paint(p);
      if (p < 1) transition = requestAnimationFrame(advance);
    }
    transition = requestAnimationFrame(advance);
  }
  outerButton.addEventListener('click', () => show('outside'));
  innerButton.addEventListener('click', () => show('inside', true));
  host.querySelector('[data-atlas-replay]').addEventListener('click', () => show('inside', true));
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !reduced) {
      observer.disconnect();
      show('inside', true);
    }
  }, {threshold:.35});
  observer.observe(host.querySelector('.atlas-art svg'));
  return () => {
    observer.disconnect();
    if (transition !== undefined) cancelAnimationFrame(transition);
    host.replaceChildren();
  };
}

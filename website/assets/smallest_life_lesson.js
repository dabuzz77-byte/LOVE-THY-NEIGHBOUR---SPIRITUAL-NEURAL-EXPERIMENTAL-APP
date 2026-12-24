export function mountSmallestLife(host) {
  host.innerHTML = `<article class="panel pad smallest-life" style="max-width:1000px;margin:auto;line-height:1.8">
    <p aria-label="Religious symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <p class="kicker">JACOB’S LADDER · COMPASSION · RESPONSIBILITY</p>
    <h2>The Ladder Must Reach the Smallest Life</h2>
    <p style="font-size:1.2em"><strong>To climb toward God is to become more attentive to those beneath our notice.</strong></p>
    <p>In the author’s understanding of Jacob’s ladder, ascent includes a descent in compassion: toward the frightened animal, the overlooked person, and the smallest creature struggling to live. Height becomes meaningful through what it enables us to shelter.</p>
    <figure style="margin:1.5rem 0">
      <div data-smallest-scene>
        <style>
          .smallest-life .sl-flow{stroke-dasharray:5 16;animation:sl-flow 6s linear infinite}
          .smallest-life .sl-light{animation:sl-light 5s ease-in-out infinite}
          .smallest-life .sl-wing{transform-box:fill-box;transform-origin:60% 75%;animation:sl-wing 4s ease-in-out infinite}
          .smallest-life .sl-leaf{transform-box:fill-box;transform-origin:bottom;animation:sl-leaf 7s ease-in-out infinite}
          .smallest-life .sl-paused *{animation-play-state:paused!important}
          @keyframes sl-flow{to{stroke-dashoffset:-168}}
          @keyframes sl-light{50%{opacity:.5}}
          @keyframes sl-wing{50%{transform:rotate(-7deg)}}
          @keyframes sl-leaf{50%{transform:rotate(3deg)}}
          @media(prefers-reduced-motion:reduce){.smallest-life *{animation:none!important}}
        </style>
        <svg viewBox="0 0 1000 650" role="img" aria-labelledby="sl-title sl-desc" style="width:100%;display:block;border-radius:20px;background:#102631">
          <title id="sl-title">The ladder rises in faith and reaches down in compassion</title>
          <desc id="sl-desc">A luminous ladder reaches toward a radiant sky. A person on the ladder extends a hand toward another person below. Warm light flows downward and outward toward a lamb, a bird, and a small seedling with an insect. Every life remains within the circle of care.</desc>
          <defs>
            <linearGradient id="sl-sky" x2="0" y2="1"><stop stop-color="#607d82"/><stop offset=".6" stop-color="#173c49"/><stop offset="1" stop-color="#102631"/></linearGradient>
            <radialGradient id="sl-sun"><stop stop-color="#fff8d5"/><stop offset=".35" stop-color="#eed7a0" stop-opacity=".7"/><stop offset="1" stop-color="#eed7a0" stop-opacity="0"/></radialGradient>
            <linearGradient id="sl-gold"><stop stop-color="#b59258"/><stop offset=".5" stop-color="#fff0bf"/><stop offset="1" stop-color="#b59258"/></linearGradient>
          </defs>
          <rect width="1000" height="650" rx="20" fill="url(#sl-sky)"/>
          <circle class="sl-light" cx="500" cy="65" r="235" fill="url(#sl-sun)"/>
          <g fill="none" stroke="#e7ddb6" stroke-opacity=".35"><path d="M500 55 110 400M500 55 890 400M500 55 240 570M500 55 760 570"/></g>
          <path d="M0 550Q200 460 390 540T1000 515V650H0" fill="#284d4e"/>
          <path d="M0 605Q220 540 470 605T1000 565V650H0" fill="#193b3e"/>
          <g stroke="url(#sl-gold)" fill="none" stroke-width="8" stroke-linecap="round">
            <path d="M390 510 460 115M520 510 570 115"/>
            <path d="M399 460h128M409 407h125M418 354h123M428 301h120M437 248h118M446 195h116M456 142h113" stroke-width="5"/>
          </g>
          <g stroke="#c8ebe4" fill="#abcfc8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="470" cy="265" r="18"/>
            <path d="m470 286-9 60 37 23-10 39M461 346l-31 43-12 17M469 296l51-34 16-39M467 304l-42 44-52 17" fill="none"/>
            <circle cx="333" cy="414" r="18"/>
            <path d="m333 437-7 61m7-48 40-85m-42 85-38 23m33 25-23 44m23-44 29 39" fill="none"/>
          </g>
          <g fill="none" stroke="#f3d694" stroke-width="3" class="sl-flow"><path d="M590 135Q665 290 842 427M423 174Q280 290 187 459M520 430Q640 490 700 560"/></g>
          <g fill="#e9e6cc" stroke="#bbcbbf" stroke-width="2">
            <ellipse cx="165" cy="495" rx="53" ry="30"/>
            <circle cx="210" cy="480" r="20"/><path d="m202 465-17-11 4 21m35-6 13-8-4 20"/>
            <path d="m132 513-5 36m40-29v29m24-32 9 32" fill="none" stroke-width="7" stroke-linecap="round"/>
            <circle cx="216" cy="477" r="2" fill="#18333c"/>
          </g>
          <g transform="translate(835 440)" fill="#d0dfd3" stroke="#a6c5bd" stroke-width="2">
            <ellipse rx="29" ry="20"/><circle cx="24" cy="-15" r="13"/><path d="m35-17 15 6-15 3" fill="#dfbe7e"/>
            <path class="sl-wing" d="M-20 0Q-55-44-63-31-48 15 7 7"/>
            <path d="m-12 17-5 17m20-17 5 17"/>
          </g>
          <g class="sl-leaf" stroke="#9ac2a1" stroke-width="3" fill="#93b995">
            <path d="M700 578v-52" fill="none"/><path d="M700 551Q667 545 672 525 695 524 700 551M700 538Q725 514 736 524 734 545 700 548"/>
          </g>
          <g fill="#e4c990"><ellipse cx="733" cy="581" rx="7" ry="4"/><circle cx="742" cy="580" r="3"/></g>
          <g fill="#fff3d5" font-family="system-ui,sans-serif" text-anchor="middle">
            <text x="500" y="48" font-size="25" font-weight="700">Receive in faith. Reach in love.</text>
            <text x="180" y="318" font-size="19">The strength to shelter</text>
            <text x="790" y="300" font-size="19">No life beneath our care</text>
            <text x="160" y="592" font-size="17">The frightened animal</text>
            <text x="452" y="575" font-size="17">The overlooked person</text>
            <text x="779" y="617" font-size="17">The smallest life</text>
          </g>
        </svg>
      </div>
      <figcaption>As the ladder rises, compassion reaches outward. Moving light connects the ascent with the lives it can help.</figcaption>
      <button type="button" data-smallest-pause aria-pressed="false">Pause animation</button>
    </figure>
    <h3>The life that cannot explain itself</h3>
    <p>An animal does not need to explain its suffering in our language for that suffering to matter. Its hunger, affection, fear and desire to remain alive deserve our attention. The author sees Christ’s suffering reflected in these vulnerable lives and asks us to meet them with love.</p>
    <h3>Let holiness answer to the life before it</h3>
    <p><strong>No claim of holiness should place its reputation above the suffering of a living being.</strong> Religious authority carries responsibility. When a teaching excuses coercion, exploitation or cruelty, its claims must face the lives affected by it. Sacred language cannot settle that examination in advance.</p>
    <p>This is the moral challenge underlying the author’s criticism of Muhammad and Islamic theology: can an account of God adequately honour the suffering of every person and animal? That question deserves a direct examination of particular teachings, actions and consequences.</p>
    <h3>Speak to the conscience within the person</h3>
    <p>The person defending a teaching also has a conscience. They may possess tenderness, honesty and generosity that lead them to reconsider what they inherited. Address that capacity. Give them room to discover, disagree and change without humiliation.</p>
    <p>There is a dark irony here: someone may speak confidently about divine greatness while overlooking the frightened creature beside them. The smallest life can expose the distance between a grand declaration and the conduct it produces. Let that recognition become an opening for responsibility.</p>
    <h3>From inward struggle to outward care</h3>
    <p>The author’s accounts of inward struggle give this teaching its personal intensity. Readers can reflect on those experiences while making their own judgments. The practical invitation remains clear: bring conviction into acts that protect life.</p>
    <aside style="padding:1rem;border-left:3px solid #c9ad76;background:rgba(135,155,130,.1)"><strong>Practice.</strong> Choose one being you could easily overlook. Ask what they need, what your conduct asks them to endure, and what you can change today. Offer something concrete—food, space, patient attention, protection or repair.</aside>
    <p><strong>Prayer.</strong> Our Father, let our growing faith reach the smallest life. Give us courage to confront cruelty, humility to examine our own conduct, and love that leaves another being safer. Let truth awaken conscience and strength become shelter. Amen.</p>
    <p><a href="#animalkinship">Kinship across species</a> · <a href="#robinscourt">The Robin’s Court</a> · <a href="#lossgainladder">Loss and Gain on the Ladder</a></p>
    <p style="font-size:.88em">Drawn from the author’s comments on <a href="https://www.youtube.com/watch?v=qR4dnwt8YTM" target="_blank" rel="noopener noreferrer">Why I Think the Dajjal Will Use AI</a>.</p>
  </article>`;
  const scene=host.querySelector('[data-smallest-scene]');
  const button=host.querySelector('[data-smallest-pause]');
  function toggle(){const paused=scene.classList.toggle('sl-paused');button.setAttribute('aria-pressed',String(paused));button.textContent=paused?'Resume animation':'Pause animation';}
  button.addEventListener('click',toggle);
  return ()=>{button.removeEventListener('click',toggle);scene.classList.add('sl-paused');};
}

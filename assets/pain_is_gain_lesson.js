export function mountPainIsGain(host) {
  host.innerHTML = `<article class="pain-gain-lesson panel pad">
    <style>
      .pain-gain-lesson {max-width: 860px; margin: auto; line-height: 1.7}
      .pain-gain-lesson figure {margin: 1.5rem 0; padding: 1.25rem; border-radius: 14px; background: #202238; color: #fff1ce}
      .pain-gain-lesson figure {container-type: inline-size}
      .pain-gain-lesson .gain-path {display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.65rem;margin:1rem 0;padding:0;list-style:none}
      .pain-gain-lesson .gain-path li {padding:.45rem;border:1px solid #786d89;border-radius:10px;text-align:center;font-size:.85rem;line-height:1.3;background:#17182b}
      .pain-gain-lesson svg {display:block;width:100%;height:auto;border-radius:6px;overflow:hidden}
      .pain-gain-lesson .gain-path span {display:block;padding:.5rem .1rem .25rem}
      .pain-gain-lesson .gain-path li {animation:gain-stage 20s infinite;animation-delay:var(--delay,0s)}
      .pain-gain-lesson .gain-orbit {transform-origin:60px 48px;animation:gain-orbit 12s linear infinite}
      .pain-gain-lesson .gain-step {animation:gain-step 20s ease-in-out infinite}
      .pain-gain-lesson .gain-shelter {transform-origin:68px 66px;animation:gain-shelter 20s ease-out infinite}
      .pain-gain-lesson [data-paused] *, .pain-gain-lesson [data-paused] li {animation-play-state:paused}
      @keyframes gain-stage {0%,20%{border-color:#ffda89;box-shadow:0 0 13px #ffc56366}24%,100%{border-color:#786d89;box-shadow:none}}
      @keyframes gain-orbit {to{transform:rotate(360deg)}}
      @keyframes gain-step {0%,59%{transform:translateX(0)}76%,100%{transform:translateX(37px)}}
      @keyframes gain-shelter {0%,77%{opacity:.45;transform:scale(.74)}91%,100%{opacity:1;transform:scale(1)}}
      @container (max-width:560px) {.pain-gain-lesson .gain-path {grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media (prefers-reduced-motion:reduce) {.pain-gain-lesson .gain-path *, .pain-gain-lesson .gain-path li {animation:none}}
    </style>
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>Pain Is Gain</h2>
    <p>A weight that once took all your strength can become a weight you lift steadily. Then you meet a new threshold. The work feels more intense because it asks for a strength you are still developing. Faith has a threshold like this too. The mustard seed grows until it reaches some part of life you have never had to meet with your whole heart.</p>
    <h3>When the effort becomes existential</h3>
    <p>At first you may practise faith in prayer or stillness. As it grows, you begin working with spirit and matter directly through your own embodied life. Hunger, fear and the urge to defend yourself can all arise at once. The effort deepens because what is being trained is your very way of being. Can you feel a primal impulse and still choose the good you came to serve?</p>
    <h3>The Flower Monkey recognises its nature</h3>
    <p>In this teaching, the Flower Monkey comes to know faith at the foundations of the stars and planets. Follow that creation forward into Earth, into living bodies, and into the primal struggle to survive. The small creature reaching for food and the human learning to answer fear with love belong to the same story. The Flower Monkey discovers that its own unfolding takes place within the creation it is learning to love.</p>
    <figure data-gain-diagram>
      <figcaption><strong>From the foundations of creation to a choice in the present</strong></figcaption>
      <ol class="gain-path">
        <li><svg viewBox="0 0 120 96" aria-hidden="true">
          <rect width="120" height="96" fill="#221b38"/>
          <g fill="#dbc9fb"><circle cx="13" cy="29" r="1"/><circle cx="31" cy="11" r="1.5"/><circle cx="96" cy="17" r="1"/><circle cx="107" cy="70" r="1.5"/><circle cx="25" cy="76" r="1"/></g>
          <circle cx="60" cy="48" r="34" fill="#be6045" opacity=".23"/><circle cx="60" cy="48" r="25" fill="#e29b59" opacity=".44"/>
          <path d="M60 10v76M22 48h76M36 24l48 48m0-48L36 72" stroke="#ffc379" opacity=".72"/>
          <circle cx="60" cy="48" r="15" fill="#fff0ad"/><circle cx="60" cy="48" r="8" fill="#fff9dc"/>
        </svg><span>Stars ignite</span></li>
        <li style="--delay:4s"><svg viewBox="0 0 120 96" aria-hidden="true">
          <rect width="120" height="96" fill="#161f40"/><circle cx="15" cy="19" r="1" fill="#d4ecff"/><circle cx="104" cy="75" r="1" fill="#d4ecff"/>
          <circle cx="60" cy="48" r="23" fill="#60a5c6"/><path d="M42 36l13-7 10 6 2 8-8 3-4 11-12-7zm25 22 9-6 5 6-7 10-6-2z" fill="#97cf9b"/>
          <circle cx="60" cy="48" r="34" fill="none" stroke="#8bb6d9" opacity=".55"/>
          <g class="gain-orbit"><circle cx="94" cy="48" r="5" fill="#f8db9c"/></g>
        </svg><span>Planets take shape</span></li>
        <li style="--delay:8s"><svg viewBox="0 0 120 96" aria-hidden="true">
          <rect width="120" height="96" fill="#263942"/><circle cx="87" cy="24" r="12" fill="#f2c883"/>
          <path d="M0 62 34 32l30 27 29-20 27 21v36H0z" fill="#526258"/><path d="M0 76q35-12 69 1t51-5v24H0z" fill="#426f76"/>
          <path d="M18 82q9-18 26-18 10 0 16 5l13-9 7 2-9 12-13 3-8 10h-5l3-10-15 1-8 9h-6l4-10z" fill="#ecd49b"/>
          <circle cx="74" cy="65" r="1.4" fill="#333142"/>
        </svg><span>Primal life learns to survive</span></li>
        <li style="--delay:12s"><svg viewBox="0 0 120 96" aria-hidden="true">
          <rect width="120" height="96" fill="#332338"/><path d="M0 80h120M63 16v64" stroke="#e2ac68" stroke-width="2"/><path d="M56 16h14M56 80h14" stroke="#ffe3a3" stroke-width="2"/>
          <path d="M11 69h103" stroke="#f5c888" stroke-dasharray="3 5" opacity=".48"/>
          <g class="gain-step" stroke="#fce1be" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M27 58Q9 56 15 44q4-6 8-1M33 56l13-9m-13 9-13 4m13 1 11 13m-11-13-7 14" fill="none"/>
            <ellipse cx="32" cy="54" rx="8" ry="12" fill="#a57984"/><circle cx="35" cy="35" r="10" fill="#b78a92"/>
            <path d="M42 33q6 6 0 9h-7" fill="#efc5aa"/><circle cx="27" cy="34" r="3" fill="#a57984"/>
          </g>
        </svg><span>The Flower Monkey crosses the threshold</span></li>
        <li style="--delay:16s"><svg viewBox="0 0 120 96" aria-hidden="true">
          <rect width="120" height="96" fill="#34283d"/><path class="gain-shelter" d="M20 74q5-47 47-50 30 1 40 50" fill="none" stroke="#ffdb84" stroke-width="3"/>
          <path d="M23 77h84" stroke="#bc9db1"/>
          <path d="M47 65Q28 65 32 52q3-7 8-2m12 13 22 6m-21-6-3 13h14" fill="none" stroke="#ffe0bf" stroke-width="4" stroke-linecap="round"/>
          <ellipse cx="51" cy="58" rx="9" ry="13" fill="#b98c93"/><circle cx="54" cy="39" r="10" fill="#e4b5aa"/><circle cx="46" cy="39" r="4" fill="#af828b"/>
          <ellipse cx="89" cy="71" rx="9" ry="5" fill="#f4dfbd"/><circle cx="95" cy="66" r="4" fill="#f4dfbd"/><path d="m95 65 3-10m-4 9-1-9" stroke="#f4dfbd" stroke-width="2" stroke-linecap="round"/>
          <path d="M65 25q-6-7-10-2-3 5 10 14 13-9 10-14-4-5-10 2" fill="#ffd58d"/>
        </svg><span>Strength becomes shelter</span></li>
      </ol>
      <p>A star lights the path to living matter. A creature learns to survive. At the threshold, the Flower Monkey uses the strength it has grown to give a frightened animal room to pass.</p>
      <button type="button" data-gain-motion aria-pressed="false">Pause animation</button>
    </figure>
    <h3>The whole ladder is present in a single moment</h3>
    <p>Imagine a Flower Monkey at the edge of a clearing. The last light touches the stones. It is hungry, and something moves in the grass. Its muscles gather before it has a word for fear. That readiness belongs to the long history of living things. Then it sees what moved. A small creature is trying to get away. The same strength that drew the body tight can now hold it still long enough to let that creature pass.</p>
    <p>In the space of that one breath, the whole ladder is present. There is the light of a star, the ground of a planet, the old intelligence of a body that wants to live, and the freedom to make room for another life. This is how the lesson understands working with spirit and matter directly. Faith reaches the place where instinct becomes movement, and the body gives faith something real to do.</p>
    <h3>What grows beyond the threshold</h3>
    <p>Why does the work sometimes feel harder when faith grows? Because more of life is coming within reach of your love. Earlier you might have needed courage to face your own fear. Now you can feel your fear and recognise the fear of the creature in front of you. That is a greater weight to hold. With practice, it can become a greater tenderness too.</p>
    <h3>What the gain looks like</h3>
    <p>Like training, faith needs effort, rest and time to grow. Pain is a signal to pay attention, and injury is a reason to stop and recover. The gain shows in what you can now do with the strength you have grown. You can stay present with someone who is afraid. You can protect a vulnerable being without passing your own pain on to them. You can return to love sooner than you could before.</p>
    <p><strong>Reflection.</strong> Where have you met a threshold? What would one steady act of love look like there today?</p>
    <h3>Prayer at the threshold</h3>
    <p>Father of the stars and of the smallest creature beneath them, let thy will be done in the strength I am learning to carry. Give me my daily bread and teach me to remember the hunger of others. When fear rises in my body, make room in me for a loving choice. Give me rest when I need rest, and let what grows in me become shelter for another life. Amen.</p>
  </article>`;
  const diagram = host.querySelector('[data-gain-diagram]');
  const motion = diagram.querySelector('[data-gain-motion]');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) motion.hidden = true;
  motion.addEventListener('click', () => {
    const paused = diagram.toggleAttribute('data-paused');
    motion.setAttribute('aria-pressed', String(paused));
    motion.textContent = paused ? 'Resume animation' : 'Pause animation';
  });
}

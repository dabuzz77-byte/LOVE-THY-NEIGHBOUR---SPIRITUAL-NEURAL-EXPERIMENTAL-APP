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
      .anger-stage{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.32fr);min-height:clamp(235px,45vw,490px);overflow:hidden;border-radius:15px;background:#142032;color:#fff4de}
      .anger-shot{background-image:var(--anger-images);background-repeat:no-repeat;background-size:200% 200%}
      .anger-portrait{position:relative;min-width:0;background-position:0 0;border-right:1px solid #e2be8480}
      .anger-scenes{position:relative;min-width:0;background:#152030}
      .anger-scenes canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
      .anger-scenes[data-frames="ready"] .anger-shot{opacity:0}
      .anger-shot:not(.anger-portrait){position:absolute;inset:0;opacity:0;transform:scale(1.065);transition:opacity .85s ease,transform 4.8s ease-out}
      .anger-shot[data-response="protection"]{background-position:100% 0}
      .anger-shot[data-response="truth"]{background-position:0 100%}
      .anger-shot[data-response="accountability"]{background-position:100% 100%}
      @supports (height:1cqh){
        .anger-stage{container-type:size;height:clamp(235px,43vw,450px)}
        .anger-shot{background-size:auto 200%}
        .anger-portrait{background-position:calc(50% + 100cqh) 0}
        .anger-shot[data-response="protection"]{background-position:calc(50% - 100cqh) 0}
        .anger-shot[data-response="truth"]{background-position:calc(50% + 100cqh) 100%}
        .anger-shot[data-response="accountability"]{background-position:calc(50% - 100cqh) 100%}
      }
      .anger-diagram[data-focus="protection"] [data-response="protection"],
      .anger-diagram[data-focus="truth"] [data-response="truth"],
      .anger-diagram[data-focus="accountability"] [data-response="accountability"]{opacity:1;transform:scale(1)}
      .anger-shot:after,.anger-scenes:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,#101728ee,transparent 37%)}
      .anger-stage strong{position:absolute;z-index:2;bottom:clamp(8px,2vw,20px);left:clamp(8px,2vw,20px);right:10px;color:#fff4de;font:600 clamp(12px,2.3vw,24px)/1.15 Georgia,serif;text-shadow:0 2px 4px #111}
      .anger-diagram figcaption{margin-top:.65rem;font-size:.9em}
      .anger-tools{display:flex;flex-wrap:wrap;gap:.5em;margin:.7em 0}
      .anger-tools button{padding:.45em .7em;border:1px solid #9e7855;border-radius:6px;background:#fffaf1!important;color:#32313a!important;cursor:pointer}
      .anger-tools button[aria-pressed="true"]{background:#283b50!important;color:#fff4d9!important}
      .anger-tools button:focus-visible{outline:2px solid #965434;outline-offset:3px}
      @media(prefers-reduced-motion:reduce){.anger-diagram *{transition:none!important}}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>Anger for the Sake of Love</h2>
      <p>God’s anger can be infinite for the sake of love, because no victim’s suffering ever stops mattering.</p>
    </header>
    <section>
      <figure class="anger-diagram" data-focus="protection">
        <div class="anger-stage" style="--anger-images:url('${new URL('./anger_response_scenes.webp',import.meta.url).href}')">
          <div class="anger-portrait anger-shot" role="img" aria-label="The person who suffered remains in view throughout."><strong>The person who suffered</strong></div>
          <div class="anger-scenes">
            <div class="anger-shot" data-response="protection" role="img" aria-label="At a refuge doorway, a worker welcomes the woman and offers a blanket."></div>
            <div class="anger-shot" data-response="truth" role="img" aria-label="The woman tells her story to an advocate who listens and takes notes."></div>
            <div class="anger-shot" data-response="accountability" role="img" aria-label="A formal review panel studies evidence and discusses its findings."></div>
            <canvas width="560" height="560" aria-hidden="true" hidden></canvas>
            <strong data-scene-label>Welcomed to safety</strong>
          </div>
        </div>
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
  const scenePanel = figure.querySelector('.anger-scenes');
  const canvas = scenePanel.querySelector('canvas');
  const context = canvas.getContext('2d');
  const sheet = new Image();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reduced;
  let visible = false;
  let frame;
  let last;
  let elapsed = 0;
  let selected = 0;
  let ready = false;
  let painted = -1;
  const sceneLength = 4400;

  function draw() {
    if (!ready) return;
    const column = elapsed < 800 ? 0 : elapsed < 1700 ? 1 : elapsed < 2650 ? 2 : 3;
    const cell = selected * 4 + column;
    if (cell === painted) return;
    painted = cell;
    const tileWidth = sheet.naturalWidth / 4;
    const tileHeight = sheet.naturalHeight / 3;
    const width = Math.min(tileWidth - 4, (tileHeight - 4) * canvas.width / canvas.height);
    const height = Math.min(tileHeight - 4, (tileWidth - 4) * canvas.height / canvas.width);
    context.drawImage(sheet,
      column * tileWidth + (tileWidth - width) / 2,
      selected * tileHeight + (tileHeight - height) / 2,
      width, height, 0, 0, canvas.width, canvas.height);
    canvas.dataset.frame = String(column + 1);
  }

  function select(index) {
    selected = index;
    elapsed = 0;
    figure.dataset.focus = choices[index].dataset.choice;
    figure.querySelector('[data-scene-label]').textContent = [
      'Welcomed to safety', 'Testimony heard and recorded', 'Evidence reviewed and responsibility assessed',
    ][index];
    figure.querySelectorAll('[data-response]').forEach((scene, position) => {
      scene.setAttribute('aria-hidden', String(position !== index));
    });
    choices.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
    draw();
  }
  function tick(now) {
    if (last !== undefined) elapsed += Math.min(80, now - last);
    last = now;
    if (elapsed >= sceneLength) select((selected + 1) % choices.length);
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = undefined;
    figure.dataset.motion = paused || !visible ? 'paused' : 'playing';
    motion.textContent = paused ? 'Play motion' : 'Pause motion';
    if (!paused && visible) frame = requestAnimationFrame(tick);
  }
  choices.forEach((button, index) => button.addEventListener('click', () => {
    paused = reduced;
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
  observer.observe(figure.querySelector('.anger-stage'));
  select(0);
  sync();
  sheet.onload = () => {
    if (!context) return;
    ready = true;
    draw();
    canvas.hidden = false;
    scenePanel.dataset.frames = 'ready';
  };
  sheet.src = new URL('./anger_response_motion.webp', import.meta.url).href;
  return () => {
    sheet.onload = null;
    observer.disconnect();
    cancelAnimationFrame(frame);
    host.replaceChildren();
  };
}

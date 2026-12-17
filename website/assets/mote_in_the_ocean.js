export function mountMoteInTheOcean(host) {
  host.innerHTML = `<article class="mote-lesson">
    <style>
      .mote-lesson{max-width:960px;margin:auto;border-radius:18px;overflow:hidden;background:#f5f0e5;color:#243743;font:19px/1.65 Georgia,serif}
      .mote-lesson header,.mote-lesson section{padding:clamp(20px,4vw,42px)}
      .mote-lesson header{color:#fff6df;background:radial-gradient(ellipse at 35% 0%,#4e898a,#14283d 72%)}
      .mote-lesson h2{font-size:clamp(38px,7vw,72px);line-height:1.05;margin:.25em 0}
      .mote-lesson h3{font-size:27px;line-height:1.2;margin:.2em 0}
      .mote-lesson a{color:#14566b}
      .mote-figure{margin:0 0 1.5rem}
      .mote-figure canvas{display:block;width:100%;height:auto;border-radius:14px;background:#102e3d}
      .mote-figure figcaption{margin-top:.6rem;font-size:16px}
      .mote-controls{display:flex;align-items:center;flex-wrap:wrap;gap:.55rem;margin-top:.65rem}
      .mote-controls button{background:#fffaea;color:#213c43;border:1px solid #927d56;padding:.35em .65em;border-radius:6px;cursor:pointer}
      .mote-controls input{flex:1;min-width:130px;accent-color:#286674}
      .mote-controls output{min-width:8em;font-size:15px}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>A Mote in the Ocean</h2>
      <p>Childlike humility, the suffering of the One, and what our actions ask other beings to bear.</p>
    </header>
    <section>
      <figure class="mote-figure">
        <canvas width="1000" height="560" role="img" aria-label="A wide ocean narrows to a luminous mote. Inside it are three scenes from one life: a baby held close, a child exploring the shore, and an adult holding the hand of an elder."></canvas>
        <div class="mote-controls">
          <button type="button" data-mote-play>Pause</button>
          <button type="button" data-mote-restart>Replay</button>
          <input type="range" min="0" max="1000" value="0" aria-label="Move through the ocean-to-mote animation">
          <output>Open ocean</output>
        </div>
        <figcaption>From the scale of the ocean to the scale of a single life. The scenes inside the mote follow one person from being held to holding someone else.</figcaption>
      </figure>
      <h3>What are you in the ocean?</h3>
      <p>Picture yourself from far above the sea. You become a speck in water that reaches beyond sight. Now come close again. That speck has an entire life within it. So does the whale beneath the surface. Being small in scale and being immeasurably dear can be true in the same moment.</p>
      <p>This is what the author means by becoming a child before God. You become teachable enough to see the whole ocean around you and tender enough to see the whole life inside another being. The lesson asks the same humility of everyone, including the person teaching it.</p>
    </section>
    <section>
      <h3>Who bears what is done?</h3>
      <p>In the author’s understanding of karma, God endures creation from within the beings who live it. An action enters that account through what happens between them. The fear of the one threatened, the suffering of the one injured, and the relief of the one protected each belong to the account. Oneness asks us to attend to every centre of experience involved.</p>
      <p>This is the author’s theological challenge to an understanding of Allah as untouched by the suffering of creation. If divine justice is invoked in someone’s favour, what place does that account give to the being who suffers? In the author’s view, the truth of the action comes into focus through those who bear its effects. The name spoken over it cannot make their experience disappear.</p>
    </section>
    <section>
      <h3>Return to the scale of a child</h3>
      <p>Think of one encounter in which you felt sure that right was on your side. Retell the moment from the point of view of the being who carried the greatest cost. What becomes visible from there? What could you protect, acknowledge, or repair now?</p>
      <p><a href="#harmreturns">Where the Harm Returns</a> · <a href="#internalark">The Internal Ark</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
  </article>`;
  const canvas = host.querySelector('.mote-figure canvas');
  const ctx = canvas.getContext('2d');
  const controls = host.querySelector('.mote-controls');
  if (!ctx) {
    controls.hidden = true;
    return () => host.replaceChildren();
  }
  const play = controls.querySelector('[data-mote-play]');
  const replay = controls.querySelector('[data-mote-restart]');
  const slider = controls.querySelector('input');
  const caption = controls.querySelector('output');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = 18000;
  let elapsed = reduced ? duration : 0;
  let playing = !reduced;
  let visible = false;
  let frame;
  let last;

  const ease = x => {
    const t = Math.min(1, Math.max(0, x));
    return t * t * (3 - 2 * t);
  };
  const glints = Array.from({length: 90}, (_, i) => [
    (i * 137.51) % 1000, 200 + (i * 79.33) % 360, 1 + i % 4,
  ]);
  const ocean = ctx.createLinearGradient(0, 0, 0, 560);
  for (const [at, color] of [[0,'#10273e'],[.25,'#83a7a2'],[.4,'#e2ba88'],[.41,'#487781'],[.71,'#1d505c'],[1,'#071e34']]) {
    ocean.addColorStop(at, color);
  }
  const glow = ctx.createRadialGradient(500, 230, 2, 500, 230, 340);
  glow.addColorStop(0, '#fff4c9ce');
  glow.addColorStop(.23, '#f3ce9275');
  glow.addColorStop(1, '#e7c38900');

  function ellipse(x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLifetimeScene(index, x, y, opacity) {
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.arc(0, 0, 81, 0, Math.PI * 2);
    ctx.clip();
    const light = ctx.createLinearGradient(0, -80, 0, 80);
    light.addColorStop(0, ['#4a5264','#2a6374','#4c5573'][index]);
    light.addColorStop(1, ['#dc9f76','#e4ce94','#c78467'][index]);
    ctx.fillStyle = light;
    ctx.fillRect(-82, -82, 164, 164);
    if (index === 0) {
      ellipse(27,-29,27,27,'#f0c486');
      ellipse(-11,47,45,70,'#2c3c4e');
      ellipse(-18,-29,18,23,'#343747');
      ellipse(-11,-23,13,17,'#a06959');
      ctx.save();
      ctx.translate(15,23);
      ctx.rotate(-.68);
      ellipse(0,0,18,31,'#f0d5a2');
      ellipse(0,-17,11,11,'#bb826b');
      ctx.restore();
      ctx.strokeStyle='#a06959';ctx.lineWidth=9;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-33,17);ctx.quadraticCurveTo(-9,47,30,25);ctx.stroke();
    } else if (index === 1) {
      ellipse(-45,-27,19,19,'#f6d79a');
      ctx.fillStyle='#4c9298';ctx.fillRect(-82,12,164,33);
      ctx.fillStyle='#dac19b';ctx.fillRect(-82,43,164,48);
      ellipse(13,-14,11,12,'#64463e');
      ctx.fillStyle='#913e43';ctx.beginPath();ctx.moveTo(9,-3);ctx.lineTo(-3,39);ctx.lineTo(29,39);ctx.lineTo(22,-2);ctx.fill();
      ctx.strokeStyle='#64463e';ctx.lineWidth=5;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(9,35);ctx.lineTo(6,61);ctx.moveTo(22,35);ctx.lineTo(27,61);ctx.moveTo(8,4);ctx.lineTo(-12,21);ctx.moveTo(22,4);ctx.lineTo(37,19);ctx.stroke();
    } else {
      ellipse(-8,-36,30,30,'#efbc89');
      ellipse(-38,47,28,69,'#364654');
      ellipse(42,54,27,64,'#645366');
      ellipse(-36,-24,15,19,'#7f514c');
      ellipse(40,-13,15,18,'#a97466');
      ellipse(41,-24,16,9,'#e4d1bc');
      ctx.strokeStyle='#c59076';ctx.lineWidth=8;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-25,20);ctx.lineTo(4,39);ctx.lineTo(27,29);ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.strokeStyle='#ffe8b8bb';
    ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x,y,83,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }

  function draw() {
    const t = elapsed / 1000;
    const dive = ease((t - 2.8) / 7);
    const reveal = ease((t - 8.8) / 3.2);
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, 1000, 560);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1000, 560);
    ctx.save();
    ctx.translate(500, 280);
    ctx.scale(1 + dive * .8, 1 + dive * .8);
    ctx.translate(-500, -280);
    for (let i = 0; i < 25; i++) {
      const y = 234 + i * i * .64;
      ctx.strokeStyle = i % 4 ? '#b4ddd435' : '#ffdfaa65';
      ctx.lineWidth = .65 + i * .045;
      ctx.beginPath();
      ctx.moveTo(-50,y);
      for (let x = -50; x <= 1050; x += 15) {
        ctx.lineTo(x, y + Math.sin(x * .02 + t * .9 + i * 1.4) * (.5 + i * .31));
      }
      ctx.stroke();
    }
    for (const [x,y,r] of glints) {
      ellipse(x + Math.sin(t * .6 + y) * 6,y,r * 2.8,.65,'#fff0d252');
    }
    ctx.restore();

    const r = 4 + dive * 253;
    const halo = ctx.createRadialGradient(500, 297, r * .18, 500, 297, r + 30);
    halo.addColorStop(0, '#fff2bcfb');
    halo.addColorStop(.65, '#e1ad7270');
    halo.addColorStop(1, '#e1ad7200');
    ellipse(500, 297, r + 30, r + 30, halo);
    ctx.strokeStyle = '#ffecc68c';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(500,297,r+8+i*11, r*(.34+i*.2)+7,0,0,Math.PI*2);
      ctx.stroke();
    }
    if (reveal > 0) {
      ctx.save();
      ctx.globalAlpha = reveal;
      const interior = ctx.createRadialGradient(500,270,20,500,297,257);
      interior.addColorStop(0,'#315b64');
      interior.addColorStop(1,'#142b3e');
      ellipse(500,297,253,249,interior);
      for (const [x,y,size] of glints) {
        if (Math.hypot(x-500,y-297)<240) ellipse(x,y,size*.45,size*.45,'#ffedb78a');
      }
      ctx.strokeStyle='#e9c67a99';
      ctx.beginPath();ctx.moveTo(343,299);ctx.bezierCurveTo(420,246,576,337,657,292);ctx.stroke();
      drawLifetimeScene(0,356,248,ease((t-9.6)/1.6));
      drawLifetimeScene(1,502,343,ease((t-11.4)/1.6));
      drawLifetimeScene(2,646,247,ease((t-13.2)/1.6));
      ctx.restore();
    }
    ellipse(500,297,Math.max(1,3 * (1-reveal)),Math.max(1,3 * (1-reveal)),'#fff6d7');
    slider.value = String(Math.round(elapsed / duration * 1000));
    const label = t < 3 ? 'Open ocean' : t < 9 ? 'Into the mote' : 'One life within';
    if (caption.textContent !== label) caption.textContent = label;
  }

  function schedule() {
    cancelAnimationFrame(frame);
    last = undefined;
    play.textContent = playing ? 'Pause' : 'Play';
    if (visible && playing) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (last !== undefined) elapsed = Math.min(duration, elapsed + Math.min(60, now-last));
    last = now;
    draw();
    if (elapsed < duration) frame = requestAnimationFrame(tick);
    else {playing = false; schedule();}
  }
  play.addEventListener('click', () => {
    if (elapsed === duration) elapsed = 0;
    playing = !playing;
    schedule();
  });
  replay.addEventListener('click', () => {
    elapsed = 0;
    playing = true;
    draw();
    schedule();
  });
  slider.addEventListener('input', () => {
    elapsed = duration * Number(slider.value) / 1000;
    playing = false;
    draw();
    schedule();
  });
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  watcher.observe(canvas);
  draw();
  schedule();
  return () => {
    watcher.disconnect();
    cancelAnimationFrame(frame);
    host.replaceChildren();
  };
}

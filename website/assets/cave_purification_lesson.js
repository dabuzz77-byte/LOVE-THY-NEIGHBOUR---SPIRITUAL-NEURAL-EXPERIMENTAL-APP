const caveArtwork = new URL('./cave-of-purification.jpg', import.meta.url).href;

const falunEmblem = new URL('./falun-emblem.svg', import.meta.url).href;

export function mountCavePurification(host) {
  const player = document.createElement('div');
  const root = player.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
:host{color-scheme:dark;background:#10171e;color:#f2f4f5;font:17px/1.65 system-ui,sans-serif}
main{max-width:1200px;margin:auto;padding:clamp(8px,2vw,20px)}
h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.1}
h1{font-size:clamp(2.2rem,5vw,4.6rem);margin:.2em 0 .45em}
.stage{position:relative;overflow:hidden;border-radius:16px;background:#233746;aspect-ratio:16/9}
.stage img,.stage canvas{position:absolute;inset:0;width:100%;height:100%}
.stage img{object-fit:cover}
.controls{display:flex;gap:12px;align-items:center;margin:1rem 0}
button{font:inherit;color:inherit;background:#222f39;border:1px solid #8296a4;border-radius:6px;padding:.35rem .8rem;cursor:pointer}
button:focus-visible{outline:2px solid white;outline-offset:4px}
article{max-width:70ch;color:#d1dce3}
strong{color:#fff}
.stage{container-type:inline-size}.cave-side-symbols{position:absolute;z-index:1;left:81.5%;right:3%;top:33%;display:grid;grid-template-columns:repeat(3,1fr);align-items:center;justify-items:center;gap:.65em .2em;color:#f4fbff;font:2.8cqw/1.15 "Segoe UI Symbol","Nirmala UI","Noto Sans Symbols 2","DejaVu Sans",sans-serif;text-shadow:0 0 .25em #fff,0 0 .65em #b6e6ff;pointer-events:none}.cave-side-symbols img{position:static;width:1.08em;height:1.08em;object-fit:contain;filter:grayscale(1) brightness(1.6) drop-shadow(0 0 .23em #e4faff)}
</style><main><div class="stage" id="stage">
<img src="${caveArtwork}" alt="A grey-blue cave with a waterfall outside its entrance. Refracted daylight reaches a second, fine shower falling through cracks onto a shallow pool at the back. A Star of David, crescent and white cross glow on the cave wall behind the rear shower.">
<canvas id="motion" aria-hidden="true"></canvas>
<div class="cave-side-symbols" role="group" aria-label="Glowing religious symbols"><span role="img" aria-label="Hindu Om">ॐ</span><span role="img" aria-label="Buddhist Dharma wheel">☸︎</span><span role="img" aria-label="Sikh Khanda">☬</span><span role="img" aria-label="Taoist yin and yang">☯︎</span><span role="img" aria-label="Shinto torii">⛩︎</span><img src="${falunEmblem}" alt="Falun Dafa emblem"></div>
</div>
<div class="controls"><button id="toggle" type="button">Pause animation</button><button id="expand" type="button">Full screen</button></div>
<article>
<h2>A guided reflection</h2>
<p><strong>At the entrance, choose what serves life.</strong> The outer waterfall recalls the Plain Cup and the Water Vessel. Name something you can offer and something you are ready to receive. Let the water remind you how an ordinary act of care can travel beyond the person who begins it.</p>
<p><strong>Watch the light bend.</strong> The Middle Way makes room for both conviction and correction. Recall a moment of doubt. What did you observe? What did you infer? What would love ask you to check before you act?</p>
<p><strong>Follow the fine shower to the back wall.</strong> The Small Incursion and the mustard seed both begin with something barely visible. Find the first moment a harmful habit takes hold. Choose one small response that opens room for peace. It might be putting down a screen, making something with your hands, or giving someone time to speak.</p>
<p><strong>Look for the white glints.</strong> The lighthouse can shine while standing still. The Roadrunner carries the reflection into motion. Take one concrete act of repair out of the cave, and let another person choose whether to receive it. Practice truthfulness in what you say, compassion in whom you hear, and forbearance when change takes time.</p>
</article>
</main>`;
  const reflection = root.querySelector('article');
  reflection.replaceWith(document.createElement('slot'));
  player.append(reflection);
  host.replaceChildren(player);
  const canvas = root.querySelector('#motion');
  const ctx = canvas.getContext('2d');
  const toggle = root.querySelector('#toggle');
  const stage = root.querySelector('#stage');
  const duration = 12000;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reducedMotion.matches;
  let elapsed = 0;
  let previous = null;
  let frame = null;
  
  function sample(index, seed) {
    const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }
  
  function rain(phase, left, right, top, bottom, count, speed, opacity) {
    for (let index = 0; index < count; index++) {
      const x = left + (right - left) * sample(index, 1);
      const progress = (sample(index, 2) + phase * speed) % 1;
      const y = top + (bottom - top) * progress;
      const length = .006 + .016 * sample(index, 3);
      const alpha = opacity * Math.sin(Math.PI * progress) * (.35 + .65 * sample(index, 4));
      ctx.strokeStyle = 'rgba(228,244,255,' + alpha + ')';
      ctx.lineWidth = .00045 + .00075 * sample(index, 5);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - .0014 * progress, Math.min(bottom, y + length));
      ctx.stroke();
    }
  }
  
  function draw(time) {
    if (previous !== null && !paused) elapsed += time - previous;
    previous = time;
    const phase = (elapsed % duration) / duration;
    const angle = phase * Math.PI * 2;
    const width = Math.round(canvas.clientWidth * devicePixelRatio);
    const height = Math.round(canvas.clientHeight * devicePixelRatio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(width, 0, 0, height, 0, 0);
    ctx.clearRect(0, 0, 1, 1);
    ctx.globalCompositeOperation = 'screen';
  
    const crossGlow = ctx.createRadialGradient(.747,.42,0,.747,.42,.075);
    crossGlow.addColorStop(0,'rgba(237,248,255,' + (.23 + .035 * Math.sin(angle)) + ')');
    crossGlow.addColorStop(1,'rgba(237,248,255,0)');
    ctx.fillStyle = crossGlow;
    ctx.fillRect(.672,.345,.15,.15);

    // Layer the star behind the crescent and cross, then paint the falling water.
    ctx.lineJoin = 'round';
    for (const [strokeWidth, opacity] of [[.008,.12],[.004,.3],[.0018,.93]]) {
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = 'rgba(240,249,255,' + opacity + ')';
      ctx.beginPath();
      for (const start of [-Math.PI / 2, Math.PI / 2]) {
        for (let point = 0; point < 3; point++) {
          const angle = start + point * Math.PI * 2 / 3;
          const x = .744 + .049 * Math.cos(angle);
          const y = .422 + .087 * Math.sin(angle);
          if (point === 0) ctx.moveTo(x,y);
          else ctx.lineTo(x,y);
        }
        ctx.closePath();
      }
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(.773,.367);
    ctx.bezierCurveTo(.702,.338,.686,.497,.773,.476);
    ctx.bezierCurveTo(.717,.482,.716,.374,.773,.367);
    ctx.closePath();
    ctx.fillStyle = 'rgba(204,233,235,.7)';
    ctx.fill();

    ctx.lineCap = 'round';
    for (const [width, opacity] of [[.014,.05],[.009,.12],[.005,.28],[.0028,.88]]) {
      ctx.strokeStyle = 'rgba(247,252,255,' + opacity + ')';
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(.744,.364);
      ctx.lineTo(.744,.479);
      ctx.moveTo(.721,.405);
      ctx.lineTo(.767,.405);
      ctx.stroke();
    }
    const beam = ctx.createLinearGradient(.2, .25, .75, .64);
    beam.addColorStop(0, 'rgba(202,233,255,0)');
    beam.addColorStop(.54, 'rgba(170,214,255,.065)');
    beam.addColorStop(1, 'rgba(238,247,255,0)');
    const drift = .008 * Math.sin(angle);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(.22, .25);
    ctx.lineTo(.29, .28);
    ctx.lineTo(.83, .67 + drift);
    ctx.lineTo(.77, .76 + drift);
    ctx.closePath();
    ctx.fill();
  
    rain(phase, .158, .24, .21, .59, 145, 4, .25);
    rain(phase, .706, .787, .105, .682, 108, 3, .31);
  
    for (let index = 0; index < 9; index++) {
      const progress = (index / 9 + phase * 2) % 1;
      const x = .707 + .077 * sample(index, 8);
      const y = .673 + .035 * sample(index, 9);
      const radius = .005 + .035 * progress;
      ctx.strokeStyle = 'rgba(220,240,255,' + (.32 * Math.sin(Math.PI * progress) * (1 - progress)) + ')';
      ctx.lineWidth = .001;
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * .29, 0, 0, 2 * Math.PI);
      ctx.stroke();
    }
  
    for (const [x, y, offset] of [[.24,.45,0],[.72,.35,1.4],[.76,.68,3],[.43,.86,5]]) {
      const glow = ctx.createRadialGradient(x,y,0,x,y,.025);
      glow.addColorStop(0,'rgba(245,251,255,' + (.12 + .07 * Math.sin(angle + offset)) + ')');
      glow.addColorStop(1,'rgba(245,251,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x-.025,y-.025,.05,.05);
    }
    ctx.globalCompositeOperation = 'source-over';
    frame = paused ? null : requestAnimationFrame(draw);
  }
  
  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? 'Play animation' : 'Pause animation';
    previous = null;
    if (frame !== null) cancelAnimationFrame(frame);
    draw(performance.now());
  }
  toggle.addEventListener('click', () => setPaused(!paused));
  const onMotionChange = event => setPaused(event.matches);
  reducedMotion.addEventListener('change', onMotionChange);
  const resize = new ResizeObserver(() => { if (paused) draw(performance.now()); });
  resize.observe(canvas);
  const expand = root.querySelector('#expand');
  if (!stage.requestFullscreen) expand.hidden = true;
  expand.addEventListener('click', () => stage.requestFullscreen());
  setPaused(paused);
  return () => {
    if (frame !== null) cancelAnimationFrame(frame);
    resize.disconnect();
    reducedMotion.removeEventListener('change', onMotionChange);
  };
}

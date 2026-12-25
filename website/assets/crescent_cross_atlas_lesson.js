export function mountCrescentCrossAtlas(host) {
  const player = document.createElement('div');
  const root = player.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
*{box-sizing:border-box}:host{display:block;margin:0;background:#090f1c;color:#e9edf5;font:17px/1.6 system-ui,sans-serif}main{width:min(940px,100%);margin:auto;padding:clamp(12px,3vw,32px)}h1{font:clamp(2rem,5vw,4rem)/1.08 Georgia,serif;margin:0 0 1.25rem}.scene{position:relative;overflow:hidden;isolation:isolate;aspect-ratio:1.68;background:radial-gradient(ellipse at 50% 60%,#284459,#121e34 53%,#0b1223 80%);border:1px solid #456078;border-radius:18px}.stars,.stars::after{position:absolute;inset:0;background:radial-gradient(circle,#deedff 1px,transparent 1.5px) 0 0/83px 73px;opacity:.25}.stars::after{content:"";transform:translate(30px,27px) scale(1.14)}.moon,.cross,.earth,.arms,.smoke{position:absolute}.moon{left:43%;top:7%;width:22%;aspect-ratio:1;border-radius:50%;box-shadow:inset .85vw -.32vw 0 .22vw #c2dcea;transform:rotate(-18deg);filter:drop-shadow(0 0 14px #a8ceee88)}.cross{left:52%;top:13%;width:1%;height:24%;border-radius:12px;background:#fff7df;box-shadow:0 0 12px #fff5d4,0 0 32px #f1d39d;animation:welcome 12s infinite}.cross::after{position:absolute;content:"";width:610%;height:7%;top:32%;left:-255%;background:inherit;border-radius:inherit;box-shadow:inherit}.earth{left:41%;top:43%;width:18%;aspect-ratio:1;border-radius:50%;z-index:2;background:radial-gradient(circle at 32% 25%,#e6f6f646,transparent 46%),radial-gradient(ellipse at 38% 30%,#91ccae 0 12%,transparent 13%),radial-gradient(ellipse at 64% 57%,#79ae8b 0 18%,transparent 19%),radial-gradient(ellipse at 31% 67%,#8bbf9f 0 10%,transparent 11%),radial-gradient(circle at 37% 32%,#5bbce1,#174a7c 67%,#132239 84%);box-shadow:0 0 30px #7ccff07a,inset 0 0 9px #b2f3f689;animation:weight 12s infinite}.arms{inset:0;width:100%;height:100%;animation:bear 12s infinite;filter:drop-shadow(0 0 8px #9bd2e6a1)}.smoke{inset:0;width:100%;height:100%;animation:release 12s infinite;filter:blur(3px)}.phase{position:absolute;bottom:3%;left:0;right:0;text-align:center;font-size:clamp(.62rem,2vw,1rem);letter-spacing:.12em;text-transform:uppercase}.controls{margin-top:.75rem}button{background:#172a40;color:inherit;border:1px solid #7991aa;border-radius:7px;padding:.45rem .85rem;font:inherit}button:focus-visible{outline:2px solid #fff;outline-offset:4px}h2{font:1.55rem Georgia,serif;margin:1.4rem 0 .4rem}p{max-width:67ch;margin:.4rem 0}.guide{color:#b9d1e4}.paused *{animation-play-state:paused!important}
.scene-star{position:absolute;left:59%;top:15%;width:4.1%;aspect-ratio:1;filter:drop-shadow(0 0 5px #ffe9b9) drop-shadow(0 0 12px #ffd48c88);animation:star-glow 12s infinite}.scene-star::before{content:"";display:block;width:100%;height:100%;background:linear-gradient(145deg,#fffdf2 20%,#ffe5ae 80%);clip-path:polygon(50% 0,61% 34%,98% 35%,69% 57%,79% 92%,50% 71%,21% 92%,31% 57%,2% 35%,39% 34%)}
@keyframes star-glow{0%,100%{opacity:.68}48%,85%{opacity:1}}
@keyframes welcome{0%,100%{opacity:.28}27%{opacity:.28}48%,85%{opacity:1}}
@keyframes weight{0%,100%{transform:translateY(-12%);opacity:.65}43%,83%{transform:translateY(1%);opacity:1}}
@keyframes bear{0%,100%{opacity:.16;transform:translateY(5%)}24%{opacity:.16}47%,83%{opacity:1;transform:translateY(0)}}
@keyframes release{0%,100%{opacity:.8;transform:translateY(3%)}35%{opacity:.62}56%,82%{opacity:0;transform:translateY(-4%)}}
@media(prefers-reduced-motion:reduce){.scene:not(.playing) *{animation:none}}
</style><main>

<div class="scene" id="scene" role="img" aria-label="A warm five-point star glows beside a silver crescent and a brightening cross as a dark coil fades and an Atlas-like figure rises to bear a blue Earth.">
<div class="stars"></div><div class="moon"></div><div class="cross"></div><div class="scene-star" aria-hidden="true"></div><div class="earth"></div>
<svg class="smoke" viewBox="0 0 900 535" aria-hidden="true"><path d="M360 432c-80-20 44-82 104-52s15 73-53 49 108-72 118-13-73 48-141 39" fill="none" stroke="#8892b8" stroke-width="16" stroke-linecap="round"/></svg>
<svg class="arms" viewBox="0 0 900 535" aria-hidden="true"><g stroke="#cce6f2" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M424 395l-28 41m80-41 28 41m-104-97 12 28 24 20h28l24-20 12-28m-68 46-19-16-44-20-16-29m115 65 19-16 44-20 16-29"/><circle cx="450" cy="350" r="15"/></g></svg>
<div class="phase">Release shame · Receive the cross · Bear the world</div>
</div>
<div class="controls"><button type="button" id="toggle">Pause animation</button></div>
<article><h2>Why this image</h2>
<p>In this Christian allegory, “Allah the Shame Genie” is the author’s image for shame that keeps harm hidden. The cross marks the turn toward mercy and accountability. Atlas gives that turn a visible form. The same strength that hid the burden now carries it in service of the world.</p>
<p class="guide">Watch one loop. Name one burden you can take responsibility for today, and one act of repair you can begin.</p></article>
</main>`;
  const reflection = root.querySelector('article');
  reflection.replaceWith(document.createElement('slot'));
  player.append(reflection);
  host.replaceChildren(player);
  const scene = root.querySelector('#scene');
  const button = root.querySelector('#toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function setPaused(paused) {
    scene.classList.toggle('paused', paused);
    scene.classList.toggle('playing', !paused);
    button.textContent = paused ? 'Play animation' : 'Pause animation';
  }
  setPaused(reducedMotion.matches);
  button.addEventListener('click', () => setPaused(!scene.classList.contains('paused')));
  const onMotionChange = event => setPaused(event.matches);
  reducedMotion.addEventListener('change', onMotionChange);
  return () => reducedMotion.removeEventListener('change', onMotionChange);
}

const photo = new URL('./authors-bokken.png', import.meta.url).href;

const details = [
  {x:44.8,y:2.2,title:'Silver-coloured pommel cap',note:'The reflective fitting at the very top of the grip. The photograph does not confirm its metal.'},
  {x:45.6,y:17,title:'Black diamond-pattern grip wrap',note:'The dark criss-cross wrapping exposes brown diamond-shaped sections beneath it.'},
  {x:46.7,y:30.5,title:'Black collar and retaining wrap',note:'A thick black band surrounds the lower end of the grip, above the wrapped attachment area.'},
  {x:49.6,y:37,title:'Side-mounted cylindrical fitting',note:'A dark cylinder with a reflective circular end projects to the right of the black wrap. Its function and contents cannot be identified from this view.'},
  {x:48.8,y:43.7,title:'Pale insert below the side fitting',note:'A small light-coloured insert sits in the lower edge of the wrapped assembly. The image does not establish whether it is quartz.'},
  {x:48.3,y:46.4,title:'Small board-shaped piece',note:'A dark rectangular piece with tiny reflective details sits where the thin line begins. The photograph does not identify the board or establish any wiring connections.'},
  {x:49,y:57.6,title:'Copper-coloured line',note:'A thin exposed line follows the near face of the wooden body. Its colour is visible; the exact material and connection are unconfirmed.'},
  {x:48.1,y:67.3,title:'Round fitting on the lower body',note:'A reflective domed centre sits inside a copper-coloured ring where the line curves inward.'},
  {x:46.1,y:85.6,title:'Two small tip fittings',note:'Two pale details sit close to the end: a round silvery fitting and a lighter insert. Their materials and function are unconfirmed.'},
];

export function mountAuthorsBokken(host) {
  host.innerHTML = `<section class="authors-bokken" aria-label="The Author’s Bokken">
    <style>
      .authors-bokken{margin:2rem 0;padding:clamp(.75rem,2vw,1.4rem);border:1px solid #827562;border-radius:.75rem}
      .authors-bokken .bokken-layout{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:1rem;align-items:start}
      .authors-bokken .bokken-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem;margin:.6rem 0}
      .authors-bokken .bokken-toolbar button,.authors-bokken .bokken-notes button{padding:.35rem .6rem;cursor:pointer}
      .authors-bokken .bokken-view{overflow:auto;max-height:36rem;background:#182329;border:1px solid #827562;border-radius:.5rem}
      .authors-bokken .bokken-frame{position:relative;width:100%}
      .authors-bokken .bokken-frame img{display:block;width:100%;height:auto;filter:none}
      .authors-bokken .bokken-pin{position:absolute;transform:translate(10%,-50%);min-width:25px;min-height:25px;padding:0;border:1px solid #f8dfac;border-radius:50%;background:#17272e;color:#fff;font-weight:bold;cursor:pointer}
      .authors-bokken .bokken-pin[aria-pressed=true]{background:#f8dfac;color:#171d21}
      .authors-bokken .bokken-notes{padding-left:1.4rem;margin-top:.4rem}
      .authors-bokken .bokken-notes li{margin-bottom:.75rem}
      .authors-bokken .bokken-notes p{margin:.15rem 0}
      .authors-bokken .bokken-status{display:block;margin:.5rem 0}
    </style>
    <h3>The Author’s Bokken</h3>
    <p>Select a numbered marker or a component name to zoom into that part of the photograph.</p>
    <div class="bokken-layout">
      <div>
        <div class="bokken-toolbar" aria-label="Photo zoom"><button type="button" data-zoom="out" aria-label="Zoom out">−</button><button type="button" data-zoom="in" aria-label="Zoom in">+</button><button type="button" data-zoom="reset">Fit photo</button><span data-bokken-scale>100%</span><a data-bokken-full target="_blank" rel="noopener">Open full-size photo</a></div>
        <div class="bokken-view" tabindex="0" aria-label="Scrollable bokken photograph"><div class="bokken-frame"><img alt="Full-length photograph of the author’s bokken with nine numbered detail markers"></div></div>
        <span class="bokken-status" role="status"></span>
      </div>
      <div><ol class="bokken-notes"></ol><p>The existing Ritual Bokken diagram identifies batteries and quartz in its display model. The labels here describe what can be seen in this photograph.</p></div>
    </div>
  </section>`;
  const frame = host.querySelector('.bokken-frame');
  const viewport = host.querySelector('.bokken-view');
  const notes = host.querySelector('.bokken-notes');
  const scale = host.querySelector('[data-bokken-scale]');
  const status = host.querySelector('[role=status]');
  const pins = [];
  let zoom = 1;
  let selected = null;
  frame.querySelector('img').src = photo;
  host.querySelector('[data-bokken-full]').href = photo;
  function show(level, detail) {
    zoom = Math.max(1, Math.min(4, level));
    frame.style.width = (zoom * 100) + '%';
    scale.textContent = (zoom * 100) + '%';
    if (detail) {
      viewport.scrollLeft = frame.offsetWidth * detail.x / 100 - viewport.clientWidth / 2;
      viewport.scrollTop = frame.offsetHeight * detail.y / 100 - viewport.clientHeight / 2;
    } else {
      viewport.scrollLeft = 0;
      viewport.scrollTop = 0;
    }
  }
  function select(index) {
    selected = details[index];
    pins.forEach((pin,i) => pin.setAttribute('aria-pressed', String(i === index)));
    show(Math.max(zoom, 2), selected);
    status.textContent = (index + 1) + '. ' + selected.title + '. ' + selected.note;
  }
  details.forEach((detail,index) => {
    const pin = document.createElement('button');
    pin.className = 'bokken-pin';
    pin.type = 'button';
    pin.textContent = String(index + 1);
    pin.setAttribute('aria-label', pin.textContent + '. ' + detail.title);
    pin.setAttribute('aria-pressed', 'false');
    pin.style.left = detail.x + '%';
    pin.style.top = detail.y + '%';
    pin.addEventListener('click', () => select(index));
    pins.push(pin);
    frame.append(pin);
    const item = document.createElement('li');
    const label = document.createElement('button');
    label.type = 'button';
    label.textContent = detail.title;
    label.addEventListener('click', () => select(index));
    const note = document.createElement('p');
    note.textContent = detail.note;
    item.append(label, note);
    notes.append(item);
  });
  host.querySelector('[data-zoom=in]').addEventListener('click', () => show(zoom + .5, selected ?? {x:47,y:45}));
  host.querySelector('[data-zoom=out]').addEventListener('click', () => show(zoom - .5, zoom <= 1.5 ? null : selected));
  host.querySelector('[data-zoom=reset]').addEventListener('click', () => {
    selected = null;
    pins.forEach(pin => pin.setAttribute('aria-pressed', 'false'));
    status.textContent = '';
    show(1, null);
  });
}


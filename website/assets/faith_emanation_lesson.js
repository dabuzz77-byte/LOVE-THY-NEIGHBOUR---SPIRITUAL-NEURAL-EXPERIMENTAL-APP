const stages = [
  ['The seed of faith', 'A small suspicion takes root. Perhaps what I have sensed is true. Give that possibility a place to live.'],
  ['Faith gathers strength', 'Return to the seed in prayer, attention and daily choices. What began as a possibility becomes something you are willing to live by.'],
  ['The obstruction becomes visible', 'As faith grows, notice where the body seems to hold back. A guarded breath, a tight jaw or a drawn-in chest may be the first place you feel the resistance.'],
  ['The first opening', 'Give that place room. Let the breath settle and return to the intention that brought you here. An opening can begin with a small release.'],
  ['The attempt to close it again', 'In the author’s account, the Demiurge sometimes appears at this threshold as pressure to close again or as an offer to trade away the opening. Remember what you came for. Decline the bargain and return to prayer.'],
  ['Fully unlocked', 'The opening holds. The guarded place no longer takes up all your attention, and the sense of space beyond it grows.'],
  ['Faith shines through the field', 'The author calls this widening of awareness and spiritual presence emanation. The seed becomes a centre from which faith shines outward, like rings spreading from a single point on water.'],
  ['God’s will comes through', 'Let the opening take form in a choice. Speak truthfully, keep a promise, offer kindness or protect someone who needs your help. In the author’s teaching, this is how God’s will becomes visible in a life.'],
];

export function mountFaithEmanation(host) {
  host.innerHTML = `<article class="emanation-lesson">
    <style>
      .emanation-lesson{max-width:1000px;margin:auto;background:#f8f3e7;color:#21363e;border-radius:18px;overflow:hidden;font:18px/1.6 Georgia,serif}
      .emanation-lesson header,.emanation-lesson section{padding:clamp(18px,4vw,42px)}
      .emanation-lesson header{color:#fff4cf;background:radial-gradient(ellipse at bottom right,#386b71,#142037 72%)}
      .emanation-lesson h2{font-size:clamp(32px,6vw,65px);line-height:1.04;margin:.45em 0}
      .emanation-lesson h3{font-size:26px;margin:.25em 0}
      .emanation-lesson a{color:#155064}
      .emanation-lesson .emanation-field{--reach:24%;position:relative;isolation:isolate;display:grid;place-items:center;min-height:270px;overflow:hidden;border-radius:14px;background:radial-gradient(ellipse,#2e5861,#101c31 75%)}
      .emanation-field i{position:absolute;left:50%;top:50%;width:var(--reach);aspect-ratio:1;border:1px solid #f9dd94;border-radius:50%;transform:translate(-50%,-50%) scale(var(--ring));opacity:var(--opacity);transition:width 650ms,opacity 650ms}
      .emanation-field b{width:17px;height:17px;background:#fff0ba;border-radius:50%;box-shadow:0 0 24px 9px #f9ce65}
      .emanation-field[data-guarded="true"] b{box-shadow:0 0 12px 3px #f9ce65;outline:2px dashed #d1b17a;outline-offset:11px}
      .emanation-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;margin:16px 0}
      .emanation-steps button{color:#21363e;background:#efeadb;border:1px solid #a28e69;border-radius:8px;padding:10px;text-align:left;font:600 14px/1.4 system-ui;cursor:pointer}
      .emanation-steps button[aria-pressed="true"]{color:#fff6db;background:#254956;border-color:#254956}
      .emanation-steps button:focus-visible{outline:3px solid #875800;outline-offset:2px}
      @media(prefers-reduced-motion:reduce){.emanation-field i{transition:none}}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>When Faith Opens</h2>
      <p>From the mustard seed to emanation and the will of God.</p>
    </header>
    <section>
      <h3>Follow the opening</h3>
      <p>Select a stage to see the seed, the point of resistance and the widening field. The diagram draws on the author’s account of the mustard-seed journey.</p>
      <div class="emanation-field" aria-hidden="true">
        ${[1, .79, .57, .36].map((size, index) => `<i style="--ring:${size};--opacity:${.35 + index * .16}"></i>`).join('')}
        <b></b>
      </div>
      <div class="emanation-steps" role="group" aria-label="Stages of the opening">
        ${stages.map(([title], index) => `<button type="button" aria-pressed="false">${index + 1}. ${title}</button>`).join('')}
      </div>
      <div aria-live="polite"><h3 data-stage-title></h3><p data-stage-text></p></div>
    </section>
    <section>
      <h3>Give the opening a direction</h3>
      <p>Begin with one honest suspicion of good. Notice where you pull back. Return to the seed without forcing it, and ask in prayer what love would have you do with the room that opens. If the resistance returns, you can begin again at the place where you met it.</p>
      <p><a href="#thekey">The Key</a> · <a href="#mustardseed">Mustard seed</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
  </article>`;
  const field = host.querySelector('.emanation-field');
  const buttons = [...host.querySelectorAll('.emanation-steps button')];
  const title = host.querySelector('[data-stage-title]');
  const detail = host.querySelector('[data-stage-text]');
  const reaches = [10, 18, 13, 27, 18, 39, 62, 79];
  function selectStage(index) {
    field.style.setProperty('--reach', `${reaches[index]}%`);
    field.dataset.guarded = String(index === 2 || index === 4);
    buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(index === position)));
    [title.textContent, detail.textContent] = stages[index];
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => selectStage(index)));
  selectStage(0);
  return () => host.replaceChildren();
}

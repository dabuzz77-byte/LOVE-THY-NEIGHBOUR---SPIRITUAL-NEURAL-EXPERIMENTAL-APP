export function mountMomentaryPotential(host) {
  const diagram = new URL('./momentary_potential_chamber.png', import.meta.url).href;
  host.innerHTML = `<article class="momentary-potential">
    <style>
      .momentary-potential{max-width:960px;margin:auto;padding:clamp(20px,5vw,48px);background:#142233;color:#f1f6fa;border-radius:20px;font:19px/1.6 Georgia,serif}
      .momentary-potential h2{font-size:clamp(31px,6vw,54px);line-height:1.1}.momentary-potential h3,.momentary-potential a{color:#ffdb90}
      .momentary-potential figure{margin:24px 0}.momentary-potential img{display:block;width:100%;height:auto;border-radius:12px;border:1px solid #6b829b}
      .momentary-potential figcaption{margin-top:10px;font-size:.9em;color:#d3e4f3}.momentary-potential li{margin:.55em 0}
    </style>
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <p>ADVANCED VISUALIZATION</p>
    <h2>Isolating Momentary Emergent Potential</h2>
    <p>In <em>Faith and the Great Transmutation</em>, we followed an inward change into an outward act. Here we slow down at the instant before the act, when several influences are already present and more than one response is still possible.</p>
    <figure><a href="${diagram}" target="_blank" rel="noopener"><img src="${diagram}" alt="An observer looks into a circular chamber. Three parallel traces cross the same gold isolation window, and a short gold segment highlights one emerging possibility."></a>
    <figcaption>The gold plane marks one shared instant, t₀. The highlighted segment is the possibility under study. The other paths stay visible, and the dashed extensions show possible continuations. Select the diagram to see it at full size.</figcaption></figure>
    <h3>Observe → Align → Isolate → Compare</h3>
    <ol>
      <li><strong>Observe.</strong> Name the conditions already in motion. Include what is happening around you, what you feel, and what others may need.</li>
      <li><strong>Align.</strong> Bring those conditions into the same instant. The parallel causal level is the set of influences you can consider together before the next choice.</li>
      <li><strong>Isolate.</strong> Highlight one possibility just becoming available. Keep the surrounding conditions in view so you can see what it depends on.</li>
      <li><strong>Compare.</strong> Imagine what could follow if that possibility strengthens, fades, or meets another influence. Keep what you observed distinct from what you are projecting.</li>
    </ol>
    <h3>Study one moment</h3>
    <p>Picture a frightened animal backing away as a person approaches. At t₀, three paths are active together: the animal is seeking distance, the person wants to help, and the terrain limits where either can move. Isolate the possibility of taking one step back. Compare it with moving closer or standing still. Ask which response makes more room for the animal to settle and choose where to go.</p>
    <p><strong>Reflection.</strong> Which possibility was easy to miss while your attention was fixed on the most obvious path? What would you expect to see if your chosen response helped?</p>
    <p><a href="#faithtransmutation">Return to Faith and the Great Transmutation</a></p>
  </article>`;
  return () => host.replaceChildren();
}

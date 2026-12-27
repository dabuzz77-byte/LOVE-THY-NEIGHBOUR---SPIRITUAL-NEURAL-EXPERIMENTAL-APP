export function mountDivineBushidoNotebook(host) {
  const redraw = new URL('./divine-bushido-notebook.svg', import.meta.url).href;
  const photo = new URL('./notebook-original-231212.jpg', import.meta.url).href;
  host.innerHTML = `<article class="panel pad">
    <p class="kicker">THE AUTHOR’S NOTEBOOK</p><h2>Divine Bushido · Tears in the Rain</h2>
    <figure><a href="${redraw}" target="_blank" rel="noopener"><img src="${redraw}" width="820" height="810" alt="Seven virtues grouped on one spine above linked circles, arrows and a field of dots" style="display:block;width:min(100%,46rem);height:auto;margin:auto"></a><figcaption>The notebook’s virtues and forms, with a practice below the redraw.</figcaption></figure>
    <details><summary>View the original notebook photo</summary><figure><a href="${photo}" target="_blank" rel="noopener"><img src="${photo}" loading="lazy" decoding="async" alt="Original handwritten Divine Bushido notebook page" style="display:block;max-width:100%;height:auto"></a><figcaption><a href="${photo}" target="_blank" rel="noopener">Open the full-size original</a></figcaption></figure></details>
    <h3>Seven virtues on one spine</h3><p>The author sets justice, courage, mercy, respect, honesty, honor and loyalty along a single upright line. Read them as checks on one another. Courage helps justice act. Mercy asks what repair is possible. Respect makes room for the affected person to speak. Honesty names what happened, honor accepts responsibility, and loyalty remembers who was meant to be served.</p>
    <h3>Zhen, Shan, Ren and the field below</h3><p>Truthfulness, compassion and forbearance sit between the virtues and the page’s linked circles, arrows and dots. The circles can prompt us to trace who bears the consequences of a choice. “Tears in the Rain” asks whose hurt might pass unseen. Matter, light and space are carried over as notebook motifs. The finer marks remain available in the photograph.</p>
    <h3>Practice</h3><p>Think of a moment when loyalty made honesty difficult. Find one way to tell the truth with respect, and listen to what the affected person says about it.</p>
  </article>`;
}

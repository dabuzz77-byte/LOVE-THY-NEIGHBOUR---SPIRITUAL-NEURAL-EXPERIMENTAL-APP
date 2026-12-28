export function mountTruthFrames(host) {
  const diagram = new URL('./truth-through-the-frames.svg', import.meta.url).href;
  const photo = new URL('./notebook-original-012054.jpg', import.meta.url).href;
  host.innerHTML = `<article class="panel pad">
  <p class="kicker">THE AUTHOR’S NOTEBOOK</p><h2>Truth Through the Frames</h2>
  <figure><a href="${diagram}" target="_blank" rel="noopener"><img src="${diagram}" width="820" height="850" alt="Redraw with measuring lines, radiant forms, columns of marks, nested frames, a cross and a skull motif" style="display:block;width:min(100%,46rem);height:auto;margin:auto"></a><figcaption>Selected forms follow the notebook layout. The three reading prompts are a teaching interpretation.</figcaption></figure>
  <details><summary>View the original notebook photo</summary><figure><a href="${photo}" target="_blank" rel="noopener"><img src="${photo}" loading="lazy" decoding="async" alt="The original handwritten page showing Truth beside nested squares and rows of geometric marks" style="display:block;max-width:100%;height:auto"></a><figcaption><a href="${photo}" target="_blank" rel="noopener">Open the full-size original</a></figcaption></figure></details>
  <h3>Read what is visible</h3><p>Long rails and repeated marks lead the eye into radiant forms and framed squares. “Truth” appears beside the nested frames. Farther down the page, cubes, crosses and a skull motif sit among arrows and compartments. Unclear lettering remains available in the original photograph.</p>
  <h3>Try a second frame</h3><p>After asking what actually changed in Can · Will · Am · Is, ask what your first reading left out. Use the outer frame for what you observed, the next for what you inferred, and the inner frame for what you can verify. Read the cross and skull as prompts to ask who bears the consequences of a decision, especially when a person’s suffering is easy to overlook.</p>
  <h3>Practice</h3><p>Choose one strong impression. Write one observation, one alternative explanation, and one fair way to check. Let the answer change your next act of care.</p>
  </article>`;
}

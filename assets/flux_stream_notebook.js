export function mountFluxStreamNotebook(host) {
  const redraw = new URL('./flux-stream-notebook.svg', import.meta.url).href;
  const photo = new URL('./notebook-original-012948.jpg', import.meta.url).href;
  host.innerHTML = `<article class="panel pad">
    <p class="kicker">THE AUTHOR’S NOTEBOOK</p><h2>Flux Stream · Order and Discernment</h2>
    <figure><a href="${redraw}" target="_blank" rel="noopener"><img src="${redraw}" width="820" height="850" alt="Redrawn notebook with binary and polarity marks, a dot grid, cube, parallel streams and a radial hub of arrows" style="display:block;width:min(100%,46rem);height:auto;margin:auto"></a><figcaption>The grid, cube and radiating arrows are drawn from the page. The lower band offers a way to practise with them.</figcaption></figure>
    <details><summary>View the original notebook photo</summary><figure><a href="${photo}" target="_blank" rel="noopener"><img src="${photo}" loading="lazy" decoding="async" alt="The original handwritten notebook page with Flux Stream, Zhen Shan Ren, and fragments of the Lord’s Prayer" style="display:block;max-width:100%;height:auto"></a><figcaption><a href="${photo}" target="_blank" rel="noopener">Open the full-size original</a></figcaption></figure></details>
    <h3>Two ways to follow a stream</h3><p>The page puts “Sequential” and “Parallel” near “Flux Stream,” with 0/1 marks, a dotted grid, a faceted cube, and a hub that radiates in several directions. Read the sequence as what happened first, next, and afterward. Read the parallel lines as what was happening at the same time, including consequences that another person may have seen first. The matter and space labels are retained as notebook motifs. Fainter annotations remain in the photograph.</p>
    <h3>Put discernment at the centre</h3><p>The author places Zhen, Shan and Ren near “Negate evil” and fragments of the Lord’s Prayer. At the point where paths branch, truthfulness asks what you can check, compassion asks who bears the cost, and forbearance gives you time to hear the answer. The prayer asks for guidance and deliverance from evil. In practice, choose a step that interrupts harm and makes room for care.</p>
    <h3>Practice</h3><p>Trace a recent choice in three steps. Then draw two parallel lines for how it affected different people. Ask one of them what your first account missed.</p>
  </article>`;
}

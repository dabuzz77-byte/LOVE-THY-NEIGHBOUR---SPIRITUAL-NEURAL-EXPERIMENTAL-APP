export function mountFaithAndBargain(host) {
  const diagram = new URL('./notebook-faith-and-the-bargain.svg', import.meta.url).href;
  const photo = new URL('./notebook-original-230327.jpg', import.meta.url).href;
  host.innerHTML = `<article class="panel pad">
    <p class="kicker">THE AUTHOR’S NOTEBOOK</p>
    <h2>Faith and the Bargain · Monad, Samael, and the World</h2>
    <figure style="margin:1.4rem 0"><a href="${diagram}" target="_blank" rel="noopener"><img src="${diagram}" width="820" height="760" alt="Notebook redraw showing a keyhole between an invitation to have faith and the world, with two paths below for faith and the bargain" style="display:block;width:min(100%,46rem);height:auto;margin:auto"></a><figcaption>The notebook’s geometry above, with an interpretation of the choice below.</figcaption></figure>
    <details><summary>View the original notebook photo</summary><figure><a href="${photo}" target="_blank" rel="noopener"><img src="${photo}" loading="lazy" decoding="async" alt="Original handwritten notebook page with the Monad, Samael, the world, a nested triangle, a keyhole and arrows" style="display:block;max-width:100%;height:auto"></a><figcaption><a href="${photo}" target="_blank" rel="noopener">Open the full-size original</a></figcaption></figure></details>
    <h3>Read the page</h3>
    <p>The author’s page sets the Monad, the Demiurge or Samael, and the world beside a series of arrows and thresholds. “Have faith” appears near a keyhole, and “All are Christ” appears beneath the cross and polarity marks. Near the foot of the page, two circles and an arrow accompany notes about faith and manifestation. Fainter handwriting remains visible in the photograph.</p>
    <h3>What kind of faith comes through?</h3>
    <p>Read the keyhole as the point where an inward conviction becomes an outward choice. In the author’s spiritual framework, the Monad names the Source, while Samael’s bargain offers certainty or control in exchange for trust. The line “All are Christ” asks the reader to consider how they treat the person on the other side of the threshold. In the world, faith takes a form that others can encounter through honesty, help, or room to choose.</p>
    <h3>Practise</h3>
    <p>Think of a choice where pressure made a quick guarantee attractive. Write down what the guarantee asked you to give up. Choose one act of care you can do without requiring the outcome to prove your faith.</p>
  </article>`;
}

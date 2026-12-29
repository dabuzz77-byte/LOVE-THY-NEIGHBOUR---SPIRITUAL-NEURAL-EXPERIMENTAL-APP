export function mountTwelveNotebookTeachings(host) {
  const diagram = new URL("./twelve-notebook-teachings.svg", import.meta.url).href;
  host.innerHTML = `<article class="panel pad">
<h2>God at the Centre · The Work of Faith</h2>
<p>This combined notebook diagram follows twelve lessons from God at the Centre through Flux Stream. Its return arrow brings the consequences of a choice back to prayer and discernment.</p>
<figure><a href="${diagram}" target="_blank" rel="noopener" aria-label="Open the full-size twelve-lesson diagram"><img src="${diagram}" width="1760" height="2070" alt="Twelve linked notebook panels move through faith under pressure, protective fear, free will, mercy, discernment, the bargain, the seven virtues, the Lion, four stations of choice, evidence frames, and sequential and parallel consequences." style="display:block;width:100%;height:auto"></a><figcaption>Follow the numbered panels in order. Select the diagram to open it at full size.</figcaption></figure>
<h3>Find the centre, then follow the effects</h3>
<p>The first six panels ask what to preserve, what needs to change, and how to turn fear and doubt into careful action. The next six follow intention across the threshold into choices that affect other lives. Read <a href="#flux-stream-notebook">Flux Stream</a> beside the final panel to see why the order of events and their parallel effects both matter.</p>
<h3>Practice one return</h3>
<p>Bring one recent choice to mind. Trace what you noticed, what you chose, and who bore the effects. Check one assumption with someone affected, if they are willing to speak. Bring what you learn back to prayer and choose a concrete repair or next act of care.</p>
</article>`;
}

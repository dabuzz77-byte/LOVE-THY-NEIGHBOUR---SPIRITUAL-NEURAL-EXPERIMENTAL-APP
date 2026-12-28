export function mountCanWillAmIs(host) {
  const diagram = new URL('./can-will-am-is.svg', import.meta.url).href;
  const photo = new URL('./notebook-original-011810.jpg', import.meta.url).href;
  host.innerHTML = `<article class="panel pad">
    <p class="kicker">THE AUTHOR’S NOTEBOOK</p><h2>Can · Will · Am · Is</h2>
    <figure><a href="${diagram}" target="_blank" rel="noopener"><img src="${diagram}" width="820" height="880" alt="Four stations labeled Can, Will, Am and Is above layered circles, nested squares, ripples, a cross and cube" style="display:block;width:min(100%,46rem);height:auto;margin:auto"></a><figcaption>The four words and recurring shapes come from the notebook. The questions are a way to work with them.</figcaption></figure>
    <details><summary>View the original notebook photo</summary><figure><a href="${photo}" target="_blank" rel="noopener"><img src="${photo}" loading="lazy" decoding="async" alt="Original notebook page headed CAN / will / Am / is" style="display:block;max-width:100%;height:auto"></a><figcaption><a href="${photo}" target="_blank" rel="noopener">Open the full-size original</a></figcaption></figure></details>
    <h3>Read the four stations</h3><p><strong>Can</strong> asks what is possible. <strong>Will</strong> asks what you choose. <strong>Am</strong> asks what that choice is making habitual in you. <strong>Is</strong> asks what changed in the world. The repeated boxes give each question its own place. The concentric marks invite you to follow the consequences beyond yourself.</p>
    <h3>Give the choice a measure</h3><p>Read Zhen, Shan and Ren as checks on the passage from intention to action. Tell the truth about what you can do, choose with compassion, and stay steady long enough to see the result. The handwritten “D-Root” is retained as a notebook label. In this reading it invites you to ask what fed the impulse, especially when fear, pride, or a wish to control shaped the choice. Unclear marks remain visible in the original.</p>
    <h3>Practice</h3><p>Choose one small promise. Write one answer under each of the four words. After you act, revisit “Is” and name one change the affected person could actually notice.</p>
  </article>`;
}

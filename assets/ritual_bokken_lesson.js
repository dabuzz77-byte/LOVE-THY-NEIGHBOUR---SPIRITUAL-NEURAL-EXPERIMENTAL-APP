import { mountAuthorsBokken } from "./authors_bokken.js?v=1";

export function mountRitualBokken(host) {
  host.innerHTML = `<article class="panel pad" style="max-width:900px;margin:auto;line-height:1.7">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>The Ritual Bokken · Inner and Outer Study</h2>
    <p>In the companion lesson on Bushido and Bagua, disciplined movement brings attention back to the centre. Here the author uses the form of a wooden bokken as a ritual instrument. In the language of the practice, a faith weapon is directed against confusion, fear, and cruelty. Its discipline is to bring an intention into focus and see what that intention asks of your conduct.</p>
    <figure style="margin:1.5rem 0">
      <img src="/assets/bokken-layout.svg" style="width:100%;height:auto" alt="Side view of a wooden bokken showing a copper line, three battery positions, a small board, and quartz at the hilt and tip.">
      <figcaption>A placement drawing for an unpowered display model.</figcaption>
    </figure>
    <div data-authors-bokken></div>
    <section aria-label="Ritual Bokken video" style="margin:1.5rem 0">
      <h3>The Ritual Bokken in 10 seconds</h3>
      <video controls playsinline preload="metadata" width="960" height="540" style="display:block;width:100%;height:auto;aspect-ratio:16/9;border-radius:12px;background:#101e2b" aria-label="The Ritual Bokken · Inner and Outer Study">
        <source src="/assets/ritual-bokken-film.mp4" type="video/mp4">
      </video>
      <p><a href="https://www.youtube.com/watch?v=MJxrcKA7VlQ" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></p>
    </section>
    <h3>Build the display model</h3>
    <ol>
      <li>Use a flat wooden silhouette or a drawing of the bokken. Lay copper-coloured tape along the blade as the visible line of attention.</li>
      <li>Mark the three battery positions at the hilt, middle, and tip with paper or wooden replicas. Place a printed circuit-board image just below the hilt marker, where it meets the copper line visually.</li>
      <li>Place the quartz samples in shallow holders beside the hilt and tip, aligned with the copper line. Use clear acrylic shapes if the model will be handled.</li>
    </ol>
    <h3>Study local matter</h3>
    <p>Set the model on a table. Follow the grain of the wood, change the angle of light across the copper, and look at a letter through the quartz. Write down what changes when you turn the sample and what stays the same. This is the outer study. The inner study is to notice where you rushed to interpret what you saw and where you were able to stay with the observation.</p>
    <h3>From local attention to non-local intention</h3>
    <p>Begin with an intention you can locate in yourself. Ask what fear, desire, or love is shaping it. Then let your prayer extend to a being beyond the room. In the author’s practice, this is the non-local direction of the ritual. Bring it back to the world by choosing an act you can actually carry out, such as offering help, repairing something, or making room for another being.</p>
    <p><strong>Prayer.</strong> Our Father, let thy will be done in what I see, what I intend, and what I do. Give me patience to study what is before me and courage to make my care useful beyond myself. Amen.</p>
    <p><a href="#discipline">Return to Bushido · Bagua · inner practice</a></p>
  </article>`;
  mountAuthorsBokken(host.querySelector("[data-authors-bokken]"));
}


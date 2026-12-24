export function mountLandBeforeTime(host) {
  host.innerHTML = `<article class="land-memory">
    <style>
      .land-memory{max-width:960px;margin:auto;overflow:hidden;border-radius:18px;background:#f7f0e2;color:#233832;font:19px/1.65 Georgia,serif}
      .land-memory header,.land-memory section{padding:clamp(20px,4vw,42px)}
      .land-memory header{color:#fff6e4;background:radial-gradient(ellipse at bottom right,#4b6b5a,#142d2a 75%)}
      .land-memory h2{margin:.25em 0;font-size:clamp(36px,7vw,74px);line-height:1.02}
      .land-memory h3{margin:.25em 0 .55em;font-size:28px;line-height:1.16}
      .land-memory a{color:#145254}
      .land-memory blockquote{border-left:3px solid #a7773c;margin:0;padding:6px 0 6px 20px;font-size:clamp(20px,3vw,27px)}
      .land-video{display:grid;place-items:center;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:radial-gradient(ellipse at 70% 90%,#59705b,#112624 75%)}
      .land-video iframe{display:block;width:100%;height:100%;border:0}
      .land-video button{padding:14px 22px;border:0;border-radius:8px;color:#18322c;background:#fff0cf;font:600 16px system-ui;cursor:pointer}
      .land-memory :focus-visible{outline:3px solid #976022;outline-offset:4px}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <p><em>The Land Before Time</em></p>
      <h2>Still a Part of Each Other</h2>
      <p>Littlefoot, his mother, and the love that stays with us.</p>
    </header>
    <section>
      <h3>A note from the author</h3>
      <blockquote>My mother died when I was young, and God gave me <em>The Land Before Time</em> to console me. May those who have known such loss find wisdom and consolation in this beautiful scene.</blockquote>
    </section>
    <section>
      <h3>Watch Littlefoot and Rooter in <em>The Land Before Time</em></h3>
      <div class="land-video" data-video="uGHtklw6T68" data-title="The Land Before Time — Littlefoot and Rooter"><button type="button">Play the scene</button></div>
      <p><a href="https://www.youtube.com/watch?v=uGHtklw6T68" target="_blank" rel="noopener">Watch the scene on YouTube ↗</a></p>
    </section>
    <section>
      <h3>What Rooter gives Littlefoot</h3>
      <p>After his mother dies, Littlefoot goes looking for someone to blame. First he blames her, then he wonders why he wandered so far from home. Rooter listens and tells him that neither of them caused what happened. Before Littlefoot can even ask how to go on, he needs someone to take that weight off him.</p>
      <p>Then Littlefoot says how much he misses her. Rooter tells him that what she taught him stays with him. He can carry her love in the way he lives, even on days when remembering hurts. When Littlefoot says his tummy hurts, Rooter gives him the kindness of an honest answer. The hurt takes time.</p>
      <h3>What love taught you</h3>
      <p>If a memory comes to you, let it be small. It might be an expression, a way of looking after someone, or a thing they did that made you feel at home. You can write it down, tell someone about it, or carry it into one act of care when you feel ready.</p>
      <p><a href="#internalark">The Internal Ark</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
    <section aria-labelledby="judith-barsi-memorial">
      <h3 id="judith-barsi-memorial">In loving memory of Judith Barsi</h3>
      <p>Judith Barsi gave Ducky her bright, playful voice in the original <em>The Land Before Time</em>. In July 1988, when Judith was ten, her father killed her and her mother, Maria Barsi, after a history of threats at home. We remember Judith for the joy she brought to others, and we remember Maria by name beside her.</p>
      <p><a href="https://www.latimes.com/archives/la-xpm-1988-08-07-me-382-story.html" target="_blank" rel="noopener">Contemporary reporting from the Los Angeles Times ↗</a></p>
      <div class="land-video" data-video="4koD9QORIeI" data-title="In loving memory of Judith Barsi"><button type="button">Play the memorial video</button></div>
      <p><a href="https://www.youtube.com/watch?v=4koD9QORIeI" target="_blank" rel="noopener">Watch the memorial video on YouTube ↗</a></p>
      <h3>A prayer for Judith, Maria, and all who suffer violence at home</h3>
      <blockquote>
        <p>Our Father in heaven, hold Judith and Maria in your love. Thank you for Judith’s laughter and for the joy that still reaches us through her voice. May both of their names be spoken with tenderness.</p>
        <p>Be close to every child who is afraid at home, every person living under threats, and every family grieving a life taken by violence. Give them safe shelter and people who will hear them. Give us courage to listen early, take their words seriously, and act to protect them.</p>
        <p>Comfort those who carry these losses. Teach us to make our homes places of gentleness and safety. Deliver us from evil, and let your love reach every child. Amen.</p>
      </blockquote>
    </section>
  </article>`;
  for (const player of host.querySelectorAll('.land-video')) {
    player.querySelector('button').addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + player.dataset.video + '?autoplay=1';
      frame.title = player.dataset.title;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      player.replaceChildren(frame);
    });
  }
  return () => host.replaceChildren();
}

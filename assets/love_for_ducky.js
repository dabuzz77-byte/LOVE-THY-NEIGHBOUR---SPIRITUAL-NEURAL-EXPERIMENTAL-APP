export function mountLoveForDucky(host) {
  host.innerHTML = `<article class="panel pad" style="max-width:900px;margin:auto;line-height:1.75">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>Love for Ducky · Judith Barsi</h2>
    <p>Judith Eva Barsi gave Ducky her bright, unmistakable voice in the original <em>The Land Before Time</em> (1988). Listen to the bounce in her “Yep, yep, yep!” and watch the way Ducky makes room for someone new. Her kindness feels as natural as her delight.</p>
    <figure style="margin:1.5rem 0">
      <blockquote style="font:italic clamp(1.4rem,3vw,2.1rem)/1.5 Georgia,serif;margin:0;padding:1.4rem 1.6rem;background:#173645;color:#fff1d2;border-radius:16px">Dear Judith, love always, infinitely. From your friend David, and with love from all humankind and animalkind.</blockquote>
      <figcaption style="margin-top:.6rem">David’s dedication to Judith</figcaption>
    </figure>
    <section aria-label="Videos remembering Judith and Ducky">
      <h3>Remembering Judith</h3>
      <div data-ducky-player></div>
      <p><button type="button" data-ducky-film="4koD9QORIeI">Load David’s selected video</button> <a href="https://www.youtube.com/watch?v=4koD9QORIeI" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a></p>
      <h3>Ducky welcomes Spike</h3>
      <p>Ducky’s warmth is right there in the meeting with Spike. Watch how quickly curiosity becomes friendship.</p>
      <p><button type="button" data-ducky-film="YwGb7UxfSoA">Load the Spike clip</button> <a href="https://www.youtube.com/watch?v=YwGb7UxfSoA" target="_blank" rel="noopener noreferrer">Watch Littlefoot and Ducky Meet Spike on YouTube ↗</a></p>
      <p><a href="https://www.youtube.com/watch?v=PBSk-EV28_Q" target="_blank" rel="noopener noreferrer">Watch more Ducky moments from the later series ↗</a> The later series features other voice performers.</p>
    </section>
    <h3>Remember Judith and her mother, Maria</h3>
    <p>Judith was a child with a life of her own and people who cared about her. Her agent remembered an exuberant little girl, and contemporary reporting describes how Maria nurtured Judith’s talent and sought help for them. In July 1988, Judith’s father killed Judith and Maria. Judith was ten. Both deserved safety and the chance to grow older together.</p>
    <p>When we hear Ducky again, we can give thanks for the joy Judith shared and remember her by name. Let that affection show up in how we treat children today. Listen when a child is frightened, take what they tell you seriously, and get help when they need protection.</p>
    <p><strong>A prayer for Judith and Maria.</strong> Our Father, hold Judith and Maria in thy love. Thank you for the joy Judith leaves with us. Let every child have a safe place to sleep, someone who hears them, and room to laugh and grow. Make us quick to protect and gentle in the care of every living thing. Amen.</p>
    <p><a href="#landbeforetime">Return to The Land Before Time · Still a Part of Each Other</a></p>
    <p><a href="https://www.latimes.com/archives/la-xpm-1988-08-07-me-382-story.html" target="_blank" rel="noopener noreferrer">Read the contemporary Los Angeles Times account ↗</a></p>
  </article>`;
  const holder = host.querySelector('[data-ducky-player]');
  for (const button of host.querySelectorAll('[data-ducky-film]')) {
    button.addEventListener('click', () => {
      const player = document.createElement('iframe');
      player.src = 'https://www.youtube.com/embed/' + button.dataset.duckyFilm;
      player.title = button.textContent.replace(/^Load /, '');
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allowFullscreen = true;
      player.style.cssText = 'display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:12px';
      button.parentElement.before(holder);
      holder.replaceChildren(player);
    });
  }
}

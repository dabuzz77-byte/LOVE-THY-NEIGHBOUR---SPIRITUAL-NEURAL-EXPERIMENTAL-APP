export function mountMonsterMaker(host) {
  host.innerHTML = `
    <article aria-label="Monster Maker. Looking for the good in dragons.">
      <figure style="position:relative;max-width:52rem;margin:0 auto 1.25rem">
        <img src="/assets/monster-maker-dragon.png"
          alt="A dark winged dragon approaches a rocky ledge under a stormy sky."
          width="570" height="428" style="display:block;width:100%;height:auto;border-radius:.6rem">
        <span aria-hidden="true" style="position:absolute;top:41%;left:79%;transform:translate(-50%,-50%);
          font-size:clamp(2.3rem,8vw,5.5rem);line-height:1;color:white;
          text-shadow:0 0 .09em white,0 0 .23em #b9e3ff,0 0 .5em #92caff">✟</span>
      </figure>
      <p>What if the creature that frightens you is the one that can teach you
        how to look more carefully?</p>
      <section aria-labelledby="monster-maker-watch">
        <h2 id="monster-maker-watch">Watch <cite>Monster Maker</cite></h2>
        <p>A 1989 Jim Henson television special directed by Giles Foster,
          adapted from the novel by Nicholas Fisk.</p>
        <button type="button" aria-controls="monster-maker-player"
          aria-expanded="false">Load YouTube player</button>
        <div id="monster-maker-player"></div>
        <p><a href="https://www.youtube.com/watch?v=el-hXD-f3ns"
          target="_blank" rel="noopener noreferrer">Watch on YouTube</a></p>
      </section>
      <section>
        <h2>The boy and the Ultragorgon</h2>
        <p>Matt Banting wants to build creatures for the movies. He gets a chance
          to work with the effects artist he admires, but his unexpected teacher
          is the Ultragorgon, an immense dragon-like creation. The workshop
          gives Matt somewhere to develop his craft while he faces trouble at
          home. Part of the film’s wonder is how a creature built to look
          formidable can become a source of guidance.</p>
        <p><a href="https://tv.apple.com/us/movie/monster-maker/umc.cmc.2f2ow856xa0kal7a0q41rc9c8">Film background and credits</a> ·
          <a href="https://www.youtube.com/watch?v=CrQ7XxDl22k">The Jim Henson Company’s introduction</a></p>
      </section>
      <section>
        <h2>The author’s soul testimony</h2>
        <p>Throughout my life I have loved dragons and searched spiritually for
          the good within them. I have also encountered dragons I experienced
          as evil. Where I saw a way towards redemption, I tried to help bring
          it about. I offer this as my own spiritual testimony.</p>
      </section>
      <section>
        <h2>Love looks closely at what power does</h2>
        <p>In <cite>The Shark and the Butterfly</cite>, the same God holds
          tremendous power and exquisite vulnerability. Here, the workshop lets
          us see both qualities in one creature. The Ultragorgon’s size makes
          it startling. The care its makers put into its face and movements
          gives Matt someone he can listen to. What a creature does with its
          strength tells us more than our first impression of it.</p>
        <p>The author’s testimony asks the harder question. How do we seek good
          where we have already met harm? Begin with the people or creatures
          who need protection. Name the harm plainly and give those affected
          room to decide what contact or repair they welcome. Hope for
          redemption can coexist with distance. Where repair is possible, look
          for an end to the harm and a change that holds over time.</p>
        <p>Think of the mustard seed. The first sign of change may be small.
          Someone listens, keeps a promise, or gives another being room to
          breathe. Shelter that seed where it appears and let trust grow at
          the pace of what actually changes.</p>
      </section>
      <section>
        <h2>Practice · See what the strength serves</h2>
        <p>Choose one moment in the film when your impression of the
          Ultragorgon changes. Write down what you expected, what you observed,
          and whose life was helped. Then choose one strength of your own and
          give it a specific use today. Listen patiently, keep a boundary,
          or make a small repair someone would welcome.</p>
        <h2>Prayer</h2>
        <p>Our Father, give us eyes to see the good that fear can hide.
          Give us courage to protect the vulnerable and patience to recognise
          a true change of heart. Where there is a way to repair what has been
          harmed, help us take the next faithful step. Where there is danger,
          lead us to shelter. Teach our strength to serve life.
          Thy will be done. Amen.</p>
      </section>
    </article>`;

  const toggle = host.querySelector('[aria-controls="monster-maker-player"]');
  const player = host.querySelector('#monster-maker-player');
  toggle.addEventListener('click', () => {
    const loaded = player.childElementCount > 0;
    if (loaded) {
      player.replaceChildren();
    } else {
      const frame = document.createElement('iframe');
      frame.title = 'Monster Maker · YouTube player';
      frame.src = 'https://www.youtube-nocookie.com/embed/el-hXD-f3ns';
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.style.cssText = 'display:block;width:100%;aspect-ratio:16/9;border:0;margin-top:1rem';
      player.append(frame);
    }
    toggle.textContent = loaded ? 'Load YouTube player' : 'Stop and unload player';
    toggle.setAttribute('aria-expanded', String(!loaded));
  });
}

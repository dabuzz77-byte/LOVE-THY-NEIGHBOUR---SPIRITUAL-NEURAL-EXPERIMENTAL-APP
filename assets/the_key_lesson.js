export function mountTheKey(host) {
  host.innerHTML = `<article class="key-lesson">
    <style>
      .key-lesson{max-width:1000px;margin:auto;color:#223c44;background:#f4f2e9;border-radius:18px;overflow:hidden;font:19px/1.7 Georgia,serif}
      .key-lesson header,.key-lesson section{padding:clamp(20px,4vw,44px)}
      .key-lesson header{color:#fff4d6;background:radial-gradient(ellipse at 80% 100%,#416477,#111d30 65%)}
      .key-lesson h2{font-size:clamp(44px,8vw,86px);line-height:1;margin:.4em 0}
      .key-lesson h3{font-size:29px;line-height:1.2}
      .key-lesson a{color:#174d62}
      .key-player{aspect-ratio:16/9;display:grid;place-items:center;background:radial-gradient(ellipse,#2e4d62,#101b29);border-radius:12px;overflow:hidden}
      .key-player iframe{width:100%;height:100%;border:0}
      .key-player button{font:600 16px system-ui;color:#19313c;background:#fff1cb;border:0;border-radius:8px;padding:14px 22px;cursor:pointer}
      .key-lesson :focus-visible{outline:3px solid #bc7d19;outline-offset:4px}
    </style>
    <header><p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>The Key</h2><p>Faith opens the heart to the kingdom of heaven within.</p>
    </header>
    <section><h3>Madonna · Frozen</h3>
      <div class="key-player"><button type="button" data-play>Play Frozen</button></div>
      <p><a href="https://www.youtube.com/watch?v=XS088Opj9o0" target="_blank" rel="noopener">Watch the original on YouTube ↗</a></p>
    </section>
    <section><h3>The author’s account</h3>
      <p>The author describes God speaking to him through this video and teaching him about the kingdom of heaven within. What he received was an invitation to have faith. In this reading, faith is the key that opens the heart when fear, hurt or the need for control has closed it.</p>
      <p>Jesus’ teaching in <a href="https://www.biblegateway.com/passage/?search=Luke%2017%3A20-21&amp;version=KJV" target="_blank" rel="noopener">Luke 17:20–21</a> gives the reflection its language of the kingdom within. The author understands this inward opening as something to live through love and care for the people around us.</p>
    </section>
    <section><h3>Reading the video</h3>
      <p><strong>The dry landscape.</strong> Chris Cunningham places the black-clad figure against an exposed desert. The ground is dry and cracked, even though the song is called <em>Frozen</em>. That contrast makes the coldness feel inward. You can be surrounded by open space and still feel closed inside.</p>
      <p><strong>Hands, cloth and flight.</strong> The slow gestures give the figure a deliberate stillness, while the cloth moves around her. When her shape gives way to birds, the image shifts from one held form to movement in many directions. In the author’s reading, this gives a visible form to love finding room to move again.</p>
      <p><strong>The dog and the repeated figure.</strong> The dog brings an earthbound presence into the same space as the birds. The repeated figures offer another way of seeing one presence in several forms. Alongside the flight imagery, these changes suggest that opening the heart can include both freedom and grounded attention.</p>
      <p>The song addresses someone whose heart is closed. The lesson carries that invitation inward. Where has pain made me close up, and what could I let love reach today?</p>
      <p><a href="https://drownedmadonna.com/videos/frozen" target="_blank" rel="noopener">Video and production notes</a> · <a href="https://research-repository.uwa.edu.au/files/3231412/Fidler_Tristan_2008.pdf#page=191" target="_blank" rel="noopener">Study of Cunningham’s visual transformations</a></p>
    </section>
    <section><h3>Turn the key</h3><p>Watch once for the music. Watch again for the movement between stillness and change. Then take a quiet moment to name one place where your heart feels guarded. Begin with a small act of faith, such as a sincere prayer, an honest conversation or an act of kindness. Give the opening time to grow.</p>
      <p><strong>Reflect.</strong> What did the video help me notice, and how can I put that understanding into practice?</p>
      <p><a href="#celestialladder">The inward opening →</a> · <a href="#mustardseed">Mustard seed · faith and growth →</a> · <a href="#curriculum">Guided curriculum →</a></p>
    </section>
  </article>`;
  const player = host.querySelector('.key-player');
  player.querySelector('button').onclick = () => {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/XS088Opj9o0?autoplay=1';
    frame.title = 'Madonna — Frozen (official video)';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChildren(frame);
  };
  return () => host.replaceChildren();
}

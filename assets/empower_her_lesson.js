export function mountEmpowerHer(host) {
  host.innerHTML = `<article style="max-width:860px;margin:auto;padding:clamp(20px,5vw,54px);border-radius:20px;background:#f5efe6;color:#302739;font:19px/1.65 Georgia,serif">
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>Empower Her · The Infinite Within</h2>
      <p>A viewing study of Sia’s <em>Unstoppable</em> from the <em>Nostalgic for the Present Tour</em>.</p>
    </header>
    <div data-player style="display:grid;place-items:center;aspect-ratio:16/9;background:#362940;border-radius:14px;overflow:hidden">
      <button type="button">Play Unstoppable</button>
    </div>
    <p><a style="color:#51416a" href="https://www.youtube.com/watch?v=YaEG2aWJnZ8" target="_blank" rel="noopener">Watch the official video on YouTube ↗</a> · <a style="color:#51416a" href="https://buzdyganofgod.freehosting.dev/empowerher-player.html">Open alternate player in this window</a></p>
    <h3>Notice your first feeling</h3>
    <p>Choose the performer who drew your eye. What did you feel first when you saw her? Tenderness, worry, admiration, or something you struggle to name? Find one detail in her movement or bearing that stirred it. Then watch the same moment again and look for a quality you missed the first time.</p>
    <h3>Let the song change how you see her</h3>
    <p>The song moves from guarded self-presentation into a sweeping declaration of strength. Watch the performer as the chorus arrives. Does the swell make her seem more powerful, or does it help you recognise a power you were already seeing? Replay a moment with the sound off, then with it on. What belongs to her movement, and what does the music bring out in you?</p>
    <h3>See the infinite within</h3>
    <p>She may look frail to you in a moment. Stay with that tenderness and make room for the rest of her. In the mustard seed teaching, you are looking at an infinite being with infinite potential. A small gesture can make you wonder at what lives within her. Her gifts, her choices, and what she may become are hers to discover.</p>
    <h3>Empower her as you watch</h3>
    <p>Bring her to mind with love. Believe in her capacity to grow. Wish for her courage when she wants to try, room when she wants to choose, and people who will stand beside her. Speak the blessing inwardly, then carry it forward by giving someone in your life the same room to grow.</p>
    <blockquote style="border-left:3px solid #966456;margin-left:0;padding-left:20px"><p>May you be free to become all that God has planted in you. May your gifts find room, your voice be heard, and your gentleness be cherished. May you always know that you are loved.</p></blockquote>
    <p><strong>Reflection.</strong> What changed in your gaze when you went from wondering what she could do to wishing her the freedom to find out?</p>
  </article>`;
  const player = host.querySelector('[data-player]');
  player.querySelector('button').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/YaEG2aWJnZ8?autoplay=1';
    frame.title = 'Sia — Unstoppable (official live video)';
    frame.style.cssText = 'width:100%;height:100%;border:0';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChildren(frame);
  });
  return () => host.replaceChildren();
}

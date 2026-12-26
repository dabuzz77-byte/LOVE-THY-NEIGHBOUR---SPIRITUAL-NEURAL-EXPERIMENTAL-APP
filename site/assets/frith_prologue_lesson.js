export function mountFrithPrologue(host) {
  host.innerHTML = `<article class="panel pad" style="max-width:900px;margin:auto;line-height:1.75">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>Frith and El-ahrairah · Before the Path Turns</h2>
    <p>In the opening cartoon of <em>Watership Down</em> (1978), the rabbit prince brushes aside Frith’s warning as his people multiply and take more than the land can sustain. Their world changes. They become prey, and Frith also gives them the speed and cunning they will need to live. Watch for the moment when the prince still has a choice.</p>
    <section aria-label="Watership Down opening cartoon">
      <h3>Watch the opening cartoon</h3>
      <p><a href="https://www.tcm.com/watchtcm/titles/95163" target="_blank" rel="noopener noreferrer">Find “The Great Frith Made The World” in TCM’s Related Videos ↗</a></p>
      <details data-frith-excerpt>
        <summary>Show the 24-second excerpt</summary>
        <p>The preview repeats. Close it to stop playback.</p>
        <div data-frith-player></div>
      </details>
    </section>
    <h3>Help a child hear the warning in time</h3>
    <p>The author wants to reach children and young people who are being drawn toward a harmful path, while a different choice is still possible. In this reading, Frith’s voice invites the learner to know God within themselves. A guide can offer shelter, tell the truth about where a road leads, and stay close when turning back costs the child something. The child must be free to hear, question, and choose.</p>
    <h3>Let the gift become care</h3>
    <p>The mustard seed begins with a small act of faith. Jacob’s ladder gives that act a next step. The Hydra of Fear teaches the learner to name what is driving them before acting. Together they ask a practical question. If you are quick, clever, strong, or persuasive, whom will your gift protect? El-ahrairah’s gifts help him survive a hard world. The author hopes a young person will also discover how to use their own gifts before harm forces the lesson.</p>
    <h3>A choice to practise</h3>
    <p>Think of a moment when pride, fear, or the need to belong nearly chose for you. Name the pressure. Picture one person or creature who would have borne the cost. Choose one step you can take today, such as asking a trusted adult for help, making a repair, or stepping away from an invitation to hurt someone.</p>
    <p><strong>Prayer.</strong> Our Father, help us hear thy guidance while there is time to turn. Keep the young safe, give their guides patience, and teach us to use our gifts in love. Amen.</p>
    <p><a href="#frithinner">Return to Frith · approaching the light within</a></p>
  </article>`;
  const preview = host.querySelector('[data-frith-excerpt]');
  const holder = host.querySelector('[data-frith-player]');
  preview.addEventListener('toggle', () => {
    if (!preview.open) {
      holder.replaceChildren();
      return;
    }
    const player = document.createElement('iframe');
    player.src = 'https://clip.cafe/e/1333801';
    player.title = 'Watership Down (1978) · 24-second opening excerpt';
    player.allowFullscreen = true;
    player.style.cssText = 'display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:14px';
    holder.replaceChildren(player);
  });
}
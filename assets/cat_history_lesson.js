export function mountCatHistory(host) {
  host.innerHTML = `<article class="cat-history">
    <style>
      .cat-history{max-width:1000px;margin:auto;overflow:hidden;border-radius:18px;background:#f6efe1;color:#303b41;font:19px/1.65 Georgia,serif}
      .cat-history header,.cat-history section{padding:clamp(20px,4vw,42px)}
      .cat-history header{background:radial-gradient(ellipse at 76% 100%,#8c6148,#263341 72%);color:#fff0d1}
      .cat-history h2{font-size:clamp(38px,7vw,70px);line-height:1.04;margin:.3em 0}
      .cat-history h3{font-size:27px;line-height:1.2;margin:.4em 0}
      .cat-history a{color:#20596a}
      .cat-video{display:grid;place-items:center;aspect-ratio:16/9;border-radius:13px;overflow:hidden;background:radial-gradient(ellipse,#65564d,#1a293a 72%)}
      .cat-video iframe{width:100%;height:100%;border:0}
      .cat-video button{padding:12px 20px;border:1px solid #c39764;border-radius:8px;background:#ffedc9!important;color:#263d41!important;font:600 16px system-ui;cursor:pointer}
      .cat-tree{padding:clamp(14px,3vw,28px);border-radius:14px;background:#233b44;color:#fff1d6}
      .cat-tree > strong{display:block;text-align:center;font-size:clamp(22px,4vw,34px)}
      .cat-tree ul{position:relative;margin:1rem 0 .45rem;padding:0;list-style:none}
      .cat-tree > ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}
      .cat-tree li{border:1px solid #9cb5aa;border-radius:8px;padding:12px;background:#324f55}
      .cat-tree li li{border:none;border-left:2px solid #e8c491;border-radius:0;margin-top:.5em;padding:3px 0 3px 13px;background:none}
      .cat-tree li strong{color:#ffe2ac}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>How Cats Came to Share Our Homes</h2>
      <p>A journey from the wildcat to the companion who chooses a place beside us.</p>
    </header>
    <section>
      <h3>Jackson Galaxy · The History of Cats: Part I</h3>
      <div class="cat-video"><button type="button">Play The History of Cats</button></div>
      <p><a href="https://www.youtube.com/watch?v=VW0jELFBz70" target="_blank" rel="noopener">Watch the original on YouTube ↗</a></p>
      <p>As you watch, think of a familiar cat in a familiar room. Which habits still make sense in the life of a small wild hunter? Notice the pause before a pounce, the turn of the ears, and how much time a cat spends deciding where to go.</p>
    </section>
    <section>
      <h3>A long relationship</h3>
      <p>The house cat descends from the African wildcat lineage, whose range includes North Africa and the Near East. A roughly 9,500-year-old human and cat burial in Cyprus shows that people and cats were already closely associated. That early encounter and the spread of today’s domestic cat lineage are different points in a long history. <a href="https://data.consilium.europa.eu/doc/document/WK-2267-2026-INIT/en/pdf#page=13">Ancient Cyprus and early cat companionship</a></p>
      <p>Settlements offered hunting opportunities where rodents gathered. Over generations, some cats could live closer to people, and people found reasons to welcome them. A 2025 study of ancient and modern genomes suggests that domestic cats spread into Europe from North Africa around 2,000 years ago. The exact places and stages of domestication are still being investigated. <a href="https://pubmed.ncbi.nlm.nih.gov/41308130/">De Martino and colleagues · Ancient cat genomes</a></p>
    </section>
    <section>
      <h3>The cat family tree</h3>
      <div class="cat-tree" aria-label="Simplified cat family tree">
        <strong>Felidae · the cat family</strong>
        <ul>
          <li><strong>Pantherinae</strong><ul><li><strong>Panthera</strong> · lions, tigers, leopards and jaguars</li></ul></li>
          <li><strong>Felinae</strong><ul><li><strong>Lynx and Puma</strong> · other branches of the smaller-cat group</li><li><strong>Felis</strong> · African wildcat lineage → domestic cat</li></ul></li>
        </ul>
      </div>
      <p>This diagram shows selected branches. A house cat and a lion share a distant ancestor. Follow the house cat’s own branch back and you reach the African wildcat lineage. <a href="https://www.cats.org.uk/cats-blog/how-are-domestic-cats-related-to-big-cats">Cats Protection · how house cats and big cats are related</a></p>
    </section>
    <section>
      <h3>Love the cat who is here</h3>
      <p>Give your cat a quiet place to retreat, somewhere high to watch the room, and chances to stalk and pounce in play. Let them approach on their own terms. Learn what relaxed company looks like for this particular cat. Sometimes affection is a lap. Sometimes it is sharing a room without asking for anything.</p>
      <p>Let your affection reach their wild cousins by caring about the places they need to live. At home, begin with one patient act: make a resting spot, play a short hunting game with a toy, or sit quietly and let the cat decide how close to come.</p>
      <p><a href="#dogswolfwatch">Learning to Love Dogs and Wolves</a> · <a href="#petswildkin">From Hearth to Wild Kin</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
  </article>`;
  const player = host.querySelector('.cat-video');
  player.querySelector('button').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/VW0jELFBz70?autoplay=1';
    frame.title = 'The History of Cats: Part I — Jackson Galaxy';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChildren(frame);
  });
  return () => host.replaceChildren();
}

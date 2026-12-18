import {prayerForPetsAndWildKin} from './prayer_for_pets_and_wild_kin.js?v=20261218';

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
      .cat-tree{position:relative;padding:clamp(14px,3vw,28px);overflow:hidden;border-radius:16px;background:radial-gradient(ellipse at 50% 0,#536758,#193039 73%);color:#fff1d6}
      .cat-root{display:block;width:fit-content;margin:auto;padding:6px 22px;border:1px solid #cba970;border-radius:32px;text-align:center;font-size:clamp(20px,3vw,28px);background:#233e41}
      .cat-branches{display:grid;grid-template-columns:1fr 1fr;gap:clamp(8px,2vw,20px);margin-top:22px}
      .cat-branch{position:relative;min-width:0;padding:clamp(8px,2vw,15px);border:1px solid #997e565e;border-radius:12px;background:#28444a;transition:border-color .45s,box-shadow .45s}
      .cat-tree[data-lineage="domestic"] [data-family="domestic"],.cat-tree[data-lineage="panthera"] [data-family="panthera"]{border-color:#dbb879;box-shadow:0 0 21px #e5b9563b}
      .cat-branch:before,.cat-node-link{display:block;width:2px;margin:auto;background:#d4ad77;content:""}
      .cat-branch:before{position:absolute;top:-23px;left:50%;height:22px}
      .cat-branch h4{margin:0 0 10px;text-align:center;color:#ffe1aa;font-size:clamp(16px,2.5vw,23px)}
      .cat-branch h4 small{display:block;font:13px/1.35 system-ui;color:#e2e8d9}
      .cat-node{margin:0;overflow:hidden;border:1px solid #b1ad8475;border-radius:9px;background:#172c34}
      .cat-node figcaption{padding:8px;text-align:center;font-size:clamp(12px,1.7vw,16px);line-height:1.25}
      .cat-node figcaption em{display:block;margin-top:3px;color:#e1d1ad;font-size:.86em}
      .cat-portrait{display:block;aspect-ratio:350/197;background-image:var(--cat-portraits);background-size:200% 200%;background-repeat:no-repeat}
      .cat-portrait[data-cat="wildcat"]{background-position:0 0}
      .cat-portrait[data-cat="housecat"]{background-position:100% 0}
      .cat-portrait[data-cat="lion"]{background-position:0 100%}
      .cat-portrait[data-cat="tiger"]{background-position:100% 100%}
      .cat-node-link{height:20px}
      .cat-fork{position:relative;height:20px;width:50%;margin:auto;border:1px solid #d4ad77;border-bottom:0}
      .cat-fork:before{content:"";position:absolute;width:2px;height:12px;left:50%;top:-12px;background:#d4ad77}
      .cat-siblings{display:grid;grid-template-columns:1fr 1fr;gap:6px}
      .cat-tree[data-lineage="domestic"] [data-family="domestic"] .cat-node-link,
      .cat-tree[data-lineage="panthera"] [data-family="panthera"] .cat-fork{animation:cat-lineage 1.65s ease-in-out infinite alternate}
      @keyframes cat-lineage{to{filter:brightness(1.55) drop-shadow(0 0 5px #ffe7a0)}}
      .cat-tree-tools{display:flex;flex-wrap:wrap;gap:.5rem;margin:1rem 0 .4rem}
      .cat-tree-tools button{padding:.45em .75em;border-radius:7px;border:1px solid #a88b63;background:#f9ebcf!important;color:#283d3f!important;cursor:pointer}
      .cat-tree-tools button[aria-pressed="true"]{background:#f6d992!important;color:#21363b!important}
      .cat-tree-note{margin:.4rem 0 0;font-size:16px}
      .cat-clips{display:grid;grid-template-columns:1fr minmax(175px,.55fr);gap:clamp(14px,3vw,26px);align-items:start}
      .cat-clip h4{margin:.1em 0 .6em;font-size:21px;line-height:1.3}
      .cat-video.cat-short{aspect-ratio:9/16;max-width:270px}
      @media(max-width:540px){.cat-clips{grid-template-columns:1fr}.cat-siblings{grid-template-columns:1fr}.cat-fork{width:2px;border:0;background:#d4ad77}}
      @media(prefers-reduced-motion:reduce){.cat-tree *{animation:none!important;transition:none!important}}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>How Cats Came to Share Our Homes</h2>
      <p>A journey from the wildcat to the companion who chooses a place beside us.</p>
    </header>
    <section>
      <h3>Jackson Galaxy · The History of Cats: Part I</h3>
      <div class="cat-video" data-video="VW0jELFBz70" data-video-title="The History of Cats: Part I — Jackson Galaxy"><button type="button">Play The History of Cats</button></div>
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
      <div class="cat-tree" data-lineage="domestic" style="--cat-portraits:url('${new URL('./cat_family_portraits.webp',import.meta.url).href}')" aria-label="Simplified cat family tree">
        <strong class="cat-root">Felidae · the cat family</strong>
        <div class="cat-branches">
          <div class="cat-branch" data-family="domestic">
            <h4>Felinae <small>The <em>Felis</em> branch</small></h4>
            <figure class="cat-node"><div class="cat-portrait" data-cat="wildcat" role="img" aria-label="A sandy African wildcat in dry scrub"></div><figcaption>African wildcat <em>Felis lybica</em></figcaption></figure>
            <span class="cat-node-link" aria-label="Ancestral lineage"></span>
            <figure class="cat-node"><div class="cat-portrait" data-cat="housecat" role="img" aria-label="A domestic tabby in warm window light"></div><figcaption>House cat <em>Felis catus</em></figcaption></figure>
          </div>
          <div class="cat-branch" data-family="panthera">
            <h4>Pantherinae <small>The <em>Panthera</em> branch</small></h4>
            <div class="cat-fork" aria-hidden="true"></div>
            <div class="cat-siblings">
              <figure class="cat-node"><div class="cat-portrait" data-cat="lion" role="img" aria-label="A male lion with a tawny mane"></div><figcaption>Lion <em>Panthera leo</em></figcaption></figure>
              <figure class="cat-node"><div class="cat-portrait" data-cat="tiger" role="img" aria-label="A tiger in dappled forest light"></div><figcaption>Tiger <em>Panthera tigris</em></figcaption></figure>
            </div>
          </div>
        </div>
        <div class="cat-tree-tools" role="group" aria-label="Trace a branch of the cat family">
          <button type="button" data-lineage-choice="domestic" aria-pressed="true">Trace the house cat</button>
          <button type="button" data-lineage-choice="panthera" aria-pressed="false">Trace lions and tigers</button>
        </div>
        <p class="cat-tree-note" aria-live="polite"></p>
      </div>
      <p>This diagram shows selected branches. A house cat and a lion share a distant ancestor. Follow the house cat’s own branch back and you reach the African wildcat lineage. <a href="https://www.cats.org.uk/cats-blog/how-are-domestic-cats-related-to-big-cats">Cats Protection · how house cats and big cats are related</a></p>
    </section>
    <section>
      <h3>Watch the big cats</h3>
      <p>Watch how each animal turns, waits and uses space. The clips show two different moments with individual animals. Notice how the whole body changes through each interaction. In person, give lions and tigers distance and follow the guidance of wildlife staff.</p>
      <div class="cat-clips">
        <div class="cat-clip">
          <h4>Diego has never been this angry at someone before</h4>
          <div class="cat-video" data-video="iTxQV2aZvWY" data-video-title="Diego has never been this angry at someone before — Michael Jamison"><button type="button">Play the Diego tiger clip</button></div>
          <p><a href="https://www.youtube.com/watch?v=iTxQV2aZvWY" target="_blank" rel="noopener">Watch Michael Jamison’s video on YouTube ↗</a></p>
        </div>
        <div class="cat-clip">
          <h4>Lion &amp; Man Hug!</h4>
          <div class="cat-video cat-short" data-video="7iDXM5H0dzo" data-video-title="Lion &amp; Man Hug! — YouTube Short"><button type="button">Play the lion Short</button></div>
          <p><a href="https://www.youtube.com/shorts/7iDXM5H0dzo" target="_blank" rel="noopener">Watch the original Short on YouTube ↗</a></p>
        </div>
      </div>
    </section>
    <section>
      <h3>Love the cat who is here</h3>
      <p>Give your cat a quiet place to retreat, somewhere high to watch the room, and chances to stalk and pounce in play. Let them approach on their own terms. Learn what relaxed company looks like for this particular cat. Sometimes affection is a lap. Sometimes it is sharing a room without asking for anything.</p>
      <p>Let your affection reach their wild cousins by caring about the places they need to live. At home, begin with one patient act: make a resting spot, play a short hunting game with a toy, or sit quietly and let the cat decide how close to come.</p>
      <p><a href="#dogswolfwatch">Learning to Love Dogs and Wolves</a> · <a href="#petswildkin">From Hearth to Wild Kin</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
    ${prayerForPetsAndWildKin}
  </article>`;
  const tree = host.querySelector('.cat-tree');
  const note = tree.querySelector('.cat-tree-note');
  const choices = [...tree.querySelectorAll('[data-lineage-choice]')];
  function trace(branch) {
    tree.dataset.lineage = branch;
    note.textContent = branch === 'domestic'
      ? 'Follow the line from the African wildcat lineage to the domestic cat.'
      : 'Follow the fork to lions and tigers, two living species in the genus Panthera. Their branch shares a more distant ancestor with the house cat.';
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lineageChoice === branch)));
  }
  choices.forEach(button => button.addEventListener('click', () => trace(button.dataset.lineageChoice)));
  trace('domestic');
  const players = [...host.querySelectorAll('.cat-video')];
  players.forEach(player => {
    player.querySelector('button').addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${player.dataset.video}?autoplay=1`;
      frame.title = player.dataset.videoTitle;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      player.replaceChildren(frame);
    });
  });
  return () => host.replaceChildren();
}

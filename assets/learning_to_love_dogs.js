import {prayerForPetsAndWildKin} from './prayer_for_pets_and_wild_kin.js?v=20261218';

export function mountLearningToLoveDogs(host) {
  host.innerHTML = `<article class="watch-dogs">
    <style>
      .watch-dogs{max-width:1000px;margin:auto;border-radius:18px;overflow:hidden;background:#f5f0e4;color:#273d3c;font:19px/1.65 Georgia,serif}
      .watch-dogs header,.watch-dogs section{padding:clamp(20px,4vw,42px)}
      .watch-dogs header{background:radial-gradient(ellipse at 80% 100%,#4e715d,#162e3b 70%);color:#fff2d5}
      .watch-dogs h2{font-size:clamp(36px,7vw,68px);line-height:1.06;margin:.3em 0}
      .watch-dogs h3{font-size:27px;line-height:1.2;margin:.3em 0}
      .watch-dogs a{color:#17596a}
      .dog-video{display:grid;place-items:center;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:radial-gradient(ellipse,#3c6661,#162b37 72%)}
      .dog-video iframe{display:block;width:100%;height:100%;border:0}
      .dog-video button{padding:12px 20px;border:1px solid #c39764;border-radius:8px;background:#fff1cd!important;color:#203d3d!important;font:600 16px system-ui;cursor:pointer}
      .dog-video button:focus-visible{outline:3px solid #fff1cd;outline-offset:4px}
      .dog-prompts{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:13px;padding:0;list-style:none}
      .dog-prompts li{padding:16px;border-top:3px solid #9d774b;background:#fffaf0;border-radius:8px}
      .dog-prompts strong{display:block}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>Learning to Love Dogs and Wolves</h2>
      <p>Watch closely with Animal Watch, then bring that attention home to the dog beside you.</p>
    </header>
    <section>
      <h3>Animal Watch · How Dogs Came from Wolves</h3>
      <p>Anneka Svenska explores the origins of domestic dogs. As you watch, think of a dog you know and notice where you recognise a familiar gesture, sound, or way of paying attention.</p>
      <div class="dog-video"><button type="button">Play the Animal Watch episode</button></div>
      <p><a href="https://www.youtube.com/watch?v=BhbBpcppKxA" target="_blank" rel="noopener">Watch the episode on YouTube ↗</a> · <a href="https://www.youtube.com/channel/UCfsRp0AAJQII4EIfZeVoeRw" target="_blank" rel="noopener">Explore the Animal Watch channel ↗</a></p>
    </section>
    <section>
      <h3>What to watch for</h3>
      <ul class="dog-prompts">
        <li><strong>Watch the whole body.</strong> Notice what changes in the ears, eyes, posture and distance. A single gesture can mean different things depending on everything happening around it.</li>
        <li><strong>Notice how trust grows.</strong> Look for a moment when the animal has time and room to decide whether to move closer. Picture giving a dog that same freedom during a greeting.</li>
        <li><strong>Meet the individual.</strong> Compare the dog you know with the animals in the film. What do they share? What becomes visible when you pay attention to the animal in front of you?</li>
      </ul>
    </section>
    <section>
      <h3>Take the affection further</h3>
      <p>Dogs share ancient wolf ancestry and have lived alongside people for thousands of years. A collie and a pit bull-type dog can have very different histories and temperaments, yet each can teach you the pleasure of earning an animal’s trust. Give your dog time to sniff and explore on a walk, learn what helps them settle, and make room for their own choices whenever you can. <a href="https://www.si.edu/stories/your-dog-little-wolfy" target="_blank" rel="noopener">Smithsonian · dogs and wolves ↗</a></p>
      <p>Then let that attention reach the wolf in its own landscape. Imagine the members of a pack calling to one another and caring for their young. Give thanks for their lives and let love for the dog you know deepen your regard for wild kin. In the wild, give wolves distance and keep your companion dog safely with you. <a href="https://nationalzoo.si.edu/animals/gray-wolf" target="_blank" rel="noopener">Smithsonian · gray wolf ↗</a> · <a href="https://wdfw.wa.gov/species-habitats/species/canis-lupus" target="_blank" rel="noopener">Wildlife guidance · wolves and dogs ↗</a></p>
      <p><strong>Try this next time you watch.</strong> Pause at one moment when an animal changes its posture or direction. Describe what happened before you explain it. Then ask what would give that animal more room to feel safe. Take that question with you the next time you meet a dog.</p>
      <p><a href="#petswildkin">From Hearth to Wild Kin</a> · <a href="#animalkinship">Kinship across species</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
    ${prayerForPetsAndWildKin}
  </article>`;
  const player = host.querySelector('.dog-video');
  player.querySelector('button').addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/BhbBpcppKxA?autoplay=1';
    iframe.title = 'How Dogs Came from Wolves — Animal Watch';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChildren(iframe);
  });
  return () => host.replaceChildren();
}

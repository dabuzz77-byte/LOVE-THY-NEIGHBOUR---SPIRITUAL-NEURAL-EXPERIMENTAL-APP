const kinship = [
  {
    label:'Rough collie', title:'The collie · attention and guidance',
    detail:'A collie may notice the smallest change in a familiar route or routine. In a household that attentiveness can alert you to a sound or draw you back to the present. An individual dog’s confidence, health and training matter more than the picture we have of its breed.',
    family:'Collie → domestic dog → ancient wolf ancestry → the wider family of canids, including coyotes, jackals and foxes.',
  },
  {
    label:'Pit bull-type dog', title:'The pit bull-type companion · trust and steadiness',
    detail:'A dog who comes to sit beside you, checks in on a walk or settles when asked can help you feel accompanied. Build that trust through play, everyday care and reward-based training. Let this dog’s own character tell you what they are comfortable doing.',
    family:'Pit bull-type dog → domestic dog → the same ancient wolf ancestry as the collie. Both belong to the dog family, Canidae.',
  },
  {
    label:'House cat', title:'The house cat · watchfulness and company',
    detail:'A cat’s stillness can be attentive. Notice the ears turning toward a sound, the careful pause at a doorway or the simple company of a cat choosing to settle nearby. A cat can alert you by reacting to a change. Much of the protection of that bond is quieter: companionship, routine and the feeling of being at home.',
    family:'House cat → African wildcat ancestry → the wider cat family, Felidae. Lions, tigers and leopards are more distant relatives.',
  },
];

export function mountPetsAndWildKin(host) {
  host.innerHTML = `<article class="pet-kin">
    <style>
      .pet-kin{max-width:1080px;margin:auto;border-radius:20px;overflow:hidden;background:#f4efe2;color:#273c3a;font:19px/1.7 Georgia,serif}
      .pet-kin header,.pet-kin section{padding:clamp(20px,4vw,44px)}
      .pet-kin header{background:radial-gradient(ellipse at right bottom,#49675b,#172f36 68%);color:#fff3d3}
      .pet-kin h2{font-size:clamp(38px,6vw,72px);line-height:1.06;margin:.2em 0}
      .pet-kin h3{font-size:27px;line-height:1.2;margin:.25em 0}
      .pet-kin a{color:#1d5664}
      .pet-kin figure{margin:0;background:#1c3037;color:#ffedce}
      .pet-kin img{width:100%;height:auto;display:block}
      .pet-kin figcaption{padding:12px 22px;font-size:16px}
      .pet-tabs{display:flex;flex-wrap:wrap;gap:.6em;margin:1em 0}
      .pet-tabs button{cursor:pointer;border:1px solid #937e5d;border-radius:7px;padding:.6em .9em;background:#fffaf0!important;color:#263b38!important}
      .pet-tabs button[aria-pressed="true"]{background:#274e51!important;color:#fff7dc!important}
      .pet-tabs button:focus-visible{outline:3px solid #89601e;outline-offset:3px}
      .pet-branch{padding:14px 18px;border-left:4px solid #9a7140;background:#e7e1cf}
      .pet-prayer{margin:0;padding:1.2em 0;border-top:1px solid #a89679;font-style:italic}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>From Hearth to Wild Kin</h2>
      <p>The protection of household dogs and cats, and a faith practice that carries love beyond the home.</p>
    </header>
    <figure><img src="${new URL('./pets_wild_kin.webp',import.meta.url).href}" alt="In the warm light of a cottage, a collie, a brindle pit bull-type dog and a tabby sit near the threshold. A wolf, fox, lioness and tiger appear in distant landscapes."><figcaption>The hearth and the wild belong to one world. Each animal belongs in its own place.</figcaption></figure>
    <section>
      <h3>Protection begins at home</h3>
      <p>Sometimes protection is a dog alerting you when something changes outside. Sometimes it is the steadiness of a familiar animal at your side while you recover from a difficult day. A dog may stand alert, retreat, or look to you for direction. A cat may pause and listen long before you hear the sound. Learn what is ordinary for your own animal so that you can respond calmly when something changes.</p>
      <p>Give back the security you receive. Keep routines dependable, give your companion a place to rest, respect the signals that ask for space, and step in when they are frightened. Build a bond in which both of you can settle.</p>
      <div class="pet-tabs" role="group" aria-label="Explore the family connections">
        ${kinship.map(({label},index)=>`<button type="button" data-pet="${index}" aria-pressed="false">${label}</button>`).join('')}
      </div>
      <div aria-live="polite">
        <h3 data-pet-title></h3><p data-pet-description></p><p class="pet-branch" data-pet-family></p>
      </div>
      <p><a href="https://www.si.edu/stories/your-dog-little-wolfy">Smithsonian · dogs and wolves</a> · <a href="https://emammal.si.edu/sites/default/files/2024-06/ft-canid_id_guide.pdf">Smithsonian · canid guide</a> · <a href="https://www.cats.org.uk/cats-blog/how-are-domestic-cats-related-to-big-cats">Cats Protection · cats and their wild relatives</a></p>
    </section>
    <section>
      <h3>From the pet you love to the wider field</h3>
      <p>In the author’s practice of field faith, love begins with the animal beside you and travels through the kinship you recognise. You might begin with gratitude for your collie and let that warmth reach the image of a wolf caring for its young. Let the affection you have for your tabby widen to a lioness keeping watch or a tiger moving quietly through its own forest. The faith is in God and in the worth of these lives, each with a centre of its own.</p>
      <p>The author describes this widening as a nonlocal interaction in prayer. Befriending begins inwardly, with an intention of goodwill. The protection sought is reciprocal: let the companionship you know at home give you courage and steadiness, and answer with care for the wild animal’s freedom and habitat. In the field, befriend wild animals by giving them room. Observe at a distance, follow local wildlife guidance, and keep pets away from wild predators. <a href="https://wdfw.wa.gov/species-habitats/species/canis-lupus">Wildlife guidance · wolves and pets</a></p>
    </section>
    <section>
      <h3>Let the bond grow at its own pace</h3>
      <p><strong>Begin with one signal.</strong> Sit quietly near your pet and notice what ease or uncertainty looks like for them. Let them decide whether to come close. Return to this over days and weeks, noticing the small changes that come through patient care.</p>
      <p><strong>Widen the circle.</strong> In prayer, picture one wild relative in its own habitat. Wish it food, shelter and freedom from needless harm. Let that wish guide one real act, such as caring for a patch of habitat or supporting people who protect it.</p>
      <p><strong>Ask what protection looks like today.</strong> Perhaps you need the courage to ask for help. Perhaps your companion needs a quieter walk or a safer place to rest. Over time, the wonderful part of the practice is discovering how many lives you can hold in affection without asking any of them to belong to you.</p>
      <p class="pet-prayer">God of all living things, bless the animals who share our homes and the ones who live beyond our sight. Teach us to receive their companionship with gratitude, to protect what is vulnerable, and to love wild things in their freedom. Amen.</p>
      <p><a href="#animalkinship">Kinship across species</a> · <a href="#elephantfriend">The Protection of the Elephant</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
  </article>`;
  const buttons = [...host.querySelectorAll('[data-pet]')];
  const title = host.querySelector('[data-pet-title]');
  const description = host.querySelector('[data-pet-description]');
  const family = host.querySelector('[data-pet-family]');
  function select(index) {
    title.textContent = kinship[index].title;
    description.textContent = kinship[index].detail;
    family.textContent = kinship[index].family;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
  select(0);
  return () => host.replaceChildren();
}

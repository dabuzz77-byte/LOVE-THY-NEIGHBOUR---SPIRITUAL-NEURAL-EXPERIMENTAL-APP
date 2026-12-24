export function mountFishingStone(host) {
  host.innerHTML = `<article class="panel pad">
    <p class="kicker">STORY TELLER 2 · READ BY CAROLE BOYD</p>
    <h2>The Fishing Stone · What a Gift Is For</h2>
    <figure style="margin:1.25rem 0">
      <iframe title="The Fishing Stone read by Carole Boyd" src="https://www.youtube.com/embed/Sc-ZpBoSIaE?playsinline=1&rel=0" style="display:block;width:100%;aspect-ratio:16/9;height:auto;border:0;border-radius:12px;background:#10272e" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
      <figcaption><button type="button" data-reload-fishing-player>Try privacy-enhanced player</button> · <a href="https://www.youtube.com/watch?v=Sc-ZpBoSIaE" target="_blank" rel="noopener">Watch The Fishing Stone on YouTube</a> · <a href="https://storytellerwebsite.wordpress.com/the-collection/story-teller-2/">Story Teller 2, part 6</a></figcaption>
    </figure>
    <h3>A full sack and an empty place at the table</h3>
    <p>A boy in a seaside village has a green stone that draws fish to him. His catches feed him and give him something to trade. The villagers deal with him for his fish, yet the boy still longs for a name and someone to speak to. He goes to the sea hoping a greater catch might win him a place among them. What he finds takes him in a different direction.</p>
    <p><strong>Before reading on, watch what changes when he reaches the sea.</strong> What does he hope the stone will give him? When does he start to see what someone else needs?</p>
    <details><summary>After watching · the stone’s return and the boy’s discovery</summary>
      <p>A great fish leads him into the depths. There the boy returns the stone to its place in the image of a god, restoring its sight in the story. Once he has given up the thing he depended on, he encounters the two people he recognizes as his parents. The stone had brought him food for a day. Returning it opens a life in which he can belong.</p>
    </details>
    <h3>Souls over digits · provision and belonging</h3>
    <p>The size of the catch tells us something about provision. It tells us little about whether the boy is known or loved. The villagers could have spoken kindly to him on an ordinary day. A seat at the table, a conversation or a place in the children’s games would have answered a need that their trade left untouched. Who is welcome in your community only while they have something useful to bring?</p>
    <h3>The mustard seed · let power answer to love</h3>
    <p>The stone’s first use is real within the story. The boy is hungry and needs a way to live. As faith grows, he begins to see a purpose beyond keeping the gift for himself. His first act at the temple is to put right what he can. He has no promise that giving up his means of provision will buy him a family. The movement is from guarding a power to recognizing where that power belongs.</p>
    <h3>Look again at the fish</h3>
    <p>At the river, the boy sees fish as food and a means of trade. In the sea, a fish becomes his guide. Read alongside <em>The Ladder Must Reach the Smallest Life</em>, that reversal asks us to notice creatures whose value we usually measure by their usefulness to us. We can accept what sustains life with gratitude and still ask how much we need to take, what we can return and what lives we can protect.</p>
    <h3>Put the lesson into practice</h3>
    <p>Think of a skill, resource or opportunity you have relied on. Name the need it meets for you. Then ask whose need it could meet without making them prove their usefulness first. Choose one act you can carry out this week, and ask the person what would actually help.</p>
    <p><strong>Prayer.</strong> Father, give us our daily bread and open our eyes to the one who has bread but eats alone. Teach us to use what you have entrusted to us with care for people and creatures. Help us recognize where a gift can restore what was missing. Amen.</p>
  </article>`;
  const frame = host.querySelector('iframe');
  const toggle = host.querySelector('[data-reload-fishing-player]');
  toggle.addEventListener('click', () => {
    const standard = frame.src.includes('www.youtube.com');
    frame.src = 'https://' + (standard ? 'www.youtube-nocookie.com' : 'www.youtube.com')
      + '/embed/Sc-ZpBoSIaE?playsinline=1&rel=0';
    toggle.textContent = standard ? 'Try standard player' : 'Try privacy-enhanced player';
  });
}

const credits = {
  'Paul Hogan': [
    ['Crocodile Dundee trilogy', '1986, 1988, 2001', 'Mick “Crocodile” Dundee'],
    ['Almost an Angel', '1990', 'Terry Dean, also credited as writer'],
    ['Lightning Jack', '1994', 'Lightning Jack Kane'],
    ['Flipper', '1996', 'Porter Ricks'],
    ['Strange Bedfellows', '2004', 'Vince Hopgood'],
    ['Charlie & Boots', '2009', 'Charlie McFarland'],
    ['The Very Excellent Mr. Dundee', '2020', 'A fictionalised version of himself']
  ],
  'Linda Kozlowski': [
    ['Death of a Salesman', '1985', 'Miss Forsythe'],
    ['Crocodile Dundee trilogy', '1986, 1988, 2001', 'Sue Charlton'],
    ['Almost an Angel', '1990', 'Rose'],
    ['The Neighbor', '1993', 'Mary Hatch'],
    ['Backstreet Justice', '1994', 'Keri Finnegan'],
    ['Zorn', '1994', 'Emilie Bartlett'],
    ['Village of the Damned', '1995', 'Jill McGowan']
  ]
};

export function mountAlmostAnAngel(host) {
  host.innerHTML = `<article class="panel pad" style="max-width:940px;margin:auto;line-height:1.65">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>Almost an Angel · What We Do With a Second Chance</h2>
    <p>I recommend <em>Almost an Angel</em> (1990), a comedy-drama about what one imperfect person can do with a second chance. John Cornell directed it, and Paul Hogan wrote the screenplay and stars alongside Linda Kozlowski and Elias Koteas.</p>
    <figure style="margin:1.5rem 0">
      <div data-trailer style="aspect-ratio:16/9;background:#171d24;display:grid;place-items:center;border-radius:12px;overflow:hidden">
        <button type="button" data-play>Load the television trailer</button>
      </div>
      <figcaption><a href="https://www.youtube.com/watch?v=_5ZGcob1q7s" target="_blank" rel="noopener noreferrer">Watch the full trailer on YouTube ↗</a> · <a href="https://tv.apple.com/us/movie/almost-an-angel/umc.cmc.7es51gy6zj5nxxoupm8c6t27x" target="_blank" rel="noopener noreferrer">Film and availability ↗</a></figcaption>
    </figure>
    <p>YouTube currently blocks the trailer uploads checked for this lesson. <a href="https://www.rottentomatoes.com/m/almost_an_angel" target="_blank" rel="noopener noreferrer">View the trailer and film details at Rotten Tomatoes ↗</a>.</p>
    <h3>The story</h3>
    <p>Terry Dean, a small-time thief, is struck by a vehicle while saving a child. He wakes convinced that God has given him a second chance as an angel on probation. His friendship with Steve and Steve’s sister Rose gives him a place to start. As his attempts to help meet real needs and real complications, Terry finds out what mercy asks of him in everyday life.</p>
    <h3>Faith by its fruits</h3>
    <p>Terry’s conviction starts the journey. His choices give it substance. Watch for the moment when someone else’s need becomes more important to him than what kind of angel he might be. Rose and Steve have needs, judgments and choices of their own. The second chance belongs to Terry, and what he does with it affects all three of them.</p>
    <p><strong>Try this after watching.</strong> Think of someone who could use a second chance, including yourself. What would give them room to choose well today? Offer one thing they can accept or decline, then listen to what they say helped.</p>
    <h3>With love and thanks</h3>
    <blockquote><p>With love and thanks to Paul Hogan for the humour, warmth and generosity of this story, and to Linda Kozlowski, his co-star and wife at the time, for the heart and independence she brings to Rose. Thank you both for your work together and for the very different characters each of you brought to the screen. Love and gratitude to you and your families.</p><footer>— David</footer></blockquote>
    <p><a href="https://www.youtube.com/watch?v=_Nt0p8qEiMk" target="_blank" rel="noopener noreferrer">Paul Hogan and Linda Kozlowski together in the 60 Minutes Australia archive ↗</a></p>
    <h3>Selected screen roles</h3>
    ${Object.entries(credits).map(([name,rows])=>`<h4>${name}</h4><table style="width:100%;text-align:left"><thead><tr><th scope="col">Film</th><th scope="col">Year</th><th scope="col">Role</th></tr></thead><tbody>${rows.map(([film,year,role])=>`<tr><td><em>${film}</em></td><td>${year}</td><td>${role}</td></tr>`).join('')}</tbody></table>`).join('')}
    <p><a href="https://catalog.afi.com/Film/58394-ALMOST-AN-ANGEL?cxt=filmography">AFI film credits and synopsis</a> · <a href="https://www.imdb.com/name/nm0001357/">Paul Hogan credits</a> · <a href="https://www.rottentomatoes.com/celebrity/linda_kozlowski">Linda Kozlowski credits</a></p>
    <h3>Closing prayer</h3>
    <p>Father, thank you for those who give us laughter and remind us that a life can turn toward love. Give us the courage to use our second chances well. Show us who needs kindness today, and teach us to listen when they tell us what help would mean. Amen.</p>
  </article>`;
  const player=host.querySelector('[data-trailer]');
  host.querySelector('[data-play]').addEventListener('click',()=>{
    const frame=document.createElement('iframe');
    frame.src='https://www.youtube.com/embed/_5ZGcob1q7s?autoplay=0&end=45&rel=0';
    frame.title='Almost an Angel television trailer';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true;
    frame.style.cssText='width:100%;height:100%;border:0';
    player.replaceChildren(frame);
  },{once:true});
  return ()=>player.replaceChildren();
}

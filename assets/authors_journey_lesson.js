export function mountAuthorsJourney(host) {
  host.innerHTML = `
    <article aria-label="The author’s journey so far">
      <p>I offer this as part of my journey in faith. There is still much for me to learn.
        Whatever light I have received, I hope it becomes something my neighbours can live on:
        bread, patience, shelter, or the courage to begin again.</p>
      <section aria-labelledby="authors-journey-watch">
        <h2 id="authors-journey-watch">The author’s reel</h2>
        <p><a href="https://www.facebook.com/reel/1985055748566376?locale=en_GB"
          target="_blank" rel="noopener noreferrer">Watch the author’s journey on Facebook</a></p>
      </section>
      <section aria-labelledby="authors-journey-practice">
        <h2 id="authors-journey-practice">Carry the blessing forward</h2>
        <p>The mustard seed grows through the care we give it. Remember one person who helped
          you along your way. Thank them if you can, and offer someone else one small act of
          the same kindness.</p>
      </section>
      <section aria-labelledby="authors-journey-blessing">
        <h2 id="authors-journey-blessing">God bless you and your whole family</h2>
        <p>May God bless you, your loved ones, and everyone you hold as family.
          May your home have enough bread, a place to rest, and room for joy.
          May Christ be with you in the good days and the difficult ones.
          May the love you receive become shelter for someone else. Amen.</p>
      </section>
    </article>`;
}

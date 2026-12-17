export function mountAtlasBearsTheSky(host) {
  host.innerHTML = `<article class="atlas-lesson">
    <style>
      .atlas-lesson{max-width:960px;margin:auto;border-radius:18px;overflow:hidden;background:#f5efe2;color:#30333e;font:19px/1.65 Georgia,serif}
      .atlas-lesson header,.atlas-lesson section{padding:clamp(20px,4vw,42px)}
      .atlas-lesson header{color:#fff4d9;background:radial-gradient(ellipse at 80% 110%,#695664,#202b43 72%)}
      .atlas-lesson h2{font-size:clamp(38px,7vw,72px);line-height:1.05;margin:.25em 0}
      .atlas-lesson h3{font-size:27px;line-height:1.2;margin:.2em 0}
      .atlas-lesson a{color:#215569}
      .atlas-lesson dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin:0}
      .atlas-lesson dl div{padding:16px;border:1px solid #ac947b;border-top:3px solid #986b49;border-radius:8px;background:#fffaf0}
      .atlas-lesson dt{font-weight:700}
      .atlas-lesson dd{margin:.3em 0 0}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>Atlas and the Weight of the World</h2>
      <p>What does it mean to call God great when a life is under strain?</p>
    </header>
    <section>
      <h3>Look at the shoulders</h3>
      <p>In Greek myth, Atlas is the Titan who bears the heavens. Imagine the vault above him and the pressure on his shoulders. The author uses that image to ask what it means for God to bear creation. In his understanding of oneness, the weight is felt from within each being, where fear, grief and love are actually experienced.</p>
      <p><a href="https://www.getty.edu/cona/CONAIconographyRecord.aspx?iconid=901001326" target="_blank" rel="noopener">Getty · Atlas supporting the heavens on his shoulders ↗</a></p>
    </section>
    <section>
      <h3>What does greatness name?</h3>
      <p><em>Allāhu akbar</em> is the Arabic declaration commonly rendered “God is the greatest.” The author’s challenge concerns the meaning of greatness in that declaration. For him, a picture of Allah as beyond suffering leaves the decisive question unanswered. Who feels what happens to the beings of this world? His answer is that the God of heaven, hell and earth bears it with them.</p>
      <p><a href="https://en.wikipedia.org/wiki/Takbir" target="_blank" rel="noopener">Takbīr · the phrase and its use ↗</a></p>
      <dl>
        <div><dt>The words</dt><dd>What does the speaker mean by divine greatness?</dd></div>
        <div><dt>The weight</dt><dd>Where does that understanding place God when a being suffers?</dd></div>
        <div><dt>The choice</dt><dd>Does the belief move the speaker toward the life that needs care?</dd></div>
      </dl>
    </section>
    <section>
      <h3>When the meaning changes</h3>
      <p>The author distinguishes two ways someone might move between the God they were taught to describe and the God they seek in prayer. One person may be sincerely discovering a different understanding of God, and that discovery can change their relationship to what they inherited. Another may shift definitions to defend a conclusion and leave the suffering itself unanswered. The same words can be spoken in either case. Listen to what the person means, and follow that meaning through to what they are prepared to bear, protect or repair.</p>
      <p><strong>Reflect.</strong> Think of a word you use for God. If you stood beside a being who was afraid or in pain, what would that word ask of you?</p>
      <p><a href="#moteocean">A Mote in the Ocean</a> · <a href="#harmreturns">Where the Harm Returns</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
  </article>`;
  return () => host.replaceChildren();
}

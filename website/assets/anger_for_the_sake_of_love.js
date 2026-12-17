export function mountAngerForLove(host) {
  host.innerHTML = `<article class="anger-love">
    <style>
      .anger-love{max-width:960px;margin:auto;border-radius:18px;overflow:hidden;background:#f8f1e6;color:#32313a;font:19px/1.65 Georgia,serif}
      .anger-love header,.anger-love section{padding:clamp(20px,4vw,42px)}
      .anger-love header{color:#fff5dd;background:radial-gradient(ellipse at 80% 110%,#884e36,#242237 70%)}
      .anger-love h2{font-size:clamp(36px,7vw,70px);line-height:1.06;margin:.3em 0}
      .anger-love h3{font-size:27px;line-height:1.2;margin:.25em 0}
      .anger-love a{color:#20516b}
      .anger-love ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;list-style:none;padding:0}
      .anger-love li{padding:17px;border:1px solid #ba9779;border-top:4px solid #955139;border-radius:9px;background:#fffaf1}
      .anger-love li strong{display:block;font-size:24px}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>Anger for the Sake of Love</h2>
      <p>God’s anger can be infinite for the sake of love, because no victim’s suffering ever stops mattering.</p>
    </header>
    <section>
      <h3>The life that still matters</h3>
      <p>In this lesson, infinite anger begins with the worth of a single life. God holds the frightened child, the grieving family, and the person whose testimony was ignored in view. Time may pass. Others may move on. What happened still matters, and the person who endured it still deserves care.</p>
      <p>In the Atlas lesson, the weight of creation becomes visible in the lives that bear it. Here the question is what love does once it feels that weight. Anger gives urgency to the work of protecting the person, telling the truth, and making sure responsibility is faced.</p>
      <ol aria-label="How anger becomes action">
        <li><strong>Protection</strong> Take a disclosure seriously. Help the person get to safety, bring in people who can protect them, and reduce the chance that anyone else will face the same harm.</li>
        <li><strong>Truth</strong> Hear the person in their own words. Preserve what can be established, make room for what remains uncertain, and name the harm as clearly as the evidence allows.</li>
        <li><strong>Accountability</strong> Follow responsibility to the people who acted and the institutions that enabled it. Secure consequences through fair processes, repair what can be repaired, and check that the changes actually protect people.</li>
      </ol>
    </section>
    <section>
      <h3>When the first alarm has passed</h3>
      <p>Imagine someone reports harm and is finally taken seriously. Love remains with them after the immediate danger ends. Someone follows up. Someone checks whether the institution did what it promised. Someone helps the person regain choices that were taken from them. This is how anger can become steadfast care.</p>
      <p><strong>Reflect.</strong> Who needs protection now? What truth needs to be heard and established? Who must answer for what happened, and what would show that the response has made someone safer?</p>
      <p><a href="#atlasweight">Atlas and the Weight of the World</a> · <a href="#harmreturns">Where the Harm Returns</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
  </article>`;
  return () => host.replaceChildren();
}

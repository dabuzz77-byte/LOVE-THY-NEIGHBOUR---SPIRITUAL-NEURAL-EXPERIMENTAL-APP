export function mountMoteInTheOcean(host) {
  host.innerHTML = `<article class="mote-lesson">
    <style>
      .mote-lesson{max-width:960px;margin:auto;border-radius:18px;overflow:hidden;background:#f5f0e5;color:#243743;font:19px/1.65 Georgia,serif}
      .mote-lesson header,.mote-lesson section{padding:clamp(20px,4vw,42px)}
      .mote-lesson header{color:#fff6df;background:radial-gradient(ellipse at 35% 0%,#4e898a,#14283d 72%)}
      .mote-lesson h2{font-size:clamp(38px,7vw,72px);line-height:1.05;margin:.25em 0}
      .mote-lesson h3{font-size:27px;line-height:1.2;margin:.2em 0}
      .mote-lesson a{color:#14566b}
      .mote-field{position:relative;display:grid;place-items:center;min-height:215px;border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 50% -20%,#ddf6c5,#347b87 45%,#0a2744 85%)}
      .mote-field span{width:9px;height:9px;border-radius:50%;background:#fff4ca;box-shadow:0 0 18px 5px #ffecac;z-index:1}
      .mote-field i{position:absolute;width:var(--size);aspect-ratio:1.8;border:1px solid #e7f9e77d;border-radius:50%;animation:mote-current 8s ease-in-out infinite alternate}
      @keyframes mote-current{to{transform:scale(1.1);opacity:.48}}
      @media(prefers-reduced-motion:reduce){.mote-field i{animation:none}}
    </style>
    <header>
      <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
      <h2>A Mote in the Ocean</h2>
      <p>Childlike humility, the suffering of the One, and what our actions ask other beings to bear.</p>
    </header>
    <section>
      <div class="mote-field" role="img" aria-label="A single bright mote surrounded by widening rings in deep ocean water">
        <span></span><i style="--size:17%"></i><i style="--size:34%"></i><i style="--size:51%"></i><i style="--size:72%"></i>
      </div>
      <h3>What are you in the ocean?</h3>
      <p>Picture yourself from far above the sea. You become a speck in water that reaches beyond sight. Now come close again. That speck has an entire life within it. So does the whale beneath the surface. Being small in scale and being immeasurably dear can be true in the same moment.</p>
      <p>This is what the author means by becoming a child before God. You become teachable enough to see the whole ocean around you and tender enough to see the whole life inside another being. The lesson asks the same humility of everyone, including the person teaching it.</p>
    </section>
    <section>
      <h3>Who bears what is done?</h3>
      <p>In the author’s understanding of karma, God endures creation from within the beings who live it. An action enters that account through what happens between them. The fear of the one threatened, the suffering of the one injured, and the relief of the one protected each belong to the account. Oneness asks us to attend to every centre of experience involved.</p>
      <p>This is the author’s theological challenge to an understanding of Allah as untouched by the suffering of creation. If divine justice is invoked in someone’s favour, what place does that account give to the being who suffers? In the author’s view, the truth of the action comes into focus through those who bear its effects. The name spoken over it cannot make their experience disappear.</p>
    </section>
    <section>
      <h3>Return to the scale of a child</h3>
      <p>Think of one encounter in which you felt sure that right was on your side. Retell the moment from the point of view of the being who carried the greatest cost. What becomes visible from there? What could you protect, acknowledge, or repair now?</p>
      <p><a href="#harmreturns">Where the Harm Returns</a> · <a href="#internalark">The Internal Ark</a> · <a href="#curriculum">Guided Curriculum</a></p>
    </section>
  </article>`;
  return () => host.replaceChildren();
}

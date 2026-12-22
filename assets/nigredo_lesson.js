export function mountNigredoLesson(host) {
  host.innerHTML = `<article class="panel pad" style="max-width:920px;margin:auto;line-height:1.75">
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <p class="kicker">LISTENING STUDY · FAITH AND THE SHADOW</p>
    <h2>As Skies Grew Dark · Nigredo and the Night of the Soul</h2>
    <p>There are seasons when familiar consolations go quiet, and what we used to explain away comes close enough to see. Venus Theory’s <cite>As Skies Grew Dark</cite> gives us a sound world for staying with that experience. Listen once simply as music. Then return with one question. What becomes possible when I can face a hard truth without turning away from love?</p>
    <section aria-label="Venus Theory player">
      <h3>Venus Theory · <cite>As Skies Grew Dark</cite></h3>
      <div data-nigredo-player style="aspect-ratio:16/9;display:grid;place-items:center;background:radial-gradient(ellipse at 68% 18%,#465565,#101b25 72%);border:1px solid #788e98;border-radius:14px;overflow:hidden">
        <button type="button" data-nigredo-play>Load YouTube player</button>
      </div>
      <p><a href="https://www.youtube.com/watch?v=D1SAA20lJDQ" target="_blank" rel="noopener noreferrer">Open the original upload on YouTube ↗</a> · <a href="https://venustheory.com/" target="_blank" rel="noopener noreferrer">Explore Venus Theory’s work ↗</a></p>
      <p><strong>Dave loves Venus Theory and thinks this work deserves far more appreciation.</strong> The craft is in bringing three different worlds into the same piece. Ambient space gives it scale, the dark Reese bass gives it weight, and the future-garage drums bring an intimate human texture. Venus Theory describes making some of those drum sounds from things in his kitchen. Turning such ordinary sounds into percussion within that much atmosphere is a beautiful piece of sound design.</p>
    </section>
    <h3>Listen in three passes through the track</h3>
    <ol>
      <li><strong>Opening · Make room for the atmosphere.</strong> Listen for depth and distance. Where do you feel space around a sound? Let the title suggest a sky changing overhead while you stay in the same place. For this lesson, that is the threshold of the dark night.</li>
      <li><strong>Middle · Follow the weight and the pulse.</strong> Pick out the Reese bass and the drum textures Venus Theory describes in the upload. Try following each separately. The bass can suggest a burden coming into awareness. The pulse offers a way to keep moving while you hear it. Give the percussion a second listen for its irregular, tactile detail.</li>
      <li><strong>Close · Notice what stays with you.</strong> Listen for what you still expect to hear after the last sound. Does the piece leave you tense, attentive, tender, or still? In this reading, the work of the night continues in what you do with what you heard.</li>
    </ol>
    <h3>Nigredo · The blackening</h3>
    <p><em>Nigredo</em> is the alchemical blackening. Jung read that image as a way to understand the disorientation that can accompany meeting parts of ourselves we had kept out of awareness. Jealousy, resentment, fear, and the wish to control can appear there. So can courage, anger at a real injustice, or tenderness we once learned to hide. In the lesson’s language, shadow cleansing begins when we can recognize what is ours and take responsibility for what it does.</p>
    <h3>The dark night · Faith when consolation fades</h3>
    <p>In the Christian tradition of St John of the Cross, the dark night is a passage of spiritual purification in which familiar forms of consolation can fall away as the soul moves toward union with God. Jung’s shadow asks what we have refused to see in ourselves. The dark night asks how we remain faithful when we cannot feel the reassurance we used to rely on. Read together, they ask for patience with what is still unfolding and honesty about what is already clear.</p>
    <h3>Keep the mustard seed through the night</h3>
    <p>In the app’s teaching, the mustard seed can keep growing in the dark. The <a href="#hydrafear">Hydra of Fear</a> asks us to name which head has appeared. The <a href="#kingdomcircle">circle walk</a> gives a grievance room to be heard from more than one side. The Lord’s Prayer brings it back to the living question. Whom do I need to protect? What is mine to repair? Where can I forgive and still keep a firm boundary?</p>
    <p>Pain sometimes reveals the cost we have avoided seeing. Firmness means staying with the truth long enough to answer it. If a hurt makes you want to give hurt back, bring that wish into prayer. Ask what would actually restore dignity or stop the injury from continuing. Let the strength that survived the night become something another being can receive.</p>
    <h3>Closing prayer</h3>
    <p>Christ, keep the seed alive when I cannot see the way. Give me courage to face what I have hidden, mercy for what hurts, and firmness where someone needs protection. Let the truth I meet in the dark become a good I can offer in the light. Amen.</p>
    <p><a href="https://jungny.com/nigredo/" target="_blank" rel="noopener noreferrer">Jungian Analytic Psychology · Nigredo ↗</a> · <a href="https://www.atpweb.org/jtparchive/trps-47-15-01-000.pdf" target="_blank" rel="noopener noreferrer">A comparative study of Jung and St John of the Cross ↗</a> · <a href="#freudjung">Related lesson · Freud, Jung and treatment effects</a></p>
  </article>`;
  const player = host.querySelector('[data-nigredo-player]');
  host.querySelector('[data-nigredo-play]').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube.com/embed/D1SAA20lJDQ?rel=0';
    frame.title = 'As Skies Grew Dark by Venus Theory';
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.style.cssText = 'width:100%;height:100%;border:0';
    player.replaceChildren(frame);
  }, { once: true });
  return () => player.replaceChildren();
}


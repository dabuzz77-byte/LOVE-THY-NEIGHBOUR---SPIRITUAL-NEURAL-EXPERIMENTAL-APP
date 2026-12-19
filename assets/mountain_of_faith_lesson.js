export function mountMountainOfFaith(host) {
  host.innerHTML = `<article class="mountain-faith panel pad">
    <style>
      .mountain-faith {max-width: 860px; margin: auto; line-height: 1.7}
      .mountain-faith .mountain-player {aspect-ratio: 16 / 9; display: grid; place-items: center; overflow: hidden; border: 1px solid #a79278; border-radius: 14px; background: radial-gradient(ellipse at top,#40364a,#171c2b 75%)}
      .mountain-faith .mountain-player iframe {width: 100%; height: 100%; border: 0}
      .mountain-faith .mountain-player button {padding: .7rem 1.1rem; border-radius: .5rem; background: #fff0c9; color: #221c30}
    </style>
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>The Mountain of Faith · Every Height Has a Low</h2>
    <p>Listen with a mountain in mind. Let its summit be the faith you want to bring into your life and into the world unfolding alongside yours. From below, the peak catches the light long before you reach it. Hold that sight as a direction, then look down and find the next place to put your foot.</p>
    <div class="mountain-player" data-mountain-player><button type="button">Play Away</button></div>
    <p><a href="https://www.youtube.com/watch?v=nYsZu9XsKW0" target="_blank" rel="noopener">Listen to Away on YouTube ↗</a></p>
    <h3>Every height came at the cost of enduring the low</h3>
    <p>In the author’s account, seeking to make room for divine will across many lives brought periods of intense agony. He describes creating a soul-projected suit and what he calls faith weapons. The work of making them active in his practice asked him to endure two kinds of pain. There was the pain of honour, the strain of staying faithful to what he loved. There was also the low itself, when the strength he was seeking felt far away and the next step was all he could carry.</p>
    <p>The low had something to give. While the summit showed him what he hoped to become, the valley taught him what it costs a being to keep going when hope feels far away. That knowledge became part of the strength he wanted to offer others. Pain could become a teacher there. It gave the ascent a depth he could carry back down to someone who was still in the valley.</p>
    <h3>The summit and the parallel world</h3>
    <p>While you climb, other lives are happening alongside yours. Someone else is beginning their climb. Someone is carrying a loss. Another creature is trying to find shelter for the night. In this teaching, divine will comes through your own life and takes form in what you can offer within that shared moment. The image of the suit asks what helps you stay steady. The image of faith weapons asks what you can bring to the struggle against cruelty, fear, and despair. Let the answer have a shape someone else can receive: a truthful word, a place to rest, a burden shared.</p>
    <h3>Give the height back to the valley</h3>
    <p>As you listen, picture one height of faith you want to reach. Remember a low that taught you something about what another being might need. Then choose one act you can do today with what that experience gave you. A summit becomes part of the world when the strength you found there reaches someone on the way up.</p>
    <p><strong>Prayer.</strong> Father, let thy will be done on the mountain and in the valley. Give me strength for the step before me, and let what I gain along the way become rest, courage, and shelter for another. Amen.</p>
  </article>`;
  const player = host.querySelector('[data-mountain-player]');
  player.querySelector('button').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.title = 'Away — The Mountain of Faith';
    frame.src = 'https://www.youtube.com/embed/nYsZu9XsKW0?autoplay=1';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    player.replaceChildren(frame);
  });
}

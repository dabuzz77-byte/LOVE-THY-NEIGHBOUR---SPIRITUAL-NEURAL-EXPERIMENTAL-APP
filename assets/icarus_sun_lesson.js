export function mountIcarusSun(host) {
  host.innerHTML = `<article class="icarus-study">
    <style>
      .icarus-study{max-width:900px;margin:auto;padding:clamp(20px,5vw,48px);border-radius:22px;background:radial-gradient(ellipse at top,#594027,#262139 52%,#1b2032);color:#fff3db;font:19px/1.65 Georgia,serif}
      .icarus-study h2{font-size:clamp(36px,6vw,60px);line-height:1.1;margin:.25em 0}.icarus-study h3,.icarus-study a{color:#ffdc9c}
      .icarus-study [data-player]{aspect-ratio:16/9;display:grid;place-items:center;background:radial-gradient(circle,#634726,#171a2a 70%);border:1px solid #b59771;border-radius:14px;overflow:hidden}
      .icarus-study button{background:#ffe0a5;color:#272038;border:0;border-radius:8px;padding:10px 18px}.icarus-study iframe{border:0;width:100%;height:100%}
    </style>
    <p aria-label="Faith symbols">✝ · ✡ · ☪ · ॐ · ☸ · ☬ · ☯ · ⛩</p>
    <h2>Icarus and the Sun</h2>
    <p>After <em>Loss and Gain on the Ladder</em>, consider what happens when two sacred lives draw close enough to feel each other’s light.</p>
    <h3>Listen before reading</h3>
    <div data-player><button type="button">Play the song</button></div>
    <p><a href="https://www.youtube.com/watch?v=oSbHmWabazQ" target="_blank" rel="noopener">Listen on YouTube ↗</a></p>
    <h3>The original story of Icarus</h3>
    <p>In the Greek myth as told by Ovid, the inventor Daedalus and his son Icarus need to escape Crete. Daedalus makes two pairs of wings from feathers bound with thread and wax. Before they set out, he tells Icarus to follow him at a middle height. Fly too low and the sea will weigh down the feathers. Fly too high and the sun will soften the wax.</p>
    <p>Once airborne, Icarus delights in flying and climbs higher. The heat melts the wax and the feathers come loose. He calls out to his father as he falls into the sea and drowns. Daedalus finds the feathers on the water and buries his son. The story holds the exhilaration of flight alongside the grief of a father who could teach his child how to fly and still could not bring him safely home.</p>
    <p><a href="https://ovid.lib.virginia.edu/sources/OviEMet.part8.html" target="_blank" rel="noopener">Read Ovid’s telling in <em>Metamorphoses</em>, Book VIII ↗</a></p>
    <h3>Two beings in the light</h3>
    <p>Icarus gives this teaching its image of wings and the sun. As you climb, you may feel someone burn on your sun, or feel yourself burn as you draw near to theirs. Each of you is already a whole, sacred being. Follow God’s will for your own life and let the other person stand in their own light. You can draw near without surrendering yourself or asking them to surrender who they are.</p>
    <h3>Where the burning begins</h3>
    <p>In this teaching, grave sin is what burns in the light of God. Cruelty, coercion and betrayal wound the one who suffers them, and the person who commits them wounds their own capacity to love. When the light lets you see something you have done, turn toward righteousness. Stop the harm, tell the truth, and make repair where you can.</p>
    <h3>The beloved and what faith brings forth</h3>
    <p>Sexual desire can bring two people close enough to reveal what each is seeking. The teaching’s image of a perfect partner is a freely chosen beloved with whom affection can grow into faithful, mutual love. The other person has their own will, timing and path. A shared life grows as both people choose it.</p>
    <p>The same discernment reaches the work that comes directly from you. As faith brings forth a lesson, a gift or an act of protection, ask what happens to the life it touches. Let what comes through you help another being grow in their own light.</p>
    <h3>Return to the path of light</h3>
    <p>When sexual desire pulls at your attention, care not. Let it pass and return to the path of light, to your work and your works of faith. It can be hard. Each time your attention turns back toward desire, you can bring it gently back to what you have chosen to do. Give your strength to the work before you, and keep going.</p>
    <p><strong>Reflection.</strong> Where did I feel the pull of the sun as I listened? In a relationship or a work of faith, what would it mean to draw near with love and leave the other person whole?</p>
    <h3>Prayer</h3>
    <p>Our Father, guide us in the light you give each of us. Where we have harmed another, give us the courage to turn and make repair. Let affection grow into faithful love, and let the works that come through us help others find their own wings. Amen.</p>
    <p><a href="#lossgainladder">Return to Loss and Gain on the Ladder</a></p>
  </article>`;
  const player = host.querySelector('[data-player]');
  player.querySelector('button').onclick = () => {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/oSbHmWabazQ?autoplay=1';
    frame.title = 'Song for the Icarus and the Sun lesson';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChildren(frame);
  };
  return () => host.replaceChildren();
}

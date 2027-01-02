const art = new URL('./soul-microcosm-art.webp', import.meta.url);
const map = new URL('./soul-microcosm-diagram.svg', import.meta.url);

export function mountSoulMicrocosm(host) {
  const article = document.createElement('article');
  article.className = 'panel pad';
  article.dataset.soulMicrocosm = '';
  article.innerHTML = `
    <p>When someone shares an experience they hold sacred, listen to what it meant to them. A claim can be examined without turning the person into a spectacle. Jeering, spitting, or ridiculing what they hold holy can wound them long after the examination ends.</p>
    <figure style="margin:1.5rem auto;max-width:620px">
      <img src="${art.href}" width="1050" height="1149" style="display:block;width:100%;height:auto;border-radius:12px" alt="A woman holds a pale flower. A tiny galaxy glows at her heart. A ladder rises beside a caterpillar and butterfly in the canopy.">
      <figcaption>The flower and the body are delicate. The ladder stands for our own growth, and the caterpillar and butterfly belong to one life.</figcaption>
    </figure>
    <h2>The universe in a vulnerable body</h2>
    <p>In this teaching, the soul is a microcosm. Each person meets the universe from within one living body, with a history and an inner life no audience can fully see. There is something sacred in the vulnerability of that animal body, as delicate as a flower opening. How we receive a person who shares an unusual experience reveals something about our own spiritual development.</p>
    <h2>What a fair test can tell us</h2>
    <p>A James Randi–style challenge can ask whether a claimed ability produces a result under agreed conditions. If the expected result fails to appear, describe what happened under those conditions. The experience may still matter deeply to the person who shared it. Give them room to speak and keep the conclusion within what the test can establish.</p>
    <h2>The ladder, the caterpillar, and the butterfly</h2>
    <p>The first rung contempt breaks is listening. When another person’s pain becomes entertainment, curiosity gives way to the desire for an audience. Repeated mockery makes it harder to recognize sincerity, admit mistakes, and learn from someone we have dismissed. That is how a person can damage their own climb.</p>
    <figure style="margin:1.5rem auto;max-width:760px">
      <img src="${map.href}" width="760" height="670" style="display:block;width:100%;height:auto" alt="Four rungs rise beside a delicate body and flower. Listen, test fairly, speak with care, and repair. A caterpillar and butterfly share a branch.">
      <figcaption>Listen first, test fairly, speak with care, and repair the harm you cause.</figcaption>
    </figure>
    <p>The caterpillar is already worthy of care while it is vulnerable. In the lesson’s spiritual imagery, the fire is what contempt consumes in the person who practices it, including their capacity for wonder, tenderness, and learning. Repair begins when the humiliation stops, the harm is named plainly, and the person takes responsibility for what they can put right.</p>
    <h2>What we give returns to our lives</h2>
    <p>In this teaching, God rewards those who give faith room to grow. The reward can begin in this life as deeper trust, courage, and the ability to help another person stand up again. Those who abuse another person’s faith bring punishment into their own lives by damaging trust and hardening their ability to listen, learn, and receive care. The answer to seeing that harm is to protect the vulnerable and call for repair. We leave judgment with God.</p>
    <h2>Practice</h2>
    <p>When someone tells you something hard to believe, ask what they experienced, what evidence could establish, and how your response will affect them. Remember Christ’s teaching about the plank and the speck in Matthew 7:3–5. Examine your own desire to be right, admired, or amused before speaking.</p>`;
  host.replaceChildren(article);
  return () => article.remove();
}


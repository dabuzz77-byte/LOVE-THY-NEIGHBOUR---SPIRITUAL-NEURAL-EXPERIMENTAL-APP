export function mountWisdomOfTheSimple(host) {
  host.innerHTML = `<article class="panel pad">

<p>A lesson in letting yourself be seen, making room for different ways of being, and judging faith by its fruits.</p>
<figure><div data-wisdom-player><button type="button" data-open-wisdom-video>Open video player</button></div><a href="https://www.youtube.com/watch?v=jF-CkMpQtlY" target="_blank" rel="noopener">Watch <em>Monty Python – Village Idiots</em> on YouTube</a><figcaption>Monty Python sketch, uploaded by DrummerBeh. The author takes the sketch as a prompt for self-examination.</figcaption></figure>
<h2>The author takes a place among them</h2>
<blockquote>I can see something of myself in this sketch. I am willing to look foolish, to lose my words, to need help, and to laugh when I have taken myself too seriously. I would rather sit down among people and learn how they see the world than stand apart and explain them.</blockquote>
<p>The comic role gives the author a way to examine his own need to appear clever. It raises a question for anyone who teaches. When the person with the least status speaks, can I listen with the same attention I give someone I admire?</p>
<h2>What changes when we think about disabled children?</h2>
<p>Carry that question into a room with disabled children. A child might answer by speaking, signing, looking toward a choice, using a communication device, or asking for more time. Some children need significant support. Each still has preferences, boundaries, relationships, and things they can teach us about how they want to be included. The adult’s task is to notice the child’s communication, make access easier, and take their yes and no seriously.</p>
<p>The comparison concerns the adult’s humility. A comic performance is a role. A disabled child is a person with an ordinary right to be heard, cared for, and taken seriously. Their dignity is present when they are joyful, bored, angry, funny, withdrawn, or simply asking to be left alone. They owe nobody a lesson in how to be good.</p>
<h2>Star Child and Flower Monkey</h2>
<p><strong>Star Child</strong> names the wonder a person can awaken in us. <strong>Flower Monkey</strong> names a tenderness and curiosity that can show itself in a quiet look, a joke, a refusal, or an invitation to play. I use these images for qualities any of us can show. In my faith, when something that comes through a person serves truth, mercy, freedom or care, I receive that fruit as belonging to God. The person’s worth is already there, even on a day when they have nothing to give.</p>
<p>Simplicity can hold more than we first see. A plain answer can show discernment. A laugh can restore ease. A refusal can teach a boundary. An unhurried game can turn a group of strangers into companions. Sometimes the wisdom belongs to the person who asks us to slow down.</p>
<h2>Practice · Let someone else set the pace</h2>
<ol><li>Notice one moment when you want to appear clever or in control. Let yourself ask a plain question or say you do not know.</li><li>Offer the other person a real choice and the means and time to answer in their own way.</li><li>Check the fruit. Did they have more room to choose, participate, or be left in peace?</li></ol>
<blockquote>Christ, give me enough humility to be taught, enough patience to listen, and enough love to make room for each person’s freedom. Amen.</blockquote>
</article>`;
  host.querySelector('[data-open-wisdom-video]').addEventListener('click',()=>{
    const frame=document.createElement('iframe');
    frame.src='https://www.youtube-nocookie.com/embed/jF-CkMpQtlY?rel=0';
    frame.title='Monty Python – Village Idiots';
    frame.setAttribute('allow','encrypted-media; picture-in-picture; fullscreen');
    frame.allowFullscreen=true;
    frame.style.cssText='display:block;width:100%;aspect-ratio:4/3;max-height:65vh;border:0;border-radius:12px;background:#0c141a';
    host.querySelector('[data-wisdom-player]').replaceChildren(frame);
  });
}

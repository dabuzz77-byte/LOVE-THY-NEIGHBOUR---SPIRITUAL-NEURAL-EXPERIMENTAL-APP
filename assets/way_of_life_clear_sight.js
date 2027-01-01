export function mountWayOfLife(host) {
  const art = new URL("./the-way-of-life-clear-sight.png", import.meta.url).href;
  const diagram = new URL("./the-way-of-life-clear-sight.svg", import.meta.url).href;
  host.innerHTML = `<article class="panel pad">
<h2>The Way of Life · Clear Sight and Shared Care</h2>
<p><em>The author’s testimony on following Jesus and recognizing the way of life across religious boundaries</em></p>
<figure><img src="${art}" alt="Jesus teaching by a stream as a listener sets a plank aside to help a neighbor" style="display:block;max-width:100%;height:auto"></figure>
<h3>Learn the difference from Jesus</h3>
<p>When I want to know the difference between good and evil, I look first at what Jesus does. He sees the person others pass over. He tells the truth to those with power. He gives people room to turn back and begin again. When I call him the Way, the Truth, and the Life, I mean that his example gives me something to follow when the choice is mine. Good is the way of life. Evil is the way of death. I learn to tell them apart by seeing what my choices do to living beings.</p>
<h3>Look at the heart and mind</h3>
<p>What I have understood from Jesus is that this way is alive in many people, including people beyond Christianity. I can confess Christ openly and recognize mercy, honesty, and courage in someone who understands God through a different tradition or uses different words. I look at what the heart is willing to love, what the mind is willing to reconsider, and how the person acts when someone needs them. I leave room for God to be present in ways I do not fully understand.</p>
<h3>Remove the plank first</h3>
<p>In Matthew 7:3–5, Jesus asks how I can help someone with a speck in their eye while a plank is obstructing my own. He asks me to clear my sight first so I can actually help. If I accuse someone of cruelty while enjoying the chance to humiliate them, my own conduct is where the teaching begins. Once I recognize it, I can change how I speak, repair what I have done, and see the other person’s need more clearly.</p>
<h3>The inward connection we share</h3>
<p>As I have come to know it, we are connected within ourselves as well as in the world we share. I call this connection an <em>internal internet</em>. When I turn toward another person in prayer, I understand myself to be reaching toward a real relationship that already exists within God. The person can be far away, unknown to me by name, or outside my religion. The connection is still there. This is part of what I mean when I say that the inner is also the outer.</p>
<h3>Give what you have received</h3>
<p>When I receive something of the Way, the Truth, and the Life, I can give it inwardly in prayer to those God loves. I can pray that truth reach a person in words they can hear, that courage find them in their circumstances, and that love meet them where they are. I leave room for their freedom and for the way God is already with them. I can also give outwardly through a fair hearing, an act of repair, or help they can use. Both belong to the same work of love.</p>
<h3>Practice</h3>
<p>Think of one person whose fault is easy for you to name. What is the plank you may be overlooking in yourself? Bring that person to mind in prayer. Then choose one outward act that would serve their good while keeping sight of the truth. Pay attention to how they receive it.</p>
<figure><a href="${diagram}"><img src="${diagram}" alt="Diagram showing the movement from Jesus’s example through self-examination to shared care" style="display:block;max-width:100%;height:auto"></a></figure>
</article>`;
}

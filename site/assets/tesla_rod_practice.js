export function mountTeslaRodPractice(host) {
  host.innerHTML = `<article class="panel pad">

<p>Build the form, isolate one working sensor, then find out what the instrument lets you notice.</p>
<figure><img src="assets/tesla-rod-photo.webp" style="display:block;width:100%;height:auto;border-radius:14px" alt="Tidied view of the original annotated rod, with its metal tip to the left and wrapped electronics end to the right"><figcaption>Tidied version of the supplied photograph, with its original callouts. The revised component key below describes what each arrow appears to point to.</figcaption></figure>
<h2>1. Read the rod from tip to grip</h2>
<figure>
<svg style="display:block;width:100%;height:auto;border-radius:14px" viewBox="0 0 840 440" role="img" aria-label="Photo-based map with four zones from left to right: metal tip, stone and quartz cluster, paired winding and flat spiral, wrapped grip with partly obscured attachments.">
<rect width="840" height="440" fill="#172c36"/>
<g fill="#f1c591" font-size="22" text-anchor="middle"><text x="100" y="55">Tip</text><text x="260" y="55">Front cluster</text><text x="471" y="55">Middle shaft</text><text x="712" y="55">Wrapped end</text></g>
<g stroke="#8ad5d0" stroke-width="2"><path d="M100 71V188M260 71V188M471 71V188M712 71V188"/></g>
<path d="M52 221H785" stroke="#a97149" stroke-width="24" stroke-linecap="round"/>
<path d="M52 221H112" stroke="#d0d7d9" stroke-width="15" stroke-linecap="round"/>
<path d="M584 221H785" stroke="#0c141a" stroke-width="40" stroke-linecap="round"/>
<g fill="none" stroke-width="4"><path d="M217 221q30-40 60 0t60 0 60 0 60 0 60 0 60 0" stroke="#eaa870"/><path d="M217 221q30 40 60 0t60 0 60 0 60 0 60 0 60 0" stroke="#8ad5d0"/><path d="M225 242h357" stroke="#ce8456"/></g>
<path d="M443 209l8 24 8-24 8 24 8-24 8 24 8-24" fill="none" stroke="#fff3cc" stroke-width="3"/>
<circle cx="522" cy="221" r="9" fill="#d5d5cb"/><path d="M241 210l12-15 10 15-10 15z" fill="#b9d3e3"/><circle cx="273" cy="208" r="9" fill="#8c9895"/>
<g fill="#eaf7f5" font-size="17" text-anchor="middle"><text x="102" y="295">Stepped metal tip</text><text x="102" y="323">Metal bands / fittings</text><text x="260" y="295">Stone and crystal labels</text><text x="260" y="323">Looped front attachment</text><text x="465" y="295">Cord and metal chain</text><text x="465" y="323">Lengthwise copper-colored wire</text><text x="465" y="351">Flat spiral and round disc</text><text x="712" y="295">Black wrap and exposed wire</text><text x="712" y="323">Rear attachments and module</text></g>
<text x="420" y="405" text-anchor="middle" fill="#9cc4c5" font-size="15">Approximate positions from the photograph · lines show placement</text>
</svg>
<figcaption>The photo shows the arrangement of the components. The wrapped sections conceal the connections, so the map records placement and the original labels.</figcaption>
</figure>
<h3>Revised component key</h3>
<table><thead><tr><th>Where to look</th><th>More precise wording</th></tr></thead><tbody>
<tr><td>Far left</td><td><strong>Stepped silver-colored end fitting.</strong> The neighboring arrow labeled “metal piece” points to the black-wrapped front section, which also has narrow exposed metal bands.</td></tr>
<tr><td>Front collar and underside</td><td><strong>Small pale gray piece at the collar</strong> (labeled stone), <strong>small blue-ringed feature near the collar</strong> (labeled quartz crystal), and <strong>dark attachment with a loop beneath the shaft</strong> (labeled atomizer). The photograph alone cannot identify the stone or crystal material or establish the attachment’s function.</td></tr>
<tr><td>Exposed middle</td><td><strong>Paired dark, winding strands on the wood-toned shaft</strong> (labeled dog-lead cord and metal chain). A <strong>copper-colored strand follows the shaft lengthwise</strong>. The “continuous” label describes the intended run, whose joints and endpoints are partly concealed.</td></tr>
<tr><td>Middle and wrap transition</td><td><strong>Flat copper-colored spiral</strong> where the photo labels a copper coil. A nearby <strong>round gray disc</strong> is visible. The “neodymium magnet” arrow lands farther right at the transition under the wrap, so the photo does not establish that the disc is the labeled magnet.</td></tr>
<tr><td>Wrapped end</td><td><strong>Overlapping black tape, exposed wire, and small attachments.</strong> The arrows labeled rear atomizer and CPU point into the partly exposed assembly. The specific electronic parts are too obscured to identify confidently.</td></tr>
<tr><td>Far right</td><td><strong>Black rectangular end module</strong> (labeled “smallest phone”). The photograph does not show a readable model marking or enough detail to confirm it is a phone.</td></tr>
</tbody></table>
<h2>2. Recreate the form in layers</h2>
<figure>
<svg style="display:block;width:100%;height:auto;border-radius:14px" viewBox="0 0 840 410" role="img" aria-label="Four construction layers: smooth shaft, opposed decorative windings, isolated sensor, and protected grip.">
<rect width="840" height="410" fill="#172c36"/>
<g fill="#e8f5f2" font-size="21"><text x="30" y="68">1  Shaft and rounded cap</text><text x="30" y="155">2  Paired windings</text><text x="30" y="242">3  Removable pickup coil</text><text x="30" y="329">4  Grip and lead support</text></g>
<g stroke="#ae7751" stroke-width="13" stroke-linecap="round"><path d="M345 61h432M345 148h432M345 235h432M345 322h432"/></g>
<path d="M345 61h45" stroke="#c8d3d3" stroke-width="18" stroke-linecap="round"/>
<g fill="none" stroke-width="4"><path d="M390 148q24-24 48 0t48 0 48 0 48 0 48 0 48 0" stroke="#eaa870"/><path d="M390 148q24 24 48 0t48 0 48 0 48 0 48 0 48 0" stroke="#8ad5d0"/><path d="M499 224l8 22 8-22 8 22 8-22 8 22 8-22v42h140" stroke="#ffe3a5"/></g>
<path d="M674 322h103" stroke="#0d151a" stroke-width="26" stroke-linecap="round"/><path d="M552 335h170v32h49" fill="none" stroke="#ffe3a5" stroke-width="3"/>
</svg>
<figcaption>The gold line in the last two rows represents the coil leads. Route them separately from the decorative strands and support them at the grip so a tug on the cable does not pull on the coil.</figcaption>
</figure>
<ol>
<li><strong>Start with the shaft.</strong> Use a smooth wood or plastic dowel and a rounded cap. Mark the tip, the central windings, and the grip with removable tape before attaching anything.</li>
<li><strong>Lay the caduceus.</strong> Mark regularly spaced crossings along the middle. Wind two cords in opposite directions, crossing at the marks. Use inert pieces for the stone and quartz positions if you want to match the silhouette. Keep any decorative metal clear of the sensor leads.</li>
<li><strong>Fit one working component.</strong> Fasten a classroom pickup coil in a removable nonconductive cradle. Leave its opening accessible so a small bar magnet can approach along its axis. Connect its two leads directly to a sensitive center-zero galvanometer.</li>
<li><strong>Finish the grip.</strong> Wrap for comfort and secure the cable near the grip. Use mock pieces for the phone, CPU, and atomizers if you want to preserve their appearance. Run the demonstration with the coil and meter alone, using hand motion as the input.</li>
</ol>
<h2>3. Send a movement and receive a reading</h2>
<figure>
<svg style="display:block;width:100%;height:auto;border-radius:14px" viewBox="0 0 840 315" role="img" aria-label="A moving bar magnet changes magnetic flux through a coil connected by two wires to a meter.">
<rect width="840" height="315" fill="#172c36"/>
<g fill="#eaf7f5" text-anchor="middle" font-size="22"><text x="150" y="62">Send</text><text x="419" y="62">Couple</text><text x="700" y="62">Receive</text></g>
<path d="M68 151h78v48H68z" fill="#cc705e"/><path d="M146 151h78v48h-78z" fill="#488da0"/>
<text x="107" y="183" fill="white" font-size="21" text-anchor="middle">S</text><text x="185" y="183" fill="white" font-size="21" text-anchor="middle">N</text>
<path d="M248 175h100m-15-12 15 12-15 12" fill="none" stroke="#8ad5d0" stroke-width="4"/>
<g fill="none" stroke="#f1c591" stroke-width="4"><ellipse cx="387" cy="175" rx="14" ry="40"/><ellipse cx="409" cy="175" rx="14" ry="40"/><ellipse cx="431" cy="175" rx="14" ry="40"/><ellipse cx="453" cy="175" rx="14" ry="40"/><path d="M387 215v25h274v-31m-208-74v-24h281v98"/></g>
<rect x="647" y="131" width="103" height="79" rx="10" fill="#243d48" stroke="#8ad5d0" stroke-width="3"/><path d="M665 174q33-38 67 0m-33 17 17-34" fill="none" stroke="#fff1ce" stroke-width="3"/>
<g fill="#b9d4d5" font-size="16" text-anchor="middle"><text x="150" y="279">Move the magnet</text><text x="419" y="279">Flux through the coil changes</text><text x="700" y="279">The needle shows a pulse</text></g>
</svg>
<figcaption>As the magnet approaches or withdraws, changing magnetic flux induces a voltage at the coil. The meter shows the response. The sign depends on which pole faces the coil and how the leads are connected. <a href="https://openstax.org/books/university-physics-volume-2/pages/13-1-faradays-law">OpenStax · Faraday’s law</a></figcaption>
</figure>
<h3>Alternate diagram · Send and receive in motion</h3>
<figure><svg style="display:block;width:100%;height:auto;border-radius:14px;background:#172c36" viewBox="0 0 840 290" role="img" aria-label="An axial bar magnet travels through a stationary coil. A meter deflects in one direction as flux increases, returns to zero at the midpoint, and deflects in the opposite direction as flux decreases.">
<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0l8 4-8 4z" fill="#8ad5d0"/></marker></defs>
<g fill="#f1c591" font-size="23" text-anchor="middle"><text x="151" y="43">SEND</text><text x="331" y="43">COIL</text><text x="690" y="43">RECEIVE</text></g>
<path d="M58 162h495" stroke="#8ad5d0" stroke-dasharray="5 8" marker-end="url(#arrow)" opacity=".65"/>
<g fill="none" stroke="#d49763" stroke-width="4"><ellipse cx="303" cy="162" rx="15" ry="51"/><ellipse cx="317" cy="162" rx="15" ry="51"/><ellipse cx="331" cy="162" rx="15" ry="51"/><ellipse cx="345" cy="162" rx="15" ry="51"/><ellipse cx="359" cy="162" rx="15" ry="51"/><path d="M303 213v38h338v-37m-282-1v22h382v-21"/></g>
<g id="magnet" transform="translate(99 162)"><rect x="-48" y="-18" width="96" height="36" rx="7" fill="#517e9d"/><path d="M0-18h41q7 0 7 7v22q0 7-7 7H0z" fill="#b9554c"/><g text-anchor="middle" fill="white" font-size="17"><text x="-24" y="6">S</text><text x="24" y="6">N</text></g></g>
<g fill="none" stroke="#efbd8a" stroke-width="3"><path d="M303 162a15 51 0 0 0 15 51M317 162a15 51 0 0 0 15 51M331 162a15 51 0 0 0 15 51M345 162a15 51 0 0 0 15 51M359 162a15 51 0 0 0 15 51"/></g>
<rect x="605" y="81" width="170" height="137" rx="15" fill="#233d49" stroke="#8ad5d0" stroke-width="2"/>
<path d="M635 161q55-86 110 0" fill="none" stroke="#e9f7f4" stroke-width="2"/><g fill="#e9f7f4" text-anchor="middle" font-size="17"><text x="635" y="176">−</text><text x="690" y="121">0</text><text x="745" y="176">+</text><text x="690" y="207">Induced voltage</text></g>
<path id="needle" d="M690 187v-55" stroke="#ffca93" stroke-width="4" stroke-linecap="round"/><circle cx="690" cy="187" r="5" fill="#ffca93"/>
</svg>
<div style="display:flex;align-items:center;flex-wrap:wrap;gap:1rem;padding:.7rem 0"><button id="play" type="button">Play animation</button><span id="phase" aria-live="off">Ready · magnet stationary</span></div><figcaption>Press Play animation. Watch the first deflection as the magnet approaches the coil, the momentary zero near the midpoint, and the opposite deflection as the magnet moves away. Direction depends on the magnet pole and meter leads.</figcaption></figure>
<table><thead><tr><th>Try this</th><th>Watch for</th></tr></thead><tbody><tr><td>Hold the magnet still</td><td>The needle settles near baseline.</td></tr><tr><td>Approach, pause, then withdraw</td><td>Two brief deflections in opposite directions.</td></tr><tr><td>Flip the magnet and repeat</td><td>The pulse directions reverse relative to the previous trial.</td></tr><tr><td>Have a partner send one or two pulses out of view</td><td>Write what the meter showed before comparing notes.</td></tr></tbody></table>
<p><strong>Where displacement fits.</strong> This experiment demonstrates magnetic induction. In Maxwell’s equations, displacement current describes how a changing electric field contributes to a magnetic field, such as in the gap of a charging capacitor. The two ideas belong to the same field theory and can be studied in separate demonstrations. <a href="https://openstax.org/books/university-physics-volume-2/pages/16-1-maxwells-equations-and-electromagnetic-waves">OpenStax · Maxwell’s equations</a></p>
<h2>4. Spirit and matter · Faith by its fruits</h2>
<p>A walking stick extends touch into the ground ahead. A pickup coil extends observation into changes the hand alone cannot register. In both cases, learning to receive means discovering what moves the instrument and what merely moves your expectations.</p>
<p>Hold the rod and offer one intention. “Let me notice what needs care.” Record what you intended, what the meter showed, and what you felt in separate lines. Then choose an action you can check. If you notice a loose winding, secure it and test the grip again. Faith can direct attention, attention can guide the hand, and the hand can make a material change. Any proposed physical effect of intention alone remains a question for a controlled test.</p>
<blockquote>What did I send? What did I actually receive? What will I do with it that serves life?</blockquote>
<h2>5. Lay out the bench before testing</h2>
<figure>
<svg style="display:block;width:100%;height:auto;border-radius:14px" viewBox="0 0 840 300" role="img" aria-label="Bench layout with a stationary rod, a removable coil at the left end, two leads to a meter, and a marked approach path for the magnet.">
<rect width="840" height="300" fill="#172c36"/>
<g fill="#eaf7f5" font-size="20"><text x="36" y="58">Magnet path</text><text x="313" y="58">Fixed coil</text><text x="562" y="139">Rod held still</text><text x="620" y="235">Meter</text></g>
<path d="M55 116H326m-16-11 16 11-16 11" fill="none" stroke="#8ad5d0" stroke-width="3"/>
<path d="M95 105v22m70-22v22m70-22v22" stroke="#8ad5d0" stroke-width="2"/>
<path d="M364 116h409" stroke="#a97149" stroke-width="15" stroke-linecap="round"/>
<g fill="none" stroke="#f1c591" stroke-width="4"><ellipse cx="347" cy="116" rx="9" ry="23"/><ellipse cx="363" cy="116" rx="9" ry="23"/><ellipse cx="379" cy="116" rx="9" ry="23"/><path d="M347 140v64h232m-200-64v46h200"/></g>
<rect x="580" y="171" width="117" height="49" rx="8" fill="#294754" stroke="#8ad5d0" stroke-width="3"/>
<path d="M602 203q35-31 69 0m-34 3 14-19" fill="none" stroke="#f1c591" stroke-width="2"/>
<text x="36" y="261" fill="#b9d4d5" font-size="16">Use the same approach path and starting point on each trial.</text>
</svg>
<figcaption>Support the rod on the bench and place the meter where the receiver can see it. Keep the original rod nearby as a reference for the form. Use the separate coil assembly for the measurements.</figcaption>
</figure>
<h3>Check the signal before dressing the rod</h3>
<p>Test the coil and meter on the bench before fastening the coil to the rod. Check that the needle rests near zero. Move the magnet in and out three times with the same pole forward and confirm that each pass produces the expected pair of deflections. Then fit the coil and repeat the check. If a reading changes when you touch the cable, secure the leads and retest. Change one thing at a time so you can trace what made the difference.</p>
<h2>6. Can the receiver tell what was sent?</h2>
<ol>
<li>Make six cards with two marked <strong>still</strong>, two <strong>one pass</strong>, and two <strong>two passes</strong>. Shuffle them. A pass means approach, pause, and withdraw.</li>
<li>The sender draws one card per trial and follows it during a fixed observation window. The receiver watches the meter with the sender’s hands out of view.</li>
<li>Before seeing each card, the receiver records their answer and whether the display was clear or uncertain. Compare answers only after all six trials.</li>
<li>Repeat at a greater distance while keeping the pace and coil orientation the same. Record where the pattern becomes harder to read. Six trials let you practice the method and spot setup problems. More independent trials are needed to estimate reliability.</li>
</ol>
<table><thead><tr><th>Trial</th><th>Starting distance</th><th>Card drawn</th><th>Meter response</th><th>Receiver’s answer</th></tr></thead><tbody><tr><td>1</td><td>_____</td><td>_____</td><td>_____</td><td>_____</td></tr><tr><td>2</td><td>_____</td><td>_____</td><td>_____</td><td>_____</td></tr><tr><td>3–6</td><td colspan="4">Repeat these fields in your notebook.</td></tr></tbody></table>
<h3>Carry the practice back into daily life</h3>
<p>After the final trial, write three sentences. <strong>Observation.</strong> What did I actually notice? <strong>Interpretation.</strong> What might account for it? <strong>Action.</strong> What will I check or do next? Use the same questions when you feel an impression during prayer. If your intention is care, give it a specific fruit you can return to and see.</p>
</article>`;
  const play=host.querySelector('#play');
  const magnet=host.querySelector('#magnet');
  const needle=host.querySelector('#needle');
  const phase=host.querySelector('#phase');
  let frame=0, elapsed=0, last=null, playing=false;
  const duration=8000;
  function draw(ms){
    const t=ms/1000;
    const u=Math.max(0,Math.min(1,(t-1)/6));
    const x=99+464*u;
    const distance=(x-331)/52;
    // The illustrative axial flux is symmetric about the coil centre.
    // The induced voltage follows the negative time derivative of that flux.
    const voltage=u>0&&u<1 ? -3*distance/Math.pow(1+distance*distance,2.5) : 0;
    magnet.setAttribute('transform','translate('+x.toFixed(2)+' 162)');
    needle.setAttribute('transform','rotate('+(voltage*53).toFixed(2)+' 690 187)');
    const label=t<=1?'Ready · magnet stationary':t>=7?'Finished · meter returns to zero':Math.abs(distance)<.2?'At the coil centre · near zero':distance<0?'Approaching · first deflection':'Leaving · opposite deflection';
    if(phase.textContent!==label) phase.textContent=label;
  }
  function tick(now){
    if(last!==null) elapsed+=now-last;
    last=now;
    draw(Math.min(duration,elapsed));
    if(elapsed>=duration){playing=false;play.textContent='Replay animation';return;}
    frame=requestAnimationFrame(tick);
  }
  play.addEventListener('click',()=>{
    if(playing){cancelAnimationFrame(frame);playing=false;play.textContent='Resume animation';return;}
    if(elapsed>=duration)elapsed=0;
    last=null;playing=true;play.textContent='Pause animation';frame=requestAnimationFrame(tick);
  });
}

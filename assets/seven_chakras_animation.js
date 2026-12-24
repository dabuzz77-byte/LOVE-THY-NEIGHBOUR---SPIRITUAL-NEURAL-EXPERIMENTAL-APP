export function mountSevenChakras(details) {
  const canvas = details.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const toggle = details.querySelector('button');
  const showFigure = details.querySelector('[data-show-figure]');
  showFigure.onclick = () => canvas.scrollIntoView({block:'start'});
  const names = ['Crown','Brow','Throat','Heart','Solar plexus','Sacral','Root'];
  const colors = ['#b693ef','#8289f5','#68d0f5','#7ee6a7','#f7d671','#f7a565','#f3798a'];
  const cube = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  const pyramid = [[-1,.7,-1],[1,.7,-1],[1,.7,1],[-1,.7,1],[0,-1.45,0]];
  const cubeFaces = [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]];
  const pyramidFaces = [[0,3,2,1],[0,1,4],[1,2,4],[2,3,4],[3,0,4]];
  function rotate([x,y,z], angle, tilt) {
    const a = x * Math.cos(angle) + z * Math.sin(angle);
    const b = z * Math.cos(angle) - x * Math.sin(angle);
    return [a,y * Math.cos(tilt) - b * Math.sin(tilt),b * Math.cos(tilt) + y * Math.sin(tilt)];
  }
  function project([x,y,z]) {
    const p = 190 / (190 - z);
    return [x*p,y*p];
  }
  function addFaces(items, vertices, faces, centre, size, spin, hue) {
    const points = vertices.map(v => rotate(v,spin,.55).map((a,i) => a*size+centre[i]));
    for (const indices of faces) {
      const face = indices.map(i => points[i]);
      const [a,b,c] = face;
      const normalZ = (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      if (normalZ >= 0) continue;
      const depth = face.reduce((sum,p) => sum+p[2],0)/face.length;
      items.push({depth, paint() {
        ctx.beginPath();
        face.map(project).forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
        ctx.closePath();
        const light = Math.min(66,32+Math.abs(normalZ)/(size*size)*8);
        ctx.fillStyle = 'hsl('+hue+' 80% '+light+'%)';
        ctx.fill();
        ctx.strokeStyle = 'hsl('+hue+' 93% 82% / .78)';
        ctx.lineWidth = .8;
        ctx.stroke();
      }});
    }
  }
  function circle(x,y,r,fill) {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle=fill; ctx.fill();
  }
  function chamber(index,t) {
    const y = [92, 205, 322, 435, 547, 665, 773][index];
    ctx.save();
    ctx.translate(333,y);
    const ambient = ctx.createRadialGradient(0,0,12,0,0,95);
    ambient.addColorStop(0,colors[index]+'45');
    ambient.addColorStop(1,colors[index]+'00');
    circle(0,0,95,ambient);
    const glass = ctx.createRadialGradient(-17,-22,3,0,0,52);
    glass.addColorStop(0,'#354260');
    glass.addColorStop(.78,'#111c32');
    glass.addColorStop(1,'#26344d');
    circle(0,0,51,glass);
    ctx.beginPath(); ctx.arc(0,0,51,0,Math.PI*2); ctx.clip();
    ctx.beginPath(); ctx.ellipse(0,0,39,14,-.24,0,Math.PI*2);
    ctx.strokeStyle='#9eb9dc40'; ctx.setLineDash([2,4]); ctx.stroke(); ctx.setLineDash([]);
    const angle = t*.9+index*.58;
    const orbit = (phase,r,offset) => rotate([r*Math.cos(phase),offset,r*Math.sin(phase)],0,.42);
    const items = [];
    addFaces(items,cube,cubeFaces,orbit(angle,24,-5),9,angle*1.5,213);
    addFaces(items,pyramid,pyramidFaces,orbit(angle+Math.PI,24,6),10,-angle*1.7,146);
    const red = orbit(angle-1.65,20,0);
    items.push({depth:red[2],paint() {
      const [x,y] = project(red),r = 6.6*190/(190-red[2]);
      const shade = ctx.createRadialGradient(x-r*.34,y-r*.35,0,x,y,r);
      shade.addColorStop(0,'#ffd9d6'); shade.addColorStop(.33,'#ff686c'); shade.addColorStop(1,'#a3103c');
      circle(x,y,r,shade);
    }});
    items.sort((a,b) => a.depth-b.depth).forEach(item=>item.paint());
    ctx.restore();
    ctx.save(); ctx.shadowColor='#eef4ff'; ctx.shadowBlur=17;
    ctx.beginPath(); ctx.arc(333,y,52,0,Math.PI*2);
    ctx.strokeStyle='#f8fbff'; ctx.lineWidth=2.4; ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(389,y); ctx.lineTo(503,y); ctx.strokeStyle='#9fbada70'; ctx.stroke();
    ctx.font='22px Georgia'; ctx.fillStyle='#f2f2fa'; ctx.fillText(names[index],514,y+7);
  }
  function drawBody() {
    ctx.save();
    ctx.translate(333, 0);
    const silhouette = new Path2D('M 0 126 C -37 126 -58 152 -59 187 L -58 207 Q -72 201 -68 221 Q -65 239 -54 240 Q -47 264 -25 279 L -28 309 Q -41 323 -73 332 Q -109 339 -122 365 Q -138 386 -142 432 L -155 510 Q -163 544 -166 581 L -173 633 Q -192 656 -199 681 Q -205 696 -198 698 L -183 679 Q -190 710 -181 710 L -168 687 Q -168 706 -163 705 L -155 685 Q -143 679 -144 660 L -132 624 L -113 562 Q -103 529 -100 500 L -88 425 Q -85 472 -75 521 Q -73 557 -88 597 Q -103 641 -104 695 Q -103 735 -88 778 L -74 825 Q -73 850 -67 883 L -63 914 Q -72 925 -76 940 Q -76 949 -60 949 L -29 949 Q -19 949 -18 940 Q -18 931 -28 919 L -27 881 Q -25 855 -30 826 L -26 791 Q -24 770 0 756 Q 24 770 26 791 L 30 826 Q 25 855 27 881 L 28 919 Q 18 931 18 940 Q 19 949 29 949 L 60 949 Q 76 949 76 940 Q 72 925 63 914 L 67 883 Q 73 850 74 825 L 88 778 Q 103 735 104 695 Q 103 641 88 597 Q 73 557 75 521 Q 85 472 88 425 L 100 500 Q 103 529 113 562 L 132 624 L 144 660 Q 143 679 155 685 L 163 705 Q 168 706 168 687 L 181 710 Q 190 710 183 679 L 198 698 Q 205 696 199 681 Q 192 656 173 633 L 166 581 Q 163 544 155 510 L 142 432 Q 138 386 122 365 Q 109 339 73 332 Q 41 323 28 309 L 25 279 Q 47 264 54 240 Q 65 239 68 221 Q 72 201 58 207 L 59 187 C 58 152 37 126 0 126 Z');
    const fill = ctx.createLinearGradient(-170,0,170,0);
    fill.addColorStop(0,'#283449'); fill.addColorStop(.34,'#60788b'); fill.addColorStop(.59,'#9daaaa'); fill.addColorStop(.8,'#52677a'); fill.addColorStop(1,'#263549');
    ctx.fillStyle=fill; ctx.fill(silhouette);
    ctx.save(); ctx.clip(silhouette);
    function model(x,y,rx,ry,color) {
      ctx.save(); ctx.translate(x,y);ctx.scale(rx,ry);
      const light=ctx.createRadialGradient(0,0,0,0,0,1);
      light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
      circle(0,0,1,light);ctx.restore();
    }
    for (const side of [-1,1]) {
      model(side*92,372,53,49,'#dae0d755');
      model(side*59,438,58,90,'#cad6d534');
      model(side*74,563,32,120,'#0b162982');
      model(side*125,455,34,98,'#d1dad844');
      model(side*151,588,27,77,'#121d3266');
      model(side*55,711,48,116,'#d6e1df42');
      model(side*57,854,26,77,'#131e385f');
    }
    model(-21,187,39,66,'#e3dfcf78');
    model(0,294,44,35,'#1a243b70');
    model(0,559,75,155,'#bbc7c433');
    ctx.restore();
    ctx.strokeStyle='#b5cee2aa';ctx.lineWidth=1.4;ctx.stroke(silhouette);
    const contours=new Path2D('M -47 192 Q -32 187 -22 194 M 22 194 Q 32 187 47 192 M -39 243 Q 0 267 39 243 M -29 291 Q -20 317 -5 332 M 29 291 Q 20 317 5 332 M -93 352 Q -61 330 -17 350 M 93 352 Q 61 330 17 350 M -82 460 Q -58 478 -31 474 M 82 460 Q 58 478 31 474 M -86 625 Q -66 647 -43 645 M 86 625 Q 66 647 43 645 M -71 811 Q -53 824 -34 817 M 71 811 Q 53 824 34 817');
    ctx.strokeStyle='#202b3e60';ctx.lineWidth=2;ctx.stroke(contours);
    ctx.restore();
  }
  function draw(t) {
    const background=ctx.createLinearGradient(0,0,720,960);
    background.addColorStop(0,'#151a31'); background.addColorStop(1,'#080d18');
    ctx.fillStyle=background; ctx.fillRect(0,0,720,960);
    ctx.fillStyle='#afbad455';
    for(let i=0;i<145;i++)ctx.fillRect((i*173+53)%720,(i*271+11)%960,i%6===0?2:1,1);
    drawBody();
    ctx.beginPath(); ctx.moveTo(333,43); ctx.lineTo(333,779); ctx.strokeStyle='#b3bfd75e'; ctx.stroke();
    names.forEach((_,i)=>chamber(i,t));
  }
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time = 0, last = null, frame = null;
  function tick(now) {
    if (last !== null) time += Math.min((now - last) / 1000, .05);
    last = now;
    draw(time);
    frame = requestAnimationFrame(tick);
  }
  function update() {
    toggle.textContent = paused ? 'Play' : 'Pause';
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    last = null;
    if (details.open && !paused) frame = requestAnimationFrame(tick);
  }
  toggle.onclick = () => { paused = !paused; update(); };
  details.addEventListener('toggle', update);
  draw(0);
  update();
  return () => {
    if (frame !== null) cancelAnimationFrame(frame);
    details.removeEventListener('toggle', update);
    toggle.onclick = null;
    showFigure.onclick = null;
  };
}

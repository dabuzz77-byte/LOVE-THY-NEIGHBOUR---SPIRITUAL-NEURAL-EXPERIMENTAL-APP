export function mountSevenChakras(details) {
  const canvas = details.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const toggle = details.querySelector('button');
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
    const outline = new Path2D('M 0 121 C -47 121 -69 154 -69 200 C -69 234 -54 267 -31 284 L -34 309 C -47 320 -76 324 -100 338 C -127 354 -139 384 -145 423 L -171 559 L -185 655 C -189 682 -202 706 -190 718 C -180 729 -158 707 -152 685 L -131 615 L -96 484 C -91 540 -89 591 -100 646 C -110 696 -108 732 -94 771 L -68 914 Q -63 942 -49 944 L -26 944 Q -20 938 -22 922 L -32 810 Q -32 787 0 768 Q 32 787 32 810 L 22 922 Q 20 938 26 944 L 49 944 Q 63 942 68 914 L 94 771 C 108 732 110 696 100 646 C 89 591 91 540 96 484 L 131 615 L 152 685 C 158 707 180 729 190 718 C 202 706 189 682 185 655 L 171 559 L 145 423 C 139 384 127 354 100 338 C 76 324 47 320 34 309 L 31 284 C 54 267 69 234 69 200 C 69 154 47 121 0 121 Z');
    const fill = ctx.createLinearGradient(-192,0,192,0);
    fill.addColorStop(0,'#172b45'); fill.addColorStop(.5,'#304966'); fill.addColorStop(1,'#172b45');
    ctx.fillStyle=fill; ctx.fill(outline);
    ctx.strokeStyle='#9fbada'; ctx.lineWidth=1.6; ctx.shadowColor='#73a6f2';ctx.shadowBlur=13;ctx.stroke(outline);ctx.shadowBlur=0;
    const contours = new Path2D('M -30 290 Q 0 305 30 290 M -112 361 Q -64 340 -34 350 M 112 361 Q 64 340 34 350 M -85 533 Q -58 555 -38 552 M 85 533 Q 58 555 38 552 M -92 691 Q -68 706 -47 706 M 92 691 Q 68 706 47 706');
    ctx.strokeStyle='#9fbada60';ctx.lineWidth=1.1;ctx.stroke(contours);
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
  };
}

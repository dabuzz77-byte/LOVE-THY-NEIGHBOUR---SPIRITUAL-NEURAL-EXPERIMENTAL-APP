export function mountCavePurification(host) {
  const frame = document.createElement('iframe');
  frame.title = 'Cave animation and guided reflection';
  frame.src = new URL('./cave-reflection.html', import.meta.url).href;
  frame.allowFullscreen = true;
  frame.style.cssText = 'display:block;width:100%;height:clamp(460px,75vh,900px);border:0;border-radius:14px;background:#10171e';
  host.replaceChildren(frame);
}

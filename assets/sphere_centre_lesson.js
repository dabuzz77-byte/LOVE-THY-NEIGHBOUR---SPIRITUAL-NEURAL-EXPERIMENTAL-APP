export function mountSphereCentreLesson(host) {
  const frame = document.createElement('iframe');
  frame.title = 'Sphere of Potential diagram study and visualization practice';
  frame.src = new URL('./sphere-of-potential-centre-field-return-study.html', import.meta.url);
  frame.style.cssText = 'display:block;width:100%;height:80vh;min-height:480px;border:0';
  let observer;
  function fitStudy() {
    observer?.disconnect();
    const page = frame.contentDocument?.querySelector('main');
    if (!page) return;
    function resize() {
      frame.style.height = Math.ceil(page.getBoundingClientRect().bottom + 32) + 'px';
    }
    observer = new ResizeObserver(resize);
    observer.observe(page);
    resize();
  }
  frame.addEventListener('load', fitStudy);
  host.replaceChildren(frame);
  return () => {
    frame.removeEventListener('load', fitStudy);
    observer?.disconnect();
    frame.remove();
  };
}

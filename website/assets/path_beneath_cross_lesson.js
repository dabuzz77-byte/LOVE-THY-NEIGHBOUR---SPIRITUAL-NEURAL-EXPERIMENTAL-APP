export function mountPathBeneathCrossLesson(host) {
  const frame = document.createElement('iframe');
  frame.title = 'The Path Beneath the Cross illustrated lesson';
  frame.src = new URL('./the-path-beneath-the-cross-study.html', import.meta.url);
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

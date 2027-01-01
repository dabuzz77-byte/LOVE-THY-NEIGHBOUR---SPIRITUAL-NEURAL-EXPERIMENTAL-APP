export async function mountPathBeneathCrossLesson(host) {
  const study = new URL('./the-path-beneath-the-cross-study.html', import.meta.url);
  const response = await fetch(study);
  if (!response.ok) throw Error('The illustrated lesson could not load.');
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const image = page.querySelector('figure img');
  image.src = new URL(image.getAttribute('src'), study).href;
  const section = document.createElement('article');
  const shadow = section.attachShadow({mode:'open'});
  const style = page.querySelector('style');
  style.textContent = style.textContent.replace('body{', ':host{display:block;');
  shadow.append(style, page.querySelector('main'));
  host.replaceChildren(section);
  return () => section.remove();
}

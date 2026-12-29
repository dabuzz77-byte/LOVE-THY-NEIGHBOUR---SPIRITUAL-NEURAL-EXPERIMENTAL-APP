function connectLocalVideo(host) {
  const input = host.querySelector('[data-original-file]');
  const video = host.querySelector('[data-original-video]');
  const status = host.querySelector('[data-original-status]');
  let url;
  function release() {
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.hidden = true;
    if (url) URL.revokeObjectURL(url);
    url = undefined;
  }
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    release();
    url = URL.createObjectURL(file);
    video.src = url;
    video.hidden = false;
    status.textContent = 'Selected locally: ' + file.name;
  };
  video.onerror = () => { if (url) status.textContent = 'This browser could not play the selected file.'; };
  return () => { input.onchange = null; video.onerror = null; release(); };
}
export function mountBeAnOriginal(host) {
  host.innerHTML = `<article class="panel pad">
<h2>Be an Original</h2>
<p>Pay attention to what you notice that others might miss. When a song, a story, or someone else’s work moves you, ask what it stirred in you. Then give that feeling a form drawn from your own experience.</p>
<p><a href="https://www.youtube.com/watch?v=epvRvotlZg0">Watch Sia’s “Original” lyric video on YouTube</a></p>
<p><label>Choose a video from your device <input type="file" accept="video/mp4,video/webm" data-original-file></label></p><video controls playsinline hidden data-original-video style="width:100%;height:auto" aria-label="Local video"></video><p role="status" data-original-status></p><h3>Practice</h3>
<p>Make one small thing from an observation only you could describe in your own words. Give it time to take shape before asking whether it will impress anyone. Then ask what it gives to the person who encounters it.</p>
</article>`;
  return connectLocalVideo(host);
}

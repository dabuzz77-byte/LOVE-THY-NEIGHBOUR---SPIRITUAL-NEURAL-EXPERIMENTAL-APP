export function mountOneOfUs(host) {
  host.innerHTML = "\n<p>Joan Osborne sings a question that brings the divine within reach of ordinary life. Imagine meeting God where you wait for the bus, buy your groceries, or sit beside someone whose name you never learn. What would change about the way you pay attention?</p>\n<figure>\n<figcaption><strong>Listening study · Joan Osborne, “One of Us”</strong></figcaption>\n<p>Listen for how the directness of Osborne’s voice makes the song feel like a question asked in conversation. As the arrangement fills out, notice whether the question feels more personal or more shared. After listening, name the person you found yourself picturing.</p>\n<div class=\"one-of-us-local-player\"><label>Play your copy of the video <input type=\"file\" accept=\"video/mp4,.mp4\"></label><video hidden controls playsinline preload=\"metadata\" aria-label=\"One of Us local video\" style=\"display:block;width:100%;max-width:820px;margin-top:1rem\" ></video><p role=\"status\"></p></div><a href=\"https://www.youtube.com/watch?v=aDdOnl0bHO4\" target=\"_blank\" rel=\"noopener noreferrer\">Watch the supplied music video on YouTube</a>\n</figure>\n<h2>Love thy neighbour begins with the person you nearly miss</h2>\n<p>In Matthew 25:35–40, Jesus joins the way we receive him to the way we receive people who are hungry, strangers, or in need. Read alongside that passage, the song asks what we owe someone before we know their story. You can offer a seat, make room in the conversation, or listen without trying to finish the other person’s sentence.</p>\n<h2>Souls over digits</h2>\n<p>A queue tells you how long you may have to wait. It tells you little about the person next to you. The app’s principle of souls over digits begins when a count or a category has done its job and you still make room for the person. Try asking what would help and give them time to answer in their own words.</p>\n<h2>The mustard seed in practice</h2>\n<ol>\n<li><strong>Notice.</strong> Recall one ordinary encounter you barely registered today.</li>\n<li><strong>Question your first impression.</strong> Write down what you actually saw and what you assumed.</li>\n<li><strong>Respond.</strong> Choose one small act of care the person can freely accept or decline. Afterwards, ask yourself whether you listened to what they wanted.</li>\n</ol>\n<h2>With dear thanks to Joan Osborne and everyone who made the recording</h2>\n<p>Joan, thank you for singing this question with such warmth and candour. Thank you to Eric Bazilian, who wrote the song and sang backing vocals, to bassist Mark Egan and backing vocalist Rob Hyman, and to producer Rick Chertoff. Thank you to recording engineer James Tuttle and mixing engineer William Wittman.</p>\n<p>Thanks to Blue Gorilla and Mercury Records for the original release, to Universal Music Group for making the recording available on YouTube, and to the musicians, studio staff, video crew, and release teams whose work brought it to listeners.</p>\n<p><a href=\"https://www.youtube.com/watch?v=M6te4xieQDg\">Recording credits from Universal Music Group</a> · <a href=\"https://musicbrainz.org/release/ffb9153d-6d70-4ba1-bf0f-09654acad8e7\">Original release credits</a></p>\n<h2>A prayer</h2>\n<p>Lord Jesus, thank you for ordinary company and for the music that teaches us to listen. When we hurry past someone, give us the patience to see them again. May the person beside us receive the same tenderness we would hope to receive from you. Amen.</p>\n";
  const player = host.querySelector('.one-of-us-local-player');
  const picker = player.querySelector('input');
  const video = player.querySelector('video');
  const status = player.querySelector('[role="status"]');
  video.style.display = 'none';
  let objectUrl;
  function unload() {
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = undefined;
  }
  picker.addEventListener('change', () => {
    const file = picker.files[0];
    if (!file) return;
    unload();
    objectUrl = URL.createObjectURL(file);
    video.src = objectUrl;
    video.hidden = false;
    video.style.display = 'block';
    status.textContent = file.name + ' is ready to play.';
  });
  video.addEventListener('error', () => {
    status.textContent = 'The selected video could not be played.';
  });
  return unload;
}


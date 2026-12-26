export function mountLordsPrayerShaman(host) {
  host.innerHTML = "<style>.shaman-lesson img{display:block;max-width:100%;height:auto}.shaman-lesson iframe:not([hidden]){display:block;margin-top:.75rem}</style><article class=\"shaman-lesson\">\n\n<p>What does it mean to become a channel for God’s will? Begin with the order of Jesus’ prayer. Before you ask for deliverance, ask that God’s will be done. Then ask for daily bread, forgiveness and the strength to resist temptation. Each petition brings the person praying into the work.</p>\n<h2>Praying across distance</h2>\n<p>You can pray for someone you cannot reach. Ask for the harm to stop, for those in danger to find shelter, and for those doing harm to turn away from it. In the author’s faith, God can act beyond our sight and may answer through a person already in a position to help. A sense of certainty during prayer cannot tell you what happened elsewhere or authorize action against someone.</p>\n<h2>Discernment when the feeling is strong</h2>\n<p>“Shaman” is used here as the author’s metaphor for a person who listens, prays and serves. If the label “witchcraft” comes up, bring the question back to conduct. Can you give an honest account of what you intend? Does the action protect people? Can you accept correction? In this lesson, the mustard seed grows through small, accountable acts of mercy. If help can pass through you, it might be a phone call, a meal, or an apology you have put off.</p>\n<blockquote>Pray for deliverance → examine your intent → choose one act of care → check what actually changed.</blockquote>\n<h2>Listening and reflection</h2>\n<p>The supplied video is credited to Mefjus. Use it as a prompt to notice how intensity affects your judgment. After listening, sit quietly and ask what you would choose if you felt no urgency to prove your power.</p>\n<figure>\n<button type=\"button\" data-mefjus-toggle>Load Mefjus video</button><iframe hidden width=\"960\" height=\"540\" style=\"width:100%;height:auto;aspect-ratio:16/9;border:0\" data-src=\"https://www.youtube-nocookie.com/embed/xRwu5ifq5UY\" title=\"Mefjus — Suicide Bassline (official video)\" referrerpolicy=\"strict-origin-when-cross-origin\" allow=\"encrypted-media; picture-in-picture; fullscreen\" allowfullscreen></iframe>\n<figcaption>Mefjus · <cite>Suicide Bassline</cite> (official video)</figcaption>\n</figure>\n<p><a href=\"https://www.youtube.com/watch?v=xRwu5ifq5UY\">Watch the supplied Mefjus video on YouTube</a></p>\n<h2>Objects for reflection</h2>\n<figure><img src=\"/assets/field-of-faith-photo.webp\" alt=\"Photograph of the Field of Faith prop\"><figcaption>The Field of Faith prop recalls the earlier lesson’s change in purpose from disruption to repair.</figcaption></figure>\n<figure><img src=\"/assets/tesla-rod-photo.webp\" alt=\"Photograph of the field induction rod\"><figcaption>The field induction rod recalls a distinction from the Tesla Rod lesson. A meter can register a local physical change. Intercessory prayer belongs to a different kind of inquiry.</figcaption></figure>\n<h2>Prayer</h2>\n<blockquote>Father, thy will be done. Give bread to those in need and shelter to those in danger. Forgive us where we have wanted revenge. Deliver us from evil, and show us the good we can do with the hands and voice we have today. Amen.</blockquote>\n<p>Read <a href=\"https://www.biblegateway.com/passage/?search=Matthew%206%3A9-15%2C%20Matthew%205%3A43-48&amp;version=KJV\">Matthew 6:9–15 and Matthew 5:43–48</a>.</p>\n</article>"; 
  const button = host.querySelector('[data-mefjus-toggle]');
  const player = host.querySelector('iframe');
  function stop() {
    player.removeAttribute('src');
    player.hidden = true;
    button.textContent = 'Load Mefjus video';
  }
  button.addEventListener('click', () => {
    if (!player.hidden) return stop();
    player.src = player.dataset.src;
    player.hidden = false;
    button.textContent = 'Stop Mefjus video';
  });
  const local = document.createElement('div');
  local.innerHTML = '<label>Play your local Mefjus MP4 <input type="file" accept="video/mp4,.mp4"></label><video controls playsinline hidden style="display:block;width:100%;max-width:960px"></video>';
  const input = local.querySelector('input');
  const video = local.querySelector('video');
  video.style.display = 'none';
  player.after(local);
  let localURL;
  function clearLocal() {
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.hidden = true;
    video.style.display = 'none';
    if (localURL) URL.revokeObjectURL(localURL);
    localURL = undefined;
    input.value = '';
  }
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    stop();
    clearLocal();
    localURL = URL.createObjectURL(file);
    video.src = localURL;
    video.hidden = false;
    video.style.display = 'block';
  });
  button.addEventListener('click', clearLocal);
  return () => { stop(); clearLocal(); };
}

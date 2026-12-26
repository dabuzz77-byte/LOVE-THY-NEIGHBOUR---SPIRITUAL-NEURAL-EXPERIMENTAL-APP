import { guidedIds } from './guided_curriculum.js?v=media-claim-review';

const guidedLessons = new Set(guidedIds);
const practices = {
  gravityofsin: 'Name one harm, who bore its cost, and one action that could stop its continuation. Choose the action before revisiting your own anger.',
  johncoffey: 'In quiet prayer, name someone whose pain was overlooked. Write one way to stand beside them without speaking in their place.',
  painfeeder: 'Name the smallest life or vulnerable part of a situation that needs protection. Set one boundary that would give it room to grow.',
  'lords-prayer-shaman': 'Pray “thy will be done” for a distant concern. Write one verified fact, one inference, and one act of care within your reach.',
  'one-god-shark-butterfly': 'Name one situation that needs both a firm boundary and a gentle response. Write one sentence you could say that does both.',
  'octopus-and-kraken': 'Think of a choice whose consequences would fall on someone else. Name who would bear them, and change one part of the choice to protect that person.',
  'the-sinner-knows-not': 'Think of a person who would need shelter or an advocate if a wrong were disclosed. Identify one existing, appropriate source of support.',
  kingdomcircle: 'Walk a clear circle slowly or trace it with your eyes. Pause, name the need you brought to prayer, and choose one small act of care.',
  ritualbokken: 'Look closely at one detail in the bokken photograph. Write what you can see, what you infer, and one question that remains open.',
  cavepurification: 'Watch the rear shower for one quiet moment. Name a habit you want to interrupt and choose the first small change you can make.',
  'atlas-the-titan': 'Name one person or creature who depends on a responsibility you carry. Choose one part to keep today and one you can ask to share.',
  'little-hungry-people': 'Recall one lesson an elder taught you through an ordinary task. Choose one respectful way to pass it along with permission.',
  alreadyjoined: 'Think of someone who names a truth differently from you. Write one sentence that recognizes the truth you hear in their own words.',
  'what-is-in-a-name': 'Write down a value you share with someone whose tradition uses another name for it. Describe how each of you puts it into practice.',
  'the-temptation-of-jesus-and-buddha': 'Name one bargain that would cost a value you want to protect. Say what you would decline and what you would nourish instead.',
};
const sourceNotes = {
  'shame-monkey-demiurge-seal': ['Author’s soul testimony · firsthand source','The author reports what he experienced as faith began to open. The Demiurge Seal is his interpretation of that experience. The diagram follows the distinction between the experience, the verdict shame proposes, and the response we choose.'],
  'lords-prayer-shaman': ['Author’s soul testimony and Christian interpretation','The eclipse and the Lion come from the author’s firsthand account and his reading of it. Matthew supplies the prayer, and the Mefjus video supplies images for study.'],
  'one-god-shark-butterfly': ['Christian reflection and original artwork','The images illustrate power and vulnerability. The claim about one God and the link to the Lion belong to the lesson’s Christian interpretation.'],
  'octopus-and-kraken': ['Animal observation, film and Christian interpretation','The aquarium source describes the octopus. Noisia and the Kraken video supply visual material. The reading of the crucifix and the Lion follows the author’s theology and soul testimony.'],
  'the-sinner-knows-not': ['Author’s soul testimony and Christian interpretation','The eclipse and the Lion come from the author’s testimony. The chapel scene is original illustrative artwork.'],
  kingdomcircle: ['Author’s spiritual practice and original diagrams','The diagrams express how the author brings Bagua, Bushido and prayer to Christ together. The distant places illustrate intentions in prayer.'],
  ritualbokken: ['Author’s object and practice','The photograph documents visible details of the author’s bokken. The placement drawing explains the display model, and the prayer describes the author’s intended practice.'],
};

export function refreshTeachingSupport(id, title, card, source) {
  card.hidden = !guidedLessons.has(id);
  if (!card.hidden) {
    card.querySelector('p').textContent = practices[id] ??
      'Choose one claim or image from “' + title + '.” Write what it asks you to notice, then choose one action you can take today and one sign that it helped.';
  }
  const note = sourceNotes[id];
  source.hidden = !note;
  if (note) {
    source.querySelector('strong').textContent = note[0];
    source.querySelector('span').textContent = ' ' + note[1];
  }
}

export function offerDesktopVideoFiles(content) {
  const groups = new Map();
  for (const link of content.querySelectorAll('a[href]')) {
    let url;
    try { url = new URL(link.href); } catch { continue; }
    if (!['www.youtube.com','youtube.com','youtu.be'].includes(url.hostname)) continue;
    const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v');
    if (!id || !/^[\w-]{11}$/.test(id)) continue;
    const group = link.closest('figure,section,article') ?? link.parentElement;
    if (group.querySelector('video, [data-bokken-full], [data-mefjus-toggle]')) continue;
    if (!groups.has(group)) groups.set(group,new Map());
    groups.get(group).set(id,link);
  }
  for (const [group, links] of groups) {
    if (group.querySelector('[data-local-video-choice]')) continue;
    for (const [id,link] of links) {
      const details = document.createElement('details');
      details.dataset.localVideoChoice = id;
      const summary = document.createElement('summary');
      summary.textContent = 'Play an MP4 from this computer';
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'video/mp4,.mp4';
      input.setAttribute('aria-label','Choose a local MP4 for ' + link.textContent.trim());
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.hidden = true;
      video.style.width = '100%';
      let objectUrl;
      function clear() {
        video.pause();
        video.removeAttribute('src');
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = null;
        video.hidden = true;
      }
      input.addEventListener('change', () => {
        if (!input.files[0]) return;
        clear();
        objectUrl = URL.createObjectURL(input.files[0]);
        video.src = objectUrl;
        video.hidden = false;
      });
      details.addEventListener('toggle', () => { if (!details.open) { clear(); input.value = ''; } });
      details.append(summary,input,video);
      link.parentElement.after(details);
    }
  }
}

export function releaseDesktopVideoFiles(content) {
  for (const media of content.querySelectorAll('[data-local-video-choice] video')) {
    media.pause();
    if (media.src.startsWith('blob:')) URL.revokeObjectURL(media.src);
    media.removeAttribute('src');
  }
}


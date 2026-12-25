import {responseChoices} from './spiritual-response-choices.js?v=1';

const by = id => document.getElementById(id);
const select = by('case');
const turns = by('turns');
const status = by('status');
const answer = by('answer');
const correction = by('correction');
const revision = by('revision');

function turn(kind, title, lines) {
  const article = document.createElement('article');
  article.className = `turn ${kind}`;
  const heading = document.createElement('h3');
  heading.textContent = title;
  article.append(heading);
  for (const line of lines) {
    const paragraph = document.createElement('p');
    paragraph.textContent = line;
    article.append(paragraph);
  }
  turns.append(article);
}

try {
  const response = await fetch(new URL('spiritual-dialogues.json?v=1', import.meta.url));
  if (!response.ok) throw Error('Could not load the practice dialogues.');
  const cases = new Map((await response.json()).map(row => [row.id, row]));
  for (const [id, row] of cases) select.add(new Option(row.title, id));
  const requested = new URL(location.href).searchParams.get('case');
  if (cases.has(requested)) select.value = requested;
  const active = () => cases.get(select.value);
  function reset() {
    const row = active();
    turns.replaceChildren();
    turn('person', 'The learner', [row.prompt]);
    status.textContent = 'Read the learner’s question, then compare your first instinct with the response.';
    answer.disabled = false;
    correction.disabled = true;
    revision.disabled = true;
    by('choice').hidden = true;
    by('choice-options').replaceChildren();
    by('choice-feedback').textContent = '';
    const lesson = by('lesson');
    lesson.href = '../#' + encodeURIComponent(row.lesson);
    lesson.textContent = 'Read the related lesson · ' + row.lessonTitle;
    by('review').textContent = row.check;
    by('command').textContent = 'spiritual reflection: ' + row.id;
  }
  select.addEventListener('change', reset);
  answer.onclick = () => {
    const row = active();
    turn('guide', 'First response', [row.listen, row.discern, row.choose]);
    answer.disabled = true;
    correction.disabled = false;
    status.textContent = 'Notice how the response separates the person’s experience from the claim.';
    correction.focus();
  };
  correction.onclick = () => {
    const row = active();
    turn('person', 'The learner corrects the response', [row.challenge]);
    correction.disabled = true;
    revision.disabled = false;
    status.textContent = 'What would you keep, withdraw, or change after this correction?';
    const options = responseChoices[row.id];
    if (options) {
      const order = select.selectedIndex % 2 ? ['closer', 'other'] : ['other', 'closer'];
      for (const key of order) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = options[key];
        button.onclick = () => {
          for (const peer of by('choice-options').children) peer.setAttribute('aria-pressed', String(peer === button));
          by('choice-feedback').textContent = (key === 'closer' ? 'This honours the correction. ' : 'This misses part of the correction. ') + options.why;
        };
        button.setAttribute('aria-pressed', 'false');
        by('choice-options').append(button);
      }
      by('choice').hidden = false;
      by('choice-options').firstElementChild.focus();
    } else revision.focus();
  };
  revision.onclick = () => {
    turn('guide', 'Revised response', [active().revision]);
    revision.disabled = true;
    status.textContent = 'Use “What to look for” to review both responses, or choose another dialogue.';
    document.querySelector('.rubric summary').focus();
  };
  reset();
} catch (error) {
  status.textContent = 'The practice cases could not load. Reload this page to retry.';
}

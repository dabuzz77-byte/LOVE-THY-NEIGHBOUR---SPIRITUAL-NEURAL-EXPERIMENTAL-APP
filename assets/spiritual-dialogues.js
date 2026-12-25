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
    turn('person', 'The learner corrects the response', [active().challenge]);
    correction.disabled = true;
    revision.disabled = false;
    status.textContent = 'What would you keep, withdraw, or change after this correction?';
    revision.focus();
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

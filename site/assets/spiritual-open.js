const clarification = {
  lens: 'clarify', name: 'Clarify the question', lesson: null,
  parts: ['I need more context to give a relevant reflection. Is your question about an experience, a relationship, a belief, or a decision you’re facing? You can share just the part you want to discuss.'],
};

export function reflect(text, rules) {
  if (typeof text !== 'string' || [...text.trim()].length < 1 || [...text.trim()].length > 1200) {
    return {...clarification, parts: ['Enter a question or situation in 1–1,200 characters. You can omit names and identifying details.']};
  }
  const row = rules.find(rule => rule.signals.every(group => group.some(pattern => new RegExp(pattern, 'i').test(text))));
  return row ? {lens: row.id, name: row.name, lesson: row.lesson,
    parts: [row.listen, row.discern, row.option, row.question]} : clarification;
}

const form = typeof document === 'undefined' ? null : document.querySelector('#open-reflection form');
if (form) {
  const container = form.closest('section');
  const result = container.querySelector('#open-result');
  const input = container.querySelector('#open-input');
  const submit = form.querySelector('button[type=submit]');
  const status = container.querySelector('#open-status');
  try {
    const response = await fetch(new URL('spiritual-open-rules.json?v=1', import.meta.url));
    if (!response.ok) throw Error('Reflection rules unavailable');
    const rules = await response.json();
    submit.disabled = false;
    form.onsubmit = event => {
      event.preventDefault();
      const reply = reflect(input.value, rules);
      result.replaceChildren();
      const title = document.createElement('h3');
      title.textContent = reply.name;
      result.append(title);
      reply.parts.forEach((part, index) => {
        const paragraph = document.createElement('p');
        if (reply.lens !== 'clarify') {
          const label = document.createElement('strong');
          label.textContent = ['Listen', 'Discern', 'Choose', 'Ask'][index] + ' · ';
          paragraph.append(label);
        }
        paragraph.append(part);
        result.append(paragraph);
      });
      if (reply.lesson) {
        const link = document.createElement('a');
        link.href = '../#' + encodeURIComponent(reply.lesson);
        link.textContent = 'Open the related lesson';
        result.append(link);
      }
      result.hidden = false;
      status.textContent = 'Reflection received. You can revise your question, clear it, or stop.';
    };
    form.querySelector('[data-clear]').onclick = () => {
      input.value = '';
      result.replaceChildren();
      result.hidden = true;
      status.textContent = 'Question and reflection cleared.';
      input.focus();
    };
  } catch {
    status.textContent = 'Open-ended reflection could not load. The reviewed practice cases are still available.';
  }
}

import {PublicSignalEngine} from './public-signal-core.js';

const target = document.querySelector('#target');
const signal = document.querySelector('#signal');
const run = document.querySelector('#run');
const status = document.querySelector('#status');

try {
  const response = await fetch('./public-engine-sections.json');
  if (!response.ok) throw new Error('The section directory could not load.');
  const sections = await response.json();
  const engine = new PublicSignalEngine(sections);
  for (const section of sections) {
    target.add(new Option(section.title || section.label || section.name || section.id, section.id));
  }
  target.disabled = false;
  run.disabled = false;
  status.textContent = sections.length + ' routing targets are available offline.';
  document.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    try {
      const {result, targets} = engine.ingest({
        text: signal.value,
        targets: target.value ? [target.value] : 'all',
        source: 'android',
      });
      const metrics = document.querySelector('#metrics');
      metrics.replaceChildren();
      for (const [label, value] of [
        ['UTF-8 bytes', result.bytes],
        ['Unique byte values', result.unique],
        ['Entropy per byte', result.entropy.toFixed(4) + ' bits'],
        ['Routing targets', targets.length],
      ]) {
        const key = document.createElement('dt');
        const data = document.createElement('dd');
        key.textContent = label;
        data.textContent = value;
        metrics.append(key, data);
      }
      document.querySelector('#encoding').textContent = 'Binary\n' + result.bits + '\n\nTernary\n' + result.trits;
      document.querySelector('#output').hidden = false;
      status.textContent = 'Signal calculated on this device.';
    } catch (error) {
      document.querySelector('#output').hidden = true;
      status.textContent = error.message;
    }
  });
} catch (error) {
  status.textContent = error.message;
}

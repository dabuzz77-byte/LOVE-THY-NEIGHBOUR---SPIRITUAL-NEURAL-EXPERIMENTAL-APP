import {analyseSignal} from './public-signal-core.js';

export function mountSignalExample(host) {
  host.innerHTML = '<h3>Try a browser calculation</h3><p>Enter text to see its UTF-8 byte count, binary encoding, and byte entropy. This example runs in this browser, even if model services are offline. It does not send your text to the public workspace.</p><form><label>Text to analyse <input type="text" value="AB" maxlength="256" required></label> <button type="submit">Calculate</button></form><output aria-live="polite"></output>';
  const form = host.querySelector('form');
  const input = form.querySelector('input');
  const output = host.querySelector('output');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = analyseSignal(input.value);
    const groups = result.bits.match(/.{8}/g) || [];
    output.textContent = result.bytes + ' bytes · Binary ' + groups.join(' ') + ' · Byte entropy ' + result.entropy.toFixed(2) + ' bits per byte';
  });
}

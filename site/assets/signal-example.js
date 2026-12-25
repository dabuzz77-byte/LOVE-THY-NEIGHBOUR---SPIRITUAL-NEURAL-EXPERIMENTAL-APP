import {analyseSignal} from './public-signal-core.js';

export function mountSignalExample(host) {
  host.innerHTML = '<h3>Try a browser calculation</h3><p>Enter text to see its UTF-8 byte count, binary encoding, and byte entropy. This example runs in this browser, even if model services are offline. It does not send your text to the public workspace.</p><form><label>Text to analyse <input type="text" value="AB" maxlength="256" required></label> <button type="submit">Calculate</button></form><output aria-live="polite"></output><details><summary>Check a known result</summary><p>For AB, expect two bytes, binary 01000001 01000010, and entropy 1.00 bits per byte.</p><button type="button" data-check-signal>Run known check</button> <span role="status" data-signal-verdict></span></details>';
  const form = host.querySelector('form');
  const input = form.querySelector('input');
  const output = host.querySelector('output');
  host.querySelector('[data-check-signal]').onclick=()=>{
    const result=analyseSignal('AB');
    const match=result.bytes===2&&result.bits==='0100000101000010'&&result.entropy===1;
    host.querySelector('[data-signal-verdict]').textContent=match?'Pass · all three results match.':'The results differ from the expected values.';
  };
  form.addEventListener('submit', event => {
    event.preventDefault();
    const result = analyseSignal(input.value);
    const groups = result.bits.match(/.{8}/g) || [];
    output.textContent = result.bytes + ' bytes · Binary ' + groups.join(' ') + ' · Byte entropy ' + result.entropy.toFixed(2) + ' bits per byte';
  });
}

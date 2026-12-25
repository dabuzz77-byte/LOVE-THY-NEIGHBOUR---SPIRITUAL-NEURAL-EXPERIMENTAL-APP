import {renderEngineReceipt} from './desktop-engine-receipt.js?v=paired-charts';

const panel = document.querySelector('#studio-engine-mirror');
const status = panel.querySelector('[role=status]');
const output = panel.querySelector('[data-receipt]');
let revision;
let timer;
let pending;

function refresh() {
  const controller = new AbortController();
  pending = controller;
  const query = revision === undefined ? '' : '?after=' + encodeURIComponent(revision);
  fetch('/api/website-engines/latest' + query, {
    signal: controller.signal,
    cache: 'no-store',
    headers: {'X-Neural-Token': window.NEURAL_TOKEN},
  }).then(async response => {
    if (!response.ok) throw Error('Desktop results are unavailable. Reopen the updated desktop app.');
    const result = await response.json();
    if (controller.signal.aborted) return;
    if (result.revision === undefined) {
      revision = undefined;
      output.replaceChildren();
      status.textContent = 'Waiting for a calculation from the paired Deep Engine Lab.';
      return;
    }
    if (result.receipt) {
      renderEngineReceipt(output, result.receipt);
      revision = result.revision;
    }
    status.textContent = 'Showing the latest desktop calculation.';
  }).catch(error => {
    if (!controller.signal.aborted) status.textContent = error.message;
  }).finally(() => {
    if (pending !== controller) return;
    pending = undefined;
    if (panel.open && !document.hidden) timer = setTimeout(refresh, 750);
  });
}

function updatePolling() {
  clearTimeout(timer);
  pending?.abort();
  pending = undefined;
  if (panel.open && !document.hidden) refresh();
}

panel.addEventListener('toggle', updatePolling);
document.addEventListener('visibilitychange', updatePolling);
updatePolling();

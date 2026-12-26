import {renderEngineReceipt} from './desktop-engine-receipt.js?v=paired-charts';

const website = 'https://buzdyganofgod.freehosting.dev';
const peer = window.opener;
const status = document.querySelector('#status');
const approve = document.querySelector('#approve');
const revoke = document.querySelector('#revoke');
const latest = document.querySelector('#latest');
const shareCoordinator = document.querySelector('#share-coordinator');
const engines = new Set(['constraints', 'deliberation', 'deduction', 'counterfactual',
  'java-feedback', 'java-spectral', 'java-ternary', 'java-qutrit']);
let channel, connected = false, busy = false, expires = 0;
let lastRequest = -Infinity;
let controller;
let readingCoordinator = false;
let lastCoordinatorRead = -Infinity;

function tell(kind, extra = {}) {
  peer?.postMessage({type: `neural-desktop:${kind}`, channel, ...extra}, website);
}

function disconnect(message) {
  connected = false;
  controller?.abort();
  revoke.disabled = true;
  approve.disabled = !channel || !peer || peer.closed;
  status.textContent = message;
  latest.replaceChildren();
  if (channel) tell('closed');
}

if (!peer) status.textContent = 'Start the connection from the Deep Engine Lab using Connect desktop app.';

window.addEventListener('message', async event => {
  if (event.origin !== website || event.source !== peer) return;
  const data = event.data;
  if (data?.type === 'neural-desktop:hello' && typeof data.channel === 'string' && /^[\da-f-]{36}$/i.test(data.channel)) {
    if (channel && data.channel !== channel) return;
    if (!channel) {
      channel = data.channel;
      approve.disabled = false;
      status.textContent = 'Deep Engine Lab is waiting for your approval.';
    }
    tell('waiting');
    return;
  }
  if (!channel || data?.channel !== channel) return;
  if (data.type === 'neural-desktop:disconnect') { disconnect('Disconnected from the website.'); return; }
  if (data.type === 'neural-desktop:coordinator') {
    if (!connected || Date.now() >= expires || !shareCoordinator.checked) {
      tell('coordinator-status', {summary: null});
      return;
    }
    if (readingCoordinator || performance.now() - lastCoordinatorRead < 2500) return;
    readingCoordinator = true;
    lastCoordinatorRead = performance.now();
    try {
      const response = await fetch('/api/whole-engine-coordinator/summary', {
        headers: {'X-Neural-Token': document.querySelector('meta[name=neural-local-token]').content},
        signal: AbortSignal.timeout(5000),
      });
      const summary = response.ok ? await response.json() : null;
      if (connected && shareCoordinator.checked && Date.now() < expires) tell('coordinator-status', {summary});
    } catch {
      if (connected) tell('coordinator-status', {summary: null});
    } finally {
      readingCoordinator = false;
    }
    return;
  }
  if (data.type !== 'neural-desktop:run' || typeof data.id !== 'string' || data.id.length > 64) return;
  const reply = extra => tell('result', {id: data.id, ...extra});
  if (!connected || Date.now() >= expires) { reply({error: 'Approve the desktop connection first.'}); return; }
  if (!engines.has(data.engine) || typeof data.input !== 'string' || data.input.length > 16000) {
    reply({error: 'Use a supported engine and an input under 16 KB.'}); return;
  }
  if (busy || performance.now() - lastRequest < 250) { reply({error: 'The desktop is busy. Try again shortly.'}); return; }
  busy = true;
  lastRequest = performance.now();
  controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  status.textContent = 'Running a website calculation on this desktop…';
  try {
    const response = await fetch('/api/website-engines', {
      method: 'POST', credentials: 'same-origin', signal: controller.signal,
      headers: {'Content-Type': 'application/json', 'X-Neural-Token': document.querySelector('meta[name=neural-local-token]').content},
      body: JSON.stringify({engine: data.engine, input: JSON.parse(data.input)}),
    });
    const receipt = await response.json();
    if (!response.ok) throw Error(receipt.error || 'Desktop calculation failed.');
    if (connected && Date.now() < expires) {
      renderEngineReceipt(latest, receipt);
      reply({receipt});
      status.textContent = 'Connected · latest result is visible in both windows.';
    }
  } catch (error) {
    if (connected) {
      status.textContent = 'Connected · the latest calculation could not finish.';
      reply({error: error.name === 'AbortError' ? 'The desktop calculation timed out.' : error.message});
    }
  } finally { clearTimeout(timeout); busy = false; controller = undefined; }
});

approve.addEventListener('click', () => {
  if (!channel || !peer || peer.closed) return;
  connected = true;
  expires = Date.now() + 30 * 60 * 1000;
  approve.disabled = true;
  revoke.disabled = false;
  status.textContent = 'Connected for 30 minutes. Results appear here when you run an engine on the website.';
  tell('ready', {engines: [...engines]});
});
revoke.addEventListener('click', () => disconnect('Desktop connection revoked.'));
setInterval(() => {
  if (connected && (peer.closed || Date.now() >= expires)) disconnect('Connection ended. Reconnect from the website.');
}, 1000);
window.addEventListener('pagehide', () => { if (channel) tell('closed'); });

import {assessmentFields, bitFields, readAssessment, readBits, renderSweep, sweepPlan} from './trajectory_review.js';
const colors = ['#98d5ff', '#ddbd84', '#9de9c7', '#ceaefa', '#f2a395', '#93caed'];
const phases = [
  ['dispatch', '1 · Send', 'Dispatch lesson-derived inputs'],
  ['receive_result', 'Receive', 'Collect the engine result'],
  ['review', 'Receive', 'Read the result with its source context'],
  ['publish', 'Send · 0', 'Publish the receipt to the shared bus'],
];
const safe = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));

const scenePorts = [
  ['Teachings', 112, 205, '#83e4ff', 'M112 205 Q245 173 370 245'],
  ['Public references', 224, 118, '#f2b6ff', 'M224 118 Q319 110 433 217'],
  ['Python', 351, 111, '#ff9b63', 'M351 111 Q417 143 477 215'],
  ['Java', 609, 111, '#8affba', 'M609 111 Q543 143 483 215'],
  ['Runtime', 736, 118, '#8eafff', 'M736 118 Q641 110 527 217'],
  ['Shared bus', 848, 205, '#ffce71', 'M590 245 Q715 173 848 205'],
];

function makeCoreScene(figure) {
  const stars = Array.from({length: 165}, (_, i) =>
    `<circle cx="${(i * 137.51) % 960}" cy="${(i * 73.39) % 323}" r="${i % 17 === 0 ? 1.6 : .68}" opacity="${.18 + i % 7 / 10}"/>`).join('');
  figure.innerHTML = `<svg viewBox="0 0 960 520" role="img" aria-label="Live processing scene with a central tesseract and six signal pillars">
    <defs>
      <radialGradient id="tc-sky"><stop stop-color="#392956"/><stop offset="1" stop-color="#070c20"/></radialGradient>
      <radialGradient id="tc-floor"><stop stop-color="#a27445" stop-opacity=".42"/><stop offset="1" stop-color="#19172e"/></radialGradient>
      <linearGradient id="tc-gold" x2="1" y2="1"><stop stop-color="#fff3b4"/><stop offset="1" stop-color="#9c557d"/></linearGradient>
    </defs>
    <rect width="960" height="520" fill="url(#tc-sky)"/>
    <g fill="#e7ddff">${stars}</g>
    <path d="M0 357L122 277l98 38 115-48 153 61 150-57 104 44 112-45 106 59v191H0Z" fill="#32243e"/>
    <ellipse cx="480" cy="387" rx="452" ry="113" fill="url(#tc-floor)"/>
    <g fill="none" stroke="#f6c477" opacity=".33">
      <ellipse cx="480" cy="387" rx="425" ry="99"/><ellipse cx="480" cy="387" rx="377" ry="81"/>
      <ellipse cx="480" cy="387" rx="293" ry="64"/><ellipse cx="480" cy="387" rx="159" ry="44"/>
      <path d="M55 387h850M480 287v199M218 326l525 123M742 326L218 449"/>
      <path d="M100 364C153 48 805 4 860 364M180 356C259 118 703 118 780 356"/>
    </g>
    ${scenePorts.map(([label,x,y,color,path]) => `<g style="color:${color}">
      <path d="${path}" fill="none" stroke="currentColor" opacity=".32" stroke-width="2"/>
      <ellipse cx="${x}" cy="${y+132}" rx="39" ry="13" fill="currentColor" opacity=".15"/>
      <path d="M${x-24} ${y+117}l9-86 15-31 16 34 9 83-25 12Z" fill="currentColor" fill-opacity=".18" stroke="currentColor"/>
      <path d="M${x} ${y}l-5 48 5 81m-24-12 19-69 21-14" fill="none" stroke="currentColor" opacity=".62"/>
      <circle cx="${x}" cy="${y}" r="5" fill="currentColor"/>
      <text x="${x}" y="${y+156}" fill="#f8edff" text-anchor="middle" font-size="15">${label}</text>
    </g>`).join('')}
    <g class="tc-cube" transform="translate(480 266)">
      <path d="M0-101 109-51V51L0 105-109 51V-51Z" fill="#171d3d" stroke="url(#tc-gold)" stroke-width="3"/>
      <path d="M0-101 109-51 0 3-109-51Z" fill="#ac774e" fill-opacity=".45" stroke="#ffe9a1"/>
      <path d="M0 3 109-51V51L0 105Z" fill="#20728c" fill-opacity=".35" stroke="#86d5ff"/>
      <path d="M0 3-109-51V51L0 105Z" fill="#558b69" fill-opacity=".36" stroke="#ddc178"/>
      <path d="M0-62 65-31V31L0 65-65 31V-31ZM0-62V65M-65-31 65 31M65-31-65 31M0-101 0-62M109-51 65-31M109 51 65 31M0 105 0 65M-109 51-65 31M-109-51-65-31" fill="none" stroke="#ffe0a2" opacity=".78"/>
      <path d="M-96 37q45-62 71-36q-36 0-40 48m24-42q-32-26-46-18m45 18q21 14 23 35M16 77V38l25-12V10l46-23M26 88V54l53-26V10" fill="none" stroke="#a0f3ca" stroke-width="2"/>
      <circle class="tc-heart" r="16" fill="#fff0a8"/><circle r="6" fill="white"/>
    </g>
    <g data-core-signals></g>
    <text x="480" y="486" text-anchor="middle" font-size="20" fill="#fff0bb" data-scene-label>Awaiting a study cycle</text>
  </svg><figcaption>Each burst follows recorded sends, receives, or engine activity. The paths show routing and the bursts summarize its timing.</figcaption>`;
  const signals = figure.querySelector('[data-core-signals]');
  const label = figure.querySelector('[data-scene-label]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new Map();
  let lastEnabled;
  return (core, enabled, engines) => {
    figure.dataset.running = String(Boolean(enabled));
    label.textContent = core.attempt
      ? `${enabled ? 'Cycle' : 'Paused at cycle'} ${core.attempt} · ${core.engine} · ${core.phase === 'failed' ? 'Failed' : core.phase === 'publish' ? 'Published' : 'Processing'}`
      : 'Awaiting a study cycle';
    if (!enabled) {
      if (lastEnabled !== false) signals.replaceChildren();
      lastEnabled = false;
      return;
    }
    lastEnabled = true;
    const now = Date.now() / 1000;
    const events = [];
    const enginePort = core.engine?.startsWith('java-') ? 3 : 2;
    for (const [index, step] of (core.trace ?? []).entries()) {
      const ports = {dispatch: [0, enginePort], receive_result: [enginePort], review: [1], publish: [5]}[step.phase];
      if (ports && now - step.time < 12 && !seen.has(step.phase + core.attempt)) {
        seen.set(step.phase + core.attempt, now);
        ports.forEach((port, leg) => events.push({port, delay: index * .56 + leg * .28,
          reverse: step.phase === 'dispatch' && leg === 1, count: 12}));
      }
    }
    for (const row of engines) {
      const time = row.activity?.time;
      const key = row.id + ':' + time;
      if (time && now - time < 7 && !seen.has(key)) {
        seen.set(key, now);
        if (events.length < 28) events.push({port: row.kind === 'Paired Python' || row.kind === 'Python' ? 2 : row.kind === 'Paired Java' || row.kind === 'Java' ? 3 : row.kind === 'Ambient bus' ? 5 : 4, delay: .3 + events.length * .065, count: 4});
      }
    }
    for (const [key, time] of seen) if (now - time > 20) seen.delete(key);
    if (!events.length) return;
    signals.innerHTML = events.map(({port, delay, count, reverse}) => {
      const [,x,y,color,path] = scenePorts[port];
      const motionPath = reverse ? path.replace(/^M(\d+ \d+) Q(\d+ \d+) (\d+ \d+)$/, 'M$3 Q$2 $1') : path;
      if (reducedMotion.matches) return `<circle cx="${x}" cy="${y}" r="10" fill="${color}"/>`;
      return Array.from({length: count}, (_, i) => `<circle r="${i % 3 === 0 ? 4 : 2}" fill="${color}" opacity="0">
        <set attributeName="opacity" to=".92" begin="${delay+i*.065}s" dur="1.25s"/>
        <animateMotion path="${motionPath}" begin="${delay+i*.065}s" dur="1.25s" repeatCount="1"/>
      </circle>`).join('');
    }).join('');
    // Begin times are relative to the SVG clock, so restart it for each new batch.
    figure.querySelector('svg').setCurrentTime(0);
  };
}

export function mountWholeEngineCoordinator(host, api, navigation) {
  host.innerHTML = `<style>
  .whole-engine{max-width:74rem;margin:auto}.whole-engine svg{width:100%;display:block;background:#111d2d;border-radius:1rem}
  .whole-engine .controls{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;margin:1rem 0}
  .whole-engine .key{display:flex;flex-wrap:wrap;gap:.4rem 1rem;margin:.8rem 0}.whole-engine .key span{border-left:4px solid;padding-left:.45rem}
  .whole-engine .table-scroll{overflow:auto;max-height:27rem}.whole-engine table{width:100%;text-align:left;border-collapse:collapse}
  .whole-engine td,.whole-engine th{padding:.45rem;border-bottom:1px solid #687481}
  .whole-engine pre{white-space:pre-wrap;overflow-wrap:anywhere}.whole-engine summary{cursor:pointer}
  .whole-engine .pulse{animation:whole-signal 1.2s ease-in-out infinite alternate}
  .whole-engine .core-art{margin:0;position:relative;border:1px solid #8d7448;border-radius:1rem;overflow:hidden;background:#111d2d}
  .whole-engine .core-art figcaption{padding:.75rem 1rem;color:#e4d9f3}
  .whole-engine .tc-heart{opacity:.56}
  .whole-engine [data-running=true] .tc-heart{animation:whole-signal .8s ease-in-out infinite alternate}
  .whole-engine .core-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr));gap:.65rem;padding:0;list-style:none}
  .whole-engine .core-grid li{background:#172939;color:#edf7ff;border:1px solid #587285;border-radius:.6rem;padding:.75rem}
  .whole-engine .core-grid li[data-done=true]{border-color:#ffe09a}
  .whole-engine .core-grid small{display:block;margin-top:.25rem}
  .whole-engine .core-family{display:grid;grid-template-columns:minmax(8rem,1fr) minmax(4rem,2fr) auto;align-items:center;gap:.6rem;margin:.35rem 0}
  .whole-engine meter{width:100%}
  @keyframes whole-signal{to{opacity:.46}}
  @media(prefers-reduced-motion:reduce){.whole-engine .pulse,.whole-engine [data-running=true] .tc-heart{animation:none}}
  </style><section class="whole-engine">
  <p>The Tesseract Processing Core routes the lesson catalogue through the shared scheduler, local Python and Java calculations, and the engine bus.</p>
  <p data-ambient-investigation role="status">Waiting for a checked Ambient Field investigation from Whole Engine Sphere.</p>
  <div class="controls"><button type="button" data-toggle>Start continuous study</button><span data-status role="status"></span></div>
  <h2>General App Processing</h2>
  <p>Send one local input to the imported calculation adapters. Python workers and the Java lane collect their own outputs.</p>
  <form data-general-core>
    <label class="field">Processing input<textarea name="text" required maxlength="240"></textarea></label>
    <details><summary>Optional native engine inputs</summary>
    <label class="field">JSON operands keyed by paired engine name<textarea name="inputs" maxlength="64000" placeholder='{"java-feedback":{"bits":"101010"}}'></textarea></label></details>
    <button type="submit">Run across connected engines</button>
    <button type="submit" data-original-tasks formnovalidate>Run explicit original tasks</button>
    <p>For original tasks, use the operands box with section IDs such as flux, academy, backbone, backbone-worker, creator, dualrail, scanner, scarcity-simulation, lan, planetary, manifold, localbus, godmind-java, quantum-browser, quantum-mind, beacon-runemcorbit, a translation workbench ID such as beacon-runtranslator, or a helper-backed section such as beacon-run or allprev.</p>
  </form>
  <p data-general-status role="status"></p>
  <div data-general-results></div>
  <details>
    <summary>Four Way Authorization Review</summary>
    <p>Compare a barrier with the proposed action. Leave unverified claims unknown.</p>
    <form data-authorization-review>
      <label class="field">Domain <select name="domain">
        <option value="learning">Learning</option><option value="coding">Coding</option>
        <option value="engine_bus">Engine bus</option><option value="online_action">Online action</option>
        <option value="provision">Provision</option>
      </select></label>
      <label class="field">Goal <input name="goal" required maxlength="500"></label>
      <label class="field">Exact operation <input name="operation" required maxlength="500"></label>
      <label class="field">Target <input name="target" required maxlength="500"></label>
      <div data-authorization-bits></div>
      <button type="submit">Review authorization</button>
    </form>
    <div data-authorization-result role="status"></div>
  </details>
  <details>
    <summary>Review a proposed change before using it as engine input</summary>
    <p>Review evidence for the current and candidate help plans separately.</p>
    <form data-general-trajectory>
      <fieldset><legend>Current plan and evidence</legend>${bitFields('current')}${assessmentFields('before')}</fieldset>
      <fieldset><legend>Candidate plan and evidence</legend>${bitFields('candidate')}${assessmentFields('after')}</fieldset>
      <button type="button" data-sweep>Preview trajectory</button>
      <button type="submit">Use passing candidate as processing input</button>
    </form>
    <div data-sweep-result aria-live="polite"></div>
  </details>
  <figure class="core-art"></figure>
  <h2>Send · Receive · Receive · Send</h2>
  <p data-core-context></p><ol class="core-grid" data-core-steps></ol>
  <h2>Whole-app activity map</h2>
  <svg viewBox="0 0 900 460" role="img" aria-labelledby="whole-engine-map-title">
    <title id="whole-engine-map-title">Engine activity from teaching and public references to local decisions and receipts</title>
    <g data-map></g>
  </svg>
  <div class="key" data-key></div>
  <h2>Activity by engine family</h2><p>Recorded engines out of mapped engines in each family.</p><div data-families></div>
  <p data-feeds></p>
  <details><summary>Public feed status</summary><ul data-feed-list></ul><p><a href="#languagelearning">Manage scheduled learning sources</a></p></details>
  <h2>Latest study receipt</h2><div data-receipt></div>
  <details><summary>Recent calculation timeline</summary><ol data-timeline></ol></details>
  <h2>Engine coverage</h2>
  <p>Scheduled adapters run study calculations. Observed sections report activity from their normal runtime. Some sections require their own inputs or controls.</p>
  <label>Filter engines <input type="search" data-filter></label>
  <div class="table-scroll"><table><thead><tr><th>Engine</th><th>Family</th><th>Participation</th><th>Latest activity</th></tr></thead><tbody data-engines></tbody></table></div>
  </section>`;
  const find = selector => host.querySelector(selector);
  const toggle = find('[data-toggle]');
  const status = find('[data-status]');
  const ambientInvestigation = find('[data-ambient-investigation]');
  const filter = find('[data-filter]');
  const drawScene = makeCoreScene(find('.core-art'));
  let disposed = false;
  let busy = false;
  const tools = navigation.flatMap(([group, entries]) => entries
    .filter(([id]) => id !== 'wholeenginecoordinator')
    .map(([id, name]) => ({id, name, kind: group, mode: 'Section controls'})));
  let state = {engines: tools, recent: [], sources: {}};
  let displayedReceipt;
  const general = find('[data-general-core]');
  const generalStatus = find('[data-general-status]');
  const generalResults = find('[data-general-results]');
  function append(parent, tag, value) {
    const element = document.createElement(tag);
    element.textContent = value;
    parent.append(element);
    return element;
  }

  const authorization = find('[data-authorization-review]');
  const authorizationResult = find('[data-authorization-result]');
  const authorizationLabels = {
    barrier_protective: 'Barrier protects a legitimate interest',
    barrier_blocks_benefit: 'Barrier blocks a beneficial action',
    action_beneficial: 'Proposed action has a supported benefit',
    action_harmful: 'Proposed action causes a supported harm',
    abusive_or_deceptive_conduct: 'Abusive or deceptive conduct is evidenced',
    authority_in_scope: 'Permission covers this exact operation and target',
    outcome_verified: 'Outcome is verified',
  };
  const authorizationFields = Object.entries(authorizationLabels).map(([bit, label]) => {
    const group = append(find('[data-authorization-bits]'), 'fieldset', '');
    append(group, 'legend', label);
    const value = append(group, 'select', '');
    value.setAttribute('aria-label', label);
    for (const state of ['unknown', 'true', 'false']) append(value, 'option', state);
    const status = append(group, 'select', '');
    status.setAttribute('aria-label', 'Evidence status for ' + label);
    for (const state of ['reported', 'observed', 'hypothesis', 'disputed']) append(status, 'option', state);
    const source = append(group, 'input', '');
    source.setAttribute('aria-label', 'Source for ' + label);
    source.placeholder = 'Source or receipt reference';
    source.maxLength = 300;
    return {bit, value, status, source};
  });
  authorization.onsubmit = async event => {
    event.preventDefault();
    const button = authorization.querySelector('button');
    button.disabled = true;
    authorizationResult.replaceChildren();
    try {
      const evidence = authorizationFields.filter(row => row.value.value !== 'unknown' || row.source.value.trim())
        .map(row => ({
          bit: row.bit, value: row.value.value === 'unknown' ? null : row.value.value === 'true',
          status: row.status.value, source: row.source.value.trim(),
        }));
      const payload = Object.fromEntries(['domain', 'goal', 'operation', 'target'].map(name => [
        name, authorization.elements[name].value.trim(),
      ]));
      const result = await api('whole-engine-coordinator', {authorization_review: {...payload, evidence}});
      if (disposed) return;
      const report = result.authorization_review;
      const show = value => value === null ? 'unknown (null)' : typeof value === 'boolean' ?
        (value ? 'true (1)' : 'false (0)') : value.replaceAll('_', ' ');
      append(authorizationResult, 'p', 'Barrier verdict: ' + show(report.verdicts.barrier));
      append(authorizationResult, 'p', 'Proposed action verdict: ' + show(report.verdicts.proposed_action));
      const bits = append(authorizationResult, 'ul', '');
      for (const [bit, value] of Object.entries(report.bits)) {
        append(bits, 'li', authorizationLabels[bit] + ': ' + show(value) +
          (report.conflicts.includes(bit) ? ' · conflicting evidence' : ''));
      }
      const controls = append(authorizationResult, 'ul', '');
      for (const [name, gate] of Object.entries(report.action_controls || {})) {
        append(controls, 'li', name.replaceAll('_', ' ') + ': ' + String(gate.can) + ' · ' + gate.decision.replaceAll('-', ' '));
      }
      const guidance = append(authorizationResult, 'ul', '');
      for (const next of report.next_checks) append(guidance, 'li', next);
      const rubric = append(authorizationResult, 'details', '');
      append(rubric, 'summary', 'Four Way rubric and original evidence');
      for (const [key, text] of Object.entries(report.four_way)) append(rubric, 'p', show(key) + ' · ' + text);
      for (const [bit, rows] of Object.entries(report.cast_back)) {
        for (const row of rows) append(rubric, 'p', authorizationLabels[bit] + ' · ' + show(row.value) +
          ' · ' + row.status + ' · ' + row.source);
      }
      append(authorizationResult, 'p', 'Review only · no action ran.');
    } catch (error) {
      if (!disposed) append(authorizationResult, 'p', error.message);
    } finally {
      if (!disposed) button.disabled = false;
    }
  };
  const trajectory = find('[data-general-trajectory]');
  const sweepResult = find('[data-sweep-result]');
  const runSweep = () => {
    const report = sweepPlan({
      current: readBits(trajectory, 'current'), changes: readBits(trajectory, 'candidate'),
      before: readAssessment(trajectory, 'before'), after: readAssessment(trajectory, 'after'),
    });
    renderSweep(sweepResult, report);
    return report;
  };
  find('[data-sweep]').onclick = runSweep;
  trajectory.addEventListener('input', () => sweepResult.replaceChildren());
  trajectory.onsubmit = event => {
    event.preventDefault();
    const report = runSweep();
    if (report.verdict !== 'pass') return;
    const change = report.forecast.map(row => row.key + ' ' + row.from + '→' + row.to).join(', ');
    general.elements.text.value = 'Reviewed help plan. Four-way reassessment passed. ' + change + '.';
    generalStatus.textContent = 'Passing candidate prepared. Run it across the connected engines when ready.';
    general.elements.text.focus();
  };
  general.onsubmit = async event => {
    event.preventDefault();
    const button = general.querySelector('button');
    button.disabled = true;
    generalStatus.textContent = 'Running the processing lanes…';
    generalResults.replaceChildren();
    try {
      const operands = general.elements.inputs.value.trim();
      const direct = event.submitter?.hasAttribute('data-original-tasks');
      const payload = direct ? {original_inputs: JSON.parse(operands)} : {text: general.elements.text.value};
      if (!direct && operands) payload.inputs = JSON.parse(operands);
      const result = await api('general-processing-core', payload);
      if (disposed) return;
      generalStatus.textContent = (result.verified_count == null ? '' : result.verified_count + ' verified · ') +
        result.counts.complete + ' complete · ' +
        result.counts.paused + ' paused · ' + result.counts.error + ' errors';
      for (const row of result.results) {
        const item = append(generalResults, 'details', '');
        append(item, 'summary', row.language + ' · ' + row.route + ' · ' + row.status +
          (row.verified === true ? ' · verified' : '') +
          (row.input_mode ? ' · ' + row.input_mode : '') +
          (row.elapsed_ms == null ? '' : ' · ' + row.elapsed_ms + ' ms'));
        if (row.emerge) append(item, 'p', 'EMERGE · ' + String(row.emerge.status) + ' · ' + row.emerge.scope);
        if (row.action_controls) {
          const list = append(item, 'ul', '');
          for (const [name, gate] of Object.entries(row.action_controls)) {
            append(list, 'li', name.replaceAll('_', ' ') + ': ' + String(gate.can) + ' · ' + gate.decision);
          }
        }
        if (row.error || row.output_preview || row.output != null) {
          append(item, 'pre', row.error || row.output_preview || JSON.stringify(row.output, null, 2));
        }
      }
      if (!result.catalogue) return;
      const remaining = result.catalogue.filter(row => row.routing === 'section-specific contract');
      const coverage = append(generalResults, 'details', '');
      append(coverage, 'summary', remaining.length + ' imported sections with section-specific inputs');
      const list = append(coverage, 'ul', '');
      for (const row of remaining) {
        const observed = row.observation;
        append(list, 'li', row.name + ' · ' + row.kind + ' · ' +
          (observed.status || 'No native observation') +
          (observed.cycles ? ' · ' + observed.cycles + ' native samples' : '') +
          (observed.receipt == null ? '' : ' · receipt ' + observed.receipt));
      }
    } catch (error) {
      if (!disposed) generalStatus.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };

  function drawCore() {
    const core = state.core ?? {};
    const first = core.trace?.[0]?.time;
    const times = new Map((core.trace ?? []).map(step => [step.phase, step.time]));
    drawScene(core, state.enabled, state.engines);
    const context = find('[data-core-context]');
    context.textContent = core.attempt
      ? `Cycle ${core.attempt} · ${core.engine} · ${core.scope}${core.phase === 'failed' ? ' · cycle failed' : ''} · `
      : 'Awaiting a study cycle.';
    if (/^[a-z0-9_-]+$/.test(core.lesson ?? '')) {
      const link = document.createElement('a');
      link.href = '#' + core.lesson;
      link.textContent = core.lesson.replaceAll('-', ' ');
      context.append(link);
    }
    find('[data-core-steps]').innerHTML = phases.map(([id, label, meaning]) => {
      const time = times.get(id);
      const elapsed = time === undefined ? 'Waiting' : '+' + Math.round((time - first) * 1000) + ' ms';
      return `<li data-done="${time !== undefined}"><strong>${label}</strong><small>${meaning}</small><small>${elapsed}</small></li>`;
    }).join('');
    const families = new Map();
    for (const row of state.engines) {
      const family = families.get(row.kind) ?? {total: 0, recorded: 0};
      family.total++;
      if (row.activity) family.recorded++;
      families.set(row.kind, family);
    }
    find('[data-families]').innerHTML = Array.from(families, ([name, {total, recorded}]) =>
      `<div class="core-family"><span>${safe(name)}</span><meter aria-label="${safe(name)} recorded engines" max="${total}" value="${recorded}"></meter><span>${recorded} / ${total}</span></div>`).join('');
    find('[data-timeline]').innerHTML = state.recent.map(row =>
      `<li>${safe(new Date(row.time * 1000).toLocaleTimeString())} · ${safe(row.engine)} · ${safe(row.lesson)}</li>`).join('');
  }

  function drawMap() {
    const kinds = [...new Set(state.engines.map(row => row.kind))];
    const nodes = state.engines.map((row, index) => {
      const angle = index * 2.399963;
      const radius = Math.sqrt((index + 12) / (state.engines.length + 12));
      const x = 450 + Math.cos(angle) * radius * 303;
      const y = 244 + Math.sin(angle) * radius * 158;
      const active = row.activity?.time && Date.now() / 1000 - row.activity.time < 20;
      const fill = colors[kinds.indexOf(row.kind) % colors.length];
      return `<g><title>${safe(row.name)} · ${safe(row.mode)}</title>${active ? `<path d="M450 244L${x} ${y}" stroke="${fill}" opacity=".25"/>` : ''}
        <circle cx="${x}" cy="${y}" r="${active ? 5 : 2.8}" fill="${fill}" opacity="${active ? 1 : .53}" class="${active && state.enabled ? 'pulse' : ''}"/></g>`;
    }).join('');
    find('[data-map]').innerHTML = `<defs><radialGradient id="whole-engine-glow"><stop stop-color="#315979"/><stop offset="1" stop-color="#111d2d"/></radialGradient></defs>
      <ellipse cx="450" cy="244" rx="320" ry="171" fill="url(#whole-engine-glow)" stroke="#466879"/>
      <g fill="none" stroke="#86a5be" opacity=".7"><path d="M174 52Q305 58 411 200M726 52Q600 57 489 200M450 286V420" stroke-dasharray="5 6"/></g>
      ${nodes}
      <g fill="#192c43" stroke="#ffdc93" stroke-width="2">
        <path d="M450 193L502 218V269L450 295L398 269V218Z"/>
        <path d="M398 218L450 244L502 218M450 244V295" fill="none"/>
      </g>
      <g fill="#edf7ff" font-family="system-ui,sans-serif" text-anchor="middle" font-size="16">
        <text x="174" y="46">Guided teachings</text><text x="726" y="46">Public references</text>
        <text x="450" y="227">Core</text>
        <text x="450" y="440">Local receipts and engine bus</text>
      </g>`;
    find('[data-key]').innerHTML = kinds.map((kind, index) =>
      `<span style="border-color:${colors[index % colors.length]}">${safe(kind)}</span>`).join('');
  }

  function drawTable() {
    const query = filter.value.trim().toLowerCase();
    find('[data-engines]').innerHTML = state.engines.filter(row =>
      [row.id, row.name, row.kind, row.mode].some(value => value.toLowerCase().includes(query))).map(row =>
      `<tr><td>${safe(row.name)}</td><td>${safe(row.kind)}</td><td>${safe(row.mode)}</td><td>${safe(row.activity?.status ?? row.activity?.kind ?? 'Awaiting activity')}</td></tr>`).join('');
  }

  function draw() {
    const investigation = state.ambient_investigation;
    if (investigation) {
      ambientInvestigation.textContent = 'Ambient Field via Whole Engine Sphere · ' +
        investigation.matched_forecasts + ' matched forecasts · ' + investigation.next_test +
        (investigation.spike_forecast ? ' Spike forecasts: '+investigation.spike_forecast.scored+' scored.' : '')+
        (investigation.replication_queue?.length ? ' Auto-replicating: '+investigation.replication_queue.map(name=>name.replaceAll('_',' ')).join(', ')+'.' : '')+
        (investigation.forecast_actions?.timer_delay ? ' Delay forecast: '+investigation.forecast_actions.timer_delay.selected.replaceAll('_',' ')+'.' : '');
    }
    toggle.textContent = state.enabled ? 'Pause continuous study' : 'Start continuous study';
    status.textContent = `${state.enabled ? 'Running' : 'Paused'} · ${state.sequence} completed · ${state.engines.length} mapped${state.error ? ' · ' + state.error : ''}`;
    const sources = state.sources;
    find('[data-feeds]').textContent = sources.teaching_count
      ? `${sources.teaching_count} teaching entries · ${sources.public_reference_count} public HTTPS references · Feed refresh ${sources.feeds_enabled ? 'every ' + sources.feed_interval_seconds / 60 + ' minutes' : 'paused in source settings'}`
      : 'Start study to load the curriculum and source inventory.';
    find('[data-feed-list]').innerHTML = (sources.feed_status ?? []).map(row =>
      `<li>${safe(row.name)} · ${safe(row.status)}${row.items === undefined ? '' : ' · ' + safe(row.items) + ' items'}</li>`).join('')
      || '<li>Awaiting a public feed receipt.</li>';
    drawMap();
    drawCore();
    drawTable();
    const receipt = state.recent[0];
    if (displayedReceipt === receipt?.time && displayedReceipt !== undefined) return;
    displayedReceipt = receipt?.time;
    find('[data-receipt]').innerHTML = receipt
      ? `<p><strong>${safe(receipt.engine)}</strong> · ${safe(receipt.runtime)} · ${safe(receipt.lesson)} · ${safe(receipt.scope)}</p>
         <p>${safe(receipt.lesson_sample)}</p><p><strong>Study decision</strong> · ${safe(receipt.decision)}</p><details><summary>Calculation and reference provenance</summary>
         <pre>${safe(receipt.result)}</pre><ul>${receipt.references.map(row => `<li><a href="${safe(row.url)}" target="_blank" rel="noopener">${safe(row.title)}</a> · ${safe(row.source)}</li>`).join('')}</ul></details>`
      : '<p>Awaiting the first calculation.</p>';
  }

  async function update(command) {
    if (busy || disposed) return;
    busy = true;
    toggle.disabled = true;
    try {
      const next = await api('whole-engine-coordinator', command);
      if (!disposed) {
        const engines = new Map(next.engines.map(row => [row.id, row]));
        for (const row of tools) if (!engines.has(row.id)) engines.set(row.id, row);
        state = {...next, engines: [...engines.values()]};
        draw();
      }
    } catch (error) {
      if (!disposed) status.textContent = error.message;
    } finally {
      busy = false;
      toggle.disabled = false;
    }
  }
  filter.addEventListener('input', drawTable);
  toggle.addEventListener('click', () => update({enabled: !state.enabled}));
  update();
  const timer = setInterval(() => update(), 4000);
  return () => {
    disposed = true;
    clearInterval(timer);
  };
}

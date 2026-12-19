function escapeText(esc, value) { return esc(String(value ?? "")); }
function trialCard(trial, esc, formatDate) {
  const status = trial.actualOutcome ? "Resolved" : "Awaiting review";
  const outcomeText = trial.actualOutcome === "yes" ? "Occurred" : trial.actualOutcome === "partial" ? "Partly occurred" : trial.actualOutcome === "no" ? "Did not occur" : "";
  return `<article class="prediction-trial-card">
    <div class="prediction-trial-top"><span>${escapeText(esc, formatDate(trial.createdAt))}</span><span>${status}</span></div>
    <h4>${escapeText(esc, trial.situation)}</h4>
    <p><b>Feared outcome:</b> ${escapeText(esc, trial.fearedOutcome)}</p>
    <div class="prediction-trial-ratings"><span>Predicted ${trial.predictedProbability}%</span><span>Expected severity ${trial.expectedSeverity}/10</span></div>
    ${trial.actualOutcome ? `<div class="prediction-actual-note"><b>Actual:</b> ${outcomeText} · ${trial.actualSeverity ?? "—"}/10${trial.takeaway ? `<p>${escapeText(esc, trial.takeaway)}</p>` : ""}</div>` : `<form class="prediction-resolve-form" data-psych-form="prediction-resolve">
      <input type="hidden" name="trialId" value="${escapeText(esc, trial.id)}">
      <label>What happened?<select name="actualOutcome" required><option value="">Choose</option><option value="yes">Yes</option><option value="partial">Partly</option><option value="no">No</option></select></label>
      <label>Actual severity <output data-rating-output>0 / 10</output><input type="range" name="actualSeverity" min="0" max="10" value="0"></label>
      <label>What did you learn? <textarea name="takeaway" rows="2" maxlength="1200" placeholder="What does the outcome suggest, including any uncertainty?"></textarea></label>
      <button class="outline-button compact" type="submit">Save outcome</button>
    </form>`}
  </article>`;
}
function renderCalibrationChart(result) {
  if (!result.resolvedCount) return '<p class="psych-empty-note">Resolve a few predictions to see how expectations compare with outcomes.</p>';
  const predicted = Math.round(result.predictedRate * 100);
  const actual = Math.round(result.actualRate * 100);
  const predictedWidth = predicted * 2.1;
  const actualWidth = actual * 2.1;
  return `<svg class="calibration-svg" viewBox="0 0 340 76" role="img" aria-label="Predicted outcome rate ${predicted} percent; actual outcome rate ${actual} percent">
    <g font-family="DM Sans, sans-serif" font-size="10" fill="#766a6c">
      <text x="0" y="23">Predicted</text><text x="0" y="58">Actual</text>
      <rect x="82" y="11" width="210" height="13" rx="6.5" fill="#eee7e5"></rect>
      <rect x="82" y="11" width="${predictedWidth}" height="13" rx="6.5" fill="#9c7b80"></rect>
      <rect x="82" y="46" width="210" height="13" rx="6.5" fill="#eee7e5"></rect>
      <rect x="82" y="46" width="${actualWidth}" height="13" rx="6.5" fill="#6f8990"></rect>
      <text x="302" y="22" font-weight="700" fill="#574b4d">${predicted}%</text>
      <text x="302" y="57" font-weight="700" fill="#574b4d">${actual}%</text>
    </g>
  </svg>`;
}
function renderNetworkSvg(network, esc) {
  if (!network.ready) return '<div class="network-progress"><strong>Keep adding daily check-ins.</strong><p>At least four different check-in days are needed before this personal pattern view can compare days. The map will update as more entries are saved.</p></div>';
  if (network.nodes.length < 2) return '<p class="psych-empty-note">Add a few emotion-tagged exercise notes alongside check-ins to compare patterns.</p>';
  const positions = network.nodes.map((node, index) => {
    const angle = (-Math.PI / 2) + (Math.PI * 2 * index / network.nodes.length);
    return { ...node, x: 180 + Math.cos(angle) * 122, y: 112 + Math.sin(angle) * 72 };
  });
  const nodeMap = new Map(positions.map(node => [node.id, node]));
  const edges = network.lag1Edges.slice(0, 6).map(edge => {
    const from = nodeMap.get(edge.source), to = nodeMap.get(edge.target);
    if (!from || !to) return "";
    const color = edge.correlation >= 0 ? "#8B6870" : "#597C88";
    return `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="${color}" stroke-width="${1 + Math.abs(edge.correlation) * 2}" opacity=".8" marker-end="url(#network-arrow)"><title>Next-day correlation r=${edge.correlation.toFixed(2)}</title></line>`;
  }).join("");
  const nodes = positions.map(node => `<g><circle cx="${node.x}" cy="${node.y}" r="24" fill="#F7F1F0" stroke="#BFA9AA" stroke-width="1.4"></circle><text x="${node.x}" y="${node.y + 4}" text-anchor="middle" font-size="9" fill="#514447">${escapeText(esc, node.label.slice(0, 12))}</text></g>`).join("");
  const sameDaySummary = network.sameDayEdges.length ? network.sameDayEdges.slice(0,4).map(edge => `<span>${escapeText(esc, nodeMap.get(edge.source)?.label || edge.source)} ↔ ${escapeText(esc, nodeMap.get(edge.target)?.label || edge.target)} · r=${edge.correlation.toFixed(2)}</span>`).join("") : "<span>No recurring same-day links above the display threshold.</span>";
  return `<svg class="personal-network-svg" viewBox="0 0 360 224" role="img" aria-label="Directed personal next-day correlation map">
    <defs><marker id="network-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#8B6870" stroke-width="1"></path></marker></defs>
    ${edges}${nodes}
  </svg><div class="network-edge-summaries"><div><strong>Same-day correlations</strong>${sameDaySummary}</div><div><strong>Next-day relationships</strong><span>${network.lag1Edges.length} directional links with |r| ≥ 0.25. Arrow direction shows which recorded feature came first.</span></div></div><p class="network-edge-note">These correlations are personal observations, not evidence of cause or diagnosis.</p>`;
}
function renderTrialStats(result) {
  const hasBrier = result.brierScore !== null;
  const bias = result.biasIndex === null ? "—" : (result.biasIndex > 0 ? "+" : "") + Math.round(result.biasIndex * 100) + " pp";
  return `<div class="calibration-summary">
    <div><span>Predicted rate</span><strong>${result.predictedRate === null ? "—" : Math.round(result.predictedRate * 100) + "%"}</strong></div>
    <div><span>Actual rate</span><strong>${result.actualRate === null ? "—" : Math.round(result.actualRate * 100) + "%"}</strong></div>
    <div><span>Catastrophizing Bias Index (CBI)</span><strong>${bias}</strong></div>
    <div><span>Brier-style score</span><strong>${hasBrier ? result.brierScore.toFixed(3) : "Available after 3 outcomes"}</strong></div>
  </div>`;
}
export function renderPsychologicalTools({ state, esc, formatDate, calculateCalibration, calculateSymptomNetwork, EMOTION_INDEX }) {
  const calm = state.calmSetup || {};
  const cues = calm.groundingCues?.length ? calm.groundingCues : ["Feel both feet supported by the floor.", "Name three things you can see around you.", "Notice one sound, without needing to change it."];
  const calibration = calculateCalibration(state.predictionTrials || []);
  const network = calculateSymptomNetwork(state.checkins || [], state.entries || [], EMOTION_INDEX || []);
  const resolvedCount = calibration.resolvedCount;
  const trialList = [...(state.predictionTrials || [])].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const worryList = [...(state.worryItems || [])].filter(item => !item.reviewed);
  const latestDistance = [...(state.distancingSessions || [])].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];
  return `<section class="psych-tools-hub">
    <div class="psych-tools-intro"><div><div class="eyebrow muted">PERSONAL PRACTICE & REFLECTION</div><h2>Tools for noticing patterns</h2><p>These records describe your own observations. They are not diagnostic measures, and they stay in this browser.</p></div><span class="psych-tools-local">LOCAL ONLY · NOT ENCRYPTED</span></div>
    <section class="psych-tool-card calm-setup-card">
      <div class="psych-tool-heading"><div><span class="psych-tool-number">01</span><div><h3>Calm-state setup</h3><p>Prepare a short sequence while planning feels straightforward.</p></div></div></div>
      <form data-psych-form="calm-setup" class="psych-form-grid">
        <label>Breathing preset<select name="presetId">
          <option value="longer-exhale" ${(calm.presetId || "longer-exhale") === "longer-exhale" ? "selected" : ""}>Gentle longer exhale · 4 in / 6 out</option>
          <option value="slow-even" ${calm.presetId === "slow-even" ? "selected" : ""}>Even pace</option>
          <option value="box" ${calm.presetId === "box" ? "selected" : ""}>Box pattern</option>
          <option value="four-seven-eight" ${calm.presetId === "four-seven-eight" ? "selected" : ""}>4–7–8 pattern</option>
        </select></label>
        <label>Grounding cue 1<input name="cue1" maxlength="120" value="${escapeText(esc, calm.groundingCues?.[0] || "")}" placeholder="A simple sensory reminder"></label>
        <label>Grounding cue 2<input name="cue2" maxlength="120" value="${escapeText(esc, calm.groundingCues?.[1] || "")}" placeholder="Optional"></label>
        <label>Grounding cue 3<input name="cue3" maxlength="120" value="${escapeText(esc, calm.groundingCues?.[2] || "")}" placeholder="Optional"></label>
        <label class="psych-field-wide">Values anchor<input name="valuesAnchor" maxlength="240" value="${escapeText(esc, calm.valuesAnchor || "")}" placeholder="A short line about how you want to respond"></label>
        <label>Optional pause timer<select name="delayMinutes">
          <option value="2" ${Number(calm.delayMinutes) === 2 ? "selected" : ""}>2 minutes</option>
          <option value="5" ${Number(calm.delayMinutes || 5) === 5 ? "selected" : ""}>5 minutes</option>
          <option value="10" ${Number(calm.delayMinutes) === 10 ? "selected" : ""}>10 minutes</option>
        </select></label>
        <div class="psych-form-actions"><button class="primary-button compact" type="submit">Save calm-state setup</button><span>Quick reset will use this sequence and fill gaps with simple defaults.</span></div>
      </form>
    </section>
    <section id="prediction-ledger-card" class="psych-tool-card prediction-ledger-card">
      <div class="psych-tool-heading"><div><span class="psych-tool-number">02</span><div><h3>Predicted vs. actual</h3><p>Record one clear prediction, then compare it with what actually happened.</p></div></div><span class="psych-tool-count">${resolvedCount} resolved</span></div>
      <form data-psych-form="prediction-create" class="psych-form-grid">
        <label>Situation<input name="situation" maxlength="600" required placeholder="What is the specific situation?"></label>
        <label>Specific feared outcome<input name="fearedOutcome" maxlength="600" required placeholder="What exactly do you predict will happen?"></label>
        <label>Predicted probability <output data-rating-output>50%</output><input type="range" name="predictedProbability" min="0" max="100" value="50"></label>
        <label>Expected severity <output data-rating-output>5 / 10</output><input type="range" name="expectedSeverity" min="0" max="10" value="5"></label>
        <div class="psych-form-actions"><button class="primary-button compact" type="submit">Save prediction</button><span>Choose an observable outcome and review it once relevant information is available.</span></div>
      </form>
      <div class="calibration-dashboard">${renderCalibrationChart(calibration)}${renderTrialStats(calibration)}</div><p class="calibration-method-note">CBI = average predicted probability minus the observed outcome rate (positive values mean expectations were higher than outcomes). The Brier-style score averages squared probability errors (lower is better); “partial” outcomes count as 0.5. These are descriptive aids, not clinical measures.</p>
      <div class="prediction-trial-list">${trialList.length ? trialList.map(item => trialCard(item, esc, formatDate)).join("") : '<p class="psych-empty-note">No predictions saved yet. A small, specific prediction is enough to start.</p>'}</div>
    </section>
    <section class="psych-tool-card network-card">
      <div class="psych-tool-heading"><div><span class="psych-tool-number">03</span><div><h3>Personal pattern map</h3><p>Compare same-day and next-day relationships across check-ins and saved emotion-related notes.</p></div></div></div>
      <div class="personal-correlation-note">Personal correlations only · no diagnosis · correlation does not establish cause.</div>
      ${renderNetworkSvg(network, esc)}
    </section>
    <section id="pbt-router-card" class="psych-tool-card pbt-router-card">
      <div class="psych-tool-heading"><div><span class="psych-tool-number">04</span><div><h3>Choose a process to work with</h3><p>A short functional guide to existing methods in the technique library.</p></div></div></div>
      <form data-psych-form="pbt-router" class="pbt-router-form">
        ${[["rigid-repeating-thoughts","Are thoughts repeating or becoming difficult to disengage from?"],["avoidance","Are you putting off or avoiding something that matters?"],["body-threat-low-energy","Is body threat, high arousal, or low energy the main obstacle?"],["old-core-rule","Does an older personal rule seem to shape this response?"]].map(([name,label]) => `<label>${label}<select name="${name}"><option value="no">Not especially / not sure</option><option value="yes">Yes, this is relevant</option></select></label>`).join("")}
        <button class="outline-button" type="submit">Show relevant methods</button>
      </form>
      <div class="pbt-recommendations" id="pbt-recommendations" aria-live="polite"><p class="psych-empty-note">Choose the processes that fit the situation. More than one can be relevant.</p></div>
    </section>
    <section class="psych-tool-card worry-box-card">
      <div class="psych-tool-heading"><div><span class="psych-tool-number">05</span><div><h3>Worry-postponement box</h3><p>Park a hypothetical concern and return to it during a planned 15-minute window.</p></div></div></div>
      <form data-psych-form="worry-add" class="psych-form-grid worry-add-form">
        <label class="psych-field-wide">What would you like to park for later?<textarea name="text" rows="2" maxlength="1200" required placeholder="Write the concern in one or two sentences."></textarea></label>
        <label>Daily review window starts at<input type="time" name="reviewTime" value="${escapeText(esc, state.worryReviewTime || "18:00")}"></label>
        <div class="psych-form-actions"><button class="outline-button compact" type="submit">Add to review window</button><span>Suggested window: 15 minutes, at a time that fits your day.</span></div>
      </form>
      <div class="worry-review-action-row"><p class="worry-window-note">Your planned daily window: <strong>${escapeText(esc, state.worryReviewTime || "18:00")}</strong> · 15 minutes</p><button type="button" class="outline-button compact" data-action="start-worry-review">Start 15-minute review</button><strong id="worry-review-countdown" aria-live="polite">Not started</strong></div>
      <div class="worry-item-list">${worryList.length ? worryList.map(item => `<article class="worry-item"><p>${escapeText(esc, item.text)}</p><button type="button" class="text-action" data-worry-reviewed="${escapeText(esc, item.id)}">Mark reviewed</button></article>`).join("") : '<p class="psych-empty-note">Nothing parked for review.</p>'}</div>
    </section>
    <section class="psych-tool-card distancing-card">
      <div class="psych-tool-heading"><div><span class="psych-tool-number">06</span><div><h3>Perspective and time-distance practice</h3><p>Try three viewpoints and notice whether your appraisal changes.</p></div></div></div>
      <form data-psych-form="distancing-save" class="distancing-form">
        <label>Now · first-person view<textarea name="reflectionNow" rows="2" maxlength="600" placeholder="Describe the situation as it feels from where you are now."></textarea></label>
        <label>Close friend · third-person view<textarea name="reflectionFriend" rows="2" maxlength="600" placeholder="How might you describe this to someone you care about?"></textarea></label>
        <label>Future self · 10 days<textarea name="reflection10d" rows="2" maxlength="600" placeholder="What might be clearer after ten days?"></textarea></label>
        <label>Future self · 10 months<textarea name="reflection10m" rows="2" maxlength="600" placeholder="What may matter when you look back in ten months?"></textarea></label>
        <label>Future self · 10 years<textarea name="reflection10y" rows="2" maxlength="600" placeholder="What perspective might be available over a longer horizon?"></textarea></label>
        <div class="distancing-ratings">
          ${[["now","Now / first person"],["friend","Close friend"],["future10d","Future self · 10 days"],["future10m","Future self · 10 months"],["future10y","Future self · 10 years"]].map(([name,label]) => `<label>${label}<output data-distancing-output="${name}">5 / 10</output><input data-distancing-rating="${name}" type="range" min="0" max="10" name="${name}" value="5"></label>`).join("")}
        </div>
        <div id="distancing-delta" class="distancing-delta" aria-live="polite">Perspective differences will appear as you adjust the ratings.</div>
        <button type="submit" class="outline-button">Save this comparison</button>
      </form>
      ${latestDistance ? `<p class="psych-last-saved">Last saved ${escapeText(esc, formatDate(latestDistance.createdAt))}. Ratings are personal snapshots, not treatment outcomes.</p>` : ""}
    </section>
    <section class="psych-tool-card handoff-card">
      <div class="psych-tool-heading"><div><span class="psych-tool-number">07</span><div><h3>Prepare a session brief</h3><p>Create a 14- or 30-day summary to review with a qualified clinician.</p></div></div></div>
      <div class="handoff-controls"><label>Summary period<select id="brief-period"><option value="14">Last 14 days</option><option value="30">Last 30 days</option></select></label><button type="button" class="primary-button compact" data-action="session-brief">Prepare session brief</button></div>
      <p class="psych-privacy-hint">The brief is generated on this device. Review its contents before printing or sharing.</p>
    </section>
  </section>`;
}

export function renderPbtRecommendations(route, techniques, esc) {
  const items = (techniques || []).filter(item => route.methodIds.includes(item.id));
  if (!items.length) return '<p class="psych-empty-note">No clear process stood out from these answers. Return to the overview or choose one question that feels most relevant.</p>';
  return `<div class="pbt-result-intro">Possible starting points: ${route.processes.map(value => value.replaceAll("-", " ")).join(", ")}.</div>
    <div class="pbt-method-list">${items.map(item => `<article><span>${esc(item.approach || item.methodType || "Method")}</span><h4>${esc(item.title)}</h4><p>${esc(item.description)}</p><small>When it may help: ${esc(item.when)}</small><button type="button" class="text-action" data-library-tool="${esc(item.id)}">Open this method ↗</button></article>`).join("")}</div>`;
}

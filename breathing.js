import { BREATHING_PRESETS, BREATHING_METHODS, BREATHING_SOURCES } from "./breathing-evidence.js?v=cbt-release-20261219-attention-design-1";

export const BREATHING_SHAPES = Object.freeze([
  { id: "circle", label: "Breathing circle", description: "A soft inner circle expands and contracts inside a steady outer circle." },
  { id: "bubble", label: "Glass bubble", description: "A luminous glass sphere gently grows and settles with each breath." },
  { id: "liquid_bar", label: "Liquid bar", description: "A liquid surface rises on the inhale and falls on the exhale." },
  { id: "ring", label: "Breathing ring", description: "A glowing ring marks the rhythm around a softly breathing center." },
  { id: "sand_sphere", label: "Sand sphere", description: "A warm horizon moves through a softly lit glass-like sphere." }
]);

export const BREATHING_DEFAULT_RHYTHM = Object.freeze({ inhale: 4, holdIn: 0, exhale: 6, holdOut: 0 });
export const BREATHING_DEFAULT_COLORS = Object.freeze({ inhale: "#BF6570", exhale: "#7187C5" });
const BREATH_OPTIONS = Array.from({ length: 11 }, (_, index) => index + 2);
const HOLD_OPTIONS = Array.from({ length: 11 }, (_, index) => index);
const PHASE_ORDER = ["inhale", "holdIn", "exhale", "holdOut"];

const session = {
  shape: "circle",
  inhale: BREATHING_DEFAULT_RHYTHM.inhale,
  holdIn: BREATHING_DEFAULT_RHYTHM.holdIn,
  exhale: BREATHING_DEFAULT_RHYTHM.exhale,
  holdOut: BREATHING_DEFAULT_RHYTHM.holdOut,
  inhaleColor: BREATHING_DEFAULT_COLORS.inhale,
  exhaleColor: BREATHING_DEFAULT_COLORS.exhale,
  phase: "ready",
  phaseStartedAt: 0,
  phaseElapsed: 0,
  cycles: 0,
  running: false,
  paused: false
};

const BREATHING_COLOR_STORAGE_KEY = "cbt-breathing-colors-v1";

function restoreStoredBreathingColors() {
  if (typeof window === "undefined") return;
  try {
    const saved = window.localStorage.getItem(BREATHING_COLOR_STORAGE_KEY);
    if (!saved) return;
    const colors = JSON.parse(saved);
    ["inhale", "exhale"].forEach(function (phase) {
      const value = colors && colors[phase];
      if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) {
        const legacyDefaults = { inhale: "#FC0303", exhale: "#0602C0" };
        const savedColor = value.toUpperCase();
        session[phase + "Color"] = savedColor === legacyDefaults[phase]
          ? BREATHING_DEFAULT_COLORS[phase]
          : savedColor;
      }
    });
  } catch (error) {
    // Storage may be disabled or unavailable; defaults still work without it.
  }
}

function persistBreathingColors() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BREATHING_COLOR_STORAGE_KEY, JSON.stringify({
      inhale: session.inhaleColor,
      exhale: session.exhaleColor
    }));
  } catch (error) {
    // A full or restricted storage area must not interrupt breathing practice.
  }
}

restoreStoredBreathingColors();

let activeCanvas = null;
let activeContext = null;
let activeRoot = null;
let animationFrame = 0;
let resizeObserver = null;
let resizeHandler = null;
let canvasWidth = 0;
let canvasHeight = 0;
let canvasDpr = 1;
let attentionTimer = 0;
let attentionStartedAt = 0;
let reduceMotion = false;
let activeColorDrag = null;
const attachedRoots = new WeakSet();

function optionMarkup(selected, isHold) {
  const options = isHold ? HOLD_OPTIONS : BREATH_OPTIONS;
  return options.map(function (seconds) {
    const label = seconds === 0 ? "No hold" : seconds + " seconds";
    return '<option value="' + seconds + '"' + (selected === seconds ? " selected" : "") + '>' + label + '</option>';
  }).join("");
}

function shapeButton(shape) {
  return '<button class="breathing-shape-option' + (session.shape === shape.id ? " is-selected" : "") + '" type="button" data-breath-shape="' + shape.id + '" aria-pressed="' + (session.shape === shape.id) + '">' +
    '<span class="breathing-shape-preview shape-preview-' + shape.id + '" aria-hidden="true"><i></i></span>' +
    '<span>' + shape.label + '</span></button>';
}

const BREATHING_QUICK_COLORS = [
  "#F44336", "#FF7043", "#FF9800", "#FFC107", "#FDD835", "#8BC34A",
  "#4CAF50", "#009688", "#00BCD4", "#03A9F4", "#2196F3", "#3F51B5",
  "#673AB7", "#9C27B0", "#E91E63", "#F06292", "#795548", "#607D8B",
  "#62C8B4", "#B69AF0", "#FFFFFF", "#202020"
];

function breathingColorControl(phase, label) {
  const color = session[phase + "Color"].toUpperCase();
  const choices = BREATHING_QUICK_COLORS.map(function (choice) {
    return '<button class="breathing-color-choice' + (choice === color ? " is-selected" : "") + '" type="button" data-breath-color-choice="' + phase + '" data-color="' + choice + '" style="--palette-color:' + choice + '" aria-label="Choose ' + choice + '" title="' + choice + '"></button>';
  }).join("");
  return '<div class="breathing-color-field">' +
    '<span class="breathing-color-label">' + label + '</span>' +
    '<div class="breathing-color-picker">' +
      '<button class="breathing-color-swatch" type="button" data-breath-color-open="' + phase + '" style="--swatch-color:' + color + '" aria-label="Choose ' + label.toLowerCase() + ' color" aria-haspopup="dialog" aria-expanded="false"><span aria-hidden="true"></span></button>' +
      '<output class="breathing-color-hex" data-breath-color-value="' + phase + '">' + color + '</output>' +
    '</div>' +
    '<div class="breathing-color-panel" data-breath-color-panel="' + phase + '" role="dialog" aria-label="Choose ' + label.toLowerCase() + ' color" hidden>' +
      '<div class="breathing-color-spectrum" data-breath-color-spectrum="' + phase + '" role="group" tabindex="0" aria-label="color spectrum. Use the arrow keys to adjust hue and tone."><span class="breathing-color-spectrum-marker" aria-hidden="true"></span></div>' +
      '<div class="breathing-color-palette" aria-label="Quick color choices">' + choices + '</div>' +
      '<button class="breathing-color-close" type="button" data-breath-color-close="' + phase + '">Close</button>' +
    '</div>' +
  '</div>';
}

function evidenceSourceLinks(sourceIds) {
  return sourceIds.map(function (sourceId) {
    const source = BREATHING_SOURCES[sourceId];
    return source ? '<a href="' + source.url + '" target="_blank" rel="noopener">' + source.label + '</a>' : "";
  }).filter(Boolean).join(' <span aria-hidden="true">·</span> ');
}
function breathingPresetCard(preset) {
  return '<article class="breathing-preset-card" data-preset-card="' + preset.id + '">' +
    '<div class="breathing-preset-top"><strong>' + preset.pattern + '</strong></div>' +
    '<h4>' + preset.title + '</h4>' +
    '<details class="breathing-card-more"><summary>See more</summary><div class="breathing-card-more-content">' +
      '<span class="breathing-preset-evidence">' + preset.evidenceLabel + '</span>' +
      '<p class="breathing-preset-summary">' + preset.summary + '</p>' +
      '<p class="breathing-preset-evidence-copy">' + preset.evidence + '</p><p class="breathing-preset-caution">' + preset.caution + '</p>' +
      '<div class="breathing-evidence-links">' + evidenceSourceLinks(preset.sources) + '</div>' +
    '</div></details>' +
    '<button type="button" class="breathing-preset-button" data-breath-preset="' + preset.id + '" aria-pressed="false">Use this pattern</button></article>';
}
function breathingMethodCard(method) {
  return '<article class="breathing-method-card"><div class="breathing-method-title"><h4>' + method.title + '</h4><span>' + method.status + '</span></div>' +
    '<details class="breathing-card-more"><summary>See more</summary><div class="breathing-card-more-content">' +
      '<p>' + method.description + '</p><p class="breathing-preset-evidence-copy">' + method.evidence + '</p>' +
      '<div class="breathing-evidence-links">' + evidenceSourceLinks(method.sources) + '</div>' +
    '</div></details></article>';
}

export function renderBreathingPage() {
  return '<section class="breathing-page">' +
    '<header class="breathing-heading">' +
      '<div class="eyebrow muted">A MOMENT TO RESET <span class="eyebrow-slash">/</span> GUIDED BREATHING</div>' +
      '<h1>Find your <em>steady pace.</em></h1>' +
      '<p>A quiet space to slow down. Follow the visual rhythm, breathe comfortably, and let each cycle happen without forcing it.</p>' +
    '</header>' +
    '<div class="breathing-layout">' +
      '<section class="breathing-stage-card" aria-label="Guided breathing animation">' +
        '<div class="breathing-stage-top"><span>YOUR BREATHING SPACE</span><span class="breathing-stage-live"><i></i> READY WHEN YOU ARE</span></div>' +
        '<div class="breathing-canvas-wrap">' +
          '<canvas id="breathing-canvas" aria-hidden="true"></canvas>' +
          '<span class="breathing-sr-only" id="breathing-announcement" aria-live="polite" aria-atomic="true">Ready to begin.</span>' +
        '</div>' +
        '<div class="breathing-stage-message" aria-label="Current breathing phase">' +
          '<span class="breathing-phase" id="breathing-phase">READY</span>' +
          '<strong class="breathing-countdown" id="breathing-countdown">4</strong>' +
          '<small id="breathing-hint">Press start and follow the circle</small>' +
        '</div>' +
        '<div class="breathing-stage-actions">' +
          '<button class="breathing-start-button" id="breathing-start" type="button" data-breath-action="start">Start practice</button>' +
          '<div class="breathing-secondary-actions">' +
            '<button class="breathing-pause-button" id="breathing-pause" type="button" data-breath-action="pause" disabled>Pause</button>' +
            '<button class="breathing-reset-button" id="breathing-reset" type="button" data-breath-action="reset" disabled>Reset</button>' +
          '</div>' +
        '</div>' +
        '<div class="breathing-stage-bottom">' +
          '<div><span class="breathing-stage-caption">PRACTICE RHYTHM</span><strong id="breathing-rhythm-label">4s in <i>·</i> no hold <i>·</i> 6s out <i>·</i> no hold</strong></div>' +
          '<div class="breathing-cycle-count"><strong id="breathing-cycle-count">0</strong><span>cycles</span></div>' +
        '</div>' +
      '</section>' +
      '<aside class="breathing-control-card" aria-label="Breathing settings">' +
        '<div class="breathing-control-kicker">SESSION SETTINGS</div>' +
        '<h2>Personalise your session</h2>' +
        '<div class="breathing-control-kicker">VISUAL SHAPE</div>' +
        '<div class="breathing-shape-options" role="group" aria-label="Breathing visual">' + BREATHING_SHAPES.map(shapeButton).join("") + '</div>' +
        '<div class="breathing-control-divider"></div>' +
        '<div class="breathing-control-kicker">colors</div>' +
        '<div class="breathing-color-grid">' + breathingColorControl("inhale", "Inhale") + breathingColorControl("exhale", "Exhale") + '</div>' +
        '<div class="breathing-control-divider"></div>' +
        '<div class="breathing-control-kicker">RHYTHM</div>' +
        '<div class="breathing-timing-grid">' +
          '<label class="breathing-time-field"><span>Inhale</span><select data-breath-setting="inhale" aria-label="Inhale duration">' + optionMarkup(session.inhale, false) + '</select></label>' +
          '<label class="breathing-time-field"><span>Hold after inhale</span><select data-breath-setting="holdIn" aria-label="Hold after inhale duration">' + optionMarkup(session.holdIn, true) + '</select></label>' +
          '<label class="breathing-time-field"><span>Exhale</span><select data-breath-setting="exhale" aria-label="Exhale duration">' + optionMarkup(session.exhale, false) + '</select></label>' +
          '<label class="breathing-time-field"><span>Hold after exhale</span><select data-breath-setting="holdOut" aria-label="Hold after exhale duration">' + optionMarkup(session.holdOut, true) + '</select></label>' +
        '</div>' +
      '</aside>' +
    '</div>' +
    '<section class="attention-training-card" id="attention-training" data-stage="focus" aria-label="Optional visual attention exercise">' +
      '<header class="attention-training-heading">' +
        '<div class="attention-training-kicker">OPTIONAL VISUAL PRACTICE · 2½ MINUTES</div>' +
        '<h3>Shift your attention.</h3>' +
        '<p>Give your mind a gentle change of focus. Notice one detail, take in the wider scene, then choose a different detail. Keep breathing normally; no audio is used.</p>' +
      '</header>' +
      '<div class="attention-training-layout">' +
        '<div class="attention-art-panel" aria-label="Visual guide for the three stages">' +
          '<div class="attention-visual-orbit" id="attention-visual-orbit" data-stage="focus" aria-hidden="true">' +
            '<b class="attention-visual-ring attention-visual-ring--outer"></b>' +
            '<b class="attention-visual-ring attention-visual-ring--inner"></b>' +
            '<span class="attention-visual-core"></span>' +
            '<i class="attention-visual-marker"></i>' +
            '<em class="attention-visual-spark"></em>' +
          '</div>' +
          '<span class="attention-art-caption">NOTICE <i>·</i> WIDEN <i>·</i> SHIFT</span>' +
        '</div>' +
        '<div class="attention-practice-panel">' +
          '<span class="attention-practice-kicker">YOUR PRACTICE</span>' +
          '<strong id="attention-stage-label" aria-live="polite">Ready to begin</strong>' +
          '<div class="attention-countdown-wrap"><strong id="attention-countdown" role="timer" aria-label="Time remaining">2:30</strong><span>remaining</span></div>' +
          '<p id="attention-stage-guidance">When you start, choose one small detail in front of you. There is no need to change your breathing.</p>' +
          '<div class="attention-progress-track"><i id="attention-progress"></i></div>' +
          '<div class="attention-training-actions">' +
            '<button type="button" class="attention-start-button" data-attention-start>Begin exercise</button>' +
            '<button type="button" class="attention-reset-button" data-attention-reset>Reset</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="attention-stage-steps" role="list" aria-label="Three stages of the exercise">' +
        '<div class="attention-stage-step is-current" role="listitem" data-attention-step="focus" aria-current="step"><b>01</b><span>One detail</span><small>Notice</small></div>' +
        '<div class="attention-stage-step" role="listitem" data-attention-step="expand"><b>02</b><span>Wider scene</span><small>Open your focus</small></div>' +
        '<div class="attention-stage-step" role="listitem" data-attention-step="switch"><b>03</b><span>New detail</span><small>Shift your focus</small></div>' +
      '</div>' +
    '</section>' +
    '<section class="breathing-evidence-section" aria-labelledby="breathing-evidence-title">' +
      '<div class="breathing-evidence-heading"><div class="breathing-control-kicker">SCIENCE-GUIDED STARTING POINTS</div><h3 id="breathing-evidence-title">Breathing patterns</h3><p>Research supports slow, comfortable breathing more consistently than any one special ratio. These patterns are options, not prescriptions.</p></div>' +
      '<div class="breathing-preset-grid">' + BREATHING_PRESETS.map(breathingPresetCard).join("") + '</div>' +
      '<details class="breathing-methods-details"><summary>Other breathing methods and what the research says</summary><div class="breathing-method-list">' + BREATHING_METHODS.map(breathingMethodCard).join("") + '</div></details>' +
      '<p class="breathing-evidence-footnote">This is a wellbeing aid, not treatment. Breathe gently; stop and return to your normal breathing if you feel dizzy, tingly, short of breath, or distressed.</p>' +
    '</section>' +
    '<aside class="breathing-comfort-note" role="note"><span class="breathing-comfort-mark">i</span><p><strong>Keep it comfortable.</strong> Let the breath stay natural and unforced. If you feel dizzy, strained, or uncomfortable, stop the exercise and return to your normal breathing.</p></aside>' +
  '</section>';
}

function currentDuration() {
  return session[session.phase] || 0;
}

function nextActivePhase(currentPhase) {
  const start = PHASE_ORDER.indexOf(currentPhase);
  for (let offset = 1; offset <= PHASE_ORDER.length; offset += 1) {
    const candidate = PHASE_ORDER[(start + offset + PHASE_ORDER.length) % PHASE_ORDER.length];
    if (candidate === "inhale" || candidate === "exhale" || session[candidate] > 0) return candidate;
  }
  return "inhale";
}

function advancePhase(countCycle) {
  const next = nextActivePhase(session.phase);
  if (countCycle !== false && next === "inhale") session.cycles += 1;
  session.phase = next;
}

function phaseName() {
  if (session.paused) return "PAUSED";
  if (!session.running) return "READY";
  if (session.phase === "inhale") return "BREATHE IN";
  if (session.phase === "exhale") return "BREATHE OUT";
  return "HOLD";
}

function phaseHint() {
  if (session.paused) return "Take your time. Resume when ready.";
  if (!session.running) return "Press start and follow the circle";
  if (session.phase === "inhale") return "Let the circle gently expand";
  if (session.phase === "holdIn") return "Rest comfortably with the breath in";
  if (session.phase === "exhale") return "Let the circle slowly soften";
  return "Pause comfortably before the next inhale";
}

function currentPhaseColor() {
  return session.phase === "exhale" || session.phase === "holdOut" ? session.exhaleColor : session.inhaleColor;
}

function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return { r: parseInt(value.slice(0, 2), 16), g: parseInt(value.slice(2, 4), 16), b: parseInt(value.slice(4, 6), 16) };
}

function hexToHsl(hex) {
  const rgb = hexToRgb(hex), r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min, lightness = (max + min) / 2;
  let hue = 0, saturation = 0;
  if (delta) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === r) hue = 60 * (((g - b) / delta) % 6);
    else if (max === g) hue = 60 * ((b - r) / delta + 2);
    else hue = 60 * ((r - g) / delta + 4);
  }
  return { h: (hue + 360) % 360, s: saturation, l: lightness };
}

function hslToHex(hue, saturation, lightness) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const h = ((hue % 360) + 360) % 360 / 60;
  const cross = chroma * (1 - Math.abs((h % 2) - 1));
  let r = 0, g = 0, b = 0;
  if (h < 1) { r = chroma; g = cross; } else if (h < 2) { r = cross; g = chroma; }
  else if (h < 3) { g = chroma; b = cross; } else if (h < 4) { g = cross; b = chroma; }
  else if (h < 5) { r = cross; b = chroma; } else { r = chroma; b = cross; }
  const m = lightness - chroma / 2;
  return "#" + [r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function colorSpectrumCoordinates(hex) {
  const c = hexToHsl(hex);
  return { x: c.h / 360, y: clamp((0.82 - c.l) / 0.64, 0, 1) };
}

function updateSpectrumMarker(spectrum, hex) {
  if (!spectrum) return;
  const point = colorSpectrumCoordinates(hex);
  spectrum.style.setProperty("--picker-x", (point.x * 100).toFixed(2) + "%");
  spectrum.style.setProperty("--picker-y", (point.y * 100).toFixed(2) + "%");
}

function setBreathingColor(phase, value) {
  if (!activeRoot || !["inhale", "exhale"].includes(phase) || !/^#[0-9a-f]{6}$/i.test(value)) return;
  session[phase + "Color"] = value.toUpperCase();
  persistBreathingColors();
  syncBreathingColorReadout(phase);
  activeRoot.querySelectorAll('[data-breath-color-choice="' + phase + '"]').forEach(button => {
    button.classList.toggle("is-selected", button.dataset.color === session[phase + "Color"]);
  });
  updateSpectrumMarker(activeRoot.querySelector('[data-breath-color-spectrum="' + phase + '"]'), session[phase + "Color"]);
}

function openBreathingColorPicker(phase, trigger) {
  if (!activeRoot || !["inhale", "exhale"].includes(phase)) return;
  closeBreathingColorPickers();
  const panel = activeRoot.querySelector('[data-breath-color-panel="' + phase + '"]');
  const spectrum = activeRoot.querySelector('[data-breath-color-spectrum="' + phase + '"]');
  if (!panel || !spectrum) return;
  panel.hidden = false;
  trigger.setAttribute("aria-expanded", "true");
  updateSpectrumMarker(spectrum, session[phase + "Color"]);
  spectrum.focus({ preventScroll: true });
}

function closeBreathingColorPickers() {
  if (!activeRoot) return;
  activeRoot.querySelectorAll("[data-breath-color-panel]").forEach(panel => { panel.hidden = true; });
  activeRoot.querySelectorAll("[data-breath-color-open]").forEach(trigger => trigger.setAttribute("aria-expanded", "false"));
  activeColorDrag = null;
}

function applySpectrumPosition(phase, spectrum, x, y) {
  if (!spectrum || !["inhale", "exhale"].includes(phase)) return;
  const safeX = clamp(x, 0, 1), safeY = clamp(y, 0, 1);
  spectrum.style.setProperty("--picker-x", (safeX * 100).toFixed(2) + "%");
  spectrum.style.setProperty("--picker-y", (safeY * 100).toFixed(2) + "%");
  setBreathingColor(phase, hslToHex(safeX * 360, 0.98, 0.82 - safeY * 0.64));
}

function updateColorFromPointer(event, spectrum, phase) {
  const rect = spectrum.getBoundingClientRect();
  if (rect.width && rect.height) applySpectrumPosition(phase, spectrum, (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
}

function updateControls() {
  if (!activeRoot) return;
  const phase = activeRoot.querySelector("#breathing-phase");
  const countdown = activeRoot.querySelector("#breathing-countdown");
  const hint = activeRoot.querySelector("#breathing-hint");
  const cycle = activeRoot.querySelector("#breathing-cycle-count");
  const rhythm = activeRoot.querySelector("#breathing-rhythm-label");
  const start = activeRoot.querySelector("#breathing-start");
  const pause = activeRoot.querySelector("#breathing-pause");
  const reset = activeRoot.querySelector("#breathing-reset");
  const announcement = activeRoot.querySelector("#breathing-announcement");
  if (phase) phase.textContent = phaseName();
  if (countdown) {
    const remaining = session.running || session.paused
      ? Math.max(1, Math.ceil(currentDuration() - session.phaseElapsed))
      : session.inhale;
    countdown.textContent = String(remaining);
  }
  if (hint) hint.textContent = phaseHint();
  if (cycle) cycle.textContent = String(session.cycles);
  if (rhythm) {
    const holdInLabel = session.holdIn ? session.holdIn + "s hold" : "no hold";
    const holdOutLabel = session.holdOut ? session.holdOut + "s hold" : "no hold";
    rhythm.innerHTML = session.inhale + 's in <i>·</i> ' + holdInLabel + ' <i>·</i> ' + session.exhale + 's out <i>·</i> ' + holdOutLabel;
  }
  ["inhale", "exhale"].forEach(syncBreathingColorReadout);
  if (start) {
    start.textContent = session.paused ? "Resume practice" : session.running ? "Practicing…" : "Start practice";
    start.disabled = session.running;
  }
  if (pause) pause.disabled = !session.running;
  if (reset) reset.disabled = !session.running && !session.paused;
  activeRoot.querySelectorAll("[data-breath-setting]").forEach(function (select) {
    select.disabled = session.running;
  });
  activeRoot.querySelectorAll("[data-breath-preset]").forEach(function (button) {
    const preset = BREATHING_PRESETS.find(function (item) { return item.id === button.dataset.breathPreset; });
    const selected = !!preset && PHASE_ORDER.every(function (phase) { return session[phase] === preset.rhythm[phase]; });
    button.disabled = session.running;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    button.textContent = selected ? "Selected pattern" : "Use this pattern";
  });
  activeRoot.querySelectorAll("[data-breath-shape]").forEach(function (button) {
    const selected = button.dataset.breathShape === session.shape;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  if (announcement) {
    const stateText = session.paused ? "Practice paused." : !session.running ? "Ready to begin." : session.phase === "inhale" ? "Breathe in." : "Breathe out.";
    announcement.textContent = stateText + " " + session.cycles + " cycles completed.";
  }
}

function pauseSession(now) {
  if (!session.running) return;
  session.phaseElapsed = Math.max(0, (now - session.phaseStartedAt) / 1000);
  session.running = false;
  session.paused = true;
  session.phaseStartedAt = 0;
  updateControls();
}

function startSession() {
  if (session.running) return;
  const now = performance.now();
  if (session.paused) {
    session.phaseStartedAt = now - session.phaseElapsed * 1000;
    session.paused = false;
    session.running = true;
  } else {
    session.phase = "inhale";
    session.phaseElapsed = 0;
    session.phaseStartedAt = now;
    session.paused = false;
    session.running = true;
  }
  updateControls();
}

function resetSession() {
  session.running = false;
  session.paused = false;
  session.phase = "ready";
  session.phaseStartedAt = 0;
  session.phaseElapsed = 0;
  session.cycles = 0;
  updateControls();
}

function syncBreathingColorReadout(phase) {
  if (!activeRoot || !["inhale", "exhale"].includes(phase)) return;
  const color = session[phase + "Color"].toUpperCase();
  const readout = activeRoot.querySelector('[data-breath-color-value="' + phase + '"]');
  const preview = activeRoot.querySelector('[data-breath-color-open="' + phase + '"]');
  if (readout) readout.textContent = color;
  if (preview) preview.style.setProperty("--swatch-color", color);
}

function handleBreathingClick(event) {
  const attentionStart = event.target.closest("[data-attention-start]");
  if (attentionStart && activeRoot && activeRoot.contains(attentionStart)) { startAttentionPractice(); return; }
  const attentionReset = event.target.closest("[data-attention-reset]");
  if (attentionReset && activeRoot && activeRoot.contains(attentionReset)) { resetAttentionPractice(); return; }
  const closeButton = event.target.closest("[data-breath-color-close]");
  if (closeButton && activeRoot && activeRoot.contains(closeButton)) { closeBreathingColorPickers(); return; }
  const choice = event.target.closest("[data-breath-color-choice]");
  if (choice && activeRoot && activeRoot.contains(choice)) {
    setBreathingColor(choice.dataset.breathColorChoice, choice.dataset.color);
    closeBreathingColorPickers();
    return;
  }
  const trigger = event.target.closest("[data-breath-color-open]");
  if (trigger && activeRoot && activeRoot.contains(trigger)) {
    openBreathingColorPicker(trigger.dataset.breathColorOpen, trigger);
    return;
  }
  if (!event.target.closest(".breathing-color-field")) closeBreathingColorPickers();

  const presetButton = event.target.closest("[data-breath-preset]");
  if (presetButton && activeRoot && activeRoot.contains(presetButton) && !session.running) {
    const preset = BREATHING_PRESETS.find(function (item) { return item.id === presetButton.dataset.breathPreset; });
    if (preset) {
      const oldDuration = currentDuration();
      const progress = session.paused && oldDuration > 0 ? session.phaseElapsed / oldDuration : 0;
      PHASE_ORDER.forEach(function (phase) { session[phase] = preset.rhythm[phase]; });
      if (session.paused) {
        if (currentDuration() <= 0) { advancePhase(false); session.phaseElapsed = 0; }
        else session.phaseElapsed = progress * currentDuration();
      }
      updateControls();
    }
    return;
  }
  const shapeButton = event.target.closest("[data-breath-shape]");
  if (shapeButton && activeRoot && activeRoot.contains(shapeButton)) { session.shape = shapeButton.dataset.breathShape; updateControls(); return; }
  const actionButton = event.target.closest("[data-breath-action]");
  if (!actionButton || !activeRoot || !activeRoot.contains(actionButton)) return;
  if (actionButton.dataset.breathAction === "start") startSession();
  if (actionButton.dataset.breathAction === "pause") pauseSession(performance.now());
  if (actionButton.dataset.breathAction === "reset") resetSession();
}

function handleBreathingPointerDown(event) {
  const spectrum = event.target.closest("[data-breath-color-spectrum]");
  if (!spectrum || !activeRoot || !activeRoot.contains(spectrum)) return;
  const phase = spectrum.dataset.breathColorSpectrum;
  if (!["inhale", "exhale"].includes(phase)) return;
  event.preventDefault();
  activeColorDrag = { spectrum, phase, pointerId: event.pointerId };
  if (spectrum.setPointerCapture) { try { spectrum.setPointerCapture(event.pointerId); } catch (error) { /* Optional pointer capture. */ } }
  updateColorFromPointer(event, spectrum, phase);
}

function handleBreathingPointerMove(event) {
  if (activeColorDrag && event.pointerId === activeColorDrag.pointerId) updateColorFromPointer(event, activeColorDrag.spectrum, activeColorDrag.phase);
}

function handleBreathingPointerUp(event) {
  if (activeColorDrag && event.pointerId === activeColorDrag.pointerId) activeColorDrag = null;
}

function handleBreathingKeydown(event) {
  if (event.key === "Escape") { closeBreathingColorPickers(); return; }
  const spectrum = event.target.closest("[data-breath-color-spectrum]");
  if (!spectrum || !activeRoot || !activeRoot.contains(spectrum)) return;
  const point = colorSpectrumCoordinates(session[spectrum.dataset.breathColorSpectrum + "Color"]);
  const step = event.shiftKey ? 0.08 : 0.025;
  let x = point.x, y = point.y;
  if (event.key === "ArrowLeft") x -= step;
  else if (event.key === "ArrowRight") x += step;
  else if (event.key === "ArrowUp") y -= step;
  else if (event.key === "ArrowDown") y += step;
  else return;
  event.preventDefault();
  applySpectrumPosition(spectrum.dataset.breathColorSpectrum, spectrum, x, y);
}

function handleBreathingChange(event) {
  const select = event.target.closest("[data-breath-setting]");
  if (!select || !activeRoot || !activeRoot.contains(select) || session.running) return;
  const setting = select.dataset.breathSetting;
  const value = Number(select.value);
  const allowed = setting === "holdIn" || setting === "holdOut" ? HOLD_OPTIONS : BREATH_OPTIONS;
  if (!allowed.includes(value) || !PHASE_ORDER.includes(setting)) return;
  const previousDuration = currentDuration();
  const previousProgress = session.paused && previousDuration > 0 ? session.phaseElapsed / previousDuration : 0;
  session[setting] = value;
  if (session.paused) {
    if (currentDuration() <= 0) {
      advancePhase(false);
      session.phaseElapsed = 0;
    } else if (setting === session.phase) {
      session.phaseElapsed = previousProgress * currentDuration();
    }
  }
  updateControls();
}

function handleVisibilityChange() {
  if (document.hidden && session.running) pauseSession(performance.now());
}

function resizeCanvas() {
  if (!activeCanvas || !activeContext) return;
  const rect = activeCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvasDpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 3));
  canvasWidth = rect.width;
  canvasHeight = rect.height;
  activeCanvas.width = Math.round(canvasWidth * canvasDpr);
  activeCanvas.height = Math.round(canvasHeight * canvasDpr);
  activeContext.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);
}

function circlePath(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
}

function rgbaFromHex(hex, alpha) {
  const c = hexToRgb(hex);
  return "rgba(" + c.r + ", " + c.g + ", " + c.b + ", " + alpha + ")";
}

function blendHex(hex, target, amount) {
  const a = hexToRgb(hex), b = hexToRgb(target);
  return "#" + ["r", "g", "b"].map(k => Math.round(a[k] * (1 - amount) + b[k] * amount).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function drawOuterGuide(ctx, x, y, radius, time, color) {
  const glow = ctx.createRadialGradient(x, y, radius * 0.75, x, y, radius * 1.55);
  glow.addColorStop(0, rgbaFromHex(color, 0.16));
  glow.addColorStop(0.72, rgbaFromHex(color, 0.05));
  glow.addColorStop(1, rgbaFromHex(color, 0));
  ctx.fillStyle = glow;
  circlePath(ctx, x, y, radius * 1.55);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = rgbaFromHex(color, 0.42);
  ctx.shadowBlur = 25 + Math.sin(time * 0.0007) * 3;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255,255,255,.72)";
  circlePath(ctx, x, y, radius);
  ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 1;
  ctx.strokeStyle = rgbaFromHex(color, 0.34);
  circlePath(ctx, x, y, radius * 0.86);
  ctx.stroke();
  ctx.save();
  ctx.setLineDash([2, 11]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255,255,255,.25)";
  circlePath(ctx, x, y, radius * 1.12);
  ctx.stroke();
  ctx.restore();
  const angle = time * 0.00012;
  ctx.fillStyle = blendHex(color, "#FFFFFF", 0.55);
  circlePath(ctx, x + Math.cos(angle) * radius * 1.12, y + Math.sin(angle) * radius * 1.12, 2.2);
  ctx.fill();
}

function drawBreathingCircle(ctx, x, y, radius, time, color) {
  const fill = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.48, radius * 0.04, x, y, radius * 1.12);
  fill.addColorStop(0, blendHex(color, "#FFFFFF", 0.82));
  fill.addColorStop(0.22, blendHex(color, "#FFFFFF", 0.34));
  fill.addColorStop(0.67, color);
  fill.addColorStop(1, blendHex(color, "#000000", 0.44));
  ctx.save();
  ctx.shadowColor = rgbaFromHex(color, 0.55);
  ctx.shadowBlur = 34;
  ctx.fillStyle = fill;
  circlePath(ctx, x, y, radius);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(255,255,255,.82)";
  circlePath(ctx, x, y, radius * 0.985);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x - radius * 0.30, y - radius * 0.56, radius * 0.34, radius * 0.10, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,.50)";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + radius * 0.38, y + radius * 0.58, radius * 0.20, radius * 0.065, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = rgbaFromHex(blendHex(color, "#FFFFFF", 0.48), 0.24);
  ctx.fill();
  if (session.shape === "bubble") {
    ctx.strokeStyle = "rgba(255,255,255,.72)";
    ctx.lineWidth = Math.max(1.3, radius * 0.018);
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.83, Math.PI * 1.08, Math.PI * 1.82);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.62)";
    circlePath(ctx, x - radius * 0.54, y - radius * 0.56, radius * 0.045);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.24)";
    circlePath(ctx, x - radius * 0.43, y - radius * 0.47, radius * 0.022);
    ctx.fill();
  }
}

function drawLiquidBar(ctx, x, y, radius, progress, color) {
  const width = radius * 0.82;
  const height = radius * 1.78;
  const left = x - width / 2;
  const top = y - height / 2;
  const right = x + width / 2;
  const bottom = y + height / 2;
  const corner = width / 2;
  const path = new Path2D();
  path.moveTo(left + corner, top);
  path.arcTo(right, top, right, top + corner, corner);
  path.arcTo(right, bottom, right - corner, bottom, corner);
  path.arcTo(left, bottom, left, bottom - corner, corner);
  path.arcTo(left, top, left + corner, top, corner);
  path.closePath();

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.38)";
  ctx.shadowBlur = 22;
  ctx.fillStyle = "rgba(255, 240, 242, 0.11)";
  ctx.fill(path);
  ctx.restore();

  ctx.save();
  ctx.clip(path);
  const glass = ctx.createLinearGradient(left, top, right, bottom);
  glass.addColorStop(0, "rgba(255, 255, 255, 0.22)");
  glass.addColorStop(0.38, "rgba(255, 255, 255, 0.035)");
  glass.addColorStop(1, "rgba(134, 20, 36, 0.45)");
  ctx.fillStyle = glass;
  ctx.fillRect(left, top, width, height);

  const surface = bottom - height * (0.16 + 0.70 * progress);
  const liquid = ctx.createLinearGradient(left, surface, right, bottom);
  liquid.addColorStop(0, blendHex(color, "#FFFFFF", 0.40));
  liquid.addColorStop(0.26, color);
  liquid.addColorStop(1, blendHex(color, "#000000", 0.43));
  ctx.fillStyle = liquid;
  ctx.beginPath();
  ctx.moveTo(left, surface + 4);
  ctx.bezierCurveTo(x - width * 0.22, surface - 8, x + width * 0.20, surface - 8, right, surface + 4);
  ctx.lineTo(right, bottom);
  ctx.lineTo(left, bottom);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(left + 8, surface + 4);
  ctx.bezierCurveTo(x - width * 0.20, surface - 5, x + width * 0.20, surface - 5, right - 8, surface + 4);
  ctx.strokeStyle = "rgba(255, 249, 249, 0.84)";
  ctx.lineWidth = 1.7;
  ctx.stroke();

  for (let i = 0; i < 5; i++) {
    const dotY = surface + 18 + ((i * 19 + performance.now() * 0.012) % Math.max(24, bottom - surface - 22));
    const dotX = x + (i % 2 ? 1 : -1) * width * 0.19;
    ctx.fillStyle = "rgba(255,255,255,0.57)";
    circlePath(ctx, dotX, dotY, 1.8 + (i % 2) * 0.5);
    ctx.fill();
  }
  ctx.restore();

  ctx.lineWidth = 1.8;
  ctx.strokeStyle = "rgba(255, 238, 240, 0.80)";
  ctx.stroke(path);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.30)";
  ctx.beginPath();
  ctx.moveTo(left + 9, top + 17);
  ctx.lineTo(left + 9, bottom - 18);
  ctx.stroke();
}

function drawRingVisual(ctx, x, y, radius, progress, time, color) {
  const ringRadius = radius * 1.02;
  ctx.save();
  ctx.lineWidth = Math.max(8, radius * 0.105);
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  circlePath(ctx, x, y, ringRadius);
  ctx.stroke();

  const gradient = ctx.createLinearGradient(x - ringRadius, y - ringRadius, x + ringRadius, y + ringRadius);
  gradient.addColorStop(0, blendHex(color, "#FFFFFF", 0.48));
  gradient.addColorStop(0.35, color);
  gradient.addColorStop(1, blendHex(color, "#000000", 0.34));
  ctx.strokeStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, ringRadius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.03, progress));
  ctx.stroke();

  const beadAngle = -Math.PI / 2 + Math.PI * 2 * progress;
  ctx.fillStyle = "rgba(255, 248, 248, 0.96)";
  ctx.shadowColor = "rgba(249, 139, 151, 0.75)";
  ctx.shadowBlur = 16;
  circlePath(ctx, x + Math.cos(beadAngle) * ringRadius, y + Math.sin(beadAngle) * ringRadius, 4);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
  circlePath(ctx, x, y, radius * 0.80);
  ctx.fill();
}

function drawSandSphere(ctx, x, y, radius, progress, color) {
  ctx.save();
  circlePath(ctx, x, y, radius);
  ctx.clip();

  const globe = ctx.createRadialGradient(x - radius * 0.38, y - radius * 0.52, radius * 0.04, x, y, radius * 1.16);
  globe.addColorStop(0, blendHex(color, "#FFFFFF", 0.76));
  globe.addColorStop(0.36, blendHex(color, "#FFFFFF", 0.22));
  globe.addColorStop(0.75, color);
  globe.addColorStop(1, blendHex(color, "#000000", 0.42));
  ctx.fillStyle = globe;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

  const horizon = y + radius * (0.56 - progress * 1.12);
  const sand = ctx.createLinearGradient(x, horizon, x, y + radius);
  sand.addColorStop(0, blendHex(color, "#FFFFFF", 0.66));
  sand.addColorStop(0.20, blendHex(color, "#FFFFFF", 0.24));
  sand.addColorStop(1, blendHex(color, "#000000", 0.28));
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(x - radius, horizon + 2);
  ctx.bezierCurveTo(x - radius * 0.34, horizon - radius * 0.12, x + radius * 0.28, horizon - radius * 0.12, x + radius, horizon + 2);
  ctx.lineTo(x + radius, y + radius);
  ctx.lineTo(x - radius, y + radius);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x - radius * 0.72, horizon + 1);
  ctx.bezierCurveTo(x - radius * 0.25, horizon - radius * 0.10, x + radius * 0.25, horizon - radius * 0.10, x + radius * 0.72, horizon + 1);
  ctx.strokeStyle = "rgba(255, 250, 238, 0.88)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  for (let i = 0; i < 23; i++) {
    const px = x - radius * 0.74 + ((i * 37) % 100) / 100 * radius * 1.48;
    const py = horizon + 10 + ((i * 17) % 35);
    if (py < y + radius * 0.88) {
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.57)" : "rgba(255,231,190,0.45)";
      circlePath(ctx, px, py, i % 4 === 0 ? 1.8 : 1.1);
      ctx.fill();
    }
  }
  ctx.restore();

  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255, 247, 243, 0.75)";
  circlePath(ctx, x, y, radius);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.89, Math.PI * 1.08, Math.PI * 1.78);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function drawFrame(now) {
  if (!activeCanvas || !activeContext) return;
  if (session.running) {
    let elapsedMs = Math.max(0, now - session.phaseStartedAt);
    let durationMs = currentDuration() * 1000;
    let changed = false;
    let transitions = 0;
    while (elapsedMs >= durationMs && transitions < 8) {
      elapsedMs -= durationMs;
      advancePhase(true);
      session.phaseStartedAt = now - elapsedMs;
      durationMs = currentDuration() * 1000;
      changed = true;
      transitions += 1;
    }
    session.phaseElapsed = elapsedMs / 1000;
    if (changed) updateControls();
    const countdown = Math.max(1, Math.ceil(currentDuration() - session.phaseElapsed));
    const countdownNode = activeRoot && activeRoot.querySelector("#breathing-countdown");
    if (countdownNode && countdownNode.textContent !== String(countdown)) countdownNode.textContent = String(countdown);
  }

  const ctx = activeContext;
  const width = canvasWidth;
  const height = canvasHeight;
  if (width <= 0 || height <= 0) {
    animationFrame = requestAnimationFrame(drawFrame);
    return;
  }
  ctx.clearRect(0, 0, width, height);

  const background = ctx.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, "#2a111b");
  background.addColorStop(0.50, "#1c0e15");
  background.addColorStop(1, "#100c12");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  const x = width / 2;
  const y = height / 2;
  const unit = Math.min(width, height) * 0.36;
  const phaseColor = currentPhaseColor();
  const ambient = ctx.createRadialGradient(x, y, unit * 0.12, x, y, unit * 2.1);
  ambient.addColorStop(0, rgbaFromHex(phaseColor, 0.20));
  ambient.addColorStop(0.58, rgbaFromHex(phaseColor, 0.065));
  ambient.addColorStop(1, "rgba(20, 10, 15, 0)");
  ctx.fillStyle = ambient;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 34; i++) {
    const px = ((i * 83) % 997) / 997 * width;
    const py = ((i * 139) % 991) / 991 * height;
    const alpha = 0.07 + (Math.sin(now * 0.00045 + i) + 1) * 0.035;
    ctx.fillStyle = "rgba(255, 220, 224, " + alpha.toFixed(3) + ")";
    circlePath(ctx, px, py, i % 5 === 0 ? 1.15 : 0.65);
    ctx.fill();
  }

  const phaseIsActive = session.running || session.paused;
  const progress = phaseIsActive ? Math.min(1, Math.max(0, session.phaseElapsed / currentDuration())) : 0.5;
  let breathAmount = 0.5;
  if (phaseIsActive) {
    if (session.phase === "inhale") breathAmount = progress;
    else if (session.phase === "holdIn") breathAmount = 1;
    else if (session.phase === "exhale") breathAmount = 1 - progress;
    else if (session.phase === "holdOut") breathAmount = 0;
  }
  const eased = reduceMotion ? (breathAmount < 0.5 ? 0.15 : 0.85) : breathAmount * breathAmount * (3 - 2 * breathAmount);
  const scale = phaseIsActive ? 0.62 + 0.30 * eased : 0.82;
  const innerRadius = unit * (phaseIsActive || session.paused ? scale : 0.82);

  const outerRadius = unit * 1.08;
  drawOuterGuide(ctx, x, y, outerRadius, now, phaseColor);
  if (session.shape === "liquid_bar") drawLiquidBar(ctx, x, y, unit * 0.88, breathAmount, phaseColor);
  else if (session.shape === "ring") {
    drawRingVisual(ctx, x, y, innerRadius, progress, now, phaseColor);
    drawBreathingCircle(ctx, x, y, innerRadius * 0.78, now, phaseColor);
  } else if (session.shape === "sand_sphere") drawSandSphere(ctx, x, y, innerRadius, breathAmount, phaseColor);
  else drawBreathingCircle(ctx, x, y, innerRadius, now, phaseColor);

  ctx.save();
  ctx.fillStyle = "rgba(255, 243, 244, 0.30)";
  ctx.beginPath();
  ctx.ellipse(x - unit * 0.56, y - unit * 0.85, unit * 0.12, unit * 0.035, -0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  animationFrame = requestAnimationFrame(drawFrame);
}

function startAttentionPractice() {
  resetAttentionPractice();
  attentionStartedAt = performance.now();
  const stageCopy = {
    focus: ["Focus · one detail", "Let your gaze rest on one small detail. Notice its edge, colour, or texture."],
    expand: ["Expand · wider scene", "Soften your gaze and take in the wider scene around that detail."],
    switch: ["Shift · a new detail", "Move your gaze to a different detail and notice it with fresh attention."],
    complete: ["Practice complete", "You have completed all three stages. Take a moment before returning to your day."]
  };
  const update = () => {
    const elapsed = Math.max(0, (performance.now() - attentionStartedAt) / 1000);
    const duration = 150;
    const node = activeRoot?.querySelector("#attention-stage-label");
    const guidance = activeRoot?.querySelector("#attention-stage-guidance");
    const countdown = activeRoot?.querySelector("#attention-countdown");
    const progress = activeRoot?.querySelector("#attention-progress");
    const orbit = activeRoot?.querySelector("#attention-visual-orbit");
    const card = activeRoot?.querySelector("#attention-training");
    const steps = activeRoot?.querySelectorAll("[data-attention-step]");
    const stageKey = elapsed < 50 ? "focus" : elapsed < 100 ? "expand" : elapsed < duration ? "switch" : "complete";
    const stageIndex = stageKey === "focus" ? 0 : stageKey === "expand" ? 1 : stageKey === "switch" ? 2 : -1;
    if (orbit) orbit.dataset.stage = stageKey;
    if (card) card.dataset.stage = stageKey;
    if (steps) steps.forEach((step, index) => {
      step.classList.toggle("is-current", index === stageIndex);
      step.classList.toggle("is-complete", stageIndex === -1 || index < stageIndex);
      if (index === stageIndex) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
    const [stage, stageGuidance] = stageCopy[stageKey];
    const remaining = Math.max(0, Math.ceil(duration - elapsed));
    if (node) node.textContent = stage;
    if (guidance) guidance.textContent = stageGuidance;
    if (countdown) countdown.textContent = Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0");
    if (progress) progress.style.width = Math.min(100, (elapsed / duration) * 100) + "%";
    if (elapsed >= duration) { clearInterval(attentionTimer); attentionTimer = 0; }
  };
  update();
  attentionTimer = window.setInterval(update, 250);
}
function resetAttentionPractice() {
  if (attentionTimer) window.clearInterval(attentionTimer);
  attentionTimer = 0;
  attentionStartedAt = 0;
  if (!activeRoot) return;
  const label = activeRoot.querySelector("#attention-stage-label");
  const guidance = activeRoot.querySelector("#attention-stage-guidance");
  const countdown = activeRoot.querySelector("#attention-countdown");
  const progress = activeRoot.querySelector("#attention-progress");
  const orbit = activeRoot.querySelector("#attention-visual-orbit");
  const card = activeRoot.querySelector("#attention-training");
  const steps = activeRoot.querySelectorAll("[data-attention-step]");
  if (orbit) orbit.dataset.stage = "focus";
  if (card) card.dataset.stage = "focus";
  steps.forEach(step => {
    step.classList.remove("is-current", "is-complete");
    step.removeAttribute("aria-current");
  });
  const firstStep = activeRoot.querySelector('[data-attention-step="focus"]');
  if (firstStep) {
    firstStep.classList.add("is-current");
    firstStep.setAttribute("aria-current", "step");
  }
  if (label) label.textContent = "Ready to begin";
  if (guidance) guidance.textContent = "When you start, choose one small detail in front of you. There is no need to change your breathing.";
  if (countdown) countdown.textContent = "2:30";
  if (progress) progress.style.width = "0%";
}
function stopCanvasLoop() {
  if (attentionTimer) window.clearInterval(attentionTimer);
  attentionTimer = 0;
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  if (resizeObserver) resizeObserver.disconnect();
  resizeObserver = null;
  if (resizeHandler) window.removeEventListener("resize", resizeHandler);
  resizeHandler = null;
  document.removeEventListener("visibilitychange", handleVisibilityChange);
}

export function applyBreathingPreset(presetId) {
  const preset = BREATHING_PRESETS.find(item => item.id === presetId);
  if (!preset || !preset.rhythm) return false;
  if (session.running) pauseSession(performance.now());
  PHASE_ORDER.forEach(phase => { session[phase] = preset.rhythm[phase]; });
  session.cycles = 0;
  session.phaseStartedAt = 0;
  session.phase = "ready";
  session.phaseElapsed = 0;
  session.running = false;
  session.paused = false;
  updateControls();
  return true;
}

export function mountBreathingExperience(root) {
  if (!root) return;
  const canvas = root.querySelector("#breathing-canvas");
  if (!canvas) return;
  activeRoot = root;

  if (!attachedRoots.has(root)) {
    root.addEventListener("click", handleBreathingClick);
    root.addEventListener("change", handleBreathingChange);
    root.addEventListener("pointerdown", handleBreathingPointerDown);
    root.addEventListener("pointermove", handleBreathingPointerMove);
    root.addEventListener("pointerup", handleBreathingPointerUp);
    root.addEventListener("pointercancel", handleBreathingPointerUp);
    root.addEventListener("keydown", handleBreathingKeydown);
    attachedRoots.add(root);
  }

  if (activeCanvas !== canvas) {
    stopCanvasLoop();
    activeCanvas = canvas;
    activeContext = canvas.getContext("2d");
    if (!activeContext) return;
    reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    resizeCanvas();
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(canvas);
    } else {
      resizeHandler = resizeCanvas;
      window.addEventListener("resize", resizeHandler);
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    updateControls();
    animationFrame = requestAnimationFrame(drawFrame);
  }
}

export function unmountBreathingExperience() {
  if (session.running) pauseSession(performance.now());
  stopCanvasLoop();
  activeCanvas = null;
  activeContext = null;
  activeRoot = null;
}

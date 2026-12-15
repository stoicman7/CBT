export const BREATHING_SHAPES = Object.freeze([
  { id: "circle", label: "Breathing circle", description: "A soft inner circle expands and contracts inside a steady outer circle." },
  { id: "bubble", label: "Glass bubble", description: "A luminous glass sphere gently grows and settles with each breath." },
  { id: "liquid_bar", label: "Liquid bar", description: "A liquid surface rises on the inhale and falls on the exhale." },
  { id: "ring", label: "Breathing ring", description: "A glowing ring marks the rhythm around a softly breathing centre." },
  { id: "sand_sphere", label: "Sand sphere", description: "A warm horizon moves through a softly lit glass-like sphere." }
]);

export const BREATHING_DEFAULT_RHYTHM = Object.freeze({ inhale: 4, exhale: 6 });
const RHYTHM_OPTIONS = [3, 4, 5, 6];

const session = {
  shape: "circle",
  inhale: BREATHING_DEFAULT_RHYTHM.inhale,
  exhale: BREATHING_DEFAULT_RHYTHM.exhale,
  phase: "ready",
  phaseStartedAt: 0,
  phaseElapsed: 0,
  cycles: 0,
  running: false,
  paused: false
};

let activeCanvas = null;
let activeContext = null;
let activeRoot = null;
let animationFrame = 0;
let resizeObserver = null;
let resizeHandler = null;
let canvasWidth = 0;
let canvasHeight = 0;
let canvasDpr = 1;
let reduceMotion = false;
const attachedRoots = new WeakSet();

function optionMarkup(selected) {
  return RHYTHM_OPTIONS.map(function (seconds) {
    return '<option value="' + seconds + '"' + (selected === seconds ? " selected" : "") + '>' + seconds + ' seconds</option>';
  }).join("");
}

function shapeButton(shape) {
  return '<button class="breathing-shape-option' + (session.shape === shape.id ? " is-selected" : "") + '" type="button" data-breath-shape="' + shape.id + '" aria-pressed="' + (session.shape === shape.id) + '">' +
    '<span class="breathing-shape-preview shape-preview-' + shape.id + '" aria-hidden="true"><i></i></span>' +
    '<span>' + shape.label + '</span></button>';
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
          '<div class="breathing-stage-message">' +
            '<span class="breathing-phase" id="breathing-phase">READY</span>' +
            '<strong class="breathing-countdown" id="breathing-countdown">4</strong>' +
            '<small id="breathing-hint">Press start and follow the circle</small>' +
          '</div>' +
          '<span class="breathing-sr-only" id="breathing-announcement" aria-live="polite" aria-atomic="true">Ready to begin.</span>' +
        '</div>' +
        '<div class="breathing-stage-bottom">' +
          '<div><span class="breathing-stage-caption">PRACTICE RHYTHM</span><strong id="breathing-rhythm-label">4 seconds in <i>·</i> 6 seconds out</strong></div>' +
          '<div class="breathing-cycle-count"><strong id="breathing-cycle-count">0</strong><span>cycles</span></div>' +
        '</div>' +
      '</section>' +
      '<aside class="breathing-control-card">' +
        '<div class="breathing-control-kicker">PERSONALISE YOUR SESSION</div>' +
        '<h2>Choose your visual</h2>' +
        '<p class="breathing-control-intro">Pick the shape that feels easiest to follow.</p>' +
        '<div class="breathing-shape-options" role="group" aria-label="Breathing visual">' + BREATHING_SHAPES.map(shapeButton).join("") + '</div>' +
        '<div class="breathing-shape-description" id="breathing-shape-description">' + BREATHING_SHAPES[0].description + '</div>' +
        '<div class="breathing-control-divider"></div>' +
        '<div class="breathing-control-kicker">SET YOUR RHYTHM</div>' +
        '<div class="breathing-timing-grid">' +
          '<label class="breathing-time-field"><span>Breathe in</span><select data-breath-setting="inhale" aria-label="Inhale duration">' + optionMarkup(session.inhale) + '</select></label>' +
          '<label class="breathing-time-field"><span>Breathe out</span><select data-breath-setting="exhale" aria-label="Exhale duration">' + optionMarkup(session.exhale) + '</select></label>' +
        '</div>' +
        '<p class="breathing-no-hold">No breath holds. Keep the pace gentle and comfortable.</p>' +
        '<div class="breathing-control-actions">' +
          '<button class="breathing-start-button" id="breathing-start" type="button" data-breath-action="start">Start practice</button>' +
          '<div class="breathing-secondary-actions">' +
            '<button class="breathing-pause-button" id="breathing-pause" type="button" data-breath-action="pause" disabled>Pause</button>' +
            '<button class="breathing-reset-button" id="breathing-reset" type="button" data-breath-action="reset" disabled>Reset</button>' +
          '</div>' +
        '</div>' +
        '<p class="breathing-control-footnote">You are in control. Pause, change the rhythm, or stop whenever you need.</p>' +
      '</aside>' +
    '</div>' +
    '<aside class="breathing-comfort-note" role="note"><span class="breathing-comfort-mark">i</span><p><strong>Keep it comfortable.</strong> Let the breath stay natural and unforced. If you feel dizzy, strained, or uncomfortable, stop the exercise and return to your normal breathing.</p></aside>' +
  '</section>';
}

function currentDuration() {
  return session.phase === "exhale" ? session.exhale : session.inhale;
}

function phaseName() {
  if (session.paused) return "PAUSED";
  if (!session.running) return "READY";
  return session.phase === "inhale" ? "BREATHE IN" : "BREATHE OUT";
}

function phaseHint() {
  if (session.paused) return "Take your time. Resume when ready.";
  if (!session.running) return "Press start and follow the circle";
  return session.phase === "inhale" ? "Let the circle gently expand" : "Let the circle slowly soften";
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
  const shapeDescription = activeRoot.querySelector("#breathing-shape-description");
  if (phase) phase.textContent = phaseName();
  if (countdown) {
    const remaining = session.running || session.paused
      ? Math.max(1, Math.ceil(currentDuration() - session.phaseElapsed))
      : session.inhale;
    countdown.textContent = session.running || session.paused ? String(remaining) : String(session.inhale);
  }
  if (hint) hint.textContent = phaseHint();
  if (cycle) cycle.textContent = String(session.cycles);
  if (rhythm) rhythm.innerHTML = session.inhale + ' seconds in <i>·</i> ' + session.exhale + ' seconds out';
  if (start) {
    start.textContent = session.paused ? "Resume practice" : session.running ? "Practising…" : "Start practice";
    start.disabled = session.running;
  }
  if (pause) pause.disabled = !session.running;
  if (reset) reset.disabled = !session.running && !session.paused;
  activeRoot.querySelectorAll("[data-breath-setting]").forEach(function (select) {
    select.disabled = session.running;
  });
  activeRoot.querySelectorAll("[data-breath-shape]").forEach(function (button) {
    const selected = button.dataset.breathShape === session.shape;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  const shape = BREATHING_SHAPES.find(function (item) { return item.id === session.shape; });
  if (shapeDescription && shape) shapeDescription.textContent = shape.description;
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

function handleBreathingClick(event) {
  const shapeButton = event.target.closest("[data-breath-shape]");
  if (shapeButton && activeRoot && activeRoot.contains(shapeButton)) {
    session.shape = shapeButton.dataset.breathShape;
    updateControls();
    return;
  }
  const actionButton = event.target.closest("[data-breath-action]");
  if (!actionButton || !activeRoot || !activeRoot.contains(actionButton)) return;
  const action = actionButton.dataset.breathAction;
  if (action === "start") startSession();
  if (action === "pause") pauseSession(performance.now());
  if (action === "reset") resetSession();
}

function handleBreathingChange(event) {
  const select = event.target.closest("[data-breath-setting]");
  if (!select || !activeRoot || !activeRoot.contains(select) || session.running) return;
  const value = Number(select.value);
  if (!RHYTHM_OPTIONS.includes(value)) return;
  const previousDuration = currentDuration();
  const previousProgress = session.paused ? session.phaseElapsed / previousDuration : 0;
  if (select.dataset.breathSetting === "inhale") session.inhale = value;
  if (select.dataset.breathSetting === "exhale") session.exhale = value;
  if (session.paused && ((session.phase === "inhale" && select.dataset.breathSetting === "inhale") || (session.phase === "exhale" && select.dataset.breathSetting === "exhale"))) {
    session.phaseElapsed = previousProgress * currentDuration();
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
  canvasDpr = Math.min(window.devicePixelRatio || 1, 2);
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

function drawOuterGuide(ctx, x, y, radius, time) {
  const glow = ctx.createRadialGradient(x, y, radius * 0.75, x, y, radius * 1.55);
  glow.addColorStop(0, "rgba(205, 48, 67, 0.10)");
  glow.addColorStop(0.72, "rgba(153, 20, 39, 0.035)");
  glow.addColorStop(1, "rgba(153, 20, 39, 0)");
  ctx.fillStyle = glow;
  circlePath(ctx, x, y, radius * 1.55);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = "rgba(255, 120, 133, 0.19)";
  ctx.shadowBlur = 25 + Math.sin(time * 0.0007) * 3;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255, 225, 228, 0.76)";
  circlePath(ctx, x, y, radius);
  ctx.stroke();
  ctx.restore();

  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(248, 155, 164, 0.20)";
  circlePath(ctx, x, y, radius * 0.86);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([2, 11]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255, 224, 226, 0.22)";
  circlePath(ctx, x, y, radius * 1.12);
  ctx.stroke();
  ctx.restore();

  const markerAngle = time * 0.00012;
  const markerX = x + Math.cos(markerAngle) * radius * 1.12;
  const markerY = y + Math.sin(markerAngle) * radius * 1.12;
  ctx.fillStyle = "rgba(255, 215, 218, 0.88)";
  circlePath(ctx, markerX, markerY, 2.2);
  ctx.fill();
}

function drawBreathingCircle(ctx, x, y, radius, time) {
  const fill = ctx.createRadialGradient(x - radius * 0.35, y - radius * 0.48, radius * 0.04, x, y, radius * 1.12);
  fill.addColorStop(0, "rgba(255, 246, 246, 0.98)");
  fill.addColorStop(0.22, "rgba(255, 211, 215, 0.98)");
  fill.addColorStop(0.67, "rgba(226, 102, 117, 0.98)");
  fill.addColorStop(1, "rgba(130, 16, 35, 0.98)");

  ctx.save();
  ctx.shadowColor = "rgba(232, 73, 93, 0.45)";
  ctx.shadowBlur = 34;
  ctx.fillStyle = fill;
  circlePath(ctx, x, y, radius);
  ctx.fill();
  ctx.restore();

  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(255, 243, 244, 0.78)";
  circlePath(ctx, x, y, radius * 0.985);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(x - radius * 0.30, y - radius * 0.56, radius * 0.34, radius * 0.10, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.48)";
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(x + radius * 0.38, y + radius * 0.58, radius * 0.20, radius * 0.065, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 222, 225, 0.19)";
  ctx.fill();

  if (session.shape === "bubble") {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.57)";
    ctx.lineWidth = Math.max(1.3, radius * 0.018);
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.83, Math.PI * 1.08, Math.PI * 1.82);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 255, 255, 0.54)";
    circlePath(ctx, x - radius * 0.54, y - radius * 0.56, radius * 0.045);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.20)";
    circlePath(ctx, x - radius * 0.43, y - radius * 0.47, radius * 0.022);
    ctx.fill();
  }
}

function drawLiquidBar(ctx, x, y, radius, progress) {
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
  liquid.addColorStop(0, "rgba(255, 185, 190, 0.98)");
  liquid.addColorStop(0.26, "rgba(224, 81, 99, 0.98)");
  liquid.addColorStop(1, "rgba(122, 17, 37, 0.98)");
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

function drawRingVisual(ctx, x, y, radius, progress, time) {
  const ringRadius = radius * 1.02;
  ctx.save();
  ctx.lineWidth = Math.max(8, radius * 0.105);
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  circlePath(ctx, x, y, ringRadius);
  ctx.stroke();

  const gradient = ctx.createLinearGradient(x - ringRadius, y - ringRadius, x + ringRadius, y + ringRadius);
  gradient.addColorStop(0, "rgba(255, 239, 240, 0.98)");
  gradient.addColorStop(0.35, "rgba(236, 130, 143, 0.98)");
  gradient.addColorStop(1, "rgba(151, 26, 48, 0.98)");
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

function drawSandSphere(ctx, x, y, radius, progress) {
  ctx.save();
  circlePath(ctx, x, y, radius);
  ctx.clip();

  const globe = ctx.createRadialGradient(x - radius * 0.38, y - radius * 0.52, radius * 0.04, x, y, radius * 1.16);
  globe.addColorStop(0, "rgba(255, 252, 245, 0.95)");
  globe.addColorStop(0.36, "rgba(245, 200, 173, 0.92)");
  globe.addColorStop(0.75, "rgba(185, 81, 82, 0.96)");
  globe.addColorStop(1, "rgba(93, 19, 34, 0.98)");
  ctx.fillStyle = globe;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

  const horizon = y + radius * (0.56 - progress * 1.12);
  const sand = ctx.createLinearGradient(x, horizon, x, y + radius);
  sand.addColorStop(0, "rgba(255, 222, 174, 0.99)");
  sand.addColorStop(0.20, "rgba(231, 166, 113, 0.99)");
  sand.addColorStop(1, "rgba(153, 63, 61, 0.99)");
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
    while (elapsedMs >= durationMs) {
      elapsedMs -= durationMs;
      session.phase = session.phase === "inhale" ? "exhale" : "inhale";
      if (session.phase === "inhale") session.cycles += 1;
      session.phaseStartedAt = now - elapsedMs;
      durationMs = currentDuration() * 1000;
      changed = true;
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
  const unit = Math.min(width, height) * 0.31;
  const ambient = ctx.createRadialGradient(x, y, unit * 0.12, x, y, unit * 2.1);
  ambient.addColorStop(0, "rgba(182, 39, 59, 0.18)");
  ambient.addColorStop(0.58, "rgba(115, 22, 40, 0.07)");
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

  const outerRadius = unit * 1.13;
  drawOuterGuide(ctx, x, y, outerRadius, now);

  let progress = 0.5;
  if (session.running) progress = Math.min(1, Math.max(0, session.phaseElapsed / currentDuration()));
  else if (session.paused) progress = Math.min(1, Math.max(0, session.phaseElapsed / currentDuration()));

  const eased = reduceMotion ? (progress < 0.5 ? 0.15 : 0.85) : progress * progress * (3 - 2 * progress);
  let scale = 0.48 + 0.43 * eased;
  if (session.phase === "exhale" && (session.running || session.paused)) scale = 0.91 - 0.43 * eased;
  if (!session.running && !session.paused) scale = 0.67;
  const innerRadius = unit * scale;

  if (session.shape === "liquid_bar") drawLiquidBar(ctx, x, y, unit * 0.88, session.phase === "exhale" ? 1 - eased : eased);
  else if (session.shape === "ring") {
    drawRingVisual(ctx, x, y, innerRadius, progress, now);
    drawBreathingCircle(ctx, x, y, innerRadius * 0.78, now);
  } else if (session.shape === "sand_sphere") drawSandSphere(ctx, x, y, innerRadius, session.phase === "exhale" ? 1 - eased : eased);
  else drawBreathingCircle(ctx, x, y, innerRadius, now);

  ctx.save();
  ctx.fillStyle = "rgba(255, 243, 244, 0.30)";
  ctx.beginPath();
  ctx.ellipse(x - unit * 0.56, y - unit * 0.85, unit * 0.12, unit * 0.035, -0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  animationFrame = requestAnimationFrame(drawFrame);
}

function stopCanvasLoop() {
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  if (resizeObserver) resizeObserver.disconnect();
  resizeObserver = null;
  if (resizeHandler) window.removeEventListener("resize", resizeHandler);
  resizeHandler = null;
  document.removeEventListener("visibilitychange", handleVisibilityChange);
}

export function mountBreathingExperience(root) {
  if (!root) return;
  const canvas = root.querySelector("#breathing-canvas");
  if (!canvas) return;
  activeRoot = root;

  if (!attachedRoots.has(root)) {
    root.addEventListener("click", handleBreathingClick);
    root.addEventListener("change", handleBreathingChange);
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

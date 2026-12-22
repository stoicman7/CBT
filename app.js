import { EMOTION_INDEX } from "./emotion-index.js?v=cbt-release-20261222";
import { STATE_KEY, cloneDefaults, readState as readStoredState, saveState as writeStoredState, resetState } from "./state.js?v=cbt-release-20261222";
import { esc, normalizeCoupleCategory } from "./helpers.js?v=cbt-release-20261222";
import { PSYCHOLOGICAL_LABS, LABORATORY_IDS, getLaboratory } from "./psychological-labs.js?v=cbt-release-20261222";
import { renderJournalPage } from "./views/journal.js?v=cbt-release-20261222";
import { renderCouplesPageView } from "./views/couples.js?v=cbt-release-20261222";
import { renderTechniqueLibraryView } from "./views/technique-library.js?v=cbt-release-20261222";
import { renderFormulationHubView } from "./views/formulation.js?v=cbt-release-20261222";
import { renderNeuroscienceHubView, renderEmotionNeuroscienceView } from "./views/neuroscience.js?v=cbt-release-20261222";

let EMOTIONS = EMOTION_INDEX;
let SOURCES = {};
let WORKSHEETS = {};
let CORE_TECHNIQUES = [];
let FORMULATION_SECTIONS = [];
let FORMULATION_TOOLS = [];
let EXERCISE_FAMILY_ORDER = [];
let EXERCISE_FAMILY_NOTES = {};
let exerciseFamily = () => "Other";
let groupExercises = () => [];
let TECHNIQUE_GUIDES = {};
let getTechniqueGuide = () => null;
let THOUGHT_SPOTTING_GUIDE = {};
let NEUROSCIENCE_PROFILES = [];
let NEURAL_NETWORKS = [];
let NEUROSCIENCE_SOURCES = [];
let getNeuroscienceProfile = () => null;
let getNeuralNetwork = () => null;
let CORE_COUPLE_EXERCISES = [];
let COUPLE_ADVANCED_EXERCISES = [];
let COUPLE_EXERCISES = [];
let renderBreathingPage = () => '<section class="workspace-loading" role="status">Loading breathing space…</section>';
let mountBreathingExperience = () => {};
let unmountBreathingExperience = () => {};

const moduleCache = new Map();
const modulePromises = new Map();
function loadModule(name, importer, apply) {
  if (moduleCache.has(name)) return Promise.resolve(moduleCache.get(name));
  if (!modulePromises.has(name)) {
    const request = importer().then(module => {
      moduleCache.set(name, module);
      if (apply) apply(module);
      return module;
    }).catch(error => {
      modulePromises.delete(name);
      throw error;
    });
    modulePromises.set(name, request);
  }
  return modulePromises.get(name);
}
function ensureCoreData() {
  return loadModule("coreData", () => import("./data.js?v=cbt-release-20261222"), module => {
    EMOTIONS = module.EMOTIONS;
    SOURCES = module.SOURCES;
    WORKSHEETS = module.WORKSHEETS;
  });
}
function ensureTaxonomy() {
  return loadModule("taxonomy", () => import("./exercise-taxonomy.js?v=cbt-release-20261222"), module => {
    EXERCISE_FAMILY_ORDER = module.EXERCISE_FAMILY_ORDER;
    EXERCISE_FAMILY_NOTES = module.EXERCISE_FAMILY_NOTES;
    exerciseFamily = module.exerciseFamily;
    groupExercises = module.groupExercises;
  });
}
function ensureFormulation() {
  return Promise.all([
    ensureCoreData(),
    ensureTaxonomy(),
    loadModule("formulation", () => import("./formulation.js?v=cbt-release-20261222"), module => {
      FORMULATION_SECTIONS = module.FORMULATION_SECTIONS;
      FORMULATION_TOOLS = module.FORMULATION_TOOLS;
    }),
    loadModule("thoughtGuide", () => import("./automatic-thought-guide.js?v=cbt-release-20261222"), module => {
      THOUGHT_SPOTTING_GUIDE = module.THOUGHT_SPOTTING_GUIDE;
    })
  ]);
}
function ensureLibrary() {
  return Promise.all([
    ensureCoreData(),
    ensureTaxonomy(),
    loadModule("techniqueLibrary", () => import("./technique-library.js?v=cbt-release-20261222"), module => {
      CORE_TECHNIQUES = module.CORE_TECHNIQUES;
    }),
    loadModule("techniqueGuides", () => import("./technique-guides.js?v=cbt-release-20261222"), module => {
      TECHNIQUE_GUIDES = module.TECHNIQUE_GUIDES;
      getTechniqueGuide = module.getTechniqueGuide;
    })
  ]);
}
function ensureCouples() {
  return Promise.all([
    ensureCoreData(),
    loadModule("couples", () => import("./couples.js?v=cbt-release-20261222"), module => {
      CORE_COUPLE_EXERCISES = module.COUPLE_EXERCISES;
    }),
    loadModule("couplesAdvanced", () => import("./couples-advanced.js?v=cbt-release-20261222"), module => {
      COUPLE_ADVANCED_EXERCISES = module.COUPLE_ADVANCED_EXERCISES;
    })
  ]).then(() => {
    COUPLE_EXERCISES = [...CORE_COUPLE_EXERCISES, ...COUPLE_ADVANCED_EXERCISES];
  });
}
function ensureNeuroscience() {
  return Promise.all([
    ensureCoreData(),
    loadModule("neuroscience", () => import("./neuroscience.js?v=cbt-release-20261222"), module => {
      NEUROSCIENCE_PROFILES = module.NEUROSCIENCE_PROFILES;
      NEURAL_NETWORKS = module.NEURAL_NETWORKS;
      NEUROSCIENCE_SOURCES = module.NEUROSCIENCE_SOURCES;
      getNeuroscienceProfile = module.getNeuroscienceProfile;
      getNeuralNetwork = module.getNeuralNetwork;
    })
  ]);
}
function ensureBreathing() {
  return loadModule("breathing", () => import("./breathing.js?v=cbt-release-20261222"), module => {
    renderBreathingPage = module.renderBreathingPage;
    mountBreathingExperience = module.mountBreathingExperience;
    unmountBreathingExperience = module.unmountBreathingExperience;
  });
}
function ensureSearchModules() {
  return Promise.all([ensureCoreData(),ensureTaxonomy(),ensureFormulation(),ensureLibrary(),ensureCouples(),ensureNeuroscience()]);
}
function pageModuleLoad() {
  if (state.tab === "library" && (!moduleCache.has("coreData") || !moduleCache.has("taxonomy") || !moduleCache.has("techniqueLibrary") || !moduleCache.has("techniqueGuides"))) return ensureLibrary();
  if (state.tab === "formulation" && (!moduleCache.has("coreData") || !moduleCache.has("taxonomy") || !moduleCache.has("formulation") || !moduleCache.has("thoughtGuide"))) return ensureFormulation();
  if (state.tab === "couples" && (!moduleCache.has("coreData") || !moduleCache.has("couples") || !moduleCache.has("couplesAdvanced"))) return ensureCouples();
  if (state.tab === "neuroscience" && (!moduleCache.has("coreData") || !moduleCache.has("neuroscience"))) return ensureNeuroscience();
  if (state.tab === "breathing" && !moduleCache.has("breathing")) return ensureBreathing();
  if (["overview","techniques","plan"].includes(state.tab) && (!moduleCache.has("coreData") || !moduleCache.has("taxonomy"))) return Promise.all([ensureCoreData(),ensureTaxonomy()]);
  if (state.tab === "brain" && (!moduleCache.has("coreData") || !moduleCache.has("neuroscience"))) return ensureNeuroscience();
  return null;
}
const KEY = STATE_KEY;
let state = readStoredState({
  key: KEY,
  storage: () => window.localStorage,
  emotions: EMOTION_INDEX,
  labs: PSYCHOLOGICAL_LABS
});
let toastTimer;
let dialogReturnFocus = null;
const $ = (s, root = document) => root.querySelector(s);
const page = $("#page-content");
const nav = $("#emotion-nav");
const dialog = $("#tool-dialog");
const dialogContent = $("#dialog-content");

function saveState(nextState = state) {
  return writeStoredState(nextState, {
    key: KEY,
    storage: () => window.localStorage,
    onError: () => toast("Storage is unavailable or full. Export your notes.")
  });
}
function showDialogWithFocus() {
  if (!dialog.open) {
    dialogReturnFocus = document.activeElement;
    dialog.showModal();
  }
  const title = $("#dialog-title", dialogContent);
  if (title) { title.setAttribute("tabindex", "-1"); title.focus(); }
}
dialog.addEventListener("close", () => {
  dialog.classList.remove("theme-gallery-open");
  const trigger = dialogReturnFocus;
  dialogReturnFocus = null;
  if (trigger && trigger.isConnected && typeof trigger.focus === "function") trigger.focus();
  else {
    const main = $("#main-content");
    if (main) { main.setAttribute("tabindex", "-1"); main.focus(); }
  }
});
function activeEmotion() { return EMOTIONS.find(e => e.id === state.active) || EMOTIONS[0]; }
function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("visible"), 3000);
}
function formatDate(date) {
  try { return new Intl.DateTimeFormat("en", { month:"short", day:"numeric", year:"numeric" }).format(new Date(date)); }
  catch { return "Saved note"; }
}
function links(ids) {
  return [...new Set(ids || [])].map(id => {
    const source = SOURCES[id];
    return source ? `<a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.label)} <span>↗</span></a>` : "";
  }).join("");
}

function renderSidebar() {
  nav.innerHTML = ["Emotions", "Patterns", "Focused care"].map(group => {
    const items = EMOTION_INDEX.filter(emotion => emotion.group === group);
    if (!items.length) return "";
    return `<div class="nav-group"><div class="nav-group-title">${group === "Focused care" ? "FOCUSED CARE" : group.toUpperCase()}</div>${items.map(emotion => `<button class="emotion-link" type="button" data-emotion="${emotion.id}"><span class="emotion-initial">${emotion.initials}</span><span class="emotion-name">${esc(emotion.name)}</span><span class="nav-arrow">›</span></button>`).join("")}</div>`;
  }).join("") || '<div class="nav-empty">No matching emotions or tools.</div>';
  $("#emotion-count").textContent = EMOTION_INDEX.length;
  const targets = document.querySelectorAll('#sidebar [data-home], #sidebar [data-tab], #sidebar [data-breathing-nav], #emotion-nav [data-emotion]');
  targets.forEach(target => { target.classList.remove("active"); target.removeAttribute("aria-current"); });
  let current = null;
  if (state.tab === "home") current = $('#sidebar [data-home]');
  else if (state.tab === "journal") current = $('#sidebar [data-tab="journal"]');
  else if (state.tab === "library") current = $('#sidebar [data-tab="library"]');
  else if (state.tab === "formulation") current = $('#sidebar [data-tab="formulation"]');
  else if (state.tab === "couples") current = $('#sidebar [data-tab="couples"]');
  else if (state.tab === "neuroscience") current = $('#sidebar [data-tab="neuroscience"]');
  else if (state.tab === "breathing") current = $('#sidebar [data-breathing-nav]');
  else if (["overview","techniques","plan","brain"].includes(state.tab)) current = [...nav.querySelectorAll("[data-emotion]")].find(item => item.dataset.emotion === state.active) || null;
  if (current) { current.classList.add("active"); current.setAttribute("aria-current", "page"); }
}
function renderSearchResults() {
  const input = $("#global-search"), results = $("#search-results");
  if (!input || !results) return;
  const query = input.value.trim().toLowerCase();
  if (!query) { results.hidden = true; results.innerHTML = ""; return; }
  const hits = [];
  for (const emotion of EMOTIONS) {
    const workspaceText = [emotion.name, emotion.subtitle, emotion.description].join(" ").toLowerCase();
    if (workspaceText.includes(query)) hits.push({ emotion, tool: null, kind: "emotion" });
    for (const tool of (emotion.tools || [])) {
      const toolText = [tool.title, tool.description, tool.when].join(" ").toLowerCase();
      if (toolText.includes(query)) hits.push({ emotion, tool, kind: "emotion" });
    }
  }
  const formulationWorkspace = { id: "formulation", name: "Thoughts, beliefs & schemas" };
  const conceptText = JSON.stringify(FORMULATION_SECTIONS).toLowerCase() + " " + JSON.stringify(THOUGHT_SPOTTING_GUIDE).toLowerCase();
  if (conceptText.includes(query)) hits.push({ emotion: formulationWorkspace, tool: null, kind: "formulation" });
  for (const tool of FORMULATION_TOOLS) {
    const toolText = [tool.title, tool.description, tool.when, tool.approach, ...tool.steps].join(" ").toLowerCase();
    if (toolText.includes(query)) hits.push({ emotion: formulationWorkspace, tool, kind: "formulation" });
  }
  for (const lab of PSYCHOLOGICAL_LABS) {
    const labText = [lab.title,lab.shortTitle,lab.subtitle,lab.description,...lab.steps.flatMap(step => [step.title,step.intro,...step.fields.flatMap(field => [field.label,field.question])])].join(" ").toLowerCase();
    if (labText.includes(query)) hits.push({ emotion: formulationWorkspace, tool: null, kind: "formulation-lab", lab });
  }
  const neuroscienceWorkspace = { id: "neuroscience", name: "Neuroscience & emotions" };
  for (const profile of NEUROSCIENCE_PROFILES) {
    const networkText = profile.networks.map(id => getNeuralNetwork(id)).filter(Boolean).flatMap(network => [network.title,network.structures,network.functions,network.everydayPractice]).join(" ");
    const profileText = [profile.name,profile.summary,profile.researchNote,...profile.practice,networkText].join(" ").toLowerCase();
    if (profileText.includes(query)) hits.push({ emotion: { id:profile.id, name:profile.name }, tool:null, kind:"neuroscience" });
  }
  const neuroNetworkText = ("neuroscience brain emotions emotional regulation amygdala insula prefrontal cortex hippocampus striatum reward threat memory interoception " + JSON.stringify(NEURAL_NETWORKS)).toLowerCase();
  if (neuroNetworkText.includes(query)) hits.push({ emotion:neuroscienceWorkspace,tool:null,kind:"neuroscience-hub" });
  const couplesWorkspace = { id: "couples", name: "Couples practice" };
  if ("couples couple relationship partners shared practice communication".includes(query)) hits.push({ emotion: couplesWorkspace, tool: null, kind: "couples" });
  for (const tool of COUPLE_EXERCISES) {
    const toolText = [tool.title, tool.description, tool.when, tool.approach, tool.category, tool.evidence, tool.intro, ...tool.steps, ...tool.fields.flatMap(field => field)].join(" ").toLowerCase();
    if (toolText.includes(query)) hits.push({ emotion: couplesWorkspace, tool, kind: "couples" });
  }
  const libraryWorkspace = { id: "library", name: "Therapeutic technique library" };
  for (const tool of CORE_TECHNIQUES) {
    const guide = getTechniqueGuide(tool.id);
    const guideText = guide ? [guide.aim, ...(guide.steps || []), ...(guide.questions || []), guide.review, guide.pitfalls] : [];
    const toolText = [tool.title, tool.description, tool.when, tool.approach, tool.methodType, tool.category, ...guideText].join(" ").toLowerCase();
    if (toolText.includes(query)) hits.push({ emotion: libraryWorkspace, tool, kind: "library" });
  }
  const ordered = [...hits.filter(hit => hit.tool), ...hits.filter(hit => !hit.tool)].slice(0, 9);
  results.innerHTML = ordered.length
    ? ordered.map(({ emotion, tool, kind, lab }) => `<button type="button" class="search-result" data-search-emotion="${esc(emotion.id)}" data-search-kind="${esc(kind || "emotion")}" data-search-tool="${esc(tool?.id || "")}" data-search-lab="${esc(lab?.id || "")}" data-search-category="${esc(kind === "library" ? tool.category : "")}" data-search-approach="${esc(kind === "library" ? tool.approach : "")}" data-search-title="${esc(kind === "library" ? tool.title : "")}"><span class="search-result-main">${esc(lab?.title || tool?.title || emotion.name)}</span><small>${esc(emotion.name)} · ${lab ? "Guided laboratory" : kind === "neuroscience" ? "Brain & skills profile" : kind === "neuroscience-hub" ? "Neuroscience library" : tool ? esc(kind === "library" ? tool.approach : kind === "formulation" ? "Formulation exercise" : kind === "couples" ? tool.approach : "Interactive exercise") : "Workspace"}</small></button>`).join("")
    : '<div class="search-no-results">No matching tools or workspaces.</div>';
  results.hidden = false;
}
function renderHeader() {
  $("#breadcrumb-current").textContent = state.tab === "journal" ? "MY JOURNAL" : state.tab === "home" ? "OVERVIEW" : state.tab === "library" ? "TECHNIQUE LIBRARY" : state.tab === "formulation" ? (getLaboratory(state.activeLab)?.shortTitle.toUpperCase() || "THOUGHTS, BELIEFS & SCHEMAS") : state.tab === "couples" ? "COUPLES PRACTICE" : state.tab === "neuroscience" ? "NEUROSCIENCE & EMOTIONS" : state.tab === "breathing" ? "BREATHING SPACE" : state.tab === "brain" ? activeEmotion().name.toUpperCase() + " · BRAIN & SKILLS" : activeEmotion().name.toUpperCase();
}
function tabs() {
  return `<nav class="section-tabs" aria-label="Workspace sections">${[["overview","Overview"],["techniques","Techniques"],["plan","My plan"],["brain","Brain & skills"],["journal","My notes"]].map(([id,label]) => `<button type="button" aria-pressed="${state.tab === id}" class="section-tab ${state.tab === id ? "selected" : ""}" data-tab="${id}">${label}</button>`).join("")}</nav>`;
}
function renderCouplesPage() {
  return renderCouplesPageView({ state, exercises: COUPLE_EXERCISES, esc, links, normalizeCoupleCategory });
}
function toolCard(tool, index, family = exerciseFamily(tool)) {
  return `<article class="tool-card">
    <div class="tool-card-top"><span class="tool-number">${String(index+1).padStart(2,"0")}</span><span class="tool-type">${esc(family)}</span>${tool.approach ? `<span class="tool-approach">${esc(tool.approach)}</span>` : ""}</div>
    <h3>${esc(tool.title)}</h3>
    <p>${esc(tool.description)}</p>
    <div class="tool-when"><span>USE THIS WHEN</span><div>${esc(tool.when)}</div></div>
    <button type="button" class="text-action" data-tool="${esc(tool.id)}"><span>Open exercise</span><span aria-hidden="true">↗</span></button>
  </article>`;
}
function hero(e) {
  return `<section class="emotion-hero"><div class="hero-content"><div class="eyebrow"><span class="eyebrow-dot"></span>${esc(e.group)} <span class="eyebrow-slash">/</span> PERSONAL WORKSPACE</div><h1>${esc(e.name)}<span class="title-period">.</span></h1><p class="hero-subtitle">${esc(e.subtitle)}</p><div class="hero-status-row"><span class="evidence-pill evidence-${e.evidence.level}"><span></span>${esc(e.evidence.label)}</span><span class="hero-meta">${e.tools.length} practical tools <i>·</i> 4-step practice plan</span></div></div><div class="hero-mark" aria-hidden="true"><div class="hero-orbit orbit-one"></div><div class="hero-orbit orbit-two"></div><div class="hero-monogram">${e.initials}</div><div class="hero-caption">NOTICE <span>·</span> UNDERSTAND <span>·</span> RESPOND</div></div></section>`;
}
function overview(e) {
  const done = e.plan.filter((_,i) => state.completed[`${e.id}:${i}`]).length;
  return `<div class="workspace-layout"><div class="workspace-primary">
    <section class="section-heading"><div><div class="eyebrow muted">START WITH UNDERSTANDING</div><h2>What is happening?</h2></div><span class="section-index">01 / THE MODEL</span></section>
    <article class="model-card"><p class="model-copy">${esc(e.description)}</p><div class="model-flow">${e.model.split(" → ").map((p,i) => `<span class="model-step"><b>${String(i+1).padStart(2,"0")}</b>${esc(p.charAt(0).toUpperCase() + p.slice(1))}</span>`).join("")}</div><div class="model-insight"><span class="insight-mark">i</span><p>${esc(e.why)}</p></div></article>
    <section class="section-heading tool-heading"><div><div class="eyebrow muted">PRACTICAL METHODS</div><h2>Tools to work with</h2></div><button class="subtle-action" type="button" data-tab="techniques">View all techniques →</button></section>
    <div class="exercise-family-list">${groupExercises(e.tools).map(([family,tools]) => `<section class="exercise-family"><header class="exercise-family-heading"><div><span class="eyebrow muted">EXERCISE TYPE</span><h3>${esc(family)}</h3><p>${esc(EXERCISE_FAMILY_NOTES[family])}</p></div><span class="family-count">${tools.length} ${tools.length === 1 ? "TOOL" : "TOOLS"}</span></header><div class="tool-grid">${tools.map((tool,index) => toolCard(tool,index,family)).join("")}</div></section>`).join("")}</div>
    <section class="section-heading plan-heading"><div><div class="eyebrow muted">A SMALL, STRUCTURED START</div><h2>Your practice plan</h2></div><span class="progress-label">${done} of 4 completed</span></section>
    <div class="plan-preview"><div class="progress-track"><span style="width:${done*25}%"></span></div>${e.plan.slice(0,2).map((p,i) => `<div class="plan-preview-item"><span class="plan-step-number">0${i+1}</span><div><strong>${esc(p.title)}</strong><p>${esc(p.detail)}</p></div></div>`).join("")}<button class="plan-link" type="button" data-tab="plan">Open the full plan →</button></div>
  </div><aside class="workspace-aside">
    <article class="side-panel focus-panel"><div class="panel-kicker">YOUR FOCUS</div><h3>What to practice</h3><ul class="focus-list">${e.focus.map(x => `<li><span class="focus-check">✓</span>${esc(x)}</li>`).join("")}</ul><div class="panel-divider"></div><p class="small-note">Choose one skill at a time. Repetition and reflection are more useful than doing everything at once.</p></article>
    <article class="side-panel evidence-panel"><div class="panel-kicker">EVIDENCE SNAPSHOT</div><div class="evidence-score evidence-word">${esc(e.evidence.level.toUpperCase())}<span>/ EVIDENCE</span></div><p>${esc(e.evidence.note)}</p><div class="evidence-links">${links(e.tools.flatMap(t => t.sources))}</div><a class="review-link" href="https://github.com/stoicman7/CBT/blob/main/docs/SCIENTIFIC_REVIEW.md" target="_blank" rel="noopener">Evidence labels & safety ↗</a></article>
    <article class="caution-panel"><span class="caution-icon">!</span><div><strong>Important boundaries</strong><p>${esc(e.caution)}</p></div></article>
  </aside></div>`;
}
function techniques(e) {
  const groups = groupExercises(e.tools);
  return '<section class="tab-intro"><div><div class="eyebrow muted">METHOD LIBRARY</div><h2>Techniques for ' + esc(e.name.toLowerCase()) + '</h2><p>Browse exercises grouped by their primary intervention type. Open the steps or launch a structured worksheet when ready.</p></div><span class="tab-count">' + String(e.tools.length).padStart(2,"0") + ' METHODS</span></section>' +
    '<div class="exercise-family-list">' + groups.map(([family,tools]) => '<section class="exercise-family"><header class="exercise-family-heading"><div><span class="eyebrow muted">EXERCISE TYPE</span><h3>' + esc(family) + '</h3><p>' + esc(EXERCISE_FAMILY_NOTES[family]) + '</p></div><span class="family-count">' + tools.length + ' METHODS</span></header><div class="technique-list">' +
    tools.map((t,i) => '<article class="technique-row"><div class="technique-index">' + String(i+1).padStart(2,"0") + '</div><div class="technique-main"><div class="technique-overline">' + esc(family) + '</div><h3>' + esc(t.title) + '</h3><p>' + esc(t.description) + '</p><div class="technique-when"><strong>When it may help</strong><span>' + esc(t.when) + '</span></div><details class="technique-expand"><summary>View suggested steps <span>' + t.steps.length + ' steps</span></summary><ol class="technique-step-list">' + t.steps.map(x=>'<li>'+esc(x)+'</li>').join("") + '</ol></details><details class="technique-evidence"><summary>Evidence context and sources</summary><p>' + esc(t.evidence) + '</p><div class="technique-sources">' + links(t.sources) + '</div></details></div><div class="technique-side"><span class="worksheet-tag">PRACTICE TOOL</span><button class="primary-button compact" type="button" data-tool="' + esc(t.id) + '">Open exercise <span aria-hidden="true">↗</span></button></div></article>').join("") + '</div></section>').join("") + '</div>';
}

function renderTechniqueLibrary() {
  return renderTechniqueLibraryView({ state, searchQuery: $("#global-search")?.value || "", CORE_TECHNIQUES, links, esc, getTechniqueGuide });
}
function planPage(e) {
  const done = e.plan.filter((_,i) => state.completed[`${e.id}:${i}`]).length;
  return `<section class="plan-page"><div class="tab-intro"><div><div class="eyebrow muted">PROGRESSIVE PRACTICE</div><h2>A plan you can work through</h2><p>This is a flexible skills-practice sequence, not a fixed clinical treatment protocol. Repeat or adapt each step.</p></div><div class="plan-progress"><strong>${done}/4</strong><span>steps complete</span></div></div><div class="large-progress-track"><span style="width:${done*25}%"></span></div><div class="plan-steps">${e.plan.map((p,i) => { const checked = !!state.completed[`${e.id}:${i}`]; return `<article class="plan-step ${checked ? "completed" : ""}"><button type="button" class="step-check ${checked ? "checked" : ""}" data-plan="${i}" aria-label="${checked ? "Mark as not complete" : "Mark as complete"}">${checked ? "✓" : ""}</button><div class="step-content"><div class="step-meta">STEP 0${i+1}</div><h3>${esc(p.title)}</h3><p>${esc(p.detail)}</p></div><span class="step-state">${checked ? "COMPLETED" : "UP NEXT"}</span></article>`; }).join("")}</div><div class="plan-note"><span>↗</span><p>Progress is saved only in this browser. Completion is a personal reminder, not a clinical measure of recovery.</p></div></section>`;
}
function journalPage() {
  return renderJournalPage({ state, EMOTION_INDEX, esc, formatDate, renderCaseFilePanel });
}
function homePage() {
  const notes = state.entries.length;
  const done = Object.values(state.completed).filter(Boolean).length;
  const groups = [["Emotions", EMOTION_INDEX.filter(e => e.group === "Emotions")], ["Patterns", EMOTION_INDEX.filter(e => e.group === "Patterns")], ["Focused care", EMOTION_INDEX.filter(e => e.group === "Focused care")]];
  return `<section class="home-hero"><div class="eyebrow"><span class="eyebrow-dot"></span>YOUR PERSONAL SKILLS SPACE</div><h1>Make room for a<br><span>different response.</span></h1><p>Understand what you feel. Explore the patterns around it. Practice a more deliberate way forward.</p><div class="home-hero-actions"><button class="primary-button" type="button" data-home-target="start">Choose a starting point →</button><button class="home-text-button" type="button" data-action="checkin">Start a daily check-in</button></div><div class="home-hero-art" aria-hidden="true"><div class="art-ring ring-a"></div><div class="art-ring ring-b"></div><div class="art-core">CBT<span>.</span></div></div></section>
  <section class="home-start-path" id="home-start-path"><div class="home-section-heading"><div><div class="eyebrow muted">START HERE</div><h2>What would you like to work on?</h2><p>You do not need to know a therapy term or choose the perfect exercise.</p></div></div><div class="home-start-grid">
    <button type="button" class="home-start-card" data-home-target="emotions"><span class="home-start-number">01</span><strong>Understand an emotion</strong><small>Explore anger, anxiety, sadness, fear, and other emotional experiences.</small><span class="home-start-arrow" aria-hidden="true">↗</span></button>
    <button type="button" class="home-start-card" data-home-target="patterns"><span class="home-start-number">02</span><strong>Explore a recurring pattern</strong><small>Work with rumination, self-esteem, perfectionism, beliefs, and habits.</small><span class="home-start-arrow" aria-hidden="true">↗</span></button>
    <button type="button" class="home-start-card" data-home-target="focused-care"><span class="home-start-number">03</span><strong>Understand a condition</strong><small>Explore specialist topics with clear boundaries around self-guided care.</small><span class="home-start-arrow" aria-hidden="true">↗</span></button>
    <button type="button" class="home-start-card" data-home-target="methods"><span class="home-start-number">04</span><strong>Learn a therapeutic method</strong><small>Understand what a method is for, how it works, and where it has limits.</small><span class="home-start-arrow" aria-hidden="true">↗</span></button>
  </div></section>
  <section class="home-stats"><div><span>YOUR PRACTICE</span><strong>${done}</strong><small>Plan steps checked</small></div><div><span>REFLECTIONS</span><strong>${notes}</strong><small>Exercises saved</small></div><div><span>EMOTION SPACES</span><strong>${EMOTION_INDEX.length}</strong><small>Structured workspaces</small></div></section>
  ${renderHomePatternTools()}
  <section class="home-neuro-teaser"><div><div class="eyebrow muted">BRAIN, BODY & EMOTION</div><h2>Explore the neuroscience behind emotional patterns.</h2><p>Understand the interacting systems involved in each workspace—and practice skills that support more flexible responses.</p></div><button type="button" class="outline-button" data-tab="neuroscience">Explore neuroscience ↗</button></section>
  ${groups.map(([group,items], index) => `<section class="home-section ${group === "Focused care" ? "focus-section" : ""}" data-home-section="${group === "Emotions" ? "emotions" : group === "Patterns" ? "patterns" : "focused-care"}"><div class="home-section-heading"><div><div class="eyebrow muted">${index === 0 ? "START WITH WHAT YOU FEEL" : index === 1 ? "RECURRING THINKING PATTERNS" : "SPECIALISED PATTERNS"}</div><h2>${group === "Emotions" ? "Choose an emotion" : group === "Patterns" ? "Work with a pattern" : "Condition-focused spaces"}</h2><p>${group === "Focused care" ? "Disorder-specific methods with stronger clinical boundaries." : "Explore explanations, practical tools, and a structured plan."}</p></div><span>0${index+1} / ${group.toUpperCase()}</span></div><div class="${group === "Focused care" ? "focus-card-grid" : "emotion-card-grid"}">${items.map(e => group === "Focused care" ? `<button type="button" class="focus-card" data-emotion="${e.id}"><span class="focus-card-code">${e.initials}</span><strong>${esc(e.name)}</strong><small>${esc(e.evidence.label)}</small><span class="card-arrow">↗</span></button>` : `<button type="button" class="emotion-card" data-emotion="${e.id}"><span class="emotion-card-initial">${e.initials}</span><span class="emotion-card-copy"><strong>${esc(e.name)}</strong><small>${esc(e.subtitle)}</small></span><span class="emotion-card-arrow">↗</span></button>`).join("")}</div></section>`).join("")}
  <section class="home-disclaimer"><span class="disclaimer-mark">i</span><div><strong>Use this as a skills workspace, not a diagnosis.</strong><p>Self-guided exercises can support reflection and practice, but cannot assess risk, diagnose a condition, or replace personalized care. Some methods on this site are intended to be used with a trained practitioner.</p><a href="https://github.com/stoicman7/CBT/blob/main/docs/SCIENTIFIC_REVIEW.md" target="_blank" rel="noopener">Evidence & safety guide ↗</a></div></section>`;
}

function getLabDraft(id) {
  return state.labDrafts[id] || { values: {}, step: 0, completed: false, updatedAt: null, completedAt: null };
}
function labProgressLabel(lab) {
  const draft = getLabDraft(lab.id);
  const answered = Object.values(draft.values).filter(value => String(value).trim()).length;
  if (draft.completed) return "Reflection saved to your case file";
  if (answered || draft.updatedAt || draft.step > 0) return `In progress · stage ${Math.min(draft.step + 1, lab.steps.length)} of ${lab.steps.length}`;
  return "Not started";
}
function renderLabCard(lab, compact = false) {
  const draft = getLabDraft(lab.id);
  const answered = Object.values(draft.values).filter(value => String(value).trim()).length;
  const hasProgress = answered > 0 || Boolean(draft.updatedAt) || draft.step > 0;
  const progress = draft.completed ? 100 : Math.round((Math.min(draft.step + 1, lab.steps.length) / lab.steps.length) * 100 * (hasProgress ? 1 : 0));
  return `<article class="lab-hub-card ${compact ? "lab-hub-card-compact" : ""}">
    <div class="lab-hub-card-top"><span class="lab-number">${lab.number}</span><span class="lab-card-status">${draft.completed ? "SAVED" : hasProgress ? "IN PROGRESS" : "GUIDED WORKSPACE"}</span></div>
    <h3>${esc(lab.title)}</h3><p>${esc(lab.subtitle)}</p>
    <div class="lab-card-progress" aria-label="${progress}% of stages"><span style="width:${progress}%"></span></div>
    <div class="lab-card-meta"><span>${labProgressLabel(lab)}</span></div>
    <button class="text-action" type="button" data-lab-open="${lab.id}"><span>${answered || draft.completed ? "Continue laboratory" : "Open laboratory"}</span><span aria-hidden="true">↗</span></button>
  </article>`;
}
function renderHomePatternTools() {
  const saved = PSYCHOLOGICAL_LABS.filter(lab => state.labDrafts[lab.id]?.updatedAt).sort((a,b) => (state.labDrafts[b.id].updatedAt || "").localeCompare(state.labDrafts[a.id].updatedAt || ""));
  return `<section class="home-pattern-section">
    <div class="home-section-heading"><div><div class="eyebrow muted">WORK WITH A RECURRING PATTERN</div><h2>Understand what keeps happening</h2><p>Go beyond an emotion label. Map an episode, examine an interpretation, or explore a theme that appears across situations.</p></div><span>THREE CONNECTED LABS</span></div>
    <div class="lab-hub-grid home-lab-grid">${PSYCHOLOGICAL_LABS.map(lab => renderLabCard(lab, true)).join("")}</div>
    ${saved.length ? `<div class="home-continue-row"><div><strong>Continue your case file</strong><p>Your latest work is saved in this browser.</p></div><button class="outline-button" type="button" data-lab-open="${saved[0].id}">Continue ${esc(saved[0].shortTitle)} ↗</button></div>` : ""}
  </section>`;
}
function renderCaseFilePanel() {
  const saved = PSYCHOLOGICAL_LABS.filter(lab => state.labDrafts[lab.id]?.updatedAt).sort((a,b) => (state.labDrafts[b.id].updatedAt || "").localeCompare(state.labDrafts[a.id].updatedAt || ""));
  return `<section class="case-file-panel">
    <div class="case-file-heading"><div><span class="eyebrow muted">PRIVATE WORKSPACE</span><h3>Your psychological case file</h3><p>These are your saved reflections and working hypotheses—not diagnoses or clinical scores.</p></div><span class="case-file-count">${saved.length} / 3 LABS USED</span></div>
    ${saved.length ? `<div class="case-file-list">${saved.map(lab => `<article class="case-file-item"><div><strong>${esc(lab.shortTitle)}</strong><span>${esc(labProgressLabel(lab))} · ${formatDate(state.labDrafts[lab.id].updatedAt)}</span></div><button type="button" class="text-action" data-lab-open="${lab.id}">Continue ↗</button></article>`).join("")}</div>` : `<div class="case-file-empty"><p>Your three guided laboratories will appear here as you save work.</p><button type="button" class="outline-button" data-tab="formulation">Explore the laboratories ↗</button></div>`}
  </section>`;
}
function renderLabField(lab, field, values) {
  const id = `lab-${lab.id}-${field.id}`;
  const value = values[field.id] ?? (field.defaultValue !== undefined ? String(field.defaultValue) : "");
  const label = `<span class="lab-field-label"><b>${esc(field.label)}</b><small>${esc(field.question)}</small></span>`;
  const data = `data-lab-id="${lab.id}" data-lab-field="${field.id}"`;
  if (field.type === "range") {
    const current = value === "" ? String(field.defaultValue ?? 50) : String(value);
    return `<label class="lab-field lab-range-field" for="${id}">${label}<div class="lab-range-control"><input id="${id}" type="range" min="${field.min ?? 0}" max="${field.max ?? 100}" value="${esc(current)}" ${data} aria-label="${esc(field.label)}"><output for="${id}">${esc(current)} ${esc(field.suffix || "")}</output></div></label>`;
  }
  if (field.type === "select") {
    return `<label class="lab-field" for="${id}">${label}<select id="${id}" ${data} aria-label="${esc(field.label)}"><option value="">Choose an option</option>${field.options.map(option => `<option value="${esc(option)}" ${value === option ? "selected" : ""}>${esc(option)}</option>`).join("")}</select></label>`;
  }
  return `<label class="lab-field" for="${id}">${label}<textarea id="${id}" rows="${field.rows || 3}" ${data} aria-label="${esc(field.label)}" placeholder="${esc(field.placeholder || "A few words are enough…")}">${esc(value)}</textarea></label>`;
}

function labMapText(values, keys) {
  return keys.map(key => String(values[key] || "").trim()).filter(Boolean).join(" · ") || "Will appear as you write…";
}
function renderLabLiveMap(lab, draft) {
  const maps = {
    "cognitive-formulation": [
      ["01","Situation","situation|observedFacts"],
      ["02","Appraisal","automaticThought|personalMeaning"],
      ["03","Emotion & body","emotions|bodyResponse"],
      ["04","Behavior","behavior|copingResponse"],
      ["05","Consequences","shortTermEffect|longTermEffect"],
      ["06","Working cycle","tentativeCycle|usefulFocus"]
    ],
    "thought-restructuring": [
      ["01","Situation","situation"],
      ["02","Original thought","automaticThought"],
      ["03","Evidence & context","supportingEvidence|complicatingEvidence|realWorldContext"],
      ["04","Balanced response","balancedAlternative"],
      ["05","Next action & review","nextAction|updatedConviction|updatedEmotion"]
    ],
    "core-beliefs": [
      ["01","Repeated situations","repeatedExamples"],
      ["02","Tentative belief","candidateBelief"],
      ["03","Rules & assumptions","intermediateRule|fearedConsequence"],
      ["04","Coping & needs","copingPattern|needsAndContext"],
      ["05","Exceptions & flexible view","exceptionsAndContext|flexibleBelief"]
    ]
  };
  const nodes = maps[lab.id] || [];
  return `<aside class="lab-live-map-panel" aria-label="Live working map">
    <div class="lab-live-map-heading"><span class="eyebrow muted">LIVE WORKING MAP</span><h3>${lab.id === "cognitive-formulation" ? "How the episode connects" : lab.id === "thought-restructuring" ? "Thought review" : "Belief pattern"}</h3><p>Updates as you write. Treat each item as a working note, not a conclusion.</p></div>
    <div class="lab-live-map-nodes">${nodes.map(([number,label,keys],index) => `<article class="lab-live-node"><span>${number} / ${esc(label)}</span><p data-lab-map-value="${keys}">${esc(labMapText(draft.values,keys.split("|")))}</p></article>`).join("")}</div>
    <div class="lab-live-map-foot">Provisional · editable · not diagnostic</div>
  </aside>`;
}
function updateLabLiveMap() {
  const lab = getLaboratory(state.activeLab);
  if (!lab) return;
  const values = getLabDraft(lab.id).values;
  document.querySelectorAll("[data-lab-map-value]").forEach(node => {
    const keys = node.dataset.labMapValue.split("|");
    node.textContent = labMapText(values,keys);
  });
}
function renderLaboratoryWorkspace() {
  const lab = getLaboratory(state.activeLab);
  if (!lab) { state.activeLab = null; return renderFormulationHub(); }
  const draft = getLabDraft(lab.id);
  const stepIndex = Math.max(0, Math.min(lab.steps.length - 1, draft.step || 0));
  const step = lab.steps[stepIndex];
  const progress = Math.round(((stepIndex + 1) / lab.steps.length) * 100);
  const stepper = lab.steps.map((item,index) => `<button type="button" class="lab-stepper-item ${index === stepIndex ? "active" : index < stepIndex ? "visited" : ""}" data-lab-step="${index}" ${index > stepIndex ? "disabled" : ""} aria-current="${index === stepIndex ? "step" : "false"}"><span>${index < stepIndex ? "✓" : String(index + 1).padStart(2,"0")}</span><small>${esc(item.title)}</small></button>`).join("");
  const related = lab.related.map(item => `<article class="lab-related-item"><div><strong>${esc(item.label)}</strong><p>${esc(item.reason)}</p></div><button type="button" class="outline-button" data-lab-open="${item.id}">Open ↗</button></article>`).join("");
  return `<section class="lab-workspace">
    <div class="lab-workspace-top"><button type="button" class="lab-back-link" data-lab-back>← All laboratories</button><div class="lab-save-state" aria-live="polite"><span class="privacy-dot"></span><span class="lab-save-status">Saved locally in this browser</span></div><button type="button" class="lab-reset-link" data-lab-reset>Reset this draft</button></div>
    <header class="lab-workspace-hero"><div class="eyebrow"><span class="eyebrow-dot"></span>LABORATORY ${lab.number} / GUIDED REFLECTION</div><h1>${esc(lab.title)}<span class="title-period">.</span></h1><p>${esc(lab.description)}</p><div class="lab-purpose-note"><strong>Purpose</strong><span>${esc(lab.purpose)}</span></div></header>
    <nav class="lab-stepper" aria-label="Laboratory stages">${stepper}</nav>
    <div class="lab-progress-line"><span style="width:${progress}%"></span></div>
    <div class="lab-workspace-grid">
      <aside class="lab-guide-panel"><span class="lab-stage-kicker">STAGE ${String(stepIndex + 1).padStart(2,"0")} / ${String(lab.steps.length).padStart(2,"0")}</span><h2>${esc(step.title)}</h2><p>${esc(step.intro)}</p><div class="lab-guide-tip"><strong>Keep in mind</strong><span>Use your own words. Leave a prompt blank when it does not fit. You can return to earlier stages and revise your notes.</span></div><div class="lab-guide-tip"><strong>Progress</strong><span>${progress}% of this guided sequence viewed. This is navigation progress, not a measure of psychological change.</span></div></aside>
      <section class="lab-stage-panel" aria-labelledby="lab-stage-title"><div class="lab-stage-header"><div><span class="eyebrow muted">YOUR REFLECTION</span><h2 id="lab-stage-title">${esc(step.title)}</h2></div><span class="lab-stage-count">${stepIndex + 1} / ${lab.steps.length}</span></div>
        <div class="lab-fields">${step.fields.map(field => renderLabField(lab,field,draft.values)).join("")}</div>
        <div class="lab-navigation"><button type="button" class="outline-button" data-lab-prev ${stepIndex === 0 ? "disabled" : ""}>← Previous</button><div><span class="lab-save-status-inline">Changes save automatically on this device</span>${stepIndex < lab.steps.length - 1 ? `<button type="button" class="primary-button" data-lab-next>Save & continue →</button>` : `<button type="button" class="primary-button" data-lab-complete>Save to case file ✓</button>`}</div></div>
        ${draft.completed ? '<div class="lab-complete-note" role="status"><strong>Saved to your case file.</strong><span>This records your reflection; it does not measure recovery or establish a diagnosis.</span></div>' : ""}
      </section>
      ${renderLabLiveMap(lab,draft)}
    </div>
    <section class="lab-related"><div class="section-heading"><div><div class="eyebrow muted">CONNECTED WORKFLOWS</div><h2>Where to go next</h2><p>Move between the laboratories without starting from scratch. Relevant saved details are carried forward as editable notes.</p></div></div><div class="lab-related-grid">${related}</div></section>
    <aside class="lab-safety-note"><strong>Scope and safety</strong><p>${esc(lab.safety)}</p><span>Your notes are stored in local browser storage, which is not encrypted. Use a device and browser profile that others cannot access.</span></aside>
  </section>`;
}
function openLaboratory(id) {
  const lab = getLaboratory(id);
  if (!lab) return;
  if (!state.labDrafts[id]) state.labDrafts[id] = { values: {}, step: 0, completed: false, updatedAt: null, completedAt: null };
  const transfers = [
    { from: "cognitive-formulation", to: "thought-restructuring", fields: [["situation","situation"],["automaticThought","automaticThought"],["emotions","emotion"],["emotionIntensity","emotionIntensity"],["thoughtConviction","thoughtConviction"]] },
    { from: "cognitive-formulation", to: "core-beliefs", fields: [["situation","repeatedExamples"],["personalMeaning","candidateBelief"],["copingResponse","copingPattern"]] },
    { from: "thought-restructuring", to: "cognitive-formulation", fields: [["situation","situation"],["automaticThought","automaticThought"],["emotion","emotions"],["nextAction","usefulFocus"]] },
    { from: "core-beliefs", to: "cognitive-formulation", fields: [["candidateBelief","personalMeaning"],["copingPattern","behavior"]] }
  ];
  const target = state.labDrafts[id];
  for (const transfer of transfers.filter(item => item.to === id)) {
    const source = state.labDrafts[transfer.from]?.values || {};
    for (const [sourceKey,targetKey] of transfer.fields) {
      if (!String(target.values[targetKey] || "").trim() && String(source[sourceKey] || "").trim()) target.values[targetKey] = String(source[sourceKey]);
    }
  }
  state.activeLab = id;
  state.tab = "formulation";
  target.step = Math.max(0,Math.min(lab.steps.length - 1,target.step || 0));
  target.updatedAt = target.updatedAt || new Date().toISOString();
  saveState(); render({ resetScroll: true });
}
function updateLabField(field) {
  const id = field.dataset.labId, key = field.dataset.labField;
  const lab = getLaboratory(id);
  if (!lab || !key) return;
  if (!state.labDrafts[id]) state.labDrafts[id] = { values: {}, step: 0, completed: false, updatedAt: null, completedAt: null };
  const draft = state.labDrafts[id];
  draft.values[key] = String(field.value);
  draft.step = state.activeLab === id ? Math.max(0,Math.min(lab.steps.length - 1,draft.step || 0)) : draft.step;
  if (draft.completed) { draft.completed = false; draft.completedAt = null; }
  draft.updatedAt = new Date().toISOString();
  if (!saveState()) return;
  const status = $(".lab-save-status");
  if (status) status.textContent = "Saved just now";
  updateLabLiveMap();
  const output = field.parentElement?.querySelector("output");
  if (output && field.type === "range") {
    const definition = lab.steps.flatMap(item => item.fields).find(item => item.id === key);
    output.textContent = field.value + (definition?.suffix ? " " + definition.suffix : "");
  }
}
function completeLaboratory() {
  const lab = getLaboratory(state.activeLab);
  if (!lab) return;
  const draft = getLabDraft(lab.id);
  if (!Object.values(draft.values).some(value => String(value).trim())) { toast("Add at least one reflection before saving to your case file."); return; }
  const previousDraft = structuredClone(draft);
  const previousEntries = state.entries;
  draft.completed = true;
  draft.completedAt = new Date().toISOString();
  draft.updatedAt = draft.completedAt;
  const existing = state.entries.find(entry => entry.toolId === "lab-" + lab.id);
  const entry = { id: existing?.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), emotionId: "formulation", toolId: "lab-" + lab.id, toolTitle: lab.shortTitle, createdAt: draft.completedAt, values: { ...draft.values } };
  state.entries = existing ? state.entries.map(item => item.id === existing.id ? entry : item) : [entry, ...state.entries];
  if (!saveState()) { state.labDrafts[lab.id] = previousDraft; state.entries = previousEntries; return; }
  render(); toast("Reflection saved to your psychological case file.");
}
function renderLabHubCards() {
  return `<section class="lab-hub-section"><div class="section-heading"><div><div class="eyebrow muted">THREE CONNECTED LABORATORIES</div><h2>Choose the kind of work you need</h2><p>Each laboratory has a guided sequence. Your notes are carried between related tools and remain in this browser.</p></div><span class="section-index">PRACTICE</span></div><div class="lab-hub-grid">${PSYCHOLOGICAL_LABS.map(lab => renderLabCard(lab)).join("")}</div></section>`;
}

function renderFormulationHub() {
  return renderFormulationHubView({ state, FORMULATION_SECTIONS, FORMULATION_TOOLS, THOUGHT_SPOTTING_GUIDE, groupExercises, EXERCISE_FAMILY_NOTES, renderLabHubCards, esc, links });
}
function renderNeuroscienceHub() {
  return renderNeuroscienceHubView({ state, EMOTIONS, NEUROSCIENCE_PROFILES, NEURAL_NETWORKS, NEUROSCIENCE_SOURCES, getNeuralNetwork, esc, links });
}
function renderEmotionNeuroscience(emotion) {
  return renderEmotionNeuroscienceView(emotion, { state, NEUROSCIENCE_PROFILES, NEUROSCIENCE_SOURCES, getNeuroscienceProfile, getNeuralNetwork, esc, links });
}
function resetScrollPosition() {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}
let renderRevision = 0;
function render({ resetScroll = false } = {}) {
  if (resetScroll) resetScrollPosition();
  const revision = ++renderRevision;
  renderSidebar();
  renderHeader();
  renderSearchResults();
  const pendingModules = pageModuleLoad();
  if (state.tab !== "breathing") unmountBreathingExperience();
  if (pendingModules) {
    page.innerHTML = '<section class="workspace-loading" role="status" aria-live="polite"><span class="loading-dot"></span>Loading this workspace…</section>';
    pendingModules.then(() => {
      if (revision === renderRevision) render();
    }).catch(() => {
      if (revision !== renderRevision) return;
      page.innerHTML = '<section class="workspace-loading" role="alert"><strong>This workspace could not be loaded.</strong><p>Check your connection and select the workspace again.</p></section>';
      toast("The workspace could not be loaded. Please try again.");
    });
    return;
  }
  if (state.tab === "home") page.innerHTML = homePage();
  else if (state.tab === "journal") page.innerHTML = journalPage();
  else if (state.tab === "library") page.innerHTML = renderTechniqueLibrary();
  else if (state.tab === "formulation") page.innerHTML = renderFormulationHub();
  else if (state.tab === "couples") page.innerHTML = renderCouplesPage();
  else if (state.tab === "neuroscience") page.innerHTML = renderNeuroscienceHub();
  else if (state.tab === "breathing") { page.innerHTML = renderBreathingPage(); mountBreathingExperience(page); }
  else {
    const emotion = activeEmotion();
    page.innerHTML = hero(emotion) + tabs() + (state.tab === "techniques" ? techniques(emotion) : state.tab === "plan" ? planPage(emotion) : state.tab === "brain" ? renderEmotionNeuroscience(emotion) : overview(emotion));
  }
}
async function openTool(id) {
  const isFormulation = state.tab === "formulation";
  const isCouples = state.tab === "couples";
  if (isCouples) await ensureCouples();
  else if (isFormulation) await ensureFormulation();
  else await Promise.all([ensureCoreData(), ensureTaxonomy()]);
  const e = isFormulation ? { id:"formulation", name:"Thoughts, beliefs & schemas" } : isCouples ? { id:"couples", name:"Couples practice" } : activeEmotion();
  const tool = isCouples ? COUPLE_EXERCISES.find(t => t.id === id) : isFormulation ? FORMULATION_TOOLS.find(t=>t.id===id) : e.tools.find(t => t.id === id);
  if (!tool) return;
  const schema = isCouples ? { intro:tool.intro, fields:tool.fields } : WORKSHEETS[tool.worksheet] || WORKSHEETS.reflection;
  const draftKey = e.id + ":" + tool.id;
  const savedDraft = state.drafts?.[draftKey];
  const fields = schema.fields.map(([key,label],i) => {
    const coupleClass = !isCouples ? "" : key.startsWith("joint_") ? " couple-shared-field" : key.startsWith("a_") ? " couple-partner-a" : key.startsWith("b_") ? " couple-partner-b" : "";
    const placeholder = isCouples ? "Write your own response first; share only what feels comfortable..." : "A few words or bullet points are enough...";
    const savedValue = savedDraft?.values?.[key] || "";
    return `<label class="form-field${coupleClass}"><span class="field-caption"><b>${String(i+1).padStart(2,"0")}</b><span>${esc(label)}</span></span><textarea name="${esc(key)}" rows="3" aria-label="${esc(label)}" placeholder="${esc(placeholder)}">${esc(savedValue)}</textarea></label>`;
  }).join("");
  const safetyNotice = isCouples
    ? `<aside class="practice-safety-notice" role="note"><strong>Safety and consent come first</strong><p>Only use joint exercises when both people can speak freely, disagree, and stop without fear or retaliation. Do not use these worksheets where there is coercive control, stalking, intimidation, threats, violence, or fear. The application cannot assess relationship safety. Seek confidential, individual professional support when safety is uncertain.</p><p>Each person's notes are stored in this browser and are not encrypted.</p></aside>`
    : e.caution
      ? `<aside class="practice-safety-notice" role="note"><strong>Safety and scope</strong><p>${esc(e.caution)}</p></aside>`
      : `<aside class="practice-safety-notice" role="note"><strong>Use this as a learning aid</strong><p>This exercise is for reflection and skills practice. It is not a diagnosis or a substitute for personalized care. Stop if the exercise increases distress.</p></aside>`;
  dialogContent.innerHTML = `<div class="dialog-head practice-dialog-head"><div><div class="eyebrow muted">INTERACTIVE PRACTICE <span class="eyebrow-slash">/</span> ${esc(e.name.toUpperCase())}</div><h2 id="dialog-title">${esc(tool.title)}</h2><p id="dialog-intro">${esc(schema.intro)}</p><div class="practice-meta"><span>${tool.steps.length} guided steps</span><span>${schema.fields.length} reflection prompts</span><span>Saved locally · not encrypted</span></div></div><button type="button" class="icon-button dialog-close" data-action="close-dialog" aria-label="Close exercise">×</button></div>
  <div class="practice-intro-grid">
    <section class="practice-purpose-card"><span class="practice-kicker">01 <i>/</i> PURPOSE</span><h3>What this exercise is for</h3><p>${esc(tool.description)}</p></section>
    <section class="practice-when-card"><span class="practice-kicker">BEFORE YOU START</span><h3>When to use it</h3><p>${esc(tool.when)}</p></section>
  </div>
  ${safetyNotice}
  <section class="practice-steps-section" aria-labelledby="practice-steps-title">
    <div class="practice-section-heading"><div><span class="practice-kicker">02 <i>/</i> METHOD</span><h3 id="practice-steps-title">Work through the steps</h3><p>Take them one at a time. You do not need perfect answers.</p></div><span class="practice-step-count">${tool.steps.length} STEPS</span></div>
    <ol class="practice-step-list">${tool.steps.map((step,i) => `<li><span class="practice-step-number">${String(i+1).padStart(2,"0")}</span><p>${esc(step)}</p></li>`).join("")}</ol>
  </section>
  <details class="practice-evidence"><summary><span><b>Evidence context and limitations</b><small>Why this tool is included and what it does not establish</small></span><span class="evidence-toggle" aria-hidden="true">+</span></summary><div class="practice-evidence-content"><p>${esc(tool.evidence)}</p><p class="evidence-scope-note">Evidence for a complete treatment or method does not automatically validate this individual worksheet. Follow specialist-care boundaries where they apply.</p><div class="technique-sources">${links(tool.sources)}</div></div></details>
  <form class="worksheet-form practice-reflection" data-form="worksheet" data-emotion="${e.id}" data-tool="${tool.id}" data-draft-key="${esc(draftKey)}" data-draft-title="${esc(tool.title)}">
    <div class="practice-section-heading reflection-heading"><div><span class="practice-kicker">03 <i>/</i> REFLECTION</span><h3>${isCouples ? "Write separately, then compare" : "Make a note of your response"}</h3><p>${isCouples ? "Partner A and Partner B should complete their own prompts independently. Shared prompts are for discussion together." : "Short notes are fine. Leave any prompt blank if it does not fit."}</p></div><span class="reflection-local-note">Drafts save automatically · not encrypted</span></div>
    <div class="reflection-field-grid${isCouples ? " couple-field-grid" : ""}">${fields}</div>
    <div class="dialog-actions"><button type="button" class="outline-button" data-action="close-dialog">Close</button><button type="submit" class="primary-button">Save reflection <span aria-hidden="true">↗</span></button></div>
  </form>`;
  showDialogWithFocus();
}
function openCheckin() {
  dialogContent.innerHTML = `<div class="dialog-head"><div><div class="eyebrow muted">A MOMENT TO CHECK IN</div><h2 id="dialog-title">How are you doing today?</h2><p>A quick snapshot, not a diagnostic score. There is no right answer.</p></div><button type="button" class="icon-button dialog-close" data-action="close-dialog" aria-label="Close">×</button></div><form class="worksheet-form checkin-form" data-form="checkin"><label class="form-field"><span>How manageable does today feel right now?</span><div class="range-line"><input type="range" min="0" max="10" value="5" name="level" id="mood-range"><output id="mood-output">5 / 10</output></div><div class="range-ends"><span>Very difficult</span><span>Very manageable</span></div></label><label class="form-field"><span>What is most present for you?</span><textarea name="note" rows="3" placeholder="A feeling, a situation, or something you need..."></textarea></label><div class="dialog-actions"><button type="button" class="outline-button" data-action="close-dialog">Cancel</button><button type="submit" class="primary-button">Save check-in →</button></div></form>`;
  showDialogWithFocus();
  const range = $("#mood-range", dialog);
  range?.addEventListener("input", () => { $("#mood-output", dialog).textContent = range.value + " / 10"; });
}
function openPrivacy() {
  dialogContent.innerHTML = '<div class="dialog-head"><div><div class="eyebrow muted">DATA & PRIVACY</div><h2 id="dialog-title">Your notes are stored locally, not encrypted.</h2><p>This application has no account system, server-side journal, or analytics. Your reflections are not uploaded by the application.</p></div><button type="button" class="icon-button dialog-close" data-action="close-dialog" aria-label="Close">×</button></div><div class="privacy-details"><div><strong>Where your data is stored</strong><p>Saved exercises, unfinished drafts, check-ins, and plan progress are kept in this browser\'s local storage on this device.</p></div><div><strong>Local storage is not encrypted</strong><p>Anyone who can access the same browser profile or device may be able to read your entries. Use a personal device rather than a shared or monitored device, and do not save details that could put you at risk.</p></div><div><strong>Exports are not encrypted either</strong><p>JSON exports contain your reflections and drafts in readable form. Keep exported files somewhere private and delete copies you no longer need.</p></div><div><strong>External requests</strong><p>The page may request font files from Google Fonts. Journal content and worksheet responses are not included in those font requests.</p></div><div><strong>Your controls</strong><p>Export your data from My notes, resume unfinished reflections there, or clear local data at any time. Private browsing, clearing site data, or switching devices may remove or hide saved entries.</p></div></div><div class="dialog-actions"><button type="button" class="primary-button" data-action="close-dialog">Understood</button></div>';
  showDialogWithFocus();
}
function saveWorksheet(form) {
  const e = EMOTIONS.find(x => x.id === form.dataset.emotion);
  const tool = form.dataset.emotion === "couples" ? COUPLE_EXERCISES.find(x=>x.id===form.dataset.tool) : form.dataset.emotion === "formulation" ? FORMULATION_TOOLS.find(x=>x.id===form.dataset.tool) : e?.tools.find(x => x.id === form.dataset.tool);
  const values = Object.fromEntries(new FormData(form).entries());
  if (!Object.values(values).some(v => String(v).trim())) { toast("Add at least one reflection before saving."); return; }
  const entry = { id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), emotionId: form.dataset.emotion, toolId: form.dataset.tool, toolTitle: tool?.title || "Practice note", createdAt: new Date().toISOString(), values };
  const draftKey = form.dataset.draftKey || (form.dataset.emotion + ":" + form.dataset.tool);
  const previousDraft = state.drafts[draftKey];
  state.entries.unshift(entry);
  delete state.drafts[draftKey];
  if (!saveState()) {
    state.entries = state.entries.filter(item => item.id !== entry.id);
    if (previousDraft) state.drafts[draftKey] = previousDraft;
    return;
  }
  dialog.close(); render(); toast("Reflection saved to My notes.");
}
function saveCheckin(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const checkin = { id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), createdAt: new Date().toISOString(), level: Math.max(0,Math.min(10,Number(data.level)||0)), note: String(data.note||"").trim() };
  state.checkins.unshift(checkin);
  if (!saveState()) { state.checkins = state.checkins.filter(item => item.id !== checkin.id); return; }
  dialog.close(); render(); toast("Daily check-in saved.");
}
function exportData() {
  const blob = new Blob([JSON.stringify({ exportedAt:new Date().toISOString(), description:"CBT workspace export. This file may contain sensitive personal reflections and is not encrypted.", entries:state.entries, checkins:state.checkins, drafts:state.drafts, completed:state.completed, labDrafts:state.labDrafts },null,2)], {type:"application/json"});
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = "cbt-workspace-" + new Date().toISOString().slice(0,10) + ".json";
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Your data export has been created.");
}

const APPEARANCE_KEY = "cbt_appearance_theme";
let activeAppearance = "light";
const DARK_THEMES = [
  {id:"obsidian-noir",name:"Obsidian Noir",desc:"Near-black, warm ivory and quiet champagne.",paper:"#0B0B0D",surface:"#151518",surface2:"#202024",sidebar:"#101013",ink:"#F2EEE6",muted:"#A49B8D",line:"#302D29",accent:"#C8A96B",accentHover:"#A98A50",accentSoft:"#322A1D",green:"#83A991",amber:"#D4AA65"},
  {id:"midnight-sapphire",name:"Midnight Sapphire",desc:"Inky navy with a restrained sapphire glow.",paper:"#0A1220",surface:"#111D30",surface2:"#192941",sidebar:"#0D1727",ink:"#ECF2FC",muted:"#9BAEC8",line:"#263A54",accent:"#83AEEB",accentHover:"#6292D2",accentSoft:"#1D3552",green:"#7FC6A6",amber:"#DAB778"},
  {id:"velvet-plum",name:"Velvet Plum",desc:"Aubergine shadows and muted orchid.",paper:"#17101B",surface:"#211725",surface2:"#2D2032",sidebar:"#1B1320",ink:"#F4EAF4",muted:"#B6A0B7",line:"#3D2B43",accent:"#C89BD4",accentHover:"#A979B7",accentSoft:"#3A2541",green:"#8FBCA0",amber:"#D5AD79"},
  {id:"forest-reserve",name:"Forest Reserve",desc:"Deep evergreen with soft botanical jade.",paper:"#0C1713",surface:"#14221B",surface2:"#1D3026",sidebar:"#101B16",ink:"#EDF3EE",muted:"#A0B4A6",line:"#2A4034",accent:"#91C19F",accentHover:"#6F9E7D",accentSoft:"#233C2D",green:"#91C19F",amber:"#D6B37A"},
  {id:"espresso-atelier",name:"Espresso Atelier",desc:"Roasted coffee, walnut and polished bronze.",paper:"#17110E",surface:"#211813",surface2:"#2E211A",sidebar:"#1B130F",ink:"#F4ECE4",muted:"#B6A393",line:"#423127",accent:"#D19A6D",accentHover:"#B57C50",accentSoft:"#3D291D",green:"#8FB29A",amber:"#D19A6D"},
  {id:"graphite-silver",name:"Graphite Silver",desc:"Architectural charcoal with cool silver highlights.",paper:"#111316",surface:"#1A1D21",surface2:"#252A30",sidebar:"#15181C",ink:"#F0F2F4",muted:"#A2A9B1",line:"#343A42",accent:"#BAC4D0",accentHover:"#929EAC",accentSoft:"#2A333D",green:"#8DBAA6",amber:"#D0B17A"},
  {id:"burgundy-cellar",name:"Burgundy Cellar",desc:"Black cherry shadows with a wine-red accent.",paper:"#170E13",surface:"#21141B",surface2:"#301D27",sidebar:"#1B1017",ink:"#F5EAEE",muted:"#BBA0AB",line:"#432A36",accent:"#D58A9F",accentHover:"#B76880",accentSoft:"#3B202D",green:"#8FB69B",amber:"#D4AD7C"},
  {id:"deep-teal",name:"Deep Teal",desc:"Abyssal teal with crisp sea-glass details.",paper:"#091719",surface:"#102326",surface2:"#183236",sidebar:"#0C1C1F",ink:"#E9F4F3",muted:"#98B7B7",line:"#274447",accent:"#7CCBC5",accentHover:"#57A8A2",accentSoft:"#1B3B3D",green:"#7CCBC5",amber:"#D7B77D"},
  {id:"indigo-afterhours",name:"Indigo Afterhours",desc:"Blue-black indigo with a soft periwinkle edge.",paper:"#101124",surface:"#191B34",surface2:"#242747",sidebar:"#13152B",ink:"#EFF0FC",muted:"#A5A8C8",line:"#303456",accent:"#A1A8F0",accentHover:"#8289D3",accentSoft:"#292D51",green:"#8DC0A9",amber:"#D9B77D"},
  {id:"emerald-cabinet",name:"Emerald Cabinet",desc:"A rich jewel-green study with pale mint accents.",paper:"#0D1715",surface:"#15231F",surface2:"#20312C",sidebar:"#111C19",ink:"#EEF5F1",muted:"#A1B8AD",line:"#2B433B",accent:"#79CBA7",accentHover:"#59A984",accentSoft:"#1E3A30",green:"#79CBA7",amber:"#D8B67D"},
  {id:"arctic-slate",name:"Arctic Slate",desc:"Cool slate surfaces and glacial blue light.",paper:"#10171D",surface:"#18232B",surface2:"#22313B",sidebar:"#131D25",ink:"#EFF5F8",muted:"#A4B7C2",line:"#2C414D",accent:"#91C9DF",accentHover:"#6EAAC2",accentSoft:"#203B49",green:"#8BC4A7",amber:"#D9B97F"},
  {id:"aubergine-silk",name:"Aubergine Silk",desc:"Soft black-violet with a refined rose-lilac accent.",paper:"#171018",surface:"#221724",surface2:"#302135",sidebar:"#1B1320",ink:"#F4EDF3",muted:"#B8A5B5",line:"#413044",accent:"#D0A5C8",accentHover:"#B17FA9",accentSoft:"#3C293B",green:"#91BBA4",amber:"#D7B37A"},
  {id:"cobalt-night",name:"Cobalt Night",desc:"Deep cobalt blue, clean and quietly electric.",paper:"#0B1422",surface:"#14233A",surface2:"#1D3150",sidebar:"#101C2D",ink:"#EEF4FD",muted:"#9FB4D0",line:"#2A4262",accent:"#79B3F0",accentHover:"#5893D4",accentSoft:"#1C3758",green:"#86C5A6",amber:"#DDB87A"},
  {id:"black-cherry",name:"Black Cherry",desc:"Velvety near-black with a restrained cherry glow.",paper:"#160D12",surface:"#21131A",surface2:"#2E1B24",sidebar:"#1B1016",ink:"#F5EBEF",muted:"#B99FA9",line:"#432833",accent:"#DB8296",accentHover:"#BA6077",accentSoft:"#3C202B",green:"#8DB79D",amber:"#D6AD78"},
  {id:"copper-carbon",name:"Copper & Carbon",desc:"Industrial carbon with burnished copper details.",paper:"#121212",surface:"#1B1B1A",surface2:"#292623",sidebar:"#151514",ink:"#F1EEE9",muted:"#AAA39A",line:"#3A332D",accent:"#D28B5D",accentHover:"#B56D43",accentSoft:"#3B281E",green:"#8EB49B",amber:"#D28B5D"},
  {id:"olive-nocturne",name:"Olive Nocturne",desc:"Earthy olive-black with antique brass.",paper:"#14160F",surface:"#1E2116",surface2:"#2A2E1E",sidebar:"#191B12",ink:"#F0F0E5",muted:"#B0B19A",line:"#3A3D2B",accent:"#C5B779",accentHover:"#A69759",accentSoft:"#373421",green:"#9DB58B",amber:"#C5B779"},
  {id:"rosewood",name:"Rosewood",desc:"Smoked wood tones with muted antique rose.",paper:"#171112",surface:"#23191A",surface2:"#312225",sidebar:"#1C1516",ink:"#F3ECE9",muted:"#B7A5A0",line:"#443234",accent:"#C99091",accentHover:"#AA7075",accentSoft:"#3A2729",green:"#91B49D",amber:"#D4B07E"},
  {id:"petrol-blue",name:"Petrol Blue",desc:"Deep petrol, blue-green shadows and pale aqua.",paper:"#0B171B",surface:"#122329",surface2:"#1B3037",sidebar:"#0F1D22",ink:"#EAF2F3",muted:"#9DB3B8",line:"#2B444B",accent:"#7BC0C9",accentHover:"#579DA7",accentSoft:"#1D3A42",green:"#83BDA7",amber:"#D6B47D"},
  {id:"amethyst",name:"Amethyst",desc:"Midnight violet, cool lilac and soft silver.",paper:"#12101B",surface:"#1C1928",surface2:"#29243A",sidebar:"#171421",ink:"#F0EDF8",muted:"#AAA4BE",line:"#383149",accent:"#B5A2E5",accentHover:"#9380C5",accentSoft:"#302844",green:"#91BBA5",amber:"#D7B47B"},
  {id:"midnight-jade",name:"Midnight Jade",desc:"Almost-black jade with luminous green accents.",paper:"#0B1512",surface:"#13211B",surface2:"#1B2E25",sidebar:"#0F1B16",ink:"#ECF4EF",muted:"#9FB5A8",line:"#294135",accent:"#7DCEA8",accentHover:"#59A982",accentSoft:"#1C3A2D",green:"#7DCEA8",amber:"#D7B77A"},
  {id:"merlot",name:"Merlot",desc:"Dark plum-wine surfaces and soft garnet highlights.",paper:"#190F16",surface:"#251721",surface2:"#35212F",sidebar:"#1E131B",ink:"#F4EAF0",muted:"#B8A0AE",line:"#493044",accent:"#D29AB7",accentHover:"#B47798",accentSoft:"#40283A",green:"#91B99E",amber:"#D8B47D"},
  {id:"storm-cloud",name:"Storm Cloud",desc:"Blue-grey storm shades with a silver-blue accent.",paper:"#11171E",surface:"#1B242D",surface2:"#27333F",sidebar:"#151E27",ink:"#EFF3F7",muted:"#A3B0BD",line:"#354553",accent:"#9CB9D5",accentHover:"#7898B7",accentSoft:"#293C4D",green:"#8DBCA8",amber:"#D8B77C"},
  {id:"dark-academia",name:"Dark Academia",desc:"Library brown, parchment text and aged brass.",paper:"#17130F",surface:"#231D17",surface2:"#32281E",sidebar:"#1C1712",ink:"#F1E8D8",muted:"#B7A98F",line:"#453A2C",accent:"#C7A56C",accentHover:"#A88750",accentSoft:"#3A2E1E",green:"#91AF8D",amber:"#C7A56C"},
  {id:"smoked-quartz",name:"Smoked Quartz",desc:"Mineral charcoal with a subtle mauve undertone.",paper:"#141315",surface:"#201E22",surface2:"#2B282F",sidebar:"#19171B",ink:"#F0EDF0",muted:"#ABA4AE",line:"#3C3741",accent:"#B9A5BD",accentHover:"#98839D",accentSoft:"#332A37",green:"#91B8A4",amber:"#D5B17B"},
  {id:"sable-bronze",name:"Sable & Bronze",desc:"Sable black paired with a quiet bronze patina.",paper:"#12110F",surface:"#1D1A16",surface2:"#2B251E",sidebar:"#171511",ink:"#F2EEE7",muted:"#B0A596",line:"#3D352A",accent:"#C49A68",accentHover:"#A77C4E",accentSoft:"#392B1E",green:"#8FB39A",amber:"#C49A68"},
  {id:"pine-library",name:"Pine Library",desc:"Deep pine-green and understated sage.",paper:"#0D1712",surface:"#16221B",surface2:"#213126",sidebar:"#111C15",ink:"#EFF4EF",muted:"#A3B3A5",line:"#2C4032",accent:"#A2C39A",accentHover:"#7FA67B",accentSoft:"#273A2B",green:"#A2C39A",amber:"#D5B47C"},
  {id:"cosmic-violet",name:"Cosmic Violet",desc:"Blue-black space with a vivid but balanced violet.",paper:"#100F1D",surface:"#1A1930",surface2:"#262443",sidebar:"#151426",ink:"#F0EFFB",muted:"#A7A5C4",line:"#343252",accent:"#AA9BFA",accentHover:"#8878D8",accentSoft:"#2E2B53",green:"#8CBFA8",amber:"#D7B77D"},
  {id:"steel-blue",name:"Steel Blue",desc:"A measured, professional blue-grey palette.",paper:"#11171B",surface:"#1A242A",surface2:"#25323A",sidebar:"#141E24",ink:"#EEF3F5",muted:"#A4B1B7",line:"#34444C",accent:"#8DB7CA",accentHover:"#6E98AC",accentSoft:"#253D49",green:"#89BCA6",amber:"#D5B47D"},
  {id:"chocolate-truffle",name:"Chocolate Truffle",desc:"Deep cocoa with warm cream and caramel.",paper:"#17110E",surface:"#241A15",surface2:"#33251D",sidebar:"#1C140F",ink:"#F5EDE3",muted:"#B9A694",line:"#45352A",accent:"#D5A06E",accentHover:"#B77F50",accentSoft:"#402B1E",green:"#92B59B",amber:"#D5A06E"},
  {id:"onyx-champagne",name:"Onyx Champagne",desc:"A polished black-and-champagne executive palette.",paper:"#0D0D0E",surface:"#181819",surface2:"#242323",sidebar:"#121213",ink:"#F4F0E8",muted:"#AAA397",line:"#37332C",accent:"#D4BB82",accentHover:"#B19862",accentSoft:"#3A321F",green:"#8FB69F",amber:"#D4BB82"}
];

const APPEARANCE_VARIABLES = ["--paper","--ink","--muted","--line","--sidebar","--white","--surface","--surface-2","--red","--red-dark","--red-soft","--green","--amber","--shadow"];
function applyAppearance(themeId, persist = true) {
  const root = document.documentElement;
  const theme = DARK_THEMES.find(item => item.id === themeId);
  activeAppearance = theme ? theme.id : "light";
  APPEARANCE_VARIABLES.forEach(name => root.style.removeProperty(name));
  if (theme) {
    root.dataset.theme = theme.id;
    const vars = {
      "--paper":theme.paper,"--ink":theme.ink,"--muted":theme.muted,"--line":theme.line,
      "--sidebar":theme.sidebar,"--white":theme.surface,"--surface":theme.surface,"--surface-2":theme.surface2,
      "--red":theme.accent,"--red-dark":theme.accentHover,"--red-soft":theme.accentSoft,
      "--green":theme.green,"--amber":theme.amber,"--shadow":"0 18px 50px rgba(0,0,0,.22)"
    };
    Object.keys(vars).forEach(name => root.style.setProperty(name, vars[name]));
    root.style.colorScheme = "dark";
  } else {
    root.dataset.theme = "light";
    root.style.colorScheme = "light";
  }
  const browserThemeColor = document.querySelector('meta[name="theme-color"]');
  if (browserThemeColor) browserThemeColor.content = theme ? theme.paper : "#950606";
  if (persist) {
    try { window.localStorage.setItem(APPEARANCE_KEY, activeAppearance); } catch {}
  }
}
function initializeAppearance() {
  let saved = "light";
  try { saved = window.localStorage.getItem(APPEARANCE_KEY) || "light"; } catch {}
  applyAppearance(saved, false);
}
function renderThemeGallery() {
  const cards = DARK_THEMES.map((theme, index) => {
    const active = activeAppearance === theme.id;
    const previewStyle = "--preview-paper:"+theme.paper+";--preview-surface:"+theme.surface+";--preview-sidebar:"+theme.sidebar+";--preview-accent:"+theme.accent+";--preview-line:"+theme.line+";";
    return '<button type="button" class="theme-option'+(active?' is-active':'')+'" data-theme-choice="'+theme.id+'" aria-pressed="'+(active?'true':'false')+'">'+
      '<span class="theme-preview" style="'+previewStyle+'" aria-hidden="true"><span class="theme-preview-sidebar"></span><span class="theme-preview-content"><i></i><i></i><b></b><em></em></span></span>'+
      '<span class="theme-option-copy"><strong>'+String(index+1).padStart(2,"0")+' · '+theme.name+'</strong><small>'+theme.desc+'</small></span>'+
      '<span class="theme-choice-state">'+(active?'Applied':'Preview')+'</span></button>';
  }).join("");
  const lightActive = activeAppearance === "light";
  return '<div class="theme-gallery-head"><div><div class="eyebrow muted">APPEARANCE / 30 DARK PALETTES</div><h2 id="dialog-title">Choose your atmosphere</h2><p>Thirty carefully balanced dark themes. Changes apply immediately and are saved on this device.</p></div><button type="button" class="icon-button dialog-close" data-action="close-dialog" aria-label="Close theme gallery">×</button></div>'+
    '<div class="theme-gallery-toolbar"><span>CURATED DARK THEMES</span><button type="button" class="theme-light-reset'+(lightActive?' is-active':'')+'" data-theme-choice="light" aria-pressed="'+(lightActive?'true':'false')+'"><span aria-hidden="true">◯</span> Original light appearance <b class="theme-light-reset-status">'+(lightActive?'Active':'Reset')+'</b></button></div>'+
    '<div class="theme-gallery-grid">'+cards+'</div><p class="theme-gallery-footnote">Appearance is stored separately from your CBT reflections and progress.</p>';
}
function openThemeGallery() {
  dialog.classList.add("theme-gallery-open");
  dialogContent.innerHTML = renderThemeGallery();
  showDialogWithFocus();
}
function updateThemeGallerySelection() {
  dialogContent.querySelectorAll("[data-theme-choice]").forEach(button => {
    const active = button.dataset.themeChoice === activeAppearance;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
    const stateLabel = button.querySelector(".theme-choice-state");
    if (stateLabel) stateLabel.textContent = active ? "Applied" : "Preview";
    const resetLabel = button.querySelector(".theme-light-reset-status");
    if (button.dataset.themeChoice === "light" && resetLabel) resetLabel.textContent = active ? "Active" : "Reset";
  });
}

function action(name) {
  if (name === "themes") openThemeGallery();
  if (name === "checkin") openCheckin();
  if (name === "privacy") openPrivacy();
  if (name === "export") exportData();
  if (name === "close-dialog") dialog.close();
  if (name === "clear-data" && confirm("Delete all saved notes, check-ins, and plan progress from this browser? This cannot be undone.")) {
    const previous = state;
    state = resetState(previous);
    if (!saveState()) { state = previous; return; }
    render({ resetScroll: true }); toast("Local workspace data cleared.");
  }
}
document.addEventListener("click", event => {
  const themeChoice = event.target.closest("[data-theme-choice]");
  if (themeChoice) {
    applyAppearance(themeChoice.dataset.themeChoice);
    updateThemeGallerySelection();
    toast("Appearance saved on this device.");
    return;
  }
  const breathingNav = event.target.closest("[data-breathing-nav]");
  if (breathingNav) {
    event.preventDefault();
    state.tab = "breathing";
    saveState();
    render({ resetScroll: true });
    $("#sidebar").classList.remove("sidebar-open");
    $("#sidebar-scrim").classList.remove("visible");
    return;
  }
  const searchResult = event.target.closest("[data-search-emotion]");
  if (searchResult) {
    const searchEmotion = searchResult.dataset.searchEmotion;
    const searchKind = searchResult.dataset.searchKind || "emotion";
    const toolId = searchResult.dataset.searchTool;
    const labId = searchResult.dataset.searchLab;
    if (labId) {
      $("#global-search").value = ""; openLaboratory(labId);
      return;
    }
    if (searchKind === "library") {
      state.tab = "library";
      state.libraryCategory = searchResult.dataset.searchCategory || "All";
      state.libraryApproach = searchResult.dataset.searchApproach || "All";
      $("#global-search").value = searchResult.dataset.searchTitle || "";
    } else if (searchKind === "formulation") {
      state.tab = "formulation"; state.activeLab = null; $("#global-search").value = "";
    } else if (searchKind === "couples") {
      state.tab = "couples"; $("#global-search").value = "";
    } else if (searchKind === "neuroscience-hub") {
      state.tab = "neuroscience"; $("#global-search").value = "";
    } else if (searchKind === "neuroscience") {
      state.active = searchEmotion; state.tab = "brain"; $("#global-search").value = "";
    } else {
      state.active = searchEmotion; state.tab = "overview"; $("#global-search").value = "";
    }
    saveState(); render({ resetScroll: true });
    if (toolId && searchKind !== "library") openTool(toolId);
    return;
  }
  if (!event.target.closest(".topbar-actions")) $("#search-results").hidden = true;
  // Explicit page navigation must win before emotion-card matching. This prevents a
  // nested/overlapping emotion target from routing a section click back to Anger.
  const homeTarget = event.target.closest("[data-home-target]");
  if (homeTarget) {
    const target = homeTarget.dataset.homeTarget;
    if (target === "methods") {
      state.tab = "library";
      saveState();
      render({ resetScroll: true });
    } else {
      const selector = target === "start" ? "#home-start-path" : '[data-home-section="' + target + '"]';
      document.querySelector(selector)?.scrollIntoView({ behavior:"smooth", block:"start" });
    }
    return;
  }
  const tab = event.target.closest("[data-tab]");
  if (tab) {
    state.tab = tab.dataset.tab;
    if (state.tab === "formulation") state.activeLab = null;
    saveState(); render({ resetScroll: true }); return;
  }
  const neuroTool = event.target.closest("[data-neuro-tool]");
  if (neuroTool) {
    state.active = neuroTool.dataset.neuroEmotion;
    state.tab = "overview";
    saveState(); render({ resetScroll: true }); openTool(neuroTool.dataset.neuroTool);
    return;
  }
  const neuroEmotion = event.target.closest("[data-neuro-emotion]");
  if (neuroEmotion) {
    state.active = neuroEmotion.dataset.neuroEmotion;
    state.tab = "brain";
    saveState(); render({ resetScroll: true });
    return;
  }
  const labOpen = event.target.closest("[data-lab-open]");
  if (labOpen) { openLaboratory(labOpen.dataset.labOpen); return; }
  const labBack = event.target.closest("[data-lab-back]");
  if (labBack) { state.activeLab = null; saveState(); render({ resetScroll: true }); return; }
  const labStep = event.target.closest("[data-lab-step]");
  if (labStep && !labStep.disabled) {
    const lab = getLaboratory(state.activeLab), nextStep = Number(labStep.dataset.labStep);
    if (lab && Number.isInteger(nextStep) && nextStep >= 0 && nextStep <= getLabDraft(lab.id).step) {
      getLabDraft(lab.id).step = nextStep; saveState(); render({ resetScroll: true });
    }
    return;
  }
  if (event.target.closest("[data-lab-prev]")) {
    const lab = getLaboratory(state.activeLab);
    if (lab) { const draft = getLabDraft(lab.id); draft.step = Math.max(0,draft.step - 1); draft.updatedAt = new Date().toISOString(); saveState(); render({ resetScroll: true }); }
    return;
  }
  if (event.target.closest("[data-lab-next]")) {
    const lab = getLaboratory(state.activeLab);
    if (lab) { const draft = getLabDraft(lab.id); draft.step = Math.min(lab.steps.length - 1,draft.step + 1); draft.updatedAt = new Date().toISOString(); saveState(); render({ resetScroll: true }); }
    return;
  }
  if (event.target.closest("[data-lab-complete]")) { completeLaboratory(); return; }
  if (event.target.closest("[data-lab-reset]")) {
    const lab = getLaboratory(state.activeLab);
    if (lab && confirm("Delete this laboratory draft and its saved case-file reflection? This cannot be undone.")) {
      const previousDraft = state.labDrafts[lab.id];
      const previousEntries = state.entries;
      delete state.labDrafts[lab.id];
      state.entries = state.entries.filter(entry => entry.toolId !== "lab-" + lab.id);
      state.activeLab = null;
      if (!saveState()) { state.labDrafts[lab.id] = previousDraft; state.entries = previousEntries; state.activeLab = lab.id; return; }
      render({ resetScroll: true }); toast("Laboratory draft reset.");
    }
    return;
  }
  const emotion = event.target.closest("[data-emotion]");
  if (emotion) {
    state.active = emotion.dataset.emotion; state.tab = "overview"; saveState(); render({ resetScroll: true });
    $("#sidebar").classList.remove("sidebar-open"); $("#sidebar-scrim").classList.remove("visible"); return;
  }
  const libraryCategory = event.target.closest("[data-library-category]");
  if (libraryCategory) {
    state.libraryCategory = libraryCategory.dataset.libraryCategory;
    if (libraryCategory.dataset.resetApproach === "true") state.libraryApproach = "All";
    render(); return;
  }
  const libraryApproach = event.target.closest("[data-library-approach]");
  if (libraryApproach) { state.libraryApproach = libraryApproach.dataset.libraryApproach; render(); return; }
  const coupleCategory = event.target.closest("[data-couple-category]");
  if (coupleCategory) { state.coupleCategory = normalizeCoupleCategory(coupleCategory.dataset.coupleCategory); saveState(); render(); return; }
  const tool = event.target.closest("[data-tool]");
  if (tool) { openTool(tool.dataset.tool); return; }
  const plan = event.target.closest("[data-plan]");
  if (plan) { const key = activeEmotion().id + ":" + plan.dataset.plan; const previous = !!state.completed[key]; state.completed[key] = !previous; if (!saveState()) { state.completed[key] = previous; return; } render(); return; }
  const resumeDraft = event.target.closest("[data-resume-draft]");
  if (resumeDraft) {
    const draft = state.drafts[resumeDraft.dataset.resumeDraft];
    if (!draft) return;
    if (draft.emotionId === "couples") state.tab = "couples";
    else if (draft.emotionId === "formulation") state.tab = "formulation";
    else {
      if (!EMOTIONS.some(item => item.id === draft.emotionId)) return;
      state.active = draft.emotionId;
      state.tab = "overview";
    }
    saveState();
    render({ resetScroll: true });
    openTool(draft.toolId);
    return;
  }
  const deleteDraft = event.target.closest("[data-draft-delete]");
  if (deleteDraft) {
    const key = deleteDraft.dataset.draftDelete;
    const previous = state.drafts[key];
    delete state.drafts[key];
    if (!saveState()) { if (previous) state.drafts[key] = previous; return; }
    render();
    toast("Draft deleted.");
    return;
  }
  const del = event.target.closest("[data-entry-delete]");
  if (del) { const previous = state.entries; state.entries = previous.filter(x => x.id !== del.dataset.entryDelete); if (!saveState()) { state.entries = previous; return; } render(); toast("Note deleted."); return; }
  const actionButton = event.target.closest("[data-action]");
  if (actionButton) { action(actionButton.dataset.action); return; }
  if (event.target.closest("[data-home]")) { state.tab = "home"; saveState(); render({ resetScroll: true }); }
});
document.addEventListener("input", event => {
  const field = event.target.closest("[data-lab-field]");
  if (field) updateLabField(field);
  const worksheet = event.target.closest('form[data-form="worksheet"]');
  if (worksheet && worksheet.dataset.draftKey) {
    const values = Object.fromEntries(new FormData(worksheet).entries());
    const hasContent = Object.values(values).some(value => String(value).trim());
    const key = worksheet.dataset.draftKey;
    if (hasContent) state.drafts[key] = {
      emotionId: worksheet.dataset.emotion,
      toolId: worksheet.dataset.tool,
      toolTitle: worksheet.dataset.draftTitle || "Unfinished reflection",
      values,
      updatedAt: new Date().toISOString()
    };
    else delete state.drafts[key];
    saveState();
  }
});
document.addEventListener("submit", event => {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  if (form.dataset.form === "worksheet") saveWorksheet(form);
  if (form.dataset.form === "checkin") saveCheckin(form);
});
$("#global-search").addEventListener("input", async () => {
  const input = $("#global-search");
  if (!input.value.trim()) {
    renderSearchResults();
    if (state.tab === "library") page.innerHTML = renderTechniqueLibrary();
    return;
  }
  const results = $("#search-results");
  results.hidden = false;
  results.innerHTML = '<div class="search-no-results">Loading searchable workspaces…</div>';
  try {
    await ensureSearchModules();
    renderSearchResults();
    if (state.tab === "library") page.innerHTML = renderTechniqueLibrary();
  } catch {
    results.innerHTML = '<div class="search-no-results">Search could not be loaded. Please try again.</div>';
  }
});
$("#global-search").addEventListener("keydown", event => {
  if (event.key === "ArrowDown") {
    const first = $(".search-result", $("#search-results"));
    if (first) { event.preventDefault(); first.focus(); }
  }
  if (event.key === "Enter") {
    const first = $(".search-result", $("#search-results"));
    if (first) { event.preventDefault(); first.click(); }
  }
  if (event.key === "Escape") {
    $("#search-results").hidden = true;
    $("#global-search").focus();
  }
});
$("#search-results").addEventListener("keydown", event => {
  const options = [...$("#search-results").querySelectorAll(".search-result")];
  const current = options.indexOf(document.activeElement);
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    options[Math.max(0, Math.min(options.length - 1, current + direction))]?.focus();
  }
  if (event.key === "Escape") {
    $("#global-search").focus();
    $("#search-results").hidden = true;
    
  }
});
$("#daily-checkin-button").addEventListener("click", event => { event.preventDefault(); openCheckin(); });
$("#open-sidebar").addEventListener("click", () => { $("#sidebar").classList.add("sidebar-open"); $("#sidebar-scrim").classList.add("visible"); });
$("#close-sidebar").addEventListener("click", () => { $("#sidebar").classList.remove("sidebar-open"); $("#sidebar-scrim").classList.remove("visible"); });
$("#sidebar-scrim").addEventListener("click", () => { $("#sidebar").classList.remove("sidebar-open"); $("#sidebar-scrim").classList.remove("visible"); });
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) { event.preventDefault(); $("#global-search").focus(); }
  if (event.key === "Escape") { $("#sidebar").classList.remove("sidebar-open"); $("#sidebar-scrim").classList.remove("visible"); }
});
initializeAppearance();
render();

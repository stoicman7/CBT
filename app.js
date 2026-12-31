import { EMOTION_INDEX } from "./emotion-index.js?v=cbt-release-20261224-classy-themes-1&depression=20261231&emotion-group=20261231";
import { initLocalization } from "./i18n-trilingual-2026r2.js?v=cbt-release-20261224-classy-themes-1&i18n=translation-pass-7&depression=20261231&labels=2";
import { renderPodcastPage, mountPodcastPlayer, unmountPodcastPlayer } from "./podcast.js?v=cbt-release-20261224-classy-themes-1";
import { STATE_KEY, cloneDefaults, readState as readStoredState, saveState as writeStoredState, resetState } from "./state.js?v=cbt-release-20261224-classy-themes-1";
import { esc, normalizeCoupleCategory } from "./helpers.js?v=cbt-release-20261224-classy-themes-1";
import { PSYCHOLOGICAL_LABS, LABORATORY_IDS, getLaboratory } from "./psychological-labs.js?v=cbt-release-20261224-classy-themes-1";
import { renderJournalPage } from "./views/journal.js?v=cbt-release-20261224-classy-themes-1";
import { renderCouplesPageView } from "./views/couples.js?v=cbt-release-20261224-classy-themes-1";
import { renderTechniqueLibraryView } from "./views/technique-library.js?v=cbt-release-20261224-classy-themes-1";
import { renderFormulationHubView } from "./views/formulation.js?v=cbt-release-20261224-classy-themes-1";
import { renderNeuroscienceHubView, renderEmotionNeuroscienceView } from "./views/neuroscience.js?v=cbt-release-20261224-classy-themes-1";
import { calculateCalibration, calculateSymptomNetwork, calculateDistancingDelta, routePBT } from "./modules/psychological-metrics.js?v=cbt-release-20261224-classy-themes-1";
import { renderPsychologicalTools as renderPsychologicalToolsView, renderPbtRecommendations } from "./views/psychological-tools.js?v=cbt-release-20261224-classy-themes-1";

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
let applyBreathingPreset = () => false;
let pendingQuickPresetId = null;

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
  return loadModule("coreData", () => import("./data.js?v=cbt-release-20261224-classy-themes-1&depression=20261231&emotion-group=20261231"), module => {
    EMOTIONS = module.EMOTIONS;
    SOURCES = module.SOURCES;
    WORKSHEETS = module.WORKSHEETS;
  });
}
function ensureTaxonomy() {
  return loadModule("taxonomy", () => import("./exercise-taxonomy.js?v=cbt-release-20261224-classy-themes-1"), module => {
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
    loadModule("formulation", () => import("./formulation.js?v=cbt-release-20261224-classy-themes-1"), module => {
      FORMULATION_SECTIONS = module.FORMULATION_SECTIONS;
      FORMULATION_TOOLS = module.FORMULATION_TOOLS;
    }),
    loadModule("thoughtGuide", () => import("./automatic-thought-guide.js?v=cbt-release-20261224-classy-themes-1"), module => {
      THOUGHT_SPOTTING_GUIDE = module.THOUGHT_SPOTTING_GUIDE;
    })
  ]);
}
function ensureLibrary() {
  return Promise.all([
    ensureCoreData(),
    ensureTaxonomy(),
    loadModule("techniqueLibrary", () => import("./technique-library.js?v=cbt-release-20261224-classy-themes-1"), module => {
      CORE_TECHNIQUES = module.CORE_TECHNIQUES;
    }),
    loadModule("techniqueGuides", () => import("./technique-guides.js?v=cbt-release-20261224-classy-themes-1"), module => {
      TECHNIQUE_GUIDES = module.TECHNIQUE_GUIDES;
      getTechniqueGuide = module.getTechniqueGuide;
    })
  ]);
}
function ensureCouples() {
  return Promise.all([
    ensureCoreData(),
    loadModule("couples", () => import("./couples.js?v=cbt-release-20261224-classy-themes-1"), module => {
      CORE_COUPLE_EXERCISES = module.COUPLE_EXERCISES;
    }),
    loadModule("couplesAdvanced", () => import("./couples-advanced.js?v=cbt-release-20261224-classy-themes-1"), module => {
      COUPLE_ADVANCED_EXERCISES = module.COUPLE_ADVANCED_EXERCISES;
    })
  ]).then(() => {
    COUPLE_EXERCISES = [...CORE_COUPLE_EXERCISES, ...COUPLE_ADVANCED_EXERCISES];
  });
}
function ensureNeuroscience() {
  return Promise.all([
    ensureCoreData(),
    loadModule("neuroscience", () => import("./neuroscience.js?v=cbt-release-20261224-classy-themes-1"), module => {
      NEUROSCIENCE_PROFILES = module.NEUROSCIENCE_PROFILES;
      NEURAL_NETWORKS = module.NEURAL_NETWORKS;
      NEUROSCIENCE_SOURCES = module.NEUROSCIENCE_SOURCES;
      getNeuroscienceProfile = module.getNeuroscienceProfile;
      getNeuralNetwork = module.getNeuralNetwork;
    })
  ]);
}
function ensureBreathing() {
  return loadModule("breathing", () => import("./breathing.js?v=cbt-release-20261224-classy-themes-1"), module => {
    renderBreathingPage = module.renderBreathingPage;
    mountBreathingExperience = module.mountBreathingExperience;
    unmountBreathingExperience = module.unmountBreathingExperience;
    applyBreathingPreset = module.applyBreathingPreset;
  });
}
let searchModulesPromise = null;
function ensureSearchModules() {
  if (!searchModulesPromise) {
    searchModulesPromise = Promise.all([
      ensureCoreData(),
      ensureTaxonomy(),
      ensureFormulation(),
      ensureLibrary(),
      ensureCouples(),
      ensureNeuroscience()
    ]).catch(error => {
      searchModulesPromise = null;
      throw error;
    });
  }
  return searchModulesPromise;
}
function pageModuleLoad() {
  if (state.tab === "library" && (!moduleCache.has("coreData") || !moduleCache.has("taxonomy") || !moduleCache.has("techniqueLibrary") || !moduleCache.has("techniqueGuides"))) return ensureLibrary();
  if (state.tab === "formulation" && (!moduleCache.has("coreData") || !moduleCache.has("taxonomy") || !moduleCache.has("formulation") || !moduleCache.has("thoughtGuide"))) return ensureFormulation();
  if (state.tab === "couples" && (!moduleCache.has("coreData") || !moduleCache.has("couples") || !moduleCache.has("couplesAdvanced"))) return ensureCouples();
  if (state.tab === "neuroscience" && (!moduleCache.has("coreData") || !moduleCache.has("neuroscience"))) return ensureNeuroscience();
  if (state.tab === "breathing" && !moduleCache.has("breathing")) return ensureBreathing();
  if (["overview","techniques","plan"].includes(state.tab) && (!moduleCache.has("coreData") || !moduleCache.has("taxonomy"))) return Promise.all([ensureCoreData(),ensureTaxonomy()]);
  if (state.tab === "brain" && (!moduleCache.has("coreData") || !moduleCache.has("neuroscience") || !NEUROSCIENCE_PROFILES.length || !NEURAL_NETWORKS.length)) return ensureNeuroscience();
  return null;
}
const KEY = STATE_KEY;
let state = readStoredState({
  key: KEY,
  storage: () => window.localStorage,
  emotions: EMOTION_INDEX,
  labs: PSYCHOLOGICAL_LABS
});
// Always begin a fresh page visit at Start. Saved work remains available in My space.
state.tab = "home";
let toastTimer;
let dialogReturnFocus = null;
let quickResetStep = 0;
let quickResetInterval = 0;
let worryReviewInterval = 0;
const automaticThoughtEdits = new Map();
const dismissedAnalysisNudges = new Set();
const $ = (s, root = document) => root.querySelector(s);
const page = $("#page-content");
const nav = $("#emotion-nav");
const dialog = $("#tool-dialog");
const dialogContent = $("#dialog-content");
dialogContent.addEventListener("click", event => {
  const closeButton = event.target.closest('[data-action="close-dialog"]');
  if (!closeButton) return;
  event.preventDefault();
  event.stopPropagation();
  if (dialog.open) dialog.close();
});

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

  const primaryLinks = document.querySelectorAll('#sidebar [data-home], #sidebar [data-tab], #sidebar [data-breathing-nav]');
  primaryLinks.forEach(target => {
    target.classList.remove("active");
    target.removeAttribute("aria-current");
  });
  nav.querySelectorAll("[data-emotion]").forEach(target => {
    target.classList.remove("active");
    target.removeAttribute("aria-current");
  });

  let current = null;
  if (state.tab === "home") current = $('#sidebar [data-home]');
  else if (state.tab === "journal") current = $('#sidebar [data-tab="journal"]');
  else if (state.tab === "learn" || state.tab === "neuroscience") current = $('#sidebar [data-tab="learn"]');
  else if (state.tab === "breathing") current = $('#sidebar [data-breathing-nav]');
  else if (state.tab === "podcast") current = $('#sidebar [data-tab="podcast"]');
  else if (state.tab === "explore" || ["library","formulation","couples","overview","techniques","plan","brain"].includes(state.tab)) {
    current = $('#sidebar [data-tab="explore"]');
  }
  if (current) {
    current.classList.add("active");
    current.setAttribute("aria-current", "page");
  }

  if (["overview","techniques","plan","brain"].includes(state.tab)) {
    const topic = [...nav.querySelectorAll("[data-emotion]")].find(item => item.dataset.emotion === state.active);
    if (topic) {
      topic.classList.add("active");
      topic.setAttribute("aria-current", "page");
    }
  }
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

let searchRequestSequence = 0;
function dismissWorkspaceSearch({ clearInput = false } = {}) {
  searchRequestSequence += 1;
  const input = $("#global-search");
  const results = $("#search-results");
  const control = $("#search-control");
  const button = $("#global-search-button");
  if (clearInput && input) input.value = "";
  if (results) {
    results.hidden = true;
    results.innerHTML = "";
  }
  control?.classList.remove("is-open");
  button?.setAttribute("aria-expanded", "false");
}

async function runWorkspaceSearch() {
  const input = $("#global-search");
  const results = $("#search-results");
  if (!input || !results) return;

  const query = input.value.trim();
  const requestId = ++searchRequestSequence;
  if (!query) {
    renderSearchResults();
    if (state.tab === "library") page.innerHTML = renderTechniqueLibrary();
    return;
  }

  results.hidden = false;
  results.innerHTML = '<div class="search-no-results" role="status">Loading searchable workspaces…</div>';
  try {
    await ensureSearchModules();
    if (requestId !== searchRequestSequence) return;
    if (!input.value.trim()) {
      renderSearchResults();
      return;
    }
    renderSearchResults();
    if (state.tab === "library") page.innerHTML = renderTechniqueLibrary();
  } catch (error) {
    if (requestId !== searchRequestSequence) return;
    results.innerHTML = '<div class="search-no-results" role="alert">Search could not be loaded. Please try again.</div>';
    console.error("Workspace search failed:", error);
  }
}

function renderHeader() {
  const labels = {
    home: "START",
    explore: "EXPLORE",
    journal: "MY SPACE",
    learn: "LEARN & SAFETY",
    library: "METHODS",
    formulation: getLaboratory(state.activeLab)?.shortTitle.toUpperCase() || "THOUGHTS & BELIEFS",
    couples: "COUPLES PRACTICE",
    neuroscience: "NEUROSCIENCE",
    breathing: "BREATHING",
    podcast: "PODCAST",
    brain: activeEmotion().name.toUpperCase() + " · BRAIN & SKILLS",
    overview: activeEmotion().name.toUpperCase(),
    techniques: activeEmotion().name.toUpperCase() + " · METHODS",
    plan: activeEmotion().name.toUpperCase() + " · MY PLAN"
  };
  $("#breadcrumb-current").textContent = labels[state.tab] || "START";
}

async function openEmotionBrain() {
  state.tab = "brain";
  saveState();
  page.innerHTML = '<section class="workspace-loading" role="status"><span class="loading-dot"></span>Loading brain and skills…</section>';
  try {
    await ensureNeuroscience();
    const emotion = activeEmotion();
    if (!getNeuroscienceProfile(emotion.id)) throw new Error("No neuroscience profile is available for " + emotion.id + ".");
    if (state.tab !== "brain") return;
    render({ resetScroll: true });
  } catch (error) {
    if (state.tab !== "brain") return;
    page.innerHTML = '<section class="workspace-loading" role="alert"><strong>Brain & skills could not be opened.</strong><p>The research profile did not load. Your notes and emotion workspace are unchanged.</p><button type="button" class="outline-button" data-action="retry-brain">Try again</button></section>';
    toast("Brain & skills could not be loaded. Please try again.");
    console.error("Brain & skills loading failed:", error);
  }
}
function tabs() {
  return `<nav class="section-tabs" aria-label="Workspace sections">
    <button type="button" aria-pressed="${state.tab === "overview"}" class="section-tab ${state.tab === "overview" ? "selected" : ""}" data-tab="overview">Overview</button>
    <button type="button" aria-pressed="${state.tab === "techniques"}" class="section-tab ${state.tab === "techniques" ? "selected" : ""}" data-tab="techniques">Techniques</button>
    <button type="button" aria-pressed="${state.tab === "plan"}" class="section-tab ${state.tab === "plan" ? "selected" : ""}" data-tab="plan">My plan</button>
    ${state.active === "depression" ? "" : `<button type="button" aria-pressed="${state.tab === "brain"}" class="section-tab ${state.tab === "brain" ? "selected" : ""}" data-tab="brain" data-open-brain>Brain & skills</button>`}
  </nav>`;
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

function depressionSupportPanel() {
  return `<section class="depression-support-panel" aria-labelledby="depression-support-title">
    <div class="depression-support-heading">
      <div><div class="eyebrow muted">ADULT SUPPORT WORKSPACE</div><h2 id="depression-support-title">Depression support — not a diagnosis</h2></div>
      <span class="depression-scope-label">EDUCATIONAL TOOLS</span>
    </div>
    <p>This adult-focused workspace offers education and skills practice. It cannot establish whether you have depression, determine severity, or replace a clinical assessment.</p>
    <div class="depression-support-grid">
      <section><h3>When to arrange care</h3><p>Seek a qualified professional when symptoms persist, interfere with daily life, or worsen. Depression is assessed through the overall symptom pattern, duration, distress, functioning, history, and safety—not a single mood score.</p></section>
      <section class="depression-urgent"><h3>Urgent safety</h3><p>If you may act on thoughts of suicide or self-harm, cannot keep yourself safe, or someone is in immediate danger, contact local emergency services or go to the nearest emergency department now. Tell a trusted person and ask them to stay with you while help is arranged. Do not rely on this website for crisis support.</p></section>
    </div>
    <p class="depression-age-note"><strong>Under 18?</strong> These tools are written for adults. Young people should involve a trusted adult and an age-appropriate mental-health professional.</p>
    <p class="depression-assessment-note">Clinical assessment considers symptom pattern, duration, impact on daily life, history, physical health, and safety. This website does not calculate a depression score or determine severity.</p>
  </section>`;
}

function overview(e) {
  const done = e.plan.filter((_,i) => state.completed[`${e.id}:${i}`]).length;
  return `${e.id === "depression" ? depressionSupportPanel() : ""}<div class="workspace-layout"><div class="workspace-primary">
    <section class="section-heading"><div><div class="eyebrow muted">START WITH UNDERSTANDING</div><h2>What is happening?</h2></div><span class="section-index">01 / THE MODEL</span></section>
    <article class="model-card"><p class="model-copy">${esc(e.description)}</p><ol class="model-flow" style="--model-step-count:${e.model.split(" → ").length}" aria-label="${esc(e.name)} response sequence">${e.model.split(" → ").map((p,i) => `<li class="model-step"><span class="model-step-marker" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><span class="model-step-label">${esc(p.charAt(0).toUpperCase() + p.slice(1))}</span></li>`).join("")}</ol><div class="model-insight"><span class="insight-mark">i</span><p>${esc(e.why)}</p></div></article>
    <section class="section-heading tool-heading"><div><div class="eyebrow muted">PRACTICAL METHODS</div><h2>Explore tools by type</h2></div><button class="subtle-action" type="button" data-tab="techniques">View all techniques →</button></section>
    <div class="exercise-family-list exercise-family-accordion">
      ${groupExercises(e.tools).map(([family,tools]) => `<details class="exercise-family-disclosure">
        <summary><span class="exercise-family-summary"><strong>${esc(family)}</strong><small>${esc(EXERCISE_FAMILY_NOTES[family])}</small></span><span class="family-count">${tools.length} ${tools.length === 1 ? "TOOL" : "TOOLS"}</span><span class="exercise-family-disclosure-icon" aria-hidden="true">＋</span></summary>
        <div class="exercise-family-disclosure-content"><div class="tool-grid">${tools.map((tool,index) => toolCard(tool,index,family)).join("")}</div></div>
      </details>`).join("")}
    </div>
    <section class="section-heading plan-heading"><div><div class="eyebrow muted">A SMALL, STRUCTURED START</div><h2>Your practice plan</h2></div><span class="progress-label">${done} of 4 completed</span></section>
    <div class="plan-preview"><div class="progress-track"><span style="width:${done*25}%"></span></div>${e.plan.slice(0,2).map((p,i) => `<div class="plan-preview-item"><span class="plan-step-number">0${i+1}</span><div><strong>${esc(p.title)}</strong><p>${esc(p.detail)}</p></div></div>`).join("")}<button class="plan-link" type="button" data-tab="plan">Open the full plan →</button></div>
  </div><aside class="workspace-aside">
    <article class="side-panel focus-panel"><div class="panel-kicker">YOUR FOCUS</div><h3>What to practice</h3><ul class="focus-list">${e.focus.map(x => `<li><span class="focus-check">✓</span>${esc(x)}</li>`).join("")}</ul><div class="panel-divider"></div><p class="small-note">Choose one skill at a time. Repetition and reflection are more useful than doing everything at once.</p></article>
    <article class="side-panel evidence-panel"><div class="panel-kicker">EVIDENCE SNAPSHOT</div><div class="evidence-score evidence-word">${esc(e.evidence.level.toUpperCase())}<span>/ EVIDENCE</span></div><p>${esc(e.evidence.note)}</p><div class="evidence-links">${links(e.tools.flatMap(t => t.sources))}</div><button class="review-link" type="button" data-action="evidence-safety">Evidence labels & safety</button></article>
    <article class="caution-panel"><span class="caution-icon">!</span><div><strong>Important boundaries</strong><p>${esc(e.caution)}</p></div></article>
  </aside></div>`;
}

function techniques(e) {
  const groups = groupExercises(e.tools);
  return '<section class="tab-intro"><div><div class="eyebrow muted">METHOD LIBRARY</div><h2>Techniques for ' + esc(e.name.toLowerCase()) + '</h2><p>Choose a method that fits what is happening. Each row shows a short introduction and when it may help.</p></div><span class="tab-count">' + String(e.tools.length).padStart(2,"0") + ' METHODS</span></section>' +
    '<div class="exercise-family-list">' + groups.map(([family,tools]) => '<section class="exercise-family"><header class="exercise-family-heading"><div><span class="eyebrow muted">EXERCISE TYPE</span><h3>' + esc(family) + '</h3><p>' + esc(EXERCISE_FAMILY_NOTES[family]) + '</p></div><span class="family-count">' + tools.length + ' METHODS</span></header><div class="technique-list">' +
    tools.map((t,i) => '<article class="technique-row technique-row-compact"><span class="technique-index" aria-hidden="true">' + String(i+1).padStart(2,"0") + '</span><div class="technique-main"><h3>' + esc(t.title) + '</h3><p class="technique-intro">' + esc(t.description) + '</p><p class="technique-when-compact"><strong>When it may help</strong><span>' + esc(t.when) + '</span></p></div><div class="technique-side"><button type="button" class="primary-button compact" data-tool="' + esc(t.id) + '">Open exercise <span aria-hidden="true">↗</span></button></div></article>').join("") + '</div></section>').join("") + '</div>';
}
function renderTechniqueLibrary() {
  return renderTechniqueLibraryView({ state, searchQuery: $("#global-search")?.value || "", CORE_TECHNIQUES, links, esc, getTechniqueGuide });
}
function planPage(e) {
  const done = e.plan.filter((_,i) => state.completed[`${e.id}:${i}`]).length;
  return `<section class="plan-page"><div class="tab-intro"><div><div class="eyebrow muted">PROGRESSIVE PRACTICE</div><h2>A plan you can work through</h2><p>This is a flexible skills-practice sequence, not a fixed clinical treatment protocol. Repeat or adapt each step.</p></div><div class="plan-progress"><strong>${done}/4</strong><span>steps complete</span></div></div><div class="large-progress-track"><span style="width:${done*25}%"></span></div><div class="plan-steps">${e.plan.map((p,i) => { const checked = !!state.completed[`${e.id}:${i}`]; return `<article class="plan-step ${checked ? "completed" : ""}"><button type="button" class="step-check ${checked ? "checked" : ""}" data-plan="${i}" aria-label="${checked ? "Mark as not complete" : "Mark as complete"}">${checked ? "✓" : ""}</button><div class="step-content"><div class="step-meta">STEP 0${i+1}</div><h3>${esc(p.title)}</h3><p>${esc(p.detail)}</p></div><span class="step-state">${checked ? "COMPLETED" : "UP NEXT"}</span></article>`; }).join("")}</div><div class="plan-note"><span>↗</span><p>Progress is saved only in this browser. Completion is a personal reminder, not a clinical measure of recovery.</p></div></section>`;
}
function renderPsychologicalToolsPanel() {
  return renderPsychologicalToolsView({ state, esc, formatDate, calculateCalibration, calculateSymptomNetwork, EMOTION_INDEX });
}
function createLocalId() {
  return window.crypto && typeof window.crypto.randomUUID === "function" ? window.crypto.randomUUID() : "local-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
}
function startWorryReview() {
  if (worryReviewInterval) window.clearInterval(worryReviewInterval);
  const duration = 15 * 60;
  const startedAt = Date.now();
  const update = () => {
    const remaining = Math.max(0, duration - Math.floor((Date.now() - startedAt) / 1000));
    const output = $("#worry-review-countdown");
    if (output) output.textContent = Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0") + " remaining";
    if (remaining <= 0) {
      window.clearInterval(worryReviewInterval);
      worryReviewInterval = 0;
      if (output) output.textContent = "Review window complete";
      toast("Your 15-minute review window is complete.");
    }
  };
  update();
  worryReviewInterval = window.setInterval(update, 1000);
}
function stopQuickResetTimer() {
  if (quickResetInterval) window.clearInterval(quickResetInterval);
  quickResetInterval = 0;
}
function quickResetPresetLabel(id) {
  const labels = {
    "longer-exhale": "Gentle longer exhale · 4 seconds in / 6 seconds out",
    "slow-even": "Even pace · inhale and exhale at a comfortable, similar length",
    box: "Box pattern · equal phases, with optional holds",
    "four-seven-eight": "4–7–8 pattern · use only if comfortable"
  };
  return labels[id] || "Gentle, comfortable breathing";
}
function renderQuickResetStep() {
  stopQuickResetTimer();
  const setup = state.calmSetup || {};
  const defaultCues = ["Feel both feet supported by the floor.", "Name three things you can see around you.", "Notice one sound, without needing to change it."];
  const savedCues = (setup.groundingCues || []).filter(Boolean);
  const shownCues = (savedCues.length ? savedCues : defaultCues).slice(0, 3);
  const anchor = setup.valuesAnchor || "Choose one response that reflects what matters to you.";
  const delay = [2, 5, 10].includes(Number(setup.delayMinutes)) ? Number(setup.delayMinutes) : 5;
  const names = ["Breathe", "Anchor cues", "Short timer"];
  let body = "";
  if (quickResetStep === 0) {
    body = '<div class="quick-reset-step"><span class="quick-reset-step-number">1</span><div><h3>Breathe</h3><p>' + esc(quickResetPresetLabel(setup.presetId || "longer-exhale")) + '</p><p class="quick-reset-muted">Let the breath stay comfortable. You can use the full breathing space when that is more useful.</p><button type="button" class="text-action" data-quick-open-breathing>Open breathing space ↗</button></div></div>';
  } else if (quickResetStep === 1) {
    body = '<div class="quick-reset-step"><span class="quick-reset-step-number">2</span><div><h3>Anchor cues</h3><ul>' + shownCues.map(cue => '<li>' + esc(cue) + '</li>').join("") + '</ul><blockquote>' + esc(anchor) + '</blockquote></div></div>';
  } else {
    body = '<div class="quick-reset-step"><span class="quick-reset-step-number">3</span><div><h3>Short timer</h3><p>Take a brief pause before returning to the next task. No action is required while the timer runs.</p><div class="quick-reset-timer"><strong id="quick-reset-countdown">' + delay + ':00</strong><span>' + delay + ' minute pause</span></div><button type="button" class="outline-button" data-quick-start-timer data-seconds="' + (delay * 60) + '">Start timer</button></div></div>';
  }
  const progress = names.map((name, index) => '<span class="' + (index === quickResetStep ? "active" : index < quickResetStep ? "done" : "") + '">' + (index + 1) + ". " + name + "</span>").join("");
  dialogContent.innerHTML = '<div class="dialog-head quick-reset-head"><div><div class="eyebrow muted">A SHORT, PREPARED SEQUENCE</div><h2 id="dialog-title">Quick reset</h2><p>Move through the steps at your own pace. You can stop at any point.</p></div><button type="button" class="icon-button dialog-close" data-action="close-dialog" aria-label="Close quick reset">×</button></div><div class="quick-reset-progress" aria-label="Step ' + (quickResetStep + 1) + ' of 3">' + progress + '</div>' + body + '<div class="dialog-actions quick-reset-actions"><button type="button" class="outline-button" data-quick-back ' + (quickResetStep === 0 ? "disabled" : "") + '>Back</button><button type="button" class="primary-button" data-quick-next>' + (quickResetStep === 2 ? "Finish" : "Continue") + '</button></div><p class="quick-reset-local-note">Uses the calm-state setup saved in this browser. Default cues are shown when no setup has been saved.</p>';
}
function openQuickReset() {
  quickResetStep = 0;
  renderQuickResetStep();
  showDialogWithFocus();
}
function startQuickResetTimer(button) {
  stopQuickResetTimer();
  const total = Math.max(60, Math.min(600, Number(button.dataset.seconds) || 300));
  const started = Date.now();
  const update = () => {
    const remaining = Math.max(0, total - Math.floor((Date.now() - started) / 1000));
    const output = $("#quick-reset-countdown");
    if (output) output.textContent = Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0");
    if (remaining <= 0) {
      stopQuickResetTimer();
      if (output) output.textContent = "Complete";
      toast("Your pause timer is complete.");
    }
  };
  update();
  quickResetInterval = window.setInterval(update, 250);
}
function buildSessionBrief(days) {
  const cutoff = Date.now() - days * 86400000;
  const recent = value => {
    const time = new Date(value).getTime();
    return Number.isFinite(time) && time >= cutoff;
  };
  const checkins = state.checkins.filter(item => recent(item.createdAt)).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const entries = state.entries.filter(item => recent(item.createdAt));
  const trials = (state.predictionTrials || []).filter(item => recent(item.createdAt) || (item.resolvedAt && recent(item.resolvedAt)));
  const calibration = calculateCalibration(trials);
  const average = checkins.length ? checkins.reduce((sum, item) => sum + Number(item.level || 0), 0) / checkins.length : null;
  const midpoint = checkins.length ? Math.ceil(checkins.length / 2) : 0;
  const firstHalf = midpoint ? checkins.slice(0, midpoint) : [];
  const secondHalf = checkins.slice(midpoint);
  const mean = rows => rows.length ? rows.reduce((sum, item) => sum + Number(item.level || 0), 0) / rows.length : null;
  const firstAverage = mean(firstHalf), secondAverage = mean(secondHalf);
  const emotionCounts = {};
  for (const entry of entries) {
    if (entry.emotionId && entry.emotionId !== "formulation" && entry.emotionId !== "couples") emotionCounts[entry.emotionId] = (emotionCounts[entry.emotionId] || 0) + 1;
  }
  const emotionSummary = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, count]) => {
    const emotion = EMOTION_INDEX.find(item => item.id === id);
    return (emotion ? emotion.name : id) + " (" + count + ")";
  });
  const orderedEmotionEntries = [...entries].filter(item => item.emotionId && item.emotionId !== "formulation" && item.emotionId !== "couples").sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const emotionMidpoint = Math.ceil(orderedEmotionEntries.length / 2);
  const emotionFirstHalf = orderedEmotionEntries.slice(0, emotionMidpoint);
  const emotionSecondHalf = orderedEmotionEntries.slice(emotionMidpoint);
  const emotionTrend = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => {
    const name = EMOTION_INDEX.find(item => item.id === id)?.name || id;
    const first = emotionFirstHalf.filter(item => item.emotionId === id).length;
    const second = emotionSecondHalf.filter(item => item.emotionId === id).length;
    return name + ": " + first + " → " + second + " notes (first / second half)";
  });
  const openLabs = PSYCHOLOGICAL_LABS.filter(lab => state.labDrafts[lab.id] && state.labDrafts[lab.id].updatedAt && !state.labDrafts[lab.id].completed).map(lab => {
    const values = state.labDrafts[lab.id].values || {};
    const rules = ["implicitRule", "intermediateRule", "candidateBelief", "flexibleBelief", "automaticThought"].map(key => values[key]).filter(value => String(value || "").trim());
    return { title: lab.shortTitle, rules };
  });
  let calibrationText = "No resolved prediction trials in this period.";
  if (calibration.resolvedCount) {
    calibrationText = calibration.resolvedCount + " resolved predictions; predicted rate " + Math.round(calibration.predictedRate * 100) + "%; actual rate " + Math.round(calibration.actualRate * 100) + "%; prediction bias " + (calibration.biasIndex >= 0 ? "+" : "") + Math.round(calibration.biasIndex * 100) + " percentage points" + (calibration.brierScore === null ? "; Brier-style score available after three outcomes" : "; Brier-style score " + calibration.brierScore.toFixed(3));
  }
  const generated = new Date().toLocaleDateString();
  return '<section id="clinician-brief-print" class="clinician-brief-print" aria-labelledby="clinician-brief-title">' +
    '<header class="brief-print-header"><div><span class="eyebrow muted">PERSONAL SUMMARY · ' + days + ' DAYS</span><h1 id="clinician-brief-title">Session preparation brief</h1><p>Generated ' + esc(generated) + '. This is a self-reported summary, not a clinical assessment.</p></div><button type="button" class="outline-button" data-action="close-brief">Close brief</button></header>' +
    '<section class="brief-print-section"><h2>Check-ins</h2><p>' + checkins.length + ' check-ins recorded. Average manageability: ' + (average === null ? "No data" : average.toFixed(1) + " / 10") + '.' + (firstAverage !== null && secondAverage !== null ? " First-half average " + firstAverage.toFixed(1) + "; second-half average " + secondAverage.toFixed(1) + "." : "") + '</p></section>' +
    '<section class="brief-print-section"><h2>Emotion-related notes & trends</h2><p>' + (emotionSummary.length ? emotionSummary.map(esc).join(" · ") : "No emotion-related exercise notes in this period.") + '</p>' + (emotionTrend.length ? '<ul>' + emotionTrend.map(item => '<li>' + esc(item) + '</li>').join("") + '</ul>' : "") + '</section>' +
    '<section class="brief-print-section"><h2>Prediction review</h2><p>' + esc(calibrationText) + '</p></section>' +
    '<section class="brief-print-section"><h2>Open reflections and working rules</h2>' + (openLabs.length ? openLabs.map(lab => '<article><h3>' + esc(lab.title) + '</h3><ul>' + (lab.rules.length ? lab.rules.map(rule => '<li>' + esc(rule) + '</li>').join("") : "<li>No protective rule or working note recorded.</li>") + '</ul></article>').join("") : "<p>No open laboratory drafts in this period.</p>") + '</section>' +
    '<section class="brief-print-section"><h2>Notes and questions for the session</h2><textarea id="brief-notes" class="brief-notes" rows="7" maxlength="10000" placeholder="What would be useful to discuss? What questions do you want to ask?">' + esc(state.sessionBriefNotes || "") + '</textarea></section>' +
    '<footer class="brief-print-footer">Prepared locally in this browser. Review the details before sharing. This brief may contain private information and is not encrypted.</footer>' +
    '<div class="brief-print-actions"><button type="button" class="primary-button" data-action="print-brief">Print / save as PDF</button><button type="button" class="outline-button" data-action="close-brief">Close</button></div>' +
    '</section>';
}
function prepareSessionBrief() {
  const days = Number($("#brief-period") && $("#brief-period").value) === 30 ? 30 : 14;
  const previous = $("#clinician-brief-print");
  if (previous) previous.remove();
  page.insertAdjacentHTML("beforeend", buildSessionBrief(days));
  $("#clinician-brief-print")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
async function handlePsychForm(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const now = new Date().toISOString();
  const kind = form.dataset.psychForm;
  if (kind === "calm-setup") {
    state.calmSetup = {
      presetId: ["slow-even", "longer-exhale", "box", "four-seven-eight"].includes(data.presetId) ? data.presetId : "longer-exhale",
      groundingCues: [data.cue1, data.cue2, data.cue3].map(value => String(value || "").trim().slice(0, 120)).filter(Boolean).slice(0, 3),
      valuesAnchor: String(data.valuesAnchor || "").trim().slice(0, 240),
      delayMinutes: [2, 5, 10].includes(Number(data.delayMinutes)) ? Number(data.delayMinutes) : 5
    };
    if (saveState()) { render(); toast("Calm-state setup saved in this browser."); }
    return;
  }
  if (kind === "prediction-create") {
    if (!String(data.situation || "").trim() || !String(data.fearedOutcome || "").trim()) return;
    state.predictionTrials.unshift({
      id: createLocalId(), createdAt: now, situation: String(data.situation).trim().slice(0, 600),
      fearedOutcome: String(data.fearedOutcome).trim().slice(0, 600),
      predictedProbability: Math.max(0, Math.min(100, Number(data.predictedProbability) || 0)),
      expectedSeverity: Math.max(0, Math.min(10, Number(data.expectedSeverity) || 0)),
      actualOutcome: null, actualSeverity: null, takeaway: "", resolvedAt: null
    });
    state.predictionTrials = state.predictionTrials.slice(0, 200);
    if (saveState()) { render(); toast("Prediction saved."); }
    return;
  }
  if (kind === "prediction-resolve") {
    const trial = state.predictionTrials.find(item => item.id === data.trialId);
    if (!trial || !["yes", "no", "partial"].includes(data.actualOutcome)) return;
    trial.actualOutcome = data.actualOutcome;
    trial.actualSeverity = Math.max(0, Math.min(10, Number(data.actualSeverity) || 0));
    trial.takeaway = String(data.takeaway || "").trim().slice(0, 1200);
    trial.resolvedAt = now;
    if (saveState()) { render(); toast("Outcome saved."); }
    return;
  }
  if (kind === "worry-add") {
    const value = String(data.text || "").trim();
    if (!value) return;
    state.worryItems.unshift({ id: createLocalId(), text: value.slice(0, 1200), createdAt: now, reviewed: false });
    state.worryItems = state.worryItems.slice(0, 100);
    if (/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(data.reviewTime || "")) state.worryReviewTime = data.reviewTime;
    if (saveState()) { render(); toast("Added to your planned review window."); }
    return;
  }
  if (kind === "distancing-save") {
    const ratings = {
      now: Number(data.now), friend: Number(data.friend), future10d: Number(data.future10d),
      future10m: Number(data.future10m), future10y: Number(data.future10y)
    };
    state.distancingSessions.unshift({
      id: createLocalId(), createdAt: now, ...ratings,
      reflections: {
        now: String(data.reflectionNow || "").slice(0, 600), friend: String(data.reflectionFriend || "").slice(0, 600),
        future10d: String(data.reflection10d || "").slice(0, 600), future10m: String(data.reflection10m || "").slice(0, 600),
        future10y: String(data.reflection10y || "").slice(0, 600)
      }
    });
    state.distancingSessions = state.distancingSessions.slice(0, 100);
    if (saveState()) { render(); toast("Perspective comparison saved."); }
    return;
  }
  if (kind === "pbt-router") {
    try {
      await ensureLibrary();
      const route = routePBT(data);
      const host = $("#pbt-recommendations");
      if (host) host.innerHTML = renderPbtRecommendations(route, CORE_TECHNIQUES, esc);
    } catch (error) {
      const host = $("#pbt-recommendations");
      if (host) host.textContent = "The technique list could not be loaded. Try again when the connection is available.";
    }
  }
}
function trackAutomaticThoughtEdit(field) {
  const target = field.dataset.labField === "automaticThought" || (field.name === "automaticThought" && field.closest('form[data-form="worksheet"]'));
  if (!target) return;
  const form = field.closest("form");
  const labContainer = field.closest("[data-lab-id]");
  const key = labContainer ? "lab:" + labContainer.dataset.labId : (form && form.dataset.draftKey) || "thought-draft";
  const now = Date.now();
  const times = (automaticThoughtEdits.get(key) || []).filter(time => now - time < 90000);
  times.push(now);
  automaticThoughtEdits.set(key, times);
  if (times.length < 8 || dismissedAnalysisNudges.has(key)) return;
  const container = field.closest(".lab-field, .form-field") || field.parentElement;
  if (!container || container.nextElementSibling?.classList.contains("analysis-nudge")) return;
  const nudge = document.createElement("p");
  nudge.className = "analysis-nudge";
  nudge.dataset.nudgeKey = key;
  nudge.textContent = "A brief pause may be useful. Your current wording is saved; you can return to it later. ";
  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.dataset.dismissAnalysisNudge = "";
  dismiss.textContent = "Dismiss";
  nudge.append(dismiss);
  container.after(nudge);
}
function updateDistancingDisplay(form) {
  const values = {};
  ["now", "friend", "future10d", "future10m", "future10y"].forEach(key => {
    const input = form.elements.namedItem(key);
    values[key] = Number(input && input.value) || 0;
    const output = form.querySelector('[data-distancing-output="' + key + '"]');
    if (output) output.textContent = values[key] + " / 10";
  });
  const delta = calculateDistancingDelta(values);
  const host = form.querySelector("#distancing-delta");
  if (host) {
    const labels = { friend: "Close friend", future10d: "10 days", future10m: "10 months", future10y: "10 years" };
    host.textContent = Object.entries(delta.deltas).map(([key, value]) => labels[key] + ": " + (value > 0 ? "+" : "") + value + " points").join(" · ");
  }
}


function journalPage() {
  return renderJournalPage({ state, EMOTION_INDEX, esc, formatDate, renderCaseFilePanel, renderPsychologicalTools: renderPsychologicalToolsPanel });
}
function homePage() {
  const hasExerciseDraft = Object.values(state.drafts || {}).some(draft =>
    draft && Object.values(draft.values || {}).some(value => String(value ?? "").trim())
  );
  const hasUnfinishedLab = PSYCHOLOGICAL_LABS.some(lab => {
    const draft = state.labDrafts?.[lab.id];
    return draft && draft.completed !== true &&
      (Boolean(draft.updatedAt) || Object.values(draft.values || {}).some(value => String(value ?? "").trim()));
  });
  const showContinue = hasExerciseDraft || hasUnfinishedLab;

  return `<section class="start-hero">
    <h1>A quiet place to sort through <span>what you're feeling.</span></h1>
    <p>Choose one small, practical step. You do not need a psychology background or the perfect words to begin.</p>
    <div class="start-hero-actions">
      <button class="primary-button" type="button" data-start-scroll>Help me choose a starting step <span aria-hidden="true">→</span></button>
      <button class="home-text-button" type="button" data-start-intent="calm">Start a breathing pause</button>
    </div>
    <p class="start-micro-note">Optional starting suggestions, not a diagnosis or treatment plan. You can change direction or browse everything at any time.</p>
  </section>
  ${showContinue ? `<section class="start-resume-banner">
    <div><strong>Continue where you left off</strong><p>Your unfinished reflections are saved in this browser.</p></div>
    <button class="outline-button" type="button" data-tab="journal">Open My space <span aria-hidden="true">↗</span></button>
  </section>` : ""}
  <section class="start-intentions-section" id="start-intentions">
    <div class="home-section-heading">
      <div><div class="eyebrow muted">START HERE</div><h2>What would help right now?</h2><p>Choose the option that feels closest. It does not need to fit perfectly.</p></div>
    </div>
    <div class="start-intentions-grid">
      <button type="button" class="start-intention-card" data-start-intent="calm">
        <span class="start-intention-number">01</span><strong>I'd like a calm moment</strong><small>Open a gentle, guided breathing practice.</small><span class="start-intention-arrow" aria-hidden="true">↗</span>
      </button>
      <button type="button" class="start-intention-card" data-start-intent="overthinking">
        <span class="start-intention-number">02</span><strong>I'm stuck in worry or overthinking</strong><small>Explore ways to work with repetitive thinking.</small><span class="start-intention-arrow" aria-hidden="true">↗</span>
      </button>
      <button type="button" class="start-intention-card" data-start-intent="feeling">
        <span class="start-intention-number">03</span><strong>I want to understand a strong feeling</strong><small>Browse everyday emotions and find a relevant workspace.</small><span class="start-intention-arrow" aria-hidden="true">↗</span>
      </button>
      <button type="button" class="start-intention-card" data-start-intent="pattern">
        <span class="start-intention-number">04</span><strong>I keep running into the same pattern</strong><small>Explore recurring patterns without starting with clinical terminology.</small><span class="start-intention-arrow" aria-hidden="true">↗</span>
      </button>
      <button type="button" class="start-intention-card" data-start-intent="unsure">
        <span class="start-intention-number">05</span><strong>I'm not sure where to start</strong><small>Take a short check-in to name what is present today.</small><span class="start-intention-arrow" aria-hidden="true">↗</span>
      </button>
    </div>
  </section>
  <section class="start-doorways">
    <button type="button" class="start-doorway-card" data-tab="explore"><span class="eyebrow muted">BROWSE</span><strong>Explore all topics and methods</strong><small>Find emotions, recurring patterns, specialist topics and practical approaches.</small><span aria-hidden="true">↗</span></button>
    <button type="button" class="start-doorway-card" data-tab="journal"><span class="eyebrow muted">YOUR NOTES</span><strong>Daily check-in and journal</strong><small>Return to saved reflections, unfinished drafts and your personal notes.</small><span aria-hidden="true">↗</span></button>
  </section>
  <section class="home-disclaimer"><span class="disclaimer-mark">i</span><div><strong>A skills workspace, not a diagnosis.</strong><p>Self-guided exercises can support reflection and practice, but cannot assess risk, diagnose a condition, or replace personalized care. Some methods are intended to be used with a trained practitioner.</p><button type="button" data-action="evidence-safety">Evidence & safety guide</button></div></section>`;
}

function topicCards(items, specialist = false) {
  const className = specialist ? "focus-card" : "emotion-card";
  return items.map(emotion => specialist
    ? `<button type="button" class="${className}" data-emotion="${emotion.id}"><span class="focus-card-code">${emotion.initials}</span><strong>${esc(emotion.name)}</strong><small>${esc(emotion.evidence?.label || "Explore this topic")}</small><span class="card-arrow">↗</span></button>`
    : `<button type="button" class="${className}" data-emotion="${emotion.id}"><span class="emotion-card-initial">${emotion.initials}</span><span class="emotion-card-copy"><strong>${esc(emotion.name)}</strong><small>${esc(emotion.subtitle)}</small></span><span class="emotion-card-arrow">↗</span></button>`
  ).join("");
}

function explorePage() {
  const emotions = EMOTION_INDEX.filter(item => item.group === "Emotions");
  const patterns = EMOTION_INDEX.filter(item => item.group === "Patterns");
  const focused = EMOTION_INDEX.filter(item => item.group === "Focused care");
  return `<section class="explore-page">
    <header class="explore-intro">
      <div class="eyebrow muted">EXPLORE</div>
      <h1>Find a topic that feels relevant.</h1>
      <p>Start with an experience or pattern you recognise. You do not need to know its clinical name.</p>
    </header>
    <section class="explore-topic-section" id="explore-emotions">
      <div class="home-section-heading"><div><div class="eyebrow muted">EVERYDAY EXPERIENCES</div><h2>Emotions</h2><p>Understand what you feel and explore practical ways to respond.</p></div></div>
      <div class="emotion-card-grid explore-topic-grid">${topicCards(emotions)}</div>
    </section>
    <section class="explore-topic-section" id="explore-patterns">
      <div class="home-section-heading"><div><div class="eyebrow muted">RECURRING EXPERIENCES</div><h2>Patterns</h2><p>Work with ways of thinking, relating or responding that seem to repeat.</p></div></div>
      <div class="emotion-card-grid explore-topic-grid">${topicCards(patterns)}</div>
    </section>
    <details class="see-more-block explore-disclosure">
      <summary><span><strong>Explore specialist care topics</strong><small>Condition-focused workspaces with additional clinical boundaries</small></span><span class="explore-disclosure-count">${focused.length} topics</span></summary>
      <p class="explore-boundary-note">These pages explain relevant skills and information. They do not diagnose a condition or replace assessment and care from a qualified professional. Some methods require clinician guidance.</p>
      <div class="focus-card-grid explore-focused-grid">${topicCards(focused, true)}</div>
    </details>
    <section class="explore-deeper-section">
      <div class="home-section-heading"><div><div class="eyebrow muted">GO FURTHER</div><h2>More ways to explore</h2><p>Open a guided workspace, browse therapeutic methods, or explore shared practice.</p></div></div>
      <div class="explore-deeper-grid">
        <button type="button" class="explore-doorway-card" data-tab="formulation"><strong>Thoughts, beliefs & schemas</strong><small>Explore structured reflection and the connected psychological laboratories.</small><span aria-hidden="true">↗</span></button>
        <button type="button" class="explore-doorway-card" data-tab="library"><strong>Therapeutic method library</strong><small>Browse approaches and techniques with evidence context and limitations.</small><span aria-hidden="true">↗</span></button>
        <button type="button" class="explore-doorway-card" data-tab="couples"><strong>Couples practice</strong><small>Explore communication and shared problem-solving tools with clear safety boundaries.</small><span aria-hidden="true">↗</span></button>
        <button type="button" class="explore-doorway-card" data-journal-anchor="pbt-router-card"><strong>Help me choose a process</strong><small>Answer a few prompts to explore a relevant therapeutic approach.</small><span aria-hidden="true">↗</span></button>
      </div>
    </section>
  </section>`;
}

function learnPage() {
  return `<section class="learn-page">
    <header class="explore-intro">
      <div class="eyebrow muted">LEARN & SAFETY</div>
      <h1>Understand the ideas behind the tools.</h1>
      <p>Explore the evidence, learn about emotional processes, and understand how your notes are handled.</p>
    </header>
    <div class="learn-grid">
      <article class="learn-card">
        <span class="learn-card-icon" aria-hidden="true">◉</span><h2>Neuroscience & emotions</h2>
        <p>Explore the brain and body systems involved in emotional experiences, with careful distinctions between research findings and individual diagnosis.</p>
        <button type="button" class="outline-button" data-tab="neuroscience">Explore neuroscience ↗</button>
      </article>
      <article class="learn-card">
        <span class="learn-card-icon" aria-hidden="true">ⓘ</span><h2>Evidence & safety</h2>
        <p>Understand evidence labels, the limits of self-guided exercises, and when professional support may be important.</p>
        <button type="button" class="outline-button" data-action="evidence-safety">Read the guide ↗</button>
      </article>
      <article class="learn-card">
        <span class="learn-card-icon" aria-hidden="true">▤</span><h2>Your notes stay in this browser</h2>
        <p>Reflections and drafts are stored locally on this device. Local storage is not encrypted, and another person using the same browser profile may be able to read them.</p>
        <button type="button" class="outline-button" data-action="privacy">Understand privacy ↗</button>
      </article>
    </div>
  </section>`;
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
    <div class="home-section-heading"><div><div class="eyebrow muted">WORK WITH A RECURRING PATTERN</div><h2>Understand what keeps happening</h2><p>Go beyond an emotion label. Map an episode, examine an interpretation, or explore a theme that appears across situations.</p></div><span>FOUR CONNECTED LABS</span></div>
    <div class="lab-hub-grid home-lab-grid">${PSYCHOLOGICAL_LABS.map(lab => renderLabCard(lab, true)).join("")}</div>
    ${saved.length ? `<div class="home-continue-row"><div><strong>Continue your case file</strong><p>Your latest work is saved in this browser.</p></div><button class="outline-button" type="button" data-lab-open="${saved[0].id}">Continue ${esc(saved[0].shortTitle)} ↗</button></div>` : ""}
  </section>`;
}
function renderCaseFilePanel() {
  const saved = PSYCHOLOGICAL_LABS.filter(lab => state.labDrafts[lab.id]?.updatedAt).sort((a,b) => (state.labDrafts[b.id].updatedAt || "").localeCompare(state.labDrafts[a.id].updatedAt || ""));
  return `<section class="case-file-panel">
    <div class="case-file-heading"><div><span class="eyebrow muted">PRIVATE WORKSPACE</span><h3>Your psychological case file</h3><p>These are your saved reflections and working hypotheses—not diagnoses or clinical scores.</p></div><span class="case-file-count">${saved.length} / ${PSYCHOLOGICAL_LABS.length} LABS USED</span></div>
    ${saved.length ? `<div class="case-file-list">${saved.map(lab => `<article class="case-file-item"><div><strong>${esc(lab.shortTitle)}</strong><span>${esc(labProgressLabel(lab))} · ${formatDate(state.labDrafts[lab.id].updatedAt)}</span></div><button type="button" class="text-action" data-lab-open="${lab.id}">Continue ↗</button></article>`).join("")}</div>` : `<div class="case-file-empty"><p>Your guided laboratories will appear here as you save work.</p><button type="button" class="outline-button" data-tab="formulation">Explore the laboratories ↗</button></div>`}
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
  return keys.map(key => String(values[key] || "").trim()).filter(Boolean).join(" · ") || "Not started";
}
function renderLabLiveMap(lab, draft) {
  const stepIndex = Math.max(0, Math.min(lab.steps.length - 1, draft.step || 0));
  const nodes = lab.steps.map((step,index) => {
    const keys = step.fields.map(field => field.id);
    const hasContent = keys.some(key => String(draft.values[key] || "").trim());
    const status = index < stepIndex ? "visited" : index === stepIndex ? "active" : "";
    const marker = index < stepIndex ? "✓" : String(index + 1).padStart(2,"0");
    const summary = labMapText(draft.values,keys);
    return `<button type="button" class="lab-flow-node ${status} ${hasContent ? "has-content" : ""}" data-lab-step="${index}" ${index > stepIndex ? "disabled" : ""} aria-current="${index === stepIndex ? "step" : "false"}" aria-label="Step ${index + 1}: ${esc(step.title)}">
      <span class="lab-flow-track" aria-hidden="true"></span>
      <span class="lab-flow-marker" aria-hidden="true">${marker}</span>
      <span class="lab-flow-copy">
        <strong>${esc(step.title)}</strong>
        <small data-lab-map-value="${esc(keys.join("|"))}">${esc(summary)}</small>
      </span>
    </button>`;
  }).join("");
  return `<nav class="lab-live-map-panel lab-flow-path-panel" aria-label="Exercise pathway">
    <div class="lab-flow-heading">
      <div><span class="eyebrow muted">YOUR PRACTICE PATH</span><h2>Follow the sequence</h2></div>
      <span class="lab-flow-count">${stepIndex + 1} of ${lab.steps.length}</span>
    </div>
    <div class="lab-live-map-nodes lab-flow-trackway" style="--lab-flow-count:${lab.steps.length}">${nodes}</div>
    <p class="lab-flow-foot">Choose an earlier point to revisit it. Your notes update as you write.</p>
  </nav>`;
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
  const related = lab.related.map(item => `<article class="lab-related-item"><div><strong>${esc(item.label)}</strong><p>${esc(item.reason)}</p></div><button type="button" class="outline-button" data-lab-open="${item.id}">Open ↗</button></article>`).join("");
  const progress = Math.round(((stepIndex + 1) / lab.steps.length) * 100);
  return `<section class="lab-workspace">
    <div class="lab-workspace-top"><button type="button" class="lab-back-link" data-lab-back>← All laboratories</button><div class="lab-save-state" aria-live="polite"><span class="privacy-dot"></span><span class="lab-save-status">Saved locally in this browser</span></div><button type="button" class="lab-reset-link" data-lab-reset>Reset this draft</button></div>
    <header class="lab-workspace-hero"><div class="eyebrow"><span class="eyebrow-dot"></span>LABORATORY ${lab.number} / GUIDED REFLECTION</div><h1>${esc(lab.title)}<span class="title-period">.</span></h1><p>${esc(lab.description)}</p><div class="lab-purpose-note"><strong>Purpose</strong><span>${esc(lab.purpose)}</span></div></header>
    ${renderLabLiveMap(lab,draft)}
    <div class="lab-workspace-grid">
      <section class="lab-stage-panel lab-stage-panel-flow" aria-labelledby="lab-stage-title">
        <div class="lab-stage-header">
          <div><span class="lab-stage-kicker">STEP ${String(stepIndex + 1).padStart(2,"0")} / ${String(lab.steps.length).padStart(2,"0")}</span><h2 id="lab-stage-title">${esc(step.title)}</h2></div>
          <span class="lab-stage-count">${stepIndex + 1} / ${lab.steps.length}</span>
        </div>
        <p class="lab-stage-intro">${esc(step.intro)}</p>
        <p class="lab-stage-guidance">Use your own words. Leave any prompt blank when it does not fit. Your notes save automatically on this device.</p>
        <div class="lab-fields">${step.fields.map(field => renderLabField(lab,field,draft.values)).join("")}</div>
        <div class="lab-navigation"><button type="button" class="outline-button" data-lab-prev ${stepIndex === 0 ? "disabled" : ""}>← Previous</button><div><span class="lab-save-status-inline">${progress}% viewed · not a measure of change</span>${stepIndex < lab.steps.length - 1 ? `<button type="button" class="primary-button" data-lab-next>Continue →</button>` : `<button type="button" class="primary-button" data-lab-complete>Save to case file ✓</button>`}</div></div>
        ${draft.completed ? '<div class="lab-complete-note" role="status"><strong>Saved to your case file.</strong><span>This records your reflection; it does not measure recovery or establish a diagnosis.</span></div>' : ""}
      </section>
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
  return `<section class="lab-hub-section"><div class="section-heading"><div><div class="eyebrow muted">FOUR CONNECTED LABORATORIES</div><h2>Choose the kind of work you need</h2><p>Each laboratory has a guided sequence. Your notes are carried between related tools and remain in this browser.</p></div><span class="section-index">PRACTICE</span></div><div class="lab-hub-grid">${PSYCHOLOGICAL_LABS.map(lab => renderLabCard(lab)).join("")}</div></section>`;
}

function renderFormulationHub() {
  return renderFormulationHubView({ state, FORMULATION_SECTIONS, FORMULATION_TOOLS, THOUGHT_SPOTTING_GUIDE, groupExercises, EXERCISE_FAMILY_NOTES, renderLabHubCards, renderLaboratoryWorkspace, toolCard, esc, links });
}
function renderNeuroscienceHub() {
  return renderNeuroscienceHubView({ state, EMOTIONS, NEUROSCIENCE_PROFILES, NEURAL_NETWORKS, NEUROSCIENCE_SOURCES, getNeuralNetwork, esc, links });
}
function renderEmotionNeuroscience(emotion) {
  return renderEmotionNeuroscienceView(emotion, { state, EMOTIONS, NEUROSCIENCE_PROFILES, NEUROSCIENCE_SOURCES, getNeuroscienceProfile, getNeuralNetwork, esc, links });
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
  if (state.tab !== "podcast") unmountPodcastPlayer();
  if (pendingModules) {
    page.innerHTML = '<section class="workspace-loading" role="status" aria-live="polite"><span class="loading-dot"></span>Loading this workspace…</section>';
    pendingModules.then(() => {
      if (revision === renderRevision) render();
    }).catch(() => {
      if (revision !== renderRevision) return;
      page.innerHTML = '<section class="workspace-loading" role="alert"><strong>This workspace could not be loaded.</strong><p>Check your connection and select the workspace again, then retry.</p><button type="button" class="outline-button" data-action="retry-workspace">Try again</button></section>';
      toast("The workspace could not be loaded. Please try again.");
    });
    return;
  }
  try {
    let markup = "";
    if (state.tab === "home") markup = homePage();
    else if (state.tab === "explore") markup = explorePage();
    else if (state.tab === "learn") markup = learnPage();
    else if (state.tab === "journal") markup = journalPage();
    else if (state.tab === "library") markup = renderTechniqueLibrary();
    else if (state.tab === "formulation") markup = renderFormulationHub();
    else if (state.tab === "couples") markup = renderCouplesPage();
    else if (state.tab === "neuroscience") markup = renderNeuroscienceHub();
    else if (state.tab === "breathing") markup = renderBreathingPage();
    else if (state.tab === "podcast") markup = renderPodcastPage();
    else {
      const emotion = activeEmotion();
      markup = hero(emotion) + tabs() + (state.tab === "techniques" ? techniques(emotion) : state.tab === "plan" ? planPage(emotion) : state.tab === "brain" ? renderEmotionNeuroscience(emotion) : overview(emotion));
    }
    page.innerHTML = markup;
    if (state.tab === "podcast") mountPodcastPlayer(page);
    if (state.tab === "breathing") {
      mountBreathingExperience(page);
      if (pendingQuickPresetId) { applyBreathingPreset(pendingQuickPresetId); pendingQuickPresetId = null; }
    }
  } catch (error) {
    if (state.tab === "breathing") unmountBreathingExperience();
    if (state.tab === "podcast") unmountPodcastPlayer();
    page.innerHTML = '<section class="workspace-loading" role="alert"><strong>This workspace could not be rendered.</strong><p>A view encountered an error. Your saved work has not been deleted. Retry the workspace or return to the overview.</p><button type="button" class="outline-button" data-action="retry-workspace">Try again</button></section>';
    toast("The workspace could not be rendered. Your saved data is unchanged.");
    console.error("Workspace render failed:", error);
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
  const fields = schema.fields.map(([key,label]) => {
    const coupleClass = !isCouples ? "" : key.startsWith("joint_") ? " couple-shared-field" : key.startsWith("a_") ? " couple-partner-a" : key.startsWith("b_") ? " couple-partner-b" : "";
    const placeholder = isCouples ? "Write your own response first; share only what feels comfortable..." : "A few words are enough. You can leave this blank...";
    const savedValue = savedDraft?.values?.[key] || "";
    return `<label class="practice-field${coupleClass}">
      <span class="practice-field-label">${esc(label)}</span>
      <textarea name="${esc(key)}" rows="3" aria-label="${esc(label)}" placeholder="${esc(placeholder)}">${esc(savedValue)}</textarea>
    </label>`;
  }).join("");
  const safetyNotice = isCouples
    ? `<aside class="practice-safety" role="note"><strong>Safety and consent come first</strong><p>Only use joint exercises when both people can speak freely, disagree, and stop without fear or retaliation. Do not use these worksheets where there is coercive control, stalking, intimidation, threats, violence, or fear. Seek confidential, individual professional support when safety is uncertain.</p><p>Notes are stored in this browser and are not encrypted.</p></aside>`
    : e.caution
      ? `<aside class="practice-safety" role="note"><strong>Safety and scope</strong><p>${esc(e.caution)}</p></aside>`
      : `<aside class="practice-safety" role="note"><strong>A note about self-guided practice</strong><p>This exercise is for reflection and skills practice. It is not a diagnosis or a substitute for personalised care. Stop if it increases distress.</p></aside>`;
  const instructionItems = tool.steps.map((step,index) => `<li><span aria-hidden="true">${index + 1}</span><p>${esc(step)}</p></li>`).join("");
  dialogContent.innerHTML = `<div class="practice-screen">
    <header class="practice-screen-header">
      <span class="practice-screen-label">GUIDED PRACTICE</span>
      <button type="button" class="practice-screen-close" data-action="close-dialog" aria-label="Close exercise">×</button>
    </header>
    <main class="practice-screen-main">
      <div class="practice-topic-label">${esc(e.name)}</div>
      <h1 id="dialog-title" tabindex="-1">${esc(tool.title)}</h1>
      <p class="practice-intro" id="dialog-intro">${esc(schema.intro)}</p>
      <details class="practice-about">
        <summary>About this exercise</summary>
        <div class="practice-about-copy">
          <p>${esc(tool.description)}</p>
          <p><strong>When it may be useful</strong><br>${esc(tool.when)}</p>
        </div>
      </details>
      ${safetyNotice}
      <section class="practice-instructions" aria-labelledby="practice-instructions-title">
        <h2 id="practice-instructions-title">How to practise</h2>
        <ol class="practice-instruction-list">${instructionItems}</ol>
      </section>
      <form class="practice-reflection-form" data-form="worksheet" data-emotion="${e.id}" data-tool="${tool.id}" data-draft-key="${esc(draftKey)}" data-draft-title="${esc(tool.title)}">
        <div class="practice-reflection-heading">
          <h2>${isCouples ? "Your reflections" : "Your reflection"}</h2>
          <p>${isCouples ? "Complete individual prompts separately. Shared prompts are for discussion together." : "Write only what feels useful. Short answers are enough; you do not need to answer every prompt."}</p>
        </div>
        <div class="practice-fields${isCouples ? " couple-field-grid" : ""}">${fields}</div>
        <div class="practice-save-row">
          <span>Draft saves automatically on this device · not encrypted</span>
          <button type="submit" class="primary-button">Save reflection <span aria-hidden="true">→</span></button>
        </div>
      </form>
      <details class="practice-evidence">
        <summary>Evidence and limitations</summary>
        <div class="practice-evidence-copy">
          <p>${esc(tool.evidence)}</p>
          <p>Evidence for a complete treatment or method does not automatically validate this individual worksheet. Follow specialist-care boundaries where they apply.</p>
          <div class="technique-sources">${links(tool.sources)}</div>
        </div>
      </details>
    </main>
  </div>`;
  dialog.classList.add("practice-fullscreen");
  showDialogWithFocus();
}
function openCheckin() {
  dialogContent.innerHTML = `<div class="dialog-head"><div><div class="eyebrow muted">A MOMENT TO CHECK IN</div><h2 id="dialog-title">How are you doing today?</h2><p>A quick snapshot, not a diagnostic score. There is no right answer.</p></div><button type="button" class="icon-button dialog-close" data-action="close-dialog" aria-label="Close">×</button></div><form class="worksheet-form checkin-form" data-form="checkin"><label class="form-field"><span>How manageable does today feel right now?</span><div class="range-line"><input type="range" min="0" max="10" value="5" name="level" id="mood-range"><output id="mood-output">5 / 10</output></div><div class="range-ends"><span>Very difficult</span><span>Very manageable</span></div></label><label class="form-field"><span>What is most present for you?</span><textarea name="note" rows="3" placeholder="A feeling, a situation, or something you need..."></textarea></label><p class="modal-privacy-note">Saved on this device only · not encrypted.</p><div class="dialog-actions"><button type="button" class="outline-button" data-action="close-dialog">Cancel</button><button type="submit" class="primary-button">Save check-in →</button></div></form>`;
  showDialogWithFocus();
  const range = $("#mood-range", dialog);
  range?.addEventListener("input", () => { $("#mood-output", dialog).textContent = range.value + " / 10"; });
}
function openEvidenceSafety() {
  const template = $("#evidence-safety-template");
  if (!template || !template.content) {
    toast("The evidence and safety guide could not be opened.");
    return;
  }
  setSidebarOpen(false);
  dialogContent.replaceChildren(template.content.cloneNode(true));
  showDialogWithFocus();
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
  const blob = new Blob([JSON.stringify({ exportedAt:new Date().toISOString(), description:"CBT workspace export. This file may contain sensitive personal reflections and is not encrypted.", entries:state.entries, checkins:state.checkins, drafts:state.drafts, completed:state.completed, labDrafts:state.labDrafts, calmSetup:state.calmSetup, predictionTrials:state.predictionTrials, worryItems:state.worryItems, worryReviewTime:state.worryReviewTime, distancingSessions:state.distancingSessions, sessionBriefNotes:state.sessionBriefNotes },null,2)], {type:"application/json"});
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = "cbt-workspace-" + new Date().toISOString().slice(0,10) + ".json";
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Your data export has been created.");
}

const CBT_APPEARANCE_KEY = "cbt_appearance_v2";
const CBT_APPEARANCE_LEGACY_KEY = "cbt_appearance_theme";
const CBT_DARK_THEMES = [{"id":"charcoal","name":"Charcoal","desc":"Warm charcoal with a soft brown undertone.","paper":"#171513","raised":"#211e1b","sunken":"#2d2924","ink":"#f3eee7","muted":"#b2a798","line":"#443d35","lineStrong":"#5b5147"},{"id":"black","name":"True Black","desc":"Pure black with restrained grey surfaces.","paper":"#000000","raised":"#080808","sunken":"#121212","ink":"#f5f5f5","muted":"#b7b7b7","line":"#292929","lineStrong":"#414141"},{"id":"onyx","name":"Onyx","desc":"Deep neutral black with crisp silver text.","paper":"#08090b","raised":"#111317","sunken":"#1b1e23","ink":"#f2f3f4","muted":"#aeb4bb","line":"#30343a","lineStrong":"#464c55"},{"id":"obsidian","name":"Obsidian","desc":"Soft black with cool mineral depth.","paper":"#0b0d10","raised":"#14171b","sunken":"#20242a","ink":"#f1f2f4","muted":"#abb2bc","line":"#30363e","lineStrong":"#46505b"},{"id":"midnight","name":"Midnight","desc":"Quiet blue-black with cool slate layers.","paper":"#0a1019","raised":"#121a26","sunken":"#1b2736","ink":"#edf2f8","muted":"#a5b3c4","line":"#293747","lineStrong":"#3d5065"},{"id":"graphite","name":"Graphite","desc":"Balanced mineral grey with clean contrast.","paper":"#111315","raised":"#1b1f23","sunken":"#272d32","ink":"#f0f1f2","muted":"#abb2b9","line":"#343a40","lineStrong":"#4b545e"},{"id":"carbon","name":"Carbon","desc":"Dense industrial charcoal with a teal hint.","paper":"#0b0e0f","raised":"#141819","sunken":"#202729","ink":"#f0f3f3","muted":"#a9b4b6","line":"#2d383a","lineStrong":"#435154"},{"id":"slate","name":"Slate Night","desc":"Cool slate, low saturation and soft edges.","paper":"#0e141a","raised":"#18212a","sunken":"#242f3a","ink":"#edf2f7","muted":"#a7b4c2","line":"#2d3b49","lineStrong":"#435464"},{"id":"espresso","name":"Espresso","desc":"Dark roasted brown with warm ivory text.","paper":"#15100d","raised":"#211915","sunken":"#30231d","ink":"#f3ece6","muted":"#b6a397","line":"#46372e","lineStrong":"#5c493e"},{"id":"burgundy","name":"Burgundy Noir","desc":"Subtle wine undertone, not a red interface.","paper":"#160e11","raised":"#211519","sunken":"#301d23","ink":"#f4ecee","muted":"#bca8ae","line":"#493139","lineStrong":"#62444e"},{"id":"forest","name":"Forest Night","desc":"Muted deep green with botanical undertones.","paper":"#0d1511","raised":"#15211a","sunken":"#213128","ink":"#edf3ef","muted":"#a5b8ab","line":"#2e4236","lineStrong":"#435b4a"},{"id":"ocean","name":"Deep Ocean","desc":"Dark teal-blue with sea-glass depth.","paper":"#09151a","raised":"#102129","sunken":"#18323a","ink":"#edf4f5","muted":"#a1b9bf","line":"#29434a","lineStrong":"#3d5c64"},{"id":"plum","name":"Aubergine","desc":"Subtle dark plum with cool violet depth.","paper":"#15101a","raised":"#211a29","sunken":"#30243a","ink":"#f1edf5","muted":"#b5a8c2","line":"#40334c","lineStrong":"#574667"},{"id":"raven","name":"Raven","desc":"Near-black graphite with cold steel depth.","paper":"#07090c","raised":"#10141a","sunken":"#1a2029","ink":"#f2f5f8","muted":"#a6b1bf","line":"#2c3541","lineStrong":"#42505f"},{"id":"titanium","name":"Titanium","desc":"Industrial gunmetal with crisp silver contrast.","paper":"#101316","raised":"#1a2025","sunken":"#252d35","ink":"#f0f3f5","muted":"#a8b2bc","line":"#343e48","lineStrong":"#4c5966"},{"id":"phantom","name":"Phantom","desc":"Stealth black with restrained violet undertones.","paper":"#0b0911","raised":"#15111d","sunken":"#211a2c","ink":"#f2eef8","muted":"#b2a7c3","line":"#393044","lineStrong":"#51435f"},{"id":"bloodmoon","name":"Blood Moon","desc":"Deep oxblood shadows with muted wine surfaces.","paper":"#10090d","raised":"#1b1118","sunken":"#2a1922","ink":"#f5edf0","muted":"#bca5ae","line":"#49303b","lineStrong":"#654653"},{"id":"stealth","name":"Stealth Ops","desc":"Tactical black with quiet field-green layers.","paper":"#0a100d","raised":"#131b16","sunken":"#1e2a23","ink":"#edf4ef","muted":"#a5baad","line":"#2e4337","lineStrong":"#445c4c"},{"id":"arctic","name":"Arctic Ops","desc":"Cold navy steel with clear, icy contrast.","paper":"#0a1118","raised":"#121f2b","sunken":"#1f3040","ink":"#edf5fc","muted":"#a7bdcf","line":"#2b4053","lineStrong":"#405a70"},{"id":"stormfront","name":"Stormfront","desc":"Storm-grey layers with a hard blue edge.","paper":"#10151c","raised":"#1b2530","sunken":"#2a3745","ink":"#f0f4f8","muted":"#aab8c7","line":"#364757","lineStrong":"#4e6377"},{"id":"cinder","name":"Cinder","desc":"Charred black with warm ash and ember tones.","paper":"#130e0b","raised":"#201814","sunken":"#2f241d","ink":"#f5ede7","muted":"#bba99c","line":"#46372d","lineStrong":"#614c3e"},{"id":"deep-space","name":"Deep Space","desc":"Almost-black indigo with cosmic blue depth.","paper":"#060811","raised":"#0e1220","sunken":"#191f33","ink":"#f1f1fa","muted":"#a9acc8","line":"#303650","lineStrong":"#485073"},{"id":"vanta","name":"Vanta","desc":"Ultra-deep black with minimal, precise surfaces.","paper":"#030405","raised":"#090b0e","sunken":"#14171b","ink":"#f4f5f6","muted":"#a9afb5","line":"#23292f","lineStrong":"#39434c"},{"id":"sapphire","name":"Sapphire Protocol","desc":"Blackened sapphire with rich midnight-blue layers.","paper":"#07101b","raised":"#0e1b2b","sunken":"#172b42","ink":"#edf4fd","muted":"#a4bbd5","line":"#293f59","lineStrong":"#3e5d7d"},{"id":"blacktop","name":"Blacktop","desc":"Asphalt black with subtle tactical-grey surfaces.","paper":"#0d100f","raised":"#171c19","sunken":"#252c27","ink":"#f0f3f0","muted":"#a8b6ac","line":"#333d36","lineStrong":"#4b5a4f"},{"id":"obsidian-bronze","name":"Obsidian Bronze","desc":"Black stone with restrained antique-bronze warmth.","paper":"#100e0a","raised":"#1b1811","sunken":"#2a2418","ink":"#f4f0e6","muted":"#b7aa8c","line":"#433a2a","lineStrong":"#5e5138"},{"id":"glacier","name":"Glacier","desc":"Deep polar teal with cold, glassy contrast.","paper":"#0a1417","raised":"#122125","sunken":"#1e343a","ink":"#edf5f5","muted":"#a2bfc1","line":"#2b4448","lineStrong":"#416168"},{"id":"nightshift","name":"Nightshift","desc":"Noir charcoal with a subtle midnight-violet cast.","paper":"#0d0c12","raised":"#191722","sunken":"#262332","ink":"#f1eef7","muted":"#b0a9c1","line":"#3a3548","lineStrong":"#534b66"},{"id":"abyssal","name":"Abyssal","desc":"Deep-sea black with dark teal undertones.","paper":"#050e13","raised":"#0c1b22","sunken":"#152c35","ink":"#edf5f7","muted":"#a4bdc3","line":"#29434a","lineStrong":"#3d606a"}];
const CBT_DARK_THEME_IDS = new Set(CBT_DARK_THEMES.map(theme => theme.id));
const CBT_LIGHT_THEMES = [
  {id:"porcelain",name:{en:"Porcelain & Brass",fr:"Porcelaine & laiton",ar:"الخزف والنحاس"},desc:{en:"Warm ivory, soft stone and understated antique-brass accents.",fr:"Ivoire chaleureux, pierre douce et accents de laiton patiné.",ar:"عاج دافئ ودرجات حجرية ولمسات نحاسية هادئة."},paper:"#f4f0e8",raised:"#fffdf8",sunken:"#e9e2d6",ink:"#302b25",muted:"#756d62",line:"#d9d0c2",lineStrong:"#c4b7a4",accent:"#876943",accentDark:"#6e5132",accentSoft:"#eee5d7"},
  {id:"sage-atelier",name:{en:"Sage Atelier",fr:"Atelier sauge",ar:"مرسم الميرمية"},desc:{en:"Quiet botanical greens layered over a soft natural white.",fr:"Des verts botaniques feutrés sur un blanc naturel et doux.",ar:"درجات خضراء نباتية هادئة فوق أبيض طبيعي ناعم."},paper:"#eef2ec",raised:"#fafcf8",sunken:"#dfe8de",ink:"#29362d",muted:"#68776b",line:"#cbd8ca",lineStrong:"#b4c7b5",accent:"#55745f",accentDark:"#405b49",accentSoft:"#e1ebe1"},
  {id:"blue-hour",name:{en:"Blue Hour",fr:"Heure bleue",ar:"زرقة المساء"},desc:{en:"Architectural blue-grey, porcelain surfaces and quiet depth.",fr:"Un bleu-gris architectural, des surfaces porcelaine et une profondeur discrète.",ar:"أزرق رمادي أنيق، وأسطح خزفية وعمق لوني هادئ."},paper:"#edf1f5",raised:"#fafcff",sunken:"#dfe6ee",ink:"#293342",muted:"#667487",line:"#cbd5e0",lineStrong:"#b5c3d2",accent:"#526b87",accentDark:"#3f5670",accentSoft:"#e1e9f1"},
  {id:"rosewood-silk",name:{en:"Rosewood Silk",fr:"Soie palissandre",ar:"حرير خشب الورد"},desc:{en:"Muted rosewood and warm porcelain, never sugary or bright.",fr:"Bois de rose discret et porcelaine chaude, sans rose criard.",ar:"وردي خشبي هادئ وخزف دافئ، بلا ألوان صارخة."},paper:"#f4eeec",raised:"#fffaf8",sunken:"#eadedb",ink:"#392c2b",muted:"#796968",line:"#dccbc7",lineStrong:"#cbb6b2",accent:"#895e62",accentDark:"#70484d",accentSoft:"#efe1df"},
  {id:"plum-pearl",name:{en:"Plum & Pearl",fr:"Prune & perle",ar:"البرقوق واللؤلؤ"},desc:{en:"Aubergine-grey, pearl white and a restrained violet accent.",fr:"Gris aubergine, blanc perle et accent violet mesuré.",ar:"رمادي برقوقي وأبيض لؤلؤي ولمسة بنفسجية متزنة."},paper:"#f1eef3",raised:"#fcfaff",sunken:"#e4dfe9",ink:"#332d39",muted:"#756b7d",line:"#d4cbdc",lineStrong:"#bfb2ca",accent:"#705a7d",accentDark:"#594665",accentSoft:"#e9e2ee"},
  {id:"sandstone",name:{en:"Sandstone Atelier",fr:"Atelier grès",ar:"مرسم الحجر الرملي"},desc:{en:"Natural limestone, soft taupe and a quiet terracotta detail.",fr:"Calcaire naturel, taupe doux et détail terre cuite discret.",ar:"حجر جيري طبيعي وتدرجات رمادية دافئة ولمسة طينية هادئة."},paper:"#f3eee7",raised:"#fcf9f3",sunken:"#e8ded2",ink:"#352e27",muted:"#776a5d",line:"#d8cbbd",lineStrong:"#c2b09d",accent:"#986c50",accentDark:"#79533d",accentSoft:"#efe3d7"}
];
const CBT_LIGHT_THEME_IDS = new Set(CBT_LIGHT_THEMES.map(theme => theme.id));
let cbtAppearance = {mode:"light",palette:"original"};
function applyCbtAppearance(save = true) {
  const darkTheme = CBT_DARK_THEMES.find(item => item.id === cbtAppearance.palette) || CBT_DARK_THEMES[0];
  const lightTheme = CBT_LIGHT_THEMES.find(item => item.id === cbtAppearance.palette);
  if (cbtAppearance.mode === "dark") {
    cbtAppearance.palette = darkTheme.id;
    document.documentElement.dataset.darkPalette = darkTheme.id;
    delete document.documentElement.dataset.lightPalette;
  } else {
    cbtAppearance.palette = lightTheme ? lightTheme.id : "original";
    delete document.documentElement.dataset.darkPalette;
    document.documentElement.dataset.lightPalette = cbtAppearance.palette;
  }
  document.documentElement.dataset.theme = cbtAppearance.mode;
  document.documentElement.style.colorScheme = cbtAppearance.mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = cbtAppearance.mode === "dark" ? darkTheme.paper : (lightTheme?.paper || "#950606");
  if (save) { try { localStorage.setItem(CBT_APPEARANCE_KEY, cbtAppearance.mode + "|" + cbtAppearance.palette); } catch {} }
}
function loadCbtAppearance() {
  let restored = null;
  try {
    const [mode,palette] = (localStorage.getItem(CBT_APPEARANCE_KEY)||"").split("|");
    if (mode === "dark" && CBT_DARK_THEME_IDS.has(palette)) restored = {mode:"dark",palette};
    else if (mode === "light" && CBT_LIGHT_THEME_IDS.has(palette)) restored = {mode:"light",palette};
    else if (mode === "light" && CBT_DARK_THEME_IDS.has(palette)) restored = {mode:"light",palette:"original"};
    if (!restored) {
      const legacy = localStorage.getItem(CBT_APPEARANCE_LEGACY_KEY);
      const map = {"obsidian-noir":"obsidian","midnight-sapphire":"midnight","velvet-plum":"plum","forest-reserve":"forest","espresso-atelier":"espresso","graphite-silver":"graphite","burgundy-cellar":"burgundy","deep-teal":"ocean","indigo-afterhours":"midnight","emerald-cabinet":"forest","arctic-slate":"slate","aubergine-silk":"plum","cobalt-night":"midnight","black-cherry":"burgundy","copper-carbon":"charcoal","olive-nocturne":"forest","rosewood":"burgundy","petrol-blue":"ocean","amethyst":"plum","midnight-jade":"forest","merlot":"burgundy","storm-cloud":"slate","dark-academia":"charcoal","smoked-quartz":"graphite","sable-bronze":"charcoal","pine-library":"forest","cosmic-violet":"plum","steel-blue":"slate","chocolate-truffle":"espresso","onyx-champagne":"onyx"};
      if (legacy === "light") restored={mode:"light",palette:"original"};
      else if (map[legacy]) restored={mode:"dark",palette:map[legacy]};
      else if (CBT_DARK_THEME_IDS.has(legacy)) restored={mode:"dark",palette:legacy};
      try { localStorage.removeItem(CBT_APPEARANCE_LEGACY_KEY); } catch {}
    }
  } catch {}
  cbtAppearance = restored || {mode:"light",palette:"original"};
  applyCbtAppearance(true);
}
function renderCbtAppearanceGallery() {
  const language = document.body?.dataset.language || document.documentElement.lang || "en";
  const copy = {
    en:{eyebrow:"APPEARANCE",title:"Choose your finish",description:"Considered colour, calm surfaces and subtle accents.",light:"LIGHT FINISHES",dark:"DARK FINISHES",original:"Original light theme",active:"Active",note:"Saved on this device. Your reflections and progress are unchanged."},
    fr:{eyebrow:"APPARENCE",title:"Choisissez votre ambiance",description:"Des couleurs raffinées, des surfaces apaisantes et des accents subtils.",light:"PALETTES CLAIRES",dark:"PALETTES SOMBRES",original:"Thème clair d’origine",active:"Actif",note:"Enregistré sur cet appareil. Vos réflexions et votre progression restent inchangées."},
    ar:{eyebrow:"المظهر",title:"اختر طابع الألوان",description:"ألوان راقية وطبقات هادئة ولمسات لونية متزنة.",light:"ألوان فاتحة",dark:"ألوان داكنة",original:"المظهر الفاتح الأصلي",active:"مفعّل",note:"يُحفظ على هذا الجهاز. لا تتغير ملاحظاتك أو تقدّمك."}
  }[language] || {
    eyebrow:"APPEARANCE",title:"Choose your finish",description:"Considered colour, calm surfaces and subtle accents.",light:"LIGHT FINISHES",dark:"DARK FINISHES",original:"Original light theme",active:"Active",note:"Saved on this device. Your reflections and progress are unchanged."
  };
  const renderCard = (theme, mode) => {
    const selected = cbtAppearance.mode === mode && cbtAppearance.palette === theme.id;
    const attribute = mode === "dark" ? 'data-cbt-palette="' + theme.id + '"' : 'data-cbt-light-palette="' + theme.id + '"';
    const name = typeof theme.name === "string" ? theme.name : (theme.name[language] || theme.name.en);
    const desc = typeof theme.desc === "string" ? theme.desc : (theme.desc[language] || theme.desc.en);
    const style = "--palette-page:"+theme.paper+";--palette-raised:"+theme.raised+";--palette-sunken:"+theme.sunken+";--palette-line:"+theme.line+";--palette-accent:"+(theme.accent || "#950606")+";";
    return '<button type="button" class="cbt-palette-card'+(selected?' is-selected':'')+'" '+attribute+' aria-pressed="'+(selected?'true':'false')+'">'+
      '<span class="cbt-palette-swatch" style="'+style+'" aria-hidden="true"><i></i><i></i><i></i><b></b></span>'+
      '<span class="cbt-palette-copy"><strong>'+name+'</strong><small>'+desc+'</small></span>'+
      '<span class="cbt-palette-check" aria-hidden="true">'+(selected?'✓':'')+'</span></button>';
  };
  const lightCards = CBT_LIGHT_THEMES.map(theme => renderCard(theme,"light")).join("");
  const darkCards = CBT_DARK_THEMES.map(theme => renderCard(theme,"dark")).join("");
  const originalSelected = cbtAppearance.mode === "light" && cbtAppearance.palette === "original";
  return '<div class="cbt-appearance-gallery"><div class="cbt-appearance-header"><div><span>'+copy.eyebrow+'</span><h2 id="dialog-title">'+copy.title+'</h2><p>'+copy.description+'</p></div><button class="icon-button dialog-close" type="button" data-action="close-dialog" aria-label="Close appearance settings">×</button></div>'+
    '<div class="cbt-appearance-toolbar"><span>'+copy.light+'</span><button type="button" class="cbt-light-reset'+(originalSelected?' is-selected':'')+'" data-cbt-light aria-pressed="'+(originalSelected?'true':'false')+'">'+copy.original+(originalSelected?'<b>'+copy.active+'</b>':'')+'</button></div>'+
    '<div class="cbt-palette-grid cbt-light-palette-grid">'+lightCards+'</div>'+
    '<div class="cbt-appearance-toolbar cbt-dark-palette-heading"><span>'+copy.dark+'</span></div><div class="cbt-palette-grid">'+darkCards+'</div>'+
    '<p class="cbt-appearance-note">'+copy.note+'</p></div>';
}
function openCbtAppearanceGallery() {
  dialog.classList.add("cbt-appearance-open");
  dialogContent.innerHTML=renderCbtAppearanceGallery();
  showDialogWithFocus();
}
function updateCbtAppearanceGallery() {
  dialogContent.querySelectorAll("[data-cbt-palette], [data-cbt-light-palette]").forEach(button=>{
    const isDark = button.hasAttribute("data-cbt-palette");
    const selected = isDark
      ? cbtAppearance.mode === "dark" && cbtAppearance.palette === button.dataset.cbtPalette
      : cbtAppearance.mode === "light" && cbtAppearance.palette === button.dataset.cbtLightPalette;
    button.classList.toggle("is-selected",selected);
    button.setAttribute("aria-pressed",selected?"true":"false");
    const check=button.querySelector(".cbt-palette-check");
    if(check)check.textContent=selected?"✓":"";
  });
  const light=dialogContent.querySelector("[data-cbt-light]");
  if(light){
    const selected=cbtAppearance.mode==="light" && cbtAppearance.palette==="original";
    light.classList.toggle("is-selected",selected);
    light.setAttribute("aria-pressed",selected?"true":"false");
    light.querySelector("b")?.remove();
    if(selected)light.insertAdjacentHTML("beforeend","<b>Active</b>");
  }
}
function handleCbtAppearanceChoice(event) {
  const darkPalette=event.target.closest("[data-cbt-palette]");
  if(darkPalette && dialog.contains(darkPalette)){
    cbtAppearance={mode:"dark",palette:darkPalette.dataset.cbtPalette};
    applyCbtAppearance(true);updateCbtAppearanceGallery();return true;
  }
  const lightPalette=event.target.closest("[data-cbt-light-palette]");
  if(lightPalette && dialog.contains(lightPalette)){
    cbtAppearance={mode:"light",palette:lightPalette.dataset.cbtLightPalette};
    applyCbtAppearance(true);updateCbtAppearanceGallery();return true;
  }
  const originalLight=event.target.closest("[data-cbt-light]");
  if(originalLight && dialog.contains(originalLight)){
    cbtAppearance={mode:"light",palette:"original"};
    applyCbtAppearance(true);updateCbtAppearanceGallery();return true;
  }
  return false;
}

function action(name) {
  if (name === "themes") { openCbtAppearanceGallery(); return; }
  if (name === "checkin") openCheckin();
  if (name === "quick-reset") openQuickReset();
  if (name === "retry-workspace") render();
  if (name === "retry-brain") { openEmotionBrain(); return; }
  if (name === "session-brief") prepareSessionBrief();
  if (name === "start-worry-review") startWorryReview();
  if (name === "close-brief") $("#clinician-brief-print")?.remove();
  if (name === "print-brief") window.print();
  if (name === "evidence-safety") openEvidenceSafety();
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
  if (handleCbtAppearanceChoice(event)) return;
  const quickNext = event.target.closest("[data-quick-next]");
  if (quickNext) {
    if (quickResetStep < 2) { quickResetStep += 1; renderQuickResetStep(); }
    else { stopQuickResetTimer(); dialog.close(); }
    return;
  }
  const quickBack = event.target.closest("[data-quick-back]");
  if (quickBack && quickResetStep > 0) { quickResetStep -= 1; renderQuickResetStep(); return; }
  const quickTimer = event.target.closest("[data-quick-start-timer]");
  if (quickTimer) { startQuickResetTimer(quickTimer); return; }
  if (event.target.closest("[data-quick-open-breathing]")) {
    stopQuickResetTimer(); pendingQuickPresetId = state.calmSetup?.presetId || "longer-exhale"; dialog.close(); state.tab = "breathing"; saveState(); render({ resetScroll: true }); return;
  }
  const dismissNudge = event.target.closest("[data-dismiss-analysis-nudge]");
  if (dismissNudge) {
    const nudge = dismissNudge.closest(".analysis-nudge");
    if (nudge?.dataset.nudgeKey) dismissedAnalysisNudges.add(nudge.dataset.nudgeKey);
    nudge?.remove(); return;
  }
  const worryReviewed = event.target.closest("[data-worry-reviewed]");
  if (worryReviewed) {
    const item = state.worryItems.find(entry => entry.id === worryReviewed.dataset.worryReviewed);
    if (item) { item.reviewed = true; if (saveState()) render(); }
    return;
  }
  const libraryMethod = event.target.closest("[data-library-tool]");
  if (libraryMethod) {
    const item = CORE_TECHNIQUES.find(entry => entry.id === libraryMethod.dataset.libraryTool);
    if (item) {
      state.tab = "library";
      state.libraryCategory = item.category || "All";
      state.libraryApproach = item.approach || "All";
      $("#global-search").value = item.title;
      saveState(); render({ resetScroll: true });
    }
    return;
  }
  const breathingNav = event.target.closest("[data-breathing-nav]");
  if (breathingNav) {
    event.preventDefault();
    state.tab = "breathing";
    saveState();
    render({ resetScroll: true });
    setSidebarOpen(false);
    return;
  }
  const searchResult = event.target.closest("[data-search-emotion]");
  if (searchResult) {
    const searchEmotion = searchResult.dataset.searchEmotion;
    const searchKind = searchResult.dataset.searchKind || "emotion";
    const toolId = searchResult.dataset.searchTool;
    const labId = searchResult.dataset.searchLab;
    dismissWorkspaceSearch({ clearInput: true });
    if (labId) {
      openLaboratory(labId);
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
  if (!event.target.closest("#search-control")) dismissWorkspaceSearch({ clearInput: false });
  // Explicit page navigation must win before emotion-card matching. This prevents a
  // nested/overlapping emotion target from routing a section click back to Anger.
  const startIntent = event.target.closest("[data-start-intent]");
  if (startIntent) {
    const intent = startIntent.dataset.startIntent;
    let scrollTarget = null;
    if (intent === "calm") {
      state.tab = "breathing";
    } else if (intent === "overthinking") {
      state.active = "rumination";
      state.tab = "overview";
    } else if (intent === "feeling") {
      state.tab = "explore";
      scrollTarget = "explore-emotions";
    } else if (intent === "pattern") {
      state.tab = "explore";
      scrollTarget = "explore-patterns";
    } else if (intent === "unsure") {
      openCheckin();
      return;
    }
    saveState();
    render({ resetScroll: true });
    if (scrollTarget) window.requestAnimationFrame(() => document.getElementById(scrollTarget)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    return;
  }
  if (event.target.closest("[data-start-scroll]")) {
    document.getElementById("start-intentions")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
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
  const brainTab = event.target.closest("[data-open-brain]");
  if (brainTab) { openEmotionBrain(); return; }
  const tab = event.target.closest("[data-tab]");
  if (tab) {
    state.tab = tab.dataset.tab;
    if (state.tab === "formulation") state.activeLab = null;
    saveState(); render({ resetScroll: true });
    setSidebarOpen(false);
    return;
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
    openEmotionBrain();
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
    setSidebarOpen(false); return;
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
  const journalAnchor = event.target.closest("[data-journal-anchor]");
  if (journalAnchor) {
    const targetId = journalAnchor.dataset.journalAnchor;
    state.tab = "journal";
    saveState();
    render({ resetScroll: true });
    window.requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    return;
  }
  if (event.target.closest("[data-home]")) {
    state.tab = "home"; saveState(); render({ resetScroll: true });
    setSidebarOpen(false);
  }
});
document.addEventListener("input", event => {
  const field = event.target.closest("[data-lab-field]");
  const worksheetThoughtField = event.target.closest('form[data-form="worksheet"] [name="automaticThought"]');
  if (field) updateLabField(field);
  if (field) trackAutomaticThoughtEdit(field);
  else if (worksheetThoughtField) trackAutomaticThoughtEdit(worksheetThoughtField);
  const distancingRange = event.target.closest("[data-distancing-rating]");
  if (distancingRange) updateDistancingDisplay(distancingRange.closest("form"));
  const rangeInput = event.target.closest('input[type="range"]');
  if (rangeInput && !rangeInput.hasAttribute("data-distancing-rating")) {
    const output = rangeInput.closest("label")?.querySelector("output");
    if (output) output.textContent = rangeInput.value + (rangeInput.name === "predictedProbability" ? "%" : " / 10");
  }
  const briefNotes = event.target.closest("#brief-notes");
  if (briefNotes) { state.sessionBriefNotes = briefNotes.value.slice(0, 10000); saveState(); }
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
document.addEventListener("submit", async event => {
  const psychForm = event.target.closest("form[data-psych-form]");
  if (psychForm) {
    event.preventDefault();
    await handlePsychForm(psychForm);
    return;
  }
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  if (form.dataset.form === "worksheet") saveWorksheet(form);
  if (form.dataset.form === "checkin") saveCheckin(form);
});
const globalSearchInput = $("#global-search");
const globalSearchButton = $("#global-search-button");
const searchControl = $("#search-control");
globalSearchInput.addEventListener("input", runWorkspaceSearch);
globalSearchInput.addEventListener("search", runWorkspaceSearch);
globalSearchInput.addEventListener("compositionend", runWorkspaceSearch);
globalSearchButton.addEventListener("click", () => {
  const compactSearch = window.matchMedia
    ? window.matchMedia("(max-width: 650px)").matches
    : window.innerWidth <= 650;
  if (compactSearch && !searchControl.classList.contains("is-open")) {
    searchControl.classList.add("is-open");
    globalSearchButton.setAttribute("aria-expanded", "true");
    globalSearchInput.focus();
    return;
  }
  if (!globalSearchInput.value.trim()) {
    globalSearchInput.focus();
    return;
  }
  runWorkspaceSearch();
});
globalSearchInput.addEventListener("keydown", event => {
  if (event.key === "ArrowDown") {
    const first = $(".search-result", $("#search-results"));
    if (first) { event.preventDefault(); first.focus(); }
  }
  if (event.key === "Enter") {
    const first = $(".search-result", $("#search-results"));
    event.preventDefault();
    if (first) first.click();
    else if (globalSearchInput.value.trim()) runWorkspaceSearch();
  }
  if (event.key === "Escape") {
    event.preventDefault();
    const compactSearch = window.matchMedia
      ? window.matchMedia("(max-width: 650px)").matches
      : window.innerWidth <= 650;
    dismissWorkspaceSearch({ clearInput: false });
    if (compactSearch) globalSearchButton.focus();
    else globalSearchInput.focus();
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
    event.preventDefault();
    dismissWorkspaceSearch({ clearInput: false });
    globalSearchButton.focus();
  }
});
$("#daily-checkin-button").addEventListener("click", event => { event.preventDefault(); openCheckin(); });
$("#open-sidebar").addEventListener("click", () => { setSidebarOpen(!$("#sidebar")?.classList.contains("sidebar-open")); });
$("#sidebar-scrim").addEventListener("click", () => setSidebarOpen(false));
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("close", stopQuickResetTimer);
dialog.addEventListener("close", () => dialog.classList.remove("practice-fullscreen"));
dialog.addEventListener("close", () => dialog.classList.remove("cbt-appearance-open"));
document.addEventListener("keydown", event => {
  const tag = document.activeElement?.tagName;
  const isEditing = ["INPUT", "TEXTAREA", "SELECT"].includes(tag) || document.activeElement?.isContentEditable;
  if (event.shiftKey && event.key.toLowerCase() === "r" && !event.altKey && !event.ctrlKey && !event.metaKey && !isEditing) {
    event.preventDefault();
    openQuickReset();
    return;
  }
  if (event.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) { event.preventDefault(); $("#global-search").focus(); }
  if (event.key === "Escape") setSidebarOpen(false);
});
function setSidebarOpen(isOpen) {
  const sidebar = $("#sidebar");
  const scrim = $("#sidebar-scrim");
  const toggle = $("#open-sidebar");
  if (isOpen) syncSidebarPlacement();
  sidebar?.classList.toggle("sidebar-open", isOpen);
  scrim?.classList.toggle("visible", isOpen);
  toggle?.setAttribute("aria-expanded", String(isOpen));
}
function syncSidebarPlacement() {
  const sidebar = $("#sidebar");
  if (sidebar) sidebar.dataset.side = "left";
}

initLocalization();
document.addEventListener("cbt:languagechange", () => {
  if (state.tab === "podcast") render();
});
syncSidebarPlacement();
$("#language-select")?.addEventListener("change", syncSidebarPlacement);
loadCbtAppearance();
render();

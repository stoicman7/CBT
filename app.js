import { EMOTION_INDEX } from "./emotion-index.js?v=cbt-release-20261219";
import { STATE_KEY, cloneDefaults, readState as readStoredState, saveState as writeStoredState, resetState } from "./state.js?v=cbt-release-20261219";
import { esc, normalizeCoupleCategory } from "./helpers.js?v=cbt-release-20261219";
import { PSYCHOLOGICAL_LABS, LABORATORY_IDS, getLaboratory } from "./psychological-labs.js?v=cbt-release-20261219";
import { renderJournalPage } from "./views/journal.js?v=cbt-release-20261219";
import { renderCouplesPageView } from "./views/couples.js?v=cbt-release-20261219";
import { renderTechniqueLibraryView } from "./views/technique-library.js?v=cbt-release-20261219";
import { renderFormulationHubView } from "./views/formulation.js?v=cbt-release-20261219";
import { renderNeuroscienceHubView, renderEmotionNeuroscienceView } from "./views/neuroscience.js?v=cbt-release-20261219";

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
  return loadModule("coreData", () => import("./data.js?v=cbt-release-20261219"), module => {
    EMOTIONS = module.EMOTIONS;
    SOURCES = module.SOURCES;
    WORKSHEETS = module.WORKSHEETS;
  });
}
function ensureTaxonomy() {
  return loadModule("taxonomy", () => import("./exercise-taxonomy.js?v=cbt-release-20261219"), module => {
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
    loadModule("formulation", () => import("./formulation.js?v=cbt-release-20261219"), module => {
      FORMULATION_SECTIONS = module.FORMULATION_SECTIONS;
      FORMULATION_TOOLS = module.FORMULATION_TOOLS;
    }),
    loadModule("thoughtGuide", () => import("./automatic-thought-guide.js?v=cbt-release-20261219"), module => {
      THOUGHT_SPOTTING_GUIDE = module.THOUGHT_SPOTTING_GUIDE;
    })
  ]);
}
function ensureLibrary() {
  return Promise.all([
    ensureCoreData(),
    ensureTaxonomy(),
    loadModule("techniqueLibrary", () => import("./technique-library.js?v=cbt-release-20261219"), module => {
      CORE_TECHNIQUES = module.CORE_TECHNIQUES;
    }),
    loadModule("techniqueGuides", () => import("./technique-guides.js?v=cbt-release-20261219"), module => {
      TECHNIQUE_GUIDES = module.TECHNIQUE_GUIDES;
      getTechniqueGuide = module.getTechniqueGuide;
    })
  ]);
}
function ensureCouples() {
  return Promise.all([
    ensureCoreData(),
    loadModule("couples", () => import("./couples.js?v=cbt-release-20261219"), module => {
      CORE_COUPLE_EXERCISES = module.COUPLE_EXERCISES;
    }),
    loadModule("couplesAdvanced", () => import("./couples-advanced.js?v=cbt-release-20261219"), module => {
      COUPLE_ADVANCED_EXERCISES = module.COUPLE_ADVANCED_EXERCISES;
    })
  ]).then(() => {
    COUPLE_EXERCISES = [...CORE_COUPLE_EXERCISES, ...COUPLE_ADVANCED_EXERCISES];
  });
}
function ensureNeuroscience() {
  return Promise.all([
    ensureCoreData(),
    loadModule("neuroscience", () => import("./neuroscience.js?v=cbt-release-20261219"), module => {
      NEUROSCIENCE_PROFILES = module.NEUROSCIENCE_PROFILES;
      NEURAL_NETWORKS = module.NEURAL_NETWORKS;
      NEUROSCIENCE_SOURCES = module.NEUROSCIENCE_SOURCES;
      getNeuroscienceProfile = module.getNeuroscienceProfile;
      getNeuralNetwork = module.getNeuralNetwork;
    })
  ]);
}
function ensureBreathing() {
  return loadModule("breathing", () => import("./breathing.js?v=cbt-release-20261219"), module => {
    renderBreathingPage = module.renderBreathingPage;
    mountBreathingExperience = module.mountBreathingExperience;
    unmountBreathingExperience = module.unmountBreathingExperience;
  });
}
function ensureSearchModules() {
  return Promise.all([ensureCoreData(),ensureTaxonomy(),ensureFormulation(),ensureLibrary(),ensureCouples(),ensureNeuroscience()]);
}
function pageModuleLoad() {
  if (state.tab === "library") return ensureLibrary();
  if (state.tab === "formulation") return ensureFormulation();
  if (state.tab === "couples") return ensureCouples();
  if (state.tab === "neuroscience") return ensureNeuroscience();
  if (state.tab === "breathing") return ensureBreathing();
  if (["overview","techniques","plan"].includes(state.tab)) return Promise.all([ensureCoreData(),ensureTaxonomy()]);
  if (state.tab === "brain") return ensureNeuroscience();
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
    const items = EMOTIONS.filter(e => e.group === group);
    if (!items.length) return "";
    return `<div class="nav-group"><div class="nav-group-title">${group === "Focused care" ? "FOCUSED CARE" : group.toUpperCase()}</div>${items.map(e => `<button class="emotion-link ${state.active === e.id && !["home","journal","library","formulation","couples","neuroscience","breathing"].includes(state.tab) ? "active" : ""}" type="button" data-emotion="${e.id}" ${state.active === e.id && !["home","journal","library","formulation","couples","neuroscience","breathing"].includes(state.tab) ? 'aria-current="page"' : ""}><span class="emotion-initial">${e.initials}</span><span class="emotion-name">${esc(e.name)}</span><span class="nav-arrow">›</span></button>`).join("")}</div>`;
  }).join("") || '<div class="nav-empty">No matching emotions or tools.</div>';
  $("#emotion-count").textContent = EMOTIONS.length;
  const formulationLink = $(".formulation-nav-link");
  if (formulationLink) {
    formulationLink.classList.toggle("active", state.tab === "formulation");
    if (state.tab === "formulation") formulationLink.setAttribute("aria-current", "page");
    else formulationLink.removeAttribute("aria-current");
  }
  const couplesLink = $(".couples-nav-link");
  if (couplesLink) {
    couplesLink.classList.toggle("active", state.tab === "couples");
    if (state.tab === "couples") couplesLink.setAttribute("aria-current", "page");
    else couplesLink.removeAttribute("aria-current");
  }
  const neuroscienceLink = $(".neuroscience-nav-link");
  if (neuroscienceLink) {
    neuroscienceLink.classList.toggle("active", state.tab === "neuroscience");
    if (state.tab === "neuroscience") neuroscienceLink.setAttribute("aria-current", "page");
    else neuroscienceLink.removeAttribute("aria-current");
  }
  const breathingLink = $(".breathing-nav-link");
  if (breathingLink) {
    breathingLink.classList.toggle("active", state.tab === "breathing");
    if (state.tab === "breathing") breathingLink.setAttribute("aria-current", "page");
    else breathingLink.removeAttribute("aria-current");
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
    for (const tool of emotion.tools) {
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
  const categories = ["All", ...new Set(COUPLE_EXERCISES.map(tool => tool.category))];
  const visibleExercises = state.coupleCategory === "All"
    ? COUPLE_EXERCISES
    : COUPLE_EXERCISES.filter(tool => tool.category === state.coupleCategory);
  const cards = visibleExercises.map(tool => {
    const index = COUPLE_EXERCISES.indexOf(tool);
    return `<article class="couple-exercise-card">
      <div class="couple-card-top"><span class="couple-card-number">${String(index + 1).padStart(2, "0")}</span><span class="couple-card-category">${esc(tool.category)}</span><span class="couple-card-duration">${esc(tool.duration)}</span></div>
      <h3>${esc(tool.title)}</h3><p>${esc(tool.description)}</p>
      <div class="couple-card-method"><span>${esc(tool.approach)}</span><p><b>Useful when</b> ${esc(tool.when)}</p></div>
      <button type="button" class="text-action" data-tool="${esc(tool.id)}"><span>Open guided tool</span><span aria-hidden="true">↗</span></button>
    </article>`;
  }).join("");
  const filterButtons = categories.map(category => {
    const count = category === "All" ? COUPLE_EXERCISES.length : COUPLE_EXERCISES.filter(tool => tool.category === category).length;
    return `<button type="button" class="couples-filter-chip ${state.coupleCategory === category ? "selected" : ""}" data-couple-category="${esc(category)}" aria-pressed="${state.coupleCategory === category}">${esc(category)} <span>${count}</span></button>`;
  }).join("");
  const sourceIds = [...new Set(COUPLE_EXERCISES.flatMap(tool => tool.sources))];
  return `<section class="couples-page">
    <header class="couples-hero"><div class="couples-overline">RELATIONSHIP SKILLS <span>/</span> TWO-PERSON PRACTICE</div><h1>Work on the pattern, <em>together.</em></h1><p>Structured tools for two partners: understand the cycle, communicate clearly, negotiate practical changes, manage outside stress, and build positive connection. Each person gets space to think first, then you compare perspectives.</p><div class="couples-hero-meta"><span>${COUPLE_EXERCISES.length} guided exercises</span><span>CBT · REBT · behavioural skills · IBCT</span><span>Individual and shared prompts</span></div></header>
    <aside class="couples-safety-note" role="note" aria-label="Safety and privacy notice"><div class="couples-safety-mark">!</div><div><strong>Check safety and consent before working together</strong><p>Use these exercises only when both people can participate freely, speak honestly, disagree, and stop without fear or retaliation. Do not use self-guided joint exercises where there is coercive control, stalking, intimidation, threats, or fear. Current or serious past violence, or uncertainty about safety, requires confidential assessment by a qualified professional before any conjoint work. These worksheets are not a safety assessment. Notes are saved in this browser and may be visible to anyone who can access this device.</p></div></aside>
    <section class="couples-how"><div><span class="couples-section-kicker">A SIMPLE ROUTINE</span><h2>Write separately. Understand together.</h2></div><ol><li><b>01</b><span>Choose one topic both people feel safe discussing.</span></li><li><b>02</b><span>Complete your own Partner A / Partner B prompts before comparing.</span></li><li><b>03</b><span>Listen and agree only on a next step both freely accept.</span></li></ol></section>
    <section class="couples-library"><div class="couples-library-heading"><div><span class="couples-section-kicker">SHARED PRACTICE LIBRARY</span><h2>Choose a technique or tool</h2><p>Filter by skill area. Start with one manageable topic; you do not need to complete every exercise.</p></div><span class="couples-total">${String(visibleExercises.length).padStart(2, "0")} / ${String(COUPLE_EXERCISES.length).padStart(2, "0")} SHOWN</span></div>
      <div class="couples-filter-bar" role="group" aria-label="Filter exercises by skill area">${filterButtons}</div>
      <div class="couples-exercise-grid">${cards || '<div class="couples-empty">No exercises in this category yet.</div>'}</div>
    </section>
    <details class="couples-evidence"><summary><span><b>Evidence, methods, and limitations</b><small>How the exercises were selected and what the research does—and does not—show</small></span><span aria-hidden="true">+</span></summary><div><p>The library combines cognitive-behavioural couple therapy, behavioural couple therapy, integrative behavioural couple therapy (IBCT), relationship education, general CBT skills, and REBT-informed reflection. These methods have different evidence bases; the individual worksheets are educational adaptations and have not each been independently tested as treatments.</p><p>The REBT exercise asks each partner to examine their own beliefs. It must not be used to diagnose or dispute a partner's feelings, needs, or boundaries. IBCT acceptance methods are not instructions to tolerate harm.</p><p>The 2026 systematic review found modest empirical support, under its stated Chambless criteria, for several couple-therapy models including behavioural, cognitive-behavioural, and integrative behavioural couple therapy; no model met that review's threshold for strong support. Other review criteria have classified some models differently. The evidence review explains this distinction.</p><div class="couples-source-links">${links(sourceIds)}</div><a class="couples-review-link" href="./docs/COUPLES_EVIDENCE.md" target="_blank" rel="noopener">Read the couples evidence review ↗</a></div></details>
  </section>`;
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
    <article class="model-card"><p class="model-copy">${esc(e.description)}</p><div class="model-flow">${e.model.split(" → ").map((p,i) => `<span class="model-step"><b>${String(i+1).padStart(2,"0")}</b>${esc(p)}</span>`).join('<span class="flow-arrow">→</span>')}</div><div class="model-insight"><span class="insight-mark">i</span><p>${esc(e.why)}</p></div></article>
    <section class="section-heading tool-heading"><div><div class="eyebrow muted">PRACTICAL METHODS</div><h2>Tools to work with</h2></div><button class="subtle-action" type="button" data-tab="techniques">View all techniques →</button></section>
    <div class="exercise-family-list">${groupExercises(e.tools).map(([family,tools]) => `<section class="exercise-family"><header class="exercise-family-heading"><div><span class="eyebrow muted">EXERCISE TYPE</span><h3>${esc(family)}</h3><p>${esc(EXERCISE_FAMILY_NOTES[family])}</p></div><span class="family-count">${tools.length} ${tools.length === 1 ? "TOOL" : "TOOLS"}</span></header><div class="tool-grid">${tools.map((tool,index) => toolCard(tool,index,family)).join("")}</div></section>`).join("")}</div>
    <section class="section-heading plan-heading"><div><div class="eyebrow muted">A SMALL, STRUCTURED START</div><h2>Your practice plan</h2></div><span class="progress-label">${done} of 4 completed</span></section>
    <div class="plan-preview"><div class="progress-track"><span style="width:${done*25}%"></span></div>${e.plan.slice(0,2).map((p,i) => `<div class="plan-preview-item"><span class="plan-step-number">0${i+1}</span><div><strong>${esc(p.title)}</strong><p>${esc(p.detail)}</p></div></div>`).join("")}<button class="plan-link" type="button" data-tab="plan">Open the full plan →</button></div>
  </div><aside class="workspace-aside">
    <article class="side-panel focus-panel"><div class="panel-kicker">YOUR FOCUS</div><h3>What to practise</h3><ul class="focus-list">${e.focus.map(x => `<li><span class="focus-check">✓</span>${esc(x)}</li>`).join("")}</ul><div class="panel-divider"></div><p class="small-note">Choose one skill at a time. Repetition and reflection are more useful than doing everything at once.</p></article>
    <article class="side-panel evidence-panel"><div class="panel-kicker">EVIDENCE SNAPSHOT</div><div class="evidence-score evidence-word">${esc(e.evidence.level.toUpperCase())}<span>/ EVIDENCE</span></div><p>${esc(e.evidence.note)}</p><div class="evidence-links">${links(e.tools.flatMap(t => t.sources))}</div><a class="review-link" href="./docs/SCIENTIFIC_REVIEW.md" target="_blank" rel="noopener">Evidence labels & safety ↗</a></article>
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
  const query = ($("#global-search")?.value || "").trim().toLowerCase();
  const categories = ["All", ...new Set(CORE_TECHNIQUES.map(item => item.category))];
  const approaches = ["All", ...new Set(CORE_TECHNIQUES.map(item => item.approach))];
  const visible = CORE_TECHNIQUES.filter(item => {
    const guide = getTechniqueGuide(item.id);
    const categoryMatch = state.libraryCategory === "All" || item.category === state.libraryCategory;
    const approachMatch = state.libraryApproach === "All" || item.approach === state.libraryApproach;
    const guideText = guide ? [guide.aim, ...(guide.steps||[]), ...(guide.questions||[]), guide.review, guide.pitfalls] : [];
    const searchText = [item.title,item.methodType,item.approach,item.category,item.description,item.when,item.caution,item.evidenceNote,...guideText].join(" ").toLowerCase();
    return categoryMatch && approachMatch && (!query || searchText.includes(query));
  });
  const compass = [
    ["Understand a repeating pattern","Assessment & formulation","Map the sequence and what keeps it going."],
    ["Examine an appraisal or rule","Cognitive methods","Clarify the exact thought, meaning or assumption and test it fairly."],
    ["Test a prediction or change a habit","Behavioural methods","Use an observable, proportionate action to learn or practise a new response."],
    ["Work with a mental picture","Imagery & memory methods","Identify what an image means; specialist memory work requires trained care."],
    ["Interrupt worry or rigid attention","Attention & metacognitive methods","Change how attention engages with repetitive thinking."],
    ["Respond to intense emotion or urges","Emotion regulation & distress tolerance","Choose a skill that fits the facts, safety and immediate need."],
    ["Move towards a chosen direction","Acceptance & values","Make room for internal experiences and take a values-consistent step."],
    ["Handle a difficult interaction","Interpersonal & communication","Practise requests, boundaries, validation and repair where safe."]
  ];
  return `<section class="library-hero method-explorer-hero">
    <div class="eyebrow"><span class="eyebrow-dot"></span>METHOD EXPLORER / CLINICAL SKILL MAP</div>
    <h1>Explore the methods<span class="title-period">.</span></h1>
    <p>Go beyond a technique name. Each guide explains what the method targets, how to apply it, the questions that sharpen the work, what to review afterwards, and where its limits matter.</p>
    <div class="library-metrics"><span><strong>${CORE_TECHNIQUES.length}</strong> method guides</span><span><strong>${categories.length-1}</strong> intervention families</span><span><strong>${approaches.length-1}</strong> models / protocols</span><span><strong>${CORE_TECHNIQUES.filter(x=>x.methodType === "Specialist protocol component").length}</strong> specialist components</span></div>
  </section>
  <section class="method-compass">
    <div class="section-heading"><div><div class="eyebrow muted">CHOOSE BY THE QUESTION</div><h2>What are you trying to change?</h2><p>Start with the process maintaining the difficulty—not with the most familiar technique.</p></div><span class="section-index">01 / ORIENT</span></div>
    <div class="method-compass-grid">${compass.map(([title,family,note])=>`<button type="button" class="method-compass-card" data-library-category="${esc(family)}" data-reset-approach="true"><span>${esc(family)}</span><strong>${esc(title)}</strong><small>${esc(note)}</small></button>`).join("")}</div>
  </section>
  <div class="library-notice"><strong>How to use a method guide</strong><p>First clarify the target and the person's formulation. Then choose one method that fits, agree a small and safe practice, observe what happens, and review the learning. Similar-looking techniques may have different rationales across CBT, REBT, ACT, DBT, MCT, MBCT and schema therapy. A technique is not a treatment by itself.</p></div>
  <div class="library-toolbar">
    <div class="library-filter-block"><span class="library-filter-label">Filter by intervention family</span><div class="library-filters" role="group" aria-label="Filter methods by intervention family">${categories.map(category=>`<button type="button" class="library-filter ${state.libraryCategory===category?"active":""}" data-library-category="${esc(category)}">${esc(category)}</button>`).join("")}</div></div>
    <div class="library-filter-block"><span class="library-filter-label">Filter by therapeutic model or protocol</span><div class="library-filters library-approaches" role="group" aria-label="Filter methods by therapeutic model or protocol">${approaches.map(approach=>`<button type="button" class="library-filter ${state.libraryApproach===approach?"active":""}" data-library-approach="${esc(approach)}">${esc(approach)}</button>`).join("")}</div></div>
    <span class="library-result-count">${visible.length} OF ${CORE_TECHNIQUES.length} METHODS</span>
  </div>
  ${visible.length ? `<div class="library-grid method-guide-grid">${visible.map(item=>{
    const guide = getTechniqueGuide(item.id);
    return `<article class="library-card method-guide-card">
      <div class="library-card-meta"><span class="library-category">${esc(item.category)}</span><span class="library-class ${item.methodType === "Specialist protocol component" ? "specialist" : item.methodType === "Core CBT method" ? "core" : "related"}">${esc(item.methodType)}</span><span class="library-approach">${esc(item.approach)}</span></div>
      <h3>${esc(item.title)}</h3>
      <p class="method-card-aim">${esc(item.description)}</p>
      <div class="library-use"><strong>When it may fit</strong><span>${esc(item.when)}</span></div>
      <details class="method-explainer">
        <summary><span><b>Explore the full method</b><small>Rationale · sequence · questions · review · limits</small></span><span class="evidence-toggle" aria-hidden="true">+</span></summary>
        <div class="method-explainer-body">
          <section class="method-detail-block"><span class="method-detail-label">01 / TARGET AND RATIONALE</span><p>${esc(guide.aim)}</p></section>
          <section class="method-detail-block"><span class="method-detail-label">02 / HOW TO APPLY IT</span><ol class="method-procedure-list">${guide.steps.map((step,i)=>`<li><span>${String(i+1).padStart(2,"0")}</span><p>${esc(step)}</p></li>`).join("")}</ol></section>
          <section class="method-detail-block"><span class="method-detail-label">03 / QUESTIONS THAT SHARPEN THE WORK</span><ul class="method-question-list">${guide.questions.map(q=>`<li>${esc(q)}</li>`).join("")}</ul></section>
          <section class="method-detail-block"><span class="method-detail-label">04 / WHAT TO REVIEW</span><p>${esc(guide.review)}</p></section>
          <section class="method-detail-block method-pitfall-block"><span class="method-detail-label">05 / COMMON TRAPS AND BOUNDARIES</span><p>${esc(guide.pitfalls)}</p><p>${esc(item.caution)}</p></section>
          <section class="method-detail-block method-evidence-block"><span class="method-detail-label">06 / EVIDENCE AND SCOPE</span><p>${esc(guide.evidenceScope)}</p>${item.evidenceNote ? `<p>${esc(item.evidenceNote)}</p>` : ""}</section>
          <div class="technique-sources">${links(item.sources)}</div>
        </div>
      </details>
    </article>`;
  }).join("")}</div>` : `<div class="empty-state"><div class="empty-mark">00</div><h3>No matching methods</h3><p>Try another search term or select a different intervention family or model.</p></div>`}
  <div class="library-note"><strong>Clinical scope</strong><p>Match the method to the person's formulation, goals, preferences, culture, risk and access to care. Specialist protocol components require appropriate assessment and delivery. The evidence for a complete treatment package does not automatically establish the effectiveness of one isolated technique.</p><a href="./docs/SCIENTIFIC_REVIEW.md" target="_blank" rel="noopener">Evidence & safety guide ↗</a></div>`;
}

function planPage(e) {
  const done = e.plan.filter((_,i) => state.completed[`${e.id}:${i}`]).length;
  return `<section class="plan-page"><div class="tab-intro"><div><div class="eyebrow muted">PROGRESSIVE PRACTICE</div><h2>A plan you can work through</h2><p>This is a flexible skills-practice sequence, not a fixed clinical treatment protocol. Repeat or adapt each step.</p></div><div class="plan-progress"><strong>${done}/4</strong><span>steps complete</span></div></div><div class="large-progress-track"><span style="width:${done*25}%"></span></div><div class="plan-steps">${e.plan.map((p,i) => { const checked = !!state.completed[`${e.id}:${i}`]; return `<article class="plan-step ${checked ? "completed" : ""}"><button type="button" class="step-check ${checked ? "checked" : ""}" data-plan="${i}" aria-label="${checked ? "Mark as not complete" : "Mark as complete"}">${checked ? "✓" : ""}</button><div class="step-content"><div class="step-meta">STEP 0${i+1}</div><h3>${esc(p.title)}</h3><p>${esc(p.detail)}</p></div><span class="step-state">${checked ? "COMPLETED" : "UP NEXT"}</span></article>`; }).join("")}</div><div class="plan-note"><span>↗</span><p>Progress is saved only in this browser. Completion is a personal reminder, not a clinical measure of recovery.</p></div></section>`;
}
function journalPage() {
  const entries = [...state.entries].sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  const checkins = [...state.checkins].sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  const drafts = Object.entries(state.drafts || {}).sort((a,b) => String(b[1].updatedAt || "").localeCompare(String(a[1].updatedAt || "")));
  return `<section class="journal-page"><div class="tab-intro"><div><div class="eyebrow muted">PRIVATE PRACTICE SPACE</div><h2>Your notes & check-ins</h2><p>Entries are stored on this device in this browser. They are not sent to a server.</p></div><button class="outline-button" type="button" data-action="export">Export my data ↓</button></div>
  <div class="journal-summary"><div><strong>${entries.length}</strong><span>Saved exercises</span></div><div><strong>${checkins.length}</strong><span>Daily check-ins</span></div><div><strong>${drafts.length}</strong><span>Unfinished drafts</span></div><div><strong>${Object.values(state.completed).filter(Boolean).length}</strong><span>Plan steps checked</span></div></div>${renderCaseFilePanel()}
  ${drafts.length ? `<section class="journal-drafts"><div class="journal-section-title"><h3>Unfinished reflections</h3><span>${drafts.length} SAVED LOCALLY</span></div><div class="journal-draft-grid">${drafts.map(([key,draft]) => `<article class="journal-draft"><div class="entry-head"><span class="entry-category">UNFINISHED</span><time>${draft.updatedAt ? formatDate(draft.updatedAt) : "Saved draft"}</time></div><h4>${esc(draft.toolTitle || "Unfinished reflection")}</h4><p>Draft saved on this device. It is not encrypted.</p><div class="journal-draft-actions"><button type="button" class="primary-button compact" data-resume-draft="${esc(key)}">Resume draft</button><button type="button" class="delete-entry" data-draft-delete="${esc(key)}">Delete draft</button></div></article>`).join("")}</div></section>` : ""}
  <div class="journal-columns"><div><div class="journal-section-title"><h3>Exercise notes</h3><span>${entries.length} SAVED</span></div>${entries.length ? entries.map(entry => { const e = EMOTIONS.find(x => x.id === entry.emotionId); return `<article class="journal-entry"><div class="entry-head"><span class="entry-category">${esc(e?.name || (entry.emotionId === "formulation" ? "Thoughts, beliefs & schemas" : entry.emotionId === "couples" ? "Couples practice" : "Workspace"))}</span><time>${formatDate(entry.createdAt)}</time></div><h4>${esc(entry.toolTitle)}</h4><div class="entry-preview">${Object.entries(entry.values || {}).filter(([,v]) => String(v).trim()).slice(0,2).map(([k,v]) => `<p><b>${esc(k.replace(/([A-Z])/g," $1"))}</b> · ${esc(v)}</p>`).join("")}</div><button type="button" class="delete-entry" data-entry-delete="${entry.id}">Delete note</button></article>`; }).join("") : '<div class="empty-state"><div class="empty-mark">01</div><h3>No exercise notes yet</h3><p>Open a technique and save a reflection. Your notes will appear here.</p></div>'}</div>
  <div><div class="journal-section-title"><h3>Daily check-ins</h3><span>${checkins.length} SAVED</span></div>${checkins.length ? checkins.map(c => `<article class="checkin-entry"><div class="entry-head"><span class="entry-category">DAILY CHECK-IN</span><time>${formatDate(c.createdAt)}</time></div><div class="checkin-score">${c.level}<small>/ 10</small></div>${c.note ? `<p>${esc(c.note)}</p>` : ""}</article>`).join("") : '<div class="empty-state compact-empty"><div class="empty-mark">02</div><h3>No check-ins yet</h3><p>Use the daily check-in to notice how you are doing over time.</p></div>'}</div></div>
  <div class="data-controls"><div><strong>Your data, your choice</strong><p>Export a copy before clearing this browser's saved entries.</p></div><button type="button" class="danger-text-button" data-action="clear-data">Clear all local data</button></div></section>`;
}
function homePage() {
  const notes = state.entries.length;
  const done = Object.values(state.completed).filter(Boolean).length;
  const groups = [["Emotions", EMOTIONS.filter(e => e.group === "Emotions")], ["Patterns", EMOTIONS.filter(e => e.group === "Patterns")], ["Focused care", EMOTIONS.filter(e => e.group === "Focused care")]];
  return `<section class="home-hero"><div class="eyebrow"><span class="eyebrow-dot"></span>YOUR PERSONAL SKILLS SPACE</div><h1>Make room for a<br><span>different response.</span></h1><p>Understand what you feel. Explore the patterns around it. Practise a more deliberate way forward.</p><div class="home-hero-actions"><button class="primary-button" type="button" data-home-target="start">Choose a starting point →</button><button class="home-text-button" type="button" data-action="checkin">Start a daily check-in</button></div><div class="home-hero-art" aria-hidden="true"><div class="art-ring ring-a"></div><div class="art-ring ring-b"></div><div class="art-core">CBT<span>.</span></div></div></section>
  <section class="home-start-path" id="home-start-path"><div class="home-section-heading"><div><div class="eyebrow muted">START HERE</div><h2>What would you like to work on?</h2><p>You do not need to know a therapy term or choose the perfect exercise.</p></div></div><div class="home-start-grid">
    <button type="button" class="home-start-card" data-home-target="emotions"><span class="home-start-number">01</span><strong>Understand an emotion</strong><small>Explore anger, anxiety, sadness, fear, and other emotional experiences.</small><span class="home-start-arrow" aria-hidden="true">↗</span></button>
    <button type="button" class="home-start-card" data-home-target="patterns"><span class="home-start-number">02</span><strong>Explore a recurring pattern</strong><small>Work with rumination, self-esteem, perfectionism, beliefs, and habits.</small><span class="home-start-arrow" aria-hidden="true">↗</span></button>
    <button type="button" class="home-start-card" data-home-target="focused-care"><span class="home-start-number">03</span><strong>Understand a condition</strong><small>Explore specialist topics with clear boundaries around self-guided care.</small><span class="home-start-arrow" aria-hidden="true">↗</span></button>
    <button type="button" class="home-start-card" data-home-target="methods"><span class="home-start-number">04</span><strong>Learn a therapeutic method</strong><small>Understand what a method is for, how it works, and where it has limits.</small><span class="home-start-arrow" aria-hidden="true">↗</span></button>
  </div></section>
  <section class="home-stats"><div><span>YOUR PRACTICE</span><strong>${done}</strong><small>Plan steps checked</small></div><div><span>REFLECTIONS</span><strong>${notes}</strong><small>Exercises saved</small></div><div><span>EMOTION SPACES</span><strong>${EMOTIONS.length}</strong><small>Structured workspaces</small></div></section>
  ${renderHomePatternTools()}
  <section class="home-neuro-teaser"><div><div class="eyebrow muted">BRAIN, BODY & EMOTION</div><h2>Explore the neuroscience behind emotional patterns.</h2><p>Understand the interacting systems involved in each workspace—and practise skills that support more flexible responses.</p></div><button type="button" class="outline-button" data-tab="neuroscience">Explore neuroscience ↗</button></section>
  ${groups.map(([group,items], index) => `<section class="home-section ${group === "Focused care" ? "focus-section" : ""}" data-home-section="${group === "Emotions" ? "emotions" : group === "Patterns" ? "patterns" : "focused-care"}"><div class="home-section-heading"><div><div class="eyebrow muted">${index === 0 ? "START WITH WHAT YOU FEEL" : index === 1 ? "RECURRING THINKING PATTERNS" : "SPECIALISED PATTERNS"}</div><h2>${group === "Emotions" ? "Choose an emotion" : group === "Patterns" ? "Work with a pattern" : "Condition-focused spaces"}</h2><p>${group === "Focused care" ? "Disorder-specific methods with stronger clinical boundaries." : "Explore explanations, practical tools, and a structured plan."}</p></div><span>0${index+1} / ${group.toUpperCase()}</span></div><div class="${group === "Focused care" ? "focus-card-grid" : "emotion-card-grid"}">${items.map(e => group === "Focused care" ? `<button type="button" class="focus-card" data-emotion="${e.id}"><span class="focus-card-code">${e.initials}</span><strong>${esc(e.name)}</strong><small>${esc(e.evidence.label)}</small><span class="card-arrow">↗</span></button>` : `<button type="button" class="emotion-card" data-emotion="${e.id}"><span class="emotion-card-initial">${e.initials}</span><span class="emotion-card-copy"><strong>${esc(e.name)}</strong><small>${esc(e.subtitle)}</small></span><span class="emotion-card-arrow">↗</span></button>`).join("")}</div></section>`).join("")}
  <section class="home-disclaimer"><span class="disclaimer-mark">i</span><div><strong>Use this as a skills workspace, not a diagnosis.</strong><p>Self-guided exercises can support reflection and practice, but cannot assess risk, diagnose a condition, or replace personalised care. Some methods on this site are intended to be used with a trained practitioner.</p><a href="./docs/SCIENTIFIC_REVIEW.md" target="_blank" rel="noopener">Evidence & safety guide ↗</a></div></section>`;
}

function getLabDraft(id) {
  return state.labDrafts[id] || { values: {}, step: 0, completed: false, updatedAt: null, completedAt: null };
}
function labProgressLabel(lab) {
  const draft = getLabDraft(lab.id);
  const answered = Object.values(draft.values).filter(value => String(value).trim()).length;
  if (draft.completed) return "Reflection saved to your case file";
  if (answered) return `In progress · stage ${Math.min(draft.step + 1, lab.steps.length)} of ${lab.steps.length}`;
  return `${lab.steps.length} guided stages`;
}
function renderLabCard(lab, compact = false) {
  const draft = getLabDraft(lab.id);
  const answered = Object.values(draft.values).filter(value => String(value).trim()).length;
  const progress = draft.completed ? 100 : Math.round((Math.min(draft.step + 1, lab.steps.length) / lab.steps.length) * 100 * (answered ? 1 : 0));
  return `<article class="lab-hub-card ${compact ? "lab-hub-card-compact" : ""}">
    <div class="lab-hub-card-top"><span class="lab-number">${lab.number}</span><span class="lab-card-status">${draft.completed ? "SAVED" : answered ? "IN PROGRESS" : "GUIDED WORKSPACE"}</span></div>
    <h3>${esc(lab.title)}</h3><p>${esc(lab.subtitle)}</p>
    <div class="lab-card-progress" aria-label="${progress}% of stages"><span style="width:${progress}%"></span></div>
    <div class="lab-card-meta"><span>${labProgressLabel(lab)}</span><span>${lab.steps.length} stages</span></div>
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
      ["04","Behaviour","behaviour|copingResponse"],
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
    { from: "core-beliefs", to: "cognitive-formulation", fields: [["candidateBelief","personalMeaning"],["copingPattern","behaviour"]] }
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
  saveState(); render();
  page.scrollIntoView({ behavior: "smooth", block: "start" });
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
  if (state.activeLab) return renderLaboratoryWorkspace();
  const levels = FORMULATION_SECTIONS.find(x => x.id === "levels");
  const g = THOUGHT_SPOTTING_GUIDE;
  const families = groupExercises(FORMULATION_TOOLS);
  return '<section class="formulation-hero thought-guide-hero"><div class="eyebrow"><span class="eyebrow-dot"></span>COGNITIVE CONCEPTUALIZATION / PRACTICAL FIELD GUIDE</div><h1>Thoughts, beliefs & schemas<span class="title-period">.</span></h1><p>A practical system for noticing the cognition behind an emotional shift, separating it from feelings and facts, exploring its meaning, and deciding when a deeper belief formulation is actually useful.</p><div class="formulation-hero-metrics"><span><strong>' + FORMULATION_TOOLS.length + '</strong> guided tools</span><span><strong>' + g.protocol.length + '</strong> capture stages</span><span><strong>' + g.workedExamples.length + '</strong> worked examples</span></div></section>' +
  '<div class="formulation-notice"><strong>Start with a specific episode—not a diagnosis or a search for a hidden belief.</strong><p>Automatic thoughts may be words, images, predictions, memories or meanings. They are hypotheses about how a situation was appraised. A blank answer is acceptable. The goal is accurate observation and useful choice, not finding something negative in every feeling.</p></div>' +
  renderLabHubCards() +
  '<section class="thought-recognition-section"><div class="section-heading"><div><div class="eyebrow muted">01 / NOTICE THE CUE</div><h2>Where automatic thoughts show up</h2><p>Look for a shift in the response. The cue helps you locate the moment; it does not prove which thought occurred.</p></div><span class="section-index">RECOGNITION</span></div><div class="thought-cue-grid">' +
  g.recognitionCues.map((x,i)=>'<article class="thought-cue-card"><span class="cue-number">'+String(i+1).padStart(2,"0")+'</span><h3>'+esc(x.name)+'</h3><p>'+esc(x.detail)+'</p></article>').join("") +
  '</div></section>' +
  '<section class="thought-capture-section"><div class="section-heading"><div><div class="eyebrow muted">02 / CAPTURE THE MOMENT</div><h2>A seven-stage thought-spotting protocol</h2><p>Move from one concrete event to an accurate record. Do not rush to challenge a thought before you have identified it.</p></div><span class="section-index">FIELD SEQUENCE</span></div><ol class="thought-capture-timeline">' +
  g.protocol.map((x,i)=>'<li><span class="capture-step-number">'+String(i+1).padStart(2,"0")+'</span><div><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p></div></li>').join("") +
  '</ol><button class="primary-button" type="button" data-tool="formulation-thought-capture">Open guided thought capture <span aria-hidden="true">↗</span></button></section>' +
  '<section class="thought-types-section"><div class="section-heading"><div><div class="eyebrow muted">03 / RECOGNISE THE FORM</div><h2>Not every automatic thought is a sentence</h2><p>Capture the form that actually occurred; do not translate every experience into words if that changes its meaning.</p></div><span class="section-index">COGNITIVE FORMS</span></div><div class="thought-types-grid">' +
  g.cognitionTypes.map(x=>'<article class="thought-type-card"><h3>'+esc(x.name)+'</h3><blockquote>'+esc(x.example)+'</blockquote><p>'+esc(x.distinction)+'</p></article>').join("") +
  '</div></section>' +
  '<section class="thought-sort-section"><div class="section-heading"><div><div class="eyebrow muted">04 / SEPARATE THE COMPONENTS</div><h2>Thought, emotion, body and behaviour are not interchangeable</h2><p>A clear record prevents an emotion label or a physical sensation from being mistaken for the appraisal that may have accompanied it.</p></div><span class="section-index">DISTINCTIONS</span></div><div class="thought-sort-table">' +
  g.discrimination.map(x=>'<article class="thought-sort-row"><div><strong>'+esc(x.label)+'</strong><small>'+esc(x.test)+'</small></div><p>'+esc(x.example)+'</p></article>').join("") +
  '</div><button class="outline-button" type="button" data-tool="formulation-sort-episode">Practise sorting an episode</button></section>' +
  '<section class="thought-question-section"><div class="section-heading"><div><div class="eyebrow muted">05 / ASK BETTER QUESTIONS</div><h2>A question bank for different emotional contexts</h2><p>Use a few fitting prompts. Do not ask every question or lead the person towards a presumed answer.</p></div><span class="section-index">ELICITATION</span></div>' +
  g.questionBank.map((group,i)=>'<details class="thought-question-group" '+(i===0?'open':'')+'><summary><span><small>QUESTION SET '+String(i+1).padStart(2,"0")+'</small><b>'+esc(group.group)+'</b></span><span class="evidence-toggle" aria-hidden="true">+</span></summary><ul>'+group.questions.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ul></details>').join("") +
  '</section>' +
  '<section class="thought-troubleshooting-section"><div class="section-heading"><div><div class="eyebrow muted">06 / WHEN YOU GET STUCK</div><h2>Common difficulties—and what to try instead</h2><p>The answer is not to push harder. Change the question, return to the situation or stop when the process becomes unhelpful.</p></div><span class="section-index">TROUBLESHOOTING</span></div><div class="thought-troubleshooting-grid">' +
  g.troubleshooting.map(x=>'<article class="thought-troubleshooting-card"><h3>'+esc(x.problem)+'</h3><p>'+esc(x.response)+'</p></article>').join("") +
  '</div></section>' +
  '<section class="thought-examples-section"><div class="section-heading"><div><div class="eyebrow muted">07 / SEE THE DIFFERENCE</div><h2>Worked examples</h2><p>Each example separates the event, cognition, emotion, image, meaning and behaviour. The balanced response is not a claim that the feared interpretation is impossible.</p></div><span class="section-index">APPLICATION</span></div><div class="thought-example-grid">' +
  g.workedExamples.map((x,i)=>'<details class="thought-example-card" '+(i===0?'open':'')+'><summary><span><small>EXAMPLE '+String(i+1).padStart(2,"0")+'</small><b>'+esc(x.title)+'</b></span><span class="evidence-toggle" aria-hidden="true">+</span></summary><div class="thought-example-body">'+[['Situation',x.situation],['Emotion',x.emotion],['Automatic thought',x.thought],['Image',x.image],['Personal meaning',x.meaning],['Behaviour / urge',x.behaviour],['Balanced perspective',x.balanced],['Learning point',x.learning]].map(([k,v])=>'<div><strong>'+k+'</strong><p>'+esc(v)+'</p></div>').join("")+'</div></details>').join("") +
  '</div></section>' +
  '<section class="thought-record-section"><div class="section-heading"><div><div class="eyebrow muted">08 / RECORD AND EVALUATE</div><h2>A structured record—from capture to response</h2><p>Use this order to avoid jumping from an emotion straight to a positive alternative.</p></div><span class="section-index">RECORD QUALITY</span></div><ol class="thought-record-steps">' +
  g.thoughtRecord.map((x,i)=>'<li><span>'+String(i+1).padStart(2,"0")+'</span><div><strong>'+esc(x[0])+'</strong><p>'+esc(x[1])+'</p></div></li>').join("") +
  '</ol><button class="primary-button" type="button" data-tool="formulation-thought-record">Open thought record <span aria-hidden="true">↗</span></button></section>' +
  '<section class="belief-bridge-section"><div class="section-heading"><div><div class="eyebrow muted">09 / EXPLORE MEANING CAREFULLY</div><h2>From automatic thought to a broader belief</h2><p>Move deeper only when repeated examples support it and the exploration remains useful.</p></div><span class="section-index">FORMULATION</span></div><div class="belief-bridge-grid">' +
  g.beliefBridge.map((x,i)=>'<article class="belief-bridge-card"><span>'+String(i+1).padStart(2,"0")+'</span><h3>'+esc(x.level)+'</h3><blockquote>'+esc(x.example)+'</blockquote><p>'+esc(x.question)+'</p></article>').join("") +
  '</div><div class="belief-bridge-note">'+g.formulationPrinciples.map(x=>'<p>'+esc(x)+'</p>').join("")+'</div></section>' +
  '<section class="formulation-knowledge"><div class="section-heading"><div><div class="eyebrow muted">10 / KNOWLEDGE MAP</div><h2>Learn the wider cognitive model</h2><p>These concepts help organise repeated observations. They are not labels to assign after one event.</p></div><span class="section-index">CONCEPTS</span></div><div class="belief-level-grid">' +
  levels.points.map((x,i)=>'<article class="belief-level-card"><span>'+String(i+1).padStart(2,"0")+'</span><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p></article>').join("") +
  '</div><p class="formulation-section-note">'+esc(levels.body)+'</p><div class="formulation-citations">'+links(levels.sources)+'</div>' +
  FORMULATION_SECTIONS.filter(x=>x.id!=="levels").map((section,i)=>'<details class="formulation-knowledge-card" '+(i===0?'open':'')+'><summary><span><small>'+esc(section.kicker)+'</small><b>'+esc(section.title)+'</b></span><span class="evidence-toggle" aria-hidden="true">+</span></summary><div class="formulation-knowledge-body"><p>'+esc(section.body)+'</p><ul>'+section.points.map(([name,desc])=>'<li><strong>'+esc(name)+'</strong><span>'+esc(desc)+'</span></li>').join("")+'</ul><div class="technique-sources">'+links(section.sources)+'</div></div></details>').join("") +
  '</section>' +
  '<section class="formulation-tools"><div class="section-heading"><div><div class="eyebrow muted">11 / PRACTISE AND APPLY</div><h2>Tools for each stage</h2><p>Choose a tool that matches the question. You do not need to complete every worksheet.</p></div><span class="family-count">'+FORMULATION_TOOLS.length+' TOOLS</span></div>' +
  families.map(([family,tools])=>'<section class="exercise-family"><header class="exercise-family-heading"><div><span class="eyebrow muted">METHOD FAMILY</span><h3>'+esc(family)+'</h3><p>'+esc(EXERCISE_FAMILY_NOTES[family])+'</p></div><span class="family-count">'+tools.length+' TOOLS</span></header><div class="tool-grid">'+tools.map((tool,index)=>toolCard(tool,index,family)).join("")+'</div></section>').join("") +
  '</section>' +
  '<section class="formulation-boundary"><strong>Clinical boundaries and quality checks</strong><ul>'+g.clinicalBoundaries.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><div class="technique-sources">'+links(g.sources)+'</div><a href="./docs/SCIENTIFIC_REVIEW.md" target="_blank" rel="noopener">Evidence & safety guide ↗</a></section>';
}


function renderNeuroExerciseButtons(profile) {
  const emotion = EMOTIONS.find(item => item.id === profile.id);
  if (!emotion) return "";
  return profile.exercises.map(item => {
    const tool = emotion.tools.find(candidate => candidate.id === item.id);
    if (!tool) return "";
    return `<button type="button" class="neuro-exercise-link" data-neuro-tool="${esc(tool.id)}" data-neuro-emotion="${esc(profile.id)}"><span><b>${esc(tool.title)}</b><small>${esc(item.why)}</small></span><span aria-hidden="true">↗</span></button>`;
  }).join("");
}
function renderNeuroNetworkCard(network, compact = false) {
  return `<article class="neuro-network-card ${compact ? "compact" : ""}">
    <div class="neuro-network-title"><span class="neuro-network-mark">${esc(network.id.slice(0,2).toUpperCase())}</span><h3>${esc(network.title)}</h3></div>
    <p class="neuro-network-structures"><strong>Structures often studied</strong> ${esc(network.structures)}</p>
    <p>${esc(network.functions)}</p>
    <div class="neuro-practice-note"><strong>What to practise</strong><span>${esc(network.everydayPractice)}</span></div>
    <p class="neuro-boundary-inline">${esc(network.boundary)}</p>
  </article>`;
}
function renderNeuroProfileDetail(profile, compact = false) {
  const networks = profile.networks.map(getNeuralNetwork).filter(Boolean);
  return `<div class="neuro-profile-detail">
    <p class="neuro-profile-summary">${esc(profile.summary)}</p>
    <div class="neuro-profile-meta"><span>FUNCTIONAL NETWORKS OF INTEREST</span><div class="neuro-tags">${networks.map(network => `<span>${esc(network.title)}</span>`).join("")}</div></div>
    <div class="neuro-profile-network-grid">${networks.map(network => renderNeuroNetworkCard(network,true)).join("")}</div>
    <div class="neuro-practice-layout">
      <section class="neuro-practice-card"><span class="eyebrow muted">SKILLS TO PRACTISE</span><h4>Train the function in everyday life</h4><ul>${profile.practice.map(item => `<li>${esc(item)}</li>`).join("")}</ul><p class="neuro-no-region-note">These activities practise psychological and behavioural skills. They do not selectively target or strengthen a named brain region.</p></section>
      <section class="neuro-exercises-card"><span class="eyebrow muted">LINKED CBT EXERCISES</span><h4>Practise in this workspace</h4><div class="neuro-exercise-list">${renderNeuroExerciseButtons(profile)}</div></section>
    </div>
    <aside class="neuro-evidence-note"><strong>What the neuroscience does—and does not—say</strong><p>${esc(profile.researchNote)}</p></aside>
  </div>`;
}
function renderNeuroscienceHub() {
  const groups = ["Emotions","Patterns","Focused care"];
  return `<section class="neuro-page">
    <header class="neuro-hero">
      <div class="eyebrow"><span class="eyebrow-dot"></span>BRAIN, BODY & EMOTION</div>
      <h1>Neuroscience of emotion<span class="title-period">.</span></h1>
      <p>Explore the brain and body systems involved in emotional experience, then practise skills that help you respond more flexibly. Every profile links the relevant research themes to existing CBT exercises.</p>
      <div class="neuro-hero-meta"><span><b>${NEURAL_NETWORKS.length}</b> interacting systems</span><span><b>${NEUROSCIENCE_PROFILES.length}</b> emotional and clinical workspaces</span><span><b>${NEUROSCIENCE_PROFILES.reduce((n,p)=>n+p.exercises.length,0)}</b> linked exercises</span></div>
    </header>
    <aside class="neuro-science-principle">
      <div class="neuro-principle-mark">i</div>
      <div><strong>There is no single brain part responsible for each emotion.</strong><p>Fear, anger, shame, sadness and other feelings emerge from interacting systems for threat, body-state processing, memory, social meaning, reward and cognitive control. The amygdala is not simply a “fear centre”, and activity in a brain region does not by itself reveal what a person is feeling.</p><p>So the exercises below do not claim to strengthen the amygdala, insula, or prefrontal cortex directly. They train relevant skills—such as attention shifting, reappraisal, context learning, behavioural activation, and response flexibility—that involve distributed networks.</p></div>
    </aside>
    <section class="neuro-atlas-section">
      <div class="section-heading"><div><div class="eyebrow muted">01 / THE SHARED SYSTEMS</div><h2>Brain networks that work together</h2><p>These systems contribute to several emotions; none belongs to only one feeling.</p></div><span class="section-index">NETWORK ATLAS</span></div>
      <div class="neuro-network-atlas">${NEURAL_NETWORKS.map(network => `<details class="neuro-atlas-item"><summary><span><small>FUNCTIONAL NETWORK</small><b>${esc(network.title)}</b></span><span class="evidence-toggle" aria-hidden="true">+</span></summary><div>${renderNeuroNetworkCard(network)}</div></details>`).join("")}</div>
    </section>
    ${groups.map((group,index) => {
      const profiles = NEUROSCIENCE_PROFILES.filter(profile => profile.category === group);
      return `<section class="neuro-emotion-section"><div class="section-heading"><div><div class="eyebrow muted">0${index+2} / ${group.toUpperCase()}</div><h2>${group === "Emotions" ? "Core emotional experiences" : group === "Patterns" ? "Recurring psychological patterns" : "Condition-focused workspaces"}</h2><p>${group === "Focused care" ? "These profiles explain research themes, not a diagnosis or a substitute for specialist care." : "Open a profile to see the networks studied, useful skills to practise, and exercises already available in this workspace."}</p></div><span class="section-index">${String(profiles.length).padStart(2,"0")} PROFILES</span></div><div class="neuro-profile-list">${profiles.map(profile => {
        const nets = profile.networks.map(getNeuralNetwork).filter(Boolean);
        return `<details class="neuro-profile-accordion"><summary><span class="neuro-profile-summary-title"><b>${esc(profile.name)}</b><small>${esc(nets.map(network=>network.title).join(" · "))}</small></span><span class="neuro-profile-open">Explore <span aria-hidden="true">＋</span></span></summary>${renderNeuroProfileDetail(profile,true)}<div class="neuro-profile-footer"><button type="button" class="outline-button" data-neuro-emotion="${esc(profile.id)}">Open ${esc(profile.name)} workspace ↗</button></div></details>`;
      }).join("")}</div></section>`;
    }).join("")}
    <section class="neuro-method-note"><strong>How to use this section</strong><p>Use neuroscience as an explanatory map, not as an individual assessment. Neuroimaging studies describe average patterns across groups and tasks; they cannot tell you which region is “causing” your emotion. Choose exercises because they train a useful, evidence-informed skill—not because they are advertised as brain training.</p><div class="technique-sources">${links(NEUROSCIENCE_SOURCES)}</div><a href="./docs/NEUROSCIENCE_REVIEW.md" target="_blank" rel="noopener">Read the neuroscience evidence and limitations ↗</a></section>
  </section>`;
}
function renderEmotionNeuroscience(emotion) {
  const profile = getNeuroscienceProfile(emotion.id);
  if (!profile) return `<section class="neuro-emotion-page"><div class="empty-state"><h3>Neuroscience profile not available</h3><p>This workspace does not yet have a dedicated neuroscience profile.</p><button type="button" class="outline-button" data-tab="neuroscience">Explore the neuroscience library</button></div></section>`;
  return `<section class="neuro-emotion-page">
    <div class="neuro-emotion-heading"><div><div class="eyebrow muted">BRAIN & SKILLS / ${esc(profile.category.toUpperCase())}</div><h2>What neuroscience can tell us about ${esc(profile.name.toLowerCase())}</h2><p>Research themes and practical skills connected to this workspace—not a brain scan or a diagnosis.</p></div><button type="button" class="neuro-back-link" data-tab="neuroscience">All neuroscience profiles ↗</button></div>
    ${renderNeuroProfileDetail(profile)}
    <div class="neuro-all-sources"><strong>Core sources</strong><div class="technique-sources">${links(NEUROSCIENCE_SOURCES)}</div></div>
  </section>`;
}

function render() {
  renderSidebar(); renderHeader(); renderSearchResults();
  if (state.tab !== "breathing") unmountBreathingExperience();
  if (state.tab === "home") page.innerHTML = homePage();
  else if (state.tab === "journal") page.innerHTML = journalPage();
  else if (state.tab === "library") page.innerHTML = renderTechniqueLibrary();
  else if (state.tab === "formulation") page.innerHTML = renderFormulationHub();
  else if (state.tab === "couples") page.innerHTML = renderCouplesPage();
  else if (state.tab === "neuroscience") page.innerHTML = renderNeuroscienceHub();
  else if (state.tab === "breathing") { page.innerHTML = renderBreathingPage(); mountBreathingExperience(page); }
  else {
    const e = activeEmotion();
    page.innerHTML = hero(e) + tabs() + (state.tab === "techniques" ? techniques(e) : state.tab === "plan" ? planPage(e) : state.tab === "brain" ? renderEmotionNeuroscience(e) : overview(e));
  }
}
function openTool(id) {
  const isFormulation = state.tab === "formulation";
  const isCouples = state.tab === "couples";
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
      : `<aside class="practice-safety-notice" role="note"><strong>Use this as a learning aid</strong><p>This exercise is for reflection and skills practice. It is not a diagnosis or a substitute for personalised care. Stop if the exercise increases distress.</p></aside>`;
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
function action(name) {
  if (name === "checkin") openCheckin();
  if (name === "privacy") openPrivacy();
  if (name === "export") exportData();
  if (name === "close-dialog") dialog.close();
  if (name === "clear-data" && confirm("Delete all saved notes, check-ins, and plan progress from this browser? This cannot be undone.")) {
    const previous = state;
    state = { ...defaults, active:previous.active, tab:"journal" };
    if (!saveState()) { state = previous; return; }
    render(); toast("Local workspace data cleared.");
  }
}
document.addEventListener("click", event => {
  const breathingNav = event.target.closest("[data-breathing-nav]");
  if (breathingNav) {
    event.preventDefault();
    state.tab = "breathing";
    saveState();
    render();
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
    saveState(); render();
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
      render();
      page.scrollIntoView({ behavior:"smooth", block:"start" });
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
    saveState(); render(); return;
  }
  const neuroTool = event.target.closest("[data-neuro-tool]");
  if (neuroTool) {
    state.active = neuroTool.dataset.neuroEmotion;
    state.tab = "overview";
    saveState(); render(); openTool(neuroTool.dataset.neuroTool);
    return;
  }
  const neuroEmotion = event.target.closest("[data-neuro-emotion]");
  if (neuroEmotion) {
    state.active = neuroEmotion.dataset.neuroEmotion;
    state.tab = "brain";
    saveState(); render(); page.scrollIntoView({ behavior:"smooth", block:"start" });
    return;
  }
  const labOpen = event.target.closest("[data-lab-open]");
  if (labOpen) { openLaboratory(labOpen.dataset.labOpen); return; }
  const labBack = event.target.closest("[data-lab-back]");
  if (labBack) { state.activeLab = null; saveState(); render(); page.scrollIntoView({ behavior:"smooth", block:"start" }); return; }
  const labStep = event.target.closest("[data-lab-step]");
  if (labStep && !labStep.disabled) {
    const lab = getLaboratory(state.activeLab), nextStep = Number(labStep.dataset.labStep);
    if (lab && Number.isInteger(nextStep) && nextStep >= 0 && nextStep <= getLabDraft(lab.id).step) {
      getLabDraft(lab.id).step = nextStep; saveState(); render();
    }
    return;
  }
  if (event.target.closest("[data-lab-prev]")) {
    const lab = getLaboratory(state.activeLab);
    if (lab) { const draft = getLabDraft(lab.id); draft.step = Math.max(0,draft.step - 1); draft.updatedAt = new Date().toISOString(); saveState(); render(); }
    return;
  }
  if (event.target.closest("[data-lab-next]")) {
    const lab = getLaboratory(state.activeLab);
    if (lab) { const draft = getLabDraft(lab.id); draft.step = Math.min(lab.steps.length - 1,draft.step + 1); draft.updatedAt = new Date().toISOString(); saveState(); render(); page.scrollIntoView({ behavior:"smooth", block:"start" }); }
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
      render(); toast("Laboratory draft reset.");
    }
    return;
  }
  const emotion = event.target.closest("[data-emotion]");
  if (emotion) {
    state.active = emotion.dataset.emotion; state.tab = "overview"; saveState(); render();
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
  if (coupleCategory) { state.coupleCategory = coupleCategory.dataset.coupleCategory; saveState(); render(); return; }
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
    render();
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
  if (event.target.closest("[data-home]")) { state.tab = "home"; saveState(); render(); }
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
$("#global-search").addEventListener("input", () => { renderSearchResults(); if (state.tab === "library") page.innerHTML = renderTechniqueLibrary(); });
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
$("#open-sidebar").addEventListener("click", () => { $("#sidebar").classList.add("sidebar-open"); $("#sidebar-scrim").classList.add("visible"); });
$("#close-sidebar").addEventListener("click", () => { $("#sidebar").classList.remove("sidebar-open"); $("#sidebar-scrim").classList.remove("visible"); });
$("#sidebar-scrim").addEventListener("click", () => { $("#sidebar").classList.remove("sidebar-open"); $("#sidebar-scrim").classList.remove("visible"); });
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) { event.preventDefault(); $("#global-search").focus(); }
  if (event.key === "Escape") { $("#sidebar").classList.remove("sidebar-open"); $("#sidebar-scrim").classList.remove("visible"); }
});
render();

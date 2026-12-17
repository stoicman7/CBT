import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { EMOTIONS, SOURCES, WORKSHEETS } from "../data.js";
import { CORE_TECHNIQUES } from "../technique-library.js";
import { FORMULATION_SECTIONS, FORMULATION_TOOLS } from "../formulation.js";
import { PSYCHOLOGICAL_LABS, LABORATORY_IDS, getLaboratory } from "../psychological-labs.js";
import { NEUROSCIENCE_PROFILES, NEURAL_NETWORKS, NEUROSCIENCE_SOURCES, getNeuroscienceProfile, getNeuralNetwork } from "../neuroscience.js";
import { TECHNIQUE_GUIDES, getTechniqueGuide } from "../technique-guides.js";
import { THOUGHT_SPOTTING_GUIDE } from "../automatic-thought-guide.js";
import { EXERCISE_FAMILY_ORDER, exerciseFamily, groupExercises } from "../exercise-taxonomy.js";
import { COUPLE_EXERCISES as CORE_COUPLE_EXERCISES } from "../couples.js";
import { COUPLE_ADVANCED_EXERCISES } from "../couples-advanced.js";
import { BREATHING_SHAPES, BREATHING_DEFAULT_RHYTHM, BREATHING_DEFAULT_COLORS, renderBreathingPage } from "../breathing.js";
import { BREATHING_PRESETS, BREATHING_METHODS, BREATHING_SOURCES } from "../breathing-evidence.js";
const COUPLE_EXERCISES = [...CORE_COUPLE_EXERCISES, ...COUPLE_ADVANCED_EXERCISES];

assert.ok(EMOTIONS.length >= 26, "The library should contain a broad set of emotion spaces.");
const ids = EMOTIONS.map(item => item.id);
assert.equal(new Set(ids).size, ids.length, "Emotion IDs must be unique.");


assert.equal(PSYCHOLOGICAL_LABS.length, 3, "The product should expose three connected psychological laboratories.");
assert.equal(new Set(LABORATORY_IDS).size, 3, "Laboratory IDs must be unique.");
for (const lab of PSYCHOLOGICAL_LABS) {
  assert.ok(lab.title && lab.shortTitle && lab.description && lab.purpose && lab.safety, "Laboratory needs purpose, description, and safety boundaries: " + lab.id);
  assert.ok(lab.steps.length >= 6, "Each laboratory should offer a meaningful guided sequence: " + lab.id);
  const fieldIds = new Set();
  for (const step of lab.steps) {
    assert.ok(step.title && step.intro && step.fields.length, "Every laboratory stage needs guidance and fields: " + lab.id);
    for (const field of step.fields) {
      assert.ok(field.id && field.label && field.question, "Laboratory fields need clear labels and prompts: " + lab.id);
      assert.ok(!fieldIds.has(field.id), "Field IDs must be unique within a laboratory: " + lab.id + "/" + field.id);
      fieldIds.add(field.id);
      if (field.type === "select") assert.ok(Array.isArray(field.options) && field.options.length, "Select fields need options: " + field.id);
      if (field.type === "range") assert.ok(Number.isFinite(field.min) && Number.isFinite(field.max) && field.min < field.max, "Range fields need valid bounds: " + field.id);
    }
  }
  assert.ok(lab.related.length >= 1, "Each laboratory needs a connected next step: " + lab.id);
  for (const related of lab.related) assert.ok(getLaboratory(related.id), "Unknown connected laboratory: " + related.id);
}
assert.ok(getLaboratory("cognitive-formulation").steps.some(step => step.fields.some(field => field.id === "tentativeCycle")), "Cognitive formulation must map a possible maintenance cycle.");
assert.ok(getLaboratory("thought-restructuring").steps.some(step => step.fields.some(field => field.id === "balancedAlternative")), "Thought restructuring must include a credible balanced alternative.");
assert.ok(getLaboratory("core-beliefs").steps.some(step => step.fields.some(field => field.id === "exceptionsAndContext")), "Belief exploration must examine exceptions and context.");
const labsAppSource = await readFile(new URL("../app.js", import.meta.url), "utf8");
const labsStyleSource = await readFile(new URL("../styles.css", import.meta.url), "utf8");
assert.ok(labsAppSource.includes("function renderLaboratoryWorkspace"), "Dedicated guided laboratory workspace must render.");
assert.ok(labsAppSource.includes("function renderLabLiveMap") && labsAppSource.includes("function updateLabLiveMap"), "Laboratories must show live, editable working maps.");
assert.ok(labsAppSource.includes("renderLabLiveMap(lab,draft)"), "The current laboratory must render its live map.");
assert.ok(labsAppSource.includes("function updateLabField"), "Laboratory drafts must autosave locally.");
assert.ok(labsAppSource.includes("function completeLaboratory"), "Completed laboratory reflections must be saved to the case file.");
assert.ok(labsAppSource.includes("labDrafts:state.labDrafts"), "Laboratory drafts must be included in the user's data export.");
assert.ok(labsAppSource.includes("function renderCaseFilePanel"), "The journal must expose the private psychological case file.");
assert.ok(labsStyleSource.includes(".lab-workspace-grid"), "The guided laboratory needs its split desktop workspace.");
assert.ok(labsStyleSource.includes(".lab-live-map-panel"), "The live map needs a dedicated presentation.");
assert.ok(labsStyleSource.includes("@media (max-width: 650px)"), "The guided laboratory needs mobile layout rules.");
assert.ok(labsStyleSource.includes("--red: #950606"), "The primary interface accent should use the requested dark red.");


assert.equal(NEURAL_NETWORKS.length, 10, "The neuroscience atlas should define ten shared functional systems.");
assert.equal(new Set(NEURAL_NETWORKS.map(item => item.id)).size, NEURAL_NETWORKS.length, "Neural network IDs must be unique.");
assert.equal(NEUROSCIENCE_PROFILES.length, EMOTIONS.length, "Every existing emotion or condition workspace must have a neuroscience profile.");
assert.equal(new Set(NEUROSCIENCE_PROFILES.map(item => item.id)).size, NEUROSCIENCE_PROFILES.length, "Neuroscience profile IDs must be unique.");
for (const profile of NEUROSCIENCE_PROFILES) {
  const emotion = EMOTIONS.find(item => item.id === profile.id);
  assert.ok(emotion, "Neuroscience profile must match an existing workspace: " + profile.id);
  assert.equal(profile.name, emotion.name, "Neuroscience display names must match workspace labels: " + profile.id);
  assert.equal(profile.category, emotion.group, "Neuroscience groups must match workspace categories: " + profile.id);
  assert.ok(profile.summary && profile.researchNote && profile.practice.length >= 2, "Profile needs a summary, research caveat and skills to practise: " + profile.id);
  assert.ok(profile.networks.length >= 2, "Each profile should connect to several interacting systems: " + profile.id);
  for (const networkId of profile.networks) assert.ok(getNeuralNetwork(networkId), "Unknown neural network in " + profile.id + ": " + networkId);
  assert.ok(profile.exercises.length >= 2, "Each profile must link to existing exercises: " + profile.id);
  for (const exercise of profile.exercises) {
    assert.ok(emotion.tools.some(tool => tool.id === exercise.id), "Neuroscience exercise must link to a real workspace tool: " + profile.id + "/" + exercise.id);
    assert.ok(exercise.why && exercise.why.length > 20, "Exercise rationale should be explained: " + profile.id + "/" + exercise.id);
  }
}
for (const network of NEURAL_NETWORKS) {
  assert.ok(network.title && network.structures && network.functions && network.everydayPractice && network.boundary, "Network needs structures, functions, practice and limitations: " + network.id);
}
for (const sourceId of NEUROSCIENCE_SOURCES) assert.ok(SOURCES[sourceId], "Unknown neuroscience source: " + sourceId);
assert.ok(getNeuroscienceProfile("anger") && getNeuroscienceProfile("psychosis-cbt"), "Neuroscience lookup should cover ordinary emotions and specialist workspaces.");
const neuroscienceAppSource = await readFile(new URL("../app.js", import.meta.url), "utf8");
const breathingAppSource = neuroscienceAppSource;
const neuroscienceStyleSource = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const neuroscienceIndexSource = await readFile(new URL("../index.html", import.meta.url), "utf8");
assert.ok(neuroscienceAppSource.includes("function renderNeuroscienceHub"), "The central neuroscience atlas must render.");
assert.ok(neuroscienceAppSource.includes("function renderEmotionNeuroscience"), "Each emotion workspace must have its own neuroscience view.");
assert.ok(neuroscienceAppSource.includes("data-neuro-tool"), "Neuroscience profiles must open their linked CBT exercises.");
assert.ok(neuroscienceAppSource.includes("data-neuro-emotion"), "Neuroscience profiles must navigate to emotion-specific views.");
assert.ok(neuroscienceAppSource.includes("NEUROSCIENCE_SOURCES"), "Neuroscience claims must expose their references.");
assert.ok(neuroscienceIndexSource.includes('data-tab="neuroscience"'), "The neuroscience atlas must be reachable from the sidebar.");
const tabDispatchPosition = neuroscienceAppSource.indexOf('const tab = event.target.closest("[data-tab]")');
const emotionDispatchPosition = neuroscienceAppSource.indexOf('const emotion = event.target.closest("[data-emotion]")');
assert.ok(tabDispatchPosition >= 0 && tabDispatchPosition < emotionDispatchPosition, "Explicit section navigation must be handled before emotion navigation.");
assert.equal((neuroscienceAppSource.match(/!\["home","journal","library","formulation","couples","neuroscience","breathing"\]\.includes\(state\.tab\)/g) || []).length, 2, "Emotion navigation must not mark Anger as the current page inside a dedicated workspace.");
assert.ok(neuroscienceStyleSource.includes(".neuro-network-atlas") && neuroscienceStyleSource.includes(".neuro-profile-list"), "Neuroscience must have dedicated atlas and profile layouts.");
assert.ok(neuroscienceStyleSource.includes("@media (max-width: 760px)"), "Neuroscience must include mobile layout rules.");
assert.ok(!/one brain region is responsible for each emotion/i.test(neuroscienceAppSource), "The interface must not present one-region/one-emotion claims.");

const allowedLevels = new Set(["strong", "moderate", "foundational", "limited"]);
const toolIds = new Set();

for (const emotion of EMOTIONS) {
  assert.ok(emotion.name && emotion.subtitle && emotion.description, "Missing core content for " + emotion.id);
  assert.ok(allowedLevels.has(emotion.evidence.level), "Invalid evidence label for " + emotion.id);
  assert.ok(emotion.evidence.note.length > 40, "Evidence note too short for " + emotion.id);
  assert.equal(emotion.plan.length, 4, emotion.id + " must have a four-step plan");
  assert.ok(emotion.focus.length >= 3, emotion.id + " needs practical focus areas");
  assert.ok(emotion.caution.length > 30, emotion.id + " needs a safety boundary");
  for (const tool of emotion.tools) {
    assert.ok(!toolIds.has(tool.id), "Tool ID is duplicated: " + tool.id);
    toolIds.add(tool.id);
    assert.ok(WORKSHEETS[tool.worksheet], "Missing worksheet " + tool.worksheet + " for " + tool.id);
    assert.ok(tool.steps.length >= 3, "Tool " + tool.id + " needs practical steps");
    assert.ok(tool.when && tool.evidence, "Tool " + tool.id + " needs usage and evidence notes");
    for (const sourceId of tool.sources) assert.ok(SOURCES[sourceId], "Unknown source " + sourceId + " used by " + tool.id);
  }
}

assert.equal(toolIds.size, 192, "The emotion workspaces should contain 192 unique interactive tools.");
assert.ok(EMOTIONS.find(item => item.id === "health-anxiety"), "Health anxiety workspace should be present.");
assert.ok(EMOTIONS.find(item => item.id === "health-anxiety").tools.length >= 3, "Health anxiety needs dedicated tools.");
assert.ok(EMOTIONS.find(item => item.id === "health-anxiety").caution.toLowerCase().includes("medical care"), "Health anxiety must preserve medical-care safeguards.");
for (const prefix of ["anger-trigger","anger-early","anger-rumination","anger-boundary","anger-consequence","anger-repair","stress-demand","stress-problem","stress-time","stress-perfectionism","stress-recovery","stress-worry","anxiety-maintenance","anxiety-reassurance","anxiety-attention","anxiety-coping","anxiety-post","anxiety-behavioural","fear-expectancy","fear-context","fear-safety","fear-approach","fear-imaginal","fear-learning","anger-interpretation-check","anger-need-request","anger-pause-return","anger-vulnerability-plan","stress-control-influence-map","stress-priority-triage","stress-anticipatory-plan","stress-workload-conversation","anxiety-avoidance-cost-map","anxiety-worry-trigger-chain","anxiety-coping-evidence-log","anxiety-valued-approach-step","fear-real-risk-check","fear-coping-prediction-review","fear-values-approach-choice","fear-setback-reengagement","social-anxiety-safety-map","social-anxiety-anticipatory-review","social-anxiety-conversation-experiment","social-anxiety-impression-evidence","social-anxiety-core-rule-test","social-anxiety-video-feedback-prep","embarrassment-event-review","embarrassment-audience-test","embarrassment-replay","embarrassment-proportionate-repair","panic-act-respond-to-the-moment","ocd-values-alongside-erp","trauma-present-time-orientation","sleep-worry-and-belief-review","health-anxiety-metacognitive-loop","adhd-implementation-intention","bfrb-trigger-and-context-map","ed-session-preparation","psychosis-coping-review"]) {
  const tool = EMOTIONS.flatMap(item => item.tools).find(item => item.id.startsWith(prefix));
  assert.ok(tool && tool.steps.length >= 5, "New focused-audit tools must contain at least five steps: " + prefix);
}


for (const schemaId of ["angerSkills","stressPlan","anxietyExperiment","fearPractice","socialAnxiety","embarrassment"]) {
  const schema = WORKSHEETS[schemaId];
  assert.ok(schema && schema.title && schema.intro, "Missing dedicated worksheet schema: " + schemaId);
  assert.ok(schema.fields.length >= 5, "Dedicated worksheet needs enough reflection prompts: " + schemaId);
  const fieldIds = schema.fields.map(([field]) => field);
  assert.equal(new Set(fieldIds).size, fieldIds.length, "Worksheet field IDs must be unique: " + schemaId);
  assert.ok(schema.fields.every(([field,label]) => field && label), "Worksheet labels must be complete: " + schemaId);
}

const embarrassmentWorkspace = EMOTIONS.find(item => item.id === "embarrassment");
assert.ok(embarrassmentWorkspace, "The separate embarrassment workspace should be present.");
assert.equal(embarrassmentWorkspace.tools.length, 4, "Embarrassment should have four dedicated tools.");
assert.equal(embarrassmentWorkspace.evidence.level, "foundational", "Embarrassment must not be presented as a validated stand-alone treatment.");
assert.ok(embarrassmentWorkspace.evidence.note.toLowerCase().includes("no universal stand-alone cbt"), "Embarrassment evidence must distinguish emotion research from treatment evidence.");
assert.ok(embarrassmentWorkspace.caution.toLowerCase().includes("social anxiety"), "Embarrassment must preserve the boundary with clinical social-anxiety care.");

const socialWorkspace = EMOTIONS.find(item => item.id === "social-anxiety");
assert.ok(socialWorkspace, "The social-anxiety workspace should be present.");
assert.equal(socialWorkspace.tools.length, 12, "Social anxiety should contain twelve dedicated tools.");
assert.ok(socialWorkspace.tools.some(tool => tool.id === "social-anxiety-video-feedback-prep"), "The social-anxiety workspace should include clinician-guided video-feedback preparation.");
for (const requiredId of ["anger","stress","fear","anxiety"]) {
  const workspace = EMOTIONS.find(item => item.id === requiredId);
  assert.ok(workspace.tools.length >= 13, requiredId + " must contain at least thirteen dedicated tools.");
  assert.equal(new Set(workspace.tools.map(tool => tool.id)).size, workspace.tools.length, requiredId + " tool IDs must be unique.");
  for (const tool of workspace.tools) {
    assert.ok(tool.description.length > 45, requiredId + " tool descriptions must be substantive: " + tool.id);
    assert.ok(tool.steps.length >= 3, requiredId + " tools must contain at least three actionable steps: " + tool.id);
    assert.ok(tool.sources.length >= 1, requiredId + " tools must cite at least one source: " + tool.id);
  }
}
const styleSource = await readFile(new URL("../styles.css", import.meta.url), "utf8");
assert.match(styleSource, /\.tool-card > p\s*\{[^}]*font-size:\s*17px/s, "Exercise card descriptions must match the main reading size.");
assert.match(styleSource, /\.form-field textarea\s*\{[^}]*font-size:\s*17px/s, "Worksheet inputs must be comfortably readable.");
assert.match(styleSource, /\.dialog-method ol,?\s*\.worksheet-evidence p\s*\{[^}]*font-size:\s*16px/s, "Legacy instruction styles must remain readable.");
assert.match(styleSource, /\.practice-step-list li p\s*\{[^}]*font-size:\s*17px/s, "Exercise steps must use the main reading size in separate cards.");
assert.match(styleSource, /\.reflection-field-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2/s, "Reflection fields should use a structured desktop grid.");
assert.match(styleSource, /\.technique-expand summary/, "Technique steps should use progressive disclosure.");


assert.ok(EMOTIONS.length >= 25, "The expanded specialist-workspace set should be present.");
for (const required of ["chronic-pain","adult-adhd","body-focused-repetitive-behaviours","substance-use","eating-disorder-cbt","prolonged-grief","psychosis-cbt"]) {
  assert.ok(EMOTIONS.find(item => item.id === required), "Missing specialist workspace: " + required);
}
assert.ok(EMOTIONS.find(item => item.id === "psychosis-cbt").caution.toLowerCase().includes("not self-help treatment"));
assert.ok(EMOTIONS.find(item => item.id === "eating-disorder-cbt").caution.toLowerCase().includes("calorie"));
assert.ok(EMOTIONS.find(item => item.id === "substance-use").caution.toLowerCase().includes("withdrawal"));
assert.ok(EMOTIONS.find(item => item.id === "body-focused-repetitive-behaviours").tools.some(tool => tool.id === "bfrb-competing-response"));

assert.ok(CORE_TECHNIQUES.length >= 91, "The searchable technique directory should contain at least 91 methods.");
const appSource = await readFile(new URL("../app.js", import.meta.url), "utf8");
const indexSource = await readFile(new URL("../index.html", import.meta.url), "utf8");
assert.ok(appSource.includes("function showDialogWithFocus"), "Exercise dialogs should focus their heading when opened.");
assert.ok(appSource.includes("practice-safety-notice"), "Exercise dialogs must repeat relevant safety and scope guidance.");
assert.ok(appSource.includes("data-draft-key") && appSource.includes("data-resume-draft"), "Worksheet drafts must be autosaved and resumable from the journal.");
assert.ok(appSource.includes("drafts:state.drafts"), "Worksheet drafts must be included in user exports.");
assert.ok(appSource.includes("Local storage is not encrypted"), "The privacy dialog must explain that local storage is not encrypted.");
assert.ok(!indexSource.includes('role="combobox"') && !indexSource.includes('role="listbox"'), "Search should use standard input and button semantics, not a partial ARIA combobox.");
assert.ok(appSource.includes('data-home-target="start"') && appSource.includes('data-home-target="focused-care"'), "The home page should provide clear starting routes.");
assert.ok(indexSource.includes('aria-live="polite"'), "Search results should be announced when they update.");
assert.ok(styleSource.includes(".icon-button { width: 44px; height: 44px;"), "Compact icon controls must meet a 44px minimum touch target.");
assert.ok(indexSource.includes('data-tab="formulation"'), "The thoughts and beliefs hub must be accessible from the sidebar.");
assert.ok(appSource.includes("function renderTechniqueLibrary()"), "The technique directory renderer should exist.");
assert.ok(appSource.includes("TECHNIQUE_GUIDES"), "The method explorer should load detailed guides.");
assert.ok(appSource.includes("function renderFormulationHub()"), "The dedicated formulation hub should render.");
assert.ok(appSource.includes("method-explainer"), "The method explorer should include expanded method guides.");
assert.ok(appSource.includes("thought-capture-timeline"), "The thoughts hub should include a structured automatic-thought protocol.");
assert.ok(appSource.includes("THOUGHT_SPOTTING_GUIDE"), "The thoughts hub should use the dedicated field guide.");
assert.ok(!appSource.includes("FOUNDATIONAL READING") && !appSource.includes("FORMULATION_BOOKS"), "The foundational reading section must be removed from the hub.");
assert.ok(appSource.includes("groupExercises(e.tools)"), "Emotion exercises should be grouped by their intervention family.");
assert.ok(appSource.includes("data-library-approach"), "Technique directory should filter independently by therapeutic approach.");
assert.ok(appSource.includes("searchKind === \"library\""), "Global search should navigate to technique-library results.");
assert.ok(appSource.includes("function renderSearchResults()"), "Global search should render direct workspace and exercise results.");
assert.ok(appSource.includes("JSON.stringify(THOUGHT_SPOTTING_GUIDE)"), "Global search should index the automatic-thought field guide and knowledge sections.");
assert.ok(appSource.includes("data-search-tool"), "Search results should identify exact tools.");
assert.ok(appSource.includes("practice-step-list"), "The worksheet should render visually separated practice steps.");
assert.ok(appSource.includes("if (!saveState())"), "Save actions should not show success after local persistence fails.");
assert.ok(appSource.includes("${links(item.sources)}"), "The technique directory should use the shared source-link renderer.");
assert.ok(!appSource.includes("${sourceLinks(item.sources)}"), "The technique directory must not call an undefined source-link helper.");
assert.ok(appSource.includes('data-library-category'), "Technique category filters should be wired to the app.");


assert.equal(FORMULATION_SECTIONS.length, 7, "The formulation hub should cover its seven core knowledge sections.");

assert.equal(Object.keys(TECHNIQUE_GUIDES).length, CORE_TECHNIQUES.length, "Every method must have a detailed method guide.");
for (const method of CORE_TECHNIQUES) {
  const guide = getTechniqueGuide(method.id);
  assert.ok(guide && guide.aim && guide.steps.length >= 5 && guide.questions.length >= 2 && guide.review && guide.pitfalls, "Incomplete detailed method guide: " + method.id);
  assert.ok(guide.evidenceScope && guide.evidenceScope.length > 40, "Method evidence scope is missing: " + method.id);
}
assert.equal(THOUGHT_SPOTTING_GUIDE.recognitionCues.length, 8, "The thought-spotting guide should include eight recognition cues.");
assert.equal(THOUGHT_SPOTTING_GUIDE.protocol.length, 7, "The thought-spotting protocol should contain seven stages.");
assert.equal(THOUGHT_SPOTTING_GUIDE.questionBank.length, 6, "The thought-spotting guide should include context-specific question sets.");
assert.equal(THOUGHT_SPOTTING_GUIDE.troubleshooting.length, 7, "The thought-spotting guide should include troubleshooting.");
assert.equal(THOUGHT_SPOTTING_GUIDE.workedExamples.length, 3, "The thought-spotting guide should include worked examples.");
for (const sourceId of THOUGHT_SPOTTING_GUIDE.sources) assert.ok(SOURCES[sourceId], "Unknown thought-spotting source: " + sourceId);
assert.ok(THOUGHT_SPOTTING_GUIDE.formulationPrinciples.length >= 5, "Thought-spotting guide needs formulation safeguards.");

assert.equal(FORMULATION_TOOLS.length, 20, "The formulation hub should contain twenty guided tools.");
assert.ok(FORMULATION_TOOLS.some(tool => tool.id === "formulation-image-capture" && exerciseFamily(tool) === "Imagery & memory methods"), "The formulation hub should include a bounded automatic mental-image exercise.");
for (const section of FORMULATION_SECTIONS) for (const sourceId of section.sources) assert.ok(SOURCES[sourceId], "Unknown source " + sourceId + " used by formulation section " + section.id);
assert.ok(SOURCES.actComparativeNMA2026, "The formulation hub should include current comparative ACT evidence.");
assert.ok(SOURCES.dbtStandaloneSkillsMeta2026, "The DBT hub should include current evidence on stand-alone skills groups.");
const formulationIds = new Set();
for (const tool of FORMULATION_TOOLS) {
  assert.ok(!toolIds.has(tool.id) && !formulationIds.has(tool.id), "Duplicate formulation tool ID: " + tool.id);
  formulationIds.add(tool.id);
  assert.ok(WORKSHEETS[tool.worksheet], "Missing formulation worksheet: " + tool.worksheet);
  assert.ok(tool.steps.length >= 5 && tool.when && tool.evidence, "Incomplete formulation tool: " + tool.id);
  assert.ok(EXERCISE_FAMILY_ORDER.includes(exerciseFamily(tool)), "Unclassified formulation tool: " + tool.id);
  for (const sourceId of tool.sources) assert.ok(SOURCES[sourceId], "Unknown source " + sourceId + " used by formulation tool " + tool.id);
}
for (const emotion of EMOTIONS) {
  const grouped = groupExercises(emotion.tools);
  assert.equal(grouped.reduce((n,[,items]) => n + items.length, 0), emotion.tools.length, "Every exercise must appear in exactly one family for " + emotion.id);
  for (const tool of emotion.tools) assert.ok(EXERCISE_FAMILY_ORDER.includes(exerciseFamily(tool)), "Unclassified exercise: " + tool.id);
}

const techniqueIds = new Set();
const categories = new Set();
for (const technique of CORE_TECHNIQUES) {
  assert.ok(!techniqueIds.has(technique.id), "Duplicate technique directory entry: " + technique.id);
  techniqueIds.add(technique.id);
  categories.add(technique.category);
  assert.ok(technique.title && technique.description && technique.when && technique.caution, "Incomplete technique directory entry: " + technique.id);
  assert.ok(technique.methodType && technique.approach, "Technique family, method status, and approach must be explicit: " + technique.id);
  assert.ok(EXERCISE_FAMILY_ORDER.includes(technique.category), "Technique must use a primary exercise family: " + technique.id);
  for (const sourceId of technique.sources) assert.ok(SOURCES[sourceId], "Unknown source " + sourceId + " used by directory technique " + technique.id);
}
assert.equal(categories.size, 8, "The technique directory should use the eight standard exercise families.");
assert.ok(CORE_TECHNIQUES.every(item => item.methodType && item.approach && EXERCISE_FAMILY_ORDER.includes(item.category)), "Every directory entry must keep method family, therapeutic approach, and status separate.");
assert.ok(CORE_TECHNIQUES.some(item => item.methodType === "Specialist protocol component"), "Specialist methods must be explicitly classified.");
assert.ok(CORE_TECHNIQUES.some(item => item.methodType === "Core CBT method"), "Core CBT methods must be explicitly classified.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(MCT)")), "Metacognitive therapy methods must remain separately classified.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(ACT)")), "ACT methods must remain separately labelled.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(MBCT)")), "MBCT methods must remain separately labelled.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(CFT)")), "CFT methods must remain separately labelled.");
for (const required of ["dbt-wise-mind","dbt-improve","dbt-pros-cons","dbt-mindfulness-what-how","dbt-diary-card","dbt-self-validation","act-drop-anchor","rebt-rational-coping-statements"]) assert.ok(CORE_TECHNIQUES.some(item => item.id === required), "Missing expanded method: " + required);
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(DBT)")), "DBT methods must remain separately labelled.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(REBT)")), "REBT methods must remain separately labelled.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(MCT)")), "MCT methods must remain separately labelled.");
assert.ok(CORE_TECHNIQUES.every(item => ["Core CBT method","Specialist protocol component","Related therapy approach"].includes(item.methodType)), "Technique method status must use a consistent vocabulary.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(REBT)")), "REBT methods must remain separately classified.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(DBT)")), "DBT methods must remain separately classified.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("Schema therapy")), "Schema-therapy methods must remain separately classified.");


const coupleIds = new Set();
assert.ok(COUPLE_EXERCISES.length >= 20, "The Couples workspace should contain a broad range of joint exercises and techniques.");
for (const tool of COUPLE_EXERCISES) {
  assert.ok(!coupleIds.has(tool.id), "Duplicate couples exercise: " + tool.id);
  coupleIds.add(tool.id);
  assert.ok(tool.title && tool.description && tool.when && tool.intro, "Incomplete couples exercise: " + tool.id);
  assert.ok(tool.duration && tool.category && tool.approach, "Couples exercise needs category, method, and duration: " + tool.id);
  assert.ok(tool.steps.length >= 4, "Couples exercise needs practical steps: " + tool.id);
  assert.ok(tool.fields.length >= 5, "Couples worksheet needs separate prompts: " + tool.id);
  assert.ok(tool.fields.some(([key]) => key.startsWith("a_")) && tool.fields.some(([key]) => key.startsWith("b_")), "Each couples worksheet needs Partner A and Partner B fields: " + tool.id);
  assert.ok(tool.fields.some(([key]) => key.startsWith("joint_")), "Each couples worksheet needs a shared reflection: " + tool.id);
  const fieldIds = tool.fields.map(([key]) => key);
  assert.equal(new Set(fieldIds).size, fieldIds.length, "Couples worksheet field IDs must be unique: " + tool.id);
  assert.ok(tool.evidence.length > 80, "Couples exercise must explain evidence and limitations: " + tool.id);
  for (const sourceId of tool.sources) assert.ok(SOURCES[sourceId], "Unknown couples source " + sourceId + " used by " + tool.id);
}
const rebtCoupleExercise = COUPLE_EXERCISES.find(item => item.id === "couple-rebt-abcde");
assert.ok(rebtCoupleExercise, "The Couples workspace must include an REBT exercise.");
assert.match(rebtCoupleExercise.evidence.toLowerCase(), /limited|smaller|not a validated/i, "REBT evidence limitations must be explicit.");
const couplesAppSource = await readFile(new URL("../app.js", import.meta.url), "utf8");
const couplesIndexSource = await readFile(new URL("../index.html", import.meta.url), "utf8");
const couplesStyleSource = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const breathingStyleSource = couplesStyleSource;
assert.match(couplesIndexSource, /data-tab="couples"/, "Couples practice must be reachable from the sidebar.");
assert.match(couplesAppSource, /state\.tab === "couples"/, "The app must render the Couples workspace.");
assert.match(couplesAppSource, /COUPLE_EXERCISES\.find/, "Couples worksheets must open and be saved.");
assert.match(couplesStyleSource, /\.emotion-nav\s*\{[^}]*min-height:\s*0/s, "The sidebar scroll flex child must be allowed to shrink.");
assert.match(couplesStyleSource, /\.emotion-nav\s*\{[^}]*overflow-y:\s*auto/s, "The sidebar emotion list must remain vertically scrollable.");
const sidebarRendererSource = couplesAppSource.slice(couplesAppSource.indexOf("function renderSidebar()"), couplesAppSource.indexOf("function renderSearchResults()"));
assert.ok(sidebarRendererSource.includes('EMOTIONS.filter(e => e.group === group)'), "Every emotion group must render its complete list.");
assert.ok(!sidebarRendererSource.includes("#global-search"), "Global search must not filter or hide the permanent emotion navigation.");
assert.ok(!sidebarRendererSource.includes(".filter(e => !q"), "Emotion navigation must not be filtered by a search query.");
assert.ok(couplesAppSource.includes('$("#global-search").addEventListener("input", () => { renderSearchResults();'), "Typing in global search should update search results without rebuilding the emotion navigation.");
assert.ok(couplesStyleSource.includes("@media (max-width: 900px), (max-height: 640px)"), "Whole drawer scrolling must activate on narrow or short screens.");
assert.ok(couplesStyleSource.includes("position: static;") && couplesStyleSource.includes(".practice-dialog-head"), "The practice introduction must scroll away rather than stay sticky.");
assert.match(couplesAppSource, /data-couple-category/, "Couples skills must be filterable by category.");

for (const [id, source] of Object.entries(SOURCES)) {
  assert.ok(source.label && source.citation, "Incomplete source metadata: " + id);
  assert.match(source.url, /^https:\/\//, "Source URL must use HTTPS: " + id);
}

assert.ok(EMOTIONS.find(item => item.id === "panic").caution.toLowerCase().includes("do not deliberately induce"));
assert.ok(EMOTIONS.find(item => item.id === "trauma").caution.toLowerCase().includes("do not use this site"));
assert.ok(EMOTIONS.find(item => item.id === "ocd").caution.toLowerCase().includes("self-directed"));
assert.ok(EMOTIONS.find(item => item.id === "sleep").caution.toLowerCase().includes("sleep restriction"));
assert.ok(EMOTIONS.find(item => item.id === "jealousy").caution.toLowerCase().includes("tracking"));

assert.equal(BREATHING_SHAPES.length, 5, "The breathing space should provide the main circle and four ToBe-inspired companion visuals.");
assert.equal(new Set(BREATHING_SHAPES.map(shape => shape.id)).size, 5, "Breathing visual IDs must be unique.");
assert.deepEqual(BREATHING_DEFAULT_RHYTHM, { inhale: 4, holdIn: 0, exhale: 6, holdOut: 0 }, "The default rhythm should start with two optional holds set to zero.");
assert.deepEqual(BREATHING_DEFAULT_COLORS, { inhale: "#FC0303", exhale: "#0602C0" }, "First-time breathing users should see red inhale and deep-blue exhale colours.");
assert.equal(BREATHING_PRESETS.length, 4, "Four timer-compatible breathing patterns should be available.");
for (const preset of BREATHING_PRESETS) {
 assert.ok(preset.title && preset.evidenceLabel && preset.summary && preset.evidence && preset.caution, "Preset needs evidence and caveats: " + preset.id);
 assert.deepEqual(Object.keys(preset.rhythm).sort(), ["exhale","holdIn","holdOut","inhale"], "Preset must set all phases: " + preset.id);
 for (const sourceId of preset.sources) assert.ok(BREATHING_SOURCES[sourceId], "Missing preset source: " + sourceId);
}
const longerExhalePreset = BREATHING_PRESETS.find(preset => preset.id === "longer-exhale");
assert.ok(BREATHING_SOURCES.ratioStudy, "The direct HRV inhale/exhale-ratio study must be linked.");
assert.ok(longerExhalePreset.sources.includes("compare") && longerExhalePreset.sources.includes("ratioStudy"), "The 4:6 preset must cite both direct comparison studies.");
assert.match(longerExhalePreset.evidence, /p=0\.07/);
assert.match(longerExhalePreset.evidence, /p=0\.99/);
assert.match(longerExhalePreset.caution, /over-breathing/);
assert.ok(BREATHING_METHODS.length >= 4, "The guide should explain non-timer breathing approaches.");
for (const method of BREATHING_METHODS) {
 assert.ok(method.title && method.status && method.description && method.evidence, "Method explanation incomplete: " + method.id);
 for (const sourceId of method.sources) assert.ok(BREATHING_SOURCES[sourceId], "Missing method source: " + sourceId);
}
for (const source of Object.values(BREATHING_SOURCES)) assert.match(source.url, /^https:\/\//, "Research links must use HTTPS.");

const breathingIndexSource = await readFile(new URL("../index.html", import.meta.url), "utf8");
assert.match(breathingIndexSource, /data-breathing-nav/, "Breathing sidebar navigation must use its dedicated route attribute.");
assert.ok(!breathingIndexSource.includes('breathing-nav-link" type="button" data-tab="breathing"'), "Breathing navigation must not be routed through the generic workspace tab handler.");
assert.match(breathingAppSource, /const breathingNav = event\.target\.closest\("\[data-breathing-nav\]"\)/, "The app must handle the dedicated breathing navigation action.");
assert.ok(breathingAppSource.indexOf('const breathingNav = event.target.closest("[data-breathing-nav]")') < breathingAppSource.indexOf('const tab = event.target.closest("[data-tab]")'), "Breathing navigation must be resolved before generic tabs.");
assert.match(breathingIndexSource, /app\.js\?v=cbt-sidebar-emotions-20261217/, "App URL must be cache-busted.");
assert.match(breathingIndexSource, /styles\.css\?v=cbt-sidebar-emotions-20261217/, "Stylesheet URL must be cache-busted.");

assert.match(breathingAppSource, /breathing\.js\?v=cbt-sidebar-emotions-20261217/, "The breathing module must be cache-busted after the science update.");
const breathingSourceModule = await readFile(new URL("../breathing.js", import.meta.url), "utf8");
const breathingEvidenceModule = await readFile(new URL("../breathing-evidence.js", import.meta.url), "utf8");
assert.ok(!breathingSourceModule.includes("cuh.nhs.uk") && !breathingEvidenceModule.includes("cuh.nhs.uk"), "The NHS hospital breathing-guidance link must not appear in the breathing workspace.");
assert.ok(!breathingSourceModule.includes("phaseColorFilter") && !breathingSourceModule.includes("ctx.filter"), "The breathing visuals must not apply a global hue or colour filter.");
assert.match(breathingSourceModule, /hslToHex/);
assert.match(breathingSourceModule, /blendHex\(color, "#FFFFFF"/);
assert.match(breathingSourceModule, /breathing-evidence\.js\?v=cbt-ux-privacy-20261217/, "The evidence module must be cache-busted with its importer.");
const publicGuide = await readFile(new URL("../docs/SCIENTIFIC_REVIEW.md", import.meta.url), "utf8");
const publicGuideWords = publicGuide.trim().split(/\s+/).length;
const breathingEvidenceAudit = await readFile(new URL("../docs/BREATHING_EVIDENCE_REVIEW.md", import.meta.url), "utf8");
assert.match(breathingEvidenceAudit, /4:6-versus-5:5/);
assert.match(breathingEvidenceAudit, /p=0\.07/);
assert.match(breathingEvidenceAudit, /p=0\.99/);
assert.ok(breathingEvidenceAudit.includes("Meehan and Shaffer (2024)"), "The audit must explain the 2024 controlled ratio study.");
assert.ok(publicGuideWords < 900, "The public evidence and safety guide should stay concise and readable.");
for (const internalPhrase of ["Product decision", "Implementation audit", "Remaining work and acceptance criteria", "catalogue count", "CI workflow"]) {
  assert.ok(!publicGuide.toLowerCase().includes(internalPhrase.toLowerCase()), "Internal development notes must not appear in the public guide: " + internalPhrase);
}
assert.match(publicGuide, /What the evidence labels mean/);
assert.match(publicGuide, /When to seek professional support/);
assert.ok(appSource.includes("Evidence & safety guide ↗"), "The public-facing review link must use a reader-friendly label.");
assert.ok(!appSource.includes("Read the scientific and safety review") && !appSource.includes("Read the scientific and clinical review"), "Internal-sounding review link labels should no longer appear in the application.");

const breathingMarkup = renderBreathingPage();
assert.ok(breathingMarkup.includes('<summary>See more</summary>'), "Breathing explanations should be collapsed behind a See more disclosure.");
assert.ok(breathingSourceModule.includes("breathing-card-more-content"), "Breathing evidence and explanatory text should remain available inside disclosures.");
assert.ok(breathingStyleSource.includes(".breathing-canvas-wrap") && breathingStyleSource.includes("#breathing-canvas"), "The breathing canvas needs a dedicated responsive presentation.");
const breathingEditorStart = breathingMarkup.indexOf('<aside class="breathing-control-card"');
const breathingEditorEnd = breathingMarkup.indexOf("</aside>", breathingEditorStart);
const breathingEvidenceStart = breathingMarkup.indexOf('<section class="breathing-evidence-section"');
assert.ok(breathingEditorStart >= 0 && breathingEditorEnd > breathingEditorStart && breathingEvidenceStart > breathingEditorEnd, "Breathing evidence papers must sit below the compact settings panel.");
assert.ok(!breathingMarkup.slice(breathingEditorStart, breathingEditorEnd).includes("data-breath-preset"), "The settings panel should contain only visual, colour and rhythm controls.");
assert.match(breathingStyleSource, /\.breathing-layout\s*\{[^}]*align-items:\s*start/s, "The breathing animation card must not stretch to match the settings panel.");
assert.ok(breathingStyleSource.includes("@media (max-width: 650px)"), "The breathing workspace must adapt to mobile screens.");
assert.match(breathingMarkup, /id="breathing-canvas"/, "The breathing workspace must use a dedicated canvas.");
assert.match(breathingMarkup, /data-breath-action="start"/, "Users must be able to start a breathing session.");
assert.match(breathingMarkup, /data-breath-action="pause"/, "Users must be able to pause a breathing session.");
assert.match(breathingMarkup, /data-breath-action="reset"/, "Users must be able to reset a breathing session.");
for (const phase of ["inhale", "holdIn", "exhale", "holdOut"]) assert.ok(breathingMarkup.includes('data-breath-setting="' + phase + '"'), "Every breathing phase must have its own duration control: " + phase);
for (const phase of ["inhale", "exhale"]) {
 assert.ok(breathingMarkup.includes('data-breath-color-open="' + phase + '"'), "Users must be able to open the " + phase + " colour palette.");
 assert.ok(breathingMarkup.includes('data-breath-color-spectrum="' + phase + '"'), "Each palette must expose a visual colour spectrum.");
 assert.ok(breathingMarkup.includes('aria-label="Choose ' + phase + ' colour"'), "Each swatch must open an accessible colour palette.");
 assert.ok(breathingMarkup.includes('data-breath-color-value="' + phase + '"'), "The chosen HEX code must remain visible beside its swatch.");
}
assert.ok(!breathingMarkup.includes('type="color"'), "The breathing control must not invoke the native HSV picker.");
assert.equal((breathingMarkup.match(/data-breath-color-choice="inhale"/g) || []).length, 22, "The existing 22-colour quick palette must remain intact.");
assert.ok(breathingSourceModule.includes("restoreStoredBreathingColors") && breathingSourceModule.includes("persistBreathingColors"), "Personalised breathing colours must persist across visits.");
assert.ok(breathingSourceModule.includes('cbt-breathing-colors-v1'), "Breathing colour preferences must use a stable browser storage key.");
assert.ok(!breathingMarkup.includes('class="breathing-hex-input"'), "Users must not have to type HEX values manually.");
assert.ok(breathingStyleSource.includes(".breathing-color-spectrum") && breathingStyleSource.includes("linear-gradient(to right"), "The custom picker must show a visual colour spectrum.");
assert.ok(breathingStyleSource.includes(".breathing-color-choice") && breathingStyleSource.includes(".breathing-color-hex"));
for (const preset of BREATHING_PRESETS) assert.ok(breathingMarkup.includes('data-breath-preset="' + preset.id + '"'), "Missing preset button: " + preset.id);
assert.match(breathingMarkup, /Other breathing methods and what the research says/, "Guide must explain methods not modelled by this timer.");
assert.ok(breathingMarkup.includes("pubmed.ncbi.nlm.nih.gov") && breathingMarkup.includes("link.springer.com"), "Guide must link to research.");
assert.ok(!breathingMarkup.includes("cuh.nhs.uk"), "The NHS hospital guidance link must not appear in the breathing section.");
assert.match(breathingStyleSource, /\.breathing-preset-grid/, "Science guide needs preset styling.");
assert.match(breathingSourceModule, /data-breath-preset/, "Preset buttons must be wired to the breathing module.");
assert.ok(breathingMarkup.indexOf('id="breathing-canvas"') < breathingMarkup.indexOf('id="breathing-start"') && breathingMarkup.indexOf('id="breathing-start"') < breathingMarkup.indexOf('class="breathing-stage-bottom"'), "Start and session controls must sit immediately below the breathing animation.");
assert.match(breathingMarkup, /No hold/, "Both hold phases must offer a no-hold option.");
assert.match(breathingMarkup, /return to your normal breathing/i, "The breathing page must include a comfort and stop instruction.");
for (const shape of BREATHING_SHAPES) assert.ok(breathingMarkup.includes('data-breath-shape="' + shape.id + '"'), "Missing breathing visual control: " + shape.id);

assert.ok(appSource.includes("./docs/SCIENTIFIC_REVIEW.md"), "Public guide links must keep their stable destination.");
console.log("CBT smoke tests passed: " + EMOTIONS.length + " workspaces, " + toolIds.size + " interactive tools, " + CORE_TECHNIQUES.length + " technique directory entries, " + Object.keys(SOURCES).length + " references and " + COUPLE_EXERCISES.length + " couples exercises.");

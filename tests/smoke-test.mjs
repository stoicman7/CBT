import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { esc, normalizeCoupleCategory } from "../helpers.js";
import { STATE_KEY, cloneDefaults, readState, saveState, resetState, MAX_SAVED_ENTRIES, MAX_SAVED_CHECKINS, MAX_PREDICTION_TRIALS, MAX_WORRY_ITEMS, MAX_DISTANCING_SESSIONS } from "../state.js";
import { EMOTION_INDEX } from "../emotion-index.js";
import { renderJournalPage } from "../views/journal.js";
import { LANGUAGE_STORAGE_KEY, normalizeLanguage, getPreferredLanguage, translateText, hasTranslation } from "../i18n-trilingual-2026r2.js";
import { renderPodcastPage } from "../podcast.js";
import { renderEmotionNeuroscienceView } from "../views/neuroscience.js";

const sourceCache = new Map();
async function readSource(path) {
  if (!sourceCache.has(path)) {
    sourceCache.set(path, await readFile(new URL("../" + path, import.meta.url), "utf8"));
  }
  return sourceCache.get(path);
}
import { EMOTIONS, SOURCES, WORKSHEETS } from "../data.js";
import { CORE_TECHNIQUES } from "../technique-library.js";
import { FORMULATION_SECTIONS, FORMULATION_TOOLS } from "../formulation.js";
import { PSYCHOLOGICAL_LABS, LABORATORY_IDS, getLaboratory } from "../psychological-labs.js";
import { calculateCalibration, pearsonCorrelation, calculateSymptomNetwork, calculateDistancingDelta, routePBT, PBT_PROCESS_METHODS } from "../modules/psychological-metrics.js";
import { renderPsychologicalTools, renderPbtRecommendations } from "../views/psychological-tools.js";
import { renderFormulationHubView } from "../views/formulation.js";
import { NEUROSCIENCE_PROFILES, NEURAL_NETWORKS, NEUROSCIENCE_SOURCES, getNeuroscienceProfile, getNeuralNetwork } from "../neuroscience.js";
import { TECHNIQUE_GUIDES, getTechniqueGuide } from "../technique-guides.js";
import { THOUGHT_SPOTTING_GUIDE } from "../automatic-thought-guide.js";
import { EXERCISE_FAMILY_ORDER, exerciseFamily, groupExercises } from "../exercise-taxonomy.js";
import { COUPLE_EXERCISES as CORE_COUPLE_EXERCISES } from "../couples.js";
import { COUPLE_ADVANCED_EXERCISES } from "../couples-advanced.js";
import { BREATHING_SHAPES, BREATHING_DEFAULT_RHYTHM, BREATHING_DEFAULT_COLORS, renderBreathingPage } from "../breathing.js";
import { BREATHING_PRESETS, BREATHING_METHODS, BREATHING_SOURCES } from "../breathing-evidence.js";
const COUPLE_EXERCISES = [...CORE_COUPLE_EXERCISES, ...COUPLE_ADVANCED_EXERCISES];

function assertEveryTranslatedString(value, path = "content") {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed && !/^[%/?\d\s.,:;–—+-]+$/.test(trimmed) && !/^[a-z][a-z0-9_-]*$/i.test(trimmed)) {
      for (const language of ["fr", "ar"]) {
        assert.equal(hasTranslation(value, language), true, "Missing " + language + " translation in " + path + ": " + value.slice(0, 90));
      }
    }
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => assertEveryTranslatedString(item, path + "[" + index + "]"));
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (key === "id" || key === "sources") continue;
      assertEveryTranslatedString(item, path + "." + key);
    }
  }
}
assertEveryTranslatedString(THOUGHT_SPOTTING_GUIDE, "thought spotting guide");
assertEveryTranslatedString(FORMULATION_SECTIONS, "formulation sections");
assertEveryTranslatedString(FORMULATION_TOOLS, "formulation tools");
assertEveryTranslatedString(PSYCHOLOGICAL_LABS, "psychological labs");
assertEveryTranslatedString(EMOTIONS, "emotion content");
assertEveryTranslatedString(WORKSHEETS, "worksheets");
assertEveryTranslatedString(CORE_TECHNIQUES, "core techniques");
assertEveryTranslatedString(TECHNIQUE_GUIDES, "technique guides");
assertEveryTranslatedString(NEUROSCIENCE_PROFILES, "neuroscience profiles");
assertEveryTranslatedString(NEURAL_NETWORKS, "neural networks");
assertEveryTranslatedString(COUPLE_EXERCISES, "couples exercises");
assertEveryTranslatedString(BREATHING_PRESETS, "breathing presets");
assertEveryTranslatedString(BREATHING_METHODS, "breathing methods");



const dangerousHtml = "<script>alert(\"x\") & 'y'</script>";
assert.equal(esc(dangerousHtml), "&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;", "HTML escaping must encode markup-significant characters.");
assert.equal(normalizeCoupleCategory("Cognitive and REBT"), "Cognitive & REBT");
assert.equal(normalizeCoupleCategory("Cognitive & REBT"), "Cognitive & REBT");
assert.equal(normalizeCoupleCategory("Positive connection"), "Positive Connection");
assert.equal(normalizeCoupleCategory("Positive Connection"), "Positive Connection");
assert.equal(LANGUAGE_STORAGE_KEY, "cbt-interface-language");
assert.deepEqual(["en", "fr", "ar"].map(normalizeLanguage), ["en", "fr", "ar"]);
assert.equal(normalizeLanguage("de"), "en", "Unsupported interface languages should safely fall back to English.");
assert.equal(getPreferredLanguage({ getItem: () => "fr" }), "fr");
assert.equal(getPreferredLanguage({ getItem: () => "ar" }), "ar");
assert.equal(getPreferredLanguage({ getItem: () => "unknown" }), "en");
assert.equal(getPreferredLanguage({ getItem: () => { throw new Error("storage blocked"); } }), "en", "Blocked storage should not prevent the app from opening.");
assert.equal(translateText("ANGER · BRAIN & SKILLS", "fr"), "COLÈRE · CERVEAU ET COMPÉTENCES");
assert.equal(translateText("ANGER · BRAIN & SKILLS", "ar"), "الغضب · الدماغ والمهارات");
assert.equal(translateText("PATTERNS", "ar"), "الأنماط المتكررة");
assert.equal(translateText("MY SPACE", "fr"), "MON ESPACE");
assert.equal(translateText("Your notes are stored in local browser storage, which is not encrypted. Use a device and browser profile that others cannot access.", "ar"), "تُحفظ ملاحظاتك في التخزين المحلي للمتصفح وهو غير مشفّر. استخدم جهازًا وملف متصفح لا يستطيع الآخرون الوصول إليهما.");
assert.equal(translateText("This is a wellbeing aid, not treatment. Breathe gently; stop and return to your normal breathing if you feel dizzy, tingly, short of breath, or distressed.", "fr"), "Il s’agit d’un outil de bien-être, pas d’un traitement. Respirez doucement. Arrêtez et reprenez une respiration normale en cas de vertige, de fourmillements, d’essoufflement ou de détresse.");
assert.equal(translateText("Start", "fr"), "Accueil");
assert.equal(translateText("Start", "ar"), "ابدأ");
assert.equal(translateText("  Start  ", "ar"), "  ابدأ  ", "Localization must preserve surrounding whitespace.");
assert.equal(hasTranslation("Start", "ar"), true, "Arabic interface translations must be available.");
const darkAppearanceNames = [
  "Charcoal", "Onyx", "Obsidian", "Midnight", "Graphite", "Carbon",
  "Espresso", "Aubergine", "Raven", "Titanium", "Phantom", "Stormfront",
  "Cinder", "Vanta", "Blacktop", "Glacier", "Nightshift", "Abyssal"
];
for (const name of darkAppearanceNames) {
  assert.equal(hasTranslation(name, "fr"), true, "Missing French dark palette name: " + name);
  assert.equal(hasTranslation(name, "ar"), true, "Missing Arabic dark palette name: " + name);
}
assert.equal(hasTranslation("Warm charcoal with a soft brown undertone.", "fr"), true, "Missing French charcoal palette description.");
assert.equal(hasTranslation("Warm charcoal with a soft brown undertone.", "ar"), true, "Missing Arabic charcoal palette description.");
assert.equal(translateText("4s in", "fr"), "4 s inspiration", "Dynamic inhale labels must be translated into French.");
assert.equal(translateText("4s in", "ar"), "4 ث شهيق", "Dynamic inhale labels must be translated into Arabic.");
assert.equal(translateText("3s out", "fr"), "3 s expiration", "Dynamic exhale labels must be translated into French.");
assert.equal(translateText("3s hold", "ar"), "3 ث حبس النفس", "Dynamic hold labels must be translated into Arabic.");
assert.equal(translateText("5 seconds", "fr"), "5 secondes", "Dynamic second options must be translated into French.");
assert.equal(translateText("5 seconds", "ar"), "5 ثوانٍ", "Dynamic second options must be translated into Arabic.");
assert.equal(translateText("5 minute pause", "fr"), "pause de 5 minutes", "Dynamic pause labels must be translated into French.");
assert.equal(translateText("5 minute pause", "ar"), "استراحة لمدة 5 دقائق", "Dynamic pause labels must be translated into Arabic.");
for (const phrase of [
  "Podcast", "A MOMENT TO RESET", "4–7–8 pattern",
  "A practical system for noticing the cognition behind an emotional shift, separating it from feelings and facts, exploring its meaning, and deciding when a deeper belief formulation is actually useful.",
  "RECOGNITION", "Move from one concrete event to an accurate record. Do not rush to challenge a thought before you have identified it.",
  "03 / Recognize THE FORM", "11 / Practice AND APPLY",
  "Structured tools for two partners: understand the cycle, communicate clearly, negotiate practical changes, manage outside stress, and build positive connection. Each person gets space to think first, then you compare perspectives.",
  "Fear, anger, shame, sadness and other feelings emerge from interacting systems for threat, body-state processing, memory, social meaning, reward and cognitive control. The amygdala is not simply a “fear center”, and activity in a brain region does not by itself reveal what a person is feeling.",
  "So the exercises below do not claim to strengthen the amygdala, insula, or prefrontal cortex directly. They train relevant skills—such as attention shifting, reappraisal, context learning, behavioral activation, and response flexibility—that involve distributed networks.",
  "Use neuroscience as an explanatory map, not as an individual assessment. Neuroimaging studies describe average patterns across groups and tasks; they cannot tell you which region is “causing” your emotion. Choose exercises because they train a useful, evidence-informed skill—not because they are advertised as brain training."
]) {
  assert.equal(hasTranslation(phrase, "fr"), true, "Missing French page translation: " + phrase.slice(0, 70));
  assert.equal(hasTranslation(phrase, "ar"), true, "Missing Arabic page translation: " + phrase.slice(0, 70));
}
const appearanceAppSource = await readSource("app.js");
for (const translatedName of [
  "Porcelaine & laiton", "Atelier sauge", "Heure bleue",
  "Soie palissandre", "Prune & perle", "Atelier grès",
  "الخزف والنحاس", "مرسم الميرمية", "زرقة المساء",
  "حرير خشب الورد", "البرقوق واللؤلؤ", "مرسم الحجر الرملي"
]) {
  assert.ok(appearanceAppSource.includes(translatedName), "Missing localized light palette label: " + translatedName);
}
for (const emotion of EMOTIONS) {
  for (const tool of emotion.tools || []) {
    for (const value of [tool.title, tool.description, tool.when, ...(tool.steps || [])]) {
      if (value) assert.equal(hasTranslation(value, "ar"), true, "Missing Arabic exercise translation in " + emotion.id + ": " + value);
    }
  }
}
assert.equal(translateText("Start", "en"), "Start");
assert.equal(translateText("Untranslated clinical passage", "fr"), "Untranslated clinical passage", "Unknown specialist text should remain intact rather than be guessed.");
const emotionIndexById = new Map(EMOTION_INDEX.map(item => [item.id, item]));
assert.equal(EMOTION_INDEX.length, EMOTIONS.length, "The lightweight navigation index must cover all workspaces.");
assert.equal(EMOTION_INDEX.length, 27, "The workspace catalogue should contain 27 topics after adding Depression.");
assert.equal(EMOTION_INDEX.find(item => item.id === "depression")?.group, "Emotions", "Depression must be listed inside the main Emotions group.");
assert.equal(EMOTIONS.find(item => item.id === "depression")?.group, "Emotions", "The full Depression workspace must use the same Emotions category.");
for (const emotion of EMOTIONS) {
  const indexed = emotionIndexById.get(emotion.id);
  assert.ok(indexed, "Missing navigation metadata for " + emotion.id);
  assert.equal(indexed.name, emotion.name, "Navigation name mismatch: " + emotion.id);
  assert.equal(indexed.group, emotion.group, "Navigation group mismatch: " + emotion.id);
}
const validEntry = index => ({ id: String(index), createdAt: "2026-12-19", toolTitle: "Saved reflection", values: { note: "example" } });
const validCheckin = index => ({ id: String(index), createdAt: "2026-12-19", level: index % 11 });
const firstLab = PSYCHOLOGICAL_LABS.find(lab => lab.id === "cognitive-formulation");
const firstLabField = firstLab.steps[0].fields[0].id;
const manyDraftValues = Object.fromEntries(Array.from({ length: 45 }, (_, index) => ["field_" + index, "x".repeat(13000)]));
const sanitised = readState({
  key: STATE_KEY,
  storage: { getItem: () => JSON.stringify({
    active: "not-a-real-workspace", tab: "not-a-real-tab",
    entries: [...Array.from({ length: 510 }, (_, index) => validEntry(index)), null, { createdAt: 4 }],
    checkins: [...Array.from({ length: 370 }, (_, index) => validCheckin(index)), { createdAt: "bad", level: "NaN" }],
    drafts: { "anger:tool": { emotionId: "anger", toolId: "tool", toolTitle: "Safe draft", values: manyDraftValues, updatedAt: "2026-12-19" }, "invalid key": { values: { note: "discard" } } },
    coupleCategory: "Positive connection",
    calmSetup: { presetId: "invalid", groundingCues: ["first", "second", "third", "fourth", 5], valuesAnchor: "v".repeat(300), delayMinutes: 99 },
    predictionTrials: [...Array.from({ length: 205 }, (_, index) => ({ id: "trial-" + index, createdAt: "2026-12-19", situation: "situation", fearedOutcome: "outcome", predictedProbability: 80, expectedSeverity: 7, actualOutcome: "invalid", actualSeverity: 99, takeaway: "t".repeat(1300) })), null],
    worryItems: [...Array.from({ length: 105 }, (_, index) => ({ id: "worry-" + index, text: "worry " + index, createdAt: "2026-12-19", reviewed: false })), { id: "bad", text: 42 }],
    worryReviewTime: "99:99",
    distancingSessions: Array.from({ length: 105 }, (_, index) => ({ id: "distance-" + index, createdAt: "2026-12-19", now: 20, friend: -2, future10d: 4, future10m: 7, future10y: 8 })),
    sessionBriefNotes: "n".repeat(12000),
    labDrafts: { "cognitive-formulation": { values: { [firstLabField]: "accepted", unknownField: "discarded" }, step: 999, completed: false } }
  }) }, emotions: EMOTIONS, labs: PSYCHOLOGICAL_LABS
});
assert.equal(sanitised.active, "anger");
assert.equal(sanitised.tab, "home");
assert.equal(sanitised.entries.length, MAX_SAVED_ENTRIES);
assert.equal(sanitised.checkins.length, MAX_SAVED_CHECKINS);
assert.deepEqual(Object.keys(sanitised.drafts), ["anger:tool"]);
assert.equal(Object.keys(sanitised.drafts["anger:tool"].values).length, 40);
assert.equal(sanitised.drafts["anger:tool"].values.field_0.length, 12000);
assert.equal(sanitised.coupleCategory, "Positive Connection");
assert.equal(sanitised.labDrafts["cognitive-formulation"].values.unknownField, undefined);
assert.equal(sanitised.labDrafts["cognitive-formulation"].step, firstLab.steps.length - 1);
assert.equal(sanitised.calmSetup.presetId, "longer-exhale");
assert.equal(sanitised.calmSetup.groundingCues.length, 3);
assert.equal(sanitised.calmSetup.valuesAnchor.length, 240);
assert.equal(sanitised.calmSetup.delayMinutes, 5);
assert.equal(sanitised.predictionTrials.length, MAX_PREDICTION_TRIALS);
assert.equal(sanitised.predictionTrials[0].actualOutcome, null);
assert.equal(sanitised.predictionTrials[0].actualSeverity, 10);
assert.equal(sanitised.predictionTrials[0].takeaway.length, 1200);
assert.equal(sanitised.worryItems.length, MAX_WORRY_ITEMS);
assert.equal(sanitised.worryReviewTime, "18:00");
assert.equal(sanitised.distancingSessions.length, MAX_DISTANCING_SESSIONS);
assert.equal(sanitised.distancingSessions[0].now, 10);
assert.equal(sanitised.distancingSessions[0].friend, 0);
assert.equal(sanitised.sessionBriefNotes.length, 10000);
assert.deepEqual(readState({ storage: { getItem: () => JSON.stringify({ entries: [], checkins: [] }) }, emotions: EMOTIONS, labs: PSYCHOLOGICAL_LABS }).predictionTrials, []);

const journalMarkupWithLabDraft = renderJournalPage({
  state: {
    entries: [],
    checkins: [],
    drafts: {},
    completed: {},
    labDrafts: {
      "cognitive-formulation": {
        values: {},
        step: 0,
        completed: false,
        updatedAt: "2026-12-19T00:00:00.000Z"
      }
    }
  },
  EMOTION_INDEX,
  esc,
  formatDate: () => "Dec 19, 2026",
  renderCaseFilePanel: () => ""
});
assert.match(journalMarkupWithLabDraft, /<strong>1<\/strong><span>Unfinished drafts<\/span>/, "The journal KPI must count an unfinished laboratory draft.");
const freshState = cloneDefaults();
let storedJSON = "";
assert.equal(saveState(freshState, { storage: { setItem: (_key, value) => { storedJSON = value; } } }), true);
const exportedState = JSON.parse(storedJSON);
for (const key of ["calmSetup", "predictionTrials", "worryItems", "worryReviewTime", "distancingSessions", "sessionBriefNotes"]) assert.ok(Object.hasOwn(exportedState, key), "State save/export must preserve new key: " + key);
assert.equal(JSON.parse(storedJSON).tab, "home");
let storageFailureReported = false;
assert.equal(saveState(freshState, { storage: { setItem: () => { throw new Error("quota"); } }, onError: () => { storageFailureReported = true; } }), false);
assert.equal(storageFailureReported, true);
const previousState = { ...cloneDefaults(), active: "shame", entries: [validEntry(1)] };
const resetCandidate = resetState(previousState);
assert.equal(resetCandidate.active, "shame");
assert.equal(resetCandidate.tab, "journal");
assert.deepEqual(resetCandidate.entries, []);
assert.notStrictEqual(resetCandidate.entries, previousState.entries);
resetCandidate.entries.push(validEntry(2));
resetCandidate.drafts.example = { values: { note: "new" } };
assert.deepEqual(cloneDefaults().entries, [], "Post-reset edits must not contaminate default entries.");
assert.deepEqual(cloneDefaults().drafts, {}, "Post-reset edits must not contaminate default drafts.");
resetCandidate.calmSetup.groundingCues.push("should not leak");
resetCandidate.worryItems.push({ id: "only-in-reset", text: "private" });
resetCandidate.distancingSessions.push({ id: "only-in-reset", createdAt: "2026-12-19" });
resetCandidate.predictionTrials.push({ id: "only-in-reset", createdAt: "2026-12-19", situation: "x", fearedOutcome: "y", predictedProbability: 50, expectedSeverity: 5 });
assert.deepEqual(cloneDefaults().calmSetup.groundingCues, [], "Calm-state setup must be independently cloned.");
assert.deepEqual(cloneDefaults().predictionTrials, [], "Prediction records must be independently cloned.");
assert.deepEqual(cloneDefaults().worryItems, [], "Worry items must be independently cloned.");
assert.deepEqual(cloneDefaults().distancingSessions, [], "Distancing records must be independently cloned.");
assert.deepEqual(readState({ storage: { getItem: () => "not-json" }, emotions: EMOTIONS, labs: PSYCHOLOGICAL_LABS }).entries, [], "Malformed saved JSON must reset safely.");
assert.ok(EMOTIONS.length >= 26, "The library should contain a broad set of emotion spaces.");
const ids = EMOTIONS.map(item => item.id);
assert.equal(new Set(ids).size, ids.length, "Emotion IDs must be unique.");


assert.equal(PSYCHOLOGICAL_LABS.length, 4, "The product should expose four connected psychological laboratories.");
assert.equal(new Set(LABORATORY_IDS).size, 4, "Laboratory IDs must be unique.");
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
assert.ok(getLaboratory("belief-mismatch").steps.some(step => step.fields.some(field => field.id === "counterMemory1")) && getLaboratory("belief-mismatch").steps.some(step => step.fields.some(field => field.id === "certaintyAfter")), "Mismatch lab must juxtapose lived evidence and re-rate certainty.");

const calibration = calculateCalibration([
  { predictedProbability: 80, actualOutcome: "no" },
  { predictedProbability: 20, actualOutcome: "yes" },
  { predictedProbability: 50, actualOutcome: "partial" }
]);
assert.equal(calibration.resolvedCount, 3);
assert.equal(calibration.predictedRate, 0.5);
assert.equal(calibration.actualRate, 0.5);
assert.equal(calibration.biasIndex, 0);
assert.ok(Math.abs(calibration.brierScore - (1.28 / 3)) < 1e-10);
assert.equal(calculateCalibration([{ predictedProbability: 80, actualOutcome: "no" }, { predictedProbability: 10, actualOutcome: "yes" }]).brierScore, null, "Brier-style score should not show before three resolved trials.");
assert.ok(calculateCalibration([{ predictedProbability: 95, actualOutcome: "no" }]).biasIndex > 0, "Positive CBI should indicate overprediction.");
assert.equal(pearsonCorrelation([1, 2], [2, 4]), null, "Small samples should not return a correlation.");
assert.equal(pearsonCorrelation([1, 1, 1, 1], [2, 4, 3, 8]), null, "Zero-variance input should not return a correlation.");
assert.equal(pearsonCorrelation([1, 2, 3, 4], [2, 4, 6, 8]), 1);
const smallNetwork = calculateSymptomNetwork(
  ["2026-01-01", "2026-01-02", "2026-01-03"].map((day, index) => ({ createdAt: day + "T12:00:00.000Z", level: index + 1 })),
  [], EMOTION_INDEX
);
assert.equal(smallNetwork.ready, false);
const recoveredCorrupt = readState({ storage: { getItem: () => "{invalid" }, emotions: EMOTIONS, labs: PSYCHOLOGICAL_LABS });
assert.deepEqual(recoveredCorrupt.predictionTrials, []);
assert.deepEqual(recoveredCorrupt.worryItems, []);
assert.deepEqual(recoveredCorrupt.distancingSessions, []);
const network = calculateSymptomNetwork(
  ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04", "2026-01-05"].map((day, index) => ({ createdAt: day + "T12:00:00.000Z", level: index + 1 })),
  [
    { createdAt: "2026-01-01T12:00:00.000Z", emotionId: "anger" },
    { createdAt: "2026-01-03T12:00:00.000Z", emotionId: "anger" },
    { createdAt: "2026-01-04T12:00:00.000Z", emotionId: "anger" }
  ], EMOTION_INDEX
);
assert.equal(network.ready, true);
assert.ok(network.nodes.length >= 2);
assert.ok(Array.isArray(network.sameDayEdges) && Array.isArray(network.lag1Edges), "Network output must include same-day and lag-1 associations.");
const distancing = calculateDistancingDelta({ now: 8, friend: 5, future10d: 6, future10m: 4, future10y: 3 });
assert.deepEqual(distancing.deltas, { friend: 3, future10d: 2, future10m: 4, future10y: 5 });
assert.equal(distancing.averageDelta, 3.5);
const libraryIds = new Set(CORE_TECHNIQUES.map(item => item.id));
for (const ids of Object.values(PBT_PROCESS_METHODS)) for (const id of ids) assert.ok(libraryIds.has(id), "PBT router ID must exist in the technique library: " + id);
const routed = routePBT({ "old-core-rule": "yes" });
assert.equal(routed.process, "old-core-rule");
assert.equal(routed.methodIds.length, 3);
assert.ok(routed.methodIds.every(id => libraryIds.has(id)));
assert.equal(routePBT({}).methodIds.length, 0);
assert.equal(routePBT({ "rigid-repeating-thoughts": "yes", avoidance: "yes", "body-threat-low-energy": "yes", "old-core-rule": "yes" }).methodIds.length, 3, "Multiple selected processes must still produce only 2–3 methods.");
const defaultPsychState = cloneDefaults();
defaultPsychState.predictionTrials = [
  { id: "p1", createdAt: "2026-01-01", situation: "A", fearedOutcome: "B", predictedProbability: 80, expectedSeverity: 5, actualOutcome: "no", actualSeverity: 0, takeaway: "", resolvedAt: "2026-01-02" },
  { id: "p2", createdAt: "2026-01-03", situation: "C", fearedOutcome: "D", predictedProbability: 20, expectedSeverity: 6, actualOutcome: "yes", actualSeverity: 4, takeaway: "", resolvedAt: "2026-01-04" },
  { id: "p3", createdAt: "2026-01-05", situation: "E", fearedOutcome: "F", predictedProbability: 50, expectedSeverity: 3, actualOutcome: "partial", actualSeverity: 2, takeaway: "", resolvedAt: "2026-01-06" }
];
const psychologicalMarkup = renderPsychologicalTools({
  state: defaultPsychState,
  esc,
  formatDate: value => String(value),
  calculateCalibration,
  calculateSymptomNetwork,
  EMOTION_INDEX
});
for (const label of ["Calm-state setup", "Predicted vs. actual", "Personal pattern map", "Choose a process to work with", "Worry-postponement box", "Perspective and time-distance practice", "Prepare a session brief"]) assert.ok(psychologicalMarkup.includes(label), "Journal psychological tools missing: " + label);
assert.ok(!psychologicalMarkup.includes('class="quick-reset-step"'), "Quick reset step content should stay in its compact overlay, not expand the journal.");
assert.ok(psychologicalMarkup.includes('<svg class="calibration-svg"') && psychologicalMarkup.includes("Catastrophizing Bias Index (CBI)") && psychologicalMarkup.includes("Brier-style score"), "Calibration metrics must be visible and labelled.");
const activeFormulationMarkup = renderFormulationHubView({
  state: { activeLab: "cognitive-formulation" },
  renderLaboratoryWorkspace: () => '<div id="formulation-workspace-rendered">Loaded formulation</div>'
});
assert.ok(activeFormulationMarkup.includes('id="formulation-workspace-rendered"'), "The formulation sub-view must call its renderer and replace the stale workspace.");
const idleFormulationMarkup = renderFormulationHubView({
  state: { activeLab: null },
  FORMULATION_SECTIONS,
  FORMULATION_TOOLS,
  THOUGHT_SPOTTING_GUIDE,
  groupExercises,
  EXERCISE_FAMILY_NOTES: {},
  renderLabHubCards: () => "<div>Lab cards</div>",
  toolCard: () => "<div>Tool card</div>",
  esc,
  links: () => ""
});
assert.ok(idleFormulationMarkup.includes("Thoughts, beliefs & schemas"));


const labsAppSource = await readSource("app.js");
assert.ok(labsAppSource.includes("function renderLaboratoryWorkspace"), "Dedicated guided laboratory workspace must render.");
assert.ok(labsAppSource.includes("function renderLabLiveMap") && labsAppSource.includes("function updateLabLiveMap"), "Laboratories must show live, editable working maps.");
assert.ok(labsAppSource.includes("renderLabLiveMap(lab,draft)"), "The current laboratory must render its live map.");
assert.ok(labsAppSource.includes('class="lab-live-map-panel lab-flow-path-panel"'), "Laboratory stages must render as one connected pathway.");
assert.ok(labsAppSource.includes('class="lab-flow-node ${status}'), "Path nodes must show active and visited states.");
assert.ok(labsAppSource.includes("lab-stage-panel-flow"), "The active step must use the focused single-panel layout.");
assert.ok(labsAppSource.includes("function updateLabField"), "Laboratory drafts must autosave locally.");
assert.ok(labsAppSource.includes("function completeLaboratory"), "Completed laboratory reflections must be saved to the case file.");
assert.ok(labsAppSource.includes("labDrafts:state.labDrafts"), "Laboratory drafts must be included in the user's data export.");
assert.ok(labsAppSource.includes("function renderCaseFilePanel"), "The journal must expose the private psychological case file.");


assert.equal(NEURAL_NETWORKS.length, 10, "The neuroscience atlas should define ten shared functional systems.");
assert.equal(new Set(NEURAL_NETWORKS.map(item => item.id)).size, NEURAL_NETWORKS.length, "Neural network IDs must be unique.");
const atlasWorkspaces = EMOTIONS.filter(item => item.id !== "depression");
assert.equal(NEUROSCIENCE_PROFILES.length, atlasWorkspaces.length, "Every workspace with a Brain & skills tab must have a neuroscience profile.");
assert.equal(getNeuroscienceProfile("depression"), null, "Depression intentionally has no Brain & skills tab until a dedicated evidence profile is available.");
assert.equal(new Set(NEUROSCIENCE_PROFILES.map(item => item.id)).size, NEUROSCIENCE_PROFILES.length, "Neuroscience profile IDs must be unique.");
for (const profile of NEUROSCIENCE_PROFILES) {
  const emotion = EMOTIONS.find(item => item.id === profile.id);
  assert.ok(emotion, "Neuroscience profile must match an existing workspace: " + profile.id);
  assert.equal(profile.name, emotion.name, "Neuroscience display names must match workspace labels: " + profile.id);
  assert.equal(profile.category, emotion.group, "Neuroscience groups must match workspace categories: " + profile.id);
  assert.ok(profile.summary && profile.researchNote && profile.practice.length >= 2, "Profile needs a summary, research caveat and skills to practice: " + profile.id);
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
const neuroscienceViewContext = { EMOTIONS, getNeuroscienceProfile, getNeuralNetwork, NEUROSCIENCE_SOURCES, esc, links: () => "" };
for (const profile of NEUROSCIENCE_PROFILES) {
  const emotion = EMOTIONS.find(item => item.id === profile.id);
  const markup = renderEmotionNeuroscienceView(emotion, neuroscienceViewContext);
  assert.ok(markup.includes('data-neuro-tool="'), "Emotion Brain & skills view must render its linked exercise buttons: " + profile.id);
}
const neuroscienceAppSource = await readSource("app.js");
const neuroscienceViewSource = await readSource("views/neuroscience.js");
const breathingAppSource = neuroscienceAppSource;
const neuroscienceIndexSource = await readSource("index.html");
assert.ok(neuroscienceIndexSource.includes('data-home') && neuroscienceIndexSource.includes('data-tab="explore"') && neuroscienceIndexSource.includes('data-tab="journal"') && neuroscienceIndexSource.includes('data-tab="learn"'), "The sidebar must expose the four simplified primary destinations.");
assert.ok(neuroscienceIndexSource.includes('class="sidebar-browse-details"') && neuroscienceIndexSource.includes('Browse all topics'), "The full topic list must remain available behind a collapsed disclosure.");
assert.ok(!neuroscienceIndexSource.includes('id="close-sidebar"'), "The sidebar brand must not show an unused close button.");
assert.ok(!neuroscienceAppSource.includes('$("#close-sidebar")'), "No JavaScript listener should remain for the removed sidebar close control.");
assert.ok(neuroscienceAppSource.includes("function explorePage()") && neuroscienceAppSource.includes("function learnPage()"), "Explore and Learn & safety must have dedicated destination pages.");
assert.ok(neuroscienceAppSource.includes('class="exercise-family-list exercise-family-accordion"'), "Workspace exercises must be grouped behind expandable intervention families.");
assert.ok(neuroscienceAppSource.includes("function renderNeuroscienceHub"), "The central neuroscience atlas must render.");
assert.ok(neuroscienceAppSource.includes("function renderEmotionNeuroscience"), "Each emotion workspace must have its own neuroscience view.");
assert.ok(neuroscienceAppSource.includes("return renderEmotionNeuroscienceView(emotion, { state, EMOTIONS,"), "The emotion neuroscience renderer must receive the emotion catalogue required by its linked-exercise list.");
assert.ok(neuroscienceViewSource.includes("data-neuro-tool"), "Neuroscience profiles must open their linked CBT exercises.");
assert.ok(neuroscienceViewSource.includes("data-neuro-emotion"), "Neuroscience profiles must navigate to emotion-specific views.");
assert.ok(neuroscienceAppSource.includes("NEUROSCIENCE_SOURCES"), "Neuroscience claims must expose their references.");
assert.ok(neuroscienceIndexSource.includes('data-tab="learn"') && neuroscienceAppSource.includes('data-tab="neuroscience"'), "The neuroscience atlas must be reachable from Learn & safety.");
const tabDispatchPosition = neuroscienceAppSource.indexOf('const tab = event.target.closest("[data-tab]")');
const emotionDispatchPosition = neuroscienceAppSource.indexOf('const emotion = event.target.closest("[data-emotion]")');
assert.ok(tabDispatchPosition >= 0 && tabDispatchPosition < emotionDispatchPosition, "Explicit section navigation must be handled before emotion navigation.");
assert.ok(neuroscienceAppSource.includes("primaryLinks.forEach") && neuroscienceAppSource.includes('target.removeAttribute("aria-current")') && neuroscienceAppSource.includes('nav.querySelectorAll("[data-emotion]")'), "Primary navigation and topic links must clear stale active states before applying the new one.");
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

assert.equal(toolIds.size, 201, "The emotion workspaces should contain 201 unique interactive tools.");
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


assert.ok(EMOTIONS.length >= 25, "The expanded specialist-workspace set should be present.");
for (const required of ["chronic-pain","adult-adhd","body-focused-repetitive-behaviours","substance-use","eating-disorder-cbt","prolonged-grief","psychosis-cbt"]) {
  assert.ok(EMOTIONS.find(item => item.id === required), "Missing specialist workspace: " + required);
}
assert.ok(EMOTIONS.find(item => item.id === "psychosis-cbt").caution.toLowerCase().includes("not self-help treatment"));
assert.ok(EMOTIONS.find(item => item.id === "eating-disorder-cbt").caution.toLowerCase().includes("calorie"));
assert.ok(EMOTIONS.find(item => item.id === "substance-use").caution.toLowerCase().includes("withdrawal"));
assert.ok(EMOTIONS.find(item => item.id === "body-focused-repetitive-behaviours").tools.some(tool => tool.id === "bfrb-competing-response"));

assert.ok(CORE_TECHNIQUES.length >= 91, "The searchable technique directory should contain at least 91 methods.");
const appSource = await readSource("app.js");
const libraryViewSource = await readSource("views/technique-library.js");
const formulationViewSource = await readSource("views/formulation.js");
const couplesViewSource = await readSource("views/couples.js");
assert.ok(appSource.includes('$("#daily-checkin-button").addEventListener'), "The header check-in button must have an explicit handler.");

assert.ok(appSource.includes("function resetScrollPosition()"), "Navigation should expose the scroll reset helper.");
assert.ok(appSource.includes('target.classList.remove("active")') && appSource.includes('target.removeAttribute("aria-current")'), "Sidebar active states must be cleared before applying a new one.");
assert.ok(appSource.includes("state = resetState(previous);"), "The clear-data action must use independent default state.");
assert.ok(appSource.includes("if (!saveState()) { state = previous; return; }"), "Failed clear-data persistence must roll back to the prior state.");
const indexSource = await readSource("index.html");
assert.ok(indexSource.includes('id="daily-checkin-button"'), "The header check-in button must expose its stable handler ID.");
assert.ok(appSource.includes("function showDialogWithFocus"), "Exercise dialogs should focus their heading when opened.");
assert.ok(!indexSource.includes('id="dialog-back-button"') && !indexSource.includes('class="dialog-topbar"'), "Dialog windows should not show the redundant top-left Back control.");
assert.ok(appSource.includes('dialogContent.addEventListener("click"') && appSource.includes('event.target.closest(\'[data-action="close-dialog"]\')') && appSource.includes("if (dialog.open) dialog.close();"), "Close controls should close reliably through a handler attached directly to dialog content.");
assert.ok(appSource.includes('class="practice-safety"'), "Exercise screens must retain relevant safety and scope guidance.");
const exerciseDialogSource = appSource.slice(appSource.indexOf("async function openTool(id)"), appSource.indexOf("function openCheckin()"));
assert.ok(exerciseDialogSource.includes('dialog.classList.add("practice-fullscreen")'), "Exercises must open in the full-screen practice window.");
assert.ok(exerciseDialogSource.includes('data-action="close-dialog"') && exerciseDialogSource.includes('class="practice-screen-close"'), "The full-screen exercise window must retain a working close control.");
assert.ok(exerciseDialogSource.includes('class="practice-about"'), "Exercise purpose and usage guidance should be available without crowding the default view.");
assert.ok(exerciseDialogSource.includes('${esc(tool.description)}') && exerciseDialogSource.includes('${esc(tool.when)}'), "The complete original exercise purpose and usage guidance must remain available.");
assert.ok(exerciseDialogSource.includes('class="practice-instruction-list"') && exerciseDialogSource.includes('tool.steps.map((step,index)'), "All guided instructions should be shown in a simple, readable list without extra expansion clicks.");
assert.ok(!exerciseDialogSource.includes('practice-step-item') && !exerciseDialogSource.includes('practice-step-static'), "The practice view should not use nested expandable instruction cards.");
assert.ok(exerciseDialogSource.includes('class="practice-evidence"') && exerciseDialogSource.includes('${esc(tool.evidence)}'), "Evidence context and limitations must remain accessible in a collapsed section.");
assert.ok(exerciseDialogSource.includes('class="practice-reflection-form"') && exerciseDialogSource.includes('data-draft-key'), "The reflection form and its stable draft key must remain intact.");
assert.ok(appSource.includes('dialog.classList.remove("practice-fullscreen")'), "Closing an exercise must restore the regular dialog style.");

assert.ok(appSource.includes("data-draft-key") && appSource.includes("data-resume-draft"), "Worksheet drafts must be autosaved and resumable from the journal.");
assert.ok(appSource.includes("drafts:state.drafts"), "Worksheet drafts must be included in user exports.");
assert.ok(appSource.includes("predictionTrials:state.predictionTrials") && appSource.includes("distancingSessions:state.distancingSessions"), "New local-first tool records must be included in JSON export.");
assert.ok(appSource.includes("worksheetThoughtField"), "Over-analysis nudge must monitor standard automatic-thought worksheet drafts.");
assert.ok(appSource.includes("Local storage is not encrypted"), "The privacy dialog must explain that local storage is not encrypted.");
assert.ok(!indexSource.includes('role="combobox"') && !indexSource.includes('role="listbox"'), "Search should use standard input and button semantics, not a partial ARIA combobox.");
assert.ok(appSource.includes('data-start-intent="calm"') && appSource.includes('data-start-intent="overthinking"') && appSource.includes('data-start-intent="feeling"') && appSource.includes('data-start-intent="pattern"') && appSource.includes('data-start-intent="unsure"'), "The Start page should offer plain-language starting routes.");
assert.ok(indexSource.includes('aria-live="polite"'), "Search results should be announced when they update.");
assert.ok(appSource.includes('data-tab="formulation"'), "The thoughts and beliefs hub must be accessible from Explore.");
assert.ok(appSource.includes("function renderTechniqueLibrary()"), "The technique directory renderer should exist.");
assert.ok(appSource.includes("TECHNIQUE_GUIDES"), "The method explorer should load detailed guides.");
assert.ok(appSource.includes("function renderFormulationHub()"), "The dedicated formulation hub should render.");
assert.ok(libraryViewSource.includes("method-explainer"), "The method explorer should include expanded method guides.");
assert.ok(formulationViewSource.includes("thought-capture-timeline"), "The thoughts hub should include a structured automatic-thought protocol.");
assert.ok(appSource.includes("THOUGHT_SPOTTING_GUIDE"), "The thoughts hub should use the dedicated field guide.");
assert.ok(!appSource.includes("FOUNDATIONAL READING") && !appSource.includes("FORMULATION_BOOKS"), "The foundational reading section must be removed from the hub.");
assert.ok(appSource.includes("groupExercises(e.tools)"), "Emotion exercises should be grouped by their intervention family.");
assert.ok(libraryViewSource.includes("data-library-approach"), "Technique directory should filter independently by therapeutic approach.");
assert.ok(appSource.includes("searchKind === \"library\""), "Global search should navigate to technique-library results.");
assert.ok(appSource.includes("function renderSearchResults()"), "Global search should render direct workspace and exercise results.");
assert.ok(appSource.includes("JSON.stringify(THOUGHT_SPOTTING_GUIDE)"), "Global search should index the automatic-thought field guide and knowledge sections.");
assert.ok(appSource.includes("data-search-tool"), "Search results should identify exact tools.");
assert.ok(appSource.includes("practice-instruction-list"), "The worksheet should render a simple, visually separated instruction list.");
assert.ok(appSource.includes("if (!saveState())"), "Save actions should not show success after local persistence fails.");
assert.ok(libraryViewSource.includes("${links(item.sources)}"), "The technique directory should use the shared source-link renderer.");
assert.ok(!libraryViewSource.includes("${sourceLinks(item.sources)}"), "The technique directory must not call an undefined source-link helper.");
assert.ok(libraryViewSource.includes('data-library-category'), "Technique category filters should be wired to the app.");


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
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(ACT)")), "ACT methods must remain separately labeled.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(MBCT)")), "MBCT methods must remain separately labeled.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(CFT)")), "CFT methods must remain separately labeled.");
for (const required of ["dbt-wise-mind","dbt-improve","dbt-pros-cons","dbt-mindfulness-what-how","dbt-diary-card","dbt-self-validation","act-drop-anchor","rebt-rational-coping-statements"]) assert.ok(CORE_TECHNIQUES.some(item => item.id === required), "Missing expanded method: " + required);
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(DBT)")), "DBT methods must remain separately labeled.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(REBT)")), "REBT methods must remain separately labeled.");
assert.ok(CORE_TECHNIQUES.some(item => item.approach.includes("(MCT)")), "MCT methods must remain separately labeled.");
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
const couplesAppSource = await readSource("app.js");
const couplesIndexSource = await readSource("index.html");
assert.match(couplesAppSource, /data-tab="couples"/, "Couples practice must be reachable from Explore.");
assert.match(couplesAppSource, /state\.tab === "couples"/, "The app must render the Couples workspace.");
assert.match(couplesAppSource, /COUPLE_EXERCISES\.find/, "Couples worksheets must open and be saved.");
const sidebarRendererSource = couplesAppSource.slice(couplesAppSource.indexOf("function renderSidebar()"), couplesAppSource.indexOf("function renderSearchResults()"));
assert.ok(sidebarRendererSource.includes("EMOTION_INDEX.filter"), "Every emotion group must render from the lightweight navigation index.");
assert.ok(!sidebarRendererSource.includes("#global-search"), "Global search must not filter or hide the permanent emotion navigation.");
assert.ok(!sidebarRendererSource.includes(".filter(e => !q"), "Emotion navigation must not be filtered by a search query.");
assert.ok(couplesIndexSource.includes('id="search-control"') && couplesIndexSource.includes('id="global-search-button"'), "Global search must expose a real, reachable search button.");
assert.ok(couplesAppSource.includes("async function runWorkspaceSearch()") && couplesAppSource.includes("let searchRequestSequence = 0"), "Search requests must be asynchronous and stale-result safe.");
assert.ok(couplesAppSource.includes('globalSearchButton.addEventListener("click"') && couplesAppSource.includes('globalSearchInput.addEventListener("input", runWorkspaceSearch)'), "The search button and live input must share the same working search handler.");
const searchStylesSource = await readSource("styles.css");
assert.ok(searchStylesSource.includes(".search-control.is-open") && searchStylesSource.includes(".search-control .search-results"), "The mobile search field must have an explicit open state and anchored results.");
assert.match(couplesViewSource, /data-couple-category/, "Couples skills must be filterable by category.");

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
assert.deepEqual(BREATHING_DEFAULT_COLORS, { inhale: "#BF6570", exhale: "#7187C5" }, "First-time breathing users should see softer editorial colors.");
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


const newlyLocalizedCopy = [
  "CBT exercises may help you notice links between situations, thoughts, emotions and actions. Behavioural exercises can help you test a prediction or take a manageable step. ACT, DBT and REBT methods offer other ways to work with thoughts, urges and values. These approaches are related, but they are not interchangeable.",
  "Do not use self-guided exercises as a substitute for specialist care involving trauma memories, obsessive-compulsive disorder and exposure with response prevention, severe eating difficulties, psychosis, substance dependence, or significant risk of self-harm or harm to another person.",
  "Exposure exercises should never involve real danger. Do not deliberately create panic symptoms, dizziness, breathlessness or other physical sensations as a self-help challenge. In relationships, no exercise should be used to pressure someone to stay, forgive, disclose, or tolerate intimidation or abuse.",
  "The breathing timer is a pacing aid, not a medical treatment. Breathe gently rather than taking the biggest breath possible. Holds are optional; shorten or remove them whenever needed. Stop the exercise and return to natural breathing if you feel dizzy, tingly, short of breath or distressed.",
  "Research supports some short-term benefits of slow-paced breathing, particularly for physiological measures. It does not establish one perfect rhythm for everyone, nor does it show that a breathing pattern treats a medical or mental-health condition.",
  "Your reflections are stored in the browser you are using. They are not a clinical record and may be accessible to someone else who can use the same browser profile or device. Avoid entering information you would not want another device user to see.",
  "This page is a plain-language overview, not a complete review of psychotherapy research or a personalised recommendation. Research and clinical guidance can change; treatment choices should take account of individual needs, preferences, culture, health and circumstances.",
  "A brief pause may be useful. Your current wording is saved; you can return to it later.",
  "Write your own response first; share only what feels comfortable...",
  "A few words are enough. You can leave this blank...",
  "Complete individual prompts separately. Shared prompts are for discussion together.",
  "Write only what feels useful. Short answers are enough; you do not need to answer every prompt.",
  "The workspace could not be loaded. Please try again.",
  "The technique list could not be loaded. Try again when the connection is available."
];
for (const language of ["fr", "ar"]) {
  for (const value of newlyLocalizedCopy) assert.equal(hasTranslation(value, language), true, "Missing " + language + " translation: " + value.slice(0, 80));
}
assert.equal(translateText("Language", "fr"), "Langue");
assert.equal(translateText("Language", "ar"), "اللغة");
assert.equal(translateText("Appearance", "fr"), "Apparence");
assert.equal(translateText("Appearance", "ar"), "المظهر");

const localizationIndexSource = await readSource("index.html");
assert.ok(!localizationIndexSource.includes('class="brand-mark"'), "The sidebar must not render the red C brand mark.");
const localizationAppSource = await readSource("app.js");
const localizationSource = await readSource("i18n-trilingual-2026r2.js");
const localizationStylesSource = await readSource("styles.css");
assert.match(localizationIndexSource, /id="language-select"/, "The language picker must be available in the interface.");
assert.ok(localizationIndexSource.includes('aria-label="Customize appearance"') && localizationIndexSource.includes('>Appearance</button>'), "Appearance control must use a visible text label.");
assert.ok(!localizationIndexSource.includes('title="Appearance"') && !localizationIndexSource.includes('title="Choose language"'), "The two utility controls must not expose visible text tooltips.");
assert.ok(localizationIndexSource.includes('class="footer-language-control"') && localizationIndexSource.includes('<span>Language</span>') && localizationIndexSource.includes('class="footer-appearance-control"'), "Language and appearance controls must be visible text footer actions.");
assert.ok(!localizationIndexSource.includes('sidebar-utility-actions') && !localizationIndexSource.includes('language-icon-picker') && !localizationIndexSource.includes('sidebar-bottom'), "Language and appearance controls must not be placed in the sidebar.");
const localizationAppearanceSource = await readSource("appearance.css");
assert.ok(localizationAppearanceSource.includes("font-size: 11px") && localizationAppearanceSource.includes(".footer-language-control select") && !localizationAppearanceSource.includes(".footer-language-control svg"), "Footer utility labels must use the same 11px text size as the other footer links.");
assert.ok(!localizationAppearanceSource.includes('html[dir="rtl"]') && !localizationAppearanceSource.includes('data-side="right"'), "Arabic must not activate RTL layout or right-side sidebar overrides.");
assert.ok(localizationIndexSource.includes('<html lang="en" dir="ltr">'), "The document must start in a fixed LTR layout.");
assert.ok(localizationIndexSource.includes('<nav aria-label="Footer">') && localizationIndexSource.indexOf('class="footer-language-control"') > localizationIndexSource.indexOf('data-action="privacy"'), "Language and appearance controls must be beside the Privacy footer action.");
assert.equal((localizationIndexSource.match(/id="language-select"/g) || []).length, 1, "There must be exactly one language selector.");
for (const language of ["en", "fr", "ar"]) assert.ok(localizationIndexSource.includes('value="' + language + '"'), "Missing language option: " + language);
assert.ok(localizationAppSource.includes("initLocalization()"), "The localization layer must be initialized by the app.");
assert.ok(localizationAppSource.includes("i18n-trilingual-2026r2.js?v=cbt-release-20261224-classy-themes-1"), "The complete translation module must use the current release cache token.");
assert.ok(localizationSource.includes("MutationObserver") && localizationSource.includes('documentElement.dir = "ltr"') && !localizationSource.includes('selected === "ar" ? "rtl" : "ltr"'), "Newly rendered content must be localized without changing the document direction.");
assert.ok(localizationSource.includes("cbt-interface-language"), "The preferred interface language must persist in local storage.");
assert.ok(localizationStylesSource.includes('html[lang="ar"] body') && !localizationStylesSource.includes('html[dir="rtl"]'), "Arabic may use its own readable font but must not activate RTL layout CSS.");
assert.ok(!localizationStylesSource.includes('html[dir="rtl"] .sidebar {'), "The base stylesheet must not contain a second RTL sidebar positioning system.");
assert.ok(localizationAppSource.includes("function syncSidebarPlacement()") && localizationAppSource.includes('sidebar.dataset.side = "left"') && localizationAppSource.includes('addEventListener("change", syncSidebarPlacement)'), "The sidebar must stay on the left in every language.");
const localizationInitPosition = localizationAppSource.indexOf("initLocalization();");
const localizationStartupSideSync = localizationAppSource.indexOf("syncSidebarPlacement();", localizationInitPosition);
assert.ok(localizationStartupSideSync > localizationInitPosition, "The sidebar side must be synchronized after the saved language has initialized.");
assert.ok(!localizationAppearanceSource.includes('data-side="right"'), "No language-specific CSS may move the sidebar to the right.");
assert.ok(!localizationAppearanceSource.includes('html[dir="rtl"] .tool-dialog'), "Dialogs must use the same positioning rules in all languages.");
assert.ok(localizationIndexSource.includes("appearance.css?v=cbt-release-20261224-classy-themes-1"), "The footer and translation changes must use a fresh cache key.");
const breathingIndexSource = await readSource("index.html");
assert.match(breathingIndexSource, /data-breathing-nav/, "Breathing sidebar navigation must use its dedicated route attribute.");
assert.ok(!breathingIndexSource.includes('breathing-nav-link" type="button" data-tab="breathing"'), "Breathing navigation must not be routed through the generic workspace tab handler.");
assert.match(breathingAppSource, /const breathingNav = event\.target\.closest\("\[data-breathing-nav\]"\)/, "The app must handle the dedicated breathing navigation action.");
assert.ok(breathingAppSource.indexOf('const breathingNav = event.target.closest("[data-breathing-nav]")') < breathingAppSource.indexOf('const tab = event.target.closest("[data-tab]")'), "Breathing navigation must be resolved before generic tabs.");

const breathingSourceModule = await readSource("breathing.js");
const breathingEvidenceModule = await readSource("breathing-evidence.js");
assert.ok(!breathingSourceModule.includes("cuh.nhs.uk") && !breathingEvidenceModule.includes("cuh.nhs.uk"), "The NHS hospital breathing-guidance link must not appear in the breathing workspace.");
assert.ok(!breathingSourceModule.includes("phaseColorFilter") && !breathingSourceModule.includes("ctx.filter"), "The breathing visuals must not apply a global hue or color filter.");
assert.match(breathingSourceModule, /hslToHex/);
assert.match(breathingSourceModule, /blendHex\(color, "#FFFFFF"/);
const breathingStylesSource = await readSource("styles.css");
const breathingPageMarkup = renderBreathingPage();
const breathingCanvasStart = breathingPageMarkup.indexOf('<div class="breathing-canvas-wrap">');
const breathingCanvasEnd = breathingPageMarkup.indexOf('</div>', breathingCanvasStart);
const breathingStatusStart = breathingPageMarkup.indexOf('<div class="breathing-stage-message"');
assert.ok(breathingCanvasEnd > breathingCanvasStart && breathingStatusStart > breathingCanvasEnd, "The breathing phase and countdown must sit outside the animated canvas.");
assert.ok(breathingStylesSource.includes(".breathing-stage-message {\n  position: static;") && breathingStylesSource.includes("background: transparent;\n  box-shadow: none;"), "The breathing status must not render as an opaque overlay.");
assert.ok(!breathingPageMarkup.includes("attention-training-card") && !breathingPageMarkup.includes("attention-visual-orbit") && !breathingPageMarkup.includes("data-attention-start"), "The breathing page must not render the removed visual attention exercise.");
assert.ok(!breathingSourceModule.includes("startAttentionPractice") && !breathingSourceModule.includes("attentionTimer") && !breathingStylesSource.includes(".attention-training-card"), "The removed attention exercise must leave no timer logic or dedicated styling behind.");


assert.ok(appSource.includes("emotionTrend") && appSource.includes("Emotion-related notes & trends"), "The session brief must include descriptive emotion trends.");
const publicGuide = await readSource("docs/SCIENTIFIC_REVIEW.md");
const breathingEvidenceAudit = await readSource("docs/BREATHING_EVIDENCE_REVIEW.md");
assert.match(breathingEvidenceAudit, /4:6-versus-5:5/);
assert.match(breathingEvidenceAudit, /p=0\.07/);
assert.match(breathingEvidenceAudit, /p=0\.99/);
assert.ok(breathingEvidenceAudit.includes("Meehan and Shaffer (2024)"), "The audit must explain the 2024 controlled ratio study.");
for (const internalPhrase of ["Product decision", "Implementation audit", "Remaining work and acceptance criteria", "catalog count", "CI workflow"]) {
  assert.ok(!publicGuide.toLowerCase().includes(internalPhrase.toLowerCase()), "Internal development notes must not appear in the public guide: " + internalPhrase);
}
assert.match(publicGuide, /What the evidence labels mean/);
assert.match(publicGuide, /When to seek professional support/);
assert.ok(appSource.includes("function openEvidenceSafety()") && appSource.includes('name === "evidence-safety"'), "The Evidence & Safety action must open the in-app guide dialog.");
assert.ok(indexSource.includes('<template id="evidence-safety-template">'), "The complete evidence and safety guide must be available in the page without a GitHub redirect.");
assert.ok((indexSource.match(/data-action="evidence-safety"/g) || []).length >= 1 && appSource.includes('data-action="evidence-safety"'), "The in-app guide must remain reachable from the footer and Learn & safety.");
assert.ok(indexSource.includes("Trusted further reading") && indexSource.includes("When to seek professional support"), "The in-app guide must include its key safety and reference sections.");
assert.ok(!indexSource.includes("github.com/stoicman7/CBT/blob/main/docs/SCIENTIFIC_REVIEW.md") && !appSource.includes("github.com/stoicman7/CBT/blob/main/docs/SCIENTIFIC_REVIEW.md"), "The public Evidence & Safety controls must not redirect users to GitHub.");
assert.ok(!appSource.includes("Read the scientific and safety review") && !appSource.includes("Read the scientific and clinical review"), "Internal-sounding review link labels should no longer appear in the application.");


const journalViewSource = await readSource("views/journal.js");
const appSourceForRendering = await readSource("app.js");
assert.ok(appSourceForRendering.includes('class="model-flow"') && appSourceForRendering.includes('class="model-step-marker"'), "Emotion model stages must render as numbered pathway nodes.");
assert.ok(appSourceForRendering.includes("model-step-count"), "The emotion model pathway must adapt to its number of stages.");
const psychologicalToolsViewSource = await readSource("views/psychological-tools.js");
const stylesheetForVisuals = await readSource("styles.css");
const indexSourceForControls = await readSource("index.html");
const pagesWorkflowSource = await readSource(".github/workflows/pages.yml");
assert.ok(pagesWorkflowSource.includes("cp index.html styles.css appearance.css"), "GitHub Pages must deploy every stylesheet referenced by the app.");

const techniquesRenderer = appSourceForRendering.slice(appSourceForRendering.indexOf("function techniques(e) {"), appSourceForRendering.indexOf("function renderTechniqueLibrary() {"));
assert.ok(techniquesRenderer.includes("technique-row-compact") && techniquesRenderer.includes("technique-intro") && techniquesRenderer.includes("technique-when-compact"), "Technique rows should show only their title, introduction and use case.");
assert.ok(!techniquesRenderer.includes("technique-expand") && !techniquesRenderer.includes("technique-evidence") && !techniquesRenderer.includes("worksheet-tag"), "The technique catalogue should not expand into long step or evidence cards.");
const emotionTabsRenderer = appSourceForRendering.slice(appSourceForRendering.indexOf("function tabs() {"), appSourceForRendering.indexOf("function renderCouplesPage() {"));
assert.ok(!emotionTabsRenderer.includes("journal") && !emotionTabsRenderer.includes("My notes"), "Emotion workspaces should not duplicate the global My Space destination.");
assert.ok(emotionTabsRenderer.includes("data-open-brain") && appSourceForRendering.includes("async function openEmotionBrain()"), "Brain & skills must load its profile data through a dedicated route.");
assert.ok(appSourceForRendering.includes('name === "retry-brain"') && appSourceForRendering.includes('const brainTab = event.target.closest("[data-open-brain]")'), "Brain & skills must provide an explicit retry path.");
assert.ok(appSourceForRendering.includes("renderFormulationHubView({") && appSourceForRendering.includes("renderLaboratoryWorkspace, toolCard"), "Formulation renderer dependencies must be passed into the view.");
assert.ok(appSourceForRendering.includes("Workspace render failed") && appSourceForRendering.includes('data-action="retry-workspace"'), "Render errors must replace stale content and show a retry action.");
assert.ok(journalViewSource.includes("renderPsychologicalTools()"), "The local-first tools must appear inside My journal.");
assert.ok(!formulationViewSource.includes("github.com/stoicman7/CBT/blob/main/docs/SCIENTIFIC_REVIEW.md"), "Evidence & Safety should remain inside the app.");
assert.ok(indexSourceForControls.includes('data-action="quick-reset"') && indexSourceForControls.includes("Quick reset"), "The top-bar Quick reset action must be present.");
assert.ok(appSourceForRendering.includes('data-journal-anchor="pbt-router-card"'), "The functional process router must be reachable from Explore.");
assert.ok(formulationViewSource.includes('data-journal-anchor="prediction-ledger-card"'), "The prediction ledger must be linked from Thoughts, beliefs & schemas.");
assert.ok(stylesheetForVisuals.includes(".topbar-quiet-button") && stylesheetForVisuals.includes("color: #62585a"), "Quick reset should use neutral styling.");
assert.ok(appSourceForRendering.includes("function renderQuickResetStep()") && appSourceForRendering.includes("defaultCues"), "Quick reset must include safe default steps.");
assert.ok(stylesheetForVisuals.includes("#daily-checkin-button") && stylesheetForVisuals.includes("white-space: nowrap"), "Daily check-in button must never wrap.");
assert.ok(stylesheetForVisuals.includes(".model-step") && stylesheetForVisuals.includes("overflow-wrap: anywhere"), "Anger model-step content must stay within card padding.");
assert.ok(stylesheetForVisuals.includes(".emotion-nav") && stylesheetForVisuals.includes("min-height: 280px"), "Emotion sidebar list needs additional usable height.");
assert.ok(stylesheetForVisuals.includes(".lab-navigation [data-lab-prev]") && stylesheetForVisuals.includes("white-space: nowrap"), "Previous navigation button must not wrap its arrow.");
assert.ok(stylesheetForVisuals.includes("@media print") && stylesheetForVisuals.includes("#clinician-brief-print"), "Clinician brief must have a dedicated print layout.");
assert.ok(appSourceForRendering.includes("function startWorryReview()") && psychologicalToolsViewSource.includes('data-action="start-worry-review"'), "Worry parking must expose the scheduled 15-minute review timer from its view module.");
assert.ok(appSourceForRendering.includes("pendingQuickPresetId") && appSourceForRendering.includes("applyBreathingPreset(pendingQuickPresetId)"), "Quick reset must transfer the selected breathing preset.");
const breathingMarkup = renderBreathingPage();

assert.ok(breathingMarkup.includes('<summary>See more</summary>'), "Breathing explanations should be collapsed behind a See more disclosure.");
assert.ok(breathingSourceModule.includes("breathing-card-more-content"), "Breathing evidence and explanatory text should remain available inside disclosures.");
const breathingEditorStart = breathingMarkup.indexOf('<aside class="breathing-control-card"');
const breathingEditorEnd = breathingMarkup.indexOf("</aside>", breathingEditorStart);
const breathingEvidenceStart = breathingMarkup.indexOf('<section class="breathing-evidence-section"');
assert.ok(breathingEditorStart >= 0 && breathingEditorEnd > breathingEditorStart && breathingEvidenceStart > breathingEditorEnd, "Breathing evidence papers must sit below the compact settings panel.");
assert.ok(!breathingMarkup.slice(breathingEditorStart, breathingEditorEnd).includes("data-breath-preset"), "The settings panel should contain only visual, color and rhythm controls.");
assert.ok(!breathingMarkup.includes("attention-training-card") && !breathingMarkup.includes("data-attention-start"), "Breathing must not include the removed audio-free visual attention exercise.");
assert.match(breathingMarkup, /id="breathing-canvas"/, "The breathing workspace must use a dedicated canvas.");
assert.match(breathingMarkup, /data-breath-action="start"/, "Users must be able to start a breathing session.");
assert.match(breathingMarkup, /data-breath-action="pause"/, "Users must be able to pause a breathing session.");
assert.match(breathingMarkup, /data-breath-action="reset"/, "Users must be able to reset a breathing session.");
for (const phase of ["inhale", "holdIn", "exhale", "holdOut"]) assert.ok(breathingMarkup.includes('data-breath-setting="' + phase + '"'), "Every breathing phase must have its own duration control: " + phase);
for (const phase of ["inhale", "exhale"]) {
 assert.ok(breathingMarkup.includes('data-breath-color-open="' + phase + '"'), "Users must be able to open the " + phase + " color palette.");
 assert.ok(breathingMarkup.includes('data-breath-color-spectrum="' + phase + '"'), "Each palette must expose a visual color spectrum.");
 assert.ok(breathingMarkup.includes('aria-label="Choose ' + phase + ' color"'), "Each swatch must open an accessible color palette.");
 assert.ok(breathingMarkup.includes('data-breath-color-value="' + phase + '"'), "The chosen HEX code must remain visible beside its swatch.");
}
assert.ok(!breathingMarkup.includes('type="color"'), "The breathing control must not invoke the native HSV picker.");
assert.equal((breathingMarkup.match(/data-breath-color-choice="inhale"/g) || []).length, 22, "The existing 22-color quick palette must remain intact.");
assert.ok(breathingSourceModule.includes("devicePixelRatio || 1, 3") && breathingSourceModule.includes("Math.min(width, height) * 0.36"), "Canvas must retain HiDPI scaling and proportional drawing dimensions.");
assert.ok(breathingSourceModule.includes("export function applyBreathingPreset"), "Breathing presets must be callable from Quick reset.");
assert.ok(breathingSourceModule.includes("restoreStoredBreathingColors") && breathingSourceModule.includes("persistBreathingColors"), "Personalized breathing colors must persist across visits.");
assert.ok(breathingSourceModule.includes('cbt-breathing-colors-v1'), "Breathing color preferences must use a stable browser storage key.");
assert.ok(!breathingMarkup.includes('class="breathing-hex-input"'), "Users must not have to type HEX values manually.");
for (const preset of BREATHING_PRESETS) assert.ok(breathingMarkup.includes('data-breath-preset="' + preset.id + '"'), "Missing preset button: " + preset.id);
assert.match(breathingMarkup, /Other breathing methods and what the research says/, "Guide must explain methods not modelled by this timer.");
assert.ok(breathingMarkup.includes("pubmed.ncbi.nlm.nih.gov") && breathingMarkup.includes("link.springer.com"), "Guide must link to research.");
assert.ok(!breathingMarkup.includes("cuh.nhs.uk"), "The NHS hospital guidance link must not appear in the breathing section.");
assert.match(breathingSourceModule, /data-breath-preset/, "Preset buttons must be wired to the breathing module.");
assert.ok(breathingMarkup.indexOf('id="breathing-canvas"') < breathingMarkup.indexOf('id="breathing-start"') && breathingMarkup.indexOf('id="breathing-start"') < breathingMarkup.indexOf('class="breathing-stage-bottom"'), "Start and session controls must sit immediately below the breathing animation.");
assert.match(breathingMarkup, /No hold/, "Both hold phases must offer a no-hold option.");
assert.match(breathingMarkup, /return to your normal breathing/i, "The breathing page must include a comfort and stop instruction.");
for (const shape of BREATHING_SHAPES) assert.ok(breathingMarkup.includes('data-breath-shape="' + shape.id + '"'), "Missing breathing visual control: " + shape.id);

assert.ok(!appSource.includes("github.com/stoicman7/CBT/blob/main/docs/SCIENTIFIC_REVIEW.md"), "The in-app guide must not contain a GitHub navigation link.");

const podcastMarkup = renderPodcastPage();
const podcastModuleSource = await readSource("podcast.js");
const podcastAppSource = await readSource("app.js");
const podcastIndexSource = await readSource("index.html");
const podcastStylesSource = await readSource("styles.css");
assert.ok(podcastIndexSource.includes('data-tab="podcast"') && podcastAppSource.includes('if (state.tab === "podcast") markup = renderPodcastPage()'), "Podcast must be reachable from the sidebar and render as its own workspace.");
assert.ok(podcastAppSource.includes("mountPodcastPlayer(page)") && podcastAppSource.includes("unmountPodcastPlayer()"), "Podcast audio must mount on entry and be cleaned up on navigation.");
assert.ok(podcastModuleSource.includes("CBT_Part_1.mp3") && podcastModuleSource.includes("CBT_Part_2.mp3"), "The podcast must stream both audio files from the external audio repository.");
assert.equal((podcastMarkup.match(/class="podcast-audio-source"/g) || []).length, 2, "The podcast player must use both audio sources internally.");
assert.equal((podcastMarkup.match(/type="range"/g) || []).length, 1, "The podcast must expose one continuous timeline, not separate part timelines.");
assert.ok(!/id="podcast-play"[^>]*disabled/.test(podcastMarkup), "Playback must remain available on mobile browsers that defer audio metadata until user interaction.");
assert.ok(!/<audio[^>]*\scontrols(?:\s|>)/.test(podcastMarkup), "The two internal audio sources must not expose separate native audio players.");
assert.ok(podcastModuleSource.includes('listen(element, "ended"') && podcastModuleSource.includes("beginPlayback(1)"), "The second audio must start automatically when the first audio ends.");
assert.ok(podcastModuleSource.includes("function seekTo") && podcastModuleSource.includes("totalDuration"), "Seeking must use a combined duration across both audio files.");
assert.ok(podcastStylesSource.includes(".podcast-header") && podcastStylesSource.includes("@media (prefers-reduced-motion: reduce)"), "The podcast screen must have a dedicated design and respect reduced-motion preferences.");
assert.equal(translateText("Understanding CBT", "fr"), "Comprendre la TCC", "The podcast title must be translated into French.");
assert.equal(translateText("Understanding CBT", "ar"), "فهم العلاج المعرفي السلوكي", "The podcast title must be translated into Arabic.");

console.log("CBT smoke tests passed: " + EMOTIONS.length + " workspaces, " + toolIds.size + " interactive tools, " + CORE_TECHNIQUES.length + " technique directory entries, " + Object.keys(SOURCES).length + " references and " + COUPLE_EXERCISES.length + " couples exercises.");

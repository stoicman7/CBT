import { normalizeCoupleCategory } from "./helpers.js?v=cbt-release-20261219-remove-attention-practice-1";

export const STATE_KEY = "cbt-workspace-v1";
export const MAX_SAVED_ENTRIES = 500;
export const MAX_SAVED_CHECKINS = 365;
export const MAX_PREDICTION_TRIALS = 200;
export const MAX_WORRY_ITEMS = 100;
export const MAX_DISTANCING_SESSIONS = 100;
const DEFAULTS = Object.freeze({
  active: "anger",
  tab: "home",
  entries: [],
  checkins: [],
  drafts: {},
  completed: {},
  libraryCategory: "All",
  libraryApproach: "All",
  coupleCategory: "All",
  labDrafts: {},
  activeLab: null,
  calmSetup: { presetId: "longer-exhale", groundingCues: [], valuesAnchor: "", delayMinutes: 5 },
  predictionTrials: [], worryItems: [], worryReviewTime: "18:00", distancingSessions: [], sessionBriefNotes: ""
});
const isRecord = value => Boolean(value && typeof value === "object" && !Array.isArray(value));
const clampNumber = (value, min, max, fallback = min) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
};
const shortText = (value, max) => typeof value === "string" ? value.slice(0, max) : "";
const validTime = value => typeof value === "string" && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(value) ? value : "18:00";
function cleanExtraState(saved) {
  const source = isRecord(saved) ? saved : {};
  const setup = isRecord(source.calmSetup) ? source.calmSetup : {};
  const presets = new Set(["slow-even", "longer-exhale", "box", "four-seven-eight"]);
  const calmSetup = {
    presetId: presets.has(setup.presetId) ? setup.presetId : "longer-exhale",
    groundingCues: Array.isArray(setup.groundingCues) ? setup.groundingCues.filter(x => typeof x === "string" && x.trim()).slice(0, 3).map(x => x.trim().slice(0, 120)) : [],
    valuesAnchor: shortText(setup.valuesAnchor, 240),
    delayMinutes: [2, 5, 10].includes(Number(setup.delayMinutes)) ? Number(setup.delayMinutes) : 5
  };
  const predictionTrials = Array.isArray(source.predictionTrials) ? source.predictionTrials.filter(x => isRecord(x) && typeof x.id === "string" && typeof x.createdAt === "string" && typeof x.situation === "string" && typeof x.fearedOutcome === "string" && Number.isFinite(Number(x.predictedProbability)) && Number(x.predictedProbability) >= 0 && Number(x.predictedProbability) <= 100 && Number.isFinite(Number(x.expectedSeverity)) && Number(x.expectedSeverity) >= 0 && Number(x.expectedSeverity) <= 10).slice(0, MAX_PREDICTION_TRIALS).map(x => ({
    id: x.id.slice(0, 80), createdAt: x.createdAt.slice(0, 40), situation: x.situation.slice(0, 600), fearedOutcome: x.fearedOutcome.slice(0, 600),
    predictedProbability: clampNumber(x.predictedProbability, 0, 100), expectedSeverity: clampNumber(x.expectedSeverity, 0, 10),
    actualOutcome: ["yes", "no", "partial"].includes(x.actualOutcome) ? x.actualOutcome : null,
    actualSeverity: x.actualSeverity === null || x.actualSeverity === undefined ? null : clampNumber(x.actualSeverity, 0, 10),
    takeaway: shortText(x.takeaway, 1200), resolvedAt: typeof x.resolvedAt === "string" ? x.resolvedAt.slice(0, 40) : null
  })) : [];
  const worryItems = Array.isArray(source.worryItems) ? source.worryItems.filter(x => isRecord(x) && typeof x.id === "string" && typeof x.text === "string" && x.text.trim()).slice(0, MAX_WORRY_ITEMS).map(x => ({ id: x.id.slice(0, 80), text: x.text.trim().slice(0, 1200), createdAt: typeof x.createdAt === "string" ? x.createdAt.slice(0, 40) : null, reviewed: x.reviewed === true })) : [];
  const distancingSessions = Array.isArray(source.distancingSessions) ? source.distancingSessions.filter(x => isRecord(x) && typeof x.id === "string" && typeof x.createdAt === "string").slice(0, MAX_DISTANCING_SESSIONS).map(x => ({
    id: x.id.slice(0, 80), createdAt: x.createdAt.slice(0, 40), now: clampNumber(x.now, 0, 10), friend: clampNumber(x.friend, 0, 10),
    future10d: clampNumber(x.future10d, 0, 10), future10m: clampNumber(x.future10m, 0, 10), future10y: clampNumber(x.future10y, 0, 10),
    reflections: isRecord(x.reflections) ? Object.fromEntries(Object.entries(x.reflections).slice(0, 5).map(([k, v]) => [k, shortText(v, 600)])) : {}
  })) : [];
  return { calmSetup, predictionTrials, worryItems, worryReviewTime: validTime(source.worryReviewTime), distancingSessions, sessionBriefNotes: shortText(source.sessionBriefNotes, 10000) };
}

export function cloneDefaults() {
  return {
    ...DEFAULTS,
    entries: [],
    checkins: [],
    drafts: {},
    completed: {},
    labDrafts: {},
    calmSetup: { presetId: "longer-exhale", groundingCues: [], valuesAnchor: "", delayMinutes: 5 },
    predictionTrials: [], worryItems: [], worryReviewTime: "18:00", distancingSessions: [], sessionBriefNotes: ""
  };
}

export function resetState(previous) {
  const next = cloneDefaults();
  next.active = typeof previous?.active === "string" ? previous.active : DEFAULTS.active;
  next.tab = "journal";
  return next;
}

export function readState({
  key = STATE_KEY,
  storage = () => globalThis.localStorage,
  emotions = [],
  labs = []
} = {}) {
  try {
    const store = typeof storage === "function" ? storage() : storage;
    const saved = JSON.parse(store?.getItem(key) || "null");
    if (!isRecord(saved)) return cloneDefaults();

    const validTabs = new Set([
      "home","explore","learn","journal","library","formulation","couples","neuroscience",
      "breathing","overview","techniques","plan","brain"
    ]);
    const entries = Array.isArray(saved.entries)
      ? saved.entries.filter(item =>
          isRecord(item) &&
          typeof item.createdAt === "string" &&
          typeof item.toolTitle === "string" &&
          isRecord(item.values)
        ).slice(0, MAX_SAVED_ENTRIES)
      : [];
    const checkins = Array.isArray(saved.checkins)
      ? saved.checkins.filter(item =>
          isRecord(item) &&
          typeof item.createdAt === "string" &&
          Number.isFinite(Number(item.level)) &&
          Number(item.level) >= 0 &&
          Number(item.level) <= 10
        ).slice(0, MAX_SAVED_CHECKINS)
      : [];

    const drafts = {};
    if (isRecord(saved.drafts)) {
      for (const [draftKey, draft] of Object.entries(saved.drafts).slice(-30)) {
        if (!/^[a-z0-9-]+:[a-z0-9-]+$/i.test(draftKey) || !isRecord(draft) || !isRecord(draft.values)) continue;
        const values = Object.fromEntries(
          Object.entries(draft.values)
            .filter(([field, value]) => /^[a-zA-Z0-9_-]+$/.test(field) && typeof value === "string")
            .slice(0, 40)
            .map(([field, value]) => [field, value.slice(0, 12000)])
        );
        if (Object.keys(values).length) {
          drafts[draftKey] = {
            emotionId: typeof draft.emotionId === "string" ? draft.emotionId : draftKey.split(":")[0],
            toolId: typeof draft.toolId === "string" ? draft.toolId : draftKey.split(":").slice(1).join(":"),
            toolTitle: typeof draft.toolTitle === "string" ? draft.toolTitle.slice(0, 200) : "Unfinished reflection",
            values,
            updatedAt: typeof draft.updatedAt === "string" ? draft.updatedAt : null
          };
        }
      }
    }

    const labDrafts = {};
    if (isRecord(saved.labDrafts)) {
      for (const lab of labs) {
        const draft = saved.labDrafts[lab.id];
        if (!isRecord(draft)) continue;
        const fields = new Set((lab.steps || []).flatMap(step => (step.fields || []).map(field => field.id)));
        const values = isRecord(draft.values)
          ? Object.fromEntries(
              Object.entries(draft.values)
                .filter(([field, value]) => fields.has(field) && (typeof value === "string" || typeof value === "number"))
                .map(([field, value]) => [field, String(value).slice(0, 12000)])
            )
          : {};
        labDrafts[lab.id] = {
          values,
          step: Number.isInteger(draft.step) ? Math.max(0, Math.min((lab.steps || []).length - 1, draft.step)) : 0,
          completed: draft.completed === true,
          updatedAt: typeof draft.updatedAt === "string" ? draft.updatedAt : null,
          completedAt: typeof draft.completedAt === "string" ? draft.completedAt : null
        };
      }
    }

    const validEmotion = emotions.some(item => item.id === saved.active);
    const validLabIds = new Set(labs.map(lab => lab.id));
    const completed = isRecord(saved.completed)
      ? Object.fromEntries(Object.entries(saved.completed).slice(-2000))
      : {};

    return {
      ...cloneDefaults(),
      active: validEmotion ? saved.active : DEFAULTS.active,
      tab: validTabs.has(saved.tab) ? saved.tab : DEFAULTS.tab,
      entries,
      checkins,
      drafts,
      completed,
      libraryCategory: typeof saved.libraryCategory === "string" ? saved.libraryCategory.slice(0, 100) : DEFAULTS.libraryCategory,
      libraryApproach: typeof saved.libraryApproach === "string" ? saved.libraryApproach.slice(0, 120) : DEFAULTS.libraryApproach,
      coupleCategory: normalizeCoupleCategory(saved.coupleCategory),
      labDrafts,
      activeLab: validLabIds.has(saved.activeLab) ? saved.activeLab : null,
      ...cleanExtraState(saved)
    };
  } catch {
    return cloneDefaults();
  }
}

export function saveState(state, {
  key = STATE_KEY,
  storage = () => globalThis.localStorage,
  onError = () => {}
} = {}) {
  try {
    const store = typeof storage === "function" ? storage() : storage;
    store.setItem(key, JSON.stringify({ ...state, ...cleanExtraState(state) }));
    return true;
  } catch (error) {
    try { onError(error); } catch {}
    return false;
  }
}

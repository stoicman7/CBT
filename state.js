import { normalizeCoupleCategory } from "./helpers.js?v=cbt-release-20261219";

export const STATE_KEY = "cbt-workspace-v1";
export const MAX_SAVED_ENTRIES = 500;
export const MAX_SAVED_CHECKINS = 365;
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
  activeLab: null
});
const isRecord = value => Boolean(value && typeof value === "object" && !Array.isArray(value));

export function cloneDefaults() {
  return {
    ...DEFAULTS,
    entries: [],
    checkins: [],
    drafts: {},
    completed: {},
    labDrafts: {}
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
      "home","journal","library","formulation","couples","neuroscience",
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
      activeLab: validLabIds.has(saved.activeLab) ? saved.activeLab : null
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
    store.setItem(key, JSON.stringify(state));
    return true;
  } catch (error) {
    try { onError(error); } catch {}
    return false;
  }
}

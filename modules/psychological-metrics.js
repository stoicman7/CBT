export const PBT_PROCESS_METHODS = Object.freeze({
  "rigid-repeating-thoughts": ["detached-mindfulness", "attention-training", "scheduled-worry"],
  avoidance: ["behavioural-experiment", "graded-exposure", "act-committed-action"],
  "body-threat-low-energy": ["activity-pacing", "behavioural-activation", "distress-tolerance"],
  "old-core-rule": ["core-belief-map", "positive-data", "schema-pattern-breaking"]
});

const finite = value => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value)));

export function calculateCalibration(trials = []) {
  const resolved = (Array.isArray(trials) ? trials : []).filter(item =>
    item && ["yes", "no", "partial"].includes(item.actualOutcome) &&
    finite(item.predictedProbability) && Number(item.predictedProbability) >= 0 &&
    Number(item.predictedProbability) <= 100
  );
  if (!resolved.length) {
    return { resolvedCount: 0, predictedRate: null, actualRate: null, biasIndex: null, brierScore: null, brierPercent: null };
  }
  const predicted = resolved.map(item => clamp(item.predictedProbability, 0, 100) / 100);
  const actual = resolved.map(item => item.actualOutcome === "yes" ? 1 : item.actualOutcome === "partial" ? 0.5 : 0);
  const predictedRate = predicted.reduce((sum, value) => sum + value, 0) / predicted.length;
  const actualRate = actual.reduce((sum, value) => sum + value, 0) / actual.length;
  const biasIndex = predictedRate - actualRate;
  const brierRaw = predicted.reduce((sum, value, index) => sum + (value - actual[index]) ** 2, 0) / predicted.length;
  const brierScore = resolved.length >= 3 ? brierRaw : null;
  return {
    resolvedCount: resolved.length,
    predictedRate,
    actualRate,
    biasIndex,
    brierScore,
    brierPercent: brierScore === null ? null : brierScore * 100
  };
}

export function pearsonCorrelation(left = [], right = []) {
  const pairs = [];
  const length = Math.min(Array.isArray(left) ? left.length : 0, Array.isArray(right) ? right.length : 0);
  for (let index = 0; index < length; index += 1) {
    if (finite(left[index]) && finite(right[index])) pairs.push([Number(left[index]), Number(right[index])]);
  }
  if (pairs.length < 3) return null;
  const meanX = pairs.reduce((sum, pair) => sum + pair[0], 0) / pairs.length;
  const meanY = pairs.reduce((sum, pair) => sum + pair[1], 0) / pairs.length;
  let covariance = 0, varianceX = 0, varianceY = 0;
  for (const [x, y] of pairs) {
    covariance += (x - meanX) * (y - meanY);
    varianceX += (x - meanX) ** 2;
    varianceY += (y - meanY) ** 2;
  }
  if (varianceX <= Number.EPSILON || varianceY <= Number.EPSILON) return null;
  return covariance / Math.sqrt(varianceX * varianceY);
}

function dateKey(value) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : null;
}

export function calculateSymptomNetwork(checkins = [], entries = [], emotionIndex = []) {
  const daily = new Map();
  for (const item of Array.isArray(checkins) ? checkins : []) {
    const day = dateKey(item?.createdAt);
    if (!day || !finite(item?.level)) continue;
    const record = daily.get(day) || { checkins: [], emotionCounts: {} };
    record.checkins.push(clamp(item.level, 0, 10));
    daily.set(day, record);
  }
  for (const item of Array.isArray(entries) ? entries : []) {
    const day = dateKey(item?.createdAt);
    if (!day || typeof item?.emotionId !== "string" || item.emotionId === "formulation" || item.emotionId === "couples") continue;
    const record = daily.get(day) || { checkins: [], emotionCounts: {} };
    record.emotionCounts[item.emotionId] = (record.emotionCounts[item.emotionId] || 0) + 1;
    daily.set(day, record);
  }
  const checkinDays = [...daily.entries()].filter(([, record]) => record.checkins.length).map(([day]) => day).sort();
  if (checkinDays.length < 4) return { ready: false, checkinDays: checkinDays.length, nodes: [], sameDayEdges: [], lag1Edges: [] };
  const sortedDays = [...daily.keys()].sort();
  const emotionFrequency = {};
  for (const record of daily.values()) {
    for (const [id, count] of Object.entries(record.emotionCounts)) emotionFrequency[id] = (emotionFrequency[id] || 0) + count;
  }
  const known = new Map((Array.isArray(emotionIndex) ? emotionIndex : []).map(item => [item.id, item.name]));
  const topEmotions = Object.entries(emotionFrequency).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => id);
  const features = [{ id: "manageability", label: "Daily manageability", values: sortedDays.map(day => {
    const records = daily.get(day)?.checkins || [];
    return records.length ? records.reduce((sum, value) => sum + value, 0) / records.length : null;
  }) }];
  for (const id of topEmotions) {
    features.push({ id, label: known.get(id) || id, values: sortedDays.map(day => daily.get(day)?.emotionCounts[id] || 0) });
  }
  const sameDayEdges = [];
  const lag1Edges = [];
  for (let sourceIndex = 0; sourceIndex < features.length; sourceIndex += 1) {
    for (let targetIndex = sourceIndex + 1; targetIndex < features.length; targetIndex += 1) {
      const source = features[sourceIndex], target = features[targetIndex];
      const same = pearsonCorrelation(source.values, target.values);
      if (same !== null && Math.abs(same) >= 0.25) sameDayEdges.push({ source: source.id, target: target.id, correlation: same });
      const sourceLagged = source.values.slice(0, -1);
      const targetNext = target.values.slice(1);
      const forward = pearsonCorrelation(sourceLagged, targetNext);
      const reverse = pearsonCorrelation(target.values.slice(0, -1), source.values.slice(1));
      if (forward !== null && Math.abs(forward) >= 0.25) lag1Edges.push({ source: source.id, target: target.id, correlation: forward });
      if (reverse !== null && Math.abs(reverse) >= 0.25) lag1Edges.push({ source: target.id, target: source.id, correlation: reverse });
    }
  }
  return {
    ready: true,
    checkinDays: checkinDays.length,
    days: sortedDays.length,
    nodes: features.map(feature => ({ id: feature.id, label: feature.label })),
    sameDayEdges: sameDayEdges.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation)).slice(0, 8),
    lag1Edges: lag1Edges.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation)).slice(0, 8)
  };
}

export function routePBT(answers = {}) {
  const choices = ["rigid-repeating-thoughts", "avoidance", "body-threat-low-energy", "old-core-rule"];
  const score = Object.fromEntries(choices.map(key => [key, 0]));
  for (const key of choices) if (answers[key] === "yes" || answers[key] === true) score[key] += 1;
  const ranked = choices.filter(key => score[key] === 1);
  const processes = ranked.slice(0, 2);
  const process = processes.length === 1 ? processes[0] : processes.length > 1 ? "mixed" : "no-dominant-process";
  const methodIds = processes.length === 1
    ? (PBT_PROCESS_METHODS[processes[0]] || []).slice(0, 3)
    : processes.flatMap((key, index) => (PBT_PROCESS_METHODS[key] || []).slice(0, index === 0 ? 2 : 1)).slice(0, 3);
  return { process, processes: ranked, methodIds, scores: score };
}

export function calculateDistancingDelta(ratings = {}) {
  const now = clamp(ratings.now ?? 0, 0, 10);
  const comparisons = ["friend", "future10d", "future10m", "future10y"];
  const deltas = Object.fromEntries(comparisons.map(key => [key, now - clamp(ratings[key] ?? now, 0, 10)]));
  return {
    deltas,
    averageDelta: Object.values(deltas).reduce((sum, value) => sum + value, 0) / comparisons.length,
    meaning: "Positive values indicate a lower rating from that perspective; they do not prove the situation is harmless."
  };
}

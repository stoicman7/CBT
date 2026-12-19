export const COUPLE_CATEGORY_LABELS = Object.freeze(["All","Behavioural Agreements","Behavioural experiments","Cognitive & REBT","Communication","Communication & Planning","Communication & Repair","Emotion regulation","IBCT & Acceptance","Maintenance & Prevention","Positive Connection","Problem-solving","Shared Planning","Stress & Support","Understanding patterns","Values & Commitment"]);

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

export function normalizeCoupleCategory(value) {
  const label = typeof value === "string" ? value.trim() : "All";
  if (!label || label.toLowerCase() === "all") return "All";
  const key = label.toLowerCase().replace(/&/g, "and").replace(/\s+/g, " ").trim();
  if (key === "cognitive and rebt") return "Cognitive & REBT";
  if (key === "positive connection") return "Positive Connection";
  return COUPLE_CATEGORY_LABELS.includes(label) ? label : "All";
}

export function coupleCategoryKey(value) {
  return normalizeCoupleCategory(value).toLowerCase().replace(/&/g, "and").replace(/\s+/g, " ").trim();
}

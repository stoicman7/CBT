export function renderCouplesPageView({ state, exercises: COUPLE_EXERCISES, esc, links, normalizeCoupleCategory }) {
  const selectedCategory = normalizeCoupleCategory(state.coupleCategory || "All");
  const categories = ["All", ...new Set(COUPLE_EXERCISES.map(tool => normalizeCoupleCategory(tool.category)))];
  const visibleExercises = selectedCategory === "All"
    ? COUPLE_EXERCISES
    : COUPLE_EXERCISES.filter(tool => normalizeCoupleCategory(tool.category) === selectedCategory);
  const cards = visibleExercises.map(tool => {
    const index = COUPLE_EXERCISES.indexOf(tool);
    return `<article class="couple-exercise-card">
      <div class="couple-card-top"><span class="couple-card-number">${String(index + 1).padStart(2, "0")}</span><span class="couple-card-category">${esc(normalizeCoupleCategory(tool.category))}</span><span class="couple-card-duration">${esc(tool.duration)}</span></div>
      <h3>${esc(tool.title)}</h3><p>${esc(tool.description)}</p>
      <div class="couple-card-method"><span>${esc(tool.approach)}</span><p><b>Useful when</b> ${esc(tool.when)}</p></div>
      <button type="button" class="text-action" data-tool="${esc(tool.id)}"><span>Open guided tool</span><span aria-hidden="true">↗</span></button>
    </article>`;
  }).join("");
  const filterButtons = categories.map(category => {
    const count = category === "All" ? COUPLE_EXERCISES.length : COUPLE_EXERCISES.filter(tool => normalizeCoupleCategory(tool.category) === category).length;
    return `<button type="button" class="couples-filter-chip ${selectedCategory === category ? "selected" : ""}" data-couple-category="${esc(category)}" aria-pressed="${selectedCategory === category}">${esc(category)} <span>${count}</span></button>`;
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
    <details class="couples-evidence"><summary><span><b>Evidence, methods, and limitations</b><small>How the exercises were selected and what the research does—and does not—show</small></span><span aria-hidden="true">+</span></summary><div><p>The library combines cognitive-behavioural couple therapy, behavioural couple therapy, integrative behavioural couple therapy (IBCT), relationship education, general CBT skills, and REBT-informed reflection. These methods have different evidence bases; the individual worksheets are educational adaptations and have not each been independently tested as treatments.</p><p>The REBT exercise asks each partner to examine their own beliefs. It must not be used to diagnose or dispute a partner's feelings, needs, or boundaries. IBCT acceptance methods are not instructions to tolerate harm.</p><p>The 2026 systematic review found modest empirical support, under its stated Chambless criteria, for several couple-therapy models including behavioral, cognitive-behavioral, and integrative behavioral couple therapy; no model met that review's threshold for strong support. Other review criteria have classified some models differently. The evidence review explains this distinction.</p><div class="couples-source-links">${links(sourceIds)}</div><a class="couples-review-link" href="https://github.com/stoicman7/CBT/blob/main/docs/COUPLES_EVIDENCE.md" target="_blank" rel="noopener">Read the couples evidence review ↗</a></div></details>
  </section>`;
}


let viewContext = {};
function renderNeuroExerciseButtons(profile) {
  const { EMOTIONS, esc } = viewContext;
  const emotion = EMOTIONS.find(item => item.id === profile.id);
  if (!emotion) return "";
  return profile.exercises.map(item => {
    const tool = emotion.tools.find(candidate => candidate.id === item.id);
    if (!tool) return "";
    return `<button type="button" class="neuro-exercise-link" data-neuro-tool="${esc(tool.id)}" data-neuro-emotion="${esc(profile.id)}"><span><b>${esc(tool.title)}</b><small>${esc(item.why)}</small></span><span aria-hidden="true">↗</span></button>`;
  }).join("");
}
function renderNeuroNetworkCard(network, compact = false) {
  const { esc } = viewContext;
  return `<article class="neuro-network-card ${compact ? "compact" : ""}">
    <div class="neuro-network-title"><span class="neuro-network-mark">${esc(network.id.slice(0,2).toUpperCase())}</span><h3>${esc(network.title)}</h3></div>
    <p class="neuro-network-structures"><strong>Structures often studied</strong> ${esc(network.structures)}</p>
    <p>${esc(network.functions)}</p>
    <div class="neuro-practice-note"><strong>What to practise</strong><span>${esc(network.everydayPractice)}</span></div>
    <p class="neuro-boundary-inline">${esc(network.boundary)}</p>
  </article>`;
}
function renderNeuroProfileDetail(profile, compact = false) {
  const { getNeuralNetwork, esc } = viewContext;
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
export function renderNeuroscienceHubView(context) {
  viewContext = context;
  const { state, EMOTIONS, NEUROSCIENCE_PROFILES, NEURAL_NETWORKS, NEUROSCIENCE_SOURCES, getNeuralNetwork, esc, links } = context;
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
      return `<section class="neuro-emotion-section"><div class="section-heading"><div><div class="eyebrow muted">0${index+2} / ${group.toUpperCase()}</div><h2>${group === "Emotions" ? "Core emotional experiences" : group === "Patterns" ? "Recurring psychological patterns" : "Condition-focused workspaces"}</h2><p>${group === "Focused care" ? "These profiles explain research themes, not a diagnosis or a substitute for specialist care." : "Open a profile to see the networks studied, useful skills to practice, and exercises already available in this workspace."}</p></div><span class="section-index">${String(profiles.length).padStart(2,"0")} PROFILES</span></div><div class="neuro-profile-list">${profiles.map(profile => {
        const nets = profile.networks.map(getNeuralNetwork).filter(Boolean);
        return `<details class="neuro-profile-accordion"><summary><span class="neuro-profile-summary-title"><b>${esc(profile.name)}</b><small>${esc(nets.map(network=>network.title).join(" · "))}</small></span><span class="neuro-profile-open">Explore <span aria-hidden="true">＋</span></span></summary>${renderNeuroProfileDetail(profile,true)}<div class="neuro-profile-footer"><button type="button" class="outline-button" data-neuro-emotion="${esc(profile.id)}">Open ${esc(profile.name)} workspace ↗</button></div></details>`;
      }).join("")}</div></section>`;
    }).join("")}
    <section class="neuro-method-note"><strong>How to use this section</strong><p>Use neuroscience as an explanatory map, not as an individual assessment. Neuroimaging studies describe average patterns across groups and tasks; they cannot tell you which region is “causing” your emotion. Choose exercises because they train a useful, evidence-informed skill—not because they are advertised as brain training.</p><div class="technique-sources">${links(NEUROSCIENCE_SOURCES)}</div><a href="https://github.com/stoicman7/CBT/blob/main/docs/NEUROSCIENCE_REVIEW.md" target="_blank" rel="noopener">Read the neuroscience evidence and limitations ↗</a></section>
  </section>`;
}
function renderEmotionNeuroscienceInternal(emotion) {
  const { getNeuroscienceProfile, NEUROSCIENCE_SOURCES, esc, links } = viewContext;
  const profile = getNeuroscienceProfile(emotion.id);
  if (!profile) return `<section class="neuro-emotion-page"><div class="empty-state"><h3>Neuroscience profile not available</h3><p>This workspace does not yet have a dedicated neuroscience profile.</p><button type="button" class="outline-button" data-tab="neuroscience">Explore the neuroscience library</button></div></section>`;
  return `<section class="neuro-emotion-page">
    <div class="neuro-emotion-heading"><div><div class="eyebrow muted">BRAIN & SKILLS / ${esc(profile.category.toUpperCase())}</div><h2>What neuroscience can tell us about ${esc(profile.name.toLowerCase())}</h2><p>Research themes and practical skills connected to this workspace—not a brain scan or a diagnosis.</p></div><button type="button" class="neuro-back-link" data-tab="neuroscience">All neuroscience profiles ↗</button></div>
    ${renderNeuroProfileDetail(profile)}
    <div class="neuro-all-sources"><strong>Core sources</strong><div class="technique-sources">${links(NEUROSCIENCE_SOURCES)}</div></div>
  </section>`;
}



export function renderEmotionNeuroscienceView(emotion, context) {
  viewContext = context;
  return renderEmotionNeuroscienceInternal(emotion);
}

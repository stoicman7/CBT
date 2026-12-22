const themeDialog = document.getElementById("tool-dialog");
const themeDialogContent = document.getElementById("dialog-content");
const APPEARANCE_KEY = "cbt_appearance_theme";
let activeAppearance = "light";
const DARK_THEMES = [
  {id:"obsidian-noir",name:"Obsidian Noir",desc:"Near-black, warm ivory and quiet champagne.",paper:"#0B0B0D",surface:"#151518",surface2:"#202024",sidebar:"#101013",ink:"#F2EEE6",muted:"#A49B8D",line:"#302D29",accent:"#C8A96B",accentHover:"#A98A50",accentSoft:"#322A1D",green:"#83A991",amber:"#D4AA65"},
  {id:"midnight-sapphire",name:"Midnight Sapphire",desc:"Inky navy with a restrained sapphire glow.",paper:"#0A1220",surface:"#111D30",surface2:"#192941",sidebar:"#0D1727",ink:"#ECF2FC",muted:"#9BAEC8",line:"#263A54",accent:"#83AEEB",accentHover:"#6292D2",accentSoft:"#1D3552",green:"#7FC6A6",amber:"#DAB778"},
  {id:"velvet-plum",name:"Velvet Plum",desc:"Aubergine shadows and muted orchid.",paper:"#17101B",surface:"#211725",surface2:"#2D2032",sidebar:"#1B1320",ink:"#F4EAF4",muted:"#B6A0B7",line:"#3D2B43",accent:"#C89BD4",accentHover:"#A979B7",accentSoft:"#3A2541",green:"#8FBCA0",amber:"#D5AD79"},
  {id:"forest-reserve",name:"Forest Reserve",desc:"Deep evergreen with soft botanical jade.",paper:"#0C1713",surface:"#14221B",surface2:"#1D3026",sidebar:"#101B16",ink:"#EDF3EE",muted:"#A0B4A6",line:"#2A4034",accent:"#91C19F",accentHover:"#6F9E7D",accentSoft:"#233C2D",green:"#91C19F",amber:"#D6B37A"},
  {id:"espresso-atelier",name:"Espresso Atelier",desc:"Roasted coffee, walnut and polished bronze.",paper:"#17110E",surface:"#211813",surface2:"#2E211A",sidebar:"#1B130F",ink:"#F4ECE4",muted:"#B6A393",line:"#423127",accent:"#D19A6D",accentHover:"#B57C50",accentSoft:"#3D291D",green:"#8FB29A",amber:"#D19A6D"},
  {id:"graphite-silver",name:"Graphite Silver",desc:"Architectural charcoal with cool silver highlights.",paper:"#111316",surface:"#1A1D21",surface2:"#252A30",sidebar:"#15181C",ink:"#F0F2F4",muted:"#A2A9B1",line:"#343A42",accent:"#BAC4D0",accentHover:"#929EAC",accentSoft:"#2A333D",green:"#8DBAA6",amber:"#D0B17A"},
  {id:"burgundy-cellar",name:"Burgundy Cellar",desc:"Black cherry shadows with a wine-red accent.",paper:"#170E13",surface:"#21141B",surface2:"#301D27",sidebar:"#1B1017",ink:"#F5EAEE",muted:"#BBA0AB",line:"#432A36",accent:"#D58A9F",accentHover:"#B76880",accentSoft:"#3B202D",green:"#8FB69B",amber:"#D4AD7C"},
  {id:"deep-teal",name:"Deep Teal",desc:"Abyssal teal with crisp sea-glass details.",paper:"#091719",surface:"#102326",surface2:"#183236",sidebar:"#0C1C1F",ink:"#E9F4F3",muted:"#98B7B7",line:"#274447",accent:"#7CCBC5",accentHover:"#57A8A2",accentSoft:"#1B3B3D",green:"#7CCBC5",amber:"#D7B77D"},
  {id:"indigo-afterhours",name:"Indigo Afterhours",desc:"Blue-black indigo with a soft periwinkle edge.",paper:"#101124",surface:"#191B34",surface2:"#242747",sidebar:"#13152B",ink:"#EFF0FC",muted:"#A5A8C8",line:"#303456",accent:"#A1A8F0",accentHover:"#8289D3",accentSoft:"#292D51",green:"#8DC0A9",amber:"#D9B77D"},
  {id:"emerald-cabinet",name:"Emerald Cabinet",desc:"A rich jewel-green study with pale mint accents.",paper:"#0D1715",surface:"#15231F",surface2:"#20312C",sidebar:"#111C19",ink:"#EEF5F1",muted:"#A1B8AD",line:"#2B433B",accent:"#79CBA7",accentHover:"#59A984",accentSoft:"#1E3A30",green:"#79CBA7",amber:"#D8B67D"},
  {id:"arctic-slate",name:"Arctic Slate",desc:"Cool slate surfaces and glacial blue light.",paper:"#10171D",surface:"#18232B",surface2:"#22313B",sidebar:"#131D25",ink:"#EFF5F8",muted:"#A4B7C2",line:"#2C414D",accent:"#91C9DF",accentHover:"#6EAAC2",accentSoft:"#203B49",green:"#8BC4A7",amber:"#D9B97F"},
  {id:"aubergine-silk",name:"Aubergine Silk",desc:"Soft black-violet with a refined rose-lilac accent.",paper:"#171018",surface:"#221724",surface2:"#302135",sidebar:"#1B1320",ink:"#F4EDF3",muted:"#B8A5B5",line:"#413044",accent:"#D0A5C8",accentHover:"#B17FA9",accentSoft:"#3C293B",green:"#91BBA4",amber:"#D7B37A"},
  {id:"cobalt-night",name:"Cobalt Night",desc:"Deep cobalt blue, clean and quietly electric.",paper:"#0B1422",surface:"#14233A",surface2:"#1D3150",sidebar:"#101C2D",ink:"#EEF4FD",muted:"#9FB4D0",line:"#2A4262",accent:"#79B3F0",accentHover:"#5893D4",accentSoft:"#1C3758",green:"#86C5A6",amber:"#DDB87A"},
  {id:"black-cherry",name:"Black Cherry",desc:"Velvety near-black with a restrained cherry glow.",paper:"#160D12",surface:"#21131A",surface2:"#2E1B24",sidebar:"#1B1016",ink:"#F5EBEF",muted:"#B99FA9",line:"#432833",accent:"#DB8296",accentHover:"#BA6077",accentSoft:"#3C202B",green:"#8DB79D",amber:"#D6AD78"},
  {id:"copper-carbon",name:"Copper & Carbon",desc:"Industrial carbon with burnished copper details.",paper:"#121212",surface:"#1B1B1A",surface2:"#292623",sidebar:"#151514",ink:"#F1EEE9",muted:"#AAA39A",line:"#3A332D",accent:"#D28B5D",accentHover:"#B56D43",accentSoft:"#3B281E",green:"#8EB49B",amber:"#D28B5D"},
  {id:"olive-nocturne",name:"Olive Nocturne",desc:"Earthy olive-black with antique brass.",paper:"#14160F",surface:"#1E2116",surface2:"#2A2E1E",sidebar:"#191B12",ink:"#F0F0E5",muted:"#B0B19A",line:"#3A3D2B",accent:"#C5B779",accentHover:"#A69759",accentSoft:"#373421",green:"#9DB58B",amber:"#C5B779"},
  {id:"rosewood",name:"Rosewood",desc:"Smoked wood tones with muted antique rose.",paper:"#171112",surface:"#23191A",surface2:"#312225",sidebar:"#1C1516",ink:"#F3ECE9",muted:"#B7A5A0",line:"#443234",accent:"#C99091",accentHover:"#AA7075",accentSoft:"#3A2729",green:"#91B49D",amber:"#D4B07E"},
  {id:"petrol-blue",name:"Petrol Blue",desc:"Deep petrol, blue-green shadows and pale aqua.",paper:"#0B171B",surface:"#122329",surface2:"#1B3037",sidebar:"#0F1D22",ink:"#EAF2F3",muted:"#9DB3B8",line:"#2B444B",accent:"#7BC0C9",accentHover:"#579DA7",accentSoft:"#1D3A42",green:"#83BDA7",amber:"#D6B47D"},
  {id:"amethyst",name:"Amethyst",desc:"Midnight violet, cool lilac and soft silver.",paper:"#12101B",surface:"#1C1928",surface2:"#29243A",sidebar:"#171421",ink:"#F0EDF8",muted:"#AAA4BE",line:"#383149",accent:"#B5A2E5",accentHover:"#9380C5",accentSoft:"#302844",green:"#91BBA5",amber:"#D7B47B"},
  {id:"midnight-jade",name:"Midnight Jade",desc:"Almost-black jade with luminous green accents.",paper:"#0B1512",surface:"#13211B",surface2:"#1B2E25",sidebar:"#0F1B16",ink:"#ECF4EF",muted:"#9FB5A8",line:"#294135",accent:"#7DCEA8",accentHover:"#59A982",accentSoft:"#1C3A2D",green:"#7DCEA8",amber:"#D7B77A"},
  {id:"merlot",name:"Merlot",desc:"Dark plum-wine surfaces and soft garnet highlights.",paper:"#190F16",surface:"#251721",surface2:"#35212F",sidebar:"#1E131B",ink:"#F4EAF0",muted:"#B8A0AE",line:"#493044",accent:"#D29AB7",accentHover:"#B47798",accentSoft:"#40283A",green:"#91B99E",amber:"#D8B47D"},
  {id:"storm-cloud",name:"Storm Cloud",desc:"Blue-grey storm shades with a silver-blue accent.",paper:"#11171E",surface:"#1B242D",surface2:"#27333F",sidebar:"#151E27",ink:"#EFF3F7",muted:"#A3B0BD",line:"#354553",accent:"#9CB9D5",accentHover:"#7898B7",accentSoft:"#293C4D",green:"#8DBCA8",amber:"#D8B77C"},
  {id:"dark-academia",name:"Dark Academia",desc:"Library brown, parchment text and aged brass.",paper:"#17130F",surface:"#231D17",surface2:"#32281E",sidebar:"#1C1712",ink:"#F1E8D8",muted:"#B7A98F",line:"#453A2C",accent:"#C7A56C",accentHover:"#A88750",accentSoft:"#3A2E1E",green:"#91AF8D",amber:"#C7A56C"},
  {id:"smoked-quartz",name:"Smoked Quartz",desc:"Mineral charcoal with a subtle mauve undertone.",paper:"#141315",surface:"#201E22",surface2:"#2B282F",sidebar:"#19171B",ink:"#F0EDF0",muted:"#ABA4AE",line:"#3C3741",accent:"#B9A5BD",accentHover:"#98839D",accentSoft:"#332A37",green:"#91B8A4",amber:"#D5B17B"},
  {id:"sable-bronze",name:"Sable & Bronze",desc:"Sable black paired with a quiet bronze patina.",paper:"#12110F",surface:"#1D1A16",surface2:"#2B251E",sidebar:"#171511",ink:"#F2EEE7",muted:"#B0A596",line:"#3D352A",accent:"#C49A68",accentHover:"#A77C4E",accentSoft:"#392B1E",green:"#8FB39A",amber:"#C49A68"},
  {id:"pine-library",name:"Pine Library",desc:"Deep pine-green and understated sage.",paper:"#0D1712",surface:"#16221B",surface2:"#213126",sidebar:"#111C15",ink:"#EFF4EF",muted:"#A3B3A5",line:"#2C4032",accent:"#A2C39A",accentHover:"#7FA67B",accentSoft:"#273A2B",green:"#A2C39A",amber:"#D5B47C"},
  {id:"cosmic-violet",name:"Cosmic Violet",desc:"Blue-black space with a vivid but balanced violet.",paper:"#100F1D",surface:"#1A1930",surface2:"#262443",sidebar:"#151426",ink:"#F0EFFB",muted:"#A7A5C4",line:"#343252",accent:"#AA9BFA",accentHover:"#8878D8",accentSoft:"#2E2B53",green:"#8CBFA8",amber:"#D7B77D"},
  {id:"steel-blue",name:"Steel Blue",desc:"A measured, professional blue-grey palette.",paper:"#11171B",surface:"#1A242A",surface2:"#25323A",sidebar:"#141E24",ink:"#EEF3F5",muted:"#A4B1B7",line:"#34444C",accent:"#8DB7CA",accentHover:"#6E98AC",accentSoft:"#253D49",green:"#89BCA6",amber:"#D5B47D"},
  {id:"chocolate-truffle",name:"Chocolate Truffle",desc:"Deep cocoa with warm cream and caramel.",paper:"#17110E",surface:"#241A15",surface2:"#33251D",sidebar:"#1C140F",ink:"#F5EDE3",muted:"#B9A694",line:"#45352A",accent:"#D5A06E",accentHover:"#B77F50",accentSoft:"#402B1E",green:"#92B59B",amber:"#D5A06E"},
  {id:"onyx-champagne",name:"Onyx Champagne",desc:"A polished black-and-champagne executive palette.",paper:"#0D0D0E",surface:"#181819",surface2:"#242323",sidebar:"#121213",ink:"#F4F0E8",muted:"#AAA397",line:"#37332C",accent:"#D4BB82",accentHover:"#B19862",accentSoft:"#3A321F",green:"#8FB69F",amber:"#D4BB82"}
];

const APPEARANCE_VARIABLES = ["--paper","--ink","--muted","--line","--sidebar","--white","--surface","--surface-2","--red","--red-dark","--red-soft","--green","--amber","--shadow"];
function applyAppearance(themeId, persist = true) {
  const root = document.documentElement;
  const theme = DARK_THEMES.find(item => item.id === themeId);
  activeAppearance = theme ? theme.id : "light";
  APPEARANCE_VARIABLES.forEach(name => root.style.removeProperty(name));
  if (theme) {
    root.dataset.theme = theme.id;
    const vars = {
      "--paper":theme.paper,"--ink":theme.ink,"--muted":theme.muted,"--line":theme.line,
      "--sidebar":theme.sidebar,"--white":theme.surface,"--surface":theme.surface,"--surface-2":theme.surface2,
      "--red":theme.accent,"--red-dark":theme.accentHover,"--red-soft":theme.accentSoft,
      "--green":theme.green,"--amber":theme.amber,"--shadow":"0 18px 50px rgba(0,0,0,.22)"
    };
    Object.keys(vars).forEach(name => root.style.setProperty(name, vars[name]));
    root.style.colorScheme = "dark";
  } else {
    root.dataset.theme = "light";
    root.style.colorScheme = "light";
  }
  const browserThemeColor = document.querySelector('meta[name="theme-color"]');
  if (browserThemeColor) browserThemeColor.content = theme ? theme.paper : "#950606";
  if (persist) {
    try { window.localStorage.setItem(APPEARANCE_KEY, activeAppearance); } catch {}
  }
}
function initializeAppearance() {
  let saved = "light";
  try { saved = window.localStorage.getItem(APPEARANCE_KEY) || "light"; } catch {}
  applyAppearance(saved, false);
}
function renderThemeGallery() {
  const cards = DARK_THEMES.map((theme, index) => {
    const active = activeAppearance === theme.id;
    const previewStyle = "--preview-paper:"+theme.paper+";--preview-surface:"+theme.surface+";--preview-sidebar:"+theme.sidebar+";--preview-accent:"+theme.accent+";--preview-line:"+theme.line+";";
    return '<button type="button" class="theme-option'+(active?' is-active':'')+'" data-theme-choice="'+theme.id+'" aria-pressed="'+(active?'true':'false')+'">'+
      '<span class="theme-preview" style="'+previewStyle+'" aria-hidden="true"><span class="theme-preview-sidebar"></span><span class="theme-preview-content"><i></i><i></i><b></b><em></em></span></span>'+
      '<span class="theme-option-copy"><strong>'+String(index+1).padStart(2,"0")+' · '+theme.name+'</strong><small>'+theme.desc+'</small></span>'+
      '<span class="theme-choice-state">'+(active?'Applied':'Preview')+'</span></button>';
  }).join("");
  const lightActive = activeAppearance === "light";
  return '<div class="theme-gallery-head"><div><div class="eyebrow muted">APPEARANCE / 30 DARK PALETTES</div><h2 id="dialog-title">Choose your atmosphere</h2><p>Thirty carefully balanced dark themes. Changes apply immediately and are saved on this device.</p></div><button type="button" class="icon-button dialog-close" data-action="close-dialog" aria-label="Close theme gallery">×</button></div>'+
    '<div class="theme-gallery-toolbar"><span>CURATED DARK THEMES</span><button type="button" class="theme-light-reset'+(lightActive?' is-active':'')+'" data-theme-choice="light" aria-pressed="'+(lightActive?'true':'false')+'"><span aria-hidden="true">◯</span> Original light appearance <b class="theme-light-reset-status">'+(lightActive?'Active':'Reset')+'</b></button></div>'+
    '<div class="theme-gallery-grid">'+cards+'</div><p class="theme-gallery-footnote">Appearance is stored separately from your CBT reflections and progress.</p>';
}
function openThemeGallery() {
  themeDialog.classList.add("theme-gallery-open");
  themeDialogContent.innerHTML = renderThemeGallery();
  if (!themeDialog.open) themeDialog.showModal();
  const title = document.getElementById("dialog-title");
  if (title) { title.setAttribute("tabindex", "-1"); title.focus(); }
}
function updateThemeGallerySelection() {
  themeDialogContent.querySelectorAll("[data-theme-choice]").forEach(button => {
    const active = button.dataset.themeChoice === activeAppearance;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
    const stateLabel = button.querySelector(".theme-choice-state");
    if (stateLabel) stateLabel.textContent = active ? "Applied" : "Preview";
    const resetLabel = button.querySelector(".theme-light-reset-status");
    if (button.dataset.themeChoice === "light" && resetLabel) resetLabel.textContent = active ? "Active" : "Reset";
  });
}


themeDialog.addEventListener("close", () => themeDialog.classList.remove("theme-gallery-open"));
themeDialog.addEventListener("click", event => { if (event.target === themeDialog) themeDialog.close(); });
document.addEventListener("click", event => {
  const trigger = event.target.closest('[data-action="themes"]');
  if (trigger) {
    event.preventDefault();
    openThemeGallery();
    return;
  }
  const choice = event.target.closest("[data-theme-choice]");
  if (choice && themeDialog.contains(choice)) {
    applyAppearance(choice.dataset.themeChoice);
    updateThemeGallerySelection();
    return;
  }
});
initializeAppearance();

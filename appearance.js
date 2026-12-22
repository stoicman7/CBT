(() => {
  "use strict";

  const STORAGE_KEY = "cbt_appearance_v2";
  const LEGACY_KEY = "cbt_appearance_theme";
  const DARK_THEMES = [{"id":"charcoal","name":"Charcoal","desc":"Warm charcoal with a soft brown undertone.","paper":"#171513","raised":"#211e1b","sunken":"#2d2924","ink":"#f3eee7","muted":"#b2a798","line":"#443d35","lineStrong":"#5b5147"},{"id":"black","name":"True Black","desc":"Pure black with restrained grey surfaces.","paper":"#000000","raised":"#080808","sunken":"#121212","ink":"#f5f5f5","muted":"#b7b7b7","line":"#292929","lineStrong":"#414141"},{"id":"onyx","name":"Onyx","desc":"Deep neutral black with crisp silver text.","paper":"#08090b","raised":"#111317","sunken":"#1b1e23","ink":"#f2f3f4","muted":"#aeb4bb","line":"#30343a","lineStrong":"#464c55"},{"id":"obsidian","name":"Obsidian","desc":"Soft black with cool mineral depth.","paper":"#0b0d10","raised":"#14171b","sunken":"#20242a","ink":"#f1f2f4","muted":"#abb2bc","line":"#30363e","lineStrong":"#46505b"},{"id":"midnight","name":"Midnight","desc":"Quiet blue-black with cool slate layers.","paper":"#0a1019","raised":"#121a26","sunken":"#1b2736","ink":"#edf2f8","muted":"#a5b3c4","line":"#293747","lineStrong":"#3d5065"},{"id":"graphite","name":"Graphite","desc":"Balanced mineral grey with clean contrast.","paper":"#111315","raised":"#1b1f23","sunken":"#272d32","ink":"#f0f1f2","muted":"#abb2b9","line":"#343a40","lineStrong":"#4b545e"},{"id":"carbon","name":"Carbon","desc":"Dense industrial charcoal with a teal hint.","paper":"#0b0e0f","raised":"#141819","sunken":"#202729","ink":"#f0f3f3","muted":"#a9b4b6","line":"#2d383a","lineStrong":"#435154"},{"id":"slate","name":"Slate Night","desc":"Cool slate, low saturation and soft edges.","paper":"#0e141a","raised":"#18212a","sunken":"#242f3a","ink":"#edf2f7","muted":"#a7b4c2","line":"#2d3b49","lineStrong":"#435464"},{"id":"espresso","name":"Espresso","desc":"Dark roasted brown with warm ivory text.","paper":"#15100d","raised":"#211915","sunken":"#30231d","ink":"#f3ece6","muted":"#b6a397","line":"#46372e","lineStrong":"#5c493e"},{"id":"burgundy","name":"Burgundy Noir","desc":"Subtle wine undertone, not a red interface.","paper":"#160e11","raised":"#211519","sunken":"#301d23","ink":"#f4ecee","muted":"#bca8ae","line":"#493139","lineStrong":"#62444e"},{"id":"forest","name":"Forest Night","desc":"Muted deep green with botanical undertones.","paper":"#0d1511","raised":"#15211a","sunken":"#213128","ink":"#edf3ef","muted":"#a5b8ab","line":"#2e4236","lineStrong":"#435b4a"},{"id":"ocean","name":"Deep Ocean","desc":"Dark teal-blue with sea-glass depth.","paper":"#09151a","raised":"#102129","sunken":"#18323a","ink":"#edf4f5","muted":"#a1b9bf","line":"#29434a","lineStrong":"#3d5c64"},{"id":"plum","name":"Aubergine","desc":"Subtle dark plum with cool violet depth.","paper":"#15101a","raised":"#211a29","sunken":"#30243a","ink":"#f1edf5","muted":"#b5a8c2","line":"#40334c","lineStrong":"#574667"}];
  const DARK_THEME_IDS = new Set(DARK_THEMES.map(theme => theme.id));
  const LEGACY_MAP = {
    "obsidian-noir":"obsidian","midnight-sapphire":"midnight","velvet-plum":"plum",
    "forest-reserve":"forest","espresso-atelier":"espresso","graphite-silver":"graphite",
    "burgundy-cellar":"burgundy","deep-teal":"ocean","indigo-afterhours":"midnight",
    "emerald-cabinet":"forest","arctic-slate":"slate","aubergine-silk":"plum",
    "cobalt-night":"midnight","black-cherry":"burgundy","copper-carbon":"charcoal",
    "olive-nocturne":"forest","rosewood":"burgundy","petrol-blue":"ocean",
    "amethyst":"plum","midnight-jade":"forest","merlot":"burgundy",
    "storm-cloud":"slate","dark-academia":"charcoal","smoked-quartz":"graphite",
    "sable-bronze":"charcoal","pine-library":"forest","cosmic-violet":"plum",
    "steel-blue":"slate","chocolate-truffle":"espresso","onyx-champagne":"onyx"
  };

  const root = document.documentElement;
  const dialog = document.getElementById("tool-dialog");
  const dialogContent = document.getElementById("dialog-content");
  if (!dialog || !dialogContent) return;

  let appearance = { mode:"light", palette:"charcoal" };

  function validAppearance(value) {
    if (typeof value !== "string") return null;
    const parts = value.split("|");
    const mode = parts[0] === "dark" ? "dark" : parts[0] === "light" ? "light" : null;
    const palette = parts[1] || "charcoal";
    if (!mode || !DARK_THEME_IDS.has(palette)) return null;
    return { mode, palette };
  }

  function applyAppearance(save = true) {
    const theme = DARK_THEMES.find(item => item.id === appearance.palette) || DARK_THEMES[0];
    root.dataset.theme = appearance.mode;
    root.dataset.darkPalette = appearance.palette;
    root.style.colorScheme = appearance.mode;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = appearance.mode === "dark" ? theme.paper : "#950606";
    if (save) {
      try { localStorage.setItem(STORAGE_KEY, appearance.mode + "|" + appearance.palette); } catch {}
    }
  }

  function loadAppearance() {
    let saved = null;
    try {
      saved = validAppearance(localStorage.getItem(STORAGE_KEY));
      if (!saved) {
        const legacy = localStorage.getItem(LEGACY_KEY);
        if (legacy === "light") saved = { mode:"light", palette:"charcoal" };
        else if (legacy && LEGACY_MAP[legacy]) saved = { mode:"dark", palette:LEGACY_MAP[legacy] };
        else if (legacy && DARK_THEME_IDS.has(legacy)) saved = { mode:"dark", palette:legacy };
        try { localStorage.removeItem(LEGACY_KEY); } catch {}
      }
    } catch {}
    appearance = saved || { mode:"light", palette:"charcoal" };
    applyAppearance(true);
  }

  function renderPreview(theme) {
    const style = [
      "--preview-paper:"+theme.paper,
      "--preview-raised:"+theme.raised,
      "--preview-sunken:"+theme.sunken,
      "--preview-ink:"+theme.ink,
      "--preview-muted:"+theme.muted,
      "--preview-line:"+theme.line
    ].join(";");
    return '<span class="appearance-preview" style="'+style+'" aria-hidden="true">'+
      '<span class="appearance-preview-rail"><i></i><i></i><i></i></span>'+
      '<span class="appearance-preview-main">'+
        '<span class="appearance-preview-heading"><i></i><b></b></span>'+
        '<span class="appearance-preview-card"><i></i><i></i><b></b></span>'+
        '<span class="appearance-preview-accent"></span>'+
      '</span></span>';
  }

  function renderGallery() {
    const cards = DARK_THEMES.map(theme => {
      const selected = appearance.mode === "dark" && appearance.palette === theme.id;
      return '<button type="button" class="appearance-theme-card'+(selected?' is-selected':'')+'" '+
        'data-palette-choice="'+theme.id+'" aria-pressed="'+(selected?'true':'false')+'">'+
        renderPreview(theme)+
        '<span class="appearance-theme-copy"><span class="appearance-theme-name">'+theme.name+'</span>'+
        '<span class="appearance-theme-description">'+theme.desc+'</span></span>'+
        '<span class="appearance-theme-check" aria-hidden="true">'+(selected?'✓':'')+'</span></button>';
    }).join("");

    const lightSelected = appearance.mode === "light";
    return '<div class="appearance-gallery">'+
      '<header class="appearance-gallery-header"><div>'+
        '<div class="appearance-eyebrow">PERSONALISE YOUR WORKSPACE</div>'+
        '<h2 id="dialog-title">Appearance</h2>'+
        '<p>Choose a carefully balanced dark finish. CBT’s original deep red accent stays unchanged.</p>'+
      '</div><button type="button" class="icon-button dialog-close" data-action="close-dialog" aria-label="Close appearance settings">×</button></header>'+
      '<div class="appearance-gallery-toolbar"><span>13 DARK FINISHES</span>'+
        '<button type="button" class="appearance-light-choice'+(lightSelected?' is-selected':'')+'" data-light-choice aria-pressed="'+(lightSelected?'true':'false')+'">'+
        '<span class="appearance-light-dot" aria-hidden="true"></span><span>Original light appearance</span>'+
        (lightSelected?'<b>Active</b>':'')+'</button></div>'+
      '<div class="appearance-theme-grid">'+cards+'</div>'+
      '<footer class="appearance-gallery-footer">Your choice is saved on this device and does not affect your reflections or progress.</footer>'+
    '</div>';
  }

  function updateGallery() {
    dialogContent.querySelectorAll("[data-palette-choice]").forEach(button => {
      const selected = appearance.mode === "dark" && appearance.palette === button.dataset.paletteChoice;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", selected ? "true" : "false");
      const check = button.querySelector(".appearance-theme-check");
      if (check) check.textContent = selected ? "✓" : "";
    });
    const light = dialogContent.querySelector("[data-light-choice]");
    if (light) {
      const selected = appearance.mode === "light";
      light.classList.toggle("is-selected", selected);
      light.setAttribute("aria-pressed", selected ? "true" : "false");
      const label = light.querySelector("b");
      if (label) label.remove();
      if (selected) light.insertAdjacentHTML("beforeend","<b>Active</b>");
    }
  }

  function openGallery() {
    dialog.classList.add("appearance-gallery-open");
    dialogContent.innerHTML = renderGallery();
    if (!dialog.open) dialog.showModal();
    const heading = dialogContent.querySelector("#dialog-title");
    if (heading) { heading.setAttribute("tabindex","-1"); heading.focus({preventScroll:true}); }
  }

  dialog.addEventListener("close", () => dialog.classList.remove("appearance-gallery-open"));
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-action=\"themes\"]");
    if (trigger) {
      event.preventDefault();
      openGallery();
      return;
    }
    const choice = event.target.closest("[data-palette-choice]");
    if (choice && dialog.contains(choice)) {
      appearance = { mode:"dark", palette:choice.dataset.paletteChoice };
      applyAppearance(true);
      updateGallery();
      return;
    }
    const lightChoice = event.target.closest("[data-light-choice]");
    if (lightChoice && dialog.contains(lightChoice)) {
      appearance = { mode:"light", palette:appearance.palette };
      applyAppearance(true);
      updateGallery();
    }
  });

  loadAppearance();
})();
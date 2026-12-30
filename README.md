# CBT Workspace

An English-language, evidence-informed CBT skills workspace for adults. It is organised around the emotion or pattern a person wants to work with, with exercises grouped by intervention family, model-specific technique references, guided formulation tools, evidence notes, and clear boundaries around self-guided care.

## What is included

- **27 workspaces:** anger, stress, anxiety, fear, low mood, depression, frustration, guilt, shame, embarrassment, jealousy, rumination, low self-esteem, social anxiety, panic, OCD patterns, trauma reactions, sleep difficulties, perfectionism, health anxiety, chronic pain, adult ADHD skills, body-focused repetitive behaviours, substance-use recovery, eating-disorder CBT, prolonged grief, and CBT for psychosis support.
- **201 emotion-specific exercises plus 20 formulation tools (221 total):** each has a purpose, usage guidance, structured steps, evidence context, and linked sources. Specialist pages now include model-informed material where appropriate, with explicit clinician-led boundaries for higher-risk conditions.
- **91-method therapeutic technique directory:** searchable by intervention family, with the therapeutic approach labelled separately. It covers core CBT, specialist protocols, REBT, ACT, DBT, schema therapy, metacognitive therapy, MBCT, and compassion-focused methods.
- **Eight exercise families:** assessment and formulation, cognitive, behavioural, imagery and memory, attention and metacognitive, emotion regulation and distress tolerance, acceptance and values, and interpersonal communication.
- **Thoughts, beliefs & schemas hub:** a dedicated sidebar resource covering automatic thoughts, intermediate beliefs and rules, core beliefs, schemas, cognitive-maintenance loops, an automatic-thought field guide, worked examples, troubleshooting, and 20 guided tools.
- **Four connected psychological laboratories:** interactive cognitive formulation, advanced thought restructuring, and core-belief/schema exploration. Each uses a staged workflow with a live working map, autosaves drafts locally, carries relevant notes into related labs, and can save a reflection to a private case file. These are self-reflection tools, not diagnostic assessments or substitutes for care.
- **Neuroscience & emotions atlas:** ten shared functional brain/body systems and 26 emotion or condition profiles. Each profile explains research-relevant networks cautiously, distinguishes group-level findings from individual diagnosis, and links to existing CBT exercises that practise related skills. It does not claim that an exercise selectively strengthens a named brain region. See [docs/NEUROSCIENCE_REVIEW.md](docs/NEUROSCIENCE_REVIEW.md).
- **Couples practice hub:** 23 shared CBT, REBT-informed, behavioural, IBCT-informed, dyadic-coping, communication, problem-solving, and positive-connection tools. Includes category filters, separate Partner A / Partner B prompts, joint reflection, and a detailed evidence/safety review in [docs/COUPLES_EVIDENCE.md](docs/COUPLES_EVIDENCE.md).
- **Evidence base:** 116 linked sources spanning CBT, REBT, ACT, DBT, schema therapy, metacognitive therapy, MBCT, compassion-focused approaches, and affective neuroscience.
- **Guided breathing space:** a calm, canvas-based breathing practice with an expanding inner circle, four ToBe-inspired visual shapes, adjustable inhale/exhale timing, pause and reset controls, and comfort-first guidance.
- **Daily check-ins:** a simple self-reflection scale, explicitly not a diagnostic score.
- **Local journal:** saved worksheet reflections, automatically recoverable unfinished drafts, and check-ins, with JSON export and local deletion controls. Local storage and exported JSON are not encrypted.
- **Evidence and safety guide:** [docs/SCIENTIFIC_REVIEW.md](docs/SCIENTIFIC_REVIEW.md) gives users a short explanation of evidence labels, exercise limits, safe use, and further reading.
- **Product and usability audit:** see [docs/PRODUCT_AND_USABILITY_AUDIT.md](docs/PRODUCT_AND_USABILITY_AUDIT.md) for the interface review, interaction fixes, privacy and persistence analysis, accessibility roadmap, and release criteria.

## Run locally

No framework, build step, or third-party JavaScript package is required.

With Python installed:

```bash
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

The application uses ES modules, so do not open `index.html` directly with a `file://` URL.

## Quality checks

Requires Node.js 20 or later:

```bash
npm test
```

This checks JavaScript syntax and validates the three connected psychological laboratories, their guided fields and cross-links, the ten neuroscience network definitions and profiles for all 26 atlas-covered workspaces, their 78 exercise links and references, the 27-workspace library, 201 emotion tools, 20 formulation tools, 91 fully guided technique entries, the automatic-thought field guide, evidence references, the expanded anger/stress/fear/anxiety and social-anxiety workspaces, and key safety boundaries.

GitHub Actions workflow files are included under `.github/workflows/`. A repository Actions runner must be enabled for those checks to execute.

## Publish with GitHub Pages

The repository includes a static GitHub Pages deployment workflow at `.github/workflows/pages.yml`.

1. Open **Settings → Pages** in the repository.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Ensure GitHub Actions are enabled for the repository.
4. Push to `main` or manually run the deployment workflow.

**Repository visibility matters:** GitHub Pages is available for public repositories on GitHub Free. Publishing from a private personal repository requires an eligible paid plan. A Pages site is public by default, even if its source repository is private. Review the current [GitHub Pages eligibility](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and [publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) before enabling public access.

## Privacy

This is a static, browser-only application. It has no account system, server-side journal, analytics, or AI service. Worksheet notes, check-ins, plan progress, and psychological-laboratory drafts are kept in the current browser's local storage. They are not uploaded by this application.

Local storage is **not encrypted**. Anyone with access to the same browser profile or device may be able to read saved entries. Private browsing, clearing site data, or switching devices may remove them. Export important notes and avoid saving sensitive details on a shared or monitored device. Laboratory drafts are also included in the JSON export.

The stylesheet loads optional Google Fonts. If that request is blocked, local system font fallbacks remain available. No journal content is sent with the font request.

## Scientific and clinical scope

This is an educational skills workspace, **not a medical device, diagnostic instrument, or substitute for psychotherapy**. Evidence strength differs by emotion and condition. Some areas provide general CBT-informed exercises, while panic, OCD, trauma, and chronic insomnia include explicit restrictions because parts of their validated treatment protocols require assessment and trained professional support.

The accompanying review is a targeted evidence map, not a formally registered PRISMA systematic review or a complete guideline appraisal. It is dated 27 November 2026 and should be updated when guidelines and research change.

Do not use the site to manage an immediate crisis, risk of harm, abuse, violence, or a medical emergency. Seek appropriate local professional or emergency support when safety is at risk.

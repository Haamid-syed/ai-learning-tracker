# Field Notes — AI Learning Tracker

A private, local-first tracker for a 70-day sprint through ML fundamentals and modern LLM engineering. It is designed for personal use: follow the curriculum, record learning sessions, keep experiment results, and see your progress over time.

## Run locally

From this directory, start the no-cache local server:

```bash
python3 server.py
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). Stop the server with `Ctrl+C`.

You can also open `index.html` directly, though the local server gives more predictable browser behavior. The app uses plain HTML, CSS, and JavaScript; it has no package install or build step.

## Pages

The tracker is a genuine multi-page site. Each page shares the same sidebar and top bar, and every page can be bookmarked or opened directly.

- **Overview** — the current day, active block, next unchecked task, a 70-day activity ruler, this week's focus chart, recent notes, the latest mistake, and experiment signals. The start date can be set or changed at any time.
- **Roadmap** — the nine-block curriculum as an expandable list with status filters and an overall progress map. Each block opens into a topic map that pairs every major topic with its resource, followed by the build, done criteria, and task checklist.
- **Resources** — all 84 resources and 56 topic clusters, searchable and filterable by block. Topic chips jump straight to the matching resources. Clusters marked **Read-only** are there to understand, not implement.
- **Journal** — every learning session in reverse chronological order, grouped by month. Multiple entries per day are supported. Includes the optional learned / built / debugged scratchpad.
- **Review** — a log of mistakes (what broke and what to try next) plus experiment metrics with before/after deltas and sparklines.
- **Milestones** — the four sprint checkpoints (record keeping, Day 37 outreach, Day 50 outreach, capstone ready) and the nine block deliverables.

## What it tracks

- **Learning sessions:** date, minutes, curriculum block, and a short note. Multiple sessions can be logged per day, and each one can be edited or deleted with undo.
- **Sprint progress:** start date, current day and block, completed checklist items, and the next unchecked task.
- **Weekly focus:** a seven-day bar chart built from session minutes, with a 45-minute daily reference line, weekly total, and count of days logged.
- **Mistakes:** what happened, what to try next, and the related block. Entries can be edited, deleted, and restored.
- **Experiment metrics:** metric name, numeric value, date, and optional context. Cards show the change from the previous run of the same metric and a sparkline of its history.
- **Block checklists and resources:** expandable block details with a topic map (each cluster of topics paired with its resource), build instructions, done criteria, and task checklists.
- **Milestones:** reminders for the artifact routine and the Day 37, Day 50, and Day 64 portfolio/outreach checkpoints.
- **Optional writing drafts:** separate editable drafts for learned, built, and debugged posts. They are blank until you write something and can be copied to the clipboard.

## Curriculum

The curriculum has nine blocks across Days 1–64, followed by six buffer days (Days 65–70):

| Days | Block | Main build |
|---|---|---|
| 1–4 | PyTorch, math, and ML mechanics | Stable NumPy softmax/cross-entropy and a deliberate data-leakage experiment |
| 5–10 | Neural nets and backprop | micrograd and gradient checks against PyTorch |
| 11–15 | Pre-transformer language models and diagnostics | makemore-style generator and activation/gradient plots |
| 16–25 | Transformers and mini-GPT | Mini-GPT from scratch, with shape explanations and ablations |
| 26–29 | Modern architecture | BPE tokenizer plus RoPE, RMSNorm, and SwiGLU |
| 30–37 | Inference and serving | KV cache verification and a local benchmark matrix |
| 38–43 | Post-training | Verified LoRA/QLoRA fine-tune compared with a baseline |
| 44–50 | Retrieval, tools, evals, and security | BM25 vs dense vs hybrid retrieval evaluation and a threat model |
| 51–64 | Capstone | Shipped, benchmarked tool with evals, system design, and threat model |
| 65–70 | Buffer | Catch-up, polish, and outreach |

Every block includes a suggested deliverable and a small checklist. Resource URLs open directly in a new tab. The original curriculum's key rule is to end each block with a repository and README documenting what it does, how to run it, measured results, and what broke.

Some clusters are marked **Read-only**: the goal is to understand the idea, not implement it. These are GQA / MoE / MLA / scaling laws / parallelism (Block 5), FlashAttention / speculative decoding / the inference overview (Block 6), and RLHF/PPO / reasoning models / distillation (Block 7).

### Coverage notes

- **RMSNorm and SwiGLU** are code-first (Raschka notebook + paper); conceptual depth is thin, so run the ablation to compensate.
- **Chunking strategy** is covered at the basics level only (Contextual Retrieval); learn the rest by experiment.
- **Prefix caching** is intentionally out of scope.
- **RLHF/PPO** uses one older post as a mental model; don't expect implementation depth.

## Curriculum data model

`curriculum.js` sets `window.CURRICULUM` with `blocks` and `artifacts`. Each block looks like this:

```js
{
  id: "b1", num: "01", range: "Day 01–04", days: 4,
  title: "PyTorch, math, ML mechanics",
  deliverable: "NumPy softmax / cross-entropy + deliberate leakage fix",
  learn: "…legacy prose, kept for fallback…",
  topicGroups: [
    { title: "Tensors & shapes", resources: [0], topics: ["PyTorch tensors", "Shapes", "Broadcasting", "Autograd basics"] },
    { title: "Vectors & matrix math", resources: [1], topics: ["Vectors", "Dot product", "Matmul", "Cosine similarity"] }
  ],
  build: "…", done: "…", post: "…",
  tasks: ["…", "…", "…"],
  resources: [["Raschka: PyTorch in One Hour", "https://…"], ["…", "https://…"]]
}
```

`topicGroups[].resources` holds indexes into that block's own `resources` array, so a topic cluster and its links stay explicit without duplicating URLs. A cluster can set `readOnly: true` when the curriculum says to understand the topic but not implement it. The current data has **9 blocks, 84 resources, 56 topic clusters, 173 individual topics, and 9 read-only clusters**. Every resource is referenced by at least one cluster.

The roadmap renders one card per cluster: cluster number and title, topic tags, then the mapped resource link(s). Read-only clusters get a dashed border and a `Read-only` flag. The old comma-separated `learn` paragraph is no longer shown. `blockTopics()` falls back to splitting `learn` only when a block has no `topicGroups`, so older data still works.

To add or edit topics, update `topicGroups` and keep the resource indexes in range. A quick integrity check:

```bash
node -e 'global.window={};require("./curriculum.js");const{blocks}=window.CURRICULUM;for(const b of blocks){const used=new Set();for(const g of b.topicGroups){for(const i of g.resources){if(i<0||i>=b.resources.length)console.log("bad index",b.id,g.title,i);used.add(i)}}const missing=b.resources.map((r,i)=>i).filter(i=>!used.has(i));if(missing.length)console.log("unused",b.id,missing)}'
```

### How search uses the topic data

- `resources.html?q=…` matches cluster titles, individual topic names, resource labels, URLs, and block titles. A topic match returns only the resources attached to the matching clusters.
- The **Topics** tab lists cluster titles; clicking one fills the search box and shows that cluster's resources.
- The command palette indexes individual topic names (for example `Q / K / V`, `RoPE`, or `entropy`) as well as cluster titles.

## Design and interaction

The interface is an editorial field journal: Fraunces, a variable serif, for display headings and numerals; Geist for interface text; and Geist Mono for labels, metadata, and dates. The light theme ("Paper") uses warm parchment and ink tones, while the dark theme ("Dusk") uses deep warm brown-black. A single vermilion accent marks progress and primary actions. Hairline rules, subtle paper glows, and generous whitespace keep the system calm and scannable; motion is restrained and fully respects reduced-motion preferences.

A theme toggle in the sidebar remembers your choice. Press `⌘K` (or `Ctrl+K`) anywhere to open the command palette, which searches pages, blocks, resources, and individual topic names. Press `Esc` to close a dialog or the palette. The roadmap accepts deep links such as `roadmap.html#b4`, and the resources page accepts `resources.html?q=attention` or `resources.html?block=b5`. Journal notes can be linked directly with `journal.html?note=<id>`.

All dialogs, the palette, and the toast are injected by JavaScript, so each page stays small. Delete actions are reversible from the toast. The interface is intentionally personal and compact; it does not publish your progress or send it to a service.

## Data and privacy

All tracker data is saved in this browser's `localStorage` under the `field-notes-ai-sprint-v2` key. Your theme choice uses `field-notes-theme`. There is no login, backend, sync, or automatic backup. Data is specific to the browser profile and device. Clearing browser storage removes it. The **Reset tracker** control in the sidebar clears the saved tracker data after a confirmation prompt.

## Project files

- `index.html` — Overview
- `roadmap.html` — Roadmap
- `resources.html` — Resources and topics
- `journal.html` — Journal and scratchpad
- `review.html` — Mistakes and metrics
- `milestones.html` — Checkpoints and block deliverables
- `styles.css` — design system, both themes, responsive layout, and chart styling
- `app.js` — shared state, shell rendering, page renderers, dialogs, palette, and local storage
- `curriculum.js` — the nine blocks, resources, and four milestones
- `server.py` — local development server with caching disabled

## Current scope

The tracker is a static personal app. It does not connect to GitHub, a calendar, social networks, or an AI model. The optional draft area stores text locally; it does not post or share it. Phase 2 topics from the roadmap (agents, production RAG, observability, CI evals, guardrails, and deployment) are intentionally left for after this sprint.

## Continuing this project

**Status:** the curriculum is synced to the current AI Engineer sprint spec, and the interface has been rebuilt around an editorial "field journal" design system: Fraunces display type, warm Paper and Dusk palettes, hairline rules, a redesigned sidebar and focus card, and reworked roadmap, library, journal, review, and milestone surfaces. All six pages were checked at 1280, 816, 390, and 320 widths for document overflow, and the console is clean; a final human visual pass through the QA checklist is still worthwhile. Test data is cleared, the theme is Paper, and this directory is not a git repository — the files are plain and uncommitted. The local server runs at `http://127.0.0.1:4173`.

### What changed in the latest session

- Synced `curriculum.js` to the current sprint spec. Topic clusters now follow the required learning order inside every block, and clusters were merged, split, or renamed where the spec grouped topics differently (for example Block 3 embeddings + MLP LM, Block 4 decoder-only + anatomy, Block 8 tools + agent patterns, Block 9 reuse + ship).
- Added `readOnly: true` to the nine clusters the spec marks READ-ONLY: B5 attention variants/MoE, scaling laws, and parallelism; B6 FlashAttention, speculative decoding, and the inference-optimization overview; B7 RLHF/PPO, reasoning models, and distillation. The roadmap now gives those clusters a dashed border and a `Read-only` flag, and the topic-map header counts those clusters.
- Corrected resource targets: the Ruder optimizer URL, Appendix D in the Raschka repo, the `ch04/03_kv-cache` chapter, the O'Reilly LLM lessons URL, and Lilian Weng's specific inference-optimization post.
- Updated the README counts to 9 blocks, 84 resources, 56 clusters, 173 topics, and 9 read-only clusters. Asset versions are now `styles.css?v=17`, `app.js?v=12`, `curriculum.js?v=4`.
- Reworked the visual system in `styles.css`: Fraunces variable serif for display headings and numerals, parchment/ink tokens, warmer shadows, larger editorial type, a persistent sidebar sprint card, a briefing-sheet focus card, and refined cards across the roadmap, library, journal, review, and milestones pages. The brand now uses a two-line wordmark, and the theme still honors reduced motion.
- Tightened the responsive dashboard: the stat strip folds to two columns when space is tight, long checkpoint titles wrap instead of truncating mid-word, the empty weekly chart gets an explicit hint, and resource cards can no longer push past the library column.
- The earlier roadmap topic-map redesign and responsive polish remain in place. Document overflow and console errors were checked after this pass at all four widths.

### Where things live

- `renderTopicMap()` in `app.js` builds each block's topic cards; `renderRoadmapList()` assembles the expanded block around it. A cluster with `readOnly: true` renders `.is-read-only` plus a `.topic-flag`; the topic-map header counts those clusters.
- `blockTopics()` returns cluster titles (or the legacy `learn` split); `topicResourceKeys()` maps a search query to exact resources; `filteredResources()` and `filteredTopics()` power the Resources page; `paletteGroups()` powers ⌘K.
- In `styles.css`, the roadmap detail styles start at `.detail-brief`, `.topic-map`, `.topic-grid`, `.topic-group`, `.topic-tags`, and `.detail-bottom`. The shared pill chips on the Resources page are `.topic-chip`; the roadmap tags are `.topic-tag`; the read-only badge is `.topic-flag`.
- `curriculum.js` is the only content source. `app.js` holds state, rendering, dialogs, the palette, and storage. `styles.css` holds both themes and all responsive rules.

### Gotchas

- **Curriculum order is the learning order.** Keep `topicGroups` in the order the sources should be studied, and keep each group's resource indexes pointing at the block's own `resources`. Run the integrity check after edits.
- **Cache busting:** when changing an asset, bump its query version in all six HTML files together. Current versions are `styles.css?v=17`, `app.js?v=12`, and `curriculum.js?v=4`.
- **Status class names:** blocks use `is-current`, `is-progress`, and `is-complete` so they do not collide with the global `.progress` bar. Keep the `is-` prefix.
- **Keep `contain: paint` on `.block-detail-inner`.** Without it, Chrome includes the hidden content of collapsed blocks in the document scroll height, creating a large empty area below the last block. This was fixed deliberately.
- **The block map scrolls sideways** on narrow screens by design. Its overflow is not a bug.
- **The current block opens by default** on page load (`openBlocks` starts with the active block). `Expand all` / `Collapse all` overrides that for the session.
- **No build step:** validate changes with `node --check app.js` and `node --check curriculum.js`.
- If you recreate `qa-frame.html` to test a fixed mobile width in a desktop browser, delete it when finished. Load the framed page with a cache-buster query so it picks up new CSS.

### Manual QA pass

1. Start `python3 server.py` and open `http://127.0.0.1:4173`.
2. Roadmap: open Block 01, confirm every cluster pairs its topics with the right link; check that Block 05's read-only clusters show the `Read-only` flag; try each status filter, Expand all, and a deep link such as `roadmap.html#b5`.
3. Resources: search `entropy`, `RoPE`, and `prompt injection`; open the Topics tab and click a chip; change the block filter.
4. Palette (`⌘K`): search `Q / K / V`, `attention`, and a journal note; check arrow keys and Enter.
5. Journal/Review: add, edit, and delete a session, a mistake, and a metric; undo a delete from the toast.
6. Tasks and milestones: toggle a checklist item and a milestone, reload, and confirm persistence.
7. Check Paper and Dusk at 1280px, 816px, and 390px. Confirm no horizontal scrollbar and no bottom whitespace after the last roadmap block.
8. Finish with the theme set to Paper and test data cleared.

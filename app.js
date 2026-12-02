const STORAGE_KEY = "field-notes-ai-sprint-v2";
const THEME_KEY = "field-notes-theme";
const TARGET_MINUTES = 45;
const TARGET_WEEK = 225;
const SPRINT_DAYS = 70;
const { blocks, artifacts } = window.CURRICULUM;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const pageId = document.body.dataset.page || "overview";

function blankState() {
  return { startDate: "", tasks: {}, logs: [], mistakes: [], metrics: [], artifacts: {}, posts: {} };
}

function withIds(items, prefix) {
  return (Array.isArray(items) ? items : []).map((item, index) => ({
    ...item,
    id: item.id || `${prefix}-legacy-${index}`
  }));
}

function loadState() {
  const base = blankState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return base;
    return {
      ...base,
      ...saved,
      tasks: saved.tasks && typeof saved.tasks === "object" ? saved.tasks : {},
      logs: withIds(saved.logs, "log"),
      mistakes: withIds(saved.mistakes, "mistake"),
      metrics: withIds(saved.metrics, "metric"),
      artifacts: saved.artifacts && typeof saved.artifacts === "object" ? saved.artifacts : {},
      posts: saved.posts && typeof saved.posts === "object" ? saved.posts : {}
    };
  } catch {
    return base;
  }
}

let state = loadState();
let modalMode = "log";
let editingLogId = null;
let editingMistakeId = null;
let editingMetricId = null;
let currentPostType = "learned";
let libraryTab = "resources";
let roadmapFilter = "all";
let resourceSearch = "";
let resourceBlockFilter = "all";
let journalSearch = "";
let journalBlockFilter = "all";
let highlightNoteId = "";
let didScrollToHighlight = false;
let paletteSelection = 0;
let toastTimer = 0;

const openBlocks = new Set([activeBlock().id]);

const PAGES = [
  { id: "overview", label: "Overview", href: "index.html", icon: "home" },
  { id: "roadmap", label: "Roadmap", href: "roadmap.html", icon: "map" },
  { id: "resources", label: "Resources", href: "resources.html", icon: "book" },
  { id: "journal", label: "Journal", href: "journal.html", icon: "pen" },
  { id: "review", label: "Review", href: "review.html", icon: "activity" },
  { id: "milestones", label: "Milestones", href: "milestones.html", icon: "flag" }
];

const ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10.5 12 3l8.5 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-6h5v6"/></svg>`,
  map: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4Z"/><path d="M9 4v13M15 6.5v13"/></svg>`,
  book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/></svg>`,
  pen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 5.5 4 4"/><path d="M4 20l1-5L16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 2Z"/></svg>`,
  activity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>`,
  flag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-1.5 4L16 12H5"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>`,
  "chevron-down": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  "chevron-right": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>`,
  "arrow-right": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></svg>`,
  "arrow-up-right": `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8.5" y="8.5" width="11" height="12" rx="2"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`,
  target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/></svg>`,
  flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s5.5 4.5 5.5 9a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2.5-5 .2 1.7 1 2.8 2.2 3.2C11.8 8 12 5.5 12 3Z"/></svg>`,
  archive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="4.5" rx="1.2"/><path d="M5 8.5V20h14V8.5M10 12.5h4"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 5.5 4 4"/><path d="M4 20l1-5L16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 2Z"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5c.6 4.7 3.8 7.9 8.5 8.5-4.7.6-7.9 3.8-8.5 8.5-.6-4.7-3.8-7.9-8.5-8.5 4.7-.6 7.9-3.8 8.5-8.5Z"/></svg>`,
  command: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6.5A2.5 2.5 0 1 0 6.5 9H9V6.5ZM15 6.5A2.5 2.5 0 1 1 17.5 9H15V6.5ZM9 17.5A2.5 2.5 0 1 1 6.5 15H9v2.5ZM15 17.5a2.5 2.5 0 1 0 2.5-2.5H15v2.5Z"/><path d="M9 9h6v6H9z"/></svg>`,
  layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.2-2.2a4.5 4.5 0 0 0-6.4-6.4L11 6.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.2 2.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>`,
  undo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h9a5 5 0 0 1 0 10H8"/><path d="m8 4-4 4 4 4"/></svg>`,
  dot: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/></svg>`
};

function icon(name) {
  return ICONS[name] || ICONS.dot;
}

function hydrateIcons(root = document) {
  $$("[data-icon]", root).forEach(node => {
    node.innerHTML = icon(node.dataset.icon);
  });
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value ?? "";
  return div.innerHTML;
}

function escapeAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function truncate(value, length = 120) {
  const text = String(value ?? "").trim();
  return text.length > length ? `${text.slice(0, length - 1).trimEnd()}…` : text;
}

function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function displayDate(value, compact = false) {
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", compact
    ? { month: "short", day: "numeric" }
    : { weekday: "long", month: "long", day: "numeric" }).format(date);
}

function displayDateYear(value) {
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function displayWeekday(value) {
  return new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date(`${value}T12:00:00`));
}

function dayNumber() {
  if (!state.startDate) return 1;
  const start = new Date(`${state.startDate}T00:00:00`);
  const today = new Date(`${localDateKey()}T00:00:00`);
  const diff = Math.floor((today - start) / 86400000) + 1;
  return Math.max(1, Math.min(SPRINT_DAYS, diff));
}

function daysSinceStart() {
  if (!state.startDate) return 0;
  const start = new Date(`${state.startDate}T00:00:00`);
  const today = new Date(`${localDateKey()}T00:00:00`);
  return Math.max(0, Math.floor((today - start) / 86400000));
}

function activeBlock() {
  const day = dayNumber();
  const boundaries = [4, 10, 15, 25, 29, 37, 43, 50, 64];
  const index = boundaries.findIndex(boundary => day <= boundary);
  return blocks[index === -1 ? blocks.length - 1 : index];
}

function blockForDay(day) {
  const boundaries = [4, 10, 15, 25, 29, 37, 43, 50, 64];
  const index = boundaries.findIndex(boundary => day <= boundary);
  return blocks[index === -1 ? blocks.length - 1 : index];
}

function taskKey(blockId, index) {
  return `${blockId}-${index}`;
}

function blockStats(block) {
  const done = block.tasks.filter((_, index) => state.tasks[taskKey(block.id, index)]).length;
  return { done, total: block.tasks.length, percent: Math.round(done / block.tasks.length * 100), complete: done === block.tasks.length };
}

function completeTaskCount() {
  return Object.values(state.tasks).filter(Boolean).length;
}

function taskTotal() {
  return blocks.reduce((sum, block) => sum + block.tasks.length, 0);
}

function taskPercent() {
  return Math.round((completeTaskCount() / taskTotal()) * 100);
}

function nextTask() {
  for (const block of blocks) {
    const index = block.tasks.findIndex((_, taskIndex) => !state.tasks[taskKey(block.id, taskIndex)]);
    if (index !== -1) return { block, task: block.tasks[index], index };
  }
  return null;
}

function nextMilestone() {
  return artifacts.find(artifact => /day (\d+)/i.test(artifact.day) && !state.artifacts[artifact.id]) || null;
}

function blockStatus(block) {
  const stats = blockStats(block);
  if (stats.complete) return "complete";
  if (block.id === activeBlock().id) return "current";
  if (stats.done > 0) return "progress";
  return "upcoming";
}

function statusLabel(status) {
  return { complete: "Complete", current: "Current", progress: "In progress", upcoming: "Upcoming" }[status] || "Upcoming";
}

function currentStreak() {
  const logged = new Set(state.logs.filter(log => Number(log.minutes || 0) > 0).map(log => log.date));
  const cursor = new Date(`${localDateKey()}T12:00:00`);
  if (!logged.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (logged.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function weekFocusData() {
  const today = new Date(`${localDateKey()}T12:00:00`);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const key = localDateKey(date);
    const minutes = state.logs.filter(log => log.date === key).reduce((sum, log) => sum + Number(log.minutes || 0), 0);
    return {
      key,
      minutes,
      label: new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date).slice(0, 3),
      labelFull: new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(date),
      isToday: key === localDateKey()
    };
  });
}

function sortLogs(a, b) {
  return b.date.localeCompare(a.date) || Number(b.createdAt || 0) - Number(a.createdAt || 0);
}

/* ---------- theme ---------- */
function currentTheme() {
  return document.documentElement.dataset.theme || "paper";
}

function setTheme(theme, persist = true) {
  const apply = () => {
    document.documentElement.dataset.theme = theme;
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch {}
    }
    const isPaper = theme === "paper";
    $$("[data-theme-icon]").forEach(node => {
      node.innerHTML = isPaper ? ICONS.sun : ICONS.moon;
    });
    const label = $("#themeLabel");
    if (label) label.textContent = isPaper ? "Paper" : "Dusk";
    $$("[data-theme-toggle]").forEach(node => {
      node.setAttribute("aria-label", `Switch to ${isPaper ? "dusk" : "paper"} theme`);
    });
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isPaper ? "#f4f0e6" : "#141310");
  };

  const animateIcon = () => {
    $$("[data-theme-icon]").forEach(node => {
      node.classList.remove("is-swapping");
      requestAnimationFrame(() => node.classList.add("is-swapping"));
      window.setTimeout(() => node.classList.remove("is-swapping"), 460);
    });
  };

  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!persist || reduce || typeof document.startViewTransition !== "function") {
    apply();
    if (persist) animateIcon();
    return;
  }

  // Rapid toggles should still switch instantly instead of stacking snapshots.
  if (document.documentElement.classList.contains("is-theme-transition")) {
    apply();
    animateIcon();
    return;
  }

  const trigger = document.activeElement?.closest?.("[data-theme-toggle]");
  const rect = trigger?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 42;
  const y = rect ? rect.top + rect.height / 2 : 42;

  document.documentElement.style.setProperty("--theme-x", `${x}px`);
  document.documentElement.style.setProperty("--theme-y", `${y}px`);
  document.documentElement.classList.add("is-theme-transition");

  let transition = null;
  const finish = () => {
    document.documentElement.classList.remove("is-theme-transition");
    animateIcon();
  };
  const safety = window.setTimeout(() => {
    try { transition?.skipTransition?.(); } catch {}
    apply();
    finish();
  }, 800);

  try {
    transition = document.startViewTransition(apply);
    transition.ready.catch(() => {});
    transition.updateCallbackDone.catch(() => {});
    transition.finished.catch(() => {}).finally(() => {
      window.clearTimeout(safety);
      finish();
    });
  } catch {
    window.clearTimeout(safety);
    apply();
    finish();
  }
}

/* ---------- shell ---------- */
function navCount(kind, count) {
  const node = $(`[data-count="${kind}"]`);
  if (!node) return;
  node.textContent = String(count);
  node.hidden = !count;
}

function refreshShell() {
  const active = activeBlock();
  const percent = taskPercent();
  const started = Boolean(state.startDate);

  const sideDay = $("#sideDay");
  if (sideDay) sideDay.textContent = started ? `Day ${dayNumber()}` : "Not started";
  const sideBlock = $("#sideBlock");
  if (sideBlock) sideBlock.textContent = `Block ${active.num}`;
  const sideTitle = $("#sideTitle");
  if (sideTitle) sideTitle.textContent = active.title;
  const sideBar = $("#sideBar");
  if (sideBar) sideBar.style.width = `${percent}%`;
  const sidePercent = $("#sidePercent");
  if (sidePercent) sidePercent.textContent = `${percent}%`;
  const sideTasks = $("#sideTasks");
  if (sideTasks) sideTasks.textContent = `${completeTaskCount()} of ${taskTotal()} tasks`;
  const sideStart = $("#sideStart");
  if (sideStart) sideStart.textContent = started ? displayDateYear(state.startDate) : "Not set";

  navCount("journal", state.logs.length);
  navCount("review", state.mistakes.length + state.metrics.length);
  navCount("milestones", artifacts.filter(artifact => !state.artifacts[artifact.id]).length);
}

function renderShell() {
  const page = PAGES.find(item => item.id === pageId) || PAGES[0];
  const nav = PAGES.map(item => `
    <a class="nav-item ${item.id === pageId ? "active" : ""}" href="${item.href}" data-nav="${item.id}" ${item.id === pageId ? 'aria-current="page"' : ""}>
      <span class="nav-icon">${icon(item.icon)}</span>
      <span class="nav-label">${item.label}</span>
      <span class="nav-count" data-count="${item.id}" hidden></span>
    </a>
  `).join("");

  $("#sidebar").innerHTML = `
    <div class="sidebar-head">
      <a class="brand" href="index.html" aria-label="Field Notes home">
        <span class="brand-mark" aria-hidden="true">${icon("sparkle")}</span>
        <span class="brand-text">Field Notes<small>AI engineering sprint</small></span>
      </a>
      <button class="icon-btn sidebar-close" id="sidebarClose" type="button" aria-label="Close menu">${icon("x")}</button>
    </div>

    <div class="sprint-card">
      <div class="sprint-card-top">
        <span class="sprint-name">Current sprint</span>
        <span class="chip mini" id="sideDay">Day 1</span>
      </div>
      <p class="sprint-block" id="sideBlock">Block 01</p>
      <p class="sprint-title" id="sideTitle">PyTorch, math, ML mechanics</p>
      <div class="progress"><span id="sideBar"></span></div>
      <div class="sprint-meta"><span id="sidePercent">0%</span><span id="sideTasks">0 of 27 tasks</span></div>
    </div>

    <p class="nav-head">Workspace</p>
    <nav class="nav" aria-label="Primary">${nav}</nav>

    <div class="sidebar-foot">
      <button class="side-action" type="button" data-open-start>
        <span class="side-action-icon">${icon("calendar")}</span>
        <span class="side-action-copy"><span>Start date</span><small id="sideStart">Not set</small></span>
      </button>
      <div class="side-row">
        <button class="side-theme" type="button" data-theme-toggle>
          <span class="icon" data-theme-icon></span>
          <span id="themeLabel">Paper</span>
        </button>
        <button class="icon-btn" id="resetData" type="button" aria-label="Reset all data" title="Reset all data">${icon("trash")}</button>
      </div>
    </div>
  `;

  $("#topbar").innerHTML = `
    <div class="topbar-left">
      <button class="icon-btn menu-btn" id="mobileMenu" type="button" aria-label="Open menu" aria-expanded="false">${icon("menu")}</button>
      <div class="crumbs">
        <a class="crumb-home" href="index.html">Field Notes</a>
        <span class="crumb-sep" aria-hidden="true">/</span>
        <span class="crumb-current">${page.label}</span>
      </div>
    </div>
    <div class="topbar-right">
      <button class="search-trigger" id="searchTrigger" type="button">
        <span class="icon">${icon("search")}</span>
        <span class="search-trigger-label">Search</span>
        <kbd>⌘K</kbd>
      </button>
      <button class="icon-btn" type="button" data-theme-toggle aria-label="Switch theme">
        <span class="icon" data-theme-icon></span>
      </button>
      <button class="btn primary topbar-log" type="button" data-open-modal="log">
        <span class="icon">${icon("plus")}</span>
        <span class="topbar-log-label">Log session</span>
      </button>
    </div>
  `;

  setTheme(currentTheme(), false);
  refreshShell();
}

/* ---------- atmosphere + motion ---------- */
function injectAmbient() {
  if ($(".ambient")) return;
  document.body.insertAdjacentHTML("afterbegin", '<div class="ambient" aria-hidden="true"></div>');
}

function injectDock() {
  if ($(".mobile-dock")) return;
  const dock = document.createElement("nav");
  dock.className = "mobile-dock";
  dock.setAttribute("aria-label", "Quick navigation");
  dock.innerHTML = PAGES.map(item => `
    <a href="${item.href}" class="${item.id === pageId ? "active" : ""}" ${item.id === pageId ? 'aria-current="page"' : ""}>
      <span class="dock-icon">${icon(item.icon)}</span>
      <span>${item.label}</span>
    </a>
  `).join("");
  document.body.appendChild(dock);
}

function setupReveal() {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const viewport = window.innerHeight || 800;
  const candidates = [];
  const top = $$(".page > *").filter(node => !node.classList.contains("roadmap-list"));
  top.forEach((node, index) => candidates.push({ node, delay: Math.min(index * 65, 260) }));
  $$(".roadmap-list > .roadmap-block").forEach((node, index) => {
    candidates.push({ node, delay: Math.min(index * 45, 270) });
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const node = entry.target;
      node.classList.add("is-revealed");
      observer.unobserve(node);
      window.setTimeout(() => {
        node.removeAttribute("data-reveal");
        node.classList.remove("is-revealed");
        node.style.removeProperty("--reveal-delay");
      }, 1050);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });

  candidates.forEach(({ node, delay }) => {
    if (node.hasAttribute("data-reveal")) return;
    // Leave the first screen visible so navigation snapshots never catch it hidden.
    if (node.getBoundingClientRect().top < viewport * 0.94) return;
    node.setAttribute("data-reveal", "");
    node.style.setProperty("--reveal-delay", `${delay}ms`);
    observer.observe(node);
  });
}

function setupScrollChrome() {
  const topbar = $("#topbar");
  let ticking = false;

  const update = () => {
    ticking = false;
    const root = document.documentElement;
    const max = root.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    root.style.setProperty("--scroll", progress.toFixed(4));
    topbar?.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

const SPOT_SELECTOR = ".panel, .block-frame, .resource-card, .note-card, .mistake-card, .metric-card, .milestone-intro, .map-node, .sprint-card";

function setupPointerEffects() {
  const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
  if (!finePointer) return;

  let active = null;
  let frame = 0;
  let px = 0;
  let py = 0;

  const clear = target => {
    target?.classList.remove("has-pointer");
    target?.style.removeProperty("--mx");
    target?.style.removeProperty("--my");
  };

  document.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    const target = event.target.closest?.(SPOT_SELECTOR);
    if (!target) {
      if (active) {
        clear(active);
        active = null;
      }
      return;
    }
    if (active !== target) {
      if (active) clear(active);
      active = target;
      target.classList.add("has-pointer");
    }
    const rect = target.getBoundingClientRect();
    px = event.clientX - rect.left;
    py = event.clientY - rect.top;
    if (!frame) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        active?.style.setProperty("--mx", `${px}px`);
        active?.style.setProperty("--my", `${py}px`);
      });
    }
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    if (active) {
      clear(active);
      active = null;
    }
  });

  const focusCard = $(".focus-card");
  if (!focusCard || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  focusCard.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    const rect = focusCard.getBoundingClientRect();
    focusCard.style.setProperty("--fx", ((event.clientX - rect.left) / rect.width * 2 - 1).toFixed(3));
    focusCard.style.setProperty("--fy", ((event.clientY - rect.top) / rect.height * 2 - 1).toFixed(3));
  }, { passive: true });

  focusCard.addEventListener("pointerleave", () => {
    focusCard.style.setProperty("--fx", "0");
    focusCard.style.setProperty("--fy", "0");
  });
}

function emptyState(iconName, title, text, action = "") {
  return `
    <div class="empty-state">
      <span class="empty-icon">${icon(iconName)}</span>
      <p class="empty-title">${escapeHtml(title)}</p>
      <p class="empty-text">${escapeHtml(text)}</p>
      ${action}
    </div>
  `;
}

/* ---------- overview ---------- */
function renderOverview() {
  renderOverviewHead();
  renderFocus();
  renderStats();
  renderRuler();
  renderChart();
  renderToday();
  renderRecentNotes();
  renderSnapshot();
}

function renderOverviewHead() {
  const active = activeBlock();
  const day = dayNumber();
  $("#overviewDate").textContent = displayDate(localDateKey());
  $("#overviewSub").textContent = state.startDate
    ? `Day ${day} of ${SPRINT_DAYS} · ${Math.max(0, SPRINT_DAYS - day)} days left · Block ${active.num}, ${active.title}`
    : "A 70-day sprint through modern AI engineering — nine builds, one capstone.";
  const start = $("#overviewStart");
  if (start) start.textContent = state.startDate ? "Change start date" : "Set start date";
}

function renderFocus() {
  const block = activeBlock();
  const stats = blockStats(block);
  const day = dayNumber();

  $("#focusBlock").textContent = `Block ${block.num}`;
  $("#focusRange").textContent = block.range;
  $("#focusDay").textContent = state.startDate ? `Day ${day} / ${SPRINT_DAYS}` : "Not started";
  $("#focusTitle").textContent = block.title;
  $("#focusDeliverable").textContent = block.deliverable;
  $(".focus-card")?.setAttribute("data-block", block.num);
  $("#focusBar").style.width = `${stats.percent}%`;
  $("#focusPercent").textContent = `${stats.percent}%`;
  $("#focusRingLabel").textContent = `${stats.percent}%`;

  const ring = $("#focusRing");
  if (ring) {
    ring.setAttribute("stroke-dasharray", "100");
    ring.setAttribute("stroke-dashoffset", String(100 - stats.percent));
  }

  $("#focusRoadmap").href = `roadmap.html#${block.id}`;
  $("#focusStart").innerHTML = `${state.startDate ? "Change start date" : "Set a start date"} <span class="icon" data-icon="calendar"></span>`;

  const next = nextTask();
  const nextEl = $("#nextTask");
  if (!next) {
    nextEl.innerHTML = `<p class="next-done">${icon("check")} All ${taskTotal()} tasks complete. Take a moment to review.</p>`;
    return;
  }
  const key = taskKey(next.block.id, next.index);
  const sameBlock = next.block.id === block.id;
  nextEl.innerHTML = `
    <p class="mini-label">${sameBlock ? "Next in this block" : `Up next · Block ${next.block.num}`}</p>
    <label class="check-row next-check">
      <input type="checkbox" data-task="${key}" data-from="next" />
      <span class="box" aria-hidden="true"></span>
      <span class="check-text">
        <strong>${escapeHtml(next.task)}</strong>
        <span>${escapeHtml(next.block.title)}</span>
      </span>
    </label>
  `;
}

function renderStats() {
  const weekly = weekFocusData();
  const minutes = weekly.reduce((sum, day) => sum + day.minutes, 0);
  const focusDays = weekly.filter(day => day.minutes >= TARGET_MINUTES).length;
  const streak = currentStreak();
  const milestone = nextMilestone();

  let milestoneTitle = "All clear";
  let milestoneMeta = "Every checkpoint complete";
  if (milestone) {
    milestoneTitle = milestone.title;
    if (!state.startDate) {
      milestoneMeta = `${milestone.day} · set a start date`;
    } else {
      const milestoneDay = Number(milestone.day.match(/day (\d+)/i)[1]);
      const diff = milestoneDay - dayNumber();
      const timing = diff > 0 ? `in ${diff} day${diff === 1 ? "" : "s"}` : diff === 0 ? "today" : `${-diff} day${diff === -1 ? "" : "s"} ago`;
      milestoneMeta = `${milestone.day} · ${timing}`;
    }
  }

  $("#overviewStats").innerHTML = `
    <div class="stat">
      <span class="stat-icon">${icon("clock")}</span>
      <div class="stat-copy">
        <p class="stat-label">This week</p>
        <p class="stat-value">${minutes}<span>min</span></p>
        <p class="stat-foot">${Math.round(minutes / TARGET_WEEK * 100)}% of 225 min target</p>
      </div>
    </div>
    <div class="stat">
      <span class="stat-icon">${icon("target")}</span>
      <div class="stat-copy">
        <p class="stat-label">Focus days</p>
        <p class="stat-value">${focusDays}<span>/ 5</span></p>
        <p class="stat-foot">${focusDays ? "days at 45 min or more" : "45 minutes starts a focus day"}</p>
      </div>
    </div>
    <div class="stat">
      <span class="stat-icon">${icon("flame")}</span>
      <div class="stat-copy">
        <p class="stat-label">Streak</p>
        <p class="stat-value">${streak}<span>${streak === 1 ? "day" : "days"}</span></p>
        <p class="stat-foot">${streak ? "consecutive days logged" : "log today to start"}</p>
      </div>
    </div>
    <div class="stat">
      <span class="stat-icon">${icon("flag")}</span>
      <div class="stat-copy">
        <p class="stat-label">Next checkpoint</p>
        <p class="stat-value stat-value-sm">${escapeHtml(milestoneTitle)}</p>
        <p class="stat-foot">${escapeHtml(milestoneMeta)}</p>
      </div>
    </div>
  `;
}

function renderRuler() {
  const ruler = $("#sprintRuler");
  if (!ruler) return;
  const start = state.startDate
    ? new Date(`${state.startDate}T12:00:00`)
    : new Date(`${localDateKey()}T12:00:00`);
  const totals = {};
  state.logs.forEach(log => {
    totals[log.date] = (totals[log.date] || 0) + Number(log.minutes || 0);
  });
  const todayKey = localDateKey();
  let loggedDays = 0;
  let html = "";

  for (let index = 0; index < SPRINT_DAYS; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = localDateKey(date);
    const minutes = totals[key] || 0;
    if (minutes > 0) loggedDays += 1;
    const level = minutes >= 90 ? 3 : minutes >= TARGET_MINUTES ? 2 : minutes > 0 ? 1 : 0;
    const block = blockForDay(index + 1);
    const classes = [
      "ruler-cell",
      `level-${level}`,
      key === todayKey ? "is-today" : "",
      key > todayKey ? "is-future" : ""
    ].filter(Boolean).join(" ");
    const label = `Day ${index + 1}, ${displayDate(key, true)}${minutes ? `, ${minutes} minutes` : ", no session"}`;
    html += `<button class="${classes}" style="--i:${index}" type="button" data-day="${index + 1}" data-block="${block.id}" data-date="${key}" data-minutes="${minutes}" aria-label="${escapeAttr(label)}"></button>`;
  }

  ruler.innerHTML = html;
  ruler.setAttribute("aria-label", `Sprint activity: ${loggedDays} of ${SPRINT_DAYS} days logged`);
  $("#rulerHint").textContent = state.startDate
    ? `${loggedDays} of ${SPRINT_DAYS} days logged · click a day to open its block`
    : "Set a start date to anchor the sprint · click a day to preview its block";
}

function renderChart() {
  const data = weekFocusData();
  const total = data.reduce((sum, day) => sum + day.minutes, 0);
  const daysLogged = data.filter(day => day.minutes > 0).length;
  const max = Math.max(60, TARGET_MINUTES, ...data.map(day => day.minutes));
  const plot = 132;
  const targetBottom = 40 + (TARGET_MINUTES / max) * plot;

  $("#weekChart").innerHTML = `
    <div class="week-plot">
      <div class="week-target" style="bottom:${targetBottom}px"><span>45 min</span></div>
      ${daysLogged === 0 ? '<p class="week-empty">No sessions yet this week.</p>' : ""}
      ${data.map(day => {
        const height = day.minutes ? Math.max(4, Math.round(day.minutes / max * plot)) : 0;
        return `
          <div class="week-col ${day.isToday ? "is-today" : ""}" title="${escapeAttr(`${day.labelFull}: ${day.minutes ? `${day.minutes} min` : "no session"}`)}" aria-label="${escapeAttr(`${day.labelFull}: ${day.minutes ? `${day.minutes} minutes` : "no session"}`)}">
            <div class="week-bar-area">
              <span class="week-bar ${day.minutes ? "" : "is-empty"}" style="height:${height}px"></span>
            </div>
            <span class="week-day">${day.label}</span>
          </div>
        `;
      }).join("")}
    </div>
  `;
  $("#chartTotal").textContent = `${total} min`;
  $("#chartDays").textContent = `${daysLogged} ${daysLogged === 1 ? "day" : "days"} logged`;
}

function renderToday() {
  const todayLogs = state.logs.filter(log => log.date === localDateKey());
  const minutes = todayLogs.reduce((sum, log) => sum + Number(log.minutes || 0), 0);
  const latest = todayLogs.at(-1);
  const status = $("#todayStatus");
  status.textContent = todayLogs.length ? `${minutes} min` : "No note";
  status.classList.toggle("is-saved", todayLogs.length > 0);

  if (latest) {
    $("#todayNote").innerHTML = `
      <p class="today-text">${escapeHtml(latest.note)}</p>
      <p class="today-meta">${escapeHtml(latest.block || "General")}${todayLogs.length > 1 ? ` · ${todayLogs.length} notes today` : ""}</p>
    `;
  } else {
    $("#todayNote").innerHTML = `
      <div class="today-empty">
        <p>Nothing logged yet today.</p>
        <span>One sentence after a session is enough.</span>
      </div>
    `;
  }

  const next = nextTask();
  $("#todayNext").innerHTML = next ? `
    <p class="mini-label">Next task</p>
    <label class="check-row compact">
      <input type="checkbox" data-task="${taskKey(next.block.id, next.index)}" />
      <span class="box" aria-hidden="true"></span>
      <span class="check-text"><strong>${escapeHtml(next.task)}</strong><span>Block ${next.block.num}</span></span>
    </label>
  ` : `<p class="mini-label">Next task</p><p class="muted-line">All tasks complete.</p>`;
}

function renderRecentNotes() {
  const logs = [...state.logs].sort(sortLogs).slice(0, 3);
  const target = $("#recentNotes");
  if (!logs.length) {
    target.innerHTML = emptyState("pen", "No notes yet", "One sentence after a session is enough. Future you will thank you.", `<button class="btn ghost small" type="button" data-open-modal="log">Write the first note</button>`);
    return;
  }
  target.innerHTML = logs.map(log => `
    <a class="recent-note" href="journal.html?note=${encodeURIComponent(log.id)}">
      <span class="recent-date">${escapeHtml(displayDate(log.date, true))}</span>
      <span class="recent-body">
        <span class="recent-text">${escapeHtml(truncate(log.note, 100))}</span>
        <span class="recent-meta">${Number(log.minutes)} min${log.block ? ` · ${escapeHtml(log.block)}` : ""}</span>
      </span>
      <span class="recent-arrow">${icon("arrow-right")}</span>
    </a>
  `).join("");
}

function renderSnapshot() {
  const mistake = state.mistakes.at(-1);
  const metric = state.metrics.at(-1);
  $("#reviewSnapshot").innerHTML = `
    <div class="snapshot-item">
      <p class="mini-label">Latest mistake</p>
      ${mistake ? `
        <p class="snapshot-quote">${escapeHtml(truncate(mistake.what, 110))}</p>
        <p class="snapshot-meta">${escapeHtml(displayDate(mistake.date, true))}${mistake.block ? ` · ${escapeHtml(mistake.block)}` : ""}</p>
      ` : `<p class="snapshot-empty">No mistakes logged yet.</p>`}
    </div>
    <div class="snapshot-divider" aria-hidden="true"></div>
    <div class="snapshot-item">
      <p class="mini-label">Latest signal</p>
      ${metric ? `
        <p class="snapshot-value">${escapeHtml(metric.value)}<span>${escapeHtml(metric.label)}</span></p>
        <p class="snapshot-meta">${escapeHtml(displayDate(metric.date, true))}${metric.context ? ` · ${escapeHtml(truncate(metric.context, 48))}` : ""}</p>
      ` : `<p class="snapshot-empty">No experiment results yet.</p>`}
    </div>
  `;
}

/* ---------- roadmap ---------- */
function renderRoadmapPage() {
  const percent = taskPercent();
  const complete = completeTaskCount();
  $("#roadmapSub").textContent = `${complete} of ${taskTotal()} tasks complete · ${percent}% of the sprint's build work`;
  $("#roadmapSummary").textContent = `${complete} of ${taskTotal()} tasks complete`;
  $("#roadmapPercent").textContent = `${percent}%`;
  $("#roadmapBar").style.width = `${percent}%`;

  const next = nextTask();
  $("#roadmapNext").innerHTML = next
    ? `Next up: <strong>${escapeHtml(next.task)}</strong> in Block ${next.block.num} · ${escapeHtml(next.block.title)}`
    : "All tasks complete. Time to review, write, and ship.";

  const allOpen = blocks.every(block => openBlocks.has(block.id));
  $("#expandAll").textContent = allOpen ? "Collapse all" : "Expand all";

  renderBlockMap();
  renderRoadmapList();

  $$("#roadmapFilters [data-filter]").forEach(button => {
    const active = button.dataset.filter === roadmapFilter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function renderBlockMap() {
  const current = activeBlock();
  $("#blockMap").innerHTML = blocks.map((block, index) => {
    const stats = blockStats(block);
    const status = blockStatus(block);
    return `
      <button class="map-node is-${status} ${block.id === current.id ? "is-current" : ""}" type="button" data-jump="${block.id}" aria-label="Jump to Block ${block.num}, ${escapeAttr(block.title)}">
        <span class="map-top"><span class="map-num">${block.num}</span><span class="map-dot" aria-hidden="true"></span></span>
        <span class="map-title">${escapeHtml(block.title)}</span>
        <span class="map-progress"><span style="width:${stats.percent}%"></span></span>
      </button>
      ${index < blocks.length - 1 ? `<span class="map-arrow" aria-hidden="true">${icon("chevron-right")}</span>` : ""}
    `;
  }).join("");
}

function renderTopicMap(block) {
  if (!block.topicGroups?.length) return "";
  const readOnlyCount = block.topicGroups.filter(group => group.readOnly).length;
  return `
    <section class="topic-map">
      <div class="topic-map-head">
        <p class="label">Learn · topics & resources</p>
        <span class="topic-map-meta">${block.topicGroups.length} clusters · ${block.resources.length} resources${readOnlyCount ? ` · ${readOnlyCount} read-only` : ""}</span>
      </div>
      <div class="topic-grid">
        ${block.topicGroups.map((group, index) => `
          <article class="topic-group${group.readOnly ? " is-read-only" : ""}">
            <div class="topic-group-top">
              <span class="topic-group-num">${String(index + 1).padStart(2, "0")}</span>
              <h4>${escapeHtml(group.title)}</h4>
              ${group.readOnly ? `<span class="topic-flag">Read-only</span>` : ""}
            </div>
            <div class="topic-tags">
              ${group.topics.map(topic => `<span class="topic-tag">${escapeHtml(topic)}</span>`).join("")}
            </div>
            <div class="topic-resources">
              ${group.resources.map(resourceIndex => {
                const resource = block.resources[resourceIndex];
                if (!resource) return "";
                const [label, url] = resource;
                return `<a class="topic-resource" href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer" title="${escapeAttr(label)}"><span>${escapeHtml(label)}</span>${icon("arrow-up-right")}</a>`;
              }).join("")}
            </div>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function renderRoadmapList() {
  const list = $("#roadmapList");
  const currentId = activeBlock().id;
  const filtered = blocks.filter(block => {
    const status = blockStatus(block);
    if (roadmapFilter === "all") return true;
    if (roadmapFilter === "current") return block.id === currentId;
    if (roadmapFilter === "upcoming") return status === "upcoming";
    if (roadmapFilter === "progress") return status === "progress" || (status === "current" && blockStats(block).done > 0);
    if (roadmapFilter === "complete") return status === "complete";
    return true;
  });

  $("#roadmapFilterCount").textContent = `${filtered.length} ${filtered.length === 1 ? "block" : "blocks"}`;

  if (!filtered.length) {
    list.innerHTML = emptyState("layers", "No blocks here", "Try another filter to see the rest of the sprint.", `<button class="btn ghost small" type="button" data-filter="all">Show all blocks</button>`);
    return;
  }

  list.innerHTML = filtered.map(block => {
    const stats = blockStats(block);
    const status = blockStatus(block);
    const isOpen = openBlocks.has(block.id);
    return `
      <article class="roadmap-block is-${status} ${isOpen ? "open" : ""}" id="block-${block.id}" data-block="${block.id}">
        <div class="block-frame">
          <div class="block-summary" data-block-toggle="${block.id}" role="button" tabindex="0" aria-expanded="${isOpen}" aria-controls="detail-${block.id}">
            <div class="block-index">
              <span class="block-num">${block.num}</span>
              <span class="block-range">${escapeHtml(block.range)}</span>
              <span class="block-days">${block.days} days</span>
            </div>
            <div class="block-head">
              <div class="block-title-row">
                <h3>${escapeHtml(block.title)}</h3>
                <span class="status is-${status}"><i aria-hidden="true"></i>${statusLabel(status)}</span>
              </div>
              <p class="block-deliverable">${escapeHtml(block.deliverable)}</p>
              <div class="block-progress">
                <span class="progress"><span style="width:${stats.percent}%"></span></span>
                <span class="block-count">${stats.done}/${stats.total}</span>
              </div>
            </div>
            <span class="block-toggle" aria-hidden="true">${icon("chevron-down")}</span>
          </div>
          <div class="block-detail" id="detail-${block.id}">
            <div class="block-detail-inner">
              <div class="detail-brief">
                <div class="detail-copy"><p class="label">Build</p><p>${escapeHtml(block.build)}</p></div>
                <div class="detail-copy"><p class="label">Done when</p><p>${escapeHtml(block.done)}</p></div>
              </div>
              ${renderTopicMap(block)}
              <div class="detail-bottom">
                <div class="detail-section">
                  <p class="label">Checklist</p>
                  <div class="task-list">
                    ${block.tasks.map((task, index) => {
                      const key = taskKey(block.id, index);
                      return `
                        <label class="check-row task-row">
                          <input type="checkbox" data-task="${key}" ${state.tasks[key] ? "checked" : ""} />
                          <span class="box" aria-hidden="true"></span>
                          <span class="check-text">${escapeHtml(task)}</span>
                        </label>
                      `;
                    }).join("")}
                  </div>
                </div>
                <div class="detail-foot">
                  <a class="text-link" href="resources.html?block=${block.id}">Open in library ${icon("arrow-right")}</a>
                  <button class="text-link" type="button" data-open-modal="log">Log a session ${icon("plus")}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function syncExpandAllLabel() {
  const button = $("#expandAll");
  if (!button) return;
  const allOpen = blocks.every(block => openBlocks.has(block.id));
  button.textContent = allOpen ? "Collapse all" : "Expand all";
}

function applyBlockOpenState(id, open) {
  const article = document.querySelector(`.roadmap-block[data-block="${id}"]`);
  if (!article) return;
  article.classList.toggle("open", open);
  article.querySelector("[data-block-toggle]")?.setAttribute("aria-expanded", String(open));
}

function toggleBlock(id) {
  const open = !openBlocks.has(id);
  if (open) openBlocks.add(id);
  else openBlocks.delete(id);
  applyBlockOpenState(id, open);
  syncExpandAllLabel();
}

function setAllBlocks(open) {
  if (open) blocks.forEach(block => openBlocks.add(block.id));
  else openBlocks.clear();
  blocks.forEach(block => applyBlockOpenState(block.id, open));
  syncExpandAllLabel();
}

function jumpToBlock(id) {
  roadmapFilter = "all";
  openBlocks.add(id);
  renderRoadmapPage();
  requestAnimationFrame(() => {
    document.getElementById(`block-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  });
}

function openBlockFromHash() {
  const id = location.hash.replace("#", "");
  if (!id || !blocks.some(block => block.id === id)) return;
  roadmapFilter = "all";
  openBlocks.add(id);
  renderRoadmapPage();
  requestAnimationFrame(() => {
    document.getElementById(`block-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/* ---------- resources ---------- */
function resourceHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "link";
  }
}

function blockTopics(block) {
  if (block.topicGroups?.length) return block.topicGroups.map(group => group.title);
  const seen = new Set();
  return block.learn
    .split(",")
    .map(topic => topic.trim().replace(/\.$/, ""))
    .filter(topic => {
      const key = topic.toLowerCase();
      if (topic.length < 3 || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function topicResourceKeys(query) {
  const keys = new Set();
  if (!query) return keys;
  blocks.forEach(block => {
    block.topicGroups?.forEach(group => {
      if (group.title.toLowerCase().includes(query) || group.topics.some(topic => topic.toLowerCase().includes(query))) {
        group.resources.forEach(index => keys.add(`${block.id}:${index}`));
      }
    });
  });
  return keys;
}

function allTopicGroups() {
  return blocks.map(block => ({ block, topics: blockTopics(block) }));
}

function filteredResources() {
  const query = resourceSearch.trim().toLowerCase();
  const topicKeys = topicResourceKeys(query);
  return blocks.flatMap(block => {
    const titleMatch = !query || block.title.toLowerCase().includes(query) || block.num.includes(query);
    return block.resources
      .filter(([label, url], index) => {
        if (resourceBlockFilter !== "all" && block.id !== resourceBlockFilter) return false;
        if (!query) return true;
        if (titleMatch) return true;
        if (topicKeys.has(`${block.id}:${index}`)) return true;
        return label.toLowerCase().includes(query) || url.toLowerCase().includes(query);
      })
      .map(([label, url]) => ({ block, label, url }));
  });
}

function filteredTopics() {
  const query = resourceSearch.trim().toLowerCase();
  return blocks.flatMap(block => {
    if (resourceBlockFilter !== "all" && block.id !== resourceBlockFilter) return [];
    const titleMatch = !query || block.title.toLowerCase().includes(query) || block.num.includes(query);
    const topics = block.topicGroups?.length
      ? block.topicGroups
          .filter(group => !query || titleMatch || group.title.toLowerCase().includes(query) || group.topics.some(topic => topic.toLowerCase().includes(query)))
          .map(group => group.title)
      : blockTopics(block).filter(topic => !query || titleMatch || topic.toLowerCase().includes(query));
    return topics.map(topic => ({ block, topic }));
  });
}

function renderResourcesPage() {
  const totalResources = blocks.reduce((sum, block) => sum + block.resources.length, 0);
  const totalTopics = allTopicGroups().reduce((sum, group) => sum + group.topics.length, 0);
  $("#resourceSub").textContent = `${totalResources} resources and ${totalTopics} topic clusters across nine blocks.`;

  const select = $("#resourceBlockFilter");
  if (select && !select.options.length) {
    select.innerHTML = `<option value="all">All blocks</option>${blocks.map(block => `<option value="${block.id}">${block.num} · ${escapeHtml(block.title)}</option>`).join("")}`;
  }
  if (select) select.value = resourceBlockFilter;
  const search = $("#resourceSearch");
  if (search) search.value = resourceSearch;

  renderLibrary();
}

function renderLibrary() {
  const resources = filteredResources();
  const topics = filteredTopics();
  $("#resourceCount").textContent = String(resources.length);
  $("#topicCount").textContent = String(topics.length);

  $$("#libraryTabs [data-library-tab]").forEach(button => {
    const active = button.dataset.libraryTab === libraryTab;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });

  const content = $("#libraryContent");
  if (libraryTab === "topics") {
    if (!topics.length) {
      content.innerHTML = emptyState("layers", "No topics found", "Try a broader search or a different block.", `<button class="btn ghost small" type="button" data-clear-library>Clear filters</button>`);
      return;
    }
    const groups = blocks
      .map(block => ({ block, topics: topics.filter(item => item.block.id === block.id).map(item => item.topic) }))
      .filter(group => group.topics.length);
    content.innerHTML = groups.map(({ block, topics: groupTopics }) => `
      <section class="library-group">
        <div class="library-group-head">
          <span class="group-num">${block.num}</span>
          <div class="group-copy"><h2>${escapeHtml(block.title)}</h2><p>${escapeHtml(block.range)} · ${groupTopics.length} topics</p></div>
          <a class="group-link" href="roadmap.html#${block.id}">Block details ${icon("arrow-right")}</a>
        </div>
        <div class="topic-cloud">
          ${groupTopics.map(topic => `<button class="topic-chip" type="button" data-topic="${escapeAttr(topic)}">${escapeHtml(topic)}</button>`).join("")}
        </div>
      </section>
    `).join("");
    return;
  }

  if (!resources.length) {
    content.innerHTML = emptyState("book", "No resources found", "Try a broader search or a different block.", `<button class="btn ghost small" type="button" data-clear-library>Clear filters</button>`);
    return;
  }

  const groups = blocks
    .map(block => ({ block, items: resources.filter(item => item.block.id === block.id) }))
    .filter(group => group.items.length);
  content.innerHTML = groups.map(({ block, items }) => `
    <section class="library-group">
      <div class="library-group-head">
        <span class="group-num">${block.num}</span>
        <div class="group-copy"><h2>${escapeHtml(block.title)}</h2><p>${escapeHtml(block.range)} · ${items.length} ${items.length === 1 ? "resource" : "resources"}</p></div>
        <a class="group-link" href="roadmap.html#${block.id}">Block details ${icon("arrow-right")}</a>
      </div>
      <div class="resource-grid">
        ${items.map(({ label, url }) => `
          <a class="resource-card" href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer">
            <span class="resource-card-icon">${icon("link")}</span>
            <span class="resource-card-copy"><strong>${escapeHtml(label)}</strong><span>${escapeHtml(resourceHost(url))}</span></span>
            <span class="resource-card-arrow">${icon("arrow-up-right")}</span>
          </a>
        `).join("")}
      </div>
    </section>
  `).join("");
}

/* ---------- journal ---------- */
function monthLabel(key) {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(`${key}-01T12:00:00`));
}

function dateParts(value) {
  const date = new Date(`${value}T12:00:00`);
  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(date),
    weekday: new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(date)
  };
}

function renderJournalPage() {
  const minutes = state.logs.reduce((sum, log) => sum + Number(log.minutes || 0), 0);
  $("#journalSub").textContent = state.logs.length
    ? `${state.logs.length} ${state.logs.length === 1 ? "note" : "notes"} · ${minutes} minutes of focused work`
    : "A running record of what you learn, build, and debug.";

  const select = $("#journalBlockFilter");
  if (select && !select.options.length) {
    select.innerHTML = `<option value="all">All blocks</option>${blocks.map(block => `<option value="${block.id}">${block.num} · ${escapeHtml(block.title)}</option>`).join("")}`;
  }
  if (select) select.value = journalBlockFilter;
  const search = $("#journalSearch");
  if (search) search.value = journalSearch;

  renderJournalList();
  renderScratchpad();
}

function renderJournalList() {
  const query = journalSearch.trim().toLowerCase();
  const filtered = [...state.logs]
    .sort(sortLogs)
    .filter(log => {
      if (journalBlockFilter !== "all" && log.block !== blocks.find(block => block.id === journalBlockFilter)?.title) return false;
      if (!query) return true;
      return [log.note, log.block, log.date, displayDate(log.date, true)].some(value => String(value || "").toLowerCase().includes(query));
    });

  const list = $("#noteList");
  if (!filtered.length) {
    list.innerHTML = emptyState("pen", "No notes here", state.logs.length ? "Try a broader search or a different block." : "Log a session and the journal starts writing itself.", `<button class="btn ghost small" type="button" data-open-modal="log">Log a session</button>`);
    return;
  }

  const groups = new Map();
  filtered.forEach(log => {
    const key = log.date.slice(0, 7);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(log);
  });

  list.innerHTML = Array.from(groups.entries()).map(([key, logs]) => `
    <section class="note-month">
      <div class="note-month-head"><h2>${escapeHtml(monthLabel(key))}</h2><span>${logs.length} ${logs.length === 1 ? "note" : "notes"}</span></div>
      ${logs.map(log => {
        const parts = dateParts(log.date);
        return `
          <article class="note-card ${log.id === highlightNoteId ? "is-highlighted" : ""}" id="note-${log.id}">
            <div class="note-date" aria-hidden="true"><span class="note-day">${parts.day}</span><span class="note-month-short">${parts.month}</span></div>
            <div class="note-body">
              <div class="note-top">
                <span class="note-weekday">${parts.weekday}</span>
                <span class="note-dot" aria-hidden="true">·</span>
                <span>${Number(log.minutes)} min</span>
                ${log.block ? `<span class="chip mini">${escapeHtml(log.block)}</span>` : ""}
              </div>
              <p class="note-text">${escapeHtml(log.note)}</p>
              <div class="note-actions">
                <button class="note-action" type="button" data-edit-log="${log.id}">${icon("edit")} Edit</button>
                <button class="note-action danger" type="button" data-delete-log="${log.id}">${icon("trash")} Delete</button>
              </div>
            </div>
          </article>
        `;
      }).join("")}
    </section>
  `).join("");

  if (highlightNoteId) {
    const target = document.getElementById(`note-${highlightNoteId}`);
    if (target && !didScrollToHighlight) {
      didScrollToHighlight = true;
      requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "center" }));
    }
  }
}

function renderScratchpad() {
  const draft = state.posts[currentPostType] || "";
  const area = $("#postDraft");
  if (area) {
    area.value = draft;
    area.placeholder = "Keep a short draft here if you want to share something later.";
  }
  const count = $("#postCount");
  if (count) count.textContent = `${draft.length} characters`;
  $$("[data-post-type]").forEach(button => {
    const active = button.dataset.postType === currentPostType;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
}

/* ---------- review ---------- */
function renderReviewPage() {
  $("#reviewSub").textContent = `${state.mistakes.length} ${state.mistakes.length === 1 ? "mistake" : "mistakes"} and ${state.metrics.length} ${state.metrics.length === 1 ? "signal" : "signals"} logged.`;
  renderMistakes();
  renderMetrics();
}

function renderMistakes() {
  $("#mistakeCount").textContent = `${state.mistakes.length} logged`;
  const list = $("#mistakeList");
  if (!state.mistakes.length) {
    list.innerHTML = emptyState("activity", "No mistakes logged yet", "The useful ones live here — what broke, and what you'll try next.", `<button class="btn ghost small" type="button" data-open-modal="mistake">Log the first mistake</button>`);
    return;
  }
  list.innerHTML = [...state.mistakes].reverse().map(mistake => `
    <article class="mistake-card">
      <div class="mistake-top">
        <span class="chip">${escapeHtml(mistake.block || "General")}</span>
        <span class="mistake-date">${escapeHtml(displayDate(mistake.date, true))}</span>
        <span class="mistake-actions">
          <button class="icon-btn tiny" type="button" data-edit-mistake="${mistake.id}" aria-label="Edit mistake">${icon("edit")}</button>
          <button class="icon-btn tiny" type="button" data-delete-mistake="${mistake.id}" aria-label="Delete mistake">${icon("trash")}</button>
        </span>
      </div>
      <p class="mistake-quote">${escapeHtml(mistake.what)}</p>
      <p class="mistake-lesson"><span>Next</span>${escapeHtml(mistake.lesson)}</p>
    </article>
  `).join("");
}

function metricSeries(label) {
  return state.metrics
    .filter(metric => metric.label === label)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || Number(a.createdAt || 0) - Number(b.createdAt || 0));
}

function sparkline(series) {
  const values = series.map(metric => Number(metric.value)).filter(Number.isFinite);
  if (values.length < 2) return `<span class="spark-empty">single run</span>`;
  const width = 92;
  const height = 26;
  const pad = 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((value, index) => {
    const x = pad + (index / (values.length - 1)) * (width - pad * 2);
    const y = height - pad - ((value - min) / span) * (height - pad * 2);
    return { x, y };
  });
  const path = points.map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const last = points.at(-1);
  return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" aria-hidden="true"><polyline points="${path}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="2.2" fill="currentColor"/></svg>`;
}

function renderMetrics() {
  $("#metricCount").textContent = `${state.metrics.length} ${state.metrics.length === 1 ? "run" : "runs"}`;
  const list = $("#metricList");
  if (!state.metrics.length) {
    list.innerHTML = emptyState("target", "No signal yet", "Log an experiment result and a small trend appears here.", `<button class="btn ghost small" type="button" data-open-modal="metric">Log a metric</button>`);
    return;
  }
  list.innerHTML = [...state.metrics].reverse().map(metric => {
    const series = metricSeries(metric.label);
    const position = series.findIndex(item => item.id === metric.id);
    const upto = position >= 0 ? series.slice(0, position + 1) : series;
    const previous = position > 0 ? series[position - 1] : null;
    const delta = previous ? Number(metric.value) - Number(previous.value) : null;
    let deltaHtml = "";
    if (delta !== null && Number.isFinite(delta)) {
      const sign = delta > 0 ? "↑" : delta < 0 ? "↓" : "→";
      deltaHtml = `<span class="metric-delta">${sign} ${Math.abs(delta).toLocaleString("en-US", { maximumFractionDigits: 4 })}</span>`;
    }
    return `
      <article class="metric-card">
        <div class="metric-top">
          <div><p class="metric-label">${escapeHtml(metric.label)}</p><p class="metric-date">${escapeHtml(displayDate(metric.date, true))}</p></div>
          <span class="metric-actions">
            <button class="icon-btn tiny" type="button" data-edit-metric="${metric.id}" aria-label="Edit metric">${icon("edit")}</button>
            <button class="icon-btn tiny" type="button" data-delete-metric="${metric.id}" aria-label="Delete metric">${icon("trash")}</button>
          </span>
        </div>
        <div class="metric-main">
          <p class="metric-value">${escapeHtml(metric.value)}${deltaHtml}</p>
          ${sparkline(upto)}
        </div>
        ${metric.context ? `<p class="metric-context">${escapeHtml(metric.context)}</p>` : ""}
      </article>
    `;
  }).join("");
}

/* ---------- milestones ---------- */
function renderMilestonesPage() {
  const done = artifacts.filter(artifact => state.artifacts[artifact.id]).length;
  const percent = Math.round(done / artifacts.length * 100);
  $("#milestoneSub").textContent = `${done} of ${artifacts.length} checkpoints complete · ${percent}% of the finish-line rituals.`;
  $("#milestoneProgressChip").textContent = `${done} of ${artifacts.length} done`;
  $("#milestoneBar").style.width = `${percent}%`;
  $("#milestoneProgress").textContent = `${done} of ${artifacts.length}`;

  $("#artifactList").innerHTML = artifacts.map((artifact, index) => {
    const complete = Boolean(state.artifacts[artifact.id]);
    return `
      <label class="milestone-row ${complete ? "is-done" : ""}">
        <input type="checkbox" data-artifact="${artifact.id}" ${complete ? "checked" : ""} />
        <span class="milestone-box" aria-hidden="true">${icon("check")}</span>
        <span class="milestone-index">${String(index + 1).padStart(2, "0")}</span>
        <span class="milestone-copy">
          <span class="milestone-day">${escapeHtml(artifact.day)}</span>
          <strong>${escapeHtml(artifact.title)}</strong>
          <span class="milestone-desc">${escapeHtml(artifact.desc)}</span>
        </span>
        <span class="milestone-state">${complete ? "Done" : "Pending"}</span>
      </label>
    `;
  }).join("");

  const deliverables = $("#deliverableList");
  if (deliverables) {
    deliverables.innerHTML = blocks.map(block => {
      const stats = blockStats(block);
      const status = blockStatus(block);
      return `
        <a class="deliverable-row" href="roadmap.html#${block.id}">
          <span class="deliverable-num">${block.num}</span>
          <span class="deliverable-copy"><strong>${escapeHtml(block.title)}</strong><span>${escapeHtml(block.deliverable)}</span></span>
          <span class="deliverable-status is-${status}">${statusLabel(status)}</span>
          <span class="deliverable-percent">${stats.percent}%</span>
        </a>
      `;
    }).join("");
  }
}

/* ---------- dialogs ---------- */
function injectDialogs() {
  if ($("#entryModal")) return;
  document.body.insertAdjacentHTML("beforeend", `
    <dialog class="dialog" id="entryModal" aria-labelledby="modalTitle">
      <div class="dialog-head">
        <div><p class="eyebrow" id="modalEyebrow">Journal</p><h2 class="dialog-title" id="modalTitle">Log a session</h2></div>
        <button class="icon-btn" type="button" id="closeModal" aria-label="Close">${icon("x")}</button>
      </div>
      <form id="entryForm" class="dialog-form">
        <div class="form-fields" id="formFields"></div>
        <footer class="dialog-foot">
          <button class="btn ghost" type="button" id="cancelModal">Cancel</button>
          <button class="btn primary" type="submit" id="submitEntry">Save note</button>
        </footer>
      </form>
    </dialog>

    <dialog class="dialog dialog-sm" id="startModal" aria-labelledby="startModalTitle">
      <div class="dialog-head">
        <div><p class="eyebrow">Sprint</p><h2 class="dialog-title" id="startModalTitle">Set a start date</h2></div>
        <button class="icon-btn" type="button" id="closeStartModal" aria-label="Close">${icon("x")}</button>
      </div>
      <form id="startForm" class="dialog-form">
        <p class="dialog-copy">The sprint runs 70 days from this date. You can change it at any time.</p>
        <label class="field"><span>Start date</span><input type="date" id="startDateInput" name="startDate" /></label>
        <footer class="dialog-foot">
          <button class="btn ghost" type="button" id="clearStart">Clear</button>
          <span class="spacer"></span>
          <button class="btn ghost" type="button" id="cancelStart">Cancel</button>
          <button class="btn primary" type="submit">Save date</button>
        </footer>
      </form>
    </dialog>

    <dialog class="palette" id="paletteDialog" aria-label="Search Field Notes">
      <div class="palette-head">
        <span class="icon">${icon("search")}</span>
        <input id="paletteInput" type="text" placeholder="Search pages, blocks, resources, topics, notes…" autocomplete="off" spellcheck="false" />
        <kbd>esc</kbd>
      </div>
      <div class="palette-results" id="paletteResults"></div>
      <div class="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span></div>
    </dialog>
  `);
}

function showDialog(dialog) {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  document.body.classList.add("has-dialog");
}

function closeDialog(dialog) {
  if (dialog?.open) dialog.close();
}

function openModal(mode, options = {}) {
  modalMode = mode;
  editingLogId = options.logId || null;
  editingMistakeId = options.mistakeId || null;
  editingMetricId = options.metricId || null;
  const editingLog = editingLogId ? state.logs.find(log => log.id === editingLogId) : null;
  const editingMistake = editingMistakeId ? state.mistakes.find(item => item.id === editingMistakeId) : null;
  const editingMetric = editingMetricId ? state.metrics.find(item => item.id === editingMetricId) : null;
  const preferredBlock = editingLog?.block || editingMistake?.block || activeBlock().title;
  const blockOptions = blocks
    .map(block => `<option value="${escapeAttr(block.title)}" ${block.title === preferredBlock ? "selected" : ""}>${escapeHtml(block.title)}</option>`)
    .join("");

  const configs = {
    log: {
      eyebrow: editingLog ? "Journal · edit" : "Journal",
      title: editingLog ? "Edit note" : "Log a session",
      submit: editingLog ? "Save changes" : "Save note",
      fields: `
        <div class="form-row">
          <label class="field"><span>Date</span><input name="date" type="date" value="${editingLog?.date || localDateKey()}" required /></label>
          <label class="field"><span>Minutes</span><input name="minutes" type="number" min="1" max="1440" value="${editingLog?.minutes || 45}" required /></label>
        </div>
        <label class="field"><span>Block</span><select name="block">${blockOptions}</select></label>
        <label class="field"><span>What did you work on?</span><textarea name="note" rows="4" required placeholder="A sentence is enough.">${escapeHtml(editingLog?.note || "")}</textarea></label>
      `
    },
    mistake: {
      eyebrow: editingMistake ? "Review · edit" : "Review",
      title: editingMistake ? "Edit mistake" : "Log a mistake",
      submit: editingMistake ? "Save changes" : "Save mistake",
      fields: `
        <label class="field"><span>What happened?</span><textarea name="what" rows="3" required placeholder="What went wrong?">${escapeHtml(editingMistake?.what || "")}</textarea></label>
        <label class="field"><span>What will you try next?</span><textarea name="lesson" rows="3" required placeholder="A quick note for future you.">${escapeHtml(editingMistake?.lesson || "")}</textarea></label>
        <label class="field"><span>Block</span><select name="block">${blockOptions}</select></label>
      `
    },
    metric: {
      eyebrow: editingMetric ? "Review · edit" : "Review",
      title: editingMetric ? "Edit metric" : "Log a metric",
      submit: editingMetric ? "Save changes" : "Save metric",
      fields: `
        <div class="form-row">
          <label class="field"><span>Name</span><input name="label" required placeholder="Validation loss" value="${escapeAttr(editingMetric?.label || "")}" /></label>
          <label class="field"><span>Value</span><input name="value" required type="number" step="any" placeholder="2.41" value="${escapeAttr(editingMetric?.value ?? "")}" /></label>
        </div>
        <label class="field"><span>Context (optional)</span><textarea name="context" rows="3" placeholder="Model, hardware, or settings.">${escapeHtml(editingMetric?.context || "")}</textarea></label>
      `
    }
  };

  const config = configs[mode];
  $("#modalEyebrow").textContent = config.eyebrow;
  $("#modalTitle").textContent = config.title;
  $("#submitEntry").textContent = config.submit;
  $("#formFields").innerHTML = config.fields;
  showDialog($("#entryModal"));
  requestAnimationFrame(() => {
    const field = $("#formFields textarea, #formFields input");
    field?.focus({ preventScroll: true });
  });
}

function openStartModal() {
  $("#startDateInput").value = state.startDate || localDateKey();
  showDialog($("#startModal"));
  requestAnimationFrame(() => $("#startDateInput").focus({ preventScroll: true }));
}

/* ---------- toast ---------- */
function hideToast() {
  const toast = $("#toast");
  if (toast) toast.classList.remove("show");
}

function showToast(message, actionLabel = "", onAction = null) {
  const toast = $("#toast");
  if (!toast) return;
  toast.innerHTML = `<span>${escapeHtml(message)}</span>${actionLabel ? `<button type="button" id="toastAction">${escapeHtml(actionLabel)}</button>` : ""}`;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(hideToast, 5000);
  if (actionLabel && onAction) {
    $("#toastAction").addEventListener("click", () => {
      onAction();
      hideToast();
    });
  }
}

/* ---------- palette ---------- */
function paletteGroups(query) {
  const q = query.trim().toLowerCase();
  const matches = (...values) => !q || values.some(value => String(value || "").toLowerCase().includes(q));
  const current = activeBlock();

  const pages = PAGES
    .filter(page => matches(page.label, "page"))
    .map(page => ({ title: page.label, sub: "Page", href: page.href, icon: page.icon }));

  const blockItems = blocks
    .slice()
    .sort((a, b) => (a.id === current.id ? -1 : b.id === current.id ? 1 : 0))
    .filter(block => matches(block.title, block.deliverable, `block ${block.num}`, block.range))
    .slice(0, 5)
    .map(block => ({ title: `Block ${block.num} · ${block.title}`, sub: `${block.range} · ${block.deliverable}`, href: `roadmap.html#${block.id}`, icon: "layers" }));

  const resources = blocks.flatMap(block => block.resources.map(([label, url]) => ({ block, label, url })))
    .filter(item => matches(item.label, item.url, item.block.title))
    .slice(0, 6)
    .map(item => ({ title: item.label, sub: `${item.block.num} · ${item.block.title}`, href: item.url, icon: "link", external: true }));

  const topics = blocks.flatMap(block => {
    if (!block.topicGroups?.length) {
      return blockTopics(block).map(topic => ({ block, topic }));
    }
    return block.topicGroups.flatMap(group => {
      const items = group.topics.map(topic => ({ block, topic, group: group.title }));
      if (q && group.title.toLowerCase().includes(q) && !group.topics.some(topic => topic.toLowerCase().includes(q))) {
        items.unshift({ block, topic: group.title });
      }
      return items;
    });
  })
    .filter(item => matches(item.topic, item.block.title))
    .slice(0, 6)
    .map(item => ({
      title: item.topic,
      sub: `${item.block.num} · ${item.block.title}${item.group ? ` · ${item.group}` : ""}`,
      href: `resources.html?q=${encodeURIComponent(item.topic)}`,
      icon: "book"
    }));

  const notes = [...state.logs].sort(sortLogs)
    .filter(log => matches(log.note, log.block, log.date))
    .slice(0, 5)
    .map(log => ({ title: truncate(log.note, 70), sub: `${displayDate(log.date, true)} · ${Number(log.minutes)} min${log.block ? ` · ${log.block}` : ""}`, href: `journal.html?note=${encodeURIComponent(log.id)}`, icon: "pen" }));

  const groups = [
    { label: "Pages", items: pages },
    { label: "Blocks", items: blockItems },
    { label: "Resources", items: resources },
    { label: "Topics", items: topics },
    { label: "Notes", items: notes }
  ];
  return q ? groups : groups.filter(group => group.label === "Pages" || group.label === "Blocks");
}

function renderPalette(query) {
  const groups = paletteGroups(query).filter(group => group.items.length);
  const results = $("#paletteResults");
  if (!groups.length) {
    results.innerHTML = emptyState("search", "No matches", "Try a block name, a topic, a resource, or a word from a note.");
    paletteSelection = 0;
    return;
  }
  results.innerHTML = groups.map(group => `
    <div class="palette-group">
      <p class="palette-group-label">${group.label}</p>
      ${group.items.map(item => `
        <a class="palette-item" href="${escapeAttr(item.href)}" ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ""}>
          <span class="palette-item-icon">${icon(item.icon)}</span>
          <span class="palette-item-copy"><span class="palette-item-title">${escapeHtml(item.title)}</span><span class="palette-item-sub">${escapeHtml(item.sub)}</span></span>
          <span class="palette-item-kind">${group.label.slice(0, -1)}</span>
        </a>
      `).join("")}
    </div>
  `).join("");
  paletteSelection = 0;
  updatePaletteSelection();
}

function updatePaletteSelection() {
  const items = $$(".palette-item", $("#paletteResults"));
  items.forEach((item, index) => item.classList.toggle("is-active", index === paletteSelection));
  items[paletteSelection]?.scrollIntoView({ block: "nearest" });
}

function movePaletteSelection(delta) {
  const items = $$(".palette-item", $("#paletteResults"));
  if (!items.length) return;
  paletteSelection = (paletteSelection + delta + items.length) % items.length;
  updatePaletteSelection();
}

function openPalette() {
  const dialog = $("#paletteDialog");
  if (!dialog) return;
  $("#paletteInput").value = "";
  renderPalette("");
  showDialog(dialog);
  requestAnimationFrame(() => $("#paletteInput").focus({ preventScroll: true }));
}

function activatePaletteSelection() {
  $$(".palette-item", $("#paletteResults"))[paletteSelection]?.click();
}

/* ---------- actions ---------- */
function openNav() {
  document.body.classList.add("nav-open");
  $("#scrim")?.classList.add("is-open");
  $("#mobileMenu")?.setAttribute("aria-expanded", "true");
}

function closeNav() {
  document.body.classList.remove("nav-open");
  $("#scrim")?.classList.remove("is-open");
  $("#mobileMenu")?.setAttribute("aria-expanded", "false");
}

function deleteLog(id) {
  const index = state.logs.findIndex(log => log.id === id);
  if (index === -1) return;
  const removed = state.logs[index];
  state.logs.splice(index, 1);
  saveState();
  renderPage();
  showToast("Note deleted.", "Undo", () => {
    state.logs.splice(Math.min(index, state.logs.length), 0, removed);
    saveState();
    renderPage();
    showToast("Note restored.");
  });
}

function deleteMistake(id) {
  const index = state.mistakes.findIndex(item => item.id === id);
  if (index === -1) return;
  const removed = state.mistakes[index];
  state.mistakes.splice(index, 1);
  saveState();
  renderPage();
  showToast("Mistake deleted.", "Undo", () => {
    state.mistakes.splice(Math.min(index, state.mistakes.length), 0, removed);
    saveState();
    renderPage();
    showToast("Mistake restored.");
  });
}

function deleteMetric(id) {
  const index = state.metrics.findIndex(item => item.id === id);
  if (index === -1) return;
  const removed = state.metrics[index];
  state.metrics.splice(index, 1);
  saveState();
  renderPage();
  showToast("Metric deleted.", "Undo", () => {
    state.metrics.splice(Math.min(index, state.metrics.length), 0, removed);
    saveState();
    renderPage();
    showToast("Metric restored.");
  });
}

async function copyDraft() {
  const value = $("#postDraft")?.value || "";
  if (!value.trim()) {
    showToast("Nothing to copy yet.");
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    showToast("Draft copied.");
  } catch {
    showToast("Select and copy the draft manually.");
  }
}

/* ---------- events ---------- */
function initializeEvents() {
  document.addEventListener("click", event => {
    const target = event.target;

    const modalTrigger = target.closest("[data-open-modal]");
    if (modalTrigger) {
      openModal(modalTrigger.dataset.openModal);
      return;
    }
    if (target.closest("[data-open-start]")) {
      openStartModal();
      return;
    }
    if (target.closest("[data-theme-toggle]")) {
      setTheme(currentTheme() === "paper" ? "dusk" : "paper");
      return;
    }
    if (target.closest("#mobileMenu")) {
      openNav();
      return;
    }
    if (target.closest("#sidebarClose") || target.closest("#scrim")) {
      closeNav();
      return;
    }
    if (target.closest("#resetData")) {
      if (!window.confirm("Clear all tracker data saved in this browser? This cannot be undone.")) return;
      state = blankState();
      saveState();
      openBlocks.clear();
      openBlocks.add(activeBlock().id);
      renderPage();
      showToast("Tracker data cleared.");
      return;
    }
    if (target.closest("#searchTrigger")) {
      openPalette();
      return;
    }
    if (target.closest("#expandAll")) {
      const allOpen = blocks.every(block => openBlocks.has(block.id));
      setAllBlocks(!allOpen);
      return;
    }
    if (target.closest("#clearStart")) {
      state.startDate = "";
      saveState();
      closeDialog($("#startModal"));
      renderPage();
      showToast("Start date cleared.");
      return;
    }
    if (target.closest("#copyDraft")) {
      copyDraft();
      return;
    }
    if (target.closest("[data-clear-library]")) {
      resourceSearch = "";
      resourceBlockFilter = "all";
      const search = $("#resourceSearch");
      if (search) search.value = "";
      const select = $("#resourceBlockFilter");
      if (select) select.value = "all";
      renderLibrary();
      return;
    }

    const blockToggle = target.closest("[data-block-toggle]");
    if (blockToggle) {
      toggleBlock(blockToggle.dataset.blockToggle);
      return;
    }
    const jump = target.closest("[data-jump]");
    if (jump) {
      jumpToBlock(jump.dataset.jump);
      return;
    }
    const filter = target.closest("[data-filter]");
    if (filter) {
      roadmapFilter = filter.dataset.filter;
      renderRoadmapPage();
      return;
    }
    const tab = target.closest("[data-library-tab]");
    if (tab) {
      libraryTab = tab.dataset.libraryTab;
      renderLibrary();
      return;
    }
    const topic = target.closest("[data-topic]");
    if (topic) {
      resourceSearch = topic.dataset.topic;
      libraryTab = "resources";
      const search = $("#resourceSearch");
      if (search) search.value = resourceSearch;
      renderLibrary();
      search?.focus();
      return;
    }
    const postTab = target.closest("[data-post-type]");
    if (postTab) {
      currentPostType = postTab.dataset.postType;
      renderScratchpad();
      return;
    }
    const editLog = target.closest("[data-edit-log]");
    if (editLog) {
      openModal("log", { logId: editLog.dataset.editLog });
      return;
    }
    const editMistake = target.closest("[data-edit-mistake]");
    if (editMistake) {
      openModal("mistake", { mistakeId: editMistake.dataset.editMistake });
      return;
    }
    const editMetric = target.closest("[data-edit-metric]");
    if (editMetric) {
      openModal("metric", { metricId: editMetric.dataset.editMetric });
      return;
    }
    const removeLog = target.closest("[data-delete-log]");
    if (removeLog) {
      deleteLog(removeLog.dataset.deleteLog);
      return;
    }
    const removeMistake = target.closest("[data-delete-mistake]");
    if (removeMistake) {
      deleteMistake(removeMistake.dataset.deleteMistake);
      return;
    }
    const removeMetric = target.closest("[data-delete-metric]");
    if (removeMetric) {
      deleteMetric(removeMetric.dataset.deleteMetric);
      return;
    }
  });

  document.addEventListener("change", event => {
    const task = event.target.closest("input[data-task]");
    if (task) {
      state.tasks[task.dataset.task] = task.checked;
      saveState();
      renderPage();
      requestAnimationFrame(() => {
        document.querySelector(`[data-task="${task.dataset.task}"]`)?.focus({ preventScroll: true });
      });
      return;
    }
    const artifact = event.target.closest("input[data-artifact]");
    if (artifact) {
      state.artifacts[artifact.dataset.artifact] = artifact.checked;
      saveState();
      renderPage();
      requestAnimationFrame(() => {
        document.querySelector(`[data-artifact="${artifact.dataset.artifact}"]`)?.focus({ preventScroll: true });
      });
    }
  });

  $("#entryForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (modalMode === "log") {
      const existing = editingLogId ? state.logs.find(log => log.id === editingLogId) : null;
      const entry = {
        id: editingLogId || newId("log"),
        date: data.date,
        minutes: Number(data.minutes),
        block: data.block,
        note: String(data.note || "").trim(),
        createdAt: existing?.createdAt || Date.now()
      };
      if (editingLogId) state.logs = state.logs.map(log => log.id === editingLogId ? entry : log);
      else state.logs.push(entry);
      showToast(editingLogId ? "Note updated." : "Session logged.");
    } else if (modalMode === "mistake") {
      const existing = editingMistakeId ? state.mistakes.find(item => item.id === editingMistakeId) : null;
      const entry = {
        id: editingMistakeId || newId("mistake"),
        what: String(data.what || "").trim(),
        lesson: String(data.lesson || "").trim(),
        block: data.block,
        date: existing?.date || localDateKey(),
        createdAt: existing?.createdAt || Date.now()
      };
      if (editingMistakeId) state.mistakes = state.mistakes.map(item => item.id === editingMistakeId ? entry : item);
      else state.mistakes.push(entry);
      showToast(editingMistakeId ? "Mistake updated." : "Mistake logged.");
    } else if (modalMode === "metric") {
      const existing = editingMetricId ? state.metrics.find(item => item.id === editingMetricId) : null;
      const entry = {
        id: editingMetricId || newId("metric"),
        label: String(data.label || "").trim(),
        value: String(data.value || "").trim(),
        context: String(data.context || "").trim(),
        date: existing?.date || localDateKey(),
        createdAt: existing?.createdAt || Date.now()
      };
      if (editingMetricId) state.metrics = state.metrics.map(item => item.id === editingMetricId ? entry : item);
      else state.metrics.push(entry);
      showToast(editingMetricId ? "Metric updated." : "Metric logged.");
    }
    editingLogId = null;
    editingMistakeId = null;
    editingMetricId = null;
    saveState();
    closeDialog($("#entryModal"));
    renderPage();
  });

  $("#startForm").addEventListener("submit", event => {
    event.preventDefault();
    state.startDate = $("#startDateInput").value;
    saveState();
    openBlocks.add(activeBlock().id);
    closeDialog($("#startModal"));
    renderPage();
    showToast(state.startDate ? "Start date saved." : "Start date cleared.");
  });

  $("#closeModal").addEventListener("click", () => closeDialog($("#entryModal")));
  $("#cancelModal").addEventListener("click", () => closeDialog($("#entryModal")));
  $("#closeStartModal").addEventListener("click", () => closeDialog($("#startModal")));
  $("#cancelStart").addEventListener("click", () => closeDialog($("#startModal")));

  $$("dialog").forEach(dialog => {
    dialog.addEventListener("close", () => {
      if (!document.querySelector("dialog[open]")) document.body.classList.remove("has-dialog");
    });
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) dialog.close();
    });
  });

  const paletteInput = $("#paletteInput");
  paletteInput.addEventListener("input", event => renderPalette(event.target.value));
  paletteInput.addEventListener("keydown", event => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      movePaletteSelection(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      movePaletteSelection(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      activatePaletteSelection();
    } else if (event.key === "Escape") {
      closeDialog($("#paletteDialog"));
    }
  });
  $("#paletteResults").addEventListener("click", event => {
    if (event.target.closest(".palette-item")) closeDialog($("#paletteDialog"));
  });

  $("#resourceSearch")?.addEventListener("input", event => {
    resourceSearch = event.target.value;
    renderLibrary();
  });
  $("#resourceBlockFilter")?.addEventListener("change", event => {
    resourceBlockFilter = event.target.value;
    renderLibrary();
  });
  $("#journalSearch")?.addEventListener("input", event => {
    journalSearch = event.target.value;
    renderJournalList();
  });
  $("#journalBlockFilter")?.addEventListener("change", event => {
    journalBlockFilter = event.target.value;
    renderJournalList();
  });
  $("#postDraft")?.addEventListener("input", event => {
    state.posts[currentPostType] = event.target.value;
    saveState();
    $("#postCount").textContent = `${event.target.value.length} characters`;
  });

  const ruler = $("#sprintRuler");
  const tip = $("#rulerTip");
  if (ruler && tip) {
    const showTip = cell => {
      const date = cell.dataset.date;
      const minutes = Number(cell.dataset.minutes || 0);
      tip.textContent = `Day ${String(cell.dataset.day).padStart(2, "0")} · ${displayDate(date, true)} · ${minutes ? `${minutes} min` : "no session"}`;
      tip.hidden = false;
      tip.style.left = `${cell.offsetLeft + cell.offsetWidth / 2}px`;
      tip.style.top = `${cell.offsetTop - 6}px`;
    };
    ruler.addEventListener("pointermove", event => {
      const cell = event.target.closest(".ruler-cell");
      if (cell) showTip(cell);
    });
    ruler.addEventListener("pointerleave", () => { tip.hidden = true; });
    ruler.addEventListener("focusin", event => {
      const cell = event.target.closest(".ruler-cell");
      if (cell) showTip(cell);
    });
    ruler.addEventListener("focusout", () => { tip.hidden = true; });
    ruler.addEventListener("click", event => {
      const cell = event.target.closest(".ruler-cell");
      if (!cell) return;
      window.location.href = `roadmap.html#${cell.dataset.block}`;
    });
  }

  document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      const dialog = $("#paletteDialog");
      if (dialog.open) closeDialog(dialog);
      else openPalette();
      return;
    }
    if (event.key === "Escape") {
      closeNav();
      return;
    }
    const blockSummary = event.target.closest?.("[data-block-toggle]");
    if (blockSummary && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      toggleBlock(blockSummary.dataset.blockToggle);
      return;
    }
    const tag = document.activeElement?.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable;
    if (typing || $("dialog[open]") || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key.toLowerCase() === "n") {
      event.preventDefault();
      openModal("log");
    } else if (event.key === "/") {
      const search = $("#resourceSearch") || $("#journalSearch");
      if (search) {
        event.preventDefault();
        search.focus();
      }
    }
  });

  window.addEventListener("hashchange", () => {
    if (pageId === "roadmap") openBlockFromHash();
  });
}

/* ---------- init ---------- */
function renderPage() {
  const renderers = {
    overview: renderOverview,
    roadmap: renderRoadmapPage,
    resources: renderResourcesPage,
    journal: renderJournalPage,
    review: renderReviewPage,
    milestones: renderMilestonesPage
  };
  renderers[pageId]?.();
  hydrateIcons();
  refreshShell();
}

function init() {
  const params = new URLSearchParams(location.search);
  if (params.get("q")) {
    resourceSearch = params.get("q");
    journalSearch = params.get("q");
  }
  const blockParam = params.get("block");
  if (blockParam && blocks.some(block => block.id === blockParam)) {
    resourceBlockFilter = blockParam;
    journalBlockFilter = blockParam;
  }
  if (params.get("note")) highlightNoteId = params.get("note");

  injectDialogs();
  injectAmbient();
  renderShell();
  renderPage();
  injectDock();
  setupReveal();
  setupScrollChrome();
  setupPointerEffects();
  initializeEvents();
  if (pageId === "roadmap") openBlockFromHash();
}

init();

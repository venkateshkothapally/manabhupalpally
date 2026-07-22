// Admin Dashboard — vanilla JS. Single source of truth for all website content.
// Renders into #app-root, replacing the public portal. Exits via callback.
import type { ContentData, PageData, CategoryData, CardData } from "@/lib/content";
import { ICON } from "@/lib/portal-icons";

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function esc(s: unknown): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
}

// Admin state
interface AdminState {
  view: string; // dashboard | pages | categories | cards | settings | data
  content: ContentData | null;
  pageFilter: string; // for categories/cards
  categoryFilter: string;
  search: string;
  selected: Set<string>;
  onExit: () => void;
}
const aState: AdminState = {
  view: "dashboard",
  content: null,
  pageFilter: "",
  categoryFilter: "",
  search: "",
  selected: new Set(),
  onExit: () => {},
};

// Extra admin icons
const AICON = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>`,
  pages: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
  categories: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 5h20M2 12h20M2 19h20"/></svg>`,
  cards: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M9 21V9"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
  data: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5v14"/></svg>`,
  up: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
  down: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  copy: ICON.copy,
  download: ICON.download,
  upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  refresh: ICON.refresh,
};

// ---------- DOM helpers ----------
function el(tag: string, attrs: Record<string, string> = {}, html = ""): HTMLElement {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  if (html) e.innerHTML = html;
  return e;
}
function $(sel: string, r: ParentNode = document): HTMLElement | null { return r.querySelector(sel); }
function $all(sel: string, r: ParentNode = document): NodeListOf<HTMLElement> { return r.querySelectorAll(sel); }

function toast(msg: string, type = ""): void {
  let c = $(".toast-container") as HTMLElement | null;
  if (!c) { c = el("div", { class: "toast-container" }); document.body.appendChild(c); }
  const t = el("div", { class: `toast ${type}` }, msg);
  c.appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity 0.2s"; setTimeout(() => t.remove(), 200); }, 2500);
}

// ---------- API helpers ----------
async function api(url: string, opts: RequestInit = {}): Promise<any> {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}
async function reloadContent(): Promise<void> {
  const data = await api("/api/content");
  aState.content = data;
}

// ---------- Main render ----------
export async function renderAdmin(
  root: HTMLElement,
  content: ContentData | null,
  onExit: () => void
): Promise<void> {
  aState.content = content;
  aState.onExit = onExit;
  if (!aState.content) await reloadContent();
  root.innerHTML = buildShell();
  bindShell();
  renderView("dashboard");
}

function buildShell(): string {
  const s = aState.content?.settings || {};
  return `<div class="admin-root">
    <header class="admin-topbar">
      <div class="admin-topbar-inner">
        <div class="admin-brand">
          <div class="logo-mark">${esc(s.logoLetter || "V")}</div>
          <div>
            <div class="admin-brand-text">${esc(s.siteName || "Venkat Insights")}</div>
            <div class="admin-brand-sub">Control Panel</div>
          </div>
        </div>
        <div class="admin-topbar-actions">
          <button class="btn btn-outline btn-sm" id="adm-preview">${AICON.eye} <span class="hidden-sm">Live Preview</span></button>
          <button class="btn btn-outline btn-sm" id="adm-logout" style="color:var(--danger)">Logout</button>
          <button class="btn btn-primary btn-sm" id="adm-exit">← Back to Site</button>
        </div>
      </div>
    </header>
    <div class="admin-body">
      <aside class="admin-sidebar" id="adm-sidebar">
        <div class="admin-sidebar-group">
          <div class="admin-sidebar-label">Manage</div>
          ${sideLink("dashboard", "Dashboard", AICON.dashboard)}
          ${sideLink("pages", "Pages", AICON.pages)}
          ${sideLink("categories", "Categories", AICON.categories)}
          ${sideLink("cards", "Cards", AICON.cards)}
          ${sideLink("articles", "Articles & News", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z"/></svg>`)}
          ${sideLink("updates", "Latest Updates", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18 14.158V11a6.002 6.002 0 0 0-4-5.659V5a2 2 0 1 0-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9"/></svg>`)}
        </div>
        <div class="admin-sidebar-group">
          <div class="admin-sidebar-label">Publishing</div>
          ${sideLink("social", "Social Media", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>`)}
          ${sideLink("newspapers", "Newspaper Logos", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/></svg>`)}
          ${sideLink("legal", "Legal Pages", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>`)}
          ${sideLink("about-settings", "About & Support", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>`)}
        </div>
        <div class="admin-sidebar-group">
          <div class="admin-sidebar-label">Engagement</div>
          ${sideLink("ads", "Advertisements", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M6 9h6v2H6zM6 13h4v2H6z"/></svg>`)}
          ${sideLink("analytics", "Analytics", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`)}
          ${sideLink("newsletter", "Newsletter", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 8.5V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.5"/><path d="m22 8.5-10 7L2 8.5"/><path d="M2 8.5 10 2h4l8 6.5"/></svg>`)}
        </div>
        <div class="admin-sidebar-group">
          <div class="admin-sidebar-label">System</div>
          ${sideLink("settings", "Website Settings", AICON.settings)}
          ${sideLink("maintenance", "Maintenance Mode", `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`)}
          ${sideLink("data", "Import / Export", AICON.data)}
        </div>
        <div class="admin-sidebar-group">
          <button class="admin-side-link" id="adm-reseed" style="color:var(--danger)"><span class="asl-icon">⚠</span>Reset to Original</button>
        </div>
      </aside>
      <main class="admin-content" id="adm-content"></main>
    </div>
    <div class="adm-drawer" id="adm-drawer">
      <div class="adm-drawer-overlay" onclick="admin.closeDrawer()"></div>
      <div class="adm-drawer-panel" id="adm-drawer-panel"></div>
    </div>
    <div class="adm-preview-badge" id="adm-preview-badge" hidden>Live Preview Active</div>
  </div>`;
}
function sideLink(view: string, label: string, icon: string): string {
  return `<button class="admin-side-link" data-side="${view}" onclick="admin.go('${view}')"><span class="asl-icon">${icon}</span>${label}</button>`;
}

function bindShell(): void {
  $("#adm-exit")!.addEventListener("click", () => aState.onExit());
  $("#adm-logout")!.addEventListener("click", async () => {
    try { await fetch("/api/admin/auth", { method: "DELETE" }); } catch {}
    aState.onExit();
  });
  $("#adm-preview")!.addEventListener("click", togglePreview);
  $("#adm-reseed")!.addEventListener("click", async () => {
    if (!confirm("This will WIPE all content and restore the original data. Continue?")) return;
    try {
      await api("/api/admin/seed", { method: "POST" });
      await reloadContent();
      toast("Database reset to original data", "success");
      renderView(aState.view);
    } catch { toast("Reset failed", "error"); }
  });
}

// ---------- View router ----------
function renderView(view: string): void {
  aState.view = view;
  aState.selected.clear();
  $all("[data-side]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-side") === view));
  const content = $("#adm-content")!;
  content.innerHTML = "";
  if (view === "dashboard") renderDashboard(content);
  else if (view === "pages") renderPages(content);
  else if (view === "categories") renderCategories(content);
  else if (view === "cards") renderCards(content);
  else if (view === "articles") renderArticles(content);
  else if (view === "social") renderSocial(content);
  else if (view === "updates") renderUpdates(content);
  else if (view === "newspapers") renderNewspapers(content);
  else if (view === "legal") renderLegal(content);
  else if (view === "about-settings") renderAboutSettings(content);
  else if (view === "ads") renderAds(content);
  else if (view === "analytics") renderAnalytics(content);
  else if (view === "newsletter") renderNewsletter(content);
  else if (view === "maintenance") renderMaintenance(content);
  else if (view === "settings") renderSettings(content);
  else if (view === "data") renderData(content);
}

// ---------- DASHBOARD ----------
function renderDashboard(c: HTMLElement): void {
  const pages = aState.content?.pages || [];
  const totalCats = pages.reduce((s, p) => s + p.categories.length, 0);
  const totalCards = pages.reduce((s, p) => s + p.categories.reduce((ss, cat) => ss + cat.cards.length, 0), 0);
  const totalLinks = totalCards; // every card has a link
  const totalArticles = (aState.content?.articles || []).length;
  const stats = [
    ["📄".toString(), pages.filter((p) => !p.isHome).length, "Pages", "acc-primary"],
    ["📁", totalCats, "Categories", "acc-amber"],
    ["🗂️", totalCards, "Cards", "acc-emerald"],
    ["📰", totalArticles, "Articles", "acc-purple"],
  ];
  // recent cards (by createdAt desc)
  const allCards: { card: CardData; page: string; cat: string }[] = [];
  for (const p of pages) for (const cat of p.categories) for (const card of cat.cards)
    allCards.push({ card, page: p.title, cat: cat.title });
  allCards.sort((a, b) => (b.card.createdAt > a.card.createdAt ? 1 : -1));
  const recent = allCards.slice(0, 6);

  c.innerHTML = `
    <div style="margin-bottom:20px"><h1 style="margin:0;font-size:24px;font-weight:800">Dashboard</h1><p style="margin:4px 0 0;font-size:14px;color:var(--fg-soft)">Website overview — the single source of truth for ${esc(aState.content?.settings.siteName || "your site")}</p></div>
    <div class="adm-stat-grid">
      ${stats.map(([icon, val, lbl, acc]) => `<div class="adm-stat"><div class="adm-stat-icon ${acc}">${icon}</div><div class="adm-stat-val">${val}</div><div class="adm-stat-lbl">${lbl}</div></div>`).join("")}
    </div>
    <div style="display:grid;grid-template-columns:1fr;gap:20px" class="grid-cards grid-2">
      <div class="adm-panel">
        <div class="adm-panel-head"><div><h3>Recently Added Items</h3><p>Latest cards across all pages</p></div><button class="btn btn-outline btn-sm" onclick="admin.go('cards')">View all</button></div>
        <div class="adm-panel-body">
          <ul class="adm-list">
            ${recent.map((r) => `<li>
              <div class="adm-list-icon">${esc(r.card.icon || "🗂️")}</div>
              <div style="flex:1;min-width:0"><div class="adm-list-title">${esc(r.card.title)}</div><div class="adm-list-meta">${esc(r.page)} · ${esc(r.cat)}</div></div>
              <span class="pill ${r.card.published ? "pill-on" : "pill-off"}">${r.card.published ? "Published" : "Draft"}</span>
            </li>`).join("") || `<li><div class="adm-list-meta">No items yet</div></li>`}
          </ul>
        </div>
      </div>
      <div class="adm-panel">
        <div class="adm-panel-head"><div><h3>Pages Overview</h3><p>Content distribution by page</p></div></div>
        <div class="adm-panel-body">
          <ul class="adm-list">
            ${pages.filter((p) => !p.isHome).map((p) => {
              const cards = p.categories.reduce((s, c) => s + c.cards.length, 0);
              return `<li>
                <div class="adm-list-icon">${esc(p.icon)}</div>
                <div style="flex:1;min-width:0"><div class="adm-list-title">${esc(p.title)}</div><div class="adm-list-meta">${p.categories.length} categories · ${cards} cards</div></div>
                <span class="pill ${p.visible ? "pill-on" : "pill-off"}">${p.visible ? "Visible" : "Hidden"}</span>
              </li>`;
            }).join("")}
          </ul>
        </div>
      </div>
    </div>
    <div class="adm-panel">
      <div class="adm-panel-head"><div><h3>Quick Actions</h3><p>Common management tasks</p></div></div>
      <div class="adm-panel-body" style="display:flex;flex-wrap:wrap;gap:10px">
        <button class="btn btn-primary btn-sm" onclick="admin.go('pages')">${AICON.plus} Add Page</button>
        <button class="btn btn-outline btn-sm" onclick="admin.go('categories')">${AICON.plus} Add Category</button>
        <button class="btn btn-outline btn-sm" onclick="admin.go('cards')">${AICON.plus} Add Card</button>
        <button class="btn btn-outline btn-sm" onclick="admin.go('settings')">Edit Settings</button>
        <button class="btn btn-outline btn-sm" onclick="admin.go('data')">Export Backup</button>
      </div>
    </div>
  `;
}

// ---------- PAGES ----------
async function renderPages(c: HTMLElement): Promise<void> {
  c.innerHTML = `<div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:22px;font-weight:800">Page Management</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Add, edit, reorder, publish or hide pages</p></div><button class="btn btn-primary btn-sm" id="pg-add">${AICON.plus} Add Page</button></div><div id="pg-table-wrap"><div class="note-box">Loading pages…</div></div>`;
  $("#pg-add")!.addEventListener("click", () => openPageDrawer(null));
  await loadPagesTable();
}
async function loadPagesTable(): Promise<void> {
  const wrap = $("#pg-table-wrap")!;
  try {
    const data = await api("/api/admin/pages");
    const pages = data.pages;
    wrap.innerHTML = `<div class="adm-table-wrap"><table class="adm-table">
      <thead><tr><th>Page</th><th>Slug</th><th>Categories</th><th>Order</th><th>Visible</th><th>Published</th><th style="text-align:right">Actions</th></tr></thead>
      <tbody>${pages.map((p: any) => `<tr>
        <td><div class="cell-title">${esc(p.icon)} ${esc(p.title)}</div><div class="cell-sub">${esc(p.subtitle || "")}</div></td>
        <td><code style="font-size:11px">${esc(p.slug)}</code></td>
        <td>${p._count?.categories ?? p.categories.length}</td>
        <td>${p.order}</td>
        <td><span class="adm-toggle ${p.visible ? "on" : ""}" onclick="admin.toggle('page','${p.id}','visible',${!p.visible})"></span></td>
        <td><span class="pill ${p.published ? "pill-on" : "pill-off"}">${p.published ? "Published" : "Draft"}</span></td>
        <td><div class="adm-row-actions" style="justify-content:flex-end">
          <button class="adm-row-btn" onclick="admin.move('page','${p.id}','up')" title="Move up">${AICON.up}</button>
          <button class="adm-row-btn" onclick="admin.move('page','${p.id}','down')" title="Move down">${AICON.down}</button>
          <button class="adm-row-btn" onclick="admin.editPage('${p.id}')" title="Edit">${AICON.edit}</button>
          <button class="adm-row-btn" onclick="admin.duplicate('page','${p.id}')" title="Duplicate">${AICON.copy}</button>
          <button class="adm-row-btn danger" onclick="admin.del('page','${p.id}','${esc(p.title)}')" title="Delete">${AICON.trash}</button>
        </div></td>
      </tr>`).join("")}</tbody>
    </table></div>`;
  } catch { wrap.innerHTML = `<div class="note-box">Failed to load pages</div>`; }
}
function openPageDrawer(page: any): void {
  const isEdit = !!page;
  openDrawer(isEdit ? "Edit Page" : "Add Page", `
    <form id="pg-form" class="adm-form-grid">
      <div class="adm-field"><label>Title</label><input name="title" required value="${esc(page?.title || "")}" /></div>
      <div class="adm-field"><label>Slug</label><input name="slug" value="${esc(page?.slug || "")}" placeholder="auto-generated" /></div>
      <div class="adm-field"><label>Subtitle</label><input name="subtitle" value="${esc(page?.subtitle || "")}" /></div>
      <div class="adm-field"><label>Icon (emoji)</label><input name="icon" value="${esc(page?.icon || "📄")}" /></div>
      <div class="adm-field adm-form-full"><label>Description</label><textarea name="description">${esc(page?.description || "")}</textarea></div>
      <div class="adm-field"><label>Color</label><select name="color">${["primary","amber","emerald","rose","purple","cyan"].map((c)=>`<option value="${c}" ${page?.color===c?"selected":""}>${c}</option>`).join("")}</select></div>
      <div class="adm-field"><label>Order</label><input name="order" type="number" value="${page?.order ?? 0}" /></div>
      <div class="adm-check-row"><input type="checkbox" name="visible" ${page?.visible !== false ? "checked" : ""} /><label>Visible</label></div>
      <div class="adm-check-row"><input type="checkbox" name="published" ${page?.published !== false ? "checked" : ""} /><label>Published</label></div>
    </form>
  `, async () => {
    const form = $("#pg-form") as HTMLFormElement;
    const fd = new FormData(form);
    const body = Object.fromEntries(fd.entries());
    body.visible = !!fd.get("visible"); body.published = !!fd.get("published");
    body.order = parseInt(body.order as string, 10) || 0;
    try {
      if (isEdit) await api(`/api/admin/pages?id=${page.id}`, { method: "PUT", body: JSON.stringify(body) });
      else await api("/api/admin/pages", { method: "POST", body: JSON.stringify(body) });
      toast("Page saved", "success"); closeDrawer(); await reloadContent(); await loadPagesTable();
    } catch (e: any) { toast(e.message, "error"); }
  });
}

// ---------- CATEGORIES ----------
async function renderCategories(c: HTMLElement): Promise<void> {
  const pages = aState.content?.pages || [];
  c.innerHTML = `<div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:22px;font-weight:800">Category Management</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Organize categories within pages</p></div><button class="btn btn-primary btn-sm" id="cat-add">${AICON.plus} Add Category</button></div>
    <div class="adm-toolbar"><select class="adm-select" id="cat-page-filter"><option value="">All Pages</option>${pages.map((p)=>`<option value="${p.id}" ${aState.pageFilter===p.id?"selected":""}>${esc(p.title)}</option>`).join("")}</select></div>
    <div id="cat-table-wrap"><div class="note-box">Loading…</div></div>`;
  $("#cat-add")!.addEventListener("click", () => openCategoryDrawer(null));
  $("#cat-page-filter")!.addEventListener("change", (e) => { aState.pageFilter = (e.target as HTMLSelectElement).value; loadCategoriesTable(); });
  await loadCategoriesTable();
}
async function loadCategoriesTable(): Promise<void> {
  const wrap = $("#cat-table-wrap")!;
  const url = aState.pageFilter ? `/api/admin/categories?pageId=${aState.pageFilter}` : "/api/admin/categories";
  try {
    const data = await api(url);
    const pages = aState.content?.pages || [];
    const pageMap: Record<string, string> = {}; pages.forEach((p) => pageMap[p.id] = p.title);
    wrap.innerHTML = `<div class="adm-table-wrap"><table class="adm-table">
      <thead><tr><th>Category</th><th>Page</th><th>Slug</th><th>Cards</th><th>Visible</th><th style="text-align:right">Actions</th></tr></thead>
      <tbody>${data.categories.map((cat: any) => `<tr>
        <td><div class="cell-title">${esc(cat.icon)} ${esc(cat.title)}</div><div class="cell-sub">${esc(cat.description || "")}</div></td>
        <td>${esc(pageMap[cat.pageId] || "—")}</td>
        <td><code style="font-size:11px">${esc(cat.slug)}</code></td>
        <td>${cat._count?.cards ?? 0}</td>
        <td><span class="adm-toggle ${cat.visible ? "on" : ""}" onclick="admin.toggle('category','${cat.id}','visible',${!cat.visible})"></span></td>
        <td><div class="adm-row-actions" style="justify-content:flex-end">
          <button class="adm-row-btn" onclick="admin.move('category','${cat.id}','up')" title="Up">${AICON.up}</button>
          <button class="adm-row-btn" onclick="admin.move('category','${cat.id}','down')" title="Down">${AICON.down}</button>
          <button class="adm-row-btn" onclick="admin.editCategory('${cat.id}')" title="Edit">${AICON.edit}</button>
          <button class="adm-row-btn danger" onclick="admin.del('category','${cat.id}','${esc(cat.title)}')" title="Delete">${AICON.trash}</button>
        </div></td>
      </tr>`).join("") || `<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--fg-soft)">No categories found</td></tr>`}</tbody>
    </table></div>`;
  } catch { wrap.innerHTML = `<div class="note-box">Failed to load</div>`; }
}
function openCategoryDrawer(cat: any): void {
  const pages = aState.content?.pages || [];
  const isEdit = !!cat;
  openDrawer(isEdit ? "Edit Category" : "Add Category", `
    <form id="cat-form" class="adm-form-grid">
      <div class="adm-field adm-form-full"><label>Parent Page</label><select name="pageId" required>${pages.map((p)=>`<option value="${p.id}" ${cat?.pageId===p.id?"selected":""}>${esc(p.title)}</option>`).join("")}</select></div>
      <div class="adm-field"><label>Title</label><input name="title" required value="${esc(cat?.title || "")}" /></div>
      <div class="adm-field"><label>Slug</label><input name="slug" value="${esc(cat?.slug || "")}" placeholder="auto" /></div>
      <div class="adm-field"><label>Subtitle</label><input name="subtitle" value="${esc(cat?.subtitle || "")}" /></div>
      <div class="adm-field"><label>Icon (emoji)</label><input name="icon" value="${esc(cat?.icon || "📁")}" /></div>
      <div class="adm-field adm-form-full"><label>Description</label><textarea name="description">${esc(cat?.description || "")}</textarea></div>
      <div class="adm-field"><label>Color</label><select name="color">${["primary","amber","emerald","rose","purple","cyan"].map((c)=>`<option value="${c}" ${cat?.color===c?"selected":""}>${c}</option>`).join("")}</select></div>
      <div class="adm-check-row"><input type="checkbox" name="visible" ${cat?.visible !== false ? "checked" : ""} /><label>Visible</label></div>
      <div class="adm-check-row"><input type="checkbox" name="published" ${cat?.published !== false ? "checked" : ""} /><label>Published</label></div>
    </form>
  `, async () => {
    const form = $("#cat-form") as HTMLFormElement;
    const fd = new FormData(form);
    const body = Object.fromEntries(fd.entries());
    body.visible = !!fd.get("visible"); body.published = !!fd.get("published");
    try {
      if (isEdit) await api(`/api/admin/categories?id=${cat.id}`, { method: "PUT", body: JSON.stringify(body) });
      else await api("/api/admin/categories", { method: "POST", body: JSON.stringify(body) });
      toast("Category saved", "success"); closeDrawer(); await reloadContent(); await loadCategoriesTable();
    } catch (e: any) { toast(e.message, "error"); }
  });
}

// ---------- CARDS ----------
async function renderCards(c: HTMLElement): Promise<void> {
  const pages = aState.content?.pages || [];
  const allCats: { id: string; title: string; page: string }[] = [];
  pages.forEach((p) => p.categories.forEach((cat) => allCats.push({ id: cat.id, title: cat.title, page: p.title })));
  c.innerHTML = `<div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:22px;font-weight:800">Card Management</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Every link, tool, and resource on the site</p></div><button class="btn btn-primary btn-sm" id="card-add">${AICON.plus} Add Card</button></div>
    <div class="adm-toolbar">
      <div class="adm-search"><span class="hs-icon">${ICON.search}</span><input id="card-search" placeholder="Search cards by title, description, keywords..." value="${esc(aState.search)}" /></div>
      <select class="adm-select" id="card-page-filter"><option value="">All Pages</option>${pages.map((p)=>`<option value="${p.id}" ${aState.pageFilter===p.id?"selected":""}>${esc(p.title)}</option>`).join("")}</select>
      <select class="adm-select" id="card-cat-filter"><option value="">All Categories</option>${allCats.map((cat)=>`<option value="${cat.id}" ${aState.categoryFilter===cat.id?"selected":""}>${esc(cat.title)}</option>`).join("")}</select>
    </div>
    <div class="adm-bulk-bar" id="card-bulk"><span id="card-bulk-count">0 selected</span><button class="btn btn-outline btn-sm" onclick="admin.bulk('publish')">Publish</button><button class="btn btn-outline btn-sm" onclick="admin.bulk('unpublish')">Unpublish</button><button class="btn btn-outline btn-sm" onclick="admin.bulk('hide')">Hide</button><button class="btn btn-outline btn-sm" onclick="admin.bulk('show')">Show</button><button class="btn btn-outline btn-sm" onclick="admin.bulk('archive')">Archive</button><button class="btn btn-outline btn-sm" style="color:var(--danger)" onclick="admin.bulk('delete')">Delete</button></div>
    <div id="card-table-wrap"><div class="note-box">Loading…</div></div>`;
  $("#card-add")!.addEventListener("click", () => openCardDrawer(null));
  $("#card-search")!.addEventListener("input", (e) => { aState.search = (e.target as HTMLInputElement).value; loadCardsTable(); });
  $("#card-page-filter")!.addEventListener("change", (e) => { aState.pageFilter = (e.target as HTMLSelectElement).value; aState.categoryFilter = ""; renderCards(c); });
  $("#card-cat-filter")!.addEventListener("change", (e) => { aState.categoryFilter = (e.target as HTMLSelectElement).value; loadCardsTable(); });
  await loadCardsTable();
}
async function loadCardsTable(): Promise<void> {
  const wrap = $("#card-table-wrap")!;
  const params = new URLSearchParams();
  if (aState.categoryFilter) params.set("categoryId", aState.categoryFilter);
  else if (aState.pageFilter) params.set("pageId", aState.pageFilter);
  if (aState.search) params.set("q", aState.search);
  try {
    const data = await api(`/api/admin/cards?${params}`);
    const cards = data.cards;
    aState.selected = new Set([...aState.selected].filter((id) => cards.some((c: any) => c.id === id)));
    wrap.innerHTML = `<div class="adm-table-wrap"><table class="adm-table">
      <thead><tr><th><input type="checkbox" class="adm-checkbox" id="card-sel-all" /></th><th>Card</th><th>Link</th><th>Badges</th><th>Priority</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead>
      <tbody>${cards.map((card: any) => `<tr>
        <td><input type="checkbox" class="adm-checkbox card-sel" value="${card.id}" ${aState.selected.has(card.id) ? "checked" : ""} /></td>
        <td><div class="cell-title">${esc(card.icon || "")} ${esc(card.title)}</div><div class="cell-sub">${esc(card.subtitle || card.description || "")}</div></td>
        <td><code style="font-size:10px;word-break:break-all">${esc((card.link || "#").slice(0, 40))}${card.link && card.link.length > 40 ? "…" : ""}</code></td>
        <td><div style="display:flex;flex-wrap:wrap;gap:3px">${card.featured ? `<span class="pill pill-featured">Featured</span>` : ""}${card.popular ? `<span class="pill" style="background:var(--purple-soft);color:var(--purple)">Popular</span>` : ""}${card.isNew ? `<span class="pill pill-on">New</span>` : ""}${card.verified ? `<span class="pill" style="background:var(--primary-soft);color:var(--primary)">✓</span>` : ""}${card.archived ? `<span class="pill pill-archived">Archived</span>` : ""}</div></td>
        <td>${card.priority}</td>
        <td><span class="pill ${card.published ? "pill-on" : "pill-off"}">${card.published ? "Published" : "Draft"}</span></td>
        <td><div class="adm-row-actions" style="justify-content:flex-end">
          <button class="adm-row-btn" onclick="admin.moveCard('${card.id}','up')" title="Up">${AICON.up}</button>
          <button class="adm-row-btn" onclick="admin.moveCard('${card.id}','down')" title="Down">${AICON.down}</button>
          <button class="adm-row-btn" onclick="admin.editCard('${card.id}')" title="Edit">${AICON.edit}</button>
          <button class="adm-row-btn" onclick="admin.duplicate('card','${card.id}')" title="Duplicate">${AICON.copy}</button>
          <button class="adm-row-btn danger" onclick="admin.del('card','${card.id}','${esc(card.title)}')" title="Delete">${AICON.trash}</button>
        </div></td>
      </tr>`).join("") || `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--fg-soft)">No cards found</td></tr>`}</tbody>
    </table></div>`;
    // bind checkboxes
    $("#card-sel-all")!.addEventListener("change", (e) => {
      const checked = (e.target as HTMLInputElement).checked;
      $all(".card-sel").forEach((cb) => { (cb as HTMLInputElement).checked = checked; const id = (cb as HTMLInputElement).value; if (checked) aState.selected.add(id); else aState.selected.delete(id); });
      updateBulkBar(cards.length);
    });
    $all(".card-sel").forEach((cb) => cb.addEventListener("change", () => {
      const id = (cb as HTMLInputElement).value;
      if ((cb as HTMLInputElement).checked) aState.selected.add(id); else aState.selected.delete(id);
      updateBulkBar(cards.length);
    }));
    updateBulkBar(cards.length);
  } catch { wrap.innerHTML = `<div class="note-box">Failed to load</div>`; }
}
function updateBulkBar(total: number): void {
  const bar = $("#card-bulk");
  const count = $("#card-bulk-count");
  if (bar && count) { count.textContent = `${aState.selected.size} selected`; bar.classList.toggle("show", aState.selected.size > 0); }
}
function openCardDrawer(card: any): void {
  const pages = aState.content?.pages || [];
  const allCats: { id: string; title: string; pageId: string }[] = [];
  pages.forEach((p) => p.categories.forEach((cat) => allCats.push({ id: cat.id, title: cat.title, pageId: p.id })));
  const isEdit = !!card;
  const catId = card?.categoryId || aState.categoryFilter || allCats[0]?.id || "";
  const pageId = card?.pageId || allCats.find((c) => c.id === catId)?.pageId || pages[0]?.id || "";
  openDrawer(isEdit ? "Edit Card" : "Add Card", `
    <form id="card-form" class="adm-form-grid">
      <div class="adm-field adm-form-full"><label>Parent Page</label><select name="pageId" id="cf-page">${pages.map((p)=>`<option value="${p.id}" ${pageId===p.id?"selected":""}>${esc(p.title)}</option>`).join("")}</select></div>
      <div class="adm-field adm-form-full"><label>Category</label><select name="categoryId" id="cf-cat">${allCats.map((cat)=>`<option value="${cat.id}" ${catId===cat.id?"selected":""}>${esc(cat.title)}</option>`).join("")}</select></div>
      <div class="adm-field"><label>Title</label><input name="title" required value="${esc(card?.title || "")}" /></div>
      <div class="adm-field"><label>Subtitle</label><input name="subtitle" value="${esc(card?.subtitle || "")}" /></div>
      <div class="adm-field adm-form-full"><label>Description</label><textarea name="description">${esc(card?.description || "")}</textarea></div>
      <div class="adm-field"><label>Link (URL)</label><input name="link" value="${esc(card?.link || "#")}" placeholder="https://... or # for none" /></div>
      <div class="adm-field"><label>Icon (emoji, optional)</label><input name="icon" value="${esc(card?.icon || "")}" /></div>
      <div class="adm-field"><label>Image URL (optional)</label><input name="image" value="${esc(card?.image || "")}" /></div>
      <div class="adm-field"><label>Button Text</label><input name="buttonText" value="${esc(card?.buttonText || "")}" /></div>
      <div class="adm-field"><label>Tool Action (for calculators)</label><input name="action" value="${esc(card?.action || "")}" placeholder="e.g. bmi-calculator" /></div>
      <div class="adm-field"><label>Badge Text</label><input name="badge" value="${esc(card?.badge || "")}" /></div>
      <div class="adm-field"><label>Priority (sort order)</label><input name="priority" type="number" value="${card?.priority ?? 0}" /></div>
      <div class="adm-field adm-form-full"><label>Tags (pipe | separated)</label><input name="tags" value="${esc(card?.tags || "")}" /></div>
      <div class="adm-field adm-form-full"><label>Keywords (pipe | separated)</label><input name="keywords" value="${esc(card?.keywords || "")}" /></div>
      <div class="adm-form-full" style="display:flex;flex-wrap:wrap;gap:12px">
        <label class="adm-check-row"><input type="checkbox" name="featured" ${card?.featured ? "checked" : ""} /> Featured</label>
        <label class="adm-check-row"><input type="checkbox" name="popular" ${card?.popular ? "checked" : ""} /> Popular</label>
        <label class="adm-check-row"><input type="checkbox" name="isNew" ${card?.isNew ? "checked" : ""} /> New</label>
        <label class="adm-check-row"><input type="checkbox" name="verified" ${card?.verified ? "checked" : ""} /> Verified</label>
        <label class="adm-check-row"><input type="checkbox" name="visible" ${card?.visible !== false ? "checked" : ""} /> Visible</label>
        <label class="adm-check-row"><input type="checkbox" name="published" ${card?.published !== false ? "checked" : ""} /> Published</label>
        <label class="adm-check-row"><input type="checkbox" name="archived" ${card?.archived ? "checked" : ""} /> Archived</label>
      </div>
    </form>
  `, async () => {
    const form = $("#card-form") as HTMLFormElement;
    const fd = new FormData(form);
    const body: any = Object.fromEntries(fd.entries());
    ["featured","popular","isNew","verified","visible","published","archived"].forEach((k) => body[k] = !!fd.get(k));
    body.priority = parseInt(body.priority, 10) || 0;
    try {
      if (isEdit) await api(`/api/admin/cards?id=${card.id}`, { method: "PUT", body: JSON.stringify(body) });
      else await api("/api/admin/cards", { method: "POST", body: JSON.stringify(body) });
      toast("Card saved", "success"); closeDrawer(); await reloadContent(); await loadCardsTable();
    } catch (e: any) { toast(e.message, "error"); }
  });
}

// ---------- ARTICLES ----------
async function renderArticles(c: HTMLElement): Promise<void> {
  const pages = aState.content?.pages || [];
  c.innerHTML = `<div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:22px;font-weight:800">Articles & News</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Publish articles, news, announcements with images & galleries</p></div><button class="btn btn-primary btn-sm" id="art-add">${AICON.plus} New Article</button></div>
    <div class="adm-toolbar"><div class="adm-search"><span class="hs-icon">${ICON.search}</span><input id="art-search" placeholder="Search articles..." /></div><select class="adm-select" id="art-page-filter"><option value="">All Pages</option>${pages.map((p)=>`<option value="${p.slug}">${esc(p.title.split(" &")[0])}</option>`).join("")}</select><select class="adm-select" id="art-status-filter"><option value="">All Status</option><option value="published">Published</option><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="archived">Archived</option></select></div>
    <div id="art-table-wrap"><div class="note-box">Loading…</div></div>`;
  $("#art-add")!.addEventListener("click", () => openArticleDrawer(null));
  $("#art-search")!.addEventListener("input", (e) => { (aState as any).artSearch = (e.target as HTMLInputElement).value; loadArticlesTable(); });
  $("#art-page-filter")!.addEventListener("change", (e) => { (aState as any).artPageFilter = (e.target as HTMLSelectElement).value; loadArticlesTable(); });
  $("#art-status-filter")!.addEventListener("change", (e) => { (aState as any).artStatusFilter = (e.target as HTMLSelectElement).value; loadArticlesTable(); });
  await loadArticlesTable();
}

async function loadArticlesTable(): Promise<void> {
  const wrap = $("#art-table-wrap")!;
  const params = new URLSearchParams();
  const st = aState as any;
  if (st.artPageFilter) params.set("pageSlug", st.artPageFilter);
  if (st.artSearch) params.set("q", st.artSearch);
  try {
    let data = await api(`/api/admin/articles?${params}`);
    let articles = data.articles;
    if (st.artStatusFilter) articles = articles.filter((a: any) => a.status === st.artStatusFilter);
    wrap.innerHTML = `<div class="adm-table-wrap"><table class="adm-table">
      <thead><tr><th>Article</th><th>Page</th><th>Category</th><th>Images</th><th>Status</th><th>Date</th><th style="text-align:right">Actions</th></tr></thead>
      <tbody>${articles.map((a: any) => {
        const imgs = (() => { try { return JSON.parse(a.images || "[]"); } catch { return []; } })();
        return `<tr>
          <td><div class="cell-title">${a.featured ? "★ " : ""}${esc(a.title)}</div><div class="cell-sub">${esc((a.description || "").slice(0, 60))}${a.description && a.description.length > 60 ? "…" : ""}</div></td>
          <td>${esc(a.pageSlug)}</td>
          <td>${esc(a.category || "—")}</td>
          <td>${a.featuredImage ? "1" : "0"}${imgs.length ? ` +${imgs.length}` : ""}</td>
          <td><span class="pill ${a.status === "published" ? "pill-on" : a.status === "archived" ? "pill-archived" : "pill-off"}">${esc(a.status)}</span></td>
          <td><div class="cell-sub">${new Date(a.publishDate).toLocaleDateString("en-IN")}</div></td>
          <td><div class="adm-row-actions" style="justify-content:flex-end">
            <button class="adm-row-btn" onclick="admin.editArticle('${a.id}')" title="Edit">${AICON.edit}</button>
            <button class="adm-row-btn danger" onclick="admin.delArticle('${a.id}','${esc(a.title.slice(0, 30))}')" title="Delete">${AICON.trash}</button>
          </div></td>
        </tr>`;
      }).join("") || `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--fg-soft)">No articles found. Click "New Article" to create one.</td></tr>`}</tbody>
    </table></div>`;
  } catch { wrap.innerHTML = `<div class="note-box">Failed to load articles</div>`; }
}

function openArticleDrawer(article: any): void {
  const pages = aState.content?.pages || [];
  const isEdit = !!article;
  const imgs = article ? (() => { try { return JSON.parse(article.images || "[]"); } catch { return []; } })() : [];
  openDrawer(isEdit ? "Edit Article" : "New Article", `
    <form id="art-form">
      <div class="adm-form-grid">
        <div class="adm-field adm-form-full"><label>Title</label><input name="title" required value="${esc(article?.title || "")}" /></div>
        <div class="adm-field"><label>Slug</label><input name="slug" value="${esc(article?.slug || "")}" placeholder="auto" /></div>
        <div class="adm-field"><label>Page</label><select name="pageSlug">${pages.map((p)=>`<option value="${p.slug}" ${article?.pageSlug===p.slug?"selected":""}>${esc(p.title.split(" &")[0])}</option>`).join("")}</select></div>
        <div class="adm-field"><label>Category</label><input name="category" value="${esc(article?.category || "")}" placeholder="e.g. Recruitment Update" /></div>
        <div class="adm-field"><label>Status</label><select name="status"><option value="published" ${article?.status==="published"?"selected":""}>Published</option><option value="draft" ${article?.status==="draft"?"selected":""}>Draft</option><option value="scheduled" ${article?.status==="scheduled"?"selected":""}>Scheduled</option><option value="archived" ${article?.status==="archived"?"selected":""}>Archived</option></select></div>
        <div class="adm-field"><label>Author</label><input name="author" value="${esc(article?.author || "Admin")}" /></div>
        <div class="adm-field"><label>Publish Date</label><input name="publishDate" type="datetime-local" value="${article ? new Date(article.publishDate).toISOString().slice(0,16) : new Date().toISOString().slice(0,16)}" /></div>
        <div class="adm-field"><label>Tags (pipe | separated)</label><input name="tags" value="${esc(article?.tags || "")}" /></div>
        <div class="adm-field adm-form-full"><label>Description (summary)</label><textarea name="description">${esc(article?.description || "")}</textarea></div>
        <div class="adm-field adm-form-full"><label>Content (Markdown — **bold**, line breaks)</label><textarea name="content" style="min-height:140px">${esc(article?.content || "")}</textarea></div>
        <div class="adm-field"><label>Featured Image URL</label><input name="featuredImage" id="art-fi" value="${esc(article?.featuredImage || "")}" placeholder="https://..." /></div>
        <div class="adm-field"><label>SEO Title</label><input name="seoTitle" value="${esc(article?.seoTitle || "")}" /></div>
        <div class="adm-field adm-form-full"><label>SEO Description</label><textarea name="seoDescription">${esc(article?.seoDescription || "")}</textarea></div>
        <div class="adm-check-row"><input type="checkbox" name="featured" ${article?.featured ? "checked" : ""} /><label>Featured article</label></div>
      </div>
      <div class="adm-field adm-form-full" style="margin-top:16px">
        <label>Image Gallery</label>
        <div class="adm-upload-row"><input type="file" id="art-upload" accept="image/*" multiple /><span class="adm-upload-status" id="art-upload-status"></span></div>
        <div class="adm-img-list" id="art-img-list"></div>
      </div>
    </form>
  `, async () => {
    const form = $("#art-form") as HTMLFormElement;
    const fd = new FormData(form);
    const body: any = Object.fromEntries(fd.entries());
    body.featured = !!fd.get("featured");
    body.tags = (fd.get("tags") as string) || "";
    // Collect gallery images from the DOM
    const galleryImgs: { url: string; caption: string; alt: string }[] = [];
    $all("#art-img-list .adm-img-row").forEach((row) => {
      const url = (row.querySelector("[data-field=url]") as HTMLInputElement)?.value;
      const caption = (row.querySelector("[data-field=caption]") as HTMLInputElement)?.value || "";
      const alt = (row.querySelector("[data-field=alt]") as HTMLInputElement)?.value || "";
      if (url) galleryImgs.push({ url, caption, alt });
    });
    body.images = galleryImgs;
    try {
      if (isEdit) await api(`/api/admin/articles?id=${article.id}`, { method: "PUT", body: JSON.stringify(body) });
      else await api("/api/admin/articles", { method: "POST", body: JSON.stringify(body) });
      toast("Article saved", "success"); closeDrawer(); await reloadContent(); await loadArticlesTable();
    } catch (e: any) { toast(e.message, "error"); }
  });
  // Render existing gallery images
  const imgList = $("#art-img-list")!;
  imgs.forEach((img: any, i: number) => addImageRow(imgList, img));
  // Upload handler
  $("#art-upload")!.addEventListener("change", async (e) => {
    const files = (e.target as HTMLInputElement).files;
    if (!files?.length) return;
    const status = $("#art-upload-status")!;
    status.textContent = `Uploading ${files.length} image(s)...`;
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (data.url) addImageRow(imgList, { url: data.url, caption: "", alt: file.name });
      } catch { /* ignore */ }
    }
    status.textContent = "Upload complete";
    setTimeout(() => (status.textContent = ""), 2000);
    (e.target as HTMLInputElement).value = "";
  });
}

function addImageRow(container: HTMLElement, img: { url: string; caption?: string; alt?: string }): void {
  const row = el("div", { class: "adm-img-row" });
  row.innerHTML = `<img src="${esc(img.url)}" alt="" /><input data-field="url" value="${esc(img.url)}" placeholder="Image URL" /><input data-field="caption" value="${esc(img.caption || "")}" placeholder="Caption" /><input data-field="alt" value="${esc(img.alt || "")}" placeholder="Alt text" /><button type="button" title="Remove">✕</button>`;
  row.querySelector("button")!.addEventListener("click", () => row.remove());
  container.appendChild(row);
}

async function editArticle(id: string): Promise<void> {
  const data = await api("/api/admin/articles");
  openArticleDrawer(data.articles.find((a: any) => a.id === id));
}
async function delArticle(id: string, title: string): Promise<void> {
  if (!confirm(`Delete article "${title}"?`)) return;
  try {
    await api(`/api/admin/articles?id=${id}`, { method: "DELETE" });
    await reloadContent(); toast("Article deleted", "success"); await loadArticlesTable();
  } catch (e: any) { toast(e.message, "error"); }
}

// ---------- LATEST UPDATES ----------
async function renderUpdates(c: HTMLElement): Promise<void> {
  c.innerHTML = `<div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:22px;font-weight:800">Latest Updates</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Cards shown at top of Jobs, Education & Govt Services pages</p></div><button class="btn btn-primary btn-sm" id="upd-add">${AICON.plus} Add Update</button></div>
    <div class="adm-toolbar"><select class="adm-select" id="upd-page-filter"><option value="">All Pages</option><option value="jobs">Jobs</option><option value="education">Education</option><option value="govt-services">Govt Services</option></select></div>
    <div id="upd-wrap"><div class="note-box">Loading…</div></div>`;
  $("#upd-add")!.addEventListener("click", () => openUpdateDrawer(null));
  $("#upd-page-filter")!.addEventListener("change", (e) => { (aState as any).updFilter = (e.target as HTMLSelectElement).value; loadUpdatesTable(); });
  await loadUpdatesTable();
}
async function loadUpdatesTable(): Promise<void> {
  const wrap = $("#upd-wrap")!;
  const params = new URLSearchParams();
  const st = aState as any;
  if (st.updFilter) params.set("pageSlug", st.updFilter);
  try {
    const data = await api(`/api/admin/updates?${params}`);
    wrap.innerHTML = `<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Title</th><th>Page</th><th>Badge</th><th>Link</th><th>Visible</th><th style="text-align:right">Actions</th></tr></thead><tbody>${data.updates.map((u: any) => `<tr>
      <td><div class="cell-title">${esc(u.icon)} ${esc(u.title)}</div><div class="cell-sub">${esc(u.description || "")}</div></td>
      <td>${esc(u.pageSlug)}</td><td>${esc(u.badge || "—")}</td>
      <td><code style="font-size:11px;word-break:break-all">${esc((u.link || "#").slice(0, 30))}</code></td>
      <td><span class="adm-toggle ${u.visible ? "on" : ""}" onclick="admin.toggleUpdate('${u.id}',${!u.visible})"></span></td>
      <td><div class="adm-row-actions" style="justify-content:flex-end"><button class="adm-row-btn" onclick="admin.editUpdate('${u.id}')" title="Edit">${AICON.edit}</button><button class="adm-row-btn danger" onclick="admin.delUpdate('${u.id}','${esc(u.title.slice(0, 25))}')" title="Delete">${AICON.trash}</button></div></td>
    </tr>`).join("") || `<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--fg-soft)">No updates yet. Click "Add Update" to create one.</td></tr>`}</tbody></table></div>`;
  } catch { wrap.innerHTML = `<div class="note-box">Failed to load</div>`; }
}
function openUpdateDrawer(upd: any): void {
  const isEdit = !!upd;
  openDrawer(isEdit ? "Edit Update" : "Add Update", `<form id="upd-form" class="adm-form-grid">
    <div class="adm-field adm-form-full"><label>Title</label><input name="title" required value="${esc(upd?.title || "")}" /></div>
    <div class="adm-field"><label>Page</label><select name="pageSlug"><option value="jobs" ${upd?.pageSlug==="jobs"?"selected":""}>Jobs</option><option value="education" ${upd?.pageSlug==="education"?"selected":""}>Education</option><option value="govt-services" ${upd?.pageSlug==="govt-services"?"selected":""}>Govt Services</option></select></div>
    <div class="adm-field"><label>Icon (emoji)</label><input name="icon" value="${esc(upd?.icon || "📢")}" /></div>
    <div class="adm-field"><label>Badge (NEW, RESULT, ALERT, etc.)</label><input name="badge" value="${esc(upd?.badge || "")}" /></div>
    <div class="adm-field"><label>Button Text</label><input name="buttonText" value="${esc(upd?.buttonText || "")}" placeholder="e.g. Apply Now" /></div>
    <div class="adm-field adm-form-full"><label>Description</label><input name="description" value="${esc(upd?.description || "")}" /></div>
    <div class="adm-field adm-form-full"><label>Link URL</label><input name="link" value="${esc(upd?.link || "#")}" placeholder="https://... or # for none" /></div>
    <div class="adm-field"><label>Priority (sort order)</label><input name="priority" type="number" value="${upd?.priority ?? 0}" /></div>
    <div class="adm-check-row"><input type="checkbox" name="visible" ${upd?.visible !== false ? "checked" : ""} /><label>Visible</label></div>
  </form>`, async () => {
    const fd = new FormData($("#upd-form") as HTMLFormElement);
    const body: any = Object.fromEntries(fd.entries()); body.visible = !!fd.get("visible"); body.priority = parseInt(body.priority, 10) || 0;
    try { if (isEdit) await api(`/api/admin/updates?id=${upd.id}`, { method: "PUT", body: JSON.stringify(body) }); else await api("/api/admin/updates", { method: "POST", body: JSON.stringify(body) }); toast("Saved", "success"); closeDrawer(); await reloadContent(); await loadUpdatesTable(); } catch (e: any) { toast(e.message, "error"); }
  });
}
async function editUpdate(id: string): Promise<void> { const data = await api("/api/admin/updates"); openUpdateDrawer(data.updates.find((u: any) => u.id === id)); }
async function delUpdate(id: string, title: string): Promise<void> { if (!confirm(`Delete "${title}"?`)) return; try { await api(`/api/admin/updates?id=${id}`, { method: "DELETE" }); toast("Deleted", "success"); await reloadContent(); await loadUpdatesTable(); } catch (e: any) { toast(e.message, "error"); } }
async function toggleUpdate(id: string, visible: boolean): Promise<void> { try { await api(`/api/admin/updates?id=${id}`, { method: "PUT", body: JSON.stringify({ visible }) }); await reloadContent(); await loadUpdatesTable(); } catch {} }

// ---------- SOCIAL MEDIA ----------
async function renderSocial(c: HTMLElement): Promise<void> {
  c.innerHTML = `<div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:22px;font-weight:800">Social Media</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Manage social links shown on the About page</p></div><button class="btn btn-primary btn-sm" id="soc-add">${AICON.plus} Add Link</button></div><div id="soc-wrap"><div class="note-box">Loading…</div></div>`;
  $("#soc-add")!.addEventListener("click", () => openSocialDrawer(null));
  await loadSocialTable();
}
async function loadSocialTable(): Promise<void> {
  const wrap = $("#soc-wrap")!;
  try {
    const data = await api("/api/admin/social");
    wrap.innerHTML = `<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Platform</th><th>Label</th><th>URL</th><th>Icon</th><th>Enabled</th><th style="text-align:right">Actions</th></tr></thead><tbody>${data.socialLinks.map((s: any) => `<tr><td><div class="cell-title">${esc(s.platform)}</div></td><td>${esc(s.label)}</td><td><code style="font-size:11px;word-break:break-all">${esc(s.url)}</code></td><td>${esc(s.icon)}</td><td><span class="adm-toggle ${s.enabled ? "on" : ""}" onclick="admin.toggleSocial('${s.id}',${!s.enabled})"></span></td><td><div class="adm-row-actions" style="justify-content:flex-end"><button class="adm-row-btn" onclick="admin.editSocial('${s.id}')" title="Edit">${AICON.edit}</button><button class="adm-row-btn danger" onclick="admin.delSocial('${s.id}','${esc(s.platform)}')" title="Delete">${AICON.trash}</button></div></td></tr>`).join("")}</tbody></table></div>`;
  } catch { wrap.innerHTML = `<div class="note-box">Failed to load</div>`; }
}
function openSocialDrawer(link: any): void {
  const isEdit = !!link;
  openDrawer(isEdit ? "Edit Social Link" : "Add Social Link", `<form id="soc-form" class="adm-form-grid">
    <div class="adm-field"><label>Platform</label><input name="platform" required value="${esc(link?.platform || "")}" placeholder="e.g. whatsapp" /></div>
    <div class="adm-field"><label>Label</label><input name="label" required value="${esc(link?.label || "")}" /></div>
    <div class="adm-field adm-form-full"><label>URL</label><input name="url" value="${esc(link?.url || "#")}" /></div>
    <div class="adm-field"><label>Icon (emoji)</label><input name="icon" value="${esc(link?.icon || "🔗")}" /></div>
    <div class="adm-check-row"><input type="checkbox" name="enabled" ${link?.enabled !== false ? "checked" : ""} /><label>Enabled</label></div>
  </form>`, async () => {
    const fd = new FormData($("#soc-form") as HTMLFormElement);
    const body = Object.fromEntries(fd.entries()); body.enabled = !!fd.get("enabled");
    try { if (isEdit) await api(`/api/admin/social?id=${link.id}`, { method: "PUT", body: JSON.stringify(body) }); else await api("/api/admin/social", { method: "POST", body: JSON.stringify(body) }); toast("Saved", "success"); closeDrawer(); await reloadContent(); await loadSocialTable(); } catch (e: any) { toast(e.message, "error"); }
  });
}
async function editSocial(id: string): Promise<void> { const data = await api("/api/admin/social"); openSocialDrawer(data.socialLinks.find((s: any) => s.id === id)); }
async function delSocial(id: string, platform: string): Promise<void> { if (!confirm(`Delete ${platform}?`)) return; try { await api(`/api/admin/social?id=${id}`, { method: "DELETE" }); toast("Deleted", "success"); await reloadContent(); await loadSocialTable(); } catch (e: any) { toast(e.message, "error"); } }
async function toggleSocial(id: string, enabled: boolean): Promise<void> { try { await api(`/api/admin/social?id=${id}`, { method: "PUT", body: JSON.stringify({ enabled }) }); await reloadContent(); await loadSocialTable(); } catch {} }

// ---------- NEWSPAPERS ----------
async function renderNewspapers(c: HTMLElement): Promise<void> {
  c.innerHTML = `<div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:22px;font-weight:800">Newspaper Logos</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Upload logos, manage website/PDF links</p></div><button class="btn btn-primary btn-sm" id="np-add">${AICON.plus} Add Newspaper</button></div><div id="np-wrap"><div class="note-box">Loading…</div></div>`;
  $("#np-add")!.addEventListener("click", () => openNewspaperDrawer(null));
  await loadNewspaperTable();
}
async function loadNewspaperTable(): Promise<void> {
  const wrap = $("#np-wrap")!;
  try {
    const data = await api("/api/admin/newspapers");
    wrap.innerHTML = `<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Name</th><th>Logo</th><th>Category</th><th>Language</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead><tbody>${data.newspapers.map((n: any) => `<tr><td><div class="cell-title">${esc(n.name)}</div><div class="cell-sub">${esc(n.description || "")}</div></td><td>${n.logoUrl ? `<img src="${esc(n.logoUrl)}" style="width:40px;height:30px;object-fit:contain" />` : "—"}</td><td>${esc(n.category)}</td><td>${esc(n.language)}</td><td><span class="pill ${n.status === "published" ? "pill-on" : "pill-off"}">${esc(n.status)}</span></td><td><div class="adm-row-actions" style="justify-content:flex-end"><button class="adm-row-btn" onclick="admin.editNewspaper('${n.id}')" title="Edit">${AICON.edit}</button><button class="adm-row-btn danger" onclick="admin.delNewspaper('${n.id}','${esc(n.name)}')" title="Delete">${AICON.trash}</button></div></td></tr>`).join("")}</tbody></table></div>`;
  } catch { wrap.innerHTML = `<div class="note-box">Failed to load</div>`; }
}
function openNewspaperDrawer(np: any): void {
  const isEdit = !!np;
  openDrawer(isEdit ? "Edit Newspaper" : "Add Newspaper", `<form id="np-form" class="adm-form-grid">
    <div class="adm-field"><label>Name</label><input name="name" required value="${esc(np?.name || "")}" /></div>
    <div class="adm-field"><label>Category</label><select name="category"><option value="english" ${np?.category==="english"?"selected":""}>English</option><option value="telugu" ${np?.category==="telugu"?"selected":""}>Telugu</option><option value="hindi" ${np?.category==="hindi"?"selected":""}>Hindi</option><option value="business" ${np?.category==="business"?"selected":""}>Business</option><option value="sports" ${np?.category==="sports"?"selected":""}>Sports</option></select></div>
    <div class="adm-field"><label>Language</label><input name="language" value="${esc(np?.language || "english")}" /></div>
    <div class="adm-field"><label>Status</label><select name="status"><option value="published" ${np?.status==="published"?"selected":""}>Published</option><option value="draft" ${np?.status==="draft"?"selected":""}>Draft</option></select></div>
    <div class="adm-field adm-form-full"><label>Website URL</label><input name="websiteUrl" value="${esc(np?.websiteUrl || "#")}" /></div>
    <div class="adm-field adm-form-full"><label>PDF URL (optional)</label><input name="pdfUrl" value="${esc(np?.pdfUrl || "")}" /></div>
    <div class="adm-field adm-form-full"><label>Logo URL</label><input name="logoUrl" id="np-logo-url" value="${esc(np?.logoUrl || "")}" placeholder="Upload or paste URL" /></div>
    <div class="adm-field adm-form-full"><label>Upload Logo</label><div class="adm-upload-row"><input type="file" id="np-upload" accept="image/*" /><span class="adm-upload-status" id="np-upload-status"></span></div></div>
    <div class="adm-field adm-form-full"><label>Description</label><textarea name="description">${esc(np?.description || "")}</textarea></div>
  </form>`, async () => {
    const fd = new FormData($("#np-form") as HTMLFormElement);
    const body = Object.fromEntries(fd.entries());
    try { if (isEdit) await api(`/api/admin/newspapers?id=${np.id}`, { method: "PUT", body: JSON.stringify(body) }); else await api("/api/admin/newspapers", { method: "POST", body: JSON.stringify(body) }); toast("Saved", "success"); closeDrawer(); await reloadContent(); await loadNewspaperTable(); } catch (e: any) { toast(e.message, "error"); }
  });
  const upload = document.getElementById("np-upload") as HTMLInputElement;
  if (upload) upload.addEventListener("change", async () => {
    if (!upload.files?.length) return;
    const fd = new FormData(); fd.append("file", upload.files[0]);
    const status = document.getElementById("np-upload-status")!;
    status.textContent = "Uploading...";
    try { const res = await fetch("/api/admin/upload", { method: "POST", body: fd }); const data = await res.json(); if (data.url) (document.getElementById("np-logo-url") as HTMLInputElement).value = data.url; status.textContent = "Done!"; } catch { status.textContent = "Failed"; }
    setTimeout(() => (status.textContent = ""), 2000);
  });
}
async function editNewspaper(id: string): Promise<void> { const data = await api("/api/admin/newspapers"); openNewspaperDrawer(data.newspapers.find((n: any) => n.id === id)); }
async function delNewspaper(id: string, name: string): Promise<void> { if (!confirm(`Delete ${name}?`)) return; try { await api(`/api/admin/newspapers?id=${id}`, { method: "DELETE" }); toast("Deleted", "success"); await reloadContent(); await loadNewspaperTable(); } catch (e: any) { toast(e.message, "error"); } }

// ---------- LEGAL PAGES ----------
async function renderLegal(c: HTMLElement): Promise<void> {
  c.innerHTML = `<div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:22px;font-weight:800">Legal Pages</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Privacy Policy, Terms, Disclaimer — editable</p></div><button class="btn btn-primary btn-sm" id="lp-add">${AICON.plus} Add Page</button></div><div id="lp-wrap"><div class="note-box">Loading…</div></div>`;
  $("#lp-add")!.addEventListener("click", () => openLegalDrawer(null));
  await loadLegalTable();
}
async function loadLegalTable(): Promise<void> {
  const wrap = $("#lp-wrap")!;
  try {
    const data = await api("/api/admin/legal");
    wrap.innerHTML = `<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Title</th><th>Slug</th><th>Icon</th><th>Visible</th><th style="text-align:right">Actions</th></tr></thead><tbody>${data.legalPages.map((l: any) => `<tr><td><div class="cell-title">${esc(l.title)}</div></td><td><code style="font-size:11px">${esc(l.slug)}</code></td><td>${esc(l.icon)}</td><td><span class="pill ${l.visible ? "pill-on" : "pill-off"}">${l.visible ? "Visible" : "Hidden"}</span></td><td><div class="adm-row-actions" style="justify-content:flex-end"><button class="adm-row-btn" onclick="admin.editLegal('${l.id}')" title="Edit">${AICON.edit}</button><button class="adm-row-btn danger" onclick="admin.delLegal('${l.id}','${esc(l.title)}')" title="Delete">${AICON.trash}</button></div></td></tr>`).join("")}</tbody></table></div>`;
  } catch { wrap.innerHTML = `<div class="note-box">Failed to load</div>`; }
}
function openLegalDrawer(lp: any): void {
  const isEdit = !!lp;
  openDrawer(isEdit ? "Edit Legal Page" : "Add Legal Page", `<form id="lp-form" class="adm-form-grid">
    <div class="adm-field"><label>Title</label><input name="title" required value="${esc(lp?.title || "")}" /></div>
    <div class="adm-field"><label>Slug</label><input name="slug" value="${esc(lp?.slug || "")}" placeholder="auto" /></div>
    <div class="adm-field"><label>Icon (emoji)</label><input name="icon" value="${esc(lp?.icon || "📄")}" /></div>
    <div class="adm-check-row"><input type="checkbox" name="visible" ${lp?.visible !== false ? "checked" : ""} /><label>Visible in footer</label></div>
    <div class="adm-field adm-form-full"><label>Content</label><textarea name="content" style="min-height:200px">${esc(lp?.content || "")}</textarea></div>
  </form>`, async () => {
    const fd = new FormData($("#lp-form") as HTMLFormElement);
    const body = Object.fromEntries(fd.entries()); body.visible = !!fd.get("visible");
    try { if (isEdit) await api(`/api/admin/legal?id=${lp.id}`, { method: "PUT", body: JSON.stringify(body) }); else await api("/api/admin/legal", { method: "POST", body: JSON.stringify(body) }); toast("Saved", "success"); closeDrawer(); await reloadContent(); await loadLegalTable(); } catch (e: any) { toast(e.message, "error"); }
  });
}
async function editLegal(id: string): Promise<void> { const data = await api("/api/admin/legal"); openLegalDrawer(data.legalPages.find((l: any) => l.id === id)); }
async function delLegal(id: string, title: string): Promise<void> { if (!confirm(`Delete ${title}?`)) return; try { await api(`/api/admin/legal?id=${id}`, { method: "DELETE" }); toast("Deleted", "success"); await reloadContent(); await loadLegalTable(); } catch (e: any) { toast(e.message, "error"); } }

// ---------- ABOUT & SUPPORT SETTINGS ----------
async function renderAboutSettings(c: HTMLElement): Promise<void> {
  const s = aState.content?.settings || {};
  c.innerHTML = `<div style="margin-bottom:20px"><h1 style="margin:0;font-size:22px;font-weight:800">About & Support Settings</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Profile, mission, support QR — all editable</p></div>
    <form id="about-form" class="adm-panel"><div class="adm-panel-body adm-form-grid">
      <div class="adm-field adm-form-full" style="grid-column:1/-1"><h3 style="margin:0 0 8px">Profile</h3></div>
      <div class="adm-field"><label>Name</label><input name="aboutName" value="${esc(s.aboutName || "")}" /></div>
      <div class="adm-field"><label>Role</label><input name="aboutRole" value="${esc(s.aboutRole || "")}" /></div>
      <div class="adm-field adm-form-full"><label>Bio</label><textarea name="aboutBio">${esc(s.aboutBio || "")}</textarea></div>
      <div class="adm-field"><label>Profile Photo URL</label><input name="aboutPhoto" id="about-photo" value="${esc(s.aboutPhoto || "")}" placeholder="Upload or paste URL" /></div>
      <div class="adm-field"><label>Upload Photo</label><div class="adm-upload-row"><input type="file" id="about-upload" accept="image/*" /><span class="adm-upload-status" id="about-upload-status"></span></div></div>
      <div class="adm-field"><label>Email</label><input name="aboutEmail" value="${esc(s.aboutEmail || "")}" /></div>
      <div class="adm-field"><label>Phone</label><input name="aboutPhone" value="${esc(s.aboutPhone || "")}" /></div>
      <div class="adm-field adm-form-full"><label>Location</label><input name="aboutLocation" value="${esc(s.aboutLocation || "")}" /></div>
      <div class="adm-field adm-form-full"><label>Mission</label><textarea name="aboutMission">${esc(s.aboutMission || "")}</textarea></div>
      <div class="adm-field adm-form-full"><label>Why This Website</label><textarea name="aboutWhy">${esc(s.aboutWhy || "")}</textarea></div>
      <div class="adm-field adm-form-full"><label>Features (pipe | separated)</label><textarea name="aboutFeatures">${esc(s.aboutFeatures || "")}</textarea></div>
      <div class="adm-field adm-form-full" style="grid-column:1/-1;margin-top:16px"><h3 style="margin:0 0 8px">Support Section</h3></div>
      <div class="adm-field"><label>Support Title</label><input name="supportTitle" value="${esc(s.supportTitle || "")}" /></div>
      <div class="adm-field"><label>UPI ID</label><input name="supportUpiId" value="${esc(s.supportUpiId || "")}" /></div>
      <div class="adm-field adm-form-full"><label>Support Message</label><textarea name="supportMessage">${esc(s.supportMessage || "")}</textarea></div>
      <div class="adm-field adm-form-full"><label>Thank You Message</label><textarea name="supportThankYou">${esc(s.supportThankYou || "")}</textarea></div>
      <div class="adm-field"><label>QR Image URL</label><input name="supportQrImage" id="about-qr" value="${esc(s.supportQrImage || "")}" /></div>
      <div class="adm-field"><label>QR Label</label><input name="supportQrLabel" value="${esc(s.supportQrLabel || "")}" /></div>
      <div class="adm-field"><label>Upload QR Image</label><div class="adm-upload-row"><input type="file" id="qr-upload" accept="image/*" /><span class="adm-upload-status" id="qr-upload-status"></span></div></div>
      <div class="adm-field adm-form-full"><label>Buy Me a Coffee URL</label><input name="supportBmcUrl" value="${esc(s.supportBmcUrl || "")}" /></div>
      <div class="adm-field adm-form-full" style="grid-column:1/-1;margin-top:16px"><h3 style="margin:0 0 8px">Theme & Datetime</h3></div>
      <div class="adm-field"><label>Default Theme</label><select name="defaultTheme"><option value="light" ${s.defaultTheme==="light"?"selected":""}>Light</option><option value="dark" ${s.defaultTheme==="dark"?"selected":""}>Dark</option></select></div>
      <div class="adm-field"><label>Floating Datetime Position</label><select name="datetimePosition"><option value="bottom-right" ${s.datetimePosition==="bottom-right"?"selected":""}>Bottom Right</option><option value="bottom-left" ${s.datetimePosition==="bottom-left"?"selected":""}>Bottom Left</option><option value="top-right" ${s.datetimePosition==="top-right"?"selected":""}>Top Right</option><option value="top-left" ${s.datetimePosition==="top-left"?"selected":""}>Top Left</option></select></div>
      <div class="adm-check-row"><input type="checkbox" name="datetimeEnabled" ${s.datetimeEnabled !== "false" ? "checked" : ""} /><label>Enable Floating Datetime</label></div>
    </div>
    <div class="adm-panel-head" style="border-top:1px solid var(--border);border-bottom:none"><div></div><button type="submit" class="btn btn-primary">Save About & Support</button></div>
    </form>`;
  $("#about-form")!.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const body = Object.fromEntries(fd.entries()); body.datetimeEnabled = !!fd.get("datetimeEnabled");
    try { await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(body) }); await reloadContent(); toast("Saved — site updated", "success"); } catch (e: any) { toast(e.message, "error"); }
  });
  // Upload handlers
  const setupUpload = (inputId: string, targetId: string, statusId: string) => {
    const input = document.getElementById(inputId) as HTMLInputElement;
    if (!input) return;
    input.addEventListener("change", async () => {
      if (!input.files?.length) return;
      const fd = new FormData(); fd.append("file", input.files[0]);
      const status = document.getElementById(statusId)!; status.textContent = "Uploading...";
      try { const res = await fetch("/api/admin/upload", { method: "POST", body: fd }); const data = await res.json(); if (data.url) (document.getElementById(targetId) as HTMLInputElement).value = data.url; status.textContent = "Done!"; } catch { status.textContent = "Failed"; }
      setTimeout(() => (status.textContent = ""), 2000);
    });
  };
  setupUpload("about-upload", "about-photo", "about-upload-status");
  setupUpload("qr-upload", "about-qr", "qr-upload-status");
}

// ---------- ADVERTISEMENTS ----------
async function renderAds(c: HTMLElement): Promise<void> {
  c.innerHTML = `<div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:22px;font-weight:800">Advertisements</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Manage ad banners shown on the site</p></div><button class="btn btn-primary btn-sm" id="ad-add">${AICON.plus} Add Ad</button></div><div id="ad-wrap"><div class="note-box">Loading…</div></div>`;
  $("#ad-add")!.addEventListener("click", () => openAdDrawer(null));
  await loadAdsTable();
}
async function loadAdsTable(): Promise<void> {
  const wrap = $("#ad-wrap")!;
  try {
    const data = await api("/api/admin/ads");
    wrap.innerHTML = `<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Title</th><th>Image</th><th>Position</th><th>Active</th><th style="text-align:right">Actions</th></tr></thead><tbody>${data.ads.map((a: any) => `<tr><td><div class="cell-title">${esc(a.title)}</div></td><td>${a.imageUrl ? `<img src="${esc(a.imageUrl)}" style="width:60px;height:30px;object-fit:cover;border-radius:4px" />` : "—"}</td><td>${esc(a.position)}</td><td><span class="adm-toggle ${a.active ? "on" : ""}" onclick="admin.toggleAd('${a.id}',${!a.active})"></span></td><td><div class="adm-row-actions" style="justify-content:flex-end"><button class="adm-row-btn" onclick="admin.editAd('${a.id}')" title="Edit">${AICON.edit}</button><button class="adm-row-btn danger" onclick="admin.delAd('${a.id}','${esc(a.title.slice(0,20))}')" title="Delete">${AICON.trash}</button></div></td></tr>`).join("") || `<tr><td colspan="5" style="text-align:center;padding:30px;color:var(--fg-soft)">No ads yet</td></tr>`}</tbody></table></div>`;
  } catch { wrap.innerHTML = `<div class="note-box">Failed to load</div>`; }
}
function openAdDrawer(ad: any): void {
  const isEdit = !!ad;
  openDrawer(isEdit ? "Edit Ad" : "Add Ad", `<form id="ad-form" class="adm-form-grid">
    <div class="adm-field adm-form-full"><label>Title</label><input name="title" required value="${esc(ad?.title || "")}" /></div>
    <div class="adm-field"><label>Position</label><select name="position"><option value="sidebar" ${ad?.position==="sidebar"?"selected":""}>Sidebar</option><option value="header" ${ad?.position==="header"?"selected":""}>Header</option><option value="footer" ${ad?.position==="footer"?"selected":""}>Footer</option><option value="inline" ${ad?.position==="inline"?"selected":""}>Inline</option></select></div>
    <div class="adm-field"><label>Image URL</label><input name="imageUrl" id="ad-img-url" value="${esc(ad?.imageUrl || "")}" placeholder="Upload or paste URL" /></div>
    <div class="adm-field adm-form-full"><label>Upload Image</label><div class="adm-upload-row"><input type="file" id="ad-upload" accept="image/*" /><span class="adm-upload-status" id="ad-upload-status"></span></div></div>
    <div class="adm-field adm-form-full"><label>Link URL</label><input name="link" value="${esc(ad?.link || "#")}" /></div>
    <div class="adm-check-row"><input type="checkbox" name="active" ${ad?.active !== false ? "checked" : ""} /><label>Active</label></div>
  </form>`, async () => {
    const fd = new FormData($("#ad-form") as HTMLFormElement);
    const body: any = Object.fromEntries(fd.entries()); body.active = !!fd.get("active");
    try { if (isEdit) await api(`/api/admin/ads?id=${ad.id}`, { method: "PUT", body: JSON.stringify(body) }); else await api("/api/admin/ads", { method: "POST", body: JSON.stringify(body) }); toast("Saved", "success"); closeDrawer(); await loadAdsTable(); } catch (e: any) { toast(e.message, "error"); }
  });
  const up = document.getElementById("ad-upload") as HTMLInputElement;
  if (up) up.addEventListener("change", async () => { if (!up.files?.length) return; const fd = new FormData(); fd.append("file", up.files[0]); const st = document.getElementById("ad-upload-status")!; st.textContent = "Uploading..."; try { const r = await fetch("/api/admin/upload", { method: "POST", body: fd }); const d = await r.json(); if (d.url) (document.getElementById("ad-img-url") as HTMLInputElement).value = d.url; st.textContent = "Done!"; } catch { st.textContent = "Failed"; } setTimeout(() => st.textContent = "", 2000); });
}
async function editAd(id: string): Promise<void> { const d = await api("/api/admin/ads"); openAdDrawer(d.ads.find((a: any) => a.id === id)); }
async function delAd(id: string, title: string): Promise<void> { if (!confirm(`Delete "${title}"?`)) return; try { await api(`/api/admin/ads?id=${id}`, { method: "DELETE" }); toast("Deleted", "success"); await loadAdsTable(); } catch (e: any) { toast(e.message, "error"); } }
async function toggleAd(id: string, active: boolean): Promise<void> { try { await api(`/api/admin/ads?id=${id}`, { method: "PUT", body: JSON.stringify({ active }) }); await loadAdsTable(); } catch {} }

// ---------- ANALYTICS ----------
async function renderAnalytics(c: HTMLElement): Promise<void> {
  c.innerHTML = `<div style="margin-bottom:20px"><h1 style="margin:0;font-size:22px;font-weight:800">Analytics Dashboard</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Content statistics & visitor activity</p></div><div id="an-wrap"><div class="note-box">Loading analytics…</div></div>`;
  try {
    const data = await api("/api/admin/analytics");
    const t = data.totals;
    const statCards = [
      ["📄", t.pages, "Pages", "acc-primary"], ["📁", t.categories, "Categories", "acc-amber"],
      ["🗂️", t.cards, "Cards", "acc-emerald"], ["📰", t.articles, "Articles", "acc-purple"],
      ["📢", t.updates, "Updates", "acc-rose"], ["🔗", t.social, "Social Links", "acc-cyan"],
      ["📰", t.newspapers, "Newspapers", "acc-orange"], ["📋", t.legal, "Legal Pages", "acc-teal"],
      ["👥", t.subscribers, "Subscribers", "acc-primary"], ["📢", t.ads, "Ads", "acc-amber"],
      ["🔖", t.bookmarks, "Bookmarks", "acc-emerald"], ["📜", t.history, "History Entries", "acc-purple"],
    ];
    c.querySelector("#an-wrap")!.innerHTML = `
      <div class="adm-stat-grid">${statCards.map(([i, v, l, a]) => `<div class="adm-stat"><div class="adm-stat-icon ${a}">${i}</div><div class="adm-stat-val">${v}</div><div class="adm-stat-lbl">${l}</div></div>`).join("")}</div>
      <div class="grid-cards" style="display:grid;grid-template-columns:1fr;gap:20px;margin-top:20px" class="grid-cards grid-2">
        <div class="adm-panel"><div class="adm-panel-head"><h3>Pages by Category Count</h3></div><div class="adm-panel-body"><ul class="adm-list">${data.pageStats.map((p: any) => `<li><div class="adm-list-icon">📄</div><div style="flex:1"><div class="adm-list-title">${esc(p.title)}</div><div class="adm-list-meta">${p.categories} categories</div></div></li>`).join("")}</ul></div></div>
        <div class="adm-panel"><div class="adm-panel-head"><h3>Recent Visitor Activity</h3></div><div class="adm-panel-body"><ul class="adm-list">${data.recentHistory.map((h: any) => `<li><div class="adm-list-icon">${h.type === "page" ? "📄" : h.type === "card" ? "🗂️" : "📰"}</div><div style="flex:1"><div class="adm-list-title">${esc(h.title)}</div><div class="adm-list-meta">${new Date(h.createdAt).toLocaleString("en-IN")}</div></div></li>`).join("") || "<li><div class='adm-list-meta'>No activity yet</div></li>"}</ul></div></div>
      </div>`;
  } catch { c.querySelector("#an-wrap")!.innerHTML = `<div class="note-box">Failed to load analytics</div>`; }
}

// ---------- NEWSLETTER ----------
async function renderNewsletter(c: HTMLElement): Promise<void> {
  c.innerHTML = `<div style="margin-bottom:20px"><h1 style="margin:0;font-size:22px;font-weight:800">Newsletter Subscribers</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Manage email subscribers</p></div><div id="nl-wrap"><div class="note-box">Loading…</div></div>`;
  try {
    const data = await api("/api/admin/newsletter");
    c.innerHTML = `<div class="adm-stat-grid" style="grid-template-columns:repeat(2,1fr)"><div class="adm-stat"><div class="adm-stat-icon acc-primary">👥</div><div class="adm-stat-val">${data.count}</div><div class="adm-stat-lbl">Total Subscribers</div></div></div>
    <div class="adm-panel" style="margin-top:20px"><div class="adm-panel-head"><h3>Subscriber List</h3></div><div class="adm-panel-body"><div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>Email</th><th>Subscribed</th><th style="text-align:right">Actions</th></tr></thead><tbody>${data.subscribers.map((s: any) => `<tr><td>${esc(s.email)}</td><td>${new Date(s.createdAt).toLocaleDateString("en-IN")}</td><td style="text-align:right"><button class="adm-row-btn danger" onclick="admin.delSubscriber('${s.id}')">${AICON.trash}</button></td></tr>`).join("") || `<tr><td colspan="3" style="text-align:center;padding:30px;color:var(--fg-soft)">No subscribers yet</td></tr>`}</tbody></table></div></div></div>`;
  } catch { c.innerHTML = `<div class="note-box">Failed to load</div>`; }
}
async function delSubscriber(id: string): Promise<void> { try { await api(`/api/admin/newsletter?id=${id}`, { method: "DELETE" }); toast("Removed", "success"); renderNewsletter($("#adm-content")!); } catch {} }

// ---------- MAINTENANCE MODE ----------
async function renderMaintenance(c: HTMLElement): Promise<void> {
  c.innerHTML = `<div style="margin-bottom:20px"><h1 style="margin:0;font-size:22px;font-weight:800">Maintenance Mode</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Temporarily take the site offline for updates</p></div><div id="mt-wrap"><div class="note-box">Loading…</div></div>`;
  try {
    const data = await fetch("/api/admin/maintenance").then(r => r.json());
    const enabled = data.enabled;
    c.innerHTML = `<div class="adm-panel"><div class="adm-panel-body" style="text-align:center;padding:40px">
      <div style="font-size:48px;margin-bottom:16px">${enabled ? "🔧" : "✅"}</div>
      <h3 style="margin:0 0 8px;font-size:18px">Maintenance Mode is ${enabled ? "<span style='color:var(--danger)'>ON</span>" : "<span style='color:var(--success)'>OFF</span>"}</h3>
      <p style="color:var(--fg-soft);font-size:14px;margin:0 0 20px;max-width:400px">${enabled ? "The website is currently offline. Visitors will see a maintenance page." : "The website is live and accessible to all visitors."}</p>
      <button class="btn ${enabled ? "btn-primary" : "btn-outline"}" onclick="admin.toggleMaintenance(${!enabled})">${enabled ? "🟢 Turn OFF Maintenance" : "🔴 Turn ON Maintenance"}</button>
    </div></div>`;
  } catch { c.innerHTML = `<div class="note-box">Failed to load</div>`; }
}
async function toggleMaintenance(enable: boolean): Promise<void> {
  try { await api("/api/admin/maintenance", { method: "PUT", body: JSON.stringify({ enabled: enable }) }); toast(enable ? "Maintenance mode ON" : "Site is live", "success"); renderMaintenance($("#adm-content")!); } catch (e: any) { toast(e.message, "error"); }
}

// ---------- SETTINGS ----------
async function renderSettings(c: HTMLElement): Promise<void> {
  const s = aState.content?.settings || {};
  c.innerHTML = `<div style="margin-bottom:20px"><h1 style="margin:0;font-size:22px;font-weight:800">Website Settings</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Centralized configuration — changes sync everywhere instantly</p></div>
    <form id="set-form" class="adm-panel"><div class="adm-panel-body adm-settings-grid">
      <div class="adm-field"><label>Site Name</label><input name="siteName" value="${esc(s.siteName || "")}" /></div>
      <div class="adm-field"><label>Logo Letter</label><input name="logoLetter" value="${esc(s.logoLetter || "V")}" maxlength="2" /></div>
      <div class="adm-field adm-form-full"><label>Tagline</label><input name="tagline" value="${esc(s.tagline || "")}" /></div>
      <div class="adm-field adm-form-full"><label>Footer About Text</label><textarea name="footerAbout">${esc(s.footerAbout || "")}</textarea></div>
      <div class="adm-field"><label>Contact Email</label><input name="contactEmail" value="${esc(s.contactEmail || "")}" /></div>
      <div class="adm-field"><label>Contact Phone</label><input name="contactPhone" value="${esc(s.contactPhone || "")}" /></div>
      <div class="adm-field adm-form-full"><label>Contact Address</label><input name="contactAddress" value="${esc(s.contactAddress || "")}" /></div>
      <div class="adm-field adm-form-full"><label>Footer Links (pipe | separated)</label><input name="footerLinks" value="${esc(s.footerLinks || "")}" /></div>
      <div class="adm-field"><label>Twitter URL</label><input name="socialTwitter" value="${esc(s.socialTwitter || "")}" /></div>
      <div class="adm-field"><label>Facebook URL</label><input name="socialFacebook" value="${esc(s.socialFacebook || "")}" /></div>
      <div class="adm-field"><label>YouTube URL</label><input name="socialYoutube" value="${esc(s.socialYoutube || "")}" /></div>
      <div class="adm-field"><label>SEO Title</label><input name="seoTitle" value="${esc(s.seoTitle || "")}" /></div>
      <div class="adm-field adm-form-full"><label>SEO Description</label><textarea name="seoDescription">${esc(s.seoDescription || "")}</textarea></div>
    </div>
    <div class="adm-panel-head" style="border-top:1px solid var(--border);border-bottom:none"><div></div><button type="submit" class="btn btn-primary">Save Settings</button></div>
    </form>`;
  $("#set-form")!.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const body = Object.fromEntries(fd.entries());
    try {
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(body) });
      await reloadContent(); toast("Settings saved — site updated", "success");
    } catch (e: any) { toast(e.message, "error"); }
  });
}

// ---------- IMPORT / EXPORT ----------
function renderData(c: HTMLElement): void {
  c.innerHTML = `<div style="margin-bottom:20px"><h1 style="margin:0;font-size:22px;font-weight:800">Import / Export</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">Backup, restore, and migrate your content</p></div>
    <div class="grid-cards grid-2" style="display:grid;gap:20px">
      <div class="adm-panel">
        <div class="adm-panel-head"><div><h3>Export Backup</h3><p>Download all content as JSON</p></div></div>
        <div class="adm-panel-body">
          <p style="font-size:13px;color:var(--fg-soft);margin:0 0 16px">Exports all pages, categories, cards, and settings into a single JSON file for safe-keeping or migration.</p>
          <button class="btn btn-primary" id="data-export">${AICON.download} Download Backup</button>
        </div>
      </div>
      <div class="adm-panel">
        <div class="adm-panel-head"><div><h3>Import / Restore</h3><p>Restore from a backup file</p></div></div>
        <div class="adm-panel-body">
          <p style="font-size:13px;color:var(--fg-soft);margin:0 0 16px">Upload a previously exported JSON file. This will <strong>replace</strong> all current content.</p>
          <input type="file" id="data-import-file" accept=".json" style="font-size:13px;margin-bottom:12px;width:100%" />
          <button class="btn btn-primary" id="data-import" disabled>${AICON.upload} Restore Backup</button>
        </div>
      </div>
    </div>`;
  $("#data-export")!.addEventListener("click", async () => {
    try {
      const data = await api("/api/admin/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `venkat-insights-backup-${new Date().toISOString().split("T")[0]}.json`; a.click();
      URL.revokeObjectURL(url);
      toast("Backup downloaded", "success");
    } catch { toast("Export failed", "error"); }
  });
  const fileInput = $("#data-import-file") as HTMLInputElement;
  const importBtn = $("#data-import") as HTMLButtonElement;
  fileInput.addEventListener("change", () => { importBtn.disabled = !fileInput.files?.length; });
  importBtn.addEventListener("click", async () => {
    if (!fileInput.files?.length) return;
    if (!confirm("This will REPLACE all current content. Continue?")) return;
    try {
      const text = await fileInput.files[0].text();
      const data = JSON.parse(text);
      await api("/api/admin/export", { method: "POST", body: JSON.stringify(data) });
      await reloadContent(); toast("Backup restored", "success"); renderView("dashboard");
    } catch (e: any) { toast("Import failed: " + e.message, "error"); }
  });
}

// ---------- DRAWER ----------
function openDrawer(title: string, bodyHtml: string, onSave: () => void): void {
  const drawer = $("#adm-drawer")!;
  const panel = $("#adm-drawer-panel")!;
  panel.innerHTML = `<div class="adm-drawer-head"><h3>${esc(title)}</h3><button class="adm-row-btn" onclick="admin.closeDrawer()">${ICON.close}</button></div>
    <div class="adm-drawer-body">${bodyHtml}</div>
    <div class="adm-drawer-foot"><button class="btn btn-outline" onclick="admin.closeDrawer()">Cancel</button><button class="btn btn-primary" id="drawer-save">Save</button></div>`;
  drawer.classList.add("open");
  document.body.style.overflow = "hidden";
  $("#drawer-save")!.addEventListener("click", onSave);
}
function closeDrawer(): void {
  $("#adm-drawer")?.classList.remove("open");
  document.body.style.overflow = "";
}

// ---------- LIVE PREVIEW ----------
let previewActive = false;
function togglePreview(): void {
  previewActive = !previewActive;
  const badge = $("#adm-preview-badge");
  if (badge) badge.hidden = !previewActive;
  if (previewActive) {
    // Show public site in a new view (quick peek)
    window.open(window.location.href, "_blank");
    previewActive = false;
    if (badge) badge.hidden = true;
    toast("Opened live site in new tab — admin changes auto-sync", "success");
  }
}

// ---------- ACTIONS (exposed via window.admin) ----------
async function toggle(type: string, id: string, field: string, value: boolean): Promise<void> {
  const url = type === "page" ? `/api/admin/pages?id=${id}` : `/api/admin/categories?id=${id}`;
  try {
    await api(url, { method: "PUT", body: JSON.stringify({ [field]: value }) });
    await reloadContent();
    if (type === "page") loadPagesTable(); else loadCategoriesTable();
  } catch (e: any) { toast(e.message, "error"); }
}
async function move(type: string, id: string, dir: string): Promise<void> {
  // Find current order, swap with neighbor
  const list = type === "page" ? aState.content?.pages : aState.content?.pages.flatMap((p) => p.categories);
  if (!list) return;
  // Use content tree to find order values — but admin list may differ. Fetch fresh.
  const url = type === "page" ? "/api/admin/pages" : `/api/admin/categories${aState.pageFilter ? "?pageId=" + aState.pageFilter : ""}`;
  const data = await api(url);
  const items = data[type === "page" ? "pages" : "categories"];
  const idx = items.findIndex((x: any) => x.id === id);
  if (idx < 0) return;
  const swapIdx = dir === "up" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= items.length) return;
  const cur = items[idx], nxt = items[swapIdx];
  const putUrl = type === "page" ? `/api/admin/pages?id=${id}` : `/api/admin/categories?id=${id}`;
  const putUrl2 = type === "page" ? `/api/admin/pages?id=${nxt.id}` : `/api/admin/categories?id=${nxt.id}`;
  await api(putUrl, { method: "PUT", body: JSON.stringify({ order: nxt.order }) });
  await api(putUrl2, { method: "PUT", body: JSON.stringify({ order: cur.order }) });
  await reloadContent();
  if (type === "page") loadPagesTable(); else loadCategoriesTable();
  toast("Order updated", "success");
}
async function moveCard(id: string, dir: string): Promise<void> {
  const data = await api(`/api/admin/cards${aState.categoryFilter ? "?categoryId=" + aState.categoryFilter : aState.pageFilter ? "?pageId=" + aState.pageFilter : ""}`);
  const cards = data.cards;
  const idx = cards.findIndex((x: any) => x.id === id);
  if (idx < 0) return;
  const swapIdx = dir === "up" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= cards.length) return;
  const cur = cards[idx], nxt = cards[swapIdx];
  await api(`/api/admin/cards?id=${id}`, { method: "PUT", body: JSON.stringify({ priority: nxt.priority }) });
  await api(`/api/admin/cards?id=${nxt.id}`, { method: "PUT", body: JSON.stringify({ priority: cur.priority }) });
  await reloadContent(); loadCardsTable();
  toast("Order updated", "success");
}
async function del(type: string, id: string, name: string): Promise<void> {
  if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
  const url = type === "page" ? `/api/admin/pages?id=${id}` : type === "category" ? `/api/admin/categories?id=${id}` : `/api/admin/cards?id=${id}`;
  try {
    await api(url, { method: "DELETE" });
    await reloadContent(); toast("Deleted", "success");
    if (type === "page") loadPagesTable(); else if (type === "category") loadCategoriesTable(); else loadCardsTable();
  } catch (e: any) { toast(e.message, "error"); }
}
async function duplicate(type: string, id: string): Promise<void> {
  // Fetch the item, then create a copy
  try {
    if (type === "page") {
      const data = await api("/api/admin/pages");
      const p = data.pages.find((x: any) => x.id === id);
      if (p) { await api("/api/admin/pages", { method: "POST", body: JSON.stringify({ title: p.title + " (Copy)", slug: p.slug + "-copy", description: p.description, icon: p.icon, subtitle: p.subtitle, color: p.color }) }); }
    } else if (type === "card") {
      const data = await api(`/api/admin/cards?pageId=${aState.pageFilter || ""}`);
      const card = data.cards.find((x: any) => x.id === id);
      if (card) { await api("/api/admin/cards", { method: "POST", body: JSON.stringify({ pageId: card.pageId, categoryId: card.categoryId, title: card.title + " (Copy)", subtitle: card.subtitle, description: card.description, link: card.link, icon: card.icon, action: card.action, badge: card.badge, featured: card.featured, tags: card.tags, keywords: card.keywords }) }); }
    }
    await reloadContent(); toast("Duplicated", "success");
    if (type === "page") loadPagesTable(); else if (type === "card") loadCardsTable();
  } catch (e: any) { toast(e.message, "error"); }
}
async function bulk(action: string): Promise<void> {
  const ids = [...aState.selected];
  if (!ids.length) return;
  if (action === "delete" && !confirm(`Delete ${ids.length} selected cards?`)) return;
  try {
    await api("/api/admin/bulk", { method: "POST", body: JSON.stringify({ type: "card", ids, action }) });
    aState.selected.clear(); await reloadContent(); loadCardsTable();
    toast(`${action} applied to ${ids.length} items`, "success");
  } catch (e: any) { toast(e.message, "error"); }
}
async function editPage(id: string): Promise<void> {
  const data = await api("/api/admin/pages");
  openPageDrawer(data.pages.find((p: any) => p.id === id));
}
async function editCategory(id: string): Promise<void> {
  const data = await api(`/api/admin/categories${aState.pageFilter ? "?pageId=" + aState.pageFilter : ""}`);
  openCategoryDrawer(data.categories.find((c: any) => c.id === id));
}
async function editCard(id: string): Promise<void> {
  const data = await api(`/api/admin/cards?pageId=${aState.pageFilter || ""}`);
  openCardDrawer(data.cards.find((c: any) => c.id === id));
}

// ---------- Expose window.admin ----------
export function setupAdminGlobal(): void {
  (window as any).admin = {
    go: renderView, closeDrawer, toggle, move, moveCard, del, duplicate, bulk,
    editPage, editCategory, editCard, editArticle, delArticle,
    editSocial, delSocial, toggleSocial,
    editNewspaper, delNewspaper,
    editLegal, delLegal,
    editUpdate, delUpdate, toggleUpdate,
    editAd, delAd, toggleAd,
    delSubscriber, toggleMaintenance,
  };
}

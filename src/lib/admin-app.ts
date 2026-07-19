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
        </div>
        <div class="admin-sidebar-group">
          <div class="admin-sidebar-label">System</div>
          ${sideLink("settings", "Website Settings", AICON.settings)}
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
  };
}

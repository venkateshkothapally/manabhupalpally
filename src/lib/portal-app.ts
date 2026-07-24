// Vanilla JS application logic — no framework.
// Fetches content from /api/content (DB-backed) and renders the portal.
// Exposes a global `portal` object with all interactivity.
import type { ContentData, PageData, CategoryData } from "@/lib/content";
import { PORTAL_CSS } from "@/lib/portal-css";
import {
  buildHeader,
  buildHome,
  buildPageView,
  buildSearchResults,
  buildFooter,
  buildModal,
  catBlock,
  linkCard,
} from "@/lib/portal-html";
import {
  buildAbout,
  buildLegalPage,
  buildBookmarks,
  buildHistory,
  buildQuickLinks,
  buildResources,
} from "@/lib/portal-pages";
import { ICON, getCategoryIcon } from "@/lib/portal-icons";
// Wraps an SVG icon in a properly sized inline-block container
function iconSVG(svg: string): string {
  return `<span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px">${svg}</span>`;
}

// ---------- App state ----------
const state = {
  section: "home",
  search: "",
  theme: "light",
  fontSize: "medium",
  content: null as ContentData | null,
  adminMode: false,
  sessionId: "default",
  adminAuthed: false,
};

// ---------- DOM helpers ----------
function $(sel: string, root: ParentNode = document): HTMLElement | null {
  return root.querySelector(sel);
}
function $all(sel: string, root: ParentNode = document): NodeListOf<HTMLElement> {
  return root.querySelectorAll(sel);
}
function el(tag: string, attrs: Record<string, string> = {}, html = ""): HTMLElement {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  if (html) e.innerHTML = html;
  return e;
}

// ---------- Toast ----------
function toast(msg: string, type = ""): void {
  let container = $(".toast-container") as HTMLElement | null;
  if (!container) {
    container = el("div", { class: "toast-container" });
    document.body.appendChild(container);
  }
  const t = el("div", { class: `toast ${type}` }, msg);
  container.appendChild(t);
  setTimeout(() => {
    t.style.opacity = "0";
    t.style.transition = "opacity 0.2s";
    setTimeout(() => t.remove(), 200);
  }, 2500);
}

// ---------- Render the public site ----------
function renderPublic(): void {
  const content = state.content;
  if (!content) return;
  const root = $("#app-root") as HTMLElement;
  const navPages = content.pages.filter((p) => p.published && p.visible);
  root.innerHTML = `
    ${buildHeader(content.settings, navPages)}
    <main class="portal-main" id="portal-main"></main>
    ${buildFooter(content.settings, content.legalPages)}
    ${buildModal()}
  `;
  renderSection("home");
}

function renderSection(section: string): void {
  const main = $("#portal-main");
  if (!main || !state.content) return;
  state.section = section;
  state.search = "";
  main.innerHTML = "";
  // New special pages
  if (section === "about") {
    main.innerHTML = `<section data-view="about">${buildAbout(state.content)}</section>`;
  } else if (section === "quick-links") {
    main.innerHTML = `<section data-view="quick-links">${buildQuickLinks(state.content)}</section>`;
  } else if (section === "resources") {
    main.innerHTML = `<section data-view="resources">${buildResources(state.content)}</section>`;
  } else if (section === "bookmarks") {
    renderBookmarksPage(main);
  } else if (section === "history") {
    renderHistoryPage(main);
  } else if (section.startsWith("legal-")) {
    const slug = section.slice(6);
    const lp = state.content.legalPages?.find((l) => l.slug === slug);
    main.innerHTML = `<section data-view="legal">${lp ? buildLegalPage(lp) : '<div class="note-box">Legal page not found.</div>'}</section>`;
  } else if (section === "home") {
    main.innerHTML = `<section data-view="home">${buildHome(state.content)}</section>`;
  } else {
    const page = state.content.pages.find((p) => p.slug === section);
    if (page) {
      main.innerHTML = `<section data-view="${esc(section)}">${buildPageView(page, state.content.latestUpdates || [])}</section>`;
    } else {
      main.innerHTML = `<div class="note-box">Page not found.</div>`;
    }
  }
  // update nav active states
  $all("[data-nav]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-nav") === section));
  $all("[data-mnav]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-mnav") === section));
  const mn = $("#mobile-nav");
  if (mn) mn.classList.remove("open");
  // render articles for this page (only for content pages)
  setTimeout(() => renderArticlesForPage(section), 50);
  // record history
  recordHistory(section);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- Tab switching (jobs) ----------
function switchJobTab(catId: string): void {
  if (!state.content) return;
  const jobsPage = state.content.pages.find((p) => p.slug === "jobs");
  if (!jobsPage) return;
  const jobCats = jobsPage.categories.filter((c) => c.slug !== "latest-notifications" && c.slug !== "results-downloads");
  $all("[data-jobtab]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-jobtab") === catId));
  const c = document.getElementById("job-content");
  if (!c) return;
  if (catId === "all") {
    c.innerHTML = buildAllBlockHTML(jobCats, "All Jobs", "📋", "acc-primary");
    return;
  }
  const cat = jobCats.find((x) => x.id === catId);
  if (!cat) return;
  const idx = jobCats.indexOf(cat);
  c.innerHTML = buildCatBlockHTML(cat, ACCENTS[idx % ACCENTS.length]);
}

// ---------- Sidebar switching (education) ----------
function switchEduTab(catId: string): void {
  if (!state.content) return;
  const eduPage = state.content.pages.find((p) => p.slug === "education");
  if (!eduPage) return;
  const cats = eduPage.categories.filter((c) => c.slug !== "emergency");
  $all("[data-eduside]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-eduside") === catId));
  const c = document.getElementById("edu-content");
  if (!c) return;
  if (catId === "all") {
    c.innerHTML = buildAllBlockHTML(cats, "All Categories", "📋", "acc-primary");
    return;
  }
  const cat = cats.find((x) => x.id === catId);
  if (!cat) return;
  const idx = cats.indexOf(cat);
  c.innerHTML = buildCatBlockHTML(cat, ACCENTS[idx % ACCENTS.length]);
}

// ---------- Sidebar switching (govt-services) ----------
function switchGovtTab(catId: string): void {
  if (!state.content) return;
  const govtPage = state.content.pages.find((p) => p.slug === "govt-services");
  if (!govtPage) return;
  const cats = govtPage.categories.filter((c) => c.slug !== "emergency");
  $all("[data-govtside]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-govtside") === catId));
  const c = document.getElementById("govt-content");
  if (!c) return;
  if (catId === "all") {
    c.innerHTML = buildAllBlockHTML(cats, "All Services", "📋", "acc-primary");
    return;
  }
  const cat = cats.find((x) => x.id === catId);
  if (!cat) return;
  const idx = cats.indexOf(cat);
  c.innerHTML = buildCatBlockHTML(cat, ACCENTS[idx % ACCENTS.length]);
}

const ACCENTS = ["acc-primary", "acc-amber", "acc-emerald", "acc-rose", "acc-purple", "acc-cyan", "acc-orange", "acc-teal"];

// Generate category block HTML (for tab/sidebar switching)
function buildCatBlockHTML(cat: any, accent: string): string {
  const svgIcon = getCategoryIcon(cat.icon, cat.slug || cat.id);
  const iconHtml = svgIcon.startsWith("<svg") ? iconSVG(svgIcon) : esc(cat.icon);
  return `<div class="cat-block" data-cat-id="${esc(cat.id)}">
    <div class="cat-block-head">
      <div class="cbh-icon ${accent}">${iconHtml}</div>
      <div><h3>${esc(cat.title)}</h3><p>${cat.cards.length} resources available</p></div>
    </div>
    <div class="grid-cards grid-4">${cat.cards.map((c: any) => buildCardHTML(c)).join("")}</div>
  </div>`;
}

// Generate "All" block HTML — combines cards from all categories
function buildAllBlockHTML(cats: any[], title: string, icon: string, accent: string): string {
  const allCards = cats.flatMap((c) => c.cards);
  const svgIcon = getCategoryIcon(icon, "all");
  const iconHtml = svgIcon.startsWith("<svg") ? iconSVG(svgIcon) : esc(icon);
  return `<div class="cat-block" data-cat-id="all">
    <div class="cat-block-head">
      <div class="cbh-icon ${accent}">${iconHtml}</div>
      <div><h3>${esc(title)}</h3><p>${allCards.length} resources across ${cats.length} categories</p></div>
    </div>
    <div class="grid-cards grid-4">${allCards.map((c: any) => buildCardHTML(c)).join("")}</div>
  </div>`;
}

// Generate a single card HTML (mirrors linkCard from portal-html)
function buildCardHTML(card: any): string {
  const summary = card.subtitle || card.description || "";
  const external = card.link !== "#" && card.link.startsWith("http");
  const tel = card.link.startsWith("tel:");
  const isTool = card.link === "#" && !!card.action;
  const arrow = external || tel ? ICON.external : ICON.chevron;
  const badges: string[] = [];
  if (card.isNew) badges.push(`<span class="badge" style="background:var(--success-soft);color:var(--success)">New</span>`);
  if (card.featured) badges.push(`<span class="badge" style="background:var(--accent-soft);color:var(--accent)">Featured</span>`);
  if (card.popular) badges.push(`<span class="badge" style="background:var(--purple-soft);color:var(--purple)">Popular</span>`);
  if (card.verified) badges.push(`<span class="badge" style="background:var(--primary-soft);color:var(--primary)">✓ Verified</span>`);
  if (card.badge) badges.push(`<span class="badge badge-cat">${esc(card.badge)}</span>`);
  if (card.link === "#" && !isTool) {
    return `<div class="card" title="Link coming soon"><div class="card-head"><h4>${esc(card.title)}</h4><span class="card-icon">${arrow}</span></div>${summary ? `<p class="card-summary">${esc(summary)}</p>` : ""}${badges.length ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${badges.join("")}</div>` : ""}<span class="badge badge-soon">Coming Soon</span></div>`;
  }
  if (isTool) {
    return `<button class="card" onclick="portal.openTool('${esc(card.action)}','${esc(card.title)}','${esc(summary)}')" style="text-align:left;width:100%"><div class="card-head"><h4>${esc(card.title)}</h4><span class="card-icon">${ICON.chevron}</span></div>${summary ? `<p class="card-summary">${esc(summary)}</p>` : ""}${badges.length ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${badges.join("")}</div>` : ""}<span class="cat-card-count" style="margin-top:4px">Open tool →</span></button>`;
  }
  return `<a class="card" href="${esc(card.link)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}><div class="card-head"><h4>${esc(card.title)}</h4><span class="card-icon">${arrow}</span></div>${summary ? `<p class="card-summary">${esc(summary)}</p>` : ""}${badges.length ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${badges.join("")}</div>` : ""}</a>`;
}

// ---------- Articles rendering ----------
function renderArticlesForPage(pageSlug: string): void {
  const mount = document.getElementById("articles-mount");
  if (!mount || !state.content) return;
  const articles = (state.content.articles || []).filter((a) => a.pageSlug === pageSlug);
  if (articles.length === 0) { mount.innerHTML = ""; return; }
  mount.innerHTML = `<section class="article-section">
    <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-purple">📰</div><div><h2>Latest Articles & Updates</h2><p>${articles.length} published article${articles.length !== 1 ? "s" : ""} on this page</p></div></div></div>
    <div class="article-grid">
      ${articles.map((a) => articleCardHTML(a)).join("")}
    </div>
  </section>`;
}

function articleCardHTML(a: any): string {
  const date = new Date(a.publishDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const imgCount = a.images?.length || 0;
  return `<div class="article-card ${a.featured ? "article-card-featured" : ""}" onclick="portal.openArticle('${esc(a.id)}')">
    ${a.featured ? `<span class="featured-flag">★ Featured</span>` : ""}
    ${imgCount > 1 ? `<span class="article-card-img-count">🖼️ ${imgCount}</span>` : ""}
    ${a.featuredImage ? `<img class="article-card-img" src="${esc(a.featuredImage)}" alt="${esc(a.title)}" loading="lazy" />` : `<div class="article-card-img" style="display:flex;align-items:center;justify-content:center;font-size:40px">📄</div>`}
    <div class="article-card-body">
      ${a.category ? `<span class="article-card-cat">${esc(a.category)}</span>` : ""}
      <h3 class="article-card-title">${esc(a.title)}</h3>
      <p class="article-card-desc">${esc(a.description || "")}</p>
      <div class="article-card-meta"><span>✍ ${esc(a.author)}</span><span>·</span><span>${date}</span>${imgCount > 1 ? `<span>·</span><span>🖼️ ${imgCount} images</span>` : ""}</div>
    </div>
  </div>`;
}

// ---------- Article detail view ----------
function openArticle(id: string): void {
  if (!state.content) return;
  const a = state.content.articles.find((x) => x.id === id);
  if (!a) return;
  const main = $("#portal-main");
  if (!main) return;
  const date = new Date(a.publishDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const allImages = [...(a.featuredImage ? [{ url: a.featuredImage, caption: a.title, alt: a.title }] : []), ...(a.images || [])];
  const tags = a.tags || [];
  // Convert simple markdown **bold** to HTML
  const contentHTML = esc(a.content || "").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
  main.innerHTML = `<section data-view="article">
    <div class="article-detail">
      <button class="article-detail-back" onclick="portal.go('${esc(a.pageSlug)}')">${ICON.chevron} Back to ${esc(a.pageSlug)}</button>
      ${a.category ? `<span class="article-card-cat" style="margin-bottom:10px">${esc(a.category)}</span>` : ""}
      <h1>${esc(a.title)}</h1>
      <div class="article-detail-meta">
        <span>✍ ${esc(a.author)}</span><span>·</span><span>📅 ${date}</span>
        ${a.featured ? `<span class="pill pill-featured">Featured</span>` : ""}
      </div>
      ${a.featuredImage ? `<img class="article-detail-featured" src="${esc(a.featuredImage)}" alt="${esc(a.title)}" />` : ""}
      <div class="article-detail-content">${contentHTML}</div>
      ${tags.length ? `<div class="article-detail-tags">${tags.map((t) => `<span class="article-detail-tag">#${esc(t)}</span>`).join("")}</div>` : ""}
      ${allImages.length > 1 ? buildGalleryHTML(allImages) : ""}
    </div>
  </section>`;
  if (allImages.length > 1) initGallery(allImages);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- Gallery (carousel + lightbox) ----------
function buildGalleryHTML(images: any[]): string {
  return `<div class="gallery-head"><h3>📷 Image Gallery (${images.length})</h3>
    <div class="gallery-controls">
      <button class="gallery-ctrl-btn" id="gal-prev" title="Previous">${ICON.chevron.replace('m9 18 6-6-6-6', 'm15 18-6-6 6-6')}</button>
      <button class="gallery-ctrl-btn" id="gal-next" title="Next">${ICON.chevron}</button>
      <button class="gallery-ctrl-btn" id="gal-expand" title="Fullscreen">${ICON.external}</button>
    </div>
  </div>
  <div class="gallery-carousel" id="gal-carousel">
    <div class="gallery-track" id="gal-track">
      ${images.map((img, i) => `<div class="gallery-slide"><img src="${esc(img.url)}" alt="${esc(img.alt || img.caption || "")}" data-idx="${i}" /><${img.caption ? `div class="gallery-caption">${esc(img.caption)}</div` : "div"}></div>`).join("")}
    </div>
  </div>
  <div class="gallery-dots" id="gal-dots">${images.map((_, i) => `<div class="gallery-dot ${i === 0 ? "active" : ""}" data-idx="${i}"></div>`).join("")}</div>
  <div class="gallery-thumbs" id="gal-thumbs">${images.map((img, i) => `<img class="gallery-thumb ${i === 0 ? "active" : ""}" src="${esc(img.url)}" data-idx="${i}" alt="${esc(img.alt || "")}" />`).join("")}</div>
  <div class="lightbox" id="lightbox">
    <button class="lightbox-close" onclick="portal.closeLightbox()">✕</button>
    <span class="lightbox-counter" id="lb-counter"></span>
    <button class="lightbox-nav lightbox-prev" onclick="portal.lightboxNav(-1)">${ICON.chevron.replace('m9 18 6-6-6-6', 'm15 18-6-6 6-6')}</button>
    <img class="lightbox-img" id="lb-img" src="" alt="" />
    <button class="lightbox-nav lightbox-next" onclick="portal.lightboxNav(1)">${ICON.chevron}</button>
    <div class="lightbox-caption" id="lb-caption"></div>
  </div>`;
}

let galleryIndex = 0;
let galleryImages: any[] = [];

function initGallery(images: any[]): void {
  galleryImages = images;
  galleryIndex = 0;
  const track = document.getElementById("gal-track");
  const prev = document.getElementById("gal-prev");
  const next = document.getElementById("gal-next");
  const expand = document.getElementById("gal-expand");
  if (prev) prev.addEventListener("click", () => galleryGo(-1));
  if (next) next.addEventListener("click", () => galleryGo(1));
  if (expand) expand.addEventListener("click", () => openLightbox(galleryIndex));
  document.querySelectorAll(".gallery-dot").forEach((d) => d.addEventListener("click", () => galleryGoTo(parseInt((d as HTMLElement).dataset.idx || "0", 10))));
  document.querySelectorAll(".gallery-thumb").forEach((t) => t.addEventListener("click", () => galleryGoTo(parseInt((t as HTMLElement).dataset.idx || "0", 10))));
  document.querySelectorAll(".gallery-slide img").forEach((img) => img.addEventListener("click", () => openLightbox(parseInt((img as HTMLElement).dataset.idx || "0", 10))));
}

function galleryGo(dir: number): void {
  galleryIndex = (galleryIndex + dir + galleryImages.length) % galleryImages.length;
  updateGallery();
}
function galleryGoTo(idx: number): void {
  galleryIndex = idx;
  updateGallery();
}
function updateGallery(): void {
  const track = document.getElementById("gal-track");
  if (track) track.style.transform = `translateX(-${galleryIndex * 100}%)`;
  document.querySelectorAll(".gallery-dot").forEach((d, i) => d.classList.toggle("active", i === galleryIndex));
  document.querySelectorAll(".gallery-thumb").forEach((t, i) => t.classList.toggle("active", i === galleryIndex));
}

function openLightbox(idx: number): void {
  galleryIndex = idx;
  const lb = document.getElementById("lightbox");
  if (!lb) return;
  lb.classList.add("open");
  updateLightbox();
}
function closeLightbox(): void {
  document.getElementById("lightbox")?.classList.remove("open");
}
function lightboxNav(dir: number): void {
  galleryIndex = (galleryIndex + dir + galleryImages.length) % galleryImages.length;
  updateLightbox();
}
function updateLightbox(): void {
  const img = document.getElementById("lb-img") as HTMLImageElement | null;
  const counter = document.getElementById("lb-counter");
  const caption = document.getElementById("lb-caption");
  const cur = galleryImages[galleryIndex];
  if (img) img.src = cur.url;
  if (img) img.alt = cur.alt || cur.caption || "";
  if (counter) counter.textContent = `${galleryIndex + 1} / ${galleryImages.length}`;
  if (caption) caption.textContent = cur.caption || "";
}

// ---------- Section switching ----------
function go(section: string): void {
  if (state.adminMode) return;
  renderSection(section);
}

// ---------- Search ----------
function doSearch(q: string): void {
  if (state.adminMode) return;
  state.search = q;
  const main = $("#portal-main");
  if (!main || !state.content) return;
  if (q.trim().length === 0) {
    renderSection(state.section);
    return;
  }
  main.innerHTML = `<section data-view="search">${buildSearchResults(q, state.content)}</section>`;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function syncSearch(q: string): void {
  const hs = $("#header-search") as HTMLInputElement | null;
  if (hs) hs.value = q;
  doSearch(q);
}
function clearSearch(): void {
  const hs = $("#header-search") as HTMLInputElement | null;
  if (hs) hs.value = "";
  $all(".mobile-search input").forEach((i) => ((i as HTMLInputElement).value = ""));
  renderSection(state.section);
}

// ---------- Theme ----------
function toggleTheme(): void {
  state.theme = state.theme === "dark" ? "light" : "dark";
  localStorage.setItem("vi-theme", state.theme);
  applyTheme();
}
function applyTheme(): void {
  document.documentElement.setAttribute("data-theme", state.theme);
  const btn = $("#theme-btn");
  if (btn) btn.innerHTML = state.theme === "dark" ? ICON.sun : ICON.moon;
}

// ---------- Font size ----------
function setFontSize(size: string): void {
  state.fontSize = size;
  localStorage.setItem("vi-font-size", size);
  document.documentElement.setAttribute("data-font-size", size);
  $all("#dd-font .dropdown-item").forEach((n) =>
    n.classList.toggle("selected", n.textContent?.trim().toLowerCase() === size)
  );
  closeDropdowns();
}

// ---------- Dropdowns ----------
function toggleDropdown(id: string): void {
  const menu = document.getElementById(id);
  if (!menu) return;
  const isOpen = menu.classList.contains("open");
  closeDropdowns();
  if (!isOpen) menu.classList.add("open");
}
function closeDropdowns(): void {
  $all(".dropdown-menu").forEach((m) => m.classList.remove("open"));
}

// ---------- Mobile nav ----------
function toggleMobileNav(): void {
  const mn = $("#mobile-nav");
  if (mn) mn.classList.toggle("open");
}

// ---------- Newsletter ----------
async function subscribe(e: Event): Promise<void> {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  const email = (form.elements.namedItem("email") as HTMLInputElement).value;
  try {
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (res.ok) {
      toast(data.message || "Subscribed!", "success");
      form.reset();
    } else {
      toast(data.error || "Subscription failed", "error");
    }
  } catch {
    toast("Network error. Please try again.", "error");
  }
}

// ---------- Modal ----------
function openTool(action: string, title: string, desc: string): void {
  const overlay = $("#modal-overlay");
  const tEl = $("#modal-title");
  const dEl = $("#modal-desc");
  const body = $("#modal-body");
  if (!overlay || !tEl || !dEl || !body) return;
  tEl.textContent = title;
  dEl.textContent = desc;
  const builder = TOOL_BUILDERS[action];
  if (builder) {
    const { html, init } = builder();
    body.innerHTML = html;
    init(body);
  } else {
    body.innerHTML = `<div class="note-box">This tool is a demo placeholder. Full file-processing features require server-side libraries and will be available soon.</div>`;
  }
  overlay.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeModal(): void {
  const overlay = $("#modal-overlay");
  if (overlay) overlay.hidden = true;
  document.body.style.overflow = "";
}

// ============================================================
// TOOL IMPLEMENTATIONS (pure vanilla JS)
// ============================================================
type ToolBuilder = () => { html: string; init: (body: HTMLElement) => void };
const TOOL_BUILDERS: Record<string, ToolBuilder> = {
  "age-calculator": ageCalculator, "percentage-calculator": percentageCalculator,
  "bmi-calculator": bmiCalculator, "emi-calculator": emiCalculator,
  "gpa-calculator": gpaCalculator, "cgpa-calculator": cgpaCalculator,
  "qr-generator": qrGenerator, "password-generator": passwordGenerator,
  "text-counter": textCounter, "unit-converter": unitConverter, "color-picker": colorPicker,
};

function ageCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const today = new Date().toISOString().split("T")[0];
  const html = `<div class="field"><label class="field-label" for="ac-dob">Date of Birth</label><input class="field-input" id="ac-dob" type="date" /></div>
    <div class="field"><label class="field-label" for="ac-at">Age at Date</label><input class="field-input" id="ac-at" type="date" value="${today}" /></div>
    <button class="btn btn-primary btn-block" id="ac-btn">Calculate Age</button><div id="ac-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => { b.querySelector("#ac-btn")!.addEventListener("click", () => {
    const dob = (b.querySelector("#ac-dob") as HTMLInputElement).value, at = (b.querySelector("#ac-at") as HTMLInputElement).value;
    if (!dob || !at) return toast("Enter both dates", "error");
    const s = new Date(dob), e = new Date(at); if (s > e) return toast("Birth date must be before target", "error");
    let y = e.getFullYear() - s.getFullYear(), m = e.getMonth() - s.getMonth(), d = e.getDate() - s.getDate();
    if (d < 0) { m--; d += new Date(e.getFullYear(), e.getMonth(), 0).getDate(); } if (m < 0) { y--; m += 12; }
    const t = Math.floor((e.getTime() - s.getTime()) / 86400000);
    (b.querySelector("#ac-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${y} years, ${m} months, ${d} days</div><div class="tool-result-sub">Total: ${t.toLocaleString()} days</div></div>`;
  }); };
  return { html, init };
}
function percentageCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `<div class="field"><label class="field-label" for="pc-v">Value / Marks Obtained</label><input class="field-input" id="pc-v" type="number" placeholder="e.g. 450" /></div>
    <div class="field"><label class="field-label" for="pc-t">Total Value</label><input class="field-input" id="pc-t" type="number" placeholder="e.g. 600" /></div>
    <button class="btn btn-primary btn-block" id="pc-btn">Calculate Percentage</button><div id="pc-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => { b.querySelector("#pc-btn")!.addEventListener("click", () => {
    const v = parseFloat((b.querySelector("#pc-v") as HTMLInputElement).value), t = parseFloat((b.querySelector("#pc-t") as HTMLInputElement).value);
    if (isNaN(v) || isNaN(t) || t === 0) return toast("Enter valid numbers", "error");
    (b.querySelector("#pc-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${((v / t) * 100).toFixed(2)}%</div></div>`;
  }); };
  return { html, init };
}
function bmiCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `<div class="field"><label class="field-label" for="bc-w">Weight (kg)</label><input class="field-input" id="bc-w" type="number" placeholder="e.g. 70" /></div>
    <div class="field"><label class="field-label" for="bc-h">Height (cm)</label><input class="field-input" id="bc-h" type="number" placeholder="e.g. 175" /></div>
    <button class="btn btn-primary btn-block" id="bc-btn">Calculate BMI</button><div id="bc-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => { b.querySelector("#bc-btn")!.addEventListener("click", () => {
    const w = parseFloat((b.querySelector("#bc-w") as HTMLInputElement).value), h = parseFloat((b.querySelector("#bc-h") as HTMLInputElement).value) / 100;
    if (isNaN(w) || isNaN(h) || h === 0) return toast("Enter valid values", "error");
    const bmi = w / (h * h); let cat = "Normal", col = "var(--success)";
    if (bmi < 18.5) { cat = "Underweight"; col = "var(--accent)"; } else if (bmi >= 25 && bmi < 30) { cat = "Overweight"; col = "var(--warning)"; } else if (bmi >= 30) { cat = "Obese"; col = "var(--danger)"; }
    (b.querySelector("#bc-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${bmi.toFixed(1)}</div><div class="tool-result-sub" style="color:${col};font-weight:600">${cat}</div></div>`;
  }); };
  return { html, init };
}
function emiCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `<div class="field"><label class="field-label" for="ec-p">Loan Amount (₹)</label><input class="field-input" id="ec-p" type="number" placeholder="500000" /></div>
    <div class="field"><label class="field-label" for="ec-r">Interest Rate (%/yr)</label><input class="field-input" id="ec-r" type="number" step="0.1" placeholder="8.5" /></div>
    <div class="field"><label class="field-label" for="ec-t">Tenure (years)</label><input class="field-input" id="ec-t" type="number" placeholder="5" /></div>
    <button class="btn btn-primary btn-block" id="ec-btn">Calculate EMI</button><div id="ec-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => { b.querySelector("#ec-btn")!.addEventListener("click", () => {
    const p = parseFloat((b.querySelector("#ec-p") as HTMLInputElement).value), r = parseFloat((b.querySelector("#ec-r") as HTMLInputElement).value) / 12 / 100, n = parseFloat((b.querySelector("#ec-t") as HTMLInputElement).value) * 12;
    if (isNaN(p) || isNaN(r) || isNaN(n) || p === 0) return toast("Enter valid details", "error");
    const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1), tot = emi * n;
    (b.querySelector("#ec-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-row"><span>Monthly EMI</span><span style="color:var(--primary);font-weight:800">₹${emi.toFixed(2)}</span></div><div class="tool-result-row"><span>Total Interest</span><span>₹${(tot - p).toFixed(2)}</span></div><div class="tool-result-row"><span>Total Payable</span><span>₹${tot.toFixed(2)}</span></div></div>`;
  }); };
  return { html, init };
}
function gpaCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const grades: Record<string, number> = { "A+": 10, A: 9, "B+": 8, B: 7, C: 6, D: 5, F: 0 };
  const html = `<div id="gpa-rows"></div><button class="btn btn-outline btn-block" id="gpa-add" style="margin-bottom:12px">+ Add Course</button><button class="btn btn-primary btn-block" id="gpa-btn">Calculate GPA</button><div id="gpa-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    const rows = b.querySelector("#gpa-rows") as HTMLElement;
    const addRow = () => { const row = el("div", { class: "field-row", style: "margin-bottom:8px" });
      const sel = el("select", { class: "field-select", style: "width:120px" }); sel.innerHTML = `<option value="">Grade</option>` + Object.keys(grades).map((g) => `<option value="${g}">${g}</option>`).join("");
      const inp = el("input", { class: "field-input", type: "number", placeholder: "Credits" });
      const rm = el("button", { class: "btn btn-outline btn-sm", style: "width:40px;padding:0" }, "✕"); rm.addEventListener("click", () => row.remove());
      row.append(sel, inp, rm); rows.appendChild(row); };
    addRow(); b.querySelector("#gpa-add")!.addEventListener("click", addRow);
    b.querySelector("#gpa-btn")!.addEventListener("click", () => { let tp = 0, tc = 0;
      for (const rw of rows.querySelectorAll(".field-row")) { const sel = rw.querySelector("select") as HTMLSelectElement, inp = rw.querySelector("input") as HTMLInputElement; const gp = grades[sel.value], cr = parseFloat(inp.value);
        if (gp === undefined || isNaN(cr)) return toast("Fill all fields", "error"); tp += gp * cr; tc += cr; }
      if (tc === 0) return toast("Add a course", "error");
      (b.querySelector("#gpa-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${(tp / tc).toFixed(2)}</div><div class="tool-result-sub">out of 10.00</div></div>`;
    });
  };
  return { html, init };
}
function cgpaCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `<div id="cgpa-rows"></div><button class="btn btn-outline btn-block" id="cgpa-add" style="margin-bottom:12px">+ Add Semester</button><button class="btn btn-primary btn-block" id="cgpa-btn">Calculate CGPA</button><div id="cgpa-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    const rows = b.querySelector("#cgpa-rows") as HTMLElement; let count = 0;
    const addRow = () => { count++; const row = el("div", { class: "field-row", style: "margin-bottom:8px" });
      const lbl = el("span", { style: "width:70px;font-size:13px;font-weight:600;align-self:center" }, `Sem ${count}`);
      const inp = el("input", { class: "field-input", type: "number", step: "0.01", placeholder: "SGPA (0-10)" });
      const rm = el("button", { class: "btn btn-outline btn-sm", style: "width:40px;padding:0" }, "✕"); rm.addEventListener("click", () => row.remove());
      row.append(lbl, inp, rm); rows.appendChild(row); };
    addRow(); b.querySelector("#cgpa-add")!.addEventListener("click", addRow);
    b.querySelector("#cgpa-btn")!.addEventListener("click", () => { let tot = 0, c = 0;
      for (const inp of rows.querySelectorAll("input")) { const v = parseFloat((inp as HTMLInputElement).value); if (isNaN(v)) return toast("Enter valid SGPA", "error"); tot += v; c++; }
      (b.querySelector("#cgpa-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${(tot / c).toFixed(2)}</div><div class="tool-result-sub">out of 10.00</div></div>`;
    });
  };
  return { html, init };
}
function qrGenerator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `<div class="field"><label class="field-label" for="qr-t">Text or URL</label><input class="field-input" id="qr-t" placeholder="Enter text or URL..." /></div>
    <div class="field"><label class="field-label">Size</label><select class="field-select" id="qr-s"><option value="128">128 x 128</option><option value="256" selected>256 x 256</option><option value="512">512 x 512</option></select></div>
    <div id="qr-area"></div>`;
  const init = (b: HTMLElement) => {
    const ti = b.querySelector("#qr-t") as HTMLInputElement, ss = b.querySelector("#qr-s") as HTMLSelectElement, area = b.querySelector("#qr-area") as HTMLElement;
    const render = () => { const text = ti.value.trim(); if (!text) { area.innerHTML = ""; return; }
      const url = `/api/tools/qr?text=${encodeURIComponent(text)}&size=${ss.value}`;
      area.innerHTML = `<div class="qr-preview"><img src="${url}" alt="QR code" /></div><div class="flex-gap-8" style="margin-top:12px"><button class="btn btn-primary" style="flex:1" id="qr-dl">Download</button><button class="btn btn-outline" style="flex:1" id="qr-cp">Copy Link</button></div>`;
      b.querySelector("#qr-dl")!.addEventListener("click", async () => { try { const r = await fetch(url); const bl = await r.blob(); const u = URL.createObjectURL(bl); const a = document.createElement("a"); a.href = u; a.download = "qrcode.png"; a.click(); URL.revokeObjectURL(u); toast("Downloaded", "success"); } catch { toast("Failed", "error"); } });
      b.querySelector("#qr-cp")!.addEventListener("click", () => { navigator.clipboard.writeText(window.location.origin + url); toast("Link copied", "success"); });
    };
    ti.addEventListener("input", render); ss.addEventListener("change", render);
  };
  return { html, init };
}
function passwordGenerator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `<div class="field-row" style="margin-bottom:12px"><input class="field-input" id="pw-o" readonly style="font-family:monospace" placeholder="Click generate..." /><button class="btn btn-outline" id="pw-cp" style="width:44px;padding:0">${ICON.copy}</button></div>
    <div id="pw-st" style="margin-bottom:16px"></div><div class="field"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600"><span>Length</span><span id="pw-lv">16</span></div><input class="range-input" id="pw-l" type="range" min="6" max="32" value="16" style="margin-top:6px" /></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px"><label class="switch-row"><span class="switch on" data-o="u"></span><span style="font-size:13px">Uppercase</span></label><label class="switch-row"><span class="switch on" data-o="l"></span><span style="font-size:13px">Lowercase</span></label><label class="switch-row"><span class="switch on" data-o="n"></span><span style="font-size:13px">Numbers</span></label><label class="switch-row"><span class="switch on" data-o="s"></span><span style="font-size:13px">Symbols</span></label></div>
    <button class="btn btn-primary btn-block" id="pw-g">${ICON.refresh} Generate</button>`;
  const init = (b: HTMLElement) => {
    const o: Record<string, boolean> = { u: true, l: true, n: true, s: true };
    const li = b.querySelector("#pw-l") as HTMLInputElement, lv = b.querySelector("#pw-lv") as HTMLElement, out = b.querySelector("#pw-o") as HTMLInputElement, st = b.querySelector("#pw-st") as HTMLElement;
    li.addEventListener("input", () => (lv.textContent = li.value));
    b.querySelectorAll(".switch").forEach((sw) => sw.addEventListener("click", () => { const k = sw.getAttribute("data-o")!; o[k] = !o[k]; sw.classList.toggle("on", o[k]); }));
    const gen = () => { let ch = ""; if (o.u) ch += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; if (o.l) ch += "abcdefghijklmnopqrstuvwxyz"; if (o.n) ch += "0123456789"; if (o.s) ch += "!@#$%^&*()_+-=[]{}|;:,.<>?"; if (!ch) return toast("Select a type", "error");
      const len = parseInt(li.value, 10), arr = new Uint32Array(len); crypto.getRandomValues(arr); let p = ""; for (let i = 0; i < len; i++) p += ch[arr[i] % ch.length]; out.value = p;
      let sc = 0; if (len >= 12) sc++; if (o.u && o.l) sc++; if (o.n) sc++; if (o.s) sc++; if (len >= 16) sc++;
      const lb = ["Weak", "Fair", "Good", "Strong", "Very Strong"], co = ["var(--danger)", "var(--accent)", "var(--warning)", "var(--success)", "var(--primary)"];
      st.innerHTML = `<div class="strength-bar"><div class="strength-fill" style="width:${(sc / 5) * 100}%;background:${co[sc - 1] || "var(--danger)"}"></div></div><div style="text-align:center;font-size:12px;font-weight:600;margin-top:4px;color:${co[sc - 1] || "var(--danger)"}">${lb[sc - 1] || "Weak"}</div>`;
    };
    b.querySelector("#pw-g")!.addEventListener("click", gen);
    b.querySelector("#pw-cp")!.addEventListener("click", () => { if (!out.value) return; navigator.clipboard.writeText(out.value); toast("Copied", "success"); });
    gen();
  };
  return { html, init };
}
function textCounter(): { html: string; init: (b: HTMLElement) => void } {
  const html = `<div class="field"><label class="field-label" for="tc-t">Enter your text</label><textarea class="field-textarea" id="tc-t" rows="6" placeholder="Type or paste text..."></textarea></div><div id="tc-s" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"></div>`;
  const init = (b: HTMLElement) => { const ta = b.querySelector("#tc-t") as HTMLTextAreaElement, s = b.querySelector("#tc-s") as HTMLElement;
    const calc = () => { const t = ta.value; const d = [["Characters", t.length], ["No Spaces", t.replace(/\s/g, "").length], ["Words", t.trim() ? t.trim().split(/\s+/).length : 0], ["Sentences", t.trim() ? t.split(/[.!?]+/).filter((x) => x.trim()).length : 0], ["Paragraphs", t.trim() ? t.split(/\n+/).filter((x) => x.trim()).length : 0], ["Lines", t ? t.split("\n").length : 0]];
      s.innerHTML = d.map(([l, v]) => `<div class="stat-tile"><div class="stat-tile-val">${v}</div><div class="stat-tile-label">${l}</div></div>`).join(""); };
    ta.addEventListener("input", calc); calc();
  };
  return { html, init };
}
function unitConverter(): { html: string; init: (b: HTMLElement) => void } {
  const cats: Record<string, Record<string, number>> = { Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.34, yd: 0.9144, ft: 0.3048, in: 0.0254 }, Weight: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.453592, oz: 0.0283495, ton: 1000 }, Temperature: { C: 1, F: 1, K: 1 }, Volume: { L: 1, mL: 0.001, gal: 3.78541, qt: 0.946353, pt: 0.473176, cup: 0.236588 } };
  const html = `<div class="field"><label class="field-label">Category</label><select class="field-select" id="uc-c">${Object.keys(cats).map((c) => `<option value="${c}">${c}</option>`).join("")}</select></div>
    <div class="field-row" style="margin-bottom:12px"><div style="flex:1"><label class="field-label">From</label><select class="field-select" id="uc-f"></select></div><div style="flex:1"><label class="field-label">To</label><select class="field-select" id="uc-t"></select></div></div>
    <div class="field"><label class="field-label" for="uc-v">Value</label><input class="field-input" id="uc-v" type="number" value="1" /></div><button class="btn btn-primary btn-block" id="uc-b">Convert</button><div id="uc-r" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    const cs = b.querySelector("#uc-c") as HTMLSelectElement, fs = b.querySelector("#uc-f") as HTMLSelectElement, ts = b.querySelector("#uc-t") as HTMLSelectElement;
    const fill = () => { const u = Object.keys(cats[cs.value]); fs.innerHTML = u.map((x) => `<option value="${x}">${x}</option>`).join(""); ts.innerHTML = u.map((x) => `<option value="${x}">${x}</option>`).join(""); if (u.length > 1) ts.value = u[1]; };
    fill(); cs.addEventListener("change", fill);
    b.querySelector("#uc-b")!.addEventListener("click", () => { const v = parseFloat((b.querySelector("#uc-v") as HTMLInputElement).value); if (isNaN(v)) return toast("Enter a number", "error");
      const c = cs.value, f = fs.value, t = ts.value; let o: number;
      if (c === "Temperature") { let ce = v; if (f === "F") ce = (v - 32) * (5 / 9); else if (f === "K") ce = v - 273.15; o = ce; if (t === "F") o = ce * (9 / 5) + 32; else if (t === "K") o = ce + 273.15; }
      else o = (v * cats[c][f]) / cats[c][t];
      (b.querySelector("#uc-r") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-sub">${v} ${f} =</div><div class="tool-result-big">${o.toFixed(4)} ${t}</div></div>`;
    });
  };
  return { html, init };
}
function colorPicker(): { html: string; init: (b: HTMLElement) => void } {
  const html = `<div class="field-row" style="margin-bottom:16px"><input id="cp-c" type="color" value="#0f766e" style="width:64px;height:64px;border:none;border-radius:9px;background:transparent;cursor:pointer" /><input class="field-input" id="cp-h" value="#0F766E" style="font-family:monospace" /></div><div id="cp-p" style="height:80px;border-radius:9px;border:1px solid var(--border);margin-bottom:12px"></div><div id="cp-f"></div>`;
  const init = (b: HTMLElement) => {
    const ci = b.querySelector("#cp-c") as HTMLInputElement, hi = b.querySelector("#cp-h") as HTMLInputElement, pv = b.querySelector("#cp-p") as HTMLElement, fs = b.querySelector("#cp-f") as HTMLElement;
    const hexRgb = (h: string) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), bl: parseInt(h.slice(5, 7), 16) });
    const rgbHsl = (r: number, g: number, bl: number) => { r /= 255; g /= 255; bl /= 255; const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); switch (mx) { case r: h = (g - bl) / d + (g < bl ? 6 : 0); break; case g: h = (bl - r) / d + 2; break; case bl: h = (r - g) / d + 4; break; } h /= 6; } return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }; };
    const upd = (hex: string) => { if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return; const { r, g, bl } = hexRgb(hex), hsl = rgbHsl(r, g, bl); ci.value = hex; hi.value = hex.toUpperCase(); pv.style.backgroundColor = hex;
      const fmt = [["HEX", hex.toUpperCase()], ["RGB", `rgb(${r}, ${g}, ${bl})`], ["HSL", `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`]];
      fs.innerHTML = fmt.map(([k, v]) => `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:8px;background:var(--bg-soft);margin-bottom:6px"><div><div style="font-size:11px;color:var(--fg-soft)">${k}</div><div style="font-family:monospace;font-size:13px">${v}</div></div><button class="icon-btn cp-cp" data-v="${v}" style="width:32px;height:32px">${ICON.copy}</button></div>`).join("");
      b.querySelectorAll(".cp-cp").forEach((btn) => btn.addEventListener("click", () => { navigator.clipboard.writeText(btn.getAttribute("data-v") || ""); toast("Copied", "success"); }));
    };
    ci.addEventListener("input", () => upd(ci.value)); hi.addEventListener("input", () => { if (/^#[0-9a-fA-F]{6}$/.test(hi.value)) upd(hi.value); }); upd("#0f766e");
  };
  return { html, init };
}

// ---------- Escape helper ----------
const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function esc(s: string): string { return String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]); }

// ---------- Load content from API ----------
async function loadContent(): Promise<boolean> {
  try {
    const res = await fetch("/api/content");
    if (!res.ok) throw new Error("HTTP " + res.status);
    state.content = (await res.json()) as ContentData;
    // Validate content has pages
    if (!state.content || !state.content.pages || state.content.pages.length === 0) {
      throw new Error("No pages in content");
    }
    return true;
  } catch (e) {
    state.content = null;
    return false;
  }
}

// ---------- INIT ----------
export async function initPortal(root: HTMLElement): Promise<void> {
  root.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;min-height:100vh;color:var(--fg-soft)">Loading ${esc("Venkat Insights")}…</div>`;
  const ok = await loadContent();
  if (!ok) {
    // Show error with retry button instead of blank page
    root.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;gap:16px;padding:20px;text-align:center">
      <div style="font-size:48px">⚠️</div>
      <h2 style="margin:0;color:var(--fg)">Connection Error</h2>
      <p style="margin:0;color:var(--fg-soft);max-width:400px">Unable to load content. The server may be starting up. Please try again in a moment.</p>
      <button onclick="location.reload()" style="padding:10px 24px;border-radius:9px;background:var(--primary);color:var(--primary-fg);border:none;cursor:pointer;font-weight:600">Retry Now</button>
    </div>`;
    // Auto-retry after 3 seconds
    setTimeout(() => location.reload(), 3000);
    return;
  }
  // Theme: default light, persist user choice in localStorage
  const savedTheme = localStorage.getItem("vi-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    state.theme = savedTheme;
  } else {
    // First visit: default to light (per requirement), but respect system pref if user hasn't set
    const sysPref = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    state.theme = sysPref ? "dark" : "light";
  }
  applyTheme();
  // Font size: persist
  const savedFont = localStorage.getItem("vi-font-size");
  if (savedFont) { state.fontSize = savedFont; }
  document.documentElement.setAttribute("data-font-size", state.fontSize);
  // Session ID for bookmarks/history
  state.sessionId = localStorage.getItem("vi-session") || ("s-" + Math.random().toString(36).slice(2, 12));
  localStorage.setItem("vi-session", state.sessionId);
  renderPublic();
  // Floating datetime
  initFloatingDatetime();
  // AI Chatbot widget
  initChatbot();
  // global listeners
  document.addEventListener("click", (e) => { if (!(e.target as HTMLElement).closest(".dropdown")) closeDropdowns(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeModal(); closeChatbot(); } });
}

// ---------- AI Chatbot ----------
function initChatbot(): void {
  const fab = document.createElement("button");
  fab.className = "chatbot-fab";
  fab.innerHTML = "🤖";
  fab.title = "Ask AI Assistant";
  fab.addEventListener("click", toggleChatbot);
  document.body.appendChild(fab);
  const panel = document.createElement("div");
  panel.className = "chatbot-panel";
  panel.id = "chatbot-panel";
  panel.innerHTML = `<div class="chatbot-head"><div><h4>🤖 Venkat AI Assistant</h4><p>Ask about jobs, exams, services</p></div><button class="chatbot-close" onclick="portal.closeChatbot()">✕</button></div>
    <div class="chatbot-messages" id="chatbot-messages"><div class="chatbot-msg bot">👋 Hi! I'm your AI assistant. Ask me about government jobs, entrance exams, or government services. How can I help you?</div></div>
    <div class="chatbot-input"><input type="text" id="chatbot-input" placeholder="Type your question..." onkeydown="if(event.key==='Enter')portal.sendChat()" maxlength="500" /><button onclick="portal.sendChat()">➤</button></div>`;
  document.body.appendChild(panel);
}
function toggleChatbot(): void {
  const panel = document.getElementById("chatbot-panel");
  if (panel) panel.classList.toggle("open");
  const input = document.getElementById("chatbot-input") as HTMLInputElement | null;
  if (input && panel?.classList.contains("open")) input.focus();
}
function closeChatbot(): void {
  document.getElementById("chatbot-panel")?.classList.remove("open");
}
async function sendChat(): Promise<void> {
  const input = document.getElementById("chatbot-input") as HTMLInputElement | null;
  if (!input || !input.value.trim()) return;
  const msg = input.value.trim();
  input.value = "";
  const msgs = document.getElementById("chatbot-messages")!;
  msgs.insertAdjacentHTML("beforeend", `<div class="chatbot-msg user">${esc(msg)}</div>`);
  msgs.insertAdjacentHTML("beforeend", `<div class="chatbot-typing" id="chatbot-typing">🤖 typing...</div>`);
  msgs.scrollTop = msgs.scrollHeight;
  try {
    const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: msg }) });
    const data = await res.json();
    document.getElementById("chatbot-typing")?.remove();
    if (res.ok) {
      msgs.insertAdjacentHTML("beforeend", `<div class="chatbot-msg bot">${esc(data.reply)}</div>`);
    } else {
      msgs.insertAdjacentHTML("beforeend", `<div class="chatbot-msg bot">Sorry, I couldn't process that. Please try again.</div>`);
    }
  } catch {
    document.getElementById("chatbot-typing")?.remove();
    msgs.insertAdjacentHTML("beforeend", `<div class="chatbot-msg bot">Network error. Please check your connection.</div>`);
  }
  msgs.scrollTop = msgs.scrollHeight;
}

// ---------- Floating Date & Time ----------
function initFloatingDatetime(): void {
  const settings = state.content?.settings || {};
  if (settings.datetimeEnabled === "false") return;
  const position = settings.datetimePosition || "bottom-right";
  const el = document.createElement("div");
  el.className = `floating-datetime ${position}`;
  el.id = "floating-datetime";
  document.body.appendChild(el);
  const update = () => {
    const now = new Date();
    const date = now.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    const time = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
    el.innerHTML = `<span class="fd-date">📅 ${date}</span><span class="fd-time">🕐 ${time}</span>`;
  };
  update();
  setInterval(update, 1000);
}

// ---------- Bookmarks ----------
async function renderBookmarksPage(main: HTMLElement): Promise<void> {
  main.innerHTML = `<section data-view="bookmarks"><div class="note-box">Loading bookmarks…</div></section>`;
  try {
    const res = await fetch(`/api/admin/bookmarks?sessionId=${state.sessionId}`);
    const data = await res.json();
    main.innerHTML = `<section data-view="bookmarks">${buildBookmarks(data.bookmarks || [])}</section>`;
  } catch {
    main.innerHTML = `<section data-view="bookmarks">${buildBookmarks([])}</section>`;
  }
}

function filterBookmarks(q: string): void {
  const ql = q.toLowerCase();
  $all("#bm-list .bm-item").forEach((item) => {
    const search = (item.getAttribute("data-search") || "").toLowerCase();
    (item as HTMLElement).style.display = search.includes(ql) ? "" : "none";
  });
}

async function addBookmark(card: { title: string; url: string; category?: string }): Promise<void> {
  try {
    const res = await fetch("/api/admin/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: state.sessionId, ...card }),
    });
    const data = await res.json();
    toast(data.duplicate ? "Already bookmarked" : "Bookmarked!", "success");
  } catch { toast("Failed to bookmark", "error"); }
}

async function removeBookmark(id: string): Promise<void> {
  try {
    await fetch(`/api/admin/bookmarks?id=${id}`, { method: "DELETE" });
    toast("Bookmark removed", "success");
    const main = $("#portal-main");
    if (main && state.section === "bookmarks") renderBookmarksPage(main);
  } catch { toast("Failed to remove", "error"); }
}

// ---------- History ----------
async function renderHistoryPage(main: HTMLElement): Promise<void> {
  main.innerHTML = `<section data-view="history"><div class="note-box">Loading history…</div></section>`;
  try {
    const res = await fetch(`/api/admin/history?sessionId=${state.sessionId}`);
    const data = await res.json();
    main.innerHTML = `<section data-view="history">${buildHistory(data.history || [])}</section>`;
  } catch {
    main.innerHTML = `<section data-view="history">${buildHistory([])}</section>`;
  }
}

function filterHistory(_q: string): void {
  const search = ($("#hist-search") as HTMLInputElement)?.value?.toLowerCase() || "";
  const type = ($("#hist-filter") as HTMLSelectElement)?.value || "";
  $all("#hist-list .bm-item").forEach((item) => {
    const matchSearch = (item.getAttribute("data-search") || "").toLowerCase().includes(search);
    const matchType = !type || item.getAttribute("data-type") === type;
    (item as HTMLElement).style.display = matchSearch && matchType ? "" : "none";
  });
}

async function clearHistory(): Promise<void> {
  if (!confirm("Clear all browsing history?")) return;
  try {
    await fetch(`/api/admin/history?sessionId=${state.sessionId}`, { method: "DELETE" });
    toast("History cleared", "success");
    const main = $("#portal-main");
    if (main) renderHistoryPage(main);
  } catch { toast("Failed to clear", "error"); }
}

async function recordHistory(section: string): Promise<void> {
  // Don't record bookmarks/history pages themselves
  if (section === "bookmarks" || section === "history" || section.startsWith("legal-")) return;
  try {
    const page = state.content?.pages.find((p) => p.slug === section);
    const title = section === "home" ? "Home" : section === "about" ? "About" : section === "quick-links" ? "Quick Links" : section === "resources" ? "Resources" : (page?.title || section);
    await fetch("/api/admin/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: state.sessionId, type: "page", title, url: `/${section}`, pageSlug: section }),
    });
  } catch { /* ignore */ }
}

// ---------- Newspaper filter ----------
function filterNewspapers(category: string, btn: HTMLElement): void {
  $all(".tab-bar .tab-chip").forEach((c) => c.classList.remove("active"));
  btn.classList.add("active");
  $all("#np-grid .np-card").forEach((card) => {
    const cat = (card as HTMLElement).getAttribute("data-category") || "";
    (card as HTMLElement).style.display = category === "all" || cat === category ? "" : "none";
  });
}

// ---------- In-page search ----------
function inPageSearch(q: string): void {
  const ql = q.trim().toLowerCase();
  const clearBtn = document.getElementById("inpage-search-clear");
  const countEl = document.getElementById("inpage-search-count");
  if (clearBtn) clearBtn.classList.toggle("show", ql.length > 0);
  // Search all cards on the page (within .card elements inside #portal-main)
  const cards = $all("#portal-main .card");
  let visible = 0;
  cards.forEach((card) => {
    const text = (card.textContent || "").toLowerCase();
    const match = ql.length === 0 || text.includes(ql);
    (card as HTMLElement).style.display = match ? "" : "none";
    if (match) visible++;
  });
  // Also search article cards
  const artCards = $all("#portal-main .article-card");
  artCards.forEach((card) => {
    const text = (card.textContent || "").toLowerCase();
    const match = ql.length === 0 || text.includes(ql);
    (card as HTMLElement).style.display = match ? "" : "none";
    if (match) visible++;
  });
  // Also search AI tool tags
  const tags = $all("#portal-main .ai-tag");
  tags.forEach((tag) => {
    const text = (tag.textContent || "").toLowerCase();
    const match = ql.length === 0 || text.includes(ql);
    (tag as HTMLElement).style.display = match ? "" : "none";
    if (match) visible++;
  });
  // Show/hide section headers based on whether they have visible cards
  $all("#portal-main .sec-head").forEach((head) => {
    const section = head.parentElement;
    if (!section) return;
    const hasCards = section.querySelectorAll(".card:not([style*='display: none']), .article-card:not([style*='display: none']), .ai-tag:not([style*='display: none'])").length;
    (head as HTMLElement).style.display = ql.length === 0 || hasCards ? "" : "none";
    // Hide the grid too if no cards visible
    const grid = section.querySelector(".grid-cards, .article-grid, .ai-tool-tags");
    if (grid) (grid as HTMLElement).style.display = ql.length === 0 || hasCards ? "" : "none";
  });
  // Update count
  if (countEl) {
    if (ql.length === 0) {
      countEl.classList.remove("show");
      countEl.textContent = "";
    } else {
      countEl.classList.add("show");
      countEl.textContent = `${visible} found`;
    }
  }
}

function clearInPageSearch(): void {
  const input = document.getElementById("inpage-search-input") as HTMLInputElement | null;
  if (input) input.value = "";
  inPageSearch("");
}

// ---------- Admin (with login) ----------
async function openAdmin(): Promise<void> {
  state.adminMode = true;
  const root = $("#app-root") as HTMLElement;
  // Show loading state
  root.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;min-height:100vh;color:var(--fg-soft);gap:12px"><span style="font-size:24px">⚙️</span> Loading admin panel...</div>`;
  // Check if already authenticated by testing a protected admin API
  try {
    const test = await fetch("/api/admin/pages");
    if (test.ok) {
      state.adminAuthed = true;
      await loadAdmin(root);
      return;
    }
  } catch { /* server might be down — show login which will retry */ }
  // Show login screen
  if (!state.adminAuthed) {
    showAdminLogin(root);
    return;
  }
  await loadAdmin(root);
}

function showAdminLogin(root: HTMLElement): void {
  const settings = state.content?.settings || {};
  root.innerHTML = `<div class="auth-overlay" id="auth-overlay">
    <div class="auth-card">
      <div class="auth-head">
        <div class="logo-mark">${esc(settings.logoLetter || "V")}</div>
        <h2>${esc(settings.siteName || "Venkat Insights")}</h2>
        <p>Admin Control Panel Login</p>
      </div>
      <div class="auth-body">
        <div class="auth-error" id="auth-error"></div>
        <form id="auth-form" onsubmit="return false">
          <div class="adm-field" style="margin-bottom:14px"><label>Username</label><input class="field-input" name="username" id="auth-username" required style="height:42px" placeholder="admin" /></div>
          <div class="adm-field" style="margin-bottom:14px"><label>Password</label><input class="field-input" name="password" id="auth-password" type="password" required style="height:42px" placeholder="••••••••" /></div>
          <div class="adm-check-row" style="margin-bottom:16px"><input type="checkbox" name="remember" id="auth-remember" checked /><label>Remember me</label></div>
          <button class="btn btn-primary btn-block" id="auth-login-btn" style="height:42px">🔐 Login to Admin Panel</button>
        </form>
        <div class="auth-hint">Default: <strong>admin</strong> / <strong>admin123</strong></div>
        <div style="text-align:center;margin-top:12px"><button onclick="portal.closeAdmin()" style="font-size:13px;color:var(--fg-soft);text-decoration:underline">← Back to website</button></div>
      </div>
      <div class="auth-foot">Secure admin access · Session: 24 hours</div>
    </div>
  </div>`;
  document.getElementById("auth-login-btn")!.addEventListener("click", async () => {
    const username = (document.getElementById("auth-username") as HTMLInputElement).value;
    const password = (document.getElementById("auth-password") as HTMLInputElement).value;
    const remember = (document.getElementById("auth-remember") as HTMLInputElement).checked;
    const errEl = document.getElementById("auth-error") as HTMLElement;
    const btn = document.getElementById("auth-login-btn") as HTMLButtonElement;
    if (!username || !password) { errEl.textContent = "Enter username and password"; errEl.classList.add("show"); return; }
    // Show loading state on button
    btn.textContent = "Logging in...";
    btn.disabled = true;
    errEl.classList.remove("show");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, remember }),
      });
      const data = await res.json();
      if (res.ok) {
        state.adminAuthed = true;
        btn.textContent = "✓ Success! Loading...";
        await loadAdmin(root);
      } else {
        btn.textContent = "🔐 Login to Admin Panel";
        btn.disabled = false;
        errEl.textContent = data.error || "Login failed. Check your credentials.";
        errEl.classList.add("show");
      }
    } catch (e) {
      btn.textContent = "🔐 Login to Admin Panel";
      btn.disabled = false;
      errEl.textContent = "Network error — server may be starting up. Retrying in 3s...";
      errEl.classList.add("show");
      // Auto-retry after 3 seconds
      setTimeout(() => {
        errEl.classList.remove("show");
        btn.click();
      }, 3000);
    }
  });
  (document.getElementById("auth-password") as HTMLElement).addEventListener("keydown", (e) => {
    if (e.key === "Enter") document.getElementById("auth-login-btn")!.click();
  });
}

function closeAdmin(): void {
  state.adminMode = false;
  loadContent().then((ok) => { if (ok) renderPublic(); else location.reload(); });
}

async function loadAdmin(root: HTMLElement): Promise<void> {
  const adminMod = await import("@/lib/admin-app");
  await adminMod.renderAdmin(root, state.content, () => {
    state.adminMode = false;
    loadContent().then((ok) => { if (ok) renderPublic(); else location.reload(); });
  });
}

export function setupPortalGlobal(): void {
  (window as any).portal = {
    go, search: doSearch, syncSearch, clearSearch, toggleTheme, setFontSize,
    toggleDropdown, toggleMobileNav, subscribe, openAdmin, closeAdmin, openTool, closeModal,
    switchJobTab, switchEduTab, switchGovtTab,
    openArticle, closeLightbox, lightboxNav,
    filterBookmarks, removeBookmark, addBookmark,
    filterHistory, clearHistory,
    filterNewspapers,
    inPageSearch, clearInPageSearch,
    toggleChatbot, closeChatbot, sendChat,
  };
}

export { PORTAL_CSS };

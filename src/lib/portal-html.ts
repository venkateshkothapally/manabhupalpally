// Vanilla JS HTML builders — generate the portal DOM from dynamic content.
// Pure string templates, no framework. Content comes from /api/content.
import type { ContentData, PageData, CategoryData, CardData, LatestUpdateData } from "@/lib/content";
import { ICON, getCategoryIcon } from "@/lib/portal-icons";

const ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
function esc(s: string): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
}

const ACCENTS = [
  "acc-primary",
  "acc-amber",
  "acc-emerald",
  "acc-rose",
  "acc-purple",
  "acc-cyan",
  "acc-orange",
  "acc-teal",
];

// Wraps an SVG icon in a properly sized inline-block container
function iconSVG(svg: string): string {
  return `<span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px">${svg}</span>`;
}

// ---------- Card → display item ----------
function cardToItem(card: CardData): { title: string; summary: string; url: string; action: string | null; badge: string | null } {
  return {
    title: card.title,
    summary: card.subtitle || card.description || "",
    url: card.link,
    action: card.action,
    badge: card.badge,
  };
}

// ---------- Link card ----------
export function linkCard(card: CardData): string {
  const item = cardToItem(card);
  const external = item.url !== "#" && item.url.startsWith("http");
  const tel = item.url.startsWith("tel:");
  const isTool = item.url === "#" && !!item.action;
  const arrow = external || tel ? ICON.external : ICON.chevron;
  const badges: string[] = [];
  if (card.isNew) badges.push(`<span class="badge" style="background:var(--success-soft);color:var(--success)">New</span>`);
  if (card.featured) badges.push(`<span class="badge" style="background:var(--accent-soft);color:var(--accent)">Featured</span>`);
  if (card.popular) badges.push(`<span class="badge" style="background:var(--purple-soft);color:var(--purple)">Popular</span>`);
  if (card.verified) badges.push(`<span class="badge" style="background:var(--primary-soft);color:var(--primary)">✓ Verified</span>`);
  if (item.badge) badges.push(`<span class="badge badge-cat">${esc(item.badge)}</span>`);

  if (item.url === "#" && !isTool) {
    return `<div class="card" title="Link coming soon">
      <div class="card-head"><h4>${esc(item.title)}</h4><span class="card-icon">${arrow}</span></div>
      ${item.summary ? `<p class="card-summary">${esc(item.summary)}</p>` : ""}
      ${badges.length ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${badges.join("")}</div>` : ""}
      <span class="badge badge-soon">Coming Soon</span>
    </div>`;
  }
  if (isTool) {
    return `<button class="card" onclick="portal.openTool('${esc(item.action!)}','${esc(item.title)}','${esc(item.summary)}')" style="text-align:left;width:100%">
      <div class="card-head"><h4>${esc(item.title)}</h4><span class="card-icon">${ICON.chevron}</span></div>
      ${item.summary ? `<p class="card-summary">${esc(item.summary)}</p>` : ""}
      ${badges.length ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${badges.join("")}</div>` : ""}
      <span class="cat-card-count" style="margin-top:4px">Open tool →</span>
    </button>`;
  }
  return `<a class="card" href="${esc(item.url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>
    <div class="card-head"><h4>${esc(item.title)}</h4><span class="card-icon">${arrow}</span></div>
    ${item.summary ? `<p class="card-summary">${esc(item.summary)}</p>` : ""}
    ${badges.length ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">${badges.join("")}</div>` : ""}
  </a>`;
}

// ---------- Category card (icon + title) ----------
export function catCardQuick(cat: CategoryData, idx: number, onClick: string): string {
  const accent = ACCENTS[idx % ACCENTS.length];
  const svgIcon = getCategoryIcon(cat.icon, cat.slug);
  const iconHtml = svgIcon.startsWith("<svg") ? iconSVG(svgIcon) : esc(cat.icon);
  return `<button class="cat-card" onclick="${onClick}">
    <div class="cat-card-icon ${accent}">${iconHtml}</div>
    <div class="cat-card-body">
      <h3>${esc(cat.title)}</h3>
      <p>${esc(cat.subtitle || cat.description || cat.cards[0]?.subtitle || cat.cards[0]?.description || "Resources")}</p>
      <span class="cat-card-count">${cat.cards.length} items →</span>
    </div>
  </button>`;
}

// ---------- Category block (full items grid) ----------
export function catBlock(cat: CategoryData, accent = "acc-primary"): string {
  const svgIcon = getCategoryIcon(cat.icon, cat.slug);
  const iconHtml = svgIcon.startsWith("<svg") ? iconSVG(svgIcon) : esc(cat.icon);
  return `<div class="cat-block" data-cat-id="${esc(cat.id)}">
    <div class="cat-block-head">
      <div class="cbh-icon ${accent}">${iconHtml}</div>
      <div>
        <h3>${esc(cat.title)}</h3>
        <p>${cat.cards.length} resources available</p>
      </div>
    </div>
    <div class="grid-cards grid-4">
      ${cat.cards.map((c) => linkCard(c)).join("")}
    </div>
  </div>`;
}

// ---------- "All" block — shows all cards from all categories combined ----------
export function allBlock(cats: CategoryData[], title: string, icon: string, accent = "acc-primary"): string {
  const allCards = cats.flatMap((c) => c.cards);
  const svgIcon = getCategoryIcon(icon, "all");
  const iconHtml = svgIcon.startsWith("<svg") ? iconSVG(svgIcon) : esc(icon);
  return `<div class="cat-block" data-cat-id="all">
    <div class="cat-block-head">
      <div class="cbh-icon ${accent}">${iconHtml}</div>
      <div>
        <h3>${esc(title)}</h3>
        <p>${allCards.length} resources available across ${cats.length} categories</p>
      </div>
    </div>
    <div class="grid-cards grid-4">
      ${allCards.map((c) => linkCard(c)).join("")}
    </div>
  </div>`;
}

function allJobsBlock(cats: CategoryData[]): string {
  return allBlock(cats, "All Jobs", "📋", "acc-primary");
}

// ---------- Header ----------
export function buildHeader(settings: Record<string, string>, navPages: PageData[]): string {
  const siteName = settings.siteName || "Venkat Insights";
  const tagline = settings.tagline || "Jobs · Education · Services";
  const logoLetter = settings.logoLetter || "V";
  return `<header class="portal-header">
    <div class="header-inner">
      <button class="logo-btn" onclick="portal.go('home')" aria-label="Home">
        <div class="logo-mark">${esc(logoLetter)}</div>
        <div class="logo-text">
          <div class="lt-title">${esc(siteName)}</div>
          <div class="lt-sub">${esc(tagline)}</div>
        </div>
      </button>
      <nav class="nav-pills">
        <div class="nav-pill-group">
          <button class="nav-pill" data-nav="home" onclick="portal.go('home')">Home</button>
          ${navPages
            .filter((p) => !p.isHome)
            .map((p) => `<button class="nav-pill" data-nav="${esc(p.slug)}" onclick="portal.go('${esc(p.slug)}')">${esc(p.title.split(" &")[0].split(" to")[0])}</button>`)
            .join("")}
          <button class="nav-pill" data-nav="about" onclick="portal.go('about')">About</button>
          <button class="nav-pill" data-nav="admin" onclick="portal.openAdmin()" style="color:var(--purple)">⚙ Admin</button>
        </div>
      </nav>
      <div class="header-search">
        <span class="hs-icon">${ICON.search}</span>
        <input type="search" id="header-search" placeholder="Search jobs, exams, services..." oninput="portal.search(this.value)" />
      </div>
      <div class="header-actions">
        <button class="icon-btn" onclick="portal.toggleTheme()" aria-label="Toggle theme" id="theme-btn">${ICON.moon}</button>
        <button class="icon-btn hidden-sm" aria-label="Notifications">${ICON.bell}</button>
        <button class="icon-btn mobile-menu-btn" onclick="portal.toggleMobileNav()" aria-label="Menu" id="menu-btn">${ICON.menu}</button>
      </div>
    </div>
    <div class="mobile-nav" id="mobile-nav">
      <div class="mobile-nav-inner">
        <div class="mobile-search">
          <span class="hs-icon">${ICON.search}</span>
          <input type="search" placeholder="Search jobs, exams, services..." oninput="portal.syncSearch(this.value)" />
        </div>
        <div class="mobile-nav-grid">
          <button class="mobile-nav-pill" data-mnav="home" onclick="portal.go('home')">Home</button>
          ${navPages
            .filter((p) => !p.isHome)
            .map((p) => `<button class="mobile-nav-pill" data-mnav="${esc(p.slug)}" onclick="portal.go('${esc(p.slug)}')">${esc(p.title.split(" &")[0].split(" to")[0])}</button>`)
            .join("")}
          <button class="mobile-nav-pill" data-mnav="about" onclick="portal.go('about')">About</button>
          <button class="mobile-nav-pill" data-mnav="admin" onclick="portal.openAdmin()" style="color:var(--purple)">⚙ Admin</button>
        </div>
      </div>
    </div>
  </header>`;
}

// ---------- Home view ----------
export function buildHome(content: ContentData): string {
  const { settings, pages } = content;
  const siteName = settings.siteName || "Venkat Insights";
  const jobsPage = pages.find((p) => p.slug === "jobs");
  const eduPage = pages.find((p) => p.slug === "education");
  const govtPage = pages.find((p) => p.slug === "govt-services");
  const newsPage = pages.find((p) => p.slug === "news");
  const toolsPage = pages.find((p) => p.slug === "tools");
  const aiPage = pages.find((p) => p.slug === "ai-tools");

  const notifCat = jobsPage?.categories.find((c) => c.slug === "latest-notifications");
  const resultsCat = jobsPage?.categories.find((c) => c.slug === "results-downloads");
  const jobCats = jobsPage?.categories.filter((c) => c.slug !== "latest-notifications" && c.slug !== "results-downloads") || [];

  const stats = [
    ["💼", `${jobCats.length}`, "Job Categories"],
    ["🌐", `${govtPage?.categories.length || 0}`, "Govt Services"],
    ["🎓", `${eduPage?.categories.length || 0}`, "Entrance Exams"],
    ["🔧", `${toolsPage?.categories.reduce((s, c) => s + c.cards.length, 0) || 0}`, "Tools & Utilities"],
  ];

  const tickerItems = jobsPage?.categories
    .flatMap((c) => c.cards.slice(0, 2))
    .slice(0, 8)
    .map((c) => c.title) || [];
  const tickerHTML = [...tickerItems, ...tickerItems]
    .map((t) => `<span class="ticker-item"><span class="ticker-dot"></span>${esc(t)}</span>`)
    .join("");

  return `<div class="section-spacing">
    <section class="home-hero">
      <div class="home-hero-glow1"></div>
      <div class="home-hero-glow2"></div>
      <span class="home-hero-badge"><span class="pulse-dot"></span>Updated Daily with Latest Notifications</span>
      <h1>Your Gateway to <span class="gradient-text">${esc(siteName)}</span><br /> & Career Opportunities</h1>
      <p>Find the latest recruitment notifications, entrance exams, government services, news, and useful tools — all in one place. Covering Telangana & Central Government opportunities.</p>
      <div class="home-hero-actions">
        <button class="btn btn-primary" onclick="portal.go('jobs')">${ICON.briefcase} Browse Jobs</button>
        <button class="btn btn-outline" onclick="portal.go('tools')">${ICON.wrench} Explore Tools</button>
      </div>
    </section>

    <div class="stats-grid">
      ${stats.map(([icon, val, label]) => `<div class="stat-card"><div class="stat-icon">${icon}</div><div><div class="stat-value">${val}</div><div class="stat-label">${label}</div></div></div>`).join("")}
    </div>

    ${tickerItems.length ? `<div class="ticker"><div class="ticker-row"><div class="ticker-label"><span class="pulse-dot"></span>LATEST</div><div class="ticker-track"><div class="ticker-content">${tickerHTML}</div></div></div></div>` : ""}

    ${notifCat && notifCat.cards.length ? `<section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon">${esc(notifCat.icon)}</div><div><h2>${esc(notifCat.title)}</h2><p>${esc(notifCat.subtitle || "")}</p></div></div></div>
      <div class="grid-cards grid-6">${notifCat.cards.map((c) => linkCard(c)).join("")}</div>
    </section>` : ""}

    ${resultsCat && resultsCat.cards.length ? `<section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon">${esc(resultsCat.icon)}</div><div><h2>${esc(resultsCat.title)}</h2><p>${esc(resultsCat.subtitle || "")}</p></div></div></div>
      <div class="grid-cards grid-6">${resultsCat.cards.map((c) => linkCard(c)).join("")}</div>
    </section>` : ""}

    ${jobCats.length ? `<section>
      <div class="sec-head">
        <div class="sec-head-left"><div class="sec-head-icon">${ICON.briefcase}</div><div><h2>Browse Jobs by Category</h2><p>Explore recruitment opportunities across sectors</p></div></div>
        <button class="sec-head-seeall" onclick="portal.go('jobs')">See all ${ICON.chevron}</button>
      </div>
      <div class="grid-cards grid-4">${jobCats.map((cat, i) => catCardQuick(cat, i, `portal.go('jobs')`)).join("")}</div>
    </section>` : ""}

    <section class="grid-cards grid-2" style="grid-template-columns:repeat(1,1fr);gap:16px">
      <div style="display:grid;gap:16px" class="grid-cards grid-3">
        ${eduPage ? `<button class="feature-card" onclick="portal.go('education')"><div class="feature-icon acc-emerald">🎓</div><div><h3>${esc(eduPage.title.split(" &")[0])}</h3><p>${esc(eduPage.description || "")}</p></div><span class="feature-count">${eduPage.categories.length} categories ${ICON.chevron}</span></button>` : ""}
        ${govtPage ? `<button class="feature-card" onclick="portal.go('govt-services')"><div class="feature-icon acc-cyan">🌐</div><div><h3>${esc(govtPage.title)}</h3><p>${esc(govtPage.description || "")}</p></div><span class="feature-count">${govtPage.categories.length} services ${ICON.chevron}</span></button>` : ""}
        ${newsPage ? `<button class="feature-card" onclick="portal.go('news')"><div class="feature-icon acc-orange">📰</div><div><h3>${esc(newsPage.title.split(" &")[0])}</h3><p>${esc(newsPage.description || "")}</p></div><span class="feature-count">${newsPage.categories.reduce((s, c) => s + c.cards.length, 0)}+ sources ${ICON.chevron}</span></button>` : ""}
      </div>
    </section>

    ${toolsPage ? `<section>
      <div class="sec-head">
        <div class="sec-head-left"><div class="sec-head-icon">${ICON.wrench}</div><div><h2>Useful Tools & Utilities</h2><p>Calculators, generators, and converters — all free</p></div></div>
        <button class="sec-head-seeall" onclick="portal.go('tools')">See all ${ICON.chevron}</button>
      </div>
      <div class="grid-cards grid-6">
        ${toolsPage.categories.flatMap((cat) => cat.cards.slice(0, 2).map((card) => ({ card, cat }))).slice(0, 6).map(({ card, cat }) => `<button class="tool-tile" onclick="portal.openTool('${esc(card.action || "")}','${esc(card.title)}','${esc(card.subtitle || card.description || "")}')"><div class="tool-tile-icon">${esc(cat.icon)}</div><span class="tool-tile-label">${esc(card.title)}</span></button>`).join("")}
      </div>
    </section>` : ""}

    ${aiPage ? `<section class="ai-banner">
      <div class="ai-banner-inner">
        <div class="ai-banner-left">
          <div class="ai-banner-icon">🤖</div>
          <div><h3>${esc(aiPage.title)}</h3><p>${esc(aiPage.description || "")}</p></div>
        </div>
        <button class="btn btn-purple" onclick="portal.go('ai-tools')">Explore AI Tools ${ICON.chevron}</button>
      </div>
    </section>` : ""}

    <section class="subscribe-cta">
      <div class="subscribe-inner">
        <div class="subscribe-icon">👥</div>
        <h3>Never Miss a Job Notification</h3>
        <p>Subscribe to get the latest government job alerts, exam notifications, and results delivered to your inbox.</p>
        <form class="subscribe-form" onsubmit="portal.subscribe(event)">
          <input type="email" name="email" required placeholder="Enter your email address" />
          <button type="submit">Subscribe</button>
        </form>
        <p class="subscribe-note">Free forever. No spam. Unsubscribe anytime.</p>
      </div>
    </section>

    <section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-purple">📚</div><div><h2>Your Activity</h2><p>Quick access to your saved items and browsing history</p></div></div></div>
      <div class="grid-cards grid-2">
        <button class="cat-card" onclick="portal.go('bookmarks')">
          <div class="cat-card-icon acc-amber">🔖</div>
          <div class="cat-card-body"><h3>My Bookmarks</h3><p>Saved jobs, exams, and services</p><span class="cat-card-count">View bookmarks →</span></div>
        </button>
        <button class="cat-card" onclick="portal.go('history')">
          <div class="cat-card-icon acc-cyan">📜</div>
          <div class="cat-card-body"><h3>Browsing History</h3><p>Recently visited pages and cards</p><span class="cat-card-count">View history →</span></div>
        </button>
      </div>
    </section>
  </div>`;
}

// ---------- Latest Updates section (shown at top of Jobs/Education/Govt pages) ----------
export function buildLatestUpdates(updates: LatestUpdateData[], pageSlug: string): string {
  const pageUpdates = updates.filter((u) => u.pageSlug === pageSlug);
  if (pageUpdates.length === 0) return "";
  return `<section class="latest-updates-section">
    <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-rose">🔔</div><div><h2>Latest Updates</h2><p>Important announcements & latest links — manage from Admin Panel</p></div></div></div>
    <div class="grid-cards grid-3" id="latest-updates-grid">
      ${pageUpdates.map((u) => {
        const external = u.link !== "#" && u.link.startsWith("http");
        const isBtn = u.link === "#";
        const badgeColor = u.badge === "NEW" ? "var(--success-soft);color:var(--success)" : u.badge === "RESULT" ? "var(--primary-soft);color:var(--primary)" : u.badge === "ALERT" ? "var(--danger-soft);color:var(--danger)" : "var(--accent-soft);color:var(--accent)";
        const cardInner = `<div class="update-card-icon acc-rose">${esc(u.icon)}</div>
          <div class="update-card-body">
            ${u.badge ? `<span class="update-badge" style="background:${badgeColor}">${esc(u.badge)}</span>` : ""}
            <h4>${esc(u.title)}</h4>
            ${u.description ? `<p>${esc(u.description)}</p>` : ""}
            ${u.buttonText ? `<span class="update-btn">${esc(u.buttonText)} →</span>` : ""}
          </div>`;
        if (isBtn) {
          return `<div class="update-card">${cardInner}</div>`;
        }
        return `<a class="update-card" href="${esc(u.link)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${cardInner}</a>`;
      }).join("")}
    </div>
  </section>`;
}

// ---------- Page hero (shared) ----------
function pageHero(page: PageData): string {
  return `<div class="page-hero">
    <div class="page-hero-glow"></div>
    <div class="page-hero-inner">
      <div class="page-hero-icon">${esc(page.icon)}</div>
      <div>
        <h1>${esc(page.title)}</h1>
        <p>${esc(page.description || "")}</p>
      </div>
    </div>
  </div>`;
}

// In-page search bar — appears on every content page
function inPageSearchBar(pageSlug: string): string {
  return `<div class="inpage-search">
    <span class="ips-icon">${ICON.search}</span>
    <input type="search" id="inpage-search-input" placeholder="Search within this page..." oninput="portal.inPageSearch(this.value)" />
    <span class="ips-count" id="inpage-search-count"></span>
    <span class="ips-clear" id="inpage-search-clear" onclick="portal.clearInPageSearch()">✕</span>
  </div>`;
}

// ---------- Generic page view — dispatches to page-specific builders ----------
export function buildPageView(page: PageData, updates?: LatestUpdateData[]): string {
  if (page.slug === "jobs") return buildJobsPage(page, updates || []);
  if (page.slug === "education") return buildSidebarPage(page, "Categories", "edu", updates || []);
  if (page.slug === "govt-services") return buildSidebarPage(page, "Services", "govt", updates || []);
  if (page.slug === "news") return buildSimplePage(page, "news");
  if (page.slug === "tools") return buildSimplePage(page, "tools");
  if (page.slug === "ai-tools") return buildSimplePage(page, "ai-tools");
  // Default fallback: flat sections
  return buildSimplePage(page, "default");
}

// ---------- JOBS page: tabs + latest notifications + results ----------
function buildJobsPage(page: PageData, updates: LatestUpdateData[]): string {
  const notifCat = page.categories.find((c) => c.slug === "latest-notifications");
  const resultsCat = page.categories.find((c) => c.slug === "results-downloads");
  const jobCats = page.categories.filter((c) => c.slug !== "latest-notifications" && c.slug !== "results-downloads");
  const firstCat = jobCats[0];

  return `<div class="section-spacing">
    ${pageHero(page)}
    ${inPageSearchBar(page.slug)}
    ${buildLatestUpdates(updates, page.slug)}

    ${notifCat ? `<section>
      <h3 style="margin:0 0 12px;display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--fg)"><span style="width:8px;height:8px;border-radius:999px;background:var(--accent);animation:pulse 1.5s ease infinite"></span>Latest Notifications</h3>
      <div class="grid-cards grid-6">${notifCat.cards.map((c) => linkCard(c)).join("")}</div>
    </section>` : ""}

    ${jobCats.length ? `<section>
      <div class="tab-bar" id="job-tabs">
        <button class="tab-chip active" data-jobtab="all" onclick="portal.switchJobTab('all')"><span class="tc-icon">${iconSVG(getCategoryIcon("📋", "all"))}</span>All Jobs</button>
        ${jobCats.map((cat) => `<button class="tab-chip" data-jobtab="${esc(cat.id)}" onclick="portal.switchJobTab('${esc(cat.id)}')"><span class="tc-icon">${iconSVG(getCategoryIcon(cat.icon, cat.slug))}</span>${esc(cat.title)}</button>`).join("")}
      </div>
      <div id="job-content">${allJobsBlock(jobCats)}</div>
    </section>` : ""}

    ${resultsCat ? `<section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon">${esc(resultsCat.icon)}</div><div><h2>${esc(resultsCat.title)}</h2><p>${esc(resultsCat.subtitle || "")}</p></div></div></div>
      <div class="grid-cards grid-6">${resultsCat.cards.map((c) => linkCard(c)).join("")}</div>
    </section>` : ""}

    ${buildArticlesSection(page.slug)}
  </div>`;
}

// ---------- SIDEBAR page (education, govt-services) ----------
function buildSidebarPage(page: PageData, sidebarLabel: string, prefix: string, updates: LatestUpdateData[]): string {
  const emergencyCat = page.categories.find((c) => c.slug === "emergency");
  const normalCats = page.categories.filter((c) => c.slug !== "emergency");
  const firstCat = normalCats[0];
  const switchFn = prefix === "edu" ? "portal.switchEduTab" : "portal.switchGovtTab";

  return `<div class="section-spacing">
    ${pageHero(page)}
    ${inPageSearchBar(page.slug)}
    ${buildLatestUpdates(updates, page.slug)}

    <section class="sidebar-layout">
      <div class="sidebar">
        <div class="sidebar-card">
          <div class="sidebar-label">${esc(sidebarLabel)}</div>
          <div class="sidebar-list" id="${prefix}-sidebar">
            <button class="sidebar-item active" data-${prefix}side="all" onclick="${switchFn}('all')"><span class="si-icon">${iconSVG(getCategoryIcon("📋", "all"))}</span>All ${esc(sidebarLabel)}</button>
            ${normalCats.map((cat) => `<button class="sidebar-item" data-${prefix}side="${esc(cat.id)}" onclick="${switchFn}('${esc(cat.id)}')"><span class="si-icon">${iconSVG(getCategoryIcon(cat.icon, cat.slug))}</span>${esc(cat.title)}</button>`).join("")}
          </div>
        </div>
      </div>
      <div id="${prefix}-content">${allBlock(normalCats, `All ${sidebarLabel}`, "📋", "acc-primary")}</div>
    </section>

    ${emergencyCat ? `<section class="emergency-section">
      <div class="emergency-head">
        <div class="eh-icon">${esc(emergencyCat.icon)}</div>
        <div><h3>Emergency Helpline Numbers</h3><p>Tap to call directly from your phone</p></div>
      </div>
      <div class="emergency-grid">
        ${emergencyCat.cards.map((c) => {
          const num = c.subtitle?.replace("Helpline: ", "") || c.description?.replace("Helpline: ", "") || "";
          return `<a class="emergency-card" href="${esc(c.link)}"><span class="emergency-num">${esc(num)}</span><span class="emergency-label">${esc(c.title)}</span></a>`;
        }).join("")}
      </div>
    </section>` : ""}

    ${buildArticlesSection(page.slug)}
  </div>`;
}

// ---------- SIMPLE page (news, tools, ai-tools, default) ----------
function buildSimplePage(page: PageData, kind: string): string {
  const sections = page.categories.map((cat, i) => {
    const accent = ACCENTS[i % ACCENTS.length];
    if (kind === "news") return newsSection(cat, accent);
    if (kind === "tools") return toolGroup(cat, accent);
    if (kind === "ai-tools") return aiCatCard(cat, accent);
    return `<section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon ${accent}">${esc(cat.icon)}</div><div><h2>${esc(cat.title)}</h2><p>${esc(cat.subtitle || cat.description || "")}</p></div></div></div>
      <div class="grid-cards grid-4">${cat.cards.map((c) => linkCard(c)).join("")}</div>
    </section>`;
  }).join("");

  return `<div class="section-spacing">
    ${pageHero(page)}
    ${inPageSearchBar(page.slug)}
    ${kind === "ai-tools" ? `<div class="grid-cards grid-3">${sections}</div>` : sections}
    ${buildArticlesSection(page.slug)}
  </div>`;
}

// ---------- Articles section (rendered on every page if articles exist) ----------
function buildArticlesSection(pageSlug: string): string {
  // Placeholder — populated by portal-app.ts after content load (articles are separate)
  return `<div id="articles-mount" data-page="${esc(pageSlug)}"></div>`;
}

function newsSection(cat: CategoryData, accent: string): string {
  return `<section>
    <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon ${accent}">${esc(cat.icon)}</div><div><h2>${esc(cat.title)}</h2><p>${esc(cat.subtitle || cat.description || "")}</p></div></div></div>
    <div class="grid-cards grid-4">
      ${cat.cards.map((c) => `<a class="news-card" href="${esc(c.link)}" target="_blank" rel="noopener noreferrer">
        <div class="news-logo">${esc(c.title.charAt(0))}</div>
        <div class="nc-head"><h3>${esc(c.title)}</h3><span class="card-icon">${ICON.external}</span></div>
        ${c.subtitle ? `<p class="nc-tag">${esc(c.subtitle)}</p>` : ""}
        <span class="news-badge ${accent}">${cat.slug.includes("paper") ? "PAPER" : "NEWS"}</span>
      </a>`).join("")}
    </div>
  </section>`;
}

function toolGroup(cat: CategoryData, accent: string): string {
  return `<section>
    <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon ${accent}">${esc(cat.icon)}</div><div><h2>${esc(cat.title)}</h2><p>${esc(cat.subtitle || cat.description || "")}</p></div></div></div>
    <div class="grid-cards grid-3">
      ${cat.cards.map((c) => `<button class="tool-card" onclick="portal.openTool('${esc(c.action || "")}','${esc(c.title)}','${esc(c.description || "")}')">
        <div class="tool-card-icon ${accent}">${esc(cat.icon)}</div>
        <div class="tool-card-body"><h3>${esc(c.title)}</h3><p>${esc(c.description || "")}</p><span class="tc-open">Open tool →</span></div>
      </button>`).join("")}
    </div>
  </section>`;
}

function aiCatCard(cat: CategoryData, accent: string): string {
  return `<div class="ai-cat-card">
    <div class="ai-cat-head">
      <div class="ach-icon ${accent}">${esc(cat.icon)}</div>
      <div><h3>${esc(cat.title)}</h3><p>${cat.cards.length} tools</p></div>
    </div>
    <div class="ai-tool-tags">
      ${cat.cards.map((c) => `<span class="ai-tag ${accent}">${esc(c.title)}</span>`).join("")}
    </div>
  </div>`;
}

// ---------- Search results view ----------
export function buildSearchResults(query: string, content: ContentData): string {
  const q = query.trim().toLowerCase();
  const results: { title: string; summary: string; url: string; category: string }[] = [];
  for (const page of content.pages) {
    for (const cat of page.categories) {
      for (const card of cat.cards) {
        const hay = `${card.title} ${card.subtitle || ""} ${card.description || ""} ${cat.title} ${page.title} ${card.keywords?.join(" ") || ""} ${card.tags?.join(" ") || ""}`.toLowerCase();
        if (hay.includes(q)) {
          results.push({
            title: card.title,
            summary: card.subtitle || card.description || "",
            url: card.link,
            category: `${page.title} · ${cat.title}`,
          });
        }
      }
    }
  }
  if (results.length === 0) {
    return `<div class="search-head">
      <div class="search-head-left"><div class="search-head-icon">${ICON.search}</div><div><h1>Search Results</h1><p>No results for <strong>"${esc(q)}"</strong></p></div></div>
      <button class="search-clear" onclick="portal.clearSearch()">Clear</button>
    </div>
    <div class="search-empty"><div class="se-icon">${ICON.search}</div><h3>No results found</h3><p>Try different keywords or browse the categories from the navigation.</p></div>`;
  }
  return `<div class="search-head">
    <div class="search-head-left"><div class="search-head-icon">${ICON.search}</div><div><h1>Search Results</h1><p>${results.length} result${results.length !== 1 ? "s" : ""} for <strong>"${esc(q)}"</strong></p></div></div>
    <button class="search-clear" onclick="portal.clearSearch()">Clear</button>
  </div>
  <div class="grid-cards grid-3">
    ${results.slice(0, 60).map((r) => {
      const ext = r.url.startsWith("http");
      return `<a class="search-result-card" href="${esc(r.url)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>
        <span class="src-badge">${esc(r.category)}</span>
        <div class="card-head"><h4>${esc(r.title)}</h4><span class="card-icon">${ext ? ICON.external : ICON.chevron}</span></div>
        ${r.summary ? `<p class="card-summary">${esc(r.summary)}</p>` : ""}
      </a>`;
    }).join("")}
  </div>`;
}

// ---------- Footer ----------
export function buildFooter(settings: Record<string, string>, legalPages?: { slug: string; title: string; icon: string }[]): string {
  const siteName = settings.siteName || "Venkat Insights";
  const logoLetter = settings.logoLetter || "V";
  const about = settings.footerAbout || "";
  const email = settings.contactEmail || "";
  const phone = settings.contactPhone || "";
  const address = settings.contactAddress || "";
  return `<footer class="portal-footer">
    <div class="footer-inner">
      <div>
        <div class="footer-brand"><div class="logo-mark">${esc(logoLetter)}</div><div><div class="lt-title">${esc(siteName)}</div><div class="lt-sub">${esc(settings.tagline || "")}</div></div></div>
        <p class="footer-desc">${esc(about)}</p>
      </div>
      <div class="footer-col"><h4>Quick Links</h4><ul>
        <li><a onclick="portal.go('quick-links')" style="cursor:pointer;color:inherit">${ICON.briefcase} Quick Links</a></li>
        <li><a onclick="portal.go('resources')" style="cursor:pointer;color:inherit">📚 Resources</a></li>
        <li><a onclick="portal.go('about')" style="cursor:pointer;color:inherit">👤 About</a></li>
        <li><a onclick="portal.go('bookmarks')" style="cursor:pointer;color:inherit">🔖 Bookmarks</a></li>
      </ul></div>
      <div class="footer-col"><h4>Legal</h4><ul>
        ${(legalPages || []).map((l) => `<li><a onclick="portal.go('legal-${esc(l.slug)}')" style="cursor:pointer;color:inherit">${esc(l.icon)} ${esc(l.title)}</a></li>`).join("")}
      </ul></div>
      <div class="footer-col"><h4>Stay Connected</h4><ul>
        <li>${ICON.mail} ${esc(email)}</li><li>${ICON.phone} ${esc(phone)}</li><li>${ICON.pin} ${esc(address)}</li>
      </ul></div>
    </div>
    <div class="footer-bottom">
      <p>© ${new Date().getFullYear()} ${esc(siteName)}. All rights reserved.</p>
      <div class="footer-links">
        ${(legalPages || []).map((l) => `<a onclick="portal.go('legal-${esc(l.slug)}')" style="cursor:pointer;color:inherit">${esc(l.title)}</a>`).join("<span>·</span>")}
      </div>
    </div>
    <p class="footer-disclaimer">We are not affiliated with any government body. Links redirect to official portals. Please verify information on official websites.</p>
  </footer>`;
}

// ---------- Modal shell ----------
export function buildModal(): string {
  return `<div class="modal-overlay" id="modal-overlay" hidden onclick="if(event.target===this)portal.closeModal()">
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head">
        <h2 class="modal-title" id="modal-title">Tool</h2>
        <p class="modal-desc" id="modal-desc"></p>
        <button class="modal-close" onclick="portal.closeModal()" aria-label="Close">${ICON.close}</button>
      </div>
      <div class="modal-body" id="modal-body"></div>
    </div>
  </div>`;
}

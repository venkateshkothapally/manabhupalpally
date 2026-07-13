// Vanilla JS HTML builders — generate the portal DOM from data.
// Pure string templates, no framework.
import {
  latestNotifications,
  jobCategories,
  educationSections,
  governmentServices,
  resultsDownloads,
  teluguEPapers,
  teluguNewsWebsites,
  englishEPapers,
  englishNewsWebsites,
  pdfTools,
  imageTools,
  calculatorTools,
  utilityTools,
  aiToolCategories,
} from "@/lib/portal-data";
import { ICON } from "@/lib/portal-icons";

const ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
function esc(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ESC[c]);
}

// Accent classes cycle for variety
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

// ---------- Link card ----------
export function linkCard(item: {
  title: string;
  summary?: string;
  url: string;
}): string {
  const external = item.url !== "#" && item.url.startsWith("http");
  const tel = item.url.startsWith("tel:");
  const arrow = external || tel ? ICON.external : ICON.chevron;
  if (item.url === "#") {
    return `<div class="card" title="Link coming soon">
      <div class="card-head"><h4>${esc(item.title)}</h4><span class="card-icon">${arrow}</span></div>
      ${item.summary ? `<p class="card-summary">${esc(item.summary)}</p>` : ""}
      <span class="badge badge-soon">Coming Soon</span>
    </div>`;
  }
  return `<a class="card" href="${esc(item.url)}"${
    external ? ' target="_blank" rel="noopener noreferrer"' : ""
  }>
    <div class="card-head"><h4>${esc(item.title)}</h4><span class="card-icon">${arrow}</span></div>
    ${item.summary ? `<p class="card-summary">${esc(item.summary)}</p>` : ""}
  </a>`;
}

// ---------- Category card (with icon emoji) ----------
export function catCard(
  cat: { title: string; icon: string; items: { summary?: string }[] },
  idx: number,
  emoji: string,
  onClick: string
): string {
  const accent = ACCENTS[idx % ACCENTS.length];
  return `<button class="cat-card" onclick="${onClick}">
    <div class="cat-card-icon ${accent}">${emoji}</div>
    <div class="cat-card-body">
      <h3>${esc(cat.title)}</h3>
      <p>${esc(cat.items[0]?.summary || "Recruitment updates")}</p>
      <span class="cat-card-count">${cat.items.length} jobs →</span>
    </div>
  </button>`;
}

// ---------- Category block (full items grid) ----------
export function catBlock(
  cat: { id: string; title: string; icon: string; items: any[] },
  emoji: string,
  accent = "acc-primary"
): string {
  return `<div class="cat-block" data-cat-id="${esc(cat.id)}">
    <div class="cat-block-head">
      <div class="cbh-icon ${accent}">${emoji}</div>
      <div>
        <h3>${esc(cat.title)}</h3>
        <p>${cat.items.length} resources available</p>
      </div>
    </div>
    <div class="grid-cards grid-4">
      ${cat.items.map((it) => linkCard(it)).join("")}
    </div>
  </div>`;
}

// ---------- Header ----------
export function buildHeader(): string {
  const navItems = [
    ["home", "Home"],
    ["jobs", "Jobs"],
    ["education", "Education"],
    ["govt-services", "Govt Services"],
    ["news", "News"],
    ["tools", "Tools"],
    ["ai-tools", "AI Tools"],
  ];
  return `<header class="portal-header">
    <div class="header-inner">
      <button class="logo-btn" onclick="portal.go('home')" aria-label="Home">
        <div class="logo-mark">S</div>
        <div class="logo-text">
          <div class="lt-title">Sarkari Naukri Hub</div>
          <div class="lt-sub">Jobs · Education · Services</div>
        </div>
      </button>
      <nav class="nav-pills">
        <div class="nav-pill-group">
          ${navItems
            .map(
              ([id, label]) =>
                `<button class="nav-pill" data-nav="${id}" onclick="portal.go('${id}')">${label}</button>`
            )
            .join("")}
        </div>
      </nav>
      <div class="header-search">
        <span class="hs-icon">${ICON.search}</span>
        <input type="search" id="header-search" placeholder="Search jobs, exams, services..." oninput="portal.search(this.value)" />
      </div>
      <div class="header-actions">
        <div class="dropdown">
          <button class="icon-btn" onclick="portal.toggleDropdown('dd-font')" aria-label="Font size">${ICON.type}</button>
          <div class="dropdown-menu" id="dd-font">
            <div class="dropdown-label">Font Size</div>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item" onclick="portal.setFontSize('small')">Small</button>
            <button class="dropdown-item" onclick="portal.setFontSize('medium')">Medium</button>
            <button class="dropdown-item" onclick="portal.setFontSize('large')">Large</button>
          </div>
        </div>
        <div class="dropdown">
          <button class="icon-btn" onclick="portal.toggleDropdown('dd-lang')" aria-label="Language">${ICON.globe}</button>
          <div class="dropdown-menu" id="dd-lang">
            <div class="dropdown-label">Language</div>
            <div class="dropdown-divider"></div>
            <button class="dropdown-item">English</button>
            <button class="dropdown-item">తెలుగు (Telugu)</button>
            <button class="dropdown-item">हिन्दी (Hindi)</button>
          </div>
        </div>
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
          ${navItems
            .map(
              ([id, label]) =>
                `<button class="mobile-nav-pill" data-mnav="${id}" onclick="portal.go('${id}')">${label}</button>`
            )
            .join("")}
        </div>
      </div>
    </div>
  </header>`;
}

// ---------- Home view ----------
export function buildHome(): string {
  const stats = [
    ["💼", "8+", "Job Categories"],
    ["🌐", "50+", "Govt Services"],
    ["🎓", "60+", "Entrance Exams"],
    ["🔧", "23", "Tools & Utilities"],
  ];
  const ticker = [
    "TSPSC Group 1 Notification Expected Soon",
    "SSC CGL 2025 Registration Open",
    "RRB NTPC Exam Dates Announced",
    "UPSC Civil Services Prelims Notification Released",
    "SBI PO Recruitment 2025 — Apply Now",
    "IBPS Clerk Mains Result Declared",
    "NDA (I) 2025 Application Started",
    "TG DSC Teacher Recruitment 2025",
  ];
  const tickerHTML = [...ticker, ...ticker]
    .map(
      (t) =>
        `<span class="ticker-item"><span class="ticker-dot"></span>${esc(
          t
        )}</span>`
    )
    .join("");

  const jobEmojis: Record<string, string> = {
    "telangana-govt": "🏛️",
    "central-govt": "🏢",
    "railway-jobs": "🚂",
    "banking-jobs": "🏦",
    "defence-jobs": "🛡️",
    "judiciary-jobs": "⚖️",
    "psu-jobs": "🏭",
    apprenticeships: "🎓",
  };

  return `<div class="section-spacing">
    <section class="home-hero">
      <div class="home-hero-glow1"></div>
      <div class="home-hero-glow2"></div>
      <span class="home-hero-badge"><span class="pulse-dot"></span>Updated Daily with Latest Notifications</span>
      <h1>Your Gateway to <span class="gradient-text">Government Jobs</span><br /> & Career Opportunities</h1>
      <p>Find the latest recruitment notifications, entrance exams, government services, news, and useful tools — all in one place. Covering Telangana & Central Government opportunities.</p>
      <div class="home-hero-actions">
        <button class="btn btn-primary" onclick="portal.go('jobs')">${ICON.briefcase} Browse Jobs</button>
        <button class="btn btn-outline" onclick="portal.go('tools')">${ICON.wrench} Explore Tools</button>
      </div>
    </section>

    <div class="stats-grid">
      ${stats
        .map(
          ([icon, val, label]) =>
            `<div class="stat-card"><div class="stat-icon">${icon}</div><div><div class="stat-value">${val}</div><div class="stat-label">${label}</div></div></div>`
        )
        .join("")}
    </div>

    <div class="ticker">
      <div class="ticker-row">
        <div class="ticker-label"><span class="pulse-dot"></span>LATEST</div>
        <div class="ticker-track"><div class="ticker-content">${tickerHTML}</div></div>
      </div>
    </div>

    <section>
      <div class="sec-head">
        <div class="sec-head-left"><div class="sec-head-icon">${ICON.bell}</div><div><h2>Latest Job Notifications</h2><p>Quick access to the most recent recruitment updates</p></div></div>
      </div>
      <div class="grid-cards grid-6">${latestNotifications
        .map((it) => linkCard(it))
        .join("")}</div>
    </section>

    <section>
      <div class="sec-head">
        <div class="sec-head-left"><div class="sec-head-icon">📄</div><div><h2>Results & Downloads</h2><p>Hall tickets, results, answer keys, and joining letters</p></div></div>
      </div>
      <div class="grid-cards grid-6">${resultsDownloads
        .map((it) => linkCard(it))
        .join("")}</div>
    </section>

    <section>
      <div class="sec-head">
        <div class="sec-head-left"><div class="sec-head-icon">${ICON.briefcase}</div><div><h2>Browse Jobs by Category</h2><p>Explore recruitment opportunities across sectors</p></div></div>
        <button class="sec-head-seeall" onclick="portal.go('jobs')">See all ${ICON.chevron}</button>
      </div>
      <div class="grid-cards grid-4">${jobCategories
        .map((cat, i) => catCard(cat, i, jobEmojis[cat.id] || "💼", `portal.go('jobs')`))
        .join("")}</div>
    </section>

    <div class="grid-cards grid-2" style="grid-template-columns:1fr">
      <div class="grid-cards" style="display:grid;grid-template-columns:repeat(1,1fr);gap:16px">
        <div class="grid-cards" style="display:grid;grid-template-columns:repeat(1,1fr);gap:16px"></div>
      </div>
    </div>

    <section class="grid-cards grid-2" style="grid-template-columns:repeat(1,1fr);gap:16px">
      <div style="display:grid;gap:16px" class="grid-cards grid-3">
        <button class="feature-card" onclick="portal.go('education')">
          <div class="feature-icon acc-emerald">🎓</div>
          <div><h3>Education & Entrance Exams</h3><p>Telangana entrance exams, medical, engineering, PG admissions, research fellowships, scholarships, and more.</p></div>
          <span class="feature-count">${educationSections.length} categories ${ICON.chevron}</span>
        </button>
        <button class="feature-card" onclick="portal.go('govt-services')">
          <div class="feature-icon acc-cyan">🌐</div>
          <div><h3>Government Services</h3><p>Aadhaar, PAN, Passport, Transport, Health, Agriculture, Utility bills, and emergency services.</p></div>
          <span class="feature-count">${governmentServices.length} services ${ICON.chevron}</span>
        </button>
        <button class="feature-card" onclick="portal.go('news')">
          <div class="feature-icon acc-orange">📰</div>
          <div><h3>News & E-Papers</h3><p>Telugu & English e-papers, plus major news websites to stay informed.</p></div>
          <span class="feature-count">30+ sources ${ICON.chevron}</span>
        </button>
      </div>
    </section>

    <section>
      <div class="sec-head">
        <div class="sec-head-left"><div class="sec-head-icon">${ICON.wrench}</div><div><h2>Useful Tools & Utilities</h2><p>Calculators, generators, and converters — all free</p></div></div>
        <button class="sec-head-seeall" onclick="portal.go('tools')">See all ${ICON.chevron}</button>
      </div>
      <div class="grid-cards grid-6">
        ${[
          ["🧮", "BMI Calculator", "bmi-calculator"],
          ["💰", "EMI Calculator", "emi-calculator"],
          ["📊", "GPA / CGPA", "gpa-calculator"],
          ["🔐", "Password Gen", "password-generator"],
          ["🔳", "QR Generator", "qr-generator"],
          ["🎂", "Age Calculator", "age-calculator"],
        ]
          .map(
            ([icon, label]) =>
              `<button class="tool-tile" onclick="portal.go('tools')"><div class="tool-tile-icon">${icon}</div><span class="tool-tile-label">${label}</span></button>`
          )
          .join("")}
      </div>
    </section>

    <section class="ai-banner">
      <div class="ai-banner-inner">
        <div class="ai-banner-left">
          <div class="ai-banner-icon">🤖</div>
          <div><h3>80+ AI Tools to Boost Productivity</h3><p>Curated AI tools across research, writing, design, video, automation, and more.</p></div>
        </div>
        <button class="btn btn-purple" onclick="portal.go('ai-tools')">Explore AI Tools ${ICON.chevron}</button>
      </div>
    </section>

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
  </div>`;
}

// ---------- Jobs view ----------
const jobEmojis: Record<string, string> = {
  "telangana-govt": "🏛️",
  "central-govt": "🏢",
  "railway-jobs": "🚂",
  "banking-jobs": "🏦",
  "defence-jobs": "🛡️",
  "judiciary-jobs": "⚖️",
  "psu-jobs": "🏭",
  apprenticeships: "🎓",
};

export function buildJobs(): string {
  return `<div class="section-spacing">
    <div class="page-hero">
      <div class="page-hero-glow"></div>
      <div class="page-hero-inner">
        <div class="page-hero-icon">${ICON.briefcase}</div>
        <div>
          <h1>Jobs & Recruitment Portal</h1>
          <p>Browse government job notifications across Telangana, Central, Railway, Banking, Defence, Judiciary, PSU, and Apprenticeship sectors.</p>
        </div>
      </div>
    </div>

    <section>
      <h3 style="margin:0 0 12px;display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;color:var(--fg)"><span style="width:8px;height:8px;border-radius:999px;background:var(--accent);animation:pulse 1.5s ease infinite"></span>Latest Notifications</h3>
      <div class="grid-cards grid-6">${latestNotifications
        .map((it) => linkCard(it))
        .join("")}</div>
    </section>

    <section>
      <div class="tab-bar" id="job-tabs">
        ${jobCategories
          .map(
            (cat, i) =>
              `<button class="tab-chip ${i === 0 ? "active" : ""}" data-jobtab="${esc(cat.id)}" onclick="portal.switchJobTab('${esc(cat.id)}')"><span class="tc-icon">${jobEmojis[cat.id] || "💼"}</span>${esc(cat.title)}</button>`
          )
          .join("")}
      </div>
      <div id="job-content"></div>
    </section>

    <section>
      <div class="sec-head">
        <div class="sec-head-left"><div class="sec-head-icon">📄</div><div><h2>Results & Downloads</h2><p>Hall tickets, results, answer keys, and joining letters</p></div></div>
      </div>
      <div class="grid-cards grid-6">${resultsDownloads
        .map((it) => linkCard(it))
        .join("")}</div>
    </section>
  </div>`;
}

// ---------- Education view ----------
const eduEmojis: Record<string, string> = {
  "tg-entrance": "📝",
  medical: "🩺",
  engineering: "⚙️",
  degree: "📖",
  "pg-admissions": "🎓",
  research: "🔬",
  doctoral: "🏆",
  "teacher-edu": "👥",
  residential: "🏫",
  scholarships: "💰",
  "national-exams": "📋",
};

export function buildEducation(): string {
  return `<div class="section-spacing">
    <div class="page-hero">
      <div class="page-hero-glow"></div>
      <div class="page-hero-inner">
        <div class="page-hero-icon">🎓</div>
        <div>
          <h1>Education & Entrance Exams</h1>
          <p>Telangana state entrance exams, medical, engineering, degree, PG admissions, research fellowships, teacher education, residential schools, scholarships, and national-level exams.</p>
        </div>
      </div>
    </div>

    <section class="sidebar-layout">
      <div class="sidebar">
        <div class="sidebar-card">
          <div class="sidebar-label">Categories</div>
          <div class="sidebar-list" id="edu-sidebar">
            ${educationSections
              .map(
                (cat, i) =>
                  `<button class="sidebar-item ${i === 0 ? "active" : ""}" data-eduside="${esc(cat.id)}" onclick="portal.switchEduTab('${esc(cat.id)}')"><span class="si-icon">${eduEmojis[cat.id] || "📚"}</span>${esc(cat.title)}</button>`
              )
              .join("")}
          </div>
        </div>
      </div>
      <div id="edu-content"></div>
    </section>

    <section>
      <div class="sec-head"><div class="sec-head-left"><div><h2>All Education Categories</h2></div></div></div>
      <div class="grid-cards grid-3">
        ${educationSections
          .map(
            (cat, i) =>
              `<button class="cat-card" onclick="portal.switchEduTab('${esc(cat.id)}');window.scrollTo({top:0,behavior:'smooth'})">
                <div class="cat-card-icon ${ACCENTS[i % ACCENTS.length]}">${eduEmojis[cat.id] || "📚"}</div>
                <div class="cat-card-body"><h3>${esc(cat.title)}</h3><span class="cat-card-count">${cat.items.length} resources →</span></div>
              </button>`
          )
          .join("")}
      </div>
    </section>
  </div>`;
}

// ---------- Govt services view ----------
const govtEmojis: Record<string, string> = {
  aadhaar: "🆔",
  pan: "💳",
  passport: "✈️",
  food: "🛒",
  transport: "🚗",
  health: "❤️",
  agriculture: "🌾",
  utility: "🔌",
  gas: "🔥",
  emergency: "🚨",
  portals: "🌐",
};

export function buildGovt(): string {
  const emergency = governmentServices.find((c) => c.id === "emergency");
  return `<div class="section-spacing">
    <div class="page-hero">
      <div class="page-hero-glow"></div>
      <div class="page-hero-inner">
        <div class="page-hero-icon">🌐</div>
        <div>
          <h1>Government Services</h1>
          <p>Access essential government services — Aadhaar, PAN, Passport, Food & Civil Supplies, Transport, Health, Agriculture, Utility bills, Gas booking, Emergency helplines, and quick portals.</p>
        </div>
      </div>
    </div>

    <section class="sidebar-layout">
      <div class="sidebar">
        <div class="sidebar-card">
          <div class="sidebar-label">Services</div>
          <div class="sidebar-list" id="govt-sidebar">
            ${governmentServices
              .map(
                (cat, i) =>
                  `<button class="sidebar-item ${i === 0 ? "active" : ""}" data-govtside="${esc(cat.id)}" onclick="portal.switchGovtTab('${esc(cat.id)}')"><span class="si-icon">${govtEmojis[cat.id] || "🌐"}</span>${esc(cat.title)}</button>`
              )
              .join("")}
          </div>
        </div>
      </div>
      <div id="govt-content"></div>
    </section>

    <section class="emergency-section">
      <div class="emergency-head">
        <div class="eh-icon">🚨</div>
        <div><h3>Emergency Helpline Numbers</h3><p>Tap to call directly from your phone</p></div>
      </div>
      <div class="emergency-grid">
        ${emergency?.items
          .map(
            (it) =>
              `<a class="emergency-card" href="${esc(it.url)}"><span class="emergency-num">${esc(it.summary?.replace("Helpline: ", "") || "")}</span><span class="emergency-label">${esc(it.title)}</span></a>`
          )
          .join("")}
      </div>
    </section>
  </div>`;
}

// ---------- News view ----------
function newsSection(
  title: string,
  subtitle: string,
  emoji: string,
  accent: string,
  badge: string,
  sources: { name: string; tagline?: string; url: string }[]
): string {
  return `<section>
    <div class="sec-head">
      <div class="sec-head-left"><div class="sec-head-icon ${accent}">${emoji}</div><div><h2>${esc(title)}</h2><p>${esc(subtitle)}</p></div></div>
    </div>
    <div class="grid-cards grid-4">
      ${sources
        .map(
          (s) =>
            `<a class="news-card" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">
              <div class="news-logo">${esc(s.name.charAt(0))}</div>
              <div class="nc-head"><h3>${esc(s.name)}</h3><span class="card-icon">${ICON.external}</span></div>
              ${s.tagline ? `<p class="nc-tag">${esc(s.tagline)}</p>` : ""}
              <span class="news-badge ${accent}">${badge}</span>
            </a>`
        )
        .join("")}
    </div>
  </section>`;
}

export function buildNews(): string {
  return `<div class="section-spacing">
    <div class="page-hero">
      <div class="page-hero-glow"></div>
      <div class="page-hero-inner">
        <div class="page-hero-icon">📰</div>
        <div>
          <h1>Newspapers & News Websites</h1>
          <p>Stay informed with Telugu and English e-papers and leading news websites. Read today's editions and breaking news from trusted sources.</p>
        </div>
      </div>
    </div>
    ${newsSection("Telugu E-Papers", "తెలుగు ఈ-పేపర్లు", "📖", "acc-orange", "PAPER", teluguEPapers)}
    ${newsSection("Telugu News Websites", "తెలుగు వార్తా వెబ్‌సైట్లు", "📰", "acc-amber", "NEWS", teluguNewsWebsites)}
    ${newsSection("English E-Papers", "Read digital editions of leading English dailies", "📄", "acc-cyan", "PAPER", englishEPapers)}
    ${newsSection("English News Websites", "Leading English news portals", "🌐", "acc-primary", "NEWS", englishNewsWebsites)}
  </div>`;
}

// ---------- Tools view ----------
function toolGroup(
  title: string,
  subtitle: string,
  emoji: string,
  accent: string,
  tools: { title: string; description: string; action: string }[]
): string {
  return `<section>
    <div class="sec-head">
      <div class="sec-head-left"><div class="sec-head-icon ${accent}">${emoji}</div><div><h2>${esc(title)}</h2><p>${esc(subtitle)}</p></div></div>
    </div>
    <div class="grid-cards grid-3">
      ${tools
        .map(
          (t) =>
            `<button class="tool-card" onclick="portal.openTool('${esc(t.action)}','${esc(t.title)}','${esc(t.description)}')">
              <div class="tool-card-icon ${accent}">${emoji}</div>
              <div class="tool-card-body"><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p><span class="tc-open">Open tool →</span></div>
            </button>`
        )
        .join("")}
    </div>
  </section>`;
}

export function buildTools(): string {
  return `<div class="section-spacing">
    <div class="page-hero">
      <div class="page-hero-glow"></div>
      <div class="page-hero-inner">
        <div class="page-hero-icon">${ICON.wrench}</div>
        <div>
          <h1>Useful Tools & Utilities</h1>
          <p>Free online tools to simplify your daily tasks — PDF utilities, image converters, financial & academic calculators, and handy generators.</p>
        </div>
      </div>
    </div>
    ${toolGroup("PDF Tools", "Merge, split, compress, and convert PDF documents", "📄", "acc-rose", pdfTools)}
    ${toolGroup("Image Tools", "Convert, resize, and transform images", "🖼️", "acc-purple", imageTools)}
    ${toolGroup("Calculators", "Financial, academic, and health calculators", "🧮", "acc-emerald", calculatorTools)}
    ${toolGroup("Utility Tools", "Generators, counters, and converters", "⚙️", "acc-cyan", utilityTools)}
    <section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-amber">⚙️</div><div><h2>Settings</h2><p>Customize your experience</p></div></div></div>
      <div class="grid-cards grid-4">
        <div class="settings-card"><h3>Dark Mode</h3><p>Toggle dark theme</p><span class="sc-hint">Use header toggle</span></div>
        <div class="settings-card"><h3>Language Selector</h3><p>English, Telugu, Hindi</p><span class="sc-hint">Use header globe icon</span></div>
        <div class="settings-card"><h3>Font Size Controls</h3><p>Small, Medium, Large</p><span class="sc-hint">Use header Type icon</span></div>
        <div class="settings-card"><h3>Accessibility</h3><p>Reduced motion, high contrast</p><span class="sc-hint">Browser settings</span></div>
      </div>
    </section>
  </div>`;
}

// ---------- AI tools view ----------
const aiEmojis: Record<string, string> = {
  Research: "🔍",
  Image: "🖼️",
  Copywriting: "✍️",
  Writing: "📝",
  Website: "🌐",
  Video: "🎬",
  Meeting: "👥",
  SEO: "📈",
  Chatbot: "🤖",
  Presentation: "📊",
  Automation: "⚡",
  Prompts: "💬",
  "UI/UX": "🎨",
  Design: "🖌️",
  "Logo Generator": "🏷️",
  Audio: "🔊",
  Productivity: "🚀",
  "Social Media": "📢",
};

export function buildAiTools(): string {
  const total = aiToolCategories.reduce((s, c) => s + c.tools.length, 0);
  return `<div class="section-spacing">
    <div class="page-hero">
      <div class="page-hero-glow"></div>
      <div class="page-hero-inner">
        <div class="page-hero-icon">🤖</div>
        <div>
          <h1>80+ AI Tools to Boost Productivity</h1>
          <p>A curated collection of ${total} AI tools across ${aiToolCategories.length} categories — from research and writing to design, video, automation, and more. Finish months of work in minutes.</p>
        </div>
      </div>
    </div>

    <section class="ai-banner">
      <div class="ai-banner-left">
        <div class="ai-banner-icon">✨</div>
        <div><h3>Why use AI tools?</h3><p>AI tools can help you write faster, design smarter, automate repetitive tasks, and unlock creative possibilities. Browse the categories below to find the right tool for your workflow.</p></div>
      </div>
    </section>

    <div class="grid-cards grid-3">
      ${aiToolCategories
        .map(
          (cat, i) =>
            `<div class="ai-cat-card">
              <div class="ai-cat-head">
                <div class="ach-icon ${ACCENTS[i % ACCENTS.length]}">${aiEmojis[cat.category] || "🤖"}</div>
                <div><h3>${esc(cat.category)}</h3><p>${cat.tools.length} tools</p></div>
              </div>
              <div class="ai-tool-tags">
                ${cat.tools
                  .map((t) => `<span class="ai-tag ${ACCENTS[i % ACCENTS.length]}">${esc(t)}</span>`)
                  .join("")}
              </div>
            </div>`
        )
        .join("")}
    </div>

    <div class="note-box">🤖 These are popular AI tool names for reference. Visit their official websites to learn more and sign up. Always review pricing and terms before use.</div>
  </div>`;
}

// ---------- Search results view ----------
export function buildSearchResults(
  query: string,
  results: { title: string; summary: string; url: string; category: string }[]
): string {
  const q = query.trim();
  if (results.length === 0) {
    return `<div class="search-head">
        <div class="search-head-left">
          <div class="search-head-icon">${ICON.search}</div>
          <div><h1>Search Results</h1><p>No results for <strong>"${esc(q)}"</strong></p></div>
        </div>
        <button class="search-clear" onclick="portal.clearSearch()">Clear</button>
      </div>
      <div class="search-empty">
        <div class="se-icon">${ICON.search}</div>
        <h3>No results found</h3>
        <p>Try different keywords or browse the categories from the navigation.</p>
      </div>`;
  }
  return `<div class="search-head">
      <div class="search-head-left">
        <div class="search-head-icon">${ICON.search}</div>
        <div><h1>Search Results</h1><p>${results.length} result${results.length !== 1 ? "s" : ""} for <strong>"${esc(q)}"</strong></p></div>
      </div>
      <button class="search-clear" onclick="portal.clearSearch()">Clear</button>
    </div>
    <div class="grid-cards grid-3">
      ${results
        .slice(0, 60)
        .map((r) => {
          const ext = r.url.startsWith("http");
          return `<a class="search-result-card" href="${esc(r.url)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>
            <span class="src-badge">${esc(r.category)}</span>
            <div class="card-head"><h4>${esc(r.title)}</h4><span class="card-icon">${ext ? ICON.external : ICON.chevron}</span></div>
            ${r.summary ? `<p class="card-summary">${esc(r.summary)}</p>` : ""}
          </a>`;
        })
        .join("")}
    </div>
    ${results.length > 60 ? `<p class="text-center" style="font-size:13px;color:var(--fg-soft);margin-top:16px">Showing first 60 results. Refine your search for more specific results.</p>` : ""}`;
}

// ---------- Footer ----------
export function buildFooter(): string {
  return `<footer class="portal-footer">
    <div class="footer-inner">
      <div>
        <div class="footer-brand">
          <div class="logo-mark">S</div>
          <div><div class="lt-title">Sarkari Naukri Hub</div><div class="lt-sub">Jobs · Education · Services</div></div>
        </div>
        <p class="footer-desc">Your one-stop portal for government job notifications, entrance exams, government services, news, and useful tools. Stay updated with the latest recruitment opportunities.</p>
      </div>
      <div class="footer-col">
        <h4>Quick Links</h4>
        <ul>
          <li>${ICON.briefcase} Latest Job Notifications</li>
          <li>🎓 Entrance Exams</li>
          <li>🌐 Government Services</li>
          <li>${ICON.wrench} Useful Tools</li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Resources</h4>
        <ul>
          <li>Telangana Government Jobs</li>
          <li>Central Government Jobs</li>
          <li>Railway & Banking Jobs</li>
          <li>Defence & PSU Jobs</li>
          <li>Results & Hall Tickets</li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Stay Connected</h4>
        <ul>
          <li>${ICON.mail} support@sarkarinaukrihub.in</li>
          <li>${ICON.phone} Helpline: 1800-XXX-XXXX</li>
          <li>${ICON.pin} Hyderabad, Telangana</li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© ${new Date().getFullYear()} Sarkari Naukri Hub. All rights reserved.</p>
      <div class="footer-links"><span>Privacy Policy</span><span>·</span><span>Terms of Service</span><span>·</span><span>Disclaimer</span></div>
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

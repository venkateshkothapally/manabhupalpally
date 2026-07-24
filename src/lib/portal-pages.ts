// HTML builders for new pages: about, legal, bookmarks, history, quick-links, resources, support
import type { ContentData, SocialLinkData, LegalPageData } from "@/lib/content";
import { ICON } from "@/lib/portal-icons";

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function esc(s: unknown): string { return String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]); }

const ACCENTS = ["acc-primary", "acc-amber", "acc-emerald", "acc-rose", "acc-purple", "acc-cyan", "acc-orange", "acc-teal"];

// ---------- About page ----------
export function buildAbout(content: ContentData): string {
  const s = content.settings;
  const features = (s.aboutFeatures || "").split("|").filter(Boolean);
  const socials = (content.socialLinks || []).filter((sl) => sl.enabled && sl.url && sl.url !== "#");
  return `<div class="section-spacing">
    <section class="about-hero">
      <div class="about-hero-glow"></div>
      <div class="about-photo">${s.aboutPhoto ? `<img src="${esc(s.aboutPhoto)}" alt="${esc(s.aboutName || "")}" />` : esc((s.aboutName || "V").charAt(0))}</div>
      <h1 class="about-name">${esc(s.aboutName || "Venkat")}</h1>
      <p class="about-role">${esc(s.aboutRole || "Founder & Developer")}</p>
      <p class="about-bio">${esc(s.aboutBio || "")}</p>
      ${socials.length ? `<div class="about-social-row">${socials.map((sl) => `<a class="about-social" href="${esc(sl.url)}" target="_blank" rel="noopener noreferrer"><span class="as-icon">${esc(sl.icon)}</span>${esc(sl.label)}</a>`).join("")}</div>` : ""}
    </section>

    <section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-primary">👤</div><div><h2>About Me</h2><p>Get to know the person behind Venkat Insights</p></div></div></div>
      <div class="adm-panel"><div class="adm-panel-body" style="font-size:14px;line-height:1.7;color:var(--fg-soft)">${esc(s.aboutBio || "")}</div></div>
    </section>

    <section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-amber">🌐</div><div><h2>About This Website</h2><p>What Venkat Insights is all about</p></div></div></div>
      <div class="adm-panel"><div class="adm-panel-body" style="font-size:14px;line-height:1.7;color:var(--fg-soft)">Venkat Insights is a comprehensive portal that aggregates government job notifications, entrance exam details, government service links, news, e-papers, and useful tools — all in one place. With a powerful CMS, every piece of content is manageable from a centralized admin panel.</div></div>
    </section>

    <section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-emerald">🎯</div><div><h2>Website Mission</h2><p>Our purpose and goals</p></div></div></div>
      <div class="adm-panel"><div class="adm-panel-body" style="font-size:14px;line-height:1.7;color:var(--fg-soft)">${esc(s.aboutMission || "")}</div></div>
    </section>

    <section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-purple">✨</div><div><h2>Features of the Website</h2><p>What makes Venkat Insights powerful</p></div></div></div>
      <div class="about-features-grid">${features.map((f) => `<div class="about-feature-item"><div class="about-feature-check">✓</div><span class="about-feature-text">${esc(f)}</span></div>`).join("")}</div>
    </section>

    <section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-rose">💡</div><div><h2>Why This Website Was Created</h2><p>The story behind Venkat Insights</p></div></div></div>
      <div class="adm-panel"><div class="adm-panel-body" style="font-size:14px;line-height:1.7;color:var(--fg-soft)">${esc(s.aboutWhy || "")}</div></div>
    </section>

    <section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon acc-cyan">📞</div><div><h2>Contact Information</h2><p>Get in touch with us</p></div></div></div>
      <div class="about-contact-grid">
        <div class="about-contact-item"><div class="about-contact-icon">${ICON.mail}</div><div><div class="about-contact-label">Email</div><div class="about-contact-value">${esc(s.aboutEmail || s.contactEmail || "")}</div></div></div>
        <div class="about-contact-item"><div class="about-contact-icon">${ICON.phone}</div><div><div class="about-contact-label">Phone</div><div class="about-contact-value">${esc(s.aboutPhone || s.contactPhone || "")}</div></div></div>
        <div class="about-contact-item"><div class="about-contact-icon">${ICON.pin}</div><div><div class="about-contact-label">Location</div><div class="about-contact-value">${esc(s.aboutLocation || s.contactAddress || "")}</div></div></div>
      </div>
    </section>

    ${buildSupportSection(content)}
  </div>`;
}

// ---------- Support section (also used standalone) ----------
export function buildSupportSection(content: ContentData): string {
  const s = content.settings;
  return `<section class="support-section">
    <div class="support-inner">
      <h2 class="support-title">${esc(s.supportTitle || "Support Us")}</h2>
      <p class="support-message">${esc(s.supportMessage || "")}</p>
      ${s.supportQrImage ? `<div class="support-qr-wrap"><img class="support-qr" src="${esc(s.supportQrImage)}" alt="Support QR Code" /><div class="support-qr-label">${esc(s.supportQrLabel || "Scan to Pay")}</div>${s.supportUpiId ? `<div class="support-upi">UPI: ${esc(s.supportUpiId)}</div>` : ""}</div>` : ""}
      <div class="support-actions">
        ${s.supportBmcUrl && s.supportBmcUrl !== "#" ? `<a class="btn btn-primary" href="${esc(s.supportBmcUrl)}" target="_blank" rel="noopener noreferrer">☕ Buy Me a Coffee</a>` : ""}
      </div>
      <div class="support-thankyou">${esc(s.supportThankYou || "")}</div>
    </div>
  </section>`;
}

// ---------- Legal page ----------
export function buildLegalPage(page: LegalPageData): string {
  const contentHTML = esc(page.content).replace(/\n/g, "<br>");
  return `<div class="section-spacing">
    <div class="legal-content">
      <h1>${esc(page.icon)} ${esc(page.title)}</h1>
      <div class="legal-body">${contentHTML}</div>
    </div>
  </div>`;
}

// ---------- Bookmarks page ----------
export function buildBookmarks(bookmarks: any[]): string {
  return `<div class="section-spacing">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:20px">
      <div><h1 style="margin:0;font-size:22px;font-weight:800">🔖 My Bookmarks</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">${bookmarks.length} saved item${bookmarks.length !== 1 ? "s" : ""}</p></div>
    </div>
    <div class="adm-toolbar"><div class="adm-search"><span class="hs-icon">${ICON.search}</span><input id="bm-search" placeholder="Search bookmarks..." oninput="portal.filterBookmarks(this.value)" /></div></div>
    <div id="bm-list" class="bm-grid">
      ${bookmarks.length ? bookmarks.map((b) => bookmarkItemHTML(b)).join("") : `<div class="note-box">No bookmarks yet. Click the 🔖 icon on any card to save it here.</div>`}
    </div>
  </div>`;
}

function bookmarkItemHTML(b: any): string {
  return `<div class="bm-item" data-search="${esc((b.title + " " + (b.category || "")).toLowerCase())}">
    <div class="bm-icon">🔖</div>
    <div class="bm-body"><div class="bm-title">${esc(b.title)}</div><div class="bm-meta">${esc(b.category || "General")} · ${new Date(b.createdAt).toLocaleDateString("en-IN")}</div></div>
    <a class="bm-remove" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none" title="Open">↗</a>
    <button class="bm-remove" onclick="portal.removeBookmark('${esc(b.id)}')" title="Remove">✕</button>
  </div>`;
}

// ---------- History page ----------
export function buildHistory(history: any[]): string {
  return `<div class="section-spacing">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:20px">
      <div><h1 style="margin:0;font-size:22px;font-weight:800">📜 Browsing History</h1><p style="margin:4px 0 0;font-size:13px;color:var(--fg-soft)">${history.length} recent item${history.length !== 1 ? "s" : ""}</p></div>
      ${history.length ? `<button class="btn btn-outline btn-sm" onclick="portal.clearHistory()">Clear All</button>` : ""}
    </div>
    <div class="adm-toolbar"><div class="adm-search"><span class="hs-icon">${ICON.search}</span><input id="hist-search" placeholder="Search history..." oninput="portal.filterHistory(this.value)" /></div>
      <select class="adm-select" id="hist-filter" onchange="portal.filterHistory('')"><option value="">All Types</option><option value="page">Pages</option><option value="card">Cards</option><option value="article">Articles</option></select>
    </div>
    <div id="hist-list" class="bm-grid">
      ${history.length ? history.map((h) => historyItemHTML(h)).join("") : `<div class="note-box">No browsing history yet. Pages and cards you visit will appear here.</div>`}
    </div>
  </div>`;
}

function historyItemHTML(h: any): string {
  const icons: Record<string, string> = { page: "📄", card: "🗂️", article: "📰" };
  return `<div class="bm-item" data-search="${esc((h.title + " " + h.type).toLowerCase())}" data-type="${esc(h.type)}">
    <div class="bm-icon">${icons[h.type] || "📄"}</div>
    <div class="bm-body"><div class="bm-title">${esc(h.title)}</div><div class="bm-meta">${esc(h.type)} · ${new Date(h.createdAt).toLocaleString("en-IN")}</div></div>
    <a class="bm-remove" href="${esc(h.url)}" style="text-decoration:none" title="Open">↗</a>
  </div>`;
}

// ---------- Quick Links & Resources pages ----------
export function buildQuickLinks(content: ContentData): string {
  return `<div class="section-spacing">
    <div class="page-hero"><div class="page-hero-glow"></div><div class="page-hero-inner"><div class="page-hero-icon">🔗</div><div><h1>Quick Links</h1><p>Categorized links to government services, education, jobs, newspapers, and utilities — all in one place.</p></div></div></div>
    ${content.pages.filter((p) => !p.isHome).map((p, i) => {
      const totalCards = p.categories.reduce((s, c) => s + c.cards.length, 0);
      return `<section>
        <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon ${ACCENTS[i % ACCENTS.length]}">${esc(p.icon)}</div><div><h2>${esc(p.title)}</h2><p>${p.categories.length} categories · ${totalCards} links</p></div></div>
          <button class="sec-head-seeall" onclick="portal.go('${esc(p.slug)}')">Open Page ${ICON.chevron}</button></div>
        <div class="grid-cards grid-4">
          ${p.categories.flatMap((c) => c.cards.slice(0, 3)).slice(0, 8).map((card) => {
            const external = card.link !== "#" && card.link.startsWith("http");
            return `<a class="card" href="${esc(card.link)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}><div class="card-head"><h4>${esc(card.title)}</h4><span class="card-icon">${external ? ICON.external : ICON.chevron}</span></div>${card.subtitle || card.description ? `<p class="card-summary">${esc(card.subtitle || card.description)}</p>` : ""}</a>`;
          }).join("")}
        </div>
      </section>`;
    }).join("")}
  </div>`;
}

export function buildResources(content: ContentData): string {
  const cats: { label: string; icon: string; items: { title: string; url: string }[] }[] = [
    { label: "Government Services", icon: "🌐", items: [] },
    { label: "Education", icon: "🎓", items: [] },
    { label: "Jobs", icon: "💼", items: [] },
    { label: "Newspapers", icon: "📰", items: [] },
    { label: "Utilities", icon: "🔧", items: [] },
    { label: "Image Tools", icon: "🖼️", items: [] },
    { label: "AI Tools", icon: "🤖", items: [] },
    { label: "Downloads", icon: "📥", items: [] },
    { label: "Official Websites", icon: "🏛️", items: [] },
  ];
  // Populate from content
  for (const p of content.pages) {
    for (const c of p.categories) {
      for (const card of c.cards) {
        const item = { title: card.title, url: card.link };
        if (p.slug === "govt-services") cats[0].items.push(item);
        else if (p.slug === "education") cats[1].items.push(item);
        else if (p.slug === "jobs") cats[2].items.push(item);
        else if (p.slug === "news") cats[3].items.push(item);
        else if (p.slug === "tools") {
          if (c.slug === "image-tools") cats[5].items.push(item);
          else cats[4].items.push(item);
        }
        else if (p.slug === "ai-tools") cats[6].items.push(item);
      }
    }
  }
  // Official websites (govt links)
  const govtPage = content.pages.find((p) => p.slug === "govt-services");
  if (govtPage) cats[8].items = govtPage.categories.flatMap((c) => c.cards.filter((card) => card.link.startsWith("http")).slice(0, 2)).map((c) => ({ title: c.title, url: c.link }));

  return `<div class="section-spacing">
    <div class="page-hero"><div class="page-hero-glow"></div><div class="page-hero-inner"><div class="page-hero-icon">📚</div><div><h1>Resources</h1><p>Comprehensive categorized resource directory — every link on the website, organized by type.</p></div></div></div>
    ${cats.map((cat, i) => cat.items.length ? `<section>
      <div class="sec-head"><div class="sec-head-left"><div class="sec-head-icon ${ACCENTS[i % ACCENTS.length]}">${esc(cat.icon)}</div><div><h2>${esc(cat.label)}</h2><p>${cat.items.length} resources</p></div></div></div>
      <div class="grid-cards grid-4">
        ${cat.items.slice(0, 12).map((item) => {
          const external = item.url !== "#" && item.url.startsWith("http");
          return `<a class="card" href="${esc(item.url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}><div class="card-head"><h4>${esc(item.title)}</h4><span class="card-icon">${external ? ICON.external : ICON.chevron}</span></div></a>`;
        }).join("")}
      </div>
    </section>` : "").join("")}
  </div>`;
}

// ---------- Newspaper page (with logos) ----------
export function buildNewspaperPage(content: ContentData): string {
  const newspapers = content.newspapers || [];
  const categories = [...new Set(newspapers.map((n) => n.category))];
  return `<div class="section-spacing">
    <div class="page-hero"><div class="page-hero-glow"></div><div class="page-hero-inner"><div class="page-hero-icon">📰</div><div><h1>Newspapers & News</h1><p>Browse newspapers with logos, website links, and PDF editions. Logos are manageable from the Admin Panel.</p></div></div></div>
    <div class="tab-bar">
      <button class="tab-chip active" onclick="portal.filterNewspapers('all', this)">All Newspapers</button>
      ${categories.map((c) => `<button class="tab-chip" onclick="portal.filterNewspapers('${esc(c)}', this)">${esc(c.charAt(0).toUpperCase() + c.slice(1))}</button>`).join("")}
    </div>
    <div id="np-grid" class="grid-cards grid-4">
      ${newspapers.map((n) => npCardHTML(n)).join("")}
    </div>
  </div>`;
}

function npCardHTML(n: any): string {
  return `<div class="np-card" data-category="${esc(n.category)}">
    <div class="np-logo">${n.logoUrl ? `<img src="${esc(n.logoUrl)}" alt="${esc(n.name)}" />` : `<span class="np-logo-text">${esc(n.name.charAt(0))}</span>`}</div>
    <div class="np-body">
      <div class="np-name">${esc(n.name)}</div>
      ${n.description ? `<div class="np-desc">${esc(n.description)}</div>` : ""}
      <div class="bm-meta" style="margin-top:4px">${esc(n.language)} · ${esc(n.category)}</div>
      <div class="np-actions">
        <a class="np-action" href="${esc(n.websiteUrl)}" target="_blank" rel="noopener noreferrer">🌐 Website</a>
        ${n.pdfUrl ? `<a class="np-action" href="${esc(n.pdfUrl)}" target="_blank" rel="noopener noreferrer">📄 PDF</a>` : ""}
      </div>
    </div>
  </div>`;
}

// ---------- Auth login screen ----------
export function buildAuthScreen(settings: Record<string, string>): string {
  const siteName = settings.siteName || "Venkat Insights";
  const logoLetter = settings.logoLetter || "V";
  return `<div class="auth-overlay" id="auth-overlay">
    <div class="auth-card">
      <div class="auth-head">
        <div class="logo-mark">${esc(logoLetter)}</div>
        <h2>${esc(siteName)}</h2>
        <p>Admin Control Panel Login</p>
      </div>
      <div class="auth-body">
        <div class="auth-error" id="auth-error"></div>
        <form id="auth-form" onsubmit="return false">
          <div class="adm-field" style="margin-bottom:14px"><label>Username</label><input class="field-input" name="username" id="auth-username" required autocomplete="username" style="height:42px" /></div>
          <div class="adm-field" style="margin-bottom:14px"><label>Password</label><input class="field-input" name="password" id="auth-password" type="password" required autocomplete="current-password" style="height:42px" /></div>
          <div class="adm-check-row" style="margin-bottom:16px"><input type="checkbox" name="remember" id="auth-remember" /><label>Remember me on this device</label></div>
          <button class="btn btn-primary btn-block" id="auth-login-btn" style="height:42px">Login to Admin Panel</button>
        </form>
        <div class="auth-hint">Default credentials: <strong>admin</strong> / <strong>admin123</strong> (change in settings)</div>
        <div style="text-align:center;margin-top:12px"><button onclick="portal.closeAdmin()" style="font-size:13px;color:var(--fg-soft);text-decoration:underline">← Back to website</button></div>
      </div>
      <div class="auth-foot">Secure admin access · Session timeout: 24 hours</div>
    </div>
  </div>`;
}

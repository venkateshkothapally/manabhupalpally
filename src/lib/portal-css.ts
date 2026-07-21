// Complete vanilla CSS for the Venkat Insights portal + admin dashboard.
// Pure CSS — no framework, no Tailwind, no preprocessor.
export const PORTAL_CSS = `
:root {
  --bg: #f7faf8;
  --bg-elev: #ffffff;
  --bg-soft: #f0f4f1;
  --fg: #1a2b22;
  --fg-soft: #5a6b62;
  --muted: #8a9b92;
  --border: #e0e8e3;
  --border-soft: #ecf1ee;
  --primary: #0f766e;
  --primary-fg: #ffffff;
  --primary-soft: #e6f2f0;
  --accent: #d97706;
  --accent-soft: #fef3e2;
  --danger: #dc2626;
  --danger-soft: #fee2e2;
  --success: #16a34a;
  --success-soft: #dcfce7;
  --warning: #ca8a04;
  --warning-soft: #fef9c3;
  --purple: #7c3aed;
  --purple-soft: #f3e8fd;
  --shadow-sm: 0 1px 2px rgba(15, 118, 110, 0.05);
  --shadow-md: 0 4px 12px rgba(15, 118, 110, 0.08);
  --shadow-lg: 0 12px 32px rgba(15, 118, 110, 0.12);
  --radius: 12px;
  --radius-sm: 8px;
  --radius-lg: 18px;
  --maxw: 1200px;
  --header-h: 64px;
}

[data-theme="dark"] {
  --bg: #0f1815;
  --bg-elev: #18241f;
  --bg-soft: #1f2d27;
  --fg: #e8f0ec;
  --fg-soft: #a8b8b0;
  --muted: #6b7b73;
  --border: #2a3a33;
  --border-soft: #243029;
  --primary: #2dd4bf;
  --primary-fg: #0f1815;
  --primary-soft: #1a3a35;
  --accent: #f59e0b;
  --accent-soft: #3a2e15;
  --danger: #f87171;
  --danger-soft: #3a1f1f;
  --success: #4ade80;
  --success-soft: #1a3a25;
  --warning: #facc15;
  --warning-soft: #3a3415;
  --purple: #a78bfa;
  --purple-soft: #2a1f4a;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 12px 32px rgba(0, 0, 0, 0.5);
}

[data-font-size="small"] { font-size: 14px; }
[data-font-size="medium"] { font-size: 16px; }
[data-font-size="large"] { font-size: 18px; }

html { scroll-behavior: smooth; scroll-padding-top: 80px; }

#app-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  color: var(--fg);
}

* { box-sizing: border-box; }

a { color: inherit; text-decoration: none; }
button { font-family: inherit; cursor: pointer; border: none; background: none; }
input, select, textarea { font-family: inherit; }

/* ---------- Scrollbar ---------- */
.scroll-y { overflow-y: auto; }
.scroll-y::-webkit-scrollbar { width: 8px; height: 8px; }
.scroll-y::-webkit-scrollbar-track { background: transparent; }
.scroll-y::-webkit-scrollbar-thumb { background: var(--muted); border-radius: 999px; opacity: 0.4; }
.scroll-y::-webkit-scrollbar-thumb:hover { background: var(--primary); }

/* ---------- Header ---------- */
.portal-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: color-mix(in srgb, var(--bg-elev) 88%, transparent);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.header-inner {
  max-width: var(--maxw);
  margin: 0 auto;
  height: var(--header-h);
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo-btn { display: flex; align-items: center; gap: 8px; flex-shrink: 0; cursor: pointer; }
.logo-mark {
  width: 36px; height: 36px; border-radius: 9px;
  background: var(--primary); color: var(--primary-fg);
  display: flex; align-items: center; justify-content: center;
  font-size: 18px; font-weight: 800;
}
.logo-text { display: none; }
.logo-text .lt-title { font-size: 15px; font-weight: 800; line-height: 1.1; color: var(--fg); }
.logo-text .lt-sub { font-size: 10px; color: var(--fg-soft); line-height: 1.1; }
@media (min-width: 640px) { .logo-text { display: block; } }

.nav-pills { display: none; flex: 1; justify-content: center; }
@media (min-width: 1024px) { .nav-pills { display: flex; } }
.nav-pill-group {
  display: flex; align-items: center; gap: 2px;
  background: var(--bg-soft); border-radius: 999px; padding: 4px;
}
.nav-pill {
  padding: 6px 14px; border-radius: 999px;
  font-size: 13px; font-weight: 600; color: var(--fg-soft);
  transition: all 0.15s;
}
.nav-pill:hover { color: var(--fg); }
.nav-pill.active { background: var(--primary); color: var(--primary-fg); box-shadow: var(--shadow-sm); }

.header-search { display: flex; position: relative; flex: 1; max-width: 280px; min-width: 120px; }
.header-search input {
  width: 100%; height: 36px; padding: 0 12px 0 34px;
  border: 1px solid var(--border); border-radius: 999px;
  background: var(--bg-elev); color: var(--fg); font-size: 13px;
  outline: none; transition: border-color 0.15s;
}
.header-search input:focus { border-color: var(--primary); }
.header-search .hs-icon {
  position: absolute; left: 11px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: var(--fg-soft); pointer-events: none;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.header-search .hs-icon svg { width: 16px; height: 16px; display: block; }
.mobile-search .hs-icon svg { width: 16px; height: 16px; display: block; }

.header-actions { display: flex; align-items: center; gap: 6px; margin-left: auto; flex-shrink: 0; }
@media (min-width: 1024px) { .header-actions { margin-left: 0; } }

.icon-btn {
  width: 36px; height: 36px; border-radius: 9px;
  display: flex; align-items: center; justify-content: center;
  color: var(--fg-soft); transition: all 0.15s;
}
.icon-btn:hover { background: var(--bg-soft); color: var(--fg); }
.icon-btn svg { width: 18px; height: 18px; }
.icon-btn.hidden-sm { display: none; }
@media (min-width: 640px) { .icon-btn.hidden-sm { display: flex; } }

/* Dropdown */
.dropdown { position: relative; }
.dropdown-menu {
  position: absolute; right: 0; top: calc(100% + 6px);
  min-width: 180px; background: var(--bg-elev);
  border: 1px solid var(--border); border-radius: var(--radius-sm);
  box-shadow: var(--shadow-lg); padding: 6px; z-index: 200;
  display: none;
}
.dropdown-menu.open { display: block; }
.dropdown-label { padding: 6px 10px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); }
.dropdown-divider { height: 1px; background: var(--border); margin: 4px 0; }
.dropdown-item {
  display: block; width: 100%; text-align: left;
  padding: 7px 10px; border-radius: 6px;
  font-size: 13px; color: var(--fg-soft); transition: all 0.1s;
}
.dropdown-item:hover { background: var(--bg-soft); color: var(--fg); }
.dropdown-item.selected { background: var(--primary-soft); color: var(--primary); font-weight: 600; }

.mobile-menu-btn { display: flex; }
@media (min-width: 1024px) { .mobile-menu-btn { display: none; } }

/* Mobile nav */
.mobile-nav { display: none; border-bottom: 1px solid var(--border); background: var(--bg-elev); }
@media (max-width: 1023px) { .mobile-nav.open { display: block; } }
.mobile-nav-inner { max-width: var(--maxw); margin: 0 auto; padding: 12px 16px; display: flex; flex-direction: column; gap: 8px; }
.mobile-search { position: relative; }
.mobile-search input { width: 100%; height: 40px; padding: 0 12px 0 36px; border: 1px solid var(--border); border-radius: 9px; background: var(--bg); color: var(--fg); font-size: 14px; outline: none; }
.mobile-search .hs-icon { left: 11px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; position: absolute; display: flex; align-items: center; justify-content: center; flex-shrink: 0; pointer-events: none; color: var(--fg-soft); }
.mobile-nav-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
.mobile-nav-pill { padding: 10px 12px; border-radius: 8px; font-size: 14px; font-weight: 600; background: var(--bg-soft); color: var(--fg-soft); text-align: center; }
.mobile-nav-pill.active { background: var(--primary); color: var(--primary-fg); }

/* ---------- Main ---------- */
.portal-main { flex: 1; width: 100%; max-width: var(--maxw); margin: 0 auto; padding: 24px 16px; }
.portal-main > section { animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

.section-spacing > * + * { margin-top: 40px; }

/* ---------- Section header ---------- */
.sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.sec-head-left { display: flex; align-items: center; gap: 12px; }
.sec-head-icon { width: 36px; height: 36px; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: var(--primary-soft); color: var(--primary); font-size: 18px; flex-shrink: 0; }
.sec-head-icon svg { width: 20px; height: 20px; }
.sec-head h2 { margin: 0; font-size: 22px; font-weight: 800; color: var(--fg); }
@media (min-width: 640px) { .sec-head h2 { font-size: 24px; } }
.sec-head p { margin: 2px 0 0; font-size: 13px; color: var(--fg-soft); }
.sec-head-seeall { display: flex; align-items: center; gap: 2px; font-size: 13px; font-weight: 600; color: var(--primary); white-space: nowrap; }
.sec-head-seeall:hover { text-decoration: underline; }
.sec-head-seeall svg { width: 16px; height: 16px; }

/* ---------- Page header (hero banner) ---------- */
.page-hero { position: relative; overflow: hidden; border: 1px solid var(--border); border-radius: var(--radius-lg); background: linear-gradient(135deg, var(--primary-soft), var(--bg-elev)); padding: 24px; }
@media (min-width: 640px) { .page-hero { padding: 32px; } }
.page-hero-glow { position: absolute; right: -40px; top: -40px; width: 240px; height: 240px; border-radius: 999px; background: var(--primary); opacity: 0.08; filter: blur(60px); }
.page-hero-inner { position: relative; display: flex; align-items: flex-start; gap: 16px; }
.page-hero-icon { width: 56px; height: 56px; border-radius: 14px; background: var(--primary); color: var(--primary-fg); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.page-hero-icon svg { width: 28px; height: 28px; }
.page-hero h1 { margin: 0; font-size: 24px; font-weight: 800; color: var(--fg); }
@media (min-width: 640px) { .page-hero h1 { font-size: 30px; } }
.page-hero p { margin: 8px 0 0; font-size: 14px; color: var(--fg-soft); max-width: 640px; }
@media (min-width: 640px) { .page-hero p { font-size: 16px; } }

/* ---------- Home hero ---------- */
.home-hero { position: relative; overflow: hidden; border: 1px solid var(--border); border-radius: var(--radius-lg); background: linear-gradient(135deg, var(--primary-soft), color-mix(in srgb, var(--accent) 5%, var(--bg-elev)), var(--bg-elev)); padding: 32px 20px; text-align: center; }
@media (min-width: 640px) { .home-hero { padding: 48px; } }
.home-hero-glow1 { position: absolute; right: 0; top: 0; width: 260px; height: 260px; border-radius: 999px; background: var(--primary); opacity: 0.1; filter: blur(70px); }
.home-hero-glow2 { position: absolute; bottom: 0; left: 33%; width: 200px; height: 200px; border-radius: 999px; background: var(--accent); opacity: 0.08; filter: blur(60px); }
.home-hero-badge { position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 5px 14px; border: 1px solid var(--primary); border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--primary); background: color-mix(in srgb, var(--primary-soft) 50%, transparent); }
.home-hero-badge .pulse-dot { width: 7px; height: 7px; border-radius: 999px; background: var(--accent); animation: pulse 1.5s ease infinite; }
@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
.home-hero h1 { position: relative; margin: 16px auto 0; max-width: 800px; font-size: 28px; font-weight: 800; line-height: 1.15; color: var(--fg); }
@media (min-width: 640px) { .home-hero h1 { font-size: 44px; } }
@media (min-width: 1024px) { .home-hero h1 { font-size: 48px; } }
.gradient-text { background: linear-gradient(135deg, var(--primary), var(--accent)); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
.home-hero p { position: relative; margin: 16px auto 0; max-width: 640px; font-size: 14px; color: var(--fg-soft); }
@media (min-width: 640px) { .home-hero p { font-size: 16px; } }
.home-hero-actions { position: relative; margin-top: 24px; display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }

/* ---------- Buttons ---------- */
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 20px; border-radius: 9px; font-size: 14px; font-weight: 600; transition: all 0.15s; }
.btn svg { width: 16px; height: 16px; }
.btn-primary { background: var(--primary); color: var(--primary-fg); }
.btn-primary:hover { opacity: 0.9; }
.btn-outline { background: var(--bg-elev); color: var(--fg); border: 1px solid var(--border); }
.btn-outline:hover { background: var(--bg-soft); }
.btn-purple { background: var(--purple); color: #fff; }
.btn-purple:hover { opacity: 0.9; }
.btn-block { width: 100%; }
.btn-sm { padding: 6px 12px; font-size: 13px; }

/* ---------- Stats grid ---------- */
.stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
@media (min-width: 1024px) { .stats-grid { grid-template-columns: repeat(4, 1fr); } }
.stat-card { display: flex; align-items: center; gap: 12px; padding: 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); }
.stat-icon { width: 40px; height: 40px; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: var(--primary-soft); color: var(--primary); font-size: 20px; }
.stat-value { font-size: 20px; font-weight: 800; color: var(--fg); }
.stat-label { font-size: 12px; color: var(--fg-soft); }

/* ---------- Ticker ---------- */
.ticker { overflow: hidden; border: 1px solid color-mix(in srgb, var(--accent) 30%, var(--border)); border-radius: var(--radius); background: color-mix(in srgb, var(--accent-soft) 40%, var(--bg-elev)); }
.ticker-row { display: flex; align-items: stretch; }
.ticker-label { display: flex; align-items: center; gap: 6px; padding: 10px 16px; background: var(--accent); color: #fff; font-size: 13px; font-weight: 800; flex-shrink: 0; }
.ticker-label .pulse-dot { width: 7px; height: 7px; border-radius: 999px; background: #fff; animation: pulse 1.5s ease infinite; }
.ticker-track { position: relative; flex: 1; overflow: hidden; padding: 10px 0; }
.ticker-content { display: flex; width: max-content; gap: 32px; padding-left: 16px; animation: marquee 32s linear infinite; }
.ticker:hover .ticker-content { animation-play-state: paused; }
.ticker-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg); white-space: nowrap; }
.ticker-dot { width: 6px; height: 6px; border-radius: 999px; background: var(--accent); flex-shrink: 0; }
@keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }

/* ---------- Grids ---------- */
.grid-cards { display: grid; gap: 12px; }
.grid-2 { grid-template-columns: repeat(1, 1fr); }
.grid-3 { grid-template-columns: repeat(1, 1fr); }
.grid-4 { grid-template-columns: repeat(2, 1fr); }
.grid-6 { grid-template-columns: repeat(2, 1fr); }
@media (min-width: 640px) { .grid-3 { grid-template-columns: repeat(2, 1fr); } .grid-6 { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 768px) { .grid-4 { grid-template-columns: repeat(3, 1fr); } .grid-2 { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .grid-3 { grid-template-columns: repeat(3, 1fr); } .grid-4 { grid-template-columns: repeat(4, 1fr); } .grid-6 { grid-template-columns: repeat(6, 1fr); } }

/* ---------- Link card ---------- */
.card { display: block; padding: 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--bg-elev); transition: all 0.18s; }
.card:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-md); transform: translateY(-2px); }
.card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.card-head h4 { margin: 0; font-size: 14px; font-weight: 700; line-height: 1.25; color: var(--fg); }
.card-icon { flex-shrink: 0; color: var(--fg-soft); font-size: 13px; margin-top: 2px; }
.card-icon svg { width: 14px; height: 14px; }
.card-summary { margin: 4px 0 0; font-size: 12px; color: var(--fg-soft); line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.badge { display: inline-block; padding: 2px 7px; border-radius: 5px; font-size: 10px; font-weight: 700; }
.badge-soon { background: var(--warning-soft); color: var(--warning); }
.badge-cat { background: var(--primary-soft); color: var(--primary); margin-top: 8px; }

/* ---------- Category card (icon + title) ---------- */
.cat-card { display: flex; align-items: flex-start; gap: 12px; padding: 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); transition: all 0.18s; text-align: left; width: 100%; }
.cat-card:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-lg); transform: translateY(-2px); }
.cat-card-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
.cat-card-body { min-width: 0; flex: 1; }
.cat-card-body h3 { margin: 0; font-size: 15px; font-weight: 700; line-height: 1.2; color: var(--fg); }
.cat-card-body p { margin: 2px 0 0; font-size: 12px; color: var(--fg-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cat-card-count { display: inline-block; margin-top: 6px; font-size: 11px; font-weight: 600; color: var(--primary); }

/* Accent helpers */
.acc-primary { background: var(--primary-soft); color: var(--primary); }
.acc-amber { background: var(--accent-soft); color: var(--accent); }
.acc-emerald { background: var(--success-soft); color: var(--success); }
.acc-rose { background: var(--danger-soft); color: var(--danger); }
.acc-purple { background: var(--purple-soft); color: var(--purple); }
.acc-cyan { background: color-mix(in srgb, #06b6d4 15%, transparent); color: #0891b2; }
.acc-orange { background: color-mix(in srgb, #f97316 15%, transparent); color: #ea580c; }
.acc-teal { background: color-mix(in srgb, #14b8a6 15%, transparent); color: #0d9488; }
.acc-pink { background: color-mix(in srgb, #ec4899 15%, transparent); color: #db2777; }
.acc-indigo { background: color-mix(in srgb, #6366f1 15%, transparent); color: #4f46e5; }
.acc-lime { background: color-mix(in srgb, #84cc16 15%, transparent); color: #65a30d; }
.acc-sky { background: color-mix(in srgb, #0ea5e9 15%, transparent); color: #0284c7; }

/* ---------- Feature card ---------- */
.feature-card { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; padding: 20px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); transition: all 0.18s; text-align: left; width: 100%; }
.feature-card:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-lg); transform: translateY(-2px); }
.feature-icon { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 22px; }
.feature-card h3 { margin: 0; font-size: 16px; font-weight: 800; color: var(--fg); }
.feature-card p { margin: 4px 0 0; font-size: 13px; color: var(--fg-soft); }
.feature-count { margin-top: auto; display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 600; color: var(--primary); }

/* ---------- Tool preview tile ---------- */
.tool-tile { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); transition: all 0.18s; text-align: center; }
.tool-tile:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-lg); transform: translateY(-2px); }
.tool-tile-icon { width: 40px; height: 40px; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: var(--primary-soft); color: var(--primary); font-size: 20px; }
.tool-tile-label { font-size: 12px; font-weight: 600; color: var(--fg); }

/* ---------- AI highlight banner ---------- */
.ai-banner { border: 1px solid var(--border); border-radius: var(--radius-lg); background: linear-gradient(135deg, var(--purple-soft), var(--bg-elev)); padding: 24px; }
@media (min-width: 640px) { .ai-banner { padding: 32px; } }
.ai-banner-inner { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
@media (min-width: 640px) { .ai-banner-inner { flex-direction: row; align-items: center; justify-content: space-between; } }
.ai-banner-left { display: flex; align-items: flex-start; gap: 12px; }
.ai-banner-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: var(--purple-soft); color: var(--purple); font-size: 24px; flex-shrink: 0; }
.ai-banner h3 { margin: 0; font-size: 18px; font-weight: 800; color: var(--fg); }
.ai-banner p { margin: 4px 0 0; font-size: 13px; color: var(--fg-soft); }

/* ---------- Subscribe CTA ---------- */
.subscribe-cta { border: 1px solid color-mix(in srgb, var(--primary) 25%, var(--border)); border-radius: var(--radius-lg); background: var(--primary-soft); padding: 24px; }
@media (min-width: 640px) { .subscribe-cta { padding: 32px; } }
.subscribe-inner { max-width: 560px; margin: 0 auto; text-align: center; }
.subscribe-icon { width: 48px; height: 48px; border-radius: 999px; background: var(--primary); color: var(--primary-fg); display: flex; align-items: center; justify-content: center; font-size: 24px; margin: 0 auto 12px; }
.subscribe-cta h3 { margin: 0; font-size: 22px; font-weight: 800; color: var(--fg); }
.subscribe-cta p { margin: 8px 0 0; font-size: 14px; color: var(--fg-soft); }
.subscribe-form { margin-top: 20px; display: flex; flex-direction: column; gap: 8px; }
@media (min-width: 640px) { .subscribe-form { flex-direction: row; } }
.subscribe-form input { flex: 1; height: 44px; padding: 0 16px; border: 1px solid var(--border); border-radius: 9px; background: var(--bg-elev); color: var(--fg); font-size: 14px; outline: none; }
.subscribe-form input:focus { border-color: var(--primary); }
.subscribe-form button { height: 44px; padding: 0 24px; border-radius: 9px; background: var(--primary); color: var(--primary-fg); font-size: 14px; font-weight: 700; white-space: nowrap; }
.subscribe-form button:hover { opacity: 0.9; }
.subscribe-note { margin-top: 8px; font-size: 12px; color: var(--fg-soft); }

/* ---------- Tabs (jobs) ---------- */
.tab-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
.tab-chip { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-elev); font-size: 13px; font-weight: 600; color: var(--fg-soft); transition: all 0.15s; }
.tab-chip:hover { color: var(--fg); }
.tab-chip.active { background: var(--primary); color: var(--primary-fg); border-color: var(--primary); }
.tab-chip .tc-icon { font-size: 14px; }

/* ---------- Category block ---------- */
.cat-block { border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); padding: 20px; }
@media (min-width: 640px) { .cat-block { padding: 24px; } }
.cat-block-head { display: flex; align-items: center; gap: 12px; padding-bottom: 16px; border-bottom: 1px solid var(--border); margin-bottom: 16px; }
.cat-block-head .cbh-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: var(--primary-soft); color: var(--primary); font-size: 24px; }
.cat-block-head h3 { margin: 0; font-size: 18px; font-weight: 800; color: var(--fg); }
.cat-block-head p { margin: 2px 0 0; font-size: 13px; color: var(--fg-soft); }

/* ---------- Sidebar layout (education/govt) ---------- */
.sidebar-layout { display: grid; gap: 24px; }
@media (min-width: 1024px) { .sidebar-layout { grid-template-columns: 260px 1fr; } }
.sidebar { }
@media (min-width: 1024px) { .sidebar { position: sticky; top: 80px; } }
.sidebar-card { border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); padding: 12px; }
.sidebar-label { padding: 6px 8px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); }
.sidebar-list { display: flex; gap: 8px; overflow-x: auto; }
@media (min-width: 1024px) { .sidebar-list { flex-direction: column; overflow: visible; } }
.sidebar-item { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; color: var(--fg-soft); white-space: nowrap; transition: all 0.12s; }
@media (min-width: 1024px) { .sidebar-item { white-space: normal; text-align: left; width: 100%; } }
.sidebar-item:hover { background: var(--bg-soft); color: var(--fg); }
.sidebar-item.active { background: var(--primary); color: var(--primary-fg); }
.sidebar-item .si-icon { font-size: 16px; flex-shrink: 0; }

/* ---------- Emergency section ---------- */
.emergency-section { border: 1px solid color-mix(in srgb, var(--danger) 30%, var(--border)); border-radius: var(--radius); background: color-mix(in srgb, var(--danger-soft) 30%, var(--bg-elev)); padding: 20px; }
@media (min-width: 640px) { .emergency-section { padding: 24px; } }
.emergency-head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.emergency-head .eh-icon { width: 40px; height: 40px; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: var(--danger); color: #fff; font-size: 20px; }
.emergency-head h3 { margin: 0; font-size: 18px; font-weight: 800; color: var(--fg); }
.emergency-head p { margin: 2px 0 0; font-size: 13px; color: var(--fg-soft); }
.emergency-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
@media (min-width: 640px) { .emergency-grid { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 1024px) { .emergency-grid { grid-template-columns: repeat(6, 1fr); } }
.emergency-card { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 16px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--bg-elev); transition: all 0.15s; text-align: center; }
.emergency-card:hover { border-color: color-mix(in srgb, var(--danger) 40%, var(--border)); box-shadow: var(--shadow-md); }
.emergency-num { font-size: 22px; font-weight: 800; color: var(--danger); }
.emergency-label { font-size: 12px; font-weight: 600; color: var(--fg); }

/* ---------- News cards ---------- */
.news-card { display: flex; flex-direction: column; padding: 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); transition: all 0.18s; }
.news-card:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-lg); transform: translateY(-2px); }
.news-logo { height: 60px; border-radius: 9px; background: linear-gradient(135deg, var(--bg-soft), var(--border-soft)); display: flex; align-items: center; justify-content: center; margin-bottom: 12px; font-size: 24px; font-weight: 800; color: var(--muted); }
.news-card h3 { margin: 0; font-size: 15px; font-weight: 700; color: var(--fg); }
.news-card .nc-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; }
.news-card .nc-tag { margin: 4px 0 0; font-size: 12px; color: var(--fg-soft); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.news-badge { margin-top: 8px; display: inline-block; width: fit-content; padding: 2px 7px; border-radius: 5px; font-size: 10px; font-weight: 800; }

/* ---------- Tool group ---------- */
.tool-card { display: flex; align-items: flex-start; gap: 12px; padding: 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); transition: all 0.18s; text-align: left; width: 100%; }
.tool-card:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-lg); transform: translateY(-2px); }
.tool-card-icon { width: 40px; height: 40px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.tool-card-body { min-width: 0; flex: 1; }
.tool-card-body h3 { margin: 0; font-size: 14px; font-weight: 700; color: var(--fg); }
.tool-card-body p { margin: 2px 0 0; font-size: 12px; color: var(--fg-soft); }
.tool-card-body .tc-open { display: inline-block; margin-top: 6px; font-size: 11px; font-weight: 600; color: var(--primary); }

.settings-card { padding: 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); }
.settings-card h3 { margin: 0; font-size: 14px; font-weight: 700; color: var(--fg); }
.settings-card p { margin: 2px 0 0; font-size: 12px; color: var(--fg-soft); }
.settings-card .sc-hint { display: inline-block; margin-top: 8px; padding: 2px 8px; border-radius: 5px; font-size: 10px; font-weight: 600; background: var(--bg-soft); color: var(--muted); }

/* ---------- AI tool category card ---------- */
.ai-cat-card { padding: 20px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); transition: all 0.18s; }
.ai-cat-card:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-lg); transform: translateY(-2px); }
.ai-cat-head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.ai-cat-head .ach-icon { width: 40px; height: 40px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
.ai-cat-head h3 { margin: 0; font-size: 15px; font-weight: 800; color: var(--fg); }
.ai-cat-head p { margin: 2px 0 0; font-size: 12px; color: var(--fg-soft); }
.ai-tool-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.ai-tag { padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 500; }

/* ---------- Search results ---------- */
.search-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.search-head-left { display: flex; align-items: center; gap: 12px; }
.search-head-icon { width: 40px; height: 40px; border-radius: 9px; display: flex; align-items: center; justify-content: center; background: var(--primary-soft); color: var(--primary); }
.search-head h1 { margin: 0; font-size: 22px; font-weight: 800; color: var(--fg); }
.search-head p { margin: 2px 0 0; font-size: 13px; color: var(--fg-soft); }
.search-head p strong { color: var(--fg); }
.search-clear { padding: 8px 16px; border: 1px solid var(--border); border-radius: 9px; background: var(--bg-elev); font-size: 13px; font-weight: 600; color: var(--fg); }
.search-clear:hover { background: var(--bg-soft); }
.search-empty { padding: 40px 20px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); text-align: center; }
.search-empty .se-icon { width: 40px; height: 40px; margin: 0 auto 12px; color: var(--muted); }
.search-empty h3 { margin: 0; font-size: 16px; font-weight: 700; color: var(--fg); }
.search-empty p { margin: 4px 0 0; font-size: 13px; color: var(--fg-soft); }
.search-result-card { display: block; padding: 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--bg-elev); transition: all 0.15s; }
.search-result-card:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-md); }
.src-badge { display: inline-block; margin-bottom: 4px; padding: 2px 7px; border-radius: 5px; font-size: 10px; font-weight: 600; background: var(--primary-soft); color: var(--primary); }

/* ---------- Footer ---------- */
.portal-footer { margin-top: auto; border-top: 1px solid var(--border); background: var(--bg-elev); }
.footer-inner { max-width: var(--maxw); margin: 0 auto; padding: 40px 16px; display: grid; gap: 32px; grid-template-columns: 1fr; }
@media (min-width: 768px) { .footer-inner { grid-template-columns: 1fr 1fr; } }
@media (min-width: 1024px) { .footer-inner { grid-template-columns: 2fr 1fr 1fr 1fr; } }
.footer-brand { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.footer-desc { font-size: 13px; color: var(--fg-soft); line-height: 1.5; }
.footer-col h4 { margin: 0 0 12px; font-size: 13px; font-weight: 700; color: var(--fg); }
.footer-col ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
.footer-col li { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg-soft); }
.footer-col li svg { width: 14px; height: 14px; flex-shrink: 0; }
.footer-bottom { max-width: var(--maxw); margin: 0 auto; padding: 16px; border-top: 1px solid var(--border); display: flex; flex-direction: column; align-items: center; gap: 8px; font-size: 12px; color: var(--fg-soft); }
@media (min-width: 640px) { .footer-bottom { flex-direction: row; justify-content: space-between; } }
.footer-links { display: flex; gap: 12px; }
.footer-disclaimer { max-width: var(--maxw); margin: 0 auto; padding: 0 16px 16px; text-align: center; font-size: 11px; color: var(--muted); }

/* ---------- Modal ---------- */
.modal-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 16px; z-index: 1000; animation: fadeIn 0.2s ease; }
.modal { width: 100%; max-width: 480px; max-height: 90vh; overflow-y: auto; background: var(--bg-elev); border: 1px solid var(--border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }
.modal::-webkit-scrollbar { width: 8px; }
.modal::-webkit-scrollbar-thumb { background: var(--muted); border-radius: 999px; }
.modal-head { padding: 20px 20px 12px; border-bottom: 1px solid var(--border); position: relative; }
.modal-title { margin: 0; font-size: 18px; font-weight: 800; color: var(--fg); padding-right: 32px; }
.modal-desc { margin: 4px 0 0; font-size: 13px; color: var(--fg-soft); }
.modal-close { position: absolute; top: 16px; right: 16px; width: 30px; height: 30px; border-radius: 7px; display: flex; align-items: center; justify-content: center; color: var(--fg-soft); }
.modal-close:hover { background: var(--bg-soft); color: var(--fg); }
.modal-close svg { width: 18px; height: 18px; }
.modal-body { padding: 20px; }

/* ---------- Form fields ---------- */
.field { margin-bottom: 16px; }
.field-label { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 600; color: var(--fg); }
.field-input, .field-select, .field-textarea {
  width: 100%; height: 40px; padding: 0 12px;
  border: 1px solid var(--border); border-radius: 8px;
  background: var(--bg); color: var(--fg); font-size: 14px; outline: none;
  transition: border-color 0.15s;
}
.field-input:focus, .field-select:focus, .field-textarea:focus { border-color: var(--primary); }
.field-textarea { height: auto; padding: 10px 12px; resize: vertical; min-height: 100px; }
.field-row { display: flex; gap: 8px; }
.field-row .field-input { flex: 1; }

.tool-result { padding: 16px; border-radius: var(--radius-sm); background: var(--bg-soft); text-align: center; }
.tool-result-big { font-size: 28px; font-weight: 800; color: var(--primary); }
.tool-result-sub { margin-top: 4px; font-size: 13px; color: var(--fg-soft); }
.tool-result-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
.tool-result-row span:first-child { color: var(--fg-soft); }
.tool-result-row span:last-child { font-weight: 600; color: var(--fg); }

.stat-tile { padding: 12px; border-radius: var(--radius-sm); background: var(--bg-soft); text-align: center; }
.stat-tile-val { font-size: 22px; font-weight: 800; color: var(--primary); }
.stat-tile-label { font-size: 11px; color: var(--fg-soft); text-transform: capitalize; }

/* QR */
.qr-preview { display: flex; justify-content: center; padding: 16px; border-radius: var(--radius-sm); background: #fff; }
.qr-preview img { width: 192px; height: 192px; }

/* Switch */
.switch-row { display: flex; align-items: center; gap: 8px; }
.switch { position: relative; width: 40px; height: 22px; border-radius: 999px; background: var(--border); transition: background 0.15s; cursor: pointer; flex-shrink: 0; }
.switch.on { background: var(--primary); }
.switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 999px; background: #fff; transition: transform 0.15s; }
.switch.on::after { transform: translateX(18px); }

/* Range */
.range-input { width: 100%; accent-color: var(--primary); }

/* Strength bar */
.strength-bar { height: 8px; border-radius: 999px; background: var(--bg-soft); overflow: hidden; }
.strength-fill { height: 100%; border-radius: 999px; transition: all 0.2s; }

/* Toast */
.toast-container { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 2000; display: flex; flex-direction: column; gap: 8px; }
.toast { padding: 12px 20px; border-radius: 9px; background: var(--fg); color: var(--bg); font-size: 14px; font-weight: 600; box-shadow: var(--shadow-lg); animation: toastIn 0.2s ease; }
.toast.success { background: var(--success); color: #fff; }
.toast.error { background: var(--danger); color: #fff; }
@keyframes toastIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }

/* Misc */
[hidden] { display: none !important; }
.text-center { text-align: center; }
.mt-8 { margin-top: 8px; }
.mt-16 { margin-top: 16px; }
.flex-gap-8 { display: flex; gap: 8px; }
.note-box { padding: 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-soft); text-align: center; font-size: 13px; color: var(--fg-soft); }

/* ============ ADMIN DASHBOARD ============ */
.admin-root { min-height: 100vh; display: flex; flex-direction: column; background: var(--bg); color: var(--fg); }

.admin-topbar { position: sticky; top: 0; z-index: 100; background: color-mix(in srgb, var(--bg-elev) 92%, transparent); backdrop-filter: blur(12px); border-bottom: 1px solid var(--border); }
.admin-topbar-inner { max-width: 1400px; margin: 0 auto; height: var(--header-h); padding: 0 16px; display: flex; align-items: center; gap: 12px; }
.admin-brand { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.admin-brand .logo-mark { background: var(--purple); }
.admin-brand-text { font-size: 15px; font-weight: 800; color: var(--fg); }
.admin-brand-sub { font-size: 10px; color: var(--purple); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
.admin-topbar-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; }

.admin-body { flex: 1; display: flex; max-width: 1400px; margin: 0 auto; width: 100%; }

.admin-sidebar { width: 220px; flex-shrink: 0; border-right: 1px solid var(--border); padding: 16px 12px; position: sticky; top: var(--header-h); height: calc(100vh - var(--header-h)); overflow-y: auto; }
.admin-sidebar-group { margin-bottom: 20px; }
.admin-sidebar-label { padding: 4px 10px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); }
.admin-side-link { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px 10px; border-radius: 7px; font-size: 13px; font-weight: 600; color: var(--fg-soft); transition: all 0.12s; text-align: left; }
.admin-side-link:hover { background: var(--bg-soft); color: var(--fg); }
.admin-side-link.active { background: var(--purple-soft); color: var(--purple); }
.admin-side-link .asl-icon { font-size: 16px; width: 18px; text-align: center; }

.admin-content { flex: 1; padding: 24px 20px; min-width: 0; }
@media (max-width: 900px) { .admin-sidebar { display: none; } .admin-body { flex-direction: column; } }

/* Admin stat cards */
.adm-stat-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 24px; }
@media (min-width: 768px) { .adm-stat-grid { grid-template-columns: repeat(4, 1fr); } }
.adm-stat { padding: 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); }
.adm-stat-icon { width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 18px; margin-bottom: 10px; }
.adm-stat-val { font-size: 24px; font-weight: 800; color: var(--fg); }
.adm-stat-lbl { font-size: 12px; color: var(--fg-soft); }

/* Admin panels */
.adm-panel { border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); margin-bottom: 20px; }
.adm-panel-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px; border-bottom: 1px solid var(--border); flex-wrap: wrap; }
.adm-panel-head h3 { margin: 0; font-size: 16px; font-weight: 800; color: var(--fg); }
.adm-panel-head p { margin: 2px 0 0; font-size: 12px; color: var(--fg-soft); }
.adm-panel-body { padding: 20px; }
.adm-panel-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

/* Admin toolbar */
.adm-toolbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; }
.adm-search { position: relative; flex: 1; min-width: 200px; }
.adm-search input { width: 100%; height: 38px; padding: 0 12px 0 34px; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-elev); color: var(--fg); font-size: 13px; outline: none; }
.adm-search input:focus { border-color: var(--purple); }
.adm-search .hs-icon { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; color: var(--fg-soft); }
.adm-select { height: 38px; padding: 0 10px; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-elev); color: var(--fg); font-size: 13px; outline: none; }

/* Admin table */
.adm-table-wrap { overflow-x: auto; }
.adm-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.adm-table th { text-align: left; padding: 10px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); border-bottom: 1px solid var(--border); white-space: nowrap; }
.adm-table td { padding: 10px 12px; border-bottom: 1px solid var(--border-soft); color: var(--fg); vertical-align: middle; }
.adm-table tr:hover td { background: var(--bg-soft); }
.adm-table .cell-title { font-weight: 700; }
.adm-table .cell-sub { font-size: 11px; color: var(--fg-soft); }
.adm-checkbox { width: 18px; height: 18px; accent-color: var(--purple); cursor: pointer; }
.adm-row-actions { display: flex; gap: 4px; }
.adm-row-btn { width: 30px; height: 30px; border-radius: 6px; display: flex; align-items: center; justify-content: center; color: var(--fg-soft); transition: all 0.12s; }
.adm-row-btn:hover { background: var(--bg-soft); color: var(--fg); }
.adm-row-btn.danger:hover { background: var(--danger-soft); color: var(--danger); }
.adm-row-btn svg { width: 15px; height: 15px; }

/* Status pills */
.pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; }
.pill-on { background: var(--success-soft); color: var(--success); }
.pill-off { background: var(--bg-soft); color: var(--muted); }
.pill-archived { background: var(--danger-soft); color: var(--danger); }
.pill-featured { background: var(--accent-soft); color: var(--accent); }

/* Toggle switch (admin) */
.adm-toggle { position: relative; width: 38px; height: 20px; border-radius: 999px; background: var(--border); transition: background 0.15s; cursor: pointer; flex-shrink: 0; display: inline-block; }
.adm-toggle.on { background: var(--success); }
.adm-toggle::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 999px; background: #fff; transition: transform 0.15s; }
.adm-toggle.on::after { transform: translateX(18px); }

/* Admin forms */
.adm-form-grid { display: grid; grid-template-columns: 1fr; gap: 14px; }
@media (min-width: 640px) { .adm-form-grid { grid-template-columns: 1fr 1fr; } }
.adm-form-full { grid-column: 1 / -1; }
.adm-field { display: flex; flex-direction: column; gap: 5px; }
.adm-field label { font-size: 12px; font-weight: 600; color: var(--fg); }
.adm-field input, .adm-field select, .adm-field textarea { width: 100%; height: 38px; padding: 0 10px; border: 1px solid var(--border); border-radius: 7px; background: var(--bg); color: var(--fg); font-size: 13px; outline: none; }
.adm-field input:focus, .adm-field select:focus, .adm-field textarea:focus { border-color: var(--purple); }
.adm-field textarea { height: auto; min-height: 70px; padding: 8px 10px; resize: vertical; }
.adm-check-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--fg); }
.adm-check-row input { width: 16px; height: 16px; accent-color: var(--purple); }

/* Admin badges row */
.adm-badge-list { display: flex; flex-wrap: wrap; gap: 6px; }
.adm-badge-chip { padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; border: 1px solid var(--border); background: var(--bg); color: var(--fg-soft); cursor: pointer; }
.adm-badge-chip.on { background: var(--purple-soft); color: var(--purple); border-color: var(--purple); }

/* Drawer (edit panel) */
.adm-drawer { position: fixed; inset: 0; z-index: 500; display: none; }
.adm-drawer.open { display: block; }
.adm-drawer-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); }
.adm-drawer-panel { position: absolute; right: 0; top: 0; height: 100vh; width: 100%; max-width: 480px; background: var(--bg-elev); box-shadow: var(--shadow-lg); display: flex; flex-direction: column; }
.adm-drawer-head { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
.adm-drawer-head h3 { margin: 0; font-size: 16px; font-weight: 800; }
.adm-drawer-body { flex: 1; overflow-y: auto; padding: 20px; }
.adm-drawer-foot { padding: 14px 20px; border-top: 1px solid var(--border); display: flex; gap: 8px; }

/* Bulk bar */
.adm-bulk-bar { display: none; align-items: center; gap: 10px; padding: 10px 16px; background: var(--purple-soft); border-radius: 8px; margin-bottom: 12px; font-size: 13px; }
.adm-bulk-bar.show { display: flex; }

/* Activity / recent list */
.adm-list { list-style: none; padding: 0; margin: 0; }
.adm-list li { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--border-soft); font-size: 13px; }
.adm-list li:last-child { border-bottom: none; }
.adm-list-icon { width: 32px; height: 32px; border-radius: 7px; display: flex; align-items: center; justify-content: center; background: var(--bg-soft); font-size: 15px; flex-shrink: 0; }
.adm-list-title { font-weight: 600; color: var(--fg); }
.adm-list-meta { font-size: 11px; color: var(--fg-soft); }

/* Settings grid */
.adm-settings-grid { display: grid; grid-template-columns: 1fr; gap: 14px; }
@media (min-width: 640px) { .adm-settings-grid { grid-template-columns: 1fr 1fr; } }

/* Live preview badge */
.adm-preview-badge { position: fixed; bottom: 16px; right: 16px; padding: 8px 14px; border-radius: 999px; background: var(--purple); color: #fff; font-size: 12px; font-weight: 700; box-shadow: var(--shadow-lg); z-index: 400; display: flex; align-items: center; gap: 6px; }

/* ============ ARTICLES & GALLERY ============ */
.article-section { margin-top: 32px; }
.article-section .sec-head { margin-bottom: 16px; }
.article-grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
@media (min-width: 640px) { .article-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .article-grid { grid-template-columns: repeat(3, 1fr); } }

.article-card { display: flex; flex-direction: column; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); overflow: hidden; transition: all 0.2s; cursor: pointer; }
.article-card:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-lg); transform: translateY(-3px); }
.article-card-img { width: 100%; height: 180px; object-fit: cover; background: var(--bg-soft); }
.article-card-body { padding: 14px; flex: 1; display: flex; flex-direction: column; }
.article-card-cat { display: inline-block; width: fit-content; padding: 2px 8px; border-radius: 5px; font-size: 10px; font-weight: 700; background: var(--primary-soft); color: var(--primary); margin-bottom: 6px; }
.article-card-title { font-size: 15px; font-weight: 800; line-height: 1.25; color: var(--fg); margin: 0 0 6px; }
.article-card-desc { font-size: 12px; color: var(--fg-soft); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; flex: 1; }
.article-card-meta { display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 11px; color: var(--muted); }
.article-card-featured { position: relative; }
.article-card-featured .featured-flag { position: absolute; top: 10px; left: 10px; padding: 3px 10px; border-radius: 999px; background: var(--accent); color: #fff; font-size: 10px; font-weight: 800; z-index: 2; }
.article-card-img-count { position: absolute; top: 10px; right: 10px; padding: 3px 8px; border-radius: 999px; background: rgba(0,0,0,0.7); color: #fff; font-size: 11px; font-weight: 700; z-index: 2; display: flex; align-items: center; gap: 4px; }

/* Article detail view */
.article-detail { max-width: 800px; margin: 0 auto; }
.article-detail-back { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 16px; padding: 6px 14px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg-elev); font-size: 13px; font-weight: 600; color: var(--fg); cursor: pointer; }
.article-detail-back:hover { background: var(--bg-soft); }
.article-detail h1 { font-size: 26px; font-weight: 800; line-height: 1.2; color: var(--fg); margin: 0 0 10px; }
@media (min-width: 640px) { .article-detail h1 { font-size: 32px; } }
.article-detail-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 20px; font-size: 13px; color: var(--fg-soft); }
.article-detail-meta .pill { font-size: 10px; }
.article-detail-featured { width: 100%; max-height: 400px; object-fit: cover; border-radius: var(--radius); margin-bottom: 20px; }
.article-detail-content { font-size: 15px; line-height: 1.7; color: var(--fg); white-space: pre-wrap; }
.article-detail-content strong { font-weight: 700; }
.article-detail-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 24px; }
.article-detail-tag { padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 500; background: var(--bg-soft); color: var(--fg-soft); }

/* Gallery */
.gallery-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 28px 0 14px; flex-wrap: wrap; }
.gallery-head h3 { margin: 0; font-size: 18px; font-weight: 800; color: var(--fg); }
.gallery-controls { display: flex; gap: 6px; }
.gallery-ctrl-btn { width: 34px; height: 34px; border-radius: 7px; border: 1px solid var(--border); background: var(--bg-elev); display: flex; align-items: center; justify-content: center; color: var(--fg-soft); cursor: pointer; transition: all 0.12s; }
.gallery-ctrl-btn:hover { background: var(--primary-soft); color: var(--primary); border-color: var(--primary); }
.gallery-ctrl-btn svg { width: 16px; height: 16px; }

.gallery-carousel { position: relative; overflow: hidden; border-radius: var(--radius); }
.gallery-track { display: flex; transition: transform 0.35s ease; }
.gallery-slide { min-width: 100%; position: relative; }
.gallery-slide img { width: 100%; height: 400px; object-fit: cover; display: block; background: var(--bg-soft); }
@media (max-width: 640px) { .gallery-slide img { height: 260px; } }
.gallery-caption { position: absolute; bottom: 0; left: 0; right: 0; padding: 12px 16px; background: linear-gradient(transparent, rgba(0,0,0,0.75)); color: #fff; font-size: 13px; font-weight: 500; }
.gallery-dots { display: flex; justify-content: center; gap: 6px; margin-top: 12px; }
.gallery-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--border); cursor: pointer; transition: all 0.15s; }
.gallery-dot.active { background: var(--primary); width: 24px; }

.gallery-thumbs { display: flex; gap: 8px; overflow-x: auto; padding: 4px 0; margin-top: 10px; }
.gallery-thumbs::-webkit-scrollbar { height: 6px; }
.gallery-thumbs::-webkit-scrollbar-thumb { background: var(--muted); border-radius: 999px; }
.gallery-thumb { min-width: 72px; width: 72px; height: 54px; border-radius: 6px; object-fit: cover; cursor: pointer; opacity: 0.6; transition: all 0.15s; border: 2px solid transparent; }
.gallery-thumb:hover, .gallery-thumb.active { opacity: 1; border-color: var(--primary); }

/* Lightbox */
.lightbox { position: fixed; inset: 0; z-index: 2000; background: rgba(0,0,0,0.92); display: none; align-items: center; justify-content: center; flex-direction: column; }
.lightbox.open { display: flex; }
.lightbox-img { max-width: 90vw; max-height: 80vh; object-fit: contain; border-radius: 8px; }
.lightbox-close { position: absolute; top: 16px; right: 20px; width: 40px; height: 40px; border-radius: 8px; background: rgba(255,255,255,0.1); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 24px; }
.lightbox-close:hover { background: rgba(255,255,255,0.2); }
.lightbox-nav { position: absolute; top: 50%; transform: translateY(-50%); width: 48px; height: 48px; border-radius: 999px; background: rgba(255,255,255,0.1); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.lightbox-nav:hover { background: rgba(255,255,255,0.2); }
.lightbox-prev { left: 20px; }
.lightbox-next { right: 20px; }
.lightbox-caption { margin-top: 16px; color: #fff; font-size: 14px; text-align: center; max-width: 600px; padding: 0 20px; }
.lightbox-counter { position: absolute; top: 20px; left: 50%; transform: translateX(-50%); color: rgba(255,255,255,0.7); font-size: 13px; font-weight: 600; }

/* Admin article form additions */
.adm-img-list { display: flex; flex-direction: column; gap: 8px; }
.adm-img-row { display: flex; gap: 8px; align-items: center; padding: 8px; border: 1px solid var(--border); border-radius: 7px; background: var(--bg); }
.adm-img-row img { width: 50px; height: 50px; object-fit: cover; border-radius: 5px; flex-shrink: 0; }
.adm-img-row input { flex: 1; height: 32px; padding: 0 8px; border: 1px solid var(--border); border-radius: 5px; background: var(--bg-elev); color: var(--fg); font-size: 12px; }
.adm-img-row button { width: 32px; height: 32px; border-radius: 5px; border: 1px solid var(--border); background: var(--bg-elev); color: var(--danger); cursor: pointer; flex-shrink: 0; }
.adm-upload-row { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
.adm-upload-row input[type=file] { flex: 1; font-size: 12px; }
.adm-upload-status { font-size: 11px; color: var(--fg-soft); }

/* ============ ABOUT PAGE ============ */
.about-hero { position: relative; overflow: hidden; border: 1px solid var(--border); border-radius: var(--radius-lg); background: linear-gradient(135deg, var(--primary-soft), var(--bg-elev)); padding: 32px; text-align: center; }
.about-hero-glow { position: absolute; right: -40px; top: -40px; width: 240px; height: 240px; border-radius: 999px; background: var(--primary); opacity: 0.08; filter: blur(60px); }
.about-photo { width: 120px; height: 120px; border-radius: 999px; margin: 0 auto 16px; background: var(--bg-soft); border: 4px solid var(--bg-elev); box-shadow: var(--shadow-lg); display: flex; align-items: center; justify-content: center; font-size: 48px; overflow: hidden; position: relative; }
.about-photo img { width: 100%; height: 100%; object-fit: cover; }
.about-name { position: relative; font-size: 28px; font-weight: 800; color: var(--fg); margin: 0; }
.about-role { position: relative; font-size: 15px; color: var(--primary); font-weight: 600; margin: 4px 0 0; }
.about-bio { position: relative; max-width: 600px; margin: 12px auto 0; font-size: 14px; color: var(--fg-soft); line-height: 1.6; }
.about-social-row { position: relative; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 20px; }
.about-social { display: flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-elev); font-size: 13px; font-weight: 600; color: var(--fg-soft); transition: all 0.15s; }
.about-social:hover { border-color: var(--primary); color: var(--primary); transform: translateY(-2px); }
.about-social .as-icon { font-size: 16px; }
.about-contact-grid { display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 20px; }
@media (min-width: 640px) { .about-contact-grid { grid-template-columns: repeat(3, 1fr); } }
.about-contact-item { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); }
.about-contact-icon { width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; background: var(--primary-soft); color: var(--primary); font-size: 18px; flex-shrink: 0; }
.about-contact-label { font-size: 11px; color: var(--fg-soft); text-transform: uppercase; letter-spacing: 0.04em; }
.about-contact-value { font-size: 13px; font-weight: 600; color: var(--fg); word-break: break-all; }
.about-features-grid { display: grid; grid-template-columns: 1fr; gap: 10px; }
@media (min-width: 640px) { .about-features-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .about-features-grid { grid-template-columns: repeat(3, 1fr); } }
.about-feature-item { display: flex; align-items: center; gap: 10px; padding: 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--bg-elev); }
.about-feature-check { width: 24px; height: 24px; border-radius: 999px; background: var(--success-soft); color: var(--success); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
.about-feature-text { font-size: 13px; font-weight: 500; color: var(--fg); }

/* ============ SUPPORT SECTION ============ */
.support-section { border: 1px solid var(--border); border-radius: var(--radius-lg); background: linear-gradient(135deg, var(--accent-soft), var(--bg-elev)); padding: 28px; }
.support-inner { max-width: 600px; margin: 0 auto; text-align: center; }
.support-title { font-size: 22px; font-weight: 800; color: var(--fg); margin: 0; }
.support-message { margin: 10px 0 0; font-size: 14px; color: var(--fg-soft); line-height: 1.6; }
.support-qr-wrap { margin: 20px auto; width: fit-content; }
.support-qr { width: 200px; height: 200px; border-radius: var(--radius); background: #fff; padding: 10px; box-shadow: var(--shadow-md); }
.support-qr-label { margin-top: 8px; font-size: 13px; font-weight: 600; color: var(--fg); }
.support-upi { margin-top: 4px; font-size: 12px; color: var(--fg-soft); font-family: monospace; }
.support-actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 16px; }
.support-thankyou { margin-top: 20px; padding: 14px; border-radius: var(--radius); background: var(--success-soft); color: var(--success); font-size: 13px; font-weight: 600; }

/* ============ AUTH / LOGIN ============ */
.auth-overlay { position: fixed; inset: 0; z-index: 1000; background: var(--bg); display: flex; align-items: center; justify-content: center; padding: 16px; }
.auth-card { width: 100%; max-width: 400px; border: 1px solid var(--border); border-radius: var(--radius-lg); background: var(--bg-elev); box-shadow: var(--shadow-lg); overflow: hidden; }
.auth-head { padding: 28px 24px 16px; text-align: center; border-bottom: 1px solid var(--border); }
.auth-head .logo-mark { width: 48px; height: 48px; margin: 0 auto 12px; font-size: 24px; }
.auth-head h2 { margin: 0; font-size: 20px; font-weight: 800; color: var(--fg); }
.auth-head p { margin: 4px 0 0; font-size: 13px; color: var(--fg-soft); }
.auth-body { padding: 24px; }
.auth-error { padding: 10px 14px; border-radius: 8px; background: var(--danger-soft); color: var(--danger); font-size: 13px; margin-bottom: 16px; display: none; }
.auth-error.show { display: block; }
.auth-foot { padding: 16px 24px; border-top: 1px solid var(--border); text-align: center; font-size: 12px; color: var(--fg-soft); }
.auth-hint { margin-top: 12px; padding: 10px; border-radius: 8px; background: var(--bg-soft); font-size: 12px; color: var(--fg-soft); text-align: center; }

/* ============ FLOATING DATETIME ============ */
.floating-datetime { position: fixed; z-index: 90; padding: 8px 14px; border-radius: 999px; background: color-mix(in srgb, var(--bg-elev) 92%, transparent); backdrop-filter: blur(10px); border: 1px solid var(--border); box-shadow: var(--shadow-md); font-size: 12px; font-weight: 600; color: var(--fg); display: flex; align-items: center; gap: 8px; pointer-events: none; }
.floating-datetime .fd-time { color: var(--primary); }
.floating-datetime.bottom-right { bottom: 16px; right: 16px; }
.floating-datetime.bottom-left { bottom: 16px; left: 16px; }
.floating-datetime.top-right { top: 76px; right: 16px; }
.floating-datetime.top-left { top: 76px; left: 16px; }
@media (max-width: 640px) { .floating-datetime { font-size: 11px; padding: 6px 10px; } .floating-datetime .fd-date { display: none; } }

/* ============ LEGAL PAGE ============ */
.legal-content { max-width: 800px; margin: 0 auto; }
.legal-content h1 { font-size: 28px; font-weight: 800; color: var(--fg); margin: 0 0 16px; }
.legal-content .legal-body { font-size: 14px; line-height: 1.8; color: var(--fg); white-space: pre-wrap; }

/* ============ BOOKMARKS / HISTORY ============ */
.bm-grid { display: grid; grid-template-columns: 1fr; gap: 10px; }
@media (min-width: 640px) { .bm-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .bm-grid { grid-template-columns: repeat(3, 1fr); } }
.bm-item { display: flex; align-items: flex-start; gap: 10px; padding: 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--bg-elev); transition: all 0.15s; }
.bm-item:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-md); }
.bm-icon { width: 32px; height: 32px; border-radius: 7px; display: flex; align-items: center; justify-content: center; background: var(--bg-soft); font-size: 15px; flex-shrink: 0; }
.bm-body { min-width: 0; flex: 1; }
.bm-title { font-size: 14px; font-weight: 700; color: var(--fg); }
.bm-meta { font-size: 11px; color: var(--fg-soft); margin-top: 2px; }
.bm-remove { width: 28px; height: 28px; border-radius: 6px; color: var(--danger); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.bm-remove:hover { background: var(--danger-soft); }

/* ============ NEWSPAPER CARDS ============ */
.np-card { display: flex; flex-direction: column; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); overflow: hidden; transition: all 0.2s; }
.np-card:hover { border-color: color-mix(in srgb, var(--primary) 40%, var(--border)); box-shadow: var(--shadow-lg); transform: translateY(-3px); }
.np-logo { height: 80px; background: linear-gradient(135deg, var(--bg-soft), var(--border-soft)); display: flex; align-items: center; justify-content: center; }
.np-logo img { max-height: 60px; max-width: 80%; object-fit: contain; }
.np-logo-text { font-size: 28px; font-weight: 800; color: var(--muted); }
.np-body { padding: 12px; flex: 1; display: flex; flex-direction: column; }
.np-name { font-size: 15px; font-weight: 700; color: var(--fg); }
.np-desc { font-size: 12px; color: var(--fg-soft); margin-top: 2px; }
.np-actions { display: flex; gap: 6px; margin-top: 10px; }
.np-action { flex: 1; padding: 6px 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg-elev); font-size: 11px; font-weight: 600; color: var(--fg-soft); text-align: center; transition: all 0.12s; }
.np-action:hover { border-color: var(--primary); color: var(--primary); }

/* Search bar fix */
.header-search { min-width: 0; }
.header-search input { min-width: 0; }

/* In-page search bar */
.inpage-search { position: relative; max-width: 480px; margin: 0 auto 24px; }
.inpage-search input { width: 100%; height: 42px; padding: 0 16px 0 40px; border: 1px solid var(--border); border-radius: 999px; background: var(--bg-elev); color: var(--fg); font-size: 14px; outline: none; transition: border-color 0.15s; box-shadow: var(--shadow-sm); }
.inpage-search input:focus { border-color: var(--primary); }
.inpage-search .ips-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; color: var(--fg-soft); pointer-events: none; }
.inpage-search .ips-clear { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); width: 24px; height: 24px; border-radius: 999px; display: none; align-items: center; justify-content: center; color: var(--fg-soft); cursor: pointer; font-size: 14px; }
.inpage-search .ips-clear:hover { background: var(--bg-soft); color: var(--fg); }
.inpage-search .ips-clear.show { display: flex; }
.inpage-search .ips-count { position: absolute; right: 44px; top: 50%; transform: translateY(-50%); font-size: 12px; color: var(--muted); display: none; }
.inpage-search .ips-count.show { display: block; }
.inpage-no-results { text-align: center; padding: 40px 20px; color: var(--fg-soft); font-size: 14px; }

/* Latest Updates cards */
.latest-updates-section { margin-bottom: 8px; }
.update-card { display: flex; align-items: flex-start; gap: 12px; padding: 14px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-elev); transition: all 0.18s; text-decoration: none; color: inherit; }
.update-card:hover { border-color: color-mix(in srgb, var(--accent) 50%, var(--border)); box-shadow: var(--shadow-md); transform: translateY(-2px); }
.update-card-icon { width: 40px; height: 40px; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.update-card-body { min-width: 0; flex: 1; }
.update-card-body h4 { margin: 0; font-size: 14px; font-weight: 700; line-height: 1.25; color: var(--fg); }
.update-card-body p { margin: 4px 0 0; font-size: 12px; color: var(--fg-soft); line-height: 1.35; }
.update-badge { display: inline-block; padding: 2px 8px; border-radius: 5px; font-size: 10px; font-weight: 800; margin-bottom: 6px; }
.update-btn { display: inline-block; margin-top: 8px; font-size: 12px; font-weight: 700; color: var(--accent); }

/* AI Chatbot widget */
.chatbot-fab { position: fixed; bottom: 20px; right: 20px; width: 56px; height: 56px; border-radius: 999px; background: var(--primary); color: var(--primary-fg); display: flex; align-items: center; justify-content: center; font-size: 24px; cursor: pointer; box-shadow: var(--shadow-lg); z-index: 95; transition: transform 0.2s; border: none; }
.chatbot-fab:hover { transform: scale(1.1); }
.chatbot-panel { position: fixed; bottom: 90px; right: 20px; width: 360px; max-width: calc(100vw - 40px); height: 480px; max-height: 70vh; background: var(--bg-elev); border: 1px solid var(--border); border-radius: 16px; box-shadow: var(--shadow-lg); z-index: 96; display: none; flex-direction: column; overflow: hidden; }
.chatbot-panel.open { display: flex; }
.chatbot-head { padding: 14px 16px; background: var(--primary); color: var(--primary-fg); display: flex; align-items: center; justify-content: space-between; }
.chatbot-head h4 { margin: 0; font-size: 15px; font-weight: 700; }
.chatbot-head p { margin: 2px 0 0; font-size: 11px; opacity: 0.8; }
.chatbot-close { background: none; border: none; color: var(--primary-fg); font-size: 20px; cursor: pointer; }
.chatbot-messages { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
.chatbot-messages::-webkit-scrollbar { width: 6px; }
.chatbot-messages::-webkit-scrollbar-thumb { background: var(--muted); border-radius: 999px; }
.chatbot-msg { max-width: 85%; padding: 8px 12px; border-radius: 12px; font-size: 13px; line-height: 1.4; word-wrap: break-word; }
.chatbot-msg.bot { background: var(--bg-soft); color: var(--fg); align-self: flex-start; border-bottom-left-radius: 4px; }
.chatbot-msg.user { background: var(--primary); color: var(--primary-fg); align-self: flex-end; border-bottom-right-radius: 4px; }
.chatbot-typing { font-size: 12px; color: var(--muted); padding: 4px 12px; font-style: italic; }
.chatbot-input { padding: 10px; border-top: 1px solid var(--border); display: flex; gap: 8px; }
.chatbot-input input { flex: 1; height: 38px; padding: 0 12px; border: 1px solid var(--border); border-radius: 8px; background: var(--bg); color: var(--fg); font-size: 13px; outline: none; }
.chatbot-input input:focus { border-color: var(--primary); }
.chatbot-input button { width: 38px; height: 38px; border-radius: 8px; background: var(--primary); color: var(--primary-fg); border: none; cursor: pointer; font-size: 16px; }
@media (max-width: 480px) { .chatbot-panel { right: 10px; bottom: 80px; width: calc(100vw - 20px); height: 60vh; } .chatbot-fab { right: 16px; bottom: 16px; } }

`;

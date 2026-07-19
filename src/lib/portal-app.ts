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
import { ICON } from "@/lib/portal-icons";

// ---------- App state ----------
const state = {
  section: "home",
  search: "",
  theme: "light",
  fontSize: "medium",
  content: null as ContentData | null,
  adminMode: false,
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
    ${buildFooter(content.settings)}
    ${buildModal()}
  `;
  renderSection("home");
}

function renderSection(section: string): void {
  const main = $("#portal-main");
  if (!main || !state.content) return;
  state.section = section;
  state.search = "";
  // clear
  main.innerHTML = "";
  if (section === "home") {
    main.innerHTML = `<section data-view="home">${buildHome(state.content)}</section>`;
  } else {
    const page = state.content.pages.find((p) => p.slug === section);
    if (page) {
      main.innerHTML = `<section data-view="${esc(section)}">${buildPageView(page)}</section>`;
    } else {
      main.innerHTML = `<div class="note-box">Page not found.</div>`;
    }
  }
  // update nav active states
  $all("[data-nav]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-nav") === section));
  $all("[data-mnav]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-mnav") === section));
  // close mobile nav
  const mn = $("#mobile-nav");
  if (mn) mn.classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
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

// ---------- Admin ----------
async function openAdmin(): void {
  state.adminMode = true;
  const root = $("#app-root") as HTMLElement;
  // Lazy-load admin module
  const adminMod = await import("@/lib/admin-app");
  await adminMod.renderAdmin(root, state.content, () => {
    // exit callback — reload content and re-render public
    state.adminMode = false;
    loadContent().then(() => renderPublic());
  });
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
async function loadContent(): Promise<void> {
  try {
    const res = await fetch("/api/content");
    state.content = (await res.json()) as ContentData;
  } catch {
    state.content = { settings: {}, pages: [] };
  }
}

// ---------- INIT ----------
export async function initPortal(root: HTMLElement): Promise<void> {
  root.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;min-height:100vh;color:var(--fg-soft)">Loading ${esc("Venkat Insights")}…</div>`;
  await loadContent();
  if (!state.content) return;
  // theme
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  state.theme = prefersDark ? "dark" : "light";
  applyTheme();
  document.documentElement.setAttribute("data-font-size", state.fontSize);
  renderPublic();
  // global listeners
  document.addEventListener("click", (e) => { if (!(e.target as HTMLElement).closest(".dropdown")) closeDropdowns(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
}

export function setupPortalGlobal(): void {
  (window as any).portal = {
    go, search: doSearch, syncSearch, clearSearch, toggleTheme, setFontSize,
    toggleDropdown, toggleMobileNav, subscribe, openAdmin, openTool, closeModal,
  };
}

export { PORTAL_CSS };

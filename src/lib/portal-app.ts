// Vanilla JS application logic — no framework.
// Exposes a global `portal` object with all interactivity.
import {
  jobCategories,
  educationSections,
  governmentServices,
  latestNotifications,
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
  type LinkItem,
} from "@/lib/portal-data";
import { PORTAL_CSS } from "@/lib/portal-css";
import {
  buildHeader,
  buildHome,
  buildJobs,
  buildEducation,
  buildGovt,
  buildNews,
  buildTools,
  buildAiTools,
  buildFooter,
  buildModal,
  buildSearchResults,
  linkCard,
  catBlock,
} from "@/lib/portal-html";
import { ICON } from "@/lib/portal-icons";

// ---------- Search index ----------
interface SearchResult {
  title: string;
  summary: string;
  url: string;
  category: string;
}

function buildSearchIndex(): SearchResult[] {
  const out: SearchResult[] = [];
  const push = (items: LinkItem[], cat: string) =>
    items.forEach((i) =>
      out.push({ title: i.title, summary: i.summary || "", url: i.url, category: cat })
    );
  latestNotifications.forEach((i) =>
    out.push({ title: i.title, summary: i.summary || "", url: i.url, category: "Notifications" })
  );
  resultsDownloads.forEach((i) =>
    out.push({ title: i.title, summary: i.summary || "", url: i.url, category: "Results" })
  );
  jobCategories.forEach((c) => push(c.items, c.title));
  educationSections.forEach((c) => push(c.items, c.title));
  governmentServices.forEach((c) => push(c.items, c.title));
  [...teluguEPapers, ...teluguNewsWebsites, ...englishEPapers, ...englishNewsWebsites].forEach((s) =>
    out.push({ title: s.name, summary: s.tagline || "", url: s.url, category: "News & E-Papers" })
  );
  [...pdfTools, ...imageTools, ...calculatorTools, ...utilityTools].forEach((t) =>
    out.push({ title: t.title, summary: t.description, url: "#", category: "Tools" })
  );
  aiToolCategories.forEach((c) =>
    c.tools.forEach((tool) =>
      out.push({ title: tool, summary: `AI tool for ${c.category}`, url: "#", category: `AI Tools · ${c.category}` })
    )
  );
  return out;
}

// ---------- Emojis for category blocks ----------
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

// ---------- Tool builders ----------
// Each returns { html, init } — init wires up the modal body.
type ToolBuilder = () => { html: string; init: (body: HTMLElement) => void };

const TOOL_BUILDERS: Record<string, ToolBuilder> = {
  "age-calculator": ageCalculator,
  "percentage-calculator": percentageCalculator,
  "bmi-calculator": bmiCalculator,
  "emi-calculator": emiCalculator,
  "gpa-calculator": gpaCalculator,
  "cgpa-calculator": cgpaCalculator,
  "qr-generator": qrGenerator,
  "password-generator": passwordGenerator,
  "text-counter": textCounter,
  "unit-converter": unitConverter,
  "color-picker": colorPicker,
};

// ---------- App state ----------
const state = {
  section: "home",
  search: "",
  theme: "light",
  fontSize: "medium",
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

// ---------- Section switching ----------
function go(section: string): void {
  state.section = section;
  state.search = "";
  $all("[data-view]").forEach((v) => ((v as HTMLElement).hidden = true));
  const view = $(`[data-view="${section}"]`) as HTMLElement | null;
  if (view) view.hidden = false;
  // update nav active states
  $all("[data-nav]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-nav") === section));
  $all("[data-mnav]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-mnav") === section));
  // clear search inputs
  const hs = $("#header-search") as HTMLInputElement | null;
  if (hs) hs.value = "";
  $all(".mobile-search input").forEach((i) => ((i as HTMLInputElement).value = ""));
  // close mobile nav
  const mn = $("#mobile-nav") as HTMLElement | null;
  if (mn) mn.classList.remove("open");
  // render dynamic content for sections
  renderSectionContent(section);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderSectionContent(section: string): void {
  if (section === "jobs") {
    const first = jobCategories[0];
    const c = $("#job-content");
    if (c) c.innerHTML = catBlock(first, jobEmojis[first.id] || "💼", "acc-primary");
  } else if (section === "education") {
    const first = educationSections[0];
    const c = $("#edu-content");
    if (c)
      c.innerHTML = catBlock(first, eduEmojis[first.id] || "📚", ACCENTS[0]);
  } else if (section === "govt-services") {
    const first = governmentServices[0];
    const c = $("#govt-content");
    if (c)
      c.innerHTML = catBlock(first, govtEmojis[first.id] || "🌐", ACCENTS[0]);
  }
}

function switchJobTab(id: string): void {
  $all("[data-jobtab]").forEach((n) =>
    n.classList.toggle("active", n.getAttribute("data-jobtab") === id)
  );
  const cat = jobCategories.find((c) => c.id === id);
  if (cat) {
    const idx = jobCategories.indexOf(cat);
    const c = $("#job-content");
    if (c)
      c.innerHTML = catBlock(cat, jobEmojis[cat.id] || "💼", ACCENTS[idx % ACCENTS.length]);
  }
}

function switchEduTab(id: string): void {
  $all("[data-eduside]").forEach((n) =>
    n.classList.toggle("active", n.getAttribute("data-eduside") === id)
  );
  const cat = educationSections.find((c) => c.id === id);
  if (cat) {
    const idx = educationSections.indexOf(cat);
    const c = $("#edu-content");
    if (c)
      c.innerHTML = catBlock(cat, eduEmojis[cat.id] || "📚", ACCENTS[idx % ACCENTS.length]);
  }
}

function switchGovtTab(id: string): void {
  $all("[data-govtside]").forEach((n) =>
    n.classList.toggle("active", n.getAttribute("data-govtside") === id)
  );
  const cat = governmentServices.find((c) => c.id === id);
  if (cat) {
    const idx = governmentServices.indexOf(cat);
    const c = $("#govt-content");
    if (c)
      c.innerHTML = catBlock(cat, govtEmojis[cat.id] || "🌐", ACCENTS[idx % ACCENTS.length]);
  }
}

// ---------- Search ----------
function doSearch(q: string): void {
  state.search = q;
  const view = $('[data-view="search"]') as HTMLElement | null;
  if (!view) return;
  if (q.trim().length === 0) {
    view.hidden = true;
    const cur = $(`[data-view="${state.section}"]`) as HTMLElement | null;
    if (cur) cur.hidden = false;
    return;
  }
  $all("[data-view]").forEach((v) => ((v as HTMLElement).hidden = true));
  view.hidden = false;
  const idx = buildSearchIndex();
  const ql = q.toLowerCase();
  const results = idx.filter(
    (r) =>
      r.title.toLowerCase().includes(ql) ||
      r.summary.toLowerCase().includes(ql) ||
      r.category.toLowerCase().includes(ql)
  );
  view.innerHTML = buildSearchResults(q, results);
}

function syncSearch(q: string): void {
  const hs = $("#header-search") as HTMLInputElement | null;
  if (hs) hs.value = q;
  doSearch(q);
}

function clearSearch(): void {
  doSearch("");
  const hs = $("#header-search") as HTMLInputElement | null;
  if (hs) hs.value = "";
  $all(".mobile-search input").forEach((i) => ((i as HTMLInputElement).value = ""));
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
  const mn = $("#mobile-nav") as HTMLElement | null;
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
  const overlay = $("#modal-overlay") as HTMLElement | null;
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
  const overlay = $("#modal-overlay") as HTMLElement | null;
  if (overlay) overlay.hidden = true;
  document.body.style.overflow = "";
}

// ============================================================
// TOOL IMPLEMENTATIONS (pure vanilla JS)
// ============================================================

function ageCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const today = new Date().toISOString().split("T")[0];
  const html = `
    <div class="field"><label class="field-label" for="ac-dob">Date of Birth</label><input class="field-input" id="ac-dob" type="date" /></div>
    <div class="field"><label class="field-label" for="ac-at">Age at Date</label><input class="field-input" id="ac-at" type="date" value="${today}" /></div>
    <button class="btn btn-primary btn-block" id="ac-btn">Calculate Age</button>
    <div id="ac-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    b.querySelector("#ac-btn")!.addEventListener("click", () => {
      const dob = (b.querySelector("#ac-dob") as HTMLInputElement).value;
      const at = (b.querySelector("#ac-at") as HTMLInputElement).value;
      if (!dob || !at) return toast("Enter both dates", "error");
      const start = new Date(dob);
      const end = new Date(at);
      if (start > end) return toast("Birth date must be before target date", "error");
      let years = end.getFullYear() - start.getFullYear();
      let months = end.getMonth() - start.getMonth();
      let days = end.getDate() - start.getDate();
      if (days < 0) { months--; days += new Date(end.getFullYear(), end.getMonth(), 0).getDate(); }
      if (months < 0) { years--; months += 12; }
      const total = Math.floor((end.getTime() - start.getTime()) / 86400000);
      (b.querySelector("#ac-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${years} years, ${months} months, ${days} days</div><div class="tool-result-sub">Total: ${total.toLocaleString()} days</div></div>`;
    });
  };
  return { html, init };
}

function percentageCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `
    <div class="field"><label class="field-label" for="pc-val">Value / Marks Obtained</label><input class="field-input" id="pc-val" type="number" placeholder="e.g. 450" /></div>
    <div class="field"><label class="field-label" for="pc-tot">Total Value / Maximum Marks</label><input class="field-input" id="pc-tot" type="number" placeholder="e.g. 600" /></div>
    <button class="btn btn-primary btn-block" id="pc-btn">Calculate Percentage</button>
    <div id="pc-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    b.querySelector("#pc-btn")!.addEventListener("click", () => {
      const v = parseFloat((b.querySelector("#pc-val") as HTMLInputElement).value);
      const t = parseFloat((b.querySelector("#pc-tot") as HTMLInputElement).value);
      if (isNaN(v) || isNaN(t) || t === 0) return toast("Enter valid numbers", "error");
      (b.querySelector("#pc-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${((v / t) * 100).toFixed(2)}%</div></div>`;
    });
  };
  return { html, init };
}

function bmiCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `
    <div class="field"><label class="field-label" for="bc-w">Weight (kg)</label><input class="field-input" id="bc-w" type="number" placeholder="e.g. 70" /></div>
    <div class="field"><label class="field-label" for="bc-h">Height (cm)</label><input class="field-input" id="bc-h" type="number" placeholder="e.g. 175" /></div>
    <button class="btn btn-primary btn-block" id="bc-btn">Calculate BMI</button>
    <div id="bc-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    b.querySelector("#bc-btn")!.addEventListener("click", () => {
      const w = parseFloat((b.querySelector("#bc-w") as HTMLInputElement).value);
      const h = parseFloat((b.querySelector("#bc-h") as HTMLInputElement).value) / 100;
      if (isNaN(w) || isNaN(h) || h === 0) return toast("Enter valid weight and height", "error");
      const bmi = w / (h * h);
      let cat = "Normal", color = "var(--success)";
      if (bmi < 18.5) { cat = "Underweight"; color = "var(--accent)"; }
      else if (bmi >= 25 && bmi < 30) { cat = "Overweight"; color = "var(--warning)"; }
      else if (bmi >= 30) { cat = "Obese"; color = "var(--danger)"; }
      (b.querySelector("#bc-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${bmi.toFixed(1)}</div><div class="tool-result-sub" style="color:${color};font-weight:600">${cat}</div></div>`;
    });
  };
  return { html, init };
}

function emiCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `
    <div class="field"><label class="field-label" for="ec-p">Loan Amount (₹)</label><input class="field-input" id="ec-p" type="number" placeholder="e.g. 500000" /></div>
    <div class="field"><label class="field-label" for="ec-r">Interest Rate (% per year)</label><input class="field-input" id="ec-r" type="number" step="0.1" placeholder="e.g. 8.5" /></div>
    <div class="field"><label class="field-label" for="ec-t">Loan Tenure (years)</label><input class="field-input" id="ec-t" type="number" placeholder="e.g. 5" /></div>
    <button class="btn btn-primary btn-block" id="ec-btn">Calculate EMI</button>
    <div id="ec-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    b.querySelector("#ec-btn")!.addEventListener("click", () => {
      const p = parseFloat((b.querySelector("#ec-p") as HTMLInputElement).value);
      const r = parseFloat((b.querySelector("#ec-r") as HTMLInputElement).value) / 12 / 100;
      const n = parseFloat((b.querySelector("#ec-t") as HTMLInputElement).value) * 12;
      if (isNaN(p) || isNaN(r) || isNaN(n) || p === 0) return toast("Enter valid loan details", "error");
      const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const total = emi * n;
      (b.querySelector("#ec-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-row"><span>Monthly EMI</span><span style="color:var(--primary);font-weight:800">₹${emi.toFixed(2)}</span></div><div class="tool-result-row"><span>Total Interest</span><span>₹${(total - p).toFixed(2)}</span></div><div class="tool-result-row"><span>Total Payable</span><span>₹${total.toFixed(2)}</span></div></div>`;
    });
  };
  return { html, init };
}

function gpaCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const grades: Record<string, number> = { "A+": 10, A: 9, "B+": 8, B: 7, C: 6, D: 5, F: 0 };
  const html = `
    <div id="gpa-rows"></div>
    <button class="btn btn-outline btn-block" id="gpa-add" style="margin-bottom:12px">+ Add Course</button>
    <button class="btn btn-primary btn-block" id="gpa-btn">Calculate GPA</button>
    <div id="gpa-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    const rows = b.querySelector("#gpa-rows") as HTMLElement;
    const addRow = () => {
      const row = el("div", { class: "field-row", style: "margin-bottom:8px" });
      const sel = el("select", { class: "field-select", style: "width:120px" });
      sel.innerHTML = `<option value="">Grade</option>` + Object.keys(grades).map((g) => `<option value="${g}">${g}</option>`).join("");
      const inp = el("input", { class: "field-input", type: "number", placeholder: "Credits" });
      const rm = el("button", { class: "btn btn-outline btn-sm", style: "width:40px;padding:0" }, "✕");
      rm.addEventListener("click", () => row.remove());
      row.appendChild(sel);
      row.appendChild(inp);
      row.appendChild(rm);
      rows.appendChild(row);
    };
    addRow();
    b.querySelector("#gpa-add")!.addEventListener("click", addRow);
    b.querySelector("#gpa-btn")!.addEventListener("click", () => {
      let tp = 0, tc = 0;
      const rws = rows.querySelectorAll(".field-row");
      for (const rw of rws) {
        const sel = rw.querySelector("select") as HTMLSelectElement;
        const inp = rw.querySelector("input") as HTMLInputElement;
        const gp = grades[sel.value];
        const cr = parseFloat(inp.value);
        if (gp === undefined || isNaN(cr)) return toast("Fill all grade and credit fields", "error");
        tp += gp * cr; tc += cr;
      }
      if (tc === 0) return toast("Add at least one course", "error");
      (b.querySelector("#gpa-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${(tp / tc).toFixed(2)}</div><div class="tool-result-sub">out of 10.00</div></div>`;
    });
  };
  return { html, init };
}

function cgpaCalculator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `
    <div id="cgpa-rows"></div>
    <button class="btn btn-outline btn-block" id="cgpa-add" style="margin-bottom:12px">+ Add Semester</button>
    <button class="btn btn-primary btn-block" id="cgpa-btn">Calculate CGPA</button>
    <div id="cgpa-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    const rows = b.querySelector("#cgpa-rows") as HTMLElement;
    let count = 0;
    const addRow = () => {
      count++;
      const row = el("div", { class: "field-row", style: "margin-bottom:8px" });
      const lbl = el("span", { style: "width:70px;font-size:13px;font-weight:600;align-self:center" }, `Sem ${count}`);
      const inp = el("input", { class: "field-input", type: "number", step: "0.01", placeholder: "SGPA (0-10)" });
      const rm = el("button", { class: "btn btn-outline btn-sm", style: "width:40px;padding:0" }, "✕");
      rm.addEventListener("click", () => row.remove());
      row.appendChild(lbl);
      row.appendChild(inp);
      row.appendChild(rm);
      rows.appendChild(row);
    };
    addRow();
    b.querySelector("#cgpa-add")!.addEventListener("click", addRow);
    b.querySelector("#cgpa-btn")!.addEventListener("click", () => {
      let total = 0, count2 = 0;
      const inps = rows.querySelectorAll("input");
      for (const inp of inps) {
        const v = parseFloat((inp as HTMLInputElement).value);
        if (isNaN(v)) return toast("Enter valid SGPA for all semesters", "error");
        total += v; count2++;
      }
      (b.querySelector("#cgpa-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-big">${(total / count2).toFixed(2)}</div><div class="tool-result-sub">out of 10.00</div></div>`;
    });
  };
  return { html, init };
}

function qrGenerator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `
    <div class="field"><label class="field-label" for="qr-text">Text or URL</label><input class="field-input" id="qr-text" placeholder="Enter text or URL..." /></div>
    <div class="field"><label class="field-label">Size</label>
      <select class="field-select" id="qr-size">
        <option value="128">128 x 128</option>
        <option value="256" selected>256 x 256</option>
        <option value="512">512 x 512</option>
      </select>
    </div>
    <div id="qr-preview-area"></div>`;
  const init = (b: HTMLElement) => {
    const textInput = b.querySelector("#qr-text") as HTMLInputElement;
    const sizeSel = b.querySelector("#qr-size") as HTMLSelectElement;
    const area = b.querySelector("#qr-preview-area") as HTMLElement;
    const render = () => {
      const text = textInput.value.trim();
      if (!text) { area.innerHTML = ""; return; }
      const url = `/api/tools/qr?text=${encodeURIComponent(text)}&size=${sizeSel.value}`;
      area.innerHTML = `<div class="qr-preview"><img src="${url}" alt="Generated QR code" /></div>
        <div class="flex-gap-8" style="margin-top:12px">
          <button class="btn btn-primary" style="flex:1" id="qr-dl">Download</button>
          <button class="btn btn-outline" style="flex:1" id="qr-copy">Copy Link</button>
        </div>`;
      b.querySelector("#qr-dl")!.addEventListener("click", async () => {
        try {
          const res = await fetch(url);
          const blob = await res.blob();
          const u = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = u; a.download = "qrcode.png"; a.click();
          URL.revokeObjectURL(u);
          toast("QR code downloaded", "success");
        } catch { toast("Download failed", "error"); }
      });
      b.querySelector("#qr-copy")!.addEventListener("click", () => {
        navigator.clipboard.writeText(window.location.origin + url);
        toast("QR link copied", "success");
      });
    };
    textInput.addEventListener("input", render);
    sizeSel.addEventListener("change", render);
  };
  return { html, init };
}

function passwordGenerator(): { html: string; init: (b: HTMLElement) => void } {
  const html = `
    <div class="field-row" style="margin-bottom:12px">
      <input class="field-input" id="pw-out" readonly style="font-family:monospace" placeholder="Click generate..." />
      <button class="btn btn-outline" id="pw-copy" style="width:44px;padding:0">${ICON.copy}</button>
    </div>
    <div id="pw-strength" style="margin-bottom:16px"></div>
    <div class="field">
      <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600"><span>Length</span><span id="pw-len-val">16</span></div>
      <input class="range-input" id="pw-len" type="range" min="6" max="32" value="16" style="margin-top:6px" />
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      <label class="switch-row"><span class="switch on" data-opt="upper"></span><span style="font-size:13px">Uppercase</span></label>
      <label class="switch-row"><span class="switch on" data-opt="lower"></span><span style="font-size:13px">Lowercase</span></label>
      <label class="switch-row"><span class="switch on" data-opt="numbers"></span><span style="font-size:13px">Numbers</span></label>
      <label class="switch-row"><span class="switch on" data-opt="symbols"></span><span style="font-size:13px">Symbols</span></label>
    </div>
    <button class="btn btn-primary btn-block" id="pw-gen">${ICON.refresh} Generate</button>`;
  const init = (b: HTMLElement) => {
    const opts: Record<string, boolean> = { upper: true, lower: true, numbers: true, symbols: true };
    const lenInp = b.querySelector("#pw-len") as HTMLInputElement;
    const lenVal = b.querySelector("#pw-len-val") as HTMLElement;
    const out = b.querySelector("#pw-out") as HTMLInputElement;
    const strengthEl = b.querySelector("#pw-strength") as HTMLElement;
    lenInp.addEventListener("input", () => (lenVal.textContent = lenInp.value));
    b.querySelectorAll(".switch").forEach((sw) => {
      sw.addEventListener("click", () => {
        const opt = sw.getAttribute("data-opt")!;
        opts[opt] = !opts[opt];
        sw.classList.toggle("on", opts[opt]);
      });
    });
    const generate = () => {
      let chars = "";
      if (opts.upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      if (opts.lower) chars += "abcdefghijklmnopqrstuvwxyz";
      if (opts.numbers) chars += "0123456789";
      if (opts.symbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";
      if (!chars) return toast("Select at least one character type", "error");
      const len = parseInt(lenInp.value, 10);
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      let pwd = "";
      for (let i = 0; i < len; i++) pwd += chars[arr[i] % chars.length];
      out.value = pwd;
      let score = 0;
      if (len >= 12) score++;
      if (opts.upper && opts.lower) score++;
      if (opts.numbers) score++;
      if (opts.symbols) score++;
      if (len >= 16) score++;
      const labels = ["Weak", "Fair", "Good", "Strong", "Very Strong"];
      const colors = ["var(--danger)", "var(--accent)", "var(--warning)", "var(--success)", "var(--primary)"];
      strengthEl.innerHTML = `<div class="strength-bar"><div class="strength-fill" style="width:${(score / 5) * 100}%;background:${colors[score - 1] || "var(--danger)"}"></div></div><div style="text-align:center;font-size:12px;font-weight:600;margin-top:4px;color:${colors[score - 1] || "var(--danger)"}">${labels[score - 1] || "Weak"}</div>`;
    };
    b.querySelector("#pw-gen")!.addEventListener("click", generate);
    b.querySelector("#pw-copy")!.addEventListener("click", () => {
      if (!out.value) return;
      navigator.clipboard.writeText(out.value);
      toast("Password copied", "success");
    });
    generate();
  };
  return { html, init };
}

function textCounter(): { html: string; init: (b: HTMLElement) => void } {
  const html = `
    <div class="field"><label class="field-label" for="tc-text">Enter your text</label><textarea class="field-textarea" id="tc-text" rows="6" placeholder="Type or paste your text here..."></textarea></div>
    <div id="tc-stats" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"></div>`;
  const init = (b: HTMLElement) => {
    const ta = b.querySelector("#tc-text") as HTMLTextAreaElement;
    const stats = b.querySelector("#tc-stats") as HTMLElement;
    const calc = () => {
      const text = ta.value;
      const data = [
        ["Characters", text.length],
        ["No Spaces", text.replace(/\s/g, "").length],
        ["Words", text.trim() ? text.trim().split(/\s+/).length : 0],
        ["Sentences", text.trim() ? text.split(/[.!?]+/).filter((s) => s.trim()).length : 0],
        ["Paragraphs", text.trim() ? text.split(/\n+/).filter((s) => s.trim()).length : 0],
        ["Lines", text ? text.split("\n").length : 0],
      ];
      stats.innerHTML = data.map(([l, v]) => `<div class="stat-tile"><div class="stat-tile-val">${v}</div><div class="stat-tile-label">${l}</div></div>`).join("");
    };
    ta.addEventListener("input", calc);
    calc();
  };
  return { html, init };
}

function unitConverter(): { html: string; init: (b: HTMLElement) => void } {
  const cats: Record<string, Record<string, number>> = {
    Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.34, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    Weight: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.453592, oz: 0.0283495, ton: 1000 },
    Temperature: { C: 1, F: 1, K: 1 },
    Volume: { L: 1, mL: 0.001, gal: 3.78541, qt: 0.946353, pt: 0.473176, cup: 0.236588 },
  };
  const html = `
    <div class="field"><label class="field-label">Category</label><select class="field-select" id="uc-cat">${Object.keys(cats).map((c) => `<option value="${c}">${c}</option>`).join("")}</select></div>
    <div class="field-row" style="margin-bottom:12px">
      <div style="flex:1"><label class="field-label">From</label><select class="field-select" id="uc-from"></select></div>
      <div style="flex:1"><label class="field-label">To</label><select class="field-select" id="uc-to"></select></div>
    </div>
    <div class="field"><label class="field-label" for="uc-val">Value</label><input class="field-input" id="uc-val" type="number" value="1" /></div>
    <button class="btn btn-primary btn-block" id="uc-btn">Convert</button>
    <div id="uc-result" style="margin-top:16px"></div>`;
  const init = (b: HTMLElement) => {
    const catSel = b.querySelector("#uc-cat") as HTMLSelectElement;
    const fromSel = b.querySelector("#uc-from") as HTMLSelectElement;
    const toSel = b.querySelector("#uc-to") as HTMLSelectElement;
    const fillUnits = () => {
      const units = Object.keys(cats[catSel.value]);
      fromSel.innerHTML = units.map((u) => `<option value="${u}">${u}</option>`).join("");
      toSel.innerHTML = units.map((u) => `<option value="${u}">${u}</option>`).join("");
      if (units.length > 1) toSel.value = units[1];
    };
    fillUnits();
    catSel.addEventListener("change", fillUnits);
    b.querySelector("#uc-btn")!.addEventListener("click", () => {
      const v = parseFloat((b.querySelector("#uc-val") as HTMLInputElement).value);
      if (isNaN(v)) return toast("Enter a valid number", "error");
      const cat = catSel.value;
      const from = fromSel.value;
      const to = toSel.value;
      let out: number;
      if (cat === "Temperature") {
        let c = v;
        if (from === "F") c = (v - 32) * (5 / 9);
        else if (from === "K") c = v - 273.15;
        out = c;
        if (to === "F") out = c * (9 / 5) + 32;
        else if (to === "K") out = c + 273.15;
      } else {
        out = (v * cats[cat][from]) / cats[cat][to];
      }
      (b.querySelector("#uc-result") as HTMLElement).innerHTML = `<div class="tool-result"><div class="tool-result-sub">${v} ${from} =</div><div class="tool-result-big">${out.toFixed(4)} ${to}</div></div>`;
    });
  };
  return { html, init };
}

function colorPicker(): { html: string; init: (b: HTMLElement) => void } {
  const html = `
    <div class="field-row" style="margin-bottom:16px">
      <input id="cp-color" type="color" value="#0f766e" style="width:64px;height:64px;border:none;border-radius:9px;background:transparent;cursor:pointer" />
      <input class="field-input" id="cp-hex" value="#0F766E" style="font-family:monospace" />
    </div>
    <div id="cp-preview" style="height:80px;border-radius:9px;border:1px solid var(--border);margin-bottom:12px"></div>
    <div id="cp-formats"></div>`;
  const init = (b: HTMLElement) => {
    const colorInp = b.querySelector("#cp-color") as HTMLInputElement;
    const hexInp = b.querySelector("#cp-hex") as HTMLInputElement;
    const preview = b.querySelector("#cp-preview") as HTMLElement;
    const formats = b.querySelector("#cp-formats") as HTMLElement;
    const hexToRgb = (hex: string) => ({
      r: parseInt(hex.slice(1, 3), 16),
      g: parseInt(hex.slice(3, 5), 16),
      bl: parseInt(hex.slice(5, 7), 16),
    });
    const rgbToHsl = (r: number, g: number, bl: number) => {
      r /= 255; g /= 255; bl /= 255;
      const max = Math.max(r, g, bl), min = Math.min(r, g, bl);
      let h = 0, s = 0; const l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - bl) / d + (g < bl ? 6 : 0); break;
          case g: h = (bl - r) / d + 2; break;
          case bl: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    };
    const update = (hex: string) => {
      if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
      const { r, g, bl } = hexToRgb(hex);
      const hsl = rgbToHsl(r, g, bl);
      colorInp.value = hex;
      hexInp.value = hex.toUpperCase();
      preview.style.backgroundColor = hex;
      const fmts = [
        ["HEX", hex.toUpperCase()],
        ["RGB", `rgb(${r}, ${g}, ${bl})`],
        ["HSL", `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`],
      ];
      formats.innerHTML = fmts.map(([k, v]) => `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:8px;background:var(--bg-soft);margin-bottom:6px"><div><div style="font-size:11px;color:var(--fg-soft)">${k}</div><div style="font-family:monospace;font-size:13px">${v}</div></div><button class="icon-btn cp-copy" data-val="${v}" style="width:32px;height:32px">${ICON.copy}</button></div>`).join("");
      b.querySelectorAll(".cp-copy").forEach((btn) => {
        btn.addEventListener("click", () => {
          navigator.clipboard.writeText(btn.getAttribute("data-val") || "");
          toast("Copied", "success");
        });
      });
    };
    colorInp.addEventListener("input", () => update(colorInp.value));
    hexInp.addEventListener("input", () => {
      if (/^#[0-9a-fA-F]{6}$/.test(hexInp.value)) update(hexInp.value);
    });
    update("#0f766e");
  };
  return { html, init };
}

// ============================================================
// INIT
// ============================================================
export function initPortal(root: HTMLElement): void {
  // Build all views
  root.innerHTML = `
    ${buildHeader()}
    <main class="portal-main">
      <section data-view="home">${buildHome()}</section>
      <section data-view="jobs" hidden>${buildJobs()}</section>
      <section data-view="education" hidden>${buildEducation()}</section>
      <section data-view="govt-services" hidden>${buildGovt()}</section>
      <section data-view="news" hidden>${buildNews()}</section>
      <section data-view="tools" hidden>${buildTools()}</section>
      <section data-view="ai-tools" hidden>${buildAiTools()}</section>
      <section data-view="search" hidden></section>
    </main>
    ${buildFooter()}
    ${buildModal()}
  `;

  // Initial theme (respect system preference)
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  state.theme = prefersDark ? "dark" : "light";
  applyTheme();
  document.documentElement.setAttribute("data-font-size", state.fontSize);

  // Render initial section content
  renderSectionContent("home");

  // Global click handler to close dropdowns
  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (!target.closest(".dropdown")) closeDropdowns();
  });

  // Escape to close modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

// Expose portal API globally (called via inline onclick handlers)
export function setupPortalGlobal(): void {
  (window as any).portal = {
    go,
    search: doSearch,
    syncSearch,
    clearSearch,
    toggleTheme,
    setFontSize,
    toggleDropdown,
    toggleMobileNav,
    subscribe,
    openTool,
    closeModal,
    switchJobTab,
    switchEduTab,
    switchGovtTab,
  };
}

export { PORTAL_CSS };

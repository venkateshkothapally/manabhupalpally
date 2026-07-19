// Content library — the single source of truth for all website content.
// Seeds the database from the original data on first run, then serves
// content from the DB. All admin changes write here and auto-sync to the site.
import { db } from "@/lib/db";
import {
  latestNotifications,
  resultsDownloads,
  jobCategories,
  educationSections,
  governmentServices,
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

// ---------- Types (shared with frontend via API JSON) ----------
export interface CardData {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  image: string | null;
  icon: string | null;
  link: string;
  buttonText: string | null;
  action: string | null;
  badge: string | null;
  featured: boolean;
  popular: boolean;
  isNew: boolean;
  verified: boolean;
  priority: number;
  visible: boolean;
  published: boolean;
  archived: boolean;
  tags: string[];
  keywords: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CategoryData {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  icon: string;
  color: string;
  visible: boolean;
  published: boolean;
  order: number;
  cards: CardData[];
}

export interface PageData {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  icon: string;
  color: string;
  isHome: boolean;
  visible: boolean;
  published: boolean;
  order: number;
  categories: CategoryData[];
}

export interface ContentData {
  settings: Record<string, string>;
  pages: PageData[];
}

// ---------- Default settings ----------
const DEFAULT_SETTINGS: Record<string, string> = {
  siteName: "Venkat Insights",
  tagline: "Jobs · Education · Services · Insights",
  logoLetter: "V",
  footerAbout:
    "Your one-stop portal for government job notifications, entrance exams, government services, news, and useful tools — now fully managed from a central control panel.",
  contactEmail: "support@venkatinsights.in",
  contactPhone: "1800-XXX-XXXX",
  contactAddress: "Hyderabad, Telangana",
  footerLinks: "Privacy Policy|Terms of Service|Disclaimer",
  socialTwitter: "#",
  socialFacebook: "#",
  socialYoutube: "#",
  seoTitle: "Venkat Insights — Jobs, Education & Govt Services Portal",
  seoDescription:
    "One-stop portal for Government Jobs, Recruitment Notifications, Entrance Exams, Government Services, News, and Useful Tools.",
};

// ---------- Card emoji icons per category (for visual variety) ----------
const CAT_ICONS: Record<string, string> = {
  "latest-notifications": "🔔",
  "results-downloads": "📄",
  "telangana-govt": "🏛️",
  "central-govt": "🏢",
  "railway-jobs": "🚂",
  "banking-jobs": "🏦",
  "defence-jobs": "🛡️",
  "judiciary-jobs": "⚖️",
  "psu-jobs": "🏭",
  apprenticeships: "🎓",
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
  "telugu-epapers": "📖",
  "telugu-news": "📰",
  "english-epapers": "📄",
  "english-news": "🌐",
  "pdf-tools": "📄",
  "image-tools": "🖼️",
  calculators: "🧮",
  "utility-tools": "⚙️",
};

// ---------- Seed the database from original data ----------
export async function seedIfEmpty(): Promise<void> {
  const pageCount = await db.page.count();
  if (pageCount > 0) return;

  // Settings
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db.setting.upsert({
      where: { key },
      create: { key, value },
      update: {},
    });
  }

  let order = 0;
  const createPage = async (
    slug: string,
    title: string,
    subtitle: string,
    description: string,
    icon: string,
    isHome = false
  ) => {
    const page = await db.page.create({
      data: { slug, title, subtitle, description, icon, isHome, order, visible: !isHome || true, published: true },
    });
    order++;
    return page;
  };

  // ---- HOME page (aggregate, isHome) ----
  const homePage = await createPage("home", "Home", "Dashboard", "Homepage aggregate view", "🏠", true);

  // ---- JOBS page ----
  const jobsPage = await createPage(
    "jobs",
    "Jobs & Recruitment Portal",
    "Latest Job Notifications",
    "Browse government job notifications across Telangana, Central, Railway, Banking, Defence, Judiciary, PSU, and Apprenticeship sectors.",
    "💼"
  );
  let catOrder = 0;
  const addCategory = async (
    page: { id: string },
    slug: string,
    title: string,
    subtitle: string | null,
    description: string | null,
    icon: string,
    cards: { title: string; subtitle?: string | null; description?: string | null; link: string; action?: string | null; icon?: string | null }[]
  ) => {
    const cat = await db.category.create({
      data: { pageId: page.id, slug, title, subtitle, description, icon, order: catOrder, visible: true, published: true },
    });
    catOrder++;
    let cardOrder = 0;
    for (const c of cards) {
      await db.card.create({
        data: {
          pageId: page.id,
          categoryId: cat.id,
          title: c.title,
          subtitle: c.subtitle ?? null,
          description: c.description ?? null,
          link: c.link,
          action: c.action ?? null,
          icon: c.icon ?? null,
          priority: cardOrder,
        },
      });
      cardOrder++;
    }
    return cat;
  };

  await addCategory(jobsPage, "latest-notifications", "Latest Job Notifications", "Quick access to the most recent recruitment updates", null, "🔔",
    latestNotifications.map((i) => ({ title: i.title, description: i.summary, link: i.url })));
  await addCategory(jobsPage, "results-downloads", "Results & Downloads", "Hall tickets, results, answer keys, and joining letters", null, "📄",
    resultsDownloads.map((i) => ({ title: i.title, description: i.summary, link: i.url })));
  for (const cat of jobCategories) {
    await addCategory(jobsPage, cat.id, cat.title, null, cat.items[0]?.summary || null, CAT_ICONS[cat.id] || "💼",
      cat.items.map((i) => ({ title: i.title, description: i.summary, link: i.url })));
  }

  // ---- EDUCATION page ----
  catOrder = 0;
  const eduPage = await createPage(
    "education",
    "Education & Entrance Exams",
    "Entrance Exams",
    "Telangana state entrance exams, medical, engineering, degree, PG admissions, research fellowships, teacher education, residential schools, scholarships, and national-level exams.",
    "🎓"
  );
  for (const cat of educationSections) {
    await addCategory(eduPage, cat.id, cat.title, null, cat.items[0]?.summary || null, CAT_ICONS[cat.id] || "📚",
      cat.items.map((i) => ({ title: i.title, description: i.summary, link: i.url })));
  }

  // ---- GOVT SERVICES page ----
  catOrder = 0;
  const govtPage = await createPage(
    "govt-services",
    "Government Services",
    "Govt Services",
    "Access essential government services — Aadhaar, PAN, Passport, Food & Civil Supplies, Transport, Health, Agriculture, Utility bills, Gas booking, Emergency helplines, and quick portals.",
    "🌐"
  );
  for (const cat of governmentServices) {
    await addCategory(govtPage, cat.id, cat.title, null, cat.items[0]?.summary || null, CAT_ICONS[cat.id] || "🌐",
      cat.items.map((i) => ({ title: i.title, description: i.summary, link: i.url })));
  }

  // ---- NEWS page ----
  catOrder = 0;
  const newsPage = await createPage(
    "news",
    "Newspapers & News Websites",
    "News & E-Papers",
    "Stay informed with Telugu and English e-papers and leading news websites. Read today's editions and breaking news from trusted sources.",
    "📰"
  );
  await addCategory(newsPage, "telugu-epapers", "Telugu E-Papers", "తెలుగు ఈ-పేపర్లు", null, "📖",
    teluguEPapers.map((s) => ({ title: s.name, subtitle: s.tagline, link: s.url })));
  await addCategory(newsPage, "telugu-news", "Telugu News Websites", "తెలుగు వార్తా వెబ్‌సైట్లు", null, "📰",
    teluguNewsWebsites.map((s) => ({ title: s.name, subtitle: s.tagline, link: s.url })));
  await addCategory(newsPage, "english-epapers", "English E-Papers", "Read digital editions of leading English dailies", null, "📄",
    englishEPapers.map((s) => ({ title: s.name, subtitle: s.tagline, link: s.url })));
  await addCategory(newsPage, "english-news", "English News Websites", "Leading English news portals", null, "🌐",
    englishNewsWebsites.map((s) => ({ title: s.name, subtitle: s.tagline, link: s.url })));

  // ---- TOOLS page ----
  catOrder = 0;
  const toolsPage = await createPage(
    "tools",
    "Useful Tools & Utilities",
    "Tools",
    "Free online tools to simplify your daily tasks — PDF utilities, image converters, financial & academic calculators, and handy generators.",
    "🔧"
  );
  await addCategory(toolsPage, "pdf-tools", "PDF Tools", "Merge, split, compress, and convert PDF documents", null, "📄",
    pdfTools.map((t) => ({ title: t.title, description: t.description, link: "#", action: t.action })));
  await addCategory(toolsPage, "image-tools", "Image Tools", "Convert, resize, and transform images", null, "🖼️",
    imageTools.map((t) => ({ title: t.title, description: t.description, link: "#", action: t.action })));
  await addCategory(toolsPage, "calculators", "Calculators", "Financial, academic, and health calculators", null, "🧮",
    calculatorTools.map((t) => ({ title: t.title, description: t.description, link: "#", action: t.action })));
  await addCategory(toolsPage, "utility-tools", "Utility Tools", "Generators, counters, and converters", null, "⚙️",
    utilityTools.map((t) => ({ title: t.title, description: t.description, link: "#", action: t.action })));

  // ---- AI TOOLS page ----
  catOrder = 0;
  const aiPage = await createPage(
    "ai-tools",
    "80+ AI Tools to Boost Productivity",
    "AI Tools",
    "A curated collection of AI tools across research, writing, design, video, automation, and more. Finish months of work in minutes.",
    "🤖"
  );
  for (const cat of aiToolCategories) {
    await addCategory(aiPage, cat.category.toLowerCase().replace(/[^a-z0-9]+/g, "-"), cat.category, null, null, "🤖",
      cat.tools.map((t) => ({ title: t, subtitle: `AI tool for ${cat.category}`, link: "#" })));
  }
}

// ---------- Fetch full content tree ----------
export async function getContent(includeHidden = false): Promise<ContentData> {
  await seedIfEmpty();

  const settingsRows = await db.setting.findMany();
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const s of settingsRows) settings[s.key] = s.value;

  const pages = await db.page.findMany({
    orderBy: { order: "asc" },
    include: {
      categories: {
        where: includeHidden ? undefined : { visible: true, published: true },
        orderBy: { order: "asc" },
        include: {
          cards: {
            where: includeHidden
              ? undefined
              : { visible: true, published: true, archived: false },
            orderBy: { priority: "asc" },
          },
        },
      },
    },
  });

  const pageData: PageData[] = pages
    .filter((p) => includeHidden || p.visible)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      icon: p.icon,
      color: p.color,
      isHome: p.isHome,
      visible: p.visible,
      published: p.published,
      order: p.order,
      categories: p.categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        icon: c.icon,
        color: c.color,
        visible: c.visible,
        published: c.published,
        order: c.order,
        cards: c.cards.map((card) => ({
          id: card.id,
          title: card.title,
          subtitle: card.subtitle,
          description: card.description,
          image: card.image,
          icon: card.icon,
          link: card.link,
          buttonText: card.buttonText,
          action: card.action,
          badge: card.badge,
          featured: card.featured,
          popular: card.popular,
          isNew: card.isNew,
          verified: card.verified,
          priority: card.priority,
          visible: card.visible,
          published: card.published,
          archived: card.archived,
          tags: card.tags ? card.tags.split("|").filter(Boolean) : [],
          keywords: card.keywords ? card.keywords.split("|").filter(Boolean) : [],
          createdAt: card.createdAt.toISOString(),
          updatedAt: card.updatedAt.toISOString(),
        })),
      })),
    }));

  return { settings, pages: pageData };
}

export async function getSettings(): Promise<Record<string, string>> {
  await seedIfEmpty();
  const rows = await db.setting.findMany();
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) settings[r.key] = r.value;
  return settings;
}

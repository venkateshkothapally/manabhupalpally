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

export interface ArticleImage {
  url: string;
  caption?: string;
  alt?: string;
}

export interface ArticleData {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  content: string | null;
  pageSlug: string;
  category: string | null;
  tags: string[];
  featuredImage: string | null;
  images: ArticleImage[];
  status: string;
  author: string;
  publishDate: string;
  seoTitle: string | null;
  seoDescription: string | null;
  featured: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface SocialLinkData {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string;
  enabled: boolean;
  order: number;
}

export interface NewspaperData {
  id: string;
  name: string;
  logoUrl: string | null;
  websiteUrl: string;
  pdfUrl: string | null;
  description: string | null;
  category: string;
  language: string;
  status: string;
  order: number;
}

export interface LegalPageData {
  id: string;
  slug: string;
  title: string;
  content: string;
  icon: string;
  visible: boolean;
  order: number;
}

export interface ContentData {
  settings: Record<string, string>;
  pages: PageData[];
  articles: ArticleData[];
  socialLinks: SocialLinkData[];
  newspapers: NewspaperData[];
  legalPages: LegalPageData[];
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
  seoTitle: "Venkat Insights — Jobs, Education & Govt Services Portal",
  seoDescription:
    "One-stop portal for Government Jobs, Recruitment Notifications, Entrance Exams, Government Services, News, and Useful Tools.",
  // About page
  aboutName: "Venkat",
  aboutRole: "Founder & Curator",
  aboutBio: "Passionate about making government services, job notifications, and educational resources accessible to everyone in one place. Venkat Insights is built to simplify access to opportunities and information.",
  aboutPhoto: "",
  aboutEmail: "venkat@venkatinsights.in",
  aboutPhone: "+91 90000 00000",
  aboutLocation: "Hyderabad, Telangana, India",
  aboutMission: "To empower every aspirant with timely, accurate, and organized access to government jobs, entrance exams, services, and news — completely free of charge.",
  aboutWhy: "This website was created to solve the fragmented information problem. Students and job seekers had to visit dozens of sites. Venkat Insights brings everything under one roof with a powerful CMS.",
  aboutFeatures: "Centralized CMS|Dynamic content management|Multi-page job portal|Education entrance exams|Government services hub|News & e-papers|11 interactive tools|85+ AI tools|Article publishing|Image galleries|Dark mode|Responsive design|Search & bookmarks|Admin control panel",
  // Support
  supportTitle: "Support Venkat Insights",
  supportMessage: "If Venkat Insights has helped you find a job, exam, or service, consider supporting us. Your contribution keeps this portal free and ad-free for everyone.",
  supportThankYou: "Thank you for your support! Every contribution helps us maintain and improve this free resource for the community.",
  supportQrImage: "/uploads/phonepe-qr.jpeg",
  supportQrLabel: "Scan to Pay via UPI",
  supportUpiId: "venkat@upi",
  supportBmcUrl: "#",
  // Theme
  defaultTheme: "light",
  // Floating datetime
  datetimeEnabled: "true",
  datetimePosition: "bottom-right",
  // Admin
  adminUsername: "admin",
  adminPassword: "admin123",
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

  // ---- Sample articles (news + announcements) ----
  await db.article.create({
    data: {
      slug: "tspsc-group-1-notification-2025",
      title: "TSPSC Group 1 Notification 2025 Released — Apply Now",
      description: "Telangana State Public Service Commission has released the Group 1 recruitment notification for 2025. Check eligibility, important dates, and apply online.",
      content: "The Telangana State Public Service Commission (TSPSC) has officially released the Group 1 recruitment notification for the year 2025. This notification invites applications for various Gazetted Officer posts including Deputy Collector, DSP, RDO, and others.\n\n**Important Dates:**\n- Application Start: 15th January 2025\n- Last Date to Apply: 10th February 2025\n- Prelims Exam: March 2025\n\n**Eligibility:** Candidates must hold a Bachelor's degree from a recognized university. Age limit: 18-44 years as on 01-07-2025.\n\n**How to Apply:** Visit the official TSPSC website to fill the online application form.",
      pageSlug: "jobs",
      category: "Recruitment Update",
      tags: "TSPSC|Group 1|Telangana|Jobs",
      featuredImage: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop",
      images: JSON.stringify([
        { url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop", caption: "TSPSC Office Building", alt: "TSPSC office" },
        { url: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&h=400&fit=crop", caption: "Application Process", alt: "Person filling form" },
        { url: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800&h=400&fit=crop", caption: "Exam Preparation", alt: "Students studying" },
      ]),
      status: "published",
      author: "Venkat Insights Team",
      featured: true,
    },
  });

  await db.article.create({
    data: {
      slug: "ssc-cgl-2025-exam-schedule",
      title: "SSC CGL 2025 Exam Schedule Announced — Check Tier 1 & 2 Dates",
      description: "Staff Selection Commission has announced the complete exam schedule for CGL 2025. Tier 1 exam in June, Tier 2 in October.",
      content: "The Staff Selection Commission (SSC) has released the official exam calendar for the Combined Graduate Level (CGL) Examination 2025.\n\n**Tier 1 Exam:** June 2025\n**Tier 2 Exam:** October 2025\n**Result Declaration:** December 2025\n\nCandidates are advised to start their preparation early and regularly check the official SSC website for updates.",
      pageSlug: "jobs",
      category: "Exam Update",
      tags: "SSC|CGL|Central|Exam",
      featuredImage: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=400&fit=crop",
      images: JSON.stringify([
        { url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=400&fit=crop", caption: "Exam Hall", alt: "Examination hall" },
        { url: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=400&fit=crop", caption: "Study Materials", alt: "Books and study materials" },
      ]),
      status: "published",
      author: "Venkat Insights Team",
      featured: false,
    },
  });

  await db.article.create({
    data: {
      slug: "neet-ug-2025-counselling-guide",
      title: "NEET UG 2025 Counselling — Complete Step-by-Step Guide",
      description: "Everything you need to know about NEET UG 2025 counselling process — registration, choice filling, seat allotment, and document verification.",
      content: "The NEET UG 2025 counselling process is conducted by the Medical Counselling Committee (MCC) for admission to MBBS and BDS courses across India.\n\n**Steps:**\n1. Registration on MCC website\n2. Choice filling and locking\n3. Seat allotment result\n4. Reporting to allotted college\n5. Document verification\n\n**Required Documents:** NEET scorecard, 10th & 12th marksheets, Aadhaar card, caste certificate (if applicable), passport photos.",
      pageSlug: "education",
      category: "Counselling Guide",
      tags: "NEET|Medical|Counselling|Education",
      featuredImage: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=400&fit=crop",
      images: JSON.stringify([
        { url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=400&fit=crop", caption: "Medical College", alt: "Medical college building" },
        { url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=400&fit=crop", caption: "Medical Students", alt: "Medical students" },
        { url: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=800&h=400&fit=crop", caption: "Hospital", alt: "Hospital" },
        { url: "https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?w=800&h=400&fit=crop", caption: "Stethoscope", alt: "Stethoscope" },
      ]),
      status: "published",
      author: "Education Desk",
      featured: true,
    },
  });

  await db.article.create({
    data: {
      slug: "aadhaar-update-deadline-2025",
      title: "Aadhaar Free Update Deadline Extended — Update Documents Before March 2025",
      description: "UIDAI has extended the free Aadhaar document update deadline. Update your proof of identity and address online for free before March 14, 2025.",
      content: "The Unique Identification Authority of India (UIDAI) has extended the deadline for free Aadhaar document updates to March 14, 2025.\n\n**How to Update:**\n1. Visit myaadhaar.uidai.gov.in\n2. Login with Aadhaar number and OTP\n3. Upload new identity and address proofs\n4. Submit — no fee charged\n\nThis service is free only on the online portal. Visiting an Aadhaar centre will incur the standard ₹50 fee.",
      pageSlug: "govt-services",
      category: "Service Update",
      tags: "Aadhaar|UIDAI|Update|Free",
      featuredImage: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=400&fit=crop",
      images: JSON.stringify([
        { url: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=400&fit=crop", caption: "Document Update", alt: "Documents" },
      ]),
      status: "published",
      author: "Govt Services Desk",
      featured: false,
    },
  });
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

  // Fetch articles (published only for public, all for admin)
  const articleRows = await db.article.findMany({
    where: includeHidden ? undefined : { status: "published" },
    orderBy: [{ featured: "desc" }, { publishDate: "desc" }, { order: "asc" }],
  });
  const articles: ArticleData[] = articleRows.map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    description: a.description,
    content: a.content,
    pageSlug: a.pageSlug,
    category: a.category,
    tags: a.tags ? a.tags.split("|").filter(Boolean) : [],
    featuredImage: a.featuredImage,
    images: (() => {
      try { return JSON.parse(a.images || "[]") as ArticleImage[]; } catch { return []; }
    })(),
    status: a.status,
    author: a.author,
    publishDate: a.publishDate.toISOString(),
    seoTitle: a.seoTitle,
    seoDescription: a.seoDescription,
    featured: a.featured,
    order: a.order,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
  }));

  return { settings, pages: pageData, articles };
}

export async function getSettings(): Promise<Record<string, string>> {
  await seedIfEmpty();
  const rows = await db.setting.findMany();
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) settings[r.key] = r.value;
  return settings;
}

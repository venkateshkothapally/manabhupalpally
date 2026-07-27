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

export interface LatestUpdateData {
  id: string;
  pageSlug: string;
  title: string;
  description: string | null;
  link: string;
  icon: string;
  badge: string | null;
  buttonText: string | null;
  priority: number;
  visible: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContentData {
  settings: Record<string, string>;
  pages: PageData[];
  articles: ArticleData[];
  socialLinks: SocialLinkData[];
  newspapers: NewspaperData[];
  legalPages: LegalPageData[];
  latestUpdates: LatestUpdateData[];
}

// ---------- Default settings ----------
const DEFAULT_SETTINGS: Record<string, string> = {
  siteName: "Venkat Insights",
  tagline: "Jobs · Education · Services · Insights",
  logoLetter: "Vi",
  footerAbout:
    "Your one-stop portal for government job notifications, entrance exams, government services, news, and useful tools — now fully managed from a central control panel.",
  contactEmail: "venkateshkothapally308@gmail.com",
  contactPhone: "updates soon",
  contactAddress: "Hyderabad, Telangana",
  footerLinks: "Privacy Policy|Terms of Service|Disclaimer",
  seoTitle: "Venkat Insights — Jobs, Education & Govt Services Portal",
  seoDescription:
    "One-stop portal for Government Jobs, Recruitment Notifications, Entrance Exams, Government Services, News, and Useful Tools.",
  // About page
  aboutName: "Venkat",
  aboutRole: "Founder & Developer",
  aboutBio: "Passionate about making government services, job notifications, and educational resources accessible to everyone in one place. Venkat Insights is built to simplify access to opportunities and information.",
  aboutPhoto: "",
  aboutEmail: "venkateshkothapally308@gmail.com",
  aboutPhone: "+91 9177086943",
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
  supportUpiId: "venkatinsights@ybl",
  supportBmcUrl: "#",
  // Theme
  defaultTheme: "light",
  // Floating datetime
  datetimeEnabled: "true",
  datetimePosition: "bottom-right",
  // Admin
  adminUsername: "Admin",
  adminPassword: "Venkat@83659",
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

  // ---- Social Links ----
  const socialDefaults = [
    { platform: "whatsapp", label: "WhatsApp", url: "https://wa.me/919177086943", icon: "💬" },
    { platform: "facebook", label: "Facebook", url: "https://www.facebook.com/venkatinsights", icon: "📘" },
    { platform: "instagram", label: "Instagram", url: "https://www.instagram.com/venkatinsights/", icon: "📷" },
    { platform: "twitter", label: "X (Twitter)", url: "https://x.com/venkatinsights", icon: "🐦" },
    { platform: "youtube", label: "YouTube", url: "https://www.youtube.com/venkyvenkat", icon: "▶️" },
    { platform: "telegram", label: "Telegram", url: "#", icon: "✈️" },
    { platform: "linkedin", label: "LinkedIn", url: "#", icon: "💼" },
    { platform: "github", label: "GitHub", url: "#", icon: "🐙" },
    { platform: "website", label: "Website", url: "#", icon: "🌐" },
    { platform: "email", label: "Email", url: "mailto:venkateshkothapally308@gmail.com", icon: "✉️" },
  ];
  for (let i = 0; i < socialDefaults.length; i++) {
    const s = socialDefaults[i];
    await db.socialLink.create({ data: { platform: s.platform, label: s.label, url: s.url, icon: s.icon, enabled: true, order: i } });
  }

  // ---- Newspapers ----
  const newspaperSeeds = [
    { name: "Eenadu", websiteUrl: "https://www.eenadu.net/", category: "telugu", language: "telugu", description: "Largest Telugu daily" },
    { name: "Sakshi", websiteUrl: "https://www.sakshi.com/", category: "telugu", language: "telugu", description: "Telugu news daily" },
    { name: "Andhra Jyothy", websiteUrl: "https://www.andhrajyothy.com/", category: "telugu", language: "telugu", description: "Telugu newspaper" },
    { name: "Namaste Telangana", websiteUrl: "https://www.namasthetelangaana.com/", category: "telugu", language: "telugu", description: "Telangana Telugu daily" },
    { name: "The Hindu", websiteUrl: "https://www.thehindu.com/", category: "english", language: "english", description: "National English daily" },
    { name: "Times of India", websiteUrl: "https://timesofindia.indiatimes.com/", category: "english", language: "english", description: "India's largest daily" },
    { name: "Indian Express", websiteUrl: "https://indianexpress.com/", category: "english", language: "english", description: "Investigative journalism" },
    { name: "Deccan Chronicle", websiteUrl: "https://www.deccanchronicle.com/", category: "english", language: "english", description: "South India focus" },
    { name: "Economic Times", websiteUrl: "https://economictimes.indiatimes.com/", category: "business", language: "english", description: "Business & markets" },
    { name: "Business Standard", websiteUrl: "https://www.business-standard.com/", category: "business", language: "english", description: "Finance & economy" },
  ];
  for (let i = 0; i < newspaperSeeds.length; i++) {
    const n = newspaperSeeds[i];
    await db.newspaper.create({ data: { ...n, order: i, status: "published" } });
  }

  // ---- Legal Pages ----
  const legalSeeds = [
    {
      slug: "privacy-policy",
      title: "Privacy Policy",
      icon: "🔒",
      content: "Privacy Policy\n\nLast updated: January 2025\n\n1. Information We Collect\nVenkat Insights ('we', 'us') collects minimal information necessary to provide our services. This includes email addresses voluntarily provided for newsletter subscriptions and anonymous browsing data for analytics.\n\n2. How We Use Your Information\n- To send job notifications and updates you've subscribed to\n- To improve our website content and user experience\n- To respond to your inquiries and support requests\n\n3. Information Sharing\nWe do not sell, rent, or share your personal information with third parties. We only disclose information when required by law.\n\n4. Cookies\nThis website uses essential cookies for theme preferences and bookmarks. No tracking cookies are used.\n\n5. Third-Party Links\nOur website contains links to external government and news websites. We are not responsible for the privacy practices of these external sites.\n\n6. Data Security\nWe implement appropriate security measures to protect your information from unauthorized access.\n\n7. Your Rights\nYou may request access to, correction of, or deletion of your personal data at any time by contacting us.\n\n8. Changes to This Policy\nWe may update this policy periodically. Continued use of the website constitutes acceptance of changes.\n\nContact: support@venkatinsights.in",
    },
    {
      slug: "terms-of-service",
      title: "Terms of Service",
      icon: "📋",
      content: "Terms of Service\n\nLast updated: January 2025\n\n1. Acceptance of Terms\nBy accessing Venkat Insights, you agree to these Terms of Service. If you do not agree, please discontinue use.\n\n2. Service Description\nVenkat Insights is a free informational portal providing government job notifications, entrance exam details, government service links, news, and utility tools.\n\n3. User Responsibilities\n- Use the website for lawful purposes only\n- Do not attempt to disrupt or compromise website security\n- Do not misuse or scrape content without permission\n\n4. Intellectual Property\nAll original content on this website is owned by Venkat Insights. Linked external content belongs to respective owners.\n\n5. Disclaimer of Liability\nThis website provides informational links only. We are not affiliated with any government body. Users must verify all information on official websites. We are not liable for any losses arising from use of this website.\n\n6. Third-Party Links\nExternal links are provided for convenience. We do not endorse and are not responsible for third-party content.\n\n7. Service Availability\nWe strive for 99% uptime but do not guarantee uninterrupted access. Maintenance may cause temporary outages.\n\n8. Changes to Terms\nWe reserve the right to modify these terms. Continued use after changes constitutes acceptance.\n\n9. Governing Law\nThese terms are governed by the laws of India. Disputes are subject to Hyderabad jurisdiction.\n\nContact: support@venkatinsights.in",
    },
    {
      slug: "disclaimer",
      title: "Disclaimer",
      icon: "⚠️",
      content: "Disclaimer\n\nLast updated: January 2025\n\n1. No Government Affiliation\nVenkat Insights is an independent informational website. We are NOT affiliated with, endorsed by, or connected to any government body, department, or agency. All trademarks belong to their respective owners.\n\n2. Information Accuracy\nWhile we strive to provide accurate and up-to-date information, we make no warranties or representations regarding completeness, accuracy, reliability, or timeliness. Information may change without notice.\n\n3. External Links\nThis website contains links to external websites (government portals, news sites, etc.). We have no control over the nature, content, and availability of these sites. Inclusion of links does not imply endorsement.\n\n4. Verify Before Acting\nUsers are strongly advised to:\n- Verify all job notifications on official websites before applying\n- Confirm exam dates and eligibility on official portals\n- Check government service requirements on official sites\n- Cross-check news from multiple sources\n\n5. No Liability\nUnder no circumstances shall Venkat Insights be liable for any direct, indirect, incidental, consequential, or punitive damages arising from:\n- Use of or inability to use this website\n- Inaccurate or incomplete information\n- Loss of data or opportunities\n- Actions taken based on website content\n\n6. Job Applications\nWe only provide links to official application portals. We do not process applications, collect fees, or guarantee employment. Never pay anyone claiming to guarantee a job.\n\n7. Tool Accuracy\nInteractive tools (calculators, generators) are provided for convenience. Results may not be 100% accurate. Verify critical calculations independently.\n\n8. User Responsibility\nUsers use this website at their own risk and are responsible for their actions and decisions.\n\nContact: support@venkatinsights.in",
    },
  ];
  for (let i = 0; i < legalSeeds.length; i++) {
    await db.legalPage.create({ data: { ...legalSeeds[i], order: i, visible: true } });
  }

  // ---- Latest Updates (cards at top of Jobs/Education/Govt pages) ----
  const updateSeeds = [
    { pageSlug: "jobs", title: "TSPSC Group 1 Notification 2025", description: "Applications open — last date 10 Feb 2025", link: "#", icon: "📢", badge: "NEW", buttonText: "Apply Now" },
    { pageSlug: "jobs", title: "SSC CGL 2025 Exam Schedule", description: "Tier 1 exam in June 2025 — check dates", link: "#", icon: "📅", badge: "UPDATE", buttonText: "View" },
    { pageSlug: "jobs", title: "RRB NTPC Result Declared", description: "Check your CBT 1 result now", link: "#", icon: "✅", badge: "RESULT", buttonText: "Check Result" },
    { pageSlug: "education", title: "TG EAPCET 2025 Counselling Started", description: "Register for web counselling before deadline", link: "#", icon: "🎓", badge: "NEW", buttonText: "Register" },
    { pageSlug: "education", title: "NEET UG 2025 Admit Cards Released", description: "Download your hall ticket from NTA website", link: "#", icon: "🎟️", badge: "HALL TICKET", buttonText: "Download" },
    { pageSlug: "education", title: "JEE Main 2025 Session 2 Results", description: "Results announced — check your score", link: "#", icon: "📊", badge: "RESULT", buttonText: "Check Score" },
    { pageSlug: "govt-services", title: "Aadhaar Free Update Deadline Extended", description: "Update documents free until March 2025", link: "#", icon: "🆔", badge: "ALERT", buttonText: "Update Now" },
    { pageSlug: "govt-services", title: "Passport Seva — New Appointment Slots", description: "Book your passport appointment online", link: "#", icon: "✈️", badge: "INFO", buttonText: "Book Slot" },
    { pageSlug: "govt-services", title: "Ration Card Online Application Open", description: "Apply for new food security card via MeeSeva", link: "#", icon: "🛒", badge: "NEW", buttonText: "Apply" },
  ];
  for (let i = 0; i < updateSeeds.length; i++) {
    await db.latestUpdate.create({ data: { ...updateSeeds[i], priority: i, visible: true, published: true } });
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

  // Fetch social links
  const socialRows = await db.socialLink.findMany({
    where: includeHidden ? undefined : { enabled: true },
    orderBy: { order: "asc" },
  });
  const socialLinks: SocialLinkData[] = socialRows.map((s) => ({
    id: s.id, platform: s.platform, label: s.label, url: s.url, icon: s.icon, enabled: s.enabled, order: s.order,
  }));

  // Fetch newspapers
  const newsRows = await db.newspaper.findMany({
    where: includeHidden ? undefined : { status: "published" },
    orderBy: { order: "asc" },
  });
  const newspapers: NewspaperData[] = newsRows.map((n) => ({
    id: n.id, name: n.name, logoUrl: n.logoUrl, websiteUrl: n.websiteUrl, pdfUrl: n.pdfUrl,
    description: n.description, category: n.category, language: n.language, status: n.status, order: n.order,
  }));

  // Fetch legal pages
  const legalRows = await db.legalPage.findMany({
    where: includeHidden ? undefined : { visible: true },
    orderBy: { order: "asc" },
  });
  const legalPages: LegalPageData[] = legalRows.map((l) => ({
    id: l.id, slug: l.slug, title: l.title, content: l.content, icon: l.icon, visible: l.visible, order: l.order,
  }));

  // Fetch latest updates
  const updateRows = await db.latestUpdate.findMany({
    where: includeHidden ? undefined : { visible: true, published: true },
    orderBy: { priority: "asc" },
  });
  const latestUpdates: LatestUpdateData[] = updateRows.map((u) => ({
    id: u.id, pageSlug: u.pageSlug, title: u.title, description: u.description, link: u.link,
    icon: u.icon, badge: u.badge, buttonText: u.buttonText, priority: u.priority,
    visible: u.visible, published: u.published,
    createdAt: u.createdAt.toISOString(), updatedAt: u.updatedAt.toISOString(),
  }));

  return { settings, pages: pageData, articles, socialLinks, newspapers, legalPages, latestUpdates };
}

export async function getSettings(): Promise<Record<string, string>> {
  await seedIfEmpty();
  const rows = await db.setting.findMany();
  const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) settings[r.key] = r.value;
  return settings;
}

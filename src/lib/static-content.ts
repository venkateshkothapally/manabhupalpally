// Static content fallback for Vercel/serverless environments where SQLite is unavailable.
// Builds the full ContentData tree from the hardcoded arrays in portal-data.ts.
// Used when Prisma/SQLite throws an error (e.g., on Vercel's ephemeral filesystem).

import type { ContentData, CardData, CategoryData, PageData, ArticleData, SocialLinkData, NewspaperData, LegalPageData, LatestUpdateData } from "@/lib/content";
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

const DEFAULT_SETTINGS: Record<string, string> = {
  siteName: "Venkat Insights",
  tagline: "Jobs · Education · Services · Insights",
  logoLetter: "V",
  footerAbout: "Your one-stop portal for government job notifications, entrance exams, government services, news, and useful tools — now fully managed from a central control panel.",
  contactEmail: "venkateshkothapally308@gmail.com",
  contactPhone: "9177086943",
  contactAddress: "Hyderabad, Telangana",
  footerLinks: "Privacy Policy|Terms of Service|Disclaimer",
  seoTitle: "Venkat Insights — Jobs, Education & Govt Services Portal",
  seoDescription: "One-stop portal for Government Jobs, Recruitment Notifications, Entrance Exams, Government Services, News, and Useful Tools.",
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
  supportTitle: "Support Venkat Insights",
  supportMessage: "If Venkat Insights has helped you find a job, exam, or service, consider supporting us.",
  supportThankYou: "Thank you for your support! Every contribution helps us maintain and improve this free resource for the community.",
  supportQrImage: "/uploads/phonepe-qr.jpeg",
  supportQrLabel: "Scan to Pay via UPI",
  supportUpiId: "venkatinsights@ybl",
  supportBmcUrl: "#",
  defaultTheme: "light",
  datetimeEnabled: "true",
  datetimePosition: "bottom-right",
  adminUsername: "admin",
  adminPassword: "admin123",
};

const NOW = new Date().toISOString();
const uid = (): string => `static-${Math.random().toString(36).slice(2, 10)}`;

function toCard(item: { title: string; summary?: string; url: string }): CardData {
  return {
    id: uid(),
    title: item.title,
    subtitle: item.summary || null,
    description: null,
    image: null,
    icon: null,
    link: item.url,
    buttonText: null,
    action: null,
    badge: null,
    featured: false,
    popular: false,
    isNew: false,
    verified: false,
    priority: 0,
    visible: true,
    published: true,
    archived: false,
    tags: [],
    keywords: [],
    createdAt: NOW,
    updatedAt: NOW,
  };
}

function toCardFromTool(t: { title: string; description: string; action: string }): CardData {
  return {
    id: uid(),
    title: t.title,
    subtitle: t.description,
    description: t.description,
    image: null,
    icon: null,
    link: "#",
    buttonText: null,
    action: t.action,
    badge: null,
    featured: false,
    popular: false,
    isNew: false,
    verified: false,
    priority: 0,
    visible: true,
    published: true,
    archived: false,
    tags: [],
    keywords: [],
    createdAt: NOW,
    updatedAt: NOW,
  };
}

function toCardFromAi(name: string, catTitle: string): CardData {
  return {
    id: uid(),
    title: name,
    subtitle: `AI tool for ${catTitle}`,
    description: `AI tool for ${catTitle}`,
    image: null,
    icon: null,
    link: "#",
    buttonText: null,
    action: null,
    badge: null,
    featured: false,
    popular: false,
    isNew: false,
    verified: false,
    priority: 0,
    visible: true,
    published: true,
    archived: false,
    tags: [],
    keywords: [],
    createdAt: NOW,
    updatedAt: NOW,
  };
}

function makeCategory(
  pageId: string,
  slug: string,
  title: string,
  subtitle: string | null,
  description: string | null,
  icon: string,
  cards: CardData[],
  order: number
): CategoryData {
  return {
    id: uid(),
    slug,
    title,
    subtitle,
    description,
    icon,
    color: "primary",
    visible: true,
    published: true,
    order,
    cards,
  };
}

function makePage(
  slug: string,
  title: string,
  subtitle: string,
  description: string,
  icon: string,
  isHome: boolean,
  categories: CategoryData[],
  order: number
): PageData {
  return {
    id: uid(),
    slug,
    title,
    subtitle,
    description,
    icon,
    color: "primary",
    isHome,
    visible: true,
    published: true,
    order,
    categories,
  };
}

// Build content from static data
export function buildStaticContent(): ContentData {
  const id = uid(); // dummy page ID for category references
  const pages: PageData[] = [];
  let order = 0;

  // ---- HOME page ----
  pages.push(makePage("home", "Home", "Dashboard", "Homepage aggregate view", "🏠", true, [], order++));

  // ---- JOBS page ----
  const jobsCats: CategoryData[] = [];
  let catOrder = 0;
  jobsCats.push(makeCategory(id, "latest-notifications", "Latest Job Notifications", "Quick access to the most recent recruitment updates", null, "🔔",
    latestNotifications.map(toCard), catOrder++));
  jobsCats.push(makeCategory(id, "results-downloads", "Results & Downloads", "Hall tickets, results, answer keys, and joining letters", null, "📄",
    resultsDownloads.map(toCard), catOrder++));
  for (const cat of jobCategories) {
    jobsCats.push(makeCategory(id, cat.id, cat.title, null, cat.items[0]?.summary || null, cat.icon,
      cat.items.map((i) => toCard({ title: i.title, summary: i.summary, url: i.url })), catOrder++));
  }
  pages.push(makePage("jobs", "Jobs & Recruitment Portal", "Latest Job Notifications",
    "Browse government job notifications across Telangana, Central, Railway, Banking, Defence, Judiciary, PSU, and Apprenticeship sectors.",
    "💼", false, jobsCats, order++));

  // ---- EDUCATION page ----
  const eduCats: CategoryData[] = [];
  catOrder = 0;
  for (const cat of educationSections) {
    eduCats.push(makeCategory(id, cat.id, cat.title, null, cat.items[0]?.summary || null, cat.icon,
      cat.items.map((i) => toCard({ title: i.title, summary: i.summary, url: i.url })), catOrder++));
  }
  pages.push(makePage("education", "Education & Entrance Exams", "Entrance Exams",
    "Telangana state entrance exams, medical, engineering, degree, PG admissions, research fellowships, teacher education, residential schools, scholarships, and national-level exams.",
    "🎓", false, eduCats, order++));

  // ---- GOVT SERVICES page ----
  const govtCats: CategoryData[] = [];
  catOrder = 0;
  for (const cat of governmentServices) {
    govtCats.push(makeCategory(id, cat.id, cat.title, null, cat.items[0]?.summary || null, cat.icon,
      cat.items.map((i) => toCard({ title: i.title, summary: i.summary, url: i.url })), catOrder++));
  }
  pages.push(makePage("govt-services", "Government Services", "Govt Services",
    "Access essential government services — Aadhaar, PAN, Passport, Food & Civil Supplies, Transport, Health, Agriculture, Utility bills, Gas booking, Emergency helplines, and quick portals.",
    "🌐", false, govtCats, order++));

  // ---- NEWS page ----
  const newsCats: CategoryData[] = [];
  catOrder = 0;
  newsCats.push(makeCategory(id, "telugu-epapers", "Telugu E-Papers", "తెలుగు ఈ-పేపర్లు", null, "📖",
    teluguEPapers.map((s) => toCard({ title: s.name, summary: s.tagline, url: s.url })), catOrder++));
  newsCats.push(makeCategory(id, "telugu-news", "Telugu News Websites", "తెలుగు వార్తా వెబ్‌సైట్లు", null, "📰",
    teluguNewsWebsites.map((s) => toCard({ title: s.name, summary: s.tagline, url: s.url })), catOrder++));
  newsCats.push(makeCategory(id, "english-epapers", "English E-Papers", "Read digital editions of leading English dailies", null, "📄",
    englishEPapers.map((s) => toCard({ title: s.name, summary: s.tagline, url: s.url })), catOrder++));
  newsCats.push(makeCategory(id, "english-news", "English News Websites", "Leading English news portals", null, "🌐",
    englishNewsWebsites.map((s) => toCard({ title: s.name, summary: s.tagline, url: s.url })), catOrder++));
  pages.push(makePage("news", "Newspapers & News Websites", "News & E-Papers",
    "Stay informed with Telugu and English e-papers and leading news websites.",
    "📰", false, newsCats, order++));

  // ---- TOOLS page ----
  const toolsCats: CategoryData[] = [];
  catOrder = 0;
  toolsCats.push(makeCategory(id, "pdf-tools", "PDF Tools", "Merge, split, compress, and convert PDF documents", null, "📄",
    pdfTools.map(toCardFromTool), catOrder++));
  toolsCats.push(makeCategory(id, "image-tools", "Image Tools", "Convert, resize, and transform images", null, "🖼️",
    imageTools.map(toCardFromTool), catOrder++));
  toolsCats.push(makeCategory(id, "calculators", "Calculators", "Financial, academic, and health calculators", null, "🧮",
    calculatorTools.map(toCardFromTool), catOrder++));
  toolsCats.push(makeCategory(id, "utility-tools", "Utility Tools", "Generators, counters, and converters", null, "⚙️",
    utilityTools.map(toCardFromTool), catOrder++));
  pages.push(makePage("tools", "Useful Tools & Utilities", "Tools",
    "Free online tools to simplify your daily tasks — PDF utilities, image converters, financial & academic calculators, and handy generators.",
    "🔧", false, toolsCats, order++));

  // ---- AI TOOLS page ----
  const aiCats: CategoryData[] = [];
  catOrder = 0;
  for (const cat of aiToolCategories) {
    const slug = cat.category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    aiCats.push(makeCategory(id, slug, cat.category, null, null, cat.icon,
      cat.tools.map((t) => toCardFromAi(t, cat.category)), catOrder++));
  }
  pages.push(makePage("ai-tools", "80+ AI Tools to Boost Productivity", "AI Tools",
    "A curated collection of AI tools across research, writing, design, video, automation, and more.",
    "🤖", false, aiCats, order++));

  // ---- Articles (static) ----
  const articles: ArticleData[] = [
    {
      id: uid(), slug: "tspsc-group-1-notification-2025",
      title: "TSPSC Group 1 Notification 2025 Released — Apply Now",
      description: "Telangana State Public Service Commission has released the Group 1 recruitment notification for 2025.",
      content: "The Telangana State Public Service Commission (TSPSC) has officially released the Group 1 recruitment notification for the year 2025.\n\n**Important Dates:**\n- Application Start: 15th January 2025\n- Last Date to Apply: 10th February 2025\n- Prelims Exam: March 2025\n\n**Eligibility:** Candidates must hold a Bachelor's degree from a recognized university. Age limit: 18-44 years.",
      pageSlug: "jobs",
      category: "Recruitment Update",
      tags: ["TSPSC", "Group 1", "Telangana", "Jobs"],
      featuredImage: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop",
      images: [{ url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=400&fit=crop", caption: "TSPSC Office Building", alt: "TSPSC office" }],
      status: "published",
      author: "Venkat Insights Team",
      publishDate: NOW,
      seoTitle: null,
      seoDescription: null,
      featured: true,
      order: 0,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: uid(), slug: "ssc-cgl-2025-exam-schedule",
      title: "SSC CGL 2025 Exam Schedule Announced",
      description: "Staff Selection Commission has announced the complete exam schedule for CGL 2025.",
      content: "The Staff Selection Commission (SSC) has released the official exam calendar for the Combined Graduate Level (CGL) Examination 2025.\n\n**Tier 1 Exam:** June 2025\n**Tier 2 Exam:** October 2025\n**Result Declaration:** December 2025",
      pageSlug: "jobs",
      category: "Exam Update",
      tags: ["SSC", "CGL", "Central", "Exam"],
      featuredImage: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=400&fit=crop",
      images: [{ url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=400&fit=crop", caption: "Exam Hall", alt: "Examination hall" }],
      status: "published",
      author: "Venkat Insights Team",
      publishDate: NOW,
      seoTitle: null,
      seoDescription: null,
      featured: false,
      order: 1,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: uid(), slug: "neet-ug-2025-counselling-guide",
      title: "NEET UG 2025 Counselling — Complete Step-by-Step Guide",
      description: "Everything you need to know about NEET UG 2025 counselling process.",
      content: "The NEET UG 2025 counselling process is conducted by the Medical Counselling Committee (MCC) for admission to MBBS and BDS courses across India.\n\n**Steps:**\n1. Registration on MCC website\n2. Choice filling and locking\n3. Seat allotment result\n4. Reporting to allotted college\n5. Document verification",
      pageSlug: "education",
      category: "Counselling Guide",
      tags: ["NEET", "Medical", "Counselling", "Education"],
      featuredImage: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=400&fit=crop",
      images: [{ url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=400&fit=crop", caption: "Medical College", alt: "Medical college building" }],
      status: "published",
      author: "Education Desk",
      publishDate: NOW,
      seoTitle: null,
      seoDescription: null,
      featured: true,
      order: 2,
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: uid(), slug: "aadhaar-update-deadline-2025",
      title: "Aadhaar Free Update Deadline Extended",
      description: "UIDAI has extended the free Aadhaar document update deadline.",
      content: "The Unique Identification Authority of India (UIDAI) has extended the deadline for free Aadhaar document updates to March 14, 2025.\n\n**How to Update:**\n1. Visit myaadhaar.uidai.gov.in\n2. Login with Aadhaar number and OTP\n3. Upload new identity and address proofs\n4. Submit — no fee charged",
      pageSlug: "govt-services",
      category: "Service Update",
      tags: ["Aadhaar", "UIDAI", "Update", "Free"],
      featuredImage: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=400&fit=crop",
      images: [{ url: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=400&fit=crop", caption: "Document Update", alt: "Documents" }],
      status: "published",
      author: "Govt Services Desk",
      publishDate: NOW,
      seoTitle: null,
      seoDescription: null,
      featured: false,
      order: 3,
      createdAt: NOW,
      updatedAt: NOW,
    },
  ];

  // ---- Social Links ----
  const socialLinks: SocialLinkData[] = [
    { id: uid(), platform: "whatsapp", label: "WhatsApp", url: "https://wa.me/9177086943", icon: "💬", enabled: true, order: 0 },
    { id: uid(), platform: "facebook", label: "Facebook", url: "#", icon: "📘", enabled: true, order: 1 },
    { id: uid(), platform: "instagram", label: "Instagram", url: "#", icon: "📷", enabled: true, order: 2 },
    { id: uid(), platform: "twitter", label: "X (Twitter)", url: "#", icon: "🐦", enabled: true, order: 3 },
    { id: uid(), platform: "youtube", label: "YouTube", url: "#", icon: "▶️", enabled: true, order: 4 },
    { id: uid(), platform: "telegram", label: "Telegram", url: "#", icon: "✈️", enabled: true, order: 5 },
    { id: uid(), platform: "linkedin", label: "LinkedIn", url: "#", icon: "💼", enabled: true, order: 6 },
    { id: uid(), platform: "github", label: "GitHub", url: "#", icon: "🐙", enabled: true, order: 7 },
    { id: uid(), platform: "website", label: "Website", url: "#", icon: "🌐", enabled: true, order: 8 },
    { id: uid(), platform: "email", label: "Email", url: "mailto:venkateshkothapally308@gmail.com", icon: "✉️", enabled: true, order: 9 },
  ];

  // ---- Newspapers ----
  const newspapers: NewspaperData[] = [
    { id: uid(), name: "Eenadu", logoUrl: null, websiteUrl: "https://www.eenadu.net/", pdfUrl: null, description: "Largest Telugu daily", category: "telugu", language: "telugu", status: "published", order: 0 },
    { id: uid(), name: "Sakshi", logoUrl: null, websiteUrl: "https://www.sakshi.com/", pdfUrl: null, description: "Telugu news daily", category: "telugu", language: "telugu", status: "published", order: 1 },
    { id: uid(), name: "Andhra Jyothy", logoUrl: null, websiteUrl: "https://www.andhrajyothy.com/", pdfUrl: null, description: "Telugu newspaper", category: "telugu", language: "telugu", status: "published", order: 2 },
    { id: uid(), name: "Namaste Telangana", logoUrl: null, websiteUrl: "https://www.namasthetelangaana.com/", pdfUrl: null, description: "Telangana Telugu daily", category: "telugu", language: "telugu", status: "published", order: 3 },
    { id: uid(), name: "The Hindu", logoUrl: null, websiteUrl: "https://www.thehindu.com/", pdfUrl: null, description: "National English daily", category: "english", language: "english", status: "published", order: 4 },
    { id: uid(), name: "Times of India", logoUrl: null, websiteUrl: "https://timesofindia.indiatimes.com/", pdfUrl: null, description: "India's largest daily", category: "english", language: "english", status: "published", order: 5 },
    { id: uid(), name: "Indian Express", logoUrl: null, websiteUrl: "https://indianexpress.com/", pdfUrl: null, description: "Investigative journalism", category: "english", language: "english", status: "published", order: 6 },
    { id: uid(), name: "Deccan Chronicle", logoUrl: null, websiteUrl: "https://www.deccanchronicle.com/", pdfUrl: null, description: "South India focus", category: "english", language: "english", status: "published", order: 7 },
    { id: uid(), name: "Economic Times", logoUrl: null, websiteUrl: "https://economictimes.indiatimes.com/", pdfUrl: null, description: "Business & markets", category: "business", language: "english", status: "published", order: 8 },
    { id: uid(), name: "Business Standard", logoUrl: null, websiteUrl: "https://www.business-standard.com/", pdfUrl: null, description: "Finance & economy", category: "business", language: "english", status: "published", order: 9 },
  ];

  // ---- Legal Pages ----
  const legalPages: LegalPageData[] = [
    {
      id: uid(),
      slug: "privacy-policy",
      title: "Privacy Policy",
      icon: "🔒",
      content: "Privacy Policy\n\nLast updated: January 2026\n\n1. Information We Collect\nVenkat Insights ('we', 'us') collects minimal information necessary to provide our services.\n\n2. How We Use Your Information\n- To send job notifications and updates you've subscribed to\n- To improve our website content and user experience\n- To respond to your inquiries and support requests\n\n3. Information Sharing\nWe do not sell, rent, or share your personal information with third parties.\n\n4. Cookies\nThis website uses essential cookies for theme preferences and bookmarks. No tracking cookies are used.\n\n5. Third-Party Links\nOur website contains links to external government and news websites.\n\n6. Data Security\nWe implement appropriate security measures to protect your information.\n\n7. Contact\nvenkateshkothapally308@gmail.com",
      visible: true,
      order: 0,
    },
    {
      id: uid(),
      slug: "terms-of-service",
      title: "Terms of Service",
      icon: "📋",
      content: "Terms of Service\n\nLast updated: January 2025\n\n1. Acceptance of Terms\nBy accessing Venkat Insights, you agree to these Terms of Service.\n\n2. Service Description\nVenkat Insights is a free informational portal providing government job notifications, entrance exam details, government service links, news, and utility tools.\n\n3. User Responsibilities\n- Use the website for lawful purposes only\n- Do not attempt to disrupt or compromise website security\n\n4. Intellectual Property\nAll original content on this website is owned by Venkat Insights.\n\n5. Disclaimer of Liability\nThis website provides informational links only. We are not affiliated with any government body.\n\n6. Contact\nvenkateshkothapally308@gmail.com",
      visible: true,
      order: 1,
    },
    {
      id: uid(),
      slug: "disclaimer",
      title: "Disclaimer",
      icon: "⚠️",
      content: "Disclaimer\n\nLast updated: January 2025\n\n1. No Government Affiliation\nVenkat Insights is an independent informational website. We are NOT affiliated with any government body.\n\n2. Information Accuracy\nWhile we strive to provide accurate information, we make no warranties regarding completeness or accuracy.\n\n3. External Links\nThis website contains links to external websites. We have no control over their content.\n\n4. No Liability\nUnder no circumstances shall Venkat Insights be liable for any damages arising from use of this website.\n\n5. Contact\nsupport@venkatinsights.in",
      visible: true,
      order: 2,
    },
  ];

  // ---- Latest Updates ----
  const latestUpdates: LatestUpdateData[] = [
    { id: uid(), pageSlug: "jobs", title: "TSPSC Group 1 Notification 2025", description: "Applications open — last date 10 Feb 2025", link: "#", icon: "📢", badge: "NEW", buttonText: "Apply Now", priority: 0, visible: true, published: true, createdAt: NOW, updatedAt: NOW },
    { id: uid(), pageSlug: "jobs", title: "SSC CGL 2025 Exam Schedule", description: "Tier 1 exam in June 2025 — check dates", link: "#", icon: "📅", badge: "UPDATE", buttonText: "View", priority: 1, visible: true, published: true, createdAt: NOW, updatedAt: NOW },
    { id: uid(), pageSlug: "education", title: "TG EAPCET 2025 Counselling", description: "Register for web counselling before deadline", link: "#", icon: "🎓", badge: "NEW", buttonText: "Register", priority: 2, visible: true, published: true, createdAt: NOW, updatedAt: NOW },
    { id: uid(), pageSlug: "education", title: "NEET UG 2025 Admit Cards", description: "Download your hall ticket from NTA website", link: "#", icon: "🎟️", badge: "HALL TICKET", buttonText: "Download", priority: 3, visible: true, published: true, createdAt: NOW, updatedAt: NOW },
    { id: uid(), pageSlug: "govt-services", title: "Aadhaar Free Update", description: "Update documents free until March 2025", link: "#", icon: "🆔", badge: "ALERT", buttonText: "Update Now", priority: 4, visible: true, published: true, createdAt: NOW, updatedAt: NOW },
  ];

  return {
    settings: DEFAULT_SETTINGS,
    pages,
    articles,
    socialLinks,
    newspapers,
    legalPages,
    latestUpdates,
  };
}


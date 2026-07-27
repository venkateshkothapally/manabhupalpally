// Comprehensive data for the Jobs & Recruitment Portal
// All data sourced from user requirements and uploaded files

export interface LinkItem {
  title: string;
  summary?: string;
  url: string;
}

export interface CategorySection {
  id: string;
  title: string;
  icon: string;
  items: LinkItem[];
}

// ============ LATEST JOB NOTIFICATIONS ============
export const latestNotifications: LinkItem[] = [
  { title: "Latest Recruitments", summary: "Latest Government Job Notifications", url: "#" },
  { title: "Apply Online", summary: "Online Applications", url: "#" },
  { title: "Hall Tickets", summary: "Download Admit Cards", url: "#" },
  { title: "Results", summary: "Recruitment Results", url: "#" },
  { title: "Answer Keys", summary: "Official Answer Keys", url: "#" },
  { title: "Merit Lists", summary: "Selection & Merit Lists", url: "#" },
];

// ============ JOB CATEGORIES ============
export const jobCategories: CategorySection[] = [
  {
    id: "telangana-govt",
    title: "Telangana Government Jobs",
    icon: "Landmark",
    items: [
      { title: "TSPSC Group 1", summary: "Gazetted Officer Recruitment", url: "#" },
      { title: "Know your TGPSC ID", summary: "Find your TGPSC registration ID", url: "https://websitenew.tgpsc.gov.in/tspscIdAadharNo" },
      { title: "TSPSC Group 2", summary: "Executive Posts", url: "#" },
      { title: "TSPSC Group 3", summary: "Departmental Recruitment", url: "#" },
      { title: "TSPSC Group 4", summary: "Junior Assistant Recruitment", url: "#" },
      { title: "TSPSC DAO", summary: "Divisional Accounts Officer", url: "#" },
      { title: "TSPSC AEE", summary: "Assistant Executive Engineer", url: "#" },
      { title: "TSPSC AE", summary: "Assistant Engineer", url: "#" },
      { title: "TSPSC Lecturer", summary: "Degree & Junior College Lecturer", url: "#" },
      { title: "Polytechnic Lecturer", summary: "Technical Education Recruitment", url: "#" },
      { title: "Junior Lecturer", summary: "Intermediate Education", url: "#" },
      { title: "Degree Lecturer", summary: "Degree College Recruitment", url: "#" },
      { title: "TG DSC", summary: "Teacher Recruitment", url: "https://tgdsc.aptonline.in/tgdsc/" },
      { title: "Police Recruitment", summary: "Constable & SI Recruitment", url: "#" },
      { title: "Forest Recruitment", summary: "Forest Department Jobs", url: "#" },
      { title: "High Court Recruitment", summary: "Judicial Jobs", url: "#" },
      { title: "Health Department Jobs", summary: "Medical & Health Recruitment", url: "#" },
      { title: "Municipal Jobs", summary: "Urban Local Body Recruitment", url: "#" },
    ],
  },
  {
    id: "central-govt",
    title: "Central Government Jobs",
    icon: "Building2",
    items: [
      { title: "UPSC Civil Services", summary: "IAS, IPS, IFS & Central Services", url: "https://www.upsc.gov.in/" },
      { title: "SSC CGL", summary: "Combined Graduate Level Exam", url: "https://ssc.gov.in/home/apply" },
      { title: "SSC CHSL", summary: "Higher Secondary Level Exam", url: "https://ssc.gov.in/home/apply" },
      { title: "SSC MTS", summary: "Multi Tasking Staff Recruitment", url: "https://ssc.gov.in/home/apply" },
      { title: "SSC GD", summary: "General Duty Constable", url: "https://ssc.gov.in/home/apply" },
      { title: "SSC JE", summary: "Junior Engineer Recruitment", url: "https://ssc.gov.in/home/apply" },
      { title: "SSC CPO", summary: "Sub Inspector Recruitment", url: "https://ssc.gov.in/home/apply" },
      { title: "SSC Stenographer", summary: "Steno Grade C & D", url: "https://ssc.gov.in/home/apply" },
    ],
  },
  {
    id: "railway-jobs",
    title: "Railway Jobs",
    icon: "TrainFront",
    items: [
      { title: "RRB NTPC", summary: "Non Technical Popular Categories", url: "https://rrbsecunderabad.gov.in/archive_type/employment-notices/" },
      { title: "RRB Group D", summary: "Level-1 Railway Jobs", url: "https://rrbsecunderabad.gov.in/archive_type/employment-notices/" },
      { title: "RRB JE", summary: "Junior Engineer Recruitment", url: "https://rrbsecunderabad.gov.in/archive_type/employment-notices/" },
      { title: "RRB ALP", summary: "Assistant Loco Pilot", url: "https://rrbsecunderabad.gov.in/archive_type/employment-notices/" },
      { title: "RRB Technician", summary: "Technician Recruitment", url: "https://rrbsecunderabad.gov.in/archive_type/employment-notices/" },
      { title: "Metro Rail Jobs", summary: "Metro Rail Recruitment", url: "#" },
    ],
  },
  {
    id: "banking-jobs",
    title: "Banking Jobs",
    icon: "Landmark",
    items: [
      { title: "SBI PO", summary: "Probationary Officer", url: "#" },
      { title: "SBI Clerk", summary: "Junior Associate Recruitment", url: "#" },
      { title: "SBI SO", summary: "Specialist Officer Recruitment", url: "#" },
      { title: "IBPS PO", summary: "Bank Probationary Officer", url: "#" },
      { title: "IBPS Clerk", summary: "Clerical Recruitment", url: "#" },
      { title: "IBPS SO", summary: "Specialist Officer", url: "#" },
      { title: "RBI Assistant", summary: "Reserve Bank Recruitment", url: "#" },
      { title: "RBI Grade B", summary: "Officer Recruitment", url: "#" },
      { title: "NABARD", summary: "Agriculture & Rural Development Bank", url: "#" },
    ],
  },
  {
    id: "defence-jobs",
    title: "Defence Jobs",
    icon: "Shield",
    items: [
      { title: "NDA", summary: "National Defence Academy", url: "https://nda.nic.in/" },
      { title: "CDS", summary: "Combined Defence Services", url: "https://upsconline.nic.in/" },
      { title: "AFCAT", summary: "Air Force Common Admission Test", url: "https://afcat.cdac.in/AFCAT/" },
      { title: "Agniveer Army", summary: "Indian Army Recruitment", url: "https://joinindianarmy.nic.in/index.htm" },
      { title: "Agniveer Navy", summary: "Indian Navy Recruitment", url: "https://joinindiannavy.gov.in/" },
      { title: "Agniveer Air Force", summary: "Indian Air Force Recruitment", url: "https://agnipathvayu.cdac.in/" },
      { title: "Indian Coast Guard", summary: "Coast Guard Recruitment", url: "https://joinindiancoastguard.cdac.in/" },
      { title: "CAPF", summary: "Central Armed Police Forces", url: "#" },
    ],
  },
  {
    id: "judiciary-jobs",
    title: "Judiciary Jobs",
    icon: "Scale",
    items: [
      { title: "High Court Jobs", summary: "Judicial appointments", url: "#" },
      { title: "District Court Jobs", summary: "District level judicial posts", url: "#" },
      { title: "Civil Judge Recruitment", summary: "Civil Judge posts", url: "#" },
      { title: "Public Prosecutor", summary: "Prosecution services", url: "#" },
    ],
  },
  {
    id: "psu-jobs",
    title: "PSU Jobs",
    icon: "Factory",
    items: [
      { title: "BHEL", summary: "Bharat Heavy Electricals Limited", url: "#" },
      { title: "BEL", summary: "Bharat Electronics Limited", url: "#" },
      { title: "HAL", summary: "Hindustan Aeronautics Limited", url: "#" },
      { title: "NTPC", summary: "National Thermal Power Corporation", url: "#" },
      { title: "ONGC", summary: "Oil & Natural Gas Corporation", url: "#" },
      { title: "GAIL", summary: "Gas Authority of India Limited", url: "#" },
      { title: "DRDO", summary: "Defence Research & Development Org", url: "#" },
      { title: "ISRO", summary: "Indian Space Research Organisation", url: "#" },
      { title: "ECIL", summary: "Electronics Corporation of India", url: "#" },
    ],
  },
  {
    id: "apprenticeships",
    title: "Apprenticeships & Internships",
    icon: "GraduationCap",
    items: [
      { title: "NATS", summary: "National Apprenticeship Training Scheme", url: "#" },
      { title: "NAPS", summary: "National Apprenticeship Promotion Scheme", url: "#" },
      { title: "DRDO Internship", summary: "Defence research internship", url: "#" },
      { title: "ISRO Internship", summary: "Space research internship", url: "#" },
      { title: "Railway Apprenticeship", summary: "Railway training program", url: "#" },
      { title: "BHEL Apprenticeship", summary: "BHEL training program", url: "#" },
      { title: "Singareni Apprenticeship", summary: "Singareni Collieries training", url: "#" },
    ],
  },
];

// ============ RESULTS & DOWNLOADS ============
export const resultsDownloads: LinkItem[] = [
  { title: "Hall Tickets", summary: "Download exam admit cards", url: "#" },
  { title: "Results", summary: "Check recruitment results", url: "#" },
  { title: "Answer Keys", summary: "Official answer keys", url: "#" },
  { title: "Selection Lists", summary: "Final selection lists", url: "#" },
  { title: "Merit Lists", summary: "Merit-based selections", url: "#" },
  { title: "Joining Letters", summary: "Appointment letters", url: "#" },
];

// ============ EDUCATION - ENTRANCE EXAMS ============
export const educationSections: CategorySection[] = [
  {
    id: "tg-entrance",
    title: "Telangana State Entrance Exams",
    icon: "FileText",
    items: [
      { title: "TG EAPCET", summary: "Engineering, Agriculture & Pharmacy", url: "https://eapcet.tgche.ac.in/" },
      { title: "TG PGECET Weboptions", summary: "PG Engineering, Agriculture & Pharmacy", url: "https://pgecetadm.tgche.ac.in/wo25/" },
      
      { title: "TG ECET", summary: "Diploma to B.Tech Admissions", url: "https://ecet.tgche.ac.in/" },
      { title: "TG ICET", summary: "MBA & MCA Admissions", url: "https://icet.tgche.ac.in/" },
      { title: "TG PGECET", summary: "M.Tech Admissions", url: "https://pgecet.tgche.ac.in/" },
      { title: "TG LAWCET", summary: "LLB Admissions", url: "https://lawcet.tgche.ac.in/" },
      { title: "TG PGLCET", summary: "LLM Admissions", url: "https://lawcet.tgche.ac.in/" },
      { title: "TG EdCET", summary: "B.Ed Admissions", url: "https://edcet.tgche.ac.in/" },
      { title: "TG PECET", summary: "Physical Education Courses", url: "https://pecet.tgche.ac.in/" },
      { title: "TG CPGET", summary: "Post Graduate Admissions", url: "https://cpget.tgche.ac.in" },
      { title: "TG POLYCET", summary: "Diploma Admissions", url: "https://tgpolycet.nic.in/default.aspx" },
      { title: "TG DEECET", summary: "D.El.Ed Admissions", url: "https://deecet.cdse.telangana.gov.in/TSDEECET/TSDEECET_HomePage.aspx" },
      { title: "TOSS Admissions", summary: "Telangana Open School", url: "https://www.telanganaopenschool.org/" },
      { title: "CUET", summary: "Common University Entrance Test (UG)", url: "https://cuet.nta.nic.in" },
      { title: "UGC NET", summary: "Assistant Professor & JRF Eligibility", url: "https://ugcnet.nta.nic.in" },
      { title: "JEE MAINS", summary: "Engineering/Architecture Admissions", url: "https://jeemain.nta.nic.in" },
      { title: "CMAT", summary: "Common Management Admission Test", url: "https://cmat.nta.nic.in/" },
    ],
  },
  {
    id: "medical",
    title: "Medical & Health Sciences",
    icon: "Stethoscope",
    items: [
      { title: "NEET UG", summary: "MBBS & BDS Admissions", url: "https://neet.nta.nic.in/" },
      { title: "NEET All Services", summary: "Entrance & Screening Tests", url: "https://nbe.edu.in" },
      { title: "NEET PG", summary: "Post Graduate Medical Admissions", url: "https://natboard.edu.in/viewnbeexam?exam=neetpg" },
      { title: "NEET MDS", summary: "Dental PG Admissions", url: "https://natboard.edu.in/viewnbeexam?exam=neetmds" },
      { title: "NEET SS", summary: "Super Specialty Admissions", url: "https://natboard.edu.in/viewnbeexam?exam=neetss" },
      { title: "NEET FET", summary: "Fellowship Entrance Test", url: "https://natboard.edu.in/viewnbeexam?exam=fet" },
      { title: "AIIMS Nursing", summary: "Nursing Admissions", url: "https://www.aiimsexams.ac.in/" },
      { title: "AIIMS Paramedical", summary: "Paramedical Admissions", url: "https://aiimsbibinagar.edu.in/BSc_Paramedical.html" },
      { title: "KNRUHS UG Admissions", summary: "Medical UG Admissions", url: "https://www.knruhs.telangana.gov.in/" },
      { title: "KNRUHS PG Admissions", summary: "Medical PG Admissions", url: "https://www.knruhs.telangana.gov.in/admission-notifications/" },
      { title: "B.Sc Nursing", summary: "Nursing Admissions", url: "https://hmis.telangana.gov.in/APNMC/fee.html" },
      { title: "Pharmacy Admissions", summary: "B.Pharmacy & Pharm-D", url: "https://eapcet.tgche.ac.in/" },
      { title: "AYUSH Admissions", summary: "Ayurveda, Yoga, Unani, Siddha", url: "https://aaccc.gov.in/counselling-admissions/" },
    ],
  },
  {
    id: "engineering",
    title: "Engineering & Technology",
    icon: "Cpu",
    items: [
      { title: "TG EAPCET", summary: "Engineering Admissions", url: "https://eapcet.tgche.ac.in" },
      { title: "TG ECET", summary: "Lateral Entry Admissions", url: "https://ecet.tgche.ac.in/" },
      { title: "TG PGECET", summary: "M.Tech Admissions", url: "https://pgecet.tgche.ac.in/" },
      { title: "JEE Main", summary: "National Engineering Entrance", url: "https://jeemain.nta.nic.in" },
      { title: "JEE Advanced", summary: "IIT Admissions", url: "https://jeeadv.ac.in/" },
      { title: "Polytechnic Admissions", summary: "Diploma Courses", url: "https://tgpolycet.nic.in/" },
      { title: "RGUKT Basar Admissions", summary: "IIIT Basar & Mahabubnagar", url: "https://www.rgukt.ac.in/" },
    ],
  },
  {
    id: "degree",
    title: "Degree Admissions",
    icon: "BookOpen",
    items: [
      { title: "TG DOST", summary: "Degree Online Services Telangana", url: "https://dost.cgg.gov.in/welcome.do" },
      { title: "Distance Degree Admissions", summary: "Distance Education Programs", url: "https://www.braou.ac.in/" },
      { title: "Open University Admissions", summary: "Kakatiya University CDOE", url: "https://sdlceku.co.in/" },
      { title: "PGRRCDE Distance Education", summary: "Osmania University Distance", url: "http://www.oucde.net/" },
    ],
  },
  {
    id: "pg-admissions",
    title: "Post Graduate Admissions",
    icon: "GraduationCap",
    items: [
      { title: "TG CPGET", summary: "Common PG Entrance Test", url: "https://cpget.tgche.ac.in" },
      { title: "CUET PG", summary: "National Level PG Entrance", url: "https://exams.nta.nic.in/cuet-pg/" },
      { title: "TG ICET", summary: "MBA & MCA Admissions", url: "https://icet.tgche.ac.in/" },
      { title: "TG PGECET", summary: "M.Tech, M.Pharmacy Entrance", url: "https://pgecet.tgche.ac.in/" },
      { title: "KNRUHS PG Admissions", summary: "MD, MS, MDS Admissions", url: "https://www.knruhs.telangana.gov.in/" },
      { title: "TG PGLCET", summary: "LL.M PG Law Entrance", url: "https://lawcet.tgche.ac.in/" },
    ],
  },
  {
    id: "research",
    title: "Research & PhD",
    icon: "FlaskConical",
    items: [
      { title: "UGC NET", summary: "JRF & Assistant Professor Eligibility", url: "https://ugcnet.nta.nic.in/" },
      { title: "CSIR NET", summary: "Science Research Eligibility", url: "https://csirnet.nta.nic.in/" },
      { title: "GATE 2026", summary: "Graduate Aptitude Test in Engineering", url: "https://gate2026.iitg.ac.in/" },
      { title: "GPAT 2026", summary: "Pharmacy Entrance Test", url: "https://cdn3.digialm.com/EForms/configuredHtml/1815/97323/Index.html" },
      { title: "NIMCET 2026", summary: "NIT MCA Admissions", url: "https://nimcet.admissions.nic.in/" },
      { title: "AIAPGET 2026", summary: "AYUSH PG Entrance Test", url: "https://exams.nta.nic.in/aiapget/" },
      { title: "ICAR AICE JRF/SRF", summary: "Agricultural Research Fellowships", url: "https://exams.nta.nic.in/icar/" },
    ],
  },
  {
    id: "doctoral",
    title: "Doctoral Fellowships",
    icon: "Award",
    items: [
      { title: "AICTE ADF", summary: "AICTE Doctoral Fellowship", url: "https://www.aicte.gov.in/schemes/students-development-schemes/ADF-Scheme" },
      { title: "AICTE APF", summary: "AICTE Productization Fellowship", url: "https://yukti.mic.gov.in/aicte-fellowship" },
      { title: "DAE DDFS", summary: "DAE Doctoral Fellowship Scheme", url: "https://www.barc.gov.in/careers/ddfs.html" },
      { title: "BARC", summary: "Bhabha Atomic Research Centre", url: "https://barcocesexam.in/" },
      { title: "DBT JRF", summary: "Biotechnology JRF Programme", url: "https://www.dbtjrf.gov.in" },
      { title: "PRL JRF", summary: "Physical Research Laboratory JRF", url: "https://www.prl.res.in/prl-eng/opportunities/jrf_internal_funded" },
      { title: "INSPIRE", summary: "Innovation in Science Pursuit", url: "https://online-inspire.gov.in/" },
    ],
  },
  {
    id: "teacher-edu",
    title: "Teacher Education",
    icon: "Users",
    items: [
      { title: "TG TET", summary: "Teacher Eligibility Test", url: "https://tgtet.aptonline.in/UI/HomePage/HomePage.aspx" },
      { title: "CTET", summary: "Central Teacher Eligibility Test", url: "https://ctet.nic.in/" },
      { title: "TG DSC", summary: "Teacher Recruitment", url: "https://tgdsc.aptonline.in/tgdsc/" },
      { title: "TG EdCET", summary: "B.Ed Entrance Exam", url: "https://edcet.tgche.ac.in/" },
      { title: "TG DEECET", summary: "Diploma in Elementary Education", url: "https://deecet.cdse.telangana.gov.in/TSDEECET/TSDEECET_HomePage.aspx" },
    ],
  },
  {
    id: "residential",
    title: "Residential School Admissions",
    icon: "School",
    items: [
      { title: "TGSWREIS", summary: "Social Welfare Residential Schools", url: "https://tgswreis.telangana.gov.in/" },
      { title: "TTWREIS Admissions", summary: "Tribal Welfare Schools", url: "https://tstwreis.in/" },
      { title: "MJPTBCWREIS Admissions", summary: "BC Welfare Schools", url: "https://mjptbcadmissions.org/" },
      { title: "TREI-RB", summary: "Residential Educational Institutions", url: "https://treirb.cgg.gov.in/home" },
      { title: "TMREIS Admissions", summary: "Minority Residential Schools", url: "https://cet.cgg.gov.in/tmreis/" },
      { title: "RGUKT Admissions", summary: "IIIT Basar & Mahabubnagar", url: "https://www.rgukt.ac.in/" },
      { title: "TGSWRJC CET", summary: "Social Welfare Junior Colleges", url: "https://tgrjc.cgg.gov.in/TGRJCWEB/" },
      { title: "KGBV Admissions", summary: "Kasturba Gandhi Balika Vidyalaya", url: "https://www.kgbv.telangana.gov.in/KGBV/" },
      { title: "Navodaya Admissions", summary: "Jawahar Navodaya Vidyalaya", url: "https://navodaya.gov.in/nvsgov.html" },
      { title: "Sainik School Admissions", summary: "Military School Admissions", url: "https://exams.nta.nic.in/sainik-school-society/" },
    ],
  },
  {
    id: "scholarships",
    title: "Scholarships",
    icon: "Wallet",
    items: [
      { title: "Telangana ePASS", summary: "Fee Reimbursement & Scholarships", url: "https://telanganaepass.cgg.gov.in/" },
      { title: "National Scholarship Portal", summary: "Central Government Scholarships", url: "https://scholarships.gov.in/" },
      { title: "Pragati Scholarship", summary: "Scholarship for Girls", url: "https://scholarships.gov.in/Students" },
      { title: "Saksham Scholarship", summary: "Differently Abled Students", url: "https://scholarships.gov.in/Students" },
      { title: "PM YASASVI", summary: "OBC/EBC/DNT Scholarship", url: "https://socialjustice.gov.in/schemes/101" },
      { title: "INSPIRE Scholarship", summary: "Science Students Scholarship", url: "https://online-inspire.gov.in/" },
      { title: "Minority Scholarship", summary: "Minority Welfare Scholarship", url: "https://www.minorityaffairs.gov.in/" },
    ],
  },
  {
    id: "national-exams",
    title: "National Level Exams",
    icon: "ClipboardList",
    items: [
      { title: "UPSC Civil Services", summary: "IAS, IPS, IFS Recruitment", url: "https://www.upsc.gov.in/" },
      { title: "SSC CGL", summary: "Combined Graduate Level", url: "https://ssc.gov.in/home/apply" },
      { title: "RRB NTPC", summary: "Railway Non-Technical", url: "https://rrbsecunderabad.gov.in/archive_type/employment-notices/" },
      { title: "NDA", summary: "National Defence Academy", url: "https://nda.nic.in/" },
      { title: "CDS", summary: "Combined Defence Services", url: "https://upsconline.nic.in/" },
      { title: "AFCAT", summary: "Air Force Common Admission Test", url: "https://afcat.cdac.in/AFCAT/" },
      { title: "Agniveer", summary: "Agnipath Scheme Recruitment", url: "https://joinindianarmy.nic.in/index.htm" },
      { title: "CUET UG", summary: "Common University Entrance Test", url: "https://cuet.nta.nic.in/" },
      { title: "CUET PG", summary: "PG Entrance Test", url: "https://exams.nta.nic.in/cuet-pg/" },
      { title: "CAT", summary: "Common Admission Test", url: "https://cgat.gov.in/" },
      { title: "XAT", summary: "Xavier Admission Test", url: "https://xatonline.in/" },
      { title: "CMAT", summary: "Common Management Admission Test", url: "https://cmat.nta.nic.in/" },
    ],
  },
];

// ============ GOVERNMENT SERVICES ============
export const governmentServices: CategorySection[] = [
  {
    id: "aadhaar",
    title: "Aadhaar Services",
    icon: "Fingerprint",
    items: [
      { title: "UIDAI", summary: "Official Aadhaar portal", url: "https://uidai.gov.in/" },
      { title: "My Aadhaar", summary: "Aadhaar online services", url: "https://myaadhaar.uidai.gov.in/" },
      { title: "Download Aadhaar", summary: "Get your e-Aadhaar", url: "https://myaadhaar.uidai.gov.in/genricDownloadAadhaar/en/" },
      { title: "Check Aadhaar Status", summary: "Track application status", url: "https://myaadhaar.uidai.gov.in/CheckAadhaarStatus/en" },
      { title: "Lock/Unlock Aadhaar", summary: "Secure your Aadhaar", url: "https://myaadhaar.uidai.gov.in/lock-unlock-aadhaar/en" },
      { title: "Enrolment Forms", summary: "Download forms", url: "https://uidai.gov.in/en/my-aadhaar/downloads/enrolment-and-update-forms.html" },
    ],
  },
  {
    id: "pan",
    title: "PAN Services",
    icon: "CreditCard",
    items: [
      { title: "PAN Apply", summary: "Apply for new PAN card", url: "https://tinpan.proteantech.in/" },
      { title: "Download e-PAN", summary: "Get electronic PAN", url: "https://onlineservices.proteantech.in/paam/requestAndDownloadEPAN.html" },
      { title: "Reprint PAN Card", summary: "Reprint your PAN", url: "https://onlineservices.proteantech.in/paam/ReprintEPan.html" },
      { title: "PAN Status", summary: "Track PAN application", url: "https://tin.tin.proteantech.in/pantan/StatusTrack.html" },
    ],
  },
  {
    id: "passport",
    title: "Passport Services",
    icon: "Plane",
    items: [
      { title: "Passport Seva", summary: "Official passport portal", url: "https://www.passportindia.gov.in/" },
      { title: "Passport Application", summary: "Apply for passport", url: "https://www.passportindia.gov.in/psp/Apply" },
      { title: "Tatkaal Passport", summary: "Fast-track passport", url: "https://www.passportindia.gov.in/psp/TatkaalPassports" },
      { title: "Police Clearance Certificate", summary: "PCC application", url: "https://www.passportindia.gov.in/psp/ApplyPCC" },
      { title: "Track Application", summary: "Track passport status", url: "https://www.passportindia.gov.in/psp/trackApplicationService" },
      { title: "Book Appointment", summary: "Schedule passport appointment", url: "https://www.passportindia.gov.in/psp/checkAppointmentAvailibility" },
    ],
  },
  {
    id: "food",
    title: "Food & Civil Supplies",
    icon: "ShoppingBasket",
    items: [
      { title: "Ration Card Download", summary: "Download food security card", url: "https://epds.telangana.gov.in/FoodSecurityAct/?wicket:bookmarkablePage=:nic.fsc.foodsecurity.FscSearch" },
      { title: "Food Security Card Search", summary: "Search FSC details", url: "https://epds.telangana.gov.in/FoodSecurityAct/" },
      { title: "National Food Security Portal", summary: "NFSA portal", url: "https://nfsa.gov.in/portal/State_Food_Portals" },
      { title: "Mera Ration App", summary: "One Nation One Ration Card", url: "https://play.google.com/store/apps/details?id=com.nic.onenationonecard" },
      { title: "Download FSC Card", summary: "Food Security Card", url: "https://epds.telangana.gov.in/FoodSecurityAct/?wicket:bookmarkablePage=:nic.fsc.foodsecurity.FscSearch" },
    ],
  },
  {
    id: "transport",
    title: "Telangana Transport Services",
    icon: "Car",
    items: [
      { title: "Driving Licence", summary: "DL search & info", url: "https://tgtransport.net/TGCFSTONLINE/Reports/OnlineLicenceSearch.aspx" },
      { title: "Learner Licence Slot Booking", summary: "Book LL test slot", url: "https://tgtransport.net/TGCFSTONLINE/LL/TestCenter.aspx" },
      { title: "DL Slot Booking", summary: "Book driving test", url: "https://tgtransport.net/TGCFSTONLINE/DL/OnlineDL.aspx" },
      { title: "Application Status", summary: "Track application", url: "https://tgtransport.net/TGCFSTONLINE/OnlineTransactions/OnlineApplicationStatus.aspx" },
      { title: "PUCC Certificate", summary: "Pollution certificate", url: "https://puc.parivahan.gov.in/puc/views/PucCertificate.xhtml" },
      { title: "Vehicle Search", summary: "Vehicle details", url: "https://tgtransport.net/TGCFSTONLINE/Reports/VehicleRegistrationSearch.aspx" },
      { title: "RC Download", summary: "Download Registration Certificate", url: "https://vahan.parivahan.gov.in/vahanservice/vahan/ui/onlineservice/form_print_Rc.xhtml" },
      { title: "Challan Payment", summary: "Pay traffic challan", url: "https://echallan.tspolice.gov.in/publicview/" },
      { title: "Permit Services", summary: "Vehicle permits", url: "https://tgtransport.net/TGCFSTONLINE/OnlineTransactions/PermitOnline.aspx" },
    ],
  },
  {
    id: "health",
    title: "Health Services",
    icon: "HeartPulse",
    items: [
      { title: "Rajiv Aarogyasri", summary: "Health insurance scheme", url: "https://aarogyasri.telangana.gov.in/" },
      { title: "Ayushman Bharat", summary: "PM health scheme", url: "https://beneficiary.nha.gov.in/" },
      { title: "Create ABHA Card", summary: "Health ID card", url: "https://abdm.gov.in/" },
      { title: "Register ABHA", summary: "ABHA registration", url: "https://abha.abdm.gov.in/" },
      { title: "Vaccination Certificate", summary: "CoWIN portal", url: "https://www.cowin.gov.in/" },
      { title: "Blood Bank Search", summary: "Find blood banks", url: "https://eraktkosh.in/" },
      { title: "Hospital Search", summary: "Empanelled hospitals", url: "https://hospitals.pmjay.gov.in/" },
      { title: "Cheyutha Pension Search", summary: "Pension scheme", url: "https://www.cheyutha.telangana.gov.in/SSPTG/UserInterface/Portal/GeneralSearch.aspx" },
    ],
  },
  {
    id: "agriculture",
    title: "Agriculture & Land Services",
    icon: "Wheat",
    items: [
      { title: "PM Kisan", summary: "Farmer support scheme", url: "https://pmkisan.gov.in/" },
      { title: "Rythu Bharosa", summary: "Telangana farmer scheme", url: "https://rythubharosa.telangana.gov.in/" },
      { title: "Bhubharati", summary: "Land records portal", url: "https://bhubharati.telangana.gov.in/homePage?lang=en" },
      { title: "Know Land Status", summary: "Check land status", url: "https://bhubharati.telangana.gov.in/knowLandStatus" },
      { title: "Application Status", summary: "Track application", url: "https://bhubharati.telangana.gov.in/ApplicationStatus" },
      { title: "GIS Maps", summary: "Land GIS maps", url: "https://bhubharati.telangana.gov.in/gis/" },
    ],
  },
  {
    id: "utility",
    title: "Utility Services",
    icon: "Plug",
    items: [
      { title: "Electricity Bill Payment", summary: "Pay electricity bills", url: "https://tgnpdcl.com/Menu/OnlinePayBIll" },
      { title: "Electricity Bill Enquiry", summary: "Check bill details", url: "https://tgnpdcl.com/Menu/KnowYourBillLT" },
      { title: "New Service Registration", summary: "Apply for new connection", url: "https://tgnpdcl.com/Menu/ServiceRequest" },
      { title: "Property Tax", summary: "Pay property tax", url: "https://cdma.cgg.gov.in/cdma_arbs/CDMA_PG/PTMenu" },
      { title: "Water Bill Payment", summary: "Municipal water bills", url: "https://cdma.cgg.gov.in/cdma_arbs/CDMA_PG/WTMenu" },
      { title: "CDMA Portal", summary: "Municipal services", url: "https://emunicipal.telangana.gov.in/" },
    ],
  },
  {
    id: "gas",
    title: "Gas Booking Services",
    icon: "Flame",
    items: [
      { title: "Bharat Gas Booking", summary: "Book Bharat Gas cylinder", url: "https://my.ebharatgas.com/" },
      { title: "HP Gas Booking", summary: "Book HP Gas cylinder", url: "https://myhpgas.in/" },
      { title: "Indane Gas Booking", summary: "Book Indane Gas cylinder", url: "https://cx.indianoil.in/" },
    ],
  },
  {
    id: "emergency",
    title: "Emergency Services",
    icon: "Siren",
    items: [
      { title: "Police", summary: "Helpline: 100", url: "tel:100" },
      { title: "Fire", summary: "Helpline: 101", url: "tel:101" },
      { title: "Ambulance", summary: "Helpline: 102", url: "tel:102" },
      { title: "Emergency", summary: "Helpline: 108", url: "tel:108" },
      { title: "Child Help", summary: "Helpline: 1098", url: "tel:1098" },
      { title: "Cyber Crime", summary: "Helpline: 1930", url: "tel:1930" },
    ],
  },
  {
    id: "portals",
    title: "Quick Government Portals",
    icon: "Globe",
    items: [
      { title: "MeeSeva", summary: "Telangana citizen services", url: "https://tg.meeseva.telangana.gov.in/" },
      { title: "Bhubharati", summary: "Land records", url: "https://bhubharati.telangana.gov.in/" },
      { title: "TGPSC", summary: "Telangana Public Service Commission", url: "https://www.tgpsc.gov.in/" },
      { title: "TG Transport", summary: "Transport department", url: "https://tgtransport.net/" },
      { title: "TG Police", summary: "Telangana Police", url: "https://www.tspolice.gov.in/" },
    ],
  },
];

// ============ NEWSPAPERS & NEWS ============
export interface NewsSource {
  name: string;
  tagline?: string;
  url: string;
}

export const teluguEPapers: NewsSource[] = [
  { name: "Eenadu", tagline: "ఈనాడు", url: "https://epaper.eenadu.net/" },
  { name: "Sakshi", url: "https://epaper.sakshi.com/" },
  { name: "Andhra Jyothy", url: "https://epaper.andhrajyothy.com/" },
  { name: "Namaste Telangana", url: "https://epaper.ntnews.com/" },
  { name: "Visala Andhra", url: "https://epaper.visalaandhra.com/" },
  { name: "Vaartha", url: "https://epaper.vaartha.com/" },
  { name: "Telangana Today", url: "https://epaper.telanganatoday.com/" },
  { name: "Mana Telangana", url: "https://epaper.manatelangana.news/" },
  { name: "Nava Telangana", url: "https://epaper.navatelangana.com/" },
  { name: "Andhra Prabha", url: "https://www.andhraprabha.com/" },
  { name: "Surya", url: "https://www.suryaa.com/" },
  {name : "Telangana veena", url: "https://epaper.telanganaveena.in/"},
];

export const teluguNewsWebsites: NewsSource[] = [
  { name: "Eenadu", url: "https://www.eenadu.net/" },
  { name: "Sakshi", url: "https://www.sakshi.com/" },
  { name: "Andhra Jyothy", url: "https://www.andhrajyothy.com/" },
  { name: "Namasthe Telangana", url: "https://www.namasthetelangaana.com/" },
  { name: "Mana Telangana", url: "https://www.manatelangana.news/" },
];

export const englishEPapers: NewsSource[] = [
  { name: "The Hindu", url: "https://epaper.thehindu.com/" },
  { name: "Times of India", url: "https://epaper.timesgroup.com/" },
  { name: "Deccan Chronicle", url: "https://epaper.deccanchronicle.com/" },
];

export const englishNewsWebsites: NewsSource[] = [
  { name: "The Hindu", tagline: "Analytical Journalism", url: "https://www.thehindu.com/" },
  { name: "Times of India", tagline: "India's Largest Daily", url: "https://timesofindia.indiatimes.com/" },
  { name: "Indian Express", tagline: "Investigative Reporting", url: "https://indianexpress.com/" },
  { name: "Deccan Chronicle", tagline: "South India Focus", url: "https://www.deccanchronicle.com/" },
  { name: "Hindustan Times", tagline: "National Daily", url: "https://www.hindustantimes.com/" },
  { name: "New Indian Express", tagline: "Southern Coverage", url: "https://www.newindianexpress.com/" },
  { name: "Economic Times", tagline: "Business & Markets", url: "https://economictimes.indiatimes.com/" },
  { name: "The Hans India", tagline: "Telangana & AP News", url: "https://www.thehansindia.com/" },
  { name: "Business Standard", tagline: "Finance & Economy", url: "https://www.business-standard.com/" },
];

// ============ USEFUL TOOLS ============
export interface ToolItem {
  title: string;
  description: string;
  type: "pdf" | "image" | "calculator" | "utility";
  action: string;
}

export const pdfTools: ToolItem[] = [
  { title: "Merge PDF", description: "Combine multiple PDFs into one", type: "pdf", action: "merge-pdf" },
  { title: "Split PDF", description: "Split a PDF into multiple files", type: "pdf", action: "split-pdf" },
  { title: "Compress PDF", description: "Reduce PDF file size", type: "pdf", action: "compress-pdf" },
  { title: "PDF to Word", description: "Convert PDF to editable Word", type: "pdf", action: "pdf-to-word" },
  { title: "Word to PDF", description: "Convert Word document to PDF", type: "pdf", action: "word-to-pdf" },
];

export const imageTools: ToolItem[] = [
  { title: "Image Converter", description: "Convert between image formats", type: "image", action: "image-converter" },
  { title: "Image Resizer", description: "Resize images to any dimension", type: "image", action: "image-resizer" },
  { title: "JPG to PNG", description: "Convert JPG to PNG format", type: "image", action: "jpg-to-png" },
  { title: "PNG to JPG", description: "Convert PNG to JPG format", type: "image", action: "png-to-jpg" },
  { title: "WebP Converter", description: "Convert to/from WebP", type: "image", action: "webp-converter" },
  { title: "HEIC Converter", description: "Convert HEIC to JPG/PNG", type: "image", action: "heic-converter" },
];

export const calculatorTools: ToolItem[] = [
  { title: "Age Calculator", description: "Calculate exact age from birthdate", type: "calculator", action: "age-calculator" },
  { title: "Percentage Calculator", description: "Calculate percentages easily", type: "calculator", action: "percentage-calculator" },
  { title: "BMI Calculator", description: "Body Mass Index calculator", type: "calculator", action: "bmi-calculator" },
  { title: "EMI Calculator", description: "Loan EMI calculator", type: "calculator", action: "emi-calculator" },
  { title: "GPA Calculator", description: "Grade Point Average calculator", type: "calculator", action: "gpa-calculator" },
  { title: "CGPA Calculator", description: "Cumulative GPA calculator", type: "calculator", action: "cgpa-calculator" },
];

export const utilityTools: ToolItem[] = [
  { title: "QR Code Generator", description: "Generate QR codes instantly", type: "utility", action: "qr-generator" },
  { title: "Barcode Generator", description: "Create barcodes for products", type: "utility", action: "barcode-generator" },
  { title: "Password Generator", description: "Generate secure passwords", type: "utility", action: "password-generator" },
  { title: "Text Counter", description: "Count words, characters, lines", type: "utility", action: "text-counter" },
  { title: "Unit Converter", description: "Convert between units", type: "utility", action: "unit-converter" },
  { title: "Color Picker", description: "Pick and convert colors", type: "utility", action: "color-picker" },
];

// ============ AI TOOLS ============
export interface AIToolCategory {
  category: string;
  icon: string;
  tools: string[];
}

export const aiToolCategories: AIToolCategory[] = [
  { category: "Research", icon: "Search", tools: ["ChatGPT", "Copilot", "Gemini", "Abacus", "Perplexity"] },
  { category: "Image", icon: "Image", tools: ["Fotor", "Dalle 3", "Stability AI", "Midjourney", "Microsoft Designer"] },
  { category: "Copywriting", icon: "PenLine", tools: ["Rytr", "Copy AI", "Writesonic", "Adcreative AI"] },
  { category: "Writing", icon: "PenTool", tools: ["Jasper", "HIX AI", "Jenny AI", "Textblaze", "Quillbot"] },
  { category: "Website", icon: "Globe", tools: ["10Web", "Durable", "Framer", "Style AI"] },
  { category: "Video", icon: "Video", tools: ["Klap", "Opus", "Eightify", "InVideo", "HeyGen", "Runway", "ImgCreator AI", "Morphstudio"] },
  { category: "Meeting", icon: "Users", tools: ["Tldv", "Otter", "Noty AI", "Fireflies"] },
  { category: "SEO", icon: "TrendingUp", tools: ["VidIQ", "Seona AI", "BlogSEO", "Keywrds AI"] },
  { category: "Chatbot", icon: "Bot", tools: ["Droxy", "Chatbase", "Mutual Info", "Chatsimple"] },
  { category: "Presentation", icon: "Presentation", tools: ["Decktopus", "Slides AI", "Gamma AI", "Designs AI", "Beautiful AI"] },
  { category: "Automation", icon: "Zap", tools: ["Make", "Zapier", "Xembly", "Bardeen"] },
  { category: "Prompts", icon: "MessageSquare", tools: ["FlowGPT", "Alicent AI", "PromptBox", "Promptbase", "Snack Prompt"] },
  { category: "UI/UX", icon: "Layers", tools: ["Figma", "Uizard", "UiMagic", "Photoshop"] },
  { category: "Design", icon: "Palette", tools: ["Canva", "Flair AI", "Designify", "Clipdrop", "Autodraw", "Magician Design"] },
  { category: "Logo Generator", icon: "Shapes", tools: ["Looka", "Designs AI", "Brandmark", "Stockimg AI", "Namecheap"] },
  { category: "Audio", icon: "Volume2", tools: ["Lovo AI", "Eleven Labs", "Songburst AI", "Adobe Podcast"] },
  { category: "Productivity", icon: "Rocket", tools: ["Merlin", "Tinywow", "Notion AI", "Adobe Sensei", "Personal AI"] },
  { category: "Social Media", icon: "Share2", tools: ["Tapilo", "Typefully", "Hypefury", "TweetHunter"] },
];

// ============ SETTINGS OPTIONS ============
export const settingsOptions = {
  themes: ["Light", "Dark", "System"],
  languages: ["English", "తెలుగు (Telugu)", "हिन्दी (Hindi)"],
  fontSizes: ["Small", "Medium", "Large"],
};

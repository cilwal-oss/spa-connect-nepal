import {
  Briefcase, Megaphone, ShoppingCart, GraduationCap, Users, Gem, ClipboardCheck, LineChart, Settings2, Utensils,
  Tags, HeartHandshake, Route, FileText, ShieldCheck, Layers, Gauge, Network, Search, Globe, Star, Target,
  PenTool, BarChart3, MessagesSquare, Sparkles, Building2, Hotel, Store, UserCheck, BookOpen, Cpu,
} from "lucide-react";

// Placeholder contact details carried over from the Stitch design — replace with real ones.
export const CONTACT = {
  address: "Heritage Plaza, Level 4, Durbarmarg, Kathmandu 44600, Nepal",
  whatsapp: "+977 980 123 4567",
  email: "concierge@spaconnectnepal.com",
};

export const NAV = [
  { key: "about", label: "About", to: "/#about" },
  {
    key: "services", label: "Services", children: [
      { to: "/consultancy", label: "Business Consultancy", desc: "Strategy, operations & performance" },
      { to: "/digital-marketing", label: "Digital Marketing", desc: "Brand, social, SEO & campaigns" },
      { to: "/luxury-advisory", label: "Luxury Advisory", desc: "For resorts, hotels & premium spas" },
      { to: "/hr-workforce", label: "HR & Workforce", desc: "Recruitment, placement & HR systems" },
      { to: "/assessment", label: "Business Assessment", desc: "Free diagnostic & personalised report" },
    ],
  },
  { key: "academy", label: "Academy", to: "/training" },
  { key: "shop", label: "E-commerce", to: "/shop" },
  { key: "insights", label: "Insights", to: "/insights" },
  { key: "contact", label: "Contact", to: "/contact" },
];

export const PILLARS = [
  { key: "digital", title: "Digital Marketing", sub: "Grow Your Brand", to: "/digital-marketing", icon: Megaphone },
  { key: "consultancy", title: "Business Consultancy", sub: "Discuss Your Business", to: "/consultancy", icon: Briefcase },
  { key: "shop", title: "E-commerce", sub: "Explore the Marketplace", to: "/shop", icon: ShoppingCart },
  { key: "training", title: "Training & Education", sub: "Explore Learning", to: "/training", icon: GraduationCap },
  { key: "hr", title: "HR Services", sub: "Find the Right People", to: "/hr-workforce", icon: Users },
];

export const AUDIENCES = [
  { title: "Spa & Wellness Centres", text: "Day spas and urban wellness centres looking for consistent quality and growth.", icon: Sparkles },
  { title: "Salons & Beauty Clinics", text: "Salons and aesthetic clinics building brand, retention and team skills.", icon: Star },
  { title: "Hotels & Resorts", text: "Hospitality operators planning, repositioning or improving their spa.", icon: Hotel },
  { title: "Professionals & Students", text: "Therapists and aspiring professionals seeking training and careers.", icon: UserCheck },
  { title: "Training Institutes", text: "Academies partnering on curriculum, placement and trainer development.", icon: BookOpen },
  { title: "Industry Suppliers", text: "Brands and distributors reaching the wellness industry through our network.", icon: Store },
];

export const SOLUTIONS = [
  { title: "Business Consultancy", text: "Setup, audits, SOPs, revenue and pricing strategy.", icon: Briefcase, to: "/consultancy" },
  { title: "Digital Marketing", text: "Brand strategy, social media, SEO and lead generation.", icon: Megaphone, to: "/digital-marketing" },
  { title: "HR & Workforce", text: "Recruitment, job placement, HR policies and retention.", icon: Users, to: "/hr-workforce" },
  { title: "Training & Education", text: "Courses for therapists, managers and business owners.", icon: GraduationCap, to: "/training" },
  { title: "Luxury Advisory", text: "Concept, guest experience and pre-opening for premium spas.", icon: Gem, to: "/luxury-advisory" },
  { title: "Technology & AI", text: "Assessment tools, CRM and automation for smarter operations.", icon: Cpu, to: "/assessment" },
];

export const CONSULTANCY = [
  { title: "Spa Business Setup & Development", text: "Concept, location, layout, equipment and launch planning for new spas.", icon: Building2 },
  { title: "Business Performance Assessment", text: "A structured review of revenue, utilisation, team and guest metrics.", icon: Gauge },
  { title: "Operational Audits", text: "On-site review of daily operations, hygiene, scheduling and controls.", icon: ClipboardCheck },
  { title: "Revenue Optimisation", text: "Find hidden revenue in room utilisation, retail and off-peak demand.", icon: LineChart },
  { title: "Menu Engineering", text: "Shape a focused treatment menu that is easier to sell and deliver.", icon: Utensils },
  { title: "Pricing Strategy", text: "Price for healthy margins using cost per treatment hour and market position.", icon: Tags },
  { title: "Customer Retention & Loyalty", text: "Memberships, packages and follow-up systems that bring guests back.", icon: HeartHandshake },
  { title: "Guest Journey Optimisation", text: "Map every touchpoint from first enquiry to post-visit follow-up.", icon: Route },
  { title: "SOP Development", text: "Clear standard procedures for treatments, front desk and hygiene.", icon: FileText },
  { title: "Service Quality Assessment", text: "Mystery visits and quality checks against your own standards.", icon: ShieldCheck },
  { title: "Business Restructuring", text: "Reorganise teams, services and costs when the model is not working.", icon: Layers },
  { title: "Management Systems", text: "Reporting, booking, inventory and KPI dashboards that run the business.", icon: Settings2 },
  { title: "Performance Improvement", text: "Ongoing advisory with monthly reviews and action tracking.", icon: Target },
];

export const OBSTACLES = [
  { title: "Starting a New Business", text: "Planning a new spa or wellness concept and need a validated plan, layout and budget.", cta: "Diagnose launch path" },
  { title: "Operational Challenges", text: "Daily operations rely on a few individuals; quality drops when they are away.", cta: "Systematise daily flow" },
  { title: "Quality & Service Standards", text: "Guest experience varies between therapists and shifts.", cta: "Calibrate protocols" },
  { title: "People & Team Management", text: "Talent gaps, therapist turnover or unclear incentive structures.", cta: "Restructure retention" },
  { title: "Business Performance & Margins", text: "Busy calendar but disappointing bottom line.", cta: "Audit margins" },
  { title: "Compliance & Documentation", text: "Missing hygiene documentation, handbooks or SOPs.", cta: "Build documentation" },
];

export const DIGITAL = [
  { title: "Brand Strategy", text: "Positioning, messaging pillars, tone of voice and visual identity guidance.", icon: Sparkles },
  { title: "Social Media Management", text: "Instagram, Facebook, TikTok and LinkedIn content, posting and community.", icon: MessagesSquare },
  { title: "Content Marketing", text: "Photography, video, reels, copywriting and storytelling for your brand.", icon: PenTool },
  { title: "Performance Marketing", text: "Meta and Google campaigns aimed at bookings, not just likes.", icon: Target },
  { title: "Website Development", text: "Fast, mobile-friendly websites with clear booking paths.", icon: Globe },
  { title: "SEO", text: "Local search, Google Business Profile and content that helps you get found.", icon: Search },
  { title: "Online Reputation Management", text: "Review generation, monitoring and professional responses.", icon: Star },
  { title: "Digital Campaign Management", text: "Seasonal and festival campaigns planned and run end to end.", icon: Megaphone },
  { title: "Lead Generation", text: "Landing pages, forms and WhatsApp funnels that capture enquiries.", icon: Network },
  { title: "Marketing Performance Reporting", text: "Monthly reports that show what is working and what to change.", icon: BarChart3 },
];

export const BUILDER = [
  { cat: "Digital Strategy & Consultation", items: [
    ["Digital marketing audit", "Review of current assets, funnels and spend."],
    ["Business digital strategy", "Multi-channel roadmap with clear goals."],
    ["Competitor analysis", "Benchmark pricing, content and positioning."],
    ["Marketing planning", "Seasonal campaign calendar and launch plan."],
  ] },
  { cat: "Brand Strategy", items: [
    ["Brand positioning", "Distinct narrative, messaging pillars and tone of voice."],
    ["Visual identity refresh", "Logo usage, colours and brand guidelines."],
  ] },
  { cat: "Social Media Management", items: [
    ["Facebook management", "Community, engagement and organic reach."],
    ["Instagram management", "Curated feed, stories and highlights."],
    ["TikTok management", "Short-form storytelling and showcases."],
    ["YouTube management", "Long-form videos, tours and video SEO."],
    ["LinkedIn management", "B2B partnerships and corporate wellness."],
    ["Community management", "Inquiry replies and review moderation."],
  ] },
  { cat: "Creative Content Production", items: [
    ["Photography", "On-location photography of your space and team."],
    ["Videography", "Promotional films and walk-throughs."],
    ["Reels & short-form video", "Fast, authentic behind-the-scenes content."],
    ["Graphic design", "Menus, brochures and social creatives."],
    ["Copywriting & storytelling", "Service descriptions, newsletters and web copy."],
  ] },
  { cat: "Performance Marketing & Paid Advertising", items: [
    ["Meta advertising", "Facebook & Instagram booking campaigns."],
    ["Google advertising", "Search and display campaigns for high intent."],
    ["Lead generation", "Inquiry funnels for treatments and packages."],
    ["Retargeting campaigns", "Re-engage past visitors and enquiries."],
  ] },
  { cat: "Website Development & SEO", items: [
    ["Website development", "A new or redesigned website with booking."],
    ["Landing page development", "Focused pages for campaigns and offers."],
    ["Local SEO & Google Business Profile", "Get found in local search and maps."],
  ] },
  { cat: "Reputation, Automation & Reporting", items: [
    ["Online reputation management", "Review generation and response."],
    ["WhatsApp business automation", "Quick replies, catalogues and follow-ups."],
    ["Marketing performance reporting", "Monthly dashboard and review call."],
  ] },
];

export const LUXURY = [
  { title: "Luxury Spa Concept Development", text: "A distinctive concept rooted in place, culture and your guest profile.", icon: Gem },
  { title: "Spa Positioning & Branding", text: "Name, story, identity and market position for a premium audience.", icon: Sparkles },
  { title: "Guest Experience Design", text: "Arrival, ritual and departure moments designed in detail.", icon: Route },
  { title: "Service Portfolio Development", text: "Signature rituals and a balanced menu that fits your space and team.", icon: Layers },
  { title: "Spa Operational Strategy", text: "Staffing model, scheduling, systems and controls for premium delivery.", icon: Settings2 },
  { title: "Luxury Service Standards", text: "Written standards and training that make excellence repeatable.", icon: ShieldCheck },
  { title: "Revenue Strategy", text: "Pricing, packages, retail and occupancy strategy for the property.", icon: LineChart },
  { title: "Pre-Opening Consultancy", text: "Timeline, procurement, recruitment and soft-opening support.", icon: ClipboardCheck },
];

export const HR = [
  { title: "Recruitment Support", text: "Sourcing and screening therapists, receptionists and managers.", icon: Users },
  { title: "Job Placement", text: "Matching trained professionals with suitable employers.", icon: UserCheck },
  { title: "Workforce Planning", text: "Right team size and skills mix for your treatment rooms and hours.", icon: Gauge },
  { title: "Job Descriptions", text: "Clear role definitions, responsibilities and KPIs.", icon: FileText },
  { title: "HR Policies", text: "Handbooks, leave, conduct and commission policies.", icon: ShieldCheck },
  { title: "Performance Management", text: "Appraisals, targets and feedback routines.", icon: Target },
  { title: "Staff Training", text: "In-house skills refreshers and service standards training.", icon: GraduationCap },
  { title: "Employee Retention", text: "Incentives, recognition and career paths that keep good people.", icon: HeartHandshake },
  { title: "HR System Development", text: "Attendance, payroll inputs and records set up properly.", icon: Settings2 },
];

export const TRAINING_AUDIENCES = ["Aspiring spa professionals", "Existing therapists", "Spa and salon managers", "Business owners", "Hospitality professionals", "Training institutes"];

export const LEAD_STAGES = ["New Lead", "Contacted", "Qualified", "Consultation", "Proposal Sent", "Negotiation", "Converted", "Lost"];

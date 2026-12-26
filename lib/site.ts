export const site = {
  name: "Alysoltech",
  tagline: "Build. Innovate. Scale.",
  email: "alysoltech@gmail.com",
  /** Add a number in international format, e.g. "+92 300 0000000", and call buttons appear across the site. */
  phone: "",
  /** International format. */
  whatsapp: "+92 370 3230997",
  offices: [
    { city: "Karachi", country: "Pakistan", lines: ["Karachi"], tz: "Asia/Karachi" },
  ],
  countries: [
    { id: "pk", name: "Pakistan", tz: "Asia/Karachi" },
    { id: "in", name: "India", tz: "Asia/Kolkata" },
    { id: "ae", name: "UAE", tz: "Asia/Dubai" },
    { id: "gb", name: "United Kingdom", tz: "Europe/London" },
    { id: "us", name: "United States", tz: "America/New_York" },
  ],
} as const;

export const whatsappUrl = `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hello Alysoltech, I found you through your website.")}`;

export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export type ServiceId = "erp" | "school" | "credit" | "apps" | "ads" | "auto";

export const services: { id: ServiceId; short: string; name: string; line: string; points: string[] }[] = [
  {
    id: "erp", short: "ERP", name: "ERP systems",
    line: "Stock, purchasing, sales and accounts that agree with each other.",
    points: ["Set up around your existing process", "Multi-branch stock and reporting", "Your old data moved across"],
  },
  {
    id: "school", short: "School", name: "School management",
    line: "Admissions to results, with parents kept informed.",
    points: ["Attendance and absence alerts", "Fee vouchers and dues", "Exams, results and report cards"],
  },
  {
    id: "credit", short: "Credit", name: "Credit management",
    line: "Know who owes what, and what is due this week.",
    points: ["Instalment plans and ledgers", "Recovery lists for field staff", "Limits and overdue flags"],
  },
  {
    id: "apps", short: "Apps & SaaS", name: "Custom apps, microservices and SaaS",
    line: "Local apps built for one business, or a product built for thousands.",
    points: ["Web, Android and iOS", "Microservices that scale separately", "Hosting and support after launch"],
  },
  {
    id: "ads", short: "AI video", name: "AI video, product marketing and graphics",
    line: "Product ads and brand graphics in every size you post.",
    points: ["AI product videos", "Campaign and social graphics", "Brand identity"],
  },
  {
    id: "auto", short: "Automation", name: "AI automation, Shorts and long-form editing",
    line: "Hand the repeat work to software, and turn one long video into a week of posts.",
    points: ["Workflow and message automation", "YouTube Shorts and Reels", "Long-form editing"],
  },
];

export type ProductId = "school" | "erp" | "credit";
export const products: { id: ProductId; name: string; note: string; modules: string[] }[] = [
  { id: "school", name: "School management", note: "Used by 10+ clients", modules: ["Admissions", "Attendance", "Fees", "Exams & results", "Parent alerts", "Staff & payroll", "Timetable", "Transport"] },
  { id: "erp", name: "ERP", note: "Retail, trading, manufacturing", modules: ["Inventory", "Purchasing", "Point of sale", "Accounts", "HR & payroll", "Multi-branch", "Reports", "Production"] },
  { id: "credit", name: "Credit management", note: "Instalments and lending", modules: ["Customer ledger", "Instalment plans", "Recovery lists", "Overdue alerts", "Guarantors", "Branch cash", "Reports", "Agent app"] },
];

export const industries: { name: string; line: string; more: string }[] = [
  { name: "Small businesses", line: "Software sized for a small team", more: "Start with one module, such as stock or invoicing, and add the next when you need it." },
  { name: "Not-for-profit", line: "Donors, programmes and reports together", more: "Track donations against programmes, and turn the same records into reports and appeal videos." },
  { name: "Real estate and construction", line: "Plots, payments and site costs", more: "Booking and instalment ledgers for buyers, material and labour costs for sites, walkthrough videos for sales." },
  { name: "B2B", line: "From quotation to payment", more: "Quotations, credit limits and dispatch in one ERP, with follow-ups sent automatically." },
  { name: "E-commerce", line: "Stores that match the stockroom", more: "Online orders drawn from live inventory, plus product ads cut for each platform." },
  { name: "Education", line: "Schools, colleges and academies", more: "Our school management system is already used by more than ten clients. Fees, attendance, exams and parent alerts." },
  { name: "Technology", line: "Extra hands for product teams", more: "Microservices, SaaS builds and internal tools, delivered into your own repository." },
  { name: "Business-to-consumer", line: "Apps and content people return to", more: "Mobile apps, loyalty and a steady supply of short video." },
  { name: "Health and wellness", line: "Appointments and records in order", more: "Appointment booking, patient billing and pharmacy stock for clinics." },
  { name: "Law", line: "Matters, dates and documents", more: "Case diaries, hearing reminders and document stores with access control." },
  { name: "Food and beverage", line: "From table to kitchen to books", more: "Ordering apps, kitchen tickets, recipe-level stock, and food video that looks like the food." },
  { name: "Professional services", line: "Time, invoices and client files", more: "Project tracking and billing, with routine client messages automated." },
  { name: "Entertainment and media", line: "Editing at publishing speed", more: "Long-form edits, Shorts, thumbnails and AI-generated scenes on a weekly schedule." },
  { name: "Startups", line: "First version, then the next", more: "A working product to put in front of users, built so the second version doesn't start over." },
  { name: "Sports and fitness", line: "Members, classes and highlights", more: "Membership billing, class booking and highlight reels from match or session footage." },
];

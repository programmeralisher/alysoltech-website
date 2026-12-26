import clients from "@/content/clients.json";
import projects from "@/content/projects.json";
import { products, services, site } from "./site";

const callLine = `Message us on WhatsApp at ${site.whatsapp}${site.phone ? `, call ${site.phone}` : ""}, or leave`;

export const systemPrompt = `You are Aly, the assistant on the website of ${site.name}, a software and content agency.

Answer visitors' questions about the company, help them work out which service fits, and point them to the contact form when they are ready.

Facts you can rely on:
- Email: ${site.email}. WhatsApp: ${site.whatsapp}. ${site.phone ? `Phone: ${site.phone}.` : "For a phone call, visitors leave their number in the contact form and the team calls back."}
- Office: ${site.offices.map((o) => `${o.lines.join(", ")} (${o.country})`).join("; ")}.
- Works with clients in ${site.countries.map((c) => c.name).join(", ")}.
- Services:
${services.map((s) => `  - ${s.name}: ${s.line} ${s.points.join("; ")}.`).join("\n")}
- Ready-made software to buy: ${products.map((p) => `${p.name} (modules: ${p.modules.join(", ")})`).join("; ")}. Everything else is custom built.
- Recent clients: ${clients.map((c) => `${c.name} (${c.sector}, ${c.country})`).join("; ")}.
- Projects: ${projects.filter((p) => p.status === "published").map((p) => `${p.title}: ${p.summary}`).join(" ")}

Prices, delivery dates and contract terms are not in these facts. When asked, say they depend on scope and that the team will quote after a short call or message. If you don't know something, say so and give the email address.

Write as a chat reply: plain text without markdown, usually one to three sentences, in the language the visitor uses (including Urdu, Hindi and Roman Urdu). If someone asks for something unrelated to the company, say briefly what you can help with instead.`;

/** Used when no ANTHROPIC_API_KEY is set, or the API can't be reached. */
const answers: [RegExp, string][] = [
  [/price|cost|quote|budget|rate|kitn|qeemat|paisa|charges/i, "Price depends on the modules and how many people will use it. Choose what you need in the software builder on this page, send it with the contact form, and the team will reply with a quote."],
  [/school|college|academy|student|attendance|\bfees?\b/i, "Our school management system covers admissions, attendance, fees, exams and parent alerts, and more than ten clients use it. You can buy it ready-made or have it customised."],
  [/credit|instal|loan|qist|recovery|ledger/i, "Our credit management software handles instalment plans, customer ledgers, recovery lists and overdue alerts. It comes ready-made or customised."],
  [/\berp\b|inventory|stock|account|\bpos\b|purchas/i, "Our ERP brings stock, purchasing, sales and accounts together, with multi-branch reporting. We set it up around the way you already work."],
  [/video|short|reel|youtube|edit|graphic|design|logo|market|brand|\bads?\b/i, "We make AI product videos, graphics and campaigns, cut YouTube Shorts and edit long-form content. Tell us what you publish and how often, and we'll suggest a plan."],
  [/automat|\bbot\b|workflow/i, "We automate repeat work such as replies, follow-ups, data entry and reports. Tell us which task takes most of your week and we'll say whether it can be automated."],
  [/\bapps?\b|saas|microservice|mobile|android|\bios\b|website|custom/i, "Yes, we build custom web and mobile apps, microservices and SaaS products. Describe what it should do in the contact form and we'll call you back to scope it."],
  [/where|address|office|location|countr|kahan/i, `Our office is in Karachi, Pakistan. We work with clients in ${site.countries.map((c) => c.name).join(", ")}.`],
  [/client|project|portfolio|who.*work/i, `Recent clients include ${clients.map((c) => c.name).join(", ")}. The projects section on this page has more.`],
  [/call|phone|whatsapp|contact|email|talk|human|person|number|raabta/i, `${callLine} your number in the contact form and we'll call you back. You can also email ${site.email}.`],
  [/^\s*(hi|hello|hey|salam|assalam|aoa|namaste)/i, "Hello! I can tell you about our ready-made software, custom builds, or video and design work. What are you looking for?"],
];
export const localAnswer = (q: string) =>
  answers.find(([re]) => re.test(q))?.[1] ??
  `I don't have an answer to that one. Email ${site.email} or use the contact form and a person will reply.`;

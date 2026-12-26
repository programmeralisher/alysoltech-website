import { limited } from "@/lib/limit";
import { site } from "@/lib/site";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  if (limited(req, "contact", 5, 10 * 60_000)) return Response.json({ error: `Too many messages. Please email ${site.email}.` }, { status: 429 });
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return Response.json({ error: "The form didn't arrive. Please try again." }, { status: 400 });
  if (clean(b.website, 50)) return Response.json({ ok: true }); // hidden field: only bots fill it

  const f = {
    name: clean(b.name, 100).replace(/[\r\n]+/g, " "), email: clean(b.email, 200), phone: clean(b.phone, 40),
    topic: clean(b.topic, 100).replace(/[\r\n]+/g, " "), message: clean(b.message, 4000),
  };
  if (!f.name || !f.message) return Response.json({ error: "Please add your name and a message." }, { status: 400 });
  const emailOk = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(f.email);
  if (f.email && !emailOk) return Response.json({ error: "That email address doesn't look right." }, { status: 400 });
  if (!f.email && !f.phone) return Response.json({ error: "Please add an email or phone number so we can reply." }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ mailto: true }, { status: 503 });
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Alysoltech website <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO || site.email],
      ...(emailOk && { reply_to: f.email }),
      subject: `${f.topic || "Website enquiry"}: ${f.name}`,
      text: `Name: ${f.name}\nEmail: ${f.email || "-"}\nPhone: ${f.phone || "-"}\nAbout: ${f.topic || "-"}\n\n${f.message}`,
    }),
  }).catch(() => null);
  if (!res?.ok) {
    console.error("contact: Resend answered", res?.status, await res?.text().catch(() => ""));
    return Response.json({ mailto: true }, { status: 502 });
  }
  return Response.json({ ok: true });
}

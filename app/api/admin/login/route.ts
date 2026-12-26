import { adminReady, checkPassword, startSession } from "@/lib/auth";
import { limited } from "@/lib/limit";

export async function POST(req: Request) {
  if (limited(req, "login", 8, 15 * 60_000)) return Response.json({ error: "Too many tries. Wait 15 minutes." }, { status: 429 });
  if (!adminReady()) return Response.json({ error: "Set ADMIN_PASSWORD (12 characters or more) first." }, { status: 503 });
  const b = await req.json().catch(() => null);
  if (typeof b?.password !== "string" || !checkPassword(b.password)) return Response.json({ error: "Wrong password." }, { status: 401 });
  await startSession();
  return Response.json({ ok: true });
}

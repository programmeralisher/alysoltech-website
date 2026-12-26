import { randomBytes } from "node:crypto";
import { isAdmin } from "@/lib/auth";
import { StoreError, writeUpload } from "@/lib/store";

const MAX = 3 * 1024 * 1024;
const kind = (b: Buffer) =>
  b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? "jpg"
  : b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? "png"
  : b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP" ? "webp"
  : null;

export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Please log in again." }, { status: 401 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose an image first." }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Images can be up to 3 MB." }, { status: 413 });
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = kind(bytes);
  if (!ext) return Response.json({ error: "Use a JPG, PNG or WebP image." }, { status: 415 });
  try {
    return Response.json({ url: await writeUpload(`${Date.now()}-${randomBytes(3).toString("hex")}.${ext}`, bytes) });
  } catch (e) {
    if (e instanceof StoreError) return Response.json({ error: e.message }, { status: e.status });
    console.error("admin upload:", e);
    return Response.json({ error: "The image could not be saved." }, { status: 500 });
  }
}

import { isAdmin } from "@/lib/auth";
import { isContentName, validate } from "@/lib/content";
import { mode, readContent, StoreError, writeContent } from "@/lib/store";

type Ctx = { params: Promise<{ name: string }> };

async function handle(ctx: Ctx, run: (name: Parameters<typeof readContent>[0]) => Promise<Response>) {
  if (!(await isAdmin())) return Response.json({ error: "Please log in again." }, { status: 401 });
  const { name } = await ctx.params;
  if (!isContentName(name)) return Response.json({ error: "Not found." }, { status: 404 });
  try {
    return await run(name);
  } catch (e) {
    if (e instanceof StoreError) return Response.json({ error: e.message }, { status: e.status });
    console.error("admin content:", e);
    return Response.json({ error: "Something went wrong while reading or saving." }, { status: 500 });
  }
}

export const GET = (_: Request, ctx: Ctx) => handle(ctx, async (name) => Response.json({ ...(await readContent(name)), mode }));

export const PUT = (req: Request, ctx: Ctx) =>
  handle(ctx, async (name) => {
    const b = await req.json().catch(() => null);
    if (typeof b?.version !== "string") return Response.json({ error: "Reload and try again." }, { status: 400 });
    const v = validate(name, b.data);
    if (!v.ok) return Response.json({ error: v.error }, { status: 400 });
    return Response.json({ version: await writeContent(name, v.data, b.version), data: v.data, mode });
  });

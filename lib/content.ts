/** Shape and validation of the three editable files in content/. Used by the admin API and the admin screen. */
export type Status = "published" | "draft";
export type Project = {
  id: string; title: string; client: string; category: string; country: string; year: string;
  summary: string; result: string; image: string; link: string; status: Status;
};
export type Review = {
  id: string; name: string; role: string; country: string; rating: number; text: string;
  /** "sample" shows only while developing locally, never on the live site. */
  status: Status | "sample";
};
export type Client = { name: string; sector: string; country: string };
export type ContentName = "projects" | "reviews" | "clients";

export const isContentName = (v: string): v is ContentName => v === "projects" || v === "reviews" || v === "clients";

class Invalid extends Error {}

const text = (v: unknown, max: number, label: string, required = false) => {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new Invalid(`${label} is empty.`);
  if (s.length > max) throw new Invalid(`${label} is longer than ${max} characters.`);
  return s;
};
const url = (v: unknown, label: string, allowLocal: boolean) => {
  const s = text(v, 500, label);
  if (!s || (allowLocal && /^\/uploads\/[\w.-]+$/.test(s))) return s;
  if (!/^https:\/\/[^\s"'<>]+$/.test(s)) throw new Invalid(`${label} must start with https://`);
  return s;
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export function validate(name: ContentName, data: unknown): { ok: true; data: unknown[] } | { ok: false; error: string } {
  if (!Array.isArray(data) || data.length > 200) return { ok: false, error: "Expected a list of up to 200 items." };
  const ids = new Set<string>();
  const uniq = (v: unknown, fallback: string) => {
    const base = slug(typeof v === "string" && v ? v : fallback) || "item";
    let id = base;
    for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
    ids.add(id);
    return id;
  };
  try {
    return {
      ok: true,
      data: data.map((raw, i) => {
        const r = (raw ?? {}) as Record<string, unknown>;
        const at = (l: string) => `Item ${i + 1}: ${l}`;
        if (name === "clients")
          return { name: text(r.name, 80, at("name"), true), sector: text(r.sector, 60, at("sector")), country: text(r.country, 40, at("country")) };
        if (name === "reviews") {
          const who = text(r.name, 80, at("name"), true);
          return {
            id: uniq(r.id, who), name: who, role: text(r.role, 80, at("role")), country: text(r.country, 40, at("country")),
            rating: Math.min(5, Math.max(1, Math.round(Number(r.rating)) || 5)),
            text: text(r.text, 800, at("review"), true),
            status: r.status === "published" ? "published" : r.status === "sample" ? "sample" : "draft",
          };
        }
        const title = text(r.title, 100, at("title"), true);
        return {
          id: uniq(r.id, title), title, client: text(r.client, 100, at("client")), category: text(r.category, 30, at("category")) || "Other",
          country: text(r.country, 40, at("country")), year: text(r.year, 10, at("year")), summary: text(r.summary, 600, at("summary"), true),
          result: text(r.result, 120, at("result")), image: url(r.image, at("image"), true), link: url(r.link, at("link"), false),
          status: r.status === "published" ? "published" : "draft",
        };
      }),
    };
  } catch (e) {
    if (e instanceof Invalid) return { ok: false, error: e.message };
    throw e;
  }
}

"use client";
import { useCallback, useEffect, useState } from "react";
import type { ContentName } from "@/lib/content";

type Item = Record<string, string | number>;
type Field = { k: string; label: string; type?: "area" | "image" | "rating" | "status"; hint?: string };
const forms: Record<ContentName, { label: string; one: string; title: string; fields: Field[]; blank: Item }> = {
  projects: {
    label: "Projects", one: "project", title: "title",
    fields: [
      { k: "title", label: "Title" }, { k: "client", label: "Client" }, { k: "category", label: "Category", hint: "Becomes a filter, e.g. ERP, School, App, Video" },
      { k: "country", label: "Country" }, { k: "year", label: "Year" }, { k: "result", label: "Headline result", hint: "Fill this in to show the project large, as a success story" },
      { k: "summary", label: "Summary", type: "area" }, { k: "image", label: "Image", type: "image" }, { k: "link", label: "Link", hint: "Starts with https://" }, { k: "status", label: "Status", type: "status" },
    ],
    blank: { id: "", title: "", client: "", category: "", country: "", year: "", summary: "", result: "", image: "", link: "", status: "draft" },
  },
  reviews: {
    label: "Reviews", one: "review", title: "name",
    fields: [
      { k: "name", label: "Client name" }, { k: "role", label: "Role and business" }, { k: "country", label: "Country" }, { k: "rating", label: "Rating", type: "rating" },
      { k: "text", label: "Review, in the client's own words", type: "area" }, { k: "status", label: "Status", type: "status" },
    ],
    blank: { id: "", name: "", role: "", country: "", rating: 5, text: "", status: "draft" },
  },
  clients: {
    label: "Client names", one: "client", title: "name",
    fields: [{ k: "name", label: "Name" }, { k: "sector", label: "Sector" }, { k: "country", label: "Country" }],
    blank: { name: "", sector: "", country: "" },
  },
};

const call = async (url: string, init?: RequestInit) => {
  const res = await fetch(url, init).catch(() => null);
  const b = await res?.json().catch(() => null);
  if (!res?.ok) throw new Error(b?.error ?? "No connection. Your changes are still on this page.");
  return b;
};

export function Login() {
  const [error, setError] = useState("");
  return (
    <form className="form" onSubmit={async (e) => {
      e.preventDefault();
      try {
        await call("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: new FormData(e.currentTarget).get("password") }) });
        location.reload();
      } catch (x) { setError((x as Error).message); }
    }}>
      <h1>Log in</h1>
      <label>Password<input id="password" name="password" type="password" required autoComplete="current-password" autoFocus /></label>
      <button className="btn">Log in</button>
      <p role="status" className="form-note">{error}</p>
    </form>
  );
}

export function Editor() {
  const [tab, setTab] = useState<ContentName>("projects");
  const [items, setItems] = useState<Item[] | null>(null);
  const [version, setVersion] = useState("");
  const [at, setAt] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const f = forms[tab];

  const load = useCallback(async (name: ContentName) => {
    setItems(null); setNote(""); setAt(0); setDirty(false);
    try {
      const b = await call(`/api/admin/content/${name}`);
      setItems(b.data); setVersion(b.version);
      if (b.mode === "none") setNote("You can look but not save yet. Add GITHUB_TOKEN and GITHUB_REPO in Vercel first.");
    } catch (e) { setNote((e as Error).message); }
  }, []);
  useEffect(() => { load("projects"); }, [load]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (next: Item[], sel = at) => { setItems(next); setAt(sel); setDirty(true); setNote(""); };
  const put = (k: string, v: string | number) => change(items!.map((x, i) => (i === at ? { ...x, [k]: v } : x)));
  const move = (d: number) => { const n = [...items!]; [n[at], n[at + d]] = [n[at + d], n[at]]; change(n, at + d); };
  const switchTo = (n: ContentName) => { if (n !== tab && (!dirty || confirm("Leave without saving your changes?"))) { setTab(n); load(n); } };

  async function save() {
    setBusy(true); setNote("");
    try {
      const b = await call(`/api/admin/content/${tab}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: items, version }) });
      setItems(b.data); setVersion(b.version); setDirty(false);
      setNote(b.mode === "github" ? "Saved. The live site updates in a minute or two." : "Saved to the content folder.");
    } catch (e) { setNote((e as Error).message); }
    setBusy(false);
  }
  async function upload(file: File) {
    setBusy(true); setNote("Uploading...");
    try {
      const d = new FormData(); d.set("file", file);
      const { url } = await call("/api/admin/upload", { method: "POST", body: d });
      put("image", url); setNote("Image uploaded. Save to use it.");
    } catch (e) { setNote((e as Error).message); }
    setBusy(false);
  }

  const it = items?.[at];
  return (
    <>
      <div className="admin-bar">
        <div className="chips" role="group" aria-label="What to edit">{(Object.keys(forms) as ContentName[]).map((n) => <button key={n} aria-pressed={n === tab} disabled={busy} onClick={() => switchTo(n)}>{forms[n].label}</button>)}</div>
        <p role="status">{note || (dirty ? "Unsaved changes" : "")}</p>
        <button className="btn" disabled={!dirty || busy} onClick={save}>{busy ? "Working..." : "Save"}</button>
        <button className="link" onClick={async () => { if (dirty && !confirm("Log out without saving?")) return; await fetch("/api/admin/logout", { method: "POST" }); setDirty(false); setTimeout(() => location.reload()); }}>Log out</button>
      </div>
      {items && (
        <div className="admin-body">
          <div className="admin-list">
            <button className="btn btn-dark" onClick={() => change([{ ...f.blank }, ...items], 0)}>Add {f.one}</button>
            {items.map((x, i) => <button key={i} aria-pressed={i === at} onClick={() => setAt(i)}><b>{x[f.title] || `New ${f.one}`}</b>{x.status && <span>{x.status}</span>}</button>)}
          </div>
          {it ? (
            <div className="form" key={`${tab}-${at}`}>
              {f.fields.map(({ k, label, type, hint }) => (
                <label key={k} htmlFor={`f-${k}`}>{label}
                  {type === "area" ? <textarea id={`f-${k}`} rows={5} value={it[k] ?? ""} onChange={(e) => put(k, e.target.value)} />
                    : type === "rating" ? <select id={`f-${k}`} value={it[k]} onChange={(e) => put(k, +e.target.value)}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select>
                    : type === "status" ? <select id={`f-${k}`} value={it[k]} onChange={(e) => put(k, e.target.value)}>{it[k] === "sample" && <option value="sample">Sample, hidden on the live site</option>}<option value="draft">Draft, hidden</option><option value="published">Published</option></select>
                    : <input id={`f-${k}`} value={it[k] ?? ""} onChange={(e) => put(k, e.target.value)} />}
                  {type === "image" && <input type="file" aria-label="Upload an image" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />}
                  {hint && <small>{hint}</small>}
                </label>
              ))}
              <div className="acts">
                <button className="link" disabled={!at} onClick={() => move(-1)}>Move up</button>
                <button className="link" disabled={at === items.length - 1} onClick={() => move(1)}>Move down</button>
                <button className="link danger" onClick={() => change(items.filter((_, i) => i !== at), Math.max(0, at - 1))}>Remove</button>
              </div>
            </div>
          ) : <p>Nothing here yet.</p>}
        </div>
      )}
    </>
  );
}

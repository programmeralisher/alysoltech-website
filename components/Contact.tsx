"use client";
import { useEffect, useRef, useState } from "react";
import type { Brief } from "@/lib/brief";
import { site } from "@/lib/site";

export function ContactForm() {
  const [v, set] = useState({ name: "", email: "", phone: "", topic: "", message: "", website: "" });
  const [state, setState] = useState<{ s: "idle" | "busy" | "sent" | "mail" | "error"; text?: string }>({ s: "idle" });
  const name = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const on = (e: Event) => {
      set((o) => ({ ...o, ...(e as CustomEvent<Brief>).detail }));
      setState({ s: "idle" });
      name.current?.focus({ preventScroll: true });
    };
    addEventListener("brief", on);
    return () => removeEventListener("brief", on);
  }, []);
  const f = (k: keyof typeof v) => ({ id: `c-${k}`, name: k, value: v[k], onChange: (e: { target: { value: string } }) => set({ ...v, [k]: e.target.value }) });
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`${v.topic || "Website enquiry"}: ${v.name}`)}&body=${encodeURIComponent(`${v.message}\n\n${v.name}\n${v.phone}`)}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!v.email && !v.phone) return setState({ s: "error", text: "Add an email or a phone number so we can reply." });
    setState({ s: "busy" });
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) }).catch(() => null);
    const b = await res?.json().catch(() => null);
    if (res?.ok) { setState({ s: "sent" }); set({ ...v, topic: "", message: "" }); }
    else if (!b || b.mailto) { setState({ s: "mail" }); location.href = mailto; }
    else setState({ s: "error", text: b.error });
  }

  if (state.s === "sent")
    return <div className="form done" role="status"><h3>Message sent</h3><p>Thank you, {v.name}. We'll reply to {v.email || v.phone}.</p><button className="link" onClick={() => setState({ s: "idle" })}>Send another</button></div>;
  return (
    <form className="form" onSubmit={submit}>
      <div className="two">
        <label>Name<input {...f("name")} ref={name} required maxLength={100} autoComplete="name" /></label>
        <label>Topic<input {...f("topic")} maxLength={100} placeholder="ERP, app, video..." /></label>
        <label>Email<input {...f("email")} type="email" maxLength={200} autoComplete="email" /></label>
        <label>Phone, for a call back<input {...f("phone")} type="tel" maxLength={40} autoComplete="tel" /></label>
      </div>
      <label>Message<textarea {...f("message")} required rows={5} maxLength={4000} /></label>
      <label className="trap" aria-hidden="true">Website<input {...f("website")} tabIndex={-1} autoComplete="off" /></label>
      <button className="btn" disabled={state.s === "busy"}>{state.s === "busy" ? "Sending..." : "Send message"}</button>
      <p role="status" className="form-note">
        {state.s === "error" && state.text}
        {state.s === "mail" && <>Your email app should have opened with the message ready to send. If not, <a href={mailto}>open it here</a> or write to {site.email}.</>}
      </p>
    </form>
  );
}

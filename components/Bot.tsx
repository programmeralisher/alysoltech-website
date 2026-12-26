"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { Mark } from "./Logo";
import { WhatsApp } from "./WhatsApp";

type Msg = { role: "user" | "assistant"; content: string };
const hello = "Hi, I'm Aly, the automated assistant here. Ask me about our software, custom builds or video work.";
const starters = ["What does the school software do?", "Can you build a custom app?", "How do I get a price?", "Do you edit YouTube Shorts?"];

function Robot() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 7V3.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" /><circle cx="16" cy="3.5" r="2" fill="#00b4ff" />
      <rect x="1.5" y="13" width="4" height="8" rx="2" fill="#00b4ff" /><rect x="26.5" y="13" width="4" height="8" rx="2" fill="#00b4ff" />
      <rect x="4" y="7" width="24" height="20" rx="7" fill="#fff" /><rect x="7" y="11" width="18" height="9" rx="4.5" fill="#0a0820" />
      <circle cx="12" cy="15.5" r="2" fill="#00b4ff" /><circle cx="20" cy="15.5" r="2" fill="#00b4ff" />
      <path d="M13 23.5h6" stroke="#0a0820" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Bot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState(false);
  const log = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), opener = useRef<HTMLButtonElement>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [msgs, open]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => () => abort.current?.abort(), []);
  const close = () => { setOpen(false); opener.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  async function ask(q: string) {
    q = q.trim();
    if (!q || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: q }];
    const show = (content: string) => setMsgs([...history, { role: "assistant", content }]);
    show(""); setText(""); setBusy(true);
    let got = "";
    try {
      abort.current = new AbortController();
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.slice(-21) }), signal: abort.current.signal });
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        show((got += value));
      }
      if (!got) throw new Error("empty");
    } catch {
      show(got || `I couldn't connect just now. Please email ${site.email}.`);
    }
    setBusy(false);
  }

  return (
    <div className="bot">
      {open && (
        <section className="bot-panel" aria-label="Chat with Aly">
          <header><Mark /><p><b>Aly</b><span>Automated assistant</span></p><button onClick={close}>Close</button></header>
          <div className="bot-log" ref={log} role="log" aria-live="polite" aria-busy={busy}>
            <p className="msg">{hello}</p>
            {msgs.map((m, i) => <p key={i} className={`msg ${m.role === "user" ? "me" : ""}`}>{m.content || <span className="typing" aria-label="Aly is typing"><i /><i /><i /></span>}</p>)}
            {!msgs.length && <div className="starters">{starters.map((s) => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <input id="bot-q" ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Type a question" aria-label="Your question" autoComplete="off" />
            <button className="btn" disabled={busy || !text.trim()}>Send</button>
          </form>
        </section>
      )}
      <WhatsApp className="wa" label="WhatsApp" />
      <button ref={opener} className="bot-open" aria-expanded={open} onClick={() => { setOpen(!open); setSeen(true); }}><Robot />{!seen && <i className="dot" />}<span>Ask Aly</span></button>
    </div>
  );
}

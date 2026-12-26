"use client";
import { useState } from "react";
import { sendBrief } from "@/lib/brief";
import { products, site } from "@/lib/site";

const kinds = ["Web app", "Mobile app", "Microservices", "SaaS product", "AI automation", "Video or design"];
const stages = ["Just an idea", "Have a plan", "Replacing old software"];

export function Builder() {
  const [custom, setCustom] = useState(false);
  const [pid, setPid] = useState(0);
  const [mods, setMods] = useState<string[]>(products[0].modules.slice(0, 4));
  const [users, setUsers] = useState(15);
  const [kind, setKind] = useState<string[]>(["Web app"]);
  const [stage, setStage] = useState(stages[0]);
  const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const p = products[pid];
  const picks = custom ? kinds.filter((k) => kind.includes(k)) : p.modules.filter((m) => mods.includes(m));

  const send = () => custom
    ? sendBrief({ topic: "Custom build", message: `We want something custom: ${picks.join(", ") || "to be decided"}.\nStage: ${stage}.\nPlease call me back.\n\nWhat it should do: ` })
    : sendBrief({ topic: `Buy: ${p.name}`, message: `I'm interested in the ready-made ${p.name} software.\nModules: ${picks.join(", ") || "to be decided"}.\nUsers: about ${users}.\nPlease send a price and arrange a demo.` });

  return (
    <div className="build">
      <div>
        <div className="switch" role="group" aria-label="Ready-made or custom">
          <button aria-pressed={!custom} onClick={() => setCustom(false)}>Buy ready-made</button>
          <button aria-pressed={custom} onClick={() => setCustom(true)}>Build custom</button>
        </div>
        {custom ? (
          <>
            <p className="ask" id="b-kind">What should we build?</p>
            <div className="picks" role="group" aria-labelledby="b-kind">{kinds.map((k) => <button key={k} aria-pressed={kind.includes(k)} onClick={() => setKind(flip(kind, k))}>{k}</button>)}</div>
            <p className="ask" id="b-stage">Where are you now?</p>
            <div className="picks" role="group" aria-labelledby="b-stage">{stages.map((k) => <button key={k} aria-pressed={stage === k} onClick={() => setStage(k)}>{k}</button>)}</div>
          </>
        ) : (
          <>
            <p className="ask" id="b-prod">Which software?</p>
            <div className="prods" role="group" aria-labelledby="b-prod">
              {products.map((x, i) => <button key={x.id} aria-pressed={i === pid} onClick={() => { setPid(i); setMods(x.modules.slice(0, 4)); }}><b>{x.name}</b><span>{x.note}</span></button>)}
            </div>
            <p className="ask" id="b-mod">Which modules?</p>
            <div className="picks" role="group" aria-labelledby="b-mod">{p.modules.map((m) => <button key={m} aria-pressed={mods.includes(m)} onClick={() => setMods(flip(mods, m))}>{m}</button>)}</div>
            <label className="range">People using it <output>{users === 200 ? "200+" : users}</output>
              <input type="range" min={1} max={200} value={users} onChange={(e) => setUsers(+e.target.value)} /></label>
          </>
        )}
      </div>
      <aside className="slip" aria-live="polite">
        <p>Your request</p>
        <h3>{custom ? "Custom build" : p.name}</h3>
        {picks.length ? <ul>{picks.map((m) => <li key={m}>{m}</li>)}</ul> : <p className="mute">Nothing picked yet. We can help you choose.</p>}
        <p className="slip-foot">{custom ? stage : `About ${users === 200 ? "200+" : users} ${users === 1 ? "person" : "people"}`}</p>
        <button className="btn" onClick={send}>{custom ? "Request a call" : "Get a price"}</button>
        {site.phone && <a className="link" href={`tel:${(site.phone as string).replace(/[^+\d]/g, "")}`}>Call {site.phone}</a>}
      </aside>
    </div>
  );
}

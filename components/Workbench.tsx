"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { sendBrief } from "@/lib/brief";
import { services, type ServiceId } from "@/lib/site";

const rs = (n: number) => `Rs ${n.toLocaleString("en-US")}`;

function Erp() {
  const start = [
    { n: "Cotton shirt", q: 14, p: 1850, min: 10 },
    { n: "Denim jeans", q: 11, p: 3200, min: 10 },
    { n: "Kids hoodie", q: 23, p: 2100, min: 12 },
    { n: "Bedsheet set", q: 7, p: 4500, min: 6 },
  ];
  const [items, set] = useState(start);
  const [sales, setSales] = useState(0);
  const low = items.filter((i) => i.q < i.min);
  return (
    <>
      <div className="figs"><p><b>{rs(sales)}</b>Sales today</p><p><b>{rs(items.reduce((a, i) => a + i.q * i.p, 0))}</b>Stock value</p></div>
      <ul className="rows">
        {items.map((i, k) => (
          <li key={i.n}>
            <span>{i.n}<small>{rs(i.p)}</small></span>
            <span className="bar"><i style={{ width: `${Math.min(100, i.q * 4)}%` }} data-low={i.q < i.min || undefined} /></span>
            <span className="num">{i.q}</span>
            <button disabled={!i.q} onClick={() => { set(items.map((x, j) => (j === k ? { ...x, q: x.q - 1 } : x))); setSales(sales + i.p); }} aria-label={`Sell one ${i.n}`}>Sell 1</button>
          </li>
        ))}
      </ul>
      <p className="said" aria-live="polite">
        {low.length ? <>Purchase order drafted for {low.map((i) => i.n.toLowerCase()).join(", ")}. <button className="link" onClick={() => set(items.map((i) => (i.q < i.min ? { ...i, q: i.q + 20 } : i)))}>Receive stock</button></>
          : "Sell a few items. When stock runs low, the purchase order writes itself."}
      </p>
    </>
  );
}

function School() {
  const names = ["Ayesha", "Bilal", "Dania", "Hamza", "Iqra", "Kashif", "Mahnoor", "Omar", "Rida", "Saad", "Tooba", "Zain"];
  const [away, set] = useState<string[]>(["Hamza"]);
  const [sent, setSent] = useState<string[]>([]);
  const due = away.filter((n) => !sent.includes(n));
  return (
    <>
      <div className="figs"><p><b>{names.length - away.length} of {names.length}</b>Present, class 5-B</p><p><b>{sent.length}</b>Parents told</p></div>
      <div className="seats">
        {names.map((n) => (
          <button key={n} aria-pressed={away.includes(n)} aria-label={`${n}, ${away.includes(n) ? "absent" : "present"}`}
            onClick={() => { set(away.includes(n) ? away.filter((x) => x !== n) : [...away, n]); setSent(sent.filter((x) => x !== n)); }}>
            {n}<small>{away.includes(n) ? "Absent" : "Present"}</small>
          </button>
        ))}
      </div>
      <p className="said" aria-live="polite">
        {due.length ? <>{due.join(", ")} {due.length > 1 ? "are" : "is"} away. <button className="link" onClick={() => setSent([...sent, ...due])}>Message {due.length > 1 ? "their parents" : "the parent"}</button></>
          : sent.length ? `Sent: "${sent[sent.length - 1]} was marked absent today. Please reply with a reason."` : "Everyone is here. Tap a student to mark them absent."}
      </p>
    </>
  );
}

function Credit() {
  const [amount, setAmount] = useState(120000);
  const [months, setMonths] = useState(6);
  const [paid, setPaid] = useState(1);
  const each = Math.ceil(amount / months);
  return (
    <>
      <div className="figs"><p><b>{rs(each)}</b>Each month</p><p><b>{rs(Math.max(0, amount - paid * each))}</b>Still owed</p></div>
      <label className="range">Amount financed <output>{rs(amount)}</output>
        <input type="range" min={30000} max={600000} step={10000} value={amount} onChange={(e) => setAmount(+e.target.value)} /></label>
      <label className="range">Months <output>{months}</output>
        <input type="range" min={3} max={12} value={months} onChange={(e) => { setMonths(+e.target.value); setPaid(Math.min(paid, +e.target.value)); }} /></label>
      <div className="inst" style={{ gridTemplateColumns: `repeat(${months},minmax(0,1fr))` }}>
        {Array.from({ length: months }, (_, i) => <i key={i} data-paid={i < paid || undefined} />)}
      </div>
      <p className="said" aria-live="polite">
        {paid < months ? <>Instalment {paid + 1} of {months} is due. <button className="link" onClick={() => setPaid(paid + 1)}>Record payment</button></>
          : <>Account cleared. <button className="link" onClick={() => setPaid(0)}>Start again</button></>}
      </p>
    </>
  );
}

function Apps() {
  const menu = [["Chicken karahi", 1650], ["Seekh kabab", 720], ["Garlic naan", 90], ["Mint lemonade", 280]] as const;
  const [cart, set] = useState<number[]>([0, 0, 0, 0]);
  const [placed, setPlaced] = useState(0);
  const total = cart.reduce((a, q, i) => a + q * menu[i][1], 0);
  return (
    <div className="split">
      <div className="phone">
        <p className="phone-top">Order from table 4</p>
        {menu.map(([n, p], i) => (
          <button key={n} onClick={() => { set((placed ? [0, 0, 0, 0] : cart).map((q, j) => (j === i ? q + 1 : q))); setPlaced(0); }} aria-label={`Add ${n}`}>
            <span>{n}<small>{rs(p)}</small></span><b>{cart[i] && !placed ? cart[i] : "+"}</b>
          </button>
        ))}
        <button className="phone-go" disabled={!total || !!placed} onClick={() => setPlaced(total)}>{placed ? "Sent to kitchen" : total ? `Place order, ${rs(total)}` : "Tap a dish"}</button>
      </div>
      <div className="ticket" aria-live="polite">
        <p>Kitchen screen</p>
        {placed ? <ul>{menu.map(([n], i) => cart[i] > 0 && <li key={n}><b>{cart[i]}</b> {n}</li>)}</ul> : <p className="mute">Waiting for an order from the phone.</p>}
      </div>
    </div>
  );
}

function Ads() {
  const looks = [["#6a12ff", "#fff"], ["#00b4ff", "#0a0820"], ["#ffffff", "#0a0820"], ["#0a0820", "#00b4ff"]];
  const sizes = [["Story", "9/16"], ["Post", "1/1"], ["YouTube", "16/9"]];
  const [text, setText] = useState("Winter sale starts Friday");
  const [look, setLook] = useState(0);
  const [size, setSize] = useState(1);
  return (
    <div className="split ads">
      <div className="ad-tools">
        <label htmlFor="ad-text">Headline</label>
        <input id="ad-text" value={text} maxLength={48} onChange={(e) => setText(e.target.value)} />
        <p id="ad-size">Size</p>
        <div className="chips" role="group" aria-labelledby="ad-size">{sizes.map(([n], i) => <button key={n} aria-pressed={i === size} onClick={() => setSize(i)}>{n}</button>)}</div>
        <p id="ad-look">Colour</p>
        <div className="swatches" role="group" aria-labelledby="ad-look">{looks.map((l, i) => <button key={i} aria-label={["Violet", "Sky", "White", "Ink"][i]} aria-pressed={i === look} onClick={() => setLook(i)} style={{ background: `linear-gradient(135deg,${l[0]} 50%,${l[1]} 50%)` }} />)}</div>
      </div>
      <div className="ad-stage">
        <div className="ad" style={{ aspectRatio: sizes[size][1], background: looks[look][0], color: looks[look][1], width: ["42%", "74%", "100%"][size] }}>
          <svg viewBox="0 0 200 200" aria-hidden="true"><path d="M58 62 88 44c4 12 20 12 24 0l30 18 22 38-22 12-8-13v77H66V99l-8 13-22-12Z" fill="currentColor" /></svg>
          <p>{text || "Your headline"}</p>
        </div>
      </div>
    </div>
  );
}

function Auto() {
  const bars = Array.from({ length: 48 }, (_, i) => 22 + Math.round(38 * Math.abs(Math.sin(i * 0.9)) + (i > 8 && i < 15 ? 36 : 0) + (i > 24 && i < 31 ? 30 : 0) + (i > 38 && i < 44 ? 34 : 0)));
  const clips = [[9, 15], [25, 31], [39, 44]];
  const steps = ["Transcribe the video", "Find the strongest moments", "Cut and reframe to vertical", "Add captions", "Schedule the week"];
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step === 0 || step > steps.length) return;
    const t = setTimeout(() => setStep(step + 1), 800);
    return () => clearTimeout(t);
  }, [step, steps.length]);
  const done = step > steps.length;
  return (
    <>
      <div className="wave" aria-hidden="true">{bars.map((h, i) => <i key={i} style={{ height: `${h}%` }} data-on={(step > 2 && clips.some(([a, b]) => i >= a && i < b)) || undefined} />)}</div>
      <div className="split">
        <ol className="steps">{steps.map((s, i) => <li key={s} data-s={step > i + 1 ? "done" : step === i + 1 ? "now" : undefined}>{s}</li>)}</ol>
        <div className="shorts">{["Mon", "Wed", "Fri"].map((d) => <div key={d} data-on={step > 3 || undefined}><span>{step > 4 ? "Captioned" : step > 3 ? "Short" : ""}</span><b>{done ? d : ""}</b></div>)}</div>
      </div>
      <p className="said" aria-live="polite">
        {done ? <>One 42-minute video, three Shorts scheduled. <button className="link" onClick={() => setStep(0)}>Reset</button></>
          : step ? "Working..." : <button className="link" onClick={() => setStep(1)}>Run the workflow on a 42-minute video</button>}
      </p>
    </>
  );
}

const demos: Record<ServiceId, () => ReactNode> = { erp: Erp, school: School, credit: Credit, apps: Apps, ads: Ads, auto: Auto };

export function Workbench() {
  const [id, setId] = useState<ServiceId>("erp");
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});
  useEffect(() => {
    const on = (e: Event) => { const v = (e as CustomEvent<ServiceId>).detail; if (v in demos) setId(v); };
    addEventListener("demo", on);
    return () => removeEventListener("demo", on);
  }, []);
  const s = services.find((x) => x.id === id)!;
  const Demo = demos[id];
  const keys = (e: React.KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = services[(services.findIndex((x) => x.id === id) + d + services.length) % services.length].id;
    setId(next); tabs.current[next]?.focus();
  };
  return (
    <div className="bench">
      <div className="tabs" role="tablist" aria-label="Services" onKeyDown={keys}>
        {services.map((x) => (
          <button key={x.id} id={`tab-${x.id}`} ref={(n) => { tabs.current[x.id] = n; }} role="tab" aria-selected={x.id === id} aria-controls="demo" tabIndex={x.id === id ? 0 : -1} onClick={() => setId(x.id)}>{x.name}</button>
        ))}
      </div>
      <div className="bench-body" id="demo" role="tabpanel" aria-labelledby={`tab-${id}`}>
        <div className="demo" key={id}><Demo /></div>
        <div className="bench-side">
          <h3>{s.line}</h3>
          <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <button className="btn" onClick={() => sendBrief({ topic: s.name, message: `I'd like to talk about ${s.name}.\n\nWhat we need: ` })}>Ask about this</button>
          <p className="fine">The demo uses made-up data and saves nothing.</p>
        </div>
      </div>
    </div>
  );
}

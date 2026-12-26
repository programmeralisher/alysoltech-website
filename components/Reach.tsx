"use client";
import { useEffect, useState } from "react";
import map from "@/lib/map.json";
import { site } from "@/lib/site";

type Id = (typeof site.countries)[number]["id"];
const pins = map.pins as Record<string, number[]>;
const arc = (id: Id) => {
  const [x1, y1] = id === "us" ? pins.sheridan : pins.karachi, [x2, y2] = pins[id];
  const lift = Math.max(14, Math.hypot(x2 - x1, y2 - y1) * 0.28);
  return `M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - lift} ${x2} ${y2}`;
};

export function Reach() {
  const [on, setOn] = useState<Id>("pk");
  const [now, setNow] = useState<Date | null>(null); // set in the browser only, so server and client markup agree
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);
  const time = (tz: string) => now?.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }) ?? " ";
  return (
    <div className="reach">
      <svg viewBox="70 30 870 330" role="img" aria-label="World map with Pakistan, India, the UAE, the United Kingdom and the United States lit up">
        <path className="dots" d={map.dots.x} />
        {site.countries.map((c) => <path key={c.id} className="dots lit" data-on={c.id === on || undefined} d={map.dots[c.id]} onPointerEnter={() => setOn(c.id)} />)}
        {on !== "pk" && <path className="arc" key={on} d={arc(on)} pathLength={1} />}
        {(["sheridan", "karachi"] as const).map((k) => (
          <g key={k} className="office"><circle cx={pins[k][0]} cy={pins[k][1]} r="5" /><text x={pins[k][0]} y={pins[k][1] + 22} textAnchor="middle">{k === "karachi" ? "Karachi" : "Sheridan"}</text></g>
        ))}
      </svg>
      <ul>
        {site.countries.map((c) => (
          <li key={c.id}><button aria-pressed={c.id === on} onClick={() => setOn(c.id)} onPointerEnter={() => setOn(c.id)}><b>{c.name}</b><span>{time(c.tz)}{c.id === "us" ? " in New York" : ""}</span></button></li>
        ))}
      </ul>
    </div>
  );
}

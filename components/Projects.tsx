"use client";
import { useState } from "react";
import { sendBrief } from "@/lib/brief";
import type { Project } from "@/lib/content";
import { Mark } from "./Logo";

export function Projects({ items }: { items: Project[] }) {
  const cats = ["All", ...new Set(items.map((p) => p.category))];
  const [cat, setCat] = useState("All");
  const shown = items.filter((p) => cat === "All" || p.category === cat);
  return (
    <>
      {cats.length > 2 && <div className="chips" role="group" aria-label="Filter projects">{cats.map((c) => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</div>}
      <ul className="work">
        {shown.map((p, i) => (
          <li key={p.id} className={p.result ? "big" : ""}>
            {p.image
              // Uploaded or remote image chosen by the admin
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={p.image} alt="" loading="lazy" />
              : p.result ? <div className="cover" data-c={i % 3} aria-hidden="true"><Mark /></div>
              : <div className="cover name" data-c={i % 3}><h3>{p.title}</h3></div>}
            <div className="work-text">
              {p.result && <p className="result">{p.result}</p>}
              {(p.image || p.result) && <h3>{p.title}</h3>}
              <p>{p.summary}</p>
              <p className="fine">{[p.client !== p.title && p.client, p.country, p.year].filter(Boolean).join(", ")}</p>
              {p.link ? <a className="link" href={p.link} target="_blank" rel="noopener noreferrer">Visit the project</a>
                : <button className="link" onClick={() => sendBrief({ topic: `Similar to ${p.title}`, message: `I saw ${p.title} on your site and want something similar.\n\nOur situation: ` })}>Ask for something similar</button>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

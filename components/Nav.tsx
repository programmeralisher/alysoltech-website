"use client";
import { useState } from "react";
import { Logo } from "./Logo";

const links = [["services", "Services"], ["software", "Software"], ["projects", "Projects"], ["industries", "Industries"]];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <a href="/" className="nav-logo" aria-label="Alysoltech home"><Logo /></a>
      <button className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav id="menu" className={open ? "open" : ""} onClick={() => setOpen(false)}>
        {links.map(([id, label]) => <a key={id} href={`/#${id}`}>{label}</a>)}
        <a href="/#contact" className="btn btn-light">Contact us</a>
      </nav>
    </header>
  );
}

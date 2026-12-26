"use client";
import { useState } from "react";
import { site } from "@/lib/site";

export function ReviewForm() {
  const [stars, setStars] = useState(0);
  const [state, setState] = useState<"idle" | "busy" | "sent" | "mail">("idle");
  const [error, setError] = useState("");
  const [mail, setMail] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!stars) return setError("Choose a star rating.");
    setError(""); setState("busy");
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const message = `Rating: ${stars} of 5\nRole and business: ${d.role}\nCountry: ${d.country}\nMay publish: ${d.ok ? "yes" : "no"}\n\n${d.text}`;
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: d.name, email: d.email, topic: "Review", message, website: d.website }) }).catch(() => null);
    const b = await res?.json().catch(() => null);
    if (res?.ok) return setState("sent");
    if (b && !b.mailto) { setState("idle"); return setError(b.error); }
    const href = `mailto:${site.email}?subject=${encodeURIComponent(`Review: ${d.name}`)}&body=${encodeURIComponent(message)}`;
    setMail(href); setState("mail"); location.href = href;
  }
  if (state === "sent") return <div className="form done" role="status"><h2>Thank you</h2><p>Your review has been sent to our team.</p><a className="link" href="/">Back to the home page</a></div>;
  return (
    <form className="form" onSubmit={submit}>
      <fieldset className="rate"><legend>Rating</legend>{[1, 2, 3, 4, 5].map((n) => <label key={n} data-on={n <= stars || undefined}><input type="radio" name="rating" value={n} checked={n === stars} onChange={() => setStars(n)} aria-label={`${n} of 5`} />★</label>)}</fieldset>
      <label>Your review<textarea id="r-text" name="text" required rows={6} maxLength={800} /></label>
      <div className="two">
        <label>Name<input id="r-name" name="name" required maxLength={80} autoComplete="name" /></label>
        <label>Role and business<input id="r-role" name="role" required maxLength={80} /></label>
        <label>Country<input id="r-country" name="country" required maxLength={40} autoComplete="country-name" /></label>
        <label>Email, not published<input id="r-email" name="email" type="email" required maxLength={200} autoComplete="email" /></label>
      </div>
      <label className="tick"><input id="r-ok" type="checkbox" name="ok" /> You may publish this with my name, role and country</label>
      <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending..." : "Send review"}</button>
      <p role="status" className="form-note">{error}{state === "mail" && <>Your email app should have opened with the review ready to send. If not, <a href={mail}>open it here</a>.</>}</p>
    </form>
  );
}

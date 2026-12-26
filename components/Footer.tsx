import { site, whatsappUrl } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="foot">
      <Logo tag className="foot-logo" />
      {site.offices.map((o) => <address key={o.city}><b>{o.country}</b>{o.lines.map((l) => <span key={l}>{l}</span>)}</address>)}
      <p><b>Talk to us</b><a href={`mailto:${site.email}`}>{site.email}</a><a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp {site.whatsapp}</a><a href="/#contact">Contact form</a><a href="/review">Leave a review</a></p>
      <small>© {new Date().getFullYear()} Alysoltech</small>
    </footer>
  );
}

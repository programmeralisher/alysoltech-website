import clients from "@/content/clients.json";
import projectData from "@/content/projects.json";
import reviewData from "@/content/reviews.json";
import { Bot } from "@/components/Bot";
import { Builder } from "@/components/Builder";
import { ContactForm } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { Orbit } from "@/components/Orbit";
import { Projects } from "@/components/Projects";
import { Reach } from "@/components/Reach";
import { WhatsApp } from "@/components/WhatsApp";
import { Workbench } from "@/components/Workbench";
import type { Project, Review } from "@/lib/content";
import { industries, site } from "@/lib/site";

const projects = (projectData as Project[]).filter((p) => p.status === "published");
// Sample reviews are layout placeholders. They appear while developing and are never part of the live site.
const reviews = (reviewData as Review[]).filter((r) => r.status === "published" || (r.status === "sample" && process.env.NODE_ENV === "development"));

export default function Home() {
  return (
    <>
      <div className="top">
        <Nav />
        <section className="hero">
          <div className="hero-text">
            <h1>Software to run the business. Video to sell it.</h1>
            <p>We build ERP, school and credit systems, custom apps and SaaS, and produce the AI video, design and automation around them.</p>
            <div className="acts"><a className="btn btn-light" href="#software">Buy ready-made software</a><a className="btn btn-line" href="#contact">Request a custom build</a></div>
          </div>
          <Orbit />
        </section>
      </div>
      <main>
        {clients.length > 0 && (
          <section className="clients" aria-label="Recent clients">
            <p>Recent clients</p>
            <ul>{clients.map((c) => <li key={c.name}><b>{c.name}</b><span>{[c.sector, c.country].filter(Boolean).join(", ")}</span></li>)}</ul>
          </section>
        )}
        <section className="band" id="services">
          <h2>Try the work before you talk to us</h2>
          <p className="lead">Each service has a small working demo. Sell some stock, mark a class, cut a video.</p>
          <Workbench />
        </section>
        <section className="band violet" id="software">
          <h2>Buy it ready-made, or call us for custom</h2>
          <p className="lead">Pick what you need and we'll reply with a price.</p>
          <Builder />
        </section>
        <section className="band" id="projects">
          <h2>Projects and success stories</h2>
          <Projects items={projects} />
        </section>
        <section className="band ink" id="reach">
          <h2>Working across five countries, from Karachi</h2>
          <Reach />
        </section>
        <section className="band" id="reviews">
          <div className="split-head"><h2>{reviews.length ? "What clients say" : "Worked with us?"}</h2><a className="btn btn-dark" href="/review">Leave a review</a></div>
          {reviews.length ? (
            <ul className="reviews">
              {reviews.map((r) => (
                <li key={r.id}>
                  {r.status === "sample" && <p className="sample">Sample, not shown on the live site</p>}
                  <p className="stars" role="img" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}<i>{"★".repeat(5 - r.rating)}</i></p>
                  <blockquote>{r.text}</blockquote>
                  <p><b>{r.name}</b><span>{[r.role, r.country].filter(Boolean).join(", ")}</span></p>
                </li>
              ))}
            </ul>
          ) : <p className="lead">Tell us how it went. It takes two minutes, and with your permission we'll publish it here.</p>}
        </section>
        <section className="band mist" id="industries">
          <h2>Industries we build for</h2>
          <div className="inds">
            {[0, 1, 2].map((c) => (
              <div key={c}>
                {industries.filter((_, i) => i % 3 === c).map((x) => <details key={x.name} name="industry"><summary><b>{x.name}</b><span>{x.line}</span></summary><p>{x.more}</p></details>)}
              </div>
            ))}
          </div>
        </section>
        <section className="band blue" id="contact">
          <div className="contact">
            <div>
              <h2>Tell us what you need</h2>
              <p className="lead">Message us on WhatsApp, or leave a phone number and we'll call you back.</p>
              <p className="big-mail"><a href={`mailto:${site.email}`}>{site.email}</a></p>
              {site.phone && <p className="big-mail"><a href={`tel:${(site.phone as string).replace(/[^+\d]/g, "")}`}>{site.phone}</a></p>}
              <WhatsApp className="btn wa-btn" label={`WhatsApp ${site.whatsapp}`} />
              <div className="offices">{site.offices.map((o) => <address key={o.city}><b>{o.country}</b>{o.lines.map((l) => <span key={l}>{l}</span>)}</address>)}</div>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
      <Bot />
    </>
  );
}

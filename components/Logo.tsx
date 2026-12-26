import p from "@/lib/logo.json";

/** Gradients shared by every logo on the page. Rendered once, in the layout. */
export function LogoDefs() {
  const g = (id: string, a: [number, number, number, number], stops: [number, string][]) => (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]}>
      {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
    </linearGradient>
  );
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        {g("g-left", [300, 150, 500, 300], [[0, "#b42cf8"], [0.45, "#7029fb"], [1, "#0555fe"]])}
        {g("g-swoosh", [90, 480, 640, 200], [[0, "#7d12fc"], [0.45, "#6130fc"], [1, "#0183fd"]])}
        {g("g-right", [490, 360, 630, 490], [[0, "#0170fd"], [1, "#00bbff"]])}
        {g("g-tech", [1378, 0, 1917, 0], [[0, "#7d18ff"], [0.33, "#4436fc"], [0.62, "#0c58fb"], [1, "#01b5fc"]])}
      </defs>
    </svg>
  );
}

export const paths = p;

export function Mark({ className, part = "all" }: { className?: string; part?: "all" | "legs" | "swoosh" }) {
  return (
    <svg className={className} viewBox="60 130 602 375" aria-hidden="true">
      {part !== "swoosh" && <><path d={p.m0} fill="url(#g-left)" /><path d={p.m2} fill="url(#g-right)" /></>}
      {part !== "legs" && <path d={p.m1} fill="url(#g-swoosh)" />}
    </svg>
  );
}

export function Logo({ tag = false, className }: { tag?: boolean; className?: string }) {
  return (
    <svg className={className} viewBox={`60 130 1865 ${tag ? 380 : 372}`} role="img" aria-label="Alysoltech">
      <path d={p.m0} fill="url(#g-left)" /><path d={p.m2} fill="url(#g-right)" /><path d={p.m1} fill="url(#g-swoosh)" />
      <path d={p.alysol} fill="currentColor" fillRule="evenodd" /><path d={p.tech} fill="url(#g-tech)" fillRule="evenodd" />
      {tag && <path d={p.tag} fill="currentColor" fillRule="evenodd" />}
    </svg>
  );
}

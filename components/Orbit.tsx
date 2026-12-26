"use client";
import { useEffect, useRef, useState } from "react";
import { openDemo } from "@/lib/brief";
import { services } from "@/lib/site";
import { Mark } from "./Logo";

const TAU = Math.PI * 2;
const TILT = (-24 * Math.PI) / 180;
const A = 43, B = 17; // ellipse radii, in % of stage width
const START = 0.5;

function place(angle: number) {
  const x = A * Math.cos(angle), y = B * Math.sin(angle);
  const near = Math.sin(angle);
  return {
    transform: `translate(-50%,-50%) translate(${(x * Math.cos(TILT) - y * Math.sin(TILT)).toFixed(2)}cqw,${(x * Math.sin(TILT) + y * Math.cos(TILT)).toFixed(2)}cqw) scale(${(0.94 + near * 0.14).toFixed(3)})`,
    zIndex: near > 0 ? 4 : 1,
  };
}

export function Orbit() {
  const stage = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const [picked, setPicked] = useState(1);
  const state = useRef({ angle: START, speed: 0, target: null as number | null, hold: false, drag: false, moved: 0 });

  useEffect(() => {
    const el = stage.current!, s = state.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, last = 0, visible = true;
    const draw = () => nodes.current.forEach((n, i) => {
      if (!n) return;
      const p = place(s.angle + (i / services.length) * TAU);
      n.style.transform = p.transform; n.style.zIndex = String(p.zIndex);
    });
    const tick = (t: number) => {
      const dt = Math.min(50, t - (last || t)) / 1000;
      last = t;
      if (s.target !== null) {
        const d = s.target - s.angle;
        s.angle += still.matches ? d : d * Math.min(1, dt * 5);
        if (Math.abs(d) < 0.002) s.target = null;
      } else if (!s.drag) {
        s.speed *= Math.exp(-2.2 * dt);
        s.angle += (s.speed + (s.hold || still.matches ? 0 : 0.16)) * dt;
      }
      draw();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) { last = 0; raf = requestAnimationFrame(tick); }
    });
    io.observe(el);

    let px = 0, pt = 0;
    const down = (e: PointerEvent) => { s.drag = true; s.moved = 0; s.speed = 0; s.target = null; px = e.clientX; pt = e.timeStamp; };
    const move = (e: PointerEvent) => {
      if (!s.drag) return;
      const d = (-(e.clientX - px) / el.clientWidth) * 3.2, dt = Math.max(8, e.timeStamp - pt) / 1000;
      s.moved += Math.abs(e.clientX - px);
      s.angle += d; s.speed = Math.max(-5, Math.min(5, d / dt)); px = e.clientX; pt = e.timeStamp;
    };
    const up = () => { s.drag = false; setTimeout(() => { s.moved = 0; }); }; // after the click that ends a drag
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") s.hold = true; };
    const leave = () => { s.hold = false; };
    el.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const pick = (i: number) => {
    const s = state.current;
    if (s.moved > 6) return; // that was a drag, not a click
    setPicked(i);
    let t = Math.PI / 2 - (i / services.length) * TAU; // front and centre
    t += Math.round((s.angle - t) / TAU) * TAU;
    s.target = t; s.speed = 0;
  };

  const s = services[picked];
  const ring = { cx: 50, cy: 50, rx: A, ry: B };
  return (
    <div className="orbit">
      <div className="stage" ref={stage}>
        <svg className="ring ring-back" viewBox="0 0 100 100" aria-hidden="true"><ellipse {...ring} transform="rotate(-24 50 50)" /></svg>
        <Mark className="mark mark-legs" part="legs" />
        <Mark className="mark mark-swoosh" part="swoosh" />
        <svg className="ring ring-front" viewBox="0 0 100 100" aria-hidden="true"><path d={`M${50 - A} 50A${A} ${B} 0 0 0 ${50 + A} 50`} transform="rotate(-24 50 50)" /></svg>
        {services.map((v, i) => (
          <button key={v.id} ref={(n) => { nodes.current[i] = n; }} className="node" style={place(START + (i / services.length) * TAU)}
            aria-pressed={i === picked} onClick={() => pick(i)}>{v.short}</button>
        ))}
      </div>
      <div className="orbit-note" aria-live="polite">
        <p><b>{s.name}</b><span>{s.line}</span></p>
        <button className="link" onClick={() => openDemo(s.id)}>Try the demo</button>
      </div>
    </div>
  );
}

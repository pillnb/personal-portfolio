"use client";
import { useEffect, useRef } from "react";

/* Cahaya lembut yang mengikuti kursor + cincin kecil yang membesar di atas elemen interaktif.
   Hanya untuk mouse. Mati di layar sentuh dan saat reduced motion. */
const INTERACTIVE = "a,button,[role=button],summary,input,select,textarea,label,[data-cursor-hover]";

export default function CursorFX() {
  const glow = useRef(null), ring = useRef(null);
  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;
    const root = document.documentElement;
    let tx = -300, ty = -300, gx = -300, gy = -300, rx = -300, ry = -300, raf = 0, seen = false;
    const loop = () => {
      const glowEl = glow.current, ringEl = ring.current;
      if (!glowEl || !ringEl) {
        raf = 0;
        return;
      }
      gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
      rx += (tx - rx) * 0.24; ry += (ty - ry) * 0.24;
      glowEl.style.transform = `translate3d(${gx}px,${gy}px,0)`;
      ringEl.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const move = (e) => {
      if (e.pointerType !== "mouse" || !glow.current || !ring.current) return;
      tx = e.clientX; ty = e.clientY;
      if (!seen) { seen = true; gx = rx = tx; gy = ry = ty; root.classList.add("cfx-on"); }
      start();
      ring.current.classList.toggle("is-hover", !!(e.target.closest && e.target.closest(INTERACTIVE)));
    };
    const down = () => ring.current?.classList.add("is-down");
    const up = () => ring.current?.classList.remove("is-down");
    const leave = (e) => { if (!e.relatedTarget) root.classList.remove("cfx-on"); };
    const enter = () => { if (seen) root.classList.add("cfx-on"); };
    const vis = () => (document.hidden ? stop() : start());
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down); window.addEventListener("pointerup", up);
    document.addEventListener("mouseout", leave); document.addEventListener("mouseover", enter);
    document.addEventListener("visibilitychange", vis);
    return () => {
      stop(); root.classList.remove("cfx-on");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up);
      document.removeEventListener("mouseout", leave); document.removeEventListener("mouseover", enter);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  return (
    <>
      <div className="cfx-glow" ref={glow} aria-hidden="true" />
      <div className="cfx-ring" ref={ring} aria-hidden="true"><i /></div>
    </>
  );
}

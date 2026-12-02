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
    const root = document.documentElement;
    let tx = -300, ty = -300, gx = -300, gy = -300, rx = -300, ry = -300, raf = 0, seen = false;
    const loop = () => {
      gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
      rx += (tx - rx) * 0.24; ry += (ty - ry) * 0.24;
      glow.current.style.transform = `translate3d(${gx}px,${gy}px,0)`;
      ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = Math.max(Math.abs(tx - gx), Math.abs(ty - gy), Math.abs(tx - rx), Math.abs(ty - ry)) > 0.1
        ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const move = (e) => {
      if (e.pointerType !== "mouse" || !fine.matches || reduce.matches) return;
      tx = e.clientX; ty = e.clientY;
      if (!seen) { seen = true; gx = rx = tx; gy = ry = ty; root.classList.add("cfx-on"); }
      ring.current.classList.toggle("is-hover", !!(e.target.closest && e.target.closest(INTERACTIVE)));
      start();
    };
    const down = (event) => { if (seen && event.pointerType === "mouse") ring.current.classList.add("is-down"); };
    const up = () => ring.current.classList.remove("is-down");
    const hide = () => { seen = false; stop(); root.classList.remove("cfx-on"); up(); };
    const leave = (e) => { if (!e.relatedTarget) hide(); };
    const vis = () => { if (document.hidden) hide(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down); window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    document.addEventListener("mouseout", leave);
    document.addEventListener("visibilitychange", vis);
    fine.addEventListener("change", hide); reduce.addEventListener("change", hide);
    return () => {
      stop(); root.classList.remove("cfx-on");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.removeEventListener("mouseout", leave);
      document.removeEventListener("visibilitychange", vis);
      fine.removeEventListener("change", hide); reduce.removeEventListener("change", hide);
    };
  }, []);
  return (
    <>
      <div className="cfx-glow" ref={glow} aria-hidden="true" />
      <div className="cfx-ring" ref={ring} aria-hidden="true"><i /></div>
    </>
  );
}

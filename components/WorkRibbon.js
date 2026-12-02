"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { projects } from "../lib/data";

/* Pita proyek: kartu-kartu layar pertama tiap proyek dirangkai jadi satu pita yang meliuk 3D,
   bergeser mengikuti scroll saat section menempel di layar. */
const reel = ["bki", "sig", "dw", "kg", "fr", "kc", "fc", "db"].map((id) => projects.find((p) => p.id === id)).filter(Boolean);
const N = reel.length;
const STICKY_TOP = 76;
const FIRST = 0.62, LAST = 0.38;          // posisi kartu pertama dan terakhir (pecahan lebar layar)
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeInv = (t) => (t < 0.5 ? Math.sqrt(Math.max(0, t) / 2) : 1 - Math.sqrt(Math.max(0, 1 - t) / 2));
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function RibbonCard({ project, src, tabIndex, onOpen, onFocus }) {
  return (
    <button type="button" className="rb-btn" style={{ "--c": project.color }} onClick={onOpen} onFocus={onFocus}
      tabIndex={tabIndex} aria-label={`Buka proyek ${project.title}`}>
      {src ? <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
        : <span className="rb-fb" aria-hidden="true"><b>{project.title}</b></span>}
      <span className="rb-tag"><i />{project.cat}</span>
      <span className="rb-title">{project.title}</span>
    </button>
  );
}

export default function WorkRibbon({ thumbnails = {}, onProject }) {
  const reduce = useReducedMotion();
  const section = useRef(null), stage = useRef(null), cards = useRef([]), size = useRef({ W: 0, H: 0, cw: 0 });
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: [`start ${STICKY_TOP}px`, "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });
  const topX = useTransform(p, [0, 0.22], ["70vw", "0vw"]);
  const botX = useTransform(p, [0, 0.22], ["-70vw", "0vw"]);
  const capO = useTransform(p, [0.1, 0.26], [0, 1]);

  const draw = useCallback((v) => {
    const { W, H, cw } = size.current;
    if (!W) return;
    const pitch = cw * 1.04;
    const first = W * FIRST, last = W * LAST - (N - 1) * pitch;
    const x0 = first + (last - first) * ease(clamp01((v - 0.08) / 0.84));
    let best = 0, bestD = Infinity;
    cards.current.forEach((el, i) => {
      if (!el) return;
      const cx = x0 + i * pitch, rel = (cx - W / 2) / (W / 2), a = Math.abs(rel);
      const ph = rel * 2.4 + v * Math.PI * 5, wave = Math.sin(ph);
      el.style.transform = `translate3d(${cx - W / 2}px,${wave * Math.min(64, H * 0.11)}px,${Math.cos(ph) * 70}px) rotateZ(${-5 + rel * 7}deg) rotateX(${Math.cos(ph) * 5}deg) rotateY(${wave * 30}deg)`;
      el.style.setProperty("--tw", `${wave * 30}deg`);
      el.style.opacity = String(1 - clamp01((a - 0.7) / 0.35) * 0.9);
      el.style.zIndex = String(Math.round(100 - a * 60));
      el.style.pointerEvents = a < 1.05 ? "auto" : "none";
      if (Math.abs(cx - W / 2) < bestD) { bestD = Math.abs(cx - W / 2); best = i; }
    });
    setActive((c) => (c === best ? c : best));
  }, []);
  useMotionValueEvent(p, "change", draw);
  useEffect(() => {
    if (reduce || !stage.current) return;
    const measure = () => {
      const s = stage.current, c = cards.current[0];
      size.current = { W: s.clientWidth, H: s.clientHeight, cw: c ? c.offsetWidth : 280 };
      draw(p.get());
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage.current); measure();
    return () => ro.disconnect();
  }, [reduce, p, draw]);

  const jump = (i) => {
    const el = section.current, { W, cw } = size.current;
    if (!el || !W) return;
    const pitch = cw * 1.04, first = W * FIRST, last = W * LAST - (N - 1) * pitch;
    const t = clamp01(((W / 2 - i * pitch) - first) / (last - first));
    const v = 0.08 + 0.84 * easeInv(t);
    const top = window.scrollY + el.getBoundingClientRect().top - STICKY_TOP;
    window.scrollTo({ top: top + Math.max(0, el.offsetHeight - window.innerHeight + STICKY_TOP) * v, behavior: "smooth" });
  };

  if (reduce) {
    return (
      <section id="reel" className="rb-static" aria-labelledby="ribbon-title">
        <div className="wrap">
          <h2 className="h2" id="ribbon-title">Proyek dalam gerak</h2>
          <ul className="rb-grid">
            {reel.map((pr) => <li key={pr.id}><RibbonCard project={pr} src={thumbnails[pr.id]} onOpen={() => onProject(pr.id)} /></li>)}
          </ul>
          <a className="rb-link" href="#projects">Lihat semua proyek <span aria-hidden="true">→</span></a>
        </div>
      </section>
    );
  }
  return (
    <section id="reel" className="rb-sec" ref={section} aria-labelledby="ribbon-title">
      <div className="rb-panel">
        <div className="rb-clip" ref={stage}>
          <h2 id="ribbon-title" className="rb-words" aria-label="Proyek dalam gerak">
            <motion.span className="rb-word out" style={{ x: topX }} aria-hidden="true">Proyek dalam</motion.span>
            <motion.span className="rb-word" style={{ x: botX }} aria-hidden="true">gerak</motion.span>
          </h2>
          <motion.p className="rb-cap" style={{ opacity: capO }}>Layar pertama dari tiap proyek, dirangkai jadi satu pita yang bergerak mengikuti gulir halamanmu.</motion.p>
          <div className="rb-persp">
            <ul className="rb-list">
              {reel.map((pr, i) => (
                <li key={pr.id} className="rb-card" ref={(el) => { cards.current[i] = el; }}>
                  <RibbonCard project={pr} src={thumbnails[pr.id]} tabIndex={i === active ? 0 : -1}
                    onOpen={() => onProject(pr.id)} onFocus={() => { if (i !== active) jump(i); }} />
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="rb-foot">
          <p className="rb-note">Gulir untuk menggeser pita. Ketuk kartu untuk membuka proyek.</p>
          <div className="rb-ctrl" role="group" aria-label="Navigasi pita proyek">
            <button type="button" className="btn alt sm" disabled={active === 0} onClick={() => jump(active - 1)}>Sebelumnya</button>
            <span aria-live="polite">{active + 1} / {N}</span>
            <button type="button" className="btn alt sm" disabled={active === N - 1} onClick={() => jump(active + 1)}>Berikutnya</button>
          </div>
          <a className="rb-link" href="#projects">Lihat semua proyek <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </section>
  );
}

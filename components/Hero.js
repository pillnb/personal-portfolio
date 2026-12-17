"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import StackIcon from "./StackIcon";
import { profile } from "../lib/data";

/* Six technology labels around the photo: three on each side, clear of the face. */
const CHIPS = [
  { depth: 1, dir: [-1, -0.8], c: "--b" },
  { depth: 1.35, dir: [1, -0.8], c: "--r" },
  { depth: 0.8, dir: [-1, 0.1], c: "--y" },
  { depth: 1.2, dir: [1, 0.1], c: "--g" },
  { depth: 0.9, dir: [-0.8, 0.9], c: "--b" },
  { depth: 1.4, dir: [0.8, 0.9], c: "--r" },
];

function HeroChip({ name, cfg, cursorX, cursorY, scroll, motionOn }) {
  const x = useTransform([cursorX, scroll], ([p, s]) => p * 25 * cfg.depth + s * cfg.dir[0] * 30 * cfg.depth);
  const y = useTransform([cursorY, scroll], ([p, s]) => p * 21 * cfg.depth + s * cfg.dir[1] * 25 * cfg.depth);
  const o = useTransform(scroll, [0.15, 0.85], [1, 0.12]);
  return (
    <motion.span className="hv-chip" aria-hidden="true"
      style={{ "--c": `var(${cfg.c})`, x: motionOn ? x : 0, y: motionOn ? y : 0, opacity: motionOn ? o : 1 }}>
      <span><StackIcon name={name} />{name}</span>
    </motion.span>
  );
}

function HeroStage({ cursorX, cursorY, scroll, tilt, motionOn }) {
  const [err, setErr] = useState(false);
  const rotateY = useTransform(cursorX, [-0.5, 0.5], [-10, 10]);
  const rotateX = useTransform(cursorY, [-0.5, 0.5], [8, -8]);
  const blobX = useTransform([cursorX, scroll], ([p, s]) => -p * 34 + s * 24);
  const blobY = useTransform([cursorY, scroll], ([p, s]) => -p * 26 + s * 46);
  const blobR = useTransform(scroll, [0, 1], [0, 16]);
  const sunX = useTransform([cursorX, scroll], ([p, s]) => p * 54 - s * 36);
  const sunY = useTransform([cursorY, scroll], ([p, s]) => p * 44 + s * 84);
  const dotX = useTransform([cursorX, scroll], ([p, s]) => -p * 46 + s * 40);
  const dotY = useTransform([cursorY, scroll], ([p, s]) => -p * 36 - s * 52);
  const ringX = useTransform([cursorX, scroll], ([p, s]) => p * 36 + s * 30);
  const ringY = useTransform([cursorY, scroll], ([p, s]) => p * 30 + s * 70);
  const photoX = useTransform(cursorX, [-0.5, 0.5], [-8, 8]);
  const photoY = useTransform(cursorY, [-0.5, 0.5], [-6, 6]);
  const m = (v) => (motionOn ? v : 0);
  return (
    <div className="hv-stage">
      <motion.div className="hv-tilt" style={{ rotateX: tilt ? rotateX : 0, rotateY: tilt ? rotateY : 0, transformPerspective: 900 }}
        initial={false} animate={{ opacity: 1, scale: 1 }}>
        <motion.i className="hv-shape hv-blob" style={{ x: m(blobX), y: m(blobY), rotate: m(blobR) }} />
        <motion.i className="hv-shape hv-sun" style={{ x: m(sunX), y: m(sunY) }} />
        <motion.i className="hv-shape hv-dot" style={{ x: m(dotX), y: m(dotY) }} />
        <motion.i className="hv-shape hv-ring" style={{ x: m(ringX), y: m(ringY) }} />
        <motion.div className="hv-photo" style={{ x: tilt ? photoX : 0, y: tilt ? photoY : 0 }}>
          {err ? <div className="hv-fallback" aria-hidden="true">V</div>
            : <img src="/photo.png" alt={`Foto ${profile.name}`} draggable={false} onError={() => setErr(true)} />}
        </motion.div>
      </motion.div>
      {(profile.heroTools ?? []).slice(0, CHIPS.length).map((name, i) => (
        <HeroChip key={name} name={name} cfg={CHIPS[i]} cursorX={cursorX} cursorY={cursorY} scroll={scroll} motionOn={motionOn} />
      ))}
    </div>
  );
}

function TypingRoles({ active, reduced }) {
  const roles = profile.roles;
  const [frame, setFrame] = useState({ index: 0, count: roles[0].length, phase: "hold" });
  const role = roles[frame.index];

  useEffect(() => {
    if (!active || reduced) return;
    let timer;
    const schedule = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      const delay = { type: 76, hold: frame.index === 0 ? 3500 : 1700, erase: 46, gap: 230 }[frame.phase];
      timer = setTimeout(() => {
        setFrame((c) => {
          switch (c.phase) {
            case "hold": return { ...c, phase: "erase" };
            case "erase": return { ...c, count: c.count - 1, phase: c.count === 1 ? "gap" : "erase" };
            case "gap": return { index: (c.index + 1) % roles.length, count: 0, phase: "type" };
            default: return { ...c, count: c.count + 1, phase: c.count + 1 === role.length ? "hold" : "type" };
          }
        });
      }, delay);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", schedule); };
  }, [active, reduced, frame, role.length, roles]);

  return (
    <p className={`hero-roles${active ? "" : " is-paused"}`}>
      <span className="hero-roles-static">{roles.join(", ")}</span>
      <span className="hero-roles-motion" data-role={frame.index} aria-hidden="true">
        <span className="hero-bars"><b /><b /><b /><b /></span>
        <span className="hero-role-text">{role.slice(0, frame.count)}<i /></span>
      </span>
    </p>
  );
}

export default function Hero({ onProject }) {
  const section = useRef(null);
  const active = useInView(section);
  const reduced = useReducedMotion();
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const q = matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(q.matches);
    update(); q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  const tilt = fine && !reduced;
  const motionOn = !reduced;

  const cursorX = useSpring(0, { stiffness: 115, damping: 22 });
  const cursorY = useSpring(0, { stiffness: 115, damping: 22 });
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const scroll = useSpring(scrollYProgress, { stiffness: 120, damping: 29 });
  const textY = useTransform(scroll, [0, 1], [0, 130]);
  const textOpacity = useTransform(scroll, [0.1, 0.9], [1, 0.18]);
  const portraitY = useTransform(scroll, [0, 1], [0, 90]);
  const portraitScale = useTransform(scroll, [0, 1], [1, 0.9]);
  const portraitRoll = useTransform(scroll, [0, 1], [0, -5]);
  const cv = profile.cv && (profile.cv.startsWith("/") ? profile.cv : `/${profile.cv}`);

  return (
    <section id="top" className="hero field-notes" ref={section}
      onPointerMove={(e) => {
        if (!tilt || e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        cursorX.set(Math.max(-0.5, Math.min(0.5, (e.clientX - box.left) / box.width - 0.5)));
        cursorY.set(Math.max(-0.5, Math.min(0.5, (e.clientY - box.top) / box.height - 0.5)));
      }}
      onPointerLeave={() => { cursorX.set(0); cursorY.set(0); }}>
      <div className="wrap hero-grid">
        <motion.div className="hero-intro" style={{ y: motionOn ? textY : 0, opacity: motionOn ? textOpacity : 1 }}>

          <div className="hero-greeting">
            <span className="field-hello">Hello, I&apos;m<span aria-hidden="true" className="hello-stars">&#10022;<small>&#10022;</small></span></span>
            <span className="hero-available">
              Open to Work
              <svg aria-hidden="true" viewBox="0 0 100 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 14C26 44 62 3 41 5S60 46 94 29m-14-6 15 6-8 14" />
              </svg>
            </span>
          </div>
          <h1 className="hero-name">{profile.name}</h1>
          <TypingRoles active={active} reduced={reduced} />
          <p className="hero-goal">{profile.goal}</p>
          <div className="hero-cta">
            <a className="hero-project-link" href="#unggulan">
              View data projects
              <span aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 5l14 14M6 19h13V6" />
                </svg>
              </span>
            </a>
            <a className="btn alt" href="#contact">Contact me</a>
            {cv && <a className="btn alt" href={cv} download>Download CV</a>}
          </div>
        </motion.div>
        <motion.div className="hero-portrait"
          style={{ y: motionOn ? portraitY : 0, scale: motionOn ? portraitScale : 1, rotate: motionOn ? portraitRoll : 0 }}>
          <HeroStage cursorX={cursorX} cursorY={cursorY} scroll={scroll} tilt={tilt} motionOn={motionOn} />
          <button className="field-note" type="button" onClick={() => onProject("ta")}>
            <span className="field-note-label">My thesis</span><strong>2,622 records</strong><span>PT BKI tenders</span>
          </button>
          <a className="field-journal" href="#journal"><span aria-hidden="true">✦</span> Explore My Journal</a>
        </motion.div>
      </div>
    </section>
  );
}

const flow = [
  { label: "Tender pricing", color: "var(--b)", project: "ta", big: "3 models",
    text: "I tested whether regression models could improve on BKI's own estimate of the winning bid.", tools: "SVR, Random Forest, Linear Regression" },
  { label: "Retail analytics", color: "var(--g)", project: "midi", big: "PT Midi",
    text: "I automate promotional stock calculations and build tools for reviewing allocations by branch.", tools: "Google Apps Script" },
  { label: "Visualization", color: "var(--r)", project: "dw", big: "Power BI",
    text: "I transformed raw Excel files into structured tables for an interactive dashboard.", tools: "Excel, Pentaho, DBeaver" },
];

export function HeroFlow({ onProject }) {
  const reduced = useReducedMotion();
  return (
    <div className="wrap hero-flow">
      <ol className="flow" aria-label="Data analysis highlights">
        {flow.map((f, k) => (
          <motion.li key={f.label} style={{ "--c": f.color }}
            initial={reduced ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: reduced ? 0 : k * 0.12, duration: reduced ? 0 : 0.55, ease: "easeOut" }}>
            <button type="button" className="flow-card" onClick={() => onProject(f.project)}>
              <span className="flow-label"><i aria-hidden="true" />{f.label}</span>
              <strong className="flow-big">{f.big}</strong>
              <span className="flow-text">{f.text}</span>
              <span className="flow-tools">{f.tools}</span>
              <span className="flow-go">View case study</span>
            </button>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

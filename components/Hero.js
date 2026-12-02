"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { profile } from "../lib/data";

/* Posisi 6 label alat di sekeliling foto: 3 di kiri, 3 di kanan (tidak menutupi wajah). */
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
      <span><i />{name}</span>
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

/* Mengetik, menahan, menghapus, lalu role berikutnya. Berhenti saat hero di luar layar atau tab tidak aktif. */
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
      const delay = { type: 76, hold: 1700, erase: 46, gap: 230 }[frame.phase];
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
      <span className="hero-roles-motion" aria-hidden="true">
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
          <p className="field-kicker">Catatan dari meja analis <span aria-hidden="true">✳</span></p>
          <h1 className="hero-name"><span className="field-hello">Halo, aku</span> <span className="field-name">{profile.name}</span></h1>
          <TypingRoles active={active} reduced={reduced} />
          <p className="hero-goal"><i aria-hidden="true" />{profile.goal}</p>
          <div className="hero-cta">
            <a className="btn" href="#unggulan">Lihat proyek unggulan</a>
            <a className="btn alt" href="#contact">Hubungi aku</a>
            {cv && <a className="btn alt" href={cv} download>Unduh CV</a>}
          </div>
        </motion.div>
        <motion.div className="hero-portrait"
          style={{ y: motionOn ? portraitY : 0, scale: motionOn ? portraitScale : 1, rotate: motionOn ? portraitRoll : 0 }}>
          <HeroStage cursorX={cursorX} cursorY={cursorY} scroll={scroll} tilt={tilt} motionOn={motionOn} />
          <button className="field-note" type="button" onClick={() => onProject("sig")}>
            <span className="field-note-label">Dari catatanku</span><strong>7 SOP BPMN</strong><span>Bappeda Jatim</span>
          </button>
          <a className="field-journal" href="#journal"><span aria-hidden="true">✦</span> Buka jurnal proyekku</a>
        </motion.div>
      </div>
    </section>
  );
}

/* Tiga bukti: Data, Proses, Sistem (di bawah hero, muncul bertahap saat di-scroll). */
const flow = [
  { label: "Data", color: "var(--b)", project: "sig", big: "37.000+",
    text: "dataset tabular dan 300 dataset geospasial dievaluasi untuk menemukan celah kualitas data.", tools: "SQL, Python, Power BI" },
  { label: "Proses", color: "var(--r)", project: "sig", big: "7 SOP",
    text: "alur kerja pengelolaan data distandarkan menjadi SOP berbasis BPMN.", tools: "BPMN, SWOT, Ward & Peppard" },
  { label: "Sistem", color: "var(--g)", project: "bki", big: "Excel → Web",
    text: "pengelolaan pegawai di PT BKI dipindahkan ke satu aplikasi web terpusat.", tools: "Next.js, PostgreSQL, Prisma" },
];

export function HeroFlow({ onProject }) {
  const reduced = useReducedMotion();
  return (
    <div className="wrap hero-flow">
      <ol className="flow" aria-label="Cara kerjaku: dari data, ke proses, ke sistem">
        {flow.map((f, k) => (
          <motion.li key={f.label} style={{ "--c": f.color }}
            initial={reduced ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: reduced ? 0 : k * 0.12, duration: reduced ? 0 : 0.55, ease: "easeOut" }}>
            <button type="button" className="flow-card" onClick={() => onProject(f.project)}>
              <span className="flow-label"><i aria-hidden="true" />{f.label}</span>
              <strong className="flow-big">{f.big}</strong>
              <span className="flow-text">{f.text}</span>
              <span className="flow-tools">{f.tools}</span>
              <span className="flow-go">Lihat studi kasus</span>
            </button>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

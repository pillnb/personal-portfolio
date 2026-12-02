"use client";
import AppearanceControls from "./AppearanceControls";
import StackPlayground from "./StackPlayground";
import WorkRibbon from "./WorkRibbon";
import { useEffect, useRef, useState } from "react";
import {
  motion, AnimatePresence, MotionConfig, useScroll, useSpring, useMotionValue,
  useTransform, useInView, animate,
} from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { profile, stats, stickers, skills, projects, featuredCases, jobs, certs } from "../lib/data";
import JournalBook from "./JournalBook";

const DEV = process.env.NODE_ENV !== "production";
const COLORS = ["var(--b)", "var(--r)", "var(--y)", "var(--g)"];
const SPARK = "M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z";
const nodesProject = projects.find((project) => project.id === "kg");

function projectDetail(project, study, galleries) {
  return { ...project, tag: project.cat, study, images: galleries[project.id] ?? project.images };
}

/* ---------- helpers ---------- */
const Reveal = ({ children, delay = 0, className, style }) => {
  const reduced = useReducedMotion();
  return (
  <motion.div className={className} style={style}
    initial={reduced ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }} transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : delay, ease: "easeOut" }}>
    {children}
  </motion.div>
  );
};

const Sparkle = ({ c, s = 28, d = 0, style }) => {
  const reduced = useReducedMotion();
  return (
  <motion.svg aria-hidden className="spark" viewBox="0 0 24 24" width={s} height={s} style={style}
    animate={reduced ? { scale: 1, rotate: 0 } : { scale: [1, 1.25, 1], rotate: [0, 45, 0] }}
    transition={reduced ? { duration: 0 } : { duration: 5, repeat: Infinity, delay: d, ease: "easeInOut" }}>
    <path d={SPARK} fill={c} />
  </motion.svg>
  );
};

const GDots = () => (
  <div className="gdots" aria-hidden>
    {COLORS.map((c, k) => (
      <motion.i key={c} style={{ background: c }} initial={{ scale: 0 }} whileInView={{ scale: 1, y: [0, -10, 0] }}
        viewport={{ once: true }} transition={{ delay: k * 0.1, duration: 0.6 }}
        whileHover={{ y: -8, scale: 1.3 }} />
    ))}
  </div>
);

const Head = ({ title, sub }) => (
  <Reveal><GDots /><h2 className="h2">{title}</h2>{sub && <p className="sub">{sub}</p>}</Reveal>
);

function Counter({ to, suffix = "" }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView || reduced) return;
    const c = animate(0, to, { duration: 1.6, ease: "easeOut", onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduced, to]);
  const value = reduced ? to : n;
  return <span ref={ref}>{to === 2030 ? value : value.toLocaleString("en-US")}{suffix}</span>;
}

function Tilt({ children, className, style, onClick, label }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), { stiffness: 220, damping: 18 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), { stiffness: 220, damping: 18 });
  return (
    <motion.button className={className} onClick={onClick} aria-label={label}
      style={{ ...style, rotateX: reduced ? 0 : rx, rotateY: reduced ? 0 : ry, transformPerspective: 900 }}
      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
      onMouseMove={(e) => {
        if (reduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.button>
  );
}

/* Gambar dengan fallback: dev = kotak penanda lokasi file, production = disembunyikan */
function Img({ src, alt = "", onFail }) {
  const [bad, setBad] = useState(false);
  if (bad) return DEV ? <div className="ph"><b>Gambar belum ada</b><span>public{src}</span></div> : null;
  return <img src={src} alt={alt} loading="lazy" decoding="async" draggable={false}
    onError={() => { setBad(true); onFail && onFail(src); }} />;
}

function Cover({ src, title, color, count }) {
  const [bad, setBad] = useState(false);
  return (
    <div className="cover" style={{ "--c": color }}>
      {src && !bad
        ? <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBad(true)} />
        : <div className="fb"><span>{title[0]}</span>{DEV && src && <small>public{src}</small>}</div>}
      {count > 1 && <em className="badge">{count} foto</em>}
    </div>
  );
}

/* ---------- modal galeri (dipakai proyek, pengalaman, sertifikat) ---------- */
function Modal({ item, start = 0, onClose }) {
  const [i, setI] = useState(start);
  const [failed, setFailed] = useState({});
  const all = item.images || [];
  const list = DEV ? all : all.filter((s) => !failed[s]);
  const cur = Math.min(i, Math.max(list.length - 1, 0));
  const n = list.length;

  useEffect(() => {
    const k = (e) => {
      if (e.key === "Escape") onClose();
      if (n > 1 && e.key === "ArrowRight") setI((v) => (v + 1) % n);
      if (n > 1 && e.key === "ArrowLeft") setI((v) => (v - 1 + n) % n);
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [n, onClose]);

  const fail = (s) => setFailed((f) => ({ ...f, [s]: true }));
  return (
    <motion.div className="backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="modal" role="dialog" aria-modal="true" aria-label={item.title} style={{ "--c": item.color }}
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.88, y: 40, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}>
        <button className="x" onClick={onClose} aria-label="Tutup" autoFocus>✕</button>
        {all.length > 0 && (
          <>
            <div className="viewer">
              {n > 0 ? (
                <AnimatePresence mode="wait">
                  <motion.div key={list[cur]} style={{ position: "absolute", inset: 0 }}
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
                    <Img src={list[cur]} alt={`${item.title}, gambar ${cur + 1}`} onFail={fail} />
                  </motion.div>
                </AnimatePresence>
              ) : <div className="fb">{item.title[0]}</div>}
              {n > 1 && (
                <>
                  <button className="navb prev" onClick={() => setI((cur - 1 + n) % n)} aria-label="Gambar sebelumnya">‹</button>
                  <button className="navb next" onClick={() => setI((cur + 1) % n)} aria-label="Gambar berikutnya">›</button>
                  <span className="count">{cur + 1} / {n}</span>
                </>
              )}
            </div>
            {n > 1 && (
              <div className="strip">
                {list.map((s, k) => (
                  <button key={s} className={k === cur ? "on" : ""} onClick={() => setI(k)} aria-label={`Lihat gambar ${k + 1}`}>
                    <Img src={s} onFail={fail} />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <div className={all.length ? "mbody" : "mbody mbody-no-gallery"}>
          <span className="cat"><i />{item.tag}</span>
          <h3>{item.title}</h3>
          {item.sub && <p className="org">{item.sub}</p>}
          {item.study ? <CaseStudy study={item.study} /> : item.desc && <p style={{ margin: 0, color: "var(--soft)" }}>{item.desc}</p>}
          {item.bullets && <ul>{item.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
          {item.tools && item.tools.length > 0 && (
            <div className="chips">{item.tools.map((t) => <span key={t} className="cat"><i />{t}</span>)}</div>
          )}
          {item.links && item.links.length > 0 && (
            <div className="btns" style={{ marginTop: 20 }}>
              {item.links.map((l) => <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- hero ---------- */
const skillNames = skills.flatMap(({ items }) => items);
const orbitTools = [
  ["SQL", "--b", -1, -0.7, 0.9], ["Python", "--r", 1, -0.65, 1.2],
  ["Power BI", "--y", -1, 0.12, 0.65], ["Tableau", "--g", 1, 0.18, 0.8],
  ["Next.js", "--g", -0.8, 0.85, 1.1], ["PostgreSQL", "--b", 0.85, 0.9, 1.35],
].flatMap(([name, ...placement]) => {
  const skill = skillNames.find((item) => item === name);
  return skill ? [[skill, ...placement]] : [];
});

function OrbitLabel({ tool, cursorX, cursorY, scroll, reduced }) {
  const [name, color, directionX, directionY, depth] = tool;
  const x = useTransform([cursorX, scroll], ([pointer, amount]) => pointer * 25 * depth + amount * 25 * directionX * depth);
  const y = useTransform([cursorY, scroll], ([pointer, amount]) => pointer * 21 * depth + amount * 23 * directionY * depth);
  return (
    <motion.span className="hero-orbit-label" aria-hidden="true"
      style={{ "--skill-color": `var(${color})`, x: reduced ? 0 : x, y: reduced ? 0 : y }}>
      <span><i />{name}</span>
    </motion.span>
  );
}

function Avatar({ cursorX, cursorY, scroll, enabled, reduced }) {
  const [err, setErr] = useState(false);
  const rotateY = useTransform(cursorX, [-0.5, 0.5], [-9, 9]);
  const rotateX = useTransform(cursorY, [-0.5, 0.5], [8, -8]);
  const blobX = useTransform([cursorX, scroll], ([pointer, amount]) => -pointer * 29 + amount * 18);
  const blobY = useTransform([cursorY, scroll], ([pointer, amount]) => -pointer * 24 + amount * 15);
  const photoX = useTransform(cursorX, [-0.5, 0.5], [-5, 5]);
  const photoY = useTransform(cursorY, [-0.5, 0.5], [-5, 5]);
  return (
    <div className="stage">
      <motion.div className="avatar" style={{ rotateX: enabled ? rotateX : 0, rotateY: enabled ? rotateY : 0, transformPerspective: 900 }}>
        <motion.div className="blob" style={{ x: reduced ? 0 : blobX, y: reduced ? 0 : blobY }} />
        <motion.div className="photo" style={{ x: enabled ? photoX : 0, y: enabled ? photoY : 0 }}>
          {err ? <div className="fallback" aria-hidden="true">V</div>
            : <img src="/photo.png" alt={`Foto ${profile.name}`} draggable={false} onError={() => setErr(true)} />}
        </motion.div>
      </motion.div>
      {orbitTools.map((tool) => (
        <OrbitLabel key={tool[0]} tool={tool} cursorX={cursorX} cursorY={cursorY} scroll={scroll}
          reduced={reduced} />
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
      const delay = { type: 76, hold: 1700, erase: 46, gap: 230 }[frame.phase];
      timer = setTimeout(() => {
        setFrame((current) => {
          switch (current.phase) {
            case "hold": return { ...current, phase: "erase" };
            case "erase": return { ...current, count: current.count - 1, phase: current.count === 1 ? "gap" : "erase" };
            case "gap": return { index: (current.index + 1) % roles.length, count: 0, phase: "type" };
            default: return { ...current, count: current.count + 1, phase: current.count + 1 === role.length ? "hold" : "type" };
          }
        });
      }, delay);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [active, reduced, frame, role.length, roles]);

  return (
    <p className={`hero-roles${active ? "" : " is-paused"}`}>
      <span className="hero-roles-static">{roles.join(" ? ")}</span>
      <span className="hero-roles-motion" aria-hidden="true">
        <span className="hero-role-text">{role.slice(0, frame.count)}<i /></span>
      </span>
    </p>
  );
}

const flow = [
  { label: "Data", color: "var(--b)", project: "sig", big: "37.000+",
    text: "dataset tabular dan 300 dataset geospasial dievaluasi untuk menemukan celah kualitas data.", tools: "SQL, Python, Power BI" },
  { label: "Proses", color: "var(--r)", project: "sig", big: "7 SOP",
    text: "alur kerja pengelolaan data distandarkan menjadi SOP berbasis BPMN.", tools: "BPMN, SWOT, Ward & Peppard" },
  { label: "Sistem", color: "var(--g)", project: "bki", big: "Excel → Web",
    text: "pengelolaan pegawai di PT BKI dipindahkan ke satu aplikasi web terpusat.", tools: "Next.js, PostgreSQL, Prisma" },
];

function Hero({ onProject }) {
  const section = useRef(null);
  const active = useInView(section);
  const reduced = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);
  useEffect(() => {
    const query = matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const pointerEnabled = finePointer && !reduced;
  const cursorX = useSpring(0, { stiffness: 115, damping: 22 });
  const cursorY = useSpring(0, { stiffness: 115, damping: 22 });
  const glowX = useTransform(cursorX, [-0.5, 0.5], ["0%", "100%"]);
  const glowY = useTransform(cursorY, [-0.5, 0.5], ["0%", "100%"]);
  const glowOpacity = useSpring(0, { stiffness: 115, damping: 25 });
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const scroll = useSpring(scrollYProgress, { stiffness: 120, damping: 29 });
  const textY = useTransform(scroll, [0, 1], [0, 98]);
  const textOpacity = useTransform(scroll, [0.12, 0.88], [1, 0.24]);
  const portraitY = useTransform(scroll, [0, 1], [0, 56]);
  const portraitScale = useTransform(scroll, [0, 1], [1, 0.94]);
  const portraitRoll = useTransform(scroll, [0, 1], [0, -4]);

  return (
    <section id="top" className="hero field-notes" ref={section}
      onPointerMove={(event) => {
        if (!pointerEnabled || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        cursorX.set(Math.max(-0.5, Math.min(0.5, (event.clientX - box.left) / box.width - 0.5)));
        cursorY.set(Math.max(-0.5, Math.min(0.5, (event.clientY - box.top) / box.height - 0.5)));
        glowOpacity.set(1);
      }}
      onPointerLeave={() => { cursorX.set(0); cursorY.set(0); glowOpacity.set(0); }}>
      {pointerEnabled && <motion.div className="hero-glow" aria-hidden="true"
        style={{ "--glow-x": glowX, "--glow-y": glowY, opacity: glowOpacity }} />}
      <div className="wrap hero-grid">
        <motion.div className="hero-intro" style={{ y: reduced ? 0 : textY, opacity: reduced ? 1 : textOpacity }}>
          <p className="field-kicker">Catatan dari meja analis <span aria-hidden="true">✳</span></p>
          <h1 className="hero-name"><span className="field-hello">Halo, aku</span> <span className="field-name">{profile.name}</span></h1>
          <TypingRoles active={active} reduced={reduced} />
          <p className="hero-goal"><i aria-hidden="true" />{profile.goal}</p>
          <div className="hero-cta">
            <a className="btn" href="#unggulan">Lihat proyek unggulan</a>
            <a className="btn alt" href="#contact">Hubungi aku</a>
            {profile.cv && <a className="btn alt" href={profile.cv} download>Unduh CV</a>}
          </div>
        </motion.div>
        <motion.div className="hero-portrait" style={{
          y: reduced ? 0 : portraitY, scale: reduced ? 1 : portraitScale, rotate: reduced ? 0 : portraitRoll,
        }}>
          <Avatar cursorX={cursorX} cursorY={cursorY} scroll={scroll} enabled={pointerEnabled} reduced={reduced} />
          <button className="field-note" type="button" onClick={() => onProject("sig")}>
            <span className="field-note-label">Dari catatanku</span>
            <strong>7 SOP BPMN</strong>
            <span>Bappeda Jatim</span>
          </button>
          <a className="field-journal" href="#journal"><span aria-hidden="true">✦</span> Buka jurnal proyekku</a>
        </motion.div>
      </div>
    </section>
  );
}

function HeroFlow({ onProject }) {
  const reduced = useReducedMotion();
  return (
    <div className="wrap hero-flow">
      <ol className="flow" aria-label="Cara kerjaku: dari data, ke proses, ke sistem">
        {flow.map((f, k) => (
          <motion.li key={f.label} style={{ "--c": f.color }}
            initial={reduced ? false : { y: 20 }}
            whileInView={{ y: 0 }} viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: reduced ? 0 : k * 0.12, duration: reduced ? 0 : 0.45 }}>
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

function FeaturedTrail() {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "end 48%"] });
  return (
    <div className="featured-trail" ref={ref}>
      <span className="featured-trail-line" aria-hidden="true">
        <motion.span style={{ scaleY: reduceMotion ? 1 : scrollYProgress }} />
      </span>
      <a href="#featured-bki">Mulai dari studi kasus BKI</a>
    </div>
  );
}

function About() {
  return (
    <section id="about">
      <div className="wrap about">
        <Reveal>
          <GDots /><h2 className="h2">Tentang aku</h2>
          <p style={{ marginTop: 20 }}>{profile.about}</p>
        </Reveal>
        <div className="stats">
          {stats.map((s, k) => (
            <Reveal key={s.label} delay={k * 0.08}>
              <motion.div className="stat glass" style={{ "--c": s.color }} whileHover={{ y: -6 }}>
                <b><Counter to={s.to} suffix={s.suffix} /></b>
                <span>{s.label}</span>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- stiker interaktif untuk berkenalan ---------- */
function Board({ onOpen, galleries }) {
  const pad = useRef(null);
  const [active, setActive] = useState(null);
  const [round, setRound] = useState(0);
  const cur = stickers.find((s) => s.id === active);
  const pick = (id) => setActive(id);
  return (
    <section id="kenalan">
      <div className="wrap">
        <Head title="Kenalan dulu" sub="Seret stiker ke mana saja, lalu ketuk untuk membaca ceritanya. Tiap stiker adalah satu hal tentang aku." />
        <Reveal>
          <div className="board">
            <div className="pad" ref={pad} key={round}>
              {stickers.map((s, k) => (
                <motion.div key={s.id} className={`sticker${active === s.id ? " on" : ""}`} role="button" tabIndex={0}
                  aria-pressed={active === s.id} aria-label={`${s.label}. Ketuk untuk detail`}
                  drag dragConstraints={pad} dragMomentum={false} dragElastic={0.12}
                  style={{
                    left: `min(${s.x}%, calc(100% - 215px))`, top: `${s.y}%`, rotate: s.rot, "--c": `var(--${s.c})`,
                    background: `var(--${s.c})`, color: s.c === "y" ? "#202124" : "#fff", borderRadius: s.shape,
                    zIndex: active === s.id ? 10 : 1,
                  }}
                  initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 200, damping: 14, delay: k * 0.06 }}
                  whileHover={{ scale: 1.07 }} whileDrag={{ scale: 1.12, zIndex: 20 }}
                  onTap={() => pick(s.id)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(s.id); } }}>
                  {s.label}
                </motion.div>
              ))}
            </div>
            <div className="info" aria-live="polite">
              <div className="txt">
                {cur ? (
                  <>
                    <i style={{ background: `var(--${cur.c})` }} />
                    <div>
                      <b>{cur.label}</b><p>{cur.detail}</p>
                      {cur.id === "nodes" && (
                        <button className="btn alt sm sticker-project" onClick={() => onOpen(projectDetail(nodesProject, undefined, galleries))}>
                          Lihat AI Graph Engineering
                        </button>
                      )}
                    </div>
                  </>
                ) : <p style={{ margin: 0, color: "var(--soft)" }}>Belum ada stiker yang dipilih. Coba ketuk salah satu.</p>}
              </div>
              <button className="btn alt sm" onClick={() => { setRound((r) => r + 1); setActive(null); }}>Susun ulang</button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Skills() {
  const all = skills.flatMap((g) => g.items);
  return (
    <section id="skills">
      <div className="wrap">
        <Head title="Skill & keahlian" sub="Dikelompokkan berdasarkan cara aku memakainya." />
        {skills.map((g) => (
          <div key={g.group}>
            <div className="group-title">{g.group}</div>
            <div className="chips">
              {g.items.map((it, k) => (
                <motion.span key={it} className="chip2 glass" style={{ "--c": g.color }}
                  initial={{ opacity: 0, scale: 0.7 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: k * 0.04 }} whileHover={{ y: -4 }}>
                  <i />{it}
                </motion.span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="marquee" aria-hidden>
        <div className="track">
          {[...all, ...all].map((s, k) => <span key={k}>{s} <span style={{ color: COLORS[k % 4] }}>✦</span></span>)}
        </div>
      </div>
      <div className="wrap"><StackPlayground groups={skills} /></div>
    </section>
  );
}

function FlowDiagram({ steps, contribution, decorative = false }) {
  const List = decorative ? "span" : "ol";
  const Step = decorative ? "span" : "li";
  return (
    <List className="case-flow" aria-hidden={decorative || undefined}>
      {steps.map((step, index) => (
        <Step key={step} className="case-step">
          <span className="case-node" aria-hidden="true" />
          <span>{step}{index === contribution && <strong>Kontribusiku</strong>}</span>
        </Step>
      ))}
    </List>
  );
}

function CaseStudy({ study }) {
  const [showAfter, setShowAfter] = useState(false);
  return (
    <>
      <dl className="case-summary">
        <div><dt>Masalah</dt><dd>{study.problem}</dd></div>
        <div><dt>Peranku</dt><dd>{study.role}</dd></div>
        <div><dt>Hasil</dt><dd>{study.result}</dd></div>
      </dl>
      {study.flow ? (
        <div className="case-panel">
          <h4>Alur kerja BKI</h4>
          <div className="case-toggle" role="group" aria-label="Pilih versi alur kerja">
            <button type="button" aria-pressed={!showAfter} onClick={() => setShowAfter(false)}>Sebelum</button>
            <button type="button" aria-pressed={showAfter} onClick={() => setShowAfter(true)}>Sesudah</button>
          </div>
          <div aria-live="polite">
            <FlowDiagram steps={showAfter ? study.flow.after : study.flow.before}
              contribution={showAfter ? study.flow.contribution : undefined} />
          </div>
        </div>
      ) : (
        <div className="case-panel">
          <h4>Proses analisis</h4>
          <FlowDiagram steps={study.steps} />
        </div>
      )}
    </>
  );
}

function FeaturedProjects({ onOpen, galleries }) {
  return (
    <section id="unggulan" className="featured">
      <div className="wrap">
        <Reveal>
          <div className="featured-heading">
            <h2 className="h2">Proyek unggulan</h2><Sparkle c="var(--y)" s={34} />
          </div>
          <div className="featured-grid">
            {featuredCases.map((study) => {
              const project = projects.find(({ id }) => id === study.id);
              return (
                <article className="featured-card glass" key={study.id} style={{ "--c": project.color }}>
                  <h3>{project.title}</h3>
                  <p>{study.result}</p>
                  <FlowDiagram steps={study.flow?.after || study.steps} />
                  <button type="button" className="btn alt sm" id={`featured-${study.id}`}
                    aria-label={`Lihat studi kasus ${project.title}`}
                    onClick={() => onOpen(projectDetail(project, study, galleries))}>Lihat studi kasus</button>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Projects({ onOpen, galleries }) {
  const [cat, setCat] = useState("Semua");
  const cats = ["Semua", "Data", "System", "Product"];
  const list = projects.filter((p) => cat === "Semua" || p.cat === cat);
  return (
    <section id="projects">
      <div className="wrap">
        <Head title="Proyek" sub="Dari dashboard data sampai aplikasi yang sudah jalan. Klik kartu untuk melihat galeri dan detailnya." />
        <div className="tabs glass" role="tablist" aria-label="Filter kategori proyek">
          {cats.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className="tab" onClick={() => setCat(c)}>
              {cat === c && <motion.div layoutId="pill" className="pill" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
              <span>{c}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="grid">
          <AnimatePresence mode="popLayout">
            {list.map((p) => {
              const study = featuredCases.find(({ id }) => id === p.id);
              return (
                <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }} transition={{ type: "spring", stiffness: 260, damping: 24 }}>
                  <Tilt className="card glass" label={`Buka detail ${p.title}`}
                    onClick={() => onOpen(projectDetail(p, study, galleries))}>
                    {study ? <span className="case-cover" style={{ "--c": p.color }}>
                      <FlowDiagram steps={study.flow?.after || study.steps} decorative />
                    </span> : (
                      <Cover src={(galleries[p.id] ?? p.images)[0]} title={p.title} color={p.color}
                        count={(galleries[p.id] ?? p.images).length} />
                    )}
                    <div className="body" style={{ "--c": p.color }}>
                      <span className="cat"><i />{p.cat}</span>
                      <h3>{p.title}</h3>
                      <div className="tools">{p.tools.slice(0, 4).map((t) => <em key={t}>{t}</em>)}</div>
                    </div>
                  </Tilt>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

function Experience({ onOpen }) {
  const toItem = (j) => ({ title: j.role, tag: "Pengalaman", sub: [j.org, j.period].filter(Boolean).join(", "), color: j.color, bullets: j.bullets, tools: j.tools, images: j.images });
  return (
    <section id="experience">
      <div className="wrap">
        <Head title="Pengalaman" sub="Klik gambar untuk melihat galeri kegiatannya." />
        <div className="tl">
          <motion.div className="tl-line" initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.3, ease: "easeInOut" }} />
          {jobs.map((j, k) => (
            <motion.article key={j.id} className="tl-item glass" style={{ "--dot": j.color }}
              initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5, delay: k * 0.06 }}>
              <h3>{j.role}</h3>
              <small>{j.org}{j.period ? `, ${j.period}` : ""}</small>
              <ul>{j.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              <div className="thumbs">
                {j.images.slice(0, 4).map((s, n) => (
                  <button key={s} className="th" aria-label={`Lihat gambar ${n + 1} dari ${j.role}`} onClick={() => onOpen(toItem(j), n)}>
                    <Img src={s} />
                  </button>
                ))}
                <button className="btn alt sm" onClick={() => onOpen(toItem(j), 0)}>Lihat detail & galeri</button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Certs({ onOpen }) {
  return (
    <section id="certs">
      <div className="wrap">
        <Head title="Sertifikasi" sub="Data, cloud, dan enterprise system." />
        <div className="certs">
          {certs.map((c, k) => (
            <motion.button key={c.id} className="cert glass" style={{ "--c": c.c }} aria-label={`Lihat sertifikat ${c.t}`}
              onClick={() => onOpen({ title: c.t, tag: "Sertifikasi", sub: c.s, color: c.c, images: [c.img] })}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.45, delay: (k % 3) * 0.07 }} whileHover={{ y: -5 }}>
              <Cover src={c.img} title={c.t} color={c.c} />
              <div className="meta"><b>{c.t}</b><span>{c.s}</span></div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [toast, setToast] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const reduced = useReducedMotion();
  const x = useSpring(0, { stiffness: 160, damping: 20 });
  const y = useSpring(0, { stiffness: 160, damping: 20 });
  const resetTilt = () => { x.set(0); y.set(0); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setToast(true); setTimeout(() => setToast(false), 2000); } catch {}
  };
  return (
    <section id="contact" className="contact">
      <Sparkle c="var(--b)" s={30} style={{ top: "20%", left: "12%" }} />
      <Sparkle c="var(--y)" s={22} d={1.5} style={{ bottom: "26%", right: "14%" }} />
      <div className="wrap">
        <Reveal>
          <GDots />
          <h2 className="big">Punya proyek atau lowongan untukku?</h2>
          <button type="button" className="btn identity-toggle" aria-expanded={flipped} aria-controls="identity-card"
            onClick={() => { resetTilt(); setFlipped(!flipped); }}>{flipped ? "Lihat profil" : "Balik kartu untuk lihat kontak"}</button>
          <div className="identity-stage" onPointerLeave={resetTilt} onPointerMove={(event) => {
            if (reduced || event.pointerType !== "mouse") return;
            const box = event.currentTarget.getBoundingClientRect();
            x.set((0.5 - (event.clientY - box.top) / box.height) * 12);
            y.set(((event.clientX - box.left) / box.width - 0.5) * 12);
          }}>
            <motion.div className="identity-tilt" style={{ rotateX: x, rotateY: y }}>
              <div className="identity-card" id="identity-card" data-flipped={flipped}>
                <div className="identity-front" aria-hidden={flipped}>
                  <img src="/photo.png" alt="" loading="lazy" />
                  <div>
                    <p className="identity-name">{profile.name}</p>
                    <p>{profile.title}</p>
                    <p className="identity-status">{profile.status}</p>
                    <p>{profile.location}</p>
                  </div>
                </div>
                <div className="identity-back" aria-hidden={!flipped}>
                  <h3>Kontak Vaskya</h3>
                  <a tabIndex={flipped ? 0 : -1} href={`mailto:${profile.email}`}>{profile.email}</a>
                  <div className="identity-links">
                    <button tabIndex={flipped ? 0 : -1} className="btn alt sm" onClick={copy}>Salin email</button>
                    <a tabIndex={flipped ? 0 : -1} className="btn alt sm" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
                    {profile.linkedin && <a tabIndex={flipped ? 0 : -1} className="btn alt sm" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
                    <a tabIndex={flipped ? 0 : -1} className="btn alt sm" href={`https://wa.me/${profile.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </Reveal>
      </div>
      <AnimatePresence>
        {toast && <motion.div className="toast" role="status" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}>Email tersalin</motion.div>}
      </AnimatePresence>
    </section>
  );
}

/* ---------- page ---------- */
const LINKS = [["about", "Tentang"], ["kenalan", "Kenalan"], ["skills", "Skill"], ["projects", "Proyek"], ["experience", "Pengalaman"], ["journal", "Journal"], ["contact", "Kontak"]];

export default function Portfolio({ galleries, journalPhotos = {}, ribbonThumbnails = {} }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [active, setActive] = useState("");
  const [modal, setModal] = useState(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    LINKS.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el); });
    return () => io.disconnect();
  }, []);

  const open = (item, start = 0) => setModal({ item, start });
  const close = () => setModal(null);
  const openProject = (id) => {
    const p = projects.find((x) => x.id === id);
    if (p) open(projectDetail(p, featuredCases.find((c) => c.id === id), {
      ...galleries,
      [id]: journalPhotos[`project:${id}`] ?? galleries[id],
    }));
  };

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#about">Lewati ke konten</a>
      <motion.div className="progress" style={{ scaleX }} />
      <div className="gridbg" aria-hidden />
      <header className="site-header">
        <nav className="nav" aria-label="Navigasi utama">
          {LINKS.map(([id, t]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined}>
              {active === id && <motion.i className="navpill" layoutId="navpill" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span>{t}</span>
            </a>
          ))}
        </nav>
        <AppearanceControls />
      </header>
      <main>
        <Hero onProject={openProject} /><HeroFlow onProject={openProject} /><FeaturedTrail />
        <FeaturedProjects onOpen={open} galleries={galleries} /><About /><Board onOpen={open} galleries={galleries} /><Skills />
        <WorkRibbon thumbnails={ribbonThumbnails} onProject={openProject} />
        <Projects onOpen={open} galleries={galleries} /><Experience onOpen={open} /><Certs onOpen={open} />
        <section id="journal" className="book-sec">
          <div className="wrap">
            <Head title="My Story" sub="Jurnal tentang pengalaman dan proyek yang membentuk caraku bekerja. Bukunya terbuka sendiri saat kamu sampai di sini, tinggal dibalik halamannya." />
            <JournalBook photos={journalPhotos} onOpen={open} onProject={openProject} />
          </div>
        </section>
        <Contact />
      </main>
      <footer>© {new Date().getFullYear()} {profile.name}</footer>
      <AnimatePresence>{modal && <Modal key={modal.item.title} item={modal.item} start={modal.start} onClose={close} />}</AnimatePresence>
    </MotionConfig>
  );
}

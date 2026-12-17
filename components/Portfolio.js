"use client";
import AppearanceControls from "./AppearanceControls";
import StackPlayground from "./StackPlayground";
import WorkRibbon from "./WorkRibbon";
import Hero, { HeroFlow } from "./Hero";
import DigitalCard from "./DigitalCard";
import CursorFX from "./CursorFX";
import { useEffect, useRef, useState } from "react";
import {
  motion, AnimatePresence, MotionConfig, useScroll, useSpring, useMotionValue,
  useTransform, useInView, animate,
} from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { profile, stats, stickers, skills, techStack, projects, caseStudies, featuredCases, jobs, certs } from "../lib/data";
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
  return <span ref={ref}>{value.toLocaleString("en-US")}{suffix}</span>;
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

/* In development, show a placeholder when an image is unavailable; hide it in production. */
function Img({ src, alt = "", onFail }) {
  const [bad, setBad] = useState(false);
  if (bad) return DEV ? <div className="ph"><b>Image not found</b><span>public{src}</span></div> : null;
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
      {count > 1 && <em className="badge">{count} photos</em>}
    </div>
  );
}

/* ---------- gallery modal for projects, experience, and certifications ---------- */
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
        <button className="x" onClick={onClose} aria-label="Close" autoFocus>✕</button>
        {all.length > 0 && (
          <>
            <div className="viewer">
              {n > 0 ? (
                <AnimatePresence mode="wait">
                  <motion.div key={list[cur]} style={{ position: "absolute", inset: 0 }}
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
                    <Img src={list[cur]} alt={`${item.title}, image ${cur + 1}`} onFail={fail} />
                  </motion.div>
                </AnimatePresence>
              ) : <div className="fb">{item.title[0]}</div>}
              {n > 1 && (
                <>
                  <button className="navb prev" onClick={() => setI((cur - 1 + n) % n)} aria-label="Previous image">‹</button>
                  <button className="navb next" onClick={() => setI((cur + 1) % n)} aria-label="Next image">›</button>
                  <span className="count">{cur + 1} / {n}</span>
                </>
              )}
            </div>
            {n > 1 && (
              <div className="strip">
                {list.map((s, k) => (
                  <button key={s} className={k === cur ? "on" : ""} onClick={() => setI(k)} aria-label={`View image ${k + 1}`}>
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

function FeaturedTrail() {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "end 48%"] });
  return (
    <div className="featured-trail" ref={ref}>
      <span className="featured-trail-line" aria-hidden="true">
        <motion.span style={{ scaleY: reduceMotion ? 1 : scrollYProgress }} />
      </span>
      <a href="#featured-ta">Explore the tender pricing study</a>
    </div>
  );
}

function About() {
  return (
    <section id="about">
      <div className="wrap about">
        <Reveal>
          <GDots /><h2 className="h2">About</h2>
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

/* ---------- interactive introduction cards ---------- */
function Board({ onOpen, galleries }) {
  const pad = useRef(null);
  const [active, setActive] = useState(null);
  const [round, setRound] = useState(0);
  const cur = stickers.find((s) => s.id === active);
  const pick = (id) => setActive(id);
  return (
    <section id="kenalan">
      <div className="wrap">
        <Head title="Professional Highlights" sub="Select a card to explore selected experience, achievements, and areas of expertise." />
        <Reveal>
          <div className="board">
            <div className="pad" ref={pad} key={round}>
              {stickers.map((s, k) => (
                <motion.div key={s.id} className={`sticker${active === s.id ? " on" : ""}`} role="button" tabIndex={0}
                  aria-pressed={active === s.id} aria-label={`${s.label}. Select to view details`}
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
                          View AI Graph Engineering
                        </button>
                      )}
                    </div>
                  </>
                ) : <p style={{ margin: 0, color: "var(--soft)" }}>No card selected. Select one to view details.</p>}
              </div>
              <button className="btn alt sm" onClick={() => { setRound((r) => r + 1); setActive(null); }}>Reset layout</button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Marquee2({ items }) {
  const stickers = ["Open to opportunities", "Data Analyst", "Predictive Analytics", "Data Visualization", "Available to collaborate"];
  const row = (arr, cls) => (
    <div className={`mq2-row ${cls}`}>
      <div className="mq2-track">
        {[0, 1].map((n) => <div className="mq2-set" key={n}>{arr.map((t) => <span key={`${t}${n}`}>{t}<i /></span>)}</div>)}
      </div>
    </div>
  );
  return <div className="mq2" aria-hidden="true"><div className="mq2-in">{row(stickers, "stickers")}{row(items, "rev")}</div></div>;
}

function TechStack() {
  return (
    <section id="stack">
      <div className="wrap">
        <Head title="Technology Stack" sub="Tools used across data, systems, and product development. Drag a tile to throw it; double-click to burst it." />
        <Reveal><StackPlayground tools={techStack} /></Reveal>
      </div>
    </section>
  );
}

function Skills() {
  const all = skills.flatMap((g) => g.items);
  return (
    <section id="skills">
      <div className="wrap">
        <Head title="Core Skills" sub="Grouped by area of application." />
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
      <Marquee2 items={all} />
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
          <span>{step}{index === contribution && <strong>My contribution</strong>}</span>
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
        <div><dt>Challenge</dt><dd>{study.problem}</dd></div>
        <div><dt>Contribution</dt><dd>{study.role}</dd></div>
        <div><dt>Outcome</dt><dd>{study.result}</dd></div>
      </dl>
      {study.takeaway && <p>{study.takeaway}</p>}
      {study.flow ? (
        <div className="case-panel">
          <h4>PT BKI workflow</h4>
          <div className="case-toggle" role="group" aria-label="Select workflow version">
            <button type="button" aria-pressed={!showAfter} onClick={() => setShowAfter(false)}>Before</button>
            <button type="button" aria-pressed={showAfter} onClick={() => setShowAfter(true)}>After</button>
          </div>
          <div aria-live="polite">
            <FlowDiagram steps={showAfter ? study.flow.after : study.flow.before}
              contribution={showAfter ? study.flow.contribution : undefined} />
          </div>
        </div>
      ) : (
        <div className="case-panel">
          <h4>Analysis process</h4>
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
            <h2 className="h2">Data Analytics Case Studies</h2><Sparkle c="var(--y)" s={34} />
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
                            aria-label={`View case study: ${project.title}`}
                            onClick={() => onOpen(projectDetail(project, study, galleries))}>View case study</button>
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
  const [cat, setCat] = useState("All");
  const cats = ["All", "Data", "System", "Product"];
  const list = projects.filter((p) => cat === "All" || p.cat === cat);
  return (
    <section id="projects">
      <div className="wrap">
        <Head title="Projects" sub="From data dashboards to deployed applications. Select a project card to view its gallery and details." />
        <div className="tabs glass" role="tablist" aria-label="Filter projects by category">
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
              const study = caseStudies.find(({ id }) => id === p.id);
              return (
                <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }} transition={{ type: "spring", stiffness: 260, damping: 24 }}>
                  <Tilt className="card glass" label={`View details: ${p.title}`}
                    onClick={() => onOpen(projectDetail(p, study, galleries))}>
                    {study && (study.flow || study.id === "dw" || study.id === "sig") ? <span className="case-cover" style={{ "--c": p.color }}>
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

function Experience({ onOpen, onProject }) {
  const toItem = (j) => ({ title: j.role, tag: "Experience", sub: [j.org, j.period].filter(Boolean).join(", "), color: j.color, bullets: j.bullets, tools: j.tools, images: j.images });
  return (
    <section id="experience">
      <div className="wrap">
        <Head title="Experience" sub="Explore my roles, responsibilities and project work." />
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
                  <button key={s} className="th" aria-label={`View image ${n + 1} for ${j.role}`} onClick={() => onOpen(toItem(j), n)}>
                    <Img src={s} />
                  </button>
                ))}
                {j.id === "midi"
                  ? <button className="btn alt sm" onClick={() => onProject(j.id)}>View dashboard case study</button>
                  : <button className="btn alt sm" onClick={() => onOpen(toItem(j), 0)}>View details & gallery</button>}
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
        <Head title="Certifications" sub="Data, cloud, and enterprise systems." />
        <div className="certs">
          {certs.map((c, k) => (
            <motion.button key={c.id} className="cert glass" style={{ "--c": c.c }} aria-label={`View certificate: ${c.t}`}
              onClick={() => onOpen({ title: c.t, tag: "Certification", sub: c.s, color: c.c, images: [c.img] })}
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
          <h2 className="big">Have a project or opportunity in mind?</h2>
          <DigitalCard onCopy={copy} />
        </Reveal>
      </div>
      <AnimatePresence>
        {toast && <motion.div className="toast" role="status" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}>Email copied</motion.div>}
      </AnimatePresence>
    </section>
  );
}

/* ---------- page ---------- */
const LINKS = [
  ["about", "About"], ["skills", "Skills"], ["experience", "Experience"],
  ["projects", "Projects"], ["kenalan", "Highlights"], ["journal", "My Journal"], ["contact", "Contact"],
];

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
    if (p) open(projectDetail(p, caseStudies.find((c) => c.id === id), {
      ...galleries,
      [id]: journalPhotos[`project:${id}`] ?? galleries[id],
    }));
  };

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#about">Skip to content</a>
      <motion.div className="progress" style={{ scaleX }} />
      <div className="gridbg" aria-hidden />
      <CursorFX />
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
        <Hero onProject={openProject} />
        <About />
        <Skills />
        <Experience onOpen={open} onProject={openProject} />
        <WorkRibbon thumbnails={ribbonThumbnails} onProject={openProject} />
        <Projects onOpen={open} galleries={galleries} />
        <Certs onOpen={open} />
        <HeroFlow onProject={openProject} />
        <FeaturedTrail />
        <FeaturedProjects onOpen={open} galleries={galleries} />
        <Board onOpen={open} galleries={galleries} />
        <TechStack />
        <section id="journal" className="book-sec">
          <div className="wrap">
            <Head title="My Journal" sub="A closer look at the experiences and projects that shaped my approach. Browse the pages to explore the details." />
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

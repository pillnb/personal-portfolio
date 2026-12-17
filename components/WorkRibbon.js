"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { projects } from "../lib/data";

/* Project cards are arranged into a 3D ribbon that moves with the pinned section's scroll. */
const reel = ["ta", "midi", "dw", "cls", "fc", "bki", "fr", "kc"].map((id) => projects.find((p) => p.id === id)).filter(Boolean);
const N = reel.length;
const STEP = 360 / N;
const START = 0.34, END = 1 - START;
const LAST = (N - 1) * STEP;

// Sample the two edges of each narrow strip along a tilted, curved band.
const STRIPS = 14;
const ARC = STEP * Math.PI / 180 * 0.965;
const WIDTH = ARC / STRIPS;
const HEIGHT = 0.56;

function point(angle) {
  // Unwrapped helix: successive turns pass below, in front of, then above the title.
  const x = -Math.sin(angle), depth = Math.cos(angle);
  const tail = Math.max(0, Math.abs(angle) - Math.PI);
  return {
    x,
    y: 0.16 * x - 0.155 * angle - Math.sign(angle) * 0.42 * tail ** 2,
    scale: 0.69 + 0.31 * depth,
    depth,
  };
}

function bend(cards, spin) {
  cards.forEach((card, i) => {
    if (!card) return;
    const angle = (spin - i * STEP) * Math.PI / 180;
    const hidden = Math.abs(angle) > 6.05;
    if (card.hidden !== hidden) card.hidden = hidden;
    if (hidden) return;
    const center = point(angle);
    const rear = center.depth < 0;
    const sign = rear ? 1 : -1;
    const button = card.firstElementChild;
    // Scale around this preview's projected center, not the center of the reel.
    button.style.transformOrigin = `calc(var(--radius) * ${center.x}) calc(var(--radius) * ${center.y})`;
    card.style.zIndex = String(100 + Math.round(90 * center.depth));
    const strips = button.children;
    let a = point(angle - ARC / 2);
    for (let j = 0; j < STRIPS; j++) {
      const b = point(angle - ARC / 2 + (j + 1) * WIDTH);
      const strip = strips[rear ? j : STRIPS - 1 - j];
      const start = rear ? a : b;
      const dx = sign * (b.x - a.x) / WIDTH;
      const dy = sign * (b.y - a.y) / WIDTH;
      // Each strip uses its own width and height as translation units.
      strip.style.transform = `translate(${start.x * 100 / WIDTH}%,${start.y * 100 / HEIGHT}%) matrix(${dx},${dy},-0.12,${start.scale},0,0) translateY(-50%)`;
      a = b;
    }
  });
}

function RibbonCard({ project, src, tabIndex, onOpen, onFocus }) {
  return (
    <button type="button" className="rb-btn" style={{ "--c": project.color }} onClick={onOpen} onFocus={onFocus}
      tabIndex={tabIndex} aria-label={`Open project: ${project.title}`}>
      {src ? <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
        : <span className="rb-fb" aria-hidden="true"><b>{project.title}</b></span>}
      <span className="rb-tag"><i />{project.cat}</span>
      <span className="rb-title">{project.title}</span>
    </button>
  );
}

export default function WorkRibbon({ thumbnails = {}, onProject }) {
  const reduce = useReducedMotion();
  const section = useRef(null);
  const cards = useRef([]);
  const [active, setActive] = useState(0);
  // Match progress exactly to the time the panel is pinned, in either direction.
  const { scrollYProgress: p } = useScroll({ target: section, offset: ["start start", "end end"] });
  const spin = useTransform(p, [0.08, START, END, 0.96], [-375, 0, LAST, LAST + 375]);
  const phases = [0.04, 0.27, 0.52, 0.77, 0.95];
  const exitX = useTransform(p, [0.73, 0.94], ["0%", "-86%"]);
  const topX = useTransform(p, phases, ["-85vw", "0vw", "15vw", "27vw", "85vw"]);
  const botX = useTransform(p, phases, ["85vw", "0vw", "-15vw", "-27vw", "-85vw"]);
  const opacity = useTransform(p, [0, 0.88, 0.97], [1, 1, 0]);

  useMotionValueEvent(spin, "change", angle => {
    bend(cards.current, angle);
    setActive(Math.max(0, Math.min(N - 1, Math.round(angle / STEP))));
  });

  useEffect(() => {
    if (!reduce) bend(cards.current, spin.get());
  }, [reduce, spin]);

  const jump = (i) => {
    const el = section.current;
    if (!el) return;
    const progress = START + (END - START) * i / (N - 1);
    const top = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * progress, behavior: "smooth" });
  };

  if (reduce) {
    return (
      <section id="reel" className="rb-static" aria-labelledby="ribbon-title">
        <div className="wrap">
          <h2 className="h2" id="ribbon-title">Projects in Motion</h2>
          <ul className="rb-grid">
            {reel.map((pr) => <li key={pr.id}><RibbonCard project={pr} src={thumbnails[pr.id]} onOpen={() => onProject(pr.id)} /></li>)}
          </ul>
          <a className="rb-link" href="#projects">View all projects <span aria-hidden="true">→</span></a>
        </div>
      </section>
    );
  }
  return (
    <section id="reel" className="rb-sec" ref={section} aria-labelledby="ribbon-title">
      <div className="rb-panel">
        <div className="rb-clip">
          <motion.p className="rb-caption" style={{ opacity }}>Exploring patterns through<br />data and visualization.</motion.p>
          <motion.h2 id="ribbon-title" className="h2 rb-words" aria-label="Projects in Motion">
            <motion.span className="rb-word out" style={{ x: topX }} aria-hidden="true">Projects in</motion.span>
            <motion.span className="rb-word" style={{ x: botX }} aria-hidden="true">Motion</motion.span>
          </motion.h2>
          <motion.div className="rb-persp" style={{ x: exitX }}>
            <ul className="rb-list">
              {reel.map((pr, i) => (
                <li key={pr.id} className="rb-card" ref={node => { cards.current[i] = node; }}>
                  <button type="button" className="rb-band" aria-label={`Open project: ${pr.title}`}
                    tabIndex={i === active ? 0 : -1} onClick={() => onProject(pr.id)}
                    style={{ "--image": `url("${thumbnails[pr.id] || pr.images[0]}")` }}>
                    {Array.from({ length: STRIPS }, (_, j) => (
                      <span key={j} aria-hidden="true" style={{
                        width: `calc(var(--radius) * ${WIDTH})`, height: `calc(var(--radius) * ${HEIGHT})`,
                        "--offset": `calc(var(--radius) * ${-j * WIDTH})`, "--arc": ARC,
                      }} />
                    ))}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
        <div className="rb-foot">
          <p className="rb-note">Scroll to rotate. Select a project to explore.</p>
          <div className="rb-ctrl" role="group" aria-label="Project ribbon navigation">
            <button type="button" className="btn alt sm" disabled={active === 0} onClick={() => jump(active - 1)}>Previous</button>
            <span aria-live="polite">{active + 1} / {N}</span>
            <button type="button" className="btn alt sm" disabled={active === N - 1} onClick={() => jump(active + 1)}>Next</button>
          </div>
          <a className="rb-link" href="#projects">View all projects <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </section>
  );
}
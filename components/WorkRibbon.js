"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { projects } from "../lib/data";

const reel = ["bki", "sig", "dw", "kg", "fr", "kc", "fc", "db"].map((id) => projects.find((project) => project.id === id));
const samples = {
  bki: ["Portal pegawai", "Profil", "Pelatihan", "Surat Tugas"],
  sig: ["Tata kelola data", "Evaluasi", "Pemetaan", "SOP BPMN"],
  dw: ["Dashboard data", "Dataset publik", "ETL", "Power BI"],
  kg: ["AI Graph Engineering", "Dataset", "Knowledge graph", "Jawaban"],
  fr: ["Fridgeku", "Persediaan", "Bahan makanan", "Riset UX"],
  kc: ["KinderCare", "Panduan", "Webinar", "Tips komunikasi"],
  fc: ["Prakiraan suhu", "Time series", "ARIMA", "Tren"],
  db: ["Database Design", "Pembelian", "Vendor", "Restock"],
};
const stickyTop = 76;
const firstStop = 0.23;
const lastStop = 0.77;
const angleStep = 360 / reel.length;

function RibbonArtwork({ project, src }) {
  return (
    <>
      {src ? <img src={src} alt="" loading="lazy" decoding="async" draggable={false} /> : (
        <span className="rb-mock" data-project={project.id} aria-hidden="true">
          <span className="rb-window"><i /><i /><i /><span>{project.cat}</span></span>
          <strong>{samples[project.id][0]}</strong>
          <span className="rb-mock-content">
            <span className="rb-mock-list">{samples[project.id].slice(1).map((label) => <span key={label}>{label}</span>)}</span>
            <span className="rb-mock-chart"><i /><i /><i /><i /><i /></span>
          </span>
        </span>
      )}
      <span className="rb-card-copy">{project.title}</span>
    </>
  );
}

function RibbonCard({ project, src, onOpen, tabIndex }) {
  return (
    <button type="button" className="rb-btn" style={{ "--c": project.color }} onClick={onOpen}
      aria-label={`Buka proyek ${project.title}`} tabIndex={tabIndex}>
      <RibbonArtwork project={project} src={src} />
    </button>
  );
}

export default function WorkRibbon({ thumbnails, onProject }) {
  const reduce = useReducedMotion();
  const section = useRef(null);
  const stage = useRef(null);
  const orbit = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: [`start ${stickyTop}px`, "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 25 });
  const topX = useTransform(progress, [0, 0.43, 1], ["-95%", "0%", "0%"]);
  const bottomX = useTransform(progress, [0, 0.43, 1], ["95%", "0%", "0%"]);

  const draw = (value) => {
    if (!stage.current || !orbit.current) return;
    const { clientWidth: width, clientHeight: height } = stage.current;
    const position = (value - firstStop) / (lastStop - firstStop) * (reel.length - 1);
    const index = Math.round(position);
    setActive(Math.max(0, Math.min(reel.length - 1, index)));

    const radius = Math.min(width * 0.33, height * 0.77, 420);
    orbit.current.style.setProperty("--rb-radius", `${radius}px`);
    orbit.current.style.setProperty("--rb-card-width", `${radius * Math.tan(Math.PI / reel.length) * 1.88}px`);
    orbit.current.style.setProperty("--rb-spin", `${-position * angleStep}deg`);
    orbit.current.style.setProperty("--rb-rise", `${(0.78 - value * 1.52) * height}px`);
  };
  useMotionValueEvent(progress, "change", draw);
  useEffect(() => {
    if (reduce || !stage.current) return;
    const resize = new ResizeObserver(() => draw(progress.get()));
    resize.observe(stage.current);
    draw(progress.get());
    return () => resize.disconnect();
  }, [progress, reduce]);

  const jump = (index) => {
    const element = section.current;
    const top = window.scrollY + element.getBoundingClientRect().top - stickyTop;
    const range = Math.max(0, element.offsetHeight - window.innerHeight + stickyTop);
    const stop = firstStop + (lastStop - firstStop) * index / (reel.length - 1);
    window.scrollTo({ top: top + range * stop, behavior: "smooth" });
  };

  const cardFor = (project, tabIndex) => (
    <RibbonCard project={project} src={thumbnails[project.id]}
      onOpen={() => onProject(project.id)} tabIndex={tabIndex} />
  );
  const hasMockups = reel.some((project) => !thumbnails[project.id]);

  return (
    <section id="reel" className={reduce ? "rb-static" : "rb-sec"} ref={section} aria-labelledby="ribbon-title">
      {reduce ? (
        <div className="wrap">
          <h2 className="h2" id="ribbon-title">Proyek dalam gerak</h2>
          <ul className="rb-grid">{reel.map((project) => <li key={project.id}>{cardFor(project)}</li>)}</ul>
          {hasMockups && <p>Cuplikan tanpa screenshot ditampilkan sebagai ilustrasi.</p>}
          <a href="#projects">Lihat semua proyek</a>
        </div>
      ) : (
        <div className="rb-panel">
          <div className="wrap rb-layout">
              <div className="rb-stage" ref={stage}>
                <h2 id="ribbon-title" className="rb-heading">
                  <motion.span style={{ x: topX }}>Proyek dalam</motion.span>{" "}
                  <motion.span style={{ x: bottomX }}>gerak</motion.span>
                </h2>
                <div className="rb-camera">
                <ul className="rb-list" ref={orbit}>
                  {reel.map((project, index) => (
                    <li key={project.id} className="rb-card" style={{ "--rb-angle": `${index * angleStep}deg` }}>
                      {cardFor(project, index === active ? 0 : -1)}
                      <span className="rb-btn rb-back" aria-hidden="true" style={{ "--c": project.color }}>
                        <RibbonArtwork project={project} src={thumbnails[project.id]} />
                      </span>
                    </li>
                  ))}
                </ul>
                </div>
              </div>
              <div className="rb-footer">
                <p>Gulir untuk memutar pita. Ketuk kartu untuk membuka proyek.
                  {hasMockups && <small>Cuplikan tanpa screenshot ditampilkan sebagai ilustrasi.</small>}
                </p>
                <div className="rb-controls" aria-label="Navigasi pita proyek">
                  <button className="btn alt sm" type="button" disabled={active === 0} onClick={() => jump(active - 1)}>Sebelumnya</button>
                  <span>{active + 1} / {reel.length}</span>
                  <button className="btn alt sm" type="button" disabled={active === reel.length - 1} onClick={() => jump(active + 1)}>Berikutnya</button>
                </div>
                <a className="rb-skip" href="#projects">Lihat semua proyek</a>
              </div>
          </div>
        </div>
      )}
    </section>
  );
}

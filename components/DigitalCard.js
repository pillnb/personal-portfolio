"use client";
import { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import StackIcon from "./StackIcon";
import { profile } from "../lib/data";

const tools = ["SQL", "Python", "Power BI", "Tableau", "Excel"];

/* Digital business card: profile on the front and contact details on the back.
   The card tilts with the pointer and flips on click, tap, or Enter. */
export default function DigitalCard({ onCopy }) {
  const reduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [imgOk, setImgOk] = useState(true);
  const mx = useMotionValue(0.5), my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 140, damping: 18 }), sy = useSpring(my, { stiffness: 140, damping: 18 });
  const rotateX = useTransform(sy, [0, 1], [10, -10]);
  const rotateY = useTransform(sx, [0, 1], [-13, 13]);
  const angle = useTransform(sx, [0, 1], ["0deg", "360deg"]);
  const glare = useTransform([sx, sy], ([x, y]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.8), transparent 55%)`);
  const flip = () => setFlipped((v) => !v);
  const tab = flipped ? 0 : -1;

  return (
    <div className="dc-stage"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - b.left) / b.width); my.set((e.clientY - b.top) / b.height);
      }}
      onPointerLeave={() => { mx.set(0.5); my.set(0.5); }}>
      <motion.div className="dc-tilt" style={{ rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY }}>
        <motion.div className="dc-card" animate={{ rotateY: flipped ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 17 }}>
          <motion.div className="dc-face dc-front" style={{ "--ang": angle }} role="button" tabIndex={flipped ? -1 : 0} aria-hidden={flipped}
            aria-label="Vaskya Nabila Putri's digital business card. Press Enter to flip and view contact details."
            onClick={flip} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } }}>
            <div className="dc-info">
              <span className="dc-dots" aria-hidden="true"><i /><i /><i /><i /></span>
              <p className="dc-name">{profile.name}</p>
              <p className="dc-role">{profile.title}</p>
              <p className="dc-open"><i aria-hidden="true" />{profile.status}</p>
              <div className="dc-facts">
                <span>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>
                  {profile.location}
                </span>
                <span>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v6q6 5 12 0v-6m4-2v7"/></svg>
                  Information Systems, ITS
                </span>
              </div>
              <div className="dc-tools">
                {tools.map(name => <span key={name}><StackIcon name={name} />{name}</span>)}
              </div>
              <p className="dc-hint">Flip for contact details <span aria-hidden="true">&#8635;</span></p>
            </div>
            <div className="dc-photo" aria-hidden="true">
              <span className="dc-sticker">That&apos;s me!</span>
              <svg className="dc-arrow" viewBox="0 0 65 44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M59 3C63 30 26 29 33 16S54 39 7 36m8-8-9 8 10 6" />
              </svg>
              <span className="dc-stars">&#10022;<small>&#10022;</small></span>
              <i className="dc-blob" /><i className="dc-sun" />
              {imgOk ? <img src="/photo.png" alt="" loading="lazy" draggable={false} onError={() => setImgOk(false)} /> : <b>V</b>}
            </div>
            <motion.span className="dc-glare" aria-hidden="true" style={{ background: reduced ? "none" : glare }} />
          </motion.div>

          <div className="dc-face dc-back" aria-hidden={!flipped}>
            <div className="dc-head">
              <h3>Contact</h3>
              <button type="button" className="btn alt sm" tabIndex={tab} onClick={flip}>← Back</button>
            </div>
            <button type="button" className="dc-row" tabIndex={tab} onClick={onCopy}><span>Email</span><b>{profile.email}</b><em>Copy</em></button>
            {profile.linkedin && <a className="dc-row" tabIndex={tab} href={profile.linkedin} target="_blank" rel="noreferrer"><span>LinkedIn</span><b>Vaskya Nabila</b><em aria-hidden="true">↗</em></a>}
            <a className="dc-row" tabIndex={tab} href={profile.github} target="_blank" rel="noreferrer"><span>GitHub</span><b>pillnb</b><em aria-hidden="true">↗</em></a>
            {profile.cv && <a className="dc-row" tabIndex={tab} href={profile.cv.startsWith("/") ? profile.cv : "/" + profile.cv} download>
              <span>CV</span><b>Download CV</b><em aria-hidden="true">&#8595;</em>
            </a>}
            <p className="dc-loc">{profile.location}</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

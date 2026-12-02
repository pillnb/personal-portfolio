"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { profile } from "../lib/data";

/* Kartu nama digital: depan = foto, nama, peran, tujuan; belakang = kontak.
   Miring 3D mengikuti kursor, ada kilau cahaya, dan bisa dibalik dengan klik, ketuk, atau Enter. */
export default function DigitalCard({ onCopy }) {
  const reduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [imgOk, setImgOk] = useState(true);
  const front = useRef(null), backButton = useRef(null), moved = useRef(false);
  const mx = useMotionValue(0.5), my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 140, damping: 18 }), sy = useSpring(my, { stiffness: 140, damping: 18 });
  const rotateX = useTransform(sy, [0, 1], [10, -10]);
  const rotateY = useTransform(sx, [0, 1], [-13, 13]);
  const angle = useTransform(sx, [0, 1], ["0deg", "360deg"]);
  const glare = useTransform([sx, sy], ([x, y]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.8), transparent 55%)`);
  const flip = () => { moved.current = true; setFlipped((v) => !v); };
  useEffect(() => {
    if (moved.current) (flipped ? backButton : front).current?.focus({ preventScroll: true });
  }, [flipped]);
  const tab = flipped ? 0 : -1;
  const wa = `https://wa.me/${profile.phone.replace(/\D/g, "")}`;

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
          <motion.div ref={front} className="dc-face dc-front" style={{ "--ang": angle }} role="button" tabIndex={flipped ? -1 : 0} aria-hidden={flipped}
            aria-label="Kartu nama digital Vaskya Nabila Putri. Tekan Enter untuk membalik dan melihat kontak."
            onClick={flip} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } }}>
            <div className="dc-info">
              <span className="dc-dots" aria-hidden="true"><i /><i /><i /><i /></span>
              <p className="dc-name">{profile.name}</p>
              <p className="dc-role">{profile.title}</p>
              <p className="dc-open"><i aria-hidden="true" />{profile.status}</p>
              <p className="dc-hint">Klik kartu untuk membalik <span aria-hidden="true">↻</span></p>
            </div>
            <div className="dc-photo" aria-hidden="true">
              <i className="dc-blob" /><i className="dc-sun" />
              {imgOk ? <img src="/photo.png" alt="" loading="lazy" draggable={false} onError={() => setImgOk(false)} /> : <b>V</b>}
            </div>
            <motion.span className="dc-glare" aria-hidden="true" style={{ background: reduced ? "none" : glare }} />
          </motion.div>

          <div className="dc-face dc-back" aria-hidden={!flipped}>
            <div className="dc-head">
              <h3>Kontak</h3>
              <button ref={backButton} type="button" className="btn alt sm" tabIndex={tab} onClick={flip}>Kembali</button>
            </div>
            <button type="button" className="dc-row" tabIndex={tab} onClick={onCopy}><span>Email</span><b>{profile.email}</b><em>Salin</em></button>
            <a className="dc-row" tabIndex={tab} href={wa} target="_blank" rel="noreferrer"><span>WhatsApp</span><b>{profile.phone}</b><em aria-hidden="true">↗</em></a>
            {profile.linkedin && <a className="dc-row" tabIndex={tab} href={profile.linkedin} target="_blank" rel="noreferrer"><span>LinkedIn</span><b>Vaskya Nabila</b><em aria-hidden="true">↗</em></a>}
            <a className="dc-row" tabIndex={tab} href={profile.github} target="_blank" rel="noreferrer"><span>GitHub</span><b>pillnb</b><em aria-hidden="true">↗</em></a>
            <p className="dc-loc">{profile.location}</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

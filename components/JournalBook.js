"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { profile, jobs, projects } from "../lib/data";

const DEV = process.env.NODE_ENV !== "production";
const SHORT = { bki: "PT BKI", bappeda: "Bappeda Jatim", petsaurus: "Petsaurus", nodes: "NODES 25" };
const JOB_PROJECT = { bki: "bki", bappeda: "sig", petsaurus: "pet", nodes: "kg" };
const INTRO = {
  bki: "Di BKI, aku mengerjakan masalah yang dekat dengan pekerjaan sehari-hari pegawai. Data dan dokumen yang sebelumnya dikelola lewat Excel perlu punya satu tempat di aplikasi web.",
  bappeda: "Di Bappeda Jatim, pekerjaanku dimulai dari meninjau dataset dan berlanjut ke cara data itu dikelola. Temuan soal kualitas data kuhubungkan dengan SOP dan rencana perbaikan.",
  petsaurus: "Petsaurus memberiku peran yang berbeda: strategi bisnis dan keuangan untuk layanan kesehatan hewan berbasis web.",
  nodes: "Di Neo4j NODES 25, aku menjelaskan bagaimana dua LLM dan sebuah knowledge graph bisa bekerja sama menjawab pertanyaan dari dataset fashion.",
};
const GROUPS = [
  { id: "data", title: "Catatan Data", ids: ["dw", "cls", "fc"], c: "var(--b)" },
  { id: "sistem", title: "Catatan Sistem", ids: ["db", "neo"], c: "var(--g)" },
  { id: "produk", title: "Catatan Produk", ids: ["fr", "kc"], c: "var(--y)" },
];
const TAPES = ["var(--b)", "var(--r)", "var(--y)", "var(--g)"];
const TILTS = [-4, 3, -2, 4];

/* Foto polaroid dengan selotip; hilang sendiri kalau file tidak ada */
function Snap({ src, caption, k, onClick }) {
  const [bad, setBad] = useState(false);
  if (bad) return null;
  return (
    <motion.figure className="snap" style={{ rotate: TILTS[k % 4], "--tc": TAPES[k % 4], "--tr": `${k % 2 ? 5 : -6}deg` }}
      whileHover={{ rotate: 0, scale: 1.08, y: -8, zIndex: 3 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
      <span className="tape" aria-hidden="true" />
      <button type="button" onClick={onClick} aria-label={`Perbesar foto: ${caption}`}>
        <img src={src} alt="" loading="lazy" decoding="async" draggable={false} onError={() => setBad(true)} />
      </button>
      <figcaption>{caption}</figcaption>
    </motion.figure>
  );
}

const Slot = ({ path }) => (DEV && path ? <div className="snap slot"><span>Tempel foto di sini</span><small>public{path}</small></div> : null);

function DotTrail() {
  const pts = [["Data", "var(--b)", 24], ["Proses", "var(--r)", 180], ["Sistem", "var(--g)", 336]];
  return (
    <svg className="trail" viewBox="0 0 360 84" role="img" aria-label="Alur dari Data ke Proses ke Sistem">
      <path d="M24 30 C90 -2 120 62 180 30 S280 -2 336 30" />
      {pts.map(([t, c, x]) => (
        <g key={t} className="trail-dot" style={{ "--c": c }}>
          <circle cx={x} cy="30" r="10" /><text x={x} y="70" textAnchor="middle">{t}</text>
        </g>
      ))}
    </svg>
  );
}

export default function JournalBook({ photos = {}, onOpen, onProject }) {
  const reduce = useReducedMotion();
  const stageRef = useRef(null);
  const seen = useInView(stageRef, { amount: 0.5, once: true });
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState(null);
  const [dir, setDir] = useState(1);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width:760px)");
    const f = () => setNarrow(mq.matches);
    f(); mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => setOpen(true), reduce ? 0 : 450);
    return () => clearTimeout(t);
  }, [seen, reduce]);

  const ph = (kind, id) => photos[`${kind}:${id}`] ?? [];
  const find = (id) => projects.find((p) => p.id === id);

  const jobShots = (j) => {
    const rel = find(JOB_PROJECT[j.id]);
    const own = ph("job", j.id);
    const extra = rel ? ph("project", rel.id).filter((s) => !own.includes(s)) : [];
    return [...own.map((s) => ({ s, cap: SHORT[j.id] ?? j.org })), ...extra.map((s) => ({ s, cap: rel.title }))].slice(0, 3);
  };
  const openJob = (j, shots, start) => onOpen({
    title: j.role, tag: "Pengalaman", sub: j.org, color: j.color, bullets: j.bullets, tools: j.tools, images: shots.map((x) => x.s),
  }, start);

  const spreads = [
    {
      id: "intro", toc: "Pembuka", tab: 0,
      left: () => (<>
        <p className="bk-label">Pembuka</p>
        <h3 className="bk-title">Dari data ke sistem</h3>
        <p className="hand bk-note">halo, ini ceritaku</p>
        <p>{profile.about}</p>
        <DotTrail />
      </>),
      right: () => (<>
        <div className="collage">
          <Snap src="/photo.png" k={1} caption="Vaskya, Sistem Informasi ITS"
            onClick={() => onOpen({ title: profile.name, tag: "Tentang", color: "var(--b)", sub: profile.title, images: ["/photo.png"] }, 0)} />
        </div>
        <p className="bk-label">Isi jurnal</p>
        <ul className="toc">
          {spreads.slice(1).map((s, i) => (
            <li key={s.id}><button type="button" onClick={() => go(i + 1)}>
              <span>{s.toc}</span><span className="lead" aria-hidden="true" /><b>{2 * (i + 1) + 1}</b>
            </button></li>
          ))}
        </ul>
      </>),
    },
    ...jobs.map((j) => {
      const rel = find(JOB_PROJECT[j.id]);
      return {
        id: `job-${j.id}`, toc: SHORT[j.id] ?? j.org, tab: 1,
        left: () => (<>
          <p className="bk-label">Pengalaman{j.period ? `, ${j.period}` : ""}</p>
          <h3 className="bk-title" style={{ "--c": j.color }}>{j.org}</h3>
          <p className="bk-sub">{j.role}</p>
          {INTRO[j.id] && <p>{INTRO[j.id]}</p>}
          <ul className="dots" style={{ "--c": j.color }}>{j.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
        </>),
        right: () => {
          const shots = jobShots(j);
          return (<>
            <div className="collage">
              {shots.length
                ? shots.map((x, n) => <Snap key={x.s} src={x.s} k={n} caption={x.cap} onClick={() => openJob(j, shots, n)} />)
                : <Slot path={j.images?.[0]} />}
            </div>
            {shots.length > 0 && <p className="hand bk-note r">ketuk foto untuk memperbesar</p>}
            <div className="stamps" style={{ "--c": j.color }}>{(j.tools || []).map((t) => <span key={t} className="stamp">{t}</span>)}</div>
            {rel && <button type="button" className="btn alt sm" onClick={() => onProject(rel.id)}>Lihat studi kasus</button>}
          </>);
        },
      };
    }),
    ...GROUPS.map((g) => {
      const items = g.ids.map(find).filter(Boolean);
      return {
        id: `grp-${g.id}`, toc: g.title, tab: 2,
        left: () => (<>
          <p className="bk-label">Catatan proyek</p>
          <h3 className="bk-title" style={{ "--c": g.c }}>{g.title}</h3>
          <p className="hand bk-note">ketuk judul untuk membuka studi kasusnya</p>
          {items.map((p) => (
            <div className="entry" key={p.id} style={{ "--c": p.color }}>
              <button type="button" className="entry-title" onClick={() => onProject(p.id)}>{p.title}<span aria-hidden="true"> →</span></button>
              <p>{p.desc}</p>
            </div>
          ))}
        </>),
        right: () => {
          const shots = items.flatMap((p) => ph("project", p.id).slice(0, 1).map((s) => ({ s, p }))).slice(0, 3);
          const tools = [...new Set(items.flatMap((p) => p.tools || []))];
          return (<>
            <div className="collage">
              {shots.length
                ? shots.map(({ s, p }, n) => <Snap key={s} src={s} k={n + 1} caption={p.title} onClick={() => onProject(p.id)} />)
                : <Slot path={items[0]?.images?.[0]} />}
            </div>
            <p className="bk-label">Alat yang kupakai</p>
            <div className="stamps big" style={{ "--c": g.c }}>{tools.map((t) => <span key={t} className="stamp">{t}</span>)}</div>
          </>);
        },
      };
    }),
    {
      id: "end", toc: "Penutup", tab: 3,
      left: () => (<>
        <p className="bk-label">Penutup</p>
        <h3 className="bk-title">Terima kasih sudah membaca</h3>
        <p className="hand bk-note">sampai ketemu di halaman berikutnya</p>
        <p>Kalau ceritanya cocok dengan kebutuhan tim kalian, aku senang mengobrol lebih lanjut.</p>
        <button type="button" className="btn alt sm" onClick={() => go(0)}>Baca dari awal</button>
      </>),
      right: () => (<>
        <p className="bk-label">Kontak</p>
        <ul className="dots">
          <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li><a href={profile.github} target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a href={`https://wa.me/${profile.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a></li>
          <li>{profile.location}</li>
        </ul>
      </>),
    },
  ];
  const total = spreads.length;
  const side = (i, s) => (<>{spreads[i][s]()}<span className="bk-no hand">{2 * i + (s === "left" ? 1 : 2)}</span></>);

  const go = (to) => {
    if (to < 0 || to >= total || to === idx || flip) return;
    const d = to > idx ? 1 : -1;
    setDir(d);
    if (reduce || narrow) setIdx(to); else setFlip({ to, dir: d });
  };
  const next = () => (open ? go(idx + 1) : setOpen(true));
  const onPan = (_, { offset }) => {
    if (Math.abs(offset.x) > 70 && Math.abs(offset.y) < 60) go(idx + (offset.x < 0 ? 1 : -1));
  };
  const tabs = [["Pembuka", 0, "var(--b)"], ["Pengalaman", 1, "var(--r)"], ["Catatan proyek", 1 + jobs.length, "var(--y)"], ["Penutup", total - 1, "var(--g)"]];
  const activeTab = spreads[idx].tab;
  const baseL = flip && flip.dir < 0 ? flip.to : idx;
  const baseR = flip && flip.dir > 0 ? flip.to : idx;
  const cols = ["var(--b)", "var(--r)", "var(--y)", "var(--g)"];

  const cover = (
    <span className="cover-art">
      <span className="band" aria-hidden="true" />
      <span className="cover-label">
        <span className="cover-dots" aria-hidden="true"><i /><i /><i /><i /></span>
        <strong>My Story</strong>
        <small>{profile.name}</small>
      </span>
      <span className="cover-hint hand">klik untuk membuka</span>
    </span>
  );

  return (
    <div className="bk-region" tabIndex={0} role="group" aria-label="Jurnal My Story. Gunakan tombol panah kiri dan kanan untuk membalik halaman."
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "ArrowRight") { e.preventDefault(); next(); }
        if (e.key === "ArrowLeft") { e.preventDefault(); open && go(idx - 1); }
      }}>
      <div className="bk-tabs" role="group" aria-label="Lompat ke bagian jurnal">
        {tabs.map(([t, to, c], n) => (
          <button key={t} type="button" className="bk-tab" style={{ "--c": c }} aria-current={open && activeTab === n}
            onClick={() => { setOpen(true); go(to); }}>{t}</button>
        ))}
      </div>

      <div className="bk-stage" ref={stageRef} data-open={open}>
        {narrow ? (
          open ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={idx} className="bk-narrow" initial={{ opacity: 0, x: dir * 36 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -36 }} transition={{ duration: 0.25 }} onPanEnd={onPan}>
                <div className="pg">{side(idx, "left")}</div>
                <div className="pg">{side(idx, "right")}</div>
              </motion.div>
            </AnimatePresence>
          ) : <button type="button" className="bk-cover-n" aria-label="Buka jurnal My Story" onClick={() => setOpen(true)}>{cover}</button>
        ) : (
          <motion.div className="bk" initial={false} animate={{ x: open ? "0%" : "-25%" }}
            transition={{ duration: reduce ? 0 : 0.9, ease: [0.3, 0.7, 0.2, 1] }}>
            <motion.div className="bk-persp" onPanEnd={onPan}>
              <div className="bk-spread" aria-hidden={!open}>
                <div className="pg left">
                  {side(baseL, "left")}
                  {baseL > 0 && !flip && <button type="button" className="curl l" aria-hidden="true" tabIndex={-1} onClick={() => go(idx - 1)} />}
                </div>
                <div className="pg right">
                  {side(baseR, "right")}
                  {baseR < total - 1 && !flip && <button type="button" className="curl" aria-hidden="true" tabIndex={-1} onClick={() => go(idx + 1)} />}
                </div>
              </div>
              {flip && (
                <motion.div key={`${flip.to}-${flip.dir}`} className={`bk-leaf ${flip.dir > 0 ? "r" : "l"}`} aria-hidden="true"
                  initial={{ rotateY: 0 }} animate={{ rotateY: flip.dir > 0 ? -180 : 180 }}
                  transition={{ duration: 0.75, ease: [0.45, 0.05, 0.25, 1] }}
                  onAnimationComplete={() => { setIdx(flip.to); setFlip(null); }}>
                  <div className={`bk-face front pg ${flip.dir > 0 ? "right" : "left"}`}>{side(idx, flip.dir > 0 ? "right" : "left")}</div>
                  <div className={`bk-face back pg ${flip.dir > 0 ? "left" : "right"}`}>{side(flip.to, flip.dir > 0 ? "left" : "right")}</div>
                </motion.div>
              )}
              <motion.button type="button" className="bk-cover" aria-label="Buka jurnal My Story" tabIndex={open ? -1 : 0}
                initial={false} animate={{ rotateY: open ? -180 : 0, opacity: open ? 0 : 1 }}
                whileHover={!open && !reduce ? { rotateY: -16 } : undefined}
                transition={{ rotateY: { duration: reduce ? 0 : 0.9, ease: [0.4, 0.1, 0.2, 1] }, opacity: { delay: open && !reduce ? 0.85 : 0, duration: reduce ? 0 : 0.35 } }}
                style={{ pointerEvents: open ? "none" : "auto" }} onClick={() => setOpen(true)}>
                <span className="bk-face cover-front">{cover}</span>
                <span className="bk-face cover-back" />
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </div>

      <div className="bk-ctrl">
        <button type="button" className="btn alt sm" disabled={!open || idx === 0} onClick={() => go(idx - 1)}>← Sebelumnya</button>
        <div className="bk-pager" role="group" aria-label="Pilih halaman">
          {spreads.map((s, i) => (
            <button key={s.id} type="button" style={{ "--c": cols[i % 4] }} aria-current={open && i === idx}
              aria-label={`Halaman ${2 * i + 1} dan ${2 * i + 2}: ${s.toc}`} onClick={() => { setOpen(true); go(i); }} />
          ))}
        </div>
        <button type="button" className="btn sm" disabled={open && idx === total - 1} onClick={next}>{open ? "Berikutnya →" : "Buka jurnal"}</button>
      </div>
      <p className="bk-count" role="status">{open ? `Halaman ${2 * idx + 1} dan ${2 * idx + 2} dari ${2 * total}: ${spreads[idx].toc}` : "Jurnal masih tertutup"}</p>
    </div>
  );
}

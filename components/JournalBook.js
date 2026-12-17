"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useReducedMotion } from "../lib/useReducedMotion";
import { profile, jobs, projects } from "../lib/data";

const DEV = process.env.NODE_ENV !== "production";
/* Buku punya ukuran rancangan tetap; seluruhnya diskalakan agar pas di layar, isi tidak mengubah ukuran. */
const DESIGN_W = 1040, DESIGN_H = 640;
const DEFAULT_ZOOM = 80;
const SHORT = { midi: "PT Midi", bki: "PT BKI", bappeda: "Bappeda Jatim", petsaurus: "Petsaurus", nodes: "NODES 25" };
const JOB_PROJECT = { midi: "midi", bki: "bki", bappeda: "sig", petsaurus: "pet", nodes: "kg" };
const INTRO = {
  bki: "Di BKI, aku mengerjakan masalah yang dekat dengan pekerjaan sehari-hari pegawai. Data dan dokumen yang sebelumnya dikelola lewat Excel perlu punya satu tempat di aplikasi web.",
  midi: "Saat ada promo, berapa banyak stok tambahan yang dibutuhkan tiap cabang? Di PT Midi, aku menerjemahkan aturan alokasi itu ke dalam dashboard berbasis web.",
  bappeda: "Di Bappeda Jatim, aku menganalisis kekurangan sistem, mengusulkan perbaikan, lalu menyusun SOP dan peta jalan TI.",
  petsaurus: "Petsaurus memberiku peran yang berbeda: strategi bisnis dan keuangan untuk layanan kesehatan hewan berbasis web.",
  nodes: "Di Neo4j NODES 25, aku menjelaskan bagaimana dua LLM dan sebuah knowledge graph bisa bekerja sama menjawab pertanyaan dari dataset fashion.",
};
const GROUPS = [
  { id: "data", title: "Catatan Data", ids: ["ta", "dw", "cls", "fc"], c: "var(--b)" },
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
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState(null);
  const [dir, setDir] = useState(1);
  const [narrow, setNarrow] = useState(false);
  const [fit, setFit] = useState(1);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const scale = fit * zoom / 100;
  const enlarged = open && !narrow && zoom > 100;
  const suppress = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width:760px)");
    const f = () => setNarrow(mq.matches);
    f(); mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const byWidth = el.clientWidth / (DESIGN_W + 96);
      const byHeight = Math.max(560, window.innerHeight - 118) / DESIGN_H;
      setFit(Math.min(1.35, byWidth, byHeight));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    measure();
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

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
      left: () => (
        <figure className="bk-graduation">
          <button type="button" aria-label="Perbesar foto wisuda Vaskya"
            onClick={() => onOpen({ title: profile.name, tag: "Wisuda", color: "var(--b)", sub: "Sistem Informasi ITS", images: ["/wisuda.png"] }, 0)}>
            <img src="/wisuda.png" alt="Vaskya saat wisuda di ITS" decoding="async" draggable={false} />
          </button>
          <figcaption>Vaskya, Sistem Informasi ITS</figcaption>
        </figure>
      ),
      right: () => (<div className="bk-opening">
        <h3 className="bk-title">Dari tender ke ritel</h3>
        <p className="hand bk-note">halo, ini ceritaku</p>
        <p>Di tugas akhirku, aku membandingkan tiga model prediksi harga pemenang tender dengan estimasi PT BKI. Sekarang aku membuat dashboard alokasi stok promo di PT Midi.</p>
        <DotTrail />
        <p className="bk-label">Isi jurnal</p>
        <ul className="toc">
          {spreads.slice(1).map((s, i) => (
            <li key={s.id}><button type="button" onClick={() => go(i + 1)}>
              <span>{s.toc}</span><span className="lead" aria-hidden="true" /><b>{2 * (i + 1) + 1}</b>
            </button></li>
          ))}
        </ul>
      </div>),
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
          const shots = items.flatMap((p) => ph("project", p.id).slice(0, 1).map((s) => ({ s, p }))).slice(0, 2);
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
          <li>{profile.location}</li>
        </ul>
      </>),
    },
  ];
  const total = spreads.length;
  const side = (i, s) => (<>{spreads[i][s]()}<span className="bk-no hand">{2 * i + (s === "left" ? 1 : 2)}</span></>);

  const go = (to) => {
    if (!open || to < 0 || to >= total || to === idx || flip) return;
    const d = to > idx ? 1 : -1;
    setDir(d);
    if (reduce || narrow) setIdx(to); else setFlip({ to, dir: d });
  };
  const next = () => (open ? go(idx + 1) : setOpen(true));
  const jumpTo = (i) => { if (open) go(i); else { setIdx(i); setOpen(true); } };
  const onPan = (_, { offset }) => {
    suppress.current = Math.abs(offset.x) > 8 || Math.abs(offset.y) > 8;
    if (Math.abs(offset.x) > 70 && Math.abs(offset.y) < 60) go(idx + (offset.x < 0 ? 1 : -1));
  };
  /* Ketuk bagian kosong halaman kiri = mundur, halaman kanan = maju. Tombol, link, dan foto tidak ikut. */
  const tap = (step) => (e) => {
    if (suppress.current) { suppress.current = false; return; }
    if (!open || flip) return;
    if (e.target.closest("a,button,input,select,textarea,summary,[role=button],.snap")) return;
    if (window.getSelection && window.getSelection().toString()) return;
    go(idx + step);
  };
  const tabs = [["Pembuka", 0, "var(--b)", "Pembuka"], ["Pengalaman", 1, "var(--r)", "Pengalaman"], ["Catatan proyek", 1 + jobs.length, "var(--y)", "Proyek"], ["Penutup", total - 1, "var(--g)", "Penutup"]];
  const activeTab = spreads[idx].tab;
  const baseL = flip && flip.dir < 0 ? flip.to : idx;
  const baseR = flip && flip.dir > 0 ? flip.to : idx;
  const cols = ["var(--b)", "var(--r)", "var(--y)", "var(--g)"];

  const marks = (
    <ul className={`bk-marks${narrow ? " is-narrow" : ""}`} aria-label="Pembatas buku: lompat ke bagian jurnal">
      {tabs.map(([name, to, c, short], n) => (
        <li key={name}>
          <button type="button" className="bk-mark" style={{ "--c": c, "--n": n, color: n === 2 ? "#202124" : "#fff" }}
            aria-current={open && activeTab === n} aria-label={`Buka bagian ${name}`} title={name} tabIndex={open ? 0 : -1}
            onClick={() => jumpTo(to)}><span>{short}</span></button>
        </li>
      ))}
    </ul>
  );

  const cover = (
    <span className="cover-art">
      <span className="band" aria-hidden="true" />
      <span className="cover-label">
        <span className="cover-dots" aria-hidden="true"><i /><i /><i /><i /></span>
        <strong>My Journal</strong>
        <small>{profile.name}</small>
      </span>
      <span className="cover-hint hand">klik untuk membuka</span>
    </span>
  );

  return (
    <div className="bk-region" tabIndex={0} role="group" aria-label="Jurnal My Journal. Gunakan tombol panah kiri dan kanan untuk membalik halaman."
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "ArrowRight") { e.preventDefault(); next(); }
        if (e.key === "ArrowLeft") { e.preventDefault(); open && go(idx - 1); }
      }}>
      {open && (
        <div className="bk-zoom" role="group" aria-label="Ukuran jurnal">
          <button type="button" disabled={zoom <= 80} onClick={() => setZoom(z => z - 10)} aria-label="Perkecil jurnal">&#8722;</button>
          <button type="button" onClick={() => setZoom(DEFAULT_ZOOM)} title={`Kembali ke ${DEFAULT_ZOOM}%`} aria-label={`Ukuran ${zoom}%, kembali ke ${DEFAULT_ZOOM}%`}>{zoom}%</button>
          <button type="button" disabled={zoom >= 160} onClick={() => setZoom(z => z + 10)} aria-label="Perbesar jurnal">+</button>
        </div>
      )}
      <div className="bk-stage" ref={stageRef} data-open={open} data-enlarged={enlarged} style={{ "--reading-size": zoom / 100 }}>
        {narrow && open && marks}
        {narrow ? (
          open ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={idx} className="bk-narrow" initial={{ opacity: 0, x: dir * 36 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -36 }} transition={{ duration: 0.25 }} onPanEnd={onPan}>
                <div className="pg">{side(idx, "left")}</div>
                <div className="pg">{side(idx, "right")}</div>
              </motion.div>
            </AnimatePresence>
          ) : <button type="button" className="bk-cover-n" aria-label="Buka jurnal My Journal" onClick={() => setOpen(true)}>{cover}</button>
        ) : (
          <div className="bk-fit" style={{ width: DESIGN_W * scale, height: DESIGN_H * scale, paddingRight: enlarged ? 48 * scale : 0 }}>
            <div className="bk-scale" style={{ width: DESIGN_W, height: DESIGN_H, transform: `scale(${scale})` }}>
              <motion.div className="bk" initial={false} animate={{ x: open ? "0%" : "-25%" }}
                transition={{ duration: reduce ? 0 : 0.9, ease: [0.3, 0.7, 0.2, 1] }}>
                <motion.div className="bk-persp" onPanEnd={enlarged ? undefined : onPan} onPointerDown={() => { suppress.current = false; }}>
                  {marks}
                  <div className="bk-spread" aria-hidden={!open}>
                    <div className="pg left" data-can={open && baseL > 0 && !flip ? "true" : "false"} onClick={tap(-1)}>
                      {side(baseL, "left")}
                      {baseL > 0 && !flip && <button type="button" className="curl l" aria-hidden="true" tabIndex={-1} onClick={() => go(idx - 1)} />}
                    </div>
                    <div className="pg right" data-can={open && baseR < total - 1 && !flip ? "true" : "false"} onClick={tap(1)}>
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
                  {/* Tiga lembar kertas yang menyusul membuka setelah sampul, lalu memudar di sisi kiri */}
                  {[0, 1, 2].map((k) => (
                    <motion.div key={k} className="bk-leaf r bk-sheet" aria-hidden="true" style={{ zIndex: 7 - k }}
                      initial={false} animate={{ rotateY: open ? -180 : 0, opacity: open ? 0 : 1 }}
                      transition={{
                        rotateY: { duration: reduce ? 0 : 0.85, delay: reduce ? 0 : 0.14 + k * 0.13, ease: [0.4, 0.1, 0.2, 1] },
                        opacity: { delay: open && !reduce ? 1.15 + k * 0.1 : 0, duration: reduce ? 0 : 0.3 },
                      }}>
                      <div className="bk-face front pg right" /><div className="bk-face back pg left" />
                    </motion.div>
                  ))}
                  <motion.button type="button" className="bk-cover" aria-label="Buka jurnal My Journal" tabIndex={open ? -1 : 0}
                    initial={false} animate={{ rotateY: open ? -180 : 0, opacity: open ? 0 : 1 }}
                    whileHover={!open && !reduce ? { rotateY: -16 } : undefined}
                    transition={{ rotateY: { duration: reduce ? 0 : 0.9, ease: [0.4, 0.1, 0.2, 1] }, opacity: { delay: open && !reduce ? 0.85 : 0, duration: reduce ? 0 : 0.35 } }}
                    style={{ pointerEvents: open ? "none" : "auto" }} onClick={() => setOpen(true)}>
                    <span className="bk-face cover-front">{cover}</span>
                    <span className="bk-face cover-back" />
                  </motion.button>
                </motion.div>
              </motion.div>
            </div>
          </div>
        )}
      </div>

      <div className="bk-ctrl">
        <button type="button" className="btn alt sm" disabled={!open || idx === 0} onClick={() => go(idx - 1)}>← Sebelumnya</button>
        <div className="bk-pager" role="group" aria-label="Pilih halaman">
          {spreads.map((s, i) => (
            <button key={s.id} type="button" style={{ "--c": cols[i % 4] }} aria-current={open && i === idx}
              aria-label={`Halaman ${2 * i + 1} dan ${2 * i + 2}: ${s.toc}`} onClick={() => jumpTo(i)} />
          ))}
        </div>
        <button type="button" className="btn sm" disabled={open && idx === total - 1} onClick={next}>{open ? "Berikutnya →" : "Buka jurnal"}</button>
      </div>
      <p className="bk-count" role="status">{open ? `Halaman ${2 * idx + 1} dan ${2 * idx + 2} dari ${2 * total}: ${spreads[idx].toc}` : "Jurnal masih tertutup. Klik sampulnya untuk membuka."}</p>
      {open && !narrow && <p className="bk-tip">Klik halaman kiri atau kanan untuk membalik. Tombol panah di keyboard juga bisa.</p>}
    </div>
  );
}

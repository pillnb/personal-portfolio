"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "../lib/useReducedMotion";
import StackIcon from "./StackIcon";

const HEX = { "var(--b)": "#4285f4", "var(--r)": "#ea4335", "var(--y)": "#fbbc05", "var(--g)": "#34a853" };
const PALETTE = Object.values(HEX);
const LIVE = 12;
const GRAVITY = 1.15;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default function StackPlayground({ groups }) {
  const reduce = useReducedMotion();
  const tools = useMemo(() => {
    const seen = new Set();
    return groups.flatMap((g) => g.items.map((name) => ({ name, color: g.color, hex: HEX[g.color] ?? "#4285f4" })))
      .filter((t) => !seen.has(t.name) && seen.add(t.name)).map((t, i) => ({ ...t, id: `t${i}` }));
  }, [groups]);
  const stageRef = useRef(null), canvasRef = useRef(null), labelRef = useRef(null), els = useRef({});
  const arenaActions = useRef(null);
  const [counts, setCounts] = useState({ live: 0, reserve: Math.max(0, tools.length - LIVE), blasted: 0 });
  const [resetKey, setResetKey] = useState(0);
  const [fallback, setFallback] = useState(false);
  const [zeroG, setZeroG] = useState(false);

  useEffect(() => {
    if (reduce || fallback) return;
    let alive = true, raf = 0, last = 0, elapsed = 0, visible = false, io, ro, cleanup = () => {};
    (async () => {
      let Matter;
      try { const mod = await import("matter-js"); Matter = mod.default ?? mod; } catch { if (alive) setFallback(true); return; }
      if (!alive) return;
      const { Engine, Bodies, Body, Composite } = Matter;
      const stage = stageRef.current, canvas = canvasRef.current, label = labelRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) { setFallback(true); return; }
      const byId = Object.fromEntries(tools.map((t) => [t.id, t]));
      const engine = Engine.create(); engine.gravity.y = GRAVITY;
      const world = engine.world;
      const bodies = new Map(), timers = new Set();
      const schedule = (callback, delay) => {
        const timer = setTimeout(() => {
          timers.delete(timer);
          if (alive) callback();
        }, delay);
        timers.add(timer);
      };
      const reserve = tools.slice(LIVE);
      let W = stage.clientWidth, H = stage.clientHeight, D = clamp(W / 11, 54, 78), walls = [];
      let blasted = 0, drag = null, hoverId = null, lastTap = { id: null, t: 0 };
      let mouseBox = null, hoverVersion = 0, floating = false;
      const hoverKicks = new Map();
      const particles = [], rings = [];
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      const sizeCanvas = () => { canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = `${W}px`; canvas.style.height = `${H}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      const buildWalls = () => {
        if (walls.length) Composite.remove(world, walls);
        const t = 240;
        walls = [
          Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true }),
          Bodies.rectangle(-t / 2, H / 2, t, H * 6, { isStatic: true }),
          Bodies.rectangle(W + t / 2, H / 2, t, H * 6, { isStatic: true }),
          Bodies.rectangle(W / 2, (floating ? 0 : -H * 2) - t / 2, W * 3, t, { isStatic: true }),
        ];
        Composite.add(world, walls);
      };
      const sync = () => setCounts({ live: bodies.size, reserve: reserve.length, blasted });
      sizeCanvas(); buildWalls();

      const spawn = (t) => {
        const y = floating ? D + Math.random() * H * 0.26 : -D - Math.random() * 140;
        const b = Bodies.rectangle(D + Math.random() * (W - 2 * D), y, D, D, {
          chamfer: { radius: D * 0.22 }, restitution: 0.38, friction: 0.5, frictionAir: floating ? 0.0015 : 0.012, density: 0.002, angle: (Math.random() - 0.5) * 1.2,
        });
        if (floating) Body.setVelocity(b, { x: (Math.random() - 0.5) * 5, y: 1 + Math.random() * 3 });
        Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.15);
        bodies.set(t.id, b); Composite.add(world, b);
        const el = els.current[t.id];
        if (el) { el.style.setProperty("--d", `${D}px`); el.dataset.state = "live"; el.tabIndex = 0; }
        sync();
      };
      let spawned = false;
      const initialSpawn = () => {
        if (spawned) return; spawned = true;
        tools.slice(0, LIVE).forEach((t, i) => schedule(() => spawn(t), i * 110));
      };

      const burst = (x, y, hex) => {
        for (let i = 0; i < 32; i++) {
          const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 9;
          particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 1, r: 3 + Math.random() * 6, c: i % 3 ? hex : PALETTE[i % 4], rot: Math.random() * 6, sq: i % 2 });
        }
        rings.push({ x, y, r: D * 0.4, life: 1, c: hex });
      };
      const blast = (id) => {
        const b = bodies.get(id); if (!b) return;
        const { x, y } = b.position;
        burst(x, y, byId[id].hex);
        bodies.delete(id); Composite.remove(world, b);
        const el = els.current[id]; if (el) { el.dataset.state = "gone"; el.tabIndex = -1; }
        bodies.forEach((o) => {
          const dx = o.position.x - x, dy = o.position.y - y, d = Math.hypot(dx, dy) || 1, R = D * 4;
          if (d < R) { const k = (1 - d / R) * 22; Body.setVelocity(o, { x: o.velocity.x + (dx / d) * k, y: o.velocity.y + (dy / d) * k - 3 }); Body.setAngularVelocity(o, o.angularVelocity + (Math.random() - 0.5) * 0.3); }
        });
        blasted += 1;
        const next = reserve.shift();
        if (next) schedule(() => spawn(next), 450);
        sync();
      };

      const drawFx = (dt) => {
        ctx.clearRect(0, 0, W, H);
        for (let i = rings.length - 1; i >= 0; i--) {
          const r = rings[i]; r.r += 7; r.life -= dt / 420;
          if (r.life <= 0) { rings.splice(i, 1); continue; }
          ctx.globalAlpha = r.life; ctx.strokeStyle = r.c; ctx.lineWidth = 4 * r.life; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.stroke();
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.vx *= 0.985; p.rot += 0.12; p.life -= dt / 900;
          if (p.life <= 0) { particles.splice(i, 1); continue; }
          ctx.globalAlpha = p.life; ctx.fillStyle = p.c;
          if (p.sq) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); ctx.restore(); }
          else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
        }
        ctx.globalAlpha = 1;
      };

      const tick = (now) => {
        raf = 0; if (!alive) return;
        const step = 1000 / 60;
        elapsed += last ? Math.min(50, now - last) : step;
        last = now;
        if (drag) {
          const tx = drag.px + drag.ox, ty = drag.py + drag.oy;
          Body.setVelocity(drag.b, { x: clamp((tx - drag.b.position.x) * 0.45, -50, 50), y: clamp((ty - drag.b.position.y) * 0.45, -50, 50) });
          Body.setAngularVelocity(drag.b, drag.b.angularVelocity * 0.85);
        }
        while (elapsed >= step) {
          Engine.update(engine, step);
          drawFx(step);
          elapsed -= step;
        }
        bodies.forEach((b, id) => {
          const el = els.current[id]; if (el) el.style.transform = `translate3d(${b.position.x - D / 2}px,${b.position.y - D / 2}px,0) rotate(${b.angle}rad)`;
        });
        const id = drag ? drag.id : hoverId, lb = id && bodies.get(id);
        if (lb) { label.textContent = byId[id].name; label.style.opacity = 1; label.style.transform = `translate3d(${lb.position.x}px,${lb.position.y - D / 2 - 10}px,0) translate(-50%,-100%)`; }
        else label.style.opacity = 0;
        if (visible || particles.length || rings.length) raf = requestAnimationFrame(tick);
      };
      const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };

      arenaActions.current = {
        shake() {
          bodies.forEach((body) => {
            if (body === drag?.b) return;
            Body.setVelocity(body, { x: (Math.random() - 0.5) * 24, y: -9 - Math.random() * 13 });
            Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.42);
          });
          wake();
        },
        toggleGravity() {
          floating = !floating;
          engine.gravity.y = floating ? 0 : GRAVITY;
          buildWalls();
          bodies.forEach((body) => {
            body.frictionAir = floating ? 0.0015 : 0.012;
            if (!floating || body === drag?.b) return;
            Body.setPosition(body, { x: body.position.x, y: clamp(body.position.y, D, H - D / 2) });
            Body.setVelocity(body, { x: (Math.random() - 0.5) * 5, y: -2 - Math.random() * 3 });
            Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.08);
          });
          wake();
          return floating;
        },
      };

      const pos = (e) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      const onMove = (e) => {
        if (!drag || e.pointerId !== drag.pointerId) return;
        const p = pos(e), now = performance.now();
        drag.px = p.x; drag.py = p.y; drag.samples.push({ x: p.x, y: p.y, t: now });
        while (drag.samples.length > 2 && now - drag.samples[0].t > 110) drag.samples.shift();
      };
      const onUp = (e) => {
        if (!drag || e.pointerId !== drag.pointerId) return;
        if (e.type === "pointerup") onMove(e);
        window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp);
        const d = drag; drag = null;
        els.current[d.id]?.classList.remove("is-drag");
        if (e.type === "pointercancel") return;
        const now = performance.now(), s0 = d.samples[0], s1 = d.samples[d.samples.length - 1], dt = Math.max(16, s1.t - s0.t);
        let vx = ((s1.x - s0.x) / dt) * 16.67, vy = ((s1.y - s0.y) / dt) * 16.67;
        const m = Math.hypot(vx, vy); if (m > 45) { vx = (vx / m) * 45; vy = (vy / m) * 45; }
        Body.setVelocity(d.b, { x: vx, y: vy }); Body.setAngularVelocity(d.b, vx * 0.012);
        if (Math.hypot(s1.x - d.sx, s1.y - d.sy) < 8 && now - d.t0 < 350) {
          if (lastTap.id === d.id && now - lastTap.t < 380) { lastTap = { id: null, t: 0 }; blast(d.id); }
          else { lastTap = { id: d.id, t: now }; if (d.touch) { hoverId = d.id; schedule(() => { if (hoverId === d.id) hoverId = null; }, 1400); } }
        }
      };
      const onDown = (e) => {
        const el = e.target.closest && e.target.closest(".pg-box");
        if (!el || el.dataset.state !== "live" || drag || (e.button !== undefined && e.button !== 0)) return;
        const b = bodies.get(el.dataset.id); if (!b) return;
        hoverVersion += 1;
        const p = pos(e), now = performance.now();
        drag = { id: el.dataset.id, pointerId: e.pointerId, b, ox: b.position.x - p.x, oy: b.position.y - p.y, px: p.x, py: p.y, sx: p.x, sy: p.y, t0: now, samples: [{ x: p.x, y: p.y, t: now }], touch: e.pointerType === "touch" };
        el.classList.add("is-drag"); el.focus({ preventScroll: true }); e.preventDefault();
        window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp); window.addEventListener("pointercancel", onUp);
        wake();
      };
      const onOver = (e) => { const el = e.target.closest && e.target.closest(".pg-box"); hoverId = el && el.dataset.state === "live" ? el.dataset.id : null; };
      const onMouseMove = (event) => {
        if (event.pointerType !== "mouse" || drag) return;
        const target = event.target.closest(".pg-box");
        const id = target?.dataset.id;
        if (id === mouseBox) return;
        mouseBox = id;
        const version = ++hoverVersion;
        const pointer = pos(event);
        if (!bodies.has(id)) return;
        schedule(() => {
          const body = bodies.get(id);
          const now = performance.now();
          if (!body || drag || version !== hoverVersion || hoverId !== id || now - (hoverKicks.get(id) ?? -Infinity) < 480) return;
          hoverKicks.set(id, now);
          const push = pointer.x < body.position.x ? 1 : -1;
          Body.setVelocity(body, { x: clamp(body.velocity.x + push * 2, -7, 7), y: Math.min(body.velocity.y, floating ? -2.6 : -6.2) });
          Body.setAngularVelocity(body, body.angularVelocity + push * 0.06);
          wake();
        }, 85);
      };
      const onKey = (e) => {
        const el = e.target.closest && e.target.closest(".pg-box"); if (!el) return;
        const b = bodies.get(el.dataset.id); if (!b) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (e.shiftKey) blast(el.dataset.id); else { Body.setVelocity(b, { x: (Math.random() - 0.5) * 8, y: -14 }); hoverId = el.dataset.id; }
          wake();
        }
      };
      stage.addEventListener("pointerdown", onDown); stage.addEventListener("pointerover", onOver);
      stage.addEventListener("pointermove", onMouseMove);
      const onLeave = () => { hoverId = null; mouseBox = null; hoverVersion += 1; };
      stage.addEventListener("pointerleave", onLeave); stage.addEventListener("keydown", onKey);

      io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { initialSpawn(); wake(); } }, { threshold: 0.25 });
      io.observe(stage);
      ro = new ResizeObserver(() => {
        W = stage.clientWidth; H = stage.clientHeight; sizeCanvas(); buildWalls();
        bodies.forEach((b) => Body.setPosition(b, { x: clamp(b.position.x, D / 2, W - D / 2), y: Math.min(b.position.y, H - D / 2) }));
      });
      ro.observe(stage);

      cleanup = () => {
        arenaActions.current = null;
        timers.forEach(clearTimeout);
        window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onUp);
        stage.removeEventListener("pointerdown", onDown); stage.removeEventListener("pointerover", onOver); stage.removeEventListener("keydown", onKey);
        stage.removeEventListener("pointerleave", onLeave);
        stage.removeEventListener("pointermove", onMouseMove);
        Object.values(els.current).forEach((el) => { if (el) { el.dataset.state = "idle"; el.tabIndex = -1; el.classList.remove("is-drag"); } });
        Composite.clear(world, false); Engine.clear(engine);
      };
    })();
    return () => { alive = false; cancelAnimationFrame(raf); io && io.disconnect(); ro && ro.disconnect(); cleanup(); };
  }, [reduce, fallback, tools, resetKey]);

  const reset = () => {
    setZeroG(false);
    setCounts({ live: 0, reserve: Math.max(0, tools.length - LIVE), blasted: 0 });
    setResetKey((k) => k + 1);
  };

  return (
    <div className="pg-wrap">
      <div className="pg-head">
        <h3>Tech Stack Blast</h3>
        <p>{reduce || fallback ? "Alat yang kupakai untuk analisis dan pengembangan." : "Seret untuk melempar. Ketuk dua kali untuk meledakkan."}</p>
      </div>
      {reduce || fallback ? (
        <ul className="pg-static">{tools.map((t) => <li key={t.id} style={{ "--c": t.color }}><b><StackIcon name={t.name} /></b>{t.name}</li>)}</ul>
      ) : (
        <div className="pg-stage" ref={stageRef} data-zero-g={zeroG} role="group" aria-label="Mainan: alat-alat yang kupakai, bisa dilempar dan diledakkan">
          {tools.map((t) => (
            <button key={t.id} type="button" className="pg-box" data-id={t.id} data-state="idle" tabIndex={-1}
              ref={(el) => { if (el) els.current[t.id] = el; }}
              aria-label={`${t.name}. Seret untuk melempar, ketuk dua kali untuk meledakkan. Tekan Enter untuk melompat, Shift dan Enter untuk meledakkan.`}
              style={{ "--c": t.color }}><StackIcon name={t.name} /></button>
          ))}
          <canvas className="pg-fx" ref={canvasRef} aria-hidden="true" />
          <div className="pg-label" ref={labelRef} aria-hidden="true" />
        </div>
      )}
      {!reduce && !fallback && (
        <div className="pg-bar">
          <span role="status">{counts.live} alat di arena{counts.reserve > 0 ? `, ${counts.reserve} menunggu` : ""}{counts.blasted ? `, ${counts.blasted} diledakkan` : ""}{zeroG ? " · Gravitasi nol" : ""}</span>
          <div className="pg-actions" role="group" aria-label="Kontrol arena">
            <button type="button" className="btn alt sm" disabled={!counts.live} onClick={() => arenaActions.current?.shake()}>Shake</button>
            <button type="button" className="btn alt sm" disabled={!counts.live} aria-pressed={zeroG}
              onClick={() => setZeroG(arenaActions.current?.toggleGravity() ?? false)}>Zero G</button>
            <button type="button" className="btn alt sm" onClick={reset}>Kembalikan semua</button>
          </div>
        </div>
      )}
    </div>
  );
}

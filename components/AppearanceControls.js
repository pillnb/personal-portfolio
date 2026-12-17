"use client";

import { useEffect, useRef, useState } from "react";
import { themeKey } from "../lib/appearance";

export default function AppearanceControls() {
  const [dark, setDark] = useState(false);
  const currentTransition = useRef(null);
  const request = useRef(0);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.theme) {
      let saved;
      try { saved = localStorage.getItem(themeKey); } catch {}
      root.dataset.theme = saved === "dark" ? "dark" : "light";
    }
    setDark(root.dataset.theme === "dark");
  }, []);

  const toggleTheme = async (event) => {
    const requestId = ++request.current;
    currentTransition.current?.skipTransition();
    const root = document.documentElement;
    const next = root.dataset.theme !== "dark";
    const button = event.currentTarget;
    const restoreFocus = document.activeElement === button;
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const apply = () => {
      if (requestId !== request.current) return;
      const theme = next ? "dark" : "light";
      root.dataset.theme = theme;
      setDark(next);
      try { localStorage.setItem(themeKey, theme); } catch {}
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    if (!document.startViewTransition) {
      root.classList.add("theme-fallback");
      apply();
      setTimeout(() => root.classList.remove("theme-fallback"), 320);
      return;
    }
    try {
      const transition = document.startViewTransition(apply);
      currentTransition.current = transition;
      await transition.ready;
      if (requestId !== request.current) return;
      const reveal = root.animate({
        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.ceil(radius)}px at ${x}px ${y}px)`],
      }, { duration: 560, easing: "cubic-bezier(.22,.75,.22,1)", pseudoElement: "::view-transition-new(root)" });
      await reveal.finished;
    } catch {
      apply();
    } finally {
      if (requestId === request.current) {
        currentTransition.current = null;
        if (restoreFocus && document.activeElement === document.body) button.focus({ preventScroll: true });
      }
    }
  };

  return (
      <button className="appearance-button" type="button" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={dark}
        title={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme}>
        <svg className="appearance-moon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M20.4 15.2A8.8 8.8 0 0 1 8.8 3.6 8.8 8.8 0 1 0 20.4 15.2Z" />
        </svg>
        <svg className="appearance-sun" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="3.7" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
        </svg>
      </button>
  );
}
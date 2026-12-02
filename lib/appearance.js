export const themeKey = "portfolio-theme";

// Runs before the first paint so saved preferences are reflected on reload.
export const appearanceScript = `(() => {
  const root = document.documentElement;
  let theme;
  try {
    theme = localStorage.getItem(${JSON.stringify(themeKey)});
  } catch {}
  root.dataset.theme = theme === "dark" ? "dark" : "light";
})()`;

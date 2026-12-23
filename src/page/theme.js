import { reducedMotion } from "../motion.js";

const root = document.documentElement;
const themeColor = document.querySelector('meta[name="theme-color"]');

export function setUpThemeToggle(button) {
  const sync = () => {
    button.setAttribute("aria-pressed", root.dataset.theme === "dark");
    themeColor.content = getComputedStyle(root).getPropertyValue("--color-page").trim();
  };
  const toggle = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("theme", root.dataset.theme);
    } catch {}
    sync();
  };

  sync();
  button.addEventListener("click", () => {
    if (reducedMotion || !document.startViewTransition) return toggle();
    const { left, top, width, height } = button.getBoundingClientRect();
    root.style.setProperty("--reveal-x", `${left + width / 2}px`);
    root.style.setProperty("--reveal-y", `${top + height / 2}px`);
    // A quick second click cuts the first spread short, which rejects its promise
    document.startViewTransition(toggle).ready.catch(() => {});
  });

  // While the new theme spreads, clicks land on <html> instead of the button under them
  root.addEventListener("click", ({ target, clientX, clientY }) => {
    if (target !== root) return;
    const { left, right, top, bottom } = button.getBoundingClientRect();
    if (clientX >= left && clientX <= right && clientY >= top && clientY <= bottom) button.click();
  });
}

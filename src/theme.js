const root = document.documentElement;
const themeColor = document.querySelector('meta[name="theme-color"]');

export function setUpThemeToggle(button, { animate }) {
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
    if (!animate || !document.startViewTransition) return toggle();
    const { left, top, width, height } = button.getBoundingClientRect();
    root.style.setProperty("--reveal-x", `${left + width / 2}px`);
    root.style.setProperty("--reveal-y", `${top + height / 2}px`);
    document.startViewTransition(toggle);
  });
}

const SKIP_ON = ["pointerdown", "keydown", "wheel"];

/** The intro runs on CSS delays; this lets people skip it and resolves once it is over. */
export async function introOver(headline, page) {
  const settling = headline.getAnimations().find(({ animationName }) => animationName === "headline-settle");
  if (!settling) return;

  const skip = () => {
    delete document.documentElement.dataset.intro;
    page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
  };
  for (const type of SKIP_ON) addEventListener(type, skip, { once: true, passive: true });
  await settling.finished.catch(() => {}); // skipping cancels it
  for (const type of SKIP_ON) removeEventListener(type, skip);
}

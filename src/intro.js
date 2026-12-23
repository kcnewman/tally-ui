const SKIP_ON = ["pointerdown", "keydown", "wheel", "resize"];
const root = document.documentElement;

/** Starts the intro and resolves once it is over or skipped. The motion itself is CSS. */
export async function introOver(intro, page) {
  if (!root.dataset.intro) return;
  const font = document.fonts.load('650 1em "Bricolage Grotesque Variable"').catch(() => {});
  await Promise.race([font, new Promise((resolve) => setTimeout(resolve, 1500))]);
  if (!root.dataset.intro) return;

  // Measure before playing: browsers keep the path an animation starts with, even if its variables change later
  aim(intro, page);
  root.dataset.intro = "playing";

  const skip = () => {
    delete root.dataset.intro;
    page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
  };
  for (const type of SKIP_ON) addEventListener(type, skip, { once: true, passive: true });
  const ending = intro.getAnimations().find(({ animationName }) => animationName === "hide");
  await ending.finished.catch(() => {}); // skipping cancels it
  for (const type of SKIP_ON) removeEventListener(type, skip);
}

function aim(intro, page) {
  const set = (name, value) => page.style.setProperty(name, value);
  const flight = intro.querySelector(".intro-flight");
  const headline = page.querySelector(".headline");

  // Everything is held on its first frame here, so clear earlier values to read untouched positions
  for (const name of ["--aside", "--travel"]) set(name, "0px");
  const from = flight.getBoundingClientRect();
  const to = page.querySelector("header .logo").getBoundingClientRect();
  const place = headline.getBoundingClientRect();

  // Alone, the logo stands in the middle; "knows" then makes it move over
  set("--aside", `${(flight.parentElement.offsetWidth - from.width) / 2}px`);
  set("--fly-x", `${to.left - from.left}px`);
  set("--fly-y", `${to.top - from.top}px`);
  set("--fly-scale", to.width / from.width);
  set("--travel", `${innerHeight / 2 - (place.top + place.height / 2)}px`);
}

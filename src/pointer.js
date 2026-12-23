const CLICKABLE = "a, button";

export function setUpTracker(tracker, light) {
  addEventListener("pointermove", ({ clientX, clientY, pointerType, target }) => {
    if (pointerType !== "mouse") return;
    tracker.style.setProperty("--x", `${clientX}px`);
    tracker.style.setProperty("--y", `${clientY}px`);
    light(clientX, clientY);
    tracker.getBoundingClientRect(); // place the ring before it can glide, so it appears at the mouse
    tracker.classList.add("is-visible");
    tracker.classList.toggle("is-clickable", Boolean(target.closest?.(CLICKABLE)));
  });
  document.documentElement.addEventListener("pointerleave", () => {
    tracker.classList.remove("is-visible");
    light(Infinity, Infinity);
  });
  addEventListener("pointerdown", () => tracker.classList.add("is-pressed"));
  for (const end of ["pointerup", "pointercancel"]) addEventListener(end, () => tracker.classList.remove("is-pressed"));
}

export function setUpRipples() {
  addEventListener("click", ({ clientX, clientY, detail }) => {
    if (!detail) return;
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${clientX}px`;
    ripple.style.top = `${clientY}px`;
    ripple.addEventListener("animationend", () => ripple.remove());
    document.body.append(ripple);
  });
}

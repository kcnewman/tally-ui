const COPIES_EACH_SIDE = 4;
const NEAR_END = 3;
const SETTLE_MS = 150;
const RESUME_MS = 2500;

export function setUpChipDrift(scroller) {
  const track = scroller.firstElementChild;
  const sides = [...track.children];
  const copies = () =>
    sides.map((side) => {
      const copy = side.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      for (const chip of copy.children) chip.tabIndex = -1;
      return copy;
    });
  for (let i = 0; i < COPIES_EACH_SIDE; i++) {
    track.prepend(...copies());
    track.append(...copies());
  }
  track.classList.add("is-looping");

  // Every copy looks the same, so moving by whole copies is invisible and keeps both ends out of reach
  const recentre = (minShift = 1) => {
    const copy = (track.offsetWidth + parseFloat(getComputedStyle(track).columnGap)) / (2 * COPIES_EACH_SIDE + 1);
    const shift = Math.round(COPIES_EACH_SIDE - scroller.scrollLeft / copy);
    if (Math.abs(shift) >= minShift) scroller.scrollLeft += shift * copy;
  };

  let touching = false;
  let settle;
  let resume;
  const hold = () => {
    track.classList.add("is-held");
    clearTimeout(settle);
    clearTimeout(resume);
    if (touching) return;
    settle = setTimeout(() => recentre(), SETTLE_MS);
    resume = setTimeout(() => track.classList.remove("is-held"), RESUME_MS);
  };
  const touch = ({ touches }) => {
    touching = touches.length > 0;
    hold();
  };
  for (const type of ["touchstart", "touchend", "touchcancel"]) scroller.addEventListener(type, touch, { passive: true });
  scroller.addEventListener(
    "scroll",
    () => {
      recentre(NEAR_END);
      hold();
    },
    { passive: true },
  );

  recentre();
}

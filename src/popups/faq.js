import { reducedMotion } from "../motion.js";

const FOLD = { duration: 280, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)", fill: "forwards" };
const EDGE_PX = 12;

/**
 * One answer open at a time. The old one closes and the new one opens in the same movement,
 * so the popup glides from one height to the next and never dips in between.
 */
export function setUpFaq(faq) {
  const items = [...faq.querySelectorAll("details")];
  const folding = new Map();
  for (const item of items) item.removeAttribute("name"); // the browser would snap the old one shut

  const fold = (item, open) => {
    if (item.classList.contains("is-open") === open) return;
    const answer = item.querySelector(".faq-answer");
    const from = item.open ? answer.getBoundingClientRect().height : 0;
    folding.get(item)?.cancel();
    item.classList.toggle("is-open", open);
    if (reducedMotion) return (item.open = open);

    item.open = true;
    const to = open ? answer.getBoundingClientRect().height : 0;
    const motion = answer.animate({ height: [`${from}px`, `${to}px`] }, FOLD);
    folding.set(item, motion);
    motion.onfinish = () => {
      item.open = open;
      motion.cancel();
    };
  };

  // Moves the list along with the opening answer, so all of it ends up in view
  const list = faq.closest(".dialog-body");
  const keepInView = (item) => {
    const { top, bottom } = item.getBoundingClientRect();
    const view = list.getBoundingClientRect();
    const below = bottom + EDGE_PX - view.bottom;
    const above = top - EDGE_PX - view.top;
    if (above < 0 || below > 0) list.scrollTop += above < 0 ? above : Math.min(below, above);
    if (folding.get(item)?.playState === "running") requestAnimationFrame(() => keepInView(item));
  };

  const popup = faq.closest("[popover]");
  popup.addEventListener("beforetoggle", ({ newState }) => {
    if (newState !== "open") return;
    popup.style.removeProperty("--top");
    popup.style.setProperty("--top", `${(innerHeight - popup.offsetHeight) / 2}px`);
  });

  faq.addEventListener("click", (event) => {
    const item = event.target.closest("summary")?.parentElement;
    if (!item) return;
    event.preventDefault();
    const opens = !item.classList.contains("is-open");
    for (const other of items) if (other !== item) fold(other, false);
    fold(item, opens);
    if (opens) keepInView(item);
  });
}

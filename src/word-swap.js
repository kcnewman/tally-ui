const INTERVAL_MS = 4000;
const SLIDE_MS = 500;

export async function rotateWords(container) {
  await document.fonts.ready;
  const words = [...container.children];
  const widest = Math.max(...words.map((word) => word.offsetWidth));
  container.style.width = `calc(${widest}px + 0.12em)`;

  let current = 0;
  setInterval(() => {
    const leaving = words[current];
    current = (current + 1) % words.length;
    leaving.classList.replace("is-active", "is-leaving");
    words[current].classList.add("is-active");
    setTimeout(() => leaving.classList.remove("is-leaving"), SLIDE_MS);
  }, INTERVAL_MS);
}

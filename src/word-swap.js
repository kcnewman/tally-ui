const INTERVAL_MS = 4000;
const SLIDE_MS = 500;

export async function rotateWords(container) {
  await document.fonts.ready;
  const words = [...container.children];
  let current = 0;

  const fitTo = (word) => {
    container.style.width = `${word.offsetWidth}px`;
  };

  fitTo(words[current]);
  setInterval(() => {
    const leaving = words[current];
    current = (current + 1) % words.length;
    leaving.classList.replace("is-active", "is-leaving");
    words[current].classList.add("is-active");
    fitTo(words[current]);
    setTimeout(() => leaving.classList.remove("is-leaving"), SLIDE_MS);
  }, INTERVAL_MS);
}

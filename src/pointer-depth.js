export function followPointer(root = document.documentElement) {
  let frame = 0;
  addEventListener("pointermove", (event) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      root.style.setProperty("--mx", ((event.clientX / innerWidth) * 2 - 1).toFixed(3));
      root.style.setProperty("--my", ((event.clientY / innerHeight) * 2 - 1).toFixed(3));
    });
  });
}

export function redrawOnHover(logo) {
  logo.addEventListener("mouseenter", () => {
    for (const animation of logo.getAnimations({ subtree: true })) {
      animation.currentTime = 600;
      animation.play();
    }
  });
}

export function redrawOnHover(logo) {
  logo.addEventListener("mouseenter", () => {
    for (const animation of logo.getAnimations({ subtree: true })) {
      animation.currentTime = 600;
      animation.play();
    }
  });
}

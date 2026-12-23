const DURATION_MS = 900;

export function countUp(element) {
  const final = element.textContent;
  const [, prefix, digits] = final.match(/^(\D*)([\d,.]+)$/);
  const target = Number(digits.replaceAll(",", ""));
  const decimals = digits.includes(".") ? 2 : 0;
  const start = performance.now();
  element.style.minWidth = `${element.offsetWidth}px`;

  const tick = (now) => {
    const progress = Math.min(1, Math.max(0, (now - start) / DURATION_MS));
    const value = target * (1 - (1 - progress) ** 4);
    element.textContent =
      progress === 1 ? final : prefix + value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    if (progress < 1) requestAnimationFrame(tick);
  };
  tick(start);
}

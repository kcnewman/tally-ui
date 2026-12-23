export const SPRING_MS = 900;
const CURVE = springCurve({ damping: 0.82, frequency: 1.6 });

/** Returns a function that springs the track up by a distance, carrying on from wherever it is now. */
export function createSlide(track) {
  let slide;
  let distance = 0;
  let startedAt = 0;

  const remaining = () => {
    if (!slide || slide.playState === "finished") return 0;
    const last = CURVE.length - 1;
    const step = Math.min(last, Math.round(((performance.now() - startedAt) / SPRING_MS) * last));
    return distance * (1 - CURVE[step]);
  };

  return (rise) => {
    distance = remaining() + rise;
    slide?.cancel();
    slide = track.animate(
      CURVE.map((progress) => ({ transform: `translateY(${distance * (1 - progress)}px)` })),
      { duration: SPRING_MS },
    );
    startedAt = performance.now();
  };
}

function springCurve({ damping, frequency, steps = 60 }) {
  const omega = 2 * Math.PI * frequency;
  const damped = omega * Math.sqrt(1 - damping ** 2);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * (SPRING_MS / 1000);
    const decay = Math.exp(-damping * omega * t);
    return i === steps ? 1 : 1 - decay * (Math.cos(damped * t) + ((damping * omega) / damped) * Math.sin(damped * t));
  });
}

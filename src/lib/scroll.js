import { useEffect, useRef } from "react";

export const clamp01 = (v) => Math.min(1, Math.max(0, v));

export function smooth(from, to, v) {
  const t = clamp01((v - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/* Straight-line interpolation through [position, value] stops. */
export function along(stops, v) {
  let i = 1;
  while (i < stops.length - 1 && v > stops[i][0]) i++;
  const [a, b] = [stops[i - 1], stops[i]];
  return a[1] + (b[1] - a[1]) * clamp01((v - a[0]) / (b[0] - a[0]));
}

/* How far a tall section has been scrolled through, 0 to 1. */
export function progressOf(el) {
  const { top, height } = el.getBoundingClientRect();
  const span = height - window.innerHeight;
  return span > 0 ? clamp01(-top / span) : 0;
}

/*
  Eases --p (and paint) toward the section's scroll progress. With `steps` it
  comes to rest on a whole step, so a film never stops between two frames.
*/
export function useScrub(ref, paint, { enabled = true, steps = 0 } = {}) {
  const latest = useRef(paint);
  useEffect(() => {
    latest.current = paint;
  });

  useEffect(() => {
    if (!enabled) return;

    const el = ref.current;
    const aim = () => {
      const p = progressOf(el);
      return steps ? Math.round(p * steps) / steps : p;
    };
    let at = aim();
    let goal = at;
    let frame = 0;
    let before = 0;

    const draw = () => {
      el.style.setProperty("--p", at.toFixed(4));
      latest.current?.(at);
    };
    const tick = (now) => {
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      at += (goal - at) * (1 - Math.exp(-dt * 9));
      if (Math.abs(goal - at) < 0.0004) at = goal;
      draw();
      frame = at === goal ? 0 : requestAnimationFrame(tick);
    };
    const measure = () => {
      goal = aim();
      if (at === goal || frame) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };

    draw();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [ref, enabled, steps]);
}

export function matches(query) {
  return window.matchMedia(query).matches;
}

export const STILL = "(prefers-reduced-motion: reduce)";

import { useEffect, useRef } from "react";
import { createLogo } from "../components/logo.js";

/*
  The hero: the logo, live. The small half (you) glides in and melts into the
  big one (home), the way the garage opens as you arrive. Drag sideways to pull
  them apart; they spring back together.
*/
export default function HeroLogo() {
  const box = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const root = box.current;
    const el = canvas.current;
    const draw = createLogo(el);
    // shortcut: without WebGL the hero shows only the sky; the header still has the logo.
    if (!draw) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = { gap: still ? 0 : 2.4, speed: 0, wait: 0.35, yaw: 0, pitch: 0, toYaw: 0, toPitch: 0, pull: null };
    let view;
    let raf = 0;
    let last = 0;
    let onScreen = true;

    const render = () => draw({ view, gap: s.gap, yaw: s.yaw, pitch: s.pitch });

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      el.width = Math.round(root.clientWidth * dpr);
      el.height = Math.round(root.clientHeight * dpr);
      const aspect = el.width / el.height;
      const narrow = root.clientWidth < 700;
      const share = narrow ? 0.62 : Math.min(0.33, 0.8 / aspect); // how much of the width the logo takes
      const half = 3.2 / share / aspect / 2;
      const from = narrow ? 0.3 : 0.41; // logo centre, from the top
      view = { x: 0.06, y: -0.05 - (1 - 2 * from) * half, half };
      render();
    }

    function step(now) {
      const dt = last ? Math.min(0.033, (now - last) / 1000) : 0.016;
      last = now;
      if (s.wait > 0) s.wait -= dt;
      else if (!s.pull) {
        s.speed += (-30 * s.gap - 7.5 * s.speed) * dt; // a soft spring, with a little squash at the end
        s.gap += s.speed * dt;
      }
      const ease = Math.min(1, dt * 5);
      s.yaw += (s.toYaw - s.yaw) * ease;
      s.pitch += (s.toPitch - s.pitch) * ease;
      render();
      const busy = s.pull || s.wait > 0 || Math.abs(s.gap) > 0.0005 || Math.abs(s.speed) > 0.0005
        || Math.abs(s.toYaw - s.yaw) > 0.0005 || Math.abs(s.toPitch - s.pitch) > 0.0005;
      if (busy) raf = requestAnimationFrame(step);
      else { raf = 0; last = 0; }
    }
    function wake() {
      if (still || raf || !onScreen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(step);
    }
    function sleep() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    function down(event) {
      s.pull = { x: event.clientX, gap: s.gap };
      s.speed = 0;
      root.setPointerCapture(event.pointerId);
      wake();
    }
    function move(event) {
      const r = root.getBoundingClientRect();
      if (s.pull) {
        const world = ((event.clientX - s.pull.x) / r.height) * 2 * view.half;
        s.gap = Math.max(-0.25, Math.min(2.2, s.pull.gap + world));
      } else if (event.pointerType === "mouse") {
        s.toYaw = ((event.clientX - r.left) / r.width - 0.5) * 0.7;
        s.toPitch = ((event.clientY - r.top) / r.height - 0.4) * 0.35;
      }
      wake();
    }
    function up() {
      s.pull = null;
      wake();
    }
    function leave() {
      s.toYaw = 0;
      s.toPitch = 0;
      wake();
    }
    function visibility() {
      if (document.hidden) sleep();
      else wake();
    }

    size(); // before any observer can start the loop, so there is always a view to draw
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) wake();
      else sleep();
    });
    const sizer = new ResizeObserver(size);
    watcher.observe(root);
    sizer.observe(root);
    if (!still) {
      root.addEventListener("pointerdown", down);
      root.addEventListener("pointermove", move);
      root.addEventListener("pointerup", up);
      root.addEventListener("pointercancel", up);
      root.addEventListener("pointerleave", leave);
    }
    document.addEventListener("visibilitychange", visibility);

    return () => {
      sleep();
      watcher.disconnect();
      sizer.disconnect();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up);
      root.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <div ref={box} className="hero-logo" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}

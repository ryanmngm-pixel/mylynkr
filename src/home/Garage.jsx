import { useCallback, useEffect, useRef, useState } from "react";
import { garage } from "../content.js";
import Mark from "../components/Mark.jsx";
import { FrameSequence, frameUrls } from "../lib/frames.js";
import { clamp01 } from "../lib/scroll.js";

const FRAMES = frameUrls("/media/door", 22, 2);
const TRAVEL_MS = 2300;
// Share of the picture's height the door's bottom edge moves through.
const DOOR_BOTTOM = 0.677;
const DOOR_RISE = 0.283;

const clock = (date) =>
  date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

function labelFor(at, goal) {
  if (at !== goal) return goal > at ? "Opening" : "Closing";
  if (at === 0) return "Closed";
  return at === 1 ? "Open" : "Partly open";
}

/* A phone that really does move the door: press the button, or drag it. */
function Phone() {
  const root = useRef(null);
  const canvas = useRef(null);
  const draw = useRef(null);
  const door = useRef({ at: 0, goal: 0, frame: 0, drag: null });
  const [label, setLabel] = useState("Closed");
  const [now, setNow] = useState(() => new Date());
  const [history, setHistory] = useState([
    { what: "Closed", when: "7:42 AM" },
    { what: "Opened", when: "7:38 AM" },
  ]);

  const show = useCallback(() => {
    const { at, goal } = door.current;
    root.current.style.setProperty("--open", at.toFixed(4));
    draw.current?.(at);
    setLabel(labelFor(at, goal));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const abort = new AbortController();
    const state = door.current;
    const context = canvas.current.getContext("2d", { alpha: false });
    const sequence = new FrameSequence(FRAMES, () => draw.current?.(state.at), 22);
    draw.current = (at) => {
      if (sequence.draw(context, at * (FRAMES.length - 1))) {
        canvas.current?.setAttribute("data-ready", "");
      }
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        sequence.load(abort.signal);
      },
      { rootMargin: "900px" }
    );
    near.observe(root.current);

    return () => {
      near.disconnect();
      abort.abort();
      cancelAnimationFrame(state.frame);
      sequence.close();
      draw.current = null;
    };
  }, []);

  function record(what) {
    setHistory((list) => [{ what, when: clock(new Date()) }, list[0]]);
  }

  function moveTo(goal) {
    const state = door.current;
    cancelAnimationFrame(state.frame);
    state.goal = goal;
    let before = performance.now();
    const tick = (time) => {
      const step = (time - before) / TRAVEL_MS;
      before = time;
      const gap = state.goal - state.at;
      state.at = Math.abs(gap) <= step ? state.goal : state.at + Math.sign(gap) * step;
      show();
      if (state.at !== state.goal) state.frame = requestAnimationFrame(tick);
      else if (state.at === 1) record("Opened");
      else if (state.at === 0) record("Closed");
    };
    show();
    state.frame = requestAnimationFrame(tick);
  }

  function dragStart(event) {
    const state = door.current;
    cancelAnimationFrame(state.frame);
    event.currentTarget.setPointerCapture(event.pointerId);
    state.drag = {
      y: event.clientY,
      at: state.at,
      span: event.currentTarget.getBoundingClientRect().height * DOOR_RISE,
    };
  }

  function dragMove(event) {
    const state = door.current;
    if (!state.drag) return;
    state.at = clamp01(state.drag.at + (state.drag.y - event.clientY) / state.drag.span);
    state.goal = state.at;
    show();
  }

  function dragEnd() {
    const state = door.current;
    if (!state.drag) return;
    const tapped = Math.abs(state.at - state.drag.at) < 0.01;
    state.drag = null;
    if (tapped) moveTo(state.at > 0.5 ? 0 : 1);
    else if (state.at < 0.14) moveTo(0);
    else if (state.at > 0.86) moveTo(1);
  }

  const opening = label === "Open" || label === "Opening" || label === "Partly open";

  return (
    <div
      className="phone-scene"
      ref={root}
      style={{ "--bottom": DOOR_BOTTOM, "--rise": DOOR_RISE }}
    >
      <div className="phone">
        <div className="phone-screen">
          <div className="phone-bar" aria-hidden="true">
            <span>{clock(now)}</span>
            <i className="phone-island" />
            <span className="phone-signal"><i /><i /><i /><b /></span>
          </div>

          <div className="phone-head">
            <Mark />
            <div>
              <strong>Garage</strong>
              <span>Home</span>
            </div>
            <em>Concept</em>
          </div>

          <div
            className="phone-view"
            onPointerDown={dragStart}
            onPointerMove={dragMove}
            onPointerUp={dragEnd}
            onPointerCancel={dragEnd}
          >
            <canvas ref={canvas} width={800} height={854} aria-hidden="true" />
            <span className="phone-handle" aria-hidden="true"><i /></span>
          </div>

          <div className="phone-state">
            <strong role="status">{label}</strong>
            <span className="phone-meter" aria-hidden="true"><i /></span>
          </div>

          <ul className="phone-log" aria-label="Simulated activity">
            {history.map((entry, i) => (
              <li key={`${entry.what}${entry.when}${i}`} className={entry.what === "Opened" ? "is-open" : ""}>
                <i aria-hidden="true" />
                {entry.what}
                <time>{entry.when}</time>
              </li>
            ))}
          </ul>

          <button
            className="phone-button"
            type="button"
            onClick={() => moveTo(opening ? 0 : 1)}
          >
            {opening ? "Close the door" : "Open the door"}
          </button>
          <span className="phone-home" aria-hidden="true" />
        </div>
      </div>

      <div className={`phone-toast ${label === "Open" ? "is-on" : ""}`} aria-hidden="true">
        <Mark />
        <div>
          <strong>Garage door opened</strong>
          <span>Just now</span>
        </div>
      </div>
    </div>
  );
}

export default function Garage() {
  return (
    <section className="garage" id="garage" data-tone="light">
      <img className="garage-wall" src="/media/wall.avif" alt="" loading="lazy" />

      <div className="garage-copy">
        <h2>One simple interaction.</h2>
        <p className="lead">{garage.text[1]}</p>
        <dl className="garage-facts">
          <div>
            <dt>Try it</dt>
            <dd>Drag the door on the phone, or press the button.</dd>
          </div>
          <div>
            <dt>{garage.status}</dt>
            <dd>An interactive concept. No real door will move.</dd>
          </div>
        </dl>
      </div>

      <Phone />
    </section>
  );
}

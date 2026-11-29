import { useRef } from "react";
import { along, useScrub } from "../lib/scroll.js";

const MOMENTS = [
  { id: "dawn", text: "Where your day begins.", alt: "Early sun on the open garage, a bicycle waiting on the drive" },
  { id: "noon", text: "Where you leave.", alt: "The same house in daylight with the garage closed" },
  { id: "dusk", text: "Where you arrive.", alt: "Dusk, with the garage door rising and warm light on the wet drive" },
  { id: "night", text: "Where your day ends.", alt: "Night, the garage closed and one lamp on upstairs" },
];

// Scroll position against minutes past midnight.
const CLOCK = [[0.06, 408], [0.34, 512], [0.62, 1092], [0.9, 1385]];

/* One house, one day. The clock runs as you scroll. */
export default function Day() {
  const section = useRef(null);
  const time = useRef(null);
  const half = useRef(null);

  useScrub(section, (p) => {
    const minutes = Math.round(along(CLOCK, p));
    const hour = Math.floor(minutes / 60);
    const text = `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")}`;
    if (time.current.textContent !== text) time.current.textContent = text;
    const meridiem = hour < 12 ? "AM" : "PM";
    if (half.current.textContent !== meridiem) half.current.textContent = meridiem;
  });

  function goTo(index) {
    const el = section.current;
    const span = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + span * CLOCK[index][0] });
  }

  return (
    <section className="day" id="day" data-tone="dark" ref={section}>
      <div className="day-stage">
        {MOMENTS.map(({ id, alt }, i) => (
          <picture key={id} className="day-view" style={{ "--i": i }}>
            <source
              media="(max-aspect-ratio: 4/5)"
              srcSet={`/media/day-${id}-tall.avif`}
            />
            <img src={`/media/day-${id}.avif`} alt={alt} loading="lazy" />
          </picture>
        ))}
        <div className="day-shade" aria-hidden="true" />

        <div className="day-words">
          {MOMENTS.map(({ id, text }, i) => (
            <h2 key={id} style={{ "--i": i }}>
              {text}
            </h2>
          ))}
        </div>

        <div className="day-arc" aria-hidden="true">
          <svg viewBox="0 0 1000 120" preserveAspectRatio="none">
            <path d="M0 112 Q 500 -96 1000 112" />
          </svg>
          <div className="day-sun">
            <i />
            <p>
              <span ref={time}>6:48</span> <small ref={half}>AM</small>
            </p>
          </div>
        </div>

        <div className="day-steps">
          {["Morning", "Day", "Evening", "Night"].map((name, i) => (
            <button key={name} type="button" style={{ "--i": i }} onClick={() => goTo(i)}>
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

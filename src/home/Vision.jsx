import { useEffect, useRef, useState } from "react";
import { vision } from "../content.js";
import { STILL, matches } from "../lib/scroll.js";

const [EFFORTLESS, REAL, CONNECT] = vision.principles;
// Positions in the picture, in percent.
const ROOMS = [
  { name: "Garage", x: 59.1, y: 40.4 },
  { name: "Entry", x: 40.7, y: 46.9 },
  { name: "Living room", x: 30.8, y: 57.8 },
  { name: "Outside", x: 83.3, y: 72.2 },
];

/* The house from above. Each room that connects lights up. */
function Rooms() {
  const root = useRef(null);
  const timers = useRef([]);
  const [lit, setLit] = useState(0);

  useEffect(() => {
    const pending = timers.current;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (matches(STILL)) return setLit(ROOMS.length);
        ROOMS.forEach((_, i) => pending.push(setTimeout(() => setLit(i + 1), 500 + i * 1100)));
      },
      { threshold: 0.45 }
    );
    seen.observe(root.current);
    return () => {
      seen.disconnect();
      pending.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="rooms" ref={root}>
      <div className="rooms-view">
        {[0, 1, 2, 3, 4].map((n) => (
          <img
            key={n}
            src={`/media/plan-${n}.avif`}
            alt={n ? "" : "The house seen from above with its rooms open to view"}
            className={n <= lit ? "is-on" : ""}
            loading="lazy"
          />
        ))}
        <svg className="rooms-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {ROOMS.slice(1).map((room, i) => (
            <path
              key={room.name}
              className={lit >= i + 2 ? "is-on" : ""}
              d={`M${ROOMS[0].x} ${ROOMS[0].y} Q ${(ROOMS[0].x + room.x) / 2} ${Math.min(ROOMS[0].y, room.y) - 14} ${room.x} ${room.y}`}
            />
          ))}
        </svg>
        {ROOMS.map((room, i) => (
          <span
            key={room.name}
            className={`rooms-dot ${lit > i ? "is-on" : ""}`}
            style={{ left: `${room.x}%`, top: `${room.y}%` }}
            aria-hidden="true"
          />
        ))}
      </div>

      <div className="rooms-copy">
        <h3>{CONNECT.title}</h3>
        <p>{CONNECT.text}</p>
        <div className="rooms-keys" role="group" aria-label="Light the rooms">
          {ROOMS.map((room, i) => (
            <button
              key={room.name}
              type="button"
              aria-pressed={lit > i}
              onClick={() => {
                timers.current.forEach(clearTimeout);
                setLit(lit === i + 1 ? i : i + 1);
              }}
            >
              {room.name}
            </button>
          ))}
        </div>
        <small>An illustration of the vision, not a product available today.</small>
      </div>
    </div>
  );
}

function Panel({ principle, image, alt, className }) {
  return (
    <article className={`panel ${className}`}>
      <img src={image} alt={alt} loading="lazy" />
      <div className="panel-copy">
        <h3>{principle.title}</h3>
        <p>{principle.text}</p>
      </div>
    </article>
  );
}

export default function Vision() {
  return (
    <section className="vision" id="vision" data-tone="dark">
      <div className="vision-head">
        <h2>
          {vision.title.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h2>
        <p className="lead">{vision.text}</p>
      </div>

      <div className="vision-panels">
        <Panel
          principle={EFFORTLESS}
          image="/media/threshold.avif"
          alt="Warm light escaping beneath the garage door onto wet concrete"
          className="panel-wide"
        />
        <Panel
          principle={REAL}
          image="/media/real-life.avif"
          alt="Hats, boots, a surfboard and a bicycle in the garage"
          className="panel-narrow"
        />
        <Rooms />
      </div>
    </section>
  );
}

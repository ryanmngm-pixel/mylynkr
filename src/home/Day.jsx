/* One day at home, as four tiles: the sun crosses the sky, the door keeps up. */
const MOMENTS = [
  { id: "dawn", time: "6:48", half: "AM", sky: 0.08, title: "Where your day begins.", door: "Opening", on: true },
  { id: "morning", time: "8:32", half: "AM", sky: 0.3, title: "Where you leave.", door: "Closed behind you" },
  { id: "dusk", time: "6:12", half: "PM", sky: 0.93, title: "Where you arrive.", door: "Opening", on: true },
  { id: "night", time: "11:05", half: "PM", sky: 0.42, title: "Where your day ends.", door: "Closed", moon: true },
];

const ARC = "M 8 48 A 42 38 0 0 1 92 48";

/* The sun's path from horizon to horizon, and where it is now. */
function Sky({ id, sky, moon }) {
  const x = 50 - 42 * Math.cos(sky * Math.PI);
  const y = 48 - 38 * Math.sin(sky * Math.PI);
  return (
    <svg className="moment-sky" viewBox="0 0 100 56" aria-hidden="true">
      <defs>
        <radialGradient id={`glow-${id}`}>
          <stop offset="0" />
          <stop offset="1" />
        </radialGradient>
      </defs>
      <line className="sky-horizon" x1="0" x2="100" y1="48" y2="48" />
      <path className="sky-path" d={ARC} />
      {!moon && <path className="sky-done" d={ARC} pathLength="1" strokeDasharray={`${sky} 1`} />}
      <circle cx={x} cy={y} r="11" fill={`url(#glow-${id})`} />
      <circle className="sky-body" cx={x} cy={y} r={moon ? 2.4 : 2.8} />
    </svg>
  );
}

export default function Day() {
  return (
    <section className="section day" id="day" data-tone="light">
      <div className="section-inner">
        <header className="section-head section-head-split">
          <h2>
            Every coming.
            <br />
            Every going.
          </h2>
          <p className="lead">The garage is where your day begins and ends. Here's how we picture a day with MyLynkr in it.</p>
        </header>

        <ol className="day-grid">
          {MOMENTS.map(({ id, time, half, sky, title, door, on, moon }) => (
            <li key={id} className={`moment moment-${id}`}>
              <p className="moment-time">
                {time}
                <small>{half}</small>
              </p>
              <Sky id={id} sky={sky} moon={moon} />
              <div className="moment-card glass">
                <h3>{title}</h3>
                <span className="moment-door" data-on={on || undefined}>
                  <i /> {door}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

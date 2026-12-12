/* One day at home, as four tiles: the light changes, the door keeps up. */
const MOMENTS = [
  { id: "dawn", time: "6:48", half: "AM", title: "Where your day begins.", door: "Opening" },
  { id: "noon", time: "8:32", half: "AM", title: "Where you leave.", door: "Closed behind you" },
  { id: "dusk", time: "6:12", half: "PM", title: "Where you arrive.", door: "Opening" },
  { id: "night", time: "11:05", half: "PM", title: "Where your day ends.", door: "Closed" },
];

export default function Day() {
  return (
    <section className="section day" id="day" data-tone="light">
      <div className="section-inner">
        <header className="section-head section-head-split">
          <div>
            <p className="chip">A day at home</p>
            <h2>
              Every coming.
              <br />
              Every going.
            </h2>
          </div>
          <p className="lead">The garage is where your day begins and ends. Here's how we picture a day with MyLynkr in it.</p>
        </header>

        <ol className="day-grid">
          {MOMENTS.map(({ id, time, half, title, door }) => (
            <li key={id} className={`moment moment-${id}`}>
              <div className="moment-sky" aria-hidden="true">
                <i />
              </div>
              <p className="moment-time">
                {time}
                <small>{half}</small>
              </p>
              <div className="moment-card glass">
                <h3>{title}</h3>
                <span className="moment-door">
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

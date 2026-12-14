import { drive, garage } from "../content.js";

// Where the product stands. Only what has been said publicly; nothing invented.
const STATUS = [
  ["Hardware", "In development", true],
  ["Which openers", "Not confirmed yet"],
  ["Price", "Not announced"],
  ["Release date", "Not announced"],
  ["Can I buy one?", "Not yet"],
];

export default function Features() {
  const [first, second] = drive.title.split(/(?<=\.)\s/);

  return (
    <>
      <section id="day" className="how band" aria-labelledby="how-title">
        <div className="wrap">
          <h2 id="how-title" className="display">{first}<br />{second}</h2>
          <ol className="steps">
            {drive.steps.map(({ title, text }, i) => (
              <li key={title} className="step">
                <span className="step-num" aria-hidden="true">{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="module band" aria-labelledby="module-title">
        <div className="module-grid wrap">
          <div className="module-copy">
            <h2 id="module-title" className="display">{garage.title}</h2>
            {garage.text.map((paragraph) => <p key={paragraph} className="lead">{paragraph}</p>)}
          </div>
          <div className="spec frost">
            <h3>Where it stands</h3>
            <dl>
              {STATUS.map(([term, value, live]) => (
                <div key={term} className="spec-row">
                  <dt>{term}</dt>
                  <dd>{live && <i className="live" aria-hidden="true" />}{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}

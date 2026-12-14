import { vision } from "../content.js";

const AFTER = "What comes after the garage?";
const NEXT = ["Door locks", "Household access", "Cameras"];

export default function Vision() {
  const after = vision.principles.find(({ title }) => title === AFTER);
  const questions = vision.principles.filter((item) => item !== after);

  return (
    <>
      <section className="vision band" id="vision" aria-labelledby="vision-title">
        <div className="vision-grid wrap">
          <div className="vision-head">
            <h2 id="vision-title" className="display">{vision.title[0]}<br />{vision.title[1]}</h2>
            <p className="lead">{vision.text}</p>
          </div>
          <div className="faq">
            {questions.map(({ title, text }) => (
              <details key={title} className="faq-item frost">
                <summary>
                  {title}
                  <span className="faq-icon" aria-hidden="true" />
                </summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {after && (
        <section className="beyond band" aria-labelledby="beyond-title">
          <div className="wrap">
            <div className="beyond-head">
              <h2 id="beyond-title" className="display">{after.title}</h2>
              <p className="lead">{after.text}</p>
            </div>
            <ul className="shelf">
              {NEXT.map((name) => (
                <li key={name} className="frost">
                  <strong>{name}</strong>
                  <span>Exploring</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

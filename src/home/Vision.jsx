import { Camera, Fingerprint, Lock } from "lucide-react";
import { vision } from "../content.js";

const NEXT = [
  { icon: Lock, name: "Locks" },
  { icon: Fingerprint, name: "Access" },
  { icon: Camera, name: "Cameras" },
];

/* What we believe, and where it goes after the garage. */
export default function Vision() {
  return (
    <section className="section vision" id="vision" data-tone="light">
      <div className="section-inner">
        <header className="section-head">
          <p className="chip">Our vision</p>
          <h2>
            {vision.title[0]}
            <br />
            <span className="grad-text">{vision.title[1]}</span>
          </h2>
          <p className="lead">{vision.text}</p>
        </header>

        <div className="vision-grid">
          {vision.principles.map(({ title, text }, i) => (
            <article key={title} className="principle clay">
              <span className="principle-n">0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}

          <article className="beyond glass">
            <div className="glow" aria-hidden="true">
              <i />
              <i />
            </div>
            <div>
              <p className="chip">Future vision · Not products yet</p>
              <h3>The garage is only the beginning.</h3>
            </div>
            <ul>
              {NEXT.map(({ icon: Icon, name }) => (
                <li key={name} className="clay">
                  <Icon size={22} strokeWidth={2} aria-hidden="true" />
                  {name}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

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
        <header className="section-head section-head-split">
          <h2>
            {vision.title[0]}
            <br />
            {vision.title[1]}
          </h2>
          <p className="lead">{vision.text}</p>
        </header>

        <div className="vision-grid">
          {vision.principles.map(({ title, text }) => (
            <article key={title} className="principle clay">
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}

          <article className="beyond night">
            <div className="beyond-copy">
              <h3>The garage is only the beginning.</h3>
              <p>Ideas for later, not products yet.</p>
            </div>
            <ul>
              {NEXT.map(({ icon: Icon, name }) => (
                <li key={name}>
                  <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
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

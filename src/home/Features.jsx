import { Car, DoorOpen, KeyRound, Route, ShieldCheck } from "lucide-react";
import { garage } from "../content.js";

const GOALS = [
  { icon: Car, title: "Ready as you arrive", text: "The door should already be opening as you pull in." },
  { icon: DoorOpen, title: "Closed behind you", text: "Leave without wondering whether you closed it." },
  { icon: Route, title: "Fits your routine", text: "Built around the way you already come and go." },
  { icon: ShieldCheck, title: "Private by design", text: "We're designing it so your comings and goings stay yours." },
];

const LOG = [
  ["Closed", "7:42 AM"],
  ["Opened", "7:38 AM"],
  ["Closed", "Yesterday, 6:21 PM"],
];

/* The first product, as a set of design goals around a glass app. */
export default function Features() {
  return (
    <section className="section features" id="garage" data-tone="light">
      <div className="section-inner">
        <header className="section-head">
          <p className="chip">The first product · Design goals</p>
          <h2>
            One module.
            <br />
            <span className="grad-text">The whole garage.</span>
          </h2>
          <p className="lead">{garage.text[0]}</p>
        </header>

        <div className="features-grid">
          <div className="feature-app glass" aria-label="An illustration of the MyLynkr app">
            <div className="app-top">
              <span className="app-icon">
                <KeyRound size={18} strokeWidth={2.2} />
              </span>
              <div>
                <strong>Garage</strong>
                <span>Home</span>
              </div>
              <span className="app-tag">Concept</span>
            </div>
            <p className="app-state">Closed</p>
            <div className="app-door" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <i key={i} />
              ))}
            </div>
            <ol className="app-log">
              {LOG.map(([what, when]) => (
                <li key={when} className="neo-in">
                  <span>{what}</span>
                  <time>{when}</time>
                </li>
              ))}
            </ol>
          </div>

          {GOALS.map(({ icon: Icon, title, text }, i) => (
            <article key={title} className="feature clay" style={{ "--i": i }}>
              <span className="feature-icon" aria-hidden="true">
                <Icon size={26} strokeWidth={2} />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}

          <p className="feature-note">{garage.status}. Features describe what we're designing toward, not a finished product.</p>
        </div>
      </div>
    </section>
  );
}

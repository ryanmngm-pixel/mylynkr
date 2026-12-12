import { Car, DoorOpen, Route, ShieldCheck } from "lucide-react";
import Mark from "../components/Mark.jsx";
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
        <header className="section-head section-head-split">
          <h2>
            One module.
            <br />
            The whole garage.
          </h2>
          <p className="lead">{garage.text[0]}</p>
        </header>

        <div className="features-grid">
          <div className="feature-app" aria-label="An illustration of the MyLynkr app">
            <div className="app-screen glass">
              <div className="app-top">
                <span className="app-icon">
                  <Mark />
                </span>
                <div>
                  <strong>Garage</strong>
                  <span>Home</span>
                </div>
                <span className="app-tag">Concept</span>
              </div>

              <div>
                <p className="app-state">Closed</p>
                <p className="app-sub">Closed behind you at 7:42 AM</p>
              </div>

              <div className="app-door" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <i key={i} />
                ))}
              </div>

              <ol className="app-log">
                {LOG.map(([what, when]) => (
                  <li key={when}>
                    <span>{what}</span>
                    <time>{when}</time>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {GOALS.map(({ icon: Icon, title, text }) => (
            <article key={title} className="feature clay">
              <span className="feature-icon neo-in" aria-hidden="true">
                <Icon size={22} strokeWidth={1.6} />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}

          <p className="feature-note">
            {garage.status}. These are the goals we're designing toward, not features of a finished product.
          </p>
        </div>
      </div>
    </section>
  );
}

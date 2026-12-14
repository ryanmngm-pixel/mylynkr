import { hero } from "../content.js";
import HeroLogo from "./HeroLogo.jsx";
import "./hero.css";

export default function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <HeroLogo />
      <div className="hero-copy wrap">
        <div className="hero-head">
          <p className="hero-status"><i className="live" aria-hidden="true" />The Garage Module is in development</p>
          <h1 id="hero-title" className="hero-title">{hero.title[0]}<br />{hero.title[1]}</h1>
        </div>
        <div className="hero-side">
          <p className="lead">{hero.text}</p>
          <div className="hero-actions">
            <a className="btn btn-ink" href="#early-access">Join the waitlist</a>
            <a className="btn btn-frost" href="#day">How it works</a>
          </div>
        </div>
      </div>
    </section>
  );
}

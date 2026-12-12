import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { hero } from "../content.js";
import "./hero.css";

function Module({ view, alt, eager }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`/media/home/module-${view}.avif`} />
      <img
        src={`/media/home/module-${view}.webp`}
        alt={alt}
        width={view === "hero" ? 1227 : 864}
        height={view === "hero" ? 809 : 856}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
      />
    </picture>
  );
}

/* A concept switch: it moves the little door on screen, nothing else. */
function Door() {
  const [open, setOpen] = useState(false);
  return (
    <div className="tile tile-door glass" data-open={open || undefined}>
      <div className="door-top">
        <span className="tile-label">Garage door</span>
        <span className="tile-note">Concept</span>
      </div>
      <div className="door-view" aria-hidden="true">
        <div className="door-bay">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="door-slat" style={{ "--i": i }} />
          ))}
        </div>
      </div>
      <div className="door-bottom">
        <strong aria-live="polite">{open ? "Open" : "Closed"}</strong>
        <button
          type="button"
          className="switch"
          aria-pressed={open}
          aria-label={open ? "Close the garage door" : "Open the garage door"}
          onClick={() => setOpen(!open)}
        >
          <span />
        </button>
      </div>
    </div>
  );
}

/* The top of the home page: giant type over a bento of glass and soft solids. */
export default function Hero() {
  return (
    <section className="hero" id="top" data-tone="light">
      <div className="hero-glow" aria-hidden="true">
        <i />
        <i />
      </div>

      <header className="hero-head">
        <p className="chip">In development</p>
        <h1 className="hero-title">
          <span>{hero.title[0]}</span>
          <span>{hero.title[1]}</span>
        </h1>
        <p className="hero-lead">{hero.text}</p>
      </header>

      <div className="bento">
        <figure className="tile tile-module clay">
          <Module
            view="hero"
            eager
            alt="The MyLynkr module: a brushed aluminium square with the MyLynkr mark etched in its top"
          />
          <figcaption>
            <span className="tile-label">The MyLynkr module</span>
            <span className="tile-note">Concept design, computer-generated.</span>
          </figcaption>
        </figure>

        <Door />

        <figure className="tile tile-top clay">
          <Module view="top" alt="The module from above, its spun aluminium top and etched mark" />
          <figcaption className="tile-label">Spun aluminium top</figcaption>
        </figure>

        <a className="tile tile-join night" href="#early-access">
          <span className="join-arrow" aria-hidden="true">
            <ArrowUpRight size={20} strokeWidth={1.75} />
          </span>
          <span>
            <span className="tile-label">Follow the build</span>
            <span className="tile-note">Join the updates list.</span>
          </span>
        </a>
      </div>
    </section>
  );
}

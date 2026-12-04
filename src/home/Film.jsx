import { useEffect, useRef, useState } from "react";
import { garage, hero } from "../content.js";
import { FrameSequence, frameUrls } from "../lib/frames.js";
import { STILL, matches, smooth, useScrub } from "../lib/scroll.js";

const TALL = "(max-aspect-ratio: 4/5)";
const CUTS = {
  wide: { dir: "/media/film/d", count: 167, digits: 3, width: 1920, height: 1080 },
  tall: { dir: "/media/film/p", count: 111, digits: 3, width: 864, height: 1536 },
};

/* The scroll film: up the drive, under the door, into the light. */
export default function Film() {
  const section = useRef(null);
  const canvas = useRef(null);
  const status = useRef(null);
  const film = useRef(null);
  const [tall, setTall] = useState(() => matches(TALL));
  const [still] = useState(
    () => matches(STILL) || Boolean(navigator.connection?.saveData)
  );
  const cut = CUTS[tall ? "tall" : "wide"];

  useEffect(() => {
    const media = window.matchMedia(TALL);
    const update = () => setTall(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (still) return;

    const abort = new AbortController();
    const context = canvas.current.getContext("2d", { alpha: false });
    const sequence = new FrameSequence(
      frameUrls(cut.dir, cut.count, cut.digits),
      () => paint(),
      // decoded frames kept around the playhead, so a quick flick still finds them
      24
    );
    let p = 0;
    let onScreen = true;
    const paint = (next = p) => {
      p = next;
      if (onScreen && sequence.draw(context, p * (cut.count - 1))) {
        canvas.current?.setAttribute("data-ready", "");
      }
    };
    film.current = paint;
    const watch = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) paint();
      else sequence.rest();
    });
    watch.observe(section.current);
    // The poster and the rest of the page load first.
    const start = () => sequence.load(abort.signal);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true, signal: abort.signal });

    return () => {
      watch.disconnect();
      abort.abort();
      sequence.close();
      film.current = null;
    };
  }, [cut, still]);

  useScrub(
    section,
    (p) => {
      film.current?.(p);
      const open = Math.round(smooth(0.43, 0.67, p) * 100);
      const label = open === 0 ? "Closed" : open === 100 ? "Open" : `Opening ${open}%`;
      if (status.current.textContent !== label) status.current.textContent = label;
      section.current.style.setProperty("--door", (open / 100).toFixed(2));
      section.current.dataset.tone = p > 0.955 ? "light" : "dark";
    },
    { enabled: !still, steps: cut.count - 1 }
  );

  return (
    <section
      className={`film ${still ? "film-still" : ""}`}
      id="top"
      data-tone="dark"
      ref={section}
    >
      <div className="film-stage">
        <picture>
          <source media={TALL} srcSet="/media/hero-tall.avif" />
          <img
            className="film-poster"
            src="/media/hero-wide.avif"
            alt="A modern house at dusk with warm light in its windows and a frosted glass garage door"
            fetchPriority="high"
          />
        </picture>
        {!still && (
          <canvas
            ref={canvas}
            className="film-canvas"
            width={cut.width}
            height={cut.height}
            aria-hidden="true"
          />
        )}
        <div className="film-shade" aria-hidden="true" />

        <div className="film-title">
          <h1>
            {hero.title.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h1>
          <div className="film-intro">
            <p>{hero.text}</p>
            <div className="film-actions">
              <a className="btn btn-light" href="#early-access">
                Follow the journey
              </a>
              <a className="btn btn-glass" href="#garage">
                See the garage
              </a>
            </div>
          </div>
        </div>

        {!still && (
          <>
            <p className="film-beat film-beat-door">
              The garage is more than a door.
            </p>
            <p className="film-beat film-beat-home">{garage.title}</p>

            <div className="film-status" aria-hidden="true">
              <span>Garage door</span>
              <strong ref={status}>Closed</strong>
              <i />
            </div>

            <div className="film-lights" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <i key={i} style={{ "--i": i }} />
              ))}
            </div>
            <span className="film-cue" aria-hidden="true">
              Scroll to come home
            </span>
            <div className="film-light" aria-hidden="true" />
          </>
        )}
      </div>
    </section>
  );
}

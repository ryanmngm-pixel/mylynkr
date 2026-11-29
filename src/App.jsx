import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { LatestNews } from "./components/Newsroom.jsx";
import Site, { DoorPanels } from "./components/Site.jsx";
import { garage, hero, signup, vision } from "./content.js";

function Lines({ of }) {
  return of.map((line) => <span key={line}>{line}</span>);
}

/* The hero is a garage door. Scrolling, or the button, raises it. */
function DoorHero() {
  const section = useRef(null);
  const [open, setOpen] = useState(0); // 0 closed, 1 moving, 2 open

  useEffect(() => {
    const el = section.current;
    let frame = null;

    const update = () => {
      frame = null;
      const p = Math.min(
        1,
        Math.max(0, -el.getBoundingClientRect().top / window.innerHeight)
      );
      el.style.setProperty("--p", p.toFixed(4));
      setOpen(p < 0.02 ? 0 : p > 0.98 ? 2 : 1);
    };
    const request = () => {
      frame ??= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(frame);
    };
  }, []);

  function toggle() {
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: open === 2 ? top : top + window.innerHeight * 1.02 });
  }

  return (
    <section className="at-door" id="top" ref={section}>
      <span className="at-door-anchor" id="garage" />

      <div className="at-door-stage">
        <div className="at-bay">
          <svg
            className="at-bay-room"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="bay-wall" x2="0" y2="1">
                <stop stopColor="#ffffff" />
                <stop offset="1" stopColor="#dbe8f8" />
              </linearGradient>
              <linearGradient id="bay-left">
                <stop stopColor="#9eb8d8" />
                <stop offset="1" stopColor="#d3e2f4" />
              </linearGradient>
              <linearGradient id="bay-right" x1="1" x2="0">
                <stop stopColor="#9eb8d8" />
                <stop offset="1" stopColor="#d3e2f4" />
              </linearGradient>
              <linearGradient id="bay-ceiling" x2="0" y2="1">
                <stop stopColor="#b3c9e4" />
                <stop offset="1" stopColor="#edf4fc" />
              </linearGradient>
              <linearGradient id="bay-floor" x2="0" y2="1">
                <stop stopColor="#c3d6ec" />
                <stop offset="1" stopColor="#eef4fb" />
              </linearGradient>
            </defs>
            <path d="M0 0H100L88 12H12Z" fill="url(#bay-ceiling)" />
            <path d="M0 0L12 12V80L0 100Z" fill="url(#bay-left)" />
            <path d="M100 0L88 12V80L100 100Z" fill="url(#bay-right)" />
            <path d="M0 100L12 80H88L100 100Z" fill="url(#bay-floor)" />
            <path d="M12 12H88V80H12Z" fill="url(#bay-wall)" />
            <path d="M30 3H70L66 8.5H34Z" fill="#fff" />
          </svg>

          <div className="at-bay-copy">
            <h2>{garage.title}</h2>
            {garage.text.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <p className="at-bay-status">{garage.status}</p>
          </div>
        </div>

        <div className="at-leaf" inert={open === 2}>
          <DoorPanels />

          <div className="at-hero-copy">
            <h1>
              <Lines of={hero.title} />
            </h1>
            <p>{hero.text}</p>
            <a className="at-button at-button-light" href="#early-access">
              Follow the journey
            </a>
          </div>
        </div>

        <div className="at-opener">
          <span>
            <strong aria-live="polite">
              {["Door closed", "Door moving", "Door open"][open]}
            </strong>
            <small>Interactive concept</small>
          </span>
          <button type="button" onClick={toggle}>
            {open === 2 ? "Close" : "Open"}
          </button>
        </div>
      </div>
    </section>
  );
}

function Vision() {
  return (
    <section id="vision" className="at-vision">
      <h2>
        <Lines of={vision.title} />
      </h2>
      <p className="at-vision-lead">{vision.text}</p>

      <div className="at-principles">
        {vision.principles.map(({ title, text }) => (
          <div className="at-principle" key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function News() {
  return (
    <section id="updates" className="at-updates">
      <div className="at-updates-intro">
        <h2>Follow what comes next.</h2>
        <p>Progress, announcements, and a closer look at what we're building.</p>
        <a href="/news" className="at-inline-link">
          Visit the newsroom
        </a>
      </div>
      <LatestNews />
    </section>
  );
}

function SubscriptionSuccess({ onReset }) {
  return (
    <div className="at-subscription-success" role="status" aria-live="polite">
      <div className="at-success-visual">
        <div className="at-success-orbit at-success-orbit-one" />
        <div className="at-success-orbit at-success-orbit-two" />

        <span className="at-success-particle at-success-particle-1" />
        <span className="at-success-particle at-success-particle-2" />
        <span className="at-success-particle at-success-particle-3" />
        <span className="at-success-particle at-success-particle-4" />
        <span className="at-success-particle at-success-particle-5" />
        <span className="at-success-particle at-success-particle-6" />

        <div className="at-success-icon-shell">
          <svg
            className="at-success-check"
            viewBox="0 0 64 64"
            aria-hidden="true"
          >
            <path d="M16 33 L27 44 L49 20" />
          </svg>
        </div>
      </div>

      <div className="at-success-content">
        <h3>You're connected.</h3>

        <p>
          You're part of the journey now.
          We'll keep you updated as MyLynkr takes shape.
        </p>
      </div>

      <button
        className="at-success-reset"
        type="button"
        onClick={onReset}
      >
        Subscribe another email <ArrowRight size={15} />
      </button>
    </div>
  );
}

function EarlyAccess() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (status === "submitting") return;

    if (website) {
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      setStatus("error");
      setMessage("Registration is temporarily unavailable.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch(
        `${supabaseUrl.replace(/\/$/, "")}/rest/v1/waitlist`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: "return=minimal",
          },
          body: JSON.stringify({ email: normalizedEmail }),
        }
      );

      if (response.status === 409) {
        setStatus("existing");
        setMessage(
          "This email may already be subscribed. Manage your subscription through Email Preferences."
        );
        return;
      }

      if (!response.ok) {
        throw new Error(`Signup failed: ${response.status}`);
      }

      setStatus("success");
      setMessage("");
      setEmail("");
    } catch (error) {
      console.error("Waitlist submission error:", error);
      setStatus("error");
      setMessage("We couldn't submit your email. Please try again.");
    }
  }

  function resetForm() {
    setEmail("");
    setWebsite("");
    setStatus("idle");
    setMessage("");
  }

  return (
    <section id="early-access" className="at-signup">
      {status === "success" ? (
        <SubscriptionSuccess onReset={resetForm} />
      ) : (
        <>
          <h2>
            <Lines of={signup.title} />
          </h2>
          <p className="at-signup-text">{signup.text}</p>

          <div className="at-signup-panel">
              {status === "existing" ? (
                <div className="at-signup-complete" role="status">
                  <CheckCircle2 size={28} />
                  <p>{message}</p>

                  <a href="/email-preferences">
                    Manage email preferences
                  </a>

                  <button type="button" onClick={resetForm}>
                    Use another email
                  </button>
                </div>
              ) : (
                <form
                  className="at-signup-form"
                  onSubmit={handleSubmit}
                >
                  <label className="at-sr-only" htmlFor="at-email">
                    Email address
                  </label>

                  <input
                    id="at-email"
                    type="email"
                    name="email"
                    placeholder="Your email address"
                    autoComplete="email"
                    maxLength={254}
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={status === "submitting"}
                  />

                  <input
                    type="text"
                    name="website"
                    className="at-honeypot"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                  />

                  <button
                    type="submit"
                    disabled={status === "submitting"}
                  >
                    {status === "submitting"
                      ? "Joining..."
                      : "Join the journey"}
                  </button>
                </form>
              )}

              {status === "error" && (
                <p className="at-form-error" role="alert">
                  {message}
                </p>
              )}

              <p className="at-signup-disclaimer">
                By joining, you agree to receive MyLynkr
                development and launch updates.{" "}
                <a href="/privacy">Privacy Policy</a>
                {" · "}
                <a href="/terms">Terms of Use</a>
              </p>
          </div>
        </>
      )}
    </section>
  );
}

export default function App() {
  return (
    <Site>
      <DoorHero />
      <Vision />
      <div className="at-night">
        <News />
        <EarlyAccess />
      </div>
    </Site>
  );
}

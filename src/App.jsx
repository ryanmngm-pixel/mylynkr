
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Layers3,
  LockKeyhole,
  Menu,
  ShieldCheck,
  Sparkles,
  Wifi,
  X,
} from "lucide-react";

import { LatestNews } from "./components/Newsroom.jsx";
import "./App.css";
import "./components/Newsroom.css";

const LOGO = "/images/mylynkr-logo.png";

function Brand() {
  return (
    <a className="at-brand" href="/#top" aria-label="MyLynkr home">
      <img src={LOGO} alt="" />
      <span>mylynkr</span>
    </a>
  );
}

function Header() {
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let frame = null;

    const update = () => {
      if (frame !== null) return;

      frame = requestAnimationFrame(() => {
        setCompact(window.scrollY > 75);
        frame = null;
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });

    return () => {
      window.removeEventListener("scroll", update);

      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <header className={`at-header ${compact ? "at-header-compact" : ""}`}>
      <div className="at-header-glass">
        <Brand />

        <nav
          id="at-primary-navigation"
          className={`at-nav ${menuOpen ? "at-nav-open" : ""}`}
          aria-label="Main navigation"
        >
          <a href="#garage" onClick={() => setMenuOpen(false)}>
            The Garage
          </a>
          <a href="#vision" onClick={() => setMenuOpen(false)}>
            Our Vision
          </a>
          <a href="/news" onClick={() => setMenuOpen(false)}>
            Newsroom
          </a>
          <a
            className="at-nav-mobile-cta"
            href="#early-access"
            onClick={() => setMenuOpen(false)}
          >
            Stay Connected
          </a>
        </nav>

        <a className="at-header-cta" href="#early-access">
          Stay Connected
          <ArrowUpRight size={16} />
        </a>

        <button
          className="at-menu-button"
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="at-primary-navigation"
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  );
}

function GlassSection({ id, className = "", children }) {
  return (
    <section id={id} className={`at-section ${className}`}>
      <div className="at-section-foundation">
        <div className="at-foundation-shine" aria-hidden="true" />
        {children}
      </div>
    </section>
  );
}

function GlassLayer({ className = "", children }) {
  return <div className={`at-glass-layer ${className}`}>{children}</div>;
}

function ConnectedLiving() {
  return (
    <div className="at-hero-art" aria-label="MyLynkr connected living concept">
      <div className="at-art-aura" aria-hidden="true" />

      <div className="at-art-stack">
        <div className="at-art-sheet at-art-sheet-back" />
        <div className="at-art-sheet at-art-sheet-middle" />

        <div className="at-art-main">
          <div className="at-art-main-top">
            <span>MYLYNKR / 001</span>
            <Layers3 size={17} />
          </div>

          <div className="at-art-center">
            <div className="at-art-logo-shell">
              <img src={LOGO} alt="" />
            </div>

            <span className="at-art-wordmark">MYLYNKR</span>
            <strong>Connected living.</strong>
            <p>Designed to fit your world.</p>
          </div>

          <div className="at-art-main-bottom">
            <span>DESIGNED FOR WHAT'S NEXT</span>
            <span className="at-live-dot" />
          </div>
        </div>
      </div>

      <div className="at-art-float at-art-float-top">
        <Sparkles size={16} />
        <span>Thoughtfully connected</span>
      </div>

      <div className="at-art-float at-art-float-bottom">
        <ShieldCheck size={16} />
        <span>Built around everyday life</span>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <GlassSection id="top" className="at-hero">
      <div className="at-hero-layout">
        <div className="at-hero-copy">
          <GlassLayer className="at-kicker-layer">
            <span className="at-live-dot" />
            THE FUTURE IS TAKING SHAPE
          </GlassLayer>

          <GlassLayer className="at-hero-title-layer">
            <h1>
              YOUR WORLD.
              <span>CONNECTED.</span>
            </h1>
          </GlassLayer>

          <GlassLayer className="at-hero-description-layer">
            <p>
              We're building a more intuitive way to connect with the
              spaces around you. Starting where every journey begins.
            </p>
          </GlassLayer>

          <div className="at-hero-actions">
            <a className="at-button at-button-light" href="#early-access">
              Follow the Journey <ArrowUpRight size={18} />
            </a>

            <a className="at-button at-button-glass" href="#garage">
              Explore MyLynkr <ArrowRight size={18} />
            </a>
          </div>
        </div>

        <ConnectedLiving />
      </div>

      <GlassLayer className="at-hero-bottom">
        <span>THE NEXT CHAPTER OF CONNECTED LIVING</span>
        <a href="#garage">
          DISCOVER MORE <ChevronDown size={15} />
        </a>
      </GlassLayer>
    </GlassSection>
  );
}

/* =========================================
   NEW INTERACTIVE GARAGE CONCEPT
========================================= */

function GarageExperience() {
  const [open, setOpen] = useState(false);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (!moving) return;

    const timeout = setTimeout(() => {
      setMoving(false);
    }, 1800);

    return () => clearTimeout(timeout);
  }, [moving, open]);

  function toggleGarage() {
    if (moving) return;

    setOpen((previous) => !previous);
    setMoving(true);
  }

  const statusText = moving
    ? open
      ? "Opening..."
      : "Closing..."
    : open
      ? "Open"
      : "Closed";

  return (
    <div className="at-garage-experience">
      <div className="at-garage-experience-glow" aria-hidden="true" />

      <div className="at-garage-concept-card">
        <div className="at-garage-concept-header">
          <div className="at-garage-concept-brand">
            <span className="at-garage-device-icon">
              <img src={LOGO} alt="" />
            </span>

            <div>
              <strong>MyLynkr Garage</strong>
              <span>INTERACTIVE CONCEPT</span>
            </div>
          </div>

          <span className="at-garage-concept-wifi" aria-label="Simulated connection">
            <Wifi size={16} />
          </span>
        </div>

        <div className="at-garage-scene">
          <div className="at-scene-halo" aria-hidden="true" />

          <div className="at-scene-building">
            <div className="at-scene-building-top" />

            <div className="at-scene-opening">
              <div className="at-scene-interior">
                <div className="at-scene-back-wall" />
                <div className="at-scene-interior-light" />

                <div className="at-scene-car">
                  <div className="at-scene-car-roof" />
                  <div className="at-scene-car-body">
                    <span className="at-car-light at-car-light-left" />
                    <span className="at-car-light at-car-light-right" />
                  </div>
                  <div className="at-scene-car-wheels" />
                </div>
              </div>

              <div className={`at-scene-door ${open ? "at-scene-door-open" : ""}`}>
                {Array.from({ length: 6 }, (_, index) => (
                  <div className="at-scene-door-panel" key={index}>
                    <span />
                  </div>
                ))}
              </div>

              <div className="at-scene-opening-frame" />
            </div>

            <div className="at-scene-side-light at-scene-side-light-left" />
            <div className="at-scene-side-light at-scene-side-light-right" />
          </div>

          <div className="at-scene-driveway" />
          <div className="at-scene-ground-glow" />
        </div>

        <div className="at-garage-control">
          <div className="at-garage-control-info">
            <span className="at-garage-control-label">GARAGE DOOR</span>

            <div className="at-garage-status">
              <span
                className={`at-garage-status-indicator ${
                  open ? "at-garage-status-open" : ""
                }`}
              />
              <strong aria-live="polite">{statusText}</strong>
            </div>

            <span className="at-garage-control-caption">
              Simulated device status
            </span>
          </div>

          <button
            type="button"
            className={`at-garage-toggle ${open ? "at-garage-toggle-active" : ""}`}
            onClick={toggleGarage}
            disabled={moving}
            aria-label={open ? "Close simulated garage door" : "Open simulated garage door"}
          >
            {moving ? (
              <span className="at-garage-button-loader" />
            ) : open ? (
              <LockKeyhole size={18} />
            ) : (
              <ArrowUpRight size={19} />
            )}

            <span>{moving ? "Moving" : open ? "Close" : "Open"}</span>
          </button>
        </div>

        <div className="at-garage-concept-footer">
          <span>DESIGNED AROUND YOUR ROUTINE</span>
          <span>001 / GARAGE</span>
        </div>
      </div>

      <div className="at-garage-floating-label">
        <Sparkles size={15} />
        <span>One simple interaction.</span>
      </div>
    </div>
  );
}

function Garage() {
  return (
    <GlassSection id="garage" className="at-garage">
      <GlassLayer className="at-section-label">
        <span>01</span>
        <span>OUR FIRST STEP</span>
      </GlassLayer>

      <div className="at-garage-layout">
        <div className="at-section-copy">
          <GlassLayer className="at-small-label">
            INTRODUCING THE IDEA
          </GlassLayer>

          <GlassLayer className="at-heading-layer">
            <h2>
              It starts
              <br />
              at home.
            </h2>
          </GlassLayer>

          <GlassLayer className="at-copy-layer">
            <p>
              The garage is more than a door. It's where you arrive,
              where you leave, and where your day begins and ends.
            </p>

            <p>
              We're developing a smarter garage experience that
              connects naturally with your routine.
            </p>
          </GlassLayer>

          <GlassLayer className="at-development-tag">
            <span className="at-live-dot" />
            IN DEVELOPMENT
          </GlassLayer>
        </div>

        <GarageExperience />
      </div>
    </GlassSection>
  );
}

const principles = [
  {
    number: "01",
    icon: Sparkles,
    title: "Effortless by design.",
    description:
      "Technology should simplify your routine, not create another one.",
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "Built for real life.",
    description:
      "Thoughtful experiences that prioritize reliability, clarity, and trust.",
  },
  {
    number: "03",
    icon: Layers3,
    title: "Made to connect.",
    description:
      "Starting with one everyday space, with a vision that extends beyond it.",
  },
];

function Vision() {
  return (
    <GlassSection id="vision" className="at-vision">
      <GlassLayer className="at-section-label">
        <span>02</span>
        <span>THE BIGGER PICTURE</span>
      </GlassLayer>

      <GlassLayer className="at-vision-heading">
        <span className="at-eyebrow">OUR PHILOSOPHY</span>

        <h2>
          Less complexity.
          <br />
          <em>More possibility.</em>
        </h2>

        <p>
          The best technology doesn't demand your attention.
          It fits naturally into your life.
        </p>
      </GlassLayer>

      <div className="at-principles">
        {principles.map((principle) => {
          const Icon = principle.icon;

          return (
            <GlassLayer
              className="at-principle at-interactive-layer"
              key={principle.number}
            >
              <div className="at-principle-top">
                <span>{principle.number} /</span>
                <Icon size={23} strokeWidth={1.5} />
              </div>

              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </GlassLayer>
          );
        })}
      </div>
    </GlassSection>
  );
}

function News() {
  return (
    <GlassSection id="updates" className="at-updates">
      <GlassLayer className="at-section-label">
        <span>03</span>
        <span>FROM MYLYNKR</span>
      </GlassLayer>

      <div className="at-updates-layout">
        <GlassLayer className="at-updates-intro">
          <span className="at-eyebrow">THE JOURNEY, DOCUMENTED</span>

          <h2>
            Follow what
            <br />
            comes next.
          </h2>

          <p>
            Progress, announcements, and a closer look at
            what we're building.
          </p>

          <a href="/news" className="at-inline-link">
            Visit the Newsroom <ArrowUpRight size={17} />
          </a>
        </GlassLayer>

        <GlassLayer className="at-news-container">
          <LatestNews />
        </GlassLayer>
      </div>
    </GlassSection>
  );
}

/* =========================================
   ANIMATED SUBSCRIPTION SUCCESS
========================================= */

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
        <span className="at-success-eyebrow">
          WELCOME TO MYLYNKR
        </span>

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
    <GlassSection id="early-access" className="at-signup">
      <GlassLayer className="at-section-label">
        <span>04</span>
        <span>BE PART OF THE BEGINNING</span>
      </GlassLayer>

      <div className="at-signup-stack">
        {status === "success" ? (
          <GlassLayer className="at-signup-success-layer">
            <SubscriptionSuccess onReset={resetForm} />
          </GlassLayer>
        ) : (
          <>
            <GlassLayer className="at-signup-eyebrow">
              <span className="at-live-dot" />
              THE FUTURE IS IN DEVELOPMENT
            </GlassLayer>

            <GlassLayer className="at-signup-title">
              <h2>
                Be here
                <br />
                <em>from the beginning.</em>
              </h2>
            </GlassLayer>

            <GlassLayer className="at-signup-description">
              <p>
                We're just getting started. Join our updates to
                follow MyLynkr's progress, announcements, and
                future early-access opportunities.
              </p>
            </GlassLayer>

            <GlassLayer className="at-signup-form-layer">
              {status === "existing" ? (
                <div className="at-signup-complete" role="status">
                  <CheckCircle2 size={28} />
                  <p>{message}</p>

                  <a href="/email-preferences">
                    Manage Email Preferences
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
                      : "Join the Journey"}
                    <ArrowUpRight size={18} />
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
            </GlassLayer>
          </>
        )}
      </div>
    </GlassSection>
  );
}

function Footer() {
  return (
    <footer className="at-footer">
      <div className="at-footer-glass">
        <div className="at-footer-top">
          <div>
            <Brand />
            <p>Connecting what matters.</p>
          </div>

          <a href="mailto:hello@mylynkr.com">
            Get in Touch <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="at-footer-bottom">
          <span>
            © {new Date().getFullYear()} MyLynkr.
            All rights reserved.
          </span>

          <nav aria-label="Footer navigation">
            <a href="/news">Newsroom</a>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/email-preferences">Email Preferences</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    const elements = document.querySelectorAll(".at-section");

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      elements.forEach((element) => element.classList.add("at-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("at-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="at-site">
      <div className="at-background-glow" aria-hidden="true" />

      <Header />

      <main>
        <Hero />
        <Garage />
        <Vision />
        <News />
        <EarlyAccess />
      </main>

      <Footer />
    </div>
  );
}

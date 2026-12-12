import { useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import Mark from "./Mark.jsx";
import "../App.css";

const LINKS = [
  ["/#garage", "The garage"],
  ["/#day", "Your day"],
  ["/#vision", "Vision"],
  ["/news", "Newsroom"],
];

function Brand() {
  return (
    <a className="brand" href="/#top" aria-label="MyLynkr home">
      <Mark />
      <span>mylynkr</span>
    </a>
  );
}

function Header() {
  const bar = useRef(null);
  const menu = useRef(null);

  // Takes its colour from whatever section is behind it, and steps aside on the way down.
  useEffect(() => {
    const el = bar.current;
    let frame = 0;
    let last = window.scrollY;

    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const under = document
        .elementsFromPoint(window.innerWidth / 2, 34)
        .find((node) => !el.contains(node));
      el.dataset.tone = under?.closest("[data-tone]")?.dataset.tone ?? "dark";
      el.toggleAttribute("data-scrolled", y > 24);
      if (Math.abs(y - last) < 6) return;
      el.toggleAttribute("data-away", y > last && y > 300);
      last = y;
    };
    const ask = () => {
      frame ||= requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <header className="site-header" ref={bar} data-tone="dark">
      <Brand />

      <nav className="site-nav" aria-label="Main navigation">
        {LINKS.map(([href, name]) => (
          <a key={href} href={href}>
            {name}
          </a>
        ))}
      </nav>

      <a className="btn btn-small btn-ink" href="/#early-access">
        Join updates
      </a>

      <button
        className="menu-open"
        type="button"
        aria-label="Open navigation"
        aria-haspopup="dialog"
        onClick={() => menu.current.showModal()}
      >
        <Menu size={24} strokeWidth={1.75} />
      </button>

      <dialog
        className="menu"
        ref={menu}
        aria-label="Navigation"
        onClick={(event) => event.target.closest("a, .menu-close") && menu.current.close()}
      >
        <div className="menu-top glass">
          <Brand />
          <button className="menu-close" type="button" aria-label="Close navigation">
            <X size={24} strokeWidth={1.75} />
          </button>
        </div>
        <nav>
          {LINKS.map(([href, name]) => (
            <a key={href} href={href}>
              {name}
            </a>
          ))}
        </nav>
        <a className="btn btn-accent" href="/#early-access">
          Join updates
        </a>
      </dialog>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer" data-tone="light">
      <div className="footer-panel neo">
        <div className="footer-top">
          <div className="footer-brand">
            <Mark />
            <p>Connecting what matters.</p>
          </div>

          <nav aria-label="Explore">
            <h2>Explore</h2>
            {LINKS.map(([href, name]) => (
              <a key={href} href={href}>
                {name}
              </a>
            ))}
          </nav>

          <nav aria-label="Details">
            <h2>Details</h2>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/email-preferences">Email preferences</a>
          </nav>

          <div>
            <h2>Contact</h2>
            <a href="mailto:hello@mylynkr.com">hello@mylynkr.com</a>
          </div>
        </div>

        <div className="footer-word" aria-hidden="true">
          mylynkr
        </div>
        <p className="footer-end">
          © {new Date().getFullYear()} MyLynkr. All rights reserved. Products and
          features shown are concepts in development.
        </p>
      </div>
    </footer>
  );
}

const PRODUCT = "/media/home/module-hero.webp";

/* Giant type beside a picture: the module in soft 3D unless the page has a photo of its own. */
export function PageHead({ title, text, image, chip, children }) {
  return (
    <div className="page-head" data-tone="light">
      <div className="glow" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="page-head-copy">
        {chip && <p className="chip">{chip}</p>}
        <h1>{title}</h1>
        {text && <p className="lead">{text}</p>}
        {children}
      </div>
      <figure className="page-head-figure clay" aria-hidden={!image || undefined}>
        {image ? (
          <img src={image} alt="" fetchPriority="high" />
        ) : (
          <picture>
            <source type="image/avif" srcSet="/media/home/module-hero.avif" />
            <img src={PRODUCT} alt="" data-product="" fetchPriority="high" />
          </picture>
        )}
      </figure>
    </div>
  );
}

export default function Site({ children }) {
  // The browser looks for #section before React has rendered it.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  // Buttons and panels catch the light under the cursor.
  useEffect(() => {
    const follow = (event) => {
      const el = event.target.closest?.(".btn, .panel");
      if (!el) return;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--x", `${event.clientX - box.left}px`);
      el.style.setProperty("--y", `${event.clientY - box.top}px`);
    };
    document.addEventListener("pointermove", follow, { passive: true });
    return () => document.removeEventListener("pointermove", follow);
  }, []);

  return (
    <div className="site">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}

import { useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import Mark from "./Mark.jsx";
import "../App.css";

const LINKS = [
  ["/#garage", "The garage"],
  ["/#day", "A day at home"],
  ["/#vision", "Our vision"],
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

      <a className="btn btn-small" href="/#early-access">
        Stay connected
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
        <div className="menu-top">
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
        <a className="btn btn-light" href="/#early-access">
          Stay connected
        </a>
      </dialog>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer" data-tone="dark">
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
        © {new Date().getFullYear()} MyLynkr. All rights reserved. The house and
        app shown are illustrations of a concept in development.
      </p>
    </footer>
  );
}

export function PageHead({ title, text, image = "/media/mark.avif", children }) {
  return (
    <div className="page-head" data-tone="dark">
      <img src={image} alt="" fetchPriority="high" />
      <div className="page-head-copy">
        <h1>{title}</h1>
        {text && <p className="lead">{text}</p>}
        {children}
      </div>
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

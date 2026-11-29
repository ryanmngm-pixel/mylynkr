import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import "../App.css";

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
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="at-header">
      <div className="at-header-glass">
        <Brand />

        <nav
          id="at-primary-navigation"
          className={`at-nav ${menuOpen ? "at-nav-open" : ""}`}
          aria-label="Main navigation"
        >
          <a href="/#garage" onClick={() => setMenuOpen(false)}>
            The garage
          </a>
          <a href="/#vision" onClick={() => setMenuOpen(false)}>
            Our vision
          </a>
          <a href="/news" onClick={() => setMenuOpen(false)}>
            Newsroom
          </a>
          <a
            className="at-nav-mobile-cta"
            href="/#early-access"
            onClick={() => setMenuOpen(false)}
          >
            Stay connected
          </a>
        </nav>

        <a className="at-header-cta" href="/#early-access">
          Stay connected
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
            hello@mylynkr.com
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
            <a href="/email-preferences">Email preferences</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export function DoorPanels() {
  return (
    <div className="at-leaf-panels" aria-hidden="true">
      <i /><i /><i /><i /><i />
    </div>
  );
}

/* Inner pages open on the closed door, with light under it. */
export function PageHead({ title, text, children }) {
  return (
    <div className="at-page-head">
      <DoorPanels />
      <div className="at-page-head-copy">
        <h1>{title}</h1>
        {text && <p>{text}</p>}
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

  return (
    <div className="at-site">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}

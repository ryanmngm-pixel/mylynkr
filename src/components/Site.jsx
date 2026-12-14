import { useEffect, useRef, useState } from "react";
import { ArrowUp, Menu, X } from "lucide-react";
import Chat from "./Chat.jsx";
import Mark from "./Mark.jsx";
import Wordmark from "./Wordmark.jsx";
import "../App.css";

const LINKS = [
  ["/#day", "How it works"],
  ["/#vision", "FAQ"],
  ["/news", "Newsroom"],
];

function Brand() {
  return (
    <a className="brand" href="/#top" aria-label="MyLynkr home">
      <Mark className="brand-mark" />
      <Wordmark />
    </a>
  );
}

function Links({ current }) {
  return LINKS.map(([href, name]) => (
    <a key={href} href={href} aria-current={current === href ? "location" : undefined}>{name}</a>
  ));
}

function Header() {
  const menu = useRef(null);
  const bar = useRef(null);
  const [current, setCurrent] = useState(
    window.location.pathname.startsWith("/news") ? "/news" : ""
  );

  // A square bar across the top. Once the page moves it plays a short animation: the bar rounds into
  // a pill, then the pill cuts in two, the logo in one and the buttons in the other. Back at the top it plays in reverse.
  useEffect(() => {
    const header = bar.current;
    const [left, right] = header.querySelectorAll(".header-surface");
    const brand = header.querySelector(".header-row > .brand");
    const nav = header.querySelector(".site-nav");
    const actions = header.querySelector(".header-actions");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const buttons = () => [...actions.children].filter((el) => el.tagName !== "DIALOG"); // not the chat panel
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const mix = (from, to, t) => from + (to - from) * t;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    const scrolled = () => (window.scrollY > 40 ? 1 : 0);
    const LENGTH = 0.95; // seconds for the whole thing
    let goal = scrolled();
    let shown = goal; // 0 bar, 1 two pills
    let box;
    let frame = 0;
    let last = 0;

    function place(el, x0, x1, top, height, radius, shadow) {
      el.style.cssText = `left:${x0}px;width:${Math.max(0, x1 - x0)}px;top:${top}px;height:${height}px;border-radius:${radius};box-shadow:${shadow}`;
    }
    function draw() {
      const grow = ease(clamp(shown / 0.42)); // bar into one pill
      const split = ease(clamp((shown - 0.52) / 0.48)); // a beat, then the cut
      const { width, tall, pill, brandL, brandR, actionsL, actionsR, seam } = box;
      const height = mix(tall, pill, grow);
      const top = (tall - height) / 2;
      const outer = (height / 2) * grow;
      const inner = (height / 2) * split;
      const shadow = `inset 0 1px 0 rgba(255,255,255,.7), inset 0 -1px 0 rgba(17,26,66,${(0.08 * (1 - grow)).toFixed(3)}), 0 14px 30px -16px rgba(42,67,166,${(0.55 * split).toFixed(3)})`;
      const x0 = mix(0, brandL - 12, grow);
      const x1 = mix(width, actionsR + 12, grow);
      if (!split) {
        // Until the cut it is one surface, so no line shows where the halves would meet.
        place(left, x0, x1, top, height, `${outer}px`, shadow);
        place(right, seam, seam, top, height, "0", "none");
      } else {
        place(left, x0, mix(seam, brandR + 16, split), top, height, `${outer}px ${inner}px ${inner}px ${outer}px`, shadow);
        place(right, mix(seam, actionsL - 10, split), x1, top, height, `${inner}px ${outer}px ${outer}px ${inner}px`, shadow);
      }
      // The links live in the bar; they leave before the cut, and the menu button keeps them in reach.
      const links = 1 - clamp(grow * 1.6 - 0.5);
      nav.style.opacity = links;
      nav.style.visibility = links ? "" : "hidden";
    }
    function tick(now) {
      const step = (last ? (now - last) / 1000 : 1 / 60) / LENGTH;
      last = now;
      shown = goal > shown ? Math.min(goal, shown + step) : Math.max(goal, shown - step);
      draw();
      frame = shown === goal ? 0 : requestAnimationFrame(tick);
      if (!frame) last = 0;
    }
    function onScroll() {
      goal = scrolled();
      if (still) {
        shown = goal;
        draw();
      } else if (!frame && shown !== goal) {
        frame = requestAnimationFrame(tick);
      }
    }
    function measure() {
      const b = brand.getBoundingClientRect();
      // The actions cell is wider than its buttons; hug the buttons that are showing.
      const shown = buttons().map((el) => el.getBoundingClientRect()).filter((r) => r.width);
      const a = { left: Math.min(...shown.map((r) => r.left)), right: Math.max(...shown.map((r) => r.right)) };
      const tall = header.offsetHeight;
      box = {
        width: document.documentElement.clientWidth,
        tall,
        pill: Math.min(60, tall - 16),
        brandL: b.left,
        brandR: b.right,
        actionsL: a.left,
        actionsR: a.right,
        seam: Math.round((b.right + a.left) / 2),
      };
      draw();
    }
    measure();
    const sizer = new ResizeObserver(measure);
    [header, brand, ...buttons()].forEach((el) => sizer.observe(el));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const sections = ["top", "day", "vision", "updates", "early-access"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!sections.length) return;

    function trackSection() {
      const marker = Math.max(132, window.innerHeight * .25);
      const active = sections.findLast((section) => section.getBoundingClientRect().top <= marker);
      setCurrent(active ? "/#" + active.id : "/#top");
    }
    trackSection();
    window.addEventListener("scroll", trackSection, { passive: true });
    window.addEventListener("resize", trackSection);
    return () => {
      window.removeEventListener("scroll", trackSection);
      window.removeEventListener("resize", trackSection);
    };
  }, []);

  return (
    <header ref={bar} className="site-header">
      <div className="header-surface" aria-hidden="true" />
      <div className="header-surface" aria-hidden="true" />
      <div className="wrap header-row">
        <Brand />
        <nav className="site-nav" aria-label="Main navigation">
          <Links current={current} />
        </nav>
        <div className="header-actions">
          <Chat />
          <a className="btn header-join" href="/#early-access">
            Join waitlist
          </a>
          <button
            className="round menu-open"
            type="button"
            aria-label="Open navigation"
            aria-haspopup="dialog"
            onClick={() => menu.current.showModal()}
          >
            <Menu size={24} strokeWidth={1.7} />
          </button>
        </div>
      </div>

      <dialog
        className="menu"
        ref={menu}
        aria-label="Navigation"
        onClick={(event) => {
          if (event.target === menu.current || event.target.closest("a, button")) menu.current.close();
        }}
      >
        <div className="wrap">
          <div className="menu-top">
            <Brand />
            <button className="round menu-close" type="button" aria-label="Close navigation">
              <X size={24} strokeWidth={1.7} />
            </button>
          </div>
          <nav aria-label="Mobile navigation">
            <Links current={current} />
          </nav>
          <a className="btn btn-ink" href="/#early-access">
            Join the waitlist
          </a>
        </div>
      </dialog>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-brand">
            <Brand />
            <a href="mailto:hello@mylynkr.com">hello@mylynkr.com</a>
          </div>
          <nav aria-label="Explore">
            <h2>Explore</h2>
            <Links />
          </nav>
          <nav aria-label="Information">
            <h2>Information</h2>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Use</a>
            <a href="/email-preferences">Email preferences</a>
          </nav>
          <a href="#page-top" className="round to-top" aria-label="Back to top">
            <ArrowUp size={20} strokeWidth={1.6} />
          </a>
        </div>
        <div className="footer-word" aria-hidden="true"><Wordmark /></div>
        <div className="footer-end">
          <p>© {new Date().getFullYear()} MyLynkr. All rights reserved.</p>
          <p>Product designs and features are concepts in development.</p>
        </div>
      </div>
    </footer>
  );
}

export function PageHead({ title, text, children }) {
  useEffect(() => {
    document.title = title + " | MyLynkr";
    const meta = document.querySelector('meta[name="description"]');
    if (meta && text) meta.content = text;
  }, [title, text]);

  return (
    <header className="page-head wrap">
      <div className="page-head-copy">
        <h1>{title}</h1>
        {text && <p className="lead">{text}</p>}
        {children}
      </div>
    </header>
  );
}

export default function Site({ children }) {
  // Restore deep links after React mounts the sections.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <div id="page-top" className="site">
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}

import { useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import Site, { PageHead } from "../components/Site.jsx";
import "./LegalPages.css";

export default function LegalPage({ title, text, date, children }) {
  const body = useRef(null);
  const [parts, setParts] = useState([]);
  const [current, setCurrent] = useState("");
  const [expanded, setExpanded] = useState(false);

  // Assign stable destinations before Site restores an incoming #part-N link.
  useLayoutEffect(() => {
    const headings = [...body.current.querySelectorAll("h2")];
    headings.forEach((heading, i) => {
      heading.id = `part-${i + 1}`;
    });
    setParts(headings.map(({ id, textContent }) => ({ id, name: textContent })));

    function trackReading() {
      const marker = Math.max(150, window.innerHeight * 0.24);
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const active = atEnd
        ? headings.at(-1)
        : headings.findLast((heading) => heading.getBoundingClientRect().top <= marker);
      setCurrent(active?.id ?? headings[0]?.id);
    }

    trackReading();
    window.addEventListener("scroll", trackReading, { passive: true });
    window.addEventListener("resize", trackReading);
    return () => {
      window.removeEventListener("scroll", trackReading);
      window.removeEventListener("resize", trackReading);
    };
  }, []);

  return (
    <Site>
      <PageHead title={title} text={text}>
        <p>{date}</p>
      </PageHead>

      <div className="legal-paper wrap" data-tone="light">
        <nav className="legal-parts" aria-label="On this page">
          <p className="legal-contents-title">
            <List size={22} aria-hidden="true" /> On this page
          </p>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="legal-links"
            onClick={() => setExpanded(!expanded)}
          >
            <List size={22} aria-hidden="true" /> On this page
            <ChevronDown aria-hidden="true" size={18} />
          </button>
          <div id="legal-links">
            {parts.map(({ id, name }) => (
              <a key={id} href={`#${id}`} aria-current={id === current ? "location" : undefined}>
                {name}
              </a>
            ))}
          </div>
        </nav>
        <div ref={body}>{children}</div>
      </div>
    </Site>
  );
}

import { useEffect, useRef, useState } from "react";
import Site, { PageHead } from "../components/Site.jsx";
import "./LegalPages.css";

/* A long document with its sections listed beside it. */
export default function LegalPage({ title, text, date, children }) {
  const body = useRef(null);
  const [parts, setParts] = useState([]);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const headings = [...body.current.querySelectorAll("h2")];
    headings.forEach((heading, i) => {
      heading.id = `part-${i + 1}`;
    });
    setParts(headings.map(({ id, textContent }) => ({ id, name: textContent })));

    const reading = new IntersectionObserver(
      (entries) => {
        const top = entries.find((entry) => entry.isIntersecting);
        if (top) setCurrent(top.target.id);
      },
      { rootMargin: "-12% 0px -74% 0px" }
    );
    headings.forEach((heading) => reading.observe(heading));
    return () => reading.disconnect();
  }, []);

  return (
    <Site>
      <PageHead title={title} text={text} image="/media/threshold.avif">
        <p>{date}</p>
      </PageHead>

      <div className="legal-paper" data-tone="light">
        <nav className="legal-parts" aria-label="On this page">
          {parts.map(({ id, name }) => (
            <a key={id} href={`#${id}`} aria-current={id === current || undefined}>
              {name}
            </a>
          ))}
        </nav>
        <div ref={body}>{children}</div>
      </div>
    </Site>
  );
}

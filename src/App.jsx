import { ArrowUpRight } from "lucide-react";
import { LatestNews } from "./components/Newsroom.jsx";
import Site from "./components/Site.jsx";
import EarlyAccess from "./home/EarlyAccess.jsx";
import Features from "./home/Features.jsx";
import Hero from "./home/Hero.jsx";
import Vision from "./home/Vision.jsx";
import "./home/home.css";

function News() {
  return (
    <section id="updates" className="updates band wrap" aria-labelledby="updates-title">
      <header className="updates-head">
        <h2 id="updates-title" className="display">Newsroom</h2>
        <a href="/news" className="text-link">
          All news <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </header>
      <LatestNews />
    </section>
  );
}

export default function App() {
  return (
    <Site>
      <Hero />
      <Features />
      <Vision />
      <News />
      <EarlyAccess />
    </Site>
  );
}

import { LatestNews } from "./components/Newsroom.jsx";
import Site from "./components/Site.jsx";
import Day from "./home/Day.jsx";
import EarlyAccess from "./home/EarlyAccess.jsx";
import Features from "./home/Features.jsx";
import Hero from "./home/Hero.jsx";
import Vision from "./home/Vision.jsx";
import "./home/home.css";

function News() {
  return (
    <section id="updates" className="section updates" data-tone="light">
      <div className="section-inner">
        <header className="section-head section-head-split">
          <div>
            <p className="chip">Newsroom</p>
            <h2>Follow what comes next.</h2>
          </div>
          <a href="/news" className="btn btn-glass">
            Visit the newsroom
          </a>
        </header>
        <div className="stories">
          <LatestNews />
        </div>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <Site>
      <Hero />
      <Features />
      <Day />
      <Vision />
      <News />
      <EarlyAccess />
    </Site>
  );
}

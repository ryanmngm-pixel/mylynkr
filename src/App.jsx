import { LatestNews } from "./components/Newsroom.jsx";
import Site from "./components/Site.jsx";
import Day from "./home/Day.jsx";
import EarlyAccess from "./home/EarlyAccess.jsx";
import Film from "./home/Film.jsx";
import Garage from "./home/Garage.jsx";
import Vision from "./home/Vision.jsx";
import "./home/home.css";

function News() {
  return (
    <section id="updates" className="updates" data-tone="light">
      <div className="updates-head">
        <h2>Follow what comes next.</h2>
        <div>
          <p className="lead">
            Progress, announcements, and a closer look at what we're building.
          </p>
          <a href="/news" className="text-link">
            Visit the newsroom
          </a>
        </div>
      </div>
      <LatestNews />
    </section>
  );
}

export default function App() {
  return (
    <Site>
      <Film />
      <Garage />
      <Day />
      <Vision />
      <News />
      <EarlyAccess />
    </Site>
  );
}

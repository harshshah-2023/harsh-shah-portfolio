import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Journey from "../journey/Journey";
import Stretch from "../Components/common/Stretch";
import MahakavachCard from "../assets/Mahakavach_hero.webp";
import CitadelCard from "../assets/citadelFlow_card.webp";
import PregaviewCard from "../assets/Pregaview_card.webp";

// Written here rather than read from projects.js, which stays in the Projects
// chunk. Descriptions only: no figures that can't be traced to a source.
const WORK = [
  {
    name: "MahaKavach",
    line: "Shows how crowded a Mumbai platform is, and where risk is building, before it peaks.",
    image: MahakavachCard,
    href: "https://www.mahakavach.in/",
    more: { to: "/behind-the-build/crowd-signals-from-snapshots", label: "How it was scoped" },
  },
  {
    name: "Citadel Flow",
    line: "Models each payment as a state machine, so every retry is a deliberate decision.",
    image: CitadelCard,
    href: "https://citadelflow-checkout-optimization-engine.onrender.com/",
    more: { href: "https://github.com/harshshah-2023/checkout-optimization-engine", label: "Source" },
  },
  {
    name: "Pregaview",
    line: "Scores pregnancy risk from vitals and symptoms, and tells a doctor when it matters.",
    image: PregaviewCard,
    more: { href: "https://github.com/harshshah-2023/mHealth-PregaView", label: "Source" },
  },
];

export default function Home() {
  return (
    <>
      <Journey />

      <section aria-labelledby="work-title" className="page-band bg-ink-900">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <Stretch id="work-title" className="text-title">
              Work that went the whole way
            </Stretch>
            <Link to="/projects" className="btn btn-line">
              All projects <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <ul className="work-grid">
            {WORK.map((item) => (
              <li key={item.name} className="work-item">
                <div className="work-image">
                  <img src={item.image} alt={`${item.name} interface`} loading="lazy" decoding="async" />
                </div>
                <div className="work-text">
                  <h3>{item.name}</h3>
                  <p>{item.line}</p>
                  <p className="flex flex-wrap gap-x-6 gap-y-2">
                    {item.href && (
                      <a href={item.href} target="_blank" rel="noopener noreferrer" className="link-line">
                        Open it <ArrowUpRight size={15} aria-hidden="true" className="inline" />
                      </a>
                    )}
                    {item.more.to ? (
                      <Link to={item.more.to} className="link-line">{item.more.label}</Link>
                    ) : (
                      <a href={item.more.href} target="_blank" rel="noopener noreferrer" className="link-line">
                        {item.more.label}
                      </a>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

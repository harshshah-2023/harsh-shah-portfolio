import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight } from "lucide-react";
import Stretch from "../Components/common/Stretch";
import { createGlide } from "./glide";
import { STAGES } from "./stages";

// Same order as NODES in layouts.js, which only loads with the 3D scene.
const NODE_LABELS = [
  ["Client", "Browser and phone"],
  ["API", "Checks and routes"],
  ["Cache", "Fast repeat reads"],
  ["Queue", "Holds slow jobs"],
  ["Agent", "Plans, then acts"],
  ["Tools", "Search, files, APIs"],
  ["Worker", "Runs the jobs"],
  ["Database", "Source of truth"],
];

// Same order as STATIONS in layouts.js.
const STATION_LABELS = [
  ["explore", "Explore", "Untangle the request"],
  ["design", "Design", "Draw the system"],
  ["develop", "Develop", "Build in layers"],
  ["test", "Test", "Try to break it"],
  ["deploy", "Deploy", "Ship, watch, repeat"],
];

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Journey() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const labelsRef = useRef(null);
  const stationsRef = useRef(null);
  const railRef = useRef(null);
  const sceneRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");
  const [current, setCurrent] = useState("top");

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const sections = [...root.querySelectorAll("[data-stage]")];
    const html = document.documentElement;
    const reducedMotion = prefersReducedMotion();
    let tops = [];
    let end = 0;
    let vh = 1;
    let scene = null;
    let disposed = false;
    let lastY = window.scrollY;
    let shownIndex = -1;
    const heading = { y: window.scrollY };

    const onScroll = () => {
      const y = window.scrollY;
      const inside = y + 36 < end;
      // A stage takes over as soon as it is a third of the way in; from there
      // the scene travels at its own pace, whether or not scrolling continues.
      const reach = y > heading.y ? 0.34 : 0.66;
      if (Math.abs(y - heading.y) > 2) heading.y = y;
      let index = 0;
      while (index < tops.length - 1 && y > tops[index + 1] - vh * (1 - reach)) index += 1;
      if (index !== shownIndex) {
        shownIndex = index;
        setCurrent(STAGES[index].key);
        setStatus("");
        scene?.setStage(STAGES[index].key, STAGES[index].side);
      }
      html.dataset.navTone = inside ? "clear" : "page";
      // Copy passes under the clear nav here, so it steps aside on the way down.
      if (Math.abs(y - lastY) > 4) {
        html.toggleAttribute("data-nav-away", inside && y > lastY && y > 80);
        lastY = y;
      }
      sections.forEach((el, i) => {
        const away = Math.abs(tops[i] - y) / vh;
        el.style.setProperty("--shown", Math.min(1, Math.max(0, 1 - (away - 0.06) / 0.34)));
      });
      railRef.current.dataset.visible = y + vh - 30 < end;
    };

    const measure = () => {
      vh = canvas.clientHeight || window.innerHeight;
      const y = window.scrollY;
      tops = sections.map((el) => el.getBoundingClientRect().top + y);
      end = root.getBoundingClientRect().bottom + y;
      scene?.resize();
      onScroll();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(canvas);
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });

    const stopGlide = reducedMotion ? () => {} : createGlide(() => tops);

    const onPointer = (e) => {
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      scene?.setPointer(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    };
    const onLeave = () => scene?.setPointer(9, 9);
    window.addEventListener("pointermove", onPointer, { passive: true });
    html.addEventListener("pointerleave", onLeave);

    let onScreen = true;
    const sync = () => (onScreen && !document.hidden ? scene?.play() : scene?.pause());
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", sync);

    const labels = labelsRef.current;
    const drawLabels = (amount, points) => {
      labels.style.opacity = amount;
      if (!amount) return;
      points.forEach((point, i) => {
        labels.children[i].style.transform = `translate(${point.x}px, ${point.y}px) translate(-50%, ${point.below ? 0 : -100}%)`;
      });
    };

    const stations = stationsRef.current;
    const drawStations = (amount, points) => {
      stations.style.opacity = amount;
      stations.style.visibility = amount ? "visible" : "hidden";
      if (!amount) return;
      points.forEach((point, i) => {
        const label = stations.children[i];
        label.style.transform = `translate(${point.x}px, ${point.y}px) translate(-50%, -50%)`;
        label.style.setProperty("--lit", point.lit.toFixed(3));
      });
    };

    // three.js is only fetched after the page has painted. Without WebGL the
    // stages still read as fully written sections.
    import("./scene")
      .then(({ createScene }) => {
        if (disposed) return;
        scene = createScene(canvas, { reducedMotion, onStatus: setStatus, onLabels: drawLabels, onStations: drawStations });
        sceneRef.current = scene;
        measure();
        scene.setStage(STAGES[Math.max(0, shownIndex)].key, STAGES[Math.max(0, shownIndex)].side);
        scene.settle();
        sync();
        setReady(true);
      })
      .catch((error) => console.info("3D scene unavailable:", error.message));

    return () => {
      disposed = true;
      stopGlide();
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      html.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", sync);
      delete html.dataset.navTone;
      delete html.dataset.navAway;
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const interactive = ready && !prefersReducedMotion();

  return (
    <div ref={rootRef} className="journey">
      <div className="journey-track" aria-hidden="true">
        <div className="journey-canvas">
        <canvas ref={canvasRef} data-ready={ready || undefined} />
        <div ref={labelsRef} className="journey-labels">
          {NODE_LABELS.map(([label, role]) => (
            <span key={label}>
              {label}
              <small>{role}</small>
            </span>
          ))}
        </div>
        {/* Shortcuts for the mouse; the stage rail is the accessible version. */}
        <div ref={stationsRef} className="journey-stations">
          {STATION_LABELS.map(([key, label, note]) => (
            <a key={key} href={`#${key}`} tabIndex={-1}>
              {label}
              <small>{note}</small>
            </a>
          ))}
        </div>
        </div>
      </div>

      <Hero />

      {STAGES.slice(1).map((stage) => (
        <section key={stage.key} id={stage.key} data-stage aria-labelledby={`${stage.key}-title`} data-active={current === stage.key || undefined} className="stage">
          <div className={`stage-pin ${stage.side < 0 ? "stage-pin--right" : ""}`}>
            <div className="stage-copy">
              <Stretch as="h2" id={`${stage.key}-title`} className="stage-title">
                <span>{stage.title[0]}</span> <span>{stage.title[1]}</span>
              </Stretch>
              <p className="stage-body">{stage.body}</p>
              <p className="stage-proof">
                {stage.proof}{" "}
                <Link to={stage.link.to} className="link-line">
                  {stage.link.label}
                </Link>
              </p>
              {interactive && (
                <div className="stage-action">
                  <button type="button" className="btn btn-line" onClick={() => sceneRef.current?.act(stage.key)}>
                    {stage.action}
                  </button>
                  <p aria-live="polite">{current === stage.key ? status : ""}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      ))}

      <nav ref={railRef} className="rail" aria-label="Stages">
        {STAGES.map((stage) => (
          <a key={stage.key} href={`#${stage.key}`} aria-current={current === stage.key ? "step" : undefined}>
            {stage.short}
          </a>
        ))}
      </nav>
    </div>
  );
}

function Hero() {
  return (
    <section id="top" data-stage className="hero">
      <div className="hero-foot">
        <Stretch as="h1" className="hero-name">
          Harsh Shah
        </Stretch>
        <div className="hero-copy">
          <p className="hero-thesis">I take software from the first vague request to the system running in production.</p>
          <p className="hero-role">Agentic AI engineer at Autoplant System, Mumbai.</p>
          <div className="hero-actions">
            <Link to="/projects" className="btn btn-solid">
              See the work <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <a href="#explore" className="btn btn-line">
              Follow one build <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

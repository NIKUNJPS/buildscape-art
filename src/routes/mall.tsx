import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Expand, Moon, MousePointerClick, Pause, Play, Sun, Sunset, X } from "lucide-react";
import { Reveal } from "@/components/site-ui";
import { EnquiryForm } from "@/components/EnquiryForm";
import type { MallMode, MallSpotId } from "@/components/mall/MallScene";

const MallScene = lazy(() => import("@/components/mall/MallScene").then((m) => ({ default: m.MallScene })));

export const Route = createFileRoute("/mall")({
  head: () => ({
    meta: [
      { title: "Retail Destination in 3D — Commercial Advisory | GAK Properties" },
      { name: "description", content: "Fly around an interactive 3D concept of a destination shopping mall — grand atrium, flagship anchor, multiplex, rooftop dining and event plaza — from day to night. Talk to GAK Properties about commercial and retail space in Hyderabad." },
    ],
  }),
  component: MallPage,
});

const ZONES: Record<MallSpotId, { label: string; kicker: string; text: string }> = {
  atrium: { label: "Grand Atrium", kicker: "Heart of the mall", text: "A glass-domed, three-level atrium that pulls daylight deep into the floor plate — the meeting point, the event stage and the view every storefront wants." },
  anchor: { label: "Flagship Anchor", kicker: "Footfall engine", text: "A double-height anchor box with its own frontage and service core. Anchors drive visits, so where they sit decides how shoppers move past every other store." },
  dining: { label: "Rooftop Dining", kicker: "Evening economy", text: "An open-air terrace of restaurants and cafés under string lights — keeping the mall busy after the shops close and adding dwell time." },
  cinema: { label: "Multiplex", kicker: "Destination use", text: "A rooftop multiplex turns a shopping trip into a night out and lifts trade for the food and beverage floors below it." },
  plaza: { label: "Event Plaza", kicker: "Public realm", text: "A paved, palm-lined forecourt with a fountain — space for launches, markets and festivals that make a mall a landmark rather than a box." },
  parking: { label: "Parking & Drop-off", kicker: "Access", text: "Surface parking either side of the entrance and a ring road with drop-off, so arrival is quick and the front door stays clear." },
};

const MODES: Array<{ id: MallMode; label: string; Icon: typeof Sun }> = [
  { id: "day", label: "Day", Icon: Sun },
  { id: "dusk", label: "Golden hour", Icon: Sunset },
  { id: "night", label: "Night", Icon: Moon },
];

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

function MallStage() {
  const mounted = useMounted();
  const stage = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<MallMode>("dusk");
  const [cycle, setCycle] = useState(true);
  const [focus, setFocus] = useState<MallSpotId | null>(null);
  const [isFull, setIsFull] = useState(false);

  useEffect(() => {
    if (!cycle) return;
    const order: MallMode[] = ["dusk", "night", "day"];
    const id = window.setInterval(() => setMode((m) => order[(order.indexOf(m) + 1) % order.length]!), 9000);
    return () => window.clearInterval(id);
  }, [cycle]);

  useEffect(() => {
    const on = () => setIsFull(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage.current?.requestFullscreen?.().catch(() => {});
  };
  const zone = focus ? ZONES[focus] : null;

  return (
    <section ref={stage} className={`mall-stage theme-dark${isFull ? " is-full" : ""}`} aria-label="Interactive 3D shopping mall">
      {mounted ? (
        <Suspense fallback={<div className="marvel-stage-loading">Loading 3D mall…</div>}>
          <MallScene mode={mode} focus={focus} onPick={setFocus} />
        </Suspense>
      ) : (
        <div className="marvel-stage-loading">Loading 3D mall…</div>
      )}
      <div className="mall-scrim" aria-hidden="true" />

      <div className={`mall-copy${focus ? " is-hidden" : ""}`}>
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          Commercial advisory · Concept in 3D
        </motion.p>
        <h1 className="mall-title">
          <motion.span initial={{ y: 70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>Where the city</motion.span>
          <motion.span className="mall-gold" initial={{ y: 70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.78, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>comes to shop.</motion.span>
        </h1>
        <motion.p className="mall-sub" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05 }}>
          Fly around a destination retail mall from day to night. Tap a numbered pin to explore each zone.
        </motion.p>
        <motion.p className="mall-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
          <MousePointerClick /> Drag to orbit · Scroll to zoom
        </motion.p>
      </div>

      <div className="mall-tools">
        <div className="mall-modes" role="group" aria-label="Time of day">
          {MODES.map(({ id, label, Icon }) => (
            <button key={id} type="button" className={mode === id ? "is-on" : ""} onClick={() => { setMode(id); setCycle(false); }}>
              <Icon /> {label}
            </button>
          ))}
          <button type="button" className={`mall-cycle${cycle ? " is-on" : ""}`} onClick={() => setCycle((c) => !c)} aria-label={cycle ? "Stop day–night cycle" : "Play day–night cycle"}>
            {cycle ? <Pause /> : <Play />}
          </button>
        </div>
        <button type="button" className="mall-full" onClick={toggleFull}><Expand /> {isFull ? "Exit" : "Full screen"}</button>
      </div>

      <nav className="mall-zones" aria-label="Mall zones">
        {(Object.keys(ZONES) as MallSpotId[]).map((id, i) => (
          <button key={id} type="button" className={focus === id ? "is-on" : ""} onClick={() => setFocus(focus === id ? null : id)}>
            <i>{String(i + 1).padStart(2, "0")}</i> {ZONES[id].label}
          </button>
        ))}
        {focus ? <button type="button" className="mall-zones-reset" onClick={() => setFocus(null)}>Full view</button> : null}
      </nav>

      <AnimatePresence>
        {zone ? (
          <motion.aside key={focus} className="mall-card" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
            <button type="button" className="mall-card-close" onClick={() => setFocus(null)} aria-label="Close"><X /></button>
            <p className="eyebrow">{zone.kicker}</p>
            <h2>{zone.label}</h2>
            <p>{zone.text}</p>
            <a href="#mall-enquire" className="mall-card-cta">Discuss commercial space <ArrowRight /></a>
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function MallPage() {
  return (
    <div className="mall-page">
      <MallStage />

      <section className="section-pad mall-zones-band">
        <Reveal className="mall-band-head">
          <p className="eyebrow">What makes a retail destination</p>
          <h2 className="section-title">Six zones.<br /><span className="mall-gold">One reason to stay.</span></h2>
          <p className="section-intro">The mall above is an illustrative concept, not a listed project. It shows what we look at when we advise on commercial and retail space: anchors, circulation, leisure and access.</p>
        </Reveal>
        <div className="mall-zone-grid">
          {(Object.keys(ZONES) as MallSpotId[]).map((id, i) => (
            <Reveal key={id} className="mall-zone-card">
              <span>{String(i + 1).padStart(2, "0")}</span>
              <small>{ZONES[id].kicker}</small>
              <h3>{ZONES[id].label}</h3>
              <p>{ZONES[id].text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="mall-enquire" className="section-pad lead-band">
        <Reveal className="lead-inner">
          <div className="lead-copy">
            <p className="eyebrow">Retail · Office · Mixed-use</p>
            <h2 className="section-title">Looking for<br />commercial space?</h2>
            <p>Tell us the size, location and use you have in mind. Our desk will come back with verified options across Hyderabad's high-growth corridors.</p>
          </div>
          <EnquiryForm cta="Send my request" defaults={{ interest: "Commercial space" }} />
        </Reveal>
      </section>
    </div>
  );
}

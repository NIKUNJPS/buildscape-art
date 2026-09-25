"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, Layers } from "lucide-react";
import { Reveal } from "@/components/site-ui";
import { clubhouseFloors, clubhouseViews } from "@/lib/marvel-data";

/* The Marvel clubhouse: a cinematic façade viewer, then an exploded
   axonometric stack of all seven floors — pick a level to lift it out and
   read what's on it. */

const GAP = 34; // px between slabs in the stack
const LIFT = 70; // extra lift for floors above the selected one

export function Clubhouse({ onExpand }: { onExpand: (src: string, alt: string) => void }) {
  const [shot, setShot] = useState(0);
  const [floor, setFloor] = useState(2); // fourth floor: gym & spa
  const view = clubhouseViews[shot]!;
  const level = clubhouseFloors[floor]!;
  const count = clubhouseViews.length;

  const next = useCallback((d: number) => setShot((s) => (s + d + count) % count), [count]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => next(1), 6000);
    return () => window.clearInterval(id);
  }, [next, shot]);

  return (
    <section id="clubhouse" className="club-section">
      <div className="marvel-section-head">
        <div>
          <p className="eyebrow marvel-eyebrow">04 · The clubhouse</p>
          <h2 className="section-title">Six floors of<br /><span className="marvel-copper">living, elevated.</span></h2>
        </div>
        <p className="section-intro">A sculpted clubhouse wrapped in bronze fins — banquet and dining, a full wellness floor, games, guest rooms and a rooftop infinity pool with a lounge and mini theatre.</p>
      </div>

      {/* Façade viewer */}
      <Reveal className="club-viewer">
        <div className="club-stage">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={view.src}
              className="club-frame"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              {view.w >= 1600 ? (
                <img src={view.src} alt={`Marvel clubhouse — ${view.label}`} className="club-full" />
              ) : (
                <>
                  {/* Detail shots are small: show them near native size over a soft backdrop */}
                  <img src={view.src} alt="" aria-hidden="true" className="club-backdrop" />
                  <img src={view.src} alt={`Marvel clubhouse — ${view.label}`} className="club-detail-img" style={{ maxWidth: `min(86%, ${Math.round(view.w * 1.45)}px)` }} />
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="club-stage-wash" />
          <div className="club-stage-meta">
            <span>{String(shot + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
            <strong>{view.label}</strong>
          </div>
          <div className="club-stage-nav">
            <button type="button" onClick={() => next(-1)} aria-label="Previous view"><ChevronLeft /></button>
            <button type="button" onClick={() => next(1)} aria-label="Next view"><ChevronRight /></button>
            <button type="button" onClick={() => onExpand(view.src, `Marvel clubhouse — ${view.label}`)} aria-label="View full screen"><Expand /></button>
          </div>
          <i className="club-stage-progress" key={shot} />
        </div>
        <div className="club-thumbs" role="tablist" aria-label="Clubhouse views">
          {clubhouseViews.map((v, i) => (
            <button key={v.src} type="button" role="tab" aria-selected={i === shot} className={i === shot ? "is-on" : ""} onClick={() => setShot(i)}>
              <img src={v.src} alt="" loading="lazy" />
              <span>{v.label}</span>
            </button>
          ))}
        </div>
      </Reveal>

      {/* Floor explorer */}
      <div className="club-floors">
        <div className="club-stack-wrap">
          <div className="club-stack" aria-hidden="true">
            <div className="club-stack-inner">
              {[...clubhouseFloors].reverse().map((f, ri) => {
                const idx = clubhouseFloors.length - 1 - ri; // index in top→bottom list
                const above = idx < floor;
                const z = ri * GAP + (above ? LIFT : 0) + (idx === floor ? 26 : 0);
                return (
                  <button
                    key={f.key}
                    type="button"
                    tabIndex={-1}
                    className={`club-slab${idx === floor ? " is-on" : ""}${above ? " is-above" : ""}`}
                    style={{ transform: `translateZ(${z}px)`, backgroundImage: `url(${f.plan})`, zIndex: ri }}
                    onClick={() => setFloor(idx)}
                  />
                );
              })}
            </div>
          </div>
          <p className="club-stack-hint"><Layers /> Pick a level to lift it out of the building</p>
        </div>

        <div className="club-detail">
          <div className="club-levels" role="tablist" aria-label="Clubhouse floors">
            {clubhouseFloors.map((f, i) => (
              <button key={f.key} type="button" role="tab" aria-selected={i === floor} className={i === floor ? "is-on" : ""} onClick={() => setFloor(i)}>
                <b>{f.short}</b>
                <span>{f.label}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={level.key} className="club-level-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
              <p className="marvel-panel-label">Clubhouse · {level.label}</p>
              <ul>
                {level.amenities.map((a) => {
                  const [name, area] = a.split(" · ");
                  return (
                    <li key={a}>
                      <span>{name}</span>
                      {area ? <em>{area}</em> : null}
                    </li>
                  );
                })}
              </ul>
              <button type="button" className="club-plan-open" onClick={() => onExpand(level.plan, `Marvel clubhouse — ${level.label} plan`)}>
                <img src={level.plan} alt={`${level.label} plan`} loading="lazy" />
                <span><Expand /> View {level.label.toLowerCase()} plan</span>
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="club-credit">Proposed clubhouse design by Atelier Design Consultants. Areas as marked on the drawings; layouts and finishes subject to change.</p>
    </section>
  );
}

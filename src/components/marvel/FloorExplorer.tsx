"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Box, ChevronDown, ChevronUp, Compass, MapPinned, Ruler, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { crore, floorUnits, marvel, marvelImages, marvelUnits, TYPICAL_TOP } from "@/lib/marvel-data";

const FloorPlan3D = lazy(() => import("@/components/marvel/FloorPlan3D").then((m) => ({ default: m.FloorPlan3D })));

/* Opens after the camera flies into a floor: the whole floor plate with its ten
   homes, each one selectable — code, size, facing, price and a 3D walk-around. */

const SIZE_TONE: Record<number, string> = { 1890: "tone-a", 2235: "tone-b", 2695: "tone-c" };

export function FloorExplorer({ tower, floor, onClose, onFloorChange }: { tower: 0 | 1; floor: number; onClose: () => void; onFloorChange: (f: number) => void }) {
  const [selected, setSelected] = useState(1);
  const [view, setView] = useState<"3d" | "plan">("3d");
  const block = tower === 0 ? "A" : "B";
  const typical = floor <= TYPICAL_TOP;
  const unit = floorUnits.find((u) => u.no === selected) ?? floorUnits[0]!;
  const layout = marvelUnits.find((m) => m.id === unit.plan) ?? marvelUnits[0]!;
  const code = `${block}-${floor}${String(unit.no).padStart(2, "0")}`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowUp") onFloorChange(Math.min(marvel.floors, floor + 1));
      if (e.key === "ArrowDown") onFloorChange(Math.max(1, floor - 1));
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [floor, onClose, onFloorChange]);

  return (
    <motion.div className="fx-overlay" role="dialog" aria-modal="true" aria-label={`Block ${block}, floor ${floor}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        className="fx-shell"
        initial={{ clipPath: "circle(0% at 50% 50%)", scale: 1.04 }}
        animate={{ clipPath: "circle(150% at 50% 50%)", scale: 1 }}
        exit={{ clipPath: "circle(0% at 50% 50%)" }}
        transition={{ duration: 0.8, ease: [0.77, 0, 0.18, 1] }}
      >
        <header className="fx-head">
          <button type="button" className="fx-back" onClick={onClose}><ArrowLeft /> Back to towers</button>
          <div className="fx-title">
            <span>Block {block}</span>
            <strong>Floor {floor}</strong>
            <em>{typical ? "Typical floor · 10 homes" : "Crown floor"}</em>
          </div>
          <div className="fx-floor-step" aria-label="Change floor">
            <button type="button" onClick={() => onFloorChange(Math.min(marvel.floors, floor + 1))} aria-label="Floor above"><ChevronUp /></button>
            <button type="button" onClick={() => onFloorChange(Math.max(1, floor - 1))} aria-label="Floor below"><ChevronDown /></button>
          </div>
          <button type="button" className="fx-close" onClick={onClose} aria-label="Close"><X /></button>
        </header>

        {typical ? (
          <div className="fx-body">
            <section className="fx-plate-col" aria-label="Floor plate">
              <div className="fx-plate-meta">
                <span><Compass /> North up · Central lobby core</span>
                <div className="fx-legend">
                  <i className="tone-a" /> 1,890
                  <i className="tone-b" /> 2,235
                  <i className="tone-c" /> 2,695 <small>sq.ft</small>
                </div>
              </div>
              <motion.div className="fx-plate" key={floor} initial={{ opacity: 0, scale: 0.94, rotateX: 18 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
                <img src={marvelImages.floorplate} alt={`Typical floor plan, Block ${block}`} />
                {floorUnits.map((u, i) => {
                  const m = marvelUnits.find((x) => x.id === u.plan)!;
                  const [x0, y0, x1, y1] = u.rect;
                  return (
                    <motion.button
                      key={u.no}
                      type="button"
                      className={`fx-spot ${SIZE_TONE[m.size] ?? ""}${u.no === selected ? " is-on" : ""}`}
                      style={{ left: `${x0 * 100}%`, top: `${y0 * 100}%`, width: `${(x1 - x0) * 100}%`, height: `${(y1 - y0) * 100}%` }}
                      onClick={() => setSelected(u.no)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 + i * 0.05 }}
                      aria-label={`Home ${block}-${floor}${String(u.no).padStart(2, "0")}, ${m.size} sq.ft`}
                    >
                      <b>{String(u.no).padStart(2, "0")}</b>
                      <small>{m.size.toLocaleString("en-IN")}</small>
                    </motion.button>
                  );
                })}
              </motion.div>
            </section>

            <aside className="fx-unit">
              <motion.div key={code} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
                  <p className="fx-code">Home {code}</p>
                  <h3>3 BHK <span>· {layout.facing} facing</span></h3>
                  <ul className="fx-facts">
                    <li><span>Super built-up</span>{layout.size.toLocaleString("en-IN")} sq.ft</li>
                    <li><span>Floor</span>{floor} of {marvel.floors} · ≈ {Math.round(floor * marvel.floorHeightM)} m up</li>
                    <li><span>Layout</span>Unit plan {layout.id}{unit.mirrorOf ? " (mirrored)" : ""}</li>
                    <li><span>From</span>{crore(layout.size * marvel.otpPrice)} <small>OTP basic</small></li>
                  </ul>
              </motion.div>
              <div className="fx-viewtabs">
                <button type="button" className={view === "3d" ? "is-on" : ""} onClick={() => setView("3d")}><Box /> 3D walk-around</button>
                <button type="button" className={view === "plan" ? "is-on" : ""} onClick={() => setView("plan")}><Ruler /> Plan</button>
              </div>
              <div className="fx-model">
                {view === "3d" ? (
                  <Suspense fallback={<div className="marvel-stage-loading">Loading 3D home…</div>}>
                    <FloorPlan3D unitId={layout.id} />
                  </Suspense>
                ) : (
                  <img src={layout.plan} alt={`Unit plan ${layout.id}`} />
                )}
              </div>
              {unit.mirrorOf ? <p className="fx-note">Home {String(unit.no).padStart(2, "0")} is the mirror image of home {String(unit.mirrorOf).padStart(2, "0")}; the drawing shows the original orientation.</p> : null}
              <Button asChild size="lg" className="h-12 w-full rounded-none text-xs uppercase tracking-widest">
                <a href="#enquire" onClick={onClose}>Enquire about {code} <MapPinned /></a>
              </Button>
            </aside>
          </div>
        ) : (
          <div className="fx-crown">
            <p className="eyebrow">Floors 40 – 43</p>
            <h3>Crown floor layouts are shared on request.</h3>
            <p>The brochure publishes the typical plan for floors 1–39. For the upper floors, the GAK desk will share the layouts and availability directly.</p>
            <div className="fx-crown-actions">
              <Button asChild size="lg" className="h-12 rounded-none px-6 text-xs uppercase tracking-widest"><a href="#enquire" onClick={onClose}>Request crown floor plans</a></Button>
              <Button type="button" size="lg" variant="outline" className="h-12 rounded-none px-6 text-xs uppercase tracking-widest" onClick={() => onFloorChange(TYPICAL_TOP)}>See floor {TYPICAL_TOP}</Button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

"use client";

import { useMemo, useRef, useState, type MouseEvent } from "react";
import { motion, useInView } from "motion/react";
import { priceSeries } from "@/lib/market-data";

/* Hyderabad average residential price (₹/sq.ft), H1 2015 → H1 2026.
   Draws itself when scrolled into view; hover reads out each half-year. */

const W = 800;
const H = 320;
const PAD = { l: 58, r: 22, t: 22, b: 40 };
const PAD_COMPACT = { l: 6, r: 6, t: 14, b: 10 };
const Y_MIN = 3000;
const Y_MAX = 9000;

function scale(i: number, v: number, w = W, h = H, pad = PAD) {
  const x = pad.l + (i / (priceSeries.length - 1)) * (w - pad.l - pad.r);
  const y = pad.t + (1 - (v - Y_MIN) / (Y_MAX - Y_MIN)) * (h - pad.t - pad.b);
  return [x, y] as const;
}

export function MarketChart({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [hover, setHover] = useState<number | null>(null);

  const w = W;
  const h = compact ? 140 : H;
  const pad = compact ? PAD_COMPACT : PAD;

  const pts = useMemo(() => priceSeries.map((p, i) => scale(i, p.value, w, h, pad)), [w, h, pad]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1]![0].toFixed(1)},${h - pad.b} L${pts[0]![0].toFixed(1)},${h - pad.b} Z`;

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * w;
    let best = 0;
    pts.forEach(([px], i) => {
      if (Math.abs(px - x) < Math.abs(pts[best]![0] - x)) best = i;
    });
    setHover(best);
  };

  const active = hover ?? priceSeries.length - 1;
  const [ax, ay] = pts[active]!;
  const activePoint = priceSeries[active]!;

  return (
    <div ref={ref} className={`market-chart${compact ? " market-chart--compact" : ""}`}>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Hyderabad average residential price per sq.ft, 2015 to 2026, rising from ₹3,481 to ₹8,258" onMouseMove={compact ? undefined : onMove} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={compact ? "mc-fill-c" : "mc-fill"} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {!compact
          ? [3000, 5000, 7000, 9000].map((v) => {
              const y = scale(0, v)[1];
              return (
                <g key={v}>
                  <line x1={PAD.l} x2={W - PAD.r} y1={y} y2={y} className="mc-grid" />
                  <text x={PAD.l - 10} y={y + 4} className="mc-axis" textAnchor="end">₹{v / 1000}k</text>
                </g>
              );
            })
          : null}
        {!compact
          ? priceSeries.map((p, i) =>
              p.period.startsWith("H1") && Number(p.period.slice(3)) % 2 === 1 ? (
                <text key={p.period} x={pts[i]![0]} y={H - 12} className="mc-axis" textAnchor="middle">{p.period.slice(3)}</text>
              ) : null,
            )
          : null}

        <motion.path d={area} fill={`url(#${compact ? "mc-fill-c" : "mc-fill"})`} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ duration: 1.2, delay: 1.2 }} />
        <motion.path d={line} className="mc-line" initial={{ pathLength: 0 }} animate={{ pathLength: inView ? 1 : 0 }} transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }} />

        {!compact
          ? pts.map(([x, y], i) => (
              <motion.circle key={i} cx={x} cy={y} r={i === active ? 6 : 3} className={i === active ? "mc-dot mc-dot--on" : "mc-dot"} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ delay: 0.2 + (i / pts.length) * 2 }} />
            ))
          : (
            <motion.circle cx={ax} cy={ay} r={5} className="mc-dot mc-dot--on" initial={{ scale: 0 }} animate={{ scale: inView ? 1 : 0 }} transition={{ delay: 2.2 }} />
          )}

        {!compact ? <line x1={ax} x2={ax} y1={PAD.t} y2={H - PAD.b} className="mc-cursor" /> : null}
      </svg>

      {!compact ? (
        <div className="mc-readout" style={{ left: `${(ax / W) * 100}%`, top: `${(ay / H) * 100}%` }}>
          <strong>₹{activePoint.value.toLocaleString("en-IN")}</strong>
          <span>{activePoint.period} · per sq.ft</span>
        </div>
      ) : null}
    </div>
  );
}

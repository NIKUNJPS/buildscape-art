"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView } from "motion/react";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { brand } from "@/lib/gak-images";

/* Animated count-up that fires when scrolled into view */
export function useCounter(value: number, suffix = "") {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const total = 55;
    const tick = () => {
      frame += 1;
      setCount(Math.round((1 - Math.pow(1 - frame / total, 3)) * value));
      if (frame < total) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, value]);
  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

/* Count-up for display figures (Indian digit grouping, optional decimals). */
export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    let id = 0;
    const total = 70;
    const tick = () => {
      frame += 1;
      setN((1 - Math.pow(1 - frame / total, 3)) * value);
      if (frame < total) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [inView, value]);
  const shown = decimals ? n.toFixed(decimals) : Math.round(n).toLocaleString("en-IN");
  return <span ref={ref}>{shown}</span>;
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function CounterStat({ value, suffix, label, className = "stat", icon: Icon }: { value: number; suffix: string; label: string; className?: string; icon?: LucideIcon }) {
  return (
    <div className={className}>
      {Icon ? <Icon /> : null}
      <strong>{useCounter(value, suffix)}</strong>
      <span>{label}</span>
    </div>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="brand-logo-link" aria-label="GAK Properties home">
      <img src={brand.gakLogo} alt="GAK Properties" className={`brand-logo${compact ? " brand-logo--lg" : ""}`} width={640} height={640} />
      <span className="brand-word">GAK <b>Properties</b></span>
    </Link>
  );
}

/* Wraps every sub-page: consistent top padding, an eyebrow + big title header,
   and an enter animation so navigation feels alive. */
export function PageShell({
  eyebrow,
  title,
  intro,
  children,
  variant = "dark",
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  variant?: "dark" | "light";
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`page-shell page-shell--${variant}`}
    >
      <div className="page-hero">
        <div className="page-hero-grid" />
        <div className="page-hero-inner">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="page-title">{title}</h1>
          {intro ? <p className="page-intro">{intro}</p> : null}
        </div>
      </div>
      {children}
    </motion.div>
  );
}

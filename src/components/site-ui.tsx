"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView } from "motion/react";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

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
    <Link to="/" className="group flex items-center gap-3" aria-label="GAK Group home">
      <span className="brand-mark">
        <i />
        <i />
        <i />
      </span>
      {!compact ? (
        <span className="font-display text-sm font-semibold uppercase tracking-wide text-foreground">
          GAK <b className="font-normal text-primary">Group</b>
        </span>
      ) : null}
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

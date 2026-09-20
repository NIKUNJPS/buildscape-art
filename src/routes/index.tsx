import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CounterStat, Reveal } from "@/components/site-ui";
import { aboutStats, focusAreas } from "@/lib/site-data";
import heroTower from "@/assets/hero-tower.jpg";

const BlueprintScene = lazy(() => import("@/components/BlueprintScene").then((m) => ({ default: m.BlueprintScene })));

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "GAK Group — Strategic Wealth Advisory & Real Estate, Hyderabad" },
      { name: "description", content: "GAK Group is a Hyderabad-based real-estate organization positioned as a Strategic Wealth Advisory Firm — clarity-led guidance for buyers and investors. With You Always, All Ways!" },
    ],
  }),
  component: Home,
});

const brandStatements = [
  "With You Always, All Ways.",
  "Understand. Explore. Evaluate. Decide.",
  "Real Estate. Strategic Thinking. Informed Decisions.",
];

function useIsDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return desktop;
}

function Home() {
  const [statement, setStatement] = useState(0);
  const desktop = useIsDesktop();

  useEffect(() => {
    const interval = window.setInterval(() => setStatement((v) => (v + 1) % brandStatements.length), 4600);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="home">
      <section className="hero-section">
        <img src={heroTower} alt="Hyderabad skyline at golden hour" width={1920} height={1280} className="hero-image" />
        <div className="hero-wash" />
        <div className="hero-layout">
          <div className="hero-content">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="eyebrow">
              GAK Group · Strategic Wealth Advisory · Hyderabad · Since 2015
            </motion.p>
            <h1 className="hero-title">
              <motion.span initial={{ y: 90, opacity: 0, filter: "blur(12px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} transition={{ delay: 0.1, duration: 0.8 }}>
                Build wealth
              </motion.span>
              <motion.span className="accent-text" initial={{ y: 90, opacity: 0, filter: "blur(12px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} transition={{ delay: 0.28, duration: 0.8 }}>
                with clarity.
              </motion.span>
            </h1>
            <motion.p className="hero-strap body-large" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}>
              <b>Real Estate. Strategic Thinking. Informed Decisions.</b> GAK Group helps buyers and investors approach every property decision with clarity-led, outcome-oriented guidance.
            </motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <Button asChild size="lg" className="magnetic-btn h-13 rounded-none px-7 text-xs uppercase tracking-widest">
                <Link to="/focus">Explore focus areas <MoveRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-13 rounded-none border-foreground/30 bg-background/10 px-7 text-xs uppercase tracking-widest backdrop-blur-md hover:bg-foreground hover:text-background">
                <Link to="/contact">Talk to an advisor</Link>
              </Button>
            </motion.div>
            <motion.span className="tagline-chip" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
              With You Always, All Ways!
            </motion.span>
          </div>

          <div className="hero-stage">
            {desktop ? (
              <Suspense fallback={<div className="hero-stage-fallback" />}>
                <BlueprintScene />
              </Suspense>
            ) : (
              <div className="hero-stage-static">
                <div className="hero-stage-glow" />
              </div>
            )}
          </div>
        </div>
        <div className="hero-index">
          <span>17°23′ N</span>
          <span>078°28′ E</span>
        </div>
      </section>

      <section className="section-pad home-intro">
        <div className="section-number">01 / GAK Group</div>
        <Reveal>
          <h2 className="section-title home-intro-title">We don’t just list property. <em>We shape informed decisions.</em></h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="body-large home-intro-copy">
            GAK Group is a Hyderabad-based real-estate organization that publicly positions itself as a Strategic Wealth Advisory Firm. Founded in 2015, we focus on property opportunities and strategic guidance for buyers and investors.
          </p>
        </Reveal>
        <div className="stats-grid">
          {aboutStats.map(([value, suffix, label]) => (
            <CounterStat key={label} value={value} suffix={suffix} label={label} />
          ))}
        </div>
      </section>

      <section className="statement-band">
        <AnimatePresence mode="wait">
          <motion.p key={statement} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.5 }}>
            {brandStatements[statement]}
          </motion.p>
        </AnimatePresence>
      </section>

      <section className="section-pad home-cards">
        <div className="section-head">
          <div>
            <p className="eyebrow">Where to next</p>
            <h2 className="section-title">Explore<br />GAK Group.</h2>
          </div>
          <p className="section-intro">Everything you need to understand how we work — split into clear, focused chapters.</p>
        </div>
        <div className="home-card-grid">
          {focusAreas.slice(0, 3).map((f, i) => {
            const Icon = f.icon;
            const to = ["/focus", "/market", "/approach"][i];
            return (
              <Reveal key={f.title} delay={i * 0.08}>
                <Link to={to} className="home-card">
                  <Icon />
                  <h3>{["What we do", "Our market", "Our approach"][i]}</h3>
                  <p>{["Six publicly identified areas of real-estate focus.", "Rooted in Hyderabad — Kokapet and Bachupally.", "Understand → Explore → Evaluate → Decide."][i]}</p>
                  <span className="home-card-link">Open <ArrowRight /></span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}

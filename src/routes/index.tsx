import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CounterStat, Reveal } from "@/components/site-ui";
import { aboutStats, investBenefits, projects, whoWeAre } from "@/lib/site-data";
import { brand, partnerLogos } from "@/lib/gak-images";
import heroTower from "@/assets/hero-tower.jpg";

const BlueprintScene = lazy(() => import("@/components/BlueprintScene").then((m) => ({ default: m.BlueprintScene })));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GAK Properties — Strategic Real Estate Investment, Hyderabad" },
      { name: "description", content: "GAK Properties is a trusted wealth advisory firm specializing in strategic real estate investments in Hyderabad — residential, commercial, investment advisory and risk assessment." },
    ],
  }),
  component: Home,
});

const brandStatements = [
  "With You Always, All Ways.",
  "Your Shortcut to Smart Real Estate Investment.",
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
  const featured = projects.slice(0, 4);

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
              GAK Properties · Strategic Wealth Advisory · Hyderabad · Since 2015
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
              <b>Your shortcut to smart real estate investment.</b> GAK Properties is a trusted wealth advisory firm helping buyers and investors secure high-potential residential and commercial properties in Hyderabad.
            </motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <Button asChild size="lg" className="magnetic-btn h-13 rounded-none px-7 text-xs uppercase tracking-widest">
                <Link to="/projects">Explore projects <MoveRight /></Link>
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

      {/* Who we are + stats */}
      <section className="section-pad home-intro">
        <div className="section-number">Who we are</div>
        <Reveal>
          <h2 className="section-title home-intro-title">A trusted wealth advisory firm for <em>strategic real estate.</em></h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="body-large home-intro-copy">{whoWeAre}</p>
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

      {/* Why invest teaser */}
      <section className="section-pad invest-teaser">
        <div className="section-head">
          <div><p className="eyebrow">Why invest in Hyderabad</p><h2 className="section-title">An excellent<br />opportunity.</h2></div>
          <p className="section-intro">Rapid growth, strong infrastructure and competitive prices make Hyderabad a smart, future-ready choice.</p>
        </div>
        <div className="invest-teaser-grid">
          {investBenefits.map((b, i) => {
            const Icon = b.icon;
            return (
              <Reveal key={b.title} delay={i * 0.08} className="invest-teaser-card">
                <Icon />
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </Reveal>
            );
          })}
        </div>
        <div className="invest-teaser-more">
          <Link to="/invest" className="text-link">Read why Hyderabad <ArrowRight /></Link>
        </div>
      </section>

      {/* Featured projects */}
      <section className="section-pad home-projects">
        <div className="section-head">
          <div><p className="eyebrow">Featured projects</p><h2 className="section-title">Landmarks,<br /><em>prime locations.</em></h2></div>
          <p className="section-intro">A selection of residential developments in Hyderabad's most sought-after corridors.</p>
        </div>
        <div className="home-project-grid">
          {featured.map((p, i) => (
            <motion.div key={p.name} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 4) * 0.07 }}>
              <Link to="/projects" className="home-project-card">
                <img src={p.image} alt={`${p.name}, ${p.location}`} loading="lazy" />
                <div className="home-project-overlay" />
                <div className="home-project-meta">
                  <small>{p.category}</small>
                  <h3>{p.name}</h3>
                  <p>{p.location}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        <div className="invest-teaser-more">
          <Link to="/projects" className="text-link">View all projects <ArrowRight /></Link>
        </div>
      </section>

      {/* Partners marquee */}
      <section className="partners-band">
        <p className="eyebrow partners-band-title">Trusted by 2500+ channel partners &amp; leading developers</p>
        <div className="marquee">
          <div className="marquee-track">
            {[...partnerLogos, ...partnerLogos].map((p, i) => (
              <div className="marquee-item" key={`${p.name}-${i}`}>
                <img src={p.src} alt={p.name} loading="lazy" />
              </div>
            ))}
          </div>
        </div>
        <div className="invest-teaser-more">
          <Link to="/partners" className="text-link">See our partners <ArrowRight /></Link>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-band">
        <img src={brand.familyHome} alt="A family securing their new home" className="cta-bg" loading="lazy" />
        <div className="cta-wash" />
        <Reveal className="cta-inner">
          <p className="eyebrow">Begin your journey</p>
          <h2 className="section-title">Find a property that <em>aligns with your goals.</em></h2>
          <p className="body-large">Whether it's a comfortable home, a premium commercial space or a high-return investment, we help you make informed choices with confidence.</p>
          <Button asChild size="lg" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest">
            <Link to="/contact">Talk to an advisor <ArrowRight /></Link>
          </Button>
        </Reveal>
      </section>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Download, MapPinned, MoveRight, Send, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CounterStat, Reveal } from "@/components/site-ui";
import { aboutStats, contactPhone, exclusiveMandate, investBenefits, marketInsights, projects, whoWeAre } from "@/lib/site-data";
import { brand, partnerLogos, projectImages } from "@/lib/gak-images";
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

function LeadForm() {
  const [sent, setSent] = useState(false);
  return (
    <div className="lead-form-wrap">
      <form className="lead-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
        <label><span>Name</span><input required name="name" placeholder="Your name" /></label>
        <label><span>Contact number</span><input required name="phone" type="tel" placeholder="+91" /></label>
        <label><span>Email</span><input required name="email" type="email" placeholder="you@email.com" /></label>
        <label>
          <span>What is the goal?</span>
          <select name="goal" defaultValue="">
            <option value="" disabled>Select one</option>
            <option>A first or next home</option>
            <option>Rental or monthly income</option>
            <option>Long-term capital growth</option>
          </select>
        </label>
        <Button size="lg" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest" type="submit">
          {sent ? <><Check /> Received</> : <>Get free consultation <Send /></>}
        </Button>
      </form>
      <p className="lead-form-direct">
        Prefer to talk now? <a href={`tel:${contactPhone.tel}`}>{contactPhone.display}</a> or{" "}
        <a href={`https://wa.me/${contactPhone.whatsapp}`} target="_blank" rel="noreferrer noopener">WhatsApp the desk</a>.
      </p>
    </div>
  );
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
              Stop guessing. Start investing smart.
            </motion.p>
            <h1 className="hero-title">
              <motion.span initial={{ y: 90, opacity: 0, filter: "blur(12px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} transition={{ delay: 0.1, duration: 0.8 }}>
                Hyderabad's smartest
              </motion.span>
              <motion.span className="accent-text" initial={{ y: 90, opacity: 0, filter: "blur(12px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} transition={{ delay: 0.28, duration: 0.8 }}>
                investors are buying now.
              </motion.span>
            </h1>
            <motion.p className="hero-strap body-large" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}>
              We help you choose the right property in Hyderabad with <b>verified data, strong ROI potential, and zero confusion.</b>
            </motion.p>
            <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <Button asChild size="lg" className="magnetic-btn h-13 rounded-none px-7 text-xs uppercase tracking-widest">
                <Link to="/projects">Get investment options <MoveRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-13 rounded-none border-foreground/30 bg-background/10 px-7 text-xs uppercase tracking-widest backdrop-blur-md hover:bg-foreground hover:text-background">
                <Link to="/contact">Book free consultation</Link>
              </Button>
            </motion.div>
            <motion.div className="hero-trust" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.72 }}>
              <span>Trusted by 1000+ investors</span>
              <i />
              <span>Since 2015</span>
              <i />
              <span>12+ yrs of service</span>
              <i />
              <span>1200+ satisfied customers</span>
              <i />
              <span>2500+ channel partners</span>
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
        <img src={projectImages.rajapushpaInfina} alt="" aria-hidden="true" className="invest-teaser-skyline" loading="lazy" />
        <div className="section-head">
          <div><p className="eyebrow">Why invest in Hyderabad</p><h2 className="section-title">India's hottest<br />investment market.</h2></div>
          <p className="section-intro">Hyderabad is one of India's fastest-growing real estate markets, driven by IT expansion, world-class infrastructure, and rising demand — making it a powerful destination for long-term wealth creation.</p>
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
        <div className="invest-teaser-more invest-teaser-more--split">
          <Link to="/invest" className="text-link">Read why Hyderabad <ArrowRight /></Link>
          <span className="trend-chip"><TrendingUp /> Consistent capital appreciation</span>
        </div>
      </section>

      {/* Current exclusive mandate */}
      <section className="section-pad mandate-band">
        <div className="mandate-inner">
          <div className="mandate-image">
            <img src={exclusiveMandate.image} alt={exclusiveMandate.name} loading="lazy" />
          </div>
          <Reveal className="mandate-copy">
            <p className="eyebrow">{exclusiveMandate.label}</p>
            <h2 className="section-title">{exclusiveMandate.name}</h2>
            <p className="body-large">{exclusiveMandate.description}</p>
            <div className="mandate-meta">
              <span className="mandate-rera">RERA No. {exclusiveMandate.rera}</span>
            </div>
            <div className="mandate-actions">
              <Button asChild size="lg" variant="outline" className="h-13 rounded-none border-foreground/30 px-7 text-xs uppercase tracking-widest">
                <Link to="/contact">Download brochure <Download /></Link>
              </Button>
              <Button asChild size="lg" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest">
                <Link to="/contact">Book a site visit <MapPinned /></Link>
              </Button>
            </div>
            <div className="mandate-builder">
              <span>Our builder</span>
              <strong>{exclusiveMandate.builder}</strong>
            </div>
          </Reveal>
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

      {/* Market numbers teaser */}
      <section className="section-pad market-teaser">
        <Reveal className="market-teaser-inner">
          <p className="eyebrow">Market intelligence</p>
          <h2 className="section-title">Hyderabad real estate:<br />the numbers behind the market.</h2>
          <p className="body-large">Stay informed with key insights into Hyderabad's residential and land market. We track registrations, pricing trends, inventory and major land transactions to help you understand the market.</p>
          <Link to="/market" className="text-link">Explore Hyderabad locations <ArrowRight /></Link>
        </Reveal>
      </section>

      {/* Insights */}
      <section className="section-pad market-section">
        <div className="section-head">
          <div><p className="eyebrow">From the desk of GAK Properties</p><h2 className="section-title">Understand the<br /><em>market, before you invest.</em></h2></div>
          <p className="section-intro">Three things we watch closely so your decision is backed by data, not guesswork.</p>
        </div>
        <div className="market-grid">
          {marketInsights.map((m, i) => {
            const Icon = m.icon;
            return (
              <Reveal key={m.title} delay={i * 0.08} className="market-card">
                <span className="market-index">0{i + 1}</span>
                <Icon />
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </Reveal>
            );
          })}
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

      {/* Lead form */}
      <section className="section-pad lead-band">
        <Reveal className="lead-inner">
          <div className="lead-copy">
            <p className="eyebrow">Tell us your goal</p>
            <h2 className="section-title">Get matched with<br />the right property.</h2>
          </div>
          <LeadForm />
        </Reveal>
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

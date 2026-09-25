import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Box, ExternalLink, FileText, MapPin, MapPinned, MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountUp, CounterStat, Reveal } from "@/components/site-ui";
import { MarketChart } from "@/components/MarketChart";
import { InsightCard } from "@/components/InsightCard";
import { EnquiryForm } from "@/components/EnquiryForm";
import { aboutStats, exclusiveMandate, investBenefits, projects, whoWeAre } from "@/lib/site-data";
import { growthStats, marketSource, marketStats, type MarketStat } from "@/lib/market-data";
import { insights } from "@/lib/insights-data";
import { brand, partnerLogos, projectImages } from "@/lib/gak-images";
import { marvel, marvelImages } from "@/lib/marvel-data";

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

function Stat({ stat, className }: { stat: MarketStat; className: string }) {
  return (
    <div className={className}>
      <strong>
        {stat.prefix}
        <CountUp value={stat.value} />
        {stat.suffix}
      </strong>
      <span>{stat.label}</span>
      <small>{stat.note}</small>
    </div>
  );
}

/* Hero visual: the current exclusive mandate in an arched, gold-framed showcase. */
function HeroShowcase() {
  return (
    <div className="hero-visual">
      <motion.span className="hero-arch-frame" initial={{ opacity: 0, x: 18, y: -18 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: 0.6, duration: 1.1, ease: [0.22, 1, 0.36, 1] }} />
      <motion.div className="hero-arch" initial={{ opacity: 0, y: 50, clipPath: "inset(100% 0 0 0 round 300px 300px 18px 18px)" }} animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0 0 0 round 300px 300px 18px 18px)" }} transition={{ delay: 0.2, duration: 1.3, ease: [0.22, 1, 0.36, 1] }}>
        <Link to="/marvel" aria-label={`Explore ${marvel.name} in 3D`}>
          <img src={marvelImages.render} alt={`${marvel.name} twin towers at ${marvel.location}`} />
          <span className="hero-arch-chip">Current exclusive mandate</span>
        </Link>
      </motion.div>

      <motion.div className="hero-float hero-float--brand" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1, duration: 0.8 }}>
        <img src={marvelImages.logoDark} alt="Marvel" />
        <p><MapPin /> {marvel.location}</p>
        <span>Premium 3 BHK · 1890 – 2695 sq.ft</span>
      </motion.div>

      <motion.div className="hero-float hero-float--stat" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.8 }}>
        <strong>43</strong>
        <span>Floors<br />2 towers · 4.4 acres</span>
      </motion.div>

      <motion.div className="hero-float hero-float--price" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.8 }}>
        <Link to="/marvel">
          <small>From</small>
          <strong>₹{marvel.otpPrice.toLocaleString("en-IN")}<em>/sq.ft*</em></strong>
          <span>Explore in 3D <Box /></span>
        </Link>
      </motion.div>
      <small className="hero-visual-fine">*OTP basic rate · RERA No. {marvel.rera}</small>
    </div>
  );
}

function Home() {
  const [statement, setStatement] = useState(0);
  const featured = projects.slice(0, 4);

  useEffect(() => {
    const interval = window.setInterval(() => setStatement((v) => (v + 1) % brandStatements.length), 4600);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="home">
      <section className="hero-section">
        <div className="hero-grid" aria-hidden="true" />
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
              <Button asChild size="lg" variant="outline" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest">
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

          <HeroShowcase />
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
        <Reveal className="growth-strip">
          <div className="growth-stats">
            {growthStats.map((g) => <Stat key={g.label} stat={g} className="growth-stat" />)}
          </div>
          <div className="growth-chart">
            <span>Avg. price, ₹/sq.ft · 2015 → 2026</span>
            <MarketChart compact />
          </div>
        </Reveal>
        <div className="invest-teaser-more invest-teaser-more--split">
          <Link to="/invest" className="text-link">Read why Hyderabad <ArrowRight /></Link>
          <a href={marketSource.url} target="_blank" rel="noreferrer noopener" className="trend-chip">Source: {marketSource.label} <ExternalLink /></a>
        </div>
      </section>

      {/* Current exclusive mandate */}
      <section className="section-pad mandate-band">
        <div className="mandate-inner">
          <Link to="/marvel" className="mandate-image" aria-label="Explore Green Space Marvel">
            <img src={exclusiveMandate.image} alt={`${exclusiveMandate.name} twin towers, ${marvel.location}`} loading="lazy" />
            <span className="mandate-image-tag"><Box /> Explore in 3D</span>
          </Link>
          <Reveal className="mandate-copy">
            <p className="eyebrow">{exclusiveMandate.label}</p>
            <img src={marvelImages.logoLight} alt="Marvel" className="mandate-logo" loading="lazy" />
            <h2 className="section-title mandate-title">{exclusiveMandate.name}</h2>
            <p className="body-large">{exclusiveMandate.description} Premium 3 BHK residences in twin 43-floor towers at {marvel.location}.</p>
            <div className="mandate-meta">
              <span className="mandate-rera">RERA No. {exclusiveMandate.rera}</span>
              <span className="mandate-rera">3 BHK · 1890 – 2695 sq.ft</span>
            </div>
            <div className="mandate-actions">
              <Button asChild size="lg" className="magnetic-btn h-13 rounded-none px-7 text-xs uppercase tracking-widest">
                <Link to="/marvel">Explore Marvel in 3D <Box /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest">
                <Link to="/marvel" hash="enquire">Request brochure <FileText /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest">
                <Link to="/contact">Book a site visit <MapPinned /></Link>
              </Button>
            </div>
            <div className="mandate-builder">
              <span>Our builder</span>
              {exclusiveMandate.builderLogo ? <img src={exclusiveMandate.builderLogo} alt={exclusiveMandate.builder} className="mandate-builder-logo" loading="lazy" /> : null}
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

      {/* Market numbers */}
      <section className="section-pad market-teaser">
        <div className="market-numbers">
          <Reveal className="market-teaser-inner">
            <p className="eyebrow">Market intelligence</p>
            <h2 className="section-title">Hyderabad real estate:<br />the numbers behind the market.</h2>
            <p className="body-large">Stay informed with key insights into Hyderabad's residential and land market. We track registrations, pricing trends, inventory and major land transactions to help you understand the market.</p>
          </Reveal>
          <div className="market-stat-grid">
            {marketStats.map((m, i) => (
              <Reveal key={m.label} delay={i * 0.07}>
                <Stat stat={m} className="market-stat" />
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal className="market-chart-card">
          <div className="market-chart-head">
            <div>
              <p className="eyebrow">Average residential price · Hyderabad</p>
              <h3>₹/sq.ft, H1 2015 – H1 2026</h3>
            </div>
            <span>Hover the line to read each half-year</span>
          </div>
          <MarketChart />
          <div className="market-chart-foot">
            <a href={marketSource.url} target="_blank" rel="noreferrer noopener">Source: {marketSource.label} <ExternalLink /></a>
            <Link to="/insights/$slug" params={{ slug: "hyderabad-housing-market-h1-2026" }} className="text-link">Read our analysis <ArrowRight /></Link>
          </div>
        </Reveal>
      </section>

      {/* Insights (blog) */}
      <section className="section-pad insights-section">
        <div className="section-head">
          <div><p className="eyebrow">Insights · From the GAK desk</p><h2 className="section-title">Understand the<br /><em>market, before you invest.</em></h2></div>
          <p className="section-intro">Market reports, buyer's guides and due-diligence checklists — so your decision is backed by data, not guesswork.</p>
        </div>
        <div className="insight-grid">
          {insights.map((post, i) => <InsightCard key={post.slug} post={post} index={i} />)}
        </div>
        <div className="invest-teaser-more">
          <Link to="/insights" className="text-link">All insights <ArrowRight /></Link>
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
          <EnquiryForm variant="compact" cta="Get free consultation" />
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

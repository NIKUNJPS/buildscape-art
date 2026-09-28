import { createFileRoute } from "@tanstack/react-router";
import { type CSSProperties } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { CounterStat, PageShell, Reveal } from "@/components/site-ui";
import { aboutStats, approachSteps, commitments, focusAreas, glance, whoWeAre, whyGak } from "@/lib/site-data";
import { clubhouseViews } from "@/lib/marvel-data";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About — GAK Properties" }] }),
  component: About,
});

function About() {
  return (
    <PageShell
      eyebrow="About GAK Properties"
      title={<>A trusted <em>wealth advisory</em> firm.</>}
      intro="Founded with a focused vision to simplify real estate investment — one of Hyderabad's most trusted real estate brands."
    >
      {/* Who we are */}
      <section className="section-pad about-section">
        <div className="about-grid">
          <Reveal className="about-copy">
            <p className="eyebrow">Who we are</p>
            <h2 className="section-title">Strategic real estate, <em>simplified.</em></h2>
            <p className="body-large">{whoWeAre}</p>
            <p className="body-large about-copy-sub">Driven by deep passion and commitment, GAK Properties guides every residential, commercial and investment decision with reliable, transparent transactions — delivering maximum trust and satisfaction to our clients.</p>
          </Reveal>
          <Reveal className="legacy-image-wrap">
            <img src={clubhouseViews[0]!.src} alt="The Green Space Marvel clubhouse at dusk — a GAK Properties exclusive mandate" width={2074} height={1383} loading="lazy" className="legacy-image" />
            <div className="image-label"><span>With You Always</span><small>All Ways!</small></div>
          </Reveal>
        </div>
        <div className="stats-grid">
          {aboutStats.map(([value, suffix, label]) => (
            <CounterStat key={label} value={value} suffix={suffix} label={label} />
          ))}
        </div>
      </section>

      {/* Why GAK */}
      <section className="section-pad whygak-section">
        <div className="section-head">
          <div><p className="eyebrow">Why GAK Properties</p><h2 className="section-title">Hyderabad's preferred<br />real estate expert.</h2></div>
          <p className="section-intro">Five principles that guide every property and investment decision we make on your behalf.</p>
        </div>
        <div className="whygak-grid">
          {whyGak.map((w, i) => {
            const Icon = w.icon;
            return (
              <motion.article key={w.title} className="whygak-card" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
                <Icon />
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* What we do */}
      <section className="section-pad services-section services-section--page">
        <div className="section-head">
          <div><p className="eyebrow">What we do</p><h2 className="section-title">Our areas<br />of focus.</h2></div>
          <p className="section-intro">End-to-end advisory across residential, commercial and investment real estate.</p>
        </div>
        <div className="services-grid">
          {focusAreas.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.article key={service.title} className={`service-card ${service.className ?? ""}`} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }} whileHover={{ y: -8 }}>
                <div className="service-top"><span>{service.num}</span><Icon /></div>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <ArrowRight className="service-arrow" />
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Approach */}
      <section className="section-pad process-section">
        <div className="process-layout">
          <div className="process-sticky">
            <p className="eyebrow">Our approach</p>
            <h2 className="section-title">Clarity at<br />every stage.</h2>
            <p className="approach-flow">Understand → Explore → Evaluate → Decide</p>
            <div className="rising-building">{Array.from({ length: 7 }).map((_, i) => <motion.i key={i} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} />)}</div>
          </div>
          <div className="timeline">
            {approachSteps.map((step) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} className="timeline-step"><span>{step.num}</span><div><h3>{step.title}</h3><p>{step.text}</p></div><Icon /></Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="section-pad leadership-section">
        <div className="section-head"><div><p className="eyebrow">Leadership</p><h2 className="section-title">The mind behind<br /><em>the strategy.</em></h2></div><p className="section-intro">Public professional information identifies the leadership guiding GAK Properties' real-estate and advisory work.</p></div>
        <Reveal className="leadership-feature">
          <div className="leadership-monogram"><span>BA</span><i /></div>
          <div className="leadership-copy">
            <p className="eyebrow">Chief Executive Officer</p>
            <h3>Babu Anjaneiyalu</h3>
            <p className="body-large">Public professional information identifies Babu Anjaneiyalu as the CEO of GAK Properties, associating his professional work with Hyderabad real estate, investment advisory and commercial real estate.</p>
            <div className="leadership-tags"><span>Hyderabad real estate</span><span>Investment advisory</span><span>Commercial real estate</span></div>
          </div>
        </Reveal>
      </section>

      {/* Commitment + Glance */}
      <section className="glance-section section-pad">
        <div className="dust-field">{Array.from({ length: 14 }).map((_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</div>
        <div className="section-head"><div><p className="eyebrow">Company at a glance</p><h2 className="section-title">The essentials.</h2></div><p className="section-intro">Key facts about GAK Properties, at a glance.</p></div>
        <dl className="glance-grid">
          {glance.map(([term, value]) => (
            <div key={term} className="glance-row"><dt>{term}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <div className="commit-row">
          {commitments.map(([Icon, text]) => (
            <div key={text} className="commit-chip"><Icon /><span>{text}</span></div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}

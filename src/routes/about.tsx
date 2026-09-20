import { createFileRoute } from "@tanstack/react-router";
import { type CSSProperties } from "react";
import { Gem } from "lucide-react";
import { CounterStat, PageShell, Reveal } from "@/components/site-ui";
import { aboutStats, commitments, glance } from "@/lib/site-data";
import projectAtrium from "@/assets/project-atrium.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About — GAK Group" }] }),
  component: About,
});

function About() {
  return (
    <PageShell
      eyebrow="About GAK Group"
      title={<>We shape <em>informed decisions.</em></>}
      intro="A Hyderabad-based real-estate organization publicly positioned as a Strategic Wealth Advisory Firm."
    >
      <section className="section-pad about-section">
        <div className="about-grid">
          <Reveal className="about-copy">
            <p className="eyebrow">Who we are</p>
            <h2 className="section-title">Built on clarity, <em>not noise.</em></h2>
            <p className="body-large">GAK Group is a Hyderabad-based real-estate organization that publicly positions itself as a Strategic Wealth Advisory Firm. Founded in 2015, we operate in the real-estate sector with a focus on property opportunities and strategic guidance for buyers and investors — centered on clarity-led wealth advisory and outcome-oriented decision-making.</p>
          </Reveal>
          <Reveal className="legacy-image-wrap">
            <img src={projectAtrium} alt="Residential development in Hyderabad" width={1408} height={1008} loading="lazy" className="legacy-image" />
            <div className="image-label"><span>Kokapet · Hyderabad</span><small>Residential focus</small></div>
          </Reveal>
        </div>
        <div className="stats-grid">
          {aboutStats.map(([value, suffix, label]) => (
            <CounterStat key={label} value={value} suffix={suffix} label={label} />
          ))}
        </div>
      </section>

      <section className="section-pad tech-section">
        <div className="tech-core">
          <div className="orbit orbit-one"><i /><i /><i /></div>
          <div className="orbit orbit-two"><i /><i /></div>
          <Gem />
          <span>With you<br />always</span>
        </div>
        <div className="tech-content">
          <p className="eyebrow">Our commitment to clarity</p>
          <h2 className="section-title">Decisions that<br />outlast the moment.</h2>
          <p className="body-large">Real-estate decisions involve important financial and long-term considerations. GAK Group’s positioning places emphasis on clarity-led wealth advisory — presenting property information in a clear, accessible way so you can decide with confidence.</p>
          <div className="tech-list">
            {commitments.map(([Icon, text]) => (
              <div key={text}><Icon /><span>{text}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="glance-section section-pad">
        <div className="dust-field">{Array.from({ length: 14 }).map((_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</div>
        <div className="section-head">
          <div><p className="eyebrow">Company at a glance</p><h2 className="section-title">The essentials.</h2></div>
          <p className="section-intro">Key public facts about GAK Group, at a glance.</p>
        </div>
        <dl className="glance-grid">
          {glance.map(([term, value]) => (
            <div key={term} className="glance-row"><dt>{term}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </section>
    </PageShell>
  );
}

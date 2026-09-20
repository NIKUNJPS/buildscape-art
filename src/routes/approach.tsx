import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { PageShell, Reveal } from "@/components/site-ui";
import { approachSteps } from "@/lib/site-data";

export const Route = createFileRoute("/approach")({
  head: () => ({ meta: [{ title: "Our Approach — GAK Group" }] }),
  component: Approach,
});

function Approach() {
  return (
    <PageShell
      eyebrow="Our approach"
      title={<>Clarity at <em>every stage.</em></>}
      intro="Understanding the requirement, exploring relevant opportunities, evaluating the information, and deciding with confidence."
    >
      <section className="section-pad process-section">
        <div className="process-layout">
          <div className="process-sticky">
            <p className="eyebrow">Four stages</p>
            <h2 className="section-title">A clear<br />path forward.</h2>
            <p className="approach-flow">Understand → Explore → Evaluate → Decide</p>
            <div className="rising-building">
              {Array.from({ length: 7 }).map((_, i) => (
                <motion.i key={i} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} />
              ))}
            </div>
          </div>
          <div className="timeline">
            {approachSteps.map((step) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} className="timeline-step">
                  <span>{step.num}</span>
                  <div><h3>{step.title}</h3><p>{step.text}</p></div>
                  <Icon />
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </PageShell>
  );
}

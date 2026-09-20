import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/site-ui";
import { focusAreas } from "@/lib/site-data";

export const Route = createFileRoute("/focus")({
  head: () => ({ meta: [{ title: "What We Do — GAK Group" }] }),
  component: Focus,
});

function Focus() {
  return (
    <PageShell
      eyebrow="What we do"
      title={<>Our areas <em>of focus.</em></>}
      intro="Publicly identified specialisms, all working toward one thing: helping you explore property with clarity."
      variant="light"
    >
      <section className="section-pad services-section services-section--page">
        <div className="services-grid">
          {focusAreas.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.article
                key={service.title}
                className={`service-card ${service.className ?? ""}`}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
                whileHover={{ y: -8 }}
              >
                <div className="service-top"><span>{service.num}</span><Icon /></div>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <ArrowRight className="service-arrow" />
              </motion.article>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}

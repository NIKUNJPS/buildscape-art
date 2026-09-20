import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { PageShell, Reveal } from "@/components/site-ui";
import { partnerLogos } from "@/lib/gak-images";

export const Route = createFileRoute("/partners")({
  head: () => ({ meta: [{ title: "Channel Partners — GAK Properties" }] }),
  component: Partners,
});

function Partners() {
  return (
    <PageShell
      eyebrow="Our channel partners"
      title={<>Trusted by <em>2500+ partners.</em></>}
      intro="GAK Properties collaborates with Hyderabad's most respected developers and 2500+ channel partners to bring you the city's best residential and commercial opportunities."
      variant="light"
    >
      <section className="section-pad partners-page">
        <Reveal>
          <p className="section-intro partners-page-intro">A network built on trust — we work alongside leading builders and developers to secure high-potential properties for our clients.</p>
        </Reveal>
        <div className="partner-grid">
          {partnerLogos.map((p, i) => (
            <motion.div
              key={p.name}
              className="partner-tile"
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 6) * 0.05 }}
            >
              <img src={p.src} alt={p.name} loading="lazy" />
            </motion.div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}

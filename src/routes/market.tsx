import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, Building2 } from "lucide-react";
import { PageShell, Reveal } from "@/components/site-ui";
import { popularPlaces } from "@/lib/site-data";

export const Route = createFileRoute("/market")({
  head: () => ({ meta: [{ title: "Popular Locations — GAK Properties" }] }),
  component: Locations,
});

function Locations() {
  return (
    <PageShell
      eyebrow="Most popular places"
      title={<>Find flats in these <em>Hyderabad locations.</em></>}
      intro="From the Financial District to Kokapet and the Outer Ring Road corridor — explore Hyderabad's fastest-growing, highest-potential residential destinations."
    >
      <section className="section-pad places-section">
        <div className="places-grid">
          {popularPlaces.map((place, i) => (
            <motion.article
              key={place.name}
              className="place-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 3) * 0.08 }}
              whileHover="hover"
            >
              <motion.img variants={{ hover: { scale: 1.07 } }} transition={{ duration: 0.7 }} src={place.image} alt={`Property in ${place.name}, Hyderabad`} loading="lazy" />
              <div className="place-overlay" />
              <div className="place-meta">
                <span className="place-index">0{i + 1}</span>
                <h3>{place.name}</h3>
                <p>{place.note}</p>
              </div>
            </motion.article>
          ))}
        </div>

        <Reveal className="places-cta">
          <Building2 />
          <div>
            <h3>Not sure which location fits your goals?</h3>
            <p>Our advisors help you compare corridors, pricing and long-term potential — then find the property that aligns with your objectives.</p>
          </div>
          <Link to="/contact" className="places-cta-link">Talk to an advisor <ArrowRight /></Link>
        </Reveal>
      </section>
    </PageShell>
  );
}

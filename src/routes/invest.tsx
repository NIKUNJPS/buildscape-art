import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell, Reveal } from "@/components/site-ui";
import { investBenefits } from "@/lib/site-data";

export const Route = createFileRoute("/invest")({
  head: () => ({ meta: [{ title: "Why Invest in Hyderabad — GAK Properties" }] }),
  component: Invest,
});

function Invest() {
  return (
    <PageShell
      eyebrow="Why invest in Hyderabad"
      title={<>Hyderabad offers an <em>excellent opportunity.</em></>}
      intro="Rapid growth, strong infrastructure and an expanding commercial landscape make Hyderabad a smart, future-ready choice — with prices still competitive versus other metros."
    >
      <section className="section-pad invest-section">
        <Reveal className="invest-intro">
          <p className="body-large">
            Investing in real estate in Hyderabad offers excellent returns due to the city's rapid growth, strong infrastructure and expanding commercial landscape. Buying residential or commercial property along major corridors such as the Outer Ring Road, IT hubs or upcoming expressways can deliver significant long-term benefits. Whether you are planning purely for investment or looking to eventually occupy your own property, Hyderabad presents a smart and future-ready choice.
          </p>
        </Reveal>

        <div className="invest-grid">
          {investBenefits.map((b, i) => {
            const Icon = b.icon;
            return (
              <motion.article
                key={b.title}
                className="invest-card"
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="invest-card-num">0{i + 1}</div>
                <Icon />
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </motion.article>
            );
          })}
        </div>

        <Reveal className="invest-cta">
          <TrendingUp />
          <div>
            <h3>Ready to make a smart, future-ready investment?</h3>
            <p>Explore our curated residential and commercial opportunities across Hyderabad's fastest-growing corridors.</p>
          </div>
          <Button asChild size="lg" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest">
            <Link to="/projects">View projects <ArrowRight /></Link>
          </Button>
        </Reveal>
      </section>
    </PageShell>
  );
}

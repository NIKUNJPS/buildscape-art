import { createFileRoute } from "@tanstack/react-router";
import { Building2, Compass, MapPin } from "lucide-react";
import { PageShell, Reveal } from "@/components/site-ui";
import { locations } from "@/lib/site-data";

export const Route = createFileRoute("/market")({
  head: () => ({ meta: [{ title: "Our Market — GAK Group" }] }),
  component: Market,
});

function Market() {
  return (
    <PageShell
      eyebrow="Our market"
      title={<>Rooted in <em>Hyderabad.</em></>}
      intro="Hyderabad is our publicly identified headquarters and primary real-estate market, with activity in emerging residential districts."
    >
      <section className="section-pad market-section">
        <div className="market-grid">
          {locations.map((loc, index) => (
            <Reveal key={loc.name} className="market-card" delay={index * 0.08}>
              <span className="market-index">0{index + 1}</span>
              <MapPin />
              <h3>{loc.name}</h3>
              <p>{loc.note}</p>
            </Reveal>
          ))}
          <Reveal className="market-card market-note" delay={0.24}>
            <Compass />
            <h3>Hyderabad Real Estate</h3>
            <p>Specifically identified among GAK Group’s areas of specialization, spanning apartments, villas, plots and properties.</p>
          </Reveal>
        </div>

        <div className="map-block map-block--page">
          <div className="map-grid" />
          <div className="map-river" />
          <span className="map-pin"><i /><Building2 /></span>
          <div className="map-label">GAK Group<br /><small>Hyderabad, Telangana</small></div>
        </div>
      </section>
    </PageShell>
  );
}

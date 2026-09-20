import { createFileRoute } from "@tanstack/react-router";
import { PageShell, Reveal } from "@/components/site-ui";

export const Route = createFileRoute("/leadership")({
  head: () => ({ meta: [{ title: "Leadership — GAK Group" }] }),
  component: Leadership,
});

function Leadership() {
  return (
    <PageShell
      eyebrow="Leadership"
      title={<>The mind behind <em>the strategy.</em></>}
      intro="Public professional information identifies the leadership guiding GAK Group’s real-estate and advisory work."
    >
      <section className="section-pad leadership-section">
        <Reveal className="leadership-feature">
          <div className="leadership-monogram"><span>BA</span><i /></div>
          <div className="leadership-copy">
            <p className="eyebrow">Chief Executive Officer</p>
            <h3>Babu Anjaneiyalu</h3>
            <p className="body-large">Public professional information identifies Babu Anjaneiyalu as the CEO of GAK Group, associating his professional work with Hyderabad real estate, investment advisory and commercial real estate.</p>
            <div className="leadership-tags">
              <span>Hyderabad real estate</span>
              <span>Investment advisory</span>
              <span>Commercial real estate</span>
            </div>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}

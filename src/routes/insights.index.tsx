import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site-ui";
import { InsightCard } from "@/components/InsightCard";
import { insights } from "@/lib/insights-data";

export const Route = createFileRoute("/insights/")({
  head: () => ({
    meta: [
      { title: "Insights — Hyderabad Real Estate Guides & Market Reports | GAK Properties" },
      { name: "description", content: "Market reports, buyer's guides and due-diligence checklists for Hyderabad real estate from the GAK Properties desk." },
    ],
  }),
  component: InsightsIndex,
});

function InsightsIndex() {
  return (
    <PageShell
      eyebrow="Insights"
      title={<>Know the market <em>before you invest.</em></>}
      intro="Plain-English market reports, buyer's guides and due-diligence checklists from the GAK Properties desk."
    >
      <section className="section-pad insights-section">
        <div className="insight-grid">
          {insights.map((post, i) => (
            <InsightCard key={post.slug} post={post} index={i} />
          ))}
        </div>
      </section>
    </PageShell>
  );
}

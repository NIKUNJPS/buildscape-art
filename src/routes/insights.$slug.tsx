import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { InsightCard } from "@/components/InsightCard";
import { EnquiryForm } from "@/components/EnquiryForm";
import { findInsight, formatDate, insights, type Block } from "@/lib/insights-data";

export const Route = createFileRoute("/insights/$slug")({
  loader: ({ params }) => {
    const post = findInsight(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} | GAK Properties` },
          { name: "description", content: loaderData.excerpt },
          { property: "og:title", content: loaderData.title },
          { property: "og:description", content: loaderData.excerpt },
          { property: "og:image", content: loaderData.image },
          { property: "og:type", content: "article" },
        ]
      : [],
  }),
  component: InsightPage,
});

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2>{block.text}</h2>;
    case "p":
      return <p>{block.text}</p>;
    case "ul":
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "callout":
      return <aside className="article-callout">{block.text}</aside>;
    case "table":
      return (
        <div className="article-table">
          <table>
            <thead>
              <tr>{block.head.map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join("|")}>{row.map((c, i) => <td key={i}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "source":
      return (
        <p className="article-source">
          Source:{" "}
          <a href={block.url} target="_blank" rel="noreferrer noopener">
            {block.text} <ExternalLink />
          </a>
        </p>
      );
  }
}

function InsightPage() {
  const post = Route.useLoaderData();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const more = insights.filter((i) => i.slug !== post.slug);

  return (
    <motion.div className="article-page" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
      <motion.div className="article-progress" style={{ scaleX: progress }} />
      <header className="article-hero">
        <img src={post.image} alt="" className="article-hero-img" />
        <div className="article-hero-wash" />
        <div className="article-hero-inner">
          <Link to="/insights" className="text-link article-back"><ArrowLeft /> All insights</Link>
          <p className="eyebrow">{post.category}</p>
          <h1>{post.title}</h1>
          <p className="article-meta">
            GAK Properties desk · {formatDate(post.date)} · {post.readMins} min read
          </p>
        </div>
      </header>

      <article className="article-body">
        <p className="article-lede">{post.excerpt}</p>
        {post.body.map((block, i) => (
          <BlockView key={i} block={block} />
        ))}
        <p className="article-disclaimer">This article is general information, not financial or legal advice. Verify project details on the TS-RERA portal and consult your advisor before investing.</p>
      </article>

      <section className="section-pad lead-band">
        <div className="lead-inner">
          <div className="lead-copy">
            <p className="eyebrow">Talk to the desk</p>
            <h2 className="section-title">Have a question<br />about this?</h2>
          </div>
          <EnquiryForm variant="compact" cta="Ask an advisor" />
        </div>
      </section>

      <section className="section-pad insights-section">
        <div className="section-head">
          <div><p className="eyebrow">Keep reading</p><h2 className="section-title">More insights</h2></div>
        </div>
        <div className="insight-grid insight-grid--two">
          {more.map((p, i) => (
            <InsightCard key={p.slug} post={p} index={i} />
          ))}
        </div>
      </section>
    </motion.div>
  );
}

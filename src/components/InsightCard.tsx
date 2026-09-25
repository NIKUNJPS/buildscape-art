"use client";

import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site-ui";
import { formatDate, type Insight } from "@/lib/insights-data";

export function InsightCard({ post, index = 0 }: { post: Insight; index?: number }) {
  return (
    <Reveal delay={index * 0.08} className="insight-card-wrap">
      <Link to="/insights/$slug" params={{ slug: post.slug }} className="insight-card">
        <div className="insight-card-img">
          <img src={post.image} alt="" loading="lazy" />
          <span>{post.category}</span>
        </div>
        <div className="insight-card-body">
          <small>
            {formatDate(post.date)} · {post.readMins} min read
          </small>
          <h3>{post.title}</h3>
          <p>{post.excerpt}</p>
          <span className="insight-card-more">
            Read article <ArrowRight />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

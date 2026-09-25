"use client";

import { Link } from "@tanstack/react-router";
import { ArrowUp, Facebook, Instagram, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { contactPhone, navItems } from "@/lib/site-data";
import { brand } from "@/lib/gak-images";

const socials: Array<[typeof Instagram, string]> = [
  [Instagram, "Instagram"],
  [Linkedin, "LinkedIn"],
  [Facebook, "Facebook"],
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <img src={brand.gakLogo} alt="GAK Properties" className="footer-logo" width={300} height={300} loading="lazy" />
          <p className="footer-line">
            Real Estate.
            <br />
            Strategic Thinking.
            <br />
            Informed Decisions.
          </p>
          <div className="footer-socials">
            {socials.map(([Icon, label]) => (
              <a href="#" key={label} aria-label={label} onClick={(e) => e.preventDefault()}>
                <Icon />
              </a>
            ))}
          </div>
        </div>
        <nav className="footer-nav" aria-label="Footer navigation">
          <span>Explore</span>
          {navItems.map((item) => (
            <Link key={item.to} to={item.to} className="footer-nav-link" activeOptions={{ exact: item.to === "/" }} activeProps={{ className: "footer-nav-link footer-nav-link--active" }}>
              {item.label}
            </Link>
          ))}
          <Link to="/insights" className="footer-nav-link" activeProps={{ className: "footer-nav-link footer-nav-link--active" }}>
            Insights
          </Link>
        </nav>
        <div className="footer-contact">
          <span>Reach us</span>
          <p>Hyderabad, Telangana, India</p>
          <a href={`tel:${contactPhone.tel}`} className="footer-contact-link">{contactPhone.display}</a>
          <a href={`https://wa.me/${contactPhone.whatsapp}`} target="_blank" rel="noreferrer noopener" className="footer-contact-link">WhatsApp the desk</a>
          <p>Strategic Wealth Advisory Firm</p>
          <p className="footer-tagline-strong">With You Always, All Ways!</p>
        </div>
      </div>
      <p className="footer-fine">
        Property prices, availability, specifications and regulatory information may change. Buyers and investors should independently verify all relevant project, legal, financial and regulatory information before making a decision.
      </p>
      <div className="footer-bottom">
        <span>© 2026 GAK Properties. All rights reserved.</span>
        <span className="footer-credit">
          Developed by{" "}
          <a href="https://www.avexiainnovations.com" target="_blank" rel="noreferrer noopener">
            Avexia Innovations Pvt Ltd
          </a>
        </span>
        <Button asChild variant="ghost" size="icon">
          <a href="#top" aria-label="Back to top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <ArrowUp />
          </a>
        </Button>
      </div>
    </footer>
  );
}

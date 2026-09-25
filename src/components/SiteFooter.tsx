"use client";

import { Link } from "@tanstack/react-router";
import { ArrowUp, Facebook, Instagram, Linkedin, MapPin, MessageCircle, Phone } from "lucide-react";
import { contactPhone, navItems, office } from "@/lib/site-data";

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
          <p className="footer-word">GAK <b>Properties</b></p>
          <p className="footer-line">Real estate. Strategic thinking. Informed decisions.</p>
          <p className="footer-tagline-strong">With You Always, All Ways!</p>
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
          <div className="footer-nav-grid">
            {navItems.map((item) => (
              <Link key={item.to} to={item.to} className="footer-nav-link" activeOptions={{ exact: item.to === "/" }} activeProps={{ className: "footer-nav-link footer-nav-link--active" }}>
                {item.label}
              </Link>
            ))}
            <Link to="/insights" className="footer-nav-link" activeProps={{ className: "footer-nav-link footer-nav-link--active" }}>
              Insights
            </Link>
          </div>
        </nav>
        <div className="footer-contact">
          <span>Reach us</span>
          <a href={office.directions} target="_blank" rel="noreferrer noopener" className="footer-contact-row">
            <MapPin />
            <em>{office.short}</em>
          </a>
          <a href={`tel:${contactPhone.tel}`} className="footer-contact-row">
            <Phone />
            <em>{contactPhone.display}</em>
          </a>
          <a href={`https://wa.me/${contactPhone.whatsapp}`} target="_blank" rel="noreferrer noopener" className="footer-contact-row">
            <MessageCircle />
            <em>WhatsApp the desk</em>
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 GAK Properties · Hyderabad</span>
        <span className="footer-fine">Prices, availability and specifications may change. Verify all project and regulatory details before investing.</span>
        <span className="footer-credit">
          Developed by{" "}
          <a href="https://www.avexiainnovations.com" target="_blank" rel="noreferrer noopener">
            Avexia Innovations Pvt Ltd
          </a>
        </span>
        <a href="#top" className="footer-top-btn" aria-label="Back to top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
          <ArrowUp />
        </a>
      </div>
    </footer>
  );
}

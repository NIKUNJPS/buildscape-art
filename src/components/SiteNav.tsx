"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/site-ui";
import { navItems } from "@/lib/site-data";

export function SiteNav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-nav">
        <BrandMark />
        <nav className="hidden items-center gap-6 xl:flex 2xl:gap-8" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="nav-link"
              activeProps={{ className: "nav-link nav-link--active" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Button asChild variant="outline" className="hidden h-11 border-primary/45 bg-primary/5 px-5 text-xs uppercase tracking-widest text-foreground hover:bg-primary hover:text-primary-foreground sm:inline-flex">
          <Link to="/contact">
            Talk to an advisor <ArrowRight />
          </Link>
        </Button>
        <Button variant="ghost" size="icon" className="xl:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <Menu />
        </Button>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            className="mobile-menu"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
          >
            <Button variant="ghost" size="icon" className="absolute right-6 top-6" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <X />
            </Button>
            {navItems.map((item, index) => (
              <motion.div key={item.to} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: index * 0.05 }}>
                <Link to={item.to} onClick={() => setMenuOpen(false)} className="font-display text-4xl uppercase text-foreground" activeProps={{ className: "font-display text-4xl uppercase text-primary" }} activeOptions={{ exact: item.to === "/" }}>
                  {item.label}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

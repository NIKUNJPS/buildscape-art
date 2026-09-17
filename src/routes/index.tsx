import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useScroll, useSpring } from "motion/react";
import Lenis from "lenis";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Compass,
  DraftingCompass,
  Facebook,
  Gauge,
  HardHat,
  Instagram,
  Landmark,
  Leaf,
  Linkedin,
  Menu,
  MoveRight,
  Quote,
  Ruler,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import heroTower from "@/assets/hero-tower.jpg";
import projectVilla from "@/assets/project-villa.jpg";
import projectAtrium from "@/assets/project-atrium.jpg";
import projectCoast from "@/assets/project-coast.jpg";
import teamArjun from "@/assets/team-arjun.jpg";
import teamMira from "@/assets/team-mira.jpg";
import teamRohan from "@/assets/team-rohan.jpg";

const BlueprintScene = lazy(() => import("@/components/BlueprintScene").then((m) => ({ default: m.BlueprintScene })));
const SiteChat = lazy(() => import("@/components/SiteChat").then((m) => ({ default: m.SiteChat })));

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Aureon Build — Construction & Real Estate" },
      { name: "description", content: "Aureon Build creates landmark residential, commercial, and mixed-use developments with exacting craft." },
      { property: "og:title", content: "Aureon Build — Construction & Real Estate" },
      { property: "og:description", content: "Building enduring places through design, engineering, and disciplined delivery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const navItems = ["Home", "About", "Services", "Projects", "Process", "Team", "Contact"];

const services = [
  { icon: HardHat, num: "01", title: "Construction", text: "End-to-end execution shaped by rigorous engineering, transparent control, and uncompromising craft.", className: "md:col-span-2" },
  { icon: DraftingCompass, num: "02", title: "Architecture", text: "Distinctive spaces designed around context, purpose, and enduring value." },
  { icon: Ruler, num: "03", title: "Interiors", text: "Material-rich environments resolved to the final millimetre." },
  { icon: Building2, num: "04", title: "Real Estate", text: "Future-ready residential and commercial developments in high-growth locations." },
  { icon: Landmark, num: "05", title: "Renovation", text: "Sensitive transformation that preserves character while improving performance." },
  { icon: Compass, num: "06", title: "Project Management", text: "One accountable team coordinating cost, schedule, quality, and risk." },
];

const projects = [
  { name: "Aurelia House", location: "Alibaug, India", category: "Residential", year: "2026", image: projectVilla, specs: ["42,000 sq ft", "18 months", "LEED Gold"], copy: "A terraced private residence drawn into its coastal landscape, balancing deep overhangs with panoramic glazing." },
  { name: "Meridian Forum", location: "Bengaluru, India", category: "Commercial", year: "2025", image: projectAtrium, specs: ["680,000 sq ft", "32 months", "Net zero ready"], copy: "A high-performance workplace campus organized around a luminous, climate-responsive civic atrium." },
  { name: "The Terraces", location: "Goa, India", category: "Mixed Use", year: "2027", image: projectCoast, specs: ["1.2M sq ft", "48 months", "64% landscape"], copy: "A walkable hillside neighborhood that layers residences, hospitality, and public gardens toward the sea." },
];

const processSteps = [
  ["01", "Planning", "We establish the brief, viability, site intelligence, and measurable project outcomes."],
  ["02", "Design", "Architecture and engineering advance together through coordinated digital models."],
  ["03", "Approval", "Specialist teams navigate permissions, compliance, procurement, and mobilization."],
  ["04", "Construction", "Precision planning meets disciplined site execution, reporting, and quality control."],
  ["05", "Handover", "Commissioned, documented, and delivered with ongoing post-occupancy support."],
];

const team = [
  { name: "Arjun Mehta", role: "Founder & Design Principal", image: teamArjun, bio: "Three decades shaping landmark developments across Asia." },
  { name: "Mira Shah", role: "Director, Engineering", image: teamMira, bio: "Structural innovation grounded in safety and constructability." },
  { name: "Rohan Kapoor", role: "Director, Projects", image: teamRohan, bio: "Leads complex programs from first sketch through handover." },
];

function useCounter(value: number, suffix = "") {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const total = 55;
    const tick = () => {
      frame += 1;
      setCount(Math.round((1 - Math.pow(1 - frame / total, 3)) * value));
      if (frame < total) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, value]);
  return <span ref={ref}>{count}{suffix}</span>;
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 42 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

function CounterStat({ value, suffix, label, className = "stat", icon: Icon }: { value: number; suffix: string; label: string; className?: string; icon?: typeof Award }) {
  return <div className={className}>{Icon ? <Icon /> : null}<strong>{useCounter(value, suffix)}</strong><span>{label}</span></div>;
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <a href="#home" className="group flex items-center gap-3" aria-label="Aureon Build home">
      <span className="brand-mark"><i /><i /><i /></span>
      {!compact ? <span className="font-display text-sm font-semibold uppercase text-foreground">Aureon <b className="font-normal text-primary">Build</b></span> : null}
    </a>
  );
}

function Preloader({ done }: { done: () => void }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const started = performance.now();
    let id = 0;
    const update = (now: number) => {
      const next = Math.min(100, Math.floor(((now - started) / 1550) * 100));
      setProgress(next);
      if (next < 100) id = requestAnimationFrame(update);
      else window.setTimeout(done, 350);
    };
    id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [done]);
  return (
    <motion.div className="preloader" exit={{ y: "-100%" }} transition={{ duration: 0.9, ease: [0.77, 0, 0.18, 1] }}>
      <div className="preloader-grid" />
      <div className="preloader-logo"><BrandMark /><div className="blueprint-line"><i style={{ width: `${progress}%` }} /></div></div>
      <span className="preloader-count">{String(progress).padStart(3, "0")}</span>
    </motion.div>
  );
}

function Index() {
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<(typeof projects)[number] | null>(null);
  const [testimonial, setTestimonial] = useState(0);
  const [formSent, setFormSent] = useState(false);
  const { scrollYProgress } = useScroll();
  const pageProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let id = 0;
    const raf = (time: number) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => setTestimonial((value) => (value + 1) % 3), 5200);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const dot = document.querySelector<HTMLElement>(".cursor-dot");
    const ring = document.querySelector<HTMLElement>(".cursor-ring");
    if (!dot || !ring) return;
    const move = (event: MouseEvent) => {
      dot.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
      ring.animate({ transform: `translate3d(${event.clientX}px,${event.clientY}px,0)` }, { duration: 420, fill: "forwards" });
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <main className="site-shell">
      <AnimatePresence>{!loaded ? <Preloader done={() => setLoaded(true)} /> : null}</AnimatePresence>
      <motion.div className="page-progress" style={{ scaleX: pageProgress }} />
      <div className="cursor-dot" /><div className="cursor-ring" />

      <header className="site-nav">
        <BrandMark />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => <a key={item} href={`#${item.toLowerCase()}`} className="nav-link">{item}</a>)}
        </nav>
        <Button asChild variant="outline" className="hidden h-11 border-primary/45 bg-primary/5 px-5 text-xs uppercase tracking-widest text-foreground hover:bg-primary hover:text-primary-foreground sm:inline-flex">
          <a href="#contact">Start a project <ArrowRight /></a>
        </Button>
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></Button>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div className="mobile-menu" initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }} exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}>
            <Button variant="ghost" size="icon" className="absolute right-6 top-6" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></Button>
            {navItems.map((item, index) => <motion.a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: index * 0.06 }} className="font-display text-4xl text-foreground">{item}</motion.a>)}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <section id="home" className="hero-section">
        <img src={heroTower} alt="Aureon luxury tower at golden hour" width={1920} height={1280} className="hero-image" />
        <div className="hero-wash" />
        <Suspense fallback={null}><BlueprintScene /></Suspense>
        <div className="blueprint-grid" />
        <div className="hero-content">
          <motion.p initial={{ opacity: 0 }} animate={loaded ? { opacity: 1 } : {}} transition={{ delay: 0.3 }} className="eyebrow">Constructing permanence · Since 1998</motion.p>
          <h1 className="hero-title">
            {["Building", "Tomorrow,"].map((word, i) => <motion.span key={word} initial={{ y: 100, opacity: 0, filter: "blur(14px)" }} animate={loaded ? { y: 0, opacity: 1, filter: "blur(0px)" } : {}} transition={{ delay: 0.18 + i * 0.12, duration: 0.9 }}>{word}</motion.span>)}
            <motion.span className="accent-text" initial={{ y: 100, opacity: 0, filter: "blur(14px)" }} animate={loaded ? { y: 0, opacity: 1, filter: "blur(0px)" } : {}} transition={{ delay: 0.42, duration: 0.9 }}>Today.</motion.span>
          </h1>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 24 }} animate={loaded ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.75 }}>
            <Button asChild size="lg" className="magnetic-btn h-13 rounded-none px-7 text-xs uppercase tracking-widest"><a href="#projects">Explore projects <MoveRight /></a></Button>
            <Button asChild size="lg" variant="outline" className="h-13 rounded-none border-foreground/30 bg-background/10 px-7 text-xs uppercase tracking-widest backdrop-blur-md hover:bg-foreground hover:text-background"><a href="#contact">Get a quote</a></Button>
          </motion.div>
        </div>
        <div className="hero-index"><span>18°31' N</span><span>073°51' E</span></div>
        <a href="#about" className="scroll-cue"><span>Scroll to discover</span><ArrowDown /></a>
      </section>

      <section id="about" className="section-pad about-section">
        <div className="section-number">01 / Legacy</div>
        <div className="about-grid">
          <Reveal className="about-copy">
            <p className="eyebrow">Built to outlast the moment</p>
            <h2 className="section-title">We don’t just shape skylines. <em>We shape how life unfolds.</em></h2>
            <p className="body-large">Aureon brings architecture, engineering, and execution under one roof. Every decision is measured against one standard: will it still matter decades from now?</p>
          </Reveal>
          <Reveal className="legacy-image-wrap">
            <img src={projectAtrium} alt="Completed Aureon commercial atrium" width={1408} height={1008} loading="lazy" className="legacy-image" />
            <div className="image-label"><span>Meridian Forum</span><small>Completed 2025</small></div>
          </Reveal>
        </div>
        <div className="stats-grid">
          {[[28, "+", "Years of practice"], [146, "", "Projects delivered"], [18, "M", "Sq. ft. developed"], [12, "", "Cities shaped"]].map(([value, suffix, label]) => <CounterStat key={label as string} value={value as number} suffix={suffix as string} label={label as string} />)}
        </div>
      </section>

      <section id="services" className="section-pad services-section">
        <div className="section-head"><div><p className="eyebrow">One integrated practice</p><h2 className="section-title">From first line<br />to final key.</h2></div><p className="section-intro">Specialists working as one team, protecting the original idea through every stage of delivery.</p></div>
        <div className="services-grid">
          {services.map((service, index) => { const Icon = service.icon; return (
            <motion.article key={service.title} className={`service-card ${service.className ?? ""}`} initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.07 }} whileHover={{ y: -8, rotateX: 2, rotateY: -2 }}>
              <div className="service-top"><span>{service.num}</span><Icon /></div><h3>{service.title}</h3><p>{service.text}</p><ArrowRight className="service-arrow" />
            </motion.article>
          ); })}
        </div>
      </section>

      <section id="projects" className="section-pad projects-section">
        <div className="section-head"><div><p className="eyebrow">Selected portfolio</p><h2 className="section-title">Landmarks,<br /><em>not templates.</em></h2></div><p className="section-intro">Drag or scroll through a selection of places designed for lasting value.</p></div>
        <div className="project-rail">
          {projects.map((project, index) => (
            <motion.article className="project-card" key={project.name} whileHover="hover" onClick={() => setSelectedProject(project)}>
              <motion.img variants={{ hover: { scale: 1.045 } }} transition={{ duration: 0.7 }} src={project.image} alt={`${project.name} in ${project.location}`} width={1408} height={1008} loading="lazy" />
              <div className="project-overlay" /><span className="project-count">0{index + 1}</span>
              <div className="project-meta"><div><small>{project.category} · {project.year}</small><h3>{project.name}</h3><p>{project.location}</p></div><Button size="icon" aria-label={`View ${project.name}`}><ArrowRight /></Button></div>
            </motion.article>
          ))}
        </div>
      </section>

      <section id="process" className="section-pad process-section">
        <div className="section-number">04 / Process</div>
        <div className="process-layout">
          <div className="process-sticky"><p className="eyebrow">How we build</p><h2 className="section-title">Clarity at<br />every stage.</h2><div className="rising-building">{Array.from({ length: 7 }).map((_, i) => <motion.i key={i} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} />)}</div></div>
          <div className="timeline">
            {processSteps.map(([num, title, text], index) => <Reveal key={title} className="timeline-step"><span>{num}</span><div><h3>{title}</h3><p>{text}</p></div><CircleDot /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section-pad tech-section">
        <div className="tech-core"><div className="orbit orbit-one"><i /><i /><i /></div><div className="orbit orbit-two"><i /><i /></div><Leaf /><span>Built<br />better</span></div>
        <div className="tech-content"><p className="eyebrow">Technology & sustainability</p><h2 className="section-title">Intelligence is<br />the new material.</h2><p className="body-large">We unite digital precision with lower-impact systems to make buildings perform better throughout their life.</p>
          <div className="tech-list">{[[Gauge, "BIM coordination"], [Compass, "Drone intelligence"], [Leaf, "Green materials"], [Building2, "Smart building systems"]].map(([Icon, text]) => { const I = Icon as typeof Gauge; return <div key={text as string}><I /><span>{text as string}</span></div>; })}</div>
        </div>
      </section>

      <section id="team" className="section-pad team-section">
        <div className="section-head"><div><p className="eyebrow">Leadership</p><h2 className="section-title">The minds behind<br /><em>the structures.</em></h2></div><p className="section-intro">Designers, engineers, and builders united by curiosity and accountability.</p></div>
        <div className="team-grid">{team.map((person) => <article className="team-card" key={person.name}><img src={person.image} alt={`${person.name}, ${person.role}`} width={912} height={1104} loading="lazy" /><div className="team-shade" /><div className="team-info"><p>{person.role}</p><h3>{person.name}</h3><span>{person.bio}</span><a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label={`${person.name} on LinkedIn`}><Linkedin /></a></div></article>)}</div>
      </section>

      <section className="testimonial-section">
        <Quote className="quote-mark" />
        <div className="testimonial-index">0{testimonial + 1} / 03</div>
        <AnimatePresence mode="wait">
          <motion.blockquote key={testimonial} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}>
            “{[
              "Aureon understood that restraint can be more powerful than spectacle. They delivered a home with presence, warmth, and remarkable calm.",
              "Their control of detail—from the structural grid to the handover—made an ambitious workplace feel inevitable.",
              "The project remained true to its design intent while meeting every commercial milestone. That balance is rare.",
            ][testimonial]}”
            <footer>{["Devika Rao · Private Client", "Nikhil Sethi · Meridian Group", "Elena Costa · Arca Hospitality"][testimonial]}</footer>
          </motion.blockquote>
        </AnimatePresence>
        <div className="testimonial-controls"><Button variant="outline" size="icon" onClick={() => setTestimonial((testimonial + 2) % 3)} aria-label="Previous testimonial"><ChevronLeft /></Button><Button variant="outline" size="icon" onClick={() => setTestimonial((testimonial + 1) % 3)} aria-label="Next testimonial"><ChevronRight /></Button></div>
      </section>

      <section className="performance-section">
        <div className="dust-field">{Array.from({ length: 16 }).map((_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</div>
        {[ [ShieldCheck, 98, "%", "On-time delivery"], [Award, 24, "", "Design awards"], [HardHat, 5, "M", "Safe work hours"], [Check, 96, "%", "Client satisfaction"] ].map(([Icon, value, suffix, label]) => <CounterStat className="performance-stat" key={label as string} icon={Icon as typeof Award} value={value as number} suffix={suffix as string} label={label as string} />)}
      </section>

      <section id="contact" className="contact-section">
        <div className="contact-copy"><p className="eyebrow">Begin a conversation</p><h2 className="section-title">What will we<br /><em>build together?</em></h2><p className="body-large">Tell us where you are in the journey. Our team will respond with the right questions.</p><div className="contact-address"><span>Studio 08, Makers District</span><span>Mumbai · Bengaluru · Goa</span><a href="mailto:studio@aureon.build">studio@aureon.build</a></div></div>
        <form className="quote-form" onSubmit={(event) => { event.preventDefault(); setFormSent(true); }}>
          <label><span>Name</span><input required name="name" placeholder="Your name" /></label>
          <label><span>Project type</span><select name="type" defaultValue=""><option value="" disabled>Select one</option><option>Residential</option><option>Commercial</option><option>Mixed use</option><option>Renovation</option></select></label>
          <label><span>Budget</span><select name="budget" defaultValue=""><option value="" disabled>Indicative range</option><option>₹2–5 Cr</option><option>₹5–15 Cr</option><option>₹15–50 Cr</option><option>₹50 Cr+</option></select></label>
          <label className="md:col-span-2"><span>Message</span><textarea required name="message" placeholder="Location, scale, ambition…" rows={4} /></label>
          <Button size="lg" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest md:col-span-2" type="submit">{formSent ? <><Check /> Enquiry received</> : <>Send enquiry <Send /></>}</Button>
        </form>
        <div className="map-block"><div className="map-grid" /><div className="map-river" /><span className="map-pin"><i /><Building2 /></span><div className="map-label">Aureon Studio<br /><small>Makers District, Mumbai</small></div></div>
      </section>

      <footer className="site-footer">
        <div className="footer-main"><BrandMark /><p>Architecture. Engineering.<br />Enduring value.</p><div className="footer-socials">{[[Instagram, "Instagram"], [Linkedin, "LinkedIn"], [Facebook, "Facebook"]].map(([Icon, label]) => { const I = Icon as typeof Instagram; return <a href="#home" key={label as string} aria-label={label as string}><I /></a>; })}</div></div>
        <div className="footer-bottom"><span>© 2026 Aureon Build. All rights reserved.</span><span>Designed for what lasts.</span><Button asChild variant="ghost" size="icon"><a href="#home" aria-label="Back to top"><ArrowUp /></a></Button></div>
      </footer>

      <Dialog open={Boolean(selectedProject)} onOpenChange={(open) => !open && setSelectedProject(null)}>
        <DialogContent className="project-dialog max-h-[92vh] max-w-5xl overflow-y-auto border-primary/30 p-0">
          {selectedProject ? <><div className="dialog-image"><img src={selectedProject.image} alt={selectedProject.name} width={1408} height={1008} /><div className="floorplan"><i /><i /><i /><i /></div></div><div className="dialog-copy"><p className="eyebrow">{selectedProject.category} · {selectedProject.year}</p><DialogTitle className="font-display text-4xl">{selectedProject.name}</DialogTitle><DialogDescription>{selectedProject.location}</DialogDescription><p>{selectedProject.copy}</p><div className="dialog-specs">{selectedProject.specs.map((spec) => <span key={spec}>{spec}</span>)}</div></div></> : null}
        </DialogContent>
      </Dialog>

      <Suspense fallback={null}><SiteChat /></Suspense>
    </main>
  );
}
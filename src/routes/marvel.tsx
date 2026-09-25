import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowDown, Box, Building2, Compass, Download, Expand, Eye, Layers, Leaf, MapPin, MapPinned, Moon, Ruler, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site-ui";
import { LeadForm } from "@/components/LeadForm";
import { crore, inr, marvel, marvelFeatures, marvelHighlights, marvelImages, marvelPlans, marvelSizes, marvelUnits, siteFacts } from "@/lib/marvel-data";

const MarvelTowers = lazy(() => import("@/components/marvel/MarvelTowers").then((m) => ({ default: m.MarvelTowers })));
const FloorPlan3D = lazy(() => import("@/components/marvel/FloorPlan3D").then((m) => ({ default: m.FloorPlan3D })));

export const Route = createFileRoute("/marvel")({
  head: () => ({
    meta: [
      { title: "Green Space Marvel, Puppalaguda — Twin 43-Floor Towers | GAK Properties" },
      { name: "description", content: "Explore Green Space Marvel by J-One Infra in 3D — premium 3 BHK residences (1890–2695 sq.ft) in twin 43-floor towers on 4.4 acres at Puppalaguda, West Hyderabad. Exclusive mandate by GAK Properties." },
      { property: "og:image", content: marvelImages.render },
    ],
  }),
  component: MarvelPage,
});

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    let id = 0;
    const total = 70;
    const tick = () => {
      frame += 1;
      setN((1 - Math.pow(1 - frame / total, 3)) * value);
      if (frame < total) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [inView, value]);
  const shown = decimals ? n.toFixed(decimals) : Math.round(n).toLocaleString("en-IN");
  return <span ref={ref}>{shown}</span>;
}

/* ------------------------------------------------------------------ */

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.22]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="marvel-hero">
      <motion.img src={marvelImages.render} alt="Green Space Marvel twin towers at dusk, Puppalaguda" className="marvel-hero-img" style={{ y: imgY, scale: imgScale }} />
      <div className="marvel-hero-wash" />
      <div className="marvel-hero-grid" />
      <motion.div className="marvel-hero-copy" style={{ y: copyY, opacity: copyOpacity }}>
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          GAK Properties · Current exclusive mandate
        </motion.p>
        <motion.div className="marvel-logo-reveal" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={{ delay: 0.35, duration: 1.3, ease: [0.77, 0, 0.18, 1] }}>
          <img src={marvelImages.logoLight} alt="Marvel" />
        </motion.div>
        <h1 className="marvel-hero-title">
          <motion.span initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }}>Live the extraordinary</motion.span>
          <motion.span className="marvel-copper" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.05, duration: 0.8 }}>at Puppalaguda.</motion.span>
        </h1>
        <motion.p className="marvel-hero-sub" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25 }}>
          Premium 3 BHK residences in West Hyderabad — twin 43-floor towers by {marvel.builder}, on 4.4 landscaped acres.
        </motion.p>
        <motion.div className="marvel-hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }}>
          <Button asChild size="lg" className="marvel-btn h-13 rounded-none px-7 text-xs uppercase tracking-widest">
            <a href="#explore-3d">Explore in 3D <Box /></a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-13 rounded-none border-foreground/35 bg-background/10 px-7 text-xs uppercase tracking-widest backdrop-blur-md hover:bg-foreground hover:text-background">
            <a href={marvel.brochure} download>Floor plans PDF <Download /></a>
          </Button>
        </motion.div>
        <motion.div className="marvel-hero-badges" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
          <span>RERA No. {marvel.rera}</span>
          <span><MapPin /> {marvel.location}</span>
        </motion.div>
      </motion.div>
      <motion.a href="#highlights" className="marvel-scroll" aria-label="Scroll to highlights" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
        <span>Scroll</span>
        <ArrowDown />
      </motion.a>
    </section>
  );
}

function Highlights() {
  return (
    <section id="highlights" className="marvel-highlights">
      <div className="marvel-stat-row">
        {marvelHighlights.map((h, i) => (
          <Reveal key={h.label} delay={i * 0.08} className="marvel-stat">
            <strong>
              <CountUp value={h.value} {...(h.decimals ? { decimals: h.decimals } : {})} />
            </strong>
            <span>{h.label}</span>
            <small>{h.note}</small>
          </Reveal>
        ))}
      </div>
      <div className="marvel-feature-row">
        {marvelFeatures.map((f, i) => (
          <Reveal key={f} delay={0.2 + i * 0.06} className="marvel-feature">
            {[<Building2 key="b" />, <Leaf key="l" />, <Compass key="c" />, <Layers key="y" />][i]}
            {f}
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function TowersExplorer() {
  const mounted = useMounted();
  const [floor, setFloor] = useState(27);
  const [tower, setTower] = useState<0 | 1>(0);
  const [focus, setFocus] = useState(false);
  const [dusk, setDusk] = useState(false);
  const [built, setBuilt] = useState(false);
  const typical = floor <= 39;

  const pickFloor = (f: number) => {
    setFloor(f);
    setFocus(true);
  };

  return (
    <section id="explore-3d" className="marvel-explorer">
      <div className="marvel-section-head">
        <div>
          <p className="eyebrow marvel-eyebrow">01 · The towers in 3D</p>
          <h2 className="section-title">Two towers.<br /><span className="marvel-copper">Forty-three floors.</span></h2>
        </div>
        <p className="section-intro">Watch Marvel rise floor by floor, then drag to orbit, scroll to zoom, and pick any floor in Block A or Block B to see where your home sits in the skyline.</p>
      </div>

      <div className="marvel-explorer-grid">
        <div className="marvel-stage">
          {mounted ? (
            <Suspense fallback={<div className="marvel-stage-loading">Loading 3D model…</div>}>
              <MarvelTowers floor={floor} tower={tower} focus={focus} dusk={dusk} onBuilt={() => setBuilt(true)} />
            </Suspense>
          ) : (
            <div className="marvel-stage-loading">Loading 3D model…</div>
          )}
          <div className="marvel-stage-hud">
            <span className={built ? "is-done" : ""}>{built ? "Structure complete · 43 floors" : "Rising floor by floor…"}</span>
            <span>Drag to orbit · Scroll to zoom</span>
          </div>
          <div className="marvel-stage-toggles">
            <button type="button" className={!dusk ? "is-on" : ""} onClick={() => setDusk(false)} aria-pressed={!dusk}><Sun /> Day</button>
            <button type="button" className={dusk ? "is-on" : ""} onClick={() => setDusk(true)} aria-pressed={dusk}><Moon /> Dusk</button>
          </div>
        </div>

        <aside className="marvel-panel">
          <p className="marvel-panel-label">Select tower</p>
          <div className="marvel-seg">
            {(["Block A", "Block B"] as const).map((b, i) => (
              <button key={b} type="button" className={tower === i ? "is-on" : ""} onClick={() => { setTower(i as 0 | 1); setFocus(true); }}>{b}</button>
            ))}
          </div>

          <p className="marvel-panel-label">Select floor</p>
          <div className="marvel-floor-readout">
            <strong>{String(floor).padStart(2, "0")}</strong>
            <div>
              <span>{typical ? "Typical floor" : "Upper floor"}</span>
              <small>≈ {Math.round(floor * marvel.floorHeightM)} m above ground level</small>
            </div>
          </div>
          <input className="marvel-range" type="range" min={1} max={marvel.floors} value={floor} onChange={(e) => pickFloor(Number(e.target.value))} aria-label="Floor" />
          <div className="marvel-range-scale"><span>1</span><span>22</span><span>43</span></div>

          <div className="marvel-panel-note">
            {typical ? (
              <p><b>10 homes on this floor</b> arranged around a central lobby core — east and west facing 3 BHK layouts from 1890 to 2695 sq.ft.</p>
            ) : (
              <p><b>Upper floors 40 – 43.</b> Layouts for the crown floors are shared on request — speak to the GAK desk.</p>
            )}
          </div>
          <div className="marvel-panel-actions">
            <a href="#floor-plans" className="text-link">See the floor plans <Layers /></a>
            {focus ? <button type="button" className="marvel-reset" onClick={() => setFocus(false)}>Full view</button> : null}
          </div>
        </aside>
      </div>
    </section>
  );
}

function TiltImage({ src, alt }: { src: string; alt: string }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sx = useSpring(rx, { stiffness: 160, damping: 18 });
  const sy = useSpring(ry, { stiffness: 160, damping: 18 });
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 16);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
  };
  return (
    <div className="marvel-tilt" onMouseMove={onMove} onMouseLeave={() => { rx.set(0); ry.set(0); }}>
      <motion.img src={src} alt={alt} style={{ rotateX: sx, rotateY: sy }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} />
    </div>
  );
}

function ZoomImage({ src, alt, onExpand }: { src: string; alt: string; onExpand?: () => void }) {
  const [origin, setOrigin] = useState("50% 50%");
  const [zoom, setZoom] = useState(false);
  return (
    <div
      className={`marvel-zoom${zoom ? " is-zoomed" : ""}`}
      onMouseEnter={() => setZoom(true)}
      onMouseLeave={() => setZoom(false)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      <motion.img key={src} src={src} alt={alt} style={{ transformOrigin: origin }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} />
      {onExpand ? (
        <button type="button" className="marvel-expand" onClick={onExpand} aria-label="View full screen"><Expand /></button>
      ) : null}
    </div>
  );
}

function FloorPlans({ onExpand }: { onExpand: (src: string, alt: string) => void }) {
  const mounted = useMounted();
  const [size, setSize] = useState(marvelSizes[0]!);
  const [facing, setFacing] = useState<"East" | "West">("East");
  const [view, setView] = useState<"3d" | "iso" | "2d">("3d");
  const unit = marvelUnits.find((u) => u.size === size && u.facing === facing) ?? marvelUnits[0]!;
  const otp = unit.size * marvel.otpPrice;
  const clp = unit.size * marvel.clpPrice;

  return (
    <section id="floor-plans" className="marvel-plans">
      <div className="marvel-section-head">
        <div>
          <p className="eyebrow marvel-eyebrow">02 · Floor plans</p>
          <h2 className="section-title">Your home,<br /><span className="marvel-copper">in three dimensions.</span></h2>
        </div>
        <p className="section-intro">Every 3 BHK layout, east or west facing. Spin the plan in 3D, study the furnished isometric, or zoom into the architect's drawing.</p>
      </div>

      <div className="marvel-plan-controls">
        <div>
          <p className="marvel-panel-label">Super built-up area</p>
          <div className="marvel-seg marvel-seg--wide">
            {marvelSizes.map((s) => (
              <button key={s} type="button" className={size === s ? "is-on" : ""} onClick={() => setSize(s)}>{s.toLocaleString("en-IN")} <small>sq.ft</small></button>
            ))}
          </div>
        </div>
        <div>
          <p className="marvel-panel-label">Facing</p>
          <div className="marvel-seg">
            {(["East", "West"] as const).map((f) => (
              <button key={f} type="button" className={facing === f ? "is-on" : ""} onClick={() => setFacing(f)}>{f}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="marvel-panel-label">View</p>
          <div className="marvel-seg">
            <button type="button" className={view === "3d" ? "is-on" : ""} onClick={() => setView("3d")}><Box /> 3D</button>
            <button type="button" className={view === "iso" ? "is-on" : ""} onClick={() => setView("iso")}><Eye /> Isometric</button>
            <button type="button" className={view === "2d" ? "is-on" : ""} onClick={() => setView("2d")}><Ruler /> Blueprint</button>
          </div>
        </div>
      </div>

      <div className="marvel-plan-grid">
        <div className="marvel-plan-stage">
          {view === "3d" ? (
            mounted ? (
              <Suspense fallback={<div className="marvel-stage-loading">Loading 3D plan…</div>}>
                <FloorPlan3D unitId={unit.id} />
              </Suspense>
            ) : (
              <div className="marvel-stage-loading">Loading 3D plan…</div>
            )
          ) : view === "iso" ? (
            <TiltImage key={unit.id} src={unit.iso} alt={`Isometric view of unit plan ${unit.id}`} />
          ) : (
            <ZoomImage src={unit.plan} alt={`Unit plan ${unit.id} — 3BHK ${unit.facing} facing, ${unit.size} sq.ft`} onExpand={() => onExpand(unit.plan, `Unit plan ${unit.id}`)} />
          )}
          <span className="marvel-plan-tag">{view === "3d" ? "Drag to rotate · scroll to zoom" : view === "iso" ? "Move to tilt" : "Hover to magnify"}</span>
        </div>

        <aside className="marvel-panel marvel-unit-card">
          <AnimatePresence mode="wait">
            <motion.div key={unit.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
              <p className="marvel-panel-label">Typical floor · Unit plan {unit.id}</p>
              <h3 className="marvel-unit-title">3 BHK <span>· {unit.facing} facing</span></h3>
              <p className="marvel-unit-size"><CountUp key={unit.size} value={unit.size} /> <small>sq.ft SBUA</small></p>
              <ul className="marvel-unit-specs">
                <li><span>Blocks</span>A &amp; B</li>
                <li><span>Floors</span>1 – 39 (typical)</li>
                <li><span>Unit no.</span>{unit.id} on every typical floor</li>
              </ul>
              <div className="marvel-price">
                <div className="marvel-price-otp">
                  <span>OTP · ₹{marvel.otpPrice.toLocaleString("en-IN")}/sq.ft</span>
                  <strong>{crore(otp)}</strong>
                  <small>{inr(otp)}</small>
                </div>
                <div className="marvel-price-clp">
                  <span>CLP · ₹{marvel.clpPrice.toLocaleString("en-IN")}/sq.ft</span>
                  <strong>{crore(clp)}</strong>
                  <small>{inr(clp)}</small>
                </div>
              </div>
              <p className="marvel-save">Save <b>{inr(clp - otp)}</b> with the one-time payment plan.</p>
              <p className="marvel-fine">Indicative basic cost (SBUA × rate). Excludes GST, registration, parking, amenities and other charges. Subject to change — confirm with the GAK desk.</p>
            </motion.div>
          </AnimatePresence>
          <div className="marvel-unit-actions">
            <Button asChild size="lg" className="marvel-btn h-12 w-full rounded-none text-xs uppercase tracking-widest">
              <a href="#enquire">Enquire about unit {unit.id} <MapPinned /></a>
            </Button>
            <a href={marvel.brochure} download className="text-link">Download all floor plans <Download /></a>
          </div>
        </aside>
      </div>
    </section>
  );
}

function MasterPlans({ onExpand }: { onExpand: (src: string, alt: string) => void }) {
  const [tab, setTab] = useState(marvelPlans[0]!.key);
  const plan = marvelPlans.find((p) => p.key === tab) ?? marvelPlans[0]!;
  return (
    <section className="marvel-master">
      <div className="marvel-section-head">
        <div>
          <p className="eyebrow marvel-eyebrow">03 · Master plan</p>
          <h2 className="section-title">4.4 acres,<br /><span className="marvel-copper">planned to breathe.</span></h2>
        </div>
        <p className="section-intro">Generous setbacks, a landscaped podium and a central pool deck between the towers — 21,517 sq.yds designed around open space.</p>
      </div>
      <div className="marvel-master-grid">
        <div>
          <div className="marvel-seg marvel-seg--tabs">
            {marvelPlans.map((p) => (
              <button key={p.key} type="button" className={tab === p.key ? "is-on" : ""} onClick={() => setTab(p.key)}>{p.label}</button>
            ))}
          </div>
          <div className="marvel-master-stage">
            <ZoomImage src={plan.src} alt={`${plan.label} — Green Space Marvel`} onExpand={() => onExpand(plan.src, plan.label)} />
          </div>
          <p className="marvel-master-caption">{plan.caption}</p>
        </div>
        <dl className="marvel-facts">
          {siteFacts.map(([k, v], i) => (
            <Reveal key={k} delay={i * 0.05} className="marvel-fact">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Gallery({ onExpand }: { onExpand: (src: string, alt: string) => void }) {
  return (
    <section className="marvel-gallery">
      <Reveal className="marvel-gallery-card marvel-gallery-card--tall">
        <button type="button" onClick={() => onExpand(marvelImages.render, "Green Space Marvel — architectural render")}>
          <img src={marvelImages.render} alt="Green Space Marvel architectural render with clubhouse" loading="lazy" />
          <span>Twin towers &amp; clubhouse</span>
        </button>
      </Reveal>
      <Reveal delay={0.1} className="marvel-gallery-card">
        <button type="button" onClick={() => onExpand(marvelImages.poster, "Green Space Marvel — launch highlights")}>
          <img src={marvelImages.poster} alt="Green Space Marvel launch highlights and pricing" loading="lazy" />
          <span>Launch highlights</span>
        </button>
      </Reveal>
      <Reveal delay={0.2} className="marvel-gallery-quote">
        <img src={marvelImages.logoLight} alt="Marvel" />
        <p>“A 1,35,000 sq.ft clubhouse, an eco-friendly floor concept and east &amp; west facing views that inspire.”</p>
        <span>Developed by {marvel.builder} · Marketed exclusively by GAK Properties</span>
      </Reveal>
    </section>
  );
}

function Lightbox({ item, onClose }: { item: { src: string; alt: string } | null; onClose: () => void }) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);
  return (
    <AnimatePresence>
      {item ? (
        <motion.div className="marvel-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} role="dialog" aria-label={item.alt}>
          <motion.img src={item.src} alt={item.alt} initial={{ scale: 0.92 }} animate={{ scale: 1 }} exit={{ scale: 0.92 }} onClick={(e) => e.stopPropagation()} />
          <button type="button" className="marvel-lightbox-close" onClick={onClose} aria-label="Close"><X /></button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function MarvelPage() {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const expand = (src: string, alt: string) => setLightbox({ src, alt });

  return (
    <div className="marvel-page">
      <Hero />
      <Highlights />
      <TowersExplorer />
      <FloorPlans onExpand={expand} />
      <MasterPlans onExpand={expand} />
      <Gallery onExpand={expand} />

      <section id="enquire" className="section-pad lead-band marvel-enquire">
        <Reveal className="lead-inner">
          <div className="lead-copy">
            <img src={marvelImages.logoDark} alt="Marvel" className="marvel-enquire-logo" />
            <p className="eyebrow">Private preview · Site visits open</p>
            <h2 className="section-title">Book your<br />Marvel site visit.</h2>
            <p className="marvel-enquire-rera">RERA No. {marvel.rera} · {marvel.location}</p>
          </div>
          <LeadForm cta="Book site visit" interest="Green Space Marvel" />
        </Reveal>
      </section>

      <section className="marvel-disclaimer">
        <p>
          Images are artistic impressions and the 3D model is an interactive illustration, not to scale. Areas might change as per elevation, structural and MEP co-ordination. Prices are indicative and exclude statutory and other charges. Buyers should verify all project, legal and regulatory details (RERA No. {marvel.rera}) before making a decision.
        </p>
        <Link to="/projects" className="text-link">See all GAK projects</Link>
      </section>

      <Lightbox item={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}

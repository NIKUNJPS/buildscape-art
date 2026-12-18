import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import {
  ArrowRight,
  BedDouble,
  Box,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LandPlot,
  Layers,
  Leaf,
  MapPin,
  MapPinned,
  MessageCircle,
  Moon,
  Pause,
  Play,
  MousePointerClick,
  Phone,
  Ruler,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountUp, Reveal } from "@/components/site-ui";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Clubhouse } from "@/components/marvel/Clubhouse";
import { FloorExplorer } from "@/components/marvel/FloorExplorer";
import { contactPhone, projects } from "@/lib/site-data";
import { createSunClock, formatHour, notifySunClock, phaseOf, subscribeSunClock, SUNRISE, SUNSET, type SunClock } from "@/lib/sun";
import { clubhouseFloors, crore, heroSlides, inr, marvel, marvelFeatures, marvelHighlights, marvelImages, marvelPlans, marvelSizes, marvelUnits, siteFacts, TYPICAL_TOP } from "@/lib/marvel-data";

const MarvelTowers = lazy(() => import("@/components/marvel/MarvelTowers").then((m) => ({ default: m.MarvelTowers })));
const FloorPlan3D = lazy(() => import("@/components/marvel/FloorPlan3D").then((m) => ({ default: m.FloorPlan3D })));

export const Route = createFileRoute("/marvel")({
  head: () => ({
    meta: [
      { title: "Green Space Marvel, Puppalaguda — Twin 43-Floor Towers | GAK Properties" },
      { name: "description", content: "Explore Green Space Marvel in 3D — premium 3 BHK residences (1890–2695 sq.ft) in twin 43-floor towers on 4.44 acres at Puppalaguda, West Hyderabad. Step inside any floor, pick a home and walk around it in 3D. Exclusive mandate by GAK Properties." },
      { property: "og:image", content: marvelImages.render },
    ],
  }),
  component: MarvelPage,
});

const mapQuery = "Green Space Marvel, Puppalaguda, Manikonda, Hyderabad";
const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`;
const mapDirections = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`;

const MENU = [
  { id: "overview", label: "Overview" },
  { id: "explore-3d", label: "3D Towers" },
  { id: "floor-plans", label: "Floor Plans" },
  { id: "master-plan", label: "Master Plan" },
  { id: "clubhouse", label: "Clubhouse" },
  { id: "specifications", label: "Specifications" },
  { id: "location", label: "Location" },
  { id: "details", label: "Details" },
];

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/* ------------------------------------------------------------------ hero carousel */

function HeroCarousel() {
  const ref = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = heroSlides.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const go = useCallback((d: number) => setSlide((s) => (s + d + count) % count), [count]);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => go(1), 6500);
    return () => window.clearTimeout(id);
  }, [slide, paused, go]);

  const s = heroSlides[slide]!;

  return (
    <section ref={ref} className="mv-hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="Green Space Marvel gallery">
      <motion.div className="mv-hero-slides" style={{ y: imgY }}>
        <AnimatePresence initial={false}>
          <motion.div key={s.src} className={`mv-slide mv-slide--${s.fit}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: "easeInOut" }}>
            {s.fit !== "cover" ? <img src={s.src} alt="" aria-hidden="true" className="mv-slide-backdrop" /> : null}
            <img src={s.src} alt={s.label} className="mv-slide-img" />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <div className="mv-hero-wash" />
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
          Premium 3 BHK residences in West Hyderabad — twin 43-floor towers on 4.4 landscaped acres.
        </motion.p>
        <motion.div className="marvel-hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }}>
          <Button asChild size="lg" className="marvel-btn h-13 rounded-none px-7 text-xs uppercase tracking-widest">
            <a href="#explore-3d">Step inside in 3D <Box /></a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-13 rounded-none px-7 text-xs uppercase tracking-widest">
            <a href="#enquire">Request brochure <FileText /></a>
          </Button>
        </motion.div>
        <motion.div className="marvel-hero-badges" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
          <span>RERA No. {marvel.rera}</span>
          <span><MapPin /> {marvel.location}</span>
        </motion.div>
      </motion.div>

      {/* Carousel controls — arrows top-right, progress + caption bottom */}
      <div className="mv-hero-arrows">
        <button type="button" onClick={() => go(-1)} aria-label="Previous slide"><ChevronLeft /></button>
        <button type="button" onClick={() => go(1)} aria-label="Next slide"><ChevronRight /></button>
      </div>
      <div className="mv-hero-foot">
        <AnimatePresence mode="wait">
          <motion.p key={s.label} className="mv-hero-caption" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <span>{String(slide + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span> {s.label}
          </motion.p>
        </AnimatePresence>
        <div className="mv-hero-bars" role="tablist">
          {heroSlides.map((h, i) => (
            <button key={h.src} type="button" role="tab" aria-selected={i === slide} aria-label={h.label} onClick={() => setSlide(i)} className={i === slide ? "is-on" : i < slide ? "is-done" : ""}>
              <i key={i === slide ? `${slide}-${paused}` : undefined} className={paused ? "is-paused" : ""} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ sticky project menu */

function ProjectMenu() {
  const [active, setActive] = useState(MENU[0]!.id);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const els = MENU.map((m) => document.getElementById(m.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-160px 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    bar.current?.querySelector(".is-on")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);
  return (
    <nav className="mv-menu" aria-label="Project sections">
      <div className="mv-menu-track" ref={bar}>
        {MENU.map((m) => (
          <a key={m.id} href={`#${m.id}`} className={active === m.id ? "is-on" : ""}>
            {m.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ sidebar project card */

function ProjectCard() {
  const from = marvelSizes[0]! * marvel.otpPrice;
  const configs: Array<[ReactNode, string, string]> = [
    [<Building2 key="t" />, "Project type", "Residential apartments"],
    [<BedDouble key="b" />, "Bedrooms", "3 BHK"],
    [<LandPlot key="l" />, "Development size", "4.44 acres"],
    [<Layers key="f" />, "Towers", "2 × 43 floors"],
  ];
  return (
    <div className="mv-card">
      <div className="mv-card-head">
        <img src={marvelImages.logoDark} alt="Marvel" />
        <h2>{marvel.name}</h2>
        <p><MapPin /> {marvel.location}</p>
        <span className="mv-card-rera"><ShieldCheck /> TS-RERA · {marvel.rera}</span>
      </div>
      <ul className="mv-card-configs">
        {configs.map(([icon, k, v]) => (
          <li key={k}>
            {icon}
            <div><small>{k}</small><strong>{v}</strong></div>
          </li>
        ))}
      </ul>
      <div className="mv-card-price">
        <small>Starting from</small>
        <strong>{crore(from)}<em> onwards*</em></strong>
        <span>₹{marvel.otpPrice.toLocaleString("en-IN")}/sq.ft OTP · ₹{marvel.clpPrice.toLocaleString("en-IN")}/sq.ft CLP</span>
      </div>
      <div className="mv-card-actions">
        <a href="#enquire"><FileText /> Brochure</a>
        <a href={`tel:${contactPhone.tel}`}><Phone /> Call</a>
        <a href={`https://wa.me/${contactPhone.whatsapp}`} target="_blank" rel="noreferrer noopener"><MessageCircle /> WhatsApp</a>
        <a href="#location"><MapPinned /> Location</a>
      </div>
      <div className="mv-card-form">
        <p className="mv-card-form-title">Request a callback</p>
        <EnquiryForm variant="side" cta="Request callback" defaults={{ interest: "Green Space Marvel, Puppalaguda", request: "Call back" }} />
      </div>
      <p className="mv-card-fine">*Basic cost of the 1,890 sq.ft home at the OTP rate; excludes GST, registration and other charges.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ overview */

function Overview() {
  return (
    <section id="overview" className="mv-sec">
      <div className="mv-sec-head">
        <p className="eyebrow marvel-eyebrow">About the project</p>
        <h2>Twin towers, <span className="marvel-copper">4.4 landscaped acres.</span></h2>
      </div>
      <Reveal>
        <p className="mv-lead">
          Green Space Marvel rises 43 floors in two towers at Puppalaguda, on the Manikonda side of West Hyderabad — a thoughtfully planned residential community surrounded by greenery and peaceful open space. Every home is a 3 BHK of 1,890, 2,235 or 2,695 sq.ft, east or west facing, with ten homes arranged around a central lobby core on each typical floor, and a sculpted clubhouse of banquet, wellness, games, guest rooms and a rooftop infinity pool.
        </p>
      </Reveal>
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

/* ------------------------------------------------------------------ sun study controls */

const SUN_PRESETS = [
  { label: "Sunrise", hour: SUNRISE + 0.15, icon: Sunrise },
  { label: "Noon", hour: 12, icon: Sun },
  { label: "Sunset", hour: SUNSET - 0.15, icon: Sunset },
  { label: "Night", hour: 21.5, icon: Moon },
] as const;

function SunStudyBar({ clock }: { clock: SunClock }) {
  useSyncExternalStore(
    (l) => subscribeSunClock(clock, l),
    () => clock.version,
    () => 0,
  );
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clock.playing = false;
      clock.target = 10;
      notifySunClock(clock);
    }
  }, [clock]);
  const set = (h: number) => {
    clock.playing = false;
    clock.target = h;
    notifySunClock(clock);
  };
  const shown = clock.playing ? clock.hour : clock.target;
  const pct = (v: number) => `${(v / 24) * 100}%`;
  return (
    <div className="sun-study">
      <div className="sun-study-presets" role="group" aria-label="Time of day">
        {SUN_PRESETS.map(({ label, hour, icon: Icon }) => (
          <button key={label} type="button" className={!clock.playing && Math.abs(clock.target - hour) < 0.01 ? "is-on" : ""} onClick={() => set(hour)}>
            <Icon /> {label}
          </button>
        ))}
        <button
          type="button"
          className={`sun-study-path${clock.showPath ? " is-on" : ""}`}
          onClick={() => {
            clock.showPath = !clock.showPath;
            notifySunClock(clock);
          }}
          aria-pressed={clock.showPath}
        >
          Sun path
        </button>
      </div>
      <div className="sun-study-bar">
        <button
          type="button"
          className="sun-study-play"
          onClick={() => {
            clock.playing = !clock.playing;
            clock.target = clock.hour;
            notifySunClock(clock);
          }}
          aria-label={clock.playing ? "Pause the day" : "Play the day"}
        >
          {clock.playing ? <Pause /> : <Play />}
        </button>
        <div className="sun-study-time">
          <strong>{formatHour(shown)}</strong>
          <span>{phaseOf(shown)}</span>
        </div>
        <div className="sun-study-track">
          <div className="sun-study-daylight" style={{ left: pct(SUNRISE), width: pct(SUNSET - SUNRISE) }} />
          <input type="range" min={0} max={24} step={0.05} value={shown} onChange={(e) => set(Number(e.target.value))} aria-label="Time of day" aria-valuetext={`${formatHour(shown)}, ${phaseOf(shown)}`} />
          <div className="sun-study-scale">
            <span>12 AM</span>
            <span style={{ left: pct(SUNRISE) }}><Sunrise /> {formatHour(SUNRISE)}</span>
            <span style={{ left: pct(12) }}>Noon</span>
            <span style={{ left: pct(SUNSET) }}><Sunset /> {formatHour(SUNSET)}</span>
            <span>12 AM</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 3D towers → floor → home */

function TowersExplorer() {
  const mounted = useMounted();
  const [floor, setFloor] = useState(27);
  const [tower, setTower] = useState<0 | 1>(0);
  const [focus, setFocus] = useState(false);
  const [sunClock] = useState(() => createSunClock(SUNRISE - 0.55, true));
  const [built, setBuilt] = useState(false);
  const [zoomNonce, setZoomNonce] = useState(0);
  const [plateOpen, setPlateOpen] = useState(false);
  const openTimer = useRef(0);
  const typical = floor <= TYPICAL_TOP;

  const stepInside = (t: 0 | 1, f: number) => {
    setTower(t);
    setFloor(f);
    setFocus(true);
    setZoomNonce((n) => n + 1);
    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => setPlateOpen(true), 1150);
  };
  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  const stage = useRef<HTMLElement>(null);
  const [isFull, setIsFull] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  useEffect(() => {
    const on = () => setIsFull(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", on);
    if (window.matchMedia("(max-width: 900px)").matches) setPanelOpen(false);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage.current?.requestFullscreen?.().catch(() => {});
  };

  return (
    <section id="explore-3d" ref={stage} className={`mv-immersive${isFull ? " is-full" : ""}`}>
      <div className="marvel-stage mv-immersive-stage">
        {mounted ? (
          <Suspense fallback={<div className="marvel-stage-loading">Loading 3D model…</div>}>
            <MarvelTowers floor={floor} tower={tower} focus={focus} clock={sunClock} zoomNonce={zoomNonce} paused={plateOpen} onBuilt={() => setBuilt(true)} onPickFloor={stepInside} />
          </Suspense>
        ) : (
          <div className="marvel-stage-loading">Loading 3D model…</div>
        )}
        <div className="mv-immersive-scrim" aria-hidden="true" />

        <motion.div className="mv-immersive-copy" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
          <p className="eyebrow marvel-eyebrow">01 · The towers in 3D</p>
          <h2 className="mv-immersive-title">Two towers.<br /><span className="marvel-copper">Forty-three floors.</span></h2>
          <p className="mv-immersive-intro">Watch Marvel rise at first light, then follow the sun from sunrise to sunset. Click any floor to fly in and walk its homes.</p>
          <div className="marvel-stage-hud mv-immersive-hud">
            <span className={built ? "is-done" : ""}>{built ? "Structure complete · 43 floors" : "Rising floor by floor…"}</span>
            <span>{built ? <><MousePointerClick /> Click any floor to step inside</> : "Drag to orbit · Scroll to zoom"}</span>
          </div>
        </motion.div>

        <div className="mv-immersive-tools">
          <button type="button" onClick={() => setPanelOpen((o) => !o)} aria-expanded={panelOpen} className={panelOpen ? "is-on" : ""}><Layers /> Floors</button>
          <button type="button" onClick={toggleFull} aria-label={isFull ? "Exit full screen" : "Full screen"}><Expand /> {isFull ? "Exit" : "Full screen"}</button>
        </div>

        <SunStudyBar clock={sunClock} />

        <AnimatePresence>
          {panelOpen ? (
            <motion.aside key="panel" className="marvel-panel mv-tower-panel mv-glass-panel" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
              <div className="mv-tower-col">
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
                    <span>{typical ? "Typical floor" : "Crown floor"}</span>
                    <small>≈ {Math.round(floor * marvel.floorHeightM)} m above ground level</small>
                  </div>
                </div>
                <input className="marvel-range" type="range" min={1} max={marvel.floors} value={floor} onChange={(e) => { setFloor(Number(e.target.value)); setFocus(true); }} aria-label="Floor" />
                <div className="marvel-range-scale"><span>1</span><span>22</span><span>43</span></div>
              </div>
              <div className="mv-tower-col">
                <div className="marvel-panel-note">
                  {typical ? (
                    <p><b>10 homes on this floor</b> around a central lobby core — east and west facing 3 BHK layouts from 1,890 to 2,695 sq.ft.</p>
                  ) : (
                    <p><b>Crown floors 40 – 43.</b> Layouts for the top floors are shared on request — speak to the GAK desk.</p>
                  )}
                </div>
                <Button type="button" size="lg" className="marvel-btn mv-step-btn h-12 w-full rounded-none text-xs uppercase tracking-widest" onClick={() => stepInside(tower, floor)}>
                  Step inside floor {floor} <ArrowRight />
                </Button>
                <div className="marvel-panel-actions">
                  <a href="#floor-plans" className="text-link">All floor plans <Layers /></a>
                  {focus ? <button type="button" className="marvel-reset" onClick={() => setFocus(false)}>Full view</button> : null}
                </div>
              </div>
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </div>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {plateOpen ? <FloorExplorer key="fx" tower={tower} floor={floor} onClose={() => setPlateOpen(false)} onFloorChange={(f) => setFloor(f)} /> : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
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
        <p className="section-intro">Every 3 BHK layout, east or west facing, built as a 3D model from the architect's drawing — orbit it a full 360°, drop to a true top view, or zoom into the blueprint.</p>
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
            <button type="button" className={view === "3d" ? "is-on" : ""} onClick={() => setView("3d")}><Box /> 3D model</button>
            <button type="button" className={view === "iso" ? "is-on" : ""} onClick={() => setView("iso")}><ImageIcon /> Furnished render</button>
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
          <span className="marvel-plan-tag">{view === "3d" ? "Drag to orbit 360° · scroll to zoom" : view === "iso" ? "Brochure render · move to tilt" : "Hover to magnify"}</span>
        </div>

        <aside className="marvel-panel marvel-unit-card">
          <AnimatePresence mode="wait">
            <motion.div key={unit.id} className="mv-unit-grid" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
              <div>
                <p className="marvel-panel-label">Typical floor · Unit plan {unit.id}</p>
                <h3 className="marvel-unit-title">3 BHK <span>· {unit.facing} facing</span></h3>
                <p className="marvel-unit-size"><CountUp key={unit.size} value={unit.size} /> <small>sq.ft SBUA</small></p>
                <ul className="marvel-unit-specs">
                  <li><span>Blocks</span>A &amp; B</li>
                  <li><span>Floors</span>1 – 39 (typical)</li>
                  <li><span>Unit no.</span>{unit.id} on every typical floor</li>
                </ul>
              </div>
              <div>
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
                <div className="marvel-unit-actions">
                  <Button asChild size="lg" className="marvel-btn h-12 w-full rounded-none text-xs uppercase tracking-widest">
                    <a href="#enquire">Enquire about unit {unit.id} <MapPinned /></a>
                  </Button>
                  <a href="#enquire" className="text-link">Get the complete floor-plan set <FileText /></a>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </section>
  );
}

function MasterPlans({ onExpand }: { onExpand: (src: string, alt: string) => void }) {
  const [tab, setTab] = useState(marvelPlans[0]!.key);
  const plan = marvelPlans.find((p) => p.key === tab) ?? marvelPlans[0]!;
  return (
    <section id="master-plan" className="marvel-master">
      <div className="marvel-section-head">
        <div>
          <p className="eyebrow marvel-eyebrow">03 · Master plan</p>
          <h2 className="section-title">4.4 acres,<br /><span className="marvel-copper">planned to breathe.</span></h2>
        </div>
        <p className="section-intro">Generous setbacks, a landscaped podium and a central pool deck between the towers — 21,517 sq.yds designed around open space.</p>
      </div>
      <div className="marvel-seg marvel-seg--tabs">
        {marvelPlans.map((p) => (
          <button key={p.key} type="button" className={tab === p.key ? "is-on" : ""} onClick={() => setTab(p.key)}>{p.label}</button>
        ))}
      </div>
      <div className="marvel-master-stage">
        <ZoomImage src={plan.src} alt={`${plan.label} — Green Space Marvel`} onExpand={() => onExpand(plan.src, plan.label)} />
      </div>
      <p className="marvel-master-caption">{plan.caption}</p>
    </section>
  );
}

/* ------------------------------------------------------------------ specifications (accordion) */

function Specifications() {
  const groups: Array<{ title: string; rows: Array<[string, string]> }> = [
    { title: "Site & structure", rows: siteFacts },
    {
      title: "Homes",
      rows: [
        ["Configuration", "3 BHK residences"],
        ["Sizes (SBUA)", "1,890 · 2,235 · 2,695 sq.ft"],
        ["Orientation", "East and west facing layouts"],
        ["Typical floors", "Floors 1 – 39 · 10 homes per floor"],
        ["Crown floors", "Floors 40 – 43 · layouts on request"],
      ],
    },
    {
      title: "Pricing",
      rows: [
        ["One-time payment (OTP)", `₹${marvel.otpPrice.toLocaleString("en-IN")} per sq.ft`],
        ["Construction-linked (CLP)", `₹${marvel.clpPrice.toLocaleString("en-IN")} per sq.ft`],
        ["Not included", "GST, registration, parking, amenities & other charges"],
      ],
    },
    { title: "Clubhouse", rows: clubhouseFloors.map((f) => [f.label, f.amenities.map((a) => a.split(" · ")[0]).join(" · ")] as [string, string]) },
  ];
  const [open, setOpen] = useState(0);
  return (
    <section id="specifications" className="mv-sec">
      <div className="mv-sec-head">
        <p className="eyebrow marvel-eyebrow">05 · Specifications</p>
        <h2>The details, <span className="marvel-copper">in one place.</span></h2>
      </div>
      <div className="mv-accordion">
        {groups.map((g, i) => (
          <div key={g.title} className={`mv-acc${open === i ? " is-open" : ""}`}>
            <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
              <span>{g.title}</span>
              <ChevronDown />
            </button>
            <AnimatePresence initial={false}>
              {open === i ? (
                <motion.dl initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                  {g.rows.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </motion.dl>
              ) : null}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ location & details */

function Location() {
  return (
    <section id="location" className="mv-sec">
      <div className="mv-sec-head">
        <p className="eyebrow marvel-eyebrow">06 · Location</p>
        <h2>Puppalaguda, <span className="marvel-copper">West Hyderabad.</span></h2>
      </div>
      <p className="mv-lead">On the Manikonda side of West Hyderabad — the corridor that accounted for 60% of the city's home sales in H1 2026, anchored by HITEC City, Gachibowli, the Financial District and Nanakramguda. In neighbouring Manikonda, prices ranged ₹9,486 – 9,628 per sq.ft in H1 2026, up 5% year on year (Knight Frank).</p>
      <div className="mv-map">
        <iframe title="Map — Green Space Marvel, Puppalaguda" src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        <a href={mapDirections} target="_blank" rel="noreferrer noopener" className="mv-map-btn"><MapPinned /> Get directions</a>
      </div>
    </section>
  );
}

function Details() {
  return (
    <section id="details" className="mv-sec">
      <div className="mv-sec-head">
        <p className="eyebrow marvel-eyebrow">07 · Details</p>
        <h2>Registration &amp; <span className="marvel-copper">disclosures.</span></h2>
      </div>
      <div className="mv-details">
        <div><small>TS-RERA registration</small><strong>{marvel.rera}</strong></div>
        <div><small>Builder</small><strong>{marvel.builder}</strong></div>
        <div><small>Marketed by</small><strong>GAK Properties (exclusive mandate)</strong></div>
        <div><small>Location</small><strong>{marvel.location}</strong></div>
      </div>
      <a href="https://rera.telangana.gov.in" target="_blank" rel="noreferrer noopener" className="text-link mv-rera-link">Verify on the TS-RERA portal <ExternalLink /></a>
      <p className="mv-disclaimer">
        Images are artistic impressions and the 3D models are interactive illustrations, not to scale. Areas might change as per elevation, structural and MEP co-ordination. Prices are indicative and exclude statutory and other charges. Buyers should verify all project, legal and regulatory details (RERA No. {marvel.rera}) before making a decision.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ similar projects carousel */

function MoreProjects() {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="mv-more">
      <div className="mv-more-head">
        <div>
          <p className="eyebrow">More from GAK Properties</p>
          <h2>Properties in Hyderabad</h2>
        </div>
        <div className="mv-more-arrows">
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous projects"><ChevronLeft /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="Next projects"><ChevronRight /></button>
        </div>
      </div>
      <div className="mv-more-track" ref={track}>
        {projects.map((p, i) => (
          <Reveal key={p.name} delay={(i % 4) * 0.06} className="mv-more-item">
            <Link to="/projects" className="mv-more-card">
              <img src={p.image} alt={`${p.name}, ${p.location}`} loading="lazy" />
              <div>
                <small>{p.category}</small>
                <h3>{p.name}</h3>
                <p><MapPin /> {p.location}</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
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
      <HeroCarousel />

      <div className="mv-menu-bar">
        <ProjectMenu />
      </div>

      <div className="mv-layout mv-layout--intro">
        <div className="mv-main">
          <Overview />
        </div>
      </div>

      <TowersExplorer />

      <div className="mv-layout">
        <div className="mv-main">
          <FloorPlans onExpand={expand} />
          <MasterPlans onExpand={expand} />
          <Clubhouse onExpand={expand} />
          <Specifications />
          <Location />
          <Details />
        </div>
        <aside className="mv-aside">
          <ProjectCard />
        </aside>
      </div>

      <section id="enquire" className="section-pad lead-band marvel-enquire">
        <Reveal className="lead-inner">
          <div className="lead-copy">
            <img src={marvelImages.logoDark} alt="Marvel" className="marvel-enquire-logo" />
            <p className="eyebrow">Brochure · Floor plans · Site visits</p>
            <h2 className="section-title">Get the Marvel<br />brochure &amp; a private visit.</h2>
            <p className="marvel-enquire-copy">Tell us what you'd like and our desk will send the complete brochure and floor-plan set, pricing and a site-visit slot.</p>
            <p className="marvel-enquire-rera">RERA No. {marvel.rera} · {marvel.location}</p>
          </div>
          <EnquiryForm cta="Send my request" defaults={{ interest: "Green Space Marvel, Puppalaguda", request: "Brochure & floor plans" }} />
        </Reveal>
      </section>

      <MoreProjects />
      <Lightbox item={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";

import appCss from "../styles.css?url";
import { SiteNav } from "../components/SiteNav";
import { SiteFooter } from "../components/SiteFooter";
import { BrandMark } from "../components/site-ui";

const SiteChat = lazy(() => import("../components/SiteChat").then((m) => ({ default: m.SiteChat })));

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-primary">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist or has been moved.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong on our end. You can try refreshing or head back home.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            Try again
          </button>
          <a href="/" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "GAK Properties — Strategic Wealth Advisory & Real Estate, Hyderabad" },
      { name: "description", content: "GAK Properties — a Hyderabad-based Strategic Wealth Advisory Firm offering clarity-led real-estate guidance for buyers and investors." },
      { name: "author", content: "GAK Properties" },
      { property: "og:title", content: "GAK Properties" },
      { property: "og:description", content: "Real Estate. Strategic Thinking. Informed Decisions. Clarity-led property guidance in Hyderabad." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Manrope:wght@400;500;600;700;800&display=swap" },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Preloader({ done }: { done: () => void }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const started = performance.now();
    let id = 0;
    const update = (now: number) => {
      const next = Math.min(100, Math.floor(((now - started) / 1200) * 100));
      setProgress(next);
      if (next < 100) id = requestAnimationFrame(update);
      else window.setTimeout(done, 300);
    };
    id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [done]);
  return (
    <motion.div className="preloader" exit={{ y: "-100%" }} transition={{ duration: 0.85, ease: [0.77, 0, 0.18, 1] }}>
      <div className="preloader-grid" />
      <div className="preloader-logo">
        <BrandMark />
        <div className="blueprint-line">
          <i style={{ width: `${progress}%` }} />
        </div>
      </div>
      <span className="preloader-count">{String(progress).padStart(3, "0")}</span>
    </motion.div>
  );
}

function Chrome() {
  const [showPre, setShowPre] = useState(false);
  const { scrollYProgress } = useScroll();
  const pageProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Preloader: only on the first visit of a session, never on later pages
  useEffect(() => {
    try {
      if (sessionStorage.getItem("gak_seen") === "1") return;
    } catch { /* ignore */ }
    setShowPre(true);
  }, []);
  const finishPre = () => {
    try { sessionStorage.setItem("gak_seen", "1"); } catch { /* ignore */ }
    setShowPre(false);
  };

  useEffect(() => {
    const dot = document.querySelector<HTMLElement>(".cursor-dot");
    const ring = document.querySelector<HTMLElement>(".cursor-ring");
    if (!dot || !ring || window.matchMedia("(hover: none)").matches) return;
    const move = (event: MouseEvent) => {
      dot.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
      ring.animate({ transform: `translate3d(${event.clientX}px,${event.clientY}px,0)` }, { duration: 380, fill: "forwards" });
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <>
      <AnimatePresence>{showPre ? <Preloader done={finishPre} /> : null}</AnimatePresence>
      <motion.div className="page-progress" style={{ scaleX: pageProgress }} />
      <div className="cursor-dot" />
      <div className="cursor-ring" />
    </>
  );
}

function AnimatedOutlet() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // Disable the browser's native scroll restoration once, so a reload never
  // reopens the page at a previous position (e.g. the footer).
  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return <Outlet />;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="site-shell" id="top">
        <Chrome />
        <SiteNav />
        <AnimatedOutlet />
        <SiteFooter />
        <Suspense fallback={null}>
          <SiteChat />
        </Suspense>
      </div>
    </QueryClientProvider>
  );
}

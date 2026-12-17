# Architectural Canvas

Create a high-tech, fully animated, frontend-only website for a 

Construction & Real Estate Development Company. This site should feel 

premium, bold, and architectural — like a luxury construction/infra 

brand site (Awwwards-level polish), blending solid, structural design 

with rich motion and cinematic color grading.

═══════════════════════════════

COLOR PALETTE (strict — use throughout)

═══════════════════════════════

- Espresso   #2B1D17  → primary background / deep structural sections

- Mocha      #6B4A3A  → secondary background, cards, borders, concrete-like tones

- Caramel    #C48A5A  → primary accent, CTAs, highlights, glowing edges (like warm site lighting)

- Latte      #E7D6C1  → secondary text, subtle backgrounds, dividers

- Cream      #FAF6F0  → primary text on dark bg, light section backgrounds

Use Espresso/Mocha as dominant structural/earthy tones (steel, concrete, 

wood), Caramel as a "golden hour" accent glow (like sunlight on a 

building), and Latte/Cream for clean contrast text zones. Apply subtle 

gradient meshes, grain/noise texture, and vignette lighting for a rich, 

cinematic architectural feel — never flat colors.

═══════════════════════════════

GENERAL STYLE

═══════════════════════════════

- Dark, architectural, high-end real-estate brand aesthetic

- Bold modern sans-serif headings (Space Grotesk / Sora / Clash Display 

  style), clean body font (Inter/Manrope)

- Strong grid layouts, structural lines, asymmetric sections mimicking 

  blueprints/floor plans

- Custom animated cursor (glowing Caramel dot/ring, magnetic hover effect)

- Smooth inertia-based scrolling (Lenis / GSAP ScrollSmoother)

- Subtle grain/noise overlay + vignette across the site

- Micro-interactions on every clickable element

═══════════════════════════════

LOADING / INTRO

═══════════════════════════════

- Animated preloader: logo builds with a glowing line-draw animation 

  (like a blueprint sketching itself), percentage counter, then a 

  vertical "reveal" transition (like curtains/shutters opening) into 

  the hero — evoking a building reveal

═══════════════════════════════

SECTIONS & THEIR ANIMATIONS

═══════════════════════════════

1) HERO

   - Full-screen 3D animated background: a rotating/parallax wireframe 

     building model, or animated architectural grid/blueprint lines 

     using Three.js/WebGL, reacting to mouse movement

   - Large kinetic headline ("Building Tomorrow, Today" style) with 

     staggered word reveal (fade + slide + blur-in)

   - Animated gradient text (Caramel glow) on key words

   - CTA button ("Explore Projects" / "Get a Quote") with magnetic 

     hover + pulsing glow border

   - Scroll-down indicator with bounce animation

2) ABOUT / OUR LEGACY

   - Scroll-triggered text reveal (line by line)

   - Animated counters: years in business, projects completed, sq. ft. 

     developed, cities/locations — count-up-on-scroll

   - 3D tilt image on hover (perspective transform) showing a completed 

     project photo

3) SERVICES (Construction, Architecture, Interior, Real Estate Development, 

   Renovation, Project Management)

   - Bento-grid service cards, glassmorphic background

   - Glowing Caramel border + 3D lift/tilt on hover

   - Icon animation (SVG path draw: crane, blueprint, building icons)

   - Staggered scroll-in reveal (fade + rise)

4) FEATURED PROJECTS / PORTFOLIO OF BUILDS

   - Interactive project showcase grid — hover reveals project image/

     video with gradient overlay scale animation

   - Horizontal drag/scroll carousel with momentum

   - Each project card shows: name, location, category (residential/

     commercial/infrastructure), completion year

   - Click opens a smooth modal/case-study slide-over with image gallery, 

     specs, and a floor-plan style animated diagram

5) CONSTRUCTION PROCESS / HOW WE BUILD

   - Animated vertical/horizontal timeline (Planning → Design → 

     Approval → Construction → Handover)

   - Scroll-linked progress line filling with Caramel gradient as user 

     scrolls

   - Step icons animate in sequence as the line reaches them

   - Optional: animated "building rising floor by floor" visual synced 

     to scroll progress

6) TECHNOLOGY & SUSTAINABILITY

   - Highlight modern construction tech (BIM, drones, smart materials, 

     green building) with icon-based animated grid

   - Optional 3D rotating icons/orbit around a central "sustainability" 

     core graphic

7) TEAM / LEADERSHIP

   - Animated team grid — architects, engineers, project managers

   - Card flip or hover-reveal bio

   - Subtle 3D parallax on profile photos

   - Social/LinkedIn icons with hover glow

8) TESTIMONIALS / CLIENT REVIEWS

   - Auto-sliding animated carousel with fade/slide transitions

   - Floating glowing quote marks

9) STATS / WHY CHOOSE US

   - Full-width section with animated icons + count-up stats (on-time 

     delivery %, safety record, client satisfaction, awards)

   - Subtle particle or dust-in-light-beam background animation

10) CONTACT / GET A QUOTE

   - Full-width animated gradient background with soft floating particles 

     (like construction site dust motes catching light)

   - Animated form (Name, Project Type, Budget, Message) with floating 

     labels, glow focus states, success micro-animation on submit

   - Embedded animated map/location pin section (static UI, frontend only)

11) FOOTER

   - Minimal, animated background grid/blueprint lines

   - Social icons with hover scale + glow

   - Back-to-top button with smooth scroll animation

═══════════════════════════════

FLOATING WIDGETS (persistent, all pages)

═══════════════════════════════

- Floating WhatsApp icon (bottom-right): circular Caramel button with 

  WhatsApp logo, pulsing ripple ring animation, opens WhatsApp chat link, 

  tooltip "Chat with us on WhatsApp" on hover

- Floating AI Chatbot widget (bottom-right, stacked above/beside 

  WhatsApp icon): glowing pulse launcher icon, click opens smooth 

  slide-up/scale-in glassmorphic chat window with:

  - Animated typing indicator (bouncing dots)

  - Message bubble entrance animations (fade + slide)

  - Header with company avatar/logo + glowing "online" status dot

  - Minimize/close animation

  (Frontend UI only — static/dummy responses like "Ask us about our 

  projects, get a free quote, or check ongoing construction status" — 

  no backend required)

═══════════════════════════════

TECHNICAL / ANIMATION LIBRARIES

═══════════════════════════════

- Three.js / React Three Fiber for 3D elements (hero building model, 

  blueprint grid, floating construction elements)

- GSAP + ScrollTrigger for scroll-based timelines

- Framer Motion for transitions and hover states

- Lenis (or GSAP ScrollSmoother) for smooth inertia scrolling

- Lottie for icon micro-animations (crane, hard hat, blueprint, etc.)

- Fully responsive (mobile/tablet/desktop), lighter animations on mobile

- Respect prefers-reduced-motion; lazy-load heavy 3D assets

═══════════════════════════════

NAVIGATION

═══════════════════════════════

- Sticky glassmorphic navbar, shrinks/blurs on scroll

- Nav items: Home, About, Services, Projects, Process, Team, Contact

- Animated hamburger (morphs to X) for mobile → full-screen animated 

  menu overlay with staggered link reveal

- Active link indicator with smooth underline/glow animation

Build this as a single cohesive, frontend-only site (no backend/database) 

with construction/real-estate-appropriate imagery placeholders (buildings, 

blueprints, cranes, site photos), all animations feeling smooth, premium, 

and cohesive with the Espresso-Mocha-Caramel-Latte-Cream color story.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ffb245a2-864f-472a-a605-38df4fa46f2d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Marvel 3D sun study

The `/marvel` page's 3D towers (`src/components/marvel/MarvelTowers.tsx`) double as a sun study for the site at Puppalaguda (17.4° N):

- **Solar clock** — `src/lib/sun.ts` computes the sun's elevation and azimuth for any hour (sunrise ≈ 5:47 AM, sunset ≈ 6:13 PM at the study's declination). The sky, fog, key light, shadows, window lights and street lights all follow it.
- **Sun-path diagram** — a compass ring and the day's arc with hour marks are drawn over the site; the sun rides the arc. Toggle it with **Sun path**.
- **Time bar** — play or pause the day, scrub to any time, or jump to Sunrise, Noon, Sunset or Night. The clock lives in a small external store, so playback never re-renders React.
- **Construction** — on first view the core leads, the concrete frame climbs under a jump-form deck, glazing follows four floors behind, and two tower cranes work the cores until top-out.

## Deploy on Render

`render.yaml` is a [Render Blueprint](https://render.com/docs/infrastructure-as-code) for a Node web service on the `main` branch. In Render, choose **New → Blueprint**, connect this repository and apply. It installs the locked dependencies with bun, builds with `NITRO_PRESET=node-server` (so Nitro emits a Node server instead of the default Cloudflare bundle) and starts `node .output/server/index.mjs` on Render's `PORT`.

To try the same build locally:

```sh
NITRO_PRESET=node-server npm run build
PORT=10000 node .output/server/index.mjs
```

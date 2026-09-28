// Green Space Marvel — exclusive mandate showcase data (source: J-One Infra brochure & floor-plan set).
import logoLight from "@/assets/marvel/marvel-logo-light.png";
import logoDark from "@/assets/marvel/marvel-logo-dark.png";
import render from "@/assets/marvel/marvel-render.webp";
import masterPlan from "@/assets/marvel/master-plan.webp";
import sitePlan from "@/assets/marvel/site-plan.webp";
import towerPlan from "@/assets/marvel/tower-plan.webp";
import floorplate from "@/assets/marvel/floorplate.webp";
import u01Plan from "@/assets/marvel/unit-01-plan.webp";
import u01Iso from "@/assets/marvel/unit-01-iso.webp";
import u06Plan from "@/assets/marvel/unit-06-plan.webp";
import u06Iso from "@/assets/marvel/unit-06-iso.webp";
import u08Plan from "@/assets/marvel/unit-08-plan.webp";
import u08Iso from "@/assets/marvel/unit-08-iso.webp";
import u03Plan from "@/assets/marvel/unit-03-plan.webp";
import u03Iso from "@/assets/marvel/unit-03-iso.webp";
import u07Plan from "@/assets/marvel/unit-07-plan.webp";
import u07Iso from "@/assets/marvel/unit-07-iso.webp";
import u02Plan from "@/assets/marvel/unit-02-plan.webp";
import u02Iso from "@/assets/marvel/unit-02-iso.webp";

import clubFacade1 from "@/assets/marvel/clubhouse/facade1.webp";
import clubFacade2 from "@/assets/marvel/clubhouse/facade2.webp";
import clubFront from "@/assets/marvel/clubhouse/view-front.webp";
import clubRight from "@/assets/marvel/clubhouse/view-right.webp";
import clubLeft from "@/assets/marvel/clubhouse/view-left.webp";
import clubRear from "@/assets/marvel/clubhouse/view-rear.webp";
import clubEntrance from "@/assets/marvel/clubhouse/view-entrance.webp";
import clubCorner from "@/assets/marvel/clubhouse/view-corner.webp";
import clubBridge from "@/assets/marvel/clubhouse/view-bridge.webp";
import clubNight from "@/assets/marvel/clubhouse/view-night.webp";
import planGround from "@/assets/marvel/clubhouse/plan-ground.webp";
import planFirst from "@/assets/marvel/clubhouse/plan-first.webp";
import planSecond from "@/assets/marvel/clubhouse/plan-second.webp";
import planThird from "@/assets/marvel/clubhouse/plan-third.webp";
import planFourth from "@/assets/marvel/clubhouse/plan-fourth.webp";
import planFifth from "@/assets/marvel/clubhouse/plan-fifth.webp";
import planTerrace from "@/assets/marvel/clubhouse/plan-terrace.webp";

export const marvelImages = { logoLight, logoDark, render, floorplate };

export const marvel = {
  name: "Green Space Marvel",
  builder: "J-One Infra",
  location: "Puppalaguda, West Hyderabad",
  rera: "P02400008156",
  otpPrice: 6999,
  clpPrice: 8499,
  floors: 43,
  towers: 2,
  floorHeightM: 3.2,
};

export const marvelHighlights: Array<{ value: number; decimals?: number; suffix: string; label: string; note: string }> = [
  { value: 4.4, decimals: 1, suffix: " ac", label: "Acres", note: "Spacious living" },
  { value: 2, suffix: "", label: "Towers", note: "Iconic high-rises" },
  { value: 43, suffix: "", label: "Floors", note: "Sky-high luxury" },
  { value: 135000, suffix: "", label: "Sq.ft clubhouse", note: "1,35,000 sq.ft" },
];

export const marvelFeatures = ["Premium 3 BHK residences", "Eco-friendly floor concept", "East & west facing views", "10 homes per typical floor"];

export const siteFacts: Array<[string, string]> = [
  ["Land area", "21,517 sq.yds · 4.44 acres"],
  ["Podium setback", "11 m on all sides"],
  ["Tower setback", "20 m on all sides"],
  ["Parking", "B1 + B2 + 5 podium levels"],
  ["Amenities floor", "Upper ground floor"],
  ["Typical floors", "43 floors · 3.2 m each"],
];

export type MarvelUnit = { id: string; size: number; facing: "East" | "West"; plan: string; iso: string; aspect: number };

// aspect = plan image width / height, used to size the 3D slab.
export const marvelUnits: MarvelUnit[] = [
  { id: "01", size: 1890, facing: "East", plan: u01Plan, iso: u01Iso, aspect: 1081 / 1285 },
  { id: "06", size: 1890, facing: "West", plan: u06Plan, iso: u06Iso, aspect: 1065 / 1275 },
  { id: "08", size: 2235, facing: "East", plan: u08Plan, iso: u08Iso, aspect: 1475 / 1283 },
  { id: "03", size: 2235, facing: "West", plan: u03Plan, iso: u03Iso, aspect: 1477 / 1285 },
  { id: "07", size: 2695, facing: "East", plan: u07Plan, iso: u07Iso, aspect: 1450 / 1283 },
  { id: "02", size: 2695, facing: "West", plan: u02Plan, iso: u02Iso, aspect: 1426 / 1293 },
];

export const marvelSizes = [1890, 2235, 2695];

export const marvelPlans: Array<{ key: string; label: string; caption: string; src: string }> = [
  { key: "master", label: "Master plan", caption: "Landscaped podium, central pool deck, sports courts and twin towers on a 120 ft approach road.", src: masterPlan },
  { key: "site", label: "Site plan", caption: "Block A and Block B with the clubhouse along the main approach road.", src: sitePlan },
  { key: "tower", label: "Tower plan", caption: "Blocks A & B, floors 1–39 — ten homes per floor around a central lobby core.", src: towerPlan },
];

export const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
export const crore = (n: number) => `₹${(n / 1e7).toFixed(2)} Cr`;

/* Clubhouse — proposed design (Atelier Design Consultants). Areas as marked on the drawings. */
// `ratio` is each render's own width / height, so the viewer can frame it uncropped.
export const clubhouseViews: Array<{ src: string; label: string; ratio: number }> = [
  { src: clubFacade1, label: "Façade at dusk", ratio: 2074 / 1383 },
  { src: clubFacade2, label: "Corner elevation", ratio: 2074 / 1383 },
  { src: clubFront, label: "Front view", ratio: 1800 / 846 },
  { src: clubRight, label: "Right angle view", ratio: 1800 / 1029 },
  { src: clubLeft, label: "Left angle view", ratio: 1800 / 828 },
  { src: clubRear, label: "Rear view", ratio: 1800 / 846 },
  { src: clubEntrance, label: "Entrance detail", ratio: 1800 / 1271 },
  { src: clubCorner, label: "Corner detail", ratio: 1800 / 873 },
  { src: clubBridge, label: "Under-bridge view", ratio: 1800 / 856 },
  { src: clubNight, label: "Night view", ratio: 1800 / 883 },
];

export type ClubFloor = { key: string; label: string; short: string; plan: string; amenities: string[] };

// Top → bottom, the order the stack is drawn in.
export const clubhouseFloors: ClubFloor[] = [
  { key: "terrace", label: "Terrace", short: "T", plan: planTerrace, amenities: ["Infinity pool with sun deck", "Rooftop lounge & bar · 1,550 sq.ft", "Mini theatre · 1,590 sq.ft", "Open showers & changing"] },
  { key: "fifth", label: "Fifth floor", short: "5", plan: planFifth, amenities: ["Indoor games · 1,280 sq.ft", "Snooker room · 475 sq.ft", "Cards room · 475 sq.ft", "Reception & waiting lounge", "8 guest rooms"] },
  { key: "fourth", label: "Fourth floor", short: "4", plan: planFourth, amenities: ["Gym · 1,600 sq.ft", "Aerobics / Zumba · 380 sq.ft", "Yoga hall", "Salon", "Two jacuzzis", "Massage rooms, sauna & steam", "Lockers & changing"] },
  { key: "third", label: "Third floor", short: "3", plan: planThird, amenities: ["Banquet hall · 2,220 sq.ft", "Pre-function lobby · 1,340 sq.ft", "Speciality restaurant · 1,220 sq.ft", "Banquet kitchen"] },
  { key: "second", label: "Second floor", short: "2", plan: planSecond, amenities: ["Association office", "Conference room", "Wrap-around deck"] },
  { key: "first", label: "First floor", short: "1", plan: planFirst, amenities: ["Multipurpose hall · 1,386 sq.ft", "Pre-function lobby · 525 sq.ft", "Kitchen · 658 sq.ft"] },
  { key: "ground", label: "Ground floor", short: "G", plan: planGround, amenities: ["Supermarket · 1,383 sq.ft", "Day care · 1,072 sq.ft", "Entrance lobby & lifts"] },
];

/* Typical floor (1st–39th) — ten homes around the lobby core. `plan` is the brochure
   layout; 4, 5, 9 and 10 are mirror images of 2, 1, 7 and 6. Rects are positions on the
   floor-plate image (x0, y0, x1, y1 as fractions). */
export type FloorUnit = { no: number; plan: string; mirrorOf?: number; rect: [number, number, number, number] };

export const floorUnits: FloorUnit[] = [
  { no: 1, plan: "01", rect: [0.515, 0.061, 0.665, 0.32] },
  { no: 2, plan: "02", rect: [0.7, 0.094, 0.915, 0.337] },
  { no: 3, plan: "03", rect: [0.7, 0.376, 0.905, 0.608] },
  { no: 4, plan: "02", mirrorOf: 2, rect: [0.7, 0.635, 0.915, 0.884] },
  { no: 5, plan: "01", mirrorOf: 1, rect: [0.515, 0.657, 0.665, 0.917] },
  { no: 6, plan: "06", rect: [0.33, 0.657, 0.478, 0.917] },
  { no: 7, plan: "07", rect: [0.085, 0.635, 0.305, 0.884] },
  { no: 8, plan: "08", rect: [0.1, 0.376, 0.3, 0.608] },
  { no: 9, plan: "07", mirrorOf: 7, rect: [0.085, 0.094, 0.305, 0.337] },
  { no: 10, plan: "06", mirrorOf: 6, rect: [0.33, 0.061, 0.478, 0.32] },
];
export const TYPICAL_TOP = 39;

export const heroSlides: Array<{ src: string; label: string; fit: "tower" | "cover" | "contain" }> = [
  { src: render, label: "Twin 43-floor towers · Puppalaguda", fit: "tower" },
  { src: clubFacade1, label: "The clubhouse at dusk", fit: "cover" },
  { src: clubFacade2, label: "Clubhouse corner elevation", fit: "cover" },
  { src: masterPlan, label: "Master plan · 4.44 acres", fit: "contain" },
];

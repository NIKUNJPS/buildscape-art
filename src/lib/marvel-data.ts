// Green Space Marvel — exclusive mandate showcase data (source: J-One Infra brochure & floor-plan set).
import logoLight from "@/assets/marvel/marvel-logo-light.png";
import logoDark from "@/assets/marvel/marvel-logo-dark.png";
import render from "@/assets/marvel/marvel-render.webp";
import poster from "@/assets/marvel/marvel-poster.webp";
import masterPlan from "@/assets/marvel/master-plan.webp";
import sitePlan from "@/assets/marvel/site-plan.webp";
import towerPlan from "@/assets/marvel/tower-plan.webp";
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

export const marvelImages = { logoLight, logoDark, render, poster };

export const marvel = {
  name: "Green Space Marvel",
  builder: "J-One Infra",
  location: "Puppalaguda, West Hyderabad",
  rera: "P02400008156",
  brochure: "/marvel/marvel-floor-plans.pdf",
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

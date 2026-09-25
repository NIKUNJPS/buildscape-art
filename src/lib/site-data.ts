import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileBarChart,
  Gem,
  Handshake,
  Home,
  LandPlot,
  Landmark,
  LineChart,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trees,
  type LucideIcon,
} from "lucide-react";
import { projectImages } from "@/lib/gak-images";
import { marvelImages } from "@/lib/marvel-data";

export const navItems: Array<{ label: string; to: string }> = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Why Invest", to: "/invest" },
  { label: "Projects", to: "/projects" },
  { label: "Marvel", to: "/marvel" },
  { label: "Locations", to: "/market" },
  { label: "Partners", to: "/partners" },
  { label: "Contact", to: "/contact" },
];

export const whoWeAre =
  "GAK Properties is a trusted wealth advisory firm specializing in strategic real estate investments. We provide residential and commercial real estate advisory services, property investment advisory, and real estate risk assessment — helping clients secure high-potential properties with confidence and long-term value.";

export const aboutStats: Array<[number, string, string]> = [
  [12, "+", "Years of Service"],
  [1200, "+", "Satisfied Customers"],
  [2500, "+", "Channel Partners"],
  [50, "+", "Projects"],
];

export type FocusArea = { icon: LucideIcon; num: string; title: string; text: string; className?: string };

export const focusAreas: FocusArea[] = [
  { icon: Building2, num: "01", title: "Real Estate Advisory", text: "Strategic guidance across residential and commercial real estate in Hyderabad's high-growth corridors.", className: "md:col-span-2" },
  { icon: Home, num: "02", title: "Apartments & Flats", text: "Premium residential apartments across the city's most sought-after gated communities." },
  { icon: Landmark, num: "03", title: "Villas", text: "Independent and gated villa living, thoughtfully designed for a premium lifestyle." },
  { icon: LandPlot, num: "04", title: "Plots & Commercial", text: "Land, plots and commercial spaces evaluated against your requirements and objectives." },
  { icon: TrendingUp, num: "05", title: "Investment Advisory", text: "Property investment advisory focused on long-term, high-return, outcome-oriented value." },
  { icon: ShieldCheck, num: "06", title: "Risk Assessment", text: "Real-estate risk assessment so you can secure high-potential properties with confidence." },
];

export type ApproachStep = { icon: LucideIcon; num: string; title: string; text: string };

export const approachSteps: ApproachStep[] = [
  { icon: Search, num: "01", title: "Understand", text: "Understanding your requirement first — goals, timeline, and budget before anything else." },
  { icon: Compass, num: "02", title: "Explore", text: "Exploring relevant residential and commercial opportunities that fit your requirements." },
  { icon: LineChart, num: "03", title: "Evaluate", text: "Evaluating the information — location, pricing, approvals, and long-term return potential." },
  { icon: CheckCircle2, num: "04", title: "Decide", text: "Making an informed, outcome-oriented decision with clarity maintained at every step." },
];

export const whyGak: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: ShieldCheck, title: "Trust & Transparency", text: "We ensure reliable and secure transactions with complete transparency, delivering maximum trust and satisfaction across every property and investment segment." },
  { icon: TrendingUp, title: "Growth Opportunities", text: "We continuously explore new growth opportunities in infrastructure and development, creating sustainable value for living, expansion and long-term investment." },
  { icon: Sparkles, title: "Integrity & Excellence", text: "We uphold the highest standards of integrity and service excellence, supported by advanced customer support throughout your entire buying and investment journey." },
  { icon: LineChart, title: "Economic Value", text: "Our visionary developments and strategic investments contribute to economic growth, offering strong returns and long-term value in residential and commercial real estate." },
  { icon: Gem, title: "Lasting Value", text: "GAK Properties believes in the art of creating lasting value across generations — helping you explore possibilities and make informed, rewarding choices." },
];

export type InvestBenefit = { icon: LucideIcon; title: string; text: string };

export const investBenefits: InvestBenefit[] = [
  {
    icon: Sparkles,
    title: "Luxury Living That Holds Value",
    text: "Premium homes designed for modern lifestyles with strong resale and rental demand.",
  },
  {
    icon: Trees,
    title: "Strategic Locations = Higher Returns",
    text: "Close to IT hubs, ORR, and growth corridors ensuring consistent appreciation.",
  },
  {
    icon: ShieldCheck,
    title: "Safe, Stable & Future-Ready Investment",
    text: "Strong infrastructure, secure communities, and long-term development growth.",
  },
];

export type Project = {
  name: string;
  location: string;
  category: string;
  tag: string;
  image: string;
  specs: string[];
  copy: string;
};

const P = projectImages;

export const projects: Project[] = [
  { name: "Rajapushpa Infina", location: "Financial District, Hyderabad", category: "Apartments", tag: "Residential", image: P.rajapushpaInfina, specs: ["High-rise", "Financial District", "Premium"], copy: "Landmark high-rise residences in Hyderabad's Financial District, offering premium apartments with resort-grade amenities and strong long-term appreciation." },
  { name: "Rajapushpa Pristinia", location: "Kokapet, Hyderabad", category: "Apartments", tag: "Residential", image: P.rajapushpaPristinia, specs: ["Apartments", "Kokapet", "Gated community"], copy: "Premium gated-community apartments in Kokapet, one of Hyderabad's fastest-appreciating residential corridors along the Outer Ring Road." },
  { name: "Rajapushpa Provinica", location: "Kokapet, Hyderabad", category: "Apartments", tag: "Residential", image: P.rajapushpaProvinica, specs: ["Apartments", "Kokapet", "Skyline living"], copy: "Elegant high-rise living in Kokapet with modern facilities, thoughtful layouts and excellent connectivity to IT hubs and business districts." },
  { name: "Aparna New Lands", location: "Nallagandla, Hyderabad", category: "Apartments", tag: "Residential", image: P.aparnaNewLands, specs: ["Apartments", "Nallagandla", "Family living"], copy: "Spacious family residences in Nallagandla, blending green surroundings with well-equipped infrastructure and strong community amenities." },
  { name: "Candeur Crescent", location: "Gachibowli, Hyderabad", category: "Apartments", tag: "Residential", image: P.candeurCrescent, specs: ["Apartments", "Gachibowli", "IT-hub proximity"], copy: "Contemporary residences in Gachibowli, minutes from major IT parks and business districts — a smart, future-ready investment choice." },
  { name: "Radhey Raaga Villas", location: "Velimela, Hyderabad", category: "Villas", tag: "Residential", image: P.radheyRaaga, specs: ["4 BHK Villas", "Velimela", "Independent"], copy: "Independent 4 BHK villas in Velimela offering private, premium living with modern architecture and generous open space." },
  { name: "DSR Developments", location: "Gachibowli, Hyderabad", category: "Apartments", tag: "Residential", image: P.dsr, specs: ["Apartments", "Gachibowli", "Premium"], copy: "Quality residences by a leading Hyderabad developer, thoughtfully designed for comfortable living with reliable infrastructure and security." },
  { name: "Green Space", location: "Bachupally, Hyderabad", category: "Apartments", tag: "Residential", image: P.greenSpace, specs: ["Apartments", "Bachupally", "Green living"], copy: "Green, community-led living in Bachupally with wide roads, clean surroundings and world-class infrastructure in a rapidly growing district." },
];

export const popularPlaces: Array<{ name: string; note: string; image: string }> = [
  { name: "Kokapet", note: "A fast-appreciating residential corridor along the Outer Ring Road, home to premium high-rise communities.", image: P.rajapushpaPristinia },
  { name: "Financial District", note: "Hyderabad's premier business and residential hub, close to IT parks and commercial landmarks.", image: P.rajapushpaInfina },
  { name: "Gachibowli", note: "A prime IT-corridor location with excellent connectivity, minutes from major tech campuses.", image: P.candeurCrescent },
  { name: "Bachupally", note: "A rapidly growing residential district known for green surroundings and world-class infrastructure.", image: P.greenSpace },
  { name: "Velimela", note: "An emerging premium villa destination offering independent, spacious living near the ORR.", image: P.radheyRaaga },
  { name: "Nallagandla", note: "A family-friendly locality with planned development, green space and strong community amenities.", image: P.aparnaNewLands },
];

export const commitments: Array<[LucideIcon, string]> = [
  [Sparkles, "Clarity-led advisory"],
  [Target, "Outcome-oriented guidance"],
  [ShieldCheck, "Secure & transparent"],
  [Handshake, "With you at every stage"],
];

export const glance: Array<[string, string]> = [
  ["Company", "GAK Properties"],
  ["Industry", "Real Estate & Wealth Advisory"],
  ["Founded", "2015"],
  ["Experience", "10+ Years of Service"],
  ["Headquarters", "Hyderabad, Telangana, India"],
  ["Positioning", "Strategic Wealth Advisory Firm"],
  ["Primary market", "Hyderabad"],
  ["Specialties", "Residential · Commercial · Villas · Plots · Investment Advisory · Risk Assessment"],
];

export const mapPin = MapPin;

/* Direct contact — used by the home lead form and the chat/WhatsApp entry points. */
export const contactPhone = { display: "+91 908908 0505", tel: "+919089080505", whatsapp: "919089080505" };

export type ExclusiveMandate = { label: string; name: string; builder: string; description: string; rera: string; image: string };

export const exclusiveMandate: ExclusiveMandate = {
  label: "Current exclusive mandate",
  name: "Green Space Marvel",
  builder: "J-One Infra",
  description: "Green Space Marvel is a thoughtfully planned residential community surrounded by greenery and peaceful open spaces.",
  rera: "P02400008156",
  image: marvelImages.render,
};

export type MarketInsight = { icon: LucideIcon; title: string; text: string };

export const marketInsights: MarketInsight[] = [
  { icon: FileBarChart, title: "Registrations", text: "We track monthly property registration data across Hyderabad to gauge real demand, not just listing activity." },
  { icon: TrendingUp, title: "Pricing Trends & Inventory", text: "Corridor-by-corridor pricing movement and unsold inventory levels, so you know where value still exists." },
  { icon: ClipboardList, title: "Major Land Transactions", text: "Large land deals signal where the next growth corridor is forming — we track them so you invest ahead of the curve." },
];

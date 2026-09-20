import {
  Building2,
  CheckCircle2,
  Compass,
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
  type LucideIcon,
} from "lucide-react";
import projectVilla from "@/assets/project-villa.jpg";
import projectAtrium from "@/assets/project-atrium.jpg";
import projectCoast from "@/assets/project-coast.jpg";

export const navItems: Array<{ label: string; to: string }> = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Focus", to: "/focus" },
  { label: "Market", to: "/market" },
  { label: "Approach", to: "/approach" },
  { label: "Projects", to: "/projects" },
  { label: "Leadership", to: "/leadership" },
  { label: "Contact", to: "/contact" },
];

export type FocusArea = { icon: LucideIcon; num: string; title: string; text: string; className?: string };

export const focusAreas: FocusArea[] = [
  { icon: Building2, num: "01", title: "Real Estate", text: "Guidance across residential and investment real estate in Hyderabad's high-growth corridors.", className: "md:col-span-2" },
  { icon: Home, num: "02", title: "Apartments & Flats", text: "Residential apartment opportunities, including launches publicly promoted in Kokapet, Hyderabad." },
  { icon: Landmark, num: "03", title: "Villas", text: "Independent villa living, including the publicly identified GAK Chirayu Villas in Bachupally." },
  { icon: LandPlot, num: "04", title: "Plots & Properties", text: "Land and property opportunities evaluated against your requirements and investment objectives." },
  { icon: TrendingUp, num: "05", title: "Real-Estate Investing", text: "Investment-minded property guidance focused on long-term, outcome-oriented value." },
  { icon: Gem, num: "06", title: "Strategic Wealth Advisory", text: "Clarity-led advisory that frames every property decision around your individual goals." },
];

export type ApproachStep = { icon: LucideIcon; num: string; title: string; text: string };

export const approachSteps: ApproachStep[] = [
  { icon: Search, num: "01", title: "Understand", text: "Understanding the requirement first — your goals, timeline, and constraints before anything else." },
  { icon: Compass, num: "02", title: "Explore", text: "Exploring relevant property opportunities that genuinely fit your individual requirements." },
  { icon: LineChart, num: "03", title: "Evaluate", text: "Evaluating the available information — location, pricing, specifications, and approvals." },
  { icon: CheckCircle2, num: "04", title: "Decide", text: "Making an informed, outcome-oriented decision with clarity maintained at every step." },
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

export const projects: Project[] = [
  { name: "GAK Chirayu Villas", location: "Bachupally, Hyderabad", category: "Villas", tag: "Residential", image: projectVilla, specs: ["Villas", "Bachupally", "GAK Group development"], copy: "Publicly identified as a GAK Group residential villa development in Bachupally, Hyderabad. Project specifications, approvals and availability should be independently verified." },
  { name: "Kokapet Residences", location: "Kokapet, Hyderabad", category: "Apartments", tag: "Residential", image: projectAtrium, specs: ["Apartments", "Kokapet", "Publicly promoted"], copy: "Residential apartment opportunities publicly promoted by GAK Group in Kokapet, one of Hyderabad's fast-growing residential districts." },
  { name: "Plots & Properties", location: "Hyderabad", category: "Plots & Properties", tag: "Land", image: projectCoast, specs: ["Plots", "Hyderabad", "By objective"], copy: "Land and property opportunities across the Hyderabad market, evaluated against your individual requirements and investment objectives." },
];

export const locations: Array<{ name: string; note: string }> = [
  { name: "Kokapet", note: "Apartment opportunities publicly promoted by GAK Group in a fast-growing Hyderabad residential district." },
  { name: "Bachupally", note: "Home to GAK Chirayu Villas — a publicly identified GAK Group residential villa development." },
];

export const commitments: Array<[LucideIcon, string]> = [
  [Sparkles, "Clarity-led advisory"],
  [Target, "Outcome-oriented guidance"],
  [ShieldCheck, "Independent verification"],
  [Handshake, "With you at every stage"],
];

export const glance: Array<[string, string]> = [
  ["Company", "GAK Group"],
  ["Industry", "Real Estate"],
  ["Founded", "2015"],
  ["Company type", "Privately Held"],
  ["Headquarters", "Hyderabad, Telangana, India"],
  ["Public positioning", "Strategic Wealth Advisory Firm"],
  ["Primary market", "Hyderabad"],
  ["Specialties", "Real Estate · Apartments · Flats · Villas · Plots · Properties · Hyderabad Real Estate · Investing"],
];

export const aboutStats: Array<[number, string, string]> = [
  [11, "+", "Years guiding buyers"],
  [6, "", "Focus verticals"],
  [4, "", "Stage clarity process"],
  [2, "", "Signature locations"],
];

export const mapPin = MapPin;

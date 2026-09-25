// GAK Properties insights (blog). Market figures: Knight Frank H1 2026; legal points: RERA Act, 2016.
import { projectImages } from "@/lib/gak-images";
import { marvelImages } from "@/lib/marvel-data";
import masterPlan from "@/assets/marvel/master-plan.webp";
import { marketSource } from "@/lib/market-data";

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "callout"; text: string }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "source"; text: string; url: string };

export type Insight = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  date: string; // ISO
  readMins: number;
  image: string;
  body: Block[];
};

export const insights: Insight[] = [
  {
    slug: "hyderabad-housing-market-h1-2026",
    category: "Market report",
    title: "Hyderabad housing in 2026: what the latest numbers say",
    excerpt: "Prices up 7% a year, sales steady and buyers moving up the value chain — a plain-English read of Knight Frank's H1 2026 report.",
    date: "2026-09-18",
    readMins: 5,
    image: projectImages.rajapushpaInfina,
    body: [
      { type: "p", text: "Every six months Knight Frank publishes one of the most closely followed reports on India's housing markets. The H1 2026 edition, released in July, covers January to June 2026. Here is what it says about Hyderabad, and what it means if you are buying." },
      { type: "h2", text: "Prices: still climbing, at a steadier pace" },
      { type: "p", text: "The average residential price in Hyderabad reached ₹8,258 per sq.ft in H1 2026, up 7% year on year. For the full year 2025 the average was ₹8,200, up 13%. Growth has cooled from 2025's double-digit pace but remains firmly positive, led by the western corridor — Financial District, Kokapet, Narsingi and Nanakramguda." },
      { type: "p", text: "Over the longer run the trend is clear: on Knight Frank's price-movement chart, the city average has risen from roughly ₹3,480 per sq.ft in H1 2015 to ₹8,258 today — about 2.4 times in eleven years." },
      { type: "h2", text: "Sales: steady, and increasingly premium" },
      { type: "ul", items: [
        "19,249 homes were sold in H1 2026, 1% more than a year earlier. The city sold 38,403 homes in 2025 (up 4%).",
        "Homes priced ₹1–2 Cr were the largest segment at 45% of sales.",
        "The ₹2–5 Cr segment grew its share from 18% to 23%, a 30% rise in volume, while homes under ₹50 lakh fell from 5% to 3% of sales.",
      ] },
      { type: "h2", text: "West Hyderabad still leads" },
      { type: "p", text: "West Hyderabad accounted for 60% of sales and 61% of new launches in H1 2026, thanks to its proximity to HITEC City, Gachibowli, the Financial District and Nanakramguda, and its ORR connectivity. It also holds the largest unsold stock (36,458 homes), but absorbs it at a manageable pace of 6.2 quarters." },
      { type: "table", head: ["West micro-market", "Price range, H1 2026 (₹/sq.ft)", "12-month change"], rows: [["Kokapet", "11,179 – 12,500", "+2%"], ["Manikonda", "9,486 – 9,628", "+5%"]] },
      { type: "h2", text: "Supply is calibrated, not collapsing" },
      { type: "p", text: "New launches dipped 2% to 20,466 homes as developers took a more careful approach under stricter regulatory oversight. Unsold inventory rose 3% to 56,095 homes, with an overall quarters-to-sell of 5.9 — the report calls market health \"broadly comfortable\"." },
      { type: "callout", text: "What it means for buyers: demand is end-user driven and concentrated in well-located, compliant, amenity-rich projects. In the west, established micro-markets continue to command a premium — so compare a project's rate against its micro-market, not the city average." },
      { type: "source", text: marketSource.label, url: marketSource.url },
    ],
  },
  {
    slug: "otp-vs-clp-payment-plans",
    category: "Buyer's guide",
    title: "OTP vs CLP: how your payment plan changes what you pay",
    excerpt: "The same home can cost lakhs less depending on how you pay. Here's how one-time and construction-linked plans compare — with real numbers.",
    date: "2026-09-10",
    readMins: 4,
    image: marvelImages.render,
    body: [
      { type: "p", text: "When you buy an under-construction home, the price per sq.ft is often quoted two ways. The payment plan you choose can change your total cost by lakhs of rupees, so it is worth understanding both before you sign." },
      { type: "h2", text: "The two plans" },
      { type: "ul", items: [
        "CLP (construction-linked plan): you pay in stages tied to construction milestones — booking, foundation, each slab, finishing, possession. The rate is higher, but your money goes out as the building rises.",
        "OTP (one-time payment plan): you pay most or all of the price upfront, in a short window. In return, the developer offers a lower rate.",
      ] },
      { type: "h2", text: "A worked example: Green Space Marvel" },
      { type: "p", text: "At Green Space Marvel in Puppalaguda, the published OTP rate is ₹6,999 per sq.ft and the CLP rate is ₹8,499 per sq.ft — the OTP rate is about 17.6% lower. Here is the basic cost (super built-up area × rate) for each home size:" },
      { type: "table", head: ["Home size", "OTP (₹6,999)", "CLP (₹8,499)", "Difference"], rows: [
        ["1,890 sq.ft", "₹1,32,28,110", "₹1,60,63,110", "₹28,35,000"],
        ["2,235 sq.ft", "₹1,56,42,765", "₹1,89,95,265", "₹33,52,500"],
        ["2,695 sq.ft", "₹1,88,62,305", "₹2,29,04,805", "₹40,42,500"],
      ] },
      { type: "p", text: "These are basic costs only. GST (currently 5% on under-construction homes outside the affordable category), stamp duty and registration, parking, amenities and other charges are extra — ask for the full cost sheet." },
      { type: "h2", text: "How to decide" },
      { type: "ul", items: [
        "Cash flow: OTP needs the money now. If you would have to break investments or borrow at a high rate to fund it, weigh that cost against the saving.",
        "Home loans: banks usually disburse against construction stages. Check with your lender whether an OTP schedule works with your loan, and when your EMIs would start.",
        "Risk: with OTP, most of your money is with the developer before the building is complete. Check the developer's track record and the project's RERA registration and quarterly progress updates.",
        "Protection: under the RERA Act, 70% of the money collected from buyers must be kept in a separate account and used only for that project's construction and land cost.",
      ] },
      { type: "callout", text: "Rule of thumb: if you have the funds and confidence in the developer, OTP can save a substantial amount. If cash flow or delivery risk worries you, CLP spreads both out. Speak to your advisor and chartered accountant before choosing." },
    ],
  },
  {
    slug: "how-to-verify-ts-rera-project",
    category: "Due diligence",
    title: "How to check a TS-RERA project before you pay a rupee",
    excerpt: "A 10-minute checklist to verify any Telangana project on the RERA portal — and the buyer protections the law gives you.",
    date: "2026-09-02",
    readMins: 4,
    image: masterPlan,
    body: [
      { type: "p", text: "Every residential project in Telangana with more than 500 sq.m of land or more than eight apartments must be registered with the Telangana State Real Estate Regulatory Authority (TS-RERA) before it is advertised or sold. Registration is your single best source of verified information about a project. Here is how to use it." },
      { type: "h2", text: "Step by step" },
      { type: "ul", items: [
        "Get the registration number from the advertisement or brochure — it must be printed there (for example, P02400008156 for Green Space Marvel).",
        "Search it on the official portal, rera.telangana.gov.in, and open the project's registration page.",
        "Match the details: promoter name, project name, land area, number of towers and floors, and the approved layout.",
        "Note the declared completion date — this is the date the promoter is legally committed to.",
        "Read the quarterly progress updates. Promoters must upload construction status, bookings and approvals on the portal every quarter.",
        "Look for complaints or orders against the project or promoter on the same portal.",
      ] },
      { type: "h2", text: "Protections you get under the RERA Act, 2016" },
      { type: "ul", items: [
        "Carpet area pricing: homes must be sold on carpet area — the usable floor area inside your walls, excluding external walls, shafts and exclusive balconies.",
        "10% advance cap: the promoter cannot take more than 10% of the cost as an advance or application fee before a written agreement for sale is signed and registered.",
        "Separate account: 70% of buyer payments must go into a separate account used only for that project's construction and land cost.",
        "Delay compensation: if possession is delayed beyond the agreed date, you can claim interest for the delay or withdraw with a refund plus interest.",
        "Structural defects: for five years from possession, the promoter must fix structural defects at no cost to you.",
      ] },
      { type: "callout", text: "Never pay on the strength of a brochure alone. Five minutes on the RERA portal confirms the project exists, is approved and is on track. The GAK desk will walk you through it for any project we advise on." },
    ],
  },
];

export const findInsight = (slug: string) => insights.find((i) => i.slug === slug);

export const formatDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

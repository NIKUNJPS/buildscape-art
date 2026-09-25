// Hyderabad residential market figures — Knight Frank, "India Real Estate: Residential & Office Market H1 2026" (Jul 2026).
// The price series is read from the report's "Average residential price movement" chart (INR/sq m → INR/sq ft,
// rounded); the H2 2025 and H1 2026 points are the report's published averages.

export const marketSource = {
  label: "Knight Frank Research — India Real Estate, H1 2026",
  url: "https://content.knightfrank.com/research/3116/documents/en/india-real-estate-office-and-residential-market-h1-2026-12927.pdf",
};

export const priceSeries: Array<{ period: string; value: number }> = [
  { period: "H1 2015", value: 3481 },
  { period: "H2 2015", value: 3595 },
  { period: "H1 2016", value: 3595 },
  { period: "H2 2016", value: 3685 },
  { period: "H1 2017", value: 3685 },
  { period: "H2 2017", value: 3793 },
  { period: "H1 2018", value: 3985 },
  { period: "H2 2018", value: 4064 },
  { period: "H1 2019", value: 4346 },
  { period: "H2 2019", value: 4472 },
  { period: "H1 2020", value: 4647 },
  { period: "H2 2020", value: 4484 },
  { period: "H1 2021", value: 4695 },
  { period: "H2 2021", value: 5728 },
  { period: "H1 2022", value: 5975 },
  { period: "H2 2022", value: 6053 },
  { period: "H1 2023", value: 6576 },
  { period: "H2 2023", value: 6744 },
  { period: "H1 2024", value: 6901 },
  { period: "H2 2024", value: 7261 },
  { period: "H1 2025", value: 7688 },
  { period: "H2 2025", value: 8200 },
  { period: "H1 2026", value: 8258 },
];

const first = priceSeries[0]!.value;
const last = priceSeries[priceSeries.length - 1]!.value;
export const growthSince2015 = Math.round(((last - first) / first) * 100); // ≈ 137

export type MarketStat = { value: number; prefix?: string; suffix: string; label: string; note: string };

export const marketStats: MarketStat[] = [
  { value: 8258, prefix: "₹", suffix: "", label: "Avg. price / sq.ft", note: "H1 2026 · up 7% YoY" },
  { value: 38403, suffix: "", label: "Homes sold in 2025", note: "Up 4% YoY" },
  { value: 60, suffix: "%", label: "Sales in West Hyderabad", note: "Share of H1 2026 sales" },
  { value: 45, suffix: "%", label: "Sales in ₹1–2 Cr homes", note: "Largest segment, H1 2026" },
];

export const growthStats: MarketStat[] = [
  { value: 7, prefix: "+", suffix: "%", label: "Avg. price growth", note: "YoY, H1 2026" },
  { value: growthSince2015, prefix: "+", suffix: "%", label: "Price rise since 2015", note: "H1 2015 → H1 2026" },
  { value: 38403, suffix: "", label: "Homes sold in 2025", note: "Up 4% YoY" },
];

import type { ArtistData, MerchProduct, RetailerAllocation } from "../types";

export type RegionKey = "US" | "Canada" | "UK" | "Latin America" | "Asia" | "Africa";

export interface MerchRetailer {
  id: string;
  name: string;
  territoryLabel: string;
  regions: RegionKey[];
  isGlobal?: boolean;
  accentColor: string;
  badgeText: string;
  description: string;
  /** Relative foot-traffic / reach multiplier for weekly demand calculation */
  reachMultiplier: number;
}

export const MERCH_RETAILERS: MerchRetailer[] = [
  {
    id: "global_physicals",
    name: "Global Physicals",
    territoryLabel: "Global",
    regions: ["US", "Canada", "UK", "Latin America", "Asia", "Africa"],
    isGlobal: true,
    accentColor: "#2563eb",
    badgeText: "GL",
    description: "Worldwide record & merch distribution across every major territory.",
    reachMultiplier: 1.35,
  },
  {
    id: "sundown_records",
    name: "Sundown Records",
    territoryLabel: "Canada Only",
    regions: ["Canada"],
    accentColor: "#dc2626",
    badgeText: "CA",
    description: "Canada's flagship independent & major physical storefront chain.",
    reachMultiplier: 0.72,
  },
  {
    id: "urban_notfittings",
    name: "Urban NotFittings",
    territoryLabel: "USA, Canada, Latin America",
    regions: ["US", "Canada", "Latin America"],
    accentColor: "#18181b",
    badgeText: "AM",
    description: "Trend-driven apparel & vinyl retailer spanning the Americas.",
    reachMultiplier: 1.15,
  },
  {
    id: "sippin",
    name: "Sippin’",
    territoryLabel: "UK Only",
    regions: ["UK"],
    accentColor: "#7c3aed",
    badgeText: "UK",
    description: "London-born high-street vinyl, CD, and streetwear stockist.",
    reachMultiplier: 0.85,
  },
  {
    id: "bang_bang",
    name: "Bang Bang",
    territoryLabel: "Africa Only",
    regions: ["Africa"],
    accentColor: "#ea580c",
    badgeText: "AF",
    description: "Premier music & culture retail network serving fans across Africa.",
    reachMultiplier: 0.78,
  },
];

export const getMerchRetailerById = (id: string): MerchRetailer | undefined =>
  MERCH_RETAILERS.find((r) => r.id === id);

/** Physical products can be shipped to retailers; digital Ringtones cannot. */
export const isShippableToRetailer = (
  item: MerchProduct,
  retailer: MerchRetailer
): { eligible: boolean; reason?: string } => {
  if (item.type === "Ringtone") {
    return { eligible: false, reason: "Digital item" };
  }
  if (item.regionExclusive === "US") {
    if (!retailer.isGlobal && !retailer.regions.includes("US")) {
      return { eligible: false, reason: "US Exclusive" };
    }
  }
  if (item.regionExclusive === "UK") {
    if (!retailer.isGlobal && !retailer.regions.includes("UK")) {
      return { eligible: false, reason: "UK Exclusive" };
    }
  }
  return { eligible: true };
};

export const getRetailerRegionalPop = (
  artistData: ArtistData,
  retailer: MerchRetailer
): number => {
  const rp = artistData.regionalPopularity;
  if (!rp) return Math.max(5, artistData.popularity || 10);
  const sum = retailer.regions.reduce((acc, reg) => acc + (rp[reg] ?? artistData.popularity ?? 10), 0);
  return sum / retailer.regions.length;
};

export const computeRetailerWeeklyDemand = (
  item: MerchProduct,
  retailer: MerchRetailer,
  artistData: ArtistData,
  options?: { albumAgeWeeks?: number; isLiteBoostActive?: boolean }
): number => {
  const elig = isShippableToRetailer(item, retailer);
  if (!elig.eligible) return 0;

  const baseReach = Math.max(
    artistData.youtubeSubscribers || 0,
    (artistData.monthlyListeners || 0) * 0.5,
    (artistData.popularity || 10) * 25000,
    2500
  );
  const pop = artistData.popularity || 10;
  const popularityMultiplier = Math.max(0.2, pop / 50);
  const regionalPop = getRetailerRegionalPop(artistData, retailer);
  const regionalFactor = 0.35 + (regionalPop / 100) * 1.35;
  const hypeFactor = 1 + (artistData.hype || 0) / 25;

  let demand =
    (baseReach / 3800) *
    popularityMultiplier *
    hypeFactor *
    regionalFactor *
    retailer.reachMultiplier;

  // Release window surge (weeks 0-4)
  const albumAgeWeeks = options?.albumAgeWeeks ?? -1;
  if (albumAgeWeeks >= 0 && albumAgeWeeks <= 4) {
    const surgeMult = albumAgeWeeks <= 1 ? 3.8 : Math.max(1.3, (5 - albumAgeWeeks) * 0.9);
    demand *= surgeMult;
  }

  // Price elasticity
  const recommendedPrice =
    item.type === "Vinyl"
      ? 39.98
      : item.type === "CD"
        ? 12.98
        : item.type === "Cassette"
          ? 14.98
          : item.type === "T-Shirt"
            ? 35.0
            : item.type === "Hoodie"
              ? 65.0
              : 12.98;
  const safePrice = Math.max(0.01, item.price);
  demand *= Math.pow(recommendedPrice / safePrice, 1.2);

  // Bonus tracks boost
  if (item.bonusSongTitles && item.bonusSongTitles.length > 0) {
    demand *= 1.25;
  }

  // Lite boost
  if (options?.isLiteBoostActive && artistData.salesBoost > 0) {
    demand *= 1 + artistData.salesBoost / 100;
  }

  return Math.max(10, Math.floor(demand));
};

export const getDemandTier = (
  demand: number
): { label: "Very High" | "High" | "Moderate" | "Low"; colorClass: string; barPct: number } => {
  if (demand >= 15000) {
    return { label: "Very High", colorClass: "text-rose-600 bg-rose-50 border-rose-200", barPct: 100 };
  }
  if (demand >= 4000) {
    return { label: "High", colorClass: "text-amber-700 bg-amber-50 border-amber-200", barPct: 75 };
  }
  if (demand >= 800) {
    return { label: "Moderate", colorClass: "text-emerald-700 bg-emerald-50 border-emerald-200", barPct: 48 };
  }
  return { label: "Low", colorClass: "text-zinc-600 bg-zinc-100 border-zinc-200", barPct: 24 };
};

export const getRetailerAllocation = (
  item: MerchProduct,
  retailerId: string
): RetailerAllocation => {
  return item.retailers?.[retailerId] ?? { stock: 0, demand: 0, unitsSold: 0, weeklySales: 0 };
};

export const getTotalRetailerStock = (item: MerchProduct): number => {
  if (!item.retailers) return 0;
  return Object.values(item.retailers).reduce((sum, alloc) => sum + (alloc?.stock || 0), 0);
};

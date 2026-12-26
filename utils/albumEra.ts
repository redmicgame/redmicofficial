import type { AlbumEraPlan, ArtistData, GameDate, Release } from "../types";
import type { RegionKey } from "./merchRetailers";

export const ERA_REGIONS: RegionKey[] = [
  "US",
  "Canada",
  "UK",
  "Latin America",
  "Asia",
  "Africa",
];

export const CITIES_BY_REGION: Record<RegionKey, string[]> = {
  US: [
    "Los Angeles",
    "New York City",
    "Atlanta",
    "Chicago",
    "Houston",
    "Miami",
    "Nashville",
    "Seattle",
    "Philadelphia",
    "Detroit",
  ],
  Canada: [
    "Toronto",
    "Vancouver",
    "Montreal",
    "Calgary",
    "Ottawa",
    "Edmonton",
  ],
  UK: [
    "London",
    "Manchester",
    "Birmingham",
    "Glasgow",
    "Liverpool",
    "Bristol",
  ],
  "Latin America": [
    "Mexico City",
    "São Paulo",
    "Buenos Aires",
    "Bogotá",
    "Lima",
    "Santiago",
    "San Juan",
    "Rio de Janeiro",
  ],
  Asia: [
    "Tokyo",
    "Seoul",
    "Manila",
    "Singapore",
    "Bangkok",
    "Mumbai",
    "Jakarta",
    "Taipei",
  ],
  Africa: [
    "Lagos",
    "Johannesburg",
    "Cape Town",
    "Accra",
    "Nairobi",
    "Abuja",
    "Cairo",
    "Casablanca",
  ],
};

export const BLACKOUT_PRESET_COLORS: { name: string; hex: string }[] = [
  { name: "Black", hex: "#000000" },
  { name: "Charcoal", hex: "#18181b" },
  { name: "Crimson", hex: "#7f1d1d" },
  { name: "Midnight", hex: "#1e1b4b" },
  { name: "Forest", hex: "#14532d" },
  { name: "Bronze", hex: "#78350f" },
  { name: "Bone", hex: "#e7e5e4" },
];

export const LISTENING_PARTY_VIBES: { id: string; label: string; detail: string }[] = [
  { id: "warehouse", label: "Warehouse Playback", detail: "Loud sound system, moody lighting, core fans." },
  { id: "studio", label: "Intimate Studio Session", detail: "Track-by-track storytelling with press & tastemakers." },
  { id: "rooftop", label: "Rooftop Sunset Event", detail: "Invite-only golden hour listening & photo moments." },
  { id: "fanclub", label: "Secret Fan Club Room", detail: "First-listen surprise for your top listeners." },
];

/** Builds an offline solid-color SVG avatar URL used for social media blackout. */
export const buildSolidColorAvatarDataUrl = (hexColor: string): string => {
  const safe = /^#[0-9a-fA-F]{6}$/.test(hexColor.trim()) ? hexColor.trim() : "#000000";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="${safe}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const isCompilationRelease = (release: Release): boolean => {
  return release.type === "Compilation";
};

export const isEpOrMixtapeRelease = (release: Release): boolean => {
  return release.type === "EP" || release.type === "Mixtape" || !!release.isMixtape;
};

export const isAutomaticEraRelease = (release: Release): boolean => {
  if (isCompilationRelease(release)) return false;
  if (isEpOrMixtapeRelease(release)) return false;
  return (
    release.type === "Album" ||
    release.type === "Album (Deluxe)" ||
    release.type === "Studio Album" ||
    release.type === "Deluxe" ||
    release.type === "Live Album" ||
    release.type === "Soundtrack"
  );
};

export const getDateAbsWeek = (d: GameDate): number => d.year * 52 + d.week;

export interface EraPhaseInfo {
  /** Positive = weeks until release, 0 = release week, negative = weeks after release */
  deltaWeeks: number;
  weeksSinceRelease: number;
  activePhase: "pre" | "release" | "interlude" | "post";
  statusLabel: string;
  windowSummary: string;
  isPrePrimeWindow: boolean;
  isReleaseWindow: boolean;
  isPostWindow: boolean;
}

export const getEraPhaseInfo = (
  releaseDate: GameDate,
  currentDate: GameDate,
  isReleased?: boolean
): EraPhaseInfo => {
  const deltaWeeks = getDateAbsWeek(releaseDate) - getDateAbsWeek(currentDate);
  const weeksSinceRelease = -deltaWeeks;

  if (!isReleased && deltaWeeks > 0) {
    const isPrePrimeWindow = deltaWeeks <= 8;
    return {
      deltaWeeks,
      weeksSinceRelease,
      activePhase: "pre",
      statusLabel: isPrePrimeWindow
        ? `Pre-Album · ${deltaWeeks}w to drop`
        : `Scheduled · ${deltaWeeks}w to drop`,
      windowSummary: isPrePrimeWindow
        ? "Inside the 8–0 week pre-album rollout window"
        : "Rollout window opens at 8 weeks before release (optional early actions available)",
      isPrePrimeWindow,
      isReleaseWindow: false,
      isPostWindow: false,
    };
  }

  if (weeksSinceRelease <= 4) {
    return {
      deltaWeeks,
      weeksSinceRelease: Math.max(0, weeksSinceRelease),
      activePhase: "release",
      statusLabel: weeksSinceRelease <= 0 ? "Release Week" : `Album Release · Week ${weeksSinceRelease}`,
      windowSummary: "Active album release window (weeks 0–4 after drop)",
      isPrePrimeWindow: deltaWeeks === 0,
      isReleaseWindow: true,
      isPostWindow: false,
    };
  }

  if (weeksSinceRelease < 8) {
    const rem = 8 - weeksSinceRelease;
    return {
      deltaWeeks,
      weeksSinceRelease,
      activePhase: "interlude",
      statusLabel: `Week ${weeksSinceRelease} Post-Drop`,
      windowSummary: `Post-album window begins in ${rem}w (Week 8+)`,
      isPrePrimeWindow: false,
      isReleaseWindow: false,
      isPostWindow: false,
    };
  }

  return {
    deltaWeeks,
    weeksSinceRelease,
    activePhase: "post",
    statusLabel: `Post-Album · Week ${weeksSinceRelease}`,
    windowSummary: "Post-album era active (8+ weeks after release)",
    isPrePrimeWindow: false,
    isReleaseWindow: false,
    isPostWindow: true,
  };
};

export interface EraProjectItem {
  release: Release;
  releaseDate: GameDate;
  source: "release" | "submission";
  isReleased: boolean;
  isAutoEra: boolean;
  isEpOrMixtape: boolean;
  isEraStarted: boolean;
  phase: EraPhaseInfo;
  plan: AlbumEraPlan;
}

export const collectEraProjects = (
  artistData: ArtistData,
  currentDate: GameDate
): EraProjectItem[] => {
  const seen = new Set<string>();
  const items: EraProjectItem[] = [];
  const albumEras = artistData.albumEras || {};

  // Scheduled or pending label submissions first
  (artistData.labelSubmissions || []).forEach((sub) => {
    const rel = sub.release;
    if (!rel || isCompilationRelease(rel) || rel.type === "Single") return;
    if (sub.status === "rejected") return;
    const isAuto = isAutomaticEraRelease(rel);
    const isEpMix = isEpOrMixtapeRelease(rel);
    if (!isAuto && !isEpMix) return;
    if (seen.has(rel.id)) return;
    seen.add(rel.id);

    const effectiveDate = sub.projectReleaseDate || rel.releaseDate || currentDate;
    const existingPlan = albumEras[rel.id];
    const isStarted = isAuto || !!existingPlan?.isManuallyStarted;

    items.push({
      release: rel,
      releaseDate: effectiveDate,
      source: "submission",
      isReleased: false,
      isAutoEra: isAuto,
      isEpOrMixtape: isEpMix,
      isEraStarted: isStarted,
      phase: getEraPhaseInfo(effectiveDate, currentDate, false),
      plan: existingPlan || { releaseId: rel.id, logs: [] },
    });
  });

  // Released & scheduled items in artistData.releases
  (artistData.releases || []).forEach((rel) => {
    if (!rel || isCompilationRelease(rel) || rel.type === "Single" || rel.isTakenDown) return;
    const isAuto = isAutomaticEraRelease(rel);
    const isEpMix = isEpOrMixtapeRelease(rel);
    if (!isAuto && !isEpMix) return;
    if (seen.has(rel.id)) return;
    seen.add(rel.id);

    const effectiveDate = rel.releaseDate || currentDate;
    const isReleased =
      rel.isReleased !== false &&
      !rel.isScheduled &&
      getDateAbsWeek(effectiveDate) <= getDateAbsWeek(currentDate);
    const phase = getEraPhaseInfo(effectiveDate, currentDate, isReleased);

    // Automatically end and remove eras 30 weeks after release
    if (isReleased && phase.weeksSinceRelease >= 30) return;

    const existingPlan = albumEras[rel.id];
    const isStarted = isAuto || !!existingPlan?.isManuallyStarted;

    items.push({
      release: rel,
      releaseDate: effectiveDate,
      source: "release",
      isReleased,
      isAutoEra: isAuto,
      isEpOrMixtape: isEpMix,
      isEraStarted: isStarted,
      phase,
      plan: existingPlan || { releaseId: rel.id, logs: [] },
    });
  });

  // Sort: upcoming/in-progress eras first, then most recent released
  return items.sort((a, b) => {
    const absA = getDateAbsWeek(a.releaseDate);
    const absB = getDateAbsWeek(b.releaseDate);
    return absB - absA;
  });
};

export const getEraDisplayTypeLabel = (release: Release): string => {
  if (release.isMixtape || release.type === "Mixtape") return "Mixtape";
  if (release.type === "EP") return "EP";
  if (release.type === "Album (Deluxe)" || release.type === "Deluxe") return "Deluxe Album";
  if (release.type === "Live Album") return "Live Album";
  if (release.type === "Soundtrack") return "Soundtrack";
  return "Album";
};

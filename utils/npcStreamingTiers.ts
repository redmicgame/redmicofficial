import { ARTIST_NAME_ALIASES, NPC_ARTIST_GENRES } from "../constants";

export type NpcStreamingTier = "S" | "A" | "B" | "C" | "D";

export interface NpcStreamingProfile {
  tier: NpcStreamingTier;
  label: string;
  firstWeekMin: number;
  firstWeekMax: number;
  stabilizedMin: number;
  stabilizedMax: number;
  /** Minimum player popularity required for organic inbox feature offers */
  minOfferPopularity: number;
  /** Typical payout range when this NPC invites the player onto their track */
  offerPayoutMin: number;
  offerPayoutMax: number;
}

export const TIER_PROFILES: Record<NpcStreamingTier, NpcStreamingProfile> = {
  S: {
    tier: "S",
    label: "Global Superstar",
    firstWeekMin: 5_000_000,
    firstWeekMax: 20_000_000,
    stabilizedMin: 200_000,
    stabilizedMax: 500_000,
    minOfferPopularity: 50,
    offerPayoutMin: 200_000,
    offerPayoutMax: 750_000,
  },
  A: {
    tier: "A",
    label: "Mainstream Star",
    firstWeekMin: 1_500_000,
    firstWeekMax: 5_500_000,
    stabilizedMin: 70_000,
    stabilizedMax: 210_000,
    minOfferPopularity: 38,
    offerPayoutMin: 100_000,
    offerPayoutMax: 350_000,
  },
  B: {
    tier: "B",
    label: "Established Hitmaker",
    firstWeekMin: 350_000,
    firstWeekMax: 1_600_000,
    stabilizedMin: 18_000,
    stabilizedMax: 75_000,
    minOfferPopularity: 28,
    offerPayoutMin: 45_000,
    offerPayoutMax: 150_000,
  },
  C: {
    tier: "C",
    label: "Rising / Niche Artist",
    firstWeekMin: 70_000,
    firstWeekMax: 350_000,
    stabilizedMin: 4_000,
    stabilizedMax: 18_000,
    minOfferPopularity: 15,
    offerPayoutMin: 15_000,
    offerPayoutMax: 55_000,
  },
  D: {
    tier: "D",
    label: "Underground / Emerging",
    firstWeekMin: 10_000,
    firstWeekMax: 50_000,
    stabilizedMin: 500,
    stabilizedMax: 3_000,
    minOfferPopularity: 5,
    offerPayoutMin: 3_000,
    offerPayoutMax: 18_000,
  },
};

const TIER_S_ARTISTS = [
  "Taelure Swif",
  "Drayke",
  "Da Weeknd",
  "Badd Bunee",
  "B.T.Z",
  "Beyonsay",
  "Rihana",
  "Justen Beiber",
  "Areana Granday",
  "Bilee Eylish",
  "Edd Sheerin",
  "Brunno Marz",
  "Kendrik Lamarr",
  "SIZZA",
  "Oliveeya Rodreego",
  "Sabreena Carpentur",
  "Laydee Gahgah",
  "Emynem",
  "Morgen Walen",
  "Poast Maloan",
  "Mychael Jaxon",
  "Da Beetles",
  "Adell",
  "Kanyay Wes",
  "Jungcook",
];

const TIER_A_ARTISTS = [
  "Traviss Skot",
  "Duah Leepa",
  "Haree Stylz",
  "Dojah Kat",
  "J. Koal",
  "Fyoochur",
  "21 Savij",
  "Playboy Kartee",
  "Chapel Rone",
  "Tayt McRae",
  "Karoll G",
  "Shakeera",
  "Pesso Plooma",
  "BLAKPYNK",
  "Luuk Koombs",
  "Zak Bryen",
  "Koldplay",
  "Kalvin Haris",
  "Nikki Minaje",
  "Kardi B",
  "Franck Oshun",
  "Lanah Del Rei",
  "Tylor, da Kreator",
  "Metrow Boomen",
  "Lynkin Parc",
  "Kween",
  "Elten Jon",
  "Whitnee Hooston",
  "Mariyah Karey",
  "Madonah",
  "Prinse",
  "Toopak",
  "Da Notorius B.I.G.",
  "Brittnee Speers",
  "Justen Timburlake",
  "Mylee Syrus",
  "Katee Perri",
  "Seleena Gomezz",
  "Imajine Dragonz",
  "Marune 5",
  "Shaun Mendez",
  "Joose WRLD",
  "XXXTENTASHUN",
  "Raww Alehandro",
  "Feyd",
  "J Balven",
  "Dayvid Getta",
  "Bobb Marlee",
  "Jey-Z",
  "Snoope Dog",
  "P!nck",
  "Ushur",
  "Aleesha Keyz",
];

const TIER_B_ARTISTS = [
  "Lill Baybee",
  "Gunnah",
  "Lill Oozie Vert",
  "Yung Thugg",
  "A$AP Rockee",
  "Popp Smoak",
  "Megun Da Stalyun",
  "Jak Harlo",
  "Lill Naz X",
  "Kameela Cabeyo",
  "Halzee",
  "Demee Luvato",
  "Charlee Pooth",
  "WunRepublik",
  "Arktik Monkees",
  "Charlee XCX",
  "Zed",
  "Marten Garix",
  "Aveechee",
  "Skrilex",
  "Diplow",
  "NuJeanz",
  "Strei Kidz",
  "TWYCE",
  "SEVENTENE",
  "Jenee",
  "Leesah",
  "ayspa",
  "LE SERAFEEM",
  "Ozunah",
  "Malumah",
  "Myke Towerz",
  "Bizarap",
  "Rosaleea",
  "Aneeta",
  "Burnah Boi",
  "Wizkyd",
  "Remah",
  "Temz",
  "Jelee Rohl",
  "Kris Stapilton",
  "Laney Wilsen",
  "Kaine Broun",
  "Karee Underwud",
  "Dolee Partin",
  "Jony Kash",
  "Shanaya Twayne",
  "50 Sent",
  "OwtKast",
  "Misee Eliott",
  "Kristina Agulera",
  "Nelee",
  "Blak Eyed Peez",
  "Bakstreet Boyz",
  "NSINK",
  "Destinee's Chyld",
  "TLZ",
  "Spyce Gurlz",
  "Avrell Laveen",
  "Kelee Clarksen",
  "Grene Dai",
  "Nirvanah",
  "Red Hott Chilee Pepers",
  "AC/DZ",
  "Gunz N' Rozez",
  "Bon Jovee",
  "Fleetwud Mak",
  "Da Rollin Stoanz",
  "Eegles",
  "Pynk Floid",
  "Led Zepelin",
  "ABBAA",
  "Dayvid Boey",
  "Steevee Wondur",
  "Fredee Merkury",
  "Jon Lenon",
  "Mak Miler",
  "Seleene Deeon",
];

const TIER_C_ARTISTS = [
  "Zarah Larsun",
  "Lorrde",
  "Da 1975",
  "Tayme Impalah",
  "Glas Anemals",
  "FINEAS",
  "Ise Spyce",
  "Lattow",
  "GloRilah",
  "Sexee Redd",
  "Koi Lerai",
  "Floh Mili",
  "Lill Yotty",
  "Troy Sivann",
  "ZAYNE",
  "Konan Grey",
  "Keshah",
  "Elah Langlee",
  "Rylee Grene",
  "Kasee Musgravez",
  "Baylee Zimmermin",
  "Shaboozy",
  "Tylor Childurs",
  "Kodee Jonson",
  "Megun Moronee",
  "(J)I-DULL",
  "Yung Meeko",
  "Shawn Pawl",
  "Shagee",
  "Popkaan",
  "Daveedo",
  "Asakay",
  "Omah Lai",
  "Amee Wynehouse",
  "Jorj Mychael",
  "Chestor Benington",
  "Nipsee Husel",
  "Bruse Springstien",
  "You2",
  "Phill Kolins",
  "Janett Jaxon",
  "Oasys",
  "Raydiohed",
  "Areetha Franklyn",
  "Dianna Ros",
  "Bea Geez",
  "Donah Summur",
  "Teena Turnur",
  "Syndi Lawper",
  "Cherr",
  "Deff Lepard",
  "No Dowt",
  "Aaleyah",
  "Loren Hil",
  "Purl Jamm",
  "Da Beech Boyz",
  "Da Supreems",
  "Jimee Hendriks",
  "Bobb Dylen",
  "Da Jaxon 5",
  "Aerosmythe",
  "Da Klash",
  "Ramoanz",
  "Blondee",
  "Duran Durann",
  "Da Kyure",
  "Depesh Moad",
  "Da Smyths",
  "INXSS",
];

const TIER_D_ARTISTS = [
  "Stuna Sandee",
  "TRYM",
  "Hudah Mostafa",
  "Sunshyne Benzee",
  "Kofee",
];

export const NPC_ARTIST_TIER_MAP: Record<string, NpcStreamingTier> = {};

const registerTierList = (names: string[], tier: NpcStreamingTier) => {
  for (const name of names) {
    NPC_ARTIST_TIER_MAP[name.toLowerCase().trim()] = tier;
  }
};

registerTierList(TIER_D_ARTISTS, "D");
registerTierList(TIER_C_ARTISTS, "C");
registerTierList(TIER_B_ARTISTS, "B");
registerTierList(TIER_A_ARTISTS, "A");
registerTierList(TIER_S_ARTISTS, "S");

export function getNpcStreamingTier(
  artistName?: string,
  customFeatureCost?: number
): NpcStreamingTier {
  if (!artistName || !artistName.trim()) {
    return "C";
  }

  const normalized = artistName.trim().toLowerCase();
  const aliased = (ARTIST_NAME_ALIASES[normalized] || artistName).trim().toLowerCase();

  if (NPC_ARTIST_TIER_MAP[normalized]) return NPC_ARTIST_TIER_MAP[normalized];
  if (NPC_ARTIST_TIER_MAP[aliased]) return NPC_ARTIST_TIER_MAP[aliased];

  if (typeof customFeatureCost === "number" && !Number.isNaN(customFeatureCost)) {
    if (customFeatureCost >= 1_500_000) return "S";
    if (customFeatureCost >= 400_000) return "A";
    if (customFeatureCost >= 100_000) return "B";
    if (customFeatureCost >= 25_000) return "C";
    return "D";
  }

  const genre = NPC_ARTIST_GENRES[artistName] || NPC_ARTIST_GENRES[ARTIST_NAME_ALIASES[normalized] || ""];
  if (genre === "Indie") return "D";

  return "C";
}

export function getNpcStreamingProfile(
  artistName?: string,
  customFeatureCost?: number
): NpcStreamingProfile {
  const tier = getNpcStreamingTier(artistName, customFeatureCost);
  return TIER_PROFILES[tier];
}

function seededFloat(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967296;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export interface FeatureSongStreamParams {
  songId: string;
  npcArtistName?: string;
  quality?: number;
  trait?: string;
  playerPopularity?: number;
  weeksSinceRelease: number;
  customFeatureCost?: number;
  applyRandomVariance?: boolean;
}

/**
 * Computes weekly streams ONLY for songs where the player is featured on an NPC's track (`isFeatureToNpc`).
 * Week 0 (`weeksSinceRelease === 0`) hits the artist's first-week range (e.g., 5M-20M for Drayke/Taelure Swif,
 * 10K-50K for Stuna Sandee/TRYM) and then smoothly decays toward the stabilized weekly floor (200K-500K / 500-3K).
 */
export function computeFeatureToNpcWeeklyStreams(params: FeatureSongStreamParams): number {
  const {
    songId,
    npcArtistName,
    quality = 65,
    trait,
    playerPopularity = 30,
    weeksSinceRelease,
    customFeatureCost,
    applyRandomVariance = true,
  } = params;

  const profile = getNpcStreamingProfile(npcArtistName, customFeatureCost);

  const hashFirst = seededFloat(`${songId}:${npcArtistName || ""}:firstWeek`);
  const hashStab = seededFloat(`${songId}:${npcArtistName || ""}:stabilized`);

  const qualityOffset = clamp((quality - 55) / 100, -0.25, 0.25);
  const playerOffset =
    playerPopularity >= 80 ? 0.12 : playerPopularity >= 55 ? 0.05 : playerPopularity >= 30 ? 0.01 : -0.02;

  let traitPeakBonus = 0;
  let traitDecaySpeed = 0.36;
  let traitStabBonus = 0;

  if (trait === "Smash Hit") {
    traitPeakBonus = 0.18;
    traitDecaySpeed = 0.24;
    traitStabBonus = 0.2;
  } else if (trait === "Slow Burner") {
    traitPeakBonus = -0.05;
    traitDecaySpeed = 0.23;
    traitStabBonus = 0.15;
  } else if (trait === "TocTic Hit" || trait === "TikTok Hit") {
    traitPeakBonus = 0.12;
    traitDecaySpeed = 0.29;
    traitStabBonus = 0.1;
  } else if (trait === "Radio Hit") {
    traitPeakBonus = 0.06;
    traitDecaySpeed = 0.27;
    traitStabBonus = 0.12;
  } else if (trait === "Flop") {
    traitPeakBonus = -0.22;
    traitDecaySpeed = 0.52;
    traitStabBonus = -0.22;
  }

  const tFirst = clamp(hashFirst * 0.7 + 0.15 + qualityOffset * 0.6 + playerOffset + traitPeakBonus, 0.02, 0.98);
  const tStab = clamp(hashStab * 0.7 + 0.15 + qualityOffset * 0.45 + playerOffset * 0.5 + traitStabBonus, 0.02, 0.98);

  const targetFirstWeek = Math.round(
    profile.firstWeekMin + tFirst * (profile.firstWeekMax - profile.firstWeekMin)
  );
  const targetStabilized = Math.round(
    profile.stabilizedMin + tStab * (profile.stabilizedMax - profile.stabilizedMin)
  );

  const age = Math.max(0, weeksSinceRelease);
  if (age === 0) {
    const debutNoise = applyRandomVariance ? 0.96 + Math.random() * 0.08 : 1.0;
    return clamp(
      Math.round(targetFirstWeek * debutNoise),
      profile.firstWeekMin,
      profile.firstWeekMax
    );
  }

  const excessOverStabilized = Math.max(0, targetFirstWeek - targetStabilized);
  const decayFactor = Math.exp(-traitDecaySpeed * age);
  const expectedWeekly = targetStabilized + excessOverStabilized * decayFactor;

  const weeklyNoise = applyRandomVariance ? 0.9 + Math.random() * 0.2 : 1.0;
  const noisyWeekly = Math.round(expectedWeekly * weeklyNoise);

  if (age >= 16) {
    return clamp(noisyWeekly, profile.stabilizedMin, profile.stabilizedMax);
  }

  return Math.max(profile.stabilizedMin, noisyWeekly);
}

export function getNpcFeatureOfferTerms(
  npcArtistName: string,
  playerPopularity: number,
  customFeatureCost?: number
): { payout: number; minPopularity: number; profile: NpcStreamingProfile } {
  const profile = getNpcStreamingProfile(npcArtistName, customFeatureCost);
  const popScale = clamp((playerPopularity || 0) / 100, 0, 1);
  const basePayout =
    profile.offerPayoutMin +
    (profile.offerPayoutMax - profile.offerPayoutMin) * (0.25 + 0.75 * popScale) * (0.8 + Math.random() * 0.4);
  return {
    payout: Math.max(1_000, Math.floor(basePayout)),
    minPopularity: profile.minOfferPopularity,
    profile,
  };
}

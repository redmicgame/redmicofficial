import {
  Artist,
  ArtistData,
  BusinessAcquisitionOffer,
  BusinessBrand,
  BusinessCategory,
  GameDate,
  GameState,
  Group,
  XPost,
} from '../types';
import { getMediaUrl } from './artistAgeUtils';
import { BUSINESS_CATEGORIES, getSafeArtistName } from './businessSimulation';

export interface AcquiringCompany {
  id: 'fatha_dollaz' | 'genie_industries' | 'dpix' | 'eighties_beauty' | 'kisskin';
  name: string;
  tagline: string;
  description: string;
  eligibleCategories: BusinessCategory[];
  /** Typical premium band offset inside [25, 400] */
  minPremiumPct: number;
  maxPremiumPct: number;
  logoStyle: 'serif' | 'editorial' | 'bold' | 'retro' | 'minimal';
}

export const ACQUIRING_COMPANIES: AcquiringCompany[] = [
  {
    id: 'fatha_dollaz',
    name: 'FATHA DOLLAZ',
    tagline: 'Global Luxury Beauty & Fragrance Conglomerate',
    description:
      'A powerhouse multi-category beauty holding group acquiring breakout perfume, skincare, beauty, and makeup empires.',
    eligibleCategories: ['perfume', 'beauty', 'skincare', 'makeup'],
    minPremiumPct: 45,
    maxPremiumPct: 400,
    logoStyle: 'bold',
  },
  {
    id: 'genie_industries',
    name: 'Genie Industries',
    tagline: 'Avant-Garde Fashion & Eyewear Group',
    description:
      'International luxury apparel and designer eyewear conglomerate investing heavily in artist-founded houses.',
    eligibleCategories: ['fashion', 'eyewear', 'accessories'],
    minPremiumPct: 35,
    maxPremiumPct: 360,
    logoStyle: 'editorial',
  },
  {
    id: 'dpix',
    name: 'D-PIX',
    tagline: 'Streetwear, Footwear & Eyewear Holdings',
    description:
      'Youth-culture lifestyle titan acquiring viral footwear, fashion, and eyewear labels with massive retail velocity.',
    eligibleCategories: ['shoes', 'fashion', 'eyewear', 'accessories'],
    minPremiumPct: 30,
    maxPremiumPct: 380,
    logoStyle: 'minimal',
  },
  {
    id: 'eighties_beauty',
    name: 'Eighties Beauty',
    tagline: 'Color Cosmetics & Beauty House',
    description:
      'Prestige cosmetics acquirer specializing in cult-favorite beauty and high-pigment makeup lines.',
    eligibleCategories: ['beauty', 'makeup'],
    minPremiumPct: 25,
    maxPremiumPct: 350,
    logoStyle: 'retro',
  },
  {
    id: 'kisskin',
    name: 'KISSKIN',
    tagline: 'Clinical & Barrier Skincare Collective',
    description:
      'Focused dermatological and viral skincare group aggressively buying out high-growth skincare labels.',
    eligibleCategories: ['skincare'],
    minPremiumPct: 40,
    maxPremiumPct: 400,
    logoStyle: 'serif',
  },
];

/**
 * Generates a crisp pure-black background with centered white wordmark SVG data URL
 * matching Pop Base acquisition announcement cards.
 */
export function buildAcquirerBlackLogoUrl(companyName: string, style?: AcquiringCompany['logoStyle']): string {
  const safeName = companyName
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const len = companyName.length;
  const fontSize = len <= 6 ? 96 : len <= 12 ? 64 : 48;
  const fontFamily =
    style === 'serif'
      ? "'Georgia', 'Times New Roman', serif"
      : style === 'editorial'
      ? "'Helvetica Neue', 'Arial', sans-serif"
      : "'Inter', 'Helvetica Neue', 'Arial', sans-serif";
  const letterSpacing = style === 'bold' || style === 'minimal' ? '6' : style === 'editorial' ? '3' : '2';
  const fontWeight = style === 'editorial' || style === 'serif' ? '500' : '800';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <rect width="800" height="800" fill="#000000" />
  <text x="400" y="408" text-anchor="middle" dominant-baseline="middle" fill="#FFFFFF" font-family="${fontFamily}" font-size="${fontSize}" font-weight="${fontWeight}" letter-spacing="${letterSpacing}">${safeName}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Maps a BusinessCategory to eligible acquiring companies.
 */
export function getEligibleAcquirersForBrand(business: BusinessBrand): AcquiringCompany[] {
  const cat = business.category;
  if (!cat) return [];
  return ACQUIRING_COMPANIES.filter((c) => c.eligibleCategories.includes(cat));
}

/**
 * Computes total brand enterprise valuation based on treasury, inventory assets,
 * revenue/profit performance, product lineup, hype, and artist star power.
 */
export function calculateBrandTotalValue(
  business: BusinessBrand,
  artistData?: ArtistData | null
): number {
  const treasury = Math.max(0, business.treasuryFunds || 0);

  const inventoryValue = (business.products || []).reduce((acc, p) => {
    const unitVal = Math.max(p.unitCost || 5, (p.price || 20) * 0.45);
    return acc + Math.max(0, p.currentStock || 0) * unitVal;
  }, 0);

  const totalRev = Math.max(0, business.totalRevenue || 0);
  const netProfit = Math.max(0, business.totalNetProfit || 0);
  const revenueMultiple = totalRev * 1.15 + netProfit * 2.25;

  const hypeFactor = Math.max(10, business.brandHype || 25);
  const popFactor = Math.max(20, artistData?.popularity || 50);
  const goodwill =
    (business.products?.length || 1) * 350_000 +
    hypeFactor * 45_000 * (0.6 + popFactor / 65);

  const baseCapital = Math.max(0, business.initialFunds || 0) * 0.35;

  const rawTotal = treasury + inventoryValue + revenueMultiple + goodwill + baseCapital;
  return Math.max(1_000_000, Math.round(rawTotal / 10_000) * 10_000);
}

/**
 * Generates 1 to N offers from eligible acquiring corporations, strictly priced
 * between +25% and +400% more than the brand's total valuation.
 */
export function generateAcquisitionOffersForBrand(params: {
  business: BusinessBrand;
  artistData?: ArtistData | null;
  date: GameDate;
  onlyCompanyId?: AcquiringCompany['id'];
}): BusinessAcquisitionOffer[] {
  const { business, artistData, date, onlyCompanyId } = params;
  if (business.llcStatus !== 'approved' || business.acquiredBy || !business.products?.length) {
    return [];
  }

  let eligible = getEligibleAcquirersForBrand(business);
  if (onlyCompanyId) {
    eligible = eligible.filter((c) => c.id === onlyCompanyId);
  }
  if (eligible.length === 0) return [];

  const valuation = calculateBrandTotalValue(business, artistData);
  const hypeNorm = Math.min(1, Math.max(0, (business.brandHype || 25) / 100));
  const popNorm = Math.min(1, Math.max(0, (artistData?.popularity || 50) / 100));
  const momentumBoost = (hypeNorm * 0.45 + popNorm * 0.35) * 140; // up to +112 pct bias

  return eligible.map((company) => {
    const rawMin = Math.max(25, company.minPremiumPct);
    const rawMax = Math.min(400, company.maxPremiumPct);
    // Bias within [25, 400] using momentum + randomness
    const randomSpread = rawMin + Math.random() * (rawMax - rawMin);
    const blended = randomSpread * 0.68 + Math.min(400, rawMin + momentumBoost + Math.random() * 110) * 0.32;
    const premiumPercent = Math.min(400, Math.max(25, Math.round(blended)));
    const offerAmount = Math.round((valuation * (1 + premiumPercent / 100)) / 10_000) * 10_000;

    return {
      id: `acq_${company.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      companyId: company.id,
      companyName: company.name,
      valuation,
      premiumPercent,
      offerAmount,
      offeredDate: { ...date },
      expiresWeeksRemaining: 6,
      status: 'pending',
    };
  });
}

/**
 * Formats acquisition amount in punchy Pop Base headline style ($1 BILLION, $42.5 MILLION, etc.)
 */
export function formatAcquisitionHeadlineAmount(amount: number): string {
  if (amount >= 1_000_000_000) {
    const val = amount / 1_000_000_000;
    return `$${val.toFixed(val >= 10 || Number.isInteger(val) ? 1 : 2).replace(/\.0+$/, '')} BILLION`;
  }
  if (amount >= 1_000_000) {
    const val = amount / 1_000_000;
    return `$${val.toFixed(val >= 100 || Number.isInteger(val) ? 0 : 1).replace(/\.0$/, '')} MILLION`;
  }
  return `$${amount.toLocaleString()}`;
}

export function getBrandIndustryNoun(business: BusinessBrand): string {
  switch (business.category) {
    case 'perfume':
      return 'fragrance';
    case 'beauty':
      return 'beauty';
    case 'makeup':
      return 'makeup';
    case 'skincare':
      return 'skincare';
    case 'fashion':
      return 'fashion';
    case 'shoes':
      return 'footwear';
    case 'eyewear':
    case 'accessories':
      return 'eyewear';
    case 'hair_care':
      return 'hair care';
    default: {
      const catKey = (business.category || 'beauty') as BusinessCategory;
      return (BUSINESS_CATEGORIES[catKey]?.label || 'consumer').toLowerCase();
    }
  }
}

export function resolveArtistPortraitForAcquisition(
  state: GameState,
  artistId: string,
  artistData: ArtistData
): string {
  if (artistData.wikipediaImageUrl) return artistData.wikipediaImageUrl;
  const gallery = [...(artistData.artistImages || [])].reverse();
  for (const item of gallery) {
    const resolved = getMediaUrl(item);
    if (resolved) return resolved;
  }

  let profile: Artist | Group | undefined;
  if (state.soloArtist && state.soloArtist.id === artistId) {
    profile = state.soloArtist;
  } else if (state.group) {
    if (state.group.id === artistId) {
      return state.group.image || state.group.imageUrl || '';
    }
    profile = state.group.members?.find((m) => m.id === artistId);
  }
  if (!profile) {
    profile =
      (state.artists || []).find((a) => a.id === artistId) ||
      (state.extraPlayableArtists || []).find((a) => a.id === artistId);
  }
  return profile?.image || profile?.imageUrl || artistData.image || '';
}

/**
 * Builds the Pop Base XPost announcing a brand acquisition with artist image on the left
 * and pure-black white-text acquiring company graphic on the right.
 */
export function buildPopBaseAcquisitionPost(params: {
  state: GameState;
  artistId: string;
  artistData: ArtistData;
  business: BusinessBrand;
  companyName: string;
  companyId: AcquiringCompany['id'];
  price: number;
  date: GameDate;
}): XPost {
  const { state, artistId, artistData, business, companyName, companyId, price, date } = params;
  const artistName = getSafeArtistName(state, artistId, artistData);
  const industryNoun = getBrandIndustryNoun(business);
  const amountText = formatAcquisitionHeadlineAmount(price);

  const companyMeta = ACQUIRING_COMPANIES.find((c) => c.id === companyId);
  const acquirerLogo = buildAcquirerBlackLogoUrl(companyName, companyMeta?.logoStyle);
  const artistPhoto = resolveArtistPortraitForAcquisition(state, artistId, artistData);
  const leftImg = artistPhoto || business.logoUrl || acquirerLogo;

  const popScale = Math.max(0.5, (artistData.popularity || 50) / 50);
  const amountScale = Math.min(4, Math.max(0.7, price / 50_000_000));
  const views = Math.floor((4_500_000 + Math.random() * 14_000_000) * Math.min(2.5, popScale * 0.7 + amountScale * 0.3));
  const likes = Math.floor(views * (0.008 + Math.random() * 0.006));
  const retweets = Math.floor(likes * (0.06 + Math.random() * 0.04));

  return {
    id: crypto.randomUUID(),
    authorId: 'popbase',
    content: `${artistName}’s ${business.name} ${industryNoun} brand has been **acquired** by ${companyName} for ${amountText}.`,
    images: [leftImg, acquirerLogo],
    likes,
    retweets,
    views,
    date: { ...date },
  };
}

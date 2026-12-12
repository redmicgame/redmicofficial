export interface ExtractedCoverTheme {
  bg: string;
  bgSecondary: string;
  text: string;
  mutedText: string;
  divider: string;
  isDark: boolean;
}

const FALLBACK_PALETTES: [number, number, number][] = [
  [217, 195, 165], // warm parchment tan
  [189, 164, 152], // muted rosewood
  [162, 182, 193], // dusty slate blue
  [184, 178, 155], // sage stone
  [208, 174, 148], // terracotta cream
  [175, 165, 194], // lavender dusk
  [66, 56, 54],    // deep espresso
  [44, 58, 71],    // midnight slate
];

const colorCache = new Map<string, ExtractedCoverTheme>();

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function buildThemeFromRgb(r: number, g: number, b: number): ExtractedCoverTheme {
  // Subtle editorial paper wash: pull extreme pure black/white slightly toward midtones while preserving cover hue
  const adjR = Math.round(r * 0.92 + 12);
  const adjG = Math.round(g * 0.92 + 10);
  const adjB = Math.round(b * 0.92 + 8);

  const luminance = (0.299 * adjR + 0.587 * adjG + 0.114 * adjB) / 255;
  const isDark = luminance < 0.48;

  const secR = isDark ? Math.min(255, adjR + 18) : Math.max(0, adjR - 18);
  const secG = isDark ? Math.min(255, adjG + 18) : Math.max(0, adjG - 18);
  const secB = isDark ? Math.min(255, adjB + 18) : Math.max(0, adjB - 18);

  return {
    bg: rgbToHex(adjR, adjG, adjB),
    bgSecondary: rgbToHex(secR, secG, secB),
    text: isDark ? '#f5efe6' : '#14110f',
    mutedText: isDark ? 'rgba(245, 239, 230, 0.78)' : 'rgba(20, 17, 15, 0.78)',
    divider: isDark ? 'rgba(245, 239, 230, 0.25)' : 'rgba(20, 17, 15, 0.28)',
    isDark,
  };
}

export function getDeterministicFallbackTheme(seedStr: string): ExtractedCoverTheme {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const [r, g, b] = FALLBACK_PALETTES[hash % FALLBACK_PALETTES.length];
  return buildThemeFromRgb(r, g, b);
}

export async function extractCoverTheme(
  imageUrl?: string,
  seedFallback = 'album'
): Promise<ExtractedCoverTheme> {
  if (!imageUrl) {
    return getDeterministicFallbackTheme(seedFallback);
  }

  const cached = colorCache.get(imageUrl);
  if (cached) return cached;

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return getDeterministicFallbackTheme(seedFallback);
  }

  return new Promise((resolve) => {
    const img = new Image();
    if (!imageUrl.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }

    let settled = false;
    const finish = (theme: ExtractedCoverTheme) => {
      if (settled) return;
      settled = true;
      colorCache.set(imageUrl, theme);
      resolve(theme);
    };

    const timeout = window.setTimeout(() => {
      finish(getDeterministicFallbackTheme(seedFallback));
    }, 1500);

    img.onload = () => {
      window.clearTimeout(timeout);
      try {
        const canvas = document.createElement('canvas');
        const size = 24;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(getDeterministicFallbackTheme(seedFallback));
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let weightSum = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 128) continue;

          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const sat = max === 0 ? 0 : (max - min) / max;
          const lum = (r + g + b) / (3 * 255);

          // Slightly prefer representative colored tones over pure black/white margins, while respecting monochrome covers
          let weight = 1 + sat * 1.6;
          if (lum > 0.94 || lum < 0.06) weight *= 0.45;

          rSum += r * weight;
          gSum += g * weight;
          bSum += b * weight;
          weightSum += weight;
        }

        if (weightSum <= 0) {
          finish(getDeterministicFallbackTheme(seedFallback));
          return;
        }

        const avgR = rSum / weightSum;
        const avgG = gSum / weightSum;
        const avgB = bSum / weightSum;
        finish(buildThemeFromRgb(avgR, avgG, avgB));
      } catch {
        finish(getDeterministicFallbackTheme(seedFallback));
      }
    };

    img.onerror = () => {
      window.clearTimeout(timeout);
      finish(getDeterministicFallbackTheme(seedFallback));
    };

    img.src = imageUrl;
  });
}

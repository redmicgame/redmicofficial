export type LogoTintMode = 'auto' | 'white' | 'original';
export type LogoCutoutMode = 'auto' | 'white_bg' | 'black_bg' | 'none';

export interface ProcessLogoOptions {
    /**
     * Color distance tolerance (0-180 Euclidean RGB space).
     */
    tolerance?: number;
    /**
     * Soft feather band beyond tolerance for anti-aliased edges.
     */
    feather?: number;
    /**
     * How to remove the logo background:
     * - 'auto': Detects uniform corner/border background color automatically.
     * - 'white_bg': Removes white / near-white backgrounds cleanly.
     * - 'black_bg': Removes black / near-black backgrounds cleanly.
     * - 'none': Keeps the image untouched (still trims transparent padding if already transparent).
     */
    cutoutMode?: LogoCutoutMode;
    /**
     * How to tint foreground logo ink so it reads crisply on the hero fade:
     * - 'auto': Flips dark monochrome ink to white on dark heroes (and light ink to dark on bright heroes).
     * - 'white': Converts all visible ink to crisp white while preserving alpha/shading.
     * - 'original': Preserves original logo colors.
     */
    tintMode?: LogoTintMode;
    /**
     * Hex color of the hero background behind the logo (used when tintMode === 'auto').
     */
    backgroundHex?: string;
    maxWidth?: number;
    maxHeight?: number;
}

export interface ProcessLogoResult {
    processedDataUrl: string;
    rawDataUrl: string;
    backgroundRemoved: boolean;
    fellBackToOriginal: boolean;
    remainingRatio: number;
    warning?: string;
}

const MAX_SAFE_PNG_BYTES = 220 * 1024;

function hexToRgb(hex: string): [number, number, number] {
    const clean = (hex || '#000000').replace('#', '').trim();
    const expanded = clean.length === 3
        ? clean.split('').map(c => c + c).join('')
        : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(expanded, 16);
    if (Number.isNaN(num)) return [0, 0, 0];
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbLuminance(r: number, g: number, b: number): number {
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    return Math.sqrt(dr * dr + dg * dg + db * db);
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        // Only set crossOrigin for external http(s) URLs; setting it on data:/blob:
        // URLs can cause WebKit/iOS Safari to fail loading or taint the canvas.
        if (/^https?:\/\//i.test(src)) {
            img.crossOrigin = 'anonymous';
        }
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Could not load logo image.'));
        img.src = src;
    });
}

function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
            } else {
                reject(new Error('Could not read logo file.'));
            }
        };
        reader.onerror = () => reject(reader.error || new Error('Could not read logo file.'));
        reader.readAsDataURL(file);
    });
}

function countVisiblePixels(data: Uint8ClampedArray): number {
    let count = 0;
    for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 32) count++;
    }
    return count;
}

/**
 * Samples the 4 corners and image edges to detect a uniform solid background.
 * Uses clustering so a logo touching one edge won't trick detection into deleting the logo.
 */
function sampleCornerBackground(data: Uint8ClampedArray, w: number, h: number): {
    alreadyTransparent: boolean;
    hasUniformBg: boolean;
    bgR: number;
    bgG: number;
    bgB: number;
    variance: number;
} {
    let transparentCount = 0;
    let totalSampled = 0;
    const cornerSamples: Array<[number, number, number]> = [];
    const edgeSamples: Array<[number, number, number]> = [];

    const readPixel = (x: number, y: number, target: Array<[number, number, number]>) => {
        const cx = Math.max(0, Math.min(w - 1, x));
        const cy = Math.max(0, Math.min(h - 1, y));
        const idx = (cy * w + cx) * 4;
        totalSampled++;
        if (data[idx + 3] < 40) {
            transparentCount++;
        } else {
            target.push([data[idx], data[idx + 1], data[idx + 2]]);
        }
    };

    // Sample 3x3 patches in each corner
    const cornerOffsets = [
        [0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1],
    ];
    for (const [ox, oy] of cornerOffsets) {
        for (let dy = 0; dy < 3; dy++) {
            for (let dx = 0; dx < 3; dx++) {
                readPixel(ox === 0 ? dx : ox - dx, oy === 0 ? dy : oy - dy, cornerSamples);
            }
        }
    }

    // Sample along edges
    const stepX = Math.max(1, Math.floor(w / 32));
    const stepY = Math.max(1, Math.floor(h / 24));
    for (let x = 0; x < w; x += stepX) {
        readPixel(x, 0, edgeSamples);
        if (h > 1) readPixel(x, h - 1, edgeSamples);
    }
    for (let y = 1; y < h - 1; y += stepY) {
        readPixel(0, y, edgeSamples);
        if (w > 1) readPixel(w - 1, y, edgeSamples);
    }

    if (totalSampled > 0 && transparentCount / totalSampled > 0.45) {
        return { alreadyTransparent: true, hasUniformBg: false, bgR: 0, bgG: 0, bgB: 0, variance: 0 };
    }

    const allSamples = cornerSamples.length >= 8 ? [...cornerSamples, ...cornerSamples, ...edgeSamples] : edgeSamples;
    if (allSamples.length === 0) {
        return { alreadyTransparent: true, hasUniformBg: false, bgR: 0, bgG: 0, bgB: 0, variance: 0 };
    }

    // Find the largest color cluster among samples (handles logos touching edges)
    let bestCluster: Array<[number, number, number]> = [];
    const clusterRadius = 32;
    const probeStep = Math.max(1, Math.floor(allSamples.length / 24));
    for (let i = 0; i < allSamples.length; i += probeStep) {
        const [pr, pg, pb] = allSamples[i];
        const cluster: Array<[number, number, number]> = [];
        for (const s of allSamples) {
            if (colorDistance(s[0], s[1], s[2], pr, pg, pb) <= clusterRadius) {
                cluster.push(s);
            }
        }
        if (cluster.length > bestCluster.length) {
            bestCluster = cluster;
        }
    }

    const clusterRatio = bestCluster.length / allSamples.length;
    if (clusterRatio < 0.42) {
        return { alreadyTransparent: false, hasUniformBg: false, bgR: 0, bgG: 0, bgB: 0, variance: 999 };
    }

    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    for (const [r, g, b] of bestCluster) {
        sumR += r;
        sumG += g;
        sumB += b;
    }
    const bgR = Math.round(sumR / bestCluster.length);
    const bgG = Math.round(sumG / bestCluster.length);
    const bgB = Math.round(sumB / bestCluster.length);

    let sumDist = 0;
    for (const [r, g, b] of bestCluster) {
        sumDist += colorDistance(r, g, b, bgR, bgG, bgB);
    }
    const variance = sumDist / bestCluster.length;

    return {
        alreadyTransparent: false,
        hasUniformBg: variance <= 28,
        bgR,
        bgG,
        bgB,
        variance,
    };
}

/**
 * Removes background pixels matching (bgR, bgG, bgB) using border flood-fill
 * and optional tight enclosed-hole cleanup (for letter counters like O, A, e).
 */
function runCutoutPass(
    source: Uint8ClampedArray,
    w: number,
    h: number,
    bgR: number,
    bgG: number,
    bgB: number,
    tolerance: number,
    feather: number,
    clearEnclosedHoles: boolean
): Uint8ClampedArray {
    const data = new Uint8ClampedArray(source);
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const hardTol = Math.max(4, tolerance);
    const softTol = hardTol + Math.max(0, feather);

    const enqueue = (x: number, y: number) => {
        if (x < 0 || x >= w || y < 0 || y >= h) return;
        const p = y * w + x;
        if (visited[p]) return;
        const idx = p * 4;
        if (data[idx + 3] === 0) {
            visited[p] = 1;
            queue[tail++] = p;
            return;
        }
        const dist = colorDistance(data[idx], data[idx + 1], data[idx + 2], bgR, bgG, bgB);
        if (dist <= softTol) {
            visited[p] = 1;
            queue[tail++] = p;
        }
    };

    for (let x = 0; x < w; x++) {
        enqueue(x, 0);
        if (h > 1) enqueue(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
        enqueue(0, y);
        if (w > 1) enqueue(w - 1, y);
    }

    while (head < tail) {
        const p = queue[head++];
        const idx = p * 4;
        const dist = colorDistance(data[idx], data[idx + 1], data[idx + 2], bgR, bgG, bgB);

        if (dist <= hardTol) {
            data[idx + 3] = 0;
        } else if (dist <= softTol && feather > 0) {
            const factor = (dist - hardTol) / feather;
            data[idx + 3] = Math.round(data[idx + 3] * factor);
        }

        if (dist <= hardTol + feather * 0.35) {
            const x = p % w;
            const y = (p - x) / w;
            enqueue(x - 1, y);
            enqueue(x + 1, y);
            enqueue(x, y - 1);
            enqueue(x, y + 1);
        }
    }

    // Tight enclosed-hole cleanup ONLY for small letter counters matching the exact bg color
    if (clearEnclosedHoles) {
        const holeTol = Math.min(26, Math.max(8, hardTol * 0.55));
        const holeFeather = Math.min(18, Math.max(6, feather * 0.5));
        for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] === 0) continue;
            const dist = colorDistance(data[i], data[i + 1], data[i + 2], bgR, bgG, bgB);
            if (dist <= holeTol) {
                data[i + 3] = 0;
            } else if (dist <= holeTol + holeFeather) {
                const factor = (dist - holeTol) / holeFeather;
                data[i + 3] = Math.round(data[i + 3] * factor);
            }
        }
    }

    return data;
}

/**
 * Ensures monochrome logos remain readable against the chosen hero background.
 */
function applySmartTint(data: Uint8ClampedArray, tintMode: LogoTintMode, backgroundHex: string) {
    if (tintMode === 'original') return;

    const [bgR, bgG, bgB] = hexToRgb(backgroundHex);
    const heroIsDark = rgbLuminance(bgR, bgG, bgB) < 155;

    if (tintMode === 'white') {
        for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 0) {
                data[i] = 255;
                data[i + 1] = 255;
                data[i + 2] = 255;
            }
        }
        return;
    }

    // Auto mode: inspect remaining visible pixels
    let visible = 0;
    let colorful = 0;
    let lumSum = 0;
    for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a < 64) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const sat = max === 0 ? 0 : (max - min) / max;
        visible++;
        if (sat > 0.3 && max > 60) colorful++;
        lumSum += rgbLuminance(r, g, b);
    }

    if (visible === 0) return;
    const isMostlyMono = colorful / visible < 0.22;
    const avgLum = lumSum / visible;

    if (isMostlyMono && heroIsDark && avgLum < 128) {
        for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 0) {
                data[i] = 255;
                data[i + 1] = 255;
                data[i + 2] = 255;
            }
        }
    } else if (isMostlyMono && !heroIsDark && avgLum > 185) {
        for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] > 0) {
                data[i] = 18;
                data[i + 1] = 18;
                data[i + 2] = 18;
            }
        }
    }
}

/**
 * Crops excess transparent margins around the non-empty bounding box.
 * Never trims down to an empty canvas.
 */
function trimTransparentBounds(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    const w = canvas.width;
    const h = canvas.height;
    const imgData = ctx.getImageData(0, 0, w, h).data;

    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const a = imgData[(y * w + x) * 4 + 3];
            if (a > 16) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }

    if (maxX < minX || maxY < minY) return canvas;

    const pad = 8;
    const cropX = Math.max(0, minX - pad);
    const cropY = Math.max(0, minY - pad);
    const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
    const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

    if (cropW < 8 || cropH < 8) return canvas;

    const out = document.createElement('canvas');
    out.width = cropW;
    out.height = cropH;
    const outCtx = out.getContext('2d');
    if (!outCtx) return canvas;
    outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    return out;
}

function encodeCompactTransparentPng(canvas: HTMLCanvasElement): string {
    let target = canvas;
    let png = target.toDataURL('image/png');
    let attempts = 0;
    while (png.length > MAX_SAFE_PNG_BYTES && target.width > 220 && attempts < 4) {
        const scale = 0.8;
        const next = document.createElement('canvas');
        next.width = Math.max(120, Math.round(target.width * scale));
        next.height = Math.max(40, Math.round(target.height * scale));
        const nextCtx = next.getContext('2d');
        if (!nextCtx) break;
        nextCtx.drawImage(target, 0, 0, next.width, next.height);
        target = next;
        png = target.toDataURL('image/png');
        attempts++;
    }
    return png;
}

/**
 * Safely processes an uploaded artist logo image with background removal,
 * automatic safety rollback (so a logo can NEVER disappear into a blank PNG),
 * tight margin trimming, and optional contrast tint matching.
 */
export async function processArtistLogo(
    source: File | string,
    options: ProcessLogoOptions = {}
): Promise<ProcessLogoResult> {
    const rawDataUrl = typeof source === 'string' ? source : await fileToDataUrl(source);
    const img = await loadImage(rawDataUrl);

    const maxW = options.maxWidth ?? 720;
    const maxH = options.maxHeight ?? 360;
    const scale = Math.min(1, maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return {
            processedDataUrl: rawDataUrl,
            rawDataUrl,
            backgroundRemoved: false,
            fellBackToOriginal: false,
            remainingRatio: 1,
        };
    }

    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const originalData = new Uint8ClampedArray(imageData.data);
    const totalPixels = w * h;
    const originalVisible = Math.max(1, countVisiblePixels(originalData));

    const cutoutMode: LogoCutoutMode = options.cutoutMode ?? 'auto';
    const baseTol = options.tolerance ?? 36;
    const baseFeather = options.feather ?? 20;

    let workingData = new Uint8ClampedArray(originalData);
    let backgroundRemoved = false;
    let fellBackToOriginal = false;
    let warning: string | undefined;

    if (cutoutMode !== 'none') {
        let targetRgb: [number, number, number] | null = null;
        let allowHoleRemoval = true;

        if (cutoutMode === 'white_bg') {
            targetRgb = [255, 255, 255];
        } else if (cutoutMode === 'black_bg') {
            targetRgb = [0, 0, 0];
        } else {
            const border = sampleCornerBackground(originalData, w, h);
            if (border.alreadyTransparent) {
                targetRgb = null;
            } else if (border.hasUniformBg) {
                targetRgb = [border.bgR, border.bgG, border.bgB];
                allowHoleRemoval = border.variance <= 16;
            } else {
                warning = 'Could not detect a solid background — kept original image. Try White BG or Black BG cutout.';
                fellBackToOriginal = true;
            }
        }

        if (targetRgb) {
            const [bgR, bgG, bgB] = targetRgb;
            // Safety floor: if a cutout deletes nearly the entire logo (< 1.5% of originally visible
            // pixels remain, or < 0.8% of total canvas), automatically retry more gently so the
            // logo NEVER disappears.
            const attempts: Array<{ tol: number; feather: number; holes: boolean }> = [
                { tol: baseTol, feather: baseFeather, holes: allowHoleRemoval },
                { tol: Math.round(baseTol * 0.65), feather: Math.round(baseFeather * 0.7), holes: false },
                { tol: Math.round(baseTol * 0.38), feather: Math.round(baseFeather * 0.5), holes: false },
            ];

            let accepted = false;
            for (const attempt of attempts) {
                const candidate = runCutoutPass(
                    originalData,
                    w,
                    h,
                    bgR,
                    bgG,
                    bgB,
                    attempt.tol,
                    attempt.feather,
                    attempt.holes
                );
                const visibleAfter = countVisiblePixels(candidate);
                const ratioOfOriginal = visibleAfter / originalVisible;
                const ratioOfCanvas = visibleAfter / totalPixels;

                if (ratioOfOriginal >= 0.02 && ratioOfCanvas >= 0.008) {
                    workingData = candidate;
                    backgroundRemoved = ratioOfOriginal < 0.992;
                    accepted = true;
                    break;
                }
            }

            if (!accepted) {
                workingData = new Uint8ClampedArray(originalData);
                backgroundRemoved = false;
                fellBackToOriginal = true;
                warning = 'Auto cutout would have erased the logo, so the original image was kept. Adjust sensitivity or pick White BG / Black BG.';
            }
        }
    }

    // Never tint an un-removed opaque background (it would turn the whole box solid white!)
    const effectiveTint: LogoTintMode =
        (fellBackToOriginal || (cutoutMode === 'none' && originalVisible / totalPixels > 0.96))
            ? 'original'
            : (options.tintMode ?? 'auto');

    applySmartTint(workingData, effectiveTint, options.backgroundHex ?? '#141414');

    const outImageData = new ImageData(workingData, w, h);
    ctx.putImageData(outImageData, 0, 0);

    const trimmed = trimTransparentBounds(canvas);
    const processedDataUrl = encodeCompactTransparentPng(trimmed);
    const finalVisible = countVisiblePixels(workingData);

    return {
        processedDataUrl,
        rawDataUrl: rawDataUrl.length <= 450 * 1024 ? rawDataUrl : processedDataUrl,
        backgroundRemoved,
        fellBackToOriginal,
        remainingRatio: finalVisible / originalVisible,
        warning,
    };
}

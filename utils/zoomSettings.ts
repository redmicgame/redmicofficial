export type ZoomSize =
  | 'zoomed_out'
  | 'zoomed_out_less'
  | 'normal'
  | 'zoomed_in_less'
  | 'zoomed_in';

export const ZOOM_STORAGE_KEY = 'red_mic_zoom_size';

export const ZOOM_FONT_SIZE_MAP: Record<ZoomSize, string> = {
  zoomed_out: '85%',
  zoomed_out_less: '92.5%',
  normal: '100%',
  zoomed_in_less: '107.5%',
  zoomed_in: '115%',
};

export const ZOOM_OPTIONS: { value: ZoomSize; label: string }[] = [
  { value: 'zoomed_out', label: 'Zoomed out' },
  { value: 'zoomed_out_less', label: 'Zoomed out (less)' },
  { value: 'normal', label: 'Normal' },
  { value: 'zoomed_in_less', label: 'Zoomed in (less)' },
  { value: 'zoomed_in', label: 'Zoomed in' },
];

export function getSavedZoomSize(): ZoomSize {
  try {
    const saved = localStorage.getItem(ZOOM_STORAGE_KEY);
    if (saved && saved in ZOOM_FONT_SIZE_MAP) {
      return saved as ZoomSize;
    }
  } catch {
    // Ignore storage errors
  }
  return 'normal';
}

export function applyZoomSize(size: ZoomSize): void {
  if (typeof document !== 'undefined') {
    document.documentElement.style.fontSize = ZOOM_FONT_SIZE_MAP[size] || '100%';
  }
  try {
    localStorage.setItem(ZOOM_STORAGE_KEY, size);
  } catch {
    // Ignore storage errors
  }
}

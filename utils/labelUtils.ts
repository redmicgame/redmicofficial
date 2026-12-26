import type { ArtistData, CustomLabel, Label } from "../types";

/**
 * Returns the display name for a record label, applying any Red Mic+ custom rename override.
 */
export const getLabelDisplayName = (
  labelId: string,
  defaultName: string,
  artistData?: Pick<ArtistData, "redMicPro"> | null
): string => {
  const override = artistData?.redMicPro?.customLabelNames?.[labelId];
  if (typeof override === "string" && override.trim().length > 0) {
    return override.trim();
  }
  return defaultName;
};

/**
 * Checks whether a label id currently has a Pro rename override.
 */
export const hasCustomLabelName = (
  labelId: string,
  artistData?: Pick<ArtistData, "redMicPro"> | null
): boolean => {
  const override = artistData?.redMicPro?.customLabelNames?.[labelId];
  return typeof override === "string" && override.trim().length > 0;
};

/**
 * Returns a new Label object with the display name override applied.
 */
export const withLabelDisplayName = (
  label: Label,
  artistData?: Pick<ArtistData, "redMicPro"> | null
): Label => ({
  ...label,
  name: getLabelDisplayName(label.id, label.name, artistData),
});

/**
 * Returns a new CustomLabel object with the display name override applied (if any).
 */
export const withCustomLabelDisplayName = (
  label: CustomLabel,
  artistData?: Pick<ArtistData, "redMicPro"> | null
): CustomLabel => ({
  ...label,
  name: getLabelDisplayName(label.id, label.name, artistData),
});

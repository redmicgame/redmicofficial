/* =====================================================================
   Red Mic Google AdMob - game-side bridge for the Red Mic iOS app.

   Ad types supported:
     - Rewarded     (player chooses to watch a video for an in-game bonus)
     - Interstitial (full-screen ad at natural breaks, e.g. between weeks)

   Rule: Active Red Mic+ and Red Mic+ Lite subscribers get NO ads.
   Outside the iOS app (plain website), all helpers are safe no-ops.
   ===================================================================== */

import { useEffect, useState } from "react";

const PLUS_CACHE_KEY = "redmic_plus_status_v1";
const ADS_EVENT = "redmic-ads-changed";
const PLUS_EVENT = "redmic-plus-changed";
const DEFAULT_INTERSTITIAL_COOLDOWN_MS = 3 * 60 * 1000; // 3 minutes

export interface AdStatus {
  rewardedReady: boolean;
  interstitialReady: boolean;
  adFree: boolean;
}

export interface AdFreeCheckState {
  adFree?: boolean;
  active?: boolean;
  isSubscriber?: boolean;
  tier?: string;
}

export interface AdResult {
  placement: string;
  type: "rewarded" | "interstitial";
  shown: boolean;
  rewarded?: boolean;
  skippedForSubscriber?: boolean;
  skippedCooldown?: boolean;
  adFree?: boolean;
  error?: string;
}

export interface InterstitialOptions {
  cooldownMs?: number;
  force?: boolean;
}

let adStatus: AdStatus =
  typeof window !== "undefined" && window.__redmicAdStatus
    ? {
        rewardedReady: !!window.__redmicAdStatus.rewardedReady,
        interstitialReady: !!window.__redmicAdStatus.interstitialReady,
        adFree: !!window.__redmicAdStatus.adFree,
      }
    : {
        rewardedReady: false,
        interstitialReady: false,
        adFree: false,
      };

let lastInterstitialShownAt = 0;
const pendingAds = new Map<string, Array<{ resolve: (result: AdResult) => void }>>();

/* ---------- basics ---------- */

// True only inside the Red Mic iOS app build that includes native AdMob.
export function inAppAds(): boolean {
  if (typeof window === "undefined") return false;
  return !!(window.__redmicAdsNative && window.webkit?.messageHandlers?.redmicAds);
}

function send(message: unknown): boolean {
  if (!inAppAds()) return false;
  window.webkit!.messageHandlers!.redmicAds!.postMessage(message);
  return true;
}

function hasCachedActiveSubscription(): boolean {
  if (typeof window === "undefined") return false;
  if (window.__redmicPlusStatus?.active) return true;
  try {
    const raw = localStorage.getItem(PLUS_CACHE_KEY);
    if (!raw) return false;
    const cached = JSON.parse(raw);
    if (!cached?.active) return false;
    if (cached.expiresAt && new Date(cached.expiresAt) < new Date()) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns true if the player is an active Red Mic+ or Red Mic+ Lite subscriber
 * and should NOT see ads. Optionally pass your own subscription state object.
 */
export function isAdFree(state?: AdFreeCheckState): boolean {
  if (adStatus.adFree) return true;
  if (state) {
    if (state.adFree === true || state.active === true || state.isSubscriber === true) return true;
    if (state.tier === "lite" || state.tier === "plus") return true;
  }
  return hasCachedActiveSubscription();
}

export function getAdStatus(): AdStatus {
  const adFree = isAdFree();
  return {
    rewardedReady: !adFree && !!adStatus.rewardedReady,
    interstitialReady: !adFree && !!adStatus.interstitialReady,
    adFree,
  };
}

export function requestAdStatus(): boolean {
  return send({ type: "getStatus" });
}

/* ---------- showing ads ---------- */

function waitForResult(
  type: "rewarded" | "interstitial",
  placement: string,
  timeoutMs = 120000,
): Promise<AdResult> {
  return new Promise((resolve) => {
    const key = `${type}:${placement}`;

    const finish = (result: AdResult) => {
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => {
      const list = pendingAds.get(key) || [];
      const next = list.filter((entry) => entry.resolve !== finish);
      if (next.length) pendingAds.set(key, next);
      else pendingAds.delete(key);
      resolve({
        placement,
        type,
        shown: false,
        ...(type === "rewarded" ? { rewarded: false } : {}),
        error: "timeout",
      });
    }, timeoutMs);

    const list = pendingAds.get(key) || [];
    list.push({ resolve: finish });
    pendingAds.set(key, list);
  });
}

/**
 * Shows a Rewarded video ad for an optional in-game bonus.
 * ONLY grant the reward when result.rewarded === true.
 */
export async function showRewardedAd(placement = "default"): Promise<AdResult> {
  if (!inAppAds()) {
    return { placement, type: "rewarded", rewarded: false, shown: false, error: "not_in_app" };
  }
  if (isAdFree()) {
    return {
      placement,
      type: "rewarded",
      rewarded: false,
      shown: false,
      skippedForSubscriber: true,
      adFree: true,
    };
  }
  const promise = waitForResult("rewarded", placement);
  send({ type: "showRewarded", placement });
  return promise;
}

/**
 * Shows a full-screen Interstitial ad at a natural break (e.g. advancing a week).
 * Automatically skipped for Red Mic+ / Lite subscribers and rate-limited by cooldownMs.
 */
export async function showInterstitialAd(
  placement = "default",
  { cooldownMs = DEFAULT_INTERSTITIAL_COOLDOWN_MS, force = false }: InterstitialOptions = {},
): Promise<AdResult> {
  if (!inAppAds()) {
    return { placement, type: "interstitial", shown: false, error: "not_in_app" };
  }
  if (isAdFree()) {
    return {
      placement,
      type: "interstitial",
      shown: false,
      skippedForSubscriber: true,
      adFree: true,
    };
  }
  const now = Date.now();
  if (!force && lastInterstitialShownAt > 0 && now - lastInterstitialShownAt < cooldownMs) {
    return { placement, type: "interstitial", shown: false, skippedCooldown: true };
  }
  const promise = waitForResult("interstitial", placement);
  send({ type: "showInterstitial", placement });
  const result = await promise;
  if (result.shown) {
    lastInterstitialShownAt = Date.now();
  }
  return result;
}

/* ---------- native -> JS callbacks ---------- */

function notifyListeners(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ADS_EVENT, { detail: getAdStatus() }));
}

if (typeof window !== "undefined") {
  window.onRedMicAdStatus = (nextStatus) => {
    if (nextStatus && typeof nextStatus === "object") {
      adStatus = {
        rewardedReady: !!nextStatus.rewardedReady,
        interstitialReady: !!nextStatus.interstitialReady,
        adFree: !!nextStatus.adFree,
      };
      window.__redmicAdStatus = adStatus;
      notifyListeners();
    }
  };

  window.onRedMicAdResult = (result) => {
    if (!result || typeof result !== "object") return;
    const type: "rewarded" | "interstitial" =
      result.type || (typeof result.rewarded === "boolean" ? "rewarded" : "interstitial");
    const placement = result.placement || "default";
    const key = `${type}:${placement}`;
    const list = pendingAds.get(key);
    if (list && list.length > 0) {
      const entry = list.shift()!;
      if (list.length === 0) pendingAds.delete(key);
      entry.resolve({
        placement,
        type,
        shown: !!result.shown,
        rewarded: result.rewarded,
        skippedForSubscriber: result.skippedForSubscriber,
        skippedCooldown: result.skippedCooldown,
        adFree: result.adFree,
        error: result.error,
      });
    }
  };

  // Kick off an initial status check when loaded inside the iOS app.
  if (inAppAds()) {
    requestAdStatus();
  }
}

export function getRewardedAdCashOffer(money: number): { amount: number; label: string } {
  const balance = Math.max(0, Number(money) || 0);
  if (balance >= 5_000_000) {
    return { amount: 3_000_000, label: "$3M" };
  }
  if (balance >= 1_000_000) {
    return { amount: 1_000_000, label: "$1M" };
  }
  return { amount: 50_000, label: "$50K" };
}

/* ---------- React hook ---------- */

/**
 * Subscribe to ad readiness and ad-free status in React components.
 * Returns { inApp, rewardedReady, interstitialReady, adFree }.
 */
export function useRedMicAds(): { inApp: boolean } & AdStatus {
  const [state, setState] = useState<{ inApp: boolean } & AdStatus>(() => ({
    inApp: inAppAds(),
    ...getAdStatus(),
  }));

  useEffect(() => {
    const update = () => setState({ inApp: inAppAds(), ...getAdStatus() });
    window.addEventListener(ADS_EVENT, update);
    window.addEventListener(PLUS_EVENT, update);
    if (inAppAds()) requestAdStatus();
    return () => {
      window.removeEventListener(ADS_EVENT, update);
      window.removeEventListener(PLUS_EVENT, update);
    };
  }, []);

  return state;
}

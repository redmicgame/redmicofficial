import React, { useEffect, useState } from "react";
import type { ArtistData } from "../types";

export const LITE_ID = "xyz.redmic.plus.lite.monthly";
export const PLUS_ID = "xyz.redmic.plus.monthly";
export const TERMS_URL = "https://trlppy0.github.io/red-mic-site/terms.html";
export const PRIVACY_URL = "https://trlppy0.github.io/red-mic-site/privacy.html";

const CACHE_KEY = "redmic_plus_status_v1";
const EVENT = "redmic-plus-changed";

export type PlusTier = "none" | "lite" | "plus";

export interface RedMicPlusStatus {
  active: boolean;
  productId: string | null;
  expiresAt: string | null;
}

export interface ProductInfo {
  id: string;
  displayName?: string;
  description?: string;
  displayPrice?: string;
}

export interface PurchaseResult {
  ok: boolean;
  cancelled?: boolean;
  pending?: boolean;
  error?: string;
}

export interface RestoreResult {
  ok: boolean;
  error?: string;
}

declare global {
  interface Window {
    __redmicPlusNative?: boolean;
    __redmicPlusStatus?: Partial<RedMicPlusStatus>;
    __redmicAdsNative?: boolean;
    __redmicAdStatus?: {
      rewardedReady?: boolean;
      interstitialReady?: boolean;
      adFree?: boolean;
    };
    webkit?: {
      messageHandlers?: {
        redmicStore?: {
          postMessage: (message: unknown) => void;
        };
        redmicAds?: {
          postMessage: (message: unknown) => void;
        };
      };
    };
    onRedMicPlusStatus?: (status: Partial<RedMicPlusStatus>) => void;
    onRedMicPurchaseResult?: (result: PurchaseResult) => void;
    onRedMicRestoreResult?: (result: RestoreResult) => void;
    onRedMicProducts?: (list: ProductInfo[]) => void;
    onRedMicAdStatus?: (status: {
      rewardedReady?: boolean;
      interstitialReady?: boolean;
      adFree?: boolean;
    }) => void;
    onRedMicAdResult?: (result: {
      placement?: string;
      type?: "rewarded" | "interstitial";
      rewarded?: boolean;
      shown?: boolean;
      skippedForSubscriber?: boolean;
      skippedCooldown?: boolean;
      adFree?: boolean;
      error?: string;
    }) => void;
  }
}

/* ---------- basics ---------- */

// True only inside the Red Mic iOS app.
export function isInApp(): boolean {
  if (typeof window === "undefined") return false;
  return !!(window.__redmicPlusNative && window.webkit?.messageHandlers?.redmicStore);
}

function send(message: unknown): boolean {
  if (!isInApp()) return false;
  window.webkit!.messageHandlers!.redmicStore!.postMessage(message);
  return true;
}

/* ---------- status (cached so the UI is right instantly on launch) ---------- */

const EMPTY_STATUS: RedMicPlusStatus = {
  active: false,
  productId: null,
  expiresAt: null,
};

function clearCachedStatus(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore storage failures in private browsing
  }
}

function readCache(): RedMicPlusStatus {
  if (typeof window === "undefined") return EMPTY_STATUS;
  if (!window.__redmicPlusNative) {
    clearCachedStatus();
    return EMPTY_STATUS;
  }
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return EMPTY_STATUS;
    const parsed = JSON.parse(raw);
    return {
      active: !!parsed?.active,
      productId: typeof parsed?.productId === "string" ? parsed.productId : null,
      expiresAt: typeof parsed?.expiresAt === "string" ? parsed.expiresAt : null,
    };
  } catch {
    return EMPTY_STATUS;
  }
}

let status: RedMicPlusStatus = readCache();

// Drop a cached subscription whose expiry date has passed (e.g. app offline for a long time).
function fresh(s: RedMicPlusStatus): RedMicPlusStatus {
  if (s.active && s.expiresAt && new Date(s.expiresAt) < new Date()) {
    return EMPTY_STATUS;
  }
  return s;
}

export function getStatus(): RedMicPlusStatus {
  if (typeof window === "undefined" || !window.__redmicPlusNative) {
    clearCachedStatus();
    return EMPTY_STATUS;
  }
  return fresh(status);
}

export function getTier(): PlusTier {
  if (typeof window === "undefined" || !window.__redmicPlusNative) {
    clearCachedStatus();
    return "none";
  }
  const s = getStatus();
  if (!s.active || !s.productId) return "none";
  if (s.productId === PLUS_ID) return "plus";
  if (s.productId === LITE_ID) return "lite";
  return s.productId.startsWith("xyz.redmic.plus") ? "plus" : "none";
}

export const hasLite = (): boolean => getTier() === "lite" || getTier() === "plus";
export const hasPlus = (): boolean => getTier() === "plus";
export const isEarlyAccess = (): boolean => hasPlus();

/* ---------- game-level entitlement helpers (StoreKit + explicit admin code only) ---------- */

export function hasAdminAccess(artistData?: Pick<ArtistData, "redMicPro"> | null): boolean {
  return Boolean(
    artistData?.redMicPro?.unlocked &&
      artistData?.redMicPro?.subscriptionType === "code",
  );
}

export function canUseLite(artistData?: Pick<ArtistData, "redMicPro"> | null): boolean {
  return hasLite() || hasAdminAccess(artistData);
}

export function canUsePlus(artistData?: Pick<ArtistData, "redMicPro"> | null): boolean {
  return hasPlus() || hasAdminAccess(artistData);
}

/* ---------- actions ---------- */

export function requestStatus(): boolean {
  return send({ type: "getStatus" });
}

let purchaseWaiter: ((result: PurchaseResult) => void) | null = null;
let restoreWaiter: ((result: RestoreResult) => void) | null = null;
let productsWaiter: ((list: Record<string, ProductInfo>) => void) | null = null;
let products: Record<string, ProductInfo> = {};

function waitFor<T>(
  setter: (fn: ((value: T) => void) | null) => void,
  timeoutMs: number,
  fallback: T,
): Promise<T> {
  return new Promise((resolve) => {
    const t = setTimeout(() => {
      setter(null);
      resolve(fallback);
    }, timeoutMs);
    setter((v: T) => {
      clearTimeout(t);
      resolve(v);
    });
  });
}

export function buyProduct(productId: string): Promise<PurchaseResult> {
  if (!send({ type: "purchase", productId })) {
    return Promise.resolve({
      ok: false,
      cancelled: false,
      error: "Subscriptions are only available in the Red Mic iPhone app.",
    });
  }
  return waitFor<PurchaseResult>(
    (fn) => {
      purchaseWaiter = fn;
    },
    120000,
    { ok: false, cancelled: false, error: "Timed out." },
  );
}

export const buyLite = () => buyProduct(LITE_ID);
export const buyPlus = () => buyProduct(PLUS_ID);

export function restorePurchases(): Promise<RestoreResult> {
  if (!send({ type: "restore" })) {
    return Promise.resolve({
      ok: false,
      error: "Only available in the Red Mic iPhone app.",
    });
  }
  return waitFor<RestoreResult>(
    (fn) => {
      restoreWaiter = fn;
    },
    60000,
    { ok: false, error: "Timed out." },
  );
}

export function getProducts(): Promise<Record<string, ProductInfo>> {
  if (!send({ type: "getProducts" })) return Promise.resolve(products);
  return waitFor<Record<string, ProductInfo>>(
    (fn) => {
      productsWaiter = fn;
    },
    15000,
    products,
  );
}

export const cachedProducts = (): Record<string, ProductInfo> => products;

/* ---------- callbacks the iOS app calls ---------- */

if (typeof window !== "undefined") {
  window.onRedMicPlusStatus = (s) => {
    if (!window.__redmicPlusNative) {
      status = EMPTY_STATUS;
      clearCachedStatus();
      return;
    }
    status = {
      active: !!s?.active,
      productId: s?.productId || null,
      expiresAt: s?.expiresAt || null,
    };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(status));
    } catch {
      // Ignore storage failures in private browsing
    }
    window.dispatchEvent(new CustomEvent(EVENT, { detail: getStatus() }));
  };

  window.onRedMicPurchaseResult = (r) => {
    purchaseWaiter?.(r);
    purchaseWaiter = null;
  };

  window.onRedMicRestoreResult = (r) => {
    restoreWaiter?.(r);
    restoreWaiter = null;
  };

  window.onRedMicProducts = (list) => {
    products = Object.fromEntries((list || []).map((p) => [p.id, p]));
    productsWaiter?.(products);
    productsWaiter = null;
    window.dispatchEvent(new CustomEvent(EVENT, { detail: getStatus() }));
  };

  if (window.__redmicPlusStatus) {
    window.onRedMicPlusStatus(window.__redmicPlusStatus);
  }
  requestStatus();
}

/* ---------- React hook: re-renders when the subscription changes ---------- */

export function usePlus() {
  const [, bump] = useState(0);
  useEffect(() => {
    const h = () => bump((n) => n + 1);
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, []);
  return {
    tier: getTier(),
    hasLite: hasLite(),
    hasPlus: hasPlus(),
    earlyAccess: isEarlyAccess(),
    inApp: isInApp(),
  };
}

/* ---------- PlusGate ---------- */

export interface PlusGateProps {
  need?: "lite" | "plus";
  onLocked?: () => void;
  allowAdmin?: boolean;
  artistData?: Pick<ArtistData, "redMicPro"> | null;
  children: React.ReactNode;
}

export function PlusGate({
  need = "lite",
  onLocked,
  allowAdmin = false,
  artistData,
  children,
}: PlusGateProps) {
  const { hasLite: liteActive, hasPlus: plusActive } = usePlus();
  const adminOk = allowAdmin && hasAdminAccess(artistData);
  const allowed = need === "plus" ? plusActive || adminOk : liteActive || adminOk;
  if (allowed) return <>{children}</>;
  return (
    <button
      type="button"
      onClick={onLocked}
      className="rm-bubble-btn-soft w-full px-4 py-3 bg-[#2e1627] hover:bg-[#3a1c31] border border-rose-300/20 text-rose-100 font-extrabold text-sm flex items-center justify-center gap-2 min-h-[44px]"
    >
      <span>🔒</span>
      <span>Requires Red Mic+{need === "lite" ? " Lite" : ""}</span>
    </button>
  );
}

/* ---------- Tier Feature Lists & Early Access ---------- */

export const LITE_FEATURES = [
  "Ad-free experience",
  "Exclusive Gold Theme",
  "Edit hype",
  "Edit public image",
  "Edit social followers",
  "Edit popularity",
  "Edit merch sales boost",
  "Edit app names and logos",
  "Edit NPC artist names & profile pictures",
  "Upload / download NPC names & profile pictures",
] as const;

export const PLUS_ONLY_FEATURES = [
  "Ad-free experience",
  "Early access to new features",
  "Locked 1000 hype",
  "Career stage selector",
  "Sign with any label",
  "Choose feature requests",
  "Edit unreleased song quality",
  "Fork n Pitch review editor",
  "Contact Shredder",
  "Edit NPCs and their releases",
  "Edit NPC genres & popular regions",
  "Edit NPC discography bank & import from Spotify links",
  "Add custom NPCs",
  "Custom award show builder",
] as const;

export const FEATURES: Record<string, { label: string; description: string; earlyAccess: boolean }> = {
  tourMerchBundles: {
    label: "Tour Merch Bundles",
    description: "Priority access to upcoming tour merchandise bundle perks.",
    earlyAccess: true,
  },
  newChartAnimations: {
    label: "New Chart Visuals",
    description: "Refined chart movement styling across weekly recaps.",
    earlyAccess: false,
  },
};

export function featureEnabled(
  name: string,
  artistData?: Pick<ArtistData, "redMicPro"> | null,
): boolean {
  const f = FEATURES[name];
  if (!f) return false;
  return f.earlyAccess ? isEarlyAccess() || hasAdminAccess(artistData) : true;
}

/* ---------- Standalone Paywall component (matches snippet API) ---------- */

export const Paywall: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { tier, inApp } = usePlus();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [prods, setProds] = useState<Record<string, ProductInfo>>(() => cachedProducts());

  useEffect(() => {
    getProducts().then(setProds);
  }, []);

  const price = (id: string, fallback: string) => prods[id]?.displayPrice || fallback;

  async function run(
    action: () => Promise<PurchaseResult | RestoreResult>,
    okText: string,
  ) {
    setBusy(true);
    setMessage("");
    const r = await action();
    setBusy(false);
    if (r.ok) setMessage(okText);
    else if ("cancelled" in r && r.cancelled) setMessage("");
    else if ("pending" in r && r.pending) setMessage("Waiting for approval (Ask to Buy).");
    else setMessage(r.error || "Something went wrong. Please try again.");
  }

  if (!inApp) {
    return (
      <div className="rm-bubbly-ui rm-bubble-card max-w-md mx-auto p-6 text-white space-y-4">
        <h2 className="text-2xl font-black">
          Red Mic<span className="text-rose-400">+</span>
        </h2>
        <p className="text-sm font-semibold text-rose-100/80">
          Subscriptions are available in the Red Mic iPhone app.
        </p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rm-bubble-btn-soft w-full py-3 bg-[#32182b] text-rose-100 font-bold text-sm min-h-[44px]"
          >
            Close
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="rm-bubbly-ui rm-bubble-card max-w-lg mx-auto p-5 text-white space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black">
          Red Mic<span className="text-rose-400">+</span>
        </h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rm-bubble-btn-soft px-4 py-2 bg-[#32182b] text-rose-100 font-bold text-xs min-h-[44px]"
          >
            Close
          </button>
        )}
      </div>

      {tier !== "none" && (
        <p className="text-sm font-extrabold text-emerald-300">
          You are subscribed to Red Mic+{tier === "lite" ? " Lite" : ""}.
        </p>
      )}

      <div className="rm-bubble-subcard p-4 space-y-3">
        <h3 className="text-lg font-black">
          Red Mic+ Lite - {price(LITE_ID, "$3.99")}/month
        </h3>
        <ul className="space-y-1 text-xs font-semibold text-rose-100/85 list-disc pl-4">
          {LITE_FEATURES.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <button
          type="button"
          disabled={busy || tier === "lite" || tier === "plus"}
          onClick={() => run(buyLite, "Welcome to Red Mic+ Lite!")}
          className="rm-bubble-btn w-full py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-black text-sm min-h-[44px] disabled:opacity-50"
        >
          {tier === "lite" ? "Current plan" : tier === "plus" ? "Included in Red Mic+" : "Subscribe to Lite"}
        </button>
      </div>

      <div className="rm-bubble-subcard p-4 space-y-3 border-2 border-amber-400/50">
        <h3 className="text-lg font-black text-amber-200">
          Red Mic+ - {price(PLUS_ID, "$8.99")}/month
        </h3>
        <p className="text-xs italic font-bold text-rose-200/80">Everything in Lite, plus:</p>
        <ul className="space-y-1 text-xs font-semibold text-rose-100/85 list-disc pl-4">
          {PLUS_ONLY_FEATURES.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <button
          type="button"
          disabled={busy || tier === "plus"}
          onClick={() => run(buyPlus, "Welcome to Red Mic+!")}
          className="rm-bubble-btn w-full py-3 bg-gradient-to-r from-amber-400 to-rose-500 text-zinc-950 font-black text-sm min-h-[44px] disabled:opacity-50"
        >
          {tier === "plus" ? "Current plan" : tier === "lite" ? "Upgrade to Red Mic+" : "Subscribe to Red Mic+"}
        </button>
      </div>

      {message && (
        <p role="status" className="text-xs font-bold text-center text-rose-100">
          {message}
        </p>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={() => run(restorePurchases, "Purchases restored.")}
        className="rm-bubble-btn-soft w-full py-3 bg-[#32182b] text-rose-100 font-bold text-sm min-h-[44px]"
      >
        Restore Purchases
      </button>

      <p className="text-[11px] leading-relaxed text-rose-200/65">
        Payment is charged to your Apple ID account at confirmation of purchase. Subscriptions
        automatically renew each month at the price shown unless canceled at least 24 hours before
        the end of the current period. Your account is charged for renewal within 24 hours before
        the end of the current period. Manage or cancel anytime in your Apple ID account settings
        (Settings, your name, Subscriptions).
      </p>
      <p className="text-[11px] font-bold text-rose-200/75 text-center">
        <a href={TERMS_URL} target="_blank" rel="noreferrer" className="underline hover:text-white">
          Terms of Use
        </a>
        {" | "}
        <a href={PRIVACY_URL} target="_blank" rel="noreferrer" className="underline hover:text-white">
          Privacy Policy
        </a>
      </p>
    </div>
  );
};

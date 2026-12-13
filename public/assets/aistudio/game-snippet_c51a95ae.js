/* =====================================================================
   Red Mic+ subscriptions - game-side code for redmic.xyz (React)
   Works with the "redmicStore" bridge built into the Red Mic iOS app (v1.1+).

   Products (Apple in-app subscriptions, one group "Red Mic+"):
     xyz.redmic.plus.lite.monthly  -> Red Mic+ Lite  $3.99/month  (tier "lite")
     xyz.redmic.plus.monthly       -> Red Mic+       $8.99/month  (tier "plus")

   Paste the helpers into a file such as src/redmicPlus.js and import them.
   Outside the iOS app (plain website) nothing is purchasable: isInApp() is false.
   ===================================================================== */

import { useEffect, useState } from "react";

export const LITE_ID = "xyz.redmic.plus.lite.monthly";
export const PLUS_ID = "xyz.redmic.plus.monthly";
export const TERMS_URL = "https://trlppy0.github.io/red-mic-site/terms.html";
export const PRIVACY_URL = "https://trlppy0.github.io/red-mic-site/privacy.html";

const CACHE_KEY = "redmic_plus_status_v1";
const EVENT = "redmic-plus-changed";

/* ---------- basics ---------- */

// True only inside the Red Mic iOS app.
export function isInApp() {
  return !!(window.__redmicPlusNative && window.webkit?.messageHandlers?.redmicStore);
}

function send(message) {
  if (!isInApp()) return false;
  window.webkit.messageHandlers.redmicStore.postMessage(message);
  return true;
}

/* ---------- status (cached so the UI is right instantly on launch) ---------- */

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || { active: false, productId: null, expiresAt: null };
  } catch {
    return { active: false, productId: null, expiresAt: null };
  }
}

let status = readCache();

// Drop a cached subscription whose expiry date has passed (e.g. app offline for a long time).
function fresh(s) {
  if (s.active && s.expiresAt && new Date(s.expiresAt) < new Date()) {
    return { active: false, productId: null, expiresAt: null };
  }
  return s;
}

export function getStatus() {
  return fresh(status);
}

// 'none' | 'lite' | 'plus'
export function getTier() {
  const s = getStatus();
  if (!s.active || !s.productId) return "none";
  if (s.productId === PLUS_ID) return "plus";
  if (s.productId === LITE_ID) return "lite";
  return s.productId.startsWith("xyz.redmic.plus") ? "plus" : "none";
}
export const hasLite = () => getTier() === "lite" || getTier() === "plus"; // Lite features
export const hasPlus = () => getTier() === "plus"; // Plus-only features
export const isEarlyAccess = () => hasPlus(); // early access = Plus tier only

/* ---------- actions ---------- */

export function requestStatus() { return send({ type: "getStatus" }); }

let purchaseWaiter = null;
let restoreWaiter = null;
let productsWaiter = null;
let products = {}; // id -> {id, displayName, description, displayPrice}

function waitFor(setter, timeoutMs, fallback) {
  return new Promise((resolve) => {
    const t = setTimeout(() => { setter(null); resolve(fallback); }, timeoutMs);
    setter((v) => { clearTimeout(t); resolve(v); });
  });
}

// Resolves {ok, cancelled, pending?, error?}
export function buyProduct(productId) {
  if (!send({ type: "purchase", productId })) {
    return Promise.resolve({ ok: false, cancelled: false, error: "Subscriptions are only available in the Red Mic iPhone app." });
  }
  return waitFor((fn) => { purchaseWaiter = fn; }, 120000, { ok: false, cancelled: false, error: "Timed out." });
}
export const buyLite = () => buyProduct(LITE_ID);
export const buyPlus = () => buyProduct(PLUS_ID);

// Resolves {ok, error?}
export function restorePurchases() {
  if (!send({ type: "restore" })) return Promise.resolve({ ok: false, error: "Only available in the Red Mic iPhone app." });
  return waitFor((fn) => { restoreWaiter = fn; }, 60000, { ok: false, error: "Timed out." });
}

// Localized prices from the App Store, e.g. { "xyz.redmic.plus.monthly": {displayPrice: "$8.99", ...} }
export function getProducts() {
  if (!send({ type: "getProducts" })) return Promise.resolve(products);
  return waitFor((fn) => { productsWaiter = fn; }, 15000, products);
}
export const cachedProducts = () => products;

/* ---------- callbacks the iOS app calls ---------- */

window.onRedMicPlusStatus = (s) => {
  status = { active: !!s.active, productId: s.productId || null, expiresAt: s.expiresAt || null };
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(status)); } catch {}
  window.dispatchEvent(new CustomEvent(EVENT, { detail: getStatus() })); // React listens to this
};
window.onRedMicPurchaseResult = (r) => { purchaseWaiter?.(r); purchaseWaiter = null; };
window.onRedMicRestoreResult = (r) => { restoreWaiter?.(r); restoreWaiter = null; };
window.onRedMicProducts = (list) => {
  products = Object.fromEntries((list || []).map((p) => [p.id, p]));
  productsWaiter?.(products); productsWaiter = null;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: getStatus() }));
};

// If the app already sent status before this file loaded, use it; then ask again.
if (window.__redmicPlusStatus) window.onRedMicPlusStatus(window.__redmicPlusStatus);
requestStatus();

/* ---------- React hook: re-renders when the subscription changes ---------- */

export function usePlus() {
  const [, bump] = useState(0);
  useEffect(() => {
    const h = () => bump((n) => n + 1);
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, []);
  return { tier: getTier(), hasLite: hasLite(), hasPlus: hasPlus(), earlyAccess: isEarlyAccess(), inApp: isInApp() };
}

/* =====================================================================
   EXAMPLE 1 - gate a feature
   ===================================================================== */

// <PlusGate need="lite" onLocked={openPaywall}> ...feature UI... </PlusGate>
export function PlusGate({ need = "lite", onLocked, children }) {
  const { hasLite, hasPlus } = usePlus();
  const allowed = need === "plus" ? hasPlus : hasLite;
  if (allowed) return children;
  return (
    <button onClick={onLocked} style={{ opacity: 0.7 }}>
      {"\u{1F512}"} Requires Red Mic+{need === "lite" ? " Lite" : ""}
    </button>
  );
}

// Which features need which tier (matches the App Store listing).
export const LITE_FEATURES = [
  "Exclusive Gold Theme",
  "Edit hype",
  "Edit public image",
  "Edit social followers",
  "Edit popularity",
  "Edit merch sales boost",
  "Edit app names and logos",
];
export const PLUS_ONLY_FEATURES = [
  "Early access to new features",
  "Locked 1000 hype",
  "Career stage selector",
  "Sign with any label",
  "Choose feature requests",
  "Edit unreleased song quality",
  "Fork n Pitch review editor",
  "Contact Shredder",
  "Edit NPCs and their releases",
  "Add custom NPCs",
  "Custom award show builder",
];

// In plain game code (not React):
//   if (hasLite()) { enableEditHype(); }
//   if (hasPlus()) { enableNpcEditor(); }

/* =====================================================================
   EXAMPLE 2 - early access feature flag
   Mark a brand-new feature as early access and only Plus members see it.
   When you are ready to release it to everyone, set earlyAccess: false.
   ===================================================================== */

export const FEATURES = {
  tourMerchBundles: { earlyAccess: true },   // Plus members only for now
  newChartAnimations: { earlyAccess: false }, // released to everyone
};
export function featureEnabled(name) {
  const f = FEATURES[name];
  if (!f) return false;
  return f.earlyAccess ? isEarlyAccess() : true;
}
// if (featureEnabled("tourMerchBundles")) { showTourMerchBundles(); }

/* =====================================================================
   EXAMPLE 3 - paywall (both tiers, auto-renew disclosure, restore, links)
   Apple requires: price + period, auto-renew text, Restore, Terms + Privacy.
   ===================================================================== */

export function Paywall({ onClose }) {
  const { tier, inApp } = usePlus();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [prods, setProds] = useState(cachedProducts());

  useEffect(() => { getProducts().then(setProds); }, []);

  const price = (id, fallback) => prods[id]?.displayPrice || fallback;

  async function run(action, okText) {
    setBusy(true); setMessage("");
    const r = await action();
    setBusy(false);
    if (r.ok) setMessage(okText);
    else if (r.cancelled) setMessage("");
    else if (r.pending) setMessage("Waiting for approval (Ask to Buy).");
    else setMessage(r.error || "Something went wrong. Please try again.");
  }

  if (!inApp) {
    return (
      <div style={styles.box}>
        <h2>Red Mic+</h2>
        <p>Subscriptions are available in the Red Mic iPhone app.</p>
        {onClose && <button onClick={onClose}>Close</button>}
      </div>
    );
  }

  return (
    <div style={styles.box}>
      <h2>Red Mic+</h2>
      {tier !== "none" && <p><b>You are subscribed to Red Mic+{tier === "lite" ? " Lite" : ""}.</b></p>}

      <div style={styles.card}>
        <h3>Red Mic+ Lite - {price(LITE_ID, "$3.99")}/month</h3>
        <ul>{LITE_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
        <button disabled={busy || tier === "lite" || tier === "plus"} onClick={() => run(buyLite, "Welcome to Red Mic+ Lite!")}>
          {tier === "lite" ? "Current plan" : "Subscribe to Lite"}
        </button>
      </div>

      <div style={{ ...styles.card, borderColor: "#C9A24A" }}>
        <h3>Red Mic+ - {price(PLUS_ID, "$8.99")}/month</h3>
        <p><i>Everything in Lite, plus:</i></p>
        <ul>{PLUS_ONLY_FEATURES.map((f) => <li key={f}>{f}</li>)}</ul>
        <button disabled={busy || tier === "plus"} onClick={() => run(buyPlus, "Welcome to Red Mic+!")}>
          {tier === "plus" ? "Current plan" : tier === "lite" ? "Upgrade to Red Mic+" : "Subscribe to Red Mic+"}
        </button>
      </div>

      {message && <p role="status">{message}</p>}

      <button disabled={busy} onClick={() => run(restorePurchases, "Purchases restored.")}>Restore Purchases</button>

      <p style={styles.fine}>
        Payment is charged to your Apple ID account at confirmation of purchase. Subscriptions
        automatically renew each month at the price shown unless canceled at least 24 hours before
        the end of the current period. Your account is charged for renewal within 24 hours before
        the end of the current period. Manage or cancel anytime in your Apple ID account settings
        (Settings, your name, Subscriptions).
      </p>
      <p style={styles.fine}>
        <a href={TERMS_URL} target="_blank" rel="noreferrer">Terms of Use</a>
        {" | "}
        <a href={PRIVACY_URL} target="_blank" rel="noreferrer">Privacy Policy</a>
      </p>
      {onClose && <button onClick={onClose}>Close</button>}
    </div>
  );
}

const styles = {
  box: { maxWidth: 480, margin: "0 auto", padding: 16, color: "#eee", background: "#0a0a0a" },
  card: { border: "1px solid #444", borderRadius: 12, padding: 12, margin: "12px 0" },
  fine: { fontSize: 11, color: "#999" },
};

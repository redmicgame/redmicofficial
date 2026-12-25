# Red Mic Ads (Google AdMob): how to add them to the game

This folder has the code for the **redmic.xyz game**. The iPhone app handles Google AdMob natively (loading ads, Apple's tracking prompt, and enforcing ad-free play for subscribers).

## Ad types

| Type | When to use it | Shown to Red Mic+ / Lite subscribers? |
|---|---|---|
| **Rewarded** | Player taps a button to watch a short video for a bonus (e.g., extra cash, energy, or promo boost) | **No** (ad-free) |
| **Interstitial** | Full-screen ad at a natural break (e.g., advancing a week or finishing a release) | **No** (ad-free) |

## How it works (the short version)

1. The game calls `showRewardedAd("bonus_cash")` or `showInterstitialAd("between_weeks")`.
2. That sends a message to the iPhone app through the `redmicAds` bridge.
3. If the player is an active **Red Mic+** or **Red Mic+ Lite** subscriber, the iPhone app skips the ad automatically and returns `{ shown: false, skippedForSubscriber: true, adFree: true }`.
4. Otherwise, the iPhone app shows the preloaded Google AdMob ad and sends back the result when it closes.

Ads only run **inside the iPhone app**. On the plain website `inAppAds()` is `false` and all helpers are safe no-ops, so nothing breaks for web players.

## Steps

1. Copy `ads-snippet.js` into your game, for example as `src/redmicAds.js`.
2. Import it once near the top of your app (for example `import "./redmicAds"` in your main entry file) so the native callbacks are registered immediately.
3. **Hook up a Rewarded ad button** (only shown inside the iOS app for non-subscribers):
   ```jsx
   import { showRewardedAd, useRedMicAds } from "./redmicAds";

   export function BonusCashButton({ onGiveCash }) {
     const { inApp, rewardedReady, adFree } = useRedMicAds();

     // Hide in web browsers and for Red Mic+ / Lite subscribers
     if (!inApp || adFree) return null;

     async function handleWatchAd() {
       const result = await showRewardedAd("bonus_cash");
       if (result.rewarded) {
         onGiveCash(50000);
       }
     }

     return (
       <button onClick={handleWatchAd} disabled={!rewardedReady}>
         {rewardedReady ? "Watch Ad for $50K" : "Loading Ad..."}
       </button>
     );
   }
   ```
4. **Hook up an Interstitial ad at natural breaks** (for example, when advancing a week or after releasing a project):
   ```js
   import { showInterstitialAd } from "./redmicAds";

   async function handleAdvanceWeek() {
     // Advance the week in your game state first...
     advanceWeek();

     // Automatically skipped for Red Mic+ / Lite subscribers and rate-limited (default: 1 per 3 min)
     await showInterstitialAd("between_weeks");
   }
   ```

## What the helpers do

| Helper | Meaning |
|---|---|
| `inAppAds()` | `true` only inside the Red Mic iPhone app with native AdMob |
| `isAdFree(state?)` | `true` if the player has an active Red Mic+ or Lite subscription |
| `getAdStatus()` | returns `{ rewardedReady, interstitialReady, adFree }` |
| `requestAdStatus()` | asks the iPhone app for the latest ad readiness status |
| `showRewardedAd(placement)` | shows a rewarded video ad; resolves `{ placement, type, rewarded, shown, skippedForSubscriber?, adFree?, error? }` |
| `showInterstitialAd(placement, opts?)` | shows an interstitial ad (default 3-minute cooldown via `opts.cooldownMs`); resolves `{ placement, type, shown, skippedForSubscriber?, skippedCooldown?, adFree?, error? }` |
| `useRedMicAds()` | React hook returning `{ inApp, rewardedReady, interstitialReady, adFree }` and updating automatically |

## Apple & Google compliance rules (important!)

- **Only grant rewards when `result.rewarded === true`.** Never grant the reward if the player closes the ad early, if the ad fails to load (`result.shown === false`), or just for tapping the button.
- **Never incentivize ad clicks.** Reward watching the video, never clicking or installing advertised apps (Google bans accounts for click incentives).
- **Keep Red Mic+ and Red Mic+ Lite ad-free.** Both the iOS app and `ads-snippet.js` enforce this automatically—also hide "Watch Ad" buttons when `adFree` is `true` so subscribers get a clean UI.
- **Use natural breaks for interstitials.** Never interrupt players mid-typing or mid-action, and keep the 3-minute cooldown (or longer) so ads don't feel spammy.

## Testing

- In a regular web browser, `inAppAds()` is `false` and buttons using `useRedMicAds()` stay hidden.
- Inside the iPhone app (TestFlight build once the ads update is uploaded), the app will show Apple's tracking prompt on first launch, preload ads, and skip all ads whenever a Red Mic+ or Lite subscription is active.

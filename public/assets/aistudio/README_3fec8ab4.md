# Red Mic+ subscriptions: how to add them to the game

This folder has the code for the **redmic.xyz game**. The iPhone app (version 1.1) already contains the other half.

## The two plans

| Plan | Product ID | Price | Tier name in code |
|---|---|---|---|
| Red Mic+ Lite | `xyz.redmic.plus.lite.monthly` | $3.99 / month | `lite` |
| Red Mic+ | `xyz.redmic.plus.monthly` | $8.99 / month | `plus` |

**Lite:** Exclusive Gold Theme, Edit hype, Edit public image, Edit social followers, Edit popularity, Edit merch sales boost, Edit app names and logos.

**Plus:** everything in Lite, plus Early access to new features, Locked 1000 hype, Career stage selector, Sign with any label, Choose feature requests, Edit unreleased song quality, Fork n Pitch review editor, Contact Shredder, Edit NPCs and their releases, Add custom NPCs, Custom award show builder.

## How it works (the short version)

1. Someone taps Subscribe in your game. The game sends a message to the iPhone app.
2. The app shows Apple's normal payment sheet. Apple handles the card. The game never sees card details.
3. The app tells the game the result and which plan is active (or none).
4. The game unlocks features based on that.

The subscription only works **inside the iPhone app**. On the plain website there is no way to buy, so `isInApp()` is false and the paywall just says to use the app.

## Steps

1. Copy `game-snippet.js` into your game, for example as `src/redmicPlus.js`. It is written for React.
2. Import it once near the top of your app so it starts listening (for example `import './redmicPlus'` in your main file).
3. Put the paywall somewhere players can open it, such as a "Red Mic+" button in settings:
   ```jsx
   import { Paywall } from "./redmicPlus";
   {showPaywall && <Paywall onClose={() => setShowPaywall(false)} />}
   ```
4. Lock features with the helpers:
   ```js
   import { hasLite, hasPlus, isEarlyAccess } from "./redmicPlus";
   if (hasLite()) { /* Gold Theme, edit hype, edit followers... */ }
   if (hasPlus()) { /* NPC editor, label signing, award show builder... */ }
   if (isEarlyAccess()) { /* brand-new features */ }
   ```
   In React components use `usePlus()` or `<PlusGate need="lite">` so the screen updates by itself when someone subscribes.
5. Early access: add a new feature to the `FEATURES` list with `earlyAccess: true`, check it with `featureEnabled('name')`, and flip it to `false` when you want everyone to have it.

## What the helpers do

| Helper | Meaning |
|---|---|
| `isInApp()` | true only inside the iPhone app |
| `getTier()` | `'none'`, `'lite'` or `'plus'` |
| `hasLite()` | true for Lite or Plus |
| `hasPlus()` | true for Plus only |
| `isEarlyAccess()` | true for Plus only |
| `buyLite()` / `buyPlus()` | opens Apple's purchase sheet; resolves `{ok, cancelled, error}` |
| `restorePurchases()` | re-checks Apple for existing purchases (required button) |
| `getProducts()` | real localized prices from Apple, like "$8.99" |

The last known plan is saved in `localStorage`, so the game is right immediately on launch. The app re-checks with Apple every time and the game updates through a `redmic-plus-changed` event.

## Important notes

- Do not unlock paid features based on the website alone, only through these helpers. The iPhone app is the source of truth.
- Keep the price, auto-renew text, **Restore Purchases** button, and **Terms of Use** and **Privacy Policy** links visible on the paywall. Apple rejects subscriptions without them. The example paywall already has all of them.
- Terms: https://trlppy0.github.io/red-mic-site/terms.html
- Privacy: https://trlppy0.github.io/red-mic-site/privacy.html

## Before Apple can review it

- Sign the **Paid Apps agreement** and add bank and tax info in App Store Connect, Business section. (Only you can do this.)
- Put the paywall live on redmic.xyz, then take a screenshot of it inside the app. Apple needs one review screenshot per subscription.
- Then the app version 1.1 with both subscriptions can be submitted.

## Testing

Subscriptions can be tested with a Sandbox Apple ID or TestFlight; no real money is charged. Install the 1.1 build from TestFlight, open the paywall, and try buying, canceling, and Restore Purchases.

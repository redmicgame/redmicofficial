# Red Mic+ bypass fixes (2 small changes)

The admin code fix works: the code is checked on the server and the old code no longer works. Two other ways still let someone get Plus without paying.

## 1. Saved status works in a normal browser
Anyone can type this into a desktop browser's console and unlock the Red Mic+ Dashboard:
`localStorage["redmic_plus_status_v1"] = {"active":true,...}`

**Fix:** only trust subscription status inside the iPhone app.
```js
// In the helper that reads the tier/status (getTier / hasLite / hasPlus):
if (!window.__redmicPlusNative) {
  localStorage.removeItem("redmic_plus_status_v1");
  return "none";
}
```
Admin unlocks from /api/admin-check are separate and still work on the web.

## 2. Edited save files keep admin access
`LOAD_GAME` keeps the `redMicPro` field from a save file, so a hand-edited save with `redMicPro:{unlocked:true,subscriptionType:"code"}` unlocks admin.

**Fix:** reset it when a save loads.
```js
case "LOAD_GAME":
  return { ...action.payload, redMicPro: { unlocked: false, subscriptionType: null } };
```
Admins just re-enter their code after loading a save.

## Small cleanup
- A wrong admin code still says "Pro access is currently disabled ahead of the RED MIC+ launch." Change it to just "Invalid code."

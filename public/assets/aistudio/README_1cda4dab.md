# Red Mic admin code fix

**Problem:** the admin code is written in plain text in the live game JavaScript (search the bundle for "RMP-"). Anyone can find it and unlock all of Red Mic+ for free. Apple can reject the app for this, because it gets around in-app purchase.

**Goal:** keep an admin code for staff, but check it on the server so it never ships in the game's code.

## Steps
1. **Pick a NEW admin code.** The old one is already public, so it has to stop working.
2. **Add the server check.** Put `api/admin-check.js` in the root of the redmic.xyz Vercel project, in a folder named `api`.
3. **Save the code in Vercel, not in the code.** In Vercel, open Project, then Settings, then Environment Variables. Add `ADMIN_CODE` with the new code (uppercase) for Production.
4. **Update the game.** Delete the line with the plain-text code (`const d = "RMP-..."`) and the `v === d` compare. Use `checkAdminCode()` from `admin-check-game-snippet.js` instead, then dispatch `UNLOCK_RED_MIC_PRO` only when it returns true.
5. **Deploy to production** on redmic.xyz.
6. **Check it:**
   - The game's JS bundle filename should change (it's `index-Pq-CzLxx.js` now).
   - Searching the new bundle for `RMP-` should find nothing.
   - The old code should say invalid, and the new code should unlock.

## Optional wording fix
On the Plus dashboard, change "Hype is permanently locked at 1000." to "Hype is locked at 1000." The page also shows a Manual Hype button, so "permanently" is misleading.

Leave everything else alone: the subscription code, paywall and tier locks all tested correctly.

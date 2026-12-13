// Replace the current admin code check in the game with this.
// DELETE the old line that has the code written in it (const d = "RMP-...").
// `code` is whatever the player typed into the Admin Code box.

async function checkAdminCode(code) {
  try {
    const r = await fetch('/api/admin-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: String(code || '').trim() }),
    });
    const { ok } = await r.json();
    return ok === true;
  } catch (e) {
    return false;
  }
}

// Example use inside the Admin Code submit handler:
// if (await checkAdminCode(code)) {
//   dispatch({ type: "UNLOCK_RED_MIC_PRO", payload: { type: "code" } });
// } else {
//   showError("Invalid code");
// }

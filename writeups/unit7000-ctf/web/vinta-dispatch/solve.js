// Run in the DevTools console on https://3ed8a7aac6aa.unit7000.site/
// The role is a client-supplied header; send "captain" to unlock sealedOrders.
(async () => {
  for (const role of ['captain', 'admin', 'commander', 'officer']) {
    const r = await fetch('/api/dispatch', { headers: { 'x-dispatch-role': role } });
    const j = await r.json();
    console.log(role, '->', JSON.stringify(j.sealedOrders ?? j));
  }
})();

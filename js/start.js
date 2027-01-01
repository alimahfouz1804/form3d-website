/* Loads the shop from the dashboard's database, then starts the page's own scripts.
   If the database is not set up, or does not answer in time, the spare copy in products.js and config.js is used. */
'use strict';
(async () => {
  const next = document.currentScript.dataset.next.split(' ');
  const root = document.documentElement;
  const run = () => next.forEach((src, i) => { const s = document.createElement('script'); s.src = src; s.async = false; if (i === next.length - 1) s.onload = s.onerror = () => root.classList.remove('asking'); document.body.append(s); });
  if (!DATABASE.url || !DATABASE.key) return run();

  const KEY = 'form3d.shop', FRESH = 60e3;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* nothing saved */ }
  const age = saved ? Date.now() - saved.at : Infinity;
  let shop = age >= 0 && age < FRESH ? saved.shop : null;      // moving between pages does not ask again
  if (!shop) {
    root.classList.add('asking');                              // the page appears once it is filled in
    try {
      const r = await fetch(DATABASE.url + '/rest/v1/rpc/shop', { headers: { apikey: DATABASE.key }, signal: AbortSignal.timeout(4000) });
      if (!r.ok) throw new Error(r.status);
      shop = await r.json();
      try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), shop })); } catch { /* private mode */ }
    } catch { shop = saved && saved.shop; }
  }
  if (shop && shop.products && shop.products.length) {
    Object.assign(SETTINGS, shop.settings);
    CATEGORIES.splice(0, Infinity, ...shop.categories.map(c => ({ ...c, types: c.types.map(t => t.name) })));
    shop.categories.forEach(c => c.types.forEach(t => { TYPE_TILES[t.name] = [t.text, t.background, t.photo]; }));
    PRODUCTS.splice(0, Infinity, ...shop.products.map(p => ({ ...p, engrave: p.engrave ?? undefined })));
    completeProducts();
  }
  run();
})();

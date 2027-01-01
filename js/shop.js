/* Shop page: categories, search, filters and sorting. The choices are kept in the link, so Back and shared links work. */
'use strict';
{
  const START = { category: '', type: '', price: '', option: '', material: '', stock: '', q: '', sort: 'featured' };
  const PRICES = [['under-15', 'Under $15', n => n < 15], ['15-35', '$15 to $35', n => n >= 15 && n <= 35], ['over-35', 'Over $35', n => n > 35]];
  const OPTIONS = [['sale', 'On sale', p => priced(p) && !!p.discount], ['name', 'Add a name', p => !!p.engrave], ['color', 'Choice of colors', p => p.colors.length > 1], ['size', 'Choice of sizes', p => p.sizes.length > 1]];
  const uniq = a => [...new Set(a)];
  const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const materials = uniq(PRODUCTS.flatMap(p => p.materials)), stocks = uniq(PRODUCTS.map(p => p.availability));
  const cats = CATEGORIES.filter(shown);
  const words = new Map(PRODUCTS.map(p => [p.id, plain([p.name, p.category, p.type, p.description, p.search, p.materials, p.colors.length > 1 ? p.colors.map(c => c[0]) : '', p.engrave ? 'personalized gift name' : ''].flat().join(' '))]));
  let f = { ...START };

  const TESTS = {
    category: p => p.category === f.category,
    type: p => p.type === f.type,
    price: p => priced(p) && PRICES.find(x => x[0] === f.price)[2](nowPrice(p)),
    option: p => OPTIONS.find(x => x[0] === f.option)[2](p),
    material: p => p.materials.includes(f.material),
    stock: p => p.availability === f.stock,
    q: p => plain(f.q).split(/[^a-z0-9]+/).filter(Boolean).every(w => words.get(p.id).includes(w) || (w.length > 3 && w.endsWith('s') && words.get(p.id).includes(w.slice(0, -1)))),
  };
  /* products that pass every filter, leaving out the ones named in "skip" */
  const match = (...skip) => PRODUCTS.filter(p => Object.keys(TESTS).every(k => !f[k] || skip.includes(k) || TESTS[k](p)));
  const SORT = {
    featured: l => l,
    new: l => l.map((p, i) => [p, i]).sort((a, b) => b[0].added.localeCompare(a[0].added) || b[1] - a[1]).map(x => x[0]),
    low: l => [...l].sort((a, b) => (priced(a) ? nowPrice(a) : 1e9) - (priced(b) ? nowPrice(b) : 1e9)),
    high: l => [...l].sort((a, b) => (priced(b) ? nowPrice(b) : -1) - (priced(a) ? nowPrice(a) : -1)),
  };

  /* a drop-down with the number of products behind each choice; hidden when there is nothing to choose between */
  function fill(key, any, choices) {
    const el = $('#' + key), pool = match(key);
    el.closest('label').hidden = choices.length < 2;
    el.innerHTML = `<option value="">${any}</option>` + choices.map(([v, label, test]) => { const n = pool.filter(test).length; return `<option value="${esc(v)}"${n || f[key] === v ? '' : ' disabled'}>${esc(label)} (${n})</option>`; }).join('');
    el.value = f[key];
  }
  const chip = (value, label, n, on) => `<button type="button" data-v="${esc(value)}" aria-pressed="${on}">${esc(label)}<span>${n}</span></button>`;

  function draw() {
    const list = SORT[f.sort](match()), cat = CATEGORIES.find(c => c.name === f.category);
    const pool = match('category', 'type'), inCat = match('type');
    $('#cats').innerHTML = chip('', 'All Products', pool.length, !f.category) + cats.map(c => chip(c.name, c.name, PRODUCTS.some(p => p.category === c.name) ? pool.filter(p => p.category === c.name).length : 'Soon', c.name === f.category)).join('');
    const types = cat ? cat.types.filter(t => PRODUCTS.some(p => p.type === t)) : [];
    $('#types').hidden = types.length < 2;
    $('#types').innerHTML = cat ? chip('', 'All ' + cat.name, inCat.length, !f.type) + types.map(t => chip(t, t, inCat.filter(p => p.type === t).length, t === f.type)).join('') : '';
    fill('price', 'Any price', PRICES.filter(r => PRODUCTS.some(p => priced(p) && r[2](nowPrice(p)))).map(([v, t, test]) => [v, t, p => priced(p) && test(nowPrice(p))]));
    fill('option', 'Any option', OPTIONS.filter(o => PRODUCTS.some(o[2])));
    fill('material', 'Any material', materials.map(m => [m, m, p => p.materials.includes(m)]));
    fill('stock', 'Any availability', stocks.map(s => [s, s, p => p.availability === s]));
    $('#sort').value = f.sort;
    if ($('#q').value !== f.q) $('#q').value = f.q;

    const gifts = f.option === 'name' && !f.category;
    $('#title').textContent = f.type || f.category || (gifts ? 'Personalized Gifts' : 'Explore Our Collection');
    $('#intro').textContent = cat ? cat.text : gifts ? 'Pieces that can carry a name, for a gift made for one person.' : '3D printed home decor, figurines, religious art and personalized gifts, made to order.';
    $('#found').textContent = list.length + (list.length === 1 ? ' product' : ' products');
    const label = (set, v) => set.find(x => x[0] === v)[1];
    const on = [f.q.trim() && ['q', 'Search: ' + f.q.trim()], f.price && ['price', label(PRICES, f.price)], f.option && ['option', label(OPTIONS, f.option)], f.material && ['material', f.material], f.stock && ['stock', f.stock]].filter(Boolean);
    $('#active').hidden = !on.length;
    $('#active').innerHTML = on.map(([k, t]) => `<button type="button" data-k="${k}" aria-label="Remove filter: ${esc(t)}">${esc(t)}${icon('close', 16)}</button>`).join('') + '<button type="button" class="text" data-k="">Clear all</button>';
    const inPanel = on.filter(x => x[0] !== 'q').length;
    $('#toggle-text').textContent = 'Filters' + (inPanel ? ' (' + inPanel + ')' : '');

    $('#grid').innerHTML = list.map(card).join('');
    $('#empty').hidden = list.length > 0;
    /* a category announced before its first product */
    const soon = cat && !PRODUCTS.some(p => p.category === cat.name);
    $('.filters').hidden = soon; if (soon) $('#active').hidden = true;
    $('#empty-title').textContent = soon ? 'Coming soon' : 'No products found';
    $('#empty-ask').href = waLink(soon ? `Hello Form3D, I am interested in the ${cat.name}.` : 'Hello Form3D, I am looking for something I could not find in the shop.');
    $('#empty-text').textContent = soon ? `New pieces for the ${cat.name} will appear here. Have something in mind already? Tell us on WhatsApp.` : f.q.trim() ? `We could not find anything for “${f.q.trim()}”${on.length > 1 || f.category ? ' with these filters' : ''}. Check the spelling, try a simpler word, or ask us to print it for you.` : 'Nothing matches these filters together. Remove one, or ask us to print it for you.';
  }

  /* ---------- the link: shop.html#religious-art, #wall-art-reliefs, #personalized-gifts, #price=under-15&sort=low ---------- */
  function toLink() {
    const rest = new URLSearchParams(Object.entries(f).filter(([k, v]) => v && v !== START[k] && !(k === 'category' && f.type)));
    const only = [...rest.keys()].length === 1 && (f.type || f.category);
    const hash = '#' + (only ? slug(only) : rest);
    try { history.replaceState(history.state, '', hash); } catch { /* the page works without it */ }
  }
  function fromLink() {
    const h = location.hash.slice(1), got = new URLSearchParams(h.includes('=') ? h : '');
    const find = (list, v) => list.find(x => x === v || slug(x) === v) || '', allTypes = CATEGORIES.flatMap(c => c.types);
    f = { ...START };
    f.type = find(allTypes, got.get('type') || h);
    f.category = f.type ? CATEGORIES.find(c => c.types.includes(f.type)).name : find(cats.map(c => c.name), got.get('category') || h);
    const known = (set, k) => set.some(x => x[0] === got.get(k)) ? got.get(k) : '';
    f.price = known(PRICES, 'price'); f.option = h === 'personalized-gifts' ? 'name' : known(OPTIONS, 'option');
    f.material = find(materials, got.get('material')); f.stock = find(stocks, got.get('stock'));
    f.q = (got.get('q') || '').slice(0, 80); f.sort = Object.hasOwn(SORT, got.get('sort') || '') ? got.get('sort') : 'featured';
    draw(); show();
    if (h === 'search') $('#q').focus({ preventScroll: true });
  }
  /* on a phone, slide the chosen category into view */
  const show = () => ['#cats', '#types'].forEach(s => { const on = $(s + ' [aria-pressed=true]'); if (on) $(s).scrollLeft = on.offsetLeft - 20; });
  const set = o => { Object.assign(f, o); draw(); toLink(); };
  const reset = () => { set({ ...START, sort: f.sort }); show(); };

  function pick(box, change) {
    $(box).onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const left = $(box).scrollLeft; set(change(b.dataset.v)); $(box).scrollLeft = left;
      $$(box + ' button').find(x => x.dataset.v === b.dataset.v)?.focus({ preventScroll: true });
    };
  }
  pick('#cats', v => ({ category: v, type: '' }));
  pick('#types', v => ({ type: v }));
  ['price', 'option', 'material', 'stock', 'sort'].forEach(k => { $('#' + k).onchange = e => set({ [k]: e.target.value }); });
  $('#q').maxLength = 80;
  $('#q').oninput = e => set({ q: e.target.value });
  $('#search-form').onsubmit = e => { e.preventDefault(); $('#q').blur(); };
  $('#active').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) set({ [b.dataset.k]: '' }); else set({ ...START, category: f.category, type: f.type, sort: f.sort }); ($('#active button') || $('#sort')).focus({ preventScroll: true }); };
  $('#all').onclick = () => { reset(); $('#cats button').focus(); };
  $('#toggle').onclick = () => { const open = $('#toggle').getAttribute('aria-expanded') !== 'true'; $('#toggle').setAttribute('aria-expanded', open); $('#panel').classList.toggle('open', open); };
  addEventListener('hashchange', fromLink); fromLink();
}

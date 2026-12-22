/* Shop page: search, filters and sorting. */
'use strict';
{
  const start = { category: '', color: '', material: '', max: 0, q: '', sort: 'featured' };
  const top = Math.max(...PRODUCTS.map(p => p.price)), range = $('#max');
  range.min = Math.min(...PRODUCTS.map(p => p.price)); range.max = top;
  let f = { ...start, max: top };
  const uniq = a => [...new Set(a)];
  $('#cats').innerHTML = [''].concat(CATEGORIES).map(c => `<button type="button" data-c="${esc(c)}">${esc(c || 'All products')}<span>${c ? PRODUCTS.filter(p => p.category === c).length : PRODUCTS.length}</span></button>`).join('');
  $('#color').innerHTML += uniq(PRODUCTS.map(p => p.shade)).map(s => `<option>${esc(s)}</option>`).join('');
  $('#material').innerHTML += uniq(PRODUCTS.flatMap(p => p.materials)).map(s => `<option>${esc(s)}</option>`).join('');
  const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function draw() {
    const words = plain(f.q).split(/\s+/).filter(Boolean);
    let l = PRODUCTS.filter(p => (!f.category || p.category === f.category) && (!f.color || p.shade === f.color) && (!f.material || p.materials.includes(f.material)) && p.price <= f.max
      && words.every(w => plain([p.name, p.category, p.description, p.shade, p.materials].join(' ')).includes(w)));
    if (f.sort !== 'featured') l = [...l].sort((a, b) => f.sort === 'low' ? a.price - b.price : b.price - a.price);
    $('#grid').innerHTML = l.map(card).join('');
    $('#title').textContent = f.category || (f.color ? f.color + ' prints' : 'Shop all prints');
    $('#found').textContent = l.length + (l.length === 1 ? ' product' : ' products');
    $('#empty').hidden = l.length > 0;
    $('#empty-text').textContent = f.category && !PRODUCTS.some(p => p.category === f.category) ? 'We have not added anything to ' + f.category + ' yet. Tell us what you need and we will say if we can print it.' : 'Nothing matches these filters. Try fewer, or ask us to print it for you.';
    $('#clear').hidden = !(f.category || f.color || f.material || f.q || f.max < top);
    $$('#cats button').forEach(b => { const on = b.dataset.c === f.category; b.setAttribute('aria-pressed', on); });
    $('#color').value = f.color; $('#material').value = f.material; range.value = f.max; $('#max-text').textContent = money(Number(f.max)); $('#sort').value = f.sort;
    if ($('#q').value !== f.q) $('#q').value = f.q;
  }
  const set = o => { Object.assign(f, o); draw(); };
  /* links such as shop.html#keychains, shop.html#color-red and shop.html#search */
  function fromLink() {
    const h = location.hash.slice(1);
    const c = CATEGORIES.find(x => slug(x) === h), s = uniq(PRODUCTS.map(p => p.shade)).find(x => 'color-' + slug(x) === h);
    f = { ...start, max: top, category: c || '', color: s || '' }; draw();
    if (h === 'search') $('#q').focus({ preventScroll: true });
    const on = $('#cats [aria-pressed=true]'); $('#cats').scrollLeft = on.offsetLeft - 20;
  }
  $('#cats').onclick = e => { const b = e.target.closest('button'); if (b) set({ category: b.dataset.c }); };
  $('#q').oninput = e => set({ q: e.target.value });
  $('#search-form').onsubmit = e => { e.preventDefault(); $('#q').blur(); };
  $('#color').onchange = e => set({ color: e.target.value });
  $('#material').onchange = e => set({ material: e.target.value });
  $('#sort').onchange = e => set({ sort: e.target.value });
  range.oninput = e => set({ max: Number(e.target.value) });
  $('#clear').onclick = () => { set({ ...start, max: top }); $('#cats button').focus(); };
  addEventListener('hashchange', fromLink); fromLink();
}

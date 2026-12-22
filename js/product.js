/* Product page: photos, options, quantity, add to cart and buy now. */
'use strict';
{
  const show = printer($('#big'));
  let p, o, qty;
  function open() {
    p = byId(decodeURIComponent(location.hash.slice(1)));
    $('#product').hidden = !p; $('#missing').hidden = !!p; $('#more').hidden = !p;
    if (!p) { document.title = 'Product not found | Form3D'; return; }
    o = defaults(p); qty = 1;
    document.title = p.name + ' | Form3D';
    $('meta[name=description]').content = p.description;
    $('.top').style.background = p.background;
    $('#crumb').innerHTML = `<a href="shop.html">Shop</a> / <a href="shop.html#${slug(p.category)}">${esc(p.category)}</a>`;
    $('#name').textContent = p.name; $('#text').textContent = p.description;
    $('#like').parentElement.dataset.id = p.id; $('#like').setAttribute('aria-pressed', favs.has(p.id)); $('#like').setAttribute('aria-label', 'Favorite: ' + p.name);
    photo(0);
    $('#thumbs').hidden = p.photos.length < 2;
    $('#thumbs').innerHTML = p.photos.map((f, i) => `<button type="button" aria-label="Photo ${i + 1} of ${p.photos.length}" aria-pressed="${!i}"><img src="${img(f)}" alt=""></button>`).join('');
    $('#colors').innerHTML = p.colors.map(([n, c], i) => `<label title="${esc(n)}"><input type="radio" name="color" value="${esc(n)}"${i ? '' : ' checked'}><i style="background:${esc(c)}"></i><span class="sr">${esc(n)}</span></label>`).join('');
    $('#photo-note').hidden = p.colors.length < 2;
    $('#size').innerHTML = p.sizes.map(([n, x]) => `<option value="${esc(n)}">${esc(n)}${x ? ' (+' + money(x) + ')' : ''}</option>`).join('');
    $('#material').innerHTML = p.materials.map(m => `<option>${esc(m)}</option>`).join('');
    $('#engrave-row').hidden = !p.engrave; $('#engrave').value = ''; if (p.engrave) $('#engrave-price').textContent = '(optional, +' + money(p.engrave) + ')';
    const rest = PRODUCTS.filter(x => x.id !== p.id);
    $('#related').innerHTML = [...rest.filter(x => x.category === p.category), ...rest.filter(x => x.category !== p.category)].slice(0, 4).map(card).join('');
    sum();
  }
  function photo(i) {
    const f = p.photos[i], full = f === 'christmas-set.webp';
    $('#big').classList.toggle('full', full); show(img(f), full ? 'The Christmas set, six pieces including ' + p.name : p.name);
    $$('#thumbs button').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  }
  function sum() {
    $('#color-name').textContent = o.color; $('#qty').value = qty;
    $('#price').textContent = money(unitPrice(p, o)); $('#total').textContent = money(unitPrice(p, o) * qty);
    $('#less').disabled = qty <= 1; $('#plus').disabled = qty >= MAX;
  }
  $('#thumbs').onclick = e => { const b = e.target.closest('button'); if (b) photo($$('#thumbs button').indexOf(b)); };
  $('#colors').onchange = e => { o.color = e.target.value; sum(); };
  $('#size').onchange = e => { o.size = e.target.value; sum(); };
  $('#material').onchange = e => { o.material = e.target.value; sum(); };
  $('#engrave').oninput = e => { o.engrave = e.target.value.replace(/\s+/g, ' ').trim(); sum(); };
  $('#less').onclick = () => { qty = clampQty(qty - 1); sum(); };
  $('#plus').onclick = () => { qty = clampQty(qty + 1); sum(); };
  $('#qty').onchange = e => { qty = clampQty(e.target.value); sum(); };
  $('#add').onclick = e => addToCart(e.currentTarget, $('#big .new'), p, o, qty);
  $('#buy').onclick = () => { cart.add(p.id, o, qty); const u = new URL('cart.html', location.href); if (calm) location.href = u.href; else if (!moving) leave(u); };
  $('#made').textContent = SETTINGS.productionTime ? 'Printed to order in ' + SETTINGS.productionTime : 'Printed to order. We tell you the time on WhatsApp.';
  $('#sent').textContent = SETTINGS.deliveryAreas ? 'Delivery: ' + SETTINGS.deliveryAreas : 'Delivery area and cost are confirmed on WhatsApp.';
  addEventListener('hashchange', open); open();
}

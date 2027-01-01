/* Product page: photos, options, quantity, add to cart and buy now. */
'use strict';
{
  const show = printer($('#big'));
  let p, o, qty;
  function open() {
    p = byId(decodeURIComponent(location.hash.slice(1)));
    $('#product').hidden = !p; $('#missing').hidden = !!p; $('#more').hidden = !p;
    if (!p) { document.title = 'Product not found | Form3D'; return; }
    o = priced(p) ? defaults(p) : {}; qty = 1;
    $('#sum').hidden = $('#buying').hidden = $('#each').hidden = !priced(p); $('#ask-price').hidden = priced(p); $('#ask-price').href = waLink(askText(p));
    document.title = p.name + ' | Form3D';
    $('meta[name=description]').content = p.description;
    $('.top').style.background = p.background;
    $('#crumb').innerHTML = `<a href="shop.html">Shop</a> / <a href="shop.html#${slug(p.category)}">${esc(p.category)}</a> / <a href="shop.html#${slug(p.type)}">${esc(p.type)}</a>`;
    $('#name').textContent = p.name; $('#text').textContent = p.description;
    $('#like').parentElement.dataset.id = p.id; $('#like').setAttribute('aria-pressed', favs.has(p.id)); $('#like').setAttribute('aria-label', 'Favorite: ' + p.name);
    photo(0);
    $('#thumbs').hidden = p.photos.length < 2;
    $('#thumbs').innerHTML = p.photos.map((f, i) => `<button type="button" aria-label="Photo ${i + 1} of ${p.photos.length}" aria-pressed="${!i}"><img src="${img(f)}" alt=""></button>`).join('');
    $('#colors').innerHTML = p.colors.map(([n, c], i) => `<label title="${esc(n)}"><input type="radio" name="color" value="${esc(n)}"${i ? '' : ' checked'}><i style="background:${esc(c)}"></i><span class="sr">${esc(n)}</span></label>`).join('');
    $('#color-row').hidden = p.colors.length < 2;
    $('#size').innerHTML = p.sizes.map(([n, x]) => `<option value="${esc(n)}">${esc(n)}${x ? ' (+' + money(x) + ')' : ''}</option>`).join('');
    $('#material').innerHTML = p.materials.map(m => `<option>${esc(m)}</option>`).join('');
    $('#engrave-row').hidden = !p.engrave; $('#engrave').value = ''; if (p.engrave) $('#engrave-price').textContent = '(optional, +' + money(p.engrave) + ')';
    /* one size and one material leave nothing to choose: they are listed under "Product details" instead */
    const pickSize = p.sizes.length > 1, pickMaterial = p.materials.length > 1;
    $('#size').parentElement.hidden = !pickSize; $('#material').parentElement.hidden = !pickMaterial; $('#choices').hidden = !pickSize && !pickMaterial;
    $('#stock').textContent = p.availability;
    $('#specs').innerHTML = [
      ['Category', p.category + ', ' + p.type], [p.sizes.length > 1 ? 'Sizes' : 'Size', p.sizes.map(s => s[0].replaceAll(' ', '\u00a0')).join(' or ')],
      ['Material', p.materials.join(' or ')], [p.colors.length > 1 ? 'Colors' : 'Color', p.colors.map(c => c[0]).join(', ')],
      ['Personalization', p.engrave ? 'A name of up to 24 letters' : p.engrave === null ? 'Not available' : ''], ['Availability', p.availability],
    ].filter(r => r[1]).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
    const near = x => (x.type === p.type) + (x.category === p.category);
    const rest = PRODUCTS.filter(x => x.id !== p.id);
    $('#related').innerHTML = [...rest].sort((a, b) => near(b) - near(a)).slice(0, 4).map(card).join('');
    sum();
  }
  function photo(i) {
    const f = p.photos[i], full = f === 'christmas-set.webp';
    $('#big').classList.toggle('full', full); show(img(f), full ? 'The Christmas set, six pieces including ' + p.name : p.name);
    $$('#thumbs button').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  }
  function sum() {
    $('#price').classList.toggle('ask', !priced(p));
    if (!priced(p)) { $('#price').textContent = 'Ask for price'; return; }
    $('#color-name').textContent = o.color; $('#qty').value = qty;
    const full = unitPrice({ ...p, discount: 0 }, o);
    $('#price').innerHTML = was(p, full) + money(unitPrice(p, o)) + (p.discount ? ` <span class="off">-${p.discount}%</span>` : ''); $('#total').textContent = money(unitPrice(p, o) * qty);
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

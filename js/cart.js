/* Cart page: change the order, check the details, and write it into WhatsApp. */
'use strict';
{
  const form = $('#details'), val = n => form.elements[n].value.trim();
  const d = new Date(), two = n => String(n).padStart(2, '0');
  const code = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return 'F3D-' + two(d.getMonth() + 1) + two(d.getDate()) + '-' + (a[0] % 9000 + 1000); };
  let ref = code(), id = crypto.randomUUID();
  const DB = DATABASE.url && DATABASE.key;
  if (DB) $('#privacy').textContent = 'Form3D uses these only to prepare your order. They are saved with the order so the shop can follow it.';
  const options = l => [l.size, l.color, l.material, l.engrave && 'name: “' + l.engrave + '”'].filter(Boolean);

  function message() {
    const l = cart.lines(), out = ['New order for Form3D (' + ref + ')', '', 'Name: ' + (val('name') || '...'), 'Phone: ' + (val('phone') || '...')];
    if (val('area')) out.push('Delivery area: ' + val('area'));
    out.push('');
    l.forEach(x => { const p = byId(x.id); out.push(x.qty + ' x ' + p.name + ', ' + money(unitPrice(p, x) * x.qty), '   ' + options(x).concat(p.discount ? p.discount + '% off' : []).join(', ')); });
    if (val('link')) out.push('', 'Reference link: ' + val('link'));
    if (val('note')) out.push('', 'Instructions: ' + val('note'));
    if (form.elements.photo.checked) out.push('', 'I will attach a reference photo in this chat.');
    out.push('', 'Estimated total: ' + money(cart.total()) + ' (before delivery, to be confirmed by Form3D)');
    return out.join('\n');
  }
  function sums() {
    $('#subtotal').textContent = $('#total').textContent = money(cart.total());
    $('#message').textContent = message(); $('#send').href = waLink(message());
  }
  function draw() {
    const l = cart.lines();
    $('#order').hidden = !l.length; $('#empty').hidden = l.length > 0;
    $('#lines').innerHTML = l.map((x, i) => { const p = byId(x.id); return `<li data-i="${i}">
      <a class="mini" href="product.html#${p.id}" style="background:${p.background}" tabindex="-1" aria-hidden="true"><img src="${img(p.photos[0])}" alt=""></a>
      <div class="what"><a href="product.html#${p.id}">${esc(p.name)}</a><p>${options(x).concat(p.discount ? p.discount + '% off' : []).map(esc).join(', ')}</p>
      <div class="row"><div class="qty"><button type="button" data-d="-1" aria-label="One less ${esc(p.name)}"${x.qty <= 1 ? ' disabled' : ''}>${icon('minus', 18)}</button><input inputmode="numeric" value="${x.qty}" aria-label="Quantity of ${esc(p.name)}"><button type="button" data-d="1" aria-label="One more ${esc(p.name)}"${x.qty >= MAX ? ' disabled' : ''}>${icon('plus', 18)}</button></div>
      <button type="button" class="remove" aria-label="Remove ${esc(p.name)}">${icon('trash')}</button></div></div>
      <strong>${money(unitPrice(p, x) * x.qty)}</strong></li>`; }).join('');
    sums();
  }
  $('#lines').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = Number(b.closest('li').dataset.i), l = cart.lines(), name = byId(l[i].id).name;
    if (b.dataset.d) { l[i].qty = clampQty(l[i].qty + Number(b.dataset.d)); cart.save(l); draw(); const again = $(`#lines li[data-i="${i}"] [data-d="${b.dataset.d}"]`); (again.disabled ? $(`#lines li[data-i="${i}"] input`) : again).focus(); }
    else { l.splice(i, 1); cart.save(l); say(name + ' removed'); draw(); ($('#lines .remove') || $('#empty a')).focus(); }
  });
  $('#lines').addEventListener('change', e => { const li = e.target.closest('li'), l = cart.lines(); l[li.dataset.i].qty = clampQty(e.target.value); cart.save(l); draw(); });

  /* checks before WhatsApp opens */
  const rules = {
    name: v => goodName(v) ? '' : 'Please write your name.',
    phone: v => /^[+\d][\d\s().-]*$/.test(v) && v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15 ? '' : 'Please write a phone number we can reach, with at least 7 digits.',
    link: v => { if (!v) return ''; try { return /^https?:$/.test(new URL(v).protocol) ? '' : 'The link should start with https://'; } catch { return 'The link should start with https://'; } },
  };
  function check(n) {
    const f = form.elements[n], m = rules[n](f.value.trim()), e = $('#' + n + '-error');
    e.textContent = m; f.setAttribute('aria-invalid', !!m); return !m;
  }
  form.addEventListener('input', e => { sums(); if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name); });
  form.onsubmit = e => e.preventDefault();
  $('#send').addEventListener('click', e => {
    const bad = Object.keys(rules).filter(n => !check(n));
    if (bad.length || !cart.lines().length) { e.preventDefault(); if (bad.length) form.elements[bad[0]].focus(); return; }
    if (DB) saveOrder();
    $('#again').href = $('#send').href; $('#code').textContent = ref; $('#copy').dataset.text = message();
    setTimeout(() => { $('#cart').hidden = true; $('#waiting').hidden = false; scrollTo({ top: 0, behavior: 'instant' }); $('#waiting h1').focus(); }, 350);
  });
  /* a copy for the shop's dashboard. The WhatsApp message is still what sends the order, so a failure here stops nothing. */
  function saveOrder(again) {
    const o = { id, ref, name: val('name'), phone: val('phone'), area: val('area'), link: val('link'), note: val('note'), photo: form.elements.photo.checked, items: cart.lines() };
    fetch(DATABASE.url + '/rest/v1/rpc/place_order', { method: 'POST', keepalive: true, headers: { apikey: DATABASE.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ o }) })
      .catch(() => { if (!again) setTimeout(() => saveOrder(true), 3000); });
  }
  $('#copy').onclick = async () => {
    const t = $('#copy').dataset.text, b = $('#copy span'); let ok = false;
    try { await navigator.clipboard.writeText(t); ok = true; } catch {
      const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { /* shown below */ } a.remove();
    }
    b.textContent = ok ? 'Copied' : 'Could not copy'; setTimeout(() => { b.textContent = 'Copy the message'; }, 1800);
  };
  $('#back').onclick = () => { $('#waiting').hidden = true; $('#cart').hidden = false; draw(); };
  $('#clear').onclick = () => { cart.save([]); form.reset(); ref = code(); id = crypto.randomUUID(); $('#waiting').hidden = true; $('#cart').hidden = false; draw(); $('#empty a').focus(); };
  document.addEventListener('form3d:changed', draw);
  $('#number-note').hidden = !!SETTINGS.whatsapp;
  if (SETTINGS.deliveryCost) $('#delivery').textContent = SETTINGS.deliveryCost;
  draw();
}

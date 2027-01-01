/* The owner's dashboard: orders, products, categories and settings.
   Nothing here protects the data by itself: the database only answers a signed-in owner (see supabase/setup.sql). */
'use strict';
const app = document.querySelector('#app');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + (Number.isInteger(Number(n)) ? Number(n) : Number(n).toFixed(2));
const img = f => /^https?:/.test(f) ? f : 'images/' + f;
const whole = f => /-full\.\w+$/.test(f);
const pic = (f, bg) => `<span class="pic${f && whole(f) ? ' whole' : ''}" style="background:${esc(bg)}">${f ? `<img src="${esc(img(f))}" alt="">` : ''}</span>`;
const ICON = { up: 'M12 20V4M5 11l7-7 7 7', down: 'M12 4v16M5 13l7 7 7-7', close: 'M5 5l14 14M19 5 5 19', next: 'M9 5l7 7-7 7', left: 'M15 5l-7 7 7 7' };
const icon = n => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[n]}"/></svg>`;
const STATUS = { new: 'Check WhatsApp', confirmed: 'Confirmed', printing: 'Printing', ready: 'Ready', delivered: 'Delivered', cancelled: 'Cancelled' };
const COLORS = ['#ffc93c', '#40e0d0', '#b9a5f5', '#ff9582', '#bfe3ff', '#ffd866', '#cfc3fa', '#ffb3a5'];

let toastClock;
function toast(t, bad) { const e = $('#toast'); e.textContent = t; e.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(toastClock); toastClock = setTimeout(() => { e.className = 'toast'; }, bad ? 7000 : 2600); }

/* ---------- talking to the database ---------- */
const BOX = 'form3d.owner';
let session = null;
try { session = JSON.parse(localStorage.getItem(BOX)); } catch { /* not signed in */ }
function keep(s) { session = s; if (s) localStorage.setItem(BOX, JSON.stringify(s)); else localStorage.removeItem(BOX); }
class Refused extends Error { constructor(status, body) { super((body && (body.message || body.msg || body.error_description)) || 'Error ' + status); this.status = status; this.code = body && (body.code || body.error_code); } }

async function send(path, { method = 'GET', body, headers = {}, token } = {}) {
  let r;
  try { r = await fetch(DATABASE.url + path, { method, headers: { apikey: DATABASE.key, ...(token && { Authorization: 'Bearer ' + token }), ...(body && !(body instanceof Blob) && { 'Content-Type': 'application/json' }), ...headers }, body: body && !(body instanceof Blob) ? JSON.stringify(body) : body }); }
  catch { throw new Error('No connection to the database. Check your internet and try again.'); }
  const text = await r.text(); let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* not JSON */ }
  if (!r.ok) throw new Refused(r.status, data);
  return data;
}
const holding = t => keep({ token: t.access_token, refresh: t.refresh_token, until: Date.now() + t.expires_in * 1000 - 60e3, email: t.user ? t.user.email : session && session.email });
let renewing = null;
async function token() {
  if (!session) throw new Refused(401);
  if (Date.now() > session.until) {
    renewing ||= send('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh } }).then(holding).finally(() => { renewing = null; });
    try { await renewing; } catch (e) { if (e.status) { keep(null); signIn('Please sign in again.'); } throw e; }
  }
  return session.token;
}
const ask = async (path, o = {}) => send(path, { ...o, token: await token() });
const rest = (path, o) => ask('/rest/v1/' + path, o);
const rows = { Prefer: 'return=representation' };
/* a change that touches no row was refused by the database's rules */
async function change(path, o) { const r = await rest(path, { ...o, headers: { ...rows, ...o.headers } }); if (!r || !r.length) throw new Error('This was not saved. Sign out, sign in again and retry.'); return r; }
function plain(e) {
  if (e.code === '23505') return 'That name is already used. Choose another one.';
  if (e.code === '23503') return 'This still has products in it. Move or delete those products first.';
  if (e.code === '23514') return 'One of the fields is too long or not written correctly.';
  return e.message;
}
/* runs a save or delete behind a button, once, and shows what went wrong */
async function busy(button, work) {
  if (button.disabled) return; const label = button.innerHTML; button.disabled = true;
  if (button.matches('.b')) button.textContent = 'Saving';
  try { await work(); } catch (e) { toast(plain(e), true); } finally { button.disabled = false; button.innerHTML = label; }
}

/* ---------- signing in ---------- */
function signIn(message = '') {
  document.title = 'Sign in | Form3D';
  app.innerHTML = `<div class="door"><form><h1>Form3D dashboard</h1><p>For the shop's owner. Customers don't need an account.</p>
    <label class="f">Email<input name="email" type="email" autocomplete="username" required></label>
    <label class="f">Password<input name="password" type="password" autocomplete="current-password" required></label>
    <p class="err" role="alert">${esc(message)}</p><button class="b dark">Sign in</button><a class="back" href="index.html">Go to the website</a></form>
    <div class="art" aria-hidden="true"><img src="images/astronaut.webp" alt=""></div></div>`;
  const form = $('form');
  form.onsubmit = async e => {
    e.preventDefault(); const b = $('button', form), err = $('.err', form); if (b.disabled) return; b.disabled = true; err.textContent = '';
    try {
      holding(await send('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: form.elements.email.value.trim(), password: form.elements.password.value } }));
      await enter();
    } catch (x) { err.textContent = x.status === 400 ? 'The email or the password is not right.' : x.status === 429 ? 'Too many tries. Wait a few minutes.' : x.message; b.disabled = false; }
  };
}
async function signOut() { try { await ask('/auth/v1/logout', { method: 'POST' }); } catch { /* the sign-in ends here anyway */ } keep(null); location.hash = ''; signIn(); }

/* ---------- pages ---------- */
let orders = [], products = [], categories = [], settings = {}, dirty = false;
const types = () => categories.flatMap(c => c.types);
async function load() {
  const [o, p, c, s] = await Promise.all([
    rest('orders?select=*&order=created_at.desc&limit=500'), rest('products?select=*&order=position,added,id'),
    rest('categories?select=*,types(*)&order=position,id'), rest('settings?select=data&id=eq.1')]);
  orders = o; products = p; settings = s[0] ? s[0].data : {};
  categories = c; categories.forEach(x => x.types.sort((a, b) => a.position - b.position || a.id - b.id));
}
async function enter() {
  if (!await rest('rpc/am_i_owner', { method: 'POST', body: {} })) { keep(null); throw new Error('This account is not an owner of the shop.'); }
  await load(); route();
}
const PAGES = { orders: ['Orders', ordersPage], products: ['Products', productsPage], categories: ['Categories', categoriesPage], settings: ['Settings', settingsPage] };
let shownHash = '';
function route() {
  if (!session) return;
  if (dirty && location.hash !== shownHash) { if (!confirm('Leave without saving your changes?')) { history.replaceState(null, '', shownHash || '#orders'); return; } }
  dirty = false; shownHash = location.hash;
  const [name, id] = location.hash.slice(1).split('/'), key = PAGES[name] ? name : 'orders', waiting = orders.filter(o => o.status === 'new').length;
  document.title = PAGES[key][0] + ' | Form3D dashboard';
  app.innerHTML = `<header class="bar"><span class="word">Form<span>3D</span></span><nav aria-label="Dashboard">${Object.entries(PAGES).map(([k, [t]]) => `<a href="#${k}"${k === key ? ' aria-current="page"' : ''}>${t}${k === 'orders' && waiting ? `<b aria-label="${waiting} to check">${waiting}</b>` : ''}</a>`).join('')}</nav><a href="index.html" target="_blank" rel="noopener">See the website</a></header><div class="page"></div>`;
  PAGES[key][1]($('.page'), id && decodeURIComponent(id)); scrollTo(0, 0);
}
addEventListener('hashchange', () => { if (location.hash !== shownHash) route(); });
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

/* ---------- orders ---------- */
let orderFilter = '';
function ordersPage(page) {
  const day = d => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const phone = o => { const d = o.phone.replace(/\D/g, ''); return o.phone.trim().startsWith('+') ? d : d.startsWith('00') ? d.slice(2) : d.startsWith('961') ? d : '961' + d.replace(/^0/, ''); };
  const count = s => orders.filter(o => !s || o.status === s).length;
  const draw = () => {
    const list = orders.filter(o => !orderFilter || o.status === orderFilter);
    page.innerHTML = `<div class="head"><h1>Orders</h1><button class="b line" id="again" type="button">Refresh</button></div>
      <p class="hint">An order appears here when a customer opens WhatsApp with it. It is only real once their message arrives in your WhatsApp. Then set it to Confirmed.</p>
      <div class="chips">${[['', 'All'], ...Object.entries(STATUS)].filter(([k]) => !k || count(k) || k === orderFilter).map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === orderFilter}">${t}<span>${count(k)}</span></button>`).join('')}</div>
      <div class="rows">${list.map(o => `<details class="order-row" data-id="${o.id}"><summary><span class="tag ${o.status}">${STATUS[o.status]}</span><div><b>${esc(o.name)}</b><p>${esc(o.items.map(i => i.qty + ' × ' + i.name).join(', '))}</p></div><strong>${money(o.total)}</strong><time class="hint" datetime="${o.created_at}">${day(o.created_at)}</time>${icon('next')}</summary>
        <div class="inside"><div><ul>${o.items.map(i => `<li>${pic(i.photo, i.background)}<div><b>${i.qty} × ${esc(i.name)}</b><p>${esc([i.size, i.color, i.material, i.engrave && 'name: “' + i.engrave + '”'].filter(Boolean).join(', '))}</p></div><strong>${money(i.unit * i.qty)}</strong></li>`).join('')}</ul>
          <dl><dt>Order</dt><dd>${esc(o.ref)}</dd><dt>Phone</dt><dd>${esc(o.phone)}</dd>${o.area ? `<dt>Area</dt><dd>${esc(o.area)}</dd>` : ''}${o.link ? `<dt>Reference</dt><dd><a href="${esc(o.link)}" target="_blank" rel="noopener noreferrer">${esc(o.link)}</a></dd>` : ''}${o.note ? `<dt>Instructions</dt><dd>${esc(o.note)}</dd>` : ''}${o.photo ? '<dt>Photo</dt><dd>The customer said they will send one in WhatsApp</dd>' : ''}</dl></div>
          <div class="side"><label class="f">Status<select name="status">${Object.entries(STATUS).map(([k, t]) => `<option value="${k}"${k === o.status ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
          <label class="f"><span>Your note <small class="hint">(only you see it)</small></span><textarea name="owner_note" rows="2" maxlength="1000">${esc(o.owner_note)}</textarea></label>
          <a class="b green" href="https://wa.me/${phone(o)}" target="_blank" rel="noopener">Open WhatsApp chat</a><button type="button" class="text red" data-delete>Delete this order</button></div></div></details>`).join('') || `<div class="none"><h2>${orders.length ? 'No orders here' : 'No orders yet'}</h2><p>${orders.length ? 'Choose another status above.' : 'New orders from the website will appear here.'}</p></div>`}</div>`;
  };
  draw();
  page.onclick = async e => {
    const k = e.target.closest('[data-k]'), del = e.target.closest('[data-delete]');
    if (k) { orderFilter = k.dataset.k; draw(); $(`[data-k="${orderFilter}"]`).focus(); }
    if (e.target.closest('#again')) busy(e.target.closest('#again'), async () => { await load(); route(); toast('Up to date'); });
    if (del) { const id = del.closest('details').dataset.id; if (confirm('Delete this order? It cannot be brought back.')) busy(del, async () => { await change('orders?id=eq.' + id, { method: 'DELETE' }); orders = orders.filter(o => o.id !== id); route(); toast('Order deleted'); }); }
  };
  page.onchange = async e => {
    const row = e.target.closest('details'); if (!row) return;
    const o = orders.find(x => x.id === row.dataset.id), f = e.target.name;
    try {
      await change('orders?id=eq.' + o.id, { method: 'PATCH', body: { [f]: e.target.value } }); o[f] = e.target.value; toast('Saved');
      if (f === 'status') { const t = $('.tag', row); t.className = 'tag ' + o.status; t.textContent = STATUS[o.status]; const b = $('.bar nav b'), n = count('new'); if (b) { b.textContent = n; b.hidden = !n; } }
    } catch (x) { e.target.value = o[f]; toast(plain(x), true); }
  };
}

/* ---------- products ---------- */
function productsPage(page, id) {
  if (id) return editProduct(page, id === 'new' ? null : products.find(p => p.id === id));
  const typeName = t => (types().find(x => x.id === t) || { name: '' }).name;
  const draw = () => {
    page.innerHTML = `<div class="head"><h1>Products</h1><a class="b dark" href="#products/new">Add a product</a></div><p class="hint">The website shows them in this order. Use the arrows to move one.</p>
    <div class="rows">${products.map((p, i) => `<article class="prod${p.hidden ? ' off' : ''}" data-id="${p.id}">${pic(p.photos[0], p.background)}<div><h2>${esc(p.name)}${p.hidden ? '<small>Hidden</small>' : ''}${p.home ? '<small>Slideshow</small>' : ''}${p.featured ? '<small>Featured</small>' : ''}</h2><p>${esc(typeName(p.type_id))}, ${esc(p.availability.toLowerCase())}</p></div><strong>${p.price == null ? 'Ask for price' : money(p.price)}</strong>
      <span class="move"><button type="button" class="sq" data-move="-1" aria-label="Move ${esc(p.name)} up"${i ? '' : ' disabled'}>${icon('up')}</button><button type="button" class="sq" data-move="1" aria-label="Move ${esc(p.name)} down"${i < products.length - 1 ? '' : ' disabled'}>${icon('down')}</button></span><a class="b line" href="#products/${p.id}" aria-label="Edit ${esc(p.name)}">Edit</a></article>`).join('') || '<div class="none"><h2>No products yet</h2></div>'}</div>`;
  };
  draw();
  let moving = false;
  page.onclick = async e => {
    const b = e.target.closest('[data-move]'); if (!b || moving) return;
    const i = products.findIndex(p => p.id === b.closest('article').dataset.id), j = i + Number(b.dataset.move), before = products.map(p => [p, p.position]);
    [products[i], products[j]] = [products[j], products[i]]; moving = true;
    const moved = products.map((p, n) => [p, n + 1]).filter(([p, n]) => p.position !== n); moved.forEach(([p, n]) => { p.position = n; }); draw();
    $(`[data-id="${products[j].id}"] [data-move="${b.dataset.move}"]`).focus();
    try { for (const [p, n] of moved) await change('products?id=eq.' + p.id, { method: 'PATCH', body: { position: n } }); }
    catch (x) { products = before.map(([p, n]) => Object.assign(p, { position: n })); draw(); toast(plain(x), true); }
    moving = false;
  };
}

/* makes a photo small enough for the web, and trims the empty edge around a cut-out */
async function shrink(file) {
  let bmp; try { bmp = await createImageBitmap(file); } catch { throw new Error('This file is not a photo the browser can open. Use JPG, PNG or WebP.'); }
  const paint = (w, h, ...from) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(bmp, ...from, 0, 0, w, h); return c; };
  const k = Math.min(1, 400 / Math.max(bmp.width, bmp.height)), w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
  const px = paint(w, h, 0, 0, bmp.width, bmp.height).getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1, clear = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (px[(y * w + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } else clear++; }
  if (x1 < 0) throw new Error('This photo is empty.');
  const cut = clear > w * h * .02;
  const box = cut ? [Math.max(0, (x0 - 1) / k), Math.max(0, (y0 - 1) / k), Math.min(bmp.width, (x1 + 2) / k), Math.min(bmp.height, (y1 + 2) / k)] : [0, 0, bmp.width, bmp.height];
  const bw = box[2] - box[0], bh = box[3] - box[1], s = Math.min(1, 1200 / Math.max(bw, bh));
  const c = paint(Math.round(bw * s), Math.round(bh * s), box[0], box[1], bw, bh);
  const to = (type, q) => new Promise(r => c.toBlob(r, type, q));
  let blob = await to('image/webp', .86);
  if (blob.type !== 'image/webp') blob = cut ? await to('image/png') : await to('image/jpeg', .86);   // some iPhones cannot write WebP
  if (blob.size > 3e6) throw new Error('This photo is too large. Try a smaller one.');
  return { blob, cut, end: blob.type.split('/')[1].replace('jpeg', 'jpg') };
}
const FOLDER = () => DATABASE.url + '/storage/v1/object/public/photos/';

function editProduct(page, old) {
  if (!types().length) { page.innerHTML = '<div class="none"><h2>Add a category first</h2><p>A product needs a category to appear in.</p></div>'; return; }
  const p = structuredClone(old || { name: '', type_id: types()[0].id, description: '', search: '', price: null, engrave: null, availability: 'Made to order', background: COLORS[products.length % COLORS.length], photos: [], sizes: [], colors: [], materials: [], home: false, featured: false, hidden: false });
  const pics = p.photos.map(f => ({ f }));   // { f: saved photo } or { blob, cut, end, url }: not uploaded yet
  const sizeRow = ([n, x] = ['', 0]) => `<div class="line-row"><label class="f"><input name="size" maxlength="60" placeholder="12 × 14 × 2 cm" aria-label="Size" value="${esc(n)}"></label><label class="f money"><input name="extra" type="number" min="0" step="0.01" inputmode="decimal" aria-label="Extra price for this size" value="${x || 0}"></label><button type="button" class="sq" data-drop aria-label="Remove this size">${icon('close')}</button></div>`;
  const colorRow = ([n, c] = ['', '#40e0d0']) => `<div class="line-row color"><input type="color" name="code" aria-label="Color" value="${esc(c)}"><label class="f"><input name="color" maxlength="40" placeholder="Turquoise" aria-label="Color name" value="${esc(n)}"></label><button type="button" class="sq" data-drop aria-label="Remove this color">${icon('close')}</button></div>`;
  page.innerHTML = `<a class="back" href="#products">Back to products</a><div class="head"><h1>${old ? esc(p.name) : 'Add a product'}</h1></div>
  <form novalidate><div class="cols"><div>
    <section class="sheet"><label class="f">Name<input name="name" maxlength="80" value="${esc(p.name)}" required></label>
      <label class="f">Description<textarea name="description" rows="4" maxlength="2000">${esc(p.description)}</textarea></label>
      <div class="two"><label class="f">Category<select name="type_id">${categories.map(c => `<optgroup label="${esc(c.name)}">${c.types.map(t => `<option value="${t.id}"${t.id === p.type_id ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="f">Availability<select name="availability">${['Made to order', 'In stock'].map(a => `<option${a === p.availability ? ' selected' : ''}>${a}</option>`).join('')}</select></label></div></section>
    <section class="sheet"><h2>Photos</h2><p class="hint">The first photo is the main one. A cut-out on a clear background looks best; a normal photo fills the whole frame.</p><div class="pics"></div></section>
    <section class="sheet"><h2>Sizes</h2><p class="hint">The price is for the first size. For a bigger one, write how much more it costs.</p><div class="stack" id="sizes">${p.sizes.map(sizeRow).join('')}</div><button type="button" class="text" data-more="size" style="align-self:flex-start">Add a size</button></section>
    <section class="sheet"><h2>Colors</h2><div class="stack" id="colors">${p.colors.map(colorRow).join('')}</div><button type="button" class="text" data-more="color" style="align-self:flex-start">Add a color</button></section></div>
  <div><section class="sheet"><h2>Price</h2><label class="tick"><input type="checkbox" name="ask"${p.price == null ? ' checked' : ''}><span>Ask for price<small>Customers ask on WhatsApp and cannot put it in the cart</small></span></label>
      <label class="f money" id="price-box">Price in US dollars<input name="price" type="number" min="0" step="0.01" inputmode="decimal" value="${p.price ?? ''}"></label></section>
    <section class="sheet"><h2>Where it shows</h2><label class="tick"><input type="checkbox" name="visible"${p.hidden ? '' : ' checked'}><span>Show on the website</span></label><label class="tick"><input type="checkbox" name="home"${p.home ? ' checked' : ''}><span>Slideshow<small>The big pictures at the top of the home page</small></span></label><label class="tick"><input type="checkbox" name="featured"${p.featured ? ' checked' : ''}><span>Featured pieces<small>The home page shows the first four</small></span></label></section>
    <section class="sheet"><h2>More options</h2><label class="tick"><input type="checkbox" name="can"${p.engrave == null ? '' : ' checked'}><span>Customers can add a name to the piece</span></label><label class="f money" id="engrave-box">Extra price for a name<input name="engrave" type="number" min="0" step="0.01" inputmode="decimal" value="${p.engrave ?? 0}"></label>
      <label class="f"><span>Materials <small class="hint">(with commas between them)</small></span><input name="materials" maxlength="200" placeholder="PLA, Resin" value="${esc(p.materials.join(', '))}"></label>
      <label class="f"><span>Extra search words <small class="hint">(customers don't see them)</small></span><input name="search" maxlength="300" value="${esc(p.search)}"></label>
      <label class="f">Background color<input name="background" type="color" value="${esc(p.background)}"></label></section></div></div>
  <div class="save" style="margin-top:20px"><button class="b dark">Save</button><p class="err" role="alert"></p>${old ? '<button type="button" class="text red" id="delete">Delete this product</button>' : ''}</div></form>`;
  const form = $('form', page), F = form.elements, err = t => { $('.err', form).textContent = t; };
  const drawPics = () => { $('.pics', page).innerHTML = pics.map((x, i) => `<figure data-i="${i}"><span class="pic${x.f ? whole(x.f) ? ' whole' : '' : x.cut ? '' : ' whole'}" style="background:${esc(F.background.value)}"><img src="${esc(x.f ? img(x.f) : x.url)}" alt="Photo ${i + 1}"></span><figcaption>${i ? `<button type="button" class="sq" data-first aria-label="Move photo ${i + 1} earlier">${icon('left')}</button>` : 'Main photo'}<button type="button" class="sq" data-off aria-label="Remove photo ${i + 1}">${icon('close')}</button></figcaption></figure>`).join('') + '<label class="drop">Add photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple></label>'; };
  const show = () => { $('#price-box').hidden = F.ask.checked; $('#engrave-box').hidden = !F.can.checked; };
  drawPics(); show();
  form.addEventListener('input', () => { dirty = true; err(''); });
  form.addEventListener('change', async e => {
    show(); if (e.target.name === 'background') drawPics();
    if (e.target.type === 'file') {
      const files = [...e.target.files];
      for (const file of files) { if (pics.length >= 8) { toast('A product can have up to 8 photos.', true); break; } try { const x = await shrink(file); pics.push({ ...x, url: URL.createObjectURL(x.blob) }); dirty = true; } catch (x) { toast(x.message, true); } }
      drawPics();
    }
  });
  page.onclick = e => {
    const t = s => e.target.closest(s), fig = t('figure');
    if (t('[data-more]')) { const k = t('[data-more]').dataset.more; $('#' + k + 's').insertAdjacentHTML('beforeend', k === 'size' ? sizeRow() : colorRow()); $(`#${k}s .line-row:last-child input[name=${k}]`).focus(); dirty = true; }
    if (t('[data-drop]')) { t('.line-row').remove(); dirty = true; }
    if (t('[data-first]')) { const i = Number(fig.dataset.i); pics.splice(i - 1, 0, pics.splice(i, 1)[0]); dirty = true; drawPics(); }
    if (t('[data-off]')) { pics.splice(Number(fig.dataset.i), 1); dirty = true; drawPics(); }
    if (t('#delete') && confirm('Delete ' + p.name + '? It cannot be brought back. To only take it off the website, untick "Show on the website".'))
      busy(t('#delete'), async () => { await change('products?id=eq.' + p.id, { method: 'DELETE' }); products = products.filter(x => x.id !== p.id); await sweep(p.photos); done('Product deleted'); });
  };
  const done = m => { dirty = false; location.hash = '#products'; route(); toast(m); };
  /* removes uploaded photos that no product uses any more */
  async function sweep(files) {
    const gone = files.filter(f => f.startsWith(FOLDER()) && !products.some(x => x.photos.includes(f))).map(f => f.slice(FOLDER().length));
    if (gone.length) try { await ask('/storage/v1/object/photos', { method: 'DELETE', body: { prefixes: gone } }); } catch { /* an unused file does no harm */ }
  }
  form.onsubmit = e => {
    e.preventDefault();
    const num = f => f.value.trim() === '' ? NaN : Math.round(Number(f.value) * 100) / 100, list = s => $$(s + ' .line-row', page);
    const v = {
      name: F.name.value.trim(), description: F.description.value.trim(), search: F.search.value.trim(), type_id: Number(F.type_id.value), availability: F.availability.value, background: F.background.value,
      price: F.ask.checked ? null : num(F.price), engrave: F.can.checked ? num(F.engrave) : null,
      sizes: list('#sizes').map(r => [$('[name=size]', r).value.trim(), num($('[name=extra]', r)) || 0]).filter(r => r[0]),
      colors: list('#colors').map(r => [$('[name=color]', r).value.trim(), $('[name=code]', r).value]).filter(r => r[0]),
      materials: [...new Set(F.materials.value.split(',').map(x => x.trim()).filter(Boolean))], home: F.home.checked, featured: F.featured.checked, hidden: !F.visible.checked,
    };
    const twice = a => new Set(a.map(r => r[0].toLowerCase())).size < a.length;
    const wrong = !v.name ? ['name', 'Write a name.'] : v.price !== null && !(v.price > 0) ? ['price', 'Write a price, or tick "Ask for price".'] : v.engrave !== null && !(v.engrave >= 0) ? ['engrave', 'Write the extra price for a name. It can be 0.']
      : v.sizes.some(s => s[1] < 0) ? ['', 'The extra price of a size cannot be below 0.'] : twice(v.sizes) ? ['', 'Two sizes have the same text.'] : twice(v.colors) ? ['', 'Two colors have the same name.'] : !v.hidden && !pics.length ? ['', 'Add a photo, or untick "Show on the website".'] : null;
    if (wrong) { err(wrong[1]); if (wrong[0]) F[wrong[0]].focus(); return; }
    busy($('.save .b', form), async () => {
      let id = p.id;
      if (!old) { const base = v.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '') || 'product'; id = base; for (let n = 2; products.some(x => x.id === id); n++) id = base + '-' + n; }
      for (const x of pics) if (!x.f) {
        const name = `${id}-${crypto.randomUUID().slice(0, 8)}${x.cut ? '' : '-full'}.${x.end}`;
        await ask('/storage/v1/object/photos/' + name, { method: 'POST', body: x.blob, headers: { 'Content-Type': x.blob.type, 'cache-control': 'max-age=31536000' } }); x.f = FOLDER() + name;
      }
      v.photos = pics.map(x => x.f);
      const [row] = old ? await change('products?id=eq.' + id, { method: 'PATCH', body: v }) : await change('products', { method: 'POST', body: { ...v, id, position: Math.max(0, ...products.map(x => x.position)) + 1 } });
      if (old) Object.assign(old, row); else products.push(row);
      await sweep(p.photos); done('Saved. The website shows it within a minute.');
    });
  };
}

/* ---------- categories ---------- */
function categoriesPage(page) {
  const typeRow = (t = { id: '', name: '', text: '', background: '#bfe3ff' }) => `<div class="line-row type" data-id="${t.id}"><input type="color" name="bg" aria-label="Color on the home page" value="${esc(t.background)}"><label class="f"><input name="type" maxlength="60" placeholder="Name" aria-label="Group name" value="${esc(t.name)}"></label><label class="f"><input name="typetext" maxlength="80" placeholder="Short text" aria-label="Short text on the home page" value="${esc(t.text)}"></label><button type="button" class="sq" data-drop aria-label="Remove ${esc(t.name || 'this group')}">${icon('close')}</button></div>`;
  const sheet = (c = { id: '', name: '', text: '', soon: false, types: [] }) => `<form class="sheet" data-id="${c.id}" novalidate><div class="two"><label class="f">Category<input name="name" maxlength="60" value="${esc(c.name)}"></label><label class="f">Text on its page<input name="text" maxlength="300" value="${esc(c.text)}"></label></div>
    <div class="stack"><b>Groups inside it</b>${(c.types.length ? c.types : [undefined]).map(t => typeRow(t)).join('')}</div><button type="button" class="text" data-more style="align-self:flex-start">Add a group</button>
    <label class="tick"><input type="checkbox" name="soon"${c.soon ? ' checked' : ''}><span>Show "Coming soon" while it is empty<small>Without this, a category with no products stays off the website</small></span></label>
    <div class="head"><button class="b dark">Save</button><p class="err" role="alert"></p>${c.id ? '<button type="button" class="text red" data-delete>Delete category</button>' : ''}</div></form>`;
  page.innerHTML = `<div class="head"><h1>Categories</h1><button type="button" class="b dark" id="new">Add a category</button></div><p class="hint">Each category holds one or more groups. Products go into a group, and each group gets its own tile on the home page.</p>${categories.map(c => sheet(c)).join('')}`;
  page.oninput = () => { dirty = true; };
  page.onclick = e => {
    const t = s => e.target.closest(s), form = t('form'), c = form && categories.find(x => String(x.id) === form.dataset.id);
    if (t('#new') && !$('form[data-id=""]', page)) { $('.hint', page).insertAdjacentHTML('afterend', sheet()); $('form[data-id=""] [name=name]', page).focus(); }
    if (t('[data-more]')) { $('.stack', form).insertAdjacentHTML('beforeend', typeRow()); $('.line-row:last-child [name=type]', form).focus(); }
    if (t('[data-drop]')) {
      const row = t('.line-row'), n = products.filter(p => String(p.type_id) === row.dataset.id).length;
      if (n) toast(`${n} ${n === 1 ? 'product is' : 'products are'} in this group. Move ${n === 1 ? 'it' : 'them'} first.`, true); else { row.remove(); dirty = true; }
    }
    if (t('[data-delete]')) {
      const n = products.filter(p => c.types.some(x => x.id === p.type_id)).length;
      if (n) return toast(`${n} ${n === 1 ? 'product is' : 'products are'} still in this category. Move or delete ${n === 1 ? 'it' : 'them'} first.`, true);
      if (confirm('Delete the category ' + c.name + '?')) busy(t('[data-delete]'), async () => { await change('categories?id=eq.' + c.id, { method: 'DELETE' }); await load(); dirty = false; route(); toast('Category deleted'); });
    }
  };
  page.onsubmit = e => {
    e.preventDefault(); const form = e.target, F = form.elements, old = categories.find(x => String(x.id) === form.dataset.id), err = $('.err', form);
    const v = { name: F.name.value.trim(), text: F.text.value.trim(), soon: F.soon.checked };
    const rowsIn = $$('.line-row', form).map((r, i) => ({ id: r.dataset.id, name: $('[name=type]', r).value.trim(), text: $('[name=typetext]', r).value.trim(), background: $('[name=bg]', r).value, position: i + 1 })).filter(r => r.name || r.id);
    err.textContent = !v.name ? 'Write a name for the category.' : !rowsIn.length || rowsIn.some(r => !r.name) ? 'Each category needs at least one group, and each group needs a name.' : '';
    if (err.textContent) return;
    busy($('.b', form), async () => {
      try {
        const [c] = old ? await change('categories?id=eq.' + old.id, { method: 'PATCH', body: v }) : await change('categories', { method: 'POST', body: { ...v, position: Math.max(0, ...categories.map(x => x.position)) + 1 } });
        for (const t of old ? old.types : []) if (!rowsIn.some(r => r.id === String(t.id))) await change('types?id=eq.' + t.id, { method: 'DELETE' });
        for (const { id, ...r } of rowsIn) if (id) await change('types?id=eq.' + id, { method: 'PATCH', body: r }); else await change('types', { method: 'POST', body: { ...r, category_id: c.id } });
      } finally { await load(); }
      dirty = false; route(); toast('Saved. The website shows it within a minute.');
    });
  };
}

/* ---------- settings ---------- */
function settingsPage(page) {
  const field = (k, label, hint, type = 'text') => `<label class="f"><span>${label}</span><input name="${k}" type="${type}" maxlength="200" placeholder="${esc(hint)}" value="${esc(settings[k])}"></label>`;
  page.innerHTML = `<div class="head"><h1>Settings</h1></div><form id="shop" class="cols" novalidate><div class="sheet"><h2>Contact</h2>${field('whatsapp', 'WhatsApp number for orders, with country code', '96171123456', 'tel')}${field('instagram', 'Instagram name', 'form3d.lb')}${field('email', 'Email', 'hello@example.com', 'email')}${field('hours', 'Opening hours', 'Monday to Saturday, 9 to 6')}
    <label class="tick"><input type="checkbox" name="preview"${settings.preview ? ' checked' : ''}><span>Show the "prices are samples" bar<small>Untick it when all the prices are right</small></span></label></div>
    <div class="sheet"><h2>Orders and delivery</h2>${field('productionTime', 'Production time', '3 to 5 days')}${field('deliveryAreas', 'Delivery areas', 'All of Lebanon')}${field('deliveryCost', 'Delivery cost', '$4, free above $50')}${field('payment', 'How customers pay', 'Cash on delivery or Whish')}${field('returns', 'Damaged pieces and returns', 'We replace any piece that arrives damaged')}<p class="hint">Anything you leave empty shows as "confirmed on WhatsApp".</p></div>
    <div class="save" style="grid-column:1/-1"><button class="b dark">Save</button><p class="err" role="alert"></p></div></form>
    <form id="account" class="sheet" novalidate><h2>Your account</h2><p class="hint">Signed in as ${esc(session.email)}</p><div class="two"><label class="f">New password<input name="password" type="password" autocomplete="new-password" minlength="10"></label><label class="f">Write it again<input name="again" type="password" autocomplete="new-password"></label></div><p class="err" role="alert"></p><div class="head"><button class="b line">Change password</button><button type="button" class="text" id="out">Sign out</button></div></form>`;
  const shop = $('#shop'), account = $('#account');
  shop.oninput = () => { dirty = true; };
  shop.onsubmit = e => {
    e.preventDefault(); const v = { ...settings }; $$('input', shop).forEach(i => { v[i.name] = i.type === 'checkbox' ? i.checked : i.value.trim(); });
    v.whatsapp = v.whatsapp.replace(/\D/g, '').replace(/^00/, ''); v.instagram = v.instagram.replace(/^@/, '');
    const err = $('.err', shop); err.textContent = v.whatsapp.length < 10 || v.whatsapp.length > 15 || v.whatsapp.startsWith('0') ? 'Write the WhatsApp number with the country code, like 96171123456.' : '';
    if (err.textContent) { shop.elements.whatsapp.focus(); return; }
    busy($('.b', shop), async () => { await change('settings?id=eq.1', { method: 'PATCH', body: { data: v } }); settings = v; shop.elements.whatsapp.value = v.whatsapp; dirty = false; toast('Saved. The website shows it within a minute.'); });
  };
  account.onsubmit = e => {
    e.preventDefault(); const a = account.elements.password.value, err = $('.err', account);
    err.textContent = a.length < 10 ? 'Use at least 10 characters.' : a !== account.elements.again.value ? 'The two passwords are not the same.' : ''; if (err.textContent) return;
    busy($('.b', account), async () => { await ask('/auth/v1/user', { method: 'PUT', body: { password: a } }); account.reset(); toast('Password changed'); });
  };
  $('#out').onclick = signOut;
}

/* ---------- start ---------- */
if (!DATABASE.url || !DATABASE.key) app.innerHTML = '<div class="page"><div class="none"><h1>Dashboard</h1><p>The database is not connected yet.</p></div></div>';
else if (!session) signIn();
else enter().catch(e => { if (e.status === 401) { keep(null); signIn(); } else if (!session) signIn(e.message); else app.innerHTML = `<div class="page"><div class="none"><h1>Dashboard</h1><p>${esc(e.message)}</p><p><a class="b dark" href="admin.html">Try again</a></p></div></div>`; });

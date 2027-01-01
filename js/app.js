/* Shared by every page: icons, cart, favorites, WhatsApp, header and footer, page transitions. */
'use strict';
const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z';
const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>',
  heart: '<path d="M12 20.5S3.5 15.6 3.5 9.4A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 8.5 2.8c0 6.2-8.5 11.1-8.5 11.1z"/>',
  cart: '<path d="M2.5 4h3l2.4 11.5h10.6L21 7.5H6.4"/><circle cx="9" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  cube: '<path d="M12 3 20 7.5v9L12 21l-8-4.500v-9zM4 7.5l8 4.500 8-4.500M12 12v9"/>',
  arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M5 12.500 10 17.500 19.500 7"/>',
  gear: '<circle cx="12" cy="12" r="3.500"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200"/>',
  truck: '<path d="M2.500 6h11v10h-11zM13.500 10h4.500l3.500 3.500V16h-8z"/><circle cx="7" cy="18" r="1.800"/><circle cx="17.500" cy="18" r="1.800"/>',
  copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  sliders: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="M7 4.500l12 7.500-12 7.500z" fill="currentColor"/>',
};

/* ---------- small helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon = (n, s = 22) => n === 'wa'
  ? `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor"><path d="${WA_PATH}"/></svg>`
  : `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;
/* photos added in the dashboard have a full address; a name ending in -full is a whole photo, not a cut-out */
const img = f => /^https?:/.test(f) ? f : 'images/' + f;
const whole = f => /-full\.\w+$/.test(f);
/* a product whose price is not decided yet cannot go in the cart: the customer asks on WhatsApp instead */
const priced = p => typeof p.price === 'number';
/* a discount is a percentage set in the dashboard; it is taken off the piece, in whole cents, like the database does */
const cut = (p, n) => p.discount ? Math.round(Math.round(n * 100) * (100 - p.discount) / 100) / 100 : n;
const nowPrice = p => cut(p, p.price);
const was = (p, n) => p.discount ? `<s><span class="sr">Before: </span>${money(n)}</s> ` : '';
const askText = p => `Hello Form3D, how much is the ${p.name}?`;
const shown = c => c.soon || PRODUCTS.some(p => p.category === c.name);
const byId = id => PRODUCTS.find(p => p.id === id);
const goodName = v => v.trim().length > 1;
/* restart a CSS animation class */
function play(el, name) { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); }

/* ---------- saved on this device: cart and favorites ---------- */
const memory = {};
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('form3d.' + k)); return v ?? d; } catch { return memory[k] ?? d; } },
  set(k, v) { memory[k] = v; try { localStorage.setItem('form3d.' + k, JSON.stringify(v)); } catch { /* private mode: keep for this page only */ } },
};
const MAX = 99;
const clampQty = n => Math.min(MAX, Math.max(1, Math.round(Number(n)) || 1));
/* Prices always come from products.js, never from what was saved earlier. */
function unitPrice(p, o) {
  const s = p.sizes.find(x => x[0] === o.size) || p.sizes[0];
  return cut(p, p.price + (s ? s[1] : 0)) + (o.engrave && p.engrave ? p.engrave : 0);
}
const defaults = p => ({ size: p.sizes[0]?.[0] || '', color: p.colors[0]?.[0] || '', material: p.materials[0] || '', engrave: '' });
const lineKey = l => [l.id, l.size, l.color, l.material, l.engrave].join('|');
const cart = {
  lines() {
    const raw = store.get('cart', []);
    return (Array.isArray(raw) ? raw : []).filter(l => l && byId(l.id) && priced(byId(l.id))).map(l => {
      const p = byId(l.id), d = defaults(p);
      return {
        id: l.id, qty: clampQty(l.qty),
        size: p.sizes.some(s => s[0] === l.size) ? l.size : d.size,
        color: p.colors.some(c => c[0] === l.color) ? l.color : d.color,
        material: p.materials.includes(l.material) ? l.material : d.material,
        engrave: p.engrave ? String(l.engrave || '').slice(0, 24) : '',
      };
    });
  },
  save(lines) { store.set('cart', lines); showCount(); },
  add(id, o, qty = 1) {
    const l = { id, ...o, qty: clampQty(qty) }, all = this.lines(), same = all.find(x => lineKey(x) === lineKey(l));
    if (same) same.qty = clampQty(same.qty + l.qty); else all.push(l);
    this.save(all);
  },
  count() { return this.lines().reduce((n, l) => n + l.qty, 0); },
  total() { return this.lines().reduce((n, l) => n + unitPrice(byId(l.id), l) * l.qty, 0); },
};
const favs = {
  all() { const f = store.get('favorites', []); return (Array.isArray(f) ? f : []).filter(byId); },
  has(id) { return this.all().includes(id); },
  toggle(id) { const f = this.all(); store.set('favorites', f.includes(id) ? f.filter(x => x !== id) : [...f, id]); },
};

/* ---------- WhatsApp ---------- */
function waLink(text) {
  const n = SETTINGS.whatsapp.replace(/\D/g, '');
  return 'https://wa.me/' + n + '?text=' + encodeURIComponent(text);
}
const hello = 'Hello Form3D, I have a question.';

/* ---------- header, menu, footer ---------- */
const here = document.body.dataset.page;
const logo = (a, b, w) => `<svg aria-hidden="true" viewBox="250 94 324 374" width="38" height="44"><g fill="${a}"><path fill-rule="evenodd" d="M254 182 412 96 553 174 403 254V127L274 193zM421 128V222L512 174z"/><path d="M253 207 385 280 366 291 274 240V360L392 294V317L290 375 391 433V456L253 380z"/><path d="M500 328 550 357V368L537 375 480 340z"/></g><path fill="${b}" d="M571 185V380L449 445V328L523 292V314L470 342V408L550 365V221L431 283V453L411 465V268z"/></svg><span class="word" style="color:${w}">Form<span style="color:${b}">3D</span></span>`;
const LINKS = [['shop', 'Shop'], ['create', 'Create your own'], ['contact', 'Delivery and contact']];
const navLinks = extra => LINKS.concat(extra || []).map(([p, t]) => `<a href="${p}.html"${p === here ? ' aria-current="page"' : ''}>${t}</a>`).join('');

$('#header').innerHTML = `
  <a class="logo" href="index.html" aria-label="Form3D home">${logo('#1f3a5f', '#0b6a64', '#10233d')}</a>
  <nav class="nav wide" aria-label="Main">${navLinks()}</nav>
  <div class="icons">
    <a class="ib wide" href="shop.html#search" aria-label="Search">${icon('search')}</a>
    <a class="ib wide" href="favorites.html" aria-label="Favorites">${icon('heart')}</a>
    <a class="ib" href="cart.html" id="cart-icon">${icon('cart')}<span class="count" id="count"></span></a>
    <button class="ib small" type="button" id="menu-button" aria-expanded="false" aria-controls="menu" aria-label="Menu">${icon('menu')}</button>
  </div>`;
const menu = document.createElement('nav');
menu.id = 'menu'; menu.setAttribute('aria-label', 'Menu');
menu.innerHTML = navLinks([['favorites', 'Favorites'], ['cart', 'Cart']]);
menu.inert = true;
$('#header').after(menu);
function setMenu(open) {
  document.body.classList.toggle('menu-open', open); menu.inert = !open;
  $('#menu-button').setAttribute('aria-expanded', open); $('#menu-button').setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  $('#menu-button').innerHTML = icon(open ? 'close' : 'menu');
}
$('#menu-button').onclick = () => setMenu(!document.body.classList.contains('menu-open'));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); $('#menu-button').focus(); } });
matchMedia('(min-width:821px)').addEventListener('change', () => setMenu(false));

const shopLinks = CATEGORIES.filter(shown).map(c => `<a href="shop.html#${slug(c.name)}">${esc(c.name)}</a>`).join('');
$('#footer').innerHTML = `
  <div><div class="logo">${logo('#fff', '#40e0d0', '#fff')}</div><p>Imagine, Design, Create.</p></div>
  <nav aria-label="Shop"><h2>Shop</h2><a href="shop.html">All products</a>${shopLinks}</nav>
  <nav aria-label="Help"><h2>Help</h2><a href="create.html">Create your own</a><a href="contact.html">Delivery and contact</a></nav>
  <nav aria-label="Your order"><h2>Your order</h2><a href="favorites.html">Favorites</a><a href="cart.html">Cart</a></nav>`;
document.body.insertAdjacentHTML('beforeend', `
  <a class="wa-float" href="${esc(waLink(hello))}" target="_blank" rel="noopener" aria-label="Chat with Form3D on WhatsApp">${icon('wa', 30)}</a>
  <div class="sr" role="status" id="say"></div>`);
if (SETTINGS.news) $('#header').insertAdjacentHTML('beforebegin', `<p class="preview news">${esc(SETTINGS.news)}</p>`);
if (SETTINGS.preview) $('#header').insertAdjacentHTML('beforebegin', '<p class="preview">Preview: prices and product details are samples.</p>');
$$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa || hello); a.target = '_blank'; a.rel = 'noopener'; });
$$('[data-icon]').forEach(e => { e.innerHTML = icon(e.dataset.icon, e.dataset.size || 22) + e.innerHTML; });

function say(t) { $('#say').textContent = ''; setTimeout(() => { $('#say').textContent = t; }, 60); }
function showCount(bump) {
  const n = cart.count(); $('#count').textContent = n; $('#count').hidden = !n;
  $('#cart-icon').setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items'));
  if (bump) play($('#count'), 'bump');
}
showCount();
addEventListener('storage', () => { showCount(); document.dispatchEvent(new Event('form3d:changed')); });

/* ---------- product cards ---------- */
function card(p, i) {
  const o = favs.has(p.id);
  return `<article data-id="${p.id}">
    <a class="photo${whole(p.photos[0]) ? ' whole' : ''}" href="product.html#${p.id}" tabindex="-1" aria-hidden="true"><i style="background:${p.background}"></i><img src="${img(p.photos[0])}" alt="" loading="${i < 4 ? 'eager' : 'lazy'}"></a>
    ${priced(p) && p.discount ? `<span class="off">-${p.discount}%</span>` : ''}<button class="like" type="button" aria-pressed="${o}" aria-label="Favorite: ${esc(p.name)}">${icon('heart', 21)}</button>
    <p class="kind">${esc(p.type)}</p>
    <h3><a href="product.html#${p.id}">${esc(p.name)}</a></h3>
    <p class="meta">${esc([p.availability, p.colors.length > 1 ? p.colors.length + ' colors' : '', p.sizes.length > 1 ? p.sizes.length + ' sizes' : ''].filter(Boolean).join(', '))}</p>
    <div class="buy">${priced(p) ? `<strong>${p.sizes.length > 1 ? '<small>from</small> ' : ''}${was(p, p.price)}${money(nowPrice(p))}</strong><button class="add" type="button" aria-label="Add ${esc(p.name)} to cart" title="Add to cart">${icon('cart', 21)}</button>`
      : `<strong class="ask">Ask for price</strong><a class="add" href="${esc(waLink(askText(p)))}" target="_blank" rel="noopener" aria-label="Ask for the price of ${esc(p.name)} on WhatsApp" title="Ask on WhatsApp">${icon('wa', 21)}</a>`}</div>
    <a class="view" href="product.html#${p.id}" aria-label="View ${esc(p.name)}">View product</a>
  </article>`;
}
/* one listener for every heart and "Add to cart" on the page */
document.addEventListener('click', e => {
  const box = e.target.closest('article[data-id]'); if (!box) return;
  const p = byId(box.dataset.id);
  const like = e.target.closest('.like'), add = e.target.closest('button.add');
  if (like) {
    favs.toggle(p.id); const on = favs.has(p.id);
    like.setAttribute('aria-pressed', on); if (on) play(like, 'pop');
    say(p.name + (on ? ' saved to favorites' : ' removed from favorites'));
    document.dispatchEvent(new Event('form3d:favorites'));
  }
  if (add) addToCart(add, $('.photo img', box), p, defaults(p), 1);
});
function addToCart(button, picture, p, options, qty) {
  cart.add(p.id, options, qty);
  say(p.name + ' added to cart');
  const label = button.dataset.label || (button.dataset.label = button.innerHTML);
  const done = () => { showCount(true); button.innerHTML = button.matches('.add') ? icon('check', 21) : 'Added'; button.classList.add('done'); clearTimeout(button.t); button.t = setTimeout(() => { button.innerHTML = label; button.classList.remove('done'); }, 1600); };
  if (calm || !picture) return done();
  const a = picture.getBoundingClientRect(), b = $('#cart-icon').getBoundingClientRect(), f = document.createElement('img');
  f.src = picture.src; f.alt = ''; f.className = 'fly';
  f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
  document.body.append(f);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  f.animate([
    { transform: 'none' },
    { transform: `translate(${dx * .35}px,${dy * .35 - 60}px) scale(.6) rotate(-12deg)`, offset: .45 },
    { transform: `translate(${dx}px,${dy}px) scale(.06) rotate(18deg)` },
  ], { duration: 720, easing: 'cubic-bezier(.45,0,.4,1)' }).onfinish = () => { f.remove(); done(); };
}

/* ---------- printing a product: nozzle builds it from the bottom up ---------- */
function printer(box) {
  box.innerHTML = '<img class="old" alt="" hidden><div class="ob"><img class="new" alt=""><i class="nozzle" aria-hidden="true"><b></b></i></div>';
  const old = $('.old', box), now = $('.new', box), ob = $('.ob', box), noz = $('.nozzle', box);
  return (src, alt) => {
    if (now.getAttribute('src')) { old.src = now.src; old.hidden = false; play(old, 'leave'); }
    now.src = src; now.alt = alt; box.classList.toggle('whole', whole(src));
    if (!calm) { play(now, 'print'); play(noz, 'run'); play(ob, 'land'); }
  };
}

/* ---------- color strips between pages ---------- */
const STRIPS = [...PRODUCTS.filter(p => p.home), ...PRODUCTS.filter(p => !p.home)].slice(0, 5);
let moving = false;
function strips() {
  const w = document.createElement('div'); w.className = 'strips'; w.setAttribute('aria-hidden', 'true');
  w.innerHTML = STRIPS.map(p => `<i style="background:${p.background}"><img src="${img(p.photos[0])}" alt=""></i>`).join('');
  document.body.append(w); return w;
}
function slide(w, from, to, ease) {
  return Promise.all([...w.children].map((s, j) => s.animate([{ transform: `translateY(${from})` }, { transform: `translateY(${to})` }], { duration: 420, delay: j * 45, easing: ease, fill: 'both' }).finished));
}
function flag(v) { try { if (v) sessionStorage.setItem('form3d.strips', '1'); else sessionStorage.removeItem('form3d.strips'); } catch { /* no transition then */ } }
async function leave(url) {
  moving = true; const w = strips();
  await slide(w, '101%', '0%', 'cubic-bezier(.6,0,.2,1)');
  if (url.pathname === location.pathname) {
    if (location.hash !== url.hash) location.hash = url.hash;
    scrollTo({ top: 0, behavior: 'instant' });
    await new Promise(r => setTimeout(r, 60));
    await slide(w, '0%', '-101%', 'cubic-bezier(.7,0,.3,1)'); w.remove(); moving = false;
  } else { flag(1); location.href = url.href; setTimeout(() => { w.remove(); moving = false; }, 6000); }
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || calm || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
  const url = new URL(a.getAttribute('href'), location.href);
  if (!/\.html$/.test(url.pathname) || url.origin !== location.origin || (url.pathname === location.pathname && url.hash === location.hash)) return;
  e.preventDefault(); if (moving) return; setMenu(false); leave(url);
});
if (document.documentElement.classList.contains('covered')) {
  flag(0);
  const w = strips(); document.documentElement.classList.remove('covered');
  if (calm) w.remove(); else slide(w, '0%', '-101%', 'cubic-bezier(.7,0,.3,1)').then(() => w.remove());
}
/* coming back with the browser's back button */
addEventListener('pageshow', e => { if (e.persisted) { $$('.strips').forEach(w => w.remove()); moving = false; showCount(); document.dispatchEvent(new Event('form3d:changed')); } });

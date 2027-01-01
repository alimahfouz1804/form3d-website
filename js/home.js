/* Home page: the slideshow at the top, categories, featured pieces and shortcuts. */
'use strict';
{
  const chosen = PRODUCTS.filter(p => p.home), list = chosen.length ? chosen : PRODUCTS.slice(0, 5), top = $('.top'), show = printer($('#big'));
  let cur = 0, auto = !calm, clock = 0;
  $('#pick').insertAdjacentHTML('afterbegin', list.map(p => `<button type="button" class="dot" aria-label="${esc(p.name)}" style="background:${p.background}"><img src="${img(p.photos[0])}" alt=""></button>`).join(''));
  const dots = $$('.dot');

  function open(i, first) {
    const p = list[i], wash = $('.wash');
    if (!first && !calm) { top.style.background = list[cur].background; wash.style.background = p.background; wash.style.left = dots[i].offsetLeft + dots[i].offsetWidth / 2 + $('#pick').offsetLeft + 'px'; play(wash, 'spread'); }
    else top.style.background = p.background;
    cur = i; show(img(p.photos[0]), p.name);
    $('#card-name').textContent = p.name; $('#card-name').href = 'product.html#' + p.id;
    $('#card-size').textContent = p.sizes.length ? p.sizes[0][0] : p.type; $('#card-price').innerHTML = priced(p) ? was(p, p.price) + money(nowPrice(p)) : 'Ask for price';
    $('#card-price').classList.toggle('ask', !priced(p)); $('#card-add').textContent = priced(p) ? 'Add to cart' : 'View product'; delete $('#card-add').dataset.label;
    play($('.card'), 'in');
    dots.forEach((d, j) => d.setAttribute('aria-pressed', j === i));
  }
  function setAuto(on) {
    auto = on; clearInterval(clock);
    if (on) clock = setInterval(() => { if (!document.hidden && !moving && scrollY < innerHeight * .7) open((cur + 1) % list.length); }, 5600);
    $('#auto').innerHTML = icon(on ? 'pause' : 'play', 20); $('#auto').setAttribute('aria-label', on ? 'Pause the slideshow' : 'Play the slideshow');
  }
  dots.forEach((d, i) => { d.onclick = () => { setAuto(false); if (i !== cur) open(i); }; });
  $('#auto').onclick = () => setAuto(!auto);
  $('#card-add').onclick = e => { setAuto(false); if (!priced(list[cur])) { $('#card-name').click(); return; } addToCart(e.currentTarget, $('#big .new'), list[cur], defaults(list[cur]), 1); };
  open(0, true); setAuto(auto);

  /* the big product tilts towards the mouse */
  if (!calm) {
    const hero = $('.hero'), big = $('#big');
    hero.onpointermove = e => { if (e.pointerType === 'touch') return; const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; big.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`; };
    hero.onpointerleave = () => { big.style.transform = ''; };
  }

  /* one tile for each type that has products, "Coming soon" tiles, and the gifts; six fit in the row */
  const tile = (name, text, link, bg, picture, night) => `<a href="shop.html#${link}"${night ? ' class="night"' : ''} style="background:${bg}"><img src="${esc(img(picture))}" alt="" loading="lazy"><span><b>${esc(name)}</b><small>${esc(text)}</small></span></a>`;
  const deep = c => [1, 3, 5].reduce((n, i) => n + parseInt(c.slice(i, i + 2), 16) * [.3, .59, .11][(i - 1) / 2], 0) < 110;   // dark background: white text
  const used = [], tiles = CATEGORIES.flatMap(c => {
    const types = c.types.filter(t => PRODUCTS.some(p => p.type === t));
    if (!types.length) return c.soon ? [tile(c.name, 'Coming soon', slug(c.name), '#1f3a5f', /ramadan/i.test(c.name) ? 'ramadan.svg' : 'icon.svg', true)] : [];
    return types.map(t => { const p = PRODUCTS.find(x => x.type === t), [text, bg, own] = TYPE_TILES[t] || ['', p.background]; used.push(p); return tile(t, text, slug(t), bg, own || p.photos[0], deep(bg)); });
  });
  const named = PRODUCTS.filter(p => p.engrave), gift = named.find(p => !used.includes(p)) || named[0];
  $('#tiles').innerHTML = tiles.slice(0, gift ? 5 : 6).join('') + (gift ? tile('Personalized Gifts', 'Add a name to the piece', 'personalized-gifts', '#bfe3ff', (SETTINGS.home && SETTINGS.home.gift) || gift.photos[0]) : '');

  /* workshop photos and the three figurines, when they were changed in the dashboard */
  const mine = SETTINGS.home || {};
  if (mine.workshop && mine.workshop.length) {
    $('.show>div').innerHTML = mine.workshop.map(x => `<figure style="--w:${Number(x.ratio) || 1}"><img src="${esc(img(x.photo))}" alt="${esc(x.text)}" loading="lazy"><figcaption>${esc(x.text)}</figcaption></figure>`).join('');
    $('.show>div').style.setProperty('--sum', mine.workshop.reduce((n, x) => n + (Number(x.ratio) || 1), 0));
  }
  if (mine.shelf) $$('.shelf img').forEach((e, i) => { if (mine.shelf[i]) e.src = img(mine.shelf[i]); });
  const featured = PRODUCTS.filter(p => p.featured);
  $('#featured').innerHTML = (featured.length >= 4 ? featured : PRODUCTS).slice(0, 4).map(card).join('');
  const ways = [
    ...CATEGORIES.filter(c => !c.soon || PRODUCTS.some(p => p.category === c.name)).map(c => [c.name, slug(c.name), p => p.category === c.name]),
    ['On sale', 'option=sale', p => priced(p) && p.discount],
    ['Gifts under $15', 'price=under-15', p => priced(p) && nowPrice(p) < 15],
    ['Choose your color', 'option=color', p => p.colors.length > 1],
    ['Newest arrivals', 'sort=new'],
  ];
  $('#ways').innerHTML = ways.map(([name, link, test]) => [name, link, test && PRODUCTS.filter(test).length]).filter(w => w[2] !== 0)
    .map(([name, link, n]) => `<li><a href="shop.html#${link}"><span>${esc(name)}${n ? ` <small>${n}<span class="sr"> products</span></small>` : ''}</span>${icon('arrow', 24)}</a></li>`).join('');
}

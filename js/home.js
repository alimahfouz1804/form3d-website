/* Home page: the slideshow at the top, categories, featured pieces and shortcuts. */
'use strict';
{
  const list = PRODUCTS.filter(p => p.home), top = $('.top'), show = printer($('#big'));
  let cur = 0, auto = !calm, clock = 0;
  $('#pick').insertAdjacentHTML('afterbegin', list.map(p => `<button type="button" class="dot" aria-label="${esc(p.name)}" style="background:${p.background}"><img src="${img(p.photos[0])}" alt=""></button>`).join(''));
  const dots = $$('.dot');

  function open(i, first) {
    const p = list[i], wash = $('.wash');
    if (!first && !calm) { top.style.background = list[cur].background; wash.style.background = p.background; wash.style.left = dots[i].offsetLeft + dots[i].offsetWidth / 2 + $('#pick').offsetLeft + 'px'; play(wash, 'spread'); }
    else top.style.background = p.background;
    cur = i; show(img(p.photos[0]), p.name);
    $('#card-name').textContent = p.name; $('#card-name').href = 'product.html#' + p.id;
    $('#card-size').textContent = p.sizes.length ? p.sizes[0][0] : p.type; $('#card-price').textContent = priced(p) ? money(p.price) : 'Ask for price';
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

  /* [title, short text, link, background, product shown, which products it holds]. A tile with no products is left out,
     unless it has a picture of its own at the end: then it says "Coming soon". */
  const of = t => p => p.type === t;
  const tiles = [
    ['Religious Figurines', 'Saints and devotional pieces', 'religious-figurines', '#ffd866', 'saint-therese', of('Religious Figurines')],
    ['Wall Art & Reliefs', 'Detailed scenes for the home', 'wall-art-reliefs', '#40e0d0', 'holy-family', of('Wall Art & Reliefs')],
    ['Ramadan Collection', 'Decorations for the holy month', 'ramadan-collection', '#1f3a5f', '', p => p.category === 'Ramadan Collection', 'ramadan.svg'],
    ['Home Accents', 'Statement pieces', 'home-accents', '#cfc3fa', 'pouring-coffee-cup', of('Home Accents')],
    ['Character Figurines', 'For desks and shelves', 'character-figurines', '#ffb3a5', 'astronaut-figurine', of('Character Figurines')],
    ['Personalized Gifts', 'Add a name to the piece', 'personalized-gifts', '#bfe3ff', 'heart-of-mary', p => p.engrave],
  ];
  $('#tiles').innerHTML = tiles.map(([name, text, link, bg, best, test, picture]) => {
    const all = PRODUCTS.filter(test), p = all.find(x => x.id === best) || all[0];
    return p || picture ? `<a href="shop.html#${link}"${p ? '' : ' class="night"'} style="background:${bg}"><img src="${img(p ? p.photos[0] : picture)}" alt="" loading="lazy"><span><b>${esc(name)}</b><small>${esc(p ? text : 'Coming soon')}</small></span></a>` : '';
  }).join('');
  const featured = PRODUCTS.filter(p => p.featured);
  $('#featured').innerHTML = (featured.length >= 4 ? featured : PRODUCTS).slice(0, 4).map(card).join('');
  const ways = [
    ...CATEGORIES.filter(c => !c.soon || PRODUCTS.some(p => p.category === c.name)).map(c => [c.name, slug(c.name), p => p.category === c.name]),
    ['Gifts under $15', 'price=under-15', p => priced(p) && p.price < 15],
    ['Choose your color', 'option=color', p => p.colors.length > 1],
    ['Newest arrivals', 'sort=new'],
  ];
  $('#ways').innerHTML = ways.map(([name, link, test]) => [name, link, test && PRODUCTS.filter(test).length]).filter(w => w[2] !== 0)
    .map(([name, link, n]) => `<li><a href="shop.html#${link}"><span>${esc(name)}${n ? ` <small>${n}<span class="sr"> products</span></small>` : ''}</span>${icon('arrow', 24)}</a></li>`).join('');
}

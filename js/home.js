/* Home page: the slideshow at the top, new products, colors and categories. */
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
    $('#card-size').textContent = p.sizes[0][0]; $('#card-price').textContent = money(p.price);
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
  $('#card-add').onclick = e => { setAuto(false); addToCart(e.currentTarget, $('#big .new'), list[cur], defaults(list[cur]), 1); };
  open(0, true); setAuto(auto);

  /* the big product tilts towards the mouse */
  if (!calm) {
    const hero = $('.hero'), big = $('#big');
    hero.onpointermove = e => { if (e.pointerType === 'touch') return; const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; big.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`; };
    hero.onpointerleave = () => { big.style.transform = ''; };
  }

  const tiles = [['White', '#40e0d0', 'holy-family'], ['Green', '#ffd866', 'saint-therese'], ['Coral', '#bfe3ff', 'heart-of-mary'], ['Red', '#cfc3fa', 'snowman-red-scarf'], ['Brown', '#ffb3a5', 'gingerbread-friend']];
  $('#colors').innerHTML = tiles.map(([n, bg, best]) => {
    const same = PRODUCTS.filter(p => p.shade === n), p = same.find(x => x.id === best) || same[0];
    return p ? `<a href="shop.html#color-${slug(n)}" style="background:${bg}"><img src="${img(p.photos[0])}" alt="" loading="lazy"><span>${n}</span></a>` : '';
  }).join('');
  const featured = ['saint-therese', 'little-train', 'last-supper', 'gingerbread-house'].map(byId).filter(Boolean);
  $('#featured').innerHTML = (featured.length === 4 ? featured : PRODUCTS.slice(0, 4)).map(card).join('');
  $('#categories').innerHTML = CATEGORIES.map(c => `<li><a href="shop.html#${slug(c)}">${esc(c)}${icon('arrow', 24)}</a></li>`).join('');
}

/* Favorites page. */
'use strict';
{
  const draw = () => {
    const l = favs.all().map(byId);
    $('#grid').innerHTML = l.map(card).join(''); $('#empty').hidden = l.length > 0; $('#all').hidden = !l.some(priced);
    $('#found').textContent = l.length ? l.length + (l.length === 1 ? ' product' : ' products') + ' saved on this device. No account needed.' : 'Saved products stay on this device. No account needed.';
  };
  $('#all').onclick = () => { favs.all().filter(id => priced(byId(id))).forEach(id => cart.add(id, defaults(byId(id)))); showCount(true); say('All favorites added to cart'); $('#all').textContent = 'Added'; setTimeout(() => { $('#all').textContent = 'Add all to cart'; }, 1600); };
  document.addEventListener('form3d:favorites', draw); document.addEventListener('form3d:changed', draw); draw();
}

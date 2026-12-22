/* Delivery and contact page: fills in what is written in config.js. */
'use strict';
{
  const S = SETTINGS, put = (id, t) => { $('#' + id).textContent = t; };
  put('production', S.productionTime ? 'We print each piece after you order. It usually takes ' + S.productionTime + '.' : 'We print each piece after you order. We tell you how long it takes on WhatsApp before we start.');
  put('delivery', S.deliveryAreas ? 'We deliver to: ' + S.deliveryAreas + '. ' + (S.deliveryCost ? 'Cost: ' + S.deliveryCost + '.' : 'We confirm the cost on WhatsApp.') : 'Send us your area on WhatsApp and we confirm the cost and the day with you.' + (S.deliveryCost ? ' Cost: ' + S.deliveryCost + '.' : ''));
  put('payment', S.payment ? S.payment + '. Prices are in US dollars.' : 'Prices are in US dollars. We agree on how you pay when we confirm your order.');
  put('returns', S.returns || 'Message us on WhatsApp with a photo and we will sort it out with you.');
  const rows = [];
  if (S.whatsapp) rows.push(['WhatsApp', '+' + S.whatsapp.replace(/\D/g, ''), waLink(hello)]);
  if (S.email) rows.push(['Email', S.email, 'mailto:' + S.email]);
  if (S.instagram) rows.push(['Instagram', '@' + S.instagram.replace(/^@/, ''), 'https://instagram.com/' + encodeURIComponent(S.instagram.replace(/^@/, ''))]);
  if (S.hours) rows.push(['Hours', S.hours]);
  $('#details').innerHTML = rows.map(([a, b, l]) => `<dt>${a}</dt><dd>${l ? `<a href="${esc(l)}" target="_blank" rel="noopener">${esc(b)}</a>` : esc(b)}</dd>`).join('');
  const form = $('#ask'), send = $('#ask-send');
  const fill = () => { send.href = waLink('Hello Form3D, this is ' + (form.elements.name.value.trim() || '...') + '.\n\n' + form.elements.question.value.trim()); };
  const check = (n, ok, m) => { const f = form.elements[n], good = ok(f.value); $('#' + n + '-error').textContent = good ? '' : m; f.setAttribute('aria-invalid', !good); return good; };
  const all = () => [check('name', goodName, 'Please write your name.'), check('question', v => v.trim().length > 4, 'Please write your question.')];
  form.oninput = e => { fill(); if (e.target.getAttribute('aria-invalid') === 'true') all(); };
  form.onsubmit = e => e.preventDefault();
  send.target = '_blank'; send.rel = 'noopener'; fill();
  send.onclick = e => { const r = all(); if (r.includes(false)) { e.preventDefault(); form.elements[r[0] ? 'question' : 'name'].focus(); } };
}

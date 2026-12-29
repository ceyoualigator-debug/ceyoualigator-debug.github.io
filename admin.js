// The owner's page. The lock is on the server: admin_overview (supabase/admin.sql) only answers the owner's account.
import { T, COURSES } from './text.js?v=98';
import { METHODS } from './pay.js?v=98';
import * as auth from './auth.js?v=98';

const $ = id => document.getElementById(id);
const COURSE = { 'fil-en-pride': 'English from Filipino, Pride and Prejudice', 'zh-hi-eyre': 'Hindi from Chinese, Jane Eyre (book 2)', 'zh-fr-eyre': 'French from Chinese, Jane Eyre (book 2)', 'en-fr-eyre': 'French from English, Jane Eyre (book 2)', 'zh-th-eyre': 'Thai from Chinese, Jane Eyre (book 2)', 'zh-ru-eyre': 'Russian from Chinese, Jane Eyre (book 2)', 'zh-it-eyre': 'Italian from Chinese, Jane Eyre (book 2)', 'zh-pt-eyre': 'Portuguese from Chinese, Jane Eyre (book 2)', 'fa-sv-eyre': 'Swedish from Farsi, Jane Eyre (book 2)', 'zh-ar-eyre': 'Arabic from Chinese, Jane Eyre (book 2)', 'zh-id-eyre': 'Indonesian from Chinese, Jane Eyre (book 2)', 'zh-de-eyre': 'German from Chinese, Jane Eyre (book 2)', 'en-de-eyre': 'German from English, Jane Eyre (book 2)', 'zh-sv-eyre': 'Swedish from Chinese, Jane Eyre (book 2)', 'sv-zh-eyre': 'Chinese from Swedish, Jane Eyre (book 2)', 'sw-zh-eyre': 'Chinese from Swahili, Jane Eyre (book 2)', 'it-zh-eyre': 'Chinese from Italian, Jane Eyre (book 2)', 'zh-es-eyre': 'Spanish from Chinese, Jane Eyre (book 2)', 'en-es-eyre': 'Spanish from English, Jane Eyre (book 2)', 'zh-ko-eyre': 'Korean from Chinese, Jane Eyre (book 2)', 'zh-vi-eyre': 'Vietnamese from Chinese, Jane Eyre (book 2)', 'en-zh-eyre': 'Chinese from English, Jane Eyre (book 2)', 'zh-sw-eyre': 'Swahili from Chinese, Jane Eyre (book 2)', 'en-sw-eyre': 'Swahili from English, Jane Eyre (book 2)', 'en-ja-eyre': 'Japanese from English, Jane Eyre (book 2)', 'es-en-eyre': 'English from Spanish, Jane Eyre', 'fr-en-eyre': 'English from French, Jane Eyre', 'sw-en-eyre': 'English from Swahili, Jane Eyre', 'de-en-eyre': 'English from German, Jane Eyre', 'zh-ja-eyre': 'Japanese from Chinese, Jane Eyre (book 2)', 'ja-en-eyre': 'English from Japanese, Jane Eyre', 'ja-eyre': 'Japanese from Swedish, Jane Eyre (book 2)', 'en-eyre': 'English from Chinese, Jane Eyre', 'sw-zh-pride': 'Chinese from Swahili, Pride and Prejudice', 'it-zh-pride': 'Chinese from Italian, Pride and Prejudice', 'sv-zh-pride': 'Chinese from Swedish, Pride and Prejudice', 'en-zh-pride': 'Chinese from English, Pride and Prejudice', 'es-en-pride': 'English from Spanish, Pride and Prejudice', 'en-fr-pride': 'French from English, Pride and Prejudice', 'sw-en-pride': 'English from Swahili, Pride and Prejudice', 'de-en-pride': 'English from German, Pride and Prejudice', 'en-es-pride': 'Spanish from English, Pride and Prejudice', 'en-de-pride': 'German from English, Pride and Prejudice', 'fr-en-pride': 'English from French, Pride and Prejudice', 'fa-sv-pride': 'Swedish from Farsi, Pride and Prejudice', 'en-sw-pride': 'Swahili from English, Pride and Prejudice', 'en-ja-pride': 'Japanese from English, Pride and Prejudice', 'ja-en-pride': 'English from Japanese, Pride and Prejudice', 'zh-th-pride': 'Thai from Chinese, Pride and Prejudice', 'zh-vi-pride': 'Vietnamese from Chinese, Pride and Prejudice', 'zh-sw-pride': 'Swahili from Chinese, Pride and Prejudice', 'zh-sv-pride': 'Swedish from Chinese, Pride and Prejudice', 'zh-ru-pride': 'Russian from Chinese, Pride and Prejudice', 'zh-pt-pride': 'Portuguese from Chinese, Pride and Prejudice', 'zh-ko-pride': 'Korean from Chinese, Pride and Prejudice', 'zh-it-pride': 'Italian from Chinese, Pride and Prejudice', 'zh-id-pride': 'Indonesian from Chinese, Pride and Prejudice', 'zh-hi-pride': 'Hindi from Chinese, Pride and Prejudice', 'zh-fr-pride': 'French from Chinese, Pride and Prejudice', 'zh-es-pride': 'Spanish from Chinese, Pride and Prejudice', 'zh-de-pride': 'German from Chinese, Pride and Prejudice', 'zh-ar-pride': 'Arabic from Chinese, Pride and Prejudice', 'zh-ja-pride': 'Japanese from Chinese, Pride and Prejudice', en: 'English from Chinese', 'en-pride': 'English from Chinese, Pride and Prejudice', ja: 'Japanese from Swedish', 'ja-pride': 'Japanese from Swedish, Pride and Prejudice', zh: 'Chinese from Swedish', 'en-zh': 'Chinese from English', 'en-ja': 'Japanese from English', 'es-en': 'English from Spanish', 'fr-en': 'English from French', 'zh-th': 'Thai from Chinese', 'zh-ar': 'Arabic from Chinese', 'zh-hi': 'Hindi from Chinese', 'zh-id': 'Indonesian from Chinese', 'zh-vi': 'Vietnamese from Chinese', 'zh-sv': 'Swedish from Chinese', 'zh-it': 'Italian from Chinese', 'fa-sv': 'Swedish from Farsi', 'ja-en': 'English from Japanese', 'it-zh': 'Chinese from Italian', 'zh-ru': 'Russian from Chinese', 'zh-ko': 'Korean from Chinese', 'zh-pt': 'Portuguese from Chinese', 'zh-de': 'German from Chinese', 'en-de': 'German from English', 'zh-sw': 'Swahili from Chinese', 'en-sw': 'Swahili from English', 'zh-fr': 'French from Chinese', 'en-fr': 'French from English', 'sw-en': 'English from Swahili', 'sw-zh': 'Chinese from Swahili', 'zh-es': 'Spanish from Chinese', 'zh-ja': 'Japanese from Chinese', 'de-en': 'English from German', 'en-es': 'Spanish from English' };
const names = new Intl.DisplayNames(['en'], { type: 'language' }), name = c => c === 'fa' ? 'Farsi' : names.of(c);
const course = c => COURSE[c] ? COURSE[c] + (COURSES[c] ? '' : ' (older book, taken off the site)') : 'Not chosen';
const day = d => d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never';
// Emails and languages come from visitors, so they are only ever set as text, never as HTML.
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });

const place = new Intl.DisplayNames(['en'], { type: 'region' });

function draw(d, orders) {
  const rows = [['Registered readers', d.total], ['New in the last 7 days', d.week], ['Signed in during the last 7 days', d.active],
    ['Have not entered their code', d.waiting], ...Object.keys(COURSE).filter(c => COURSES[c] || d.courses[c]).map(c => ['Learning ' + course(c), d.courses[c] ?? 0])];
  $('counts').replaceChildren(...rows.map(([name, n]) => { const box = el('div', ''); box.append(el('dt', name), el('dd', n)); return box; }));
  $('requests').tBodies[0].replaceChildren(...d.requests.map(r => { const tr = el('tr', '');
    tr.append(el('td', name(r.reads)), el('td', name(r.learns)), el('td', r.people), el('td', day(r.first)),
      el('td', r.ready ? 'Ready ' + day(r.ready) : r.started ? 'Being made since ' + day(r.started) : 'Waiting')); return tr; }));
  $('requests').hidden = !d.requests.length; $('noRequests').hidden = !!d.requests.length;
  $('orders').tBodies[0].replaceChildren(...orders.map(o => { const tr = el('tr', '');
    tr.append(el('td', o.email), el('td', o.book ? course(o.book) : `${name(o.learns)} from ${name(o.reads)}`), el('td', (o.usd_cents / 100).toFixed(2) + ' USD'), el('td', place.of(o.country)), el('td', METHODS[o.method] ?? 'Card'), el('td', day(o.at))); return tr; }));
  $('orders').hidden = !orders.length; $('noOrders').hidden = !!orders.length;
  $('latest').tBodies[0].replaceChildren(...d.latest.map(r => { const tr = el('tr', '');
    tr.append(el('td', r.email), el('td', course(r.course)), el('td', day(r.joined)), el('td', r.confirmed ? day(r.seen) : 'Code not entered')); return tr; }));
  $('latest').hidden = !d.latest.length; $('none').hidden = !!d.latest.length;
}
async function show() {
  $('data').hidden = true; $('state').textContent = '';
  const me = await auth.user();
  $('sign').hidden = !!me; $('tools').hidden = !me;
  if (!me) return;
  $('state').textContent = 'One moment…';
  try { draw(...await Promise.all([auth.adminOverview(), auth.adminOrders()])); $('state').textContent = ''; $('data').hidden = false; }
  catch (x) { $('state').textContent = x.message === 'not_admin' ? `${me.email} can't open this page. Sign out, then sign in with the admin account.` : T.en.err[x.message] || T.en.err.other; }
}
$('sign').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('sign').querySelector('button'); b.disabled = true; $('state').textContent = '';
  try { await auth.signIn({ email: $('email').value.trim() }, $('password').value); $('password').value = ''; await show(); }
  catch (x) { $('state').textContent = T.en.err[x.message] || T.en.err.other; }
  b.disabled = false;
});
$('again').addEventListener('click', show);
$('out').addEventListener('click', async () => { await auth.signOut(); show(); });
show();

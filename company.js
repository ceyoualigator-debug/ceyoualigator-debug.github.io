// Company accounts: an admin buys places, invites employees and sees who has joined; an invited employee joins here. The rules are on the server (supabase/company.sql); this page only shows and asks.
// An invitation is company.html#join-CODE. The part after # is never sent to the web host.
import { COURSES, T, HTML_LANG, LANGUAGES, RTL, load, detect, original, workBook, workBooks, carry } from './text.js?v=113';
import { PRICE, METHODS, CHINESE, COUNTRIES, methodsIn } from './pay.js?v=113';
import { FIRM } from './company-text.js?v=113';
import * as auth from './auth.js?v=113';

const $ = id => document.getElementById(id), page = $('page');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const memory = {}, store = { get(k) { try { return localStorage.getItem(k) ?? memory[k] ?? ''; } catch { return memory[k] ?? ''; } }, set(k, v) { memory[k] = v; try { localStorage.setItem(k, v); } catch { /* private window */ } } };
if (store.get('ll-child') && (store.get('learnlanguage-account') || store.get('ll-preview'))) location.replace('children.html?lock&to=company'); // a child is using this browser (children.js)
let lang = 'en';
const speak = async l => { if (LANGUAGES.includes(l) && await load(l)) lang = l; };
const linked = new URLSearchParams(location.search).get('lang');
const readCode = () => { const c = /^#join-([0-9a-f]{32})$/.exec(location.hash)?.[1]; if (c) store.set('ll-join', c); return c; }; // kept while the person registers
readCode(); if (location.search || location.hash) history.replaceState(null, '', location.pathname);
await speak(LANGUAGES.includes(linked) ? linked : store.get('ll-lang') || detect());
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] instanceof Object ? v[k].html : esc(v[k])), t = (k, v = {}) => fill(T[lang][k], v), own = () => FIRM[lang] ? lang : 'en', w = (k, v = {}) => fill(FIRM[own()][k], v);
const bold = s => ({ html: `<bdi>${esc(s)}</bdi>` });

const BOOKS = Object.keys(COURSES).filter(id => COURSES[id].section === 'work');
const langName = l => new Intl.DisplayNames([HTML_LANG[own()]], { type: 'language' }).of(l), capital = s => s.charAt(0).toLocaleUpperCase() + s.slice(1), langs = () => new Intl.ListFormat([HTML_LANG[own()]], { type: 'conjunction' }).format(BOOKS.filter(id => COURSES[id].learns === 'en').map(id => langName(COURSES[id].from)));
const bookName = id => capital(w('bookIn', { learns: langName(COURSES[id].learns), from: langName(COURSES[id].from) })), only = () => lang !== 'en' && workBooks(lang).length === 1 ? workBook(lang) : ''; // English readers and readers without a business book choose for themselves
const others = () => [...new Set(BOOKS.filter(id => COURSES[id].learns !== 'en').map(id => COURSES[id].learns))].map(langName);
const also = () => others().length ? `<p>${w('also', { langs: new Intl.ListFormat([HTML_LANG[own()]], { type: 'conjunction' }).format(others()) })}</p>` : '';
const day = d => new Intl.DateTimeFormat([HTML_LANG[own()]], { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d));
const money = cents => `${(cents / 100).toFixed(2)}\u00a0USD`, EACH = Math.round(parseFloat(PRICE) * 100), methodName = m => m === 'card' ? w('card') : own() === 'zh' && CHINESE[m] || METHODS[m] || m;
const linkOf = code => `https://mipika.com/company.html#join-${code}`;
const HOME = { zh: 'CN', sv: 'SE', ja: 'JP', ko: 'KR', fr: 'FR', de: 'DE', es: 'ES' };

let me = null, firm = null, invite = null, view = '', note = '', noteAt = '', ask = '', find = '', busy = false, places = 10, country = COUNTRIES.find(c => navigator.language.endsWith('-' + c)) ?? HOME[lang] ?? 'US', method = ''; // note: a line that something worked, shown in the part `noteAt`; ask: which "are you sure" is open

const err = id => `<p class="err" id="err-${id}" role="alert"></p>`, said = id => note && noteAt === id ? `<p class="ok" role="status">${note}</p>` : '';
const field = (id, label, extra = '', help = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" maxlength="60" ${extra}${help ? ` aria-describedby="${id}H"` : ''}>${help ? `<div class="small" id="${id}H">${help}</div>` : ''}</div>`;
const sees = () => `<div class="sees"><h3>${w('seesT')}</h3><p>${w('sees')}</p><p>${w('seesNot')}</p></div>`;
const stories = now => `<div class="field"><label for="book">${w('story')}</label><select id="book">${now ? '' : `<option value="">${t('pick')}</option>`}${[...workBooks(lang), ...BOOKS.filter(id => COURSES[id].from !== lang)].map(id => `<option value="${id}"${id === now ? ' selected' : ''}>${bookName(id)}</option>`).join('')}</select></div>`;
const sure = (id, text, label) => ask !== id ? '' : `<div class="sure"><p>${text}</p><p class="row"><button class="go danger" type="button" data-do="${id.split(' ')[0]}" data-id="${id.split(' ')[1] ?? ''}">${label}</button><button class="plain" type="button" data-do="cancel">${w('cancel')}</button></p></div>`;
const account = () => `<p class="row"><button class="go" type="button" data-do="register">${t('register')}</button><button class="plain" type="button" data-do="signin">${t('signIn')}</button></p>`;
const book = () => { // the business book of this person
  const c = COURSES[firm.book], at = Number(me.at[firm.book]) || 0;
  return `<div class="paidbook"><img src="art/paint/${firm.book}.webp" alt="" width="864" height="1152"><div><p class="name" lang="${HTML_LANG[c.from]}">${c.book} ${original(c)}</p><p lang="${HTML_LANG[c.from]}">${c.line}</p><p><a class="go" href="read.html?book=${firm.book}&amp;chapter=${at || 1}">${at > 1 ? w('goOn', { n: at }) : w('read')}</a></p>${stories(firm.book)}</div></div>`; };

const PAGES = {
  wait: () => `<p role="status">${t('wait')}</p>${err('page')}`,
  door: () => `<section class="lead"><img src="art/paint/business.webp" alt="" width="1024" height="768"><div><h1>${w('title')}</h1><p>${w('lead')}</p><p>${w('langs', { langs: langs() })}</p>${also()}<p><b>${w('price', { price: PRICE })}</b></p></div></section>
    <section class="steps"><ol>${FIRM[own()].steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></section>
    <section class="two"><div><h2>${w('start')}</h2>${me ? `<form novalidate data-form="create">${field('company', w('company'), 'autocomplete="organization"')}${field('name', w('me'), 'autocomplete="name"')}${err('create')}<button class="go">${w('create')}</button></form>` : `<p>${w('signFirst')}</p>${account()}`}</div>${sees()}</section>`,
  invited: () => !me ? `<section class="narrow"><h1>${w('invAnon')}</h1><p>${w('invP')}</p><p>${w('signFirst')}</p>${account()}${sees()}</section>`
    : `<section class="narrow"><h1>${w('invT', { company: bold(invite.company) })}</h1>${invite.full ? `<p>${w('full')}</p>` : `<p>${w('invP')}</p><form novalidate data-form="join">${field('name', w('me'), 'autocomplete="name"', w('nameHelp'))}${stories(only())}${sees()}${err('join')}<p class="row"><button class="go">${w('join')}</button><button class="plain" type="button" data-do="decline">${w('no')}</button></p></form>`}</section>`,
  employee: () => `<section class="narrow"><h1><bdi>${esc(firm.company)}</bdi></h1><p>${w('paid', { company: bold(firm.company) })}</p>${said('page')}${book()}${err('page')}${sees()}<p><button class="plain" type="button" data-do="ask" data-id="leave">${w('leave')}</button></p>${sure('leave', w('leaveP'), w('leave'))}</section>`,
  admin: () => { const { members, invites, orders } = firm, words = find.trim().toLocaleLowerCase(), shown = members.filter(m => m.name.toLocaleLowerCase().includes(words)), used = members.filter(m => m.book).length, admins = members.filter(m => m.role === 'admin').length;
    const invitePart = `<section id="invite"><h2>${w('invite')}</h2>${said('invite')}<form novalidate data-form="invite"><h3>${w('byMail')}</h3><div class="field"><label for="mails">${w('mails')}</label><textarea id="mails" rows="4" dir="ltr" autocapitalize="none" spellcheck="false" aria-describedby="mailsH"></textarea><div class="small" id="mailsH">${w('mailsHelp')}</div></div>${err('invite')}<button class="go">${w('send')}</button></form>
      <h3>${w('byLink')}</h3><p>${w('linkP')}</p>${firm.join_code ? `<p class="link" dir="ltr">${linkOf(firm.join_code)}</p><p class="row"><button class="go" type="button" data-do="copy" data-id="${firm.join_code}">${w('copy')}</button><button class="plain" type="button" data-do="link">${w('linkNew')}</button><button class="plain" type="button" data-do="unlink">${w('linkOff')}</button></p>` : `<p><button class="go" type="button" data-do="link">${w('linkOn')}</button></p>`}${err('link')}</section>`;
    const buyPart = `<section id="buy"><h2>${w('buy')}</h2>${said('buy')}<p class="test">${w('test')}</p><form novalidate data-form="buy"><div class="field"><label for="places">${w('many')}</label><input id="places" type="number" inputmode="numeric" min="1" max="500" value="${esc(places)}"></div>
      <div class="field"><label for="country">${w('country')}</label><select id="country">${COUNTRIES.map(c => [c, new Intl.DisplayNames([HTML_LANG[own()]], { type: 'region' }).of(c)]).sort((a, b) => a[1].localeCompare(b[1], HTML_LANG[own()])).map(([c, n]) => `<option value="${c}"${c === country ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="field"><label for="way">${w('way')}</label><select id="way">${methodsIn(country).map(m => `<option value="${m}"${m === method ? ' selected' : ''}>${methodName(m)}</option>`).join('')}</select></div><p class="total"><span id="sum"></span><b id="total"></b></p>${err('buy')}<button class="go">${w('buyGo')}</button></form>
      ${orders.length ? `<h3>${w('orders')}</h3><ul class="plainlist">${orders.map(o => `<li>${day(o.at)}: ${w('order', { n: o.places, sum: money(o.usd_cents) })}, ${methodName(o.method)}</li>`).join('')}</ul>` : ''}</section>`; // before there are places, nobody can be invited: buying comes first
    return `<h1><bdi>${esc(firm.company)}</bdi></h1>${said('page')}${err('page')}
    <dl class="figures">${[['places', firm.places], ['used', used], ['invited', invites.length], ['free', firm.free]].map(([k, n]) => `<div><dt>${w(k)}</dt><dd>${n}</dd></div>`).join('')}</dl>
    <div class="desk"><div>
    <section id="people"><h2>${w('people')}</h2>${said('people')}${err('people')}${members.length > 8 ? `<input id="find" type="search" autocomplete="off" placeholder="${w('find')}" aria-label="${w('find')}" value="${esc(find)}">` : ''}${members.length === 1 ? `<p class="soft">${w('nobody')}</p>` : ''}
      <ul class="people">${shown.map(m => `<li><div class="who"><b><bdi>${esc(m.name)}</bdi></b>${[m.me && w('you'), m.role === 'admin' && w('admin')].filter(Boolean).map(x => ` <span class="tag">${x}</span>`).join('')}</div><div class="how">${m.book ? `<span>${m.chapter ? w('at', { n: m.chapter }) : w('notYet')}</span><progress max="10" value="${m.chapter}" aria-hidden="true"></progress>` : `<span class="soft">${w('noPlace')}</span>`}</div>
        ${m.me ? '' : `<div class="row">${m.role === 'admin' ? (m.book ? `<button class="plain" type="button" data-do="demote" data-id="${m.id}">${w('noAdmin')}</button>` : '') : `<button class="plain" type="button" data-do="promote" data-id="${m.id}">${w('makeAdmin')}</button>`}<button class="plain" type="button" data-do="ask" data-id="remove ${m.id}">${w('remove')}</button></div>${sure('remove ' + m.id, w('removeP', { name: bold(m.name) }), w('remove'))}`}</li>`).join('') || `<li>${w('none')}</li>`}</ul>
      ${invites.length ? `<h3>${w('waiting')}</h3><ul class="people">${invites.map(i => `<li><div class="who"><b><bdi dir="ltr">${esc(i.email)}</bdi></b></div><div class="how soft">${w(i.emailed ? 'emailed' : 'notEmailed', { day: day(i.until) })}</div><div class="row"><button class="plain" type="button" data-do="copy" data-id="${i.code}">${w('copy')}</button><button class="plain" type="button" data-do="uninvite" data-id="${i.id}">${w('takeBack')}</button></div></li>`).join('')}</ul>` : ''}</section>
    </div><div>
    ${firm.places ? invitePart + buyPart : buyPart + invitePart}
    <section id="own"><h2>${w('own')}</h2>${said('own')}${firm.book ? book() : `<p>${w('ownP')}</p>${stories(only())}<p><button class="go quiet" type="button" data-do="take">${w('ownGo')}</button></p>`}${err('own')}${firm.book ? `<p><button class="plain" type="button" data-do="give">${w('ownBack')}</button></p>` : ''}</section>
    </div></div>
    <section id="end">${sees()}<p class="row">${admins > 1 ? `<button class="plain" type="button" data-do="ask" data-id="leave">${w('leave')}</button>` : ''}<button class="plain" type="button" data-do="ask" data-id="close">${w('close')}</button></p>${sure('leave', w('leaveP'), w('leave'))}${sure('close', w('closeP'), w('close'))}${err('end')}</section>`; },
};
function sum() { if (!$('sum')) return; const n = Number(places), good = Number.isInteger(n) && n > 0 && n <= 500; $('sum').textContent = good ? `${n} × ${PRICE}` : ''; $('total').textContent = good ? money(n * EACH) : ''; }
function draw(focus) {
  document.documentElement.lang = HTML_LANG[lang]; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr'; document.title = `${t('firm')} · Mipika`;
  $('lang').value = lang; $('lang').setAttribute('aria-label', t('menu')); for (const [id, k, to] of [['toAdults', 'adults', './'], ['toWork', 'work', 'business.html'], ['toChildren', 'kids', 'children.html']]) { $(id).lastElementChild.textContent = t(k); $(id).setAttribute('href', carry(to, lang, store.get('ll-lang'))); }
  $('footPrivacy').textContent = t('readPrivacy'); $('navShelf').textContent = t('books'); $('navShelf').hidden = !me; $('out').textContent = t('signOut'); $('out').hidden = !me;
  const typed = [...page.querySelectorAll('input,textarea')].map(i => [i.id, i.value]); // a new language, or another part of the page that changed, must not empty a form
  page.innerHTML = PAGES[view](); page.lang = own() === lang ? '' : 'en'; page.dir = own() === lang ? '' : 'ltr'; document.body.dataset.view = view;
  if (!focus) for (const [id, v] of typed) if ($(id) && id !== 'places') $(id).value = v;
  sum(); if (focus) { const h = page.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } scrollTo(0, 0); }
}
const show = v => { view = v; ask = ''; draw(true); note = ''; };
const partOf = el => el?.closest('form')?.dataset.form ?? el?.closest('section')?.id ?? 'page';
const fail = (code, at) => { const e = $('err-' + at) ?? $('err-page') ?? page.querySelector('.err'), text = FIRM[own()].err[code] ?? (code === 'invite' ? FIRM[own()].dead : T[lang].err[code]) ?? T[lang].err.other; if (e) { e.textContent = text; e.scrollIntoView({ block: 'nearest' }); } };
async function refresh() { firm = await auth.company('my_company'); }
async function again(at, text = '') { await refresh(); note = text; noteAt = at; ask = ''; view = firm ? firm.role : 'door'; draw(); note = ''; }
async function home() { // where this visitor belongs now
  const code = store.get('ll-join');
  if (!me) return show(code ? 'invited' : 'door');
  if (view !== 'wait') { view = 'wait'; draw(); }
  try {
    await refresh();
    if (code) {
      invite = firm ? null : await auth.company('company_look', { p_code: code });
      if (invite) return show('invited');
      store.set('ll-join', ''); show(firm ? firm.role : 'door'); return fail2(firm ? w('already', { company: firm.company }) : w('dead'));
    }
    show(firm ? firm.role : 'door');
    if (firm?.invites?.some(i => !i.emailed)) mail().catch(() => {}); // those that had to wait yesterday
  } catch (x) { fail(x.message, 'page'); page.insertAdjacentHTML('beforeend', `<p><button class="go" type="button" data-do="again">${t('again')}</button></p>`); }
}
const fail2 = html => page.insertAdjacentHTML('afterbegin', `<p class="ok strip" role="status">${html}</p>`);
async function mail() { const r = await auth.sendInvites(); if (r?.sent) { await refresh(); draw(); } }
const chosen = () => { const id = $('book').value; if (!id) { $('book').focus(); throw new Error('book'); } return id; };
const DO = {
  register() { if (auth.preview) return DO.signin(); store.set('ll-after', 'company'); location.href = carry('./', lang, store.get('ll-lang')) + '#register'; },
  async signin() { if (auth.preview) { await auth.signIn({ email: 'reader@example.com' }, ''); me = await auth.user(); return home(); } store.set('ll-after', 'company'); location.href = carry('./', lang, store.get('ll-lang')) + '#sign-in'; },
  again: home, decline() { store.set('ll-join', ''); return home(); },
  ask(b) { ask = b.dataset.id; draw(); page.querySelector('.danger')?.focus(); }, cancel() { ask = ''; draw(); },
  async copy(b) { const url = linkOf(b.dataset.id); try { await navigator.clipboard.writeText(url); b.textContent = t('copied'); setTimeout(() => { if (b.isConnected) b.textContent = w('copy'); }, 2500); } catch { const p = b.closest('li,section'), old = p.querySelector('.link'); if (!old) b.parentElement.insertAdjacentHTML('beforebegin', `<p class="link" dir="ltr">${url}</p>`); getSelection().selectAllChildren(p.querySelector('.link')); } },
  async promote(b) { await auth.company('company_role', { p_id: b.dataset.id, p_admin: true }); await again('people'); },
  async demote(b) { await auth.company('company_role', { p_id: b.dataset.id, p_admin: false }); await again('people'); },
  async remove(b) { await auth.company('company_remove', { p_id: b.dataset.id }); await again('people'); },
  async uninvite(b) { await auth.company('company_uninvite', { p_id: b.dataset.id }); await again('people'); },
  async link() { await auth.company('company_link', { p_on: true }); await again('invite'); },
  async unlink() { await auth.company('company_link', { p_on: false }); await again('invite'); },
  async take() { await auth.company('company_read', { p_book: chosen() }); await again('own'); },
  async give() { await auth.company('company_read', { p_book: null }); await again('own'); },
  async leave() { await auth.company('company_leave'); await home(); },
  async close() { await auth.company('company_close'); await home(); },
};
const SUBMIT = {
  async create() {
    const c = $('company').value.trim(), n = $('name').value.trim();
    if (c.length < 2) { $('company').focus(); throw new Error('company_name'); } if (!n) { $('name').focus(); throw new Error('name'); }
    await auth.company('company_create', { p_company: c, p_name: n }); await home();
  },
  async join() {
    const n = $('name').value.trim(); if (!n) { $('name').focus(); throw new Error('name'); }
    await auth.company('company_join', { p_code: store.get('ll-join'), p_name: n, p_book: chosen() }); store.set('ll-join', ''); await home();
  },
  async invite() {
    const list = $('mails').value.split(/[\s,;，；、]+/).filter(Boolean);
    if (!list.length) { $('mails').focus(); throw new Error('emails'); }
    const n = await auth.company('company_invite', { p_emails: list, p_lang: lang }); $('mails').value = '';
    await auth.sendInvites().catch(() => {}); // what could not be sent stands in the list, with its link
    await again('invite', w('sent', { n }));
  },
  async buy() {
    const n = Number(places); if (!Number.isInteger(n) || n < 1 || n > 500) { $('places').focus(); throw new Error('number'); }
    await auth.company('company_buy', { p_places: n, p_country: country, p_method: $('way').value }); await again('buy', w('bought'));
  },
};
const act = async (at, work) => { if (busy) return; busy = true; for (const e of page.querySelectorAll('.err')) e.textContent = ''; page.setAttribute('aria-busy', 'true');
  try { await work(); } catch (x) { if (x.message === 'not_company_admin') await home(); fail(x.message, at); } finally { busy = false; page.removeAttribute('aria-busy'); } };
page.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) act(partOf(b), () => DO[b.dataset.do](b)); });
page.addEventListener('submit', e => { e.preventDefault(); const f = e.target.dataset.form; act(f, SUBMIT[f]); });
page.addEventListener('input', e => { if (e.target.id === 'places') { places = e.target.value; sum(); } else if (e.target.id === 'find') { find = e.target.value; const at = e.target.selectionStart; draw(); $('find')?.focus(); $('find')?.setSelectionRange(at, at); } });
page.addEventListener('change', e => { if (e.target.id === 'country') { country = e.target.value; method = ''; draw(); $('country').focus({ preventScroll: true }); } else if (e.target.id === 'way') method = e.target.value;
  else if (e.target.id === 'book' && firm?.book) { const id = e.target.value; act(partOf(e.target), async () => { await auth.company('company_read', { p_book: id }); await again(firm.role === 'admin' ? 'own' : 'page'); $('book')?.focus({ preventScroll: true }); }); } });
addEventListener('hashchange', () => { if (readCode()) { history.replaceState(null, '', location.pathname); home(); } }); // a second invitation opened in the same tab
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
addEventListener('storage', e => { if (e.key === 'll-child' && e.newValue) location.replace('children.html?lock&to=company'); });
$('out').addEventListener('click', () => act('page', async () => { await auth.signOut(); me = firm = invite = null; await home(); }));
$('lang').replaceChildren(...LANGUAGES.map(x => new Option(capital(new Intl.DisplayNames([HTML_LANG[x]], { type: 'language' }).of(x)), x)).sort((a, b) => a.text.localeCompare(b.text))); $('lang').hidden = false;
$('lang').addEventListener('change', async e => { await speak(e.target.value); store.set('ll-lang', lang); draw(); });
if (auth.preview) (await import('./company-try.js?v=113')).bar(auth, async code => { store.set('ll-join', code ?? ''); me = await auth.user(); await home(); });
me = await auth.user(); view = 'wait'; draw(); await home();
document.body.dataset.ready = '';

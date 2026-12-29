// The children's section: the parent signs in and adds children, the child touches its own animal and listens. A child has no sign-in of its own.
// While `ll-child` is set in this browser the account pages are locked; the parent's password opens them (site.js and read.js look at it too).
import { T, HTML_LANG, LANGUAGES, RTL, load, detect } from './text.js?v=98';
import { PRICE, METHODS, CHINESE, COUNTRIES, methodsIn } from './pay.js?v=98';
import { WORDS, BOOKS, bookOf, cardKey, placeKey, ready, ANIMALS, animal } from './children-text.js?v=98';
import * as auth from './auth.js?v=98';

const $ = id => document.getElementById(id), page = $('page');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const memory = {}, store = { get(k) { try { return localStorage.getItem(k) ?? memory[k] ?? ''; } catch { return memory[k] ?? ''; } }, set(k, v) { memory[k] = v; try { localStorage.setItem(k, v); } catch { /* private window */ } } };
let lang = 'en';
const speak = async l => { if (LANGUAGES.includes(l) && await load(l)) { try { await ready(l); } catch { /* these texts stay in English */ } lang = l; } };
const q = new URLSearchParams(location.search), linked = q.get('lang'); // from the pages made by seo/build.py: for this visit only
await speak(LANGUAGES.includes(linked) ? linked : store.get('ll-lang') || detect());
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => esc(v[k])), t = (k, v = {}) => fill(T[lang][k], v), w = (k, v = {}) => fill((WORDS[lang] ?? WORDS.en)[k], v);

let me = await auth.user(), kids = null, orders = null, view = '', child = null, typed = '', note = '', editing = null, open = false, country = '', method = '', busy = false; // open: the parent has entered the password on this page
const why = ['lock', 'locked', 'paused'].find(k => q.has(k)); if (location.search) history.replaceState(null, '', location.pathname);
// The book of a child: its own choice on this device, else the parent's choice, else one that is bought (first in the language of the page), else one told in the language of the page.
const usual = () => bookOf(store.get('ll-kids-book')) ?? BOOKS.find(b => b.from === lang && isBought(b)) ?? BOOKS.find(isBought) ?? BOOKS.find(b => b.from === lang) ?? BOOKS.find(b => b.from === 'en') ?? BOOKS[0];
const bookFor = k => bookOf(k && store.get(`kid-${k.id}-book`)) ?? usual();
const isBought = book => orders?.some(o => o.book === book.id), cardsOf = (id, book, n) => { try { return Object.keys(JSON.parse(store.get(cardKey(id, book, n)) || '{}')).length; } catch { return 0; } };
const langName = (l, inside) => l === 'fa' && { en: 'Farsi', sv: 'farsi' }[inside] || new Intl.DisplayNames([HTML_LANG[inside]], { type: 'language' }).of(l), big = s => s.charAt(0).toLocaleUpperCase() + s.slice(1);
const wordsIn = () => WORDS[lang] ? lang : 'en';
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm2 0h6V7a3 3 0 0 0-6 0z"/></svg>', PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l13-7.500z"/></svg>';
const err = '<p class="err" id="err" role="alert"></p>', parents = () => `<button class="plain" type="button" data-do="parent">${w('parents')}</button>`;
const password = () => `<div class="field"><label for="password">${t('password')}</label><div class="pw"><input id="password" type="password" dir="ltr" autocomplete="current-password"><button class="plain" type="button" data-do="show" aria-pressed="false">${t('show')}</button></div></div>`;
const methodName = m => m === 'card' ? w('card') : lang === 'zh' && CHINESE[m] || METHODS[m];
const pageLang = () => WORDS[lang] ? '' : 'en'; // the texts below the first page exist in eleven languages

const PAGES = {
  door: () => `<section class="hero"><img src="art/paint/children-oz.webp" alt="" width="1024" height="768"><div><h1>${t('kidsT')}</h1><p>${t('kidsP')}</p><p>${t('kidsFor', { langs: new Intl.ListFormat([HTML_LANG[lang]], { type: 'conjunction' }).format([...new Set(BOOKS.map(b => b.from))].map(l => langName(l, lang))) })}</p><p><button class="go" type="button" data-do="join">${t('kidsGo')}</button></p>${me ? '' : `<p>${t('have')} <button class="plain" type="button" data-do="signin">${t('signIn')}</button></p>`}</div></section>`,
  wait: () => `<p class="center say" role="status">${t('wait')}</p>${err}`,
  who: () => `<div class="center"><h1>${w('whoT')}</h1><p class="say" role="status">${note}</p><ul class="kids">${kids.map(k => `<li><button type="button" class="${k.paused ? 'resting' : ''}" data-do="child" data-id="${k.id}">${animal(k.animal)}<bdi>${esc(k.nickname)}</bdi></button></li>`).join('')}</ul><div class="tools">${parents()}</div></div>`,
  code: () => `<div class="center"><h1>${w('codeT', { name: child.nickname })}</h1><div class="dots" role="img" aria-label="${typed.length} / 4">${[0, 1, 2, 3].map(i => `<i class="${i < typed.length ? 'on' : ''}"></i>`).join('')}</div><p class="say" role="status">${note}</p><div class="pad" dir="ltr">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-do="digit" data-n="${n}">${n}</button>`).join('')}<span></span><button type="button" data-do="digit" data-n="0">0</button><button type="button" class="wide" data-do="clear">${w('clear')}</button></div><div class="tools"><button class="plain" type="button" data-do="change">${w('change')}</button>${parents()}</div></div>`,
  child: () => { const book = bookFor(child), at = Number(store.get(placeKey(child.id, book))) || 0, l = HTML_LANG[book.from], dir = RTL.includes(book.from) ? 'rtl' : 'ltr', bought = isBought(book), can = n => n === 1 || bought, to = n => `children-read.html?chapter=${n}&amp;book=${book.id}`, others = BOOKS.filter(b => b.from === book.from && b !== book);
    return `<div class="mine-top">${animal(child.animal)}<h1>${w('hello', { name: child.nickname })}</h1></div><p class="say" role="status">${note}</p><p><a class="big" href="${to(can(at) && at || 1)}">${PLAY}${at && can(at) ? w('goOn', { n: at }) : w('start')}</a></p>
      <h2 lang="${l}" dir="${dir}">${book.name}</h2><p class="learning">${w('learning', { lang: langName(book.learns, wordsIn()) })}</p><ol class="tiles" dir="${dir}">${book.chapters.map((name, i) => { const n = i + 1, won = cardsOf(child.id, book, n), inside = `<span class="num">${can(n) ? n : LOCK}</span><span><b lang="${l}">${name}</b><small dir="auto">${w('chapter', { n })}${won ? ` · ${w('cards', { n: won })}` : ''}</small></span>`;
        return `<li${can(n) ? '' : ' class="shut"'}>${can(n) ? `<a href="${to(n)}">${inside}</a>` : `<button type="button" data-do="locked">${inside}</button>`}</li>`; }).join('')}</ol>${others.length ? `<h2>${w('alsoLearn')}</h2><div class="others">${others.map(b => `<button type="button" data-do="book" data-id="${b.id}">${big(langName(b.learns, wordsIn()))}</button>`).join('')}</div>` : ''}<div class="tools"><button class="plain" type="button" data-do="change">${w('change')}</button>${parents()}</div>`; },
  lock: () => `<div class="sheet"><h1>${w('lockT')}</h1><p>${w('lockP')}</p><form novalidate>${password()}${err}<button class="go">${w('lockGo')}</button></form><p class="also"><a href="./#forgot">${t('forgot')}</a></p><p><button class="plain" type="button" data-do="change">${w('toKids')}</button></p></div>`,
  parent: () => { const book = usual(), sorted = a => a.map(l => [l, big(langName(l, wordsIn()))]).sort((x, y) => x[1].localeCompare(y[1])), options = (a, now) => sorted(a).map(([l, n]) => `<option value="${l}"${l === now ? ' selected' : ''}>${n}</option>`).join('');
    return `<div class="sheet"><h1>${w('parentT')}</h1><p>${w('parentP')}</p>${note ? `<p class="ok" role="status">${note}</p>` : ''}<ul class="list">${kids.map(k => `<li>${animal(k.animal)}<b><bdi>${esc(k.nickname)}</bdi>${k.paused ? ` <small>(${w('isPaused')})</small>` : ''}</b><div class="row">${[['edit', 'edit'], ['pause', k.paused ? 'resume' : 'pause'], ['askDrop', 'drop']].map(([d, s]) => `<button class="plain" type="button" data-do="${d}" data-id="${k.id}">${w(s)}</button>`).join('')}</div>${editing === 'drop' + k.id ? `<div class="sure"><p>${w('dropP', { name: k.nickname })}</p><p class="row"><button class="go danger" type="button" data-do="drop" data-id="${k.id}">${w('dropYes')}</button><button class="plain" type="button" data-do="noDrop">${w('cancel')}</button></p></div>` : ''}</li>`).join('')}</ul>${err}
      <p class="row"><button class="plain" type="button" data-do="add">${w('add')}</button></p><p><button class="big" type="button" data-do="give">${w('give')}</button></p><p class="note">${w('giveP')}</p>
      <h2>${w('books')}</h2><div class="field"><label for="storyIn">${w('storyIn')}</label><select id="storyIn">${options([...new Set(BOOKS.map(b => b.from))], book.from)}</select></div><div class="field"><label for="learn">${w('learn')}</label><select id="learn">${options(BOOKS.filter(b => b.from === book.from).map(b => b.learns), book.learns)}</select></div>
      <p><b lang="${HTML_LANG[book.from]}"><bdi>${book.name}</bdi></b></p><h2>${w('buyT')}</h2>${!orders ? `<p>${t('wait')}</p>` : isBought(book) ? `<p>${w('bought')}</p><p><button class="plain" type="button" data-do="unbuy">${w('unbuy')}</button></p>` : `<p>${w('buyP', { price: PRICE })}</p><p class="note">${w('buyTest')}</p><div class="field"><label for="country">${w('country')}</label><select id="country">${COUNTRIES.map(c => [c, new Intl.DisplayNames([WORDS[lang] ? HTML_LANG[lang] : 'en'], { type: 'region' }).of(c)]).sort((a, b) => a[1].localeCompare(b[1])).map(([c, n]) => `<option value="${c}"${c === country ? ' selected' : ''}>${n}</option>`).join('')}</select></div><div class="field"><label for="way">${w('way')}</label><select id="way">${methodsIn(country).map(m => `<option value="${m}"${m === method ? ' selected' : ''}>${methodName(m)}</option>`).join('')}</select></div><p><button class="go" type="button" data-do="buy">${w('buyGo')}</button></p>`}
      <p class="also note">${w('keeps')} <a href="./#privacy">${t('readPrivacy')}</a></p><p><a href="./#account">${w('account')}</a></p></div>`; },
  form: () => { const k = kids.find(k => k.id === editing), pick = k?.animal ?? Object.keys(ANIMALS).find(a => !kids.some(x => x.animal === a)) ?? 'panda';
    return `<div class="sheet"><h1>${w(k ? 'formEdit' : kids.length ? 'formT' : 'firstT')}</h1><form novalidate><div class="field"><label for="nick">${w('nick')}</label><input id="nick" maxlength="20" autocomplete="off" value="${esc(k?.nickname ?? '')}" aria-describedby="nickHelp"><div class="small" id="nickHelp">${w('nickHelp')}</div></div>
      <fieldset class="animals"><legend>${w('animal')}</legend>${Object.keys(ANIMALS).map(a => `<label><input type="radio" name="animal" value="${a}" aria-label="${a}"${a === pick ? ' checked' : ''}>${animal(a)}</label>`).join('')}</fieldset>
      <div class="field"><label for="pin">${w('code')}</label><input id="pin" dir="ltr" inputmode="numeric" autocomplete="off" maxlength="4" aria-describedby="pinHelp"><div class="small" id="pinHelp">${w(k?.has_code ? 'codeKeep' : 'codeHelp')}</div></div>${k?.has_code ? `<label class="tick"><input type="checkbox" id="noPin"><span>${w('codeDrop')}</span></label>` : ''}${err}
      <p class="row"><button class="go">${w('save')}</button><button class="plain" type="button" data-do="${kids.length ? 'noDrop' : 'leave'}">${w('cancel')}</button></p><p class="note">${w('keeps')} <a href="./#privacy">${t('readPrivacy')}</a></p></form></div>`; },
};
function draw(focus) {
  document.documentElement.lang = HTML_LANG[lang]; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr'; document.title = `${t('kids')} · Mipika`;
  $('lang').value = lang; $('lang').setAttribute('aria-label', t('menu')); $('toAdults').lastElementChild.textContent = t('adults'); $('toChildren').lastElementChild.textContent = t('kids'); $('footPrivacy').textContent = t('readPrivacy');
  page.innerHTML = PAGES[view](); const own = view === 'door' || view === 'wait' ? '' : pageLang(); page.lang = own; page.dir = own ? 'ltr' : ''; note = '';
  if (focus) { const h = page.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } scrollTo(0, 0); }
}
const show = v => { view = v; draw(true); };
const fail = code => { const e = $('err'), text = code === 'too_many_children' ? w('tooMany') : T[lang].err[code] || T[lang].err.other; if (e) e.textContent = text; else { note = esc(text); draw(); } };
async function refresh() { [kids, orders] = await Promise.all([auth.myChildren(), auth.myOrders()]); }
const lockUp = id => store.set('ll-child', id); // from now on the account pages need the password
function home() { // where this visitor belongs now
  child = null; typed = ''; editing = null;
  if (!me) return show('door');
  if (!kids.length) { lockUp(''); open = true; return show('door'); }
  show('who');
}
async function start() {
  if (!me) return home();
  view = 'wait'; draw();
  try { await refresh(); } catch (x) { page.insertAdjacentHTML('beforeend', `<p class="center"><button class="go" type="button" data-do="again">${t('again')}</button></p>`); return fail(x.message); }
  if (why === 'lock' && kids.length) return show('lock');
  const last = kids.find(k => k.id === store.get('ll-child'));
  if (last && !last.paused) { child = last; if (why === 'locked') note = w('locked'); return show('child'); } // back from a chapter
  if (last) note = w('paused');
  home();
}
const COUNTRY = { zh: 'CN', sv: 'SE', ja: 'JP', ko: 'KR' };
country = COUNTRIES.find(c => navigator.language.endsWith('-' + c)) ?? COUNTRY[lang] ?? 'US';
const enterChild = k => { child = k; lockUp(k.id); show('child'); };
const DO = {
  join() { if (me) { editing = null; return show('form'); } store.set('ll-after', 'children'); location.href = './#register'; },
  signin() { store.set('ll-after', 'children'); location.href = './#sign-in'; },
  again: start,
  leave: home,
  child(b) { const k = kids.find(k => k.id === b.dataset.id); if (k.paused) { note = w('paused'); return draw(); } if (!k.has_code) return enterChild(k); child = k; typed = ''; show('code'); },
  async digit(b) {
    if (typed.length > 3) return; typed += b.dataset.n; draw(); page.querySelector(`[data-n="${b.dataset.n}"]`).focus({ preventScroll: true });
    if (typed.length < 4) return;
    const r = await auth.childCode(child.id, typed); typed = '';
    if (r === 'yes') return enterChild(child);
    note = w(r === 'wait' ? 'codeWait' : 'codeNo'); draw();
  },
  clear() { typed = ''; draw(); },
  change() { if (child) lockUp('nobody'); home(); }, // stays locked for the next child
  locked() { note = w('locked'); draw(); scrollTo(0, 0); },
  parent() { show(open ? 'parent' : 'lock'); },
  show(b) { const i = $('password'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = t(on ? 'hide' : 'show'); b.setAttribute('aria-pressed', on); },
  add() { editing = null; show('form'); }, edit(b) { editing = b.dataset.id; show('form'); },
  askDrop(b) { editing = 'drop' + b.dataset.id; draw(); page.querySelector('.danger').focus(); }, noDrop() { editing = null; view = 'parent'; draw(); },
  async pause(b) { const k = kids.find(k => k.id === b.dataset.id); await auth.pauseChild(k.id, !k.paused); await refresh(); draw(); },
  async drop(b) { await auth.dropChild(b.dataset.id); auth.forgetChild(b.dataset.id); editing = null; await refresh(); kids.length ? draw() : home(); },
  give() { open = false; lockUp('nobody'); home(); },
  book(b) { store.set(`kid-${child.id}-book`, b.dataset.id); show('child'); },
  async buy() { const b = usual(); await auth.testOrder(b.from, b.learns, b.id, $('country').value, $('way').value); await refresh(); note = w('bought'); draw(); },
  async unbuy() { const b = usual(); await auth.dropTestOrder(b.from, b.learns, b.id); await refresh(); draw(); },
};
const SUBMIT = {
  async lock() {
    const p = $('password').value; if (!p || !await auth.confirmPassword(p)) { $('err').textContent = w('lockNo'); return $('password').focus(); }
    open = true; lockUp(''); child = null; show('parent');
  },
  async form() {
    const nick = $('nick').value.trim(), pin = $('pin').value.trim(), off = $('noPin')?.checked;
    if (!nick) { $('err').textContent = w('needNick'); return $('nick').focus(); }
    if (pin && !/^\d{4}$/.test(pin)) { $('err').textContent = w('needCode'); return $('pin').focus(); }
    await auth.saveChild(editing, nick, page.querySelector('[name=animal]:checked').value, off ? '' : pin || null); // null: leave the code as it is
    editing = null; await refresh(); open = true; show('parent');
  },
};
const act = async work => { if (busy) return; busy = true; if ($('err')) $('err').textContent = ''; try { await work(); } catch (x) { fail(x.message); } finally { busy = false; } };
page.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) act(() => DO[b.dataset.do](b)); });
page.addEventListener('submit', e => { e.preventDefault(); act(SUBMIT[view]); });
page.addEventListener('change', e => { if (e.target.id === 'country') { country = e.target.value; method = ''; draw(); $('country').focus(); } else if (e.target.id === 'way') method = e.target.value;
  else if (['storyIn', 'learn'].includes(e.target.id)) { const from = $('storyIn').value, b = BOOKS.find(b => b.from === from && b.learns === $('learn').value) ?? BOOKS.find(b => b.from === from), id = e.target.id; // the parent's choice is for every child; a child can still change it
    store.set('ll-kids-book', b.id); for (const k of kids) store.set(`kid-${k.id}-book`, ''); draw(); $(id).focus(); } });
addEventListener('keydown', e => { if (view !== 'code' || e.ctrlKey || e.metaKey) return; if (/^\d$/.test(e.key)) act(() => DO.digit({ dataset: { n: e.key } })); else if (e.key === 'Backspace') DO.clear(); });
addEventListener('storage', e => { if (e.key === 'll-child' && e.newValue && kids) { open = false; if (['parent', 'form'].includes(view)) home(); } }); // handed over to a child in another tab
addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); // never an old, unlocked page from the browser's memory
$('lang').replaceChildren(...LANGUAGES.map(c => { const n = new Intl.DisplayNames([HTML_LANG[c]], { type: 'language' }).of(c); return new Option(n.charAt(0).toLocaleUpperCase() + n.slice(1), c); }).sort((a, b) => a.text.localeCompare(b.text))); $('lang').hidden = false;
$('lang').addEventListener('change', async e => { await speak(e.target.value); store.set('ll-lang', lang); draw(); });
await start();
document.body.dataset.ready = '';

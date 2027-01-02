import { COMING, COURSES, GONE, current, LANGUAGES, LEARN_ONLY, MANDARIN, T, HTML_LANG, RTL, VERSION, load, detect, original, WORK, canAskWork, shownTo, carry, MIXED, textLang, mixedName, ownName, canLearn, setMenu } from './text.js?v=135';
import { PRICE, METHODS, CHINESE, COUNTRIES, methodsIn } from './pay.js?v=135';
import { CONTACT } from './config.js?v=135';
import { VOICES, SPEECH, STORIES } from './credits.js?v=135';
import * as auth from './auth.js?v=135';
import { fillOrders } from './order-number.js?v=135';
import { tidy } from './living/name.js?v=living5';
import { DIAL, PHONE_FIRST, clean, homeOf, pretty } from './phone.js?v=135';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const memory = {}; // for private windows that refuse to store anything
const store = { // the choice of language and book is remembered on this device
  get(k) { try { return localStorage.getItem('ll-' + k) ?? memory[k]; } catch { return memory[k]; } },
  set(k, v) { memory[k] = v; try { localStorage.setItem('ll-' + k, v); } catch { /* private window */ } },
};
const VIEWS = ['choose', 'register', 'sign-in', 'code', 'forgot', 'new-password', 'shelf', 'books', 'account', 'privacy', 'about', 'request', 'order', 'pay', 'add-email', 'name'];

let lang = 'en';
async function speak(l) { if (LANGUAGES.includes(l) && await load(l)) lang = l; } // stays with the old language if the new one can't be fetched
const asked = new URLSearchParams(location.search), askedLang = asked.get('lang'), askedLearn = asked.get('learn'); // links from the pages made by seo/build.py: ?lang=sv&learn=ko. For this visit only, not remembered
if (asked.size) history.replaceState(null, '', location.pathname + location.hash);
await speak(LANGUAGES.includes(askedLang) ? askedLang : store.get('lang') || detect());
let gone = !!(store.get('gone') || GONE[store.get('course')] || GONE[store.get('picked')]); // this visitor came for a book that a newer one has replaced: a line says so
let told = false, replaced = []; // told: a signed-in reader has the line on the page now, or had it. It is shown once. replaced: the new books it is about, until the account knows them
const byLink = !!store.get('gone'); // by an old link to a chapter: read.js left the new book in `picked`
store.set('gone', '');
let course = COURSES[current(store.get('course'))] ? current(store.get('course')) : '';
let me = null, pending = null, message = '', timer = 0, busy = false, view = '', wishes = null, orders = null, paying = null, recovered = false, first = null, typedName = ''; // first: the reader's first name, '' when the account has none, null when not known yet (undefined: on its way). typedName: from the registration form, until the account is there to keep it. recovered: a code from the reader's own email was typed on this page
const t = (k, v = {}) => T[lang][k].replace(/\{(\w+)\}/g, (_, n) => RTL.includes(lang) ? `\u2068${esc(v[n])}\u2069` : esc(v[n])); // the marks keep an email address or price whole in right-to-left text

const dirOf = c => RTL.includes(c.from) ? 'rtl' : 'ltr'; // a book's own direction

/* covers */
const sample = c => `<p class="sample">${c.before}<button class="w" type="button" lang="${c.wordLang}" dir="${RTL.includes(c.learns) ? 'rtl' : 'ltr'}">${c.above ? `<ruby>${c.word}<rt lang="${c.aboveLang}">${c.above}</rt></ruby>` : c.word}</button>${c.after}</p>
    <p class="hint" aria-live="polite">${c.press}</p><button class="go" type="button">${c.go}</button>`;
function wire(box, id) { // the sample word can be heard, and the button starts the book
  const c = COURSES[id], w = box.querySelector('.w'), sound = new Audio();
  sound.preload = 'none'; sound.src = c.sound;
  w.addEventListener('click', () => {
    w.classList.add('on');
    box.querySelector('.hint').innerHTML = `<img src="${c.icon}" alt=""><span>${c.meaning}</span>`;
    sound.currentTime = 0; sound.play().catch(() => {});
  });
  box.querySelector('.go').addEventListener('click', () => start(id));
}
for (const [id, c] of Object.entries(COURSES)) {
  $('cover-' + id).insertAdjacentHTML('afterbegin', `<div class="words" dir="${dirOf(c)}"><div lang="${HTML_LANG[c.from]}"><h2>${c.title}</h2></div><p class="note"></p>
    <div class="rest" lang="${HTML_LANG[c.from]}"><p class="line">${c.line}</p>${sample(c)}</div></div>`);
  wire($('cover-' + id), id);
}
let trying = ''; // the book shown in the story sample at the top
function drawTry(mine) { // a few lines from one of the painted books in this language. With a single book its large cover already shows them
  const box = $('try'), ids = mine.filter(id => $('cover-' + id).classList.contains('painted'));
  box.hidden = view !== 'choose' || mine.length < 2 || !ids.length; if (box.hidden) { trying = ''; return; }
  const focused = box.contains(document.activeElement) && document.activeElement.dataset.try;
  if (!ids.includes(trying)) trying = ids[0];
  const c = COURSES[trying];
  box.innerHTML = `<img class="paint" src="${$('cover-' + trying).querySelector('.paint').getAttribute('src')}" alt="" width="864" height="1152">` +
    (ids.length > 1 ? `<div class="tabs" role="group" aria-label="${t('learn')}">${ids.map(id => `<button type="button" data-try="${id}" aria-pressed="${id === trying}"><bdi>${COURSES[id].book}</bdi></button>`).join('')}</div>` : '') +
    `<div class="words" lang="${HTML_LANG[c.from]}" dir="${dirOf(c)}"><p class="title">${c.book} ${original(c)}</p><p class="line">${c.line}</p>${sample(c)}</div>`;
  wire(box, trying); if (focused) box.querySelector(`[data-try="${trying}"]`).focus({ preventScroll: true });
}
const LEARNS = [...LANGUAGES, ...LEARN_ONLY].filter(c => !MIXED[c]);
let tongue = LEARNS.includes(askedLearn) ? askedLearn : ''; // the language to learn whose books are shown, for a reader with books in several languages: first the languages, then the books, so the page stays short however many books there are
function drawTongues(list) {
  const box = $('tongues'), learn = toLearn(); box.hidden = view !== 'choose' || list.length < 2; if (box.hidden) return;
  const focused = box.contains(document.activeElement); box.setAttribute('aria-labelledby', 'learnH');
  box.innerHTML = list.map(l => `<button type="button" value="${l}" aria-pressed="${l === tongue}">${capital(learn(l))}</button>`).join('');
  if (focused) box.querySelector(`[value="${tongue}"]`).focus({ preventScroll: true });
}
$('tongues').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tongue = b.value; trying = ''; draw(); } });
$('try').addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (b) { trying = b.dataset.try; arrange(); } });
const plain = s => s.normalize('NFD').replace(/\p{Mn}/gu, '').toLocaleLowerCase(); // so that "espanol" finds "español"
function search() { // all books, or those that hold every word typed
  const words = plain($('find').value).split(/\s+/).filter(Boolean); let found = 0;
  for (const li of $('more').querySelectorAll('li')) { li.hidden = !words.every(w => li.dataset.find.includes(w)); found += !li.hidden; }
  $('noFind').textContent = found ? '' : t('noFind'); $('noFind').hidden = !!found;
}
$('find').addEventListener('input', search);
function arrange() { // large covers for the books this visitor can read; below, a list of the same books and nothing else: no book told in another language (jerry, 2027-01-02). Who reads in several languages changes "I speak"
  const mine = [], work = [], learn = toLearn();
  for (const id in COURSES) { const own = COURSES[id].from === lang, here = own && !COURSES[id].section; if (own) (here ? mine : work).push(id); $('cover-' + id).classList.toggle('foreign', !here); }
  const spoken = new Intl.DisplayNames(['en'], { type: 'language' });
  $('more').querySelector('ul').innerHTML = [...mine, ...work].map(id => { const c = COURSES[id], l = HTML_LANG[c.from], { learns } = pairOf(id);
    const own = [learns].map(x => `${ownName(x)} ${spoken.of(x)}${{ fa: ' Farsi', bn: ' Bengali 孟加拉语', ur: ' 乌尔都语', uk: ' 乌克兰语', yue: ' 粤语 粵語 广东话 廣東話 白话 粤拼 Jyutping', my: ' 缅甸语 缅语 မြန်မာ Myanmar', km: ' 高棉语 柬埔寨语 ខ្មែរ Cambodian', lo: ' 老挝语 寮语 ລາວ Laotian' }[x] ?? ''}`).join(' '); // the search also finds a language by its own name and its English one
    return `<li data-course="${id}" data-find="${esc(plain(`${learn(learns)} ${c.book} ${c.original ?? ''} ${own}`))}"><span><b>${capital(learn(learns))}</b><bdi lang="${l}" dir="${dirOf(c)}">${c.book}</bdi> ${original(c)}</span><button class="go" type="button" data-book="${id}" lang="${l}">${c.go}</button></li>`; }).join('');
  const tongues = [...new Set(mine.map(id => pairOf(id).learns))];
  if (!tongues.includes(tongue)) tongue = mine.includes(course) ? pairOf(course).learns : tongues[0] ?? '';
  const single = mine.filter(id => pairOf(id).learns === tongue);
  for (const id in COURSES) { $('cover-' + id).classList.toggle('grouped', mine.includes(id) && !single.includes(id)); $('cover-' + id).classList.toggle('now', id === course); }
  search(); drawTry(single); drawTongues(tongues);
  for (const [name, on] of [['one', single.length === 1], ['two', single.length === 2], ['three', [3, 5, 6, 9].includes(single.length)]]) $('covers').classList.toggle(name, on); $('covers').classList.toggle('several', single.length > 1); $('more').open = !mine.length; $('covers').hidden = !mine.length && view === 'choose';
}
function turnTo(id) { // the signed-in reader takes out this book: it joins the reader's books and is the current one
  gone = false; course = me.course = id; store.set('course', id); removed.delete(id); if (!me.books.includes(id)) me.books.push(id);
  save(() => auth.setCourse(id)).catch(() => {});
}
const removed = new Set(); // books taken out of My books on this page: an answer that was already on its way must not bring them back
let saving = Promise.resolve(); // changes to the reader's books go to the server one after the other
const save = work => { const done = saving.then(work); saving = done.catch(() => {}); return done; };
async function start(id) { // a book that exists
  const c = COURSES[id]; wish(null); gone = false; store.set('after', '');
  if (!me) { course = id; store.set('course', id); }
  if (!store.get('lang') && !detect()) await speak(c.from); // a browser language the site doesn't speak: use the book's
  if (me) turnTo(id);
  else store.set('picked', id);
  go(me ? 'books' : 'register');
}

/* the two menus: open the book, or have a free first chapter made */
function wish(pair) { store.set('wish', pair ? pair.join('-') : ''); } // kept while the reader registers
function wished() { const [reads, ...rest] = (store.get('wish') || '').split('-'), learns = rest.join('-'); return learns === WORK ? canAskWork(reads) ? { reads, learns } : null : LANGUAGES.includes(reads) && LEARNS.includes(learns) && canLearn(reads, learns) ? { reads, learns } : null; } // business.js writes one too
const names = () => { const d = new Intl.DisplayNames([HTML_LANG[lang]], { type: 'language' }); return c => MIXED[c] ? mixedName(c, lang) : c === 'fa' && { en: 'Farsi', sv: 'farsi' }[textLang(lang)] || d.of(c); }; // the same word as in the books' own notes
const toLearn = () => { const n = names(); return c => c === 'zh' && MANDARIN[lang] ? `${n(c)} (${MANDARIN[lang]})` : n(c); }; // a language as something to learn: "Chinese (Mandarin)"
const capital = s => s.charAt(0).toLocaleUpperCase() + s.slice(1);
const pairName = ({ reads, learns }) => { if (learns === WORK) return `${t('work')}: ${pairName({ reads, learns: 'en' })}`; const d = names(), n = c => textLang(lang) === 'sv' ? d(c).toLocaleLowerCase('sv') : d(c); // Safari writes Swedish language names with a capital
  return T[lang].pair ? capital(t('pair', { reads: n(reads), learns: n(learns) })) : `${t('speak')}: ${n(reads)}. ${t('learn')}: ${n(learns)}.`; };
const bookFor = (reads, learns) => Object.keys(COURSES).find(id => COURSES[id].from === reads && (COURSES[id].learns ?? id) === learns);
function drawMenus() { // what the visitor speaks is also the language of the site; languages without a book are in the second menu
  const n = toLearn(), s = $('learns'), kept = s.value, options = LEARNS.filter(c => canLearn(lang, c) && !bookFor(lang, c)).map(c => [c, capital(n(c))]).sort((a, b) => a[1].localeCompare(b[1], HTML_LANG[lang]));
  s.replaceChildren(new Option(t('pick'), ''), ...options.map(([c, name]) => new Option(name, c))); s.value = options.some(o => o[0] === kept) ? kept : '';
  $('reads').value = lang; $('readsL').textContent = t('speak'); $('learnH').textContent = t('learn'); $('moreS').textContent = t('allBooks'); $('find').placeholder = t('find'); $('find').setAttribute('aria-label', t('find')); $('shareGo').textContent = t('share'); $('shareNote').textContent = '';
  $('learnsL').textContent = t('other'); $('learnsL').hidden = !Object.values(COURSES).some(c => c.from === lang); drawPair();
}
function drawPair() {
  const soon = (COMING[lang] ?? []).filter(c => !bookFor(lang, c)), n = toLearn(); // books being made for this reader: a press chooses the language in the menu below
  $('coming').hidden = view !== 'choose' || !soon.length; $('comingT').textContent = soon.length ? t('coming') : ''; // needs the word 'coming' in the texts of every language named in COMING
  $('coming').querySelector('div').innerHTML = soon.map(c => `<button type="button" value="${c}" aria-pressed="${c === $('learns').value}">${capital(n(c))}</button>`).join('');
  const ready = !!$('learns').value;
  $('pairGo').hidden = !ready; $('pairGo').textContent = t('request'); $('pairNote').textContent = ready ? t('notYet') : '';
}
for (const menu of ['lang', 'reads']) $(menu).replaceChildren(...LANGUAGES.map(c => new Option(capital(ownName(c)), c)).sort((a, b) => a.text.localeCompare(b.text)));
$('pair').addEventListener('change', drawPair);
$('shareGo').addEventListener('click', async () => { // the visitor's own share menu, or a copied address; nothing from any social network
  const url = 'https://mipika.com/', note = $('shareNote'); note.textContent = '';
  if (navigator.share) try { return await navigator.share({ title: t('ask'), url }); } catch (x) { if (x.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); note.textContent = t('copied'); } catch { note.textContent = url; }
});
$('coming').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('learns').value = b.value; drawPair(); $('pair').scrollIntoView({ block: 'center' }); $('pairGo').focus({ preventScroll: true }); });
for (const b of document.querySelectorAll('header .to')) b.addEventListener('click', () => { // the menu leads to a part of the front page
  const there = () => { const x = $(b.dataset.to); if (x.id === 'more') x.open = true; x.scrollIntoView({ block: 'start' }); if (x.id === 'more') $('moreS').focus({ preventScroll: true }); };
  if (view === 'choose') return there();
  addEventListener('hashchange', () => setTimeout(there, 60), { once: true }); go('choose');
});
if (!CSS.supports('color', 'light-dark(#000,#fff)')) $('theme').hidden = true; // older browsers follow the phone's own setting
$('theme').addEventListener('click', () => {
  const root = document.documentElement, dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark'; store.set('theme', root.dataset.theme); // early.js sets it again on the next visit
});
$('more').addEventListener('click', e => { const b = e.target.closest('[data-book]'); if (b) start(b.dataset.book); });
$('pair').addEventListener('submit', async e => {
  e.preventDefault(); if ($('pairGo').hidden || busy) return;
  wish([lang, $('learns').value]);
  if (!me) return go('register');
  busy = true; try { await enter(); } finally { busy = false; }
});
async function enter(fresh) { // fresh: just registered with a phone number, which is shown once more because nothing else checks it
  // where a reader lands after signing in, or after a request
  await signedIn(); pending = null;
  if (me) try { first = typedName ? await auth.setName(typedName) : await auth.myName(); typedName = ''; } catch { first = null; } // the name must not keep anybody out. If it got lost it is asked for later
  if (first === '' && !store.get('noname') && !wished()) { next = fresh; return go('name'); } // registered before there was a field for it: asked once, then on to where the reader was going. Somebody who asks for a new book is not stopped: the request is sent first, and the line above the books asks for the name
  return onwards(fresh);
}
let next = false;
async function onwards(fresh) {
  if (store.get('after') === 'children') { store.set('after', ''); store.set('picked', ''); return location.assign('children.html'); } // came from the children's page
  if (store.get('after') === 'company') { store.set('after', ''); store.set('picked', ''); return location.assign('company.html'); } // came from the company page, often with an invitation
  const picked = current(store.get('picked')), w = wished(); store.set('picked', '');
  const chose = me && COURSES[picked];
  if (chose) turnTo(picked); // the book chosen just before signing in wins over the one last read
  if (!w && me && !course) message = signedInAs(); // registered before choosing a book: the front page says that it worked
  if (fresh && me) message = signedInAs();
  if (!w) return go(!chose && me?.books.length > 1 ? 'shelf' : course ? 'books' : 'choose');
  try { await auth.requestLanguage(w.reads, w.learns); wish(null); } catch (x) { if (x.message === 'too_many_requests') wish(null); message = T[lang].err[x.message] || T[lang].err.other; }
  wishes = await auth.myRequests().catch(() => null); go('request');
}

/* ordering a complete book: a rehearsal, no money moves */
const pairOf = id => ({ reads: COURSES[id].from, learns: COURSES[id].learns ?? id });
const codeOf = id => COURSES[id].second ? id : ''; // a further book for the same two languages is ordered under its own code
const ordered = (id = course) => { const b = pairOf(id); return orders?.find(o => o.reads === b.reads && o.learns === b.learns && o.book === codeOf(id)); };
const methodName = m => m === 'card' ? t('card') : lang === 'zh' && CHINESE[m] || lang === 'ja' && m === 'konbini' && 'コンビニ' || METHODS[m];
const orderLang = () => T[lang].orderT !== T.en.orderT ? HTML_LANG[lang] : 'en'; // the test order exists only in the languages books are written in
const countryName = c => new Intl.DisplayNames([orderLang()], { type: 'region' }).of(c);
const HOME_COUNTRY = { qse: 'SE', zh: 'CN', sv: 'SE', es: 'ES', fr: 'FR', de: 'DE', it: 'IT', sw: 'KE', fa: 'SE', ja: 'JP', fil: 'PH', hi: 'IN', id: 'ID', ur: 'PK', pt: 'BR', bn: 'BD', ar: 'SA', vi: 'VN', tr: 'TR', th: 'TH', ko: 'KR', uk: 'UA', pl: 'PL', ms: 'MY', ro: 'RO', nl: 'NL', cs: 'CZ', el: 'GR', he: 'IL', hu: 'HU', da: 'DK', fi: 'FI', no: 'NO' }; // the first suggestion when the browser names no country
const choice = () => paying ??= { country: COUNTRIES.find(c => navigator.language.endsWith('-' + c)) ?? HOME_COUNTRY[lang] ?? 'US', method: '' };
const drawMethods = () => methodsIn(choice().country).map((m, i) => `<label class="way"><input type="radio" name="way" value="${m}"${(paying.method ? paying.method === m : !i) ? ' checked' : ''}><span>${methodName(m)}</span></label>`).join('');
const bookLine = () => `<p class="total"><span lang="${HTML_LANG[COURSES[course].from]}" dir="${dirOf(COURSES[course])}">${COURSES[course].book} ${original(COURSES[course])}</span><b>${PRICE}</b></p>`;
async function loadOrders() {
  try { orders = await auth.myOrders(); } catch (x) { return fail(x.message); }
  if (view === 'order' || view === 'books') redraw();
}
async function loadShelf() {
  try {
    let [o, w, u] = await Promise.all([auth.myOrders(), auth.myRequests(), auth.freshUser()]);
    orders = o; wishes = w; u = renewed(u); if (me && u) me = { ...u, books: [...new Set([...me.books, ...u.books])].filter(id => !removed.has(id)) };
  } catch (x) { return fail(x.message); }
  if (view === 'shelf') redraw();
}
async function loadName() { // for a reader who is still signed in from before. Without an answer the page simply says nothing about it
  first = undefined; const was = me; let n = null; try { n = await auth.myName(); } catch { /* next time */ } if (me !== was && me?.email + me?.phone !== was?.email + was?.phone) return; first = n;
  if (view === 'account' && n !== null || ['shelf', 'books'].includes(view) && n === '') redraw(); else if (view === 'name' && n) show();
}
async function loadWishes() {
  try { wishes = await auth.myRequests(); } catch (x) { return fail(x.message); }
  if (view === 'request') redraw();
}

/* pages */
const firstOf = id => `read.html?book=${id}&amp;chapter=1`; // free, but only for a reader with an account. c.chapter is the open page about the book
const isOpen = id => !!COURSES[id].chapters && !auth.preview; // chapters 2 to 10 are on the server
const email = () => `<div class="field"><label for="email">${t('email')}</label><input id="email" type="email" dir="ltr" autocomplete="email" autocapitalize="none" spellcheck="false" value="${esc(pending?.email ?? '')}"></div>`;
// Registering and signing in: with a phone number or with an email address. Asian languages start with the phone number, and the last choice is remembered
let way = ['phone', 'email'].includes(store.get('way')) ? store.get('way') : '';
const byPhone = () => (pending?.email ? 'email' : way || (PHONE_FIRST.includes(lang) ? 'phone' : 'email')) === 'phone';
const country = () => DIAL[store.get('country')] ? store.get('country') : homeOf(lang);
const nameOf = u => u.phone && !u.email ? pretty(u.phone) : u.email;
const whole2 = s => RTL.includes(lang) ? `\u2066${s}\u2069` : s; // a number or address stays in one piece in right-to-left text
const signedInAs = () => T[lang].accountP.replace('{email}', () => whole2(nameOf(me)));
const regions = () => { const d = new Intl.DisplayNames([HTML_LANG[lang]], { type: 'region' }); return Object.keys(DIAL).map(c => [c, d.of(c)]).sort((a, b) => a[1].localeCompare(b[1], HTML_LANG[lang])); };
const who = isNew => `<div class="ways" role="group">${['phone', 'email'].map(w => `<button type="button" data-do="way" data-way="${w}" aria-pressed="${(w === 'phone') === byPhone()}">${t(w)}</button>`).join('')}</div>` + (!byPhone() ? email() :
  `<div class="field"><label for="region">${t('region')}</label><select id="region" autocomplete="tel-country-code">${regions().map(([c, n]) => `<option value="${c}"${c === country() ? ' selected' : ''}>${esc(n)} \u200e+${DIAL[c]}</option>`).join('')}</select></div>
  <div class="field"><label for="phone">${t('phone')}</label><input id="phone" type="tel" dir="ltr" inputmode="tel" autocomplete="tel-national" maxlength="40" value="${esc(pending?.typed ?? '')}"${isNew ? ' aria-describedby="hint"' : ''}>${isNew ? `<div class="small" id="hint">${t('phoneHint')}</div>` : ''}</div>`);
const typedPhone = () => { const n = clean($('phone').value, $('region').value); if (!n) fail('phone', 'phone'); else { store.set('country', $('region').value); store.set('way', way = 'phone'); } return n; };
const nameField = () => `<div class="field"><label for="firstName">${t('firstName')}</label><input id="firstName" type="text" dir="auto" autocomplete="given-name" autocapitalize="words" spellcheck="false" maxlength="30" aria-describedby="nameWhy" value="${esc(typedName)}"><div class="small" id="nameWhy">${t('nameWhy')}</div></div>`;
const goodName = () => { const n = tidy($('firstName').value, HTML_LANG[lang]); if (!n) fail('name', 'firstName'); return n; };
const MAIL = CONTACT.match(/[^\s,]+@[^\s,]+/)?.[0] ?? 'hello@mipika.com';
const nameLine = () => first == null ? '' : first ? `<p id="myName">${esc(T[lang].nameIs).replace('{name}', () => `<b><bdi>${esc(first)}</bdi></b>`).replace('{mail}', () => `<a href="mailto:${MAIL}" dir="ltr">${MAIL}</a>`)}</p>` : `<p id="myName"><a href="#name">${t('nameT')}</a></p>`;
const password = (isNew, label = 'password') => `<div class="field"><label for="password">${t(label)}</label><div class="pw"><input id="password" type="password" dir="ltr" autocomplete="${isNew ? 'new' : 'current'}-password"${isNew ? ' aria-describedby="rule"' : ''}><button class="plain" type="button" data-do="show" aria-pressed="false">${t('show')}</button></div>${isNew ? `<div class="small" id="rule">${t('rule')}</div>` : ''}</div>`;
const form = (body, button) => `<form novalidate>${body}<p class="err" id="err" role="alert"></p><button class="go" id="submit">${t(button)}</button></form>`;
const onlyFirst = id => !COURSES[id].chapters; // the other nine are written when somebody has ordered the complete book; until then an order opens nothing
const orderText = k => (orderLang() === 'en' ? T.en : T[lang])[k]; // for pages that are in English where the test order is not translated
const whole = () => { const o = ordered();
  return (!orders ? '' : o ? `<p class="buy">${t('wholeSaved')}</p>` : `<p class="buy">${t('wholeP', { price: PRICE })}</p><p><a class="go" href="#order">${t('whole')}</a></p>`) + `<p class="err" id="err" role="alert"></p>` + (o ? `<p class="also"><a href="#order">${t('orderMine')}</a></p>` : ''); };
const rest = (c, l) => { // chapters 2 to 10: links once the book is bought, otherwise only their titles and the price
  const bought = ordered();
  return (bought || !orders ? '' : `<p class="buy">${t('costs', { price: PRICE })}</p><p><a class="go" href="#order">${t('orderLink')}</a></p>`) +
    `<ol class="chapters${bought ? '' : ' locked'}" start="2" lang="${l}" dir="${dirOf(c)}">${c.chapters.map((name, i) => `<li>${bought ? `<a href="read.html?book=${course}&amp;chapter=${i + 2}" target="_blank" rel="noopener">${name}</a>` : `<span>${name}</span>`}</li>`).join('')}</ol><p class="err" id="err" role="alert"></p>` +
    (!bought ? '' : bought.company ? `<p class="also"><a href="company.html">${t('firmPays', { company: bought.company })}</a></p>` : `<p class="also"><a href="#order">${t('orderMine')}</a></p>`);
};
const besides = () => { // the other books in the same two languages: a reader who has one of them always finds the other
  const mine = pairOf(course), ids = Object.keys(COURSES).filter(id => id !== course && COURSES[id].from === COURSES[course].from && pairOf(id).learns === mine.learns && shownTo(lang)(id));
  return ids.map(id => { const c = COURSES[id]; return `<p class="beside"><a href="#books" data-do="book" data-book="${id}"><img src="${$('cover-' + id).querySelector('.paint').getAttribute('src')}" alt="" width="864" height="1152"><span><b lang="${HTML_LANG[c.from]}"><bdi dir="${dirOf(c)}">${c.book}</bdi> ${original(c)}</b>${orders && ordered(id) ? `<small>${t('bought')}</small>` : ''}</span></a></p>`; }).join(''); };
let lookedOpen; // whether the reader has opened or closed the list of other books
const PAGES = {
  register: () => `<h2>${t('registerT')}</h2><p>${store.get('after') === 'company' ? t('firmReg') : wished() ? t('registerWish', { pair: pairName(wished()) }) : t('registerAll', { price: PRICE })}</p>` + form(nameField() + who(true) + password(true) +
    `<label class="tick"><input type="checkbox" id="agree"><span>${t('agree')}</span></label><p class="under"><a href="#privacy">${t('readPrivacy')}</a></p>`, 'register') +
    `<p class="also">${t('have')} <a href="#sign-in">${t('signIn')}</a></p>`,
  'sign-in': () => `<h2>${t('signInT')}</h2>` + form(who(false) + password(false), 'signIn') +
    `<p class="also"><a href="#forgot">${t('forgot')}</a></p><p>${t('none')} <a href="#register">${t('register')}</a></p>`,
  code: () => `<h2>${t('codeT')}</h2><p>${t(pending.type === 'recovery' ? 'codePReset' : 'codeP', pending)}</p>${auth.preview ? `<p class="ok">${t('previewCode')}</p>` : ''}` +
    form(`<div class="field"><label for="code">${t('code')}</label><input id="code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></div>`, 'confirm') +
    `<p class="also"><button class="plain" type="button" id="resend" data-do="resend"></button></p>${pending.type === 'email_change' ? `<p><a href="#account">${t('back')}</a></p>` : `<p class="small">${t(pending.type === 'recovery' ? 'codeHelpReset' : 'codeHelp')}</p>`}${pending.type === 'email_change' ? '' : pending.type === 'recovery' && !me ? `<p>${t('none')} <a href="#register">${t('register')}</a></p>` : `<p><a href="#sign-in">${t('signIn')}</a></p>`}`,
  name: () => `<h2>${t('nameT')}</h2>` + form(nameField(), 'confirm') + `<p class="also"><button class="plain" type="button" data-do="noname">${t('nameLater')}</button></p>`,
  forgot: () => `<h2>${t('forgotT')}</h2><p>${t('forgotP')}</p>` + form(email(), 'send') + (me?.email ? '' : `<p class="small">${t('forgotPhone')}</p>`) + (me ? '' : `<p class="also">${t('none')} <a href="#register">${t('register')}</a></p>`) + `<p class="also"><a href="${me ? '#account' : '#sign-in'}">${t('back')}</a></p>`,
  'new-password': () => `<h2>${t('newT')}</h2>` + form((onlyPhone() ? `<div class="field"><label for="old">${t('oldPassword')}</label><input id="old" type="password" dir="ltr" autocomplete="current-password"></div>` : '') + password(true, 'newPassword'), 'save') + (onlyPhone() ? `<p class="also"><a href="#account">${t('back')}</a></p>` : ''),
  'add-email': () => `<h2>${t('addEmail')}</h2><p>${t('addEmailP')}</p>` + form(email(), 'send') + `<p class="also"><a href="#account">${t('back')}</a></p>`,
  shelf: () => { // the book last read and the bought ones, large. Every other book this reader has opened is in a closed list below, where it can be removed (jerry, 2027-01-02)
    const last = id => id === current(me.course), all = Object.keys(COURSES).filter(id => me.books.includes(id) || ordered(id));
    const mine = all.filter(id => last(id) || ordered(id)).sort((a, b) => last(b) - last(a)), looked = all.filter(id => !mine.includes(id));
    const card = id => { const c = COURSES[id], l = HTML_LANG[c.from], bought = ordered(id), at = me.at[id];
      const to = (href, label, cls = 'go') => `<a class="${cls}" href="${href}" data-do="book" data-book="${id}"${/^(http|read)/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
      return `<li class="mine" data-course="${id}"><h3 lang="${l}">${to('#books', `<bdi dir="${dirOf(c)}">${c.book}</bdi> ${original(c)}`, 'title')}</h3><p>${pairName(pairOf(id))}</p>` +
        (onlyFirst(id) ? `<p class="state">${bought ? t('wholeSaved') : ''}</p><p class="row">${to(firstOf(id), t('chapter1'))}${bought || auth.preview ? '' : to('#order', t('whole'), 'buyit')}</p>`
          : bought ? `<p class="state">${bought.company ? t('firmPays', { company: bought.company }) : t('bought')}</p><p class="row">${at ? to(`read.html?book=${id}&amp;chapter=${at}`, t('goOn', { n: lang === 'fa' ? at.toLocaleString('fa') : at })) : to('#books', t('openBook'))}</p>`
          : `<p class="state">${isOpen(id) ? t('costs', { price: PRICE }) : ''}</p><p class="row">${to(firstOf(id), t('chapter1'))}${isOpen(id) ? to('#order', t('orderLink'), 'buyit') : ''}</p>`) + '</li>'; };
    return `<h2>${t('books')}</h2><p>${t('shelfP', { price: PRICE })}</p>` + (!orders ? `<p>${t('wait')}</p>` : `<ul class="shelf${mine.length > 4 ? ' many' : ''}">${mine.map(card).join('')}</ul>` + (!looked.length ? '' : `<details class="looked"${lookedOpen ?? !mine.length ? ' open' : ''}><summary>${t('looked')} (${looked.length.toLocaleString(HTML_LANG[lang])})</summary><ul>${looked.map(id => { const c = COURSES[id], name = `<bdi lang="${HTML_LANG[c.from]}" dir="${dirOf(c)}">${c.book}</bdi> ${original(c)}`;
        return `<li data-course="${id}"><span><a href="#books" data-do="book" data-book="${id}">${name}</a><small>${pairName(pairOf(id))}</small></span><button class="plain" type="button" data-do="remove" data-book="${id}" aria-label="${esc(`${T[lang].remove}: ${c.book}. ${pairName(pairOf(id))}`)}">${t('remove')}</button></li>`; }).join('')}</ul></details>`)) +
      (wishes?.length ? `<h3><a href="#request">${t('requestsT')}</a></h3><ul class="coming">${wishes.map(w => `<li>${pairName(w)}</li>`).join('')}</ul>` : '') +
      `<p class="err" id="err" role="alert"></p><p class="more"><a class="go" href="#">${t('other')}</a></p>`; },
  books: () => { const c = COURSES[course], l = HTML_LANG[c.from], beside = besides(), up = !ordered() && beside.includes('<small>'); // a bought book stands above one that is not bought
    return `${up ? beside : ''}<h2 lang="${l}"><bdi dir="${dirOf(c)}">${c.book}</bdi> ${original(c)}</h2><p class="bookline" lang="${l}"><bdi dir="${dirOf(c)}">${c.line}</bdi></p><p><a class="go" href="${firstOf(course)}" target="_blank" rel="noopener">${t('chapter1')}</a></p>${isOpen(course) ? rest(c, l) : auth.preview ? `<p class="small">${t('rest')}</p>` : whole()}${up ? '' : beside}<p><a href="#">${t('other')}</a></p>`; },
  order: () => orders && ordered()?.company ? `<h2 lang="${HTML_LANG[COURSES[course].from]}">${COURSES[course].book} ${original(COURSES[course])}</h2><p>${t('firmPays', { company: ordered().company })}</p><p class="small" data-order="${course}"></p><p class="err" id="err" role="alert"></p><p class="row"><a class="go" href="company.html">${t('firm')}</a></p><p class="also"><a href="#books">${t('back')}</a></p>`
    : `<h2>${onlyFirst(course) ? orderText('whole') : t('orderT')}</h2><p class="test">${onlyFirst(course) ? t('wholeTest') : t('orderTest')}</p>` + (!orders ? `<p>${t('wait')}</p><p class="err" id="err" role="alert"></p>` : bookLine() + (ordered() ?
    `<p>${onlyFirst(course) ? orderText('wholeSaved') : t('orderSaved', { way: methodName(ordered().method), country: countryName(ordered().country) })}</p><p class="small" data-order="${course}"></p><p class="err" id="err" role="alert"></p><p class="row"><button class="plain" type="button" data-do="unorder">${onlyFirst(course) ? orderText('takeBack') : t('orderDrop')}</button></p>`
    : form(`<div class="field"><label for="country">${t('country')}</label><select id="country">${COUNTRIES.map(c => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], orderLang())).map(([c, n]) => `<option value="${c}"${c === choice().country ? ' selected' : ''}>${n}</option>`).join('')}</select></div><fieldset><legend>${t('ways')}</legend><div id="ways">${drawMethods()}</div></fieldset>`, 'toPay')))
    + `<p class="also"><a href="#books">${t('back')}</a></p>`,
  pay: () => `<h2>${methodName(paying.method)}</h2><p class="test">${t('payTest')}</p>${bookLine()}<p>${paying.method === 'card' ? t('payCard') : t('payP', { way: methodName(paying.method) })}</p>` + form('', 'payYes') + `<p class="also"><button class="plain" type="button" data-do="unpaid">${t('payNo')}</button></p>`,
  request: () => `<h2>${t('requestsT')}</h2>` + (!wishes ? `<p>${t('wait')}</p>` : wishes.length ? `<p>${t('requestsP')}</p>${onlyPhone() ? `<p>${t('addEmailP')}</p><p><a href="#add-email">${t('addEmail')}</a></p>` : ''}<ul class="chapters wishes">${wishes.map((w, i) => `<li><span>${pairName(w)}</span><button class="plain" type="button" data-do="drop" data-i="${i}" aria-label="${t('takeBack')}: ${pairName(w)}">${t('takeBack')}</button></li>`).join('')}</ul>` : `<p>${t('noRequests')}</p>`) +
    `<p class="err" id="err" role="alert"></p><p class="also"><a href="#">${t('another')}</a></p>`,
  account: () => `<h2>${t('account')}</h2><p>${esc(signedInAs())}</p>${nameLine()}${onlyPhone() ? `<p>${t('addEmailP')}</p><p><a href="#add-email">${t('addEmail')}</a></p>` : ''}<p class="row"><button class="go" type="button" data-do="out">${t('signOut')}</button><button class="plain" type="button" data-do="change">${t('changePw')}</button></p><p><a href="children.html">${t('kids')}</a></p><p><a href="company.html">${t('firm')}</a></p><p><a href="#request">${t('requestsT')}</a></p>
    <p class="also"><button class="plain" type="button" data-do="data">${t('dl')}</button></p>
    <p class="also"><button class="plain" type="button" data-do="ask-delete">${t('del')}</button></p><div id="sure" hidden><p>${t(onlyPhone() ? 'delPhone' : 'delP')}</p><p class="row"><button class="go danger" type="button" data-do="delete">${t('delYes')}</button><button class="plain" type="button" data-do="keep">${t('cancel')}</button></p></div><p class="err" id="err" role="alert"></p>`,
  about: () => `<h2>${t('about')}</h2><div class="prose"><p><a href="#privacy">${t('readPrivacy')}</a></p><h3>${t('voices')}</h3><p lang="en">${VOICES}</p><h3>${t('speech')}</h3><p lang="en">${SPEECH}</p><p lang="en">${STORIES}</p></div><p class="also"><button class="plain" type="button" data-do="back">${t('back')}</button></p>`,
  privacy: () => `<h2>${t('privacy')}</h2><div class="prose">${T[lang].policy.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('')}<h3>${t('contact')}</h3><p>${CONTACT ? `${esc(CONTACT)}<br>${t('who')}` : t('noContact')}</p></div><p class="also"><button class="plain" type="button" data-do="back">${t('back')}</button></p>`,
};

const onlyPhone = () => !!me && !me.email; // no address to send a code to
const go = v => { const h = v === 'choose' ? '' : v; if (location.hash.slice(1) === h) show(); else location.hash = h; };
function allowed(v) { // which page a visitor may see right now
  if (!VIEWS.includes(v)) return 'choose';
  if (v === 'new-password' && me?.email && !recovered) v = 'account'; // typing the address is not enough: only a code sent to the reader's email leads here
  if (me && store.get('child') && !['choose', 'privacy', 'about', 'forgot', 'code', 'new-password'].includes(v)) { location.replace('children.html?lock&to=' + (v === 'account' ? 'account' : 'books')); return 'choose'; } // a child is using this browser: the parent's password opens the account (children.js)
  if (['shelf', 'books', 'account', 'new-password', 'request', 'order', 'pay', 'add-email', 'name'].includes(v) && !me) return 'sign-in';
  if (v === 'name' && first) return 'account'; // it can't be changed
  if (['register', 'sign-in'].includes(v) && me) return 'shelf';
  if (v === 'books' && !course) return 'shelf';
  if (v === 'code' && !pending?.type) return me ? 'account' : 'sign-in';
  if (v === 'add-email' && me.email) return 'account';
  if (['books', 'order', 'pay'].includes(v) && !course) return 'choose';
  if (v === 'pay' && !paying?.method) return 'order';
  return v;
}
function draw(moved) {
  document.documentElement.lang = HTML_LANG[lang]; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
  document.body.dataset.view = view; document.body.dataset.course = view === 'shelf' ? '' : course;
  setMenu($('lang'), lang); $('lang').setAttribute('aria-label', t('menu'));
  $('ask').textContent = t('ask'); $('pitch').textContent = t('pitch'); $('first').textContent = view === 'choose' ? message : ''; $('first').hidden = !$('first').textContent; $('preview').textContent = t('preview'); $('preview').hidden = !auth.preview;
  $('navSign').textContent = t('signIn'); $('navSign').hidden = !!me || view === 'sign-in';
  $('navBook').textContent = t('books'); $('navBook').hidden = !me || view === 'shelf';
  $('navAccount').textContent = t('account'); $('navAccount').hidden = !me || view === 'account';
  const kid = !!me && !!store.get('child') && store.get('child') !== 'nobody'; $('out').textContent = $('kidIn').lastElementChild.textContent = t('signOut'); $('out').hidden = !me || kid; $('kidIn').hidden = !kid; $('kidIn').firstElementChild.textContent = t('kidIn');
  arrange(); drawMenus(); for (const id of ['hero', 'learnH', 'facts', 'pair', 'more', 'share']) $(id).hidden = view !== 'choose'; document.querySelector('header [data-to=more]').hidden = $('more').querySelectorAll('li').length < 2; $('more').hidden ||= $('more').querySelectorAll('li').length < 2; /* the large cover already shows a single book */ $('lang').hidden = view === 'choose';
  $('footAbout').textContent = t('about'); $('who').hidden = view !== 'choose'; $('toAdults').lastElementChild.textContent = t('adults'); $('toWork').lastElementChild.textContent = t('work'); for (const [id, page] of [['toWork', 'business.html'], ['toChildren', 'children.html']]) $(id).setAttribute('href', carry(page, lang, store.get('lang'))); $('toChildren').lastElementChild.textContent = t('kids');
  const [toBooks, toPrice] = document.querySelectorAll('header .to'); toBooks.textContent = t('allBooks'); toPrice.textContent = t('price');
  $('theme').setAttribute('aria-label', t('theme')); $('theme').title = T[lang].theme;
  $('priceT').textContent = t('priceT'); $('priceP').textContent = T[lang].costs.replace('{price}', PRICE); $('privT').textContent = t('privT'); $('privGo').textContent = t('readPrivacy');
  const named = !$('tongues').hidden; // the pressed button above the covers names the language
  for (const id in COURSES) { const n = $('cover-' + id).querySelector('.note'); const own = view === 'choose'; // on the front page the language is already chosen, so the book's name says more
    n.innerHTML = own ? `${named ? '' : COURSES[id].book} ${original(COURSES[id])}` : esc(COURSES[id].note[textLang(lang)] ?? pairName(pairOf(id))); n.dir = own ? dirOf(COURSES[id]) : document.documentElement.dir;
    const h = $('cover-' + id).querySelector('h2'); h.textContent = !own ? COURSES[id].title : named ? COURSES[id].book : capital(toLearn()(pairOf(id).learns)); }
  const p = $('panel'); p.hidden = view === 'choose';
  const english = ['order', 'pay'].includes(view) && orderLang() === 'en'; p.lang = english ? 'en' : ''; p.dir = english ? 'ltr' : '';
  p.innerHTML = view === 'choose' ? '' : (message ? `<p class="ok" role="status">${esc(message)}</p>` : '') + (gone && ['shelf', 'books', 'register', 'sign-in'].includes(view) ? `<p class="ok" id="gone">${t('gone')}</p>` : '') + (first === '' && !store.get('noname') && ['shelf', 'books'].includes(view) ? `<p id="askName"><a href="#name">${t('nameT')}</a><br><span class="small">${t('nameWhy')}</span></p>` : '') + PAGES[view]();
  const looked = p.querySelector('.looked'); if (looked) looked.addEventListener('toggle', () => { if (looked.isConnected) lookedOpen = looked.open; });
  if (me && $('gone')) { told = true; if (replaced.length) { const ids = replaced; replaced = []; save(() => auth.keepBooks(ids)).catch(() => {}); } } // not on the next visit, and not on another device either
  if (view === 'code') tick();
  if (view === 'order') fillOrders(p, orderLang() === 'en' ? 'en' : lang);
  if (view === 'request' && !wishes) loadWishes();
  if (view === 'shelf' && moved) loadShelf();
  if (['shelf', 'books', 'account', 'name'].includes(view) && first === null) loadName();
  if ((view === 'order' || view === 'books') && !orders) loadOrders();
}
const redraw = () => { message = $('panel').querySelector('.ok[role=status]')?.textContent ?? ''; draw(); message = ''; }; // something arrived from the server while the page stands there: a line such as "the test purchase is finished" stays
function show() {
  const want = location.hash.slice(1) || 'choose', v = allowed(want), first = !view, moved = v !== view;
  if (v !== want) history.replaceState(null, '', v === 'choose' ? location.pathname + location.search : '#' + v);
  const change = () => { if (moved && told) gone = false; view = v; draw(moved); message = ''; if (moved) scrollTo(0, 0); };
  if (moved && !first && document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) { const x = document.startViewTransition(change); x.ready.catch(() => {}); x.updateCallbackDone.then(focusPage); } // a quick second click skips the first animation
  else { change(); if (moved && !first) focusPage(); }
}
const focusPage = () => { if (view !== 'choose') $('panel').focus({ preventScroll: true }); };
function tick() {
  clearInterval(timer);
  const f = () => { const b = $('resend'), s = pending ? Math.ceil((pending.sent + 60000 - Date.now()) / 1000) : 0; if (!b || !pending) return clearInterval(timer);
    b.disabled = s > 0; b.textContent = s > 0 ? t('resendIn', { s }) : t('resend'); if (s <= 0) clearInterval(timer); };
  timer = setInterval(f, 1000); f();
}

/* what the forms and buttons do */
const fail = (code, field) => { const e = $('err'); if (e) e.textContent = T[lang].err[code] || T[lang].err.other; if (field) { $(field).setAttribute('aria-invalid', 'true'); $(field).focus(); } };
function renewed(u) { // a reader of a book that has been replaced sees the new one, and once a line about it
  if (!u) return u;
  if (!told) { replaced = [...new Set(u.books.filter(id => GONE[id]).map(current))].filter(id => !u.books.includes(id)); gone ||= !!replaced.length; }
  return { ...u, course: current(u.course), books: [...new Set(u.books.map(current))] };
}
const signedIn = async () => { const was = me; me = renewed(await auth.user()); if (!was) removed.clear(); if (COURSES[me?.course]) { course = me.course; store.set('course', course); } };
const SUBMIT = {
  async register() {
    const called = goodName(); if (!called) return;
    const byNumber = byPhone(), n = byNumber && typedPhone(), e = byNumber ? '' : $('email').value.trim(), p = $('password').value;
    if (byNumber && !n) return;
    if (!byNumber && !/^\S+@\S+\.\S+$/.test(e)) return fail('email', 'email');
    if (p.length < 8) return fail('short', 'password');
    if (!$('agree').checked) return fail('agree', 'agree');
    typedName = called;
    if (byNumber) {
      const typed = $('phone').value;
      if (!await auth.registerPhone(n, p, course, textLang(lang))) { pending = { typed }; message = T[lang].takenPhone.replace('{phone}', () => whole2(pretty(n))); return go('sign-in'); }
      return enter(true);
    }
    store.set('way', way = 'email');
    if (!await auth.register(e, p, course, textLang(lang))) { pending = { email: e }; message = T[lang].taken.replace('{email}', () => RTL.includes(lang) ? `\u2068${e}\u2069` : e); return go('sign-in'); } // the address is filled in there, and a new password can be chosen from there
    pending = { email: e, type: 'signup', sent: Date.now() }; go('code');
  },
  async 'sign-in'() {
    const p = $('password').value;
    if (byPhone()) {
      const n = typedPhone(); if (!n) return;
      if (!p) return fail('phone_credentials', 'password');
      try { await auth.signIn({ phone: n }, p); } catch (x) { throw x.message === 'invalid_credentials' ? new Error('phone_credentials') : x; }
      return enter();
    }
    const e = $('email').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(e)) return fail('email', 'email');
    if (!p) return fail('invalid_credentials', 'password');
    store.set('way', way = 'email');
    try { await auth.signIn({ email: e }, p); } catch (x) {
      if (x.message !== 'email_not_confirmed') throw x;
      await auth.resend(e, 'signup'); // registered but never confirmed: send a fresh code
      pending = { email: e, type: 'signup', sent: Date.now() }; return go('code');
    }
    await enter();
  },
  async code() {
    const c = $('code').value.replace(/\s/g, '');
    if (!/^\d{6}$/.test(c)) return fail('code', 'code');
    const { type, email: e } = pending;
    await auth.confirmCode(e, c, type);
    if (type === 'email_change') { await signedIn(); pending = null; message = T[lang].emailAdded; return go('account'); }
    if (type !== 'recovery') return enter();
    await signedIn(); pending = null; recovered = true; go('new-password');
  },
  async name() { const n = goodName(); if (!n) return; first = await auth.setName(n); typedName = ''; await onwards(next); },
  async forgot() {
    const e = $('email').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(e)) return fail('email', 'email');
    await auth.sendReset(e); pending = { email: e, type: 'recovery', sent: Date.now() }; go('code');
  },
  async 'add-email'() {
    const e = $('email').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(e)) return fail('email', 'email');
    await auth.addEmail(e); pending = { email: e, type: 'email_change', sent: Date.now() }; go('code');
  },
  async order() { paying.method = document.querySelector('[name=way]:checked').value; go('pay'); },
  async pay() {
    const { reads, learns } = pairOf(course);
    await auth.testOrder(reads, learns, codeOf(course), paying.country, paying.method);
    orders = await auth.myOrders(); paying = null; message = onlyFirst(course) ? '' : t('payDone'); go('books'); // the page of a book with one chapter says it itself
  },
  async 'new-password'() {
    const p = $('password').value; if (p.length < 8) return fail('short', 'password');
    if (onlyPhone() && !await auth.confirmPassword($('old').value)) return fail('phone_credentials', 'old'); // nobody else at an open screen can change it
    await auth.newPassword(p); recovered = false; message = t('saved'); go(course ? 'books' : 'account');
  },
};
const DO = {
  book(b) { const here = view === 'books' && b.getAttribute('href') === '#books'; turnTo(b.dataset.book); if (here) { draw(); scrollTo(0, 0); focusPage(); } }, // the link itself then opens the page
  show(b) { const i = $('password'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = t(on ? 'hide' : 'show'); b.setAttribute('aria-pressed', on); },
  async resend() { await auth.resend(pending.email, pending.type); pending.sent = Date.now(); message = t('resent'); show(); },
  async out() { await auth.signOut(); me = null; first = null; typedName = ''; gone = told = false; replaced = []; lookedOpen = undefined; wishes = orders = paying = null; go('choose'); },
  way(b) { way = b.dataset.way; store.set('way', way); pending = null; const p = $('password').value, a = $('agree')?.checked; if ($('firstName')) typedName = $('firstName').value; draw(); $('password').value = p; if (a) $('agree').checked = true; document.querySelector(`[data-way=${way}]`).focus(); },
  async change() { if (onlyPhone()) return go('new-password'); await auth.sendReset(me.email); pending = { email: me.email, type: 'recovery', sent: Date.now() }; go('code'); },
  'ask-delete'() { $('sure').hidden = false; $('sure').querySelector('button').focus(); },
  async data() { // a file that people and other programs can read
    const file = URL.createObjectURL(new Blob([JSON.stringify(await auth.myData(), null, 2)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: file, download: 'mipika-my-data.json' }).click();
    setTimeout(() => URL.revokeObjectURL(file), 60000);
  },
  keep() { $('sure').hidden = true; },
  async delete() { await auth.deleteAccount(); me = null; first = null; gone = told = false; replaced = []; lookedOpen = undefined; wishes = orders = paying = null; message = t('deleted'); go('sign-in'); },
  async drop(b) { const w = wishes[b.dataset.i]; await auth.dropRequest(w.reads, w.learns); wishes = null; draw(); },
  async remove(b) { // the older books it took the place of leave with it, or it would come back. A bought book has no such button
    const id = b.dataset.book, i = [...$('panel').querySelectorAll('[data-do=remove]')].indexOf(b), ids = [id, ...Object.keys(GONE).filter(old => current(old) === id)];
    await save(() => auth.dropBooks(ids)); removed.add(id); if (!me) return; me.books = me.books.filter(x => x !== id); if (view !== 'shelf') return; draw();
    const left = $('panel').querySelectorAll('[data-do=remove]'); (left[Math.min(i, left.length - 1)] ?? $('panel')).focus({ preventScroll: true });
  },
  async unorder() { const { reads, learns } = pairOf(course); await auth.dropTestOrder(reads, learns, codeOf(course)); orders = null; draw(); },
  unpaid() { paying.method = ''; message = t('payStopped'); go('order'); },
  noname() { store.set('noname', '1'); return onwards(next); }, // not asked again in this browser. The question stays under Account
  back() { history.length > 1 ? history.back() : go('choose'); },
};
async function act(button, work) {
  if (busy) return; busy = true;
  const label = button.textContent, err = $('err'); if (err) err.textContent = '';
  document.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
  const slow = setTimeout(() => { button.disabled = true; button.textContent = t('wait'); }, 150);
  try { await work(); } catch (x) { fail(x.message); }
  finally { clearTimeout(slow); busy = false; if (button.isConnected && button.disabled && button.id !== 'resend') { button.disabled = false; button.textContent = label; } else if (button.isConnected && button.id === 'resend' && pending) tick(); }
}
$('panel').addEventListener('submit', e => { e.preventDefault(); act($('submit'), SUBMIT[view]); });
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; const f = DO[b.dataset.do]; /^(book|show|way|ask-delete|keep|back|unpaid)$/.test(b.dataset.do) ? f(b) : act(b, () => f(b)); });
$('panel').addEventListener('change', e => { if (e.target.id === 'country') { paying.country = e.target.value; paying.method = ''; $('ways').innerHTML = drawMethods(); } else if (e.target.name === 'way') paying.method = e.target.value; });
for (const menu of ['lang', 'reads']) $(menu).addEventListener('change', async e => { await speak(e.target.value); store.set('lang', lang);
  if ($('region') ? !byPhone() : $('email') && ['register', 'sign-in'].includes(view) && byPhone()) store.set('way', way = $('region') ? 'phone' : 'email'); // the form being filled in stays
  const kept = [...$('panel').querySelectorAll('input:not([type=radio]),#region')].map(i => [i.id, i.type === 'checkbox' ? i.checked : i.value]); draw();
  for (const [id, v] of kept) { const i = $(id); if (i) i.type === 'checkbox' ? i.checked = v : i.value = v; } });
$('out').addEventListener('click', e => act(e.currentTarget, DO.out)); $('kidIn').lastElementChild.addEventListener('click', () => { store.set('child', 'nobody'); show(); }); // the child leaves; the parent's account stays locked
addEventListener('hashchange', show);
// A child takes over in another tab, or the browser brings back an old, open account page: look again at what may be seen.
addEventListener('pageshow', e => { if (e.persisted) me && !auth.preview && !localStorage.getItem('learnlanguage-account') ? location.reload() : store.get('child') && show(); });
addEventListener('storage', e => { if (e.key === 'll-child') show(); });

try { if (sessionStorage.getItem('ll-out')) { sessionStorage.removeItem('ll-out'); await auth.signOut(); } } catch { /* private window */ } // "Log out" in a chapter (read.js)
await signedIn();
if (byLink && me && COURSES[store.get('picked')]) { turnTo(store.get('picked')); store.set('picked', ''); gone = true; } // the link decides, not the book last read, also when the server is slow
if (me && location.hash === '#request' && wished()) await enter(); else show(); // asked for on business.html
document.body.dataset.ready = ''; // seo.css keeps the English text of the file hidden until now
if (view === 'choose' && LEARNS.includes(askedLearn) && askedLearn !== lang) { // the language chosen on the page the visitor came from
  const id = bookFor(lang, askedLearn);
  if (!id) { $('learns').value = askedLearn; drawPair(); }
  $(!id ? 'pair' : $('tongues').hidden ? 'cover-' + id : 'learnH').scrollIntoView();
}

/* a saved copy of the page can be ten minutes old: if a newer version is out, load it, at most once in ten minutes and only before anything is typed */
if (VERSION !== 'dev' && view === 'choose') fetch('version.txt', { cache: 'no-store' }).then(r => r.ok ? r.text() : VERSION).then(v => {
  if (!(Number(v) > Number(VERSION)) || view !== 'choose' || Date.now() - (sessionStorage.getItem('ll-reloaded') || 0) < 6e5) return;
  sessionStorage.setItem('ll-reloaded', Date.now()); location.reload();
}).catch(() => {}); // private window or no network: keep this page

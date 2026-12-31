// The business section: one page that shows what it is, the book, its chapters and how to use it. Only the book told in the reader's own language is shown; without one, the reader can ask for it. The book itself is an ordinary book of the site (`section: 'work'` in text.js), so reading, buying and "My books" work as for all others.
import { COURSES, T, HTML_LANG, LANGUAGES, RTL, load, detect, original, WORK, workBook, canAskWork, carry } from './text.js?v=111';
import { PRICE } from './pay.js?v=111';
import { DOES, HOW, FOR, PICK } from './business-text.js?v=111';

const $ = id => document.getElementById(id), store = { get(k) { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
let lang = 'en';
const speak = async l => { if (LANGUAGES.includes(l) && await load(l)) lang = l; };
const linked = new URLSearchParams(location.search).get('lang'); if (location.search) history.replaceState(null, '', location.pathname); // from the pages made by seo/build.py: for this visit only
await speak(LANGUAGES.includes(linked) ? linked : store.get('ll-lang') || detect());
const t = k => T[lang][k], capital = s => s.charAt(0).toLocaleUpperCase() + s.slice(1);

function draw() {
  document.documentElement.lang = HTML_LANG[lang]; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr'; document.title = `${t('work')} · Mipika`;
  $('lang').value = lang; $('lang').setAttribute('aria-label', t('menu')); for (const [id, k] of [['toAdults', 'adults'], ['toWork', 'work'], ['toChildren', 'kids']]) $(id).lastElementChild.textContent = t(k);
  for (const [id, page] of [['toAdults', './'], ['toChildren', 'children.html']]) $(id).setAttribute('href', carry(page, lang, store.get('ll-lang')));
  $('footPrivacy').textContent = t('readPrivacy'); $('navShelf').textContent = t('books'); $('navShelf').hidden = !store.get('learnlanguage-account');
  const inside = !!store.get('learnlanguage-account'), kid = inside && !!store.get('ll-child') && store.get('ll-child') !== 'nobody'; // a child is using this browser (children.js): this page is open to all, but says so
  $('out').textContent = $('kidIn').lastElementChild.textContent = t('signOut'); $('out').hidden = !inside || kid; $('kidIn').hidden = !kid; $('kidIn').firstElementChild.textContent = t('kidIn');
  const head = after => `<section class="lead"><img src="art/paint/business.webp" alt="" width="1024" height="768"><div><h1>${t('workT')}</h1><p>${t('workP')}</p>${after}</div></section>`;
  const firm = `<section class="team"><h2>${t('firm')}</h2><p>${t('firmP')}</p><p class="act"><a class="go" href="${carry('company.html', lang, store.get('ll-lang'))}">${t('firm')}</a></p></section>`;
  const ID = workBook(lang), c = COURSES[ID];
  if (!c) { // no business book in this language yet: it can be asked for, like every missing book (site.js: wished, enter)
    $('page').innerHTML = head(canAskWork(lang) ? `<p>${t('notYet')}</p><p class="act"><button class="go" type="button" id="askWork">${t('request')}</button></p>` : `<p>${PICK}</p>`) + firm;
    return;
  }
  const read = n => `read.html?book=${ID}&amp;chapter=${n}`, button = `<p class="act"><a class="go" href="${read(1)}">${t('chapter1')}</a></p>`;
  $('page').innerHTML = `${head(`<p>${FOR[lang]}</p>${button}`)}
    <section class="thebook"><img src="art/paint/${ID}.webp" alt="" width="864" height="1152"><div><h2>${c.book} ${original(c)}</h2><p class="line">${c.line}</p>
      <ol>${[c.first, ...c.chapters].map((name, i) => `<li><a href="${read(i + 1)}"><b>${name}</b><span>${DOES[lang][i]}</span></a></li>`).join('')}</ol><p class="cost">${t('costs').replace('{price}', PRICE)}</p></div></section>
    <section class="how"><ol>${HOW[lang].map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></section>${button}${firm}`;
}
$('lang').replaceChildren(...LANGUAGES.map(x => new Option(capital(new Intl.DisplayNames([HTML_LANG[x]], { type: 'language' }).of(x)), x)).sort((a, b) => a.text.localeCompare(b.text)));
$('lang').hidden = false;
$('lang').addEventListener('change', async e => { await speak(e.target.value); store.set('ll-lang', lang); draw(); });
$('page').addEventListener('click', e => { // site.js saves the request once the reader is signed in; until then it waits in this browser, as for other languages
  if (e.target.id !== 'askWork') return;
  store.set('ll-wish', `${lang}-${WORK}`); store.set('ll-after', ''); store.set('ll-picked', '');
  location.assign(carry('./', lang, store.get('ll-lang')) + (store.get('learnlanguage-account') ? '#request' : '#register'));
});
$('out').addEventListener('click', async e => { e.currentTarget.disabled = true; try { await (await import('./auth.js?v=111')).signOut(); } finally { $('out').disabled = false; draw(); } });
$('kidIn').lastElementChild.addEventListener('click', () => { store.set('ll-child', 'nobody'); draw(); }); // the child leaves; the parent's account stays locked
addEventListener('storage', e => { if (['ll-child', 'learnlanguage-account'].includes(e.key)) draw(); }); addEventListener('pageshow', e => { if (e.persisted) draw(); });
draw(); document.body.dataset.ready = '';

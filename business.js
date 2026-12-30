// The business section: one page that shows what it is, the book, its chapters and how to use it. The book itself is an ordinary book of the site (`section: 'work'` in text.js), so reading, buying and "My books" work as for all others.
import { COURSES, T, HTML_LANG, LANGUAGES, RTL, load, detect, original } from './text.js?v=107';
import { PRICE } from './pay.js?v=107';
import { DOES, HOW } from './business-text.js?v=107';

const $ = id => document.getElementById(id), ID = 'en-work', c = COURSES[ID], store = { get(k) { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
if (store.get('ll-child')) location.replace('children.html'); // a child is using this browser (children.js)
let lang = 'en';
const speak = async l => { if (LANGUAGES.includes(l) && await load(l)) lang = l; };
const linked = new URLSearchParams(location.search).get('lang'); if (location.search) history.replaceState(null, '', location.pathname); // from the pages made by seo/build.py: for this visit only
await speak(LANGUAGES.includes(linked) ? linked : store.get('ll-lang') || detect());
const t = k => T[lang][k], capital = s => s.charAt(0).toLocaleUpperCase() + s.slice(1), read = n => `read.html?book=${ID}&amp;chapter=${n}`;

function draw() {
  const own = lang === c.from, l = HTML_LANG[c.from];
  document.documentElement.lang = HTML_LANG[lang]; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr'; document.title = `${t('work')} · Mipika`;
  $('lang').value = lang; $('lang').setAttribute('aria-label', t('menu')); for (const [id, k] of [['toAdults', 'adults'], ['toWork', 'work'], ['toChildren', 'kids']]) $(id).lastElementChild.textContent = t(k);
  $('footPrivacy').textContent = t('readPrivacy'); $('navShelf').textContent = t('books'); $('navShelf').hidden = !store.get('learnlanguage-account');
  const button = `<p class="act"><a class="go" href="${read(1)}">${t('chapter1')}</a></p>`, price = `<p class="cost">${t('costs').replace('{price}', PRICE)}</p>`;
  $('page').innerHTML = `<section class="lead"><img src="art/paint/business.webp" alt="" width="1024" height="768"><div><h1>${t('workT')}</h1><p>${t('workP')}</p><p>${t('workFor')}</p>${button}</div></section>
    <section class="thebook"><img src="art/paint/en-work.webp" alt="" width="864" height="1152"><div lang="${own ? '' : l}" dir="ltr"><h2>${c.book} ${original(c)}</h2><p class="line">${c.line}</p>
      <ol>${[c.first, ...c.chapters].map((name, i) => `<li><a href="${read(i + 1)}"><b>${name}</b><span>${DOES[i]}</span></a></li>`).join('')}</ol>${own ? price : ''}</div></section>${own ? '' : price}` +
    (own ? `<section class="how"><ol>${HOW.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></section>${button}` : '');
}
$('lang').replaceChildren(...LANGUAGES.map(x => new Option(capital(new Intl.DisplayNames([HTML_LANG[x]], { type: 'language' }).of(x)), x)).sort((a, b) => a.text.localeCompare(b.text)));
$('lang').hidden = false;
$('lang').addEventListener('change', async e => { await speak(e.target.value); store.set('ll-lang', lang); draw(); });
draw(); document.body.dataset.ready = '';

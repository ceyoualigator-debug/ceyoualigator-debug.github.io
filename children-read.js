// Opens one chapter for a child that a parent has added: children-read.html?chapter=2&book=kids-zh-ja-oz (without a book: the first one, zh learning en). The parent's account gets the chapter; the child has no sign-in of its own.
// children-read.html?chapter=1&look: a signed-in grown-up looks at chapter 1 without a child. Nothing of it is counted or kept, and it does not open while a child uses this browser or the page is locked (ll-child).
// Cards won and the last chapter are kept in this browser only, apart for each child. What the parent sees, and the time limit: children-watch.js.
import { T, HTML_LANG, RTL, load, detect } from './text.js?v=132';
import { WORDS, bookOf, placeKey, ready } from './children-text.js?v=132';
import * as auth from './auth.js?v=132';
import { withHome, addOut } from './home-link.js?v=132';
import { withGame, addGame } from './game-open.js?v=132';
import { withOrder } from './order-number.js?v=132';
import { livingKids } from './living/kids.js?v=living5';
import { watch, withEar, today, remembered, sendLeft } from './children-watch.js?v=132';

const q = new URLSearchParams(location.search), n = Number(q.get('chapter')), look = q.has('look'), book = bookOf(q.get('book') ?? 'kids-en-oz'), state = document.getElementById('state');
let child = '', lang = detect() ?? 'zh';
try { child = localStorage.getItem('ll-child') || ''; lang = localStorage.getItem('ll-lang') || lang; } catch { /* private window */ }
if (!await load(lang)) lang = 'en';
try { await ready(lang); } catch { /* English then */ }
const t = T[lang], back = why => location.replace('children.html' + (why ? '?' + why : ''));
document.documentElement.lang = HTML_LANG[lang]; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr';

async function put(html) {
  if (document.readyState !== 'complete') await new Promise(r => { addEventListener('load', r, { once: true }); setTimeout(r, 5000); }); // a file that never comes must not hold up the chapter
  document.open(); document.write(html); document.close();
  while (document.readyState === 'loading') await new Promise(r => setTimeout(r, 50)); // a large chapter is still being read in
}
const locked = () => { try { return !!localStorage.getItem('ll-child'); } catch { return false; } };
// The story remembers the child, and lets it answer (living/kids.js). Null, or any fault in there: the chapter as it was
const remember = (html, child, name) => { try { return livingKids({ html, book: book.id, n, child, name, from: book.from, learns: book.learns }); } catch (x) { console.warn('living', x); return null; } };
const game = (html, look, want, cheer) => addGame({ html, book: book.id, n, last: book.chapters.length, from: book.from, learns: book.learns, kids: true, look, auth, want, cheer });
async function lookIn() { // the chapter as it is, but its cards are not kept and its last link leads to the first page of the section
  const plain = await auth.chapter(book.id, 1), html = plain.replace(/localStorage\.(?:get|set)Item\(KEY/g, '(()=>null)(KEY').replace(/href="children-read\.html[^"]*"/g, 'href="children.html"');
  if (locked()) return back();
  const live = remember(withGame(html), '');
  await put(withHome(live?.html ?? withGame(html), 'children.html', t.back, book.from)); live?.run();
  game(plain, true, live?.words);
  addEventListener('storage', e => { if (e.key === 'll-child' && e.newValue) location.replace('children.html'); }); // handed over to a child in another tab
  addEventListener('pageshow', e => { if (e.persisted && locked()) location.replace('children.html'); });
}
async function open() {
  state.textContent = t.wait;
  try {
    if (look) return await lookIn();
    await sendLeft();
    const me = (await auth.myChildren()).find(c => c.id === child);
    if (!me || me.paused) return back(me ? 'paused' : '');
    const used = me.daily_minutes ? Math.max(remembered(child), (await auth.childDays(today())).find(d => d.child_id === child && d.day === today())?.seconds ?? 0) : remembered(child);
    if (me.daily_minutes && used >= me.daily_minutes * 60) return back('enough');
    const plain = await auth.chapter(book.id, n); const html = withEar(withGame(plain)).replace("KEY='kids-", `KEY='kid-${child}-`), live = remember(html, child, me.nickname);
    const full = withHome(live?.html ?? html, 'children.html', (WORDS[lang] ?? WORDS.en).myStories, book.from);
    try { localStorage.setItem(placeKey(child, book), n); } catch { /* private window */ }
    await put(n > 1 ? await withOrder(full, book.id, book.from, true) : full); live?.run();
    addOut(t.signOut, () => { try { localStorage.setItem('ll-child', 'nobody'); } catch { /* private window */ } location.href = 'children.html'; }); // the parent's account stays locked
    watch({ child, book: book.id, chapter: n, used, minutes: me.daily_minutes, soon: (WORDS[lang] ?? WORDS.en).soon });
    game(plain, false, live?.words, live?.cheer);
  } catch (x) {
    if (x.message === 'locked' && n > 1) return back('locked');
    state.textContent = (t.err[x.message] || t.err.other) + ' ';
    const b = Object.assign(document.createElement('button'), { className: 'plain', type: 'button', textContent: t.again });
    b.addEventListener('click', () => location.reload()); state.append(b); // the whole page: a script the web host refused comes again too
  }
}
if (!book || !(n >= 1 && n <= book.chapters.length) || (look ? n !== 1 || child : !/^[\w-]+$/.test(child)) || !await auth.user()) back(); else open();

// Opens one chapter for a child that a parent has added: children-read.html?chapter=2. The parent's account gets the chapter; the child has no sign-in of its own.
// Cards won and the last chapter are kept in this browser only, apart for each child.
import { T, HTML_LANG, RTL, load, detect } from './text.js?v=96';
import { WORDS, BOOK } from './children-text.js?v=96';
import * as auth from './auth.js?v=96';
import { withHome } from './home-link.js?v=96';

const n = Number(new URLSearchParams(location.search).get('chapter')), state = document.getElementById('state');
let child = '', lang = detect() ?? 'zh';
try { child = localStorage.getItem('ll-child') || ''; lang = localStorage.getItem('ll-lang') || lang; } catch { /* private window */ }
if (!await load(lang)) lang = 'en';
const t = T[lang], back = why => location.replace('children.html' + (why ? '?' + why : ''));
document.documentElement.lang = HTML_LANG[lang]; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr';

async function open() {
  state.textContent = t.wait;
  try {
    const me = (await auth.myChildren()).find(c => c.id === child);
    if (!me || me.paused) return back(me ? 'paused' : '');
    let html = await auth.chapter(BOOK.id, n);
    html = withHome(html.replace("KEY='kids-", `KEY='kid-${child}-`), 'children.html', (WORDS[lang] ?? WORDS.en).myStories, BOOK.from);
    try { localStorage.setItem(`kid-${child}-at`, n); } catch { /* private window */ }
    if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true }));
    document.open(); document.write(html); document.close();
  } catch (x) {
    if (x.message === 'locked' && n > 1) return back('locked');
    state.textContent = (t.err[x.message] || t.err.other) + ' ';
    const b = Object.assign(document.createElement('button'), { className: 'plain', type: 'button', textContent: t.again });
    b.addEventListener('click', open); state.append(b);
  }
}
if (!(n >= 1 && n <= BOOK.chapters.length) || !/^[\w-]+$/.test(child) || !await auth.user()) back(); else open();

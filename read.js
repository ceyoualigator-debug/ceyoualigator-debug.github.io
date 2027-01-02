// Opens one chapter for a signed-in reader: read.html?book=en&chapter=2. Chapter 1 opens for everyone with an account, the others when the book is bought
// The chapter is a complete page of its own, kept behind the sign-in server, and takes the place of this one.
import { COURSES, GONE, current, T, HTML_LANG, RTL, load, detect, original, MIXED, textLang } from './text.js?v=135';
import * as auth from './auth.js?v=135';
import { withHome, withShare, addOut } from './home-link.js?v=135';
import { withGame, addGame } from './game-open.js?v=135';
import { withOrder } from './order-number.js?v=135';
import { living, fetchExtra } from './living/open.js?v=living5';

const q = new URLSearchParams(location.search), book = q.get('book'), n = Number(q.get('chapter')), c = COURSES[book];
let lang = detect() ?? c?.from ?? 'en';
try { lang = localStorage.getItem('ll-lang') || lang; } catch { /* private window */ }
if (!await load(lang)) lang = 'en';
try { if (localStorage.getItem('ll-child')) location.replace('children.html?lock&to=books'); } catch { /* private window */ } // a child is using this browser (children.js)
const t = T[lang] ?? T.en, state = document.getElementById('state');
document.documentElement.lang = HTML_LANG[lang]; document.documentElement.dir = RTL.includes(lang) ? 'rtl' : 'ltr';

async function open() {
  state.textContent = t.wait;
  try {
    const more = fetchExtra(auth, book, n), first = auth.myName().catch(() => ''); let html = await auth.chapter(book, n); const plain = html, live = await living({ html, book, n, from: textLang(c.from), learns: c.learns ?? book, more, first }); // the story that remembers its reader; null: the chapter as it is
    if (live) html = live.html;
    if (!/@font-face\s*\{[^}]*font-family:\s*["']?Literata/.test(html)) html = html.replace('</head>', '<link rel="stylesheet" href="fonts/literata.css"></head>'); // the bar and its Aa menu need it; some chapters bring no font, others only one for the letters they teach
    if (n === 1 && c.original && !html.slice(html.indexOf('<header'), html.indexOf('</header>')).toLowerCase().includes(c.original.toLowerCase())) html = html.replace(`<h1>${c.book}</h1>`, h => h + `<p style="margin:0 0 12px;font-size:22px;line-height:1.5">${original(c)}</p>`); // the title page also names the book in the language being learned
    html = withShare(withHome(withGame(html), './', c.home, c.from), 'https://mipika.com/' + c.chapter, c.book, c.from);
    if (n > 1) html = await withOrder(html, book, c.from); // chapter 1 is free and has no order
    await Promise.race([auth.setPlace(book, n).catch(() => {}), new Promise(r => setTimeout(r, 1500))]); // the place in this book; a slow answer must not hold up the reading
    if (document.readyState !== 'complete') await new Promise(r => { addEventListener('load', r, { once: true }); setTimeout(r, 5000); }); // a file that never comes must not hold up the chapter
    window.llAccount = auth; // the chapter saves the student record through it
    document.open(); document.write(html); document.close(); live?.run();
    addOut(t.signOut, () => { try { sessionStorage.setItem('ll-out', '1'); } catch { /* private window */ } location.href = './'; }); // the front page signs out, after the chapter has saved its record
    addGame({ html: MIXED[c.from] ? plain.replace(/ · /g, ', ') : plain, book, n, last: c.chapters.length + 1, from: textLang(c.from), learns: c.learns ?? book, auth, want: live?.words, add: live?.add, cheer: live?.cheer }); // the falling words game: with this chapter's words, and after the last chapter with all words of the book
  } catch (x) {
    if (x.message === 'locked' && n > 1) { await auth.setCourse(book).catch(() => {}); return location.replace('./#order'); } // not bought yet
    state.textContent = (t.err[x.message] || t.err.other) + ' ';
    const b = Object.assign(document.createElement('button'), { className: 'plain', type: 'button', textContent: t.again });
    b.addEventListener('click', () => location.reload()); state.append(b); // the whole page: a script the web host refused comes again too
  }
}
if (GONE[book]) { // an old link: to the page of the new edition, with a line about it. Early.js has already sent visitors without an account to register
  const id = current(book), known = await auth.user();
  try { localStorage.setItem('ll-course', id); localStorage.setItem('ll-picked', id); localStorage.setItem('ll-gone', '1'); } catch { /* private window */ }
  location.replace(known ? './#books' : n === 1 ? './#register' : './#sign-in');
} else if (!c || n !== 1 && !c.chapters?.[n - 2]) location.replace('./#books');
else if (!await auth.user()) { // chapter 1 is free, but needs an account
  try { localStorage.setItem('ll-course', book); localStorage.setItem('ll-picked', book); } catch { /* private window */ } // the welcome page then knows which book this visitor wants
  location.replace(n === 1 ? './#register' : './#sign-in');
} else open();

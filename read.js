// Opens one chapter for a signed-in reader: read.html?book=en&chapter=2
// The chapter is a complete page of its own, kept behind the sign-in server, and takes the place of this one.
import { COURSES, T, HTML_LANG } from './text.js';
import * as auth from './auth.js';

const q = new URLSearchParams(location.search), book = q.get('book'), n = Number(q.get('chapter')), c = COURSES[book];
let lang = c?.from ?? 'en';
try { lang = localStorage.getItem('ll-lang') || lang; } catch { /* private window */ }
const t = T[lang] ?? T.en, state = document.getElementById('state');
document.documentElement.lang = HTML_LANG[lang] ?? 'en';

async function open() {
  state.textContent = t.wait;
  try {
    let html = await auth.chapter(book, n);
    if (!html.includes('@font-face')) html = html.replace('</head>', '<link rel="stylesheet" href="fonts/literata.css"></head>'); // some chapters bring no font of their own
    html = html.replace('Multilingual Spoken Words Corpus (MLCommons, CC BY 4.0)', '<a style="color:inherit" href="https://mlcommons.org/datasets/multilingual-spoken-words/" target="_blank" rel="noopener">Multilingual Spoken Words Corpus</a> (MLCommons, <a style="color:inherit" href="https://creativecommons.org/licenses/by/4.0/deed.sv" target="_blank" rel="noopener">CC BY 4.0</a>)'); // the licence asks for these links
    if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true }));
    document.open(); document.write(html); document.close();
  } catch (x) {
    state.textContent = (t.err[x.message] || t.err.other) + ' ';
    const b = Object.assign(document.createElement('button'), { className: 'plain', type: 'button', textContent: t.again });
    b.addEventListener('click', open); state.append(b);
  }
}
if (!c?.chapters?.[n - 2]) location.replace('./#books');
else if (!await auth.user()) {
  try { localStorage.setItem('ll-course', book); } catch { /* private window */ } // the welcome page then knows which book this visitor wants
  location.replace('./#sign-in');
} else open();

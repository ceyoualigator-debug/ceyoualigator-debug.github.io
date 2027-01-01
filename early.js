// Runs before the page is drawn. A link to an inside page (sign-in, order, my books) must never show the front page first: site.css shows a waiting mark until site.js is ready.
// On read.html, a visitor who has no account in this browser goes straight to sign-in (for the free chapter 1: to registration), without waiting for the sign-in library.
(() => {
  const root = document.documentElement;
  // The web host sometimes refuses a single file ("Checking your browser"). Without that script the page never starts, so the page is loaded once more: at most once in ten minutes, and only before it is ready, when nothing has been typed.
  // If that did not help, or if the page has not started after 25 seconds, a line in the reader's language says so.
  const VERSION = '124';
  let failed = false, said = null;
  const started = () => document.body?.dataset.ready !== undefined || !!document.getElementById('state')?.textContent || !!document.getElementById('home'); // #state: the chapter pages, which speak for themselves from then on; #home: the bar of an opened chapter, which has taken the place of #state
  const say = () => {
    if (said) return;
    let lang = navigator.language; try { lang = localStorage.getItem('ll-lang') || lang; } catch { /* private window */ }
    lang = lang.toLowerCase().split(/[-_]/)[0]; lang = { nb: 'no', nn: 'no', iw: 'he', in: 'id', tl: 'fil', qse: 'sv' }[lang] ?? lang;
    const known = { zh: ['连不上服务器。请检查网络，再试一次。', '再试一次'], sv: ['Det går inte att nå servern. Kontrollera nätet och försök igen.', 'Försök igen'], en: ['The server cannot be reached. Check your connection and try again.', 'Try again'] };
    const p = said = document.createElement('p'), text = document.createElement('span'), a = document.createElement('a');
    const fill = ([x, y]) => { text.textContent = x; a.textContent = y; }; fill(known[lang] ?? known.en);
    if (!known[lang]) fetch(`lang/${lang}.json?v=${VERSION}`).then(r => r.json()).then(w => { fill([w.err.network, w.again]); p.dir = /^(ar|fa|he|ur)$/.test(lang) ? 'rtl' : 'ltr'; }).catch(() => {}); // the same words as in text.js
    root.classList.remove('inside'); p.id = 'refused'; p.setAttribute('role', 'alert'); p.dir = 'ltr';
    a.href = location.href; a.addEventListener('click', e => { e.preventDefault(); location.reload(); }); p.append(text, ' ', a);
    Object.assign(p.style, { position: 'fixed', inset: '0 0 auto', zIndex: 9, margin: 0, padding: '14px 18px', background: '#ffd267', font: '600 18px/1.4 sans-serif', textAlign: 'center', visibility: 'visible' });
    p.style.color = a.style.color = '#241900'; Object.assign(a.style, { display: 'inline-block', padding: '10px', textDecoration: 'underline' });
    document.body.prepend(p);
  };
  const broken = () => {
    if (failed || started()) return;
    failed = true;
    try { if (!(Date.now() - (sessionStorage.getItem('ll-failed') || 0) < 6e5)) { sessionStorage.setItem('ll-failed', Date.now()); if (sessionStorage.getItem('ll-failed')) return location.reload(); } } catch { /* no storage: it could go round for ever, so only the line */ }
    document.readyState === 'loading' ? addEventListener('DOMContentLoaded', say) : say();
  };
  setTimeout(() => { if (failed || started()) return;
    for (const l of document.querySelectorAll('link[rel=stylesheet]')) if (!l.sheet) l.remove(); // while one is on its way, the browser neither draws the page nor runs its scripts
    if (!document.body) return; say(); const look = setInterval(() => { if (started()) { clearInterval(look); said.remove(); } }, 500); }, 25000); // it did start after all: the line goes away
  addEventListener('error', e => { const x = e.target; if (x instanceof HTMLScriptElement || x instanceof HTMLLinkElement && x.rel === 'stylesheet' || /import/i.test(e.message ?? '')) broken(); }, true);
  addEventListener('unhandledrejection', e => { if (/import/i.test(e.reason?.message ?? '')) broken(); }); // the sign-in library, which auth.js fetches by itself
  try { const theme = localStorage.getItem('ll-theme'); if (theme === 'light' || theme === 'dark') root.dataset.theme = theme; } catch { /* private window */ } // chosen with the button at the top
  if (!location.pathname.endsWith('/read.html')) {
    if (location.hash.length < 2 && !location.pathname.endsWith('/business.html')) return; // business.html: its file holds the Chinese book, which is not for everyone
    root.classList.add('inside');
    addEventListener('load', () => setTimeout(() => root.classList.remove('inside'), 15000)); // site.js did not start: show what there is
    return;
  }
  const q = new URLSearchParams(location.search), book = q.get('book');
  if (!/^[a-z]{2,3}(-[a-z]+)*$/.test(book) || !/^([1-9]|10)$/.test(q.get('chapter'))) return; // read.js knows what to do
  try {
    if (localStorage.getItem('learnlanguage-account') || localStorage.getItem('ll-preview')) return;
    localStorage.setItem('ll-course', book); localStorage.setItem('ll-picked', book);
    location.replace(q.get('chapter') === '1' ? './#register' : './#sign-in');
  } catch { /* private window: read.js goes on */ }
})();

// Runs before the page is drawn. A link to an inside page (sign-in, order, my books) must never show the front page first: site.css shows a waiting mark until site.js is ready.
// On read.html, a visitor who has no account in this browser goes straight to sign-in (for the free chapter 1: to registration), without waiting for the sign-in library.
(() => {
  const root = document.documentElement;
  try { const theme = localStorage.getItem('ll-theme'); if (theme === 'light' || theme === 'dark') root.dataset.theme = theme; } catch { /* private window */ } // chosen with the button at the top
  if (!location.pathname.endsWith('/read.html')) {
    if (location.hash.length < 2) return;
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

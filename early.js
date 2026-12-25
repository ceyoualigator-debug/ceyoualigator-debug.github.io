// Runs before the page is drawn. A link to an inside page (sign-in, order, my books) must never show the front page first: site.css shows a waiting mark until site.js is ready.
// On read.html, a visitor who has no account in this browser goes straight to sign-in, without waiting for the sign-in library.
(() => {
  const root = document.documentElement;
  if (!location.pathname.endsWith('/read.html')) {
    if (location.hash.length < 2) return;
    root.classList.add('inside');
    addEventListener('load', () => setTimeout(() => root.classList.remove('inside'), 15000)); // site.js did not start: show what there is
    return;
  }
  const q = new URLSearchParams(location.search), book = q.get('book');
  if (!/^[a-z]{2}(-[a-z]{2})?$/.test(book) || !/^([2-9]|10)$/.test(q.get('chapter'))) return; // read.js knows what to do
  try {
    if (localStorage.getItem('learnlanguage-account')) return;
    localStorage.setItem('ll-course', book); localStorage.setItem('ll-picked', book);
    location.replace('./#sign-in');
  } catch { /* private window: read.js goes on */ }
})();

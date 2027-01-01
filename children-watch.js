// Sees how a child reads one chapter, for the parent's page, and keeps the parent's time limit. children-read.js starts it after the chapter is written; the chapter files know nothing of it.
// Counted: time in which the child listens, reads, plays or speaks. Not the time of an open page that nobody touches. Never saved: the recording, single answers, the time of day.
import * as auth from './auth.js?v=120';

export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// Today's seconds as this browser knows them, for when the server has not heard of the last ones yet.
const key = child => `kid-${child}-today`;
export const remembered = child => { try { const [day, s] = localStorage.getItem(key(child)).split(' '); return day === today() ? Number(s) || 0 : 0; } catch { return 0; } };
const remember = (child, s) => { try { localStorage.setItem(key(child), `${today()} ${Math.floor(s)}`); } catch { /* private window */ } };
// A page that is being closed can no longer reach the server: it leaves its last seconds in the browser, and the next page of the children's section sends them.
export async function sendLeft() {
  let left = []; try { left = Object.keys(localStorage).filter(k => /^kid-.+-left-/.test(k)); } catch { return; }
  await Promise.all(left.map(async k => {
    const row = localStorage.getItem(k); if (!row) return; localStorage.removeItem(k);
    try { await auth.saveStudy(JSON.parse(row)); } catch (x) { if (x.message === 'network') try { localStorage.setItem(k, row); } catch { /* full */ } } // refused by the server (too old, child removed): gone
  }));
}
// The chapter says only in its own words whether speaking was understood, so it gets one more line: an event with 'yes', 'no', 'quiet' or 'none'.
export const withEar = html => html.replace(/v=(?:s\.pair\?await EAR\.hearPair\(b,\.\.\.s\.pair\):await EAR\.hear\(b,s\.w\)|await EAR\.check\(b,s\.id\))(?=\}catch)/, "$&;dispatchEvent(new CustomEvent('kid-said',{detail:v.r}))");

const IDLE = 60000, SAVE = 30000; // milliseconds: after the last touch, and between two savings
export function watch({ child, book, chapter, used, minutes, soon }) {
  const P = [...document.querySelectorAll('.p')], sRec = document.getElementById('sRec'), cards = document.getElementById('cards');
  const fresh = () => ({ seconds: 0, heard: new Set(), said: 0, understood: 0, words: {} });
  let day = today(), news = fresh(), sending = null, last = Date.now(), touched = last, saved = last, cur = -1, since = last, warned = false, over = 0, leaving = false;
  const done = new Set(), known = new Set(), dwell = new Map();
  // Seconds a paragraph needs at least: about the storyteller's pace. Reading help over the letters does not count.
  const need = P.map(x => { const p = x.querySelector('p')?.cloneNode(true); p?.querySelectorAll('rt,.r').forEach(e => e.remove()); const s = (p?.textContent ?? '').replace(/\s/g, ''), wide = (s.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) ?? []).length; return Math.max(1, wide / 5 + (s.length - wide) / 15); });
  const heard = i => { if (!done.has(i)) { done.add(i); news.heard.add(i); } };
  const telling = () => cur >= 0 && Date.now() - since < IDLE; // a storyteller who got stuck does not count
  const total = () => used + (sending?.day === day ? sending.seconds : 0) + news.seconds;

  new MutationObserver(() => {
    const now = P.findIndex(x => x.classList.contains('now')); if (now === cur) return;
    const t = (Date.now() - since) / 1000;
    if (cur >= 0 && t >= (now === cur + 1 ? .35 : .6) * need[cur]) heard(cur);
    cur = now; since = Date.now(); if (now < 0) touched = since; // stopped by a touch, or the game begins
  }).observe(document.querySelector('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  for (const e of ['pointerdown', 'keydown', 'scroll', 'wheel', 'touchmove']) addEventListener(e, x => { if (x.isTrusted && !(e === 'scroll' && telling())) touched = Date.now(); }, { capture: true, passive: true });

  addEventListener('game-touch', () => { touched = Date.now(); }); // the falling words game, which stands in a frame of its own (game/open.js)

  // The picture game. Only the first answer for a word counts: a card that was missed comes back and is then easy.
  const seen = new WeakSet();
  cards?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || seen.has(b) || !b.classList.contains('yes')) return; seen.add(b);
    const w = b.dataset.w; if (!known.has(w)) { known.add(w); news.words[w] = !cards.querySelector('.no'); } });
  addEventListener('kid-said', e => { touched = Date.now(); if (e.detail === 'yes' || e.detail === 'no') { news.said++; if (e.detail === 'yes') news.understood++; } });

  const some = () => news.seconds >= 1 || news.heard.size || news.said || Object.keys(news.words).length;
  const row = s => ({ p_id: child, p_day: s.day, p_book: book, p_chapter: chapter, p_parts: P.length, p_seconds: Math.min(600, Math.floor(s.seconds)), p_heard: [...s.heard], p_said: s.said, p_understood: s.understood, p_words: s.words });
  const place = `kid-${child}-left-${Date.now()}`; let put = false;
  const putAway = () => { remember(child, total()); try { if (some()) { localStorage.setItem(place, JSON.stringify(row({ ...news, day }))); put = true; } else { localStorage.removeItem(place); put = false; } } catch { /* private window */ } };
  const takeBack = () => { try { if (put && !localStorage.getItem(place)) { used += news.seconds; news = fresh(); } localStorage.removeItem(place); } catch { /* private window */ } put = false; }; // another page has sent it meanwhile
  async function save() {
    if (sending || !some()) return;
    const s = { ...news, day, seconds: Math.min(600, Math.floor(news.seconds)) }; sending = s; news = { ...fresh(), seconds: news.seconds - s.seconds }; saved = Date.now();
    try {
      const r = await auth.saveStudy(row(s));
      if (s.day === day) used = Math.max(r.seconds, 0);
      sending = null; minutes = r.minutes; if (r.paused) leave('paused');
    } catch { // tried again with the next saving
      sending = null; news.seconds += s.day === day ? s.seconds : 0; for (const h of s.heard) news.heard.add(h); news.said += s.said; news.understood += s.understood; news.words = { ...news.words, ...s.words };
    }
    if (put) putAway(); // the page is hidden, and the storyteller goes on
  }
  async function leave(why) {
    if (leaving) return; leaving = true; clearInterval(clock); remember(child, total());
    await Promise.race([save(), new Promise(r => setTimeout(r, 3000))]); putAway(); location.replace('children.html?' + why);
  }
  function warn() {
    warned = true; const n = Object.assign(document.createElement('p'), { textContent: soon, dir: 'auto' }); n.setAttribute('role', 'status');
    n.style.cssText = 'position:fixed;top:60px;left:50%;transform:translateX(-50%);z-index:5;margin:0;padding:12px 24px;border-radius:28px;background:#ffd267;color:#241900;font:700 20px/1.3 sans-serif;text-align:center;width:max-content;max-width:88vw;box-shadow:0 8px 28px #0005';
    document.body.append(n); setTimeout(() => n.remove(), 8000);
  }
  function tick() {
    const now = Date.now(), dt = Math.min(15, Math.max(0, (now - last) / 1000)); last = now;
    if (today() !== day) { save(); day = today(); used = 0; news.seconds = 0; known.clear(); warned = false; }
    const sees = document.visibilityState === 'visible', busy = telling() || sees && now - touched < IDLE;
    if (busy) news.seconds += dt;
    if (busy && sees && !telling() && !document.getElementById('ll-game')) { // reading without the storyteller: the time goes to the first new paragraph on the screen
      const i = P.findIndex((x, i) => { if (done.has(i)) return false; const r = x.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight * .9 && r.bottom > 48; });
      if (i >= 0) { const s = (dwell.get(i) ?? 0) + dt; dwell.set(i, s); if (s >= need[i]) heard(i); }
    }
    remember(child, total());
    const left = minutes ? minutes * 60 - total() : Infinity;
    if (left <= 0) { // kindly: the sentence is read to its end, and a word that is being spoken is still heard
      if (!over) { over = now; overAt = cur; }
      if (now - over > 40000 || !(telling() && cur === overAt) && !sRec?.classList.contains('live')) return leave('enough');
    } else { over = 0; if (left <= 120 && !warned && busy) warn(); }
    if (now - saved > SAVE && busy) save();
  }
  let overAt = -1; const clock = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { if (!leaving) putAway(); } else takeBack(); });
  addEventListener('pagehide', () => { if (!leaving) putAway(); });
}

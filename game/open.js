// The two word games at the end of every chapter, the falling words (play) and the word shooter (shoot) (game-open.js calls gift() once the chapter stands on the page). README.md in this folder explains it.
// Nothing is sent anywhere and no result is kept. The words of opened chapters stay in this browser (IndexedDB), so that the big game at the end of the book need not fetch ten chapters again.
import { words, meaning } from './words.js?v=living1';
const V = 'game5', PAGE = 'living5', RTL = ['ar', 'fa', 'he', 'ur'], DB = 'mipika-words';

const base = () => new Promise((yes, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('chapters'); r.onsuccess = () => yes(r.result); r.onerror = r.onblocked = () => no(r.error); });
const store = async (mode, f) => { const db = await base(); try { return await new Promise((yes, no) => { const t = db.transaction('chapters', mode), r = f(t.objectStore('chapters')); t.oncomplete = () => yes(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };
const keep = (key, pack) => store('readwrite', s => s.put(pack, key)).catch(() => {}); // private window, or the browser is full: fetched again when needed
const kept = key => store('readonly', s => s.get(key)).catch(() => undefined);

const ART = '<svg viewBox="0 0 320 150" aria-hidden="true"><g fill="#fff6e6"><circle cx="40" cy="24" r="1.6"/><circle cx="92" cy="48" r="1.2"/><circle cx="132" cy="14" r="1.4"/><circle cx="214" cy="30" r="1.3"/><circle cx="288" cy="20" r="1.7"/><circle cx="264" cy="62" r="1.2"/><circle cx="22" cy="72" r="1.2"/></g><path d="M0 150V134Q80 122 160 128T320 132V150Z" fill="#1c3a2c"/><path d="M84 132V92H236V132ZM78 92L96 76H224L242 92ZM138 76L160 62L182 76Z" fill="#8b7f86"/><g fill="#ffd267"><path d="M94 98h10v12H94zM114 98h10v12h-10zM134 98h10v12h-10zM176 98h10v12h-10zM196 98h10v12h-10zM216 98h10v12h-10zM94 117h10v12H94zM114 117h10v12h-10zM196 117h10v12h-10zM216 117h10v12h-10zM153 106h14v26h-14z"/></g><g stroke="#b9945a" stroke-width="1.6" fill="#fbf3e0"><path d="M58 30l40-8 5 24-40 8z"/><path d="M58 30l24 11 16-19" fill="none"/><path d="M146 24l36 5-4 23-36-5z"/><path d="M146 24l15 17 21-12" fill="none"/><path d="M226 34l38-9 6 23-38 9z"/><path d="M226 34l23 10 15-19" fill="none"/></g><g fill="#b3202c"><circle cx="82" cy="41" r="4"/><circle cx="161" cy="41" r="4"/><circle cx="249" cy="44" r="4"/></g></svg>';
const ART2 = '<svg viewBox="0 0 320 96" aria-hidden="true"><g fill="#fff6e6"><circle cx="30" cy="18" r="1.5"/><circle cx="120" cy="12" r="1.2"/><circle cx="206" cy="20" r="1.4"/><circle cx="296" cy="34" r="1.3"/><circle cx="60" cy="60" r="1.2"/></g><g fill="#fff6e2"><path d="M71 40Q62 20 40 16q2 9 8 12-1 6 6 8 2 6 17 8zM121 36q8-20 30-25-1 9-7 12 1 6-6 8-2 6-17 9z"/><path d="M243 50q-8-18-28-21 1 8 7 11 0 5 5 7 2 5 16 6zM287 46q7-18 27-23-1 8-6 12 1 5-5 7-2 5-16 7z"/></g><g fill="#fbf3e0" stroke="#b9945a" stroke-width="1.6"><path d="M70 34l50-5 4 30-50 5z"/><path d="M242 46l44-4 3 27-44 4z"/></g><g stroke="#1f1710" stroke-width="3" stroke-linecap="round"><path d="M82 45l28-3M84 53l18-2M254 56l23-2M255 63l14-1"/></g><path d="M176 78L128 58" stroke="#ffd267" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M176 96V74h22v22z" fill="#ffd267" transform="rotate(-24 187 92)"/></svg>';
const CSS = ':host{display:block}*{box-sizing:border-box}.box{max-width:620px;margin:40px auto;padding:0 16px}.card{border-radius:22px;overflow:hidden;background:linear-gradient(#1d2450,#7c4a70 62%,#3b2c4a);color:#fff6e6;font:500 18px/1.55 system-ui,-apple-system,"PingFang SC","Hiragino Sans","Microsoft YaHei",sans-serif;text-align:start}.card svg{display:block;width:100%}.in{padding:6px 22px 24px;background:#1c1830}h2:not(:first-child){margin-top:30px}.in+svg{border-top:1.5px solid #fff2;background:#1b2350}h2{margin:12px 0 6px;font-size:28px;line-height:1.35;font-weight:700}p{margin:0 0 18px;text-wrap:pretty}:host(:lang(ko)){word-break:keep-all}button{display:block;width:100%;min-height:54px;padding:10px 20px;border:0;border-radius:27px;background:#ffd267;color:#241900;font:700 19px/1.35 system-ui,-apple-system,sans-serif;cursor:pointer}button.quiet{margin-top:10px;background:none;color:inherit;border:1.5px solid #fff8;font-weight:600;font-size:17px}button:focus-visible{outline:3px solid #ffd267;outline-offset:3px}.link{padding:14px 16px 0;text-align:center}.link p{margin:0 0 8px;font-size:17px}.link div{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}.link button{display:inline-flex;align-items:center;gap:10px;width:auto;max-width:100%;min-height:48px;border:1.5px solid currentColor;background:none;color:inherit;font-weight:600;font-size:17px}.link svg{flex:none;width:24px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}:host(:lang(ur)) :is(p,h2,button){line-height:2}@media print{:host{display:none}}';
const el = (tag, o = {}, ...inside) => { const e = Object.assign(document.createElement(tag), o); e.append(...inside); return e; };
const host = (t, lang, id) => { const h = el('div', { id, lang, dir: RTL.includes(lang) ? 'rtl' : 'ltr' }); h.attachShadow({ mode: 'open' }).append(el('style', { textContent: CSS })); return h; }; // the chapter's styles do not reach in, and these do not reach out

// want: a function that gives the words this reader needs most, for the game of one chapter (living/open.js); add: see words.js; cheer: gives the praise with the reader's first name, or null (living/name.js)
export async function gift({ html, book, n, last, from, learns, kids, look, auth, want, add, cheer }) {
  const pack = words(html, n), page = want && html, mine = () => { try { const p = page && words(page, n, { want: want(), add }); return p?.words.length >= 4 ? p : pack; } catch { return pack; } }; html = null;
  if (!pack || pack.words.length < 4 || document.getElementById('gift')) return;
  const r = await fetch(new URL(`lang/${from}.json?v=${V}`, import.meta.url)); if (!r.ok) return;
  const t = await r.json(), key = i => `${book}/${i}`, all = n === last && n > 1 && !look;
  if (!look) keep(key(n), pack);

  const some = async say => { // the words of the whole book: kept ones, and from the server what is missing. The server gives only chapters this reader may open
    const packs = [];
    for (let i = 1; i <= last; i++) {
      say(`${i} / ${last}`);
      let p = i === n ? pack : await kept(key(i));
      if (!p) { p = words(await auth.chapter(book, i), i); if (p) keep(key(i), p); }
      if (p) packs.push(p);
    }
    return packs;
  };
  const css = (q, or) => { const e = document.querySelector(q); return e ? getComputedStyle(e).fontFamily : or; };
  let shut = null;
  const title = { play: t.name, shoot: kids ? t.cname : t.sname };
  const open = async (whole, game) => {
    if (shut) return;
    window.llStop?.();
    const here = document.activeElement, text = el('p', { textContent: t.wait }), tell = el('div', {}, text), frame = el('iframe', { title: title[game], allow: 'autoplay' });
    const cover = el('div', { id: 'll-game', lang: from, dir: RTL.includes(from) ? 'rtl' : 'ltr' }, tell, frame);
    cover.style.cssText = 'position:fixed;inset:0;z-index:4;background:#121a28;color:#fff6e6;display:grid;place-items:center;font:500 20px/1.6 system-ui,sans-serif;text-align:center';
    tell.style.cssText = 'grid-area:1/1;padding:24px;max-width:480px'; frame.style.cssText = 'grid-area:1/1;position:absolute;inset:0;width:100%;height:100%;border:0;visibility:hidden';
    const button = (s, f) => { const b = el('button', { type: 'button', textContent: s }); b.style.cssText = 'display:block;width:100%;min-height:52px;margin-top:12px;padding:8px 24px;border:1.5px solid #fff8;border-radius:26px;background:none;color:inherit;font:inherit;cursor:pointer'; b.addEventListener('click', f); return b; };
    const others = [...document.body.children].filter(e => !e.inert), root = document.documentElement, was = root.style.overflow;
    const ready = new Promise((yes, no) => { frame.addEventListener('load', () => frame.contentWindow?.start ? yes() : no(Error('game'))); setTimeout(() => no(Error('slow')), 60000); }); ready.catch(() => {});
    frame.src = new URL(`${game}.html?v=${PAGE}`, import.meta.url); // before it joins the page: then it adds no step to the back button
    for (const e of others) e.inert = true;
    root.style.overflow = 'hidden'; document.body.append(cover); tell.append(button(t.back, () => leave()));
    let gone = false, asked = []; // what the game found out, for the story that remembers its reader; only words of finished rounds count as right
    const result = () => { try { const s = frame.contentWindow?.game?.state; if (!s) return; const rounds = s.round + (s.total > 1 && s.right >= s.total ? 1 : 0), missed = asked.filter(w => s.missed.includes(w.w)).map(w => w.k); dispatchEvent(new CustomEvent('ll-game', { detail: { rounds, missed, right: rounds && !whole ? asked.map(w => w.k).filter(k => !missed.includes(k)) : [] } })); } catch { /* the book goes on */ } };
    shut = () => { shut = null; gone = true; result(); removeEventListener('popstate', popped); cover.remove(); for (const e of others) e.inert = false; root.style.overflow = was; here?.focus?.({ preventScroll: true }); };
    const popped = () => shut?.(), leave = () => { if (gone) return; const back = history.state?.llGame; shut(); if (back) history.back(); };
    history.pushState({ llGame: 1 }, ''); addEventListener('popstate', popped); // the phone's back button closes the game, not the book
    try {
      let packs = whole ? await some(s => { text.textContent = `${t.wait} ${s}`; }) : [mine()]; asked = packs.flatMap(p => p.words);
      if (game === 'shoot') { // what of the meanings can be heard in the reader's own language
        const has = await fetch(new URL(`say/${from}.json?v=${V}`, import.meta.url)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
        packs = packs.map(p => ({ ...p, words: p.words.map(w => ({ ...w, say: meaning(w.m, from, has) })) }));
      }
      await ready; if (gone) return;
      await frame.contentWindow.start({ t, lang: from, dir: RTL.includes(from) ? 'rtl' : 'ltr', learns, ldir: RTL.includes(learns) ? 'rtl' : 'ltr', kids, all: whole, packs, cheer: cheer?.() ?? null, says: new URL(`say/${from}/`, import.meta.url).href,
        font: getComputedStyle(document.body).fontFamily, wfont: css('.w ruby, .w i', css('.w', 'serif')),
        touch: () => dispatchEvent(new Event('game-touch')), close: leave });
      if (gone) return;
      frame.style.visibility = ''; tell.remove(); frame.focus();
    } catch (x) {
      if (gone) return;
      console.warn('game', x); text.textContent = t.fail; tell.prepend(text); tell.insertBefore(button(t.go, () => { leave(); setTimeout(() => open(whole, game), 300); }), tell.lastChild);
    }
  };
  const box = host(t, from, 'gift'), play = (s, whole, game, c = '') => { const b = el('button', { type: 'button', textContent: s, className: c }); b.addEventListener('click', () => open(whole, game)); return b; };
  const card = el('section', { className: 'card' }), part = (game, art, text) => { card.insertAdjacentHTML('beforeend', art); card.append(el('div', { className: 'in' }, ...(all && game === 'play' ? [el('p', { textContent: t.cardAll })] : []), el('h2', { textContent: title[game] }), ...(all ? [] : [el('p', { textContent: text })]), ...(all ? [play(t.playAll, true, game), play(t.link, false, game, 'quiet')] : [play(t.play, false, game)]))); };
  part('play', ART, t.card); part('shoot', ART2, kids ? t.ccard : t.scard);
  box.shadowRoot.append(el('div', { className: 'box' }, card));
  const test = document.getElementById('ll-gift-here') ?? document.querySelector('section#test'), end = document.querySelector('.grown, #share');
  if (test) test.after(box); else if (end) end.before(box); else document.body.append(box);
  const next = document.querySelector('main .next'); // most readers go on from here and never see the end of the page
  if (next) {
    const small = host(t, from, 'gift-link'), icon = d => `<svg viewBox="0 0 24 18" aria-hidden="true"><path d="${d}"/></svg>`, pill = (game, d) => { const b = play('', all, game); b.innerHTML = icon(d); b.append(el('span', { textContent: title[game] })); return b; };
    small.shadowRoot.append(el('div', { className: 'link' }, el('p', { textContent: all ? t.playAll : t.link }), el('div', {}, pill('play', 'M1 1h22v16H1zM1 1l11 9L23 1'), pill('shoot', 'M7 6h10v9H7zM7 7Q5 1 1 1q0 5 6 8M17 7q2-6 6-6 0 5-6 8')))); next.after(small);
  }
}

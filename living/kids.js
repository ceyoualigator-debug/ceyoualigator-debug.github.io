// The story that remembers the child, for the children's books (README.md). children-read.js gives it a chapter before it is written into the page. The chapter files are not changed, the storyteller's recordings neither:
// 1. a word the child missed or pressed carries its picture in the text from then on, and comes first in the games; 2. after the story the child is in it: the storyteller tells a place again, and the child answers
// with a card or aloud, and the story goes on; 3. the list of words to say stays, folded, at the end.
// 4. At the end it is praised by the nickname its parent chose (name.js), with the true count. The nickname comes from the parent's account with the chapter and is not kept here.
// What is remembered stays in this browser under the child's own mark (kid-ID-...), and goes when the child is removed. Nothing is sent or stored elsewhere.
import { SCENES, WORDS, DEAF, X1 } from './kids-scenes.js?v=living5';
import { on } from './on.js?v=living5';
import { namer } from './name.js?v=living5';

const json = s => { try { return JSON.parse(s); } catch { return null; } };
const LOOK = `#llPlay+.play,#llMore .play{background:var(--wash);color:var(--ink)}#llPlay figure{margin:0 auto 14px;max-width:560px}#llPlay figure img{border-radius:24px;aspect-ratio:16/9;object-fit:cover;object-position:50% 30%}#llSaid{background:var(--bg);color:var(--ink);border-radius:24px;padding:10px 16px;margin:0 auto 14px;max-width:560px;font-size:23px;line-height:1.65;text-align:start}#llSaid p{font-size:inherit;line-height:inherit;margin:0}#llSaid .en{display:none}#llSaid .w{background:var(--wash)}
#llPlay .cards{grid-template-columns:repeat(2,minmax(0,1fr));max-width:330px;margin:12px auto 8px;gap:12px}#llPlay .cards button{aspect-ratio:auto;background:#fffaf0;color:#22201c;display:flex;flex-direction:column}#llPlay .cards svg{height:auto;aspect-ratio:1;flex:none}#llPlay .cards span.h{display:grid;place-items:center;flex:1;padding:4px 8px 6px;font-size:23px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}#llPlay .cards .h .r{color:#5d594f}#llPlay .cards .on{border-color:#fffaf0;transform:scale(1.05)}#llPlay .cards .yes{border-color:var(--sun)}
#llPlay .dots{display:flex;justify-content:center;gap:10px;margin:0 0 14px;scroll-margin-top:14px}#llPlay .dots i{width:14px;height:14px;border-radius:50%;border:2px solid currentColor}#llPlay .dots .got{background:var(--sun);border-color:var(--sun)}#llPlay #llMsg{min-height:1.4em;line-height:1.4;font-weight:700;margin-bottom:8px}#llPlay .two .big{min-height:58px;font-size:21px;padding:6px 20px 6px 14px;gap:10px}#llPlay .two .big svg{width:28px;height:28px}@media(max-width:560px){#llPlay figure img{aspect-ratio:2/1}}
#llPlay.tight #llSaid{font-size:19px;line-height:1.45;padding:8px 14px;margin-bottom:10px}#llPlay.tight figure{margin-bottom:10px}#llPlay.tight figure img{border-radius:16px}#llPlay.tight .cards{max-width:216px;margin:8px auto 4px}#llPlay.tight .cards span.h{font-size:19px;padding:2px 6px 4px}#llPlay.tight #llMsg{margin-bottom:4px}#llPlay.tight .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#llPlay.tight .two .big{width:100%;min-width:0;font-size:17px;line-height:1.2;padding:6px 10px;gap:8px;overflow-wrap:anywhere}#llPlay.tight .two .big[hidden]{display:none}#llPlay.tight .two .big:only-child,#llPlay.tight .two:has([hidden]) .big{grid-column:1/-1}
#llMore summary{cursor:pointer;max-width:720px;margin:auto;padding:16px 20px;min-height:56px;text-align:center;font-size:21px;text-decoration:underline;text-underline-offset:5px}#llNext{padding:36px 20px 24px}#llNext .next{margin:0}
.w .ll-pic{display:inline-block;width:1.75em;height:1.75em;border-radius:.4em;overflow:hidden;vertical-align:middle;margin-inline-end:.3em}.ll-pic svg{display:block;width:100%;height:100%}.w:has(.ll-pic) .r{display:inline-block;margin-inline-start:.4em}`;

// child: '' for a grown-up who looks: nothing is kept then
export function livingKids({ html, book, n, child, name, from, learns }) {
  const story = book.match(/-(oz)$/)?.[1], list = SCENES[story]?.[n], t = WORDS[from]; if (!on(book) || !list || !t) return null;
  try {
    const KEY = child && `kid-${child}-words-${learns}`, mine = (() => { try { return KEY && json(localStorage.getItem(KEY)); } catch { return null; } })() || {}; mine.v = 1; mine.mem ??= {};
    const { mem } = mine, save = () => { try { if (KEY) localStorage.setItem(KEY, JSON.stringify(mine)); } catch { /* private window, or full */ } };
    const needs = () => Object.keys(mem).filter(w => mem[w].need > 0).sort((a, b) => mem[b].at - mem[a].at);
    const fresh = json(html.match(/[,\s;]NEW=(\[[^\]]*\])/)?.[1]); if (!fresh) return null;
    const lend = "window.llKid=()=>({A,I,SAY,EAR,play,stop,hold,shut,P,X:typeof X==='undefined'?null:X,check:(b,s)=>s.pair?EAR.hearPair(b,...s.pair):EAR.check?EAR.check(b,s.id):EAR.hear(b,s.w)});", last = 'show();addEventListener(\'pagehide\'';
    if (!html.includes(last) || !html.includes('function shut(){')) return null;
    const out = html.replace('</head>', () => `<style>${LOOK}</style></head>`).replace(last, () => lend + last).replace('function shut(){', s => s + 'window.llKidShut?.();')
      .replace("id('game').scrollIntoView(", "(id('llPlay')||id('game')).scrollIntoView(").replace("hold();(id('llPlay')", "hold();window.llTold?.();(id('llPlay')")
      .replace('if(!queue.length)queue=mix(NEW);', s => s + 'queue=window.llKidFirst?window.llKidFirst(queue,NEW,I,A):queue;');
    // The picture game begins with what this child missed: at most three words of earlier chapters that also stand in this one, then the new ones
    window.llKidFirst = (queue, NEW, I, A) => { try { const w = needs().filter(w => I[w] && A[w]), old = w.filter(x => !NEW.includes(x)).slice(0, 3), first = w.filter(x => queue.includes(x)); return [...old, ...first, ...queue.filter(x => !first.includes(x))]; } catch { return queue; } };
    const words = () => { const { I, A } = window.llKid(); return [...needs().filter(w => !fresh.includes(w) && I[w] && A[w]).slice(0, 3), ...fresh]; };
    let nm = null; if (name) fetch(new URL(`lang/${from}.json?v=living5`, import.meta.url)).then(r => r.ok ? r.json() : null).then(d => { if (d?.name) nm = namer(d, from, name, true); }).catch(() => { /* the praise comes without the name */ });
    return { html: out, words, cheer: () => nm?.cheer() ?? null, run: () => {
      const go = () => { try { run({ list, t, mem, save, needs, name: () => nm, deaf: DEAF[learns] ?? [] }); } catch (x) { console.warn('living', x); document.getElementById('llPlay')?.remove(); } };
      if (window.llKid || document.readyState !== 'loading') go(); else document.addEventListener('DOMContentLoaded', go, { once: true }); // a style file that comes late holds the chapter's own code back (open.js)
    } };
  } catch (x) { console.warn('living', x); return null; }
}

function run({ list, t, mem, save, needs, name, deaf }) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], page = window.llKid?.(), game = $('#game'), say = $('#say'), sRec = $('#sRec'); if (!page || !game || !say) throw Error('page');
  const X = page.X ?? X1, { A, I, SAY, play } = page, el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };

  // 1. What the child missed or pressed. Two right answers, and the word needs no more help
  const missed = (w, by) => { const m = mem[w] ??= { need: 0, at: 0 }; m.need = Math.max(m.need, by); m.at = Date.now(); save(); draw(); }, knew = w => { if (mem[w]?.need > 0) { mem[w].need--; save(); draw(); } };
  const draw = () => { const w = new Set(needs()); for (const b of $$('main .w')) { const has = $('.ll-pic', b), yes = w.has(b.dataset.w) && I[b.dataset.w]; if (yes && !has) { const s = el('span', { className: 'll-pic' }); s.setAttribute('aria-hidden', 'true'); s.innerHTML = I[b.dataset.w].pic; b.prepend(s); } else if (!yes && has) has.remove(); } };
  draw();
  $('main').addEventListener('click', e => { const b = e.target.closest('.w'); if (b && I[b.dataset.w]) missed(b.dataset.w, 1); });
  const seen = new WeakSet(), cards = $('#cards');
  cards.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || seen.has(b) || !b.classList.contains('yes')) return; seen.add(b); if ($('.no', cards)) missed(b.dataset.w, 2); else knew(b.dataset.w); }); // the chapter's own answer has just been drawn
  addEventListener('ll-game', e => { for (const w of e.detail.missed) missed(w, 2); for (const w of e.detail.right) knew(w); });

  // 2. The order: story, the child in the story, the picture game, the other games, the next chapter, the words to say
  const title = $('h2', say).textContent, box = el('div', { className: 'play', id: 'llPlay' }), inner = el('div'), next = el('div', { id: 'llNext' }), more = el('details', { id: 'llMore' }, el('summary', { textContent: t[1] }));
  const pic = el('img', { alt: '' }), fig = el('figure', {}, pic), said = el('div', { id: 'llSaid' }), dots = el('div', { className: 'dots' }, ...list.map(() => el('i'))), msg = el('p', { id: 'llMsg' }), hand = el('div', { className: 'cards' });
  const big = (id, c, like, text) => { const b = el('button', { id, type: 'button', className: 'big ' + c }); b.append($('svg', like).cloneNode(true), el('span', { textContent: text })); return b; }, hear = big('llHear', '', $('#sHear'), X.hear), mic = big('llRec', 'mic', sRec, X.speak);
  msg.setAttribute('aria-live', 'polite'); dots.setAttribute('aria-hidden', 'true');
  inner.append(el('h2', { textContent: title }), el('p', { textContent: t[0] }), dots, fig, said, hand, msg, el('div', { className: 'two' }, hear, mic)); box.append(inner);
  game.before(box); game.after(el('div', { id: 'll-gift-here' }), next, more); more.append(say); next.append(...$$('main .next'));

  // 3. The child in the story
  const LA = ['lang', 'dir'].map(k => [k, $('#sayW').getAttribute(k)]).filter(a => a[1]), noMic = () => !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder; let off = noMic();
  const item = k => typeof k === 'number' ? { ...SAY[k], w: SAY[k].id in I ? SAY[k].id : SAY[k].w in I ? SAY[k].w : '', h: SAY[k].h ?? SAY[k].w, pic: SAY[k].pic ?? I[SAY[k].w].pic, ear: deaf.includes(SAY[k].id) ? null : SAY[k] } : { w: k, a: k, h: I[k].h ?? k, pic: I[k].pic };
  const turns = list.map(s => ({ ask: s.ask, then: s.then, yes: item(s.say), no: item(s.not) })).filter(s => [...s.ask, ...s.then].every(i => page.P[i]) && A[s.yes.a] && A[s.no.a]); if (!turns.length) throw Error('scene');
  let at = 0, no = 0, tries = 0, busy = false, good = null, own = '', clean = 0; // clean: right at the first try
  const text = a => { said.replaceChildren(...a.map(i => { const p = $('p:not(.en)', page.P[i]).cloneNode(true); p.querySelectorAll('.ll-pic').forEach(x => x.remove()); p.querySelectorAll('button').forEach(b => { const s = el('span', { className: 'w' }, ...b.childNodes); for (const [k, v] of LA) s.setAttribute(k, v); b.replaceWith(s); }); return p; })); };
  const picture = i => { const f = $$('main figure').filter(f => f.compareDocumentPosition(page.P[i]) & 4).at(-1) ?? $('main figure'), m = $('img', f); pic.src = m.src; pic.alt = m.alt; };
  // On a small screen the picture gives way, so that the cards and the button stay in sight. Where that is not enough, everything in the scene gets smaller
  const fit = () => {
    const over = () => [mic, hear, hand].find(e => !e.hidden).getBoundingClientRect().bottom - dots.getBoundingClientRect().top + 84 - innerHeight, high = h => { pic.style.aspectRatio = 'auto'; pic.style.height = h + 'px'; };
    box.classList.remove('tight'); fig.hidden = false; pic.style.height = pic.style.aspectRatio = ''; let o = over(); if (o <= 0) return;
    const h = pic.getBoundingClientRect().height - o; high(Math.max(88, h)); if (h >= 88) return;
    box.classList.add('tight'); o = over(); if (o <= 0) return high(Math.min(140, 88 - o)); if (88 - o >= 60) high(88 - o); else fig.hidden = true;
  };
  const files = a => a.map(i => page.P[i].dataset.a), quiet = () => { page.shut(); page.stop(); page.hold(); };
  const show = () => {
    const s = turns[at], over = !s; tries = 0; busy = false; [...dots.children].forEach((d, i) => { d.hidden = i >= turns.length; d.classList.toggle('got', i < at); }); hand.hidden = over; $('span', hear).textContent = over ? X.playagain : X.hear; mic.hidden = over || off || !s.yes.ear;
    if (over) return; msg.textContent = ''; text(s.ask); picture(s.ask.at(-1)); good = null;
    const two = [s.yes, s.no].map(x => { const b = el('button', { type: 'button' }), h = el('span', { className: 'h' }); b.innerHTML = x.pic; h.innerHTML = x.h; for (const [k, v] of LA) h.setAttribute(k, v); b.append(h); b.addEventListener('click', () => pick(b, x)); if (x === s.yes) good = b; b.ll = x; return b; });
    hand.replaceChildren(...(Math.random() < .5 ? two : two.reverse())); fit();
  };
  const ask = async () => { fit(); const me = ++no, s = turns[at], r = dots.getBoundingClientRect(), low = mic.hidden ? hear : mic; if (r.top < 60 || low.getBoundingClientRect().bottom > innerHeight) dots.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); if (!await play(...files(s.ask), 'u3')) return; for (const b of hand.children) { if (me !== no || b.disabled) continue; b.classList.add('on'); const ok = await play(b.ll.a); b.classList.remove('on'); if (!ok) return; } };
  const right = async (first, ...words) => { // the story goes on with the child's answer
    const s = turns[at]; if (busy) return; busy = true; const me = ++no; good.classList.add('yes'); mic.hidden = true; for (const b of hand.children) b.disabled = true; if (first) clean++; if (first && s.yes.w) knew(s.yes.w);
    msg.textContent = words[0]; if (await play(...words.slice(1))) { text(s.then); await play(...files(s.then)); } if (me !== no) return; text(s.then);
    await new Promise(r => setTimeout(r, 700)); if (me !== no) return; at++; show(); if (turns[at]) { if (told()) ask(); } else { const nm = name(); msg.textContent = nm?.has ? nm.both(nm.say(nm.praise(clean, turns.length)), nm.say('right', { n: clean, t: turns.length })) : X.right; play('u1'); }
  };
  const told = () => { const r = box.getBoundingClientRect(); return !document.hidden && !document.getElementById('ll-game') && r.top < innerHeight && r.bottom > 0; }; // not when the child has gone on to something else
  const pick = (b, x) => { if (busy || b.disabled) return; quiet(); no++; if (b === good) return right(!hand.querySelector('.no'), X.right, x.a, 'u1'); b.classList.add('no'); b.disabled = true; const w = turns[at].yes.w; if (w) missed(w, 2); msg.textContent = X.again; play('u2', turns[at].yes.a); };
  hear.addEventListener('click', () => { quiet(); if (at >= turns.length) { at = clean = 0; show(); } else if (busy) return; ask(); });
  window.llTold = () => { if (!at && !busy) setTimeout(() => { if (told()) ask(); }, 1200); }; // the story has been told to its end: it turns to the child by itself

  // Aloud: the chapter's own ear judges, here in the page. After a miss the child hears itself, then the teacher; after the second the story goes on kindly
  let rec = null, stream = null, ctx = null, tick = 0, late = 0, turn = 0;
  const label = s => { $('span', mic).textContent = s; }, free = () => { clearInterval(tick); clearTimeout(late); stream?.getTracks().forEach(s => s.stop()); stream = null; ctx?.close().catch(() => {}); ctx = null; mic.classList.remove('live'); sRec.classList.remove('live'); label(X.speak); };
  window.llKidShut = () => { turn++; if (rec) { rec.onstop = null; try { rec.stop(); } catch { /* over already */ } rec = null; } free(); }; addEventListener('pagehide', window.llKidShut); addEventListener('game-touch', () => { if (rec) window.llKidShut(); });
  const none = () => { free(); off = true; mic.hidden = true; msg.textContent = X.nomic; };
  mic.addEventListener('click', async () => {
    if (rec) return rec.stop(); if (busy) return; quiet(); no++; const me = turn, s = turns[at].yes; if (off) return none();
    page.play('data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA'); // a press that starts a sound lets phones play the two voices afterwards
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume().catch(() => {}); } catch { ctx = null; }
    let got; try { got = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return none(); } if (me !== turn) return got.getTracks().forEach(x => x.stop()); stream = got; const parts = [];
    try { const k = ['audio/mp4', 'audio/webm'].find(x => MediaRecorder.isTypeSupported(x)); rec = new MediaRecorder(stream, k ? { mimeType: k } : {}); } catch { rec = null; return none(); }
    rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
    rec.onstop = async () => { const type = rec.mimeType; rec = null; free(); msg.textContent = X.listening; let v = { r: 'none' }; try { v = await page.check(new Blob(parts, { type }), s.ear); } catch { /* not judged */ } dispatchEvent(new CustomEvent('kid-said', { detail: v.r })); if (me !== turn) return;
      if (v.r === 'yes') return right(!tries, X.understood, 'u4'); if (v.r !== 'no') { msg.textContent = X.quiet; return play('u5'); }
      if (own) URL.revokeObjectURL(own); own = v.clip ? URL.createObjectURL(v.clip) : ''; const both = [...(own ? [own] : []), s.a]; if (s.w) missed(s.w, 1);
      if (++tries > 1) return right(false, X.letsgoon, ...both, 'u6'); msg.textContent = X.compare; play(...both, 'u5'); };
    rec.start(); mic.classList.add('live'); sRec.classList.add('live'); label(X.done); msg.textContent = X.now; late = setTimeout(() => rec?.stop(), 6000);
    try { // children take their time: the recording ends 1.2 seconds after the voice does
      const an = ctx.createAnalyser(), b = new Float32Array(an.fftSize = 2048); ctx.createMediaStreamSource(stream).connect(an); let low = 1, top = 0, loud = 0, still = 0, spoke = false, last = performance.now();
      tick = setInterval(() => { an.getFloatTimeDomainData(b); let e = 0; for (const v of b) e += v * v; e = Math.sqrt(e / b.length); const now = performance.now(), d = now - last; last = now; if (!e) return; low = Math.min(low, e); top = Math.max(top, e);
        const k = Math.min(.04, Math.max(.008, low * 3)); loud = e > k ? loud + d : 0; if (loud >= 80) spoke = true; if (spoke) { still = e < Math.max(k * .7, top * .08) ? still + d : 0; if (still >= 1200) rec?.stop(); } }, 40);
    } catch { /* the child presses the button, or six seconds are over */ }
  });
  show(); window.llKidTest = { mem, turns, get at() { return at; }, get good() { return good; } }; // for tests
}

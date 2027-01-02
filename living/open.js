// The story that remembers its reader, for the chapters of every book (README.md). read.js gives it a chapter before it is written into the page and gets it back with more places for the taught words,
// a person who talks to the reader, and the exercises folded away at the end. The chapter files themselves are not changed: without this module, or when anything here fails, a chapter is as it was.
// Nothing is sent from here. What the story remembers stays in this browser until the reader logs out (auth.js removes it); pressed and missed words also go into the student record, which the chapter keeps itself.
import { weave, length, paragraphs, raw } from './text.js?v=living5';
import * as Rules from './rules.js?v=living5';
import { talkHtml, startTalk } from './talk.js?v=living5';
import { LOOK } from './look.js?v=living5';
import { WIDE } from './wide.js?v=living5';
import { namer, spoken } from './name.js?v=living5';
import { on, extra } from './on.js?v=living5';

const DAYS = 40; // chapters whose places are kept as they are
const json = s => { try { return JSON.parse(s); } catch { return null; } };
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const after = (ms, or) => new Promise(r => setTimeout(r, ms, or));
// The extra file of a chapter, asked for together with the chapter itself. Null when there is none
export const fetchExtra = (auth, book, n) => on(book) && extra(book) ? auth.chapter(book, 'living/' + n).then(json).then(d => d?.v === 1 ? d : null).catch(() => null) : null;

// html: the chapter. more: the promise of fetchExtra. first: the promise of the reader's first name (auth.myName). Gives {html, run, words}, or null when this book opens as before
export async function living({ html, book, n, from, learns, more, first, lang = from }) {
  if (!on(book)) return null;
  try {
    const t = await Promise.race([fetch(new URL(`lang/${lang}.json?v=living5`, import.meta.url)).then(r => r.ok ? r.json() : null), after(6000, null)]); if (!t) return null; // on a stalled connection the chapter does not wait
    const data = await Promise.race([more, after(6000, null)]), { html: full, slots, words } = weave(html, data), fresh = json(html.match(/[,\s;]NEW=(\[[^\]]*\])/)?.[1]);
    if (!slots.length || !fresh) return null;
    const me = json(get('learnlanguage-account'))?.user?.id ?? 'preview', KEY = `ll-coach-${learns}-read-${me}`, name = `${book}/${n}`;
    const mine = json(get(KEY)) ?? {}; mine.v = 1; mine.mem ??= {}; mine.ch ??= {};
    const c = mine.ch[name] ??= {}; delete mine.ch[name]; mine.ch[name] = c; for (const k of Object.keys(mine.ch).slice(0, -DAYS)) delete mine.ch[k]; // the last opened stands last
    c.read ??= []; c.talk ??= []; c.loud ??= []; const nm = namer(t, lang, await Promise.race([first, after(6000, '')]).catch(() => ''));
    // What the student record says: words missed on another device, or in an exercise
    for (const [k, s] of Object.entries(json(get(`ll-coach-${learns}-${me}`))?.rec ?? {})) if (k.startsWith('word:') && s.since != null && s.got == null) { const m = Rules.entry(mine.mem, k.slice(5)); if (m.miss !== s.miss) { m.miss = s.miss; m.need = true; m.clean = 0; m.asked ||= 1; } }
    const ch = Rules.prepare(slots, fresh, words), sig = `${slots.length}.${Math.round(words)}`;
    if (!c.plan || c.sig !== sig || c.read.length < 5) { c.plan = Rules.plan(ch, mine.mem); if (c.sig !== sig) c.read = []; c.sig = sig; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch { /* private window, or full */ } }; save();

    // Everything that needs the chapter's own code is written into the page before that code runs
    const priv = html.match(/<p class="priv[^"]*">(.*?)<\/p>/s)?.[1]?.replace(/<[^>]*>/g, '') ?? '', shows = html.match(/\.w\.on::after[^{]*\{([^}]*)\}/)?.[1];
    let out = full.replace('</head>', () => `<style>${shows && !html.includes('.w.n::after') ? `.w.n::after{${shows}}` : ''}${LOOK}</style></head>`);
    if (data?.talk) { const spot = ['<div class="signs"', '<div class="say" id="say"', '<section id="test"'].map(s => out.indexOf(s)).filter(i => i > 0).sort((a, b) => a - b)[0]; if (spot) out = out.slice(0, spot) + talkHtml(data.talk, t, priv, full.match(/class="w"[^>]*>\s*<i lang="([\w-]+)"/)?.[1] ?? full.match(/class="w"[^>]* lang="([\w-]+)"/)?.[1]) + out.slice(spot); }
    out = out.replace('const A=', () => "window.llPage=()=>({A,I,PG:typeof PG==='undefined'?null:PG,EAR:typeof EAR==='undefined'?null:EAR,COACH:typeof COACH==='undefined'?null:COACH,pics:typeof PIC!=='undefined'?PIC:typeof P!=='undefined'?P:{},player,LINES:window.llLines});const A=")
      .replace('const LINES=[', 'const LINES=window.llLines=[').replace(/(hear:\(k,whole,o\)=>)tape\(/, '$1(o.tape||tape)(').replace('const heardIt=(k,j,whole)=>{', s => s + 'if(window.llMute)return;')
      .replace('const judge=(x,k,whole)=>{', () => 'const llWide=' + JSON.stringify(WIDE) + ',judge=(x,k,whole)=>{const w=llWide[k];if(!w)return judge1(x,k,whole);const q=M.lim,g=o=>typeof o==="number"?o*w:Object.fromEntries(Object.entries(o).map(([a,b])=>[a,g(b)]));M.lim=g(q);try{return judge1(x,k,whole)}finally{M.lim=q}};const judge1=(x,k,whole)=>{'); // wide.js: what the ear refuses from the teacher too
    return { html: out, add: data?.add, cheer: nm.cheer, words: () => chosen(mine.mem, fresh, ch), run: () => {
      const go = () => { try { run({ book, n, t, data, mine, c, ch, save, nm, texts: paragraphs(html).map(p => length(raw(p))) }); } catch (x) { console.warn('living', x); document.documentElement.classList.remove('ll-on'); } };
      if (window.llPage || document.readyState !== 'loading') go(); else document.addEventListener('DOMContentLoaded', go, { once: true }); // read.js gives some chapters the file fonts/literata.css: until it is there, the browser holds the chapter's own code back
    } };
  } catch (x) { console.warn('living', x); return null; }
}
// The words for the game: those the reader needs most, then the new ones that are not known yet
function chosen(mem, fresh, ch) {
  const need = Object.keys(ch.by).filter(w => mem[w]?.need && !fresh.includes(w)).sort((a, b) => mem[b].asked - mem[a].asked).slice(0, 7);
  return [...need, ...fresh];
}

function run({ n, t, data, mine, c, ch, save, nm, texts }) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const page = window.llPage?.(); if (!page) throw Error('page');
  if (data?.add) for (const [k, to] of [['A', page.A], ['I', page.I], ['P', page.pics]]) for (const [w, v] of Object.entries(data.add[k] ?? {})) to[w] ??= v; // recordings, meanings and pictures of words that this chapter did not have
  if (data?.lines && page.EAR?.lines) for (const [k, v] of Object.entries(data.lines)) page.EAR.lines[k] ??= v;
  root.classList.add('ll-on');
  // The two oldest books (en-pride, en-eyre) have the ear, but no way in for the talk: this is the same call that their own exercises make
  if (!page.PG && page.EAR?.hearPair && page.LINES) page.PG = { sents: () => page.LINES.map(l => ({ k: l.text.join(' '), snd: l.audio, a: l.goal, check: l.check })), hear: (k, whole, o) => o.tape({ done: async blob => { const s = page.PG.sents().find(s => s.k === k || s.snd === k); if (!blob || !s) return o.fail(); o.done(await page.EAR.hearPair(blob, ...s.check)); } }) };
  window.llPage = () => page;

  // 1. The places
  const at = $$('.ll').reduce((a, e) => { a[+e.dataset.i] = e; return a; }, []), josa = $$('.ll-j'), { mem } = mine;
  const draw = () => { const open = new Set(c.plan.open), show = new Set(c.plan.show); for (const s of ch.slots) { const e = at[s.id], r = $('.ll-r', e), b = $('.w', e), yes = open.has(s.id); if (s.x) e.hidden = !yes; else if (r) { r.hidden = yes; b.hidden = !yes; } b.classList.toggle('n', show.has(s.id)); } for (const e of josa) { const yes = open.has(+e.dataset.j); e.firstChild.hidden = yes; e.lastChild.hidden = !yes; } };
  draw();
  const list = a => a.map(w => shape(w)).map(w => /[\u0590-\u08ff]/.test(w) || root.dir === 'rtl' ? `\u2068${w}\u2069` : w).join(t.and), shape = w => $(`.w[data-w="${CSS.escape(w)}"]`) ? word(w) : w;
  const word = w => { const b = $(`.w[data-w="${CSS.escape(w)}"]`)?.cloneNode(true); if (!b) return w; b.querySelectorAll('rt,rp,.r').forEach(x => x.remove()); const s = b.textContent.trim(); return s.toLowerCase() === w.toLowerCase() ? w : s; };
  const say = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  let tellEnd = 0; const box = Object.assign(document.createElement('div'), { id: 'llTell' }); box.setAttribute('role', 'status'); document.body.append(box);
  const tell = s => { box.textContent = s; box.classList.add('on'); clearTimeout(tellEnd); tellEnd = setTimeout(() => box.classList.remove('on'), 3600); };
  const needs = () => Object.keys(ch.by).filter(w => mem[w]?.need).sort((a, b) => mem[b].asked - mem[a].asked);
  const here = new Set(c.plan.open.map(i => ch.slots[i].w)), old = needs().filter(w => here.has(w) && !ch.fresh.includes(w)).slice(0, 7);
  if (old.length) $('.bar:not([id])>div')?.append(Object.assign(document.createElement('p'), { id: 'llMade', textContent: say(t.made, { words: list(old) }) }));

  // 2. The order of the page: the story, the person who talks, the game, the next chapter. All exercises stay, folded, for those who like them
  const talk = $('#llTalk'), build = $('#build'), end = talk ?? $('#meet') ?? build ?? $$('.scene').at(-1) ?? $('main'), spot = Object.assign(document.createElement('div'), { id: 'll-gift-here' }), next = Object.assign(document.createElement('div'), { id: 'llNext' });
  const fold = document.createElement('details'); fold.id = 'llMore'; fold.append(Object.assign(document.createElement('summary'), { textContent: t.more }));
  const back = Object.assign(document.createElement('p'), { id: 'llBack' }); next.append(back, ...$$('main .next')); if (!$('a', next)) next.append(...$$('#test p.on').filter(p => $('a', p)));
  fold.append(...$$('.signs,#say,#test,#coach').concat(talk && build ? [build] : []).sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1));
  end.after(spot, next, fold);
  const fresher = () => { const w = needs(); back.textContent = w.length ? say(t.back, { words: list(w.slice(0, 8)) }) : ''; };
  fresher();

  // 3. A pressed word: if its meaning was hidden, the reader needed it, and the story brings it back
  const open = b => b.classList.contains('n') || b.classList.contains('on') || document.body.classList.contains('show');
  const asked = new Set(), record = (w, ok) => { try { page.COACH?.see('word:' + w, ok, 'quiz'); if (window.coachDraw) document.dispatchEvent(new Event('coach-new')); } catch { /* the story goes on */ } };
  document.addEventListener('click', e => {
    const b = e.target.closest?.('.w'); if (!b || open(b) || b.llAsked || !b.closest('main,.scene,#llTalk')) return;
    const w = b.dataset.w; b.llAsked = true;
    if (ch.fresh.includes(w) && !mem[w] && !ch.slots.some(s => s.w === w && s.first)) { Rules.entry(mem, w).met = 1; return save(); } // the first meeting, in books that let the reader press a new word to learn it
    Rules.asked(mem, w); if (!asked.has(w)) { asked.add(w); record(w, false); const m = mem[w]; m.miss = (json(JSON.stringify(page.COACH?.rows?.().find(r => r.skill === 'word:' + w) ?? null))?.miss) ?? m.miss; }
    const p = b.closest('[data-p]'); let soon = false;
    if (p) { let from = +p.dataset.p + 3; for (const d of $$('[data-p]')) if (d.getBoundingClientRect().top < innerHeight + 80) from = Math.max(from, +d.dataset.p + 1); soon = Rules.again(ch, c.plan, w, from); draw(); } // only below what is on the screen
    save(); fresher(); tell(say(soon ? t.soon : t.kept, { word: word(w) }));
  }, true);

  // "Delete my record" in the exercises: the story forgets too
  const coach = page.COACH, forget = coach?.forget; if (forget) coach.forget = (...a) => { const r = forget.apply(coach, a); for (const w of Object.keys(mem)) delete mem[w]; for (const k of Object.keys(mine.ch)) if (mine.ch[k] !== c) delete mine.ch[k]; c.plan = Rules.plan(ch, mem); c.read = []; asked.clear(); $('#llMade')?.remove(); draw(); save(); fresher(); return r; };

  // 4. What was really read: a paragraph counts when it stood on the screen long enough. Scrolling past does not count
  const left = new Map($$('[data-p]').filter(d => !c.read.includes(+d.dataset.p)).map(d => [d, 0]));
  const tick = setInterval(() => {
    if (document.hidden || $('#ll-game')) return; if (!left.size) return clearInterval(tick);
    const seen = [...left.keys()].filter(d => { const r = d.getBoundingClientRect(); return r.height && r.bottom > 70 && r.top < innerHeight * .9; }); let news = false;
    for (const d of seen) {
      const time = left.get(d) + .4 / Math.max(1, seen.length * .5), i = +d.dataset.p; left.set(d, time); if (time < Math.max(.8, texts[i] * .11) * .9) continue;
      left.delete(d); c.read.push(i); news = true;
      for (const b of $$('.w', d)) { if (b.hidden || b.closest('[hidden]') || b.llAsked) continue; if (open(b)) Rules.entry(mem, b.dataset.w).met++; else Rules.passed(mem, b.dataset.w); }
    }
    if (news) { save(); fresher(); }
  }, 400);

  // 5. The talk, and 6. what the games found out (game/open.js says it when a game closes)
  if (talk) startTalk(talk, data.talk, t, page, c.talk, { nm, loud: c.loud, change: (d, l) => { c.talk = d; c.loud = l; save(); }, tell, used: (x, spoken) => {
    const a = page.PG?.sents?.().find(s => s.k === x.k)?.a ?? x.a ?? []; for (const w of a) if (ch.by[w]) Rules.passed(mem, w); if (spoken) try { a.forEach(w => page.COACH?.said(w, true)); } catch { /* the story goes on */ } save(); fresher(); } });
  // The first name, when the account has one: said by the one who begins the talk and by the one who speaks at the end of the chapter. In business books the choices are counted instead: right at once, or after a miss
  const last = data?.talk?.turns.at(-1)?.who ?? '', bye = Object.assign(document.createElement('div'), { id: 'llBye' }), on = [...$$('#llNext a')].some(a => +(a.getAttribute('href').match(/[?&]chapter=(\d+)/)?.[1] ?? 0) > n); back.after(bye);
  const meet = !talk && $('#meet #mOpts') ? { at: -1, n: 0, el: Object.assign(document.createElement('div'), { id: 'llCheer' }) } : null;
  const cheers = () => { if (meet) meet.el.replaceChildren(...(nm.has && meet.over ? [spoken(nm, '', nm.both(nm.say(nm.praise(meet.n, meet.of)), nm.say('right', { n: meet.n, t: meet.of })))] : [])); };
  if (nm.has) { bye.append(spoken(nm, last, nm.say(on ? 'next' : 'last'))); $('#llTalk .turn>.who')?.after(Object.assign(document.createElement('p'), { id: 'llHello', className: 'said', textContent: nm.quote(nm.say('hi')) })); }
  const ended = () => { const over = !$('#mBeat').hidden && meet.at === meet.of; if (over !== !!meet.over) { meet.over = over; cheers(); } };
  if (meet) { $('#mBeat').after(meet.el); $('#mOpts').addEventListener('click', e => { const b = e.target.closest('button'), [i, of] = ($('#mN').textContent.match(/\d+/g) ?? []).map(Number); if (!b || !of || meet.at === i) return; if (i === 1) { meet.n = 0; meet.over = false; } meet.at = i; meet.of = of; if (b.classList.contains('yes')) meet.n++; ended(); }); // the chapter has already marked the answer, and without a microphone it has ended too
    new MutationObserver(ended).observe($('#mBeat'), { attributes: true, attributeFilter: ['hidden'] }); }
  addEventListener('ll-game', e => {
    const { missed, right, rounds } = e.detail; for (const w of missed) { Rules.asked(mem, w); record(w, false); }
    for (const w of right) { record(w, true); for (let i = 0; i < Math.min(rounds, 3); i++) Rules.passed(mem, w); } save(); fresher();
  });
  window.llLiving = { mine, c, ch, save }; // for tests
}

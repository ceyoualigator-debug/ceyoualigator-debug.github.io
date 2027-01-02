// A person of the story speaks to the reader, and the reader answers aloud. The talk is written into the chapter before it opens, so that the chapter's own code serves the words in it.
// The chapter's own ear judges what was said. The recording stays in this page and is gone when it has been heard.
const QUIET = 'data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA'; // a phone lets the page speak by itself later only if this press has already started a sound
import { spoken as says } from './name.js?v=living5';
const safe = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);

// T: {head, scene, turns: [{who, t: text or hear: {k, h, m}, say: [{k: recording, h: how it is written, m: what it means, b: what happens then}]}], end}
// lang: the language being learned. Its lines run in their own direction, also in a page that runs from right to left
export function talkHtml(T, t, priv, lang = '') {
  const line = (x, tag) => `<button type="button" ${tag}><span lang="${safe(lang)}" dir="auto">${x.h.replace('<span lang="">', '<span>')}</span><small>${x.m}</small></button>`;
  return `<section id="llTalk"><div><h2>${T.head}</h2><p class="lead">${T.scene}</p>${T.turns.map((u, i) => `<div class="turn" data-t="${i}"${i ? ' hidden' : ''}><span class="who">${u.who}</span>${u.hear ? line(u.hear, `class="ll-line" data-k="${safe(u.hear.k)}"`) : `<p class="said">${u.t}</p>`}<div class="can">${u.say.map((x, a) => line(x, `data-a="${a}"`)).join('')}</div>${u.say.map((x, a) => `<div class="did" data-a="${a}" hidden><div class="you"><span class="who">${t.you}</span>${line(x, `class="ll-line" data-k="${safe(x.k)}"`)}</div><p class="back">${x.b}</p></div>`).join('')}</div>`).join('')}<div class="speak"><button type="button">${t.mic}</button><p aria-live="polite">${t.pick}</p></div><p class="end" hidden>${T.end}</p><p class="end" hidden><button type="button" class="pill">${t.again}</button></p>${priv ? `<p class="ll-priv">${priv}</p>` : ''}</div></section>`;
}

// page: what the chapter lends us {A, PG, EAR, COACH, player}. done: the answers given so far; o.loud: which of them were said aloud and understood. o.change(done, loud): keep them. o.nm: the reader's first name (name.js). o.used(reply): the words in this answer were used. o.tell(text)
export function startTalk(box, T, t, page, done, o) {
  const $ = (s, r = box) => r.querySelector(s), turns = [...box.querySelectorAll('.turn')], speak = $('.speak'), mic = $('button', speak), note = $('p', speak), ends = [...box.querySelectorAll('.end')];
  const sound = k => page.A[k] ?? page.A[page.PG?.sents?.().find(s => s.k === k)?.snd]; // in some books the recordings have names of their own
  const say = k => { const a = sound(k); if (!a) return; window.llStop?.(); page.player.onended = null; page.player.src = a; page.player.play().catch(() => {}); };
  let at = 0, tries = 0, off = false; const { nm, loud } = o, cheer = Object.assign(document.createElement('div'), { id: 'llCheer', hidden: true }); ends[0].before(cheer);
  // The last one who spoke praises the reader by name, with the true count of what was said aloud
  const praise = () => { const n = loud.filter(Boolean).length, all = turns.length, over = at >= all; cheer.hidden = !over || !nm.has; if (!cheer.hidden) cheer.replaceChildren(says(nm, T.turns.at(-1).who, n ? nm.both(nm.say(n >= all ? 'top' : 'well'), nm.say('said', { n, t: all })) : nm.say('well'))); };
  for (const e of box.querySelectorAll('.you>.who')) e.textContent = nm.label(t.you);
  const draw = fresh => {
    at = Math.min(done.length, turns.length); tries = 0;
    turns.forEach((d, i) => { d.hidden = i > at; $('.can', d).hidden = i < at; d.querySelectorAll('.did').forEach((x, a) => { x.hidden = done[i] !== a; }); });
    const over = at >= turns.length; speak.hidden = over; for (const e of ends) e.hidden = !over; praise();
    if (!over) { turns[at].append(speak); rest(); note.textContent = off ? t.only : t.pick; if (fresh) turns[at].scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  };
  const rest = () => { mic.classList.remove('live'); mic.disabled = false; mic.textContent = tries ? t.retry : t.mic; mic.hidden = off; };
  const answer = (a, spoken) => { const x = T.turns[at].say[a]; done[at] = a; loud[at] = spoken ? 1 : 0; o.change(done, loud); o.used(x, spoken); draw(true); if (!spoken) say(x.k); };
  const noMic = () => { off = true; rest(); note.textContent = t.only; };
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b === mic) return listen();
    if (b.closest('.can')) { quit(); return answer(+b.dataset.a); }
    if (b.dataset.k) return say(b.dataset.k);
    if (b.closest('.end')) { done.length = loud.length = 0; o.change(done, loud); draw(true); }
  });

  // The recorder. It stops by itself when the reader has finished, or when the button is pressed again
  let rec = null, stream = null, ctx = null, timer = 0, watch = 0, dead = false, busy = false;
  const release = () => { clearTimeout(timer); clearInterval(watch); stream?.getTracks().forEach(s => s.stop()); stream = null; ctx?.close().catch(() => {}); ctx = null; };
  const quit = () => { dead = true; if (rec?.state === 'recording') rec.stop(); else release(); };
  addEventListener('pagehide', quit); addEventListener('game-touch', quit);
  async function listen() {
    if (rec) { if (rec.state === 'recording') rec.stop(); return; }
    if (busy) return; busy = true; dead = false; window.llStop?.(); page.player.onended = null; page.player.src = QUIET; page.player.play().catch(() => {});
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume().catch(() => {}); } catch { ctx = null; }
    const parts = [];
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true }); if (dead) { busy = false; return release(); }
      const type = ['audio/mp4', 'audio/webm'].find(x => MediaRecorder.isTypeSupported(x)); rec = new MediaRecorder(stream, type ? { mimeType: type } : {});
    } catch { busy = false; rec = null; release(); return noMic(); }
    rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
    rec.onstop = async () => { const type = rec.mimeType; rec = null; release(); if (!dead) { mic.classList.remove('live'); mic.disabled = true; mic.textContent = '…'; try { await heard(parts.length ? new Blob(parts, { type }) : null); } catch (x) { console.warn('talk', x); noMic(); } } busy = false; if (dead) rest(); };
    rec.start(); mic.classList.add('live'); mic.textContent = t.stop; note.textContent = t.live;
    const stop = () => { if (rec?.state === 'recording') rec.stop(); }; timer = setTimeout(stop, 7000);
    if (ctx) try { // silence counts only after the reader has begun to speak
      const a = ctx.createAnalyser(), b = new Float32Array(a.fftSize = 2048); ctx.createMediaStreamSource(stream).connect(a); let low = 1, top = 0, loud = 0, still = 0;
      watch = setInterval(() => {
        a.getFloatTimeDomainData(b); let s = 0; for (const v of b) s += v * v; const v = Math.sqrt(s / b.length); if (!v) return;
        low = Math.min(low * 1.02, v); if (v > Math.max(.008, low * 3.5)) { loud++; top = Math.max(top, v); still = 0; } else if (loud < 3) loud = 0;
        if (loud >= 3 && v < Math.max(.006, low * 2.5, top * .1)) { if (++still >= 16) stop(); } else if (loud >= 3 && v > top * .15) still = 0;
      }, 50);
    } catch { /* the reader presses the button */ }
  }
  // One reply against the recording, by the chapter's own ear: yes, no, quiet or none. Nothing of this goes into the student record (llMute)
  const judge = (blob, k) => new Promise(yes => { setTimeout(() => yes({ r: 'none' }), 20000); const no = () => yes({ r: 'none' }); try { page.PG.hear(k, true, { tape: (...a) => Promise.resolve(a.at(-1).done(blob)).catch(no), begin() {}, done: yes, fail: no }); } catch { no(); } });
  const far = async (blob, k) => { try { const x = page.EAR.speech(await page.EAR.decode(blob)); return x ? page.EAR.parts(x, page.EAR.lines[k]).f.all : 1e9; } catch { return 1e9; } }; // how far the sounds are from a reply, where the ear can tell
  async function heard(blob) {
    await new Promise(r => setTimeout(r, 60));
    const say2 = T.turns[at].say, all = []; window.llMute = true;
    try { if (blob) for (const x of say2) all.push(await judge(blob, x.k)); } finally { window.llMute = false; }
    if (dead) return; const yes = all.map((j, a) => j.r === 'yes' ? a : -1).filter(a => a >= 0);
    const near = async list => { const f = []; for (const a of list) f.push([await far(blob, say2[a].k), a]); f.sort((a, b) => a[0] - b[0]); return f[0]; };
    if (yes.length) { const a = yes.length > 1 ? (await near(yes))[1] : yes[0]; o.tell(all[a].note || (nm.has && !at ? nm.say('well') : t.yes)); return answer(a, true); }
    if (all.length && all.every(j => j.r === 'none')) return noMic(); // this browser can't judge
    if (!all.length || all.every(j => j.r !== 'no')) { rest(); note.textContent = t.quiet; return; }
    const [cost, a] = await near(say2.map((_, i) => i));
    if (++tries > 1) { if (cost > 1e8) { rest(); note.textContent = t.press; return; } o.tell(t.here); return answer(a); } // the second miss: the story goes on with the closer answer
    rest(); note.textContent = t.miss; if (cost < 1e8) say(say2[a].k);
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder || !page.PG?.hear) off = true;
  draw();
}

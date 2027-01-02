// The story that remembers its reader: decides, for one reader, at which places of a chapter the word being learned stands.
// It knows nothing about the page. Nothing here is random: the same reader always gets the same chapter.
//
// A place ("slot", made by text.js) is a spot in the text where a taught word may stand: {id, p: paragraph, pos: position in words, w: the word}
//   b     stands in the chapter as everyone had it before. back: the reader's own word is known too, so the place can also be given back to it
//   x     a small sentence of our own, there only for a reader who needs the word
// What is remembered for a word: met (read past it), clean (read past it without help since the last time), asked (pressed for its meaning), need.
//   need  the reader pressed it while its meaning was hidden, or missed it in the game. Over after CALM meetings without help
//   sure  read past at least SURE times without help
const GAP = 4, NEAR = 2, GROW = 4; // words between two taught words; the same when a needed word has no better place; how many of them per 100 words more when everything is known
export const CALM = 4, SURE = 3, BACK = 7; // meetings; meetings; how often a needed word stands in a chapter

// slots: from weave(). fresh: the words that are new in this chapter. words: how long the chapter is
export function prepare(slots, fresh, words) { const by = {}; for (const s of slots) (by[s.w] ??= []).push(s); return { slots, by, fresh, words }; }
const fits = (s, open, slots, GAP_ = GAP) => { for (let i = s.id - 1; i >= 0 && slots[i].p === s.p && s.pos - slots[i].pos < GAP_; i--) if (open.has(i)) return false; for (let i = s.id + 1; i < slots.length && slots[i].p === s.p && slots[i].pos - s.pos < GAP_; i++) if (open.has(i)) return false; return true; };
const gives = s => !s.b || s.back; // may this place go back to the reader's own language?
export const kind = m => !m ? 'soft' : m.need ? 'need' : m.clean >= SURE ? 'sure' : 'soft';
// The best next place for a word: as far as possible from the places where it already stands
function pick(ch, w, open, extra, gap) {
  const own = ch.by[w].filter(s => open.has(s.id)), end = ch.slots.at(-1).pos; let best = null, far = -Infinity;
  for (const s of ch.by[w]) { if (open.has(s.id) || s.x && !extra || !fits(s, open, ch.slots, gap && s.x ? 0 : gap)) continue; const d = own.length ? Math.min(...own.map(o => Math.abs(o.pos - s.pos))) : end - s.pos; if (d > far) { far = d; best = s; } }
  return best;
}
// No free place for a word the reader asked about: a neighbour that the reader needs less steps aside
function room(ch, w, open, k, count) {
  for (const s of ch.by[w]) {
    if (open.has(s.id) || s.x) continue;
    const near = ch.slots.filter(o => open.has(o.id) && o.p === s.p && Math.abs(o.pos - s.pos) < GAP);
    if (near.every(o => gives(o) && k[o.w] && k[o.w] !== 'need' && count(o.w) > 1)) { near.forEach(o => open.delete(o.id)); return s; }
  }
  return null;
}
// mem: what is remembered, by word. Gives the places that are open, and those of them that show their meaning
export function plan(ch, mem) {
  const open = new Set(), show = new Set(), old = Object.keys(ch.by).filter(w => !ch.fresh.includes(w)), k = Object.fromEntries(old.map(w => [w, kind(mem[w])]));
  const base = ch.slots.filter(s => s.b), of = x => old.filter(w => k[w] === x), count = w => ch.by[w].filter(s => open.has(s.id)).length, put = s => open.add(s.id);
  for (const s of base) put(s);
  // 1. Words the reader asked about come back often
  const need = of('need').sort((a, b) => mem[b].asked - mem[a].asked);
  for (let i = 0; i < BACK; i++) for (const w of need) if (count(w) <= i) { const s = (i < 4 ? null : pick(ch, w, open)) || pick(ch, w, open, true) || room(ch, w, open, k, count) || (i < 2 ? pick(ch, w, open, true, NEAR) : null); if (s) put(s); }
  // 2. The more words the reader knows, the more of the new language stays
  const share = old.length ? of('sure').length / old.length : 0, most = Math.round(base.length + ch.words / 100 * (1.5 + (GROW - 1.5) * share)), goal = Math.round(base.length + ch.words / 100 * GROW * share);
  for (let go = true; go && open.size < goal;) { go = false; for (const w of of('sure').sort((a, b) => count(a) - count(b))) { if (open.size >= goal) break; const s = pick(ch, w, open); if (s) { put(s); go = true; } } }
  // 3. Never too much on one page: words that need it least step back first
  for (const [x, keep] of [['sure', 1], ['soft', 2]]) for (let go = true; go && open.size > most;) { go = false; for (const w of of(x).sort((a, b) => count(b) - count(a))) { if (open.size <= most) break; const s = count(w) > keep && ch.by[w].filter(s => open.has(s.id) && gives(s)).at(-1); if (s) { open.delete(s.id); go = true; } } }
  // The meaning stands at the places where the chapter itself shows it, and at the first places of a word that the reader asked about
  for (const s of base) if (s.first && open.has(s.id)) show.add(s.id);
  for (const w of need) ch.by[w].filter(s => open.has(s.id)).slice(0, mem[w].asked > 2 ? 2 : 1).forEach(s => show.add(s.id));
  return { open: [...open].sort((a, b) => a - b), show: [...show] };
}
// The reader asks for a word while reading: it returns soon, and a little later again. from: the first paragraph not read yet
export function again(ch, pl, w, from) {
  const open = new Set(pl.open), later = (ch.by[w] ?? []).filter(s => s.p >= from); let left = 3 - later.filter(s => open.has(s.id)).length, last = -1e9;
  for (const s of later) { if (open.has(s.id)) { last = s.pos; continue; } if (left <= 0) break; if (s.pos - last < 60 || !fits(s, open, ch.slots)) continue; open.add(s.id); last = s.pos; left--; }
  const next = later.find(s => open.has(s.id)); if (next && !pl.show.includes(next.id)) pl.show.push(next.id);
  pl.open = [...open].sort((a, b) => a - b); return !!next;
}
export const entry = (mem, w) => mem[w] ??= { met: 0, clean: 0, asked: 0, need: false };
export function passed(mem, w) { const m = entry(mem, w); m.met++; m.clean++; if (m.need && m.clean >= CALM) m.need = false; }
export function asked(mem, w) { const m = entry(mem, w); m.asked++; m.clean = 0; m.need = true; }

// Reads the story part of a chapter as the server sends it, without running it, and puts it together again with every place where a taught word may stand.
// The same file is used by the site and by the tool that makes the extra files (tool/living.mjs), so that both count alike.
//
// Raw text: the text of a paragraph as it is written in the file, without its tags; each taught word in it counts as one sign, WORD.
export const WORD = '\uE000';
const ENDS = ['<div class="signs"', 'id="say"', '<section id="test"', 'id="build"', 'id="meet"', '<script'];
const SIGN = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
export const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1].replace(/&(?:#(x?)([\da-f]+)|(\w+));/gi, (m, x, n, k) => n ? String.fromCodePoint(parseInt(n, x ? 16 : 10)) : SIGN[k] ?? m);

// The paragraphs: where each one's text stands in the file, and its pieces: {s} text, {t} a tag, {b} a taught word
export function paragraphs(html) {
  const from = html.indexOf('<main>'), list = []; if (from < 0) return list;
  let to = html.length; for (const e of ENDS) { const i = html.indexOf(e, from); if (i > 0) to = Math.min(to, i); }
  const P = /<div class="p(?: [^"]*)?"[^>]*>/g; P.lastIndex = from;
  for (let m; (m = P.exec(html)) && m.index < to;) {
    const open = /<p(?:\s[^>]*)?>/g; open.lastIndex = P.lastIndex; const o = open.exec(html); if (!o) break;
    const start = open.lastIndex, end = html.indexOf('</p>', start); if (end < 0) break;
    list.push({ tag: m.index + 4, start, end, parts: pieces(html.slice(start, end)) }); P.lastIndex = end;
  }
  return list;
}
function pieces(s) {
  const out = [];
  for (let i = 0; i < s.length;) {
    if (s[i] !== '<') { let j = s.indexOf('<', i); if (j < 0) j = s.length; out.push({ s: s.slice(i, j) }); i = j; continue; }
    const j = s.indexOf('>', i) + 1, tag = s.slice(i, j);
    if (/^<button class="w[ "]/.test(tag)) { const e = s.indexOf('</button>', j) + 9; out.push({ b: s.slice(i, e), w: attr(tag, 'data-w'), g: attr(tag, 'data-g'), first: /class="w n"/.test(tag) }); i = e; } else { out.push({ t: tag }); i = j; }
  }
  return out;
}
export const raw = p => p.parts.map(x => x.s ?? (x.b ? WORD : '')).join('');

// How long a text is, counted in words. Languages without spaces: about five signs of Thai, or one and a half of Chinese and Japanese, are a word.
export const length = s => { let n = 0; for (const w of s.replace(/&\w+;/g, ' ').match(/[\p{L}\p{N}\p{M}][\p{L}\p{N}\p{M}’'-]*/gu) ?? []) { const c = w.match(/[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]/gu)?.length ?? 0, t = w.match(/[\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]/gu)?.length ?? 0; n += c || t ? c / 1.5 + t / 5 : 1; } return n; };

const BEFORE = /[“‘«„「『（(¿¡—-]+$/u, AFTER = /^[^\s\p{L}\p{N}\p{M}<]+/u;
const button = (h, g, n) => h.replace(/^<button class="w[^"]*"/, `<button class="w"`).replace(/data-g="[^"]*"/, () => `data-g="${g}"`);

// Chinese, Japanese or Thai text has no spaces between words. Some books still put one on each side of a taught word, others don't. In a book that does, the two spaces
// belong to the foreign word: they go when the reader's own word stands there again (LOOK hides them), and a new place brings them along.
const NOSPACE = '[\\p{sc=Han}\\p{sc=Hiragana}\\p{sc=Katakana}\\p{sc=Thai}\\p{sc=Lao}\\p{sc=Khmer}\\p{sc=Myanmar}ー]', TIGHT = new RegExp(`${NOSPACE}$`, 'u'), LOOSE = new RegExp(`^${NOSPACE}`, 'u'), GAP = '<span class="ll-g"> </span>';
const spaced = ps => { const all = ps.map(raw).join('\n'), n = x => all.match(new RegExp(`${NOSPACE}${x}${WORD}`, 'gu'))?.length ?? 0; return n(' ') > n(''); };

// Korean: the small word after a noun goes by the last sound of that noun (girl은, 아가씨는). Where the reader's word and the foreign word end differently, it stands there twice,
// and only the one that fits the word on the page is shown (.ll-j, data-j = its place). After the foreign word of a new place: data.e, made by the tool ("c" a consonant, "l" ㄹ, "v" a vowel).
const H = '[가-힣]', JOSA = [['은', '는', '(?:커녕|요)?'], ['이', '가', ''], ['을', '를', ''], ['과', '와', '(?:는|도|의)?'], ['으로', '로', '(?:는|도|만|만은|서|서는|서도|서의|써|부터|까지|의|라도|요)?'], ['아', '야', '(?=[,!])'], ['이야', '야', '(?:말로)?'],
  ['이랑', '랑', '(?:은|는|도)?'], ['이나', '나', '(?:마)?'], ['이든', '든', '(?:지|가)?'], ['이란', '란', '(?:다)?'], ['이라', '라', `(?:(?:고|는|면|도|서|니|기|며|던|야|네|지|곤)${H}*)?`], ['이었', '였', `${H}+`], ['이에요', '예요', ''], ['이셨', '셨', `${H}+`], ['이다', '다', ''],
  ...[['이고', '(?:요)?'], ['이며', ''], ['이면', '(?:서)?'], ['이지', '(?:만|요)?'], ['이니', '(?:까)?'], ['이거나', ''], ['이죠', ''], ['이시', `${H}+`]].map(([c, m]) => [c, c.slice(1), m, true])] // true: after a vowel both are right, so a written 이 stays
  .flatMap(([c, v, more, free]) => [[c, c, free ? c : v], [v, c, v]].map(([f, c, v]) => ({ f, c, v, is: new RegExp(`^${f}${more}(?!${H})`) })));
export const ends = s => { const c = s.replace(/<[^>]*>/g, '').replace(/[^\p{L}\p{N}]+$/u, '').at(-1); if (!c || !/[가-힣]/.test(c)) return null; const k = (c.charCodeAt(0) - 0xAC00) % 28; return k === 0 ? 'v' : k === 8 ? 'l' : 'c'; };
const fits = (j, k) => k === 'v' || k === 'l' && j.c === '으로' ? j.v : j.c;
export const josa = s => JOSA.find(j => j.is.test(s));
export const spoken = b => [...b.matchAll(/<rt\b[^>]*>(.*?)<\/rt>/gs)].at(-1)?.[1] ?? b.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim(); // a foreign word as it is heard

// English and Hungarian: "a" or "an", "a" or "az" goes by the word after it (a manzana, an apple). The same way: both stand there, the one that fits is shown (.ll-j, data-j = the place after it)
const ARTICLE = { en: [/(?<![\p{L}\p{N}’'-])(an?)((?: |&nbsp;)(?:<[^<>]*>|[“‘(])*)$/iu, 'n'], hu: [/(?<![\p{L}\p{N}’'-])(az?)((?: |&nbsp;)(?:<[^<>]*>|[„”(])*)$/iu, 'z'] };
const vowel = (w, silent) => { const x = w.normalize('NFD').replace(/^[^\p{L}\p{N}]+/u, '').toLowerCase(); return /^[a-z8]/.test(x) ? /^(?:[aeio8]|u(?!ni|s[eu]|ro|ti|te)|hour|hono|hones|heir)/.test(x) && !/^(?:one|once|eu)/.test(x) || !!silent && x[0] === 'h' : null; };
const article = (s, [form, more], id, own, far, open) => { const m = s.match(form); if (!m) return s; const is = v => v == null ? m[1] : m[1][0] + (v ? more : ''), mine = own ? is(more === 'z' ? /^[^\p{L}]*[aáeéiíoóöőuúüű]/iu.test(own) : vowel(own)) : m[1], other = far ? is(vowel(spoken(far).replace(/<[^>]*>/g, ''), /lang="(?:fr|es|it|pt)/.test(far))) : m[1];
  return mine === other ? s.slice(0, m.index) + mine + m[2] : `${s.slice(0, m.index)}<span class="ll-j" data-j="${id}"><span${open ? ' hidden' : ''}>${mine}</span><span${open ? '' : ' hidden'}>${other}</span></span>${m[2]}`; };

// html: the chapter. data: its extra file, or null. Gives back the chapter with all places in it, all of them closed except today's words, and the list of places.
// A place that no longer fits the text (the chapter was corrected after its extra file was made) is left out.
export function weave(html, data) {
  const ps = paragraphs(html), slots = [], lost = [], gaps = spaced(ps), small = ARTICLE[html.match(/<html[^>]*\slang="(\w\w)/)?.[1]]; let out = '', at = 0, pos = 0, base = 0;
  const by = (ps, list) => { const m = new Map(); for (const x of list ?? []) (m.get(x[0]) ?? m.set(x[0], []).get(x[0])).push(x); return m; };
  const places = by(ps, data?.p), own = by(ps, data?.x);
  ps.forEach((p, i) => {
    const text = raw(p), here = (places.get(i) ?? []).filter(x => { const ok = text.substr(x[1], x[2].length) === x[2]; if (!ok) lost.push(x); return ok; }).sort((a, b) => a[1] - b[1]);
    let s = '', o = 0, eat = false, noun = null;
    const slot = (inside, x) => { const id = slots.push({ id: slots.length, p: i, pos, ...x }) - 1; return `<span class="ll" data-i="${id}">${inside}</span>`; };
    const put = x => { if (noun) x = after(x); s += eat ? x.slice(1) : x; if (x) eat = false; };
    const after = x => { const q = x.match(/^[”’»)\]』」]*/)[0], t = x.slice(q.length); if (!t) return x; const { id, own, far, open } = noun; noun = null; const j = josa(t); if (!j) return x;
      const mine = own ? fits(j, own) : j.f, other = far ? fits(j, far) : j.f; return mine === other ? x : `${q}<span class="ll-j" data-j="${id}"><span${open ? ' hidden' : ''}>${mine}</span><span${open ? '' : ' hidden'}>${other}</span></span>${t.slice(j.f.length)}`; };
    for (const part of p.parts) {
      if (part.t) { s += part.t; continue; }
      if (part.b) { const back = data?.b?.[base++], far = gaps && back, left = far && text[o - 1] === ' ' && TIGHT.test(text.slice(0, o - 1)) && / (?:<[^<>]*>)*$/.test(s), right = far && text[o + 1] === ' ' && LOOSE.test(text.slice(o + 2));
        if (left) s = s.replace(/ ((?:<[^<>]*>)*)$/, '$1'); eat = right; if (small && back) s = article(s, small, slots.length, back.replace(/<[^>]*>/g, ''), null, true);
        s += slot((back ? `<span class="ll-r" hidden>${back}</span>` : '') + (left ? GAP : '') + part.b + (right ? GAP : ''), { w: part.w, b: 1, first: part.first, back: !!back }); noun = back && ends(back) ? { id: slots.length - 1, own: ends(back), open: true } : null; pos += 1; o += 1; continue; }
      let t = part.s;
      while (here.length && here[0][1] < o + t.length) {
        const [, a, old, w, g, h] = here.shift(), cut = a - o;
        if (cut < 0 || cut + old.length > t.length) { lost.push([i, a, old, w]); continue; } // a tag stands in the middle of it
        let lead = t.slice(0, cut), rest = t.slice(cut + old.length); const q = lead.match(BEFORE)?.[0] ?? '', e = rest.match(AFTER)?.[0] ?? '';
        lead = lead.slice(0, lead.length - q.length); rest = rest.slice(e.length); pos += length(lead);
        const near = (x, y) => gaps && x && (y.test(x) || x === WORD) ? GAP : '';
        const one = slot(`<span class="ll-r">${old}</span>${q ? '' : near(text.slice(0, a).match(/.$/su)?.[0], TIGHT)}${button(data.h[h], g).replace('<button ', '<button hidden ')}${e ? '' : near(text.slice(a + old.length).match(/^./su)?.[0], LOOSE)}`, { w });
        put(lead); if (small) s = article(s, small, slots.length - 1, null, data.h[h], false); const say = spoken(data.h[h]), far = ends(say) ?? data.e?.[say]; noun = far && ends(old) ? { id: slots.length - 1, far, open: false } : null; s += (q || e ? `<span class="k">${q}${one}${e}</span>` : one); pos += length(old); o += t.length - rest.length; t = rest;
      }
      put(t); pos += length(t); o += t.length;
    }
    let on = pos; for (const [, before, w, g, after, h] of own.get(i) ?? []) { // a small sentence of our own, only for a reader who needs the word in it
      const q = before.match(BEFORE)?.[0] ?? '', e = after.match(AFTER)?.[0] ?? '', id = slots.push({ id: slots.length, p: i, pos: on + length(before), w, x: 1 }) - 1; on += length(before) + 1 + length(after);
      s += `<span class="ll ll-x" data-i="${id}" hidden>${data.gap ?? ' '}${before.slice(0, before.length - q.length)}<span class="k">${q}${button(data.h[h], g)}${e}</span>${after.slice(e.length)}</span>`;
    }
    pos += 2; out += `${html.slice(at, p.tag)} data-p="${i}"${html.slice(p.tag, p.start)}${s}`; at = p.end;
  });
  return { html: out + html.slice(at), slots, lost, words: Math.round(pos), paragraphs: ps.length };
}

// Takes the words of a chapter out of its page, without running it: what a word looks like in the story, how it is read, what it means, its picture and its recording.
// Three kinds of chapters have the same four lists (A recordings, I meanings, NEW the words of this chapter, and pictures), written as JSON.
const after = (s, i) => { // the JSON value that starts at i
  const open = s[i], close = open === '{' ? '}' : ']'; let deep = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '"') { do { j = s.indexOf('"', j + 1); if (j < 0) return null; let b = j; while (s[b - 1] === '\\') b--; if ((j - b) % 2 === 0) break; } while (true); } // jumps over a text; recordings are long
    else if (c === open) deep++;
    else if (c === close && !--deep) return { value: JSON.parse(s.slice(i, j + 1)), end: j + 1 };
  }
  return null;
};
const list = (s, name, open) => { const at = s.search(new RegExp(`[,\\s;]${name}=\\${open}`)); return at < 0 ? null : after(s, at + name.length + 2); };
const sounds = s => {
  const at = s.indexOf('const A=') + 8; if (at < 8) return null;
  if (s[at] === '{') return after(s, at).value;
  const names = after(s, s.indexOf('{', at)), files = after(s, s.indexOf('[', s.indexOf('))(', names.end))).value; // every recording once, and a number for each word
  return Object.fromEntries(Object.entries(names.value).map(([k, i]) => [k, files[i]]));
};
const SIGN = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const plain = h => h.replace(/<[^>]*>/g, '').replace(/&(#x?)?(\w+);/g, (m, n, c) => n ? String.fromCodePoint(parseInt(c, n === '#x' ? 16 : 10)) : SIGN[c] ?? m).replace(/[\u200e\u200f\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
const SMALL = /<rt\b[^>]*>(.*?)<\/rt>|<span class="r"[^>]*>(.*?)<\/span>|<small\b[^>]*>(.*?)<\/small>/gs;
const RUBY = /<ruby\b[^>]*>.*?<rt\b[^>]*>(.*?)<\/rt>.*?<\/ruby>/gs; // a word that is only partly in ruby (申します) is read as a whole
const halves = h => { const r = []; h = h.replace(/<rp\b.*?<\/rp>/gs, ''); if (h.search(RUBY) >= 0 && plain(h.replace(RUBY, ''))) return { w: plain(h.replace(SMALL, '')), r: plain(h.replace(RUBY, '$1')) }; const w = plain(h.replace(SMALL, (m, a, b, c) => { r.push(plain(a ?? b ?? c)); return ''; })); return { w, r: r.join(' ').trim() }; };
const picture = p => { // always an SVG of a known size: Firefox draws none without one
  if (typeof p !== 'string' || !p) return '';
  if (p.startsWith('data:image/svg+xml')) { const i = p.indexOf(','); try { p = p.slice(0, i).includes('base64') ? decodeURIComponent(escape(atob(p.slice(i + 1)))) : decodeURIComponent(p.slice(i + 1)); } catch { return ''; } }
  if (!p.startsWith('<svg')) return p.startsWith('data:image/') ? p : '';
  const end = p.indexOf('>'), head = p.slice(0, end).replace(/ (width|height|xmlns)="[^"]*"/g, '');
  return 'data:image/svg+xml,' + encodeURIComponent(head.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"') + p.slice(end));
};
// want: other words than the new ones of the chapter, for a reader who needs them (living/open.js); add: recordings, meanings and pictures of words the chapter does not have itself
export function words(html, n, { want, add } = {}) {
  const A = { ...add?.A, ...sounds(html) }, I = { ...add?.I, ...list(html, 'I', '{')?.value }, NEW = want ?? list(html, 'NEW', '[')?.value;
  if (!NEW || !Object.keys(I).length) return null;
  const P = { ...add?.P, ...(list(html, 'PIC', '{')?.value ?? list(html, 'P', '{')?.value) }, near = {}, by = (a, b) => { (near[a] ??= []).push(b); (near[b] ??= []).push(a); };
  for (const name of ['NEARBY', 'ALIKE', 'NEAR']) { const o = list(html, name, '{')?.value; if (o) for (const [a, bs] of Object.entries(o)) if (Array.isArray(bs)) for (const b of bs) by(a, b); }
  for (const m of (html.match(/[,\s;]ALIKE=\[(\[.*?\])\]/s)?.[1] ?? '').matchAll(/\[(['"])(.*?)\1, ?(['"])(.*?)\3\]/g)) by(m[2], m[4]); // pairs, in the children's chapters
  const seen = {}; // how the story writes each word: the same word may stand there with a capital or another ending
  for (const m of html.matchAll(/<button\b[^>]*class="w[ "][^>]*>(.*?)<\/button>/gs)) { const k = plain(m[0].match(/data-w="([^"]*)"/)?.[1] ?? ''); if (k) { const h = halves(m[1]); if (h.w) ((seen[k] ??= new Map()).get(h.w) ?? seen[k].set(h.w, { ...h, times: 0 }).get(h.w)).times++; } }
  const out = [];
  for (const k of NEW) {
    const i = I[k]; if (!i || !A[k]) continue;
    const kid = !Array.isArray(i), m = plain(String(kid ? i.t ?? i.zh : i[1])), forms = [...(seen[k]?.values() ?? [])].sort((a, b) => b.times - a.times || (b.w > a.w ? 1 : -1));
    let h = kid ? halves(i.h ?? k) : forms.find(f => f.w === k) ?? forms[0] ?? { w: k, r: '' };
    if (!h.r) h = { ...h, r: forms.find(f => f.w === h.w && f.r)?.r ?? '' };
    if (!h.r && !kid && typeof i[0] === 'string' && i[0] !== h.w && !/[a-z]/i.test(h.w)) h = { ...h, r: plain(i[0]) }; // how it is said, in letters
    if (h.w !== k && h.w.toLowerCase() === k.toLowerCase()) h = { ...h, w: k };
    out.push({ k, w: h.w, r: h.r === h.w ? '' : h.r, m, p: picture(kid ? i.pic : P[k]), s: A[k], also: (kid ? [] : [i[0], i[2]]).filter(x => typeof x === 'string').map(plain), near: [...new Set(near[k] ?? [])] });
  }
  return { n, words: out, faces: (html.match(/@font-face\s*\{[^}]*\}/g) ?? []).filter(f => f.includes('url(data:') || f.includes('url("data:') || f.includes("url('data:")) };
}
// The meaning as the word shooter shows and speaks it: one of its parts large, the others small beside it. `has` lists what is recorded in the reader's language (game/say/XX.json).
export const spokenKey = (s, l) => {
  s = s.toLowerCase().normalize('NFC').replace(/’/g, "'");
  if (l === 'ru' || l === 'uk') s = s.replace(/\u0301/g, '');
  if (l === 'he') s = s.replace(/[\u0591-\u05c7]/g, '');
  if (l === 'ar' || l === 'fa' || l === 'ur') s = s.replace(/[\u064b-\u0655\u0670\u0640\u200c]/g, '');
  return s.replace(/\s+/g, ' ').replace(/^[\s.…·~〜～\-–¡¿]+|[\s.!?。！？…·؟।\-–~〜～]+$/g, '');
};
export const meaning = (m, l, has = {}) => {
  const notes = [], rest = m.replace(/\s*[（(]([^）)]*)[）)]/g, (_, n) => { notes.push(n.trim()); return ''; }).trim() || m;
  const gap = rest.match(/[;，；、\/،؛]\s*/)?.[0] ?? ', ', p = rest.split(/[,;，；、\/،؛]/).map(s => s.trim()).filter(Boolean), i = Math.max(0, p.findIndex(s => Object.hasOwn(has, spokenKey(s, l))));
  return { show: p[i] ?? m, more: [...p.filter((_, j) => j !== i), ...notes.filter(Boolean)].join(gap), f: p.length && Object.hasOwn(has, spokenKey(p[i], l)) ? has[spokenKey(p[i], l)] : null };
};

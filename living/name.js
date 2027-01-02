// The reader's first name in the books (jerry, 2027-01-02: "Could we also use the users first name in the conversation in the quest in the books", "like great Jerry you succeeded 9 words of 10",
// "the name should be taken from registration and can't be changed"). It is typed at registration and belongs to the account (supabase/first-name.sql, auth.js). read.js brings it along; the books ask for nothing,
// keep nothing and send nothing. Without a name every sentence here is left out. In children's books it is the nickname that the parent has chosen.
// As it was typed, without signs that steer the writing direction or look like code. All in small letters: the first one becomes a capital. Also used by the registration form (site.js)
export const tidy = (s, lang) => { const x = [...String(s ?? '').normalize('NFC').replace(/[\p{Cc}\u200e\u200f\u202a-\u202e\u2066-\u2069<>{}]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, 30).join('').trim(); return !/\p{L}/u.test(x) ? '' : x === x.toLocaleLowerCase(lang) ? x.replace(/(^|[\s-])(\p{Ll})/gu, (_, a, b) => a + b.toLocaleUpperCase(lang)) : x; };

// t: the sentences of this language (lang/*.json). first: the name. kid: it is a child's nickname
export function namer(t, lang, first, kid = false) {
  const N = t.name, name = N ? tidy(first, lang) : '', apart = s => `\u2068${s}\u2069`; // the name keeps its own writing direction inside the sentence
  const called = () => (N.sir && !(kid && lang !== 'ja') ? N.sir : '{name}').replace('{name}', () => apart(name));
  const me = {
    has: !!name,
    say: (k, o = {}) => N[k].replace(/\{(\w+)\}/g, (_, x) => x === 'name' ? called() : o[x]),
    quote: s => N.quo[0] + s + N.quo[1],
    both: (a, b) => a + (/[\u3000-\u303f\uff00-\uffef]$/.test(a) ? '' : ' ') + b, // Chinese and Japanese signs bring their own space
    praise: (n, of) => n >= of ? 'top' : n >= of * .6 ? 'well' : 'start', // the count stands beside it, so the word must be fair
    label: you => me.has && !N.voc ? name : you, // some languages change a name when they call it: that form is no label
    cheer: () => me.has ? ['top', 'well', 'start'].map(k => me.say(k)) : null,
  };
  return me;
}

// Somebody says something: the name of the one who speaks, and the words. Without a speaker (business books) only the words
export function spoken(nm, who, text, tag = 'div') {
  const e = document.createElement(tag), p = Object.assign(document.createElement('p'), { className: 'said', textContent: who ? nm.quote(text) : text }); e.className = 'll-says';
  if (who) e.append(Object.assign(document.createElement('span'), { className: 'who', textContent: who })); e.append(p); return e;
}

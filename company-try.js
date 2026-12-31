// Only for a private test version (config.js without a server): company accounts that live in this browser, with the same answers as supabase/company.sql. Nothing is sent, and nobody else sees it.
const KEY = 'll-company-try';
let s = { firm: null, me: null }; // me: the member this visitor is
try { s = JSON.parse(localStorage.getItem(KEY)) ?? s; } catch { /* private window */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window */ } };
const id = () => Math.random().toString(16).slice(2, 10) + Date.now().toString(16), code = () => Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join(''), no = x => { throw new Error(x); };
const mine = () => s.firm?.members.find(m => m.id === s.me), free = () => s.firm.orders.reduce((n, o) => n + o.places, 0) - s.firm.members.filter(m => m.book).length;
const boss = () => mine()?.role === 'admin' ? s.firm : no('not_company_admin'), admins = () => s.firm.members.filter(m => m.role === 'admin').length;
const find = i => s.firm.members.find(m => m.id === i) ?? no('other'), named = (x, e) => /^[^<>@/\\]{1,60}$/.test(x) && !/www\.|\.[a-z]{2,}/i.test(x) ? x : no(e);
const DO = {
  my_company() {
    const m = mine(), f = s.firm; if (!m) return null;
    const base = { company: f.name, role: m.role, name: m.name, book: m.book };
    return m.role !== 'admin' ? base : { ...base, places: f.orders.reduce((n, o) => n + o.places, 0), free: free() - f.invites.length, join_code: f.code, members: f.members.map(x => ({ ...x, me: x === m })).sort((a, b) => (b.role === 'admin') - (a.role === 'admin') || a.name.localeCompare(b.name)), invites: f.invites, orders: f.orders };
  },
  company_create({ p_company, p_name }) { if (mine()) no('in_company'); if (p_company.length < 2) no('company_name'); named(p_company, 'company_name'); s = { me: id(), firm: { name: p_company, code: null, members: [], invites: [], orders: [] } }; s.firm.members.push({ id: s.me, name: named(p_name, 'name'), role: 'admin', book: null, chapter: 0, joined: new Date() }); },
  company_buy({ p_places, p_country, p_method }) { boss().orders.unshift({ places: p_places, usd_cents: p_places * 1999, country: p_country, method: p_method, at: new Date() }); },
  company_invite({ p_emails }) {
    const f = boss(), list = [...new Set(p_emails.map(e => e.toLowerCase()))]; if (list.some(e => !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(e))) no('emails');
    const fresh = list.filter(e => !f.invites.some(i => i.email === e)); if (fresh.length + f.invites.length > free()) no('places');
    f.invites.push(...fresh.map(email => ({ id: id(), email, code: code(), emailed: false, until: new Date(Date.now() + 30 * 864e5) }))); return fresh.length;
  },
  send() { let sent = 0; for (const i of s.firm?.invites ?? []) if (!i.emailed) { i.emailed = true; sent++; } return { sent, failed: 0 }; },
  company_uninvite({ p_id }) { boss().invites = s.firm.invites.filter(i => i.id !== p_id); },
  company_link({ p_on }) { boss().code = p_on ? code() : null; },
  company_look({ p_code }) { const i = s.firm?.invites.find(i => i.code === p_code); return s.firm && (i || s.firm.code === p_code) ? { company: s.firm.name, full: free() < 1 } : null; },
  company_join({ p_code, p_name, p_book }) {
    if (mine()) no('in_company'); if (!DO.company_look({ p_code })) no('invite'); if (free() < 1) no('places');
    s.me = id(); s.firm.members.push({ id: s.me, name: named(p_name, 'name'), role: 'employee', book: p_book, chapter: 0, joined: new Date() }); s.firm.invites = s.firm.invites.filter(i => i.code !== p_code);
  },
  company_read({ p_book }) { const m = mine() ?? no('other'); if (!p_book && m.role !== 'admin') no('needs_place'); if (p_book && !m.book && free() < 1) no('places'); m.book = p_book; },
  company_remove({ p_id }) { boss(); const m = find(p_id); if (m.role === 'admin' && admins() < 2) no('last_admin'); s.firm.members = s.firm.members.filter(x => x !== m); },
  company_role({ p_id, p_admin }) { boss(); const m = find(p_id); if (!p_admin && admins() < 2) no('last_admin'); m.role = p_admin ? 'admin' : 'employee'; },
  company_leave() { const m = mine(); if (m.role === 'admin' && admins() < 2 && s.firm.members.length > 1) no('last_admin'); s.firm.members = s.firm.members.filter(x => x !== m); s.me = null; },
  company_close() { boss(); s = { firm: null, me: null }; },
};
export async function answer(name, args) { if (name !== 'my_company') await new Promise(r => setTimeout(r, 200)); const a = DO[name](args); keep(); return a === undefined ? null : structuredClone(a); }

// The line at the top of the test version: look at the page as the admin, or as somebody who has just been invited.
export function bar(auth, go) {
  const box = document.createElement('p'); box.className = 'strip trybar';
  const make = (text, work) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'plain'; b.textContent = text; b.addEventListener('click', async () => { if (!await auth.user()) await auth.signIn({ email: 'reader@example.com' }, ''); go(work()); keep(); }); return b; };
  const sample = () => { // a company with people in it, so that every part of the page can be seen
    const day = n => new Date(Date.now() - n * 864e5), member = (name, book, chapter, n, role = 'employee') => ({ id: id(), name, role, book, chapter, joined: day(n) });
    s = { me: null, firm: { name: 'Blue Harbor Trading', code: code(), members: [member('Jerry', null, 0, 20, 'admin'), member('陈雨桐', 'en-work', 7, 18), member('佐藤 美咲', 'ja-en-work', 3, 12), member('김서연', 'ko-en-work', 1, 6), member('Claire Fontaine', 'fr-en-work', 10, 19), member('Lukas Weber', 'de-en-work', 4, 15), member('Lucía Ortega', 'es-en-work', 0, 1)], invites: ['lin@example.com', 'marco@example.com'].map(email => ({ id: id(), email, code: code(), emailed: true, until: day(-26) })), orders: [{ places: 10, usd_cents: 19990, country: 'CN', method: 'alipay', at: day(20) }] } };
  };
  box.append('Test version. Nothing is sent or paid. ',
    make('See a company with employees', () => { sample(); s.me = s.firm.members[0].id; }), ' ',
    make('Be an invited employee', () => { if (!s.firm || free() < 1) sample(); s.me = null; s.firm.code ??= code(); return s.firm.code; }), ' ',
    make('Be the admin again', () => { if (!s.firm) sample(); s.me = s.firm.members.find(m => m.role === 'admin').id; }), ' ',
    make('Start from nothing', () => { s = { firm: null, me: null }; }));
  document.querySelector('#who').after(box);
}

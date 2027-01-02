// Everything that talks to the sign-in server (Supabase Auth). The rest of the site only uses these functions.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js?v=135';

export const preview = !SUPABASE_URL;
const KEY = 'learnlanguage-account';
let client, fake = null;
if (preview) try { fake = JSON.parse(localStorage.getItem('ll-preview')); } catch { /* private window */ } // the pretended reader, without the email typed, so that chapters open in their own tab
const pretended = () => { try { fake ? localStorage.setItem('ll-preview', JSON.stringify({ ...fake, ...(fake.email && { email: 'reader@example.com' }), ...(fake.phone && { phone: '8613800138000' }) })) : localStorage.removeItem('ll-preview'); } catch { /* private window */ } };
// From some countries (China) the server can be slow, or never answer at all. Without a limit the browser waits for minutes.
const NO_ANSWER = 20000, WHOLE = 90000; // milliseconds without a sign of life, and until all of a short answer is here
async function limited(url, options, whole = WHOLE) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), NO_ANSWER);
  try {
    const r = await fetch(url, { ...options, signal: stop.signal });
    if (whole) setTimeout(() => stop.abort(), whole);
    return r;
  } finally { clearTimeout(timer); }
}
const within = (ms, work) => { let timer; return Promise.race([work, new Promise((_, no) => { timer = setTimeout(() => no(new Error('network')), ms); })]).finally(() => clearTimeout(timer)); };
async function slowly(r) { // a chapter is several megabytes: it may take its time for as long as something keeps coming
  const parts = [], from = r.body.getReader();
  try {
    for (;;) { const { done, value } = await within(NO_ANSWER, from.read()); if (done) return await unpacked(new Blob(parts)); parts.push(value); }
  } catch (x) { from.cancel().catch(() => {}); throw x; }
}
async function unpacked(file) { // chapters may be stored gzipped (about half the size); a page of plain text passes through as it is
  const [a, b] = new Uint8Array(await file.slice(0, 2).arrayBuffer());
  if (a !== 0x1f || b !== 0x8b) return file.text();
  if (typeof DecompressionStream === 'function') return new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).text();
  const { gunzipSync } = await import('./vendor/gunzip.js?v=135'); // iPhones before iOS 16.4 and Firefox before 113
  return new TextDecoder().decode(gunzipSync(new Uint8Array(await file.arrayBuffer())));
}
async function token() { // renews an old sign-in first, which needs the server
  const { data } = await within(NO_ANSWER, client.getSession());
  if (!data.session) throw new Error('network');
  return data.session.access_token;
}
if (!preview) {
  const { AuthClient } = await import('./vendor/auth-js.js?v=135');
  client = new AuthClient({
    url: SUPABASE_URL + '/auth/v1', headers: { apikey: SUPABASE_KEY },
    storageKey: KEY, fetch: limited, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false,
  });
}

// Turns every failure into one short name that text.js has a sentence for.
async function run(call) {
  let r;
  try { r = await call(); } catch { throw new Error('network'); }
  if (!r.error) return r.data;
  const { code, name, status } = r.error;
  if (name === 'AuthRetryableFetchError') throw new Error('network');
  if (status === 429) throw new Error('limit');
  if (code === 'email_address_invalid' || code === 'validation_failed') throw new Error('email');
  if (code === 'phone_exists') throw new Error('user_already_exists');
  throw new Error(name === 'AuthWeakPasswordError' ? 'weak_password' : code || 'other');
}
const pretend = async change => { await new Promise(r => setTimeout(r, 300)); change?.(); pretended(); };

export async function user() {
  if (preview) return fake;
  // The page must never wait for the server: after three seconds it shows with what this browser remembers.
  const s = await within(3000, client.getSession()).catch(() => null);
  if (s?.data.session) return reader(s.data.session.user);
  if (s && !s.error) return null;
  try { const u = JSON.parse(localStorage.getItem(KEY))?.user; return u ? reader(u) : null; } catch { return null; } // still there when the server was only out of reach, gone when it refused
}
// In the account: course = the book last read, has_ID = a book the reader chose, at_ID = the chapter last opened in it.
// One entry for each book, so that two devices never overwrite each other's books.
// A reader has an email address, a phone number (digits only), or both.
function reader({ email, phone, user_metadata: m = {} }) {
  const ids = start => Object.keys(m).filter(k => k.startsWith(start) && m[k]).map(k => k.slice(start.length));
  return { email: email || '', phone: phone || '', course: m.course, books: [...new Set([m.course, ...ids('has_')])].filter(Boolean), at: Object.fromEntries(ids('at_').map(id => [id, m['at_' + id]])) };
}
// The first name, typed once at registration (supabase/first-name.sql). Nobody can change it here: the server keeps the first one and gives it back. '' when there is none. It is asked for when it is needed and not kept in the browser.
export const myName = async () => preview ? fake?.name ?? '' : (await rest('reader_names?select=first_name'))[0]?.first_name ?? '';
export const setName = async name => { if (!preview) return call('set_first_name', { p_name: name }); await pretend(() => { fake.name ??= name; }); return fake.name; };
export async function freshUser() { // asks the server, because books may have been added on another device
  if (preview) return fake;
  const { user: u } = await run(() => client.getUser());
  return reader(u);
}
let waiting = {};
export async function register(email, password, course, lang) { // true: a code is on its way. false: the address already has an account; the server then sends nothing and answers with a made-up user without identities
  if (preview) { await pretend(() => { waiting = { email, course }; }); return true; }
  try {
    const { user: u } = await run(() => client.signUp({ email, password, options: { data: { course, lang, ...(course && { ['has_' + course]: true }) } } }));
    return u?.identities?.length !== 0;
  } catch (x) { if (['user_already_exists', 'email_exists'].includes(x.message)) return false; throw x; }
}
// `who` is { email } or { phone }. A phone number is not checked: no text message is sent, and the reader is signed in at once.
export async function registerPhone(phone, password, course, lang) { // false: the number already has an account
  if (preview) { await pretend(() => { fake = { email: '', phone, course, books: course ? [course] : [], at: {} }; }); return true; }
  try { await run(() => client.signUp({ phone, password, options: { data: { course, lang, ...(course && { ['has_' + course]: true }) } } })); return true; }
  catch (x) { if (x.message === 'user_already_exists') return false; throw x; }
}
export async function confirmPassword(password) { // asks the signed-in reader for the password once more: true or false. Also for the children's section
  if (preview) return true;
  const u = await user(); if (!u) return false;
  try { await run(() => client.signInWithPassword({ ...(u.email ? { email: u.email } : { phone: u.phone }), password })); return true; }
  catch (x) { if (x.message === 'invalid_credentials') return false; throw x; }
}
export const addEmail = email => preview ? pretend() : run(() => client.updateUser({ email })); // sends a code to the new address; confirmCode(..., 'email_change') ends it
export const signIn = (who, password) => preview ? pretend(() => { fake = { email: '', ...who, course: waiting.course, books: waiting.course ? [waiting.course] : [], at: {} }; })
  : run(() => client.signInWithPassword({ ...who, password })).then(r => { try { localStorage.removeItem('ll-child'); } catch { /* private window */ } return r; }); // the parent's password was just typed, so a lock from an earlier visit is over
export const sendReset = email => preview ? pretend(() => { waiting = { ...waiting, email }; })
  : run(() => client.resetPasswordForEmail(email));
export const resend = (email, type) => type === 'recovery' ? sendReset(email) : preview ? pretend()
  : run(() => client.resend({ type, email }));
export const confirmCode = (email, token, type) => preview ? pretend(() => { fake = type === 'email_change' ? { ...fake, email } : { email, course: waiting.course, books: waiting.course ? [waiting.course] : [], at: {} }; })
  : run(() => client.verifyOtp({ email, token, type }));
export async function newPassword(password) {
  if (preview) return pretend();
  await run(() => client.updateUser({ password }));
  await client.signOut({ scope: 'others' }); // a lost or stolen device is signed out too
}
export const setCourse = course => preview ? pretend(() => { fake.course = course; fake.books = [...new Set([...fake.books, course])]; })
  : run(() => client.updateUser({ data: { course, ['has_' + course]: true } }));
// The account has seen that these books took the place of older ones.
export const keepBooks = ids => preview ? pretend() : run(() => client.updateUser({ data: Object.fromEntries(ids.map(id => ['has_' + id, true])) }));
// Takes books out of the account for good: an entry set to null is deleted on the server.
export const dropBooks = ids => preview ? pretend(() => { fake.books = fake.books.filter(b => !ids.includes(b)); for (const id of ids) delete fake.at[id]; })
  : run(() => client.updateUser({ data: Object.fromEntries(ids.flatMap(id => [['has_' + id, null], ['at_' + id, null]])) }));
export const setPlace = (book, n) => preview ? pretend() : run(() => client.updateUser({ data: { course: book, ['has_' + book]: true, ['at_' + book]: n } }));
// The student record is also kept in the browser. Hers leaves together with her; practice without an account (ll-coach-zh) stays.
const dropRecord = () => { try { for (const k of Object.keys(localStorage)) if (/^ll-coach-[a-z]{2,3}-|^ll-(child|join)$/.test(k)) localStorage.removeItem(k); } catch { /* private window */ } try { indexedDB.deleteDatabase('mipika-words'); } catch { /* none */ } }; // the last: the words kept for the game (game/open.js)
export const signOut = async () => { dropRecord(); return preview ? pretend(() => { fake = null; }) : client.signOut({ scope: 'local' }).catch(() => {}).finally(() => { try { localStorage.removeItem(KEY); } catch { /* private window */ } }); }; // also when the server cannot be reached
async function rest(path, options) { // the data server, as the signed-in reader
  const bearer = await token();
  let r;
  try {
    r = await limited(SUPABASE_URL + '/rest/v1/' + path, { ...options,
      headers: { apikey: SUPABASE_KEY, authorization: 'Bearer ' + bearer, 'content-type': 'application/json' } });
  } catch { throw new Error('network'); }
  const body = await r.json().catch(() => null); // empty when there is nothing to say
  if (!r.ok) throw new Error(body?.message ?? 'other');
  return body;
}
const call = (name, body = {}) => rest('rpc/' + name, { method: 'POST', body: JSON.stringify(body) });
let wished = [];
export const requestLanguage = (reads, learns) => preview ? pretend(() => { wished.push({ reads, learns }); }) : call('request_language', { p_reads: reads, p_learns: learns });
export const myRequests = async () => preview ? wished : rest('language_requests?select=reads,learns&order=created_at');
export const dropRequest = (reads, learns) => preview ? pretend(() => { wished = wished.filter(w => w.reads !== reads || w.learns !== learns); })
  : rest(`language_requests?reads=eq.${reads}&learns=eq.${learns}`, { method: 'DELETE' });
let tried = [];
// `book` is empty for the first book of two languages, and the book's own code for every further one (supabase/more-books.sql)
export const testOrder = (reads, learns, book, country, method) => preview ? pretend(() => { tried.push({ reads, learns, book, country, method }); }) : rest('test_orders', { method: 'POST', body: JSON.stringify({ reads, learns, book, country, method }) });
// A book that the reader's company pays for counts as bought: the same kind of row, with the company's name in it.
export const myOrders = async () => {
  const [mine, c] = await Promise.all([preview ? tried : rest('test_orders?select=reads,learns,book,country,method'), company('my_company').catch(() => null)]); // a company page out of order must not hide the reader's own books
  return c?.book ? [...mine, { reads: c.book === 'en-work' ? 'zh' : c.book.split('-')[0], learns: c.book === 'en-work' ? 'en' : c.book.split('-')[1], book: c.book, company: c.company }] : mine;
};
// Company accounts (supabase/company.sql): every step is a function on the server that looks up the caller's own company. company.html uses them.
export const company = async (name, args = {}) => preview ? (await import('./company-try.js?v=135')).answer(name, args) : call(name, args);
export async function sendInvites() { // emails the invitations that are due (supabase/functions/company-invite)
  if (preview) return company('send');
  const bearer = await token();
  const r = await limited(SUPABASE_URL + '/functions/v1/company-invite', { method: 'POST', headers: { apikey: SUPABASE_KEY, authorization: 'Bearer ' + bearer, 'content-type': 'application/json' }, body: '{}' }).catch(() => { throw new Error('network'); });
  if (!r.ok) throw new Error('other');
  return r.json();
}
export const dropTestOrder = (reads, learns, book) => preview ? pretend(() => { tried = tried.filter(o => o.reads !== reads || o.learns !== learns || o.book !== book); })
  : rest(`test_orders?reads=eq.${reads}&learns=eq.${learns}&book=eq.${book}`, { method: 'DELETE' });
export const adminOrders = () => call('admin_orders');
export const adminCompanies = () => call('admin_companies');
export const adminOverview = () => call('admin_overview'); // refused by the server for everyone but the owner
export async function chapter(book, n) { // the whole page of one chapter; the server gives chapter 1 to every signed-in reader, the others to those who bought the book
  if (preview) { const r = await fetch(`preview/${book}-${n}.html`).catch(() => null); if (r?.ok) return r.text(); throw new Error('locked'); } // a private test version can bring chapters along
  const bearer = await token();
  let r;
  try {
    r = await limited(`${SUPABASE_URL}/storage/v1/object/authenticated/chapters/${book}/${n}.html`,
      { headers: { apikey: SUPABASE_KEY, authorization: 'Bearer ' + bearer } }, 0);
    if (r.ok) return await slowly(r);
  } catch { throw new Error('network'); }
  throw new Error(r.status < 500 ? 'locked' : 'other');
}
// The student record ("Your practice"): what a reader finds hard in a language. The chapters use these three, through store.js in them.
export const mySkills = async learns => preview ? [] : rest('student_skills?select=skill,sure,tries,missed,taken_for,seen_in,chapter,right_days,problem_since,achieved_on,came_back&learns=eq.' + learns);
export const saveSkills = async (learns, rows) => preview ? 0 : rest('rpc/save_skills', { method: 'POST', body: JSON.stringify({ p_learns: learns, p_rows: rows }), keepalive: true });
export const forgetSkills = async learns => preview ? null : rest('student_skills?learns=eq.' + learns, { method: 'DELETE' });

// Children that a parent has added to the account (supabase/children.sql). A child never has a sign-in of its own; the page children.html uses these.
let small = []; // preview only
export const myChildren = async () => preview ? small.map(c => ({ ...c })) : rest('children?select=id,nickname,animal,paused,has_code,daily_minutes&order=created_at');
export const saveChild = (id, nickname, animal, code) => preview ? pretend(() => { const c = small.find(c => c.id === id) ?? small[small.push({ id: 'child-' + Date.now(), paused: false, has_code: false, daily_minutes: null }) - 1]; Object.assign(c, { nickname, animal }); if (code !== null) { c.code = code; c.has_code = !!code; } })
  : call('save_child', { p_id: id, p_nickname: nickname, p_animal: animal, p_code: code }); // code: four digits, '' for none, null for no change
export const pauseChild = (id, paused) => preview ? pretend(() => { small.find(c => c.id === id).paused = paused; }) : rest('children?id=eq.' + id, { method: 'PATCH', body: JSON.stringify({ paused }) });
export const limitChild = (id, minutes) => preview ? pretend(() => { small.find(c => c.id === id).daily_minutes = minutes; }) : rest('children?id=eq.' + id, { method: 'PATCH', body: JSON.stringify({ daily_minutes: minutes }) }); // null: no limit
// What a child has read and practised (supabase/child-study.sql). children-watch.js saves it, the parent's page shows it.
export const childDays = async from => preview ? [] : rest('child_days?select=child_id,day,seconds&day=gte.' + from);
export const childStudy = async id => preview ? { chapters: [], words: [] } : (([chapters, words]) => ({ chapters, words }))(await Promise.all([rest(`child_chapters?select=book,chapter,heard,parts,said,understood,last_day&order=chapter&child_id=eq.${id}`), rest(`child_words?select=book,word,right_days,wrong_days,last_right,last_day&child_id=eq.${id}`)]));
export const saveStudy = async row => preview ? { seconds: row.p_seconds, minutes: null, paused: false } : rest('rpc/save_study', { method: 'POST', body: JSON.stringify(row), keepalive: true });
export const dropChild = id => preview ? pretend(() => { small = small.filter(c => c.id !== id); }) : rest('children?id=eq.' + id, { method: 'DELETE' });
export const childCode = async (id, code) => preview ? (small.find(c => c.id === id).code === code ? 'yes' : 'no') : call('child_code', { p_id: id, p_code: code }); // 'yes', 'no', or 'wait' after five wrong codes
export const forgetChild = id => { try { for (const k of Object.keys(localStorage)) if (k.startsWith(id ? `kid-${id}-` : 'kid-') || !id && k === 'll-kids-book') localStorage.removeItem(k); } catch { /* private window */ } }; // cards, last chapter and chosen book in this browser

// Everything the server holds about this reader, for the button "Download my data" (supabase/privacy.sql).
export const myData = async () => preview ? { email: fake.email, phone: fake.phone, first_name: fake.name } : call('export_my_data');
export async function deleteAccount() {
  if (preview) return pretend(() => { fake = null; });
  await call('delete_my_account');
  dropRecord(); forgetChild();
  await client.signOut({ scope: 'local' });
}

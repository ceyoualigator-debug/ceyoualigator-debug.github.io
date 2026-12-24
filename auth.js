// Everything that talks to the sign-in server (Supabase Auth). The rest of the site only uses these functions.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

export const preview = !SUPABASE_URL;
let client, fake = null;
if (!preview) {
  const { AuthClient } = await import('./vendor/auth-js.js');
  client = new AuthClient({
    url: SUPABASE_URL + '/auth/v1', headers: { apikey: SUPABASE_KEY },
    storageKey: 'learnlanguage-account', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false,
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
  throw new Error(name === 'AuthWeakPasswordError' ? 'weak_password' : code || 'other');
}
const pretend = async change => { await new Promise(r => setTimeout(r, 300)); change?.(); };

export async function user() {
  if (preview) return fake;
  const { data } = await client.getSession();
  const u = data.session?.user;
  return u ? { email: u.email, course: u.user_metadata?.course } : null;
}
let waiting = {};
export const register = (email, password, course, lang) => preview ? pretend(() => { waiting = { email, course }; })
  : run(() => client.signUp({ email, password, options: { data: { course, lang } } }));
export const signIn = (email, password) => preview ? pretend(() => { fake = { email, course: waiting.course }; })
  : run(() => client.signInWithPassword({ email, password }));
export const sendReset = email => preview ? pretend(() => { waiting = { ...waiting, email }; })
  : run(() => client.resetPasswordForEmail(email));
export const resend = (email, type) => type === 'recovery' ? sendReset(email) : preview ? pretend()
  : run(() => client.resend({ type: 'signup', email }));
export const confirmCode = (email, token, type) => preview ? pretend(() => { fake = { email, course: waiting.course }; })
  : run(() => client.verifyOtp({ email, token, type }));
export async function newPassword(password) {
  if (preview) return pretend();
  await run(() => client.updateUser({ password }));
  await client.signOut({ scope: 'others' }); // a lost or stolen device is signed out too
}
export const setCourse = course => preview ? pretend(() => { fake.course = course; })
  : run(() => client.updateUser({ data: { course } }));
export const signOut = () => preview ? pretend(() => { fake = null; }) : client.signOut({ scope: 'local' });
export async function chapter(book, n) { // the whole page of one chapter; the server only gives it to signed-in readers
  const { data } = await client.getSession();
  let r;
  try {
    r = await fetch(`${SUPABASE_URL}/storage/v1/object/authenticated/chapters/${book}/${n}.html`,
      { headers: { apikey: SUPABASE_KEY, authorization: 'Bearer ' + data.session?.access_token } });
    if (r.ok) return await r.text();
  } catch { throw new Error('network'); }
  throw new Error('other');
}
export async function adminOverview() { // refused by the server for everyone but the owner
  const { data } = await client.getSession();
  let r;
  try {
    r = await fetch(SUPABASE_URL + '/rest/v1/rpc/admin_overview', { method: 'POST',
      headers: { apikey: SUPABASE_KEY, authorization: 'Bearer ' + data.session?.access_token, 'content-type': 'application/json' }, body: '{}' });
    if (r.ok) return await r.json();
  } catch { throw new Error('network'); }
  throw new Error(r.status === 403 ? 'not_admin' : 'other');
}
export async function deleteAccount() {
  if (preview) return pretend(() => { fake = null; });
  const { data } = await client.getSession();
  let r;
  try {
    r = await fetch(SUPABASE_URL + '/rest/v1/rpc/delete_my_account', { method: 'POST',
      headers: { apikey: SUPABASE_KEY, authorization: 'Bearer ' + data.session?.access_token, 'content-type': 'application/json' }, body: '{}' });
  } catch { throw new Error('network'); }
  if (!r.ok) throw new Error('other');
  await client.signOut({ scope: 'local' });
}

// The owner's sign-in: a Supabase Auth session, kept for this tab (or, if asked, for this browser),
// renewed shortly before it runs out. The password itself is never kept anywhere.
import { SB, KEY } from './config.js';

const NAME = 'ql.desk';
let cur = null;          // { access_token, refresh_token, expires_at, email, keep }
let timer = 0;
let renewing = null;
const heard = new Set();

const stores = () => { const out = []; for (const name of ['sessionStorage', 'localStorage']) { try { out.push(window[name]); } catch { /* storage is off */ } } return out; };

function read() {
  for (const store of stores()) {
    try {
      const j = JSON.parse(store.getItem(NAME) || 'null');
      if (j && typeof j.access_token === 'string' && typeof j.refresh_token === 'string') return { ...j, keep: store === window.localStorage };
    } catch { /* not ours, or not readable */ }
  }
  return null;
}
function write(session) {
  for (const store of stores()) { try { store.removeItem(NAME); } catch { /* storage is off */ } }
  if (!session) return;
  const { keep, ...rest } = session;
  try { (keep ? localStorage : sessionStorage).setItem(NAME, JSON.stringify(rest)); } catch { /* kept in memory only */ }
}

function plan() {
  clearTimeout(timer);
  if (!cur) return;
  const ms = cur.expires_at * 1000 - Date.now() - 90_000;
  timer = setTimeout(() => { renew().catch(() => {}); }, Math.max(5_000, Math.min(ms, 2 ** 31 - 1)));
}

function adopt(j, keep) {
  cur = {
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: +j.expires_at || Math.floor(Date.now() / 1000) + (+j.expires_in || 3600),
    email: (j.user && j.user.email) || j.email || (cur && cur.email) || '',
    keep: !!keep,
  };
  write(cur);
  plan();
  return cur;
}

function drop(tell = true) {
  const had = !!cur;
  cur = null;
  clearTimeout(timer);
  write(null);
  if (had && tell) for (const f of heard) f();
}

async function post(path, body, token) {
  let r;
  try {
    r = await fetch(SB + '/auth/v1' + path, {
      method: 'POST',
      headers: { apikey: KEY, 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify(body || {}),
    });
  } catch { throw Object.assign(new Error('offline'), { why: 'offline' }); }
  let j = null;
  try { j = await r.json(); } catch { /* an empty answer */ }
  return { ok: r.ok, status: r.status, j };
}

/** Signs in. Throws { why: 'wrong' | 'offline' | 'busy' | 'error' }. */
export async function signIn(email, password, keep) {
  const r = await post('/token?grant_type=password', { email: String(email).trim().toLowerCase(), password });
  if (r.ok && r.j && r.j.access_token) return adopt(r.j, keep);
  const why = r.status === 429 ? 'busy' : r.status >= 500 ? 'error' : 'wrong';
  throw Object.assign(new Error(why), { why });
}

/** Takes a session the setup link's answer brought with it. */
export const take = (session, keep) => adopt(session, keep);

/** A new access token from the refresh token. One at a time, however many ask. */
export function renew() {
  if (renewing) return renewing;
  if (!cur) return Promise.reject(Object.assign(new Error('auth'), { why: 'auth' }));
  const mine = cur;
  renewing = (async () => {
    try {
      const r = await post('/token?grant_type=refresh_token', { refresh_token: mine.refresh_token });
      if (r.ok && r.j && r.j.access_token) return adopt(r.j, mine.keep);
      // Another tab may have renewed it a moment ago.
      const other = read();
      if (other && other.refresh_token !== mine.refresh_token) { cur = other; plan(); return cur; }
      if (r.status >= 500 || r.status === 429) throw Object.assign(new Error('error'), { why: 'error' });
      drop();
      throw Object.assign(new Error('auth'), { why: 'auth' });
    } finally { renewing = null; }
  })();
  return renewing;
}

/** The session, renewed first if it is about to run out. Throws { why: 'auth' } when there is none. */
export async function fresh() {
  if (!cur) throw Object.assign(new Error('auth'), { why: 'auth' });
  if (cur.expires_at * 1000 - Date.now() < 30_000) return renew();
  return cur;
}

export async function signOut() {
  const token = cur && cur.access_token;
  drop(false);
  if (token) { try { await post('/logout?scope=local', {}, token); } catch { /* signed out here either way */ } }
}

export const who = () => (cur ? cur.email : '');
export const signedIn = () => !!cur;
/** Called when the sign-in ends without the owner asking (it ran out, or was ended elsewhere). */
export const onEnd = (f) => { heard.add(f); return () => heard.delete(f); };

// Start: pick up a session left by an earlier visit, and follow other tabs of this browser.
cur = read();
if (cur) plan();
addEventListener('storage', (e) => {
  if (e.key !== NAME) return;
  const next = read();
  if (next) { cur = next; plan(); } else drop();
});

// The one door to the visit log: the "desk" function. Every read carries the owner's sign-in.
// In a preview build the same questions are answered from made-up sample visits instead.
import { SB, KEY, SAMPLE } from './config.js';
import { fresh, renew } from './auth.js';

const fail = (why, extra) => Object.assign(new Error(why), { why, ...extra });

async function send(op, a, token, signal) {
  let r;
  try {
    r = await fetch(SB + '/functions/v1/desk', {
      method: 'POST',
      headers: { 'content-type': 'application/json', apikey: KEY, ...(token ? { authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify({ op, a }),
      signal,
    });
  } catch (e) {
    if (e && e.name === 'AbortError') throw e;
    throw fail('offline');
  }
  let j = null;
  try { j = await r.json(); } catch { /* an empty answer */ }
  return { status: r.status, j };
}

// The sample answers are loaded once, the first time the preview asks for something.
let sample = null;
async function fromSample(op, a, signal) {
  if (!sample) sample = import('./sample.js').then((m) => m.open());
  let ask;
  try { ask = await sample; } catch { sample = null; throw fail('offline'); }
  if (signal && signal.aborted) throw Object.assign(new Error('aborted'), { name: 'AbortError' });
  const j = ask(op, a);
  if (!j) throw fail('error');
  if (j.ok === false) throw fail(j.why || 'error');
  return j;
}

/**
 * Reads from the log. Throws { why }: 'auth' (sign in again), 'forbidden', 'offline', 'error', or
 * what the log itself answered (for example 'none' for a visit that is not there).
 */
export async function desk(op, a = {}, { signal } = {}) {
  if (SAMPLE) return fromSample(op, a, signal);
  let session = await fresh();
  let r = await send(op, a, session.access_token, signal);
  if (r.status === 401) { session = await renew(); r = await send(op, a, session.access_token, signal); }
  if (r.status === 401) throw fail('auth');
  if (r.status === 403) throw fail('forbidden');
  if (r.status >= 500 || !r.j) throw fail('error');
  if (r.j.ok === false) throw fail(r.j.why || 'error');
  return r.j;
}

/** The two things the one-time link may ask without a sign-in. */
export async function setupCheck(token) {
  const r = await send('setup_check', { token });
  return r.j || { ok: false };
}
export async function setup(token, email, password) {
  const r = await send('setup', { token, email, password });
  if (r.status >= 500 || !r.j) throw fail('error');
  return r.j;
}

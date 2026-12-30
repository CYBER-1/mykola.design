// The stats page: sign-in, the one-time setup link, and the frame around the five views.
import * as auth from './auth.js';
import { SAMPLE } from './config.js';
import { desk, setupCheck, setup } from './api.js';
import { nav } from './nav.js';
import { h, put, num, TZ, recent } from './util.js';
import { tip } from './charts.js';
import { makeSheet } from './sheet.js';
import { overview } from './overview.js';
import { mapView } from './map.js';
import { visits } from './visits.js';
import { hotspots } from './hot.js';
import { bots } from './bots.js';

const $ = (id) => document.getElementById(id);
const app = $('app');
const VIEWS = {
  overview: ['Overview', overview],
  map: ['Map', mapView],
  visits: ['Visits', visits],
  hotspots: ['Hotspots', hotspots],
  bots: ['Bots', bots],
};
const RANGES = { today: 0, '7d': 7, '30d': 30, '90d': 90, all: null };
const SITE = SAMPLE ? 'Stats preview, sample data' : 'Stats · mykola.design';
const pick = (store, key) => { try { return window[store].getItem(key); } catch { return null; } };
const keep = (store, key, value) => { try { window[store].setItem(key, value); } catch { /* storage is off */ } };

const state = {
  range: RANGES[pick('sessionStorage', 'ql.desk.range')] !== undefined ? pick('sessionStorage', 'ql.desk.range') : '30d',
  mine: false, test: false, meta: null, view: null, name: '', liveTimer: 0, sheet: null,
};

// ---------- the door ----------
function show(what) {
  app.dataset.state = what;
  $('boot').hidden = true;
  $('door').hidden = what === 'desk';
  $('desk').hidden = what !== 'desk';
  for (const id of ['signin', 'setup', 'dead']) { const form = $(id); if (form) form.hidden = id !== what; } // a preview has none of them
  if (what !== 'desk') document.title = SITE;
}
const SAY = {
  wrong: 'That email and password do not match.',
  offline: SAMPLE ? 'Could not load the sample visits. Check your connection and try again.' : 'Could not reach the log. Check your connection and try again.',
  busy: 'Too many tries. Wait a minute and try again.',
  error: 'The log did not answer. Try again in a moment.',
  forbidden: 'This sign-in may not read the log.',
};
const LONG = 'Use 72 characters or fewer.';

function signInForm(message = '') {
  show('signin');
  $('si-say').textContent = message;
  const form = $('signin');
  if (!form.dataset.wired) {
    form.dataset.wired = '1';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = $('si-email').value.trim(), pass = $('si-pass').value, btn = form.querySelector('button[type=submit]');
      if (!email || !pass) { $('si-say').textContent = 'Enter your email and password.'; return; }
      btn.disabled = true; $('si-say').textContent = '';
      try {
        await auth.signIn(email, pass, $('si-keep').checked);
        $('si-pass').value = '';
        await enter();
      } catch (err) {
        $('si-say').textContent = SAY[err.why] || SAY.error;
        $('si-pass').select();
      } finally { btn.disabled = false; }
    });
  }
  ($('si-email').value ? $('si-pass') : $('si-email')).focus({ preventScroll: true });
}

async function setupForm(token) {
  // The link is taken out of the address bar at once, so it is not left in the history.
  history.replaceState(null, '', location.pathname);
  let check = { ok: false };
  try { check = await setupCheck(token); } catch { /* treated as a dead link below */ }
  if (!check.ok) {
    show('dead');
    $('dead-go').onclick = () => signInForm();
    return;
  }
  show('setup');
  if (check.reset) $('su-lead').textContent = 'Choose a new password for your sign-in. Use the same email as before. The link works once.';
  const form = $('setup'), say = $('su-say');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('su-email').value.trim(), pass = $('su-pass').value, again = $('su-again').value, btn = form.querySelector('button[type=submit]');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say.textContent = 'Enter a valid email.'; $('su-email').focus(); return; }
    if (pass.length < 12) { say.textContent = 'Use at least 12 characters.'; $('su-pass').focus(); return; }
    if (new TextEncoder().encode(pass).length > 72) { say.textContent = LONG; $('su-pass').focus(); return; }
    if (pass !== again) { say.textContent = 'The two passwords are not the same.'; $('su-again').focus(); return; }
    btn.disabled = true; say.textContent = '';
    try {
      const r = await setup(token, email, pass);
      if (!r.ok) {
        say.textContent = { link: 'This link has been used or is no longer valid.', email: 'Enter a valid email.', password: 'Choose a longer or less common password.', long: LONG, other: 'This link belongs to another email.' }[r.why] || 'Could not save it. Try again.';
        return;
      }
      $('su-pass').value = ''; $('su-again').value = '';
      if (r.session) { auth.take(r.session, false); await enter(); }
      else signInForm('Saved. Sign in with your new password.');
    } catch (err) {
      say.textContent = SAY[err.why] || SAY.error;
    } finally { btn.disabled = false; }
  }, { once: false });
  $('su-email').focus({ preventScroll: true });
}

// ---------- the desk ----------
/** The period and options every view reads with. */
function args(extra = {}) {
  const now = new Date(), days = RANGES[state.range];
  let from = null;
  if (days != null) { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - Math.max(0, days - 1)); from = d.toISOString(); }
  return { ...(from ? { from } : {}), to: now.toISOString(), tz: TZ, mine: state.mine ? 'show' : 'hide', test: state.test ? 'all' : 'hide', ...extra };
}

const ctx = {
  desk, args,
  /** What stands beside the period: how fresh the numbers are. */
  note(j) { $('note').textContent = j && j.now ? 'Read ' + recent(j.now).replace(/^Today /, 'at ') : ''; },
  /** A read that failed: back to the door if the sign-in ended, otherwise said in place. */
  fail(e, el) {
    if (e && e.why === 'auth') { leave('Your sign-in ran out. Sign in again.'); return; }
    const text = SAY[e && e.why] || SAY.error;
    const again = h('button', { class: 'btn btn--small', type: 'button', onclick: () => state.view && state.view.load && state.view.load() }, 'Try again');
    if (el.querySelector('.card2, .tiles, .mapbox, .tbl')) $('note').textContent = text;
    else put(el, h('div', { class: 'oops' }, h('p', { text }), again));
  },
  /** What a view says when there is nothing to show for the chosen time. A log that has never had
      a visit says how the first one gets in. */
  empty(words, ...more) {
    const never = !SAMPLE && state.meta && !+state.meta.n;
    return h('div', { class: 'oops' },
      h('p', { text: never ? 'Nothing has been recorded yet.' : words }),
      never ? h('p', { class: 'fine oops__how', text: 'A visit shows up here a few seconds after someone opens mykola.design. Open the site in another window to see your own.' })
        : state.range !== 'all' ? h('button', { class: 'btn btn--small', type: 'button', onclick: () => { period('all'); document.querySelector('.range .is-on').focus({ preventScroll: true }); } }, 'Show all time') : null,
      ...more);
  },
  /** The filters in the address, as an object. */
  query: () => nav.query(),
  range: () => state.range,
  meta: () => state.meta,
  /** Shows or hides the period control: a view about one visit has no period. */
  period(on) { $('scope').classList.toggle('scope--norange', !on); },
};

function route() {
  if (app.dataset.state !== 'desk') return;
  tip.hide();
  const known = VIEWS[nav.name()] ? nav.name() : 'overview';
  for (const a of document.querySelectorAll('.tabs a')) { const on = a.dataset.view === known; a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  if (state.name === known && state.view) {
    if (state.view.route) state.view.route();
  } else {
    if (state.view) state.view.destroy();
    state.name = known;
    $('title').textContent = VIEWS[known][0];
    document.title = `${VIEWS[known][0]} · ${SITE}`;
    $('note').textContent = '';
    ctx.period(true);
    const main = $('main');
    main.className = 'view view--' + known;
    state.view = VIEWS[known][1](main, ctx);
    const on = document.querySelector('.tabs a.is-on');
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    scrollTo(0, 0);
  }
  // One visit, opened over any view.
  const sid = nav.query().sid;
  if (sid && /^[A-Za-z0-9_-]{6,40}$/.test(sid)) state.sheet.show(sid); else state.sheet.hide();
}

/** Another period: remembered for this window, shown on the control, read again. */
function period(range) {
  if (state.range === range) return;
  state.range = range; keep('sessionStorage', 'ql.desk.range', range);
  ranges();
  if (state.view && state.view.load) state.view.load();
}

function ranges() {
  for (const b of document.querySelectorAll('.range button')) {
    const on = b.dataset.range === state.range;
    b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
  }
}

async function live() {
  clearTimeout(state.liveTimer);
  if (app.dataset.state !== 'desk') return;
  try {
    if (!document.hidden) {
      const j = await desk('live', { mine: state.mine ? 'show' : 'hide', test: state.test ? 'all' : 'hide' });
      const n = (j.on || []).length, el = $('live');
      el.hidden = !n;
      if (n) put(el, h('i', { class: 'live__dot', 'aria-hidden': 'true' }), h('span', { class: 'live__n', text: num(n) }), h('span', { class: 'live__w', text: ' on the site now' }));
      // The very first visit: what is on screen says there are none, so it is read again.
      if ((j.feed || []).length && state.meta && !+state.meta.n) { state.meta.n = 1; if (state.view && state.view.load) state.view.load(); }
      if (state.view && state.view.live) state.view.live(j);
    }
  } catch (e) { if (e && e.why === 'auth') { leave('Your sign-in ran out. Sign in again.'); return; } }
  state.liveTimer = setTimeout(live, 30_000);
}

function ownBrowser() {
  const vid = pick('localStorage', 'ql.v'), say = $('own-say'), btn = $('own-btn');
  if (SAMPLE) { say.textContent = 'On the real page you can mark your own browsers here, so your own visits are left out of the numbers.'; btn.hidden = true; return; }
  if (!vid || !/^[A-Za-z0-9_-]{8,40}$/.test(vid)) { say.textContent = 'This browser has not opened the site yet, so it has no visits to leave out.'; btn.hidden = true; return; }
  btn.hidden = false;
  const mine = !!(state.meta && state.meta.mine);
  say.textContent = mine ? 'Visits from this browser are yours, and are left out unless you show them.' : 'Visits from this browser are counted like anyone else\'s.';
  btn.textContent = mine ? 'Count this browser again' : 'This browser is mine';
  btn.onclick = async () => {
    btn.disabled = true;
    try {
      const ua = navigator.userAgent;
      const note = (/Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser') + ' on ' + (/iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Mac/.test(ua) ? 'Mac' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : 'a computer');
      await desk('me', mine ? { vid, off: 'true' } : { vid, note });
      state.meta = await desk('meta', { vid });
      ownBrowser();
      if (state.view && state.view.load) state.view.load();
    } catch (e) { ctx.fail(e, $('main')); } finally { btn.disabled = false; }
  };
}

function menu(open) {
  const el = $('menu'), btn = $('menu-btn');
  el.hidden = !open; btn.setAttribute('aria-expanded', String(open));
  if (open) { ownBrowser(); el.querySelector('input, button').focus({ preventScroll: true }); }
}

let wired = false;
function wire() {
  if (wired) return; wired = true;
  nav.on(route);
  for (const b of document.querySelectorAll('.range button')) {
    b.addEventListener('click', () => period(b.dataset.range));
  }
  $('menu-btn').addEventListener('click', () => menu($('menu').hidden));
  document.addEventListener('click', (e) => { if (!$('menu').hidden && !e.target.closest('#menu, #menu-btn')) menu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('menu').hidden) { menu(false); $('menu-btn').focus(); } tip.hide(); } });
  $('opt-mine').addEventListener('change', (e) => { state.mine = e.target.checked; if (state.view && state.view.load) state.view.load(); live(); });
  $('opt-test').addEventListener('change', (e) => { state.test = e.target.checked; if (state.view && state.view.load) state.view.load(); live(); });
  $('out-btn').addEventListener('click', async () => { menu(false); await auth.signOut(); leave(''); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) live(); });
  auth.onEnd(() => leave('Your sign-in ran out. Sign in again.'));
  // "Skip to the content" moves the keyboard there without touching the address.
  document.querySelector('.skip').addEventListener('click', (e) => { e.preventDefault(); $('main').focus(); });
}

function leave(message) {
  if (SAMPLE) return;
  clearTimeout(state.liveTimer);
  if (state.sheet) state.sheet.hide();
  if (state.view) { state.view.destroy(); state.view = null; state.name = ''; }
  put($('main'));
  tip.hide();
  signInForm(message);
}

async function enter() {
  nav.start('/overview');
  let meta;
  try { meta = await desk('meta', { vid: pick('localStorage', 'ql.v') || undefined }); }
  catch (e) {
    if (SAMPLE) { $('boot').hidden = false; put($('boot'), SAY.offline, ' ', h('button', { class: 'btn btn--small', type: 'button', onclick: () => { $('boot').textContent = 'Loading…'; enter(); } }, 'Try again')); return; }
    if (e.why === 'forbidden') { await auth.signOut(); signInForm(SAY.forbidden); return; }
    if (e.why === 'auth') { signInForm(''); return; }
    signInForm(SAY[e.why] || SAY.error); return;
  }
  state.meta = meta;
  show('desk');
  if (!state.sheet) state.sheet = makeSheet(ctx);
  wire();
  $('menu-who').textContent = SAMPLE ? 'Preview with sample visits' : meta.email || auth.who();
  $('opt-test-row').hidden = !(meta.tests > 0);
  $('opt-mine').checked = state.mine; $('opt-test').checked = state.test;
  $('sample').hidden = !SAMPLE; $('sample-chip').hidden = !SAMPLE;
  $('out-btn').hidden = SAMPLE;
  $('opt-mine').closest('label').hidden = SAMPLE;
  ranges();
  route();
  live();
}

// ---------- start ----------
const hash = location.hash.slice(1);
if (!SAMPLE && hash.startsWith('setup=')) setupForm(hash.slice(6));
else {
  nav.start('/overview');
  if (SAMPLE || auth.signedIn()) enter();
  else signInForm();
}

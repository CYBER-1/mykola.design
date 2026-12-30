// One visit, opened as a sheet over whatever view the owner is in: who it was (address, network,
// place, device), a small heat map of every page they opened, and the visit step by step.
import { h, s, num, dur, clock, recent, when, place, pageName, put } from './util.js';
import { nav } from './nav.js';
import { visitsLink, visitLink, closedPath, kindOf, outcome, network, deviceOf, sourceOf, where, chip, linkBtn } from './parts.js';
import { miniHeat, seenOf, END, heatKey, fieldName } from './heat.js';

// How fast the browser says its connection is. It names a speed, not a kind of network.
const SPEED = { '4g': 'fast connection', '3g': 'medium connection', '2g': 'slow connection', 'slow-2g': 'very slow connection' };
let tongues = null;
/** A language code as its name, where the browser knows it: "de-CH" is "Swiss High German". */
function tongue(code) {
  const c = String(code).trim();
  try { tongues = tongues || new Intl.DisplayNames(['en'], { type: 'language' }); return tongues.of(c) || c; } catch { return c; }
}
const quote = (t) => '“' + String(t).replace(/\s+/g, ' ').trim().slice(0, 70) + '”';
const secsOf = (ms) => (ms >= 10000 ? Math.round(ms / 1000) + ' s' : (ms / 1000).toFixed(1) + ' s');

// What one logged event says, as [words, tone]. Tone 'key' marks a turning point, 'bad' a failure.
function say(kind, page, d) {
  switch (kind) {
    case 'focus': return ['Clicked into the passphrase field'];
    case 'type': return ['Started typing'];
    case 'dl': return [`The locked file arrived${d.ms ? ' after ' + secsOf(d.ms) : ''}`];
    case 'try': return ['Tried a passphrase'];
    case 'wrong': return ['Wrong passphrase', 'bad'];
    case 'dlerr': return ['The locked file did not download', 'bad'];
    case 'fail': return ['Could not open: ' + ({ memory: 'the device ran out of memory', engine: 'the unlocking code did not load' }[d.why] || 'something was wrong with the locked file'), 'bad'];
    case 'unlock': return [`Opened the site${d.ms ? ' (unlocking took ' + secsOf(d.ms) + ')' : ''}`, 'key'];
    case 'lock': return ['Locked the site again'];
    case 'click': if (fieldName(d.t)) return [`Clicked ${fieldName(d.t).replace(/^[A-Z]/, (c) => c.toLowerCase())}`];
      return [d.f ? `Clicked inside the live demo${d.t ? ' ' + quote(d.t) : ''}` : `Clicked ${d.t ? quote(d.t) : 'the page'}${d.h && !/^(file|mailto|tel)/.test(d.h) ? ' (goes to ' + String(d.h).slice(0, 60) + ')' : ''}`];
    case 'file': return [`Took a file: ${d.f || 'unnamed'}`, 'key'];
    case 'mail': return [d.how === 'tel' ? 'Opened the phone link' : 'Opened the email link', 'key'];
    case 'out': return [`Followed a link out: ${d.h || 'another site'}`];
    case 'ask': return [`Asked the assistant${d.t ? ': ' + quote(d.t) : d.a && !['hello', 'clarify', 'unknown'].includes(d.a) ? ': ' + d.a : d.a === 'unknown' ? ' something it could not answer' : ''}`];
    case 'copy': return [`Copied ${num(d.n || 0)} ${d.n === 1 ? 'character' : 'characters'}${d.t ? ': ' + quote(d.t) : ''}`];
    case 'print': return ['Printed the page', 'key'];
    case 'tab': return [`Came back after ${dur(d.away || 0)} in another tab`];
    case 'app': return [`Moved inside the demo to ${String(d.r || '').slice(0, 60) || 'another screen'}`];
    case 'form': return [`Used a form${d.f ? ': ' + d.f : ''}`];
    case 'err': return [`Script error on the page: ${d.m || 'unknown'}${d.s ? ' (' + d.s + ')' : ''}`, 'bad'];
    case 'miss': return [`Asked for an address that is not on the site: ${d.path || page || ''}`, 'bad'];
    case 'trap': return [`Ignored robots.txt, which asks bots to stay out of ${closedPath(d.path || page)}`, 'bad'];
    case 'ipchg': return [`Moved to another address${d.to ? ': ' + d.to : ''}${d.from ? ' (it was ' + d.from + ')' : ''}`];
    case 'crawl': return ['Fetched the page without running its scripts'];
    case 'nojs': return ['Loaded the page with scripts off'];
    case 'reload': return ['Reloaded the page'];
    default: return [String(kind).slice(0, 40)];
  }
}

const HEAD = { login: 'Came to the login page', 404: 'Asked for a page that does not exist', trap: 'Opened the hidden folder /vault/', vault: 'Opened the hidden folder /vault/', 'vault-next': 'Followed a link inside the hidden folder /vault/', nojs: 'Loaded the login page with scripts off' };

/** The events of a visit as pages, each with what happened on it. */
function steps(v, events) {
  const t0 = Date.parse(events[0] ? events[0][0] : v.first), out = [];
  const off = (at) => clock(Math.max(0, (Date.parse(at) - t0) / 1000));
  let cur = null;
  const head = (at, page, text) => { cur = { at: off(at), page, text, lines: [], ms: 0, sc: 0, secs: {} }; out.push(cur); return cur; };
  for (const [at, kind, page, data] of events) {
    const d = data || {};
    if (kind === 'view') { head(at, page, HEAD[page] || `Opened ${pageName(page, d.ti)}`); continue; }
    if (kind === 'page') { head(at, page, `${d.how === 'back' ? 'Went back to' : 'Opened'} ${pageName(page, d.ti)}`); continue; }
    if (!cur) head(at, page, HEAD[page] || pageName(page));
    if (kind === 'stay') {
      let on = cur;
      for (let i = out.length - 1; i >= 0; i--) if (out[i].page === page) { on = out[i]; break; }
      on.ms += +d.ms || 0; on.sc = Math.max(on.sc, +d.sc || 0);
      if (d.s && typeof d.s === 'object') for (const [k, n] of Object.entries(d.s)) on.secs[k] = (on.secs[k] || 0) + (+n || 0);
      continue;
    }
    const [text, tone] = say(kind, page, d);
    const last = cur.lines[cur.lines.length - 1];
    // The click that put the cursor in the passphrase field is already told by the line before it.
    if (kind === 'click' && last && last.kind === 'focus' && /^input:password/.test(d.t || '')) continue;
    if (last && last.text === text) last.times++;
    else cur.lines.push({ at: off(at), kind, text, tone: tone || '', times: 1 });
  }
  return out;
}

function journey(v, events) {
  const list = steps(v, events);
  if (!list.length) return h('p', { class: 'none', text: 'Nothing was recorded for this visit.' });
  return h('ol', { class: 'steps' }, list.map((st) => {
    const stayed = [];
    if (st.ms >= 1000) stayed.push(`Stayed ${dur(st.ms / 1000)}`);
    if (st.sc > 0 && st.page !== 'login') stayed.push(st.sc >= END ? 'scrolled to the end' : `scrolled ${Math.round(100 * st.sc)}% of the way down`);
    const longest = Object.entries(st.secs).sort((a, b) => b[1] - a[1])[0];
    if (longest && longest[1] >= 5 && Object.keys(st.secs).length > 1) stayed.push(`longest on ${quote(longest[0])}`);
    const line = stayed.join(', ');
    return h('li', { class: 'step' },
      h('span', { class: 'step__at', text: st.at }),
      h('div', { class: 'step__in' },
        h('p', { class: 'step__t', text: st.text }),
        line ? h('p', { class: 'step__m', text: line.replace(/^./, (c) => c.toUpperCase()) + '.' }) : null,
        st.lines.length ? h('ul', { class: 'step__lines' }, st.lines.map((l) => h('li', { class: l.tone ? 'is-' + l.tone : '' },
          h('span', { class: 'step__at', text: l.at }), h('span', {}, l.text, l.times > 1 ? h('span', { class: 'dim', text: ` × ${l.times}` }) : null)))) : null));
  }));
}

function facts(v) {
  const env = v.env || {}, rows = [];
  const add = (k, ...val) => { const kids = val.flat(3).filter((x) => x != null && x !== false && x !== ''); if (kids.length) rows.push(h('div', { class: 'kv__r' }, h('dt', { text: k }), h('dd', {}, kids))); };
  add('Address', h('span', { class: 'mono', text: v.ip || 'Not recorded' }), v.ip ? [' ', h('a', { class: 'lnk', href: visitsLink({ ip: v.ip, scope: 'all' }), text: 'Every visit from it' })] : null);
  add('Network', [v.org, v.isp && v.isp !== v.org ? v.isp : null].filter(Boolean).join(' · ') || 'Not known', v.asn ? h('span', { class: 'dim', text: ` AS${v.asn}` }) : null, network(v).map((x) => [' ', chip(x)]));
  add('Place', place(v));
  add('Came from', sourceOf(v), v.ref && v.ref !== v.src ? h('span', { class: 'dim', text: ' ' + String(v.ref).slice(0, 80) }) : null);
  if (v.tag) add('Personal link', v.tag);
  if (v.isbot) add('Named itself', v.bot || 'Did not say', v.kind ? h('span', { class: 'dim', text: ' · ' + v.kind }) : null);
  add('Device', deviceOf(v));
  if (env.sw) add('Screen', `${env.sw} × ${env.sh}`, env.vw ? `, window ${env.vw} × ${env.vh}` : '', env.dpr && env.dpr !== 1 ? `, ${env.dpr}x pixels` : '');
  if (env.lang) add('Language', [...new Set(String(env.langs || env.lang).slice(0, 60).split(',').map(tongue))].join(', '));
  if (env.tz) add('Clock', String(env.tz).replace(/_/g, ' ').slice(0, 60), v.ip_tz && v.ip_tz !== env.tz ? [' ', chip(`The address is in ${String(v.ip_tz).replace(/_/g, ' ')}`, 'chip--note')] : null);
  const looks = [env.dark === true ? 'dark mode' : env.dark === false ? 'light mode' : null, env.rm ? 'reduced motion' : null, env.tp > 0 ? 'touch screen' : null, SPEED[env.net] || null].filter(Boolean);
  if (looks.length) add('Settings', looks.join(', ').replace(/^./, (c) => c.toUpperCase()));
  add('Started', when(v.first));
  add('Lasted', dur(v.secs), v.pages ? `, ${num(v.pages)} ${v.pages === 1 ? 'page' : 'pages'} inside` : '');
  if (v.back > 0) add('Been before', `${num(v.back)} earlier ${v.back === 1 ? 'visit' : 'visits'} from this browser`);
  if (v.mine) add('Yours', 'This is one of your own browsers.');
  return h('dl', { class: 'kv' }, rows);
}

// The small heat maps of the visit, one per page, in the order the pages were first opened.
function heats(v, list, events) {
  const order = new Map();
  for (const e of events) if (e[2] && !order.has(e[2])) order.set(e[2], order.size);
  const pages = list.filter((p) => p && p.dims && p.dims.dw > 0).sort((a, b) => (order.get(a.page) ?? 99) - (order.get(b.page) ?? 99));
  if (!pages.length) return null;
  const tap = (p) => p.dev !== 'computer';
  return [
    h('h3', { class: 'sheet__sub', text: 'Where they looked and clicked' }),
    h('div', { class: 'fine heatnote' },
      h('p', { text: 'Each drawing is one page, top to bottom. The strip on its left edge is how long each part was on screen' + (pages.some((p) => !tap(p)) ? ', squares are where the pointer rested, and white dots are clicks.' : ', and white dots are taps.') }),
      h('p', {}, heatKey('Less time', 'More time'))),
    h('ul', { class: 'minis' }, pages.map((p) => {
      const seen = Math.round(seenOf(p) * 100), n = +p.nclicks || 0;
      const says = [`${dur(p.secs)} on screen`, `${num(n)} ${tap(p) ? (n === 1 ? 'tap' : 'taps') : (n === 1 ? 'click' : 'clicks')}`, p.page === 'login' ? null : seen === 100 ? 'scrolled to the end' : `scrolled to ${seen}%`].filter(Boolean);
      return h('li', {}, h('a', { class: 'mini', href: nav.href(nav.make('hotspots', { visit: v.sid, page: p.page })), 'aria-label': `${pageName(p.page)}: ${says.join(', ')}. Open the full heat map of this page for this visit.` },
        h('span', { class: 'mini__pic' }, miniHeat(p)),
        h('span', { class: 'mini__t', text: pageName(p.page) }),
        h('span', { class: 'mini__m' }, says.map((t) => h('span', { text: t.replace(/^./, (c) => c.toUpperCase()) })))));
    })),
  ];
}

/**
 * The sheet. One for the whole page: show(sid) opens or changes it, hide() closes it.
 * @param {{desk: Function, fail: Function}} ctx
 */
export function makeSheet(ctx) {
  const title = h('h2', { class: 'sheet__t', id: 'sheet-t' });
  const body = h('div', { class: 'sheet__b' });
  const closeBtn = h('button', { class: 'icon', type: 'button', 'aria-label': 'Close this visit', onclick: () => shut() },
    s('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' }, s('path', { d: 'M5 5l10 10M15 5L5 15' })));
  const panel = h('aside', { class: 'sheet__in', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'sheet-t', tabindex: '-1' }, h('header', { class: 'sheet__h' }, title, closeBtn), body);
  const el = h('div', { class: 'sheet', hidden: true }, h('div', { class: 'sheet__shade', onclick: () => shut() }), panel);
  const deskEl = document.getElementById('desk');
  deskEl.append(el);
  let cur = '', ctrl = null, opener = null;

  // Closing takes the visit out of the address, which is what hides the sheet.
  function shut() { const q = nav.query(); delete q.sid; nav.go(nav.make(nav.name() || 'visits', q)); }

  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); shut(); return; }
    if (e.key !== 'Tab') return;
    const can = [...panel.querySelectorAll('a[href], button:not([disabled]), summary, [tabindex="0"]')].filter((x) => x.offsetParent !== null);
    if (!can.length) return;
    const first = can[0], last = can[can.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  const rest = () => [...deskEl.children].filter((x) => x !== el && x.id !== 'tip');

  async function show(sid) {
    if (sid === cur && !el.hidden) return;
    if (ctrl) ctrl.abort();
    ctrl = new AbortController();
    if (el.hidden) opener = document.activeElement;
    cur = sid;
    el.hidden = false;
    document.documentElement.classList.add('has-sheet');
    for (const x of rest()) x.inert = true;
    title.textContent = 'One visit';
    put(body, h('p', { class: 'wait', text: 'Reading the visit…' }));
    panel.focus({ preventScroll: true });
    try {
      const j = await ctx.desk('visit', { sid }, { signal: ctrl.signal });
      if (cur !== sid) return;
      const v = j.v, kind = kindOf(v), at = Date.parse(j.now), events = j.events || [];
      title.textContent = where(v);
      const same = (j.same || []).filter((r) => r.sid !== sid);
      const hasHeat = (j.heat || []).some((p) => p && p.dims && p.dims.dw > 0);
      put(body,
        h('p', { class: 'sheet__lead' }, h('i', { class: 'key key--' + kind, 'aria-hidden': 'true' }), outcome(v), h('span', { class: 'dim', text: ` · ${recent(v.first, at)} · ${dur(v.secs)}` })),
        h('p', { class: 'sheet__go' },
          hasHeat ? h('a', { class: 'btn btn--small', href: nav.href(nav.make('hotspots', { visit: sid })), text: 'Heat map of this visit' }) : null,
          v.lat != null && v.lon != null ? h('a', { class: 'btn btn--small', href: nav.href(nav.make('map', { at: `${(+v.lat).toFixed(2)},${(+v.lon).toFixed(2)}` })), text: 'Show on the map' }) : null),
        facts(v),
        heats(v, j.heat || [], events),
        h('h3', { class: 'sheet__sub', text: 'What they did' }),
        h('p', { class: 'fine', text: 'Times count from the start of the visit. What someone types is never recorded.' }),
        journey(v, events),
        j.more ? h('p', { class: 'fine', text: 'This visit has more steps than are shown here.' }) : null,
        same.length ? [h('h3', { class: 'sheet__sub', text: 'Other visits from this browser or address' }),
          h('ul', { class: 'same' }, same.map((r) => h('li', {}, h('a', { class: 'same__a', href: visitLink(r.sid) },
            h('span', {}, h('i', { class: 'key key--' + kindOf(r), 'aria-hidden': 'true' }), recent(r.first, at)),
            h('span', { class: 'dim', text: `${outcome(r)} · ${dur(r.secs)}` })))))] : null,
        h('details', { class: 'raw' }, h('summary', {}, 'What the browser sent'),
          h('p', { class: 'raw__ua mono', text: v.ua || 'No browser name was sent.' }),
          v.hdr && Object.keys(v.hdr).length ? h('pre', { class: 'raw__pre', tabindex: '0', text: JSON.stringify(v.hdr, null, 1) }) : null,
          v.env && Object.keys(v.env).length ? h('pre', { class: 'raw__pre', tabindex: '0', text: JSON.stringify(v.env, null, 1) }) : null));
      body.scrollTop = 0;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (e && e.why === 'auth') { ctx.fail(e, body); return; }
      if (e && e.why === 'none') { put(body, h('p', { class: 'none', text: 'This visit is no longer in the log.' })); return; }
      put(body, h('div', { class: 'oops' }, h('p', { text: 'Could not read this visit.' }), linkBtn('Try again', () => { cur = ''; show(sid); })));
    }
  }

  function hide() {
    if (el.hidden) return;
    if (ctrl) ctrl.abort();
    cur = '';
    el.hidden = true;
    document.documentElement.classList.remove('has-sheet');
    for (const x of rest()) x.inert = false;
    const back = opener && document.contains(opener) && opener.offsetParent !== null ? opener : document.getElementById('main');
    opener = null;
    if (back) back.focus({ preventScroll: true });
  }

  return { show, hide, isOpen: () => !el.hidden, sid: () => cur, destroy() { hide(); el.remove(); } };
}

// Small helpers for the stats page: building elements, and writing numbers, times and places.
// Everything read from the visit log came from a visitor's browser, so it is only ever put on the
// page as text (textContent), never as markup.

const SVG = 'http://www.w3.org/2000/svg';

// Text as a visitor's browser sent it can hold marks that turn the line around them right to left, or
// control codes. They are dropped, so no name can disguise itself or the words beside it.
const plain = (v) => String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '');

function fill(el, attrs, kids) {
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.setAttribute('class', v);
    else if (k === 'text') el.textContent = plain(v);
    else if (k === 'data') for (const [d, x] of Object.entries(v)) { if (x != null) el.dataset[d] = String(x); }
    else if (k === 'style') for (const [p, x] of Object.entries(v)) { if (p.startsWith('--')) el.style.setProperty(p, String(x)); else el.style[p] = String(x); }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  for (const kid of kids.flat(3)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(plain(kid)));
  }
  return el;
}

/** An HTML element: h('p', { class: 'x' }, 'text', child). */
export const h = (tag, attrs, ...kids) => fill(document.createElement(tag), attrs, kids);
/** The same for SVG. */
export const s = (tag, attrs, ...kids) => fill(document.createElementNS(SVG, tag), attrs, kids);

export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const sum = (list, f = (x) => x) => list.reduce((a, x) => a + (+f(x) || 0), 0);

const nf = new Intl.NumberFormat('en-US');
/** 1,284 */
export const num = (n) => nf.format(Math.round(+n || 0));
/** 12.9K for a tile, 1,284 below ten thousand. */
export function compact(n) {
  n = +n || 0;
  if (Math.abs(n) < 10000) return num(n);
  if (Math.abs(n) < 1e6) return (n / 1e3).toFixed(n < 1e5 ? 1 : 0).replace(/\.0$/, '') + 'K';
  return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
}
/** A share as "46%"; "0%" where there is nothing to share. */
export const pct = (part, whole) => (whole > 0 ? Math.round((100 * part) / whole) + '%' : '0%');

/** Seconds as people say them: 42 s, 3 min 5 s, 25 min, 1 h 12 min. From ten minutes on, seconds no longer matter. */
export function dur(secs) {
  secs = Math.max(0, Math.round(+secs || 0));
  if (secs < 60) return secs + ' s';
  if (secs < 600) { const m = Math.floor(secs / 60), r = secs % 60; return r ? `${m} min ${r} s` : `${m} min`; }
  const all = Math.round(secs / 60), hh = Math.floor(all / 60), m = all % 60;
  return hh ? (m ? `${hh} h ${m} min` : `${hh} h`) : `${m} min`;
}
/** A shorter one for table cells: 0:42, 3:05, 1:12:00. */
export function clock(secs) {
  secs = Math.max(0, Math.round(+secs || 0));
  const hh = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), r = secs % 60;
  return hh ? `${hh}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}

export const TZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } })();
const fmt = (o) => new Intl.DateTimeFormat('en-US', o);
const F = {
  day: fmt({ month: 'short', day: 'numeric' }),
  dayY: fmt({ month: 'short', day: 'numeric', year: 'numeric' }),
  wday: fmt({ weekday: 'short', month: 'short', day: 'numeric' }),
  time: fmt({ hour: 'numeric', minute: '2-digit' }),
  secs: fmt({ hour: 'numeric', minute: '2-digit', second: '2-digit' }),
  full: fmt({ weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
};
const date = (t) => (t instanceof Date ? t : new Date(t));
const good = (d) => !Number.isNaN(d.getTime());
/** Dec 29 */
export const day = (t) => { const d = date(t); return good(d) ? F.day.format(d) : ''; };
/** Mon, Dec 29 */
export const weekday = (t) => { const d = date(t); return good(d) ? F.wday.format(d) : ''; };
/** 5:32 PM */
export const time = (t) => { const d = date(t); return good(d) ? F.time.format(d) : ''; };
/** 5:32:07 PM */
export const timeSecs = (t) => { const d = date(t); return good(d) ? F.secs.format(d) : ''; };
/** Mon, Dec 29, 5:32 PM */
export const when = (t) => { const d = date(t); return good(d) ? F.full.format(d) : ''; };
/** Today 5:32 PM, Yesterday 5:32 PM, or Dec 12, 5:32 PM. */
export function recent(t, now = Date.now()) {
  const d = date(t);
  if (!good(d)) return '';
  const a = new Date(now); a.setHours(0, 0, 0, 0);
  const days = Math.round((a - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
  if (days === 0) return 'Today ' + F.time.format(d);
  if (days === 1) return 'Yesterday ' + F.time.format(d);
  return (d.getFullYear() === a.getFullYear() ? F.day.format(d) : F.dayY.format(d)) + ', ' + F.time.format(d);
}
/** 3 min ago, 2 h ago, 5 days ago. */
export function ago(t, now = Date.now()) {
  const d = date(t);
  if (!good(d)) return '';
  const secs = Math.max(0, (now - d) / 1000);
  if (secs < 45) return 'just now';
  if (secs < 3600) return Math.round(secs / 60) + ' min ago';
  if (secs < 86400) return Math.round(secs / 3600) + ' h ago';
  const days = Math.round(secs / 86400);
  return days + (days === 1 ? ' day ago' : ' days ago');
}

/** City, region and country on one line, leaving out what is not known or repeats. */
export function place(v, short = false) {
  const parts = [];
  if (v.city) parts.push(v.city);
  if (!short && v.region && v.region !== v.city) parts.push(v.region);
  if (v.country || v.cc) parts.push(short && v.cc ? v.cc : v.country || v.cc);
  return parts.join(', ') || 'Place not known';
}

/** A page's file name as a person would call it. */
const PAGES = { login: 'Login page', 'work-3dlook.html': 'Case: 3DLOOK', 'index.html': 'Home', 'about.html': 'About', 'resume.html': 'Résumé', 'work.html': 'Work', 'notes.html': 'Notes', 'world.html': 'World', 'lab.html': 'Lab', 'credits.html': 'Credits', 'references.html': 'References' };
export function pageName(page, title) {
  if (!page) return 'Unknown page';
  if (PAGES[page]) return PAGES[page];
  const m = /^work-([a-z0-9-]+)\.html$/.exec(page);
  if (m) return 'Case: ' + m[1].replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
  if (title) return String(title).split(/\s[—·|]\s/)[0].slice(0, 60);
  return String(page).replace(/\.html$/, '').slice(0, 60);
}

export const debounce = (fn, ms = 200) => { let t = 0; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

let ids = 0;
/** A fresh id for wiring a label to its control. */
export const uid = (stem = 'x') => `${stem}-${++ids}`;

/** Empties an element and puts the given nodes in. */
export function put(el, ...kids) { el.replaceChildren(...kids.flat(3).filter((k) => k != null && k !== false)); return el; }

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

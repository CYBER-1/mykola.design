// Where in the page the owner is: a view and its filters, written like "/visits?q=paris".
// On the site that is the address bar's hash (#/visits?q=paris), so a view can be bookmarked and
// Back and Forward work. A preview runs inside a frame that passes only plain names, so there the
// address is kept in memory and just the view's name is shown, as #visits.
import { SAMPLE } from './config.js';

const heard = new Set();
let cur = '';
let trail = [];   // the preview's own Back: the addresses before this one
let started = false;

function fromHash() {
  const hash = location.hash;
  if (hash.startsWith('#/')) return hash.slice(1);
  return /^#[a-z]{2,12}$/.test(hash) ? '/' + hash.slice(1) : '';
}
const tell = () => { for (const f of [...heard]) f(); };
const nameOf = (to) => to.slice(1).split('?')[0].split('/')[0];

function mirror() {
  const name = '#' + (nameOf(cur) || 'overview');
  if (location.hash === name) return;
  try { history.replaceState(null, '', name); } catch { try { location.hash = name; } catch { /* the frame keeps its address to itself */ } }
}

export const nav = {
  /** The address now: "/visits?q=paris". */
  get: () => cur,
  /** The view's name: "visits". */
  name: () => nameOf(cur),
  /** The filters, as an object. */
  query: () => Object.fromEntries(new URLSearchParams(cur.split('?')[1] || '')),
  /** What to put in a link's href for an address. */
  href: (to) => '#' + to,
  /** An address built from a view's name and its filters. Empty filters are left out. */
  make(name, params = {}) {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '' && v !== false)).toString();
    return '/' + name + (q ? '?' + q : '');
  },
  /** Goes to an address. With replace, the step is not added to Back. */
  go(to, { replace = false } = {}) {
    if (to === cur) return;
    if (SAMPLE) {
      if (!replace && cur) { trail.push(cur); if (trail.length > 60) trail.shift(); }
      cur = to; mirror(); tell();
      return;
    }
    if (replace) { history.replaceState(null, '', '#' + to); cur = to; tell(); } else location.hash = to;
  },
  /** One step back, where there is one. Says whether it went. */
  back() {
    if (!SAMPLE) { history.back(); return true; }
    if (!trail.length) return false;
    cur = trail.pop(); mirror(); tell();
    return true;
  },
  on(f) { heard.add(f); return () => heard.delete(f); },
  /** Starts following the address bar. Safe to call again. */
  start(first = '/overview') {
    if (started) return;
    started = true;
    cur = fromHash() || first;
    if (SAMPLE) {
      mirror();
      // Links inside the page are followed here, since the frame would not keep their address.
      document.addEventListener('click', (e) => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest && e.target.closest('a[href^="#/"]');
        if (!a) return;
        e.preventDefault();
        nav.go(a.getAttribute('href').slice(1));
      });
      addEventListener('hashchange', () => { const to = fromHash(); if (to && nameOf(to) !== nameOf(cur)) { cur = to; tell(); } });
    } else {
      if (!location.hash.startsWith('#/')) history.replaceState(null, '', '#' + cur);
      addEventListener('hashchange', () => { const to = fromHash(); if (to && to !== cur) { cur = to; tell(); } });
    }
  },
};

// Pieces the views share: a titled box, a headline number, a one-of-a-few control, and the words
// for a visit.
import { h, num, dur, pageName, place } from './util.js';
import { nav } from './nav.js';

/** A titled box. */
export function card(title, body, { note = null, cls = '', side = null } = {}) {
  return h('section', { class: 'card2 ' + cls },
    h('header', { class: 'card2__h' }, h('h2', { text: title }), note ? h('p', { class: 'card2__note', text: note }) : null, side),
    h('div', { class: 'card2__b' }, body));
}

/** One headline number: its name, the number, a line under it, and how it moved against `than`. */
export function tile(label, value, sub, now, before, { hero = false, format = num, than = 'the period before' } = {}) {
  let move = null;
  if (before != null && (+now || +before)) {
    const d = now - before;
    move = h('p', { class: 'tile__move' },
      d === 0 ? `Same as ${than}` : [h('span', { class: 'tile__arrow', 'aria-hidden': 'true', text: d > 0 ? '▲' : '▼' }), ` ${format(Math.abs(d))} ${d > 0 ? 'more' : 'fewer'} than ${than}`]);
  }
  return h('div', { class: 'tile' + (hero ? ' tile--hero' : '') },
    h('p', { class: 'tile__label', text: label }),
    h('p', { class: 'tile__value', text: value }),
    sub ? h('p', { class: 'tile__sub', text: sub }) : null,
    move);
}

/**
 * A one-of-a-few control.
 * @param {string} label  what is being chosen, for screen readers
 * @param {Array<[string, string]>} options  [value, words]
 */
export function seg(label, options, value, onPick) {
  const el = h('div', { class: 'seg', role: 'group', 'aria-label': label });
  const paint = (v) => { for (const b of el.children) { const on = b.dataset.v === v; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); } };
  for (const [v, words] of options) {
    el.append(h('button', { type: 'button', data: { v }, text: words, onclick: () => { if (el.dataset.v === v) return; el.dataset.v = v; paint(v); onPick(v); } }));
  }
  el.dataset.v = value; paint(value);
  el.set = (v) => { el.dataset.v = v; paint(v); };
  return el;
}

/** A switch that looks like a small button: on or off. */
export function toggle(words, on, onFlip) {
  const b = h('button', { class: 'tog' + (on ? ' is-on' : ''), type: 'button', 'aria-pressed': String(!!on), text: words });
  b.addEventListener('click', () => { const next = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(next)); b.classList.toggle('is-on', next); onFlip(next); });
  b.set = (v) => { b.setAttribute('aria-pressed', String(!!v)); b.classList.toggle('is-on', !!v); };
  return b;
}

/** Keeps a column in sight beside a longer one. One taller than the window first scrolls to its own end, so nothing in it is out of reach. */
export function stick(el) {
  const least = () => Math.min(68, innerHeight - el.offsetHeight - 16);
  const set = () => { el.style.top = least() + 'px'; };
  // The Tab key can land on a part that is out of sight. The column slides along itself to show it.
  const show = (e) => {
    const r = e.target.getBoundingClientRect(), by = r.top < 76 ? 76 - r.top : r.bottom > innerHeight - 16 ? innerHeight - 16 - r.bottom : 0;
    if (by) el.style.top = Math.min(68, Math.max(least(), parseFloat(el.style.top) + by)) + 'px';
  };
  const ro = new ResizeObserver(set);
  ro.observe(el); addEventListener('resize', set); el.addEventListener('focusin', show); set();
  return () => { ro.disconnect(); removeEventListener('resize', set); el.removeEventListener('focusin', show); };
}

/** The address of the visits view with these filters, for a link's href. */
export const visitsLink = (params) => nav.href(nav.make('visits', params));

/** The address the owner is at now, with this one visit's sheet open over it. */
export const visitLink = (sid) => { const q = nav.query(); return nav.href(nav.make(nav.name() || 'visits', { ...q, sid })); };

/** The folder robots.txt closes to bots, however the log named it: the page itself, its link, or the link on it. */
export const closedPath = (p) => (/^(vault|vault-next|trap)?$/.test(p || '') ? '/vault/' : String(p).slice(0, 60));

/** Which of the three kinds a visit is: 'bot', 'open' (got in) or 'out' (stayed outside). */
export const kindOf = (r) => (r.isbot ? 'bot' : r.opened ? 'open' : 'out');

/** What a visit came to, in a few words. */
export function outcome(r) {
  if (r.isbot) return r.bot || (r.nojs ? 'Ran no script' : 'Bot or tool');
  if (r.opened) return 'Opened the site';
  if (r.tries > 0 && !+r.wrong) return 'Tried, but it did not open';
  if (r.tries > 0) return r.tries === 1 ? 'Tried once, not let in' : `Tried ${num(r.tries)} times, not let in`;
  return 'Looked and left';
}

/** The pages a visit opened, in order, by name. */
export const pathOf = (r) => (r.path || []).map((p) => pageName(p));

/** What kind of connection the address is, as short labels. */
export function network(r) {
  const out = [];
  if (r.tor) out.push('Tor');
  if (r.vpn) out.push('VPN');
  if (r.proxy) out.push('Proxy');
  if (r.dc) out.push('Data center');
  if (r.cell) out.push('Mobile network');
  return out;
}

const DEV = { computer: 'Computer', phone: 'Phone', tablet: 'Tablet' };
export const devName = (d) => DEV[d] || d || '';
/** Computer · macOS · Safari */
export const deviceOf = (r) => [DEV[r.dev] || r.dev, r.os, r.br].filter(Boolean).join(' · ') || 'Not known';

/** Where the visit came from, as a person would say it. */
export const sourceOf = (r) => r.src || 'Typed in or not known';

/** City and country, or that the place is not known. */
export const where = (r) => [r.city, r.country || r.cc].filter(Boolean).join(', ') || 'Place not known';

/** One line that names a visit for a link: place, then how long. */
export const visitName = (r) => `${place(r, true)}, ${dur(r.secs)}`;

/** A small label. */
export const chip = (text, cls = '') => h('span', { class: 'chip ' + cls, text });

/** A button that looks like a link. */
export const linkBtn = (text, onclick, cls = '') => h('button', { class: 'linkbtn ' + cls, type: 'button', onclick, text });

/** The small colored mark that says which kind a visit is, with the kind in words for screen readers. */
export const kindKey = (r) => { const k = kindOf(r); return h('i', { class: 'key key--' + k, role: 'img', 'aria-label': k === 'bot' ? 'Bot or tool' : k === 'open' ? 'Opened the site' : 'Stayed outside' }); };

/** 1st, 2nd, 3rd, 11th. */
export const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

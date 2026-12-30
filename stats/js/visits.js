// Visits: every visit as a row (when, where, address, network, device, what happened), with search
// and filters. Picking a row opens that visit's sheet: who it was, its heat maps, and every step.
import { h, num, dur, recent, pageName, put, debounce } from './util.js';
import { nav } from './nav.js';
import { seg, kindOf, outcome, pathOf, network, sourceOf, where, devName, chip, linkBtn, ordinal } from './parts.js';

const PAGE = 50;
// Filters that only a link from another view sets. Each shows as a label that can be taken off.
const EXACT = { live: 'On the site now', broke: 'The download or the device failed', ip: 'Address', cc: 'Country', city: 'City', tag: 'Personal link', src: 'Came from', bot: 'Named itself', bkind: 'Kind of bot', net: 'Network', dev: 'Device', page: 'Opened the page', vid: 'Same browser', box: 'Area of the map' };
const SORTS = [['last', 'Latest first'], ['secs', 'Longest first'], ['pages', 'Most pages first']];
// A country's name from its two-letter code, where the browser knows it.
let names = null;
function country(cc) {
  try { names = names || new Intl.DisplayNames(['en'], { type: 'region' }); return names.of(String(cc).toUpperCase()) || cc; } catch { return cc; }
}

function read(q) {
  return {
    q: String(q.q || '').slice(0, 80),
    outcome: ['opened', 'tried', 'looked'].includes(q.outcome) ? q.outcome : '',
    scope: ['people', 'bots', 'all'].includes(q.scope) ? q.scope : 'people',
    sort: SORTS.some(([v]) => v === q.sort) ? q.sort : 'last',
    exact: Object.fromEntries(Object.keys(EXACT).filter((k) => q[k]).map((k) => [k, String(q[k]).slice(0, 120)])),
    sid: /^[A-Za-z0-9_-]{6,40}$/.test(q.sid || '') ? q.sid : '',
  };
}
const address = (f, sid = f.sid) => nav.make('visits', { q: f.q, outcome: f.outcome, scope: f.scope === 'people' ? '' : f.scope, sort: f.sort === 'last' ? '' : f.sort, ...f.exact, sid });

export function visits(root, ctx) {
  let f = read(ctx.query()), loaded = '', rows = [], total = 0, now = Date.now(), gone = false, ctrl = null;
  const search = h('input', { class: 'field field--search', type: 'search', name: 'q', placeholder: matchMedia('(max-width: 1300px)').matches ? 'Search place, address or link' : 'Search a place, address, network or link name', 'aria-label': 'Search visits', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search', value: f.q });
  const what = seg('What happened', [['', 'All'], ['opened', 'Opened the site'], ['tried', 'Tried'], ['looked', 'Only looked']], f.outcome, (v) => go({ outcome: v }));
  const who = seg('Who', [['people', 'People'], ['bots', 'Bots'], ['all', 'Both']], f.scope, (v) => go({ scope: v }));
  const sort = h('select', { class: 'pick', 'aria-label': 'Order', onchange: (e) => go({ sort: e.target.value }) }, SORTS.map(([v, t]) => h('option', { value: v, text: t })));
  sort.value = f.sort;
  const labels = h('div', { class: 'labels' });
  const count = h('p', { class: 'count', role: 'status' });
  const body = h('div', { class: 'vs__body' });
  const more = h('button', { class: 'btn', type: 'button', hidden: true, onclick: () => load(true) }, 'Show more');
  const el = h('div', { class: 'vs' }, h('div', { class: 'filters' }, search, what, who, sort), labels, count, body, h('div', { class: 'vs__more' }, more));
  root.replaceChildren(el);

  function go(patch, { quiet = false } = {}) {
    const next = { ...f, ...patch, exact: { ...f.exact, ...(patch.exact || {}) } };
    for (const k of Object.keys(next.exact)) if (!next.exact[k]) delete next.exact[k];
    nav.go(address(next, patch.sid !== undefined ? patch.sid : ''), { replace: quiet });
  }

  const key = () => JSON.stringify([f.q, f.outcome, f.scope, f.sort, f.exact]);
  const shown = (k, v) => (k === 'page' ? pageName(v) : k === 'dev' ? devName(v) : k === 'cc' ? country(v) : v);

  function row(r) {
    const kind = kindOf(r), flags = network(r), path = pathOf(r);
    return h('tr', { class: 'vt__r' + (r.sid === f.sid ? ' is-on' : ''), data: { sid: r.sid } },
      h('th', { scope: 'row', data: { h: 'When' } }, h('a', { class: 'vt__go', href: nav.href(address(f, r.sid)), text: recent(r.first, now) }), h('span', { class: 'vt__sub', text: dur(r.secs) })),
      h('td', { data: { h: 'Where' } }, h('span', { class: 'vt__main', text: where(r) }),
        h('span', { class: 'vt__sub' }, h('span', { class: 'mono', text: r.ip || 'No address' }), r.org ? ' · ' + r.org : '', flags.map((x) => [' ', chip(x)]))),
      h('td', { data: { h: 'Came from' } }, h('span', { class: 'vt__main', text: sourceOf(r) }),
        r.tag || r.back > 0 ? h('span', { class: 'vt__sub' }, r.tag ? chip(r.tag, 'chip--tag') : null, r.tag && r.back > 0 ? ' ' : null, r.back > 0 ? `${ordinal(r.back + 1)} visit` : null) : null),
      h('td', { data: { h: 'Device' } }, h('span', { class: 'vt__main', text: [r.os, r.br].filter(Boolean).join(' · ') || 'Not known' }), h('span', { class: 'vt__sub', text: devName(r.dev) })),
      h('td', { data: { h: 'What happened' } }, h('span', { class: 'vt__main' }, h('i', { class: 'key key--' + kind, 'aria-hidden': 'true' }), outcome(r)),
        path.length ? h('span', { class: 'vt__sub', text: path.join(' › ') }) : r.isbot && r.kind ? h('span', { class: 'vt__sub', text: r.kind }) : null));
  }

  function paint() {
    // Labels for the filters a link set.
    put(labels, Object.entries(f.exact).map(([k, v]) => {
      const bare = k === 'live' || k === 'box' || k === 'broke';
      return h('button', { class: 'label', type: 'button', 'aria-label': `${EXACT[k]}${bare ? '' : ': ' + shown(k, v)}. Take this filter off.`, onclick: () => go({ exact: { [k]: '' } }) },
        h('span', { class: 'dim', text: EXACT[k] + (bare ? '' : ' ') }), bare ? null : h('span', { class: k === 'ip' ? 'mono' : '', text: shown(k, v) }), h('span', { class: 'label__x', 'aria-hidden': 'true', text: '×' }));
    }));
    labels.hidden = !labels.firstChild;
    const filtered = !!(f.q || f.outcome || Object.keys(f.exact).length);
    const noun = f.scope === 'bots' ? ['visit by a bot or tool', 'visits by bots and tools'] : f.scope === 'all' ? ['visit', 'visits'] : ['visit by a person', 'visits by people'];
    count.textContent = `${num(total)} ${total === 1 ? noun[0] : noun[1]}${filtered ? (total === 1 ? ' matches' : ' match') : ''}${rows.length < total ? `, showing the first ${num(rows.length)}` : ''}.`;
    count.hidden = !rows.length && !filtered;
    if (!rows.length && !filtered) {
      put(body, ctx.empty(f.scope === 'bots' ? 'No bots or tools came in this period.' : f.scope === 'all' ? 'No visits in this period.' : 'No visits by people in this period.'));
    } else if (!rows.length) {
      put(body, h('div', { class: 'oops' },
        h('p', { text: 'No visits match.' }),
        f.scope === 'people' ? linkBtn('Look among bots and tools too', () => go({ scope: 'all' })) : null,
        linkBtn('Clear the search and filters', () => { search.value = ''; nav.go(nav.make('visits', { scope: f.scope === 'people' ? '' : f.scope })); })));
    } else {
      put(body, h('div', { class: 'card2 card2--flush' }, h('table', { class: 'tbl vt' },
        h('caption', { class: 'sr', text: 'Visits. Pick a row to see the visit step by step.' }),
        h('thead', {}, h('tr', {}, ['When', 'Where', 'Came from', 'Device', 'What happened'].map((t) => h('th', { scope: 'col', text: t })))),
        h('tbody', {}, rows.map(row)))));
    }
    more.hidden = rows.length >= total;
  }

  async function load(next = false) {
    if (ctrl) ctrl.abort();
    ctrl = new AbortController();
    el.classList.add('is-stale');
    const a = { ...f.exact, q: f.q || undefined, outcome: f.outcome || undefined, scope: f.scope, sort: f.sort, limit: PAGE, offset: next ? rows.length : 0 };
    if (a.box) { const b = String(a.box).split(',').map(Number); if (b.length === 4 && b.every(Number.isFinite)) a.box = b; else delete a.box; }
    try {
      const j = await ctx.desk('list', ctx.args(a), { signal: ctrl.signal });
      if (gone) return;
      now = Date.parse(j.now) || Date.now();
      rows = next ? rows.concat(j.rows || []) : j.rows || [];
      total = j.total || 0;
      loaded = key();
      paint();
      ctx.note(j);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (!gone) ctx.fail(e, body);
    } finally { el.classList.remove('is-stale'); }
  }

  // A click anywhere on a row opens it, as its link does.
  body.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.target.closest('a, button')) return;
    if (String(getSelection && getSelection()).trim()) return;
    const tr = e.target.closest('.vt__r');
    if (tr) nav.go(address(f, tr.dataset.sid));
  });

  // The address changed while this view is open: new filters, or a visit opened or closed.
  function route() {
    f = read(ctx.query());
    if (document.activeElement !== search) search.value = f.q;
    what.set(f.outcome); who.set(f.scope); sort.value = f.sort;
    if (key() !== loaded) load();
    for (const tr of body.querySelectorAll('.vt__r')) tr.classList.toggle('is-on', tr.dataset.sid === f.sid);
  }

  search.addEventListener('input', debounce(() => { if (search.value.trim() !== f.q) go({ q: search.value.trim() }, { quiet: true }); }, 320));
  search.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (search.value.trim() !== f.q) go({ q: search.value.trim() }, { quiet: true }); } });

  put(body, h('p', { class: 'wait', text: 'Reading the log…' }));
  load();
  return {
    load: () => load(), route,
    live() { if (f.exact.live && !document.hidden && !document.documentElement.classList.contains('has-sheet')) load(); },
    destroy() { gone = true; if (ctrl) ctrl.abort(); },
  };
}

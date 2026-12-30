// Overview: the headline numbers of the chosen period, visits over time, how far people got,
// when they come, the latest things that happened, which pages they read, and where they came from.
import { h, num, compact, pct, dur, clock, recent, ago, pageName, put } from './util.js';
import { nav } from './nav.js';
import { timeline, rank, funnel, weekHeat } from './charts.js';
import { card, tile, visitsLink, visitLink } from './parts.js';

const SOURCE = (k) => (k ? k : 'Typed in or not known');
const DEVICE = { computer: 'Computers', phone: 'Phones', tablet: 'Tablets' };
const DAY = 86400000;
// What each period is held against.
const THAN = { today: 'yesterday by this time', '7d': 'the 7 days before', '30d': 'the 30 days before', '90d': 'the 90 days before' };
const BUCKET = { hour: 'hour', day: 'day', week: 'week' };

// The latest things that happened, in words: [words, which kind of mark].
function told(kind, page, d, bot) {
  const inside = bot ? 'bot' : 'open', outside = bot ? 'bot' : 'out';
  switch (kind) {
    case 'view': return [page === 'login' ? 'Came to the login page' : page === '404' ? 'Asked for a page that is not there' : /^(trap|vault)/.test(page || '') ? 'Opened the hidden folder /vault/' : `Opened ${pageName(page)}`, outside];
    case 'try': return ['Tried a passphrase', outside];
    case 'wrong': return ['Wrong passphrase', outside];
    case 'fail': return ['The site could not open', outside];
    case 'dlerr': return ['The locked file did not download', outside];
    case 'unlock': return ['Opened the site', inside];
    case 'page': return [`${d.how === 'back' ? 'Went back to' : 'Opened'} ${pageName(page)}`, inside];
    case 'file': return [`Took a file${d.f ? ': ' + d.f : ''}`, inside];
    case 'mail': return [d.how === 'tel' ? 'Opened the phone link' : 'Opened the email link', inside];
    case 'out': return [`Followed a link out${d.h ? ': ' + d.h : ''}`, inside];
    case 'ask': return ['Asked the assistant', inside];
    case 'copy': return ['Copied text', inside];
    case 'lock': return ['Locked the site again', inside];
    case 'miss': return [`Asked for an address that is not there${d.path || (page && page !== '404') ? ': ' + (d.path || page) : ''}`, outside];
    case 'trap': return ['Ignored robots.txt', outside];
    case 'crawl': return ['Fetched the page without running its scripts', outside];
    case 'nojs': return ['Loaded the page with scripts off', outside];
    case 'reload': return ['Reloaded the page', outside];
    default: return [String(kind).slice(0, 40), outside];
  }
}

const SHORT = 5, LONG = 14;
function latest(j, open, flip) {
  const feed = (j && j.feed) || [], at = Date.parse(j && j.now) || Date.now();
  if (!feed.length) return h('p', { class: 'none', text: 'Nothing in the last day.' });
  // One line per visit and step; a visit's repeats of the same step fold into one.
  const lines = [];
  for (const [t, kind, page, sid, city, cc, bot, tag, d] of feed) {
    const [words, key] = told(kind, page, d || {}, bot);
    const last = lines[lines.length - 1];
    if (last && last.sid === sid && last.words === words) continue;
    lines.push({ t, sid, words, key, where: [city, cc].filter(Boolean).join(', ') || 'Place not known', tag });
    if (lines.length >= LONG) break;
  }
  const list = h('ol', { class: 'feed' }, lines.slice(0, open ? LONG : SHORT).map((l) => h('li', {}, h('a', { class: 'feed__a', href: visitLink(l.sid) },
    h('span', { class: 'feed__top' }, h('i', { class: 'key key--' + l.key, 'aria-hidden': 'true' }), h('span', { class: 'feed__w', text: l.words })),
    h('span', { class: 'feed__sub', text: `${l.where}${l.tag ? ' · ' + l.tag : ''} · ${ago(l.t, at)}` })))));
  return lines.length > SHORT ? h('div', {}, list, h('button', { class: 'linkbtn rank__all', type: 'button', 'aria-expanded': String(open), onclick: flip, text: open ? 'Show fewer' : 'Show more' })) : list;
}

export function overview(root, ctx) {
  const el = h('div', { class: 'ov' });
  root.replaceChildren(el);
  let chart = null, gone = false, ctrl = null, feedBox = null, lastLive = null, feedOpen = false;
  const paintFeed = () => { if (feedBox && lastLive) put(feedBox, latest(lastLive, feedOpen, () => { feedOpen = !feedOpen; paintFeed(); const b = feedBox.querySelector('.rank__all'); if (b) b.focus({ preventScroll: true }); })); };

  function render(j) {
    const k = j.kpi || {}, b = j.breaks || {}, f = j.funnel || {}, broke = +f.broke || 0;
    // Held against the period before only if the log was already running back then.
    const from = Date.parse(j.from), back = Math.max(1, Math.ceil((Date.parse(j.to) - from) / DAY)) * DAY, since = Date.parse((ctx.meta() || {}).first || '');
    const p = j.prev && since <= from - 0.9 * back ? j.prev : null, than = { than: THAN[ctx.range()] };
    if (chart) { chart.destroy(); chart = null; }
    if (!+k.visits && !+k.bots && !(j.prev && (+j.prev.visits || +j.prev.bots))) { feedBox = null; put(el, ctx.empty('No visits in this period.')); return; }

    const tiles = h('div', { class: 'tiles' },
      tile('People', compact(k.visits), `${num(k.visitors)} different ${k.visitors === 1 ? 'visitor' : 'visitors'}`, k.visits, p && p.visits, { hero: true, ...than }),
      tile('Opened the site', compact(k.opened), +k.visits ? `${pct(k.opened, k.visits)} of visits` : 'No visits', k.opened, p && p.opened, than),
      tile('Time on the site', dur(k.med), +k.opened ? 'Half of those who got in stayed longer' : 'Nobody opened the site', k.med, p && p.med, { format: (d) => dur(d), ...than }),
      tile('Came back', compact(k.back), 'Visits from a browser seen before', k.back, p && p.back, than),
      tile('Bots and tools', compact(k.bots), `${num(k.botnames)} ${k.botnames === 1 ? 'kind' : 'kinds'}`, k.bots, p && p.bots, than),
      tile('Countries', compact(k.countries), 'Where people were', k.countries, p && p.countries, than));

    const tl = h('div', {});
    const time = card(`Visits per ${BUCKET[j.bucket] || 'day'}`, tl, { note: `Times are in ${String(j.tz || 'UTC').replace(/_/g, ' ')}.`, cls: 'card2--wide' });

    const steps = funnel([
      { label: 'Came to the login page', n: f.visits || 0 },
      { label: 'Tried a passphrase', n: f.tried || 0 },
      { label: 'Opened the site', n: f.opened || 0 },
      { label: 'Looked at a project', n: f.project || 0 },
      { label: 'Took the résumé or got in touch', n: f.act || 0 },
    ]);

    const pages = (j.pages || []).length
      ? h('table', { class: 'tbl rt rt--pages' },
        h('caption', { class: 'sr', text: 'Pages people opened. Pick one for its heat map.' }),
        h('thead', {}, h('tr', {}, ['Page', 'Visits', 'Times opened', 'Time read', 'Read to', 'Clicks'].map((t, i) => h('th', { scope: 'col', class: i ? 'n' : '', text: t })))),
        h('tbody', {}, j.pages.map((r) => h('tr', { class: 'rt__r' },
          h('th', { scope: 'row' }, h('a', { class: 'rt__go', href: nav.href(nav.make('hotspots', { page: r.page })), text: pageName(r.page, r.ti) }), h('span', { class: 'tbl__sub', text: r.page === 'login' ? '' : ' ' + r.page })),
          h('td', { class: 'n', data: { h: 'Visits' }, text: num(r.visits) }),
          h('td', { class: 'n', data: { h: 'Times opened' }, text: num(r.views) }),
          h('td', { class: 'n', data: { h: 'Time read' }, text: clock(r.secs) }),
          h('td', { class: 'n', data: { h: 'Read to' }, text: r.sc ? Math.round(100 * r.sc) + '%' : '' }),
          h('td', { class: 'n', data: { h: 'Clicks' }, text: num(r.clicks) })))))
      : h('p', { class: 'none', text: 'No pages opened in this period.' });

    const did = [];
    if ((b.asks || []).length) did.push(h('div', {}, h('h3', { text: 'Asked the assistant' }), rank(b.asks.map((r) => ({ label: r.t || r.k, n: r.n })), { unit: ['time', 'times'], opened: false })));
    if ((b.files || []).length) did.push(h('div', {}, h('h3', { text: 'Files taken' }), rank(b.files.map((r) => ({ label: r.k, n: r.n })), { unit: ['time', 'times'], opened: false })));
    if ((b.outs || []).length) did.push(h('div', {}, h('h3', { text: 'Links followed out' }), rank(b.outs.map((r) => ({ label: r.k, n: r.n })), { unit: ['time', 'times'], opened: false })));
    const small = [['Email link opened', b.mail], ['Text copied', b.copy], ['Printed', b.print]].filter(([, n]) => n > 0);
    if (small.length) did.push(h('ul', { class: 'facts' }, small.map(([t, n]) => h('li', {}, h('b', { text: num(n) }), ' ', t.toLowerCase()))));

    feedBox = h('div', {}, h('p', { class: 'none', text: 'Reading…' }));
    paintFeed();
    el.replaceChildren(
      tiles,
      time,
      h('div', { class: 'cols cols--3 cols--mid' },
        card('How far people got', broke ? h('div', {}, steps, h('p', { class: 'funnel__broke' }, h('a', { class: 'lnk', href: visitsLink({ broke: '1' }), text: `${num(broke)} ${broke === 1 ? 'visit' : 'visits'}` }), ' stayed outside because the download or the device failed.')) : steps, { note: 'People only, bots left out.' }),
        card('When they come', weekHeat(b.heat), { note: 'Visits by hour of the week.' }),
        card('Latest', feedBox, { note: 'The last day, people and bots.' })),
      card('Pages', pages, { note: 'Pick a page to see where people clicked.', cls: 'card2--wide' }),
      h('div', { class: 'cols cols--3' },
        card('Where they came from', rank((b.sources || []).map((r) => ({ label: SOURCE(r.k), n: r.n, o: r.o, href: r.k ? visitsLink({ src: r.k }) : null })), { empty: 'No visits in this period.', limit: 6 })),
        card('Personal links', rank((b.tags || []).map((r) => ({ label: r.k, n: r.n, o: r.o, sub: recent(r.last, Date.parse(j.now)), href: visitsLink({ tag: r.k }) })), { empty: 'Nobody has used a personal link in this period.', limit: 6 }),
          { note: 'Links you gave out with a name on them.' }),
        card('Countries', rank((b.countries || []).map((r) => ({ label: r.name || r.k, n: r.n, o: r.o, href: visitsLink({ cc: r.k }) })), { empty: 'No places known in this period.', limit: 6 }),
          { note: b.nogeo ? `${num(b.nogeo)} ${b.nogeo === 1 ? 'visit' : 'visits'} without a known place.` : null })),
      h('div', { class: 'cols cols--4' },
        card('Cities', rank((b.cities || []).map((r) => ({ label: r.k, sub: [r.region, r.cc].filter(Boolean).join(', '), n: r.n, o: r.o, href: visitsLink({ city: r.k, cc: r.cc }) })), { empty: 'No places known in this period.', limit: 5 })),
        card('Devices', rank((b.devs || []).map((r) => ({ label: DEVICE[r.k] || r.k, n: r.n, o: r.o, href: visitsLink({ dev: r.k }) })))),
        card('Browsers', rank((b.browsers || []).map((r) => ({ label: r.k, n: r.n, o: r.o })), { limit: 5 })),
        card('Systems', rank((b.systems || []).map((r) => ({ label: r.k, n: r.n, o: r.o })), { limit: 5 }))),
      did.length ? card('What they did inside', h('div', { class: 'cols cols--3 cols--in' }, did), { cls: 'card2--wide' }) : null);

    chart = timeline(tl, { rows: j.series || [], bucket: j.bucket });
  }

  async function load() {
    if (ctrl) ctrl.abort();
    ctrl = new AbortController();
    el.classList.add('is-stale');
    try {
      const a = ctx.args();
      const [j, lv] = await Promise.all([ctx.desk('overview', a, { signal: ctrl.signal }), ctx.desk('live', { mine: a.mine, test: a.test }, { signal: ctrl.signal }).catch(() => null)]);
      if (gone) return;
      if (lv) lastLive = lv;
      render(j);
      ctx.note(j);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (!gone) ctx.fail(e, el);
    } finally { el.classList.remove('is-stale'); }
  }

  if (!el.firstChild) put(el, h('p', { class: 'wait', text: 'Reading the log…' }));
  // A click anywhere on a page's row opens its heat map, like the link in it.
  el.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.target.closest('a, button') || String(getSelection() || '').trim()) return;
    const row = e.target.closest('.rt__r'), a = row && row.querySelector('a.rt__go');
    if (a) nav.go(a.getAttribute('href').slice(1));
  });
  load();
  return {
    load,
    live(j) { lastLive = j; if (!gone) paintFeed(); },
    destroy() { gone = true; if (ctrl) ctrl.abort(); if (chart) chart.destroy(); },
  };
}

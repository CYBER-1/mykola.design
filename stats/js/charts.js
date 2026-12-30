// The charts of the stats page, drawn as plain SVG and HTML.
// Colors: people who opened the site are the page's own ink, people who stayed outside are gray,
// bots are orange and drawn hollow, so none of the three leans on hue alone. Every chart has a
// tooltip on hover and on keyboard focus, and a table with the same numbers under "Show as a table".
import { h, s, num, pct, clamp, weekday, day, uid } from './util.js';

// ---------- one tooltip for the whole page ----------
const tipEl = () => document.getElementById('tip');
export const tip = {
  /** Shows the nodes near a point of the window (x, y in client pixels). */
  show(x, y, nodes) {
    const el = tipEl();
    if (!el) return;
    el.replaceChildren(...nodes);
    el.hidden = false;
    const w = el.offsetWidth, hh = el.offsetHeight, W = document.documentElement.clientWidth, H = window.innerHeight;
    let left = x + 14, top = y - hh - 12;
    if (left + w > W - 8) left = x - w - 14;
    if (left < 8) left = clamp(x - w / 2, 8, Math.max(8, W - w - 8));
    if (top < 8) top = Math.min(H - hh - 8, y + 18);
    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';
  },
  hide() { const el = tipEl(); if (el) el.hidden = true; },
  /** A tooltip's heading and its rows: [key class or null, value, label]. */
  body(title, rows) {
    return [
      h('p', { class: 'tip__t', text: title }),
      ...rows.map(([key, value, label]) => h('p', { class: 'tip__r' }, key ? h('i', { class: 'key key--' + key }) : null, h('b', { text: value }), ' ', label)),
    ];
  },
};
addEventListener('scroll', () => tip.hide(), { passive: true, capture: true });

// ---------- shared pieces ----------
/** A round number at or above v that splits into even steps: [top, step]. */
export function nice(v) {
  if (v <= 4) return [4, 2];
  // The tightest round top with three to five steps under it, so bars fill the space they have.
  let best = null;
  for (let p = 1; p <= v; p *= 10) for (const m of [1, 2, 5]) {
    const step = m * p, n = Math.ceil(v / step - 1e-9);
    if (n >= 3 && n <= 5 && (!best || step * n < best[0] || (step * n === best[0] && step > best[1]))) best = [step * n, step];
  }
  return best || [v, v / 2];
}

/** A table that says what a chart shows, folded away under the chart. */
export function asTable(caption, heads, rows) {
  return h('details', { class: 'astable' },
    h('summary', {}, 'Show as a table'),
    h('div', { class: 'astable__in' },
      h('table', {},
        h('caption', { class: 'sr', text: caption }),
        h('thead', {}, h('tr', {}, heads.map((t, i) => h('th', { scope: 'col', class: i ? 'n' : '', text: t })))),
        h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c, i) => (i ? h('td', { class: 'n', text: c }) : h('th', { scope: 'row', text: c })))))))));
}

/** A legend entry: a small mark and its name. */
export const legend = (items) => h('ul', { class: 'legend' }, items.map(([key, label]) => h('li', {}, h('i', { class: 'key key--' + key }), label)));

// A column with a rounded top and a square foot.
function column(x, y, w, hh, r) {
  r = Math.max(0, Math.min(r, w / 2, hh));
  return `M${x} ${y + hh}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + hh}Z`;
}

function bucketStart(t) {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(String(t));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : new Date(NaN);
}
const hourName = (d) => { const hh = d.getHours(); return (hh % 12 || 12) + (hh < 12 ? ' AM' : ' PM'); };
function bucketLabel(t, bucket, long = false) {
  const d = bucketStart(t);
  if (Number.isNaN(d.getTime())) return String(t);
  if (bucket === 'hour') return long ? `${weekday(d)}, ${hourName(d)}` : hourName(d);
  if (bucket === 'week') return (long ? 'Week of ' : '') + day(d);
  return long ? weekday(d) : day(d);
}

// ---------- visits over time ----------
/**
 * People per hour, day or week as stacked columns (opened the site, stayed outside), and bots in a
 * second, smaller plot under it on the same days. Two plots, so that a burst of bots cannot flatten
 * the people.
 * @param {HTMLElement} host
 * @param {{rows: Array<[string, number, number, number]>, bucket: string}} data
 */
export function timeline(host, data) {
  const rows = data.rows || [], bucket = data.bucket || 'day', n = rows.length;
  if (!rows.some((r) => r[1] + r[2] + r[3] > 0)) { host.replaceChildren(h('p', { class: 'none', text: 'No visits in this period.' })); return { destroy() {} }; }
  const id = uid('tl');
  const fig = h('div', { class: 'tl' });
  const table = asTable('Visits per ' + bucket,
    [bucket === 'hour' ? 'Hour' : bucket === 'week' ? 'Week of' : 'Day', 'Opened the site', 'Stayed outside', 'Bots and tools'],
    rows.map((r) => [bucketLabel(r[0], bucket, true), num(r[1]), num(r[2]), num(r[3])]));
  host.replaceChildren(
    legend([['open', 'Opened the site'], ['out', 'Stayed outside'], ['bot', 'Bots and tools']]),
    fig, table);
  let active = -1, geo = null;

  function draw() {
    const W = Math.floor(fig.clientWidth);
    if (!W) return;
    const padL = 34, padR = 6, top = 18, H1 = 168, gap = 26, H2 = 52, axis = 24;
    const plotW = W - padL - padR, band = plotW / n, bw = clamp(Math.floor(band) - 2, 1, 24);
    const peak = Math.max(1, ...rows.map((r) => r[1] + r[2])), peakB = Math.max(1, ...rows.map((r) => r[3]));
    const [max1, step1] = nice(peak), [max2] = nice(peakB);
    const y1 = (v) => top + H1 - (v / max1) * H1, base2 = top + H1 + gap + H2, y2 = (v) => base2 - (v / max2) * H2;
    const H = top + H1 + gap + H2 + axis;
    const svg = s('svg', { class: 'tl__svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'group', tabindex: '0', 'aria-label': `Visits per ${bucket}. Use the left and right arrow keys to read each ${bucket}.`, 'aria-describedby': id });
    // Gridlines and their numbers.
    for (let v = 0; v <= max1 + 1e-9; v += step1) {
      svg.append(s('line', { class: v ? 'grid' : 'base', x1: padL, x2: W - padR, y1: y1(v), y2: y1(v) }), s('text', { class: 'tick', x: padL - 8, y: y1(v) + 4, 'text-anchor': 'end' }, num(v)));
    }
    svg.append(s('line', { class: 'base', x1: padL, x2: W - padR, y1: base2, y2: base2 }), s('line', { class: 'grid', x1: padL, x2: W - padR, y1: y2(max2), y2: y2(max2) }),
      s('text', { class: 'tick', x: padL - 8, y: base2 + 4, 'text-anchor': 'end' }, '0'), s('text', { class: 'tick', x: padL - 8, y: y2(max2) + 4, 'text-anchor': 'end' }, num(max2))
    );
    // Each plot's name sits at the end away from the busiest column, which carries its number up there.
    const busiest = rows.findIndex((r) => r[1] + r[2] === peak), left = busiest >= n / 2;
    svg.append(
      s('text', { class: 'plotname', x: left ? padL : W - padR, y: 11, 'text-anchor': left ? 'start' : 'end' }, 'People'),
      s('text', { class: 'plotname', x: left ? padL : W - padR, y: top + H1 + gap - 8, 'text-anchor': left ? 'start' : 'end' }, 'Bots and tools'));
    const wash = s('rect', { class: 'wash', x: 0, y: top - 4, width: Math.max(1, band), height: H1 + gap + H2 + 8, visibility: 'hidden' });
    svg.append(wash);
    // The columns.
    let best = -1;
    rows.forEach((r, i) => {
      const x = Math.round(padL + i * band + (band - bw) / 2), opened = r[1], outside = r[2], bots = r[3];
      const hOpen = opened ? Math.max(2, (opened / max1) * H1) : 0, hOut = outside ? Math.max(2, (outside / max1) * H1) : 0;
      const between = hOpen && hOut && bw > 3 ? 2 : 0;
      if (hOpen) svg.append(s('path', { class: 'col col--open', d: column(x, top + H1 - hOpen, bw, hOpen, hOut ? 0 : 4) }));
      if (hOut) svg.append(s('path', { class: 'col col--out', d: column(x, top + H1 - hOpen - between - hOut, bw, hOut, 4) }));
      if (bots) { const hb = Math.max(2, (bots / max2) * H2); svg.append(s('path', { class: 'col col--bot', d: column(x + 0.75, base2 - hb + 0.75, Math.max(1, bw - 1.5), Math.max(1, hb - 0.75), 3) })); }
      if (opened + outside === peak && best < 0) best = i;
    });
    // The busiest one carries its number.
    if (best >= 0 && peak > 1) {
      const x = padL + best * band + band / 2;
      svg.append(s('text', { class: 'peak', x: clamp(x, padL + 12, W - padR - 12), y: Math.max(11, y1(peak) - 6), 'text-anchor': 'middle' }, num(peak)));
    }
    // Names along the bottom, as many as fit.
    const room = bucket === 'hour' ? 46 : 52, every = Math.max(1, Math.ceil(room / band));
    for (let i = n - 1; i >= 0; i -= every) {
      const x = padL + i * band + band / 2;
      if (x - room / 2 < padL - 14) break;
      svg.append(s('text', { class: 'tick', x: Math.min(x, W - padR - 16), y: H - 6, 'text-anchor': 'middle' }, bucketLabel(rows[i][0], bucket)));
    }
    const hit = s('rect', { class: 'hit', x: padL, y: 0, width: plotW, height: H - axis });
    svg.append(hit);
    geo = { svg, wash, padL, band, top };
    fig.replaceChildren(svg, h('p', { class: 'sr', id, text: `${num(rows.reduce((a, r) => a + r[1] + r[2], 0))} visits by people and ${num(rows.reduce((a, r) => a + r[3], 0))} by bots in this period.` }));

    const at = (i, viaKeys) => {
      active = clamp(i, 0, n - 1);
      const r = rows[active], x = padL + active * band;
      wash.setAttribute('x', x); wash.setAttribute('visibility', 'visible');
      const box = svg.getBoundingClientRect();
      tip.show(box.left + x + band / 2, box.top + (viaKeys ? top + 30 : Math.max(top, y1(r[1] + r[2]) - 4)), tip.body(bucketLabel(r[0], bucket, true), [
        ['open', num(r[1]), 'opened the site'], ['out', num(r[2]), 'stayed outside'], ['bot', num(r[3]), r[3] === 1 ? 'bot or tool' : 'bots and tools'],
      ]));
    };
    const off = () => { active = -1; wash.setAttribute('visibility', 'hidden'); tip.hide(); };
    hit.addEventListener('pointermove', (e) => { const box = svg.getBoundingClientRect(); at(Math.floor((e.clientX - box.left - padL) / band), false); });
    hit.addEventListener('pointerdown', (e) => { const box = svg.getBoundingClientRect(); at(Math.floor((e.clientX - box.left - padL) / band), false); });
    hit.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') off(); });
    svg.addEventListener('blur', off);
    svg.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step) { e.preventDefault(); at(active < 0 ? n - 1 : active + step, true); }
      else if (e.key === 'Home') { e.preventDefault(); at(0, true); }
      else if (e.key === 'End') { e.preventDefault(); at(n - 1, true); }
      else if (e.key === 'Escape') off();
    });
  }
  const ro = new ResizeObserver(() => { tip.hide(); draw(); });
  ro.observe(fig);
  draw();
  return { destroy() { ro.disconnect(); tip.hide(); } };
}

// ---------- a ranked list with thin bars ----------
/**
 * Rows of name, count and a thin bar. Where a row knows how many of its visits opened the site,
 * the bar shows that part in ink and the rest in gray.
 * @param {Array<{label: string, sub?: string, n: number, o?: number, href?: string, note?: string}>} rows
 */
export function rank(rows, { empty = 'Nothing yet.', unit = ['visit', 'visits'], opened = true, limit = 0 } = {}) {
  if (!rows.length) return h('p', { class: 'none', text: empty });
  const max = Math.max(1, ...rows.map((r) => r.n));
  const list = h('ol', { class: 'rank' }, rows.map((r, i) => {
    const split = opened && r.o != null && !r.bot, u = r.unit || unit;
    const says = `${num(r.n)} ${r.n === 1 ? u[0] : u[1]}` + (split ? `, ${num(r.o)} opened the site (${pct(r.o, r.n)})` : '');
    const inner = [
      h('span', { class: 'rank__top' },
        h('span', { class: 'rank__name' }, r.label, r.sub ? h('span', { class: 'rank__sub', text: ' ' + r.sub }) : null),
        h('span', { class: 'rank__n' }, h('b', { text: num(r.n) }), r.note ? h('span', { class: 'rank__note', text: ' · ' + r.note }) : split ? h('span', { class: 'rank__note', text: ` · ${num(r.o)} opened` }) : null)),
      h('span', { class: 'rank__bar' + (r.bot ? ' rank__bar--bot' : ''), 'aria-hidden': 'true', style: { '--w': (100 * r.n) / max + '%' } },
        r.bot ? null : split ? h('i', { class: 'rank__open', style: { '--w': (100 * r.o) / Math.max(1, r.n) + '%' } }) : h('i', { class: 'rank__open rank__open--all' })),
    ];
    return h('li', { hidden: limit > 0 && rows.length > limit + 1 && i >= limit }, r.href ? h('a', { class: 'rank__row', href: r.href, 'aria-label': `${r.label}${r.sub ? ' ' + r.sub : ''}: ${says}. Show these visits.` }, inner) : h('div', { class: 'rank__row', 'aria-label': `${r.label}: ${says}` }, inner));
  }));
  if (!(limit > 0 && rows.length > limit + 1)) return list;
  // A long list starts short. The button opens the rest in place.
  const btn = h('button', { class: 'linkbtn rank__all', type: 'button', 'aria-expanded': 'false', text: `Show all ${num(rows.length)}`, onclick: () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    [...list.children].forEach((li, i) => { if (i >= limit) li.hidden = !open; });
    btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Show fewer' : `Show all ${num(rows.length)}`;
  } });
  return h('div', {}, list, btn);
}

// ---------- how far people got ----------
/** @param {Array<{label: string, n: number, of?: string}>} steps  each step with the count that reached it */
export function funnel(steps) {
  const max = Math.max(1, steps[0] ? steps[0].n : 1);
  return h('ol', { class: 'funnel' }, steps.map((st, i) => {
    const prev = i ? steps[i - 1].n : 0;
    return h('li', {},
      h('span', { class: 'funnel__name' }, st.label, i && prev ? h('span', { class: 'funnel__of', text: ` ${pct(st.n, prev)} of the step before` }) : null),
      h('span', { class: 'funnel__row' },
        h('span', { class: 'funnel__bar', 'aria-hidden': 'true', style: { '--w': Math.max(st.n ? 0.6 : 0, (100 * st.n) / max) + '%' } }),
        h('b', { class: 'funnel__n', text: num(st.n) })));
  }));
}

// ---------- the hours of the week ----------
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAYS_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const hourOf = (hh) => (hh % 12 || 12) + (hh < 12 ? ' AM' : ' PM');
/**
 * When people come: seven rows of twenty-four hours, lighter where more came.
 * @param {Array<[number, number, number]>} cells  [day 1 = Monday .. 7, hour 0..23, visits]
 */
export function weekHeat(cells) {
  const grid = Array.from({ length: 7 }, () => new Array(24).fill(0));
  for (const [d, hh, n] of cells || []) if (d >= 1 && d <= 7 && hh >= 0 && hh < 24) grid[d - 1][hh] = +n || 0;
  const max = Math.max(0, ...grid.flat());
  if (!max) return h('p', { class: 'none', text: 'No visits in this period.' });
  const level = (v) => (v ? clamp(Math.ceil((4 * v) / max), 1, 4) : 0);
  const wrap = h('div', { class: 'week' });
  const body = h('div', { class: 'week__grid', role: 'group', tabindex: '0', 'aria-label': 'Visits by hour of the week. Use the arrow keys to read each hour.' });
  let cur = [0, 9];
  const cellsEl = grid.map((row, d) => row.map((v, hh) => {
    const c = h('i', { class: 'week__c week__c--' + level(v), data: { d, h: hh } });
    body.append(c);
    return c;
  }));
  const say = (d, hh, x, y) => tip.show(x, y, tip.body(`${DAYS_LONG[d]}, ${hourOf(hh)}`, [[null, num(grid[d][hh]), grid[d][hh] === 1 ? 'visit' : 'visits']]));
  const mark = (d, hh) => { for (const c of body.querySelectorAll('.is-on')) c.classList.remove('is-on'); cellsEl[d][hh].classList.add('is-on'); };
  body.addEventListener('pointermove', (e) => { const c = e.target.closest('.week__c'); if (!c) return; cur = [+c.dataset.d, +c.dataset.h]; mark(...cur); say(cur[0], cur[1], e.clientX, e.clientY); });
  body.addEventListener('pointerleave', () => { tip.hide(); for (const c of body.querySelectorAll('.is-on')) c.classList.remove('is-on'); });
  const viaKeys = () => { mark(...cur); const b = cellsEl[cur[0]][cur[1]].getBoundingClientRect(); say(cur[0], cur[1], b.left + b.width / 2, b.top); };
  body.addEventListener('focus', viaKeys);
  body.addEventListener('blur', () => { tip.hide(); for (const c of body.querySelectorAll('.is-on')) c.classList.remove('is-on'); });
  body.addEventListener('keydown', (e) => {
    const move = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (!move) { if (e.key === 'Escape') tip.hide(); return; }
    e.preventDefault();
    cur = [clamp(cur[0] + move[0], 0, 6), clamp(cur[1] + move[1], 0, 23)];
    viaKeys();
  });
  wrap.append(
    h('div', { class: 'week__days', 'aria-hidden': 'true' }, DAYS.map((d) => h('span', { text: d }))),
    body,
    h('div', { class: 'week__hours', 'aria-hidden': 'true' }, ['12 AM', '6 AM', '12 PM', '6 PM'].map((t) => h('span', { text: t }))),
    h('p', { class: 'week__scale', 'aria-hidden': 'true' }, 'Fewer', [0, 1, 2, 3, 4].map((l) => h('i', { class: 'week__c week__c--' + l })), 'More'));
  // The busiest hours, in words and numbers.
  const top = [];
  grid.forEach((row, d) => row.forEach((v, hh) => { if (v) top.push([v, d, hh]); }));
  top.sort((a, b) => b[0] - a[0] || a[1] - b[1] || a[2] - b[2]);
  return h('div', {}, wrap, asTable('Busiest hours of the week', ['Hour', 'Visits'], top.slice(0, 24).map(([v, d, hh]) => [`${DAYS_LONG[d]}, ${hourOf(hh)}`, num(v)])));
}

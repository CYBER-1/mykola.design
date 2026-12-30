// The heat of a page: where the pointer went, where people clicked, how long each part of the page
// was on screen and how far down people got. There is no picture of the page behind it, since the
// pages are locked; the drawing is the page's own shape, to scale, with what was clicked named.
// One amber scale is used for all heat, five steps from little to much. Clicks are the page's ink.
import { h, s, num, dur, pct, clamp, uid } from './util.js';
import { tip, asTable } from './charts.js';

/** The amber scale, least first. One hue, even steps, each clear of the dark surface behind it. */
export const HEAT = ['#694501', '#8d5e02', '#b37908', '#da950b', '#ffb334'];
const PAGE = '#0A0A0B', SEEN = '#141416', INK = '#F5F5F7';

/** Which of the five steps a value falls in (0 to 4), or -1 for nothing. curve 'root' spreads a lopsided count. */
export function level(v, max, curve = 'line') {
  if (!(v > 0) || !(max > 0)) return -1;
  const t = curve === 'root' ? Math.sqrt(v / max) : v / max;
  return clamp(Math.ceil(t * 5) - 1, 0, 4);
}

/** The value the scale tops out at: what 96 in 100 of the squares stay under, so one busy spot does not dim all the others. */
export function scaleTop(values) {
  const v = values.filter((x) => x > 0).sort((a, b) => a - b);
  if (!v.length) return 0;
  return Math.max(1, v[Math.min(v.length - 1, Math.floor(v.length * 0.96))]);
}

/** "Less [five swatches] More". */
export function heatKey(less = 'Less', more = 'More') {
  return h('span', { class: 'heatkey' }, h('span', { text: less }), HEAT.map((c, i) => h('i', { class: 'heatkey__s heat-' + i })), h('span', { text: more }));
}

// A canvas sized in CSS pixels and drawn sharp on dense screens, within what phones allow.
function canvas(w, hgt, cls) {
  const cv = h('canvas', { class: cls, 'aria-hidden': 'true' });
  let dpr = Math.min(window.devicePixelRatio || 1, 3);
  while (dpr > 1 && (hgt * dpr > 8000 || w * dpr * hgt * dpr > 12e6)) dpr -= 0.25;
  cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(hgt * dpr));
  cv.style.width = w + 'px'; cv.style.height = hgt + 'px';
  const g = cv.getContext('2d');
  g.scale(cv.width / w, cv.height / hgt);
  return [cv, g];
}

/** How far down the page was seen, as a share: the last twentieth anyone reached. */
export function seenTo(reach) {
  let k = 0;
  (reach || []).forEach((n, i) => { if (n > 0) k = i + 1; });
  return k / 20;
}

/** This far down counts as the end: the last few pixels are often out of a thumb's reach. */
export const END = 0.97;
/** How far down a page got at the deepest, from 0 to 1: measured where the log has it, else by twentieths. */
export const seenOf = (d) => { const x = +d.deep > 0 ? +d.deep : seenTo(d.reach); return x >= END ? 1 : x; };

// The pointer's squares gathered into one even grid, so visits with windows of different heights add
// up in the same squares. A recorded square is a fortieth of the page's width on each side; where it
// lies across two rows its time is shared between them, or kept whole for a single visit.
function gather(cells, cols, rows, tall, whole) {
  const m = new Map(), put = (c, r, n) => { const k = clamp(r, 0, rows - 1) * cols + c; m.set(k, (m.get(k) || 0) + n); };
  for (const [cx, cy, n] of cells) {
    const c = clamp(Math.floor(((+cx + 0.5) / 40) * cols), 0, cols - 1), y = ((+cy + 0.5) / 400) * rows;
    if (whole) { put(c, Math.floor(y), +n || 0); continue; }
    const from = y - tall / 2, to = y + tall / 2;
    for (let r = Math.floor(from); r < to; r++) { const part = Math.min(to, r + 1) - Math.max(from, r); if (part > 0) put(c, r, ((+n || 0) * part) / tall); }
  }
  return [...m].map(([k, n]) => [k % cols, Math.floor(k / cols), n]);
}
function square(g, x, y, w, hgt) {
  if (g.roundRect && w > 8) { g.beginPath(); g.roundRect(x, y, w, hgt, 2); g.fill(); } else g.fillRect(x, y, w, hgt);
}

function dot(g, x, y, r, ring = PAGE) {
  g.beginPath(); g.arc(x, y, r + 2, 0, 6.2832); g.fillStyle = ring; g.fill();
  g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = INK; g.fill();
}

/**
 * A small heat map of one page for one visit, squeezed to a fixed size (not to scale): time on
 * screen down the left edge, the pointer's trail, clicks, the first screen's lower edge, and the
 * part never scrolled to left dark. Decorative: the words beside it carry the same facts.
 */
export function miniHeat(p, { w = 108, hgt = 188 } = {}) {
  const [cv, g] = canvas(w, hgt, 'mini__cv');
  const dims = p.dims || {}, gut = 7, ax = gut + 2, aw = w - ax;
  const seen = seenOf(p) || 1;
  g.fillStyle = PAGE; g.fillRect(0, 0, w, hgt);
  g.fillStyle = SEEN; g.fillRect(ax, 0, aw, hgt * seen);
  const bands = p.bands || [], bmax = Math.max(0, ...bands);
  bands.forEach((v, i) => { const l = level(v, bmax); if (l >= 0) { g.fillStyle = HEAT[l]; g.fillRect(0, (i * hgt) / 20, gut, Math.max(1, Math.min(Math.ceil(hgt / 20) - 1, hgt * seen - (i * hgt) / 20))); } });
  // Squares big enough to read at this size: twenty across, whatever the page's own length.
  const cw = aw / 20, rows = Math.max(1, Math.round(hgt / cw)), ch = hgt / rows, cells = gather(p.cells || [], 20, rows, 1, true), cmax = Math.max(0, ...cells.map((c) => c[2]));
  for (const [cx, cy, n] of cells) { g.fillStyle = HEAT[level(n, cmax, 'root')]; g.fillRect(ax + cx * cw + 0.5, cy * ch + 0.5, cw - 1, ch - 1); }
  if (dims.vh && dims.dh && dims.vh < dims.dh) {
    const y = Math.round((hgt * dims.vh) / dims.dh) + 0.5;
    g.strokeStyle = 'rgba(235,235,245,.5)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(ax, y); g.lineTo(w, y); g.stroke(); g.setLineDash([]);
  }
  for (const [fx, fy] of p.clicks || []) dot(g, ax + clamp(fx, 0, 1) * aw, clamp(fy, 0, 1) * hgt, 2.5, PAGE);
  return cv;
}

// One name for what was clicked: the control's own label, else what kind of thing it is.
const KIND = { a: 'A link', button: 'A button', input: 'A field', select: 'A menu', textarea: 'A text box', summary: 'A fold-out', label: 'A label', video: 'A video', img: 'A picture', iframe: 'The live demo' };
const FIELD = { password: 'The passphrase field', text: 'A text field', search: 'A search field', email: 'An email field', tel: 'A phone field', url: 'An address field', number: 'A number field', checkbox: 'A checkbox', radio: 'An option', range: 'A slider', file: 'A file picker', submit: 'A button', button: 'A button', date: 'A date field' };
/** Fields are logged by kind only ("input:password#pass"), never by what is in them. A plain name for one, or '' for anything else. */
export function fieldName(label) {
  const m = /^(input|textarea|select)(?::([a-z-]+))?(?:#[\w-]{1,40})?$/.exec(String(label || ''));
  if (!m) return '';
  return m[1] === 'select' ? 'A menu' : m[1] === 'textarea' ? 'A text box' : FIELD[m[2]] || 'A field';
}
export function targetName(t) {
  if (t.t) return fieldName(t.t) || String(t.t);
  return KIND[t.tg] || 'The page itself';
}
/** Where a clicked link leads, in a few words, or nothing. */
export function targetGoes(t) {
  const to = t.h;
  if (!to) return '';
  if (to === 'mailto') return 'opens email';
  if (to === 'tel') return 'opens the phone';
  if (to === 'file' || String(to).startsWith('file:')) return 'a file' + (String(to).slice(5) ? ': ' + String(to).slice(5) : '');
  return 'goes to ' + String(to).slice(0, 60);
}

/**
 * The full heat of one page. A long page is squeezed to fit the window unless it is asked for to
 * scale; a page that fits anyway is always to scale. From the left: how deep (percent), time on screen as a
 * strip of amber, the page with the pointer's trail and the clicks, and how many views were
 * still reading at each depth.
 * @param {HTMLElement} host
 * @param {object} d  the log's answer for one page and one kind of device
 * @param {{clicks?: boolean, pointer?: boolean, one?: boolean, fit?: boolean}} show
 */
export function pageHeat(host, d, show = {}) {
  const opt = { clicks: true, pointer: true, one: false, fit: true, ...show };
  const dims = d.dims || {}, dw = +dims.dw || 0, dh = +dims.dh || 0;
  const tap = d.dev !== 'computer';
  if (!dw || !dh) { host.replaceChildren(h('p', { class: 'none', text: 'Nothing was recorded on this page for this kind of device.' })); return { destroy() {}, set() {}, mark() {}, long: () => false }; }
  const bands = (d.bands || []).map(Number), reach = (d.reach || []).map(Number), views = Math.max(1, +d.views || 0);
  const bmax = Math.max(0, ...bands);
  const clicks = (d.clicks || []).map((c) => ({ s: c[0], fx: clamp(+c[3], 0, 1), fy: clamp(+c[4], 0, 1), n: +c[5] || 1, f: +c[6] || 0 }));
  const perBand = new Array(20).fill(0);
  for (const c of clicks) perBand[clamp(Math.floor(c.fy * 20), 0, 19)] += c.n;
  // What was clicked most, each with the middle of its clicks, numbered for the pins.
  const where = new Map();
  for (const c of clicks) { const w = where.get(c.s) || { x: 0, y: 0, n: 0 }; w.x += c.fx * c.n; w.y += c.fy * c.n; w.n += c.n; where.set(c.s, w); }
  const pins = (d.targets || []).slice(0, 9).map((t, i) => { const w = where.get(t.s); return w && w.n ? { i: i + 1, t, fx: w.x / w.n, fy: w.y / w.n } : null; }).filter(Boolean);
  const id = uid('ph');
  const fig = h('div', { class: 'ph', role: 'group', tabindex: '0', 'aria-label': `Heat of the page, top to bottom. Use the up and down arrow keys to read each twentieth of the page.`, 'aria-describedby': id });
  const summary = h('p', { class: 'sr', id });
  const depthName = (i) => `${i * 5}% to ${i * 5 + 5}% down the page`;
  const table = asTable('The page in twentieths, top to bottom', ['Part of the page', 'Time on screen', opt.one ? 'Reached' : 'Views that got here', tap ? 'Taps' : 'Clicks'],
    bands.map((v, i) => [depthName(i), dur(v), opt.one ? (reach[i] > 0 ? 'Yes' : 'No') : `${num(reach[i] || 0)} (${pct(reach[i] || 0, views)})`, num(perBand[i])]));
  host.replaceChildren(fig, summary, table);
  let geo = null, cur = -1, ro = null, long = false;

  function draw() {
    const room = Math.floor(host.clientWidth);
    if (!room) return;
    const ruler = 38, timeW = 12, gap = 8, reachW = room < 420 ? 0 : 84;
    const cap = d.dev === 'phone' ? 300 : d.dev === 'tablet' ? 460 : 640;
    let pw = clamp(room - ruler - timeW - gap - (reachW ? reachW + gap : 0), 140, cap);
    const seen = seenOf(d);
    // One visitor who stopped early: the drawing ends a little below where they did.
    const shown = opt.one && seen > 0 && seen < 0.85 ? seen + 0.05 : 1;
    let phh = (pw * dh) / dw;
    // What would run well past the window is squeezed until the part that is drawn fits in it.
    const fits = clamp(innerHeight - 260, 420, 720) / shown;
    long = phh > fits * 1.25;
    if (long && opt.fit) phh = fits;
    else if (phh > 5200) { phh = 5200; pw = Math.max(120, Math.round((phh * dw) / dh)); }
    pw = Math.round(pw); phh = Math.round(phh);
    const end = Math.round(phh * seen);

    // Depth, in percent, down the left.
    const every = phh > 900 ? 10 : phh > 380 ? 25 : 50;
    const marks = h('div', { class: 'ph__ruler', 'aria-hidden': 'true', style: { height: phh + 'px', width: ruler + 'px' } });
    for (let p = 0; p <= 100; p += every) if (shown === 1 || p / 100 < shown - 0.01) marks.append(h('span', { class: 'ph__tick' + (p === 0 ? ' is-first' : p === 100 ? ' is-last' : ''), style: { top: (phh * p) / 100 + 'px' }, text: p + '%' }));

    // Time on screen, as twenty amber steps.
    const [tc, tg] = canvas(timeW, phh, 'ph__time');
    tg.fillStyle = PAGE; tg.fillRect(0, 0, timeW, phh);
    bands.forEach((v, i) => { const l = level(v, bmax); if (l >= 0) { tg.fillStyle = HEAT[l]; const y = Math.round((i * phh) / 20); tg.fillRect(0, y, timeW, Math.max(1, Math.min(Math.round(((i + 1) * phh) / 20) - 2, opt.one ? end : phh) - y)); } });

    // The page: seen part, pointer trail, clicks.
    const [pc, g] = canvas(pw, phh, 'ph__cv');
    g.fillStyle = PAGE; g.fillRect(0, 0, pw, phh);
    if (seen > 0) { g.fillStyle = SEEN; g.fillRect(0, 0, pw, phh * seen); }
    if (opt.pointer && (d.cells || []).length) {
      // The few squares under the busiest button would wash the rest out, so the scale tops out
      // at what all but the busiest squares reach. Over many visits the faintest are left out.
      // On a narrow screen the squares are twice as wide, to stay readable.
      const cols = pw < 260 ? 20 : 40, side = pw / cols, rows = Math.max(1, Math.round(phh / side)), tall = phh / rows, cells = gather(d.cells, cols, rows, ((dw / 40) * phh) / dh / tall, opt.one);
      const top = scaleTop(cells.map((c) => c[2])), floor = opt.one ? 0 : top * 0.03, inset = side > 12 ? 2 : side > 6 ? 1 : 0.5;
      for (const [cx, cy, n] of cells) {
        if (n < floor) continue;
        g.fillStyle = HEAT[level(Math.min(n, top), top, 'root')];
        square(g, cx * side + inset / 2, cy * tall + inset / 2, side - inset, tall - inset);
      }
    }
    const spots = [];
    if (opt.clicks) {
      for (const c of [...clicks].sort((a, b) => b.n - a.n)) {
        const r = clamp(2.5 + Math.sqrt(c.n) * 0.9, 3.5, 9), x = c.fx * pw, y = c.fy * phh;
        dot(g, x, y, r, PAGE);
        spots.push({ x, y, r, c });
      }
    }
    const page = h('div', { class: 'ph__page', style: { width: pw + 'px', height: phh + 'px' } }, pc);
    // The lower edge of the first screen, and for one visit the line they never scrolled below. On a
    // narrow drawing the first one goes without its words, which would cover the squares; the key names it.
    const vh = +dims.vh || 0, first = Math.round((phh * vh) / dh);
    if (vh && vh < dh) page.append(h('div', { class: 'ph__line' + (first < 26 ? ' ph__line--low' : ''), style: { top: first + 'px' } }, pw >= 420 ? h('span', { text: `First screen ends, ${num(vh)} px` }) : null));
    if (opt.one && seen > 0 && seen < 1) page.append(h('div', { class: 'ph__line ph__line--end', style: { top: end + 'px' } }, h('span', { text: 'Did not scroll below here' })));
    // Numbered pins on what was clicked most, nudged apart where they would sit on each other.
    const placed = [];
    if (opt.clicks) {
      for (const p of pins) {
        let x = clamp(p.fx * pw + 12, 11, pw - 11), y = clamp(p.fy * phh - 12, 11, phh - 11);
        for (let k = 0; k < 12 && placed.some((q) => Math.abs(q.x - x) < 21 && Math.abs(q.y - y) < 21); k++) { x += 21; if (x > pw - 11) { x = clamp(p.fx * pw + 12, 11, pw - 11); y += 21; } }
        placed.push({ x, y });
        const words = `${p.i}. ${targetName(p.t)}: ${num(p.t.n)} ${tap ? (p.t.n === 1 ? 'tap' : 'taps') : (p.t.n === 1 ? 'click' : 'clicks')}`;
        const pin = h('button', { class: 'ph__pin', type: 'button', 'aria-label': words, data: { pin: p.i }, style: { left: x + 'px', top: y + 'px' }, text: p.i });
        const say = () => { const b = pin.getBoundingClientRect(); tip.show(b.left + b.width / 2, b.top, tip.body(targetName(p.t), [[null, num(p.t.n), tap ? (p.t.n === 1 ? 'tap' : 'taps') : (p.t.n === 1 ? 'click' : 'clicks')], ...(opt.one ? [] : [[null, num(p.t.visits), p.t.visits === 1 ? 'visit' : 'visits']])].concat(targetGoes(p.t) ? [[null, '', targetGoes(p.t)]] : []))); host.dispatchEvent(new CustomEvent('pin', { detail: p.i })); };
        pin.addEventListener('pointerenter', say); pin.addEventListener('focus', say);
        pin.addEventListener('pointerleave', () => { tip.hide(); host.dispatchEvent(new CustomEvent('pin', { detail: 0 })); });
        pin.addEventListener('blur', () => { tip.hide(); host.dispatchEvent(new CustomEvent('pin', { detail: 0 })); });
        page.append(pin);
      }
    }
    const probe = h('div', { class: 'ph__probe', hidden: true });
    page.append(probe);

    // How many views were still reading at each depth.
    let reachEl = null;
    if (reachW) {
      const sv = s('svg', { class: 'ph__reach', viewBox: `0 0 ${reachW} ${phh}`, width: reachW, height: phh, 'aria-hidden': 'true' });
      const x = (n) => 1 + (Math.min(views, n) / views) * (reachW - 34);
      // A stepped outline: each twentieth is as wide as the share of views that reached it.
      let edge = `M${x(reach[0] || 0)} 0`;
      const last = Math.round(seenTo(reach) * 20) - 1;
      for (let i = 0; i < 20; i++) edge += `V${opt.one && i === last ? end : ((i + 1) * phh) / 20}` + (i < 19 ? `H${x(reach[i + 1] || 0)}` : '');
      sv.append(s('path', { class: 'ph__area', d: `M1 0L${edge.slice(1)}H1Z` }), s('path', { class: 'ph__edge', d: edge }));
      sv.append(s('line', { class: 'base', x1: 0.5, x2: 0.5, y1: 0, y2: phh }));
      if (!opt.one) for (const q of phh > 520 ? [0.25, 0.5, 0.75, 1] : [0.5, 1]) {
        const i = clamp(Math.round(q * 20) - 1, 0, 19), n = reach[i] || 0;
        sv.append(s('text', { class: 'ph__share', x: Math.min(reachW - 2, x(n) + 6), y: clamp(q * phh - 5, 11, phh - 3), 'text-anchor': 'start' }, pct(n, views)));
      }
      reachEl = sv;
    }

    const heads = h('div', { class: 'ph__heads', 'aria-hidden': 'true' },
      h('span', { style: { width: ruler + timeW + 'px' }, text: 'Time' }),
      h('span', { style: { width: pw + gap + 'px', paddingLeft: gap + 'px' }, text: tap ? 'Taps on the page' : 'Pointer and clicks on the page' }),
      reachW ? h('span', { style: { paddingLeft: gap + 'px' }, text: opt.one ? 'Reached' : 'Still reading' }) : null);
    const row = h('div', { class: 'ph__row' + (shown < 1 ? ' is-cut' : ''), style: shown < 1 ? { height: Math.round(phh * shown) + 'px' } : null }, marks, tc, page, reachEl);
    fig.replaceChildren(heads, row, shown < 1 ? h('p', { class: 'fine ph__rest', text: `The other ${100 - Math.round(seen * 100)}% of the page was never on screen in ${d.one && +d.one.visits > 1 ? 'these visits' : 'this visit'}, so the drawing stops here.` }) : '');
    geo = { row, page, probe, pw, phh, spots, last: Math.min(19, Math.ceil(shown * 20 - 1e-9) - 1) };
    summary.textContent = `${num(d.nclicks || 0)} ${tap ? (+d.nclicks === 1 ? 'tap' : 'taps') : (+d.nclicks === 1 ? 'click' : 'clicks')} and ${dur(d.secs || 0)} on screen over ${num(d.views || 0)} ${d.views === 1 ? 'view' : 'views'} of this page.` + (seen ? ` The deepest anyone got is ${Math.round(seen * 100)}% of the way down.` : '');
  }

  // What is at a depth, and at a spot: the tooltip's words.
  function at(i, x, y, spot) {
    cur = clamp(i, 0, geo.last);
    const { page, probe, phh } = geo, box = page.getBoundingClientRect();
    probe.hidden = false; probe.style.top = (spot ? spot.y : y != null ? y : ((cur + 0.5) * phh) / 20) + 'px';
    const rows = [
      ['heat', dur(bands[cur] || 0), 'on screen, this part of the page'],
      [opt.one ? null : 'open', opt.one ? (reach[cur] > 0 ? 'Yes' : 'No') : `${num(reach[cur] || 0)} of ${num(views)}`, opt.one ? 'scrolled this far' : `views got this far (${pct(reach[cur] || 0, views)})`],
      [null, num(perBand[cur]), (tap ? (perBand[cur] === 1 ? 'tap' : 'taps') : (perBand[cur] === 1 ? 'click' : 'clicks')) + ' in this part'],
    ];
    let title = depthName(cur);
    if (spot) {
      const t = (d.targets || []).find((k) => k.s === spot.c.s);
      title = t ? targetName(t) : spot.c.f ? 'Inside the live demo' : 'The page itself';
      rows.unshift([null, num(spot.c.n), (tap ? (spot.c.n === 1 ? 'tap' : 'taps') : (spot.c.n === 1 ? 'click' : 'clicks')) + ' on this spot']);
    }
    tip.show(x != null ? box.left + x : box.left + box.width / 2, box.top + (spot ? spot.y : y != null ? y : ((cur + 0.5) * phh) / 20), tip.body(title, rows));
  }
  const off = () => { cur = -1; if (geo) geo.probe.hidden = true; tip.hide(); };
  fig.addEventListener('pointermove', (e) => {
    if (!geo || e.target.closest('.ph__pin')) return;
    const box = geo.page.getBoundingClientRect(), y = e.clientY - box.top, x = e.clientX - box.left;
    if (y < 0 || y > (geo.phh * (geo.last + 1)) / 20) { off(); return; }
    let best = null, bd = 14;
    if (x >= -6 && x <= geo.pw + 6) for (const sp of geo.spots) { const dd = Math.hypot(sp.x - x, sp.y - y) - sp.r; if (dd < bd) { bd = dd; best = sp; } }
    at(Math.floor((y / geo.phh) * 20), clamp(x, 0, geo.pw), y, best);
  });
  fig.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') off(); });
  fig.addEventListener('blur', off);
  fig.addEventListener('keydown', (e) => {
    if (e.target !== fig) return;
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (step) { e.preventDefault(); at(cur < 0 ? 0 : cur + step); const y = ((cur + 0.5) * geo.phh) / 20, box = geo.page.getBoundingClientRect(); if (box.top + y < 80 || box.top + y > innerHeight - 40) scrollBy({ top: box.top + y - innerHeight / 2 }); }
    else if (e.key === 'Home') { e.preventDefault(); at(0); }
    else if (e.key === 'End') { e.preventDefault(); at(19); }
    else if (e.key === 'Escape') off();
  });

  let lastW = 0;
  ro = new ResizeObserver(() => { const w = Math.floor(host.clientWidth); if (w && w !== lastW) { lastW = w; tip.hide(); draw(); } });
  ro.observe(host);
  lastW = Math.floor(host.clientWidth);
  draw();
  return {
    destroy() { ro.disconnect(); tip.hide(); },
    set(next) { Object.assign(opt, next); draw(); },
    /** Whether the page is long enough that its size on screen is a choice. */
    long: () => long,
    /** Lights one pin (and dims the rest), for the list beside the drawing. 0 clears. */
    mark(i) { for (const p of fig.querySelectorAll('.ph__pin')) p.classList.toggle('is-on', +p.dataset.pin === i); },
  };
}

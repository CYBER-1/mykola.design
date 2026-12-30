// Map: where visits came from, on a world drawn as dots. Circles are places (ink for visits that
// opened the site, gray for visits that stayed outside, a hollow orange ring for bots, a green
// dot for someone there now), and they merge and split as the map is zoomed. Picking one lists the
// visits from there, each with its address. A second mode paints the land itself by how many
// people came from around each dot. The land comes with the page (js/land.js); nothing is fetched
// from a map service.
import { h, s, num, dur, recent, clamp, put, reducedMotion } from './util.js';
import { nav } from './nav.js';
import { tip, asTable, rank } from './charts.js';
import { seg, toggle, visitLink, visitsLink, kindOf, outcome } from './parts.js';
import { HEAT, level, heatKey } from './heat.js';

const D2R = Math.PI / 180, NORTH = 84, SOUTH = -58, WW = 360, KMAX = 96;
// Miller's projection, measured in degrees of longitude: x runs 0 to 360, y runs 0 (north) to WH.
const my = (lat) => (1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * D2R))) / D2R;
const TOP = my(NORTH), WH = TOP - my(SOUTH);
const X = (lon) => (((lon + 180) % 360) + 360) % 360, Y = (lat) => TOP - my(clamp(lat, SOUTH, NORTH));
const LAND = 'rgba(255,255,255,.2)', LAND_DIM = 'rgba(255,255,255,.12)';
const radius = (n) => (n > 0 ? clamp(3.4 + 2.3 * Math.sqrt(n), 5, 30) : 0);

let landP = null;
/** The land, read once: each level's rows as stretches of dots. */
function land() {
  landP = landP || import('./land.js').then((m) => m.LEVELS.map((L) => ({ ...L, dy: (L.step * Math.sqrt(3)) / 2, spans: null, at: null })));
  return landP;
}
function open(L) {
  if (L.spans) return L;
  const bin = atob(L.runs), spans = [], at = new Uint32Array(L.rows + 1);
  let i = 0;
  const next = () => { let n = 0, sh = 0, b; do { b = bin.charCodeAt(i++); n |= (b & 127) << sh; sh += 7; } while (b & 128); return n; };
  for (let r = 0; r < L.rows; r++) {
    at[r] = spans.length;
    for (let c = 0; c < L.cols;) { c += next(); const n = next(); if (n) spans.push(c, c + n); c += n; }
  }
  at[L.rows] = spans.length;
  L.spans = Uint16Array.from(spans); L.at = at;
  return L;
}

function read(q) {
  const m = /^(-?\d{1,2}(?:\.\d{1,4})?),(-?\d{1,3}(?:\.\d{1,4})?)$/.exec(q.at || '');
  return { at: m ? [+m[1], +m[2]] : null, cc: !m && /^[A-Za-z]{2}$/.test(q.cc || '') ? q.cc.toUpperCase() : '', mode: q.mode === 'heat' ? 'heat' : 'dots', bots: q.bots !== '0' };
}
const address = (f) => nav.make('map', { at: f.at ? f.at.map((n) => (+n).toFixed(2)).join(',') : '', cc: f.at ? '' : f.cc, mode: f.mode === 'heat' ? 'heat' : '', bots: f.bots ? '' : '0' });
const icon = (d) => s('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true', focusable: 'false' }, s('path', { d }));
const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;

export function mapView(root, ctx) {
  let f = read(ctx.query()), gone = false, ctrl = null, listCtrl = null, turn = 0, first = true;
  let pts = [], countries = [], nogeo = 0, ver = 0;
  let levels = null, clusters = [], clusteredK = 1, clusteredVer = -1, sel = null, picked = null, heat = null;
  const view = { cx: WW / 2, cy: WH / 2, k: 1 };
  let W = 0, Hp = 0, kmin = 1, raf = 0, anim = 0, active = false, hintT = 0;
  const marksOf = new Map(), labelEls = [];
  const go = (patch, replace = false) => nav.go(address({ ...f, ...patch }), { replace });
  const wt = (p) => p.people + (f.bots ? p.bots : 0);

  // ---------- what is on the page ----------
  const modeSeg = seg('What the map shows', [['dots', 'Visitors'], ['heat', 'Heat']], f.mode, (v) => go({ mode: v }, true));
  const botsTog = toggle('Bots', f.bots, (v) => go({ bots: v }, true));
  const cv = h('canvas', { class: 'mapbox__land', 'aria-hidden': 'true' });
  const g = cv.getContext('2d');
  const marks = h('div', { class: 'mapbox__marks' });
  const hint = h('p', { class: 'mapbox__hint', hidden: true, 'aria-hidden': 'true', text: 'Click the map, then scroll to zoom' });
  const zin = h('button', { class: 'mapbox__b', type: 'button', 'aria-label': 'Zoom in', onclick: () => zoomBy(2) }, icon('M10 4.5v11M4.5 10h11'));
  const zout = h('button', { class: 'mapbox__b', type: 'button', 'aria-label': 'Zoom out', onclick: () => zoomBy(0.5) }, icon('M4.5 10h11'));
  const zall = h('button', { class: 'mapbox__b', type: 'button', 'aria-label': 'Show the whole world', onclick: () => whole() },
    icon('M10 2.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 0 0 0-15M2.5 10h15M10 2.5c2.7 2.3 2.7 12.7 0 15M10 2.5c-2.7 2.3-2.7 12.7 0 15'));
  const box = h('div', { class: 'mapbox', role: 'group', tabindex: '0', 'aria-label': 'Map of where visits came from. Arrow keys move it, plus and minus zoom, zero shows the whole world. The places follow as buttons.' },
    cv, marks, h('div', { class: 'mapbox__ctl' }, zin, zout, zall), hint);
  const legendEl = h('div', { class: 'mp__legend' });
  const noteEl = h('p', { class: 'fine mp__note' });
  const tableHost = h('div', {});
  const panel = h('div', { class: 'mp__panel' });
  const side = h('aside', { class: 'card2 mp__side', 'aria-label': 'Who came from the place you picked' }, panel);
  const mapCard = h('section', { class: 'card2 mp__card', 'aria-label': 'World map' }, legendEl, box, noteEl, tableHost);
  const el = h('div', { class: 'mp' }, h('div', { class: 'filters' }, modeSeg, botsTog), h('div', { class: 'mp__cols' }, mapCard, side));
  root.replaceChildren(el);
  put(panel, h('p', { class: 'wait', text: 'Reading the log…' }));

  // ---------- the view: where the map's middle is and how far in ----------
  const sx = (x) => W / 2 + (x - view.cx) * view.k, sy = (y) => Hp / 2 + (y - view.cy) * view.k;
  const kmax = () => Math.max(KMAX, kmin);
  const invalidate = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function fix() {
    view.k = clamp(view.k, kmin, kmax());
    const hw = W / 2 / view.k, hh = Hp / 2 / view.k;
    view.cx = hw * 2 >= WW ? WW / 2 : clamp(view.cx, hw, WW - hw);
    view.cy = hh * 2 >= WH ? WH / 2 : clamp(view.cy, hh, WH - hh);
    zin.disabled = view.k >= kmax() - 1e-6; zout.disabled = view.k <= kmin + 1e-6;
  }
  function size() {
    const w = box.clientWidth, hh = box.clientHeight;
    if (!w || !hh) return;
    const was = W, atHome = was && view.k <= kmin + 1e-6;
    W = w; Hp = hh;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(Hp * dpr);
    kmin = Math.max(W / WW, Hp / WH);
    if (!was || atHome) view.k = kmin;
    fix(); invalidate();
  }
  function zoomAt(px, py, z) {
    const k2 = clamp(view.k * z, kmin, kmax());
    const wx = view.cx + (px - W / 2) / view.k, wy = view.cy + (py - Hp / 2) / view.k;
    view.k = k2; view.cx = wx - (px - W / 2) / k2; view.cy = wy - (py - Hp / 2) / k2;
    fix(); invalidate();
  }
  function flyTo(t, ms = 340) {
    cancelAnimationFrame(anim);
    const a = { ...view }, b = { cx: t.cx ?? a.cx, cy: t.cy ?? a.cy, k: clamp(t.k ?? a.k, kmin, kmax()) };
    if (reducedMotion() || ms <= 0 || !W) { Object.assign(view, b); fix(); invalidate(); return; }
    const t0 = performance.now();
    const step = (at) => {
      const u = clamp((at - t0) / ms, 0, 1), e = 1 - (1 - u) ** 3;
      view.k = a.k * (b.k / a.k) ** e;
      // The middle moves so that the place it is heading for glides in a straight line on screen.
      const w = Math.abs(b.k - a.k) < 1e-9 ? e : (1 / a.k - 1 / view.k) / (1 / a.k - 1 / b.k);
      view.cx = a.cx + (b.cx - a.cx) * w; view.cy = a.cy + (b.cy - a.cy) * w;
      fix(); invalidate();
      if (u < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  const zoomBy = (z) => flyTo({ k: view.k * z }, 220);
  // Where the map starts: the whole world, or on a narrow screen the stretch of it that holds the
  // most visits, clear of the edge and of the buttons on the right.
  function home() {
    const w = W / kmin;
    if (!W || w >= WW - 1e-6 || !pts.length) return { cx: WW / 2 };
    const l = 30 / kmin, r = 60 / kmin;
    let best = null;
    for (const p of pts) {
      const end = p.x - l + w - r, inside = pts.filter((o) => o.x >= p.x - 1e-9 && o.x <= end), n = inside.reduce((a, o) => a + o.people + o.bots / 4, 0);
      if (!best || n > best.n) best = { n, cx: p.x - l + w / 2 - (end - Math.max(...inside.map((o) => o.x))) / 2 };
    }
    return { cx: best.cx };
  }
  const whole = () => flyTo({ cx: home().cx, cy: WH / 2, k: kmin });

  // ---------- the land ----------
  function heatFor(L, li) {
    if (heat && heat.li === li && heat.ver === ver) return heat;
    const cells = new Map(), own = [], R = 3.2;
    for (const p of pts) {
      if (!p.people) continue;
      const r = clamp(Math.floor(p.y / L.dy), 0, L.rows - 1);
      for (let rr = Math.max(0, r - 4); rr <= Math.min(L.rows - 1, r + 4); rr++) {
        const sh = rr % 2 ? 0.5 : 0, cy = (rr + 0.5) * L.dy, c = Math.floor(p.x / L.step - sh);
        for (let cc = Math.max(0, c - 4); cc <= Math.min(L.cols - 1, c + 4); cc++) {
          const d = Math.hypot((cc + 0.5 + sh) * L.step - p.x, cy - p.y) / L.step;
          if (d < R) { const i = rr * L.cols + cc; cells.set(i, (cells.get(i) || 0) + p.people * (1 - d / R) ** 2); }
        }
      }
      own.push(r * L.cols + clamp(Math.floor(p.x / L.step - (r % 2 ? 0.5 : 0)), 0, L.cols - 1));
    }
    let max = 0;
    for (const v of cells.values()) if (v > max) max = v;
    return (heat = { li, ver, cells, max, own });
  }
  function drawLand() {
    const dpr = cv.width / W;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, Hp);
    if (!levels) return;
    let li = levels.findIndex((L) => L.step * view.k <= 10);
    if (li < 0) li = levels.length - 1;
    const L = open(levels[li]), pitch = L.step * view.k, r = clamp(pitch * 0.25, 1.1, 2.7), k = view.k;
    const r0 = Math.max(0, Math.floor((view.cy - Hp / 2 / k) / L.dy) - 1), r1 = Math.min(L.rows - 1, Math.ceil((view.cy + Hp / 2 / k) / L.dy));
    const c0 = Math.floor((view.cx - W / 2 / k) / L.step) - 1, c1 = Math.ceil((view.cx + W / 2 / k) / L.step) + 1;
    const hot = f.mode === 'heat' ? heatFor(L, li) : null;
    const paths = hot ? [[], [], [], [], [], []] : [[]];
    for (let row = r0; row <= r1; row++) {
      const y = sy((row + 0.5) * L.dy), sh = row % 2 ? 0.5 : 0;
      for (let i = L.at[row]; i < L.at[row + 1]; i += 2) {
        const a = Math.max(L.spans[i], c0), b = Math.min(L.spans[i + 1], c1);
        for (let c = a; c < b; c++) {
          const x = sx((c + 0.5 + sh) * L.step);
          if (hot) { const v = hot.cells.get(row * L.cols + c); paths[v ? level(v, hot.max, 'root') + 1 : 0].push(x, y); } else paths[0].push(x, y);
        }
      }
    }
    // A place that has visitors is lit even where the land is too small to have a dot of its own.
    if (hot) for (const i of hot.own) {
      const row = Math.floor(i / L.cols), c = i % L.cols, v = hot.cells.get(i);
      if (row >= r0 && row <= r1 && c >= c0 && c <= c1 && v) paths[level(v, hot.max, 'root') + 1].push(sx((c + 0.5 + (row % 2 ? 0.5 : 0)) * L.step), sy((row + 0.5) * L.dy));
    }
    paths.forEach((list, n) => {
      if (!list.length) return;
      g.fillStyle = hot ? (n ? HEAT[n - 1] : LAND_DIM) : LAND;
      g.beginPath();
      const rr = hot && n ? r * 1.15 : r;
      if (rr < 1.5) for (let i = 0; i < list.length; i += 2) g.rect(list[i] - rr, list[i + 1] - rr, rr * 2, rr * 2);
      else for (let i = 0; i < list.length; i += 2) { g.moveTo(list[i] + rr, list[i + 1]); g.arc(list[i], list[i + 1], rr, 0, 6.2832); }
      g.fill();
    });
  }

  // ---------- places: merged where they would sit on each other ----------
  function cluster() {
    const R = 30 / view.k, grid = new Map(), cell = (v) => Math.floor(v / R), out = [];
    const list = pts.filter((p) => wt(p) > 0).sort((a, b) => wt(b) - wt(a));
    for (const p of list) { p.cl = null; const key = cell(p.x) + ':' + cell(p.y); let l = grid.get(key); if (!l) grid.set(key, (l = [])); l.push(p); }
    for (const p of list) {
      if (p.cl) continue;
      const c = { seed: p, x: p.x, y: p.y, pts: [], people: 0, opened: 0, bots: 0, live: 0 };
      const gx = cell(p.x), gy = cell(p.y);
      for (let i = gx - 1; i <= gx + 1; i++) for (let j = gy - 1; j <= gy + 1; j++) for (const q of grid.get(i + ':' + j) || []) {
        if (q.cl || Math.hypot(q.x - p.x, q.y - p.y) > R) continue;
        q.cl = c; c.pts.push(q); c.people += q.people; c.opened += q.opened; c.bots += f.bots ? q.bots : 0; c.live += q.live;
      }
      // It sits in the middle of its visits, and is named after its busiest place.
      let n = 0, x = 0, y = 0;
      for (const q of c.pts) { const w = wt(q); n += w; x += w * q.x; y += w * q.y; }
      c.x = x / n; c.y = y / n; c.name = namesOf(c.pts)[0].name;
      out.push(c);
    }
    return out;
  }
  const nameOf = (p) => p.city || p.region || p.country || p.cc || 'Place not known';
  /** The places in a list of points, one per name, the one most people came from first. */
  function namesOf(list) {
    const m = new Map();
    for (const p of list) {
      const k = nameOf(p), o = m.get(k) || { name: k, p, people: 0, opened: 0, bots: 0 };
      if (wt(p) > wt(o.p)) o.p = p;
      o.people += p.people; o.opened += p.opened; o.bots += f.bots ? p.bots : 0;
      m.set(k, o);
    }
    return [...m.values()].sort((a, b) => b.people - a.people || b.bots - a.bots);
  }
  function titleOf(list) {
    const names = namesOf(list), more = names.length - 1;
    return more > 0 ? `${names[0].name} and ${plural(more, 'more place', 'more places')}` : names[0].name;
  }
  function subOf(list) {
    const lands = [...new Set(list.map((p) => p.country || p.cc).filter(Boolean))], names = namesOf(list), top = names[0].p;
    if (names.length === 1) return [top.city ? top.region : null, top.country || top.cc].filter((x, i, a) => x && a.indexOf(x) === i && x !== names[0].name).join(', ');
    return lands.length === 1 ? lands[0] : lands.length ? plural(lands.length, 'country', 'countries') : '';
  }
  /** Rows for a ranked list of places or countries: people first, then the ones only bots came from. */
  const rowsOf = (list, href) => list.filter((o) => o.people + o.bots > 0).sort((a, b) => b.people - a.people || b.bots - a.bots).map((o) => (o.people
    ? { label: o.name, n: o.people, o: o.opened, sub: o.bots ? `+ ${plural(o.bots, 'bot', 'bots')}` : '', href: href(o) }
    : { label: o.name, n: o.bots, bot: true, note: o.bots === 1 ? 'bot' : 'bots', unit: ['visit by a bot or tool', 'visits by bots and tools'], href: href(o) }));
  const sayOf = (o, title) => `${title}: ${plural(o.people, 'visit by a person', 'visits by people')}, ${num(o.opened)} opened the site` + (o.bots ? `, ${plural(o.bots, 'by a bot or tool', 'by bots and tools')}` : '') + (o.live ? `, ${num(o.live)} on the site now` : '') + '. Show who came from here.';
  const tipOf = (o, title) => tip.body(title, [['open', num(o.opened), 'opened the site'], ['out', num(o.people - o.opened), 'stayed outside'],
    ...(o.bots ? [['bot', num(o.bots), o.bots === 1 ? 'bot or tool' : 'bots and tools']] : []), ...(o.live ? [['live', num(o.live), 'on the site now']] : [])]);
  const isSel = (c) => !!sel && (sel.kind === 'country' ? c.pts.some((p) => p.cc === sel.cc) : !!sel.seed && c.pts.includes(sel.seed));

  function mark(c) {
    const rp = radius(c.people), rt = radius(c.people + c.bots);
    const rb = c.bots ? (c.people ? Math.max(rt, rp + 3.5) : rt) : 0;
    const ro = c.opened ? (c.opened >= c.people ? rp : Math.max(2.2, rp * Math.sqrt(c.opened / c.people))) : 0;
    const R = Math.max(rp, rb), half = Math.max(14, Math.ceil(R + 7)), S = half * 2;
    const svg = s('svg', { viewBox: `${-half} ${-half} ${S} ${S}`, width: S, height: S, 'aria-hidden': 'true', focusable: 'false' });
    svg.append(s('circle', { class: 'mk__sel', r: R + 4 }));
    if (rb) svg.append(s('circle', { class: 'mk__bot', r: rb }));
    if (rp && ro < rp) svg.append(s('circle', { class: 'mk__out', r: rp }));
    if (ro) svg.append(s('circle', { class: 'mk__open', r: ro }));
    if (c.live) svg.append(s('circle', { class: 'mk__live', cx: (R * 0.7071).toFixed(1), cy: (-R * 0.7071).toFixed(1), r: 4.5 }));
    const title = titleOf(c.pts);
    const b = h('button', { class: 'mk' + (isSel(c) ? ' is-on' : ''), type: 'button', 'aria-label': sayOf(c, title) }, svg);
    b.style.width = b.style.height = S + 'px';
    b.half = half; b.r = R;
    const say = () => { const q = b.getBoundingClientRect(); tip.show(q.left + q.width / 2, q.top + half - R, tipOf(c, title)); };
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !fingers.size) say(); });
    b.addEventListener('pointerleave', () => tip.hide());
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) say(); });
    b.addEventListener('blur', () => tip.hide());
    b.addEventListener('click', () => pick(c));
    return b;
  }
  function recluster() {
    const had = document.activeElement && document.activeElement.classList.contains('mk') ? [...marksOf].find(([, m]) => m === document.activeElement) : null;
    clusters = cluster(); clusteredK = view.k; clusteredVer = ver;
    for (const m of marksOf.values()) m.remove();
    marksOf.clear();
    return had ? had[0].seed : null;
  }
  function placeMarks(refocus) {
    const pad = 44;
    for (const c of clusters) {
      const x = sx(c.x), y = sy(c.y), inView = x > -pad && x < W + pad && y > -pad && y < Hp + pad;
      let m = marksOf.get(c);
      if (!inView) { if (m) { m.remove(); marksOf.delete(c); } continue; }
      if (!m) { m = mark(c); marksOf.set(c, m); marks.append(m); }
      m.style.transform = `translate(${(x - m.half).toFixed(1)}px,${(y - m.half).toFixed(1)}px)`;
    }
    if (refocus) { const c = clusters.find((k) => k.pts.includes(refocus)), m = c && marksOf.get(c); (m || box).focus({ preventScroll: true }); }
    // The names of the biggest places, where there is room for them.
    const taken = [...marksOf].map(([c, m]) => ({ c, x0: sx(c.x) - m.r - 2, x1: sx(c.x) + m.r + 2, y0: sy(c.y) - m.r - 2, y1: sy(c.y) + m.r + 2 }));
    const want = f.mode === 'dots' ? taken.filter((t) => t.x0 > 0 && t.x1 < W && t.y0 > 0 && t.y1 < Hp).sort((a, b) => b.c.people + b.c.bots - (a.c.people + a.c.bots)).slice(0, 8) : [];
    let n = 0;
    for (const t of want) {
      // Beside the circle on the right, else on the left, under it, or over it.
      const text = t.c.name, w = text.length * 6.6 + 10, mx = (t.x0 + t.x1) / 2, my = (t.y0 + t.y1) / 2;
      const q = [[t.x1 + 3, my - 9], [t.x0 - 3 - w, my - 9], [mx - w / 2, t.y1 + 2], [mx - w / 2, t.y0 - 20]].map(([x0, y0]) => ({ x0, x1: x0 + w, y0, y1: y0 + 18 }))
        .find((r) => r.x0 > 4 && r.x1 < W - 52 && r.y0 > 4 && r.y1 < Hp - 4 && !taken.some((o) => o.c !== t.c && r.x0 < o.x1 && r.x1 > o.x0 && r.y0 < o.y1 && r.y1 > o.y0));
      if (!q) continue;
      const x = q.x0, y = q.y0 + 9;
      taken.push({ c: null, ...q });
      let lab = labelEls[n];
      if (!lab) { lab = labelEls[n] = h('span', { class: 'mapbox__label', 'aria-hidden': 'true' }); marks.append(lab); }
      if (lab.textContent !== text) lab.textContent = text;
      lab.hidden = false;
      lab.style.transform = `translate(${x.toFixed(1)}px,${(y - 9).toFixed(1)}px)`;
      n++;
    }
    for (let i = n; i < labelEls.length; i++) labelEls[i].hidden = true;
  }
  function frame() {
    raf = 0;
    if (gone || !W) return;
    drawLand();
    let refocus = null;
    if (clusteredVer !== ver || Math.abs(Math.log2(view.k / clusteredK)) > 0.14) refocus = recluster();
    placeMarks(refocus);
  }

  // ---------- picking a place ----------
  const sumOf = (list) => list.reduce((o, p) => { o.people += p.people; o.opened += p.opened; o.bots += f.bots ? p.bots : 0; o.live += p.live; return o; }, { people: 0, opened: 0, bots: 0, live: 0 });
  const nearest = (lat, lon, far = 0.6) => { let best = null, bd = far; for (const p of pts) { if (!wt(p)) continue; const d = Math.hypot(p.la - lat, (p.lo - lon) * Math.cos(lat * D2R)); if (d < bd) { bd = d; best = p; } } return best; };
  const boxOf = (list) => list.reduce((b, p) => [Math.min(b[0], p.lo), Math.min(b[1], p.la), Math.max(b[2], p.lo), Math.max(b[3], p.la)], [180, 90, -180, -90]);
  function pick(c) {
    picked = c;
    const to = address({ ...f, at: [c.seed.la, c.seed.lo], cc: '' });
    // The same busiest place can stand for a bigger or smaller circle after a zoom: then the address does not change, but the pick does.
    if (to === nav.get()) applySel(false); else nav.go(to, { replace: true });
  }

  /** Works out what is picked from the address, and moves the map there when the pick came from outside it. */
  function applySel(fly) {
    const before = sel;
    sel = null;
    const none = { pts: [], seed: null, people: 0, opened: 0, bots: 0, live: 0 };
    if (f.at) {
      const seed = nearest(f.at[0], f.at[1]);
      if (seed) {
        let list = picked && picked.seed === seed ? picked.pts : null, k = view.k;
        if (!list) {
          // Far enough in that the place stands apart from its neighbors, where the map can go that far.
          let near = Infinity;
          for (const p of pts) if (wt(p) > 0 && nameOf(p) !== nameOf(seed)) near = Math.min(near, Math.hypot(p.x - seed.x, p.y - seed.y));
          k = Math.max(view.k, clamp(40 / near, Math.min(24, kmax()), kmax()));
          // The pick is that one place, even where its circle on the map holds its neighbors too.
          const R = 30 / Math.min(k, 24);
          list = [seed, ...pts.filter((p) => p !== seed && wt(p) > 0 && nameOf(p) === nameOf(seed) && Math.hypot(p.x - seed.x, p.y - seed.y) <= R).sort((a, b) => wt(b) - wt(a))];
        }
        const b = boxOf(list);
        sel = { kind: 'area', key: 'at:' + seed.la + ',' + seed.lo + ':' + list.length, seed, pts: list, title: titleOf(list), sub: subOf(list), ...sumOf(list), box: [b[0] - 0.005, b[1] - 0.005, b[2] + 0.005, b[3] + 0.005].map((n) => +n.toFixed(3)) };
        if (!picked || picked.seed !== seed) { if (fly) flyTo({ cx: seed.x, cy: seed.y, k }); else { view.cx = seed.x; view.cy = seed.y; view.k = k; fix(); } }
      } else {
        sel = { ...none, kind: 'none', key: 'none:' + f.at.join(','), title: 'No visits from here', sub: 'Nothing came from this place in the chosen period.' };
        const t = { cx: X(f.at[1]), cy: Y(f.at[0]), k: Math.max(view.k, Math.min(12, kmax())) };
        if (fly) flyTo(t); else { Object.assign(view, t); fix(); }
      }
    } else if (f.cc) {
      const list = pts.filter((p) => p.cc === f.cc && wt(p) > 0).sort((a, b) => wt(b) - wt(a)), own = countries.find((c) => c.cc === f.cc);
      if (list.length) {
        const b = boxOf(list), x0 = X(b[0]), x1 = X(b[2]), y0 = Y(b[3]), y1 = Y(b[1]);
        const k = clamp(Math.min(W / Math.max(4, (x1 - x0) * 1.5), Hp / Math.max(4, (y1 - y0) * 1.6)), kmin, Math.min(40, kmax()));
        sel = { kind: 'country', key: 'cc:' + f.cc + ':' + list.length, seed: null, pts: list, title: (own && own.name) || list[0].country || f.cc, sub: plural(namesOf(list).length, 'place', 'places'), ...sumOf(list), cc: f.cc };
        const t = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, k };
        if (fly) flyTo(t); else { Object.assign(view, t); fix(); }
      } else sel = { ...none, kind: 'none', key: 'none:' + f.cc, title: (own && own.name) || f.cc, sub: 'Nothing came from this country in the chosen period.' };
    }
    picked = null;
    for (const [c, m] of marksOf) m.classList.toggle('is-on', isSel(c));
    if (!sel) paintIdle();
    else paintSel(!!before && before.key === sel.key);
  }

  const counts = (o) => h('ul', { class: 'mp__counts' },
    h('li', {}, h('i', { class: 'key key--open', 'aria-hidden': 'true' }), h('b', { text: num(o.opened) }), ' opened the site'),
    h('li', {}, h('i', { class: 'key key--out', 'aria-hidden': 'true' }), h('b', { text: num(o.people - o.opened) }), ' stayed outside'),
    o.bots ? h('li', {}, h('i', { class: 'key key--bot', 'aria-hidden': 'true' }), h('b', { text: num(o.bots) }), o.bots === 1 ? ' bot or tool' : ' bots and tools') : null,
    o.live ? h('li', {}, h('i', { class: 'key key--live', 'aria-hidden': 'true' }), h('b', { text: num(o.live) }), ' on the site now') : null);

  // Nothing picked: the totals and the countries.
  function paintIdle() {
    if (listCtrl) listCtrl.abort();
    const all = sumOf(pts), places = pts.filter((p) => wt(p) > 0).length;
    const rows = rowsOf(countries.map((c) => ({ name: c.name || c.cc, cc: c.cc, people: +c.people || 0, opened: +c.opened || 0, bots: f.bots ? +c.bots || 0 : 0 })), (o) => nav.href(address({ ...f, at: null, cc: o.cc }))).slice(0, 40);
    put(panel,
      h('div', {}, h('h2', { class: 'mp__pt', text: 'Where visits came from' }), places ? h('p', { class: 'mp__ps', text: `${plural(places, 'place', 'places')} in ${plural(rows.length, 'country', 'countries')}` }) : null),
      places ? counts(all) : null,
      places ? h('p', { class: 'fine', text: 'Pick a spot on the map, or a country here, to see who came from there and from which address.' }) : null,
      rows.length ? h('div', {}, h('h3', { class: 'mp__sub', text: 'Countries, by visits from people' }), rank(rows, { empty: 'No country is known yet.' })) : ctx.empty('No visits with a known place in this period.'));
  }

  // A place or a country is picked: who came from there.
  function paintSel(keepList = false) {
    const old = keepList ? panel.querySelector('.mp__list') : null;
    const listBox = old || h('div', { class: 'mp__list' }, h('p', { class: 'wait mp__wait', text: 'Reading the visits…' }));
    const canZoom = sel.kind === 'area' && sel.pts.length > 1 && view.k < kmax() - 0.01;
    const link = sel.kind === 'country' ? { cc: sel.cc } : sel.box ? { box: sel.box.map((n) => n.toFixed(3)).join(',') } : null;
    const names = sel.pts.length ? namesOf(sel.pts) : [];
    put(panel,
      h('div', { class: 'mp__ph' }, h('div', {}, h('h2', { class: 'mp__pt', text: sel.title }), sel.sub ? h('p', { class: 'mp__ps', text: sel.sub }) : null),
        h('button', { class: 'icon', type: 'button', 'aria-label': 'Close this place and show the countries', onclick: () => go({ at: null, cc: '' }, true) }, icon('M5 5l10 10M15 5L5 15'))),
      sel.pts.length ? counts(sel) : null,
      names.length > 1 ? h('div', {}, h('h3', { class: 'mp__sub', text: sel.kind === 'country' ? 'Places' : 'Places in this circle' }),
        rank(rowsOf(names, (o) => nav.href(address({ ...f, at: [o.p.la, o.p.lo], cc: '' }))).slice(0, 10), {})) : null,
      sel.pts.length ? h('div', {}, h('h3', { class: 'mp__sub', text: 'Latest visits from here' }), listBox) : null,
      h('div', { class: 'mp__go' },
        link && sel.pts.length ? h('a', { class: 'btn btn--small', href: visitsLink({ ...link, scope: f.bots ? 'all' : '' }), text: 'See them all in Visits' }) : null,
        canZoom ? h('button', { class: 'btn btn--small', type: 'button', text: 'Zoom in here', onclick: () => { const b = boxOf(sel.pts), x0 = X(b[0]), x1 = X(b[2]), y0 = Y(b[3]), y1 = Y(b[1]); flyTo({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, k: clamp(Math.min(W / Math.max(0.5, (x1 - x0) * 1.8), Hp / Math.max(0.5, (y1 - y0) * 1.8)), view.k * 1.6, kmax()) }); } }) : null));
    if (!old && sel.pts.length) visitsOf(listBox);
    // On a phone the list is under the map: bring it into view.
    if (!keepList && !first && panel.getBoundingClientRect().top > innerHeight - 140) panel.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }
  async function visitsOf(host) {
    if (listCtrl) listCtrl.abort();
    listCtrl = new AbortController();
    const key = sel.key, many = namesOf(sel.pts).length > 1;
    try {
      const a = sel.kind === 'country' ? { cc: sel.cc } : { box: sel.box };
      const j = await ctx.desk('list', ctx.args({ ...a, scope: f.bots ? 'all' : 'people', sort: 'last', limit: 8 }), { signal: listCtrl.signal });
      if (gone || !sel || sel.key !== key || !host.isConnected) return;
      const rows = j.rows || [], at = Date.parse(j.now) || Date.now();
      if (!rows.length) { put(host, h('p', { class: 'none', text: 'No visits to list.' })); return; }
      put(host, h('ol', { class: 'feed' }, rows.map((r) => h('li', {}, h('a', { class: 'feed__a', href: visitLink(r.sid) },
        h('span', { class: 'feed__top' }, h('i', { class: 'key key--' + kindOf(r), 'aria-hidden': 'true' }), h('span', { class: 'feed__w', text: outcome(r) }), h('span', { class: 'feed__when', text: recent(r.first, at) })),
        h('span', { class: 'feed__sub' }, h('span', { class: 'mono', text: r.ip || 'No address' }), r.org ? ` · ${r.org}` : '', many && r.city ? ` · ${r.city}` : '', ` · ${dur(r.secs)}`))))),
      (j.total || 0) > rows.length ? h('p', { class: 'fine mp__more', text: `The latest ${num(rows.length)} of ${num(j.total)}.` }) : null);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (e && e.why === 'auth') { ctx.fail(e, host); return; }
      if (host.isConnected) put(host, h('p', { class: 'none', text: 'Could not read the visits from here.' }));
    }
  }

  // ---------- hands on the map ----------
  const fingers = new Map();
  let moved = false, dragged = false, lastTap = 0, lastXY = [0, 0];
  const local = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function nearCluster(px, py, far) {
    let best = null, bd = far;
    for (const c of clusters) { const d = Math.hypot(sx(c.x) - px, sy(c.y) - py); if (d < bd) { bd = d; best = c; } }
    return best;
  }
  function zoomTo(px, py, z) {
    const k2 = clamp(view.k * z, kmin, kmax()), wx = view.cx + (px - W / 2) / view.k, wy = view.cy + (py - Hp / 2) / view.k;
    flyTo({ cx: wx - (px - W / 2) / k2, cy: wy - (py - Hp / 2) / k2, k: k2 }, 240);
  }
  box.addEventListener('pointerdown', (e) => {
    if ((e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('.mapbox__ctl')) return;
    active = true;
    fingers.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY });
    if (fingers.size === 1) moved = false;
    cancelAnimationFrame(anim);
  });
  box.addEventListener('pointermove', (e) => {
    const p = fingers.get(e.pointerId);
    if (!p) {
      if (f.mode === 'heat' && e.pointerType === 'mouse' && !e.target.closest('.mapbox__ctl')) {
        const [px, py] = local(e), c = nearCluster(px, py, 22);
        if (c) tip.show(e.clientX, e.clientY - 6, tipOf(c, titleOf(c.pts))); else tip.hide();
      }
      return;
    }
    if (!moved && fingers.size === 1 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 5) return;
    if (!moved) { moved = true; box.classList.add('is-drag'); tip.hide(); }
    try { if (!box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ }
    if (fingers.size === 1) {
      view.cx -= (e.clientX - p.x) / view.k; view.cy -= (e.clientY - p.y) / view.k;
      p.x = e.clientX; p.y = e.clientY;
      fix(); invalidate();
    } else if (fingers.size === 2) {
      const [a, b] = [...fingers.values()];
      const d0 = Math.hypot(a.x - b.x, a.y - b.y), mx0 = (a.x + b.x) / 2, my0 = (a.y + b.y) / 2;
      p.x = e.clientX; p.y = e.clientY;
      const d1 = Math.hypot(a.x - b.x, a.y - b.y), mx1 = (a.x + b.x) / 2, my1 = (a.y + b.y) / 2;
      view.cx -= (mx1 - mx0) / view.k; view.cy -= (my1 - my0) / view.k;
      const r = box.getBoundingClientRect();
      zoomAt(mx1 - r.left, my1 - r.top, d1 / Math.max(1, d0));
    }
  });
  const lift = (e) => {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    box.classList.remove('is-drag');
    if (moved) { dragged = true; setTimeout(() => { dragged = false; }, 0); return; }
    if (e.type !== 'pointerup' || e.target.closest('.mk, .mapbox__ctl')) return;
    const [px, py] = local(e), t = performance.now();
    if (e.pointerType !== 'mouse' && t - lastTap < 320 && Math.hypot(px - lastXY[0], py - lastXY[1]) < 32) { lastTap = 0; zoomTo(px, py, 2); return; }
    lastTap = t; lastXY = [px, py];
    if (f.mode === 'heat') { const c = nearCluster(px, py, 26); if (c) pick(c); }
  };
  box.addEventListener('pointerup', lift);
  box.addEventListener('pointercancel', lift);
  // A drag that began on a circle must not count as picking it.
  box.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); } }, true);
  box.addEventListener('dblclick', (e) => { if (e.target.closest('.mk, .mapbox__ctl')) return; const [px, py] = local(e); zoomTo(px, py, 2); });
  box.addEventListener('wheel', (e) => {
    if (!(e.ctrlKey || active)) {
      if (Math.abs(e.deltaY) > 2) { hint.hidden = false; clearTimeout(hintT); hintT = setTimeout(() => { hint.hidden = true; }, 1600); }
      return;
    }
    e.preventDefault();
    hint.hidden = true;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? Hp : 1, d = clamp(e.deltaY * unit, -260, 260), [px, py] = local(e);
    cancelAnimationFrame(anim);
    tip.hide();
    zoomAt(px, py, Math.exp(-d * (e.ctrlKey ? 0.011 : 0.0024)));
  }, { passive: false });
  box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !fingers.size) { active = false; if (f.mode === 'heat') tip.hide(); } });
  box.addEventListener('focusin', () => { active = true; });
  box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget)) active = false; });
  box.addEventListener('keydown', (e) => {
    if (e.target.closest('.mapbox__ctl') || e.metaKey || e.ctrlKey || e.altKey) return;
    const step = 96 / view.k, to = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (to) { e.preventDefault(); flyTo({ cx: view.cx + to[0], cy: view.cy + to[1] }, 140); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomBy(1.7); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomBy(1 / 1.7); }
    else if (e.key === '0') { e.preventDefault(); whole(); }
  });
  const ro = new ResizeObserver(size);
  ro.observe(box);

  // ---------- the data ----------
  function paintFrame() {
    box.classList.toggle('mapbox--heat', f.mode === 'heat');
    botsTog.hidden = f.mode === 'heat';
    const key = (k, words) => h('li', {}, h('i', { class: 'key key--' + k, 'aria-hidden': 'true' }), words);
    put(legendEl, f.mode === 'heat'
      ? h('ul', { class: 'legend' }, h('li', {}, heatKey('Fewer visits', 'More')), h('li', { class: 'dim', text: 'Visits by people around each dot. Bots are left out.' }))
      : h('ul', { class: 'legend' }, key('open', 'Opened the site'), key('out', 'Stayed outside'), f.bots ? key('bot', 'Bots and tools') : null, key('live', 'On the site now'), h('li', { class: 'dim', text: 'A bigger circle is more visits' })));
    const shown = pts.filter((p) => wt(p) > 0);
    noteEl.textContent = (nogeo ? `${plural(nogeo, 'visit', 'visits')} had no known place and ${nogeo === 1 ? 'is' : 'are'} not on the map. ` : '') + 'Drag to move. Pinch, scroll or use the buttons to zoom.';
    put(tableHost, shown.length ? asTable('Visits by place', ['Place', 'People', 'Opened the site', 'Bots and tools'],
      shown.slice().sort((a, b) => wt(b) - wt(a)).slice(0, 300).map((p) => [[nameOf(p), p.city ? p.country || p.cc : ''].filter(Boolean).join(', '), num(p.people), num(p.opened), num(p.bots)])) : null);
  }
  function paint(j) {
    pts = (j.points || []).map(([la, lo, city, region, cc, country, people, opened, bots, live, last]) => ({ la: +la, lo: +lo, x: X(+lo), y: Y(+la), city, region, cc, country, people: +people || 0, opened: +opened || 0, bots: +bots || 0, live: +live || 0, last }))
      .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
    countries = j.countries || []; nogeo = +j.nogeo || 0;
    ver++;
    paintFrame();
    if (first && !f.at && !f.cc) { view.k = kmin; view.cx = home().cx; view.cy = WH / 2; fix(); }
    applySel(!first);
    first = false;
    invalidate();
  }
  async function load() {
    if (ctrl) ctrl.abort();
    ctrl = new AbortController();
    const mine = ++turn;
    el.classList.add('is-stale');
    try {
      const [j, lv] = await Promise.all([ctx.desk('map', ctx.args(), { signal: ctrl.signal }), land().catch(() => null)]);
      if (gone || mine !== turn) return;
      if (lv && !levels) levels = lv;
      if (!W) size();
      paint(j);
      ctx.note(j);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (!gone && mine === turn) ctx.fail(e, panel);
    } finally { if (mine === turn) el.classList.remove('is-stale'); }
  }
  // The address changed while the map is open: another place picked, or another way of showing it.
  function route() {
    const before = f;
    f = read(ctx.query());
    modeSeg.set(f.mode); botsTog.set(f.bots);
    if (before.mode !== f.mode || before.bots !== f.bots) { ver++; heat = null; paintFrame(); }
    const same = String(before.at) === String(f.at) && before.cc === f.cc;
    if (!same || before.bots !== f.bots) applySel(!same);
    invalidate();
  }

  size();
  load();
  return {
    load, route,
    /** Someone came or left: the green dots follow. */
    live(j) {
      if (!pts.length || document.hidden) return;
      const on = new Map();
      for (const v of j.on || []) if (v.lat != null && v.lon != null) { const k = (+v.lat).toFixed(2) + ',' + (+v.lon).toFixed(2); on.set(k, (on.get(k) || 0) + 1); }
      let changed = false;
      for (const p of pts) { const n = on.get(p.la.toFixed(2) + ',' + p.lo.toFixed(2)) || 0; if (n !== p.live) { p.live = n; changed = true; } }
      if (changed) { ver++; invalidate(); }
    },
    destroy() { gone = true; if (ctrl) ctrl.abort(); if (listCtrl) listCtrl.abort(); ro.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(anim); clearTimeout(hintT); tip.hide(); },
  };
}

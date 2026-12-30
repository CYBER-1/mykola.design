// Hotspots: one page of the site at a time, drawn whole or to scale, with where the pointer went, what was
// clicked, how long each part was on screen and how far down people got. Opened for one visit
// (or one browser) the same drawing is the heat map of that visitor.
import { h, num, dur, pct, recent, pageName, put, reducedMotion } from './util.js';
import { nav } from './nav.js';
import { card, seg, toggle, tile, stick, where, devName, visitLink, visitsLink, kindOf, outcome } from './parts.js';
import { pageHeat, heatKey, targetName, targetGoes, seenOf } from './heat.js';

const SID = /^[A-Za-z0-9_-]{6,40}$/, VID = /^[A-Za-z0-9_-]{8,40}$/;
const DEVS = ['computer', 'phone', 'tablet'];

function read(q) {
  const visit = SID.test(q.visit || '') ? q.visit : '';
  return {
    visit, browser: !visit && VID.test(q.browser || '') ? q.browser : '',
    page: String(q.page || '').slice(0, 200),
    dev: DEVS.includes(q.dev) ? q.dev : '',
    clicks: q.clicks !== '0', pointer: q.pointer !== '0', scale: q.size === 'scale',
  };
}
const address = (f) => nav.make('hotspots', { visit: f.visit, browser: f.browser, page: f.page, dev: f.dev, clicks: f.clicks ? '' : '0', pointer: f.pointer ? '' : '0', size: f.scale ? 'scale' : '' });
const cap = (t) => String(t).replace(/^./, (c) => c.toUpperCase());
const short = (t, n = 44) => { t = String(t); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };

// A list of named amounts, each with a thin bar: [{label, value, w (0 to 100), note}]
function bars(rows) {
  return h('ol', { class: 'rank' }, rows.map((r) => h('li', {}, h('div', { class: 'rank__row' },
    h('span', { class: 'rank__top' }, h('span', { class: 'rank__name', text: r.label }),
      h('span', { class: 'rank__n' }, h('b', { text: r.value }), r.note ? h('span', { class: 'rank__note', text: ' · ' + r.note }) : null)),
    h('span', { class: 'rank__bar', 'aria-hidden': 'true', style: { '--w': r.w + '%' } }, h('i', { class: 'rank__open rank__open--all' }))))));
}

export function hotspots(root, ctx) {
  let f = read(ctx.query()), loaded = null, gone = false, ctrl = null, heat = null, turn = 0, loose = [], settle = () => {};
  const wide = matchMedia('(min-width: 1081px)'), onWide = () => settle();
  wide.addEventListener('change', onWide);
  const go = (patch, quiet = false) => nav.go(address({ ...f, ...patch }), { replace: quiet });
  const who = h('section', { class: 'card2 hs__one', hidden: true, 'aria-label': 'Whose heat map this is' });
  const pagePick = h('select', { class: 'pick', 'aria-label': 'Page', onchange: (e) => go({ page: e.target.value, dev: '' }) });
  const devHost = h('div', { class: 'hs__dev' });
  const clicksTog = toggle('Clicks', f.clicks, (v) => go({ clicks: v }, true));
  const pointerTog = toggle('Pointer', f.pointer, (v) => go({ pointer: v }, true));
  const sizeSeg = seg('Size of the drawing', [['', 'Whole page'], ['scale', 'To scale']], f.scale ? 'scale' : '', (v) => go({ scale: v === 'scale' }, true));
  sizeSeg.classList.add('hs__size');
  // The line under the page's name says which of the two sizes is drawn.
  let sizeNote = () => {};
  const filters = h('div', { class: 'filters', hidden: true }, pagePick, devHost, h('div', { class: 'hs__togs' }, clicksTog, pointerTog));
  const body = h('div', { class: 'hs__body' }, h('p', { class: 'wait', text: 'Reading the log…' }));
  const el = h('div', { class: 'hs' }, who, filters, body);
  root.replaceChildren(el);
  const key = () => JSON.stringify([f.visit, f.browser, f.page, f.dev]);
  const isOne = () => !!(f.visit || f.browser);

  // Whose heat map this is, when it is one visitor's.
  function paintWho(o) {
    who.hidden = !isOne();
    if (who.hidden) return;
    const all = h('a', { class: 'btn btn--small', href: nav.href(address({ ...f, visit: '', browser: '', dev: '' })), text: 'Everyone on this page' });
    if (!o) { put(who, h('div', { class: 'hs__who' }, h('p', { class: 'hs__k', text: 'Heat map of one visit' }), h('p', { class: 'hs__t', text: 'This visit is no longer in the log.' })), h('div', { class: 'hs__go' }, all)); return; }
    const many = f.browser ? +o.visits || 1 : 0;
    put(who,
      h('div', { class: 'hs__who' },
        h('p', { class: 'hs__k', text: f.browser ? `Heat map of one browser, ${num(many)} ${many === 1 ? 'visit' : 'visits'} together` : 'Heat map of one visit' }),
        h('p', { class: 'hs__t' }, h('i', { class: 'key key--' + kindOf(o), 'aria-hidden': 'true' }), where(o)),
        h('p', { class: 'hs__m' }, h('span', { class: 'mono', text: o.ip || 'No address' }), o.org ? ` · ${o.org}` : '', ` · ${f.browser ? 'last came ' : ''}${recent(o.first)} · ${outcome(o)}${f.browser ? '' : ' · ' + dur(o.secs)}`)),
      h('div', { class: 'hs__go' },
        h('a', { class: 'btn btn--small', href: visitLink(o.sid), text: f.browser ? 'See the latest visit' : 'See the whole visit' }),
        f.browser ? h('a', { class: 'btn btn--small', href: visitsLink({ vid: f.browser, scope: 'all' }), text: 'List the visits' }) : null,
        all));
  }

  function paint(j) {
    if (heat) { heat.destroy(); heat = null; }
    for (const f of loose.splice(0)) f();
    const one = isOne(), tap = j.dev !== 'computer', pages = j.pages || [];
    const row = pages.find((p) => p.page === j.page) || {};
    paintWho(j.one);
    filters.hidden = !pages.length;
    if (!pages.length) {
      put(body, one ? h('div', { class: 'oops' }, h('p', { text: j.one ? 'Nothing that can be drawn was recorded for this visit: no page was on screen long enough.' : 'There is nothing to draw.' })) : ctx.empty('No one opened a page in this period.'));
      return;
    }
    put(pagePick, pages.map((p) => h('option', { value: p.page, text: pageName(p.page, p.ti) })));
    if (!pages.some((p) => p.page === j.page)) pagePick.prepend(h('option', { value: j.page, text: pageName(j.page) }));
    pagePick.value = j.page;
    const devs = DEVS.filter((k) => +row[k] > 0 || k === j.dev);
    put(devHost, seg('Kind of device', devs.map((k) => [k, devName(k)]), j.dev, (v) => go({ dev: v })));
    clicksTog.textContent = tap ? 'Taps' : 'Clicks';
    pointerTog.hidden = tap;

    const views = +j.views || 0, secs = +j.secs || 0, n = +j.nclicks || 0, reach = (j.reach || []).map(Number), dims = j.dims || {};
    const word = tap ? ['tap', 'taps'] : ['click', 'clicks'];
    const seen = Math.round(seenOf(j) * 100);
    const oneScreen = !!(dims.vh && dims.dh && dims.vh >= dims.dh);
    let half = 0;
    reach.forEach((r, i) => { if (r > 0 && r >= views / 2) half = (i + 1) * 5; });
    const targets = (j.targets || []).slice(0, 24), sections = (j.sections || []).filter((x) => x.n > 0).slice(0, 12);
    const tiles = one
      ? [tile('Time on this page', dur(secs), views > 1 ? `Opened ${num(views)} times` : 'Opened once'),
        tile(cap(word[1]), num(n), targets[0] ? `Most on ${short(targetName(targets[0]))}` : ''),
        oneScreen ? tile('Length', 'One screen', 'Nothing to scroll on this page') : tile('Scrolled to', seen + '%', 'of the way down the page'),
        sections[0] ? tile('Longest on', dur(sections[0].n), short(cap(sections[0].k))) : null]
      : [tile('Views of this page', num(views), `In ${num(j.visits)} ${+j.visits === 1 ? 'visit' : 'visits'}`),
        tile('Time on screen', dur(secs), views ? `${dur(secs / views)} a view` : ''),
        tile(cap(word[1]), num(n), views ? `${(n / views).toFixed(1)} a view` : ''),
        oneScreen ? tile('Length', 'One screen', 'Nothing to scroll on this page') : tile('Reached the end', pct(reach[19] || 0, views), half ? `Half of the views got past ${half}%` : '')];
    const tilesEl = h('div', { class: 'tiles tiles--' + tiles.filter(Boolean).length }, tiles);

    // The drawing.
    const host = h('div', { class: 'hs__heat' });
    const legend = h('ul', { class: 'legend hs__legend' },
      h('li', {}, heatKey('Less time', 'More time')),
      h('li', {}, h('i', { class: 'hs__dot', 'aria-hidden': 'true' }), tap ? 'A tap' : 'A click'),
      targets.length ? h('li', {}, h('i', { class: 'hs__num', 'aria-hidden': 'true', text: '1' }), `Most ${tap ? 'tapped' : 'clicked'}, in order`) : null,
      dims.vh && dims.dh && dims.vh < dims.dh ? h('li', {}, h('i', { class: 'hs__dash', 'aria-hidden': 'true' }), 'Where the first screen ends') : null);
    const main = card(pageName(j.page, row.ti), [legend, host,
      h('p', { class: 'fine hs__why', text: 'The drawing is the shape of the page, top to bottom. The site is locked, so there is no picture of the page behind it. The numbers say what was clicked.' })],
    { note: ' ', side: sizeSeg });
    sizeNote = () => {
      const on = devName(j.dev).toLowerCase(), size = `${num(dims.dw)} px wide, ${num(dims.dh)} px tall`, long = heat.long();
      sizeSeg.hidden = !long;
      main.querySelector('.card2__note').textContent = !dims.dw ? '' : long && !f.scale ? `Squeezed to fit. On a ${on} it is ${size}.` : `To scale, as a ${on} shows it: ${size}`;
    };

    // What was clicked, most first. The first nine carry the numbers of the pins on the drawing.
    const tmax = Math.max(1, ...targets.map((t) => t.n));
    const mark = (i) => { if (heat) heat.mark(i); };
    const list = targets.length ? h('ol', { class: 'tg' }, targets.map((t, i) => {
      const pin = i < 9 ? i + 1 : 0, goes = targetGoes(t);
      const says = `${targetName(t)}: ${num(t.n)} ${t.n === 1 ? word[0] : word[1]}${one ? '' : `, in ${num(t.visits)} ${t.visits === 1 ? 'visit' : 'visits'}`}${goes ? ', ' + goes : ''}.${pin ? ' Show it on the drawing.' : ''}`;
      const inner = [
        h('span', { class: 'tg__i' + (pin ? '' : ' tg__i--none'), 'aria-hidden': 'true', text: pin || '' }),
        h('span', { class: 'tg__w' }, h('span', { class: 'tg__t', text: targetName(t) }), goes ? h('span', { class: 'tg__sub', text: cap(goes) }) : null),
        h('span', { class: 'tg__n' }, h('b', { text: num(t.n) }), one ? null : h('span', { class: 'rank__note', text: ` · ${num(t.visits)} ${t.visits === 1 ? 'visit' : 'visits'}` })),
        h('span', { class: 'rank__bar tg__bar', 'aria-hidden': 'true', style: { '--w': (100 * t.n) / tmax + '%' } }, h('i', { class: 'rank__open rank__open--all' })),
      ];
      if (!pin) return h('li', {}, h('div', { class: 'tg__r', 'aria-label': says }, inner));
      const b = h('button', { class: 'tg__r', type: 'button', data: { pin }, 'aria-label': says }, inner);
      b.addEventListener('pointerenter', () => mark(pin)); b.addEventListener('pointerleave', () => mark(0));
      b.addEventListener('focus', () => mark(pin)); b.addEventListener('blur', () => mark(0));
      b.addEventListener('click', () => {
        const p = host.querySelector(`.ph__pin[data-pin="${pin}"]`);
        if (!p) return;
        p.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
        mark(pin);
      });
      return h('li', {}, b);
    })) : h('p', { class: 'none', text: `No ${word[1]} on this page ${one ? 'in this visit' : 'in this period'}.` });
    host.addEventListener('pin', (e) => { for (const r of list.querySelectorAll('.tg__r[data-pin]')) r.classList.toggle('is-on', e.detail > 0 && +r.dataset.pin === e.detail); });

    const every = pages.length > 1 ? card(one ? 'Pages of this visit' : 'Every page', h('ol', { class: 'rank' }, pages.map((p) => {
      const pmax = Math.max(1, ...pages.map((x) => +x.secs || 0)), on = p.page === j.page;
      return h('li', {}, h('a', { class: 'rank__row' + (on ? ' is-on' : ''), href: nav.href(address({ ...f, page: p.page, dev: '' })), 'aria-current': on ? 'true' : null },
        h('span', { class: 'rank__top' }, h('span', { class: 'rank__name', text: pageName(p.page, p.ti) }),
          h('span', { class: 'rank__n' }, h('b', { text: dur(p.secs) }), h('span', { class: 'rank__note', text: ` · ${num(p.clicks)} ${+p.clicks === 1 ? 'click' : 'clicks'}` }))),
        h('span', { class: 'rank__bar', 'aria-hidden': 'true', style: { '--w': (100 * (+p.secs || 0)) / pmax + '%' } }, h('i', { class: 'rank__open rank__open--all' }))));
    })), { note: 'By time on screen' }) : null;

    const smax = Math.max(1, ...sections.map((x) => x.n));
    const side = h('div', { class: 'hs__side' },
      card(tap ? 'What was tapped' : 'What was clicked', list, { note: targets.length ? (one ? '' : 'Most first') : '' }),
      one ? null : card('One visitor at a time', h('p', { class: 'wait hs__wait', text: 'Reading…' }), { note: 'Latest people on this page', cls: 'hs__people' }),
      sections.length ? card('Time by part of the page', bars(sections.map((x) => ({ label: cap(x.k), value: dur(x.n), w: (100 * x.n) / smax, note: one ? '' : `${num(x.visits)} ${x.visits === 1 ? 'visit' : 'visits'}` }))),
        { note: 'How long each part was on screen' }) : null, every);
    const left = h('div', { class: 'hs__main' }, main);
    // A short drawing leaves room under it. The list of pages goes there when the other cards are longer.
    settle = () => {
      if (!every || !main.isConnected) return;
      const rest = side.offsetHeight - (every.parentNode === side ? every.offsetHeight + 16 : 0);
      const home = wide.matches && main.offsetHeight < rest + 80 ? left : side;
      if (every.parentNode !== home) home.append(every);
    };

    put(body, tilesEl, h('div', { class: 'hs__cols' }, left, side),
      one ? null : h('p', { class: 'fine' }, h('a', { class: 'lnk', href: visitsLink({ page: j.page }), text: `List the visits that opened ${pageName(j.page, row.ti)}` })));
    heat = pageHeat(host, j, { clicks: f.clicks, pointer: f.pointer, one, fit: !f.scale });
    sizeNote();
    settle();
    loose = [stick(left), stick(side)];
    if (!one) people(j.page, side.querySelector('.hs__people .card2__b'));
  }

  // The latest people on this page, each a way into their own heat map.
  async function people(page, box) {
    const mine = turn;
    try {
      const j = await ctx.desk('list', ctx.args({ page, scope: 'people', sort: 'last', limit: 6 }), { signal: ctrl.signal });
      if (gone || mine !== turn || !box.isConnected) return;
      const rows = j.rows || [], at = Date.parse(j.now) || Date.now();
      if (!rows.length) { put(box, h('p', { class: 'none', text: 'Nobody in this period.' })); return; }
      put(box, h('ol', { class: 'feed' }, rows.map((r) => h('li', {}, h('a', { class: 'feed__a', href: nav.href(address({ ...f, visit: r.sid, browser: '', page, dev: '' })), 'aria-label': `Heat map of the visit from ${where(r)}, ${recent(r.first, at)}` },
        h('span', { class: 'feed__top' }, h('i', { class: 'key key--' + kindOf(r), 'aria-hidden': 'true' }), h('span', { class: 'feed__w', text: where(r) })),
        h('span', { class: 'feed__sub' }, h('span', { class: 'mono', text: r.ip || 'No address' }), ` · ${recent(r.first, at)} · ${dur(r.secs)}`))))));
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (box.isConnected) put(box, h('p', { class: 'none', text: 'Could not read the latest visits.' }));
    }
  }

  async function load() {
    if (ctrl) ctrl.abort();
    ctrl = new AbortController();
    const mine = ++turn, k = key(), one = isOne();
    ctx.period(!one);
    el.classList.add('is-stale');
    try {
      const a = { page: f.page || undefined, dev: f.dev || undefined };
      const j = await ctx.desk('hot', one ? { ...a, ...(f.visit ? { sid: f.visit } : { vid: f.browser }) } : ctx.args(a), { signal: ctrl.signal });
      if (gone || mine !== turn) return;
      loaded = k;
      paint(j);
      ctx.note(j);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (!gone && mine === turn) ctx.fail(e, body);
    } finally { if (mine === turn) el.classList.remove('is-stale'); }
  }

  // The address changed while this view is open.
  function route() {
    const before = f;
    f = read(ctx.query());
    clicksTog.set(f.clicks); pointerTog.set(f.pointer); sizeSeg.set(f.scale ? 'scale' : '');
    if (key() !== loaded) { load(); return; }
    if (heat && (before.clicks !== f.clicks || before.pointer !== f.pointer || before.scale !== f.scale)) { heat.set({ clicks: f.clicks, pointer: f.pointer, fit: !f.scale }); sizeNote(); settle(); }
  }

  load();
  return { load, route, destroy() { gone = true; wide.removeEventListener('change', onWide); if (ctrl) ctrl.abort(); if (heat) heat.destroy(); for (const f of loose.splice(0)) f(); ctx.period(true); } };
}

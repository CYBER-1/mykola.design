// Bots: everything that came to the site and was not a person. Crawlers, AI agents, link previews
// and scripts: who they said they were, from which address and network, what they went looking
// for, and which of them walked into a hidden link that only a bot follows.
import { h, num, sum, recent, put } from './util.js';
import { nav } from './nav.js';
import { rank } from './charts.js';
import { card, tile, chip, visitLink, visitsLink, closedPath } from './parts.js';

const UNNAMED = 'Unnamed, ran no script';
// The visits list knows an unnamed bot by a shorter word.
const botKey = (k) => (k === UNNAMED ? 'No script' : k);
const plural = (n, one, many) => `${num(n)} ${+n === 1 ? one : many}`;
const HOW = 'A bot is told apart by the name it gives, by its network, by not running the script of the page, or by following a link that people cannot see. One that hides all of that and acts like a person is counted with the people.';
const place = (r) => [r.city, r.cc].filter(Boolean).join(', ');
// "https://chatgpt.com" as the agent signed it, without the quotes and the scheme.
const signer = (sig) => String(sig || '').replace(/["']/g, '').replace(/^https?:\/\//, '').replace(/\/.*$/, '').slice(0, 60);

export function bots(root, ctx) {
  const el = h('div', { class: 'bt' }, h('p', { class: 'wait', text: 'Reading the log…' }));
  root.replaceChildren(el);
  let gone = false, ctrl = null, turn = 0;

  // A list that starts short and grows when asked. `open` remembers how far each one was opened,
  // so a fresh reading of the log does not fold it again.
  const open = {};
  function more(name, rows, first, step, draw, words) {
    const box = h('div', {});
    open[name] = open[name] || first;
    const paint = () => put(box, draw(rows.slice(0, open[name])),
      rows.length > open[name] ? h('div', { class: 'vs__more' }, h('button', { class: 'btn btn--small', type: 'button', onclick: () => { open[name] += step; paint(); } }, words(rows.length))) : null);
    paint();
    return box;
  }

  function render(j) {
    const at = Date.parse(j.now) || Date.now();
    const small = matchMedia('(max-width: 760px)').matches;
    const kinds = j.kinds || [], agents = j.agents || [], nets = j.nets || [], addrs = j.addrs || [], traps = j.traps || [], probes = j.probes || [], rec = j.recent || [];
    if (!+j.n && !traps.length && !probes.length) {
      put(el, ctx.empty('No bots or tools came in this period.', h('p', { class: 'fine oops__how', text: HOW })));
      return;
    }
    const ai = sum(kinds.filter((k) => /^AI\b/.test(k.k)), (k) => k.n);
    const aiNames = agents.filter((a) => /^AI\b/.test(a.kind)).slice(0, 3).map((a) => String(a.k).split(' · ')[0]);
    const inside = sum(agents, (a) => a.opened), trapIps = new Set(traps.map((t) => t.ip)).size;
    const tiles = h('div', { class: 'tiles tiles--4' },
      tile('Visits by bots and tools', num(j.n), `From ${plural(j.ips, 'address', 'addresses')}`),
      tile('By AI crawlers and agents', num(ai), aiNames.length ? aiNames.join(', ') + (agents.filter((a) => /^AI\b/.test(a.kind)).length > 3 ? ' and more' : '') : 'None in this period'),
      tile('Ignored robots.txt', num(traps.length) + (traps.length >= 50 ? '+' : ''), traps.length ? `From ${plural(trapIps, 'address', 'addresses')}` : 'No bot did'),
      tile('Got past the lock', num(inside), inside ? 'Listed below with a mark' : 'No bot opened the site'));

    const who = agents.length ? more('who', agents, small ? 6 : 12, 24, (rows) => h('table', { class: 'tbl rt' },
      h('caption', { class: 'sr', text: 'Bots and tools, by the name they gave. Pick one to list its visits.' }),
      h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Who' }), h('th', { scope: 'col', class: 'n', text: 'Visits' }), h('th', { scope: 'col', text: 'From' }), h('th', { scope: 'col', text: 'Last seen' }))),
      h('tbody', {}, rows.map((a) => h('tr', { class: 'rt__r' },
        h('th', { scope: 'row' }, h('a', { class: 'rt__go', href: visitsLink({ bot: botKey(a.k), scope: 'bots' }), text: a.k }),
          h('span', { class: 'vt__sub' }, a.kind, +a.opened ? [' ', chip('Opened the site', 'chip--tag')] : null)),
        h('td', { class: 'n', data: { h: 'Visits' }, text: num(a.n) }),
        h('td', { class: 'rt__from', data: { h: 'From' } },
          (a.top || []).map((ip) => h('span', { class: 'mono rt__ip', text: ip })),
          h('span', { class: 'vt__sub' }, +a.ips > (a.top || []).length ? `and ${plural(a.ips - (a.top || []).length, 'more address', 'more addresses')}` : '', a.net ? (+a.ips > (a.top || []).length ? ' · ' : '') + (+a.nets > 1 ? `mostly ${a.net}` : a.net) : '')),
        h('td', { data: { h: 'Last seen' } }, recent(a.last, at), h('span', { class: 'vt__sub', text: `First ${recent(a.first, at)}` })))))),
      (n) => `Show all ${num(n)}`) : h('p', { class: 'none', text: 'No bot gave a name in this period.' });

    const where = addrs.length ? more('where', addrs, small ? 5 : 8, 16, (rows) => h('table', { class: 'tbl rt rt--addr' },
      h('caption', { class: 'sr', text: 'The addresses bots came from most. Pick one to list every visit from it.' }),
      h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Address' }), h('th', { scope: 'col', text: 'Said it was' }), h('th', { scope: 'col', class: 'n', text: 'Visits' }), h('th', { scope: 'col', text: 'Last seen' }))),
      h('tbody', {}, rows.map((a) => h('tr', { class: 'rt__r' },
        h('th', { scope: 'row' }, h('a', { class: 'rt__go mono', href: visitsLink({ ip: a.ip, scope: 'all' }), text: a.ip }),
          h('span', { class: 'vt__sub' }, [a.org, place(a)].filter(Boolean).join(' · ') || 'Network not known', a.dc ? ' · data center' : '')),
        h('td', { class: 'rt__wide', data: { h: 'Said it was' }, text: (a.names || []).slice(0, 2).join(', ') + ((a.names || []).length + (+a.more || 0) > 2 ? ` and ${num((a.names || []).length + (+a.more || 0) - 2)} more` : '') }),
        h('td', { class: 'n', data: { h: 'Visits' }, text: num(a.n) }),
        h('td', { data: { h: 'Last seen' }, text: recent(a.last, at) }))))),
      (n) => `Show more of ${num(n)}`) : h('p', { class: 'none', text: 'No address is known.' });

    const trapList = traps.length ? more('traps', traps, small ? 5 : 8, 16, (rows) => h('ol', { class: 'feed' }, rows.map((t) => h('li', {}, h('a', { class: 'feed__a', href: visitLink(t.sid) },
      h('span', { class: 'feed__top' }, h('i', { class: 'key key--bot', 'aria-hidden': 'true' }), h('span', { class: 'feed__w', text: t.bot || 'Gave no name' }), h('span', { class: 'feed__when', text: recent(t.at, at) })),
      h('span', { class: 'feed__sub' }, h('span', { class: 'mono', text: t.ip || 'No address' }), t.org ? ` · ${t.org}` : '', place(t) ? ` · ${place(t)}` : '', ' · asked for ', h('span', { class: 'mono', text: closedPath(t.path) })))))),
      (n) => `Show more of the latest ${num(n)}`) : h('p', { class: 'none', text: 'No bot did in this period.' });

    const latest = rec.length ? more('latest', rec, small ? 5 : 8, 16, (rows) => h('ol', { class: 'feed' }, rows.map((r) => h('li', {}, h('a', { class: 'feed__a', href: visitLink(r.sid) },
      h('span', { class: 'feed__top' }, h('i', { class: 'key key--bot', 'aria-hidden': 'true' }), h('span', { class: 'feed__w', text: r.bot || 'Ran no script' }), h('span', { class: 'feed__when', text: recent(r.last || r.first, at) })),
      h('span', { class: 'feed__sub' }, h('span', { class: 'mono', text: r.ip || 'No address' }), r.org ? ` · ${r.org}` : '', place(r) ? ` · ${place(r)}` : ''),
      h('span', { class: 'feed__sub feed__ua' }, r.sig ? [chip(`Signed by ${signer(r.sig)}`), ' '] : null, r.ua || 'Sent no browser name'))))),
      (n) => `Show more of the latest ${num(n)}`) : h('p', { class: 'none', text: 'Nothing yet.' });

    const probeList = probes.length ? more('probes', probes, 8, 16, (rows) => h('table', { class: 'tbl rt rt--gone' },
      h('caption', { class: 'sr', text: 'Addresses on the site that were asked for and do not exist' }),
      h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Asked for' }), h('th', { scope: 'col', class: 'n', text: 'Times' }), h('th', { scope: 'col', class: 'n', text: 'Addresses' }), h('th', { scope: 'col', text: 'Last time' }))),
      h('tbody', {}, rows.map((p) => h('tr', {},
        h('th', { scope: 'row', class: 'mono bt__path', text: String(p.k) }),
        h('td', { class: 'n', data: { h: 'Times' }, text: num(p.n) }),
        h('td', { class: 'n', data: { h: 'Addresses' }, text: num(p.ips) }),
        h('td', { data: { h: 'Last time' }, text: recent(p.last, at) }))))),
      (n) => `Show all ${num(n)}`) : h('p', { class: 'none', text: 'Nobody asked for a page that is not there.' });

    put(el,
      tiles,
      h('div', { class: 'bt__cols' },
        card('Who came', who, { note: 'By the name each one gave', cls: 'card2--table' }),
        h('div', { class: 'bt__side' },
          card('What kind', rank(kinds.map((k) => ({ label: k.k, n: +k.n, bot: true, unit: ['visit', 'visits'], href: visitsLink({ bkind: k.k, scope: 'bots' }) })), { empty: 'Nothing yet.' })),
          card('From which networks', rank(nets.map((n) => ({ label: n.k, sub: [n.cc, n.asn ? 'AS' + n.asn : ''].filter(Boolean).join(' · '), n: +n.n, bot: true, note: plural(n.ips, 'address', 'addresses'), unit: ['visit', 'visits'], href: visitsLink({ net: n.k, scope: 'bots' }) })), { empty: 'Nothing yet.', limit: 10 })))),
      h('div', { class: 'cols cols--2 bt__pair' },
        card('From which addresses', where, { note: 'Busiest first', cls: 'card2--table' }),
        card('Latest', latest, { note: 'What each one sent as its name' })),
      h('div', { class: 'cols cols--2 bt__pair' },
        card('Ignored robots.txt', trapList, { note: 'They opened a folder it asks bots to stay out of. No person can see a link to it.' }),
        card('Asked for pages that are not there', probeList, { note: 'Usually a search for something to break into', cls: 'card2--table' })),
      h('p', { class: 'fine bt__how', text: HOW }));
  }

  async function load() {
    if (ctrl) ctrl.abort();
    ctrl = new AbortController();
    const mine = ++turn;
    el.classList.add('is-stale');
    try {
      const j = await ctx.desk('bots', ctx.args(), { signal: ctrl.signal });
      if (gone || mine !== turn) return;
      render(j);
      ctx.note(j);
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      if (!gone && mine === turn) ctx.fail(e, el);
    } finally { if (mine === turn) el.classList.remove('is-stale'); }
  }

  // A click anywhere on a row follows the row's own link.
  el.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.target.closest('a, button')) return;
    if (String(window.getSelection ? window.getSelection() : '').trim()) return;
    const a = e.target.closest('.rt__r') && e.target.closest('.rt__r').querySelector('a.rt__go');
    if (a) nav.go(a.getAttribute('href').slice(1));
  });

  load();
  return { load, destroy() { gone = true; if (ctrl) ctrl.abort(); } };
}

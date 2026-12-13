/* Tern CRM — views, routing and interactions. No build step, no dependencies.
   All DOM is built with h() using textContent-style insertion, never innerHTML with data. */
(function () {
  'use strict';

  const S = window.CRM_SEED;
  const ME = 'maya'; // the signed-in rep
  const DAY = 864e5;

  /* ------------------------------------------------------------------ *
   *  Lookups and small helpers
   * ------------------------------------------------------------------ */

  let idSeq = 1000;
  const nextId = (prefix) => prefix + ++idSeq;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const rep = (id) => S.team.find((t) => t.id === id);
  const stageOf = (id) => S.stages.find((s) => s.id === id);
  const contactOf = (id) => S.contacts.find((c) => c.id === id);
  const companyOf = (id) => S.companies.find((c) => c.id === id);
  const fullName = (c) => c.first + ' ' + c.last;
  const isOpen = (d) => stageOf(d.stage).open;
  const sum = (arr, fn) => arr.reduce((t, x) => t + fn(x), 0);
  const openDealsOf = (contactId) => S.deals.filter((d) => d.contact === contactId && isOpen(d));
  const initials = (name) => {
    const p = name.trim().split(/\s+/);
    return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
  };

  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const money = (n) => usd.format(n);
  const trimZeros = (s) => s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
  function moneyShort(n) {
    if (n >= 1e6) return '$' + trimZeros((n / 1e6).toFixed(2)) + 'M';
    if (n >= 1e3) return '$' + trimZeros((n / 1e3).toFixed(n >= 1e5 ? 0 : 1)) + 'K';
    return '$' + Math.round(n);
  }
  const pct = (share) => (share > 0 && share < 0.005 ? '<1' : String(Math.round(share * 100)));

  const fmtMD = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const fmtMDY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const fmtDate = (iso) => {
    const d = new Date(iso);
    return (d.getFullYear() === new Date().getFullYear() ? fmtMD : fmtMDY).format(d);
  };
  const fmtFull = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  // Whole calendar days (local midnight to local midnight), so "2 days ago" never reads as "Yesterday".
  const startOfDay = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const daysSince = (iso) => Math.round((startOfDay(Date.now()) - startOfDay(new Date(iso).getTime())) / DAY);
  function rel(iso) {
    const d = daysSince(iso);
    if (d < 1) return 'Today';
    if (d === 1) return 'Yesterday';
    if (d < 45) return d + ' days ago';
    if (d < 365) return Math.round(d / 30) + ' months ago';
    const y = Math.round(d / 365);
    return y + (y === 1 ? ' year ago' : ' years ago');
  }
  const pad2 = (n) => String(n).padStart(2, '0');
  const isoDate = (ms) => {
    const d = new Date(ms);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  };
  const startOfQuarter = () => {
    const n = new Date();
    return new Date(n.getFullYear(), Math.floor(n.getMonth() / 3) * 3, 1);
  };

  function dueInfo(d) {
    if (d.stage === 'won') return { text: 'Won ' + fmtDate(d.closeDate) };
    if (d.stage === 'lost') return { text: 'Lost ' + fmtDate(d.closeDate) };
    const diff = Math.ceil((new Date(d.closeDate).getTime() - Date.now()) / DAY);
    if (diff < 0) return { text: 'Overdue ' + -diff + 'd', overdue: true };
    return { text: 'Closes ' + fmtDate(d.closeDate) };
  }

  // Last real touchpoint: the newest call, email or meeting (notes don't count).
  function lastTouch(c) {
    let best = null;
    for (const a of S.activities) {
      if (a.contact === c.id && a.type !== 'note' && (!best || a.at > best)) best = a.at;
    }
    return best;
  }

  /* ------------------------------------------------------------------ *
   *  DOM builder and icons
   * ------------------------------------------------------------------ */

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const k of Object.keys(attrs)) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === 'dataset') Object.assign(el.dataset, v);
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false || k === true) continue;
      el.append(k instanceof Node ? k : String(k));
    }
    return el;
  }

  // Static, hand-written icon paths (24px grid, stroked). Never built from data.
  const ICONS = {
    kanban: '<rect x="3.5" y="4" width="5" height="16" rx="1.2"/><rect x="10" y="4" width="5" height="10" rx="1.2"/><rect x="16.5" y="4" width="4" height="13" rx="1.2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.2c2.7.2 4.5 2 4.5 5.3"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6v.01M4 12v.01M4 18v.01"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    note: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    up: '<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/>',
    down: '<path d="M12 5v13M6.5 12.5 12 18l5.5-5.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17v.01"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    chevUp: '<path d="m6 14 6-6 6 6"/>',
    chevDown: '<path d="m6 10 6 6 6-6"/>',
  };
  function icon(name) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'icon');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[name];
    return s;
  }
  const ACT_ICON = { note: 'note', call: 'phone', email: 'mail', meeting: 'calendar' };
  const ACT_LABEL = { note: 'Note', call: 'Call', email: 'Email', meeting: 'Meeting' };
  const STATUS_LABEL = { lead: 'Lead', prospect: 'Prospect', customer: 'Customer', inactive: 'Inactive' };
  const STATUS_ORDER = ['lead', 'prospect', 'customer', 'inactive'];

  const avatar = (name, size) => h('span', { class: 'avatar' + (size ? ' ' + size : ''), title: name, role: 'img', 'aria-label': name }, initials(name));
  const statusChip = (status) => h('span', { class: 'chip status-' + status }, STATUS_LABEL[status]);

  function stageMark(s) {
    if (s.id === 'won') return h('span', { class: 'stage-icon won' }, icon('check'));
    if (s.id === 'lost') return h('span', { class: 'stage-icon lost' }, icon('x'));
    return h('span', { class: 'swatch', style: `--seg: var(--stage-${s.ramp})` });
  }
  const stageChip = (stageId) => {
    const s = stageOf(stageId);
    return h('span', { class: 'stage-chip' }, stageMark(s), s.name);
  };

  /* ------------------------------------------------------------------ *
   *  Tooltip and toast (shared)
   * ------------------------------------------------------------------ */

  const tipEl = $('#tip');
  const hideTip = () => { tipEl.hidden = true; };
  function placeTipAt(x, y) {
    tipEl.hidden = false;
    const w = tipEl.offsetWidth;
    const hh = tipEl.offsetHeight;
    const m = 8;
    let left = x + 14;
    let top = y + 18;
    if (left + w > window.innerWidth - m) left = Math.max(m, x - w - 14);
    if (top + hh > window.innerHeight - m) top = Math.max(m, y - hh - 14);
    tipEl.style.left = left + 'px';
    tipEl.style.top = top + 'px';
  }
  function placeTipAbove(el) {
    tipEl.hidden = false;
    const r = el.getBoundingClientRect();
    const w = tipEl.offsetWidth;
    const hh = tipEl.offsetHeight;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    const top = r.top - hh - 8 < 8 ? r.bottom + 8 : r.top - hh - 8;
    tipEl.style.left = left + 'px';
    tipEl.style.top = top + 'px';
  }
  // Hover and keyboard focus show the same content; the tooltip never gates a value.
  function attachTip(el, build) {
    const fill = () => tipEl.replaceChildren(...build());
    el.addEventListener('pointerenter', (e) => { fill(); placeTipAt(e.clientX, e.clientY); });
    el.addEventListener('pointermove', (e) => placeTipAt(e.clientX, e.clientY));
    el.addEventListener('pointerleave', hideTip);
    el.addEventListener('focus', () => { fill(); placeTipAbove(el); });
    el.addEventListener('blur', hideTip);
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTip(); });

  const toastEl = $('#toast');
  let toastTimer = 0;
  const hideToast = () => { toastEl.hidden = true; };
  function toast(message, undo) {
    const kids = [h('span', {}, message)];
    if (undo) kids.push(h('button', { type: 'button', class: 'toast-btn', onclick: () => { hideToast(); undo(); } }, 'Undo'));
    toastEl.replaceChildren(...kids);
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6000);
  }

  /* ------------------------------------------------------------------ *
   *  Shared UI state (kept for the session so filters survive navigation)
   * ------------------------------------------------------------------ */

  const ui = {
    pipe: { owner: 'all', view: 'board', sort: { key: 'stage', dir: 1 } },
    contacts: { q: '', status: 'all', owner: 'all', sort: { key: 'name', dir: 1 } },
  };
  const DESC_FIRST = new Set(['value', 'deals', 'last']);

  function toggleSort(sort, key) {
    if (sort.key === key) sort.dir = -sort.dir;
    else { sort.key = key; sort.dir = DESC_FIRST.has(key) ? -1 : 1; }
  }
  function sortRows(rows, sort, getters, tieKey) {
    const get = getters[sort.key];
    const cmp = (x, y) => (typeof x === 'string' ? x.localeCompare(y) : x - y);
    return rows.slice().sort((a, b) => cmp(get(a), get(b)) * sort.dir || (tieKey ? cmp(getters[tieKey](a), getters[tieKey](b)) : 0));
  }
  function sortHeader(label, key, sort, onSort, cls) {
    const active = sort.key === key;
    return h('th', { scope: 'col', class: cls, 'aria-sort': active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none' },
      h('button', { type: 'button', class: 'th-btn', dataset: { key }, onclick: () => onSort(key) },
        label, active && icon(sort.dir === 1 ? 'chevUp' : 'chevDown')));
  }

  // Each view registers how to repaint itself; data changes (drag, undo, new deal) call redraw().
  let redraw = () => {};
  const main = $('#main');

  function syncChrome() {
    $('#count-deals').textContent = S.deals.filter(isOpen).length;
    $('#count-contacts').textContent = S.contacts.length;
  }

  function moveDeal(id, stageId) {
    const d = S.deals.find((x) => x.id === id);
    if (!d || d.stage === stageId) return;
    const prev = { stage: d.stage, closeDate: d.closeDate };
    const to = stageOf(stageId);
    d.stage = stageId;
    if (!to.open) d.closeDate = new Date().toISOString();
    else if (!stageOf(prev.stage).open) d.closeDate = new Date(Date.now() + 30 * DAY).toISOString();
    redraw();
    syncChrome();
    toast(`Moved “${d.name}” to ${to.name}`, () => {
      d.stage = prev.stage;
      d.closeDate = prev.closeDate;
      redraw();
      syncChrome();
    });
  }

  /* ------------------------------------------------------------------ *
   *  Pipeline page
   * ------------------------------------------------------------------ */

  // Segment labels only print when they fit with padding; otherwise the legend and tooltip carry the value.
  function fitSegLabels(bar) {
    bar.querySelectorAll('.seg').forEach((seg) => {
      const label = seg.firstElementChild;
      if (!label) return;
      label.hidden = false;
      label.hidden = seg.clientWidth < label.offsetWidth + 18;
    });
  }
  const segObserver = typeof ResizeObserver === 'function'
    ? new ResizeObserver((entries) => entries.forEach((e) => fitSegLabels(e.target)))
    : null;

  function statTile(label, value, delta, fallback) {
    let meta;
    if (delta) {
      const word = delta.dir === 'up' ? 'Up' : 'Down';
      meta = h('span', { class: 'delta ' + (delta.good ? 'good' : 'bad') },
        icon(delta.dir === 'up' ? 'up' : 'down'),
        h('span', { class: 'sr' }, word + ' '),
        h('strong', {}, delta.pct + '%'));
      meta = h('div', { class: 'tile-meta' }, meta, 'vs ' + delta.vs);
    } else {
      meta = h('div', { class: 'tile-meta' }, fallback);
    }
    return h('div', { class: 'tile' }, h('div', { class: 'tile-label' }, label), h('div', { class: 'tile-value' }, value), meta);
  }

  function stageBarCard(openDeals) {
    const parts = S.stages.filter((s) => s.open).map((s) => {
      const ds = openDeals.filter((d) => d.stage === s.id);
      return { stage: s, count: ds.length, value: sum(ds, (d) => d.value) };
    });
    const total = sum(parts, (p) => p.value);
    const card = h('div', { class: 'bar-card' }, h('div', { class: 'tile-label' }, 'Open pipeline by stage'));
    if (!total) {
      card.append(h('p', { class: 'empty' }, 'No open deals.'));
      return card;
    }

    const bar = h('div', { class: 'segbar', role: 'list', 'aria-label': 'Open pipeline value by stage' });
    parts.forEach((p) => {
      if (!p.value) return; // a stage at zero draws nothing
      const share = p.value / total;
      const seg = h('div', {
        class: 'seg', role: 'listitem', tabindex: '0',
        style: `flex-grow: ${p.value}; --seg: var(--stage-${p.stage.ramp}); --seg-ink: var(--stage-${p.stage.ramp}-ink)`,
        'aria-label': `${p.stage.name}: ${money(p.value)}, ${pct(share)}% of open pipeline, ${p.count} ${p.count === 1 ? 'deal' : 'deals'}`,
      }, h('span', { class: 'seg-label' }, pct(share) + '%'));
      attachTip(seg, () => [
        h('div', { class: 'tip-row' },
          h('span', { class: 'tip-key', style: `--seg: var(--stage-${p.stage.ramp})` }),
          h('strong', {}, money(p.value)),
          h('span', { class: 'tip-name' }, p.stage.name)),
        h('div', { class: 'tip-sub' }, `${pct(share)}% of open pipeline · ${p.count} ${p.count === 1 ? 'deal' : 'deals'}`),
      ]);
      bar.append(seg);
    });

    const legend = h('ul', { class: 'legend' }, parts.map((p) =>
      h('li', {}, h('span', { class: 'swatch', style: `--seg: var(--stage-${p.stage.ramp})` }), p.stage.name, h('b', {}, moneyShort(p.value)))));

    card.append(bar, legend);
    if (segObserver) segObserver.observe(bar);
    requestAnimationFrame(() => fitSegLabels(bar));
    return card;
  }

  function kpiRow(deals) {
    const open = deals.filter(isOpen);
    const openValue = sum(open, (d) => d.value);
    const weighted = sum(open, (d) => d.value * stageOf(d.stage).prob);
    const q0 = startOfQuarter().getTime();
    const wonQ = deals.filter((d) => d.stage === 'won' && new Date(d.closeDate).getTime() >= q0);
    const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    // Period-over-period deltas are team-wide figures, so they only show when nothing is filtered.
    const team = ui.pipe.owner === 'all';
    return h('section', { class: 'kpis', 'aria-label': 'Pipeline summary' },
      statTile('Open pipeline', moneyShort(openValue), team && S.deltas.open, plural(open.length, 'open deal')),
      statTile('Weighted forecast', moneyShort(weighted), team && S.deltas.weighted, 'By stage probability'),
      statTile('Won this quarter', moneyShort(sum(wonQ, (d) => d.value)), team && S.deltas.won, plural(wonQ.length, 'deal') + ' won'),
      stageBarCard(open));
  }

  let dragId = null;

  function dealCard(d) {
    const c = contactOf(d.contact);
    const co = companyOf(c.company);
    const due = dueInfo(d);
    const card = h('article', { class: 'deal', draggable: 'true', dataset: { id: d.id } },
      h('a', { class: 'deal-name', href: '#/contacts/' + c.id, draggable: 'false' }, d.name),
      h('p', { class: 'deal-who' }, `${co.name} · ${fullName(c)}`),
      h('div', { class: 'deal-foot' },
        h('span', { class: 'deal-value' }, money(d.value)),
        h('span', { class: 'deal-due' + (due.overdue ? ' overdue' : '') }, due.overdue && icon('alert'), due.text),
        avatar(rep(d.owner).name, 'sm')));
    card.addEventListener('dragstart', (e) => {
      dragId = d.id;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', d.id);
      card.classList.add('dragging');
    });
    card.addEventListener('dragend', () => {
      dragId = null;
      card.classList.remove('dragging');
      document.querySelectorAll('.col.drop').forEach((c2) => c2.classList.remove('drop'));
    });
    return card;
  }

  function board(deals) {
    const el = h('div', { class: 'board' });
    S.stages.filter((s) => s.board).forEach((s) => {
      const items = deals.filter((d) => d.stage === s.id)
        .sort((a, b) => (s.open ? 1 : -1) * (new Date(a.closeDate) - new Date(b.closeDate)));
      const col = h('div', { class: 'col', role: 'group', 'aria-label': `${s.name}, ${items.length} ${items.length === 1 ? 'deal' : 'deals'}` },
        h('header', { class: 'col-head' },
          stageMark(s),
          h('h2', {}, s.name),
          h('span', { class: 'col-count' }, items.length),
          h('span', { class: 'col-total' }, moneyShort(sum(items, (d) => d.value)))),
        h('div', { class: 'col-body' }, items.length ? items.map(dealCard) : h('p', { class: 'col-empty' }, 'No deals. Drop one here.')));
      col.addEventListener('dragover', (e) => {
        if (!dragId) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        col.classList.add('drop');
      });
      col.addEventListener('dragleave', (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('drop'); });
      col.addEventListener('drop', (e) => {
        e.preventDefault();
        col.classList.remove('drop');
        const id = dragId || e.dataTransfer.getData('text/plain');
        if (id) moveDeal(id, s.id);
      });
      el.append(col);
    });
    return el;
  }

  function dealTable(deals, content) {
    const sort = ui.pipe.sort;
    const get = {
      name: (d) => d.name.toLowerCase(),
      stage: (d) => S.stages.findIndex((s) => s.id === d.stage),
      value: (d) => d.value,
      owner: (d) => rep(d.owner).name,
      close: (d) => new Date(d.closeDate).getTime(),
    };
    const onSort = (key) => {
      toggleSort(sort, key);
      redraw();
      const btn = content.querySelector(`.th-btn[data-key="${key}"]`);
      if (btn) btn.focus();
    };
    const rows = sortRows(deals, sort, get, 'close').map((d) => {
      const c = contactOf(d.contact);
      const due = dueInfo(d);
      const sel = h('select', {
        class: 'stage-select', 'aria-label': 'Stage for ' + d.name, dataset: { deal: d.id },
        onchange: (e) => {
          moveDeal(d.id, e.target.value);
          const again = content.querySelector(`select[data-deal="${d.id}"]`);
          if (again) again.focus();
        },
      }, S.stages.map((s) => h('option', { value: s.id }, s.name)));
      sel.value = d.stage;
      return h('tr', {},
        h('td', {},
          h('a', { class: 'name-link', href: '#/contacts/' + c.id }, d.name),
          h('div', { class: 'sub' }, `${companyOf(c.company).name} · ${fullName(c)}`)),
        h('td', {}, sel),
        h('td', { class: 'num' }, money(d.value)),
        h('td', { class: 'hide-sm' }, rep(d.owner).name),
        h('td', {},
          h('span', { class: 'deal-due' + (due.overdue ? ' overdue' : '') }, due.overdue && icon('alert'), due.text),
          d.lostReason && h('div', { class: 'sub' }, d.lostReason)));
    });
    return h('div', { class: 'table-wrap' },
      h('table', {},
        h('thead', {}, h('tr', {},
          sortHeader('Deal', 'name', sort, onSort),
          sortHeader('Stage', 'stage', sort, onSort),
          sortHeader('Value', 'value', sort, onSort, 'num'),
          sortHeader('Owner', 'owner', sort, onSort, 'hide-sm'),
          sortHeader('Close date', 'close', sort, onSort))),
        h('tbody', {}, rows.length ? rows : h('tr', {}, h('td', { colspan: '5', class: 'muted' }, 'No deals for this rep.')))));
  }

  function viewPipeline() {
    const st = ui.pipe;
    const content = h('div', {});
    const sub = h('p', { class: 'page-sub' });

    const ownerSel = h('select', { onchange: (e) => { st.owner = e.target.value; draw(); } },
      h('option', { value: 'all' }, 'All reps'),
      S.team.map((t) => h('option', { value: t.id }, t.name)));
    ownerSel.value = st.owner;

    const modes = [['board', 'Board', 'kanban'], ['list', 'List', 'list']];
    const modeBtns = modes.map(([mode, label, ic]) => h('button', {
      type: 'button', 'aria-pressed': String(st.view === mode),
      onclick: () => {
        st.view = mode;
        modeBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(modes[i][0] === mode)));
        draw();
      },
    }, icon(ic), label));

    function draw() {
      if (segObserver) segObserver.disconnect();
      hideTip();
      const deals = S.deals.filter((d) => st.owner === 'all' || d.owner === st.owner);
      const open = deals.filter(isOpen);
      const q = Math.floor(new Date().getMonth() / 3) + 1;
      sub.textContent = `Q${q} ${new Date().getFullYear()} · ${open.length} open ${open.length === 1 ? 'deal' : 'deals'}`;
      content.replaceChildren(kpiRow(deals), st.view === 'board' ? board(deals) : dealTable(deals, content));
    }
    redraw = draw;
    draw();

    return h('div', { class: 'page' },
      h('header', { class: 'page-head' },
        h('div', {}, h('h1', {}, 'Pipeline'), sub),
        h('button', { type: 'button', class: 'btn primary', onclick: () => openDealDialog() }, icon('plus'), 'New deal')),
      h('div', { class: 'filters' },
        h('label', { class: 'filter' }, 'Owner', ownerSel),
        h('div', { class: 'toggle grow', role: 'group', 'aria-label': 'View' }, modeBtns)),
      content);
  }

  /* ------------------------------------------------------------------ *
   *  Contacts page
   * ------------------------------------------------------------------ */

  function viewContacts() {
    const st = ui.contacts;
    const thead = h('thead');
    const tbody = h('tbody');
    const count = h('span', { class: 'result-count', 'aria-live': 'polite' });

    const get = {
      name: (c) => fullName(c).toLowerCase(),
      company: (c) => companyOf(c.company).name.toLowerCase(),
      status: (c) => STATUS_ORDER.indexOf(c.status),
      owner: (c) => rep(c.owner).name,
      deals: (c) => sum(openDealsOf(c.id), (d) => d.value),
      last: (c) => { const t = lastTouch(c); return t ? new Date(t).getTime() : 0; },
    };
    const onSort = (key) => {
      toggleSort(st.sort, key);
      draw();
      const btn = thead.querySelector(`.th-btn[data-key="${key}"]`);
      if (btn) btn.focus();
    };

    function matches(c) {
      if (st.status !== 'all' && c.status !== st.status) return false;
      if (st.owner !== 'all' && c.owner !== st.owner) return false;
      const q = st.q.trim().toLowerCase();
      if (!q) return true;
      const hay = [fullName(c), c.email, c.title, companyOf(c.company).name, c.tags.join(' ')].join(' ').toLowerCase();
      return hay.includes(q);
    }

    function row(c) {
      const co = companyOf(c.company);
      const od = openDealsOf(c.id);
      const t = lastTouch(c);
      return h('tr', {
        class: 'row-link',
        onclick: (e) => { if (!e.target.closest('a, button')) location.hash = '#/contacts/' + c.id; },
      },
        h('td', {}, h('div', { class: 'person' },
          avatar(fullName(c)),
          h('div', {}, h('a', { class: 'name-link', href: '#/contacts/' + c.id }, fullName(c)), h('div', { class: 'sub' }, c.title)))),
        h('td', {}, co.name, h('div', { class: 'sub' }, co.industry || ' ')),
        h('td', {}, statusChip(c.status)),
        h('td', { class: 'hide-sm' }, rep(c.owner).name),
        h('td', { class: 'num' }, od.length
          ? [h('div', {}, moneyShort(sum(od, (d) => d.value))), h('div', { class: 'sub' }, `${od.length} open`)]
          : h('span', { class: 'muted', 'aria-label': 'No open deals' }, '—')),
        h('td', {}, t ? rel(t) : h('span', { class: 'muted' }, 'Never')));
    }

    function draw() {
      const rows = sortRows(S.contacts.filter(matches), st.sort, get, 'name');
      thead.replaceChildren(h('tr', {},
        sortHeader('Name', 'name', st.sort, onSort),
        sortHeader('Company', 'company', st.sort, onSort),
        sortHeader('Status', 'status', st.sort, onSort),
        sortHeader('Owner', 'owner', st.sort, onSort, 'hide-sm'),
        sortHeader('Open deals', 'deals', st.sort, onSort, 'num'),
        sortHeader('Last contacted', 'last', st.sort, onSort)));
      tbody.replaceChildren(...(rows.length
        ? rows.map(row)
        : [h('tr', {}, h('td', { colspan: '6', class: 'muted' }, 'No contacts match these filters.'))]));
      count.textContent = `${rows.length} of ${S.contacts.length} contacts`;
    }
    redraw = draw;
    draw();

    const statusSel = h('select', { 'aria-label': 'Status', onchange: (e) => { st.status = e.target.value; draw(); } },
      h('option', { value: 'all' }, 'All statuses'),
      STATUS_ORDER.map((s) => h('option', { value: s }, STATUS_LABEL[s])));
    statusSel.value = st.status;
    const ownerSel = h('select', { 'aria-label': 'Owner', onchange: (e) => { st.owner = e.target.value; draw(); } },
      h('option', { value: 'all' }, 'All owners'),
      S.team.map((t) => h('option', { value: t.id }, t.name)));
    ownerSel.value = st.owner;

    return h('div', { class: 'page' },
      h('header', { class: 'page-head' },
        h('div', {}, h('h1', {}, 'Contacts'), h('p', { class: 'page-sub' }, 'People across your accounts')),
        h('button', { type: 'button', class: 'btn primary', onclick: () => openContactDialog() }, icon('plus'), 'New contact')),
      h('div', { class: 'filters' },
        h('div', { class: 'search' }, icon('search'),
          h('input', {
            type: 'search', placeholder: 'Search name, company, email', 'aria-label': 'Search contacts', value: st.q, autocomplete: 'off',
            oninput: (e) => { st.q = e.target.value; draw(); },
          })),
        statusSel, ownerSel,
        h('span', { class: 'grow' }, count)),
      h('div', { class: 'table-wrap' }, h('table', {}, thead, tbody)));
  }

  /* ------------------------------------------------------------------ *
   *  Single contact page
   * ------------------------------------------------------------------ */

  function viewContact(c) {
    redraw = () => main.replaceChildren(viewContact(c));
    const co = companyOf(c.company);
    const owner = rep(c.owner);
    const touch = lastTouch(c);

    /* composer */
    const placeholders = {
      note: 'Write a note…',
      call: 'What was discussed on the call?',
      email: 'Summarize the email…',
      meeting: 'Meeting notes and next steps…',
    };
    let type = 'note';
    const text = h('textarea', { id: 'activity-text', rows: '3', required: true, placeholder: placeholders.note, 'aria-label': 'Activity details' });
    const typeInputs = Object.keys(ACT_LABEL).map((t) => h('label', {},
      h('input', {
        type: 'radio', name: 'activity-type', value: t, checked: t === 'note',
        onchange: () => { type = t; text.placeholder = placeholders[t]; },
      }),
      h('span', {}, icon(ACT_ICON[t]), ACT_LABEL[t])));
    const composer = h('form', {
      class: 'composer',
      onsubmit: (e) => {
        e.preventDefault();
        const body = text.value.trim();
        if (!body) return;
        S.activities.push({ id: nextId('a'), contact: c.id, type, by: ME, text: body, at: new Date().toISOString() });
        redraw();
        $('#activity-text').focus();
      },
    },
      h('fieldset', { class: 'types' }, h('legend', { class: 'sr' }, 'Activity type'), typeInputs),
      text,
      h('div', { class: 'composer-foot' }, h('button', { type: 'submit', class: 'btn primary' }, 'Save')));

    /* timeline */
    const acts = S.activities.filter((a) => a.contact === c.id).sort((a, b) => new Date(b.at) - new Date(a.at));
    const timeline = acts.length
      ? h('ol', { class: 'timeline' }, acts.map((a) => h('li', { class: 'tl-item' },
        h('span', { class: 'tl-icon' }, icon(ACT_ICON[a.type])),
        h('div', {},
          h('div', { class: 'tl-meta' },
            h('strong', {}, ACT_LABEL[a.type]),
            h('span', {}, rep(a.by).name),
            h('time', { datetime: a.at, title: fmtFull(a.at) }, rel(a.at))),
          h('p', { class: 'tl-text' }, a.text)))))
      : h('p', { class: 'empty' }, 'No activity yet. Log the first call, email or meeting above.');

    /* sidebar cards */
    const facts = [
      ['Email', h('a', { class: 'link', href: 'mailto:' + c.email }, c.email)],
      c.phone && ['Phone', h('a', { class: 'link', href: 'tel:' + c.phone.replace(/[^\d+]/g, '') }, c.phone)],
      ['Company', co.name],
      co.industry && ['Industry', co.industry + (co.size ? ` · ${co.size} people` : '')],
      co.city && ['Location', co.city],
      ['Owner', owner.name],
      ['Last contacted', touch ? rel(touch) : 'Never'],
      ['Added', fmtDate(c.created)],
      c.tags.length && ['Tags', h('div', { class: 'chips' }, c.tags.map((t) => h('span', { class: 'chip' }, t)))],
    ].filter(Boolean);

    const deals = S.deals.filter((d) => d.contact === c.id)
      .sort((a, b) => (isOpen(b) - isOpen(a)) || (new Date(a.closeDate) - new Date(b.closeDate)));
    const openTotal = sum(deals.filter(isOpen), (d) => d.value);
    const others = S.contacts.filter((x) => x.company === c.company && x.id !== c.id);

    return h('div', { class: 'page' },
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' },
        h('a', { href: '#/contacts' }, 'Contacts'), h('span', { 'aria-hidden': 'true' }, '/'), h('span', { 'aria-current': 'page' }, fullName(c))),

      h('section', { class: 'card profile' },
        avatar(fullName(c), 'lg'),
        h('div', {},
          h('div', { class: 'name-row' }, h('h1', {}, fullName(c)), statusChip(c.status)),
          h('p', { class: 'page-sub' }, [c.title, co.name].filter(Boolean).join(' · '))),
        h('div', { class: 'profile-actions' },
          h('a', { class: 'btn', href: 'mailto:' + c.email }, icon('mail'), 'Email'),
          c.phone && h('a', { class: 'btn', href: 'tel:' + c.phone.replace(/[^\d+]/g, '') }, icon('phone'), 'Call'),
          h('button', { type: 'button', class: 'btn primary', onclick: () => text.focus() }, icon('note'), 'Log activity'))),

      h('div', { class: 'contact-layout' },
        h('div', { class: 'stack' },
          h('section', { class: 'card', 'aria-labelledby': 'act-h' },
            h('div', { class: 'card-head' }, h('h2', { id: 'act-h' }, 'Activity'), h('span', { class: 'sub' }, `${acts.length} logged`)),
            composer,
            h('div', { class: 'card-body' }, timeline))),

        h('div', { class: 'stack' },
          h('section', { class: 'card' },
            h('div', { class: 'card-head' }, h('h2', {}, 'Details')),
            h('div', { class: 'card-body' }, h('dl', { class: 'facts' }, facts.map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])))),

          h('section', { class: 'card' },
            h('div', { class: 'card-head' },
              h('h2', {}, 'Deals', openTotal ? h('span', { class: 'sub' }, moneyShort(openTotal) + ' open') : null),
              h('button', { type: 'button', class: 'btn', onclick: () => openDealDialog(c.id) }, icon('plus'), 'Add')),
            h('div', { class: 'card-body' }, deals.length
              ? h('ul', { class: 'deal-rows' }, deals.map((d) => {
                const due = dueInfo(d);
                return h('li', { class: 'deal-row' },
                  h('div', {},
                    h('div', { class: 'deal-row-name' }, d.name),
                    h('div', { class: 'deal-row-meta' },
                      stageChip(d.stage),
                      h('span', { class: 'deal-due' + (due.overdue ? ' overdue' : '') }, due.overdue && icon('alert'), due.text),
                      d.lostReason && h('span', {}, d.lostReason))),
                  h('div', { class: 'deal-row-value' }, money(d.value)));
              }))
              : h('p', { class: 'empty' }, 'No deals yet.'))),

          others.length
            ? h('section', { class: 'card' },
              h('div', { class: 'card-head' }, h('h2', {}, 'Also at ' + co.name)),
              h('div', { class: 'card-body' }, others.map((o) => h('a', { class: 'mini-person', href: '#/contacts/' + o.id },
                avatar(fullName(o)),
                h('div', {}, h('div', { class: 'name-link' }, fullName(o)), h('div', { class: 'sub' }, o.title))))))
            : null)));
  }

  function viewNotFound() {
    return h('div', { class: 'page' },
      h('header', { class: 'page-head' }, h('div', {}, h('h1', {}, 'Not found'), h('p', { class: 'page-sub' }, 'That contact doesn’t exist.'))),
      h('a', { class: 'btn', href: '#/contacts' }, 'Back to contacts'));
  }

  /* ------------------------------------------------------------------ *
   *  Dialogs: new contact, new deal
   * ------------------------------------------------------------------ */

  const contactDlg = $('#contact-dialog');
  const contactForm = $('#contact-form');
  const dealDlg = $('#deal-dialog');
  const dealForm = $('#deal-form');

  const repOptions = () => S.team.map((t) => h('option', { value: t.id }, t.name));

  function openContactDialog() {
    contactForm.reset();
    $('#company-list').replaceChildren(...S.companies.map((co) => h('option', { value: co.name })));
    contactForm.elements.owner.replaceChildren(...repOptions());
    contactForm.elements.owner.value = ME;
    contactDlg.showModal();
    contactForm.elements.first.focus();
  }

  function openDealDialog(contactId) {
    dealForm.reset();
    const people = S.contacts.slice().sort((a, b) => fullName(a).localeCompare(fullName(b)));
    dealForm.elements.contact.replaceChildren(...people.map((p) => h('option', { value: p.id }, `${fullName(p)} — ${companyOf(p.company).name}`)));
    if (contactId) dealForm.elements.contact.value = contactId;
    dealForm.elements.owner.replaceChildren(...repOptions());
    dealForm.elements.owner.value = ME;
    dealForm.elements.stage.replaceChildren(...S.stages.filter((s) => s.open).map((s) => h('option', { value: s.id }, s.name)));
    dealForm.elements.closeDate.value = isoDate(Date.now() + 30 * DAY);
    dealDlg.showModal();
    dealForm.elements.dealName.focus();
  }

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = contactForm.elements;
    const companyName = f.company.value.trim();
    let co = S.companies.find((x) => x.name.toLowerCase() === companyName.toLowerCase());
    if (!co) {
      co = { id: nextId('co'), name: companyName, domain: '', industry: '', size: null, city: '' };
      S.companies.push(co);
    }
    const c = {
      id: nextId('c'), first: f.first.value.trim(), last: f.last.value.trim(), title: f.jobTitle.value.trim(),
      company: co.id, status: f.status.value, owner: f.owner.value, phone: f.phone.value.trim(),
      email: f.email.value.trim(), tags: [], created: new Date().toISOString(),
    };
    S.contacts.push(c);
    contactDlg.close();
    syncChrome();
    location.hash = '#/contacts/' + c.id;
    toast(`Added ${fullName(c)}`);
  });

  dealForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = dealForm.elements;
    S.deals.push({
      id: nextId('d'), name: f.dealName.value.trim(), contact: f.contact.value, owner: f.owner.value,
      stage: f.stage.value, value: Math.max(0, Number(f.amount.value) || 0),
      closeDate: new Date(f.closeDate.value + 'T12:00:00').toISOString(),
    });
    dealDlg.close();
    redraw();
    syncChrome();
    toast('Deal added');
  });

  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
  [contactDlg, dealDlg].forEach((dlg) => dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }));

  /* ------------------------------------------------------------------ *
   *  Theme
   * ------------------------------------------------------------------ */

  const root = document.documentElement;
  function syncThemeButton() {
    const dark = root.dataset.theme === 'dark';
    $('#theme-icon').replaceChildren(icon(dark ? 'sun' : 'moon'));
    $('#theme-label').textContent = dark ? 'Light mode' : 'Dark mode';
  }
  $('#theme-toggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('tern-theme', next); } catch (e) { /* private mode or blocked: the choice just won't persist */ }
    syncThemeButton();
  });
  if (window.matchMedia) {
    // Follow the OS while the user hasn't picked a theme themselves.
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      let saved = null;
      try { saved = localStorage.getItem('tern-theme'); } catch (err) { /* ignore */ }
      if (!saved) { root.dataset.theme = e.matches ? 'dark' : 'light'; syncThemeButton(); }
    });
  }

  /* ------------------------------------------------------------------ *
   *  Router
   * ------------------------------------------------------------------ */

  function route() {
    if (segObserver) segObserver.disconnect();
    hideTip();
    redraw = () => {};

    const [page, arg] = location.hash.replace(/^#\/?/, '').split('/');
    let view;
    let nav = 'pipeline';
    let title = 'Pipeline';
    if (page === 'contacts' && arg) {
      nav = 'contacts';
      const c = contactOf(decodeURIComponent(arg));
      view = c ? viewContact(c) : viewNotFound();
      title = c ? fullName(c) : 'Not found';
    } else if (page === 'contacts') {
      nav = 'contacts';
      title = 'Contacts';
      view = viewContacts();
    } else {
      view = viewPipeline();
    }

    main.replaceChildren(view);
    document.title = title + ' · Tern';
    document.querySelectorAll('.nav-item[data-nav]').forEach((a) => {
      if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    syncChrome();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------ *
   *  Start
   * ------------------------------------------------------------------ */

  document.querySelectorAll('[data-icon]').forEach((el) => el.replaceChildren(icon(el.dataset.icon)));
  syncThemeButton();
  window.addEventListener('hashchange', route);
  route();
})();

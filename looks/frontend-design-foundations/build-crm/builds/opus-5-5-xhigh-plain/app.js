/* Relay CRM: a no-build, single-file-per-concern CRM front end.
   Views: #/contacts, #/contacts/:id, #/pipeline. State lives in localStorage. */
(function () {
  'use strict';

  const SEED = window.CRM_SEED;
  const STORE_KEY = 'relay-crm:data:v1';
  const THEME_KEY = 'relay-crm:theme';
  const DAY = 86400000;
  const ME = 'r1'; // the signed-in rep

  const STAGES = [
    { id: 'lead', name: 'Lead', prob: 0.1 },
    { id: 'qualified', name: 'Qualified', prob: 0.25 },
    { id: 'proposal', name: 'Proposal', prob: 0.5 },
    { id: 'negotiation', name: 'Negotiation', prob: 0.75 },
    { id: 'won', name: 'Won', prob: 1 },
    { id: 'lost', name: 'Lost', prob: 0 },
  ];
  const OPEN_STAGES = STAGES.slice(0, 4);
  const STAGE = Object.fromEntries(STAGES.map((s) => [s.id, s]));

  const LIFECYCLE = [
    { id: 'lead', name: 'Lead', short: 'Leads' },
    { id: 'prospect', name: 'Prospect', short: 'Prospects' },
    { id: 'customer', name: 'Customer', short: 'Customers' },
    { id: 'former', name: 'Former customer', short: 'Former' },
  ];
  const LIFE = Object.fromEntries(LIFECYCLE.map((l, i) => [l.id, { ...l, order: i }]));

  const ACTIVITY = {
    note: { label: 'Note', plural: 'Notes', icon: 'note', verb: 'Save note', placeholder: (n) => `Add a note about ${n}…` },
    call: { label: 'Call', plural: 'Calls', icon: 'phone', verb: 'Log call', placeholder: (n) => `What did you and ${n} talk about?` },
    email: { label: 'Email', plural: 'Emails', icon: 'mail', verb: 'Log email', placeholder: (n) => `Summarize the email with ${n}…` },
    meeting: { label: 'Meeting', plural: 'Meetings', icon: 'users', verb: 'Log meeting', placeholder: (n) => `Meeting notes with ${n}…` },
    deal: { label: 'Deal update', plural: 'Deals', icon: 'briefcase' },
  };

  // ================================================================ dates
  const pad = (n) => String(n).padStart(2, '0');
  function parseDate(s) {
    const [y, m, d] = s.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function parseDateTime(s) {
    const d = parseDate(s);
    if (s.length > 10) {
      const [hh, mm] = s.slice(11, 16).split(':').map(Number);
      d.setHours(hh, mm);
    }
    return d;
  }
  const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const toDateTimeStr = (d) => `${toDateStr(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  function today() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
  const todayStr = () => toDateStr(today());
  function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  }
  /** Whole days from today to the given date (negative = past). */
  const daysFromToday = (s) => Math.round((parseDate(s) - today()) / DAY);

  // =========================================================== formatting
  const usdFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const usdShortFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumSignificantDigits: 3 });
  const money = (n) => usdFmt.format(n);
  const moneyShort = (n) => usdShortFmt.format(n);
  const plural = (n, word) => (n === 1 ? word : word + 's');
  const sum = (deals) => deals.reduce((t, d) => t + d.value, 0);

  function fmtDate(s) {
    const d = typeof s === 'string' ? parseDate(s) : s;
    const opts = { month: 'short', day: 'numeric' };
    if (d.getFullYear() !== today().getFullYear()) opts.year = 'numeric';
    return d.toLocaleDateString('en-US', opts);
  }
  const fmtLongDate = (s) => parseDate(s).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  function relDay(s) {
    const n = daysFromToday(s);
    if (n === 0) return 'Today';
    if (n === -1) return 'Yesterday';
    if (n === 1) return 'Tomorrow';
    if (n < 0 && n > -7) return `${-n}d ago`;
    if (n < 0 && n > -30) return `${Math.floor(-n / 7)}w ago`;
    if (n > 0 && n < 7) return `In ${n}d`;
    return fmtDate(s);
  }
  function dueLabel(s) {
    const n = daysFromToday(s);
    return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : fmtDate(s);
  }
  function fmtDateTime(s) {
    const n = daysFromToday(s);
    const day = n === 0 ? 'Today' : n === -1 ? 'Yesterday' : fmtDate(s);
    if (s.length <= 10) return day;
    return `${day}, ${parseDateTime(s).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
  }

  // ================================================================= data
  const DATE_FIELDS = {
    contacts: ['createdAt'],
    deals: ['createdAt', 'stageChangedAt', 'closeDate', 'closedAt'],
    activities: ['at'],
    tasks: ['due'],
  };

  /** Fresh copy of the seed with every date shifted so "seed today" lands on real today. */
  function freshData() {
    const data = JSON.parse(JSON.stringify(SEED.data));
    const shift = Math.round((today() - parseDate(SEED.today)) / DAY);
    if (shift) {
      for (const [table, fields] of Object.entries(DATE_FIELDS)) {
        for (const row of data[table]) {
          for (const f of fields) {
            const v = row[f];
            if (!v) continue;
            row[f] = v.length > 10
              ? toDateTimeStr(addDays(parseDateTime(v), shift))
              : toDateStr(addDays(parseDate(v), shift));
          }
        }
      }
    }
    return data;
  }
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.contacts) && Array.isArray(parsed.deals)) return parsed;
      }
    } catch (e) { /* storage unavailable or corrupt: fall back to seed */ }
    return freshData();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) { /* in-memory only */ }
  }

  let db = load();

  const byId = (arr, id) => arr.find((x) => x.id === id);
  const contactOf = (id) => byId(db.contacts, id);
  const companyOf = (id) => byId(db.companies, id);
  const repOf = (id) => byId(db.reps, id);
  const dealOf = (id) => byId(db.deals, id);
  const fullName = (c) => `${c.first} ${c.last}`;
  const isOpen = (d) => d.stage !== 'won' && d.stage !== 'lost';
  const daysInStage = (d) => -daysFromToday(d.stageChangedAt || d.createdAt);
  let idSeq = Date.now();
  const newId = (prefix) => prefix + (idSeq++).toString(36);

  function lastActivityMap() {
    const m = new Map();
    for (const a of db.activities) {
      const cur = m.get(a.contactId);
      if (!cur || a.at > cur.at) m.set(a.contactId, a);
    }
    return m;
  }

  function addActivity(contactId, type, title, body) {
    const a = { id: newId('a'), contactId, type, title, body, authorId: ME, at: toDateTimeStr(new Date()) };
    db.activities.push(a);
    return a;
  }

  // ========================================================== UI state
  const ui = {
    contacts: { q: '', stage: 'all', owner: 'all', sort: 'name', dir: 1 },
    pipeline: { q: '', owner: 'all' },
    contactOrder: null, // ids in the order last shown on the contacts list
    timeline: 'all',
    composerType: 'note',
    drafts: {},
    dragId: null,
    openDealId: null,
  };

  // ======================================================= DOM helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const cx = (...parts) => parts.filter(Boolean).join(' ');

  function append(el, kids) {
    for (const k of kids.flat(Infinity)) {
      if (k == null || k === false || k === true) continue;
      el.append(k instanceof Node ? k : String(k));
    }
  }
  function setProps(el, props) {
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'class') el.setAttribute('class', v);
      else if (k === 'value' || k === 'checked') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  /** Create an element. Children are appended before props so `value` works on <select>. */
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    append(el, kids);
    if (props) setProps(el, props);
    return el;
  }
  function s(tag, props, ...kids) {
    const el = document.createElementNS(SVG_NS, tag);
    append(el, kids);
    if (props) setProps(el, props);
    return el;
  }

  const ICONS = {
    users: [['circle', { cx: 9, cy: 8, r: 3.5 }], ['path', { d: 'M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6' }], ['path', { d: 'M15.5 4.6a3.5 3.5 0 0 1 0 6.8M18 14.4c2.1.7 3.5 2.7 3.5 5.6' }]],
    kanban: [['rect', { x: 3, y: 4, width: 5, height: 16, rx: 1.5 }], ['rect', { x: 10, y: 4, width: 5, height: 11, rx: 1.5 }], ['rect', { x: 17, y: 4, width: 4, height: 7, rx: 1.5 }]],
    search: [['circle', { cx: 11, cy: 11, r: 7 }], ['path', { d: 'M16.5 16.5L21 21' }]],
    plus: [['path', { d: 'M12 5v14M5 12h14' }]],
    phone: [['path', { d: 'M5 4h3.5l1.5 4.5-2.2 1.4a11 11 0 0 0 5.3 5.3l1.4-2.2 4.5 1.5V18a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z' }]],
    mail: [['rect', { x: 3, y: 5, width: 18, height: 14, rx: 2 }], ['path', { d: 'M3.5 6.5l8.5 6.5 8.5-6.5' }]],
    calendar: [['rect', { x: 3.5, y: 5, width: 17, height: 15.5, rx: 2 }], ['path', { d: 'M3.5 10h17M8 3v4M16 3v4' }]],
    note: [['path', { d: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z' }], ['path', { d: 'M14 3v5h5M9 13h6M9 17h4' }]],
    briefcase: [['rect', { x: 3, y: 7, width: 18, height: 13, rx: 2 }], ['path', { d: 'M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7M3 13h18' }]],
    check: [['path', { d: 'M5 12.5l4.5 4.5L19 7.5' }]],
    x: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
    chevronLeft: [['path', { d: 'M15 18l-6-6 6-6' }]],
    chevronRight: [['path', { d: 'M9 18l6-6-6-6' }]],
    sun: [['circle', { cx: 12, cy: 12, r: 4 }], ['path', { d: 'M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4' }]],
    moon: [['path', { d: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z' }]],
    arrowUp: [['path', { d: 'M12 19V5M6 11l6-6 6 6' }]],
    arrowDown: [['path', { d: 'M12 5v14M6 13l6 6 6-6' }]],
    sort: [['path', { d: 'M8 9l4-4 4 4M8 15l4 4 4-4' }]],
    clock: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 7v5l3 2' }]],
    alert: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 7.5v5.5M12 16.5v.01' }]],
    reset: [['path', { d: 'M4 12a8 8 0 1 0 2.4-5.7L4 8.5' }], ['path', { d: 'M4 4v4.5h4.5' }]],
  };
  function icon(name, size = 16) {
    const el = s('svg', {
      class: 'icon', width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false',
    });
    for (const [tag, attrs] of ICONS[name] || []) el.append(s(tag, attrs));
    return el;
  }

  /** Run a DOM rebuild and put focus back on the element with the same data-fkey. */
  function preserveFocus(fn) {
    const active = document.activeElement;
    const key = active && active.dataset ? active.dataset.fkey : null;
    fn();
    if (!key) return;
    const el = document.querySelector(`[data-fkey="${CSS.escape(key)}"]`);
    if (el && el !== document.activeElement) el.focus({ preventScroll: true });
  }

  // ======================================================= components
  const initials = (name) => name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  function hashStr(str) {
    let x = 0;
    for (const ch of str) x = (x * 31 + ch.charCodeAt(0)) | 0;
    return Math.abs(x);
  }
  const contactAvatar = (c, size = 'md') =>
    h('span', { class: `avatar avatar--${size} tint-${hashStr(c.id + c.last) % 6}`, 'aria-hidden': 'true' }, initials(fullName(c)));
  const repAvatar = (r, size = 'sm') =>
    h('span', { class: `avatar avatar--${size} rep-${r.color}`, title: r.name, 'aria-hidden': 'true' }, initials(r.name));

  function stageMark(id) {
    if (id === 'won') return h('span', { class: 'stage-mark stage-mark--won' }, icon('check', 12));
    if (id === 'lost') return h('span', { class: 'stage-mark stage-mark--lost' }, icon('x', 12));
    return h('span', { class: `dot stage-dot--${id}` });
  }
  const stageChip = (id) => h('span', { class: `chip chip--${id}` }, stageMark(id), STAGE[id].name);
  const lifecycleChip = (id) => h('span', { class: 'chip' }, h('span', { class: `dot life-dot--${id}` }), LIFE[id].name);

  function btn(label, { onClick, variant = 'default', iconName, href, type = 'button', attrs = {} } = {}) {
    const kids = [iconName && icon(iconName), label && h('span', null, label)];
    const cls = cx('btn', `btn--${variant}`, !label && 'btn--icon');
    if (href) return h('a', { class: cls, href, ...attrs }, kids);
    return h('button', { class: cls, type, onclick: onClick, ...attrs }, kids);
  }

  function segmented(name, options, value, onChange, label) {
    return h('div', { class: 'seg', role: 'group', 'aria-label': label },
      options.map((o) => h('button', {
        type: 'button', class: 'seg-btn', 'aria-pressed': String(o.value === value),
        'data-fkey': `seg-${name}-${o.value}`, onclick: () => onChange(o.value),
      }, o.lead, h('span', null, o.label), o.count != null && h('span', { class: 'seg-count' }, o.count))));
  }

  function searchBox(fkey, placeholder, value, onInput) {
    return h('div', { class: 'search' },
      icon('search'),
      h('input', {
        class: 'input search-input', type: 'search', placeholder, value, 'aria-label': placeholder,
        'data-fkey': fkey, 'data-search': '', oninput: (e) => onInput(e.target.value),
      }),
      h('kbd', { class: 'search-kbd', 'aria-hidden': 'true' }, '/'));
  }

  function selectEl(options, value, props = {}) {
    return h('select', { class: 'input select', value, ...props },
      options.map((o) => h('option', { value: o.value }, o.label)));
  }
  const repOptions = () => db.reps.map((r) => ({ value: r.id, label: r.name }));

  function field(label, control, { wide } = {}) {
    if (!control.id) control.id = newId('f');
    return h('div', { class: cx('field', wide && 'field--wide') },
      h('label', { class: 'field-label', for: control.id }, label), control);
  }

  function pageHeader(title, sub, ...actions) {
    return h('header', { class: 'page-head' },
      h('div', null, h('h1', { class: 'page-title', tabindex: -1 }, title), sub),
      h('div', { class: 'page-actions' }, actions));
  }

  function emptyState(title, text, action) {
    return h('div', { class: 'empty' }, h('p', { class: 'empty-title' }, title), text && h('p', null, text), action);
  }

  function statTile({ label, value, delta, foot, trend, compact }) {
    return h('div', { class: cx('stat', compact && 'stat--compact') },
      h('div', { class: 'stat-label' }, label),
      h('div', { class: 'stat-main' }, h('div', { class: 'stat-value' }, value), trend),
      (delta || foot) && h('div', { class: 'stat-foot' }, delta, foot && h('span', { class: 'stat-note' }, foot)));
  }

  /** Signed change vs a named period. Up is good for every metric we show. */
  function deltaEl(diff, text, vs) {
    if (diff == null || !isFinite(diff)) return null;
    const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
    return h('span', { class: `delta delta--${dir}` },
      dir !== 'flat' && icon(dir === 'up' ? 'arrowUp' : 'arrowDown', 12),
      h('span', { class: 'delta-val' }, text),
      h('span', { class: 'delta-vs' }, vs));
  }

  /** 12-point sparkline with crosshair hover, keyboard stepping and a screen-reader table. */
  function sparkline(points, { label, format }) {
    const W = 120, H = 40, P = 5;
    const last = points.length - 1;
    const max = Math.max(1, ...points.map((p) => p.value));
    const step = (W - 2 * P) / last;
    const X = (i) => P + i * step;
    const Y = (v) => H - P - (v / max) * (H - 2 * P);

    const cursor = s('line', { class: 'spark-cursor', x1: 0, x2: 0, y1: 1, y2: H - P, visibility: 'hidden' });
    const hoverDot = s('circle', { class: 'spark-dot', r: 4, visibility: 'hidden' });
    const tip = h('div', { class: 'spark-tip', hidden: true });
    const svgEl = s('svg', {
      class: 'spark-svg', width: W, height: H, viewBox: `0 0 ${W} ${H}`, tabindex: 0, role: 'img', 'aria-label': label,
    },
      s('line', { class: 'spark-base', x1: P, x2: W - P, y1: H - P, y2: H - P }),
      s('path', { class: 'spark-line', d: points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.value).toFixed(1)}`).join('') }),
      cursor,
      s('circle', { class: 'spark-dot', cx: X(last), cy: Y(points[last].value), r: 4 }),
      hoverDot);

    let active = null;
    function show(i) {
      active = i;
      const p = points[i];
      for (const a of ['x1', 'x2']) cursor.setAttribute(a, X(i));
      cursor.setAttribute('visibility', 'visible');
      hoverDot.setAttribute('cx', X(i));
      hoverDot.setAttribute('cy', Y(p.value));
      hoverDot.setAttribute('visibility', i === last ? 'hidden' : 'visible');
      tip.replaceChildren(h('strong', null, format(p.value)), h('span', null, p.label));
      tip.style.left = `${X(i)}px`;
      tip.dataset.align = i <= 2 ? 'start' : i >= last - 2 ? 'end' : 'center';
      tip.hidden = false;
    }
    function hide() {
      active = null;
      cursor.setAttribute('visibility', 'hidden');
      hoverDot.setAttribute('visibility', 'hidden');
      tip.hidden = true;
    }
    svgEl.addEventListener('pointermove', (e) => {
      const r = svgEl.getBoundingClientRect();
      show(Math.max(0, Math.min(last, Math.round((e.clientX - r.left - P) / step))));
    });
    svgEl.addEventListener('pointerleave', () => { if (document.activeElement !== svgEl) hide(); });
    svgEl.addEventListener('focus', () => show(active ?? last));
    svgEl.addEventListener('blur', hide);
    svgEl.addEventListener('keydown', (e) => {
      let i = active ?? last;
      if (e.key === 'ArrowLeft') i -= 1;
      else if (e.key === 'ArrowRight') i += 1;
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = last;
      else return;
      e.preventDefault();
      show(Math.max(0, Math.min(last, i)));
    });

    const table = h('table', { class: 'sr-only' },
      h('caption', null, label),
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Month'), h('th', { scope: 'col' }, 'Value'))),
      h('tbody', null, points.map((p) => h('tr', null, h('th', { scope: 'row' }, p.label), h('td', null, format(p.value))))));
    return h('div', { class: 'spark' }, svgEl, tip, table);
  }

  // =========================================================== toasts
  // Held by reference: the host is moved into an open modal dialog so it stays
  // interactive (everything outside a modal dialog is inert).
  const toastsEl = document.getElementById('toasts');
  function toastHost() {
    const parent = $('dialog[open]') || document.body;
    if (toastsEl.parentNode !== parent) parent.append(toastsEl);
    return toastsEl;
  }
  /** Replace a dialog's content without dropping the toast host if it lives there. */
  function setDialogContent(dlg, content) {
    const hadToasts = toastsEl.parentNode === dlg;
    dlg.replaceChildren(content);
    if (hadToasts) dlg.append(toastsEl);
  }
  function toast(message, action) {
    const host = toastHost();
    let timer;
    const el = h('div', { class: 'toast' },
      h('span', { class: 'toast-msg' }, message),
      action && h('button', { type: 'button', class: 'toast-action', onclick: () => { action.run(); remove(); } }, action.label));
    function remove() {
      clearTimeout(timer);
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 200);
    }
    timer = setTimeout(remove, action ? 7000 : 4000);
    host.append(el);
    while (host.children.length > 3) host.firstElementChild.remove();
  }

  // ======================================================== mutations
  function moveDeal(id, stageId) {
    const d = dealOf(id);
    if (!d || d.stage === stageId) return;
    const prev = { stage: d.stage, stageChangedAt: d.stageChangedAt, closedAt: d.closedAt, lostReason: d.lostReason };
    d.stage = stageId;
    d.stageChangedAt = todayStr();
    if (isOpen(d)) {
      d.closedAt = null;
      d.lostReason = null;
    } else {
      d.closedAt = todayStr();
    }
    const title = stageId === 'won' ? 'Deal won' : stageId === 'lost' ? 'Deal lost' : `Deal moved to ${STAGE[stageId].name}`;
    const act = addActivity(d.contactId, 'deal', title, `${d.name} · ${money(d.value)}`);
    commit();
    toast(`“${d.name}” moved to ${STAGE[stageId].name}`, {
      label: 'Undo',
      run: () => {
        Object.assign(d, prev);
        db.activities = db.activities.filter((a) => a !== act);
        commit();
      },
    });
  }

  function updateDeal(d, patch) {
    Object.assign(d, patch);
    commit();
  }

  function updateContact(c, patch) {
    Object.assign(c, patch);
    commit();
  }

  /** Persist, then redraw the current view and the deal drawer if it is open. */
  function commit() {
    save();
    rerender();
    if ($('#drawer').open) renderDrawer();
  }

  // ===================================================== contacts view
  const CONTACT_COLS = [
    { key: 'name', label: 'Name' },
    { key: 'company', label: 'Company', cls: 'col-company' },
    { key: 'stage', label: 'Stage' },
    { key: 'owner', label: 'Owner', cls: 'col-owner' },
    { key: 'value', label: 'Open deals', num: true, desc: true },
    { key: 'activity', label: 'Last activity', cls: 'col-activity', desc: true },
  ];

  function matchContact(c, q) {
    if (!q) return true;
    const co = companyOf(c.companyId);
    const hay = `${c.first} ${c.last} ${c.email || ''} ${c.title || ''} ${co ? co.name : ''}`.toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every((t) => hay.includes(t));
  }

  function openValueMap() {
    const m = new Map();
    for (const d of db.deals) {
      if (!isOpen(d)) continue;
      const cur = m.get(d.contactId) || { value: 0, count: 0 };
      cur.value += d.value;
      cur.count += 1;
      m.set(d.contactId, cur);
    }
    return m;
  }

  function defaultContactOrder() {
    return [...db.contacts].sort((a, b) => fullName(a).localeCompare(fullName(b))).map((c) => c.id);
  }

  function viewContacts(root) {
    document.title = 'Contacts · Relay';
    const st = ui.contacts;
    const sub = h('p', { class: 'page-sub' });
    const stageHost = h('div', { class: 'toolbar-group' });
    const tableHost = h('div', { class: 'card table-card' });
    const ownerSel = selectEl([{ value: 'all', label: 'All owners' }, ...repOptions()], st.owner, {
      'aria-label': 'Filter by owner', 'data-fkey': 'contacts-owner',
      onchange: (e) => { st.owner = e.target.value; update(); },
    });

    root.append(
      pageHeader('Contacts', sub, btn('New contact', { variant: 'primary', iconName: 'plus', onClick: openContactForm })),
      h('div', { class: 'toolbar' },
        searchBox('contacts-search', 'Search contacts', st.q, (v) => { st.q = v; update(); }),
        stageHost, ownerSel),
      tableHost);

    function update() {
      preserveFocus(() => {
        const last = lastActivityMap();
        const openVals = openValueMap();
        const base = db.contacts.filter((c) => (st.owner === 'all' || c.ownerId === st.owner) && matchContact(c, st.q));
        const rows = base.filter((c) => st.stage === 'all' || c.stage === st.stage);

        const nameKey = (c) => fullName(c).toLowerCase();
        const keyFns = {
          name: nameKey,
          company: (c) => (companyOf(c.companyId)?.name || '').toLowerCase(),
          stage: (c) => LIFE[c.stage]?.order ?? 9,
          owner: (c) => repOf(c.ownerId)?.name || '',
          value: (c) => openVals.get(c.id)?.value || 0,
          activity: (c) => last.get(c.id)?.at || '',
        };
        const key = keyFns[st.sort] || nameKey;
        rows.sort((a, b) => {
          const ka = key(a), kb = key(b);
          const r = ka < kb ? -1 : ka > kb ? 1 : 0;
          return r * st.dir || nameKey(a).localeCompare(nameKey(b));
        });
        ui.contactOrder = rows.map((c) => c.id);

        const companyCount = new Set(db.contacts.map((c) => c.companyId)).size;
        sub.textContent = rows.length === db.contacts.length
          ? `${db.contacts.length} people at ${companyCount} companies`
          : `Showing ${rows.length} of ${db.contacts.length}`;

        stageHost.replaceChildren(segmented('cstage',
          [{ value: 'all', label: 'All', count: base.length },
            ...LIFECYCLE.map((l) => ({ value: l.id, label: l.short, count: base.filter((c) => c.stage === l.id).length }))],
          st.stage, (v) => { st.stage = v; update(); }, 'Filter by lifecycle stage'));

        tableHost.replaceChildren(rows.length
          ? contactsTable(rows, last, openVals)
          : emptyState('No contacts match', 'Try a different search, or clear the filters.',
            btn('Clear filters', { onClick: () => { Object.assign(st, { q: '', stage: 'all', owner: 'all' }); rerender(); } })));
      });
    }

    function contactsTable(rows, last, openVals) {
      const head = CONTACT_COLS.map((col) => {
        const active = st.sort === col.key;
        return h('th', {
          scope: 'col', class: cx(col.num && 'num', col.cls),
          'aria-sort': active ? (st.dir > 0 ? 'ascending' : 'descending') : null,
        }, h('button', {
          type: 'button', class: cx('th-sort', active && 'is-active'), 'data-fkey': `sort-${col.key}`,
          onclick: () => {
            if (active) st.dir = -st.dir;
            else { st.sort = col.key; st.dir = col.desc ? -1 : 1; }
            update();
          },
        }, col.label, icon(active ? (st.dir > 0 ? 'arrowUp' : 'arrowDown') : 'sort', 12)));
      });

      const body = rows.map((c) => {
        const co = companyOf(c.companyId);
        const r = repOf(c.ownerId);
        const ov = openVals.get(c.id);
        const la = last.get(c.id);
        return h('tr', { onclick: (e) => { if (!e.target.closest('a, button')) location.hash = `#/contacts/${c.id}`; } },
          h('td', null, h('div', { class: 'cell-person' }, contactAvatar(c, 'sm'),
            h('div', { class: 'cell-stack' },
              h('a', { class: 'row-link', href: `#/contacts/${c.id}` }, fullName(c)),
              h('span', { class: 'cell-sub' }, c.title || c.email || '')))),
          h('td', { class: 'col-company' }, h('div', { class: 'cell-stack' },
            h('span', null, co ? co.name : '—'), co && co.city && h('span', { class: 'cell-sub' }, co.city))),
          h('td', null, lifecycleChip(c.stage)),
          h('td', { class: 'col-owner' }, r && h('span', { class: 'cell-owner' }, repAvatar(r, 'xs'), r.name)),
          h('td', { class: 'num' }, ov
            ? h('div', { class: 'cell-stack' }, h('span', { class: 'strong' }, money(ov.value)),
              h('span', { class: 'cell-sub' }, `${ov.count} open ${plural(ov.count, 'deal')}`))
            : h('span', { class: 'muted' }, '—')),
          h('td', { class: 'col-activity' }, la
            ? h('div', { class: 'cell-stack' }, h('span', { title: fmtDateTime(la.at) }, relDay(la.at)),
              h('span', { class: 'cell-sub' }, ACTIVITY[la.type]?.label || ''))
            : h('span', { class: 'muted' }, 'None yet')));
      });

      return h('table', { class: 'table' },
        h('caption', { class: 'sr-only' }, 'Contacts. Column headers are sortable.'),
        h('thead', null, h('tr', null, head)),
        h('tbody', null, body));
    }

    update();
  }

  // ===================================================== pipeline view
  function matchDeal(d, q) {
    if (!q) return true;
    const c = contactOf(d.contactId);
    const co = c && companyOf(c.companyId);
    const hay = `${d.name} ${c ? fullName(c) : ''} ${co ? co.name : ''}`.toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every((t) => hay.includes(t));
  }

  function monthlyWon(deals) {
    const t = today();
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(t.getFullYear(), t.getMonth() - i, 1);
      months.push({ y: d.getFullYear(), m: d.getMonth(), value: 0, label: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) });
    }
    months[11].label += ' (to date)';
    for (const d of deals) {
      if (d.stage !== 'won' || !d.closedAt) continue;
      const c = parseDate(d.closedAt);
      const slot = months.find((m) => m.y === c.getFullYear() && m.m === c.getMonth());
      if (slot) slot.value += d.value;
    }
    return months;
  }

  function kpiTiles(deals) {
    const open = deals.filter(isOpen);
    const weighted = open.reduce((t, d) => t + d.value * STAGE[d.stage].prob, 0);
    const closed = deals.filter((d) => !isOpen(d) && d.closedAt);
    const ago = (d) => -daysFromToday(d.closedAt);
    const cur = closed.filter((d) => ago(d) >= 0 && ago(d) < 90);
    const prev = closed.filter((d) => ago(d) >= 90 && ago(d) < 180);
    const won = (arr) => arr.filter((d) => d.stage === 'won');
    const lost = (arr) => arr.filter((d) => d.stage === 'lost');
    const rate = (arr) => (arr.length ? won(arr).length / arr.length : null);

    const wonCur = sum(won(cur));
    const wonPrev = sum(won(prev));
    const wonDiff = wonPrev ? (wonCur - wonPrev) / wonPrev : null;
    const rateCur = rate(cur);
    const ratePrev = rate(prev);
    const rateDiff = rateCur != null && ratePrev != null ? Math.round((rateCur - ratePrev) * 100) : null;

    const months = monthlyWon(deals);
    const peak = months.reduce((a, b) => (b.value > a.value ? b : a));
    const signed = (n, unit) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${Math.abs(n)}${unit}`;

    return [
      statTile({ label: 'Open pipeline', value: moneyShort(sum(open)), foot: `${open.length} open ${plural(open.length, 'deal')}` }),
      statTile({ label: 'Weighted forecast', value: moneyShort(weighted), foot: 'Deal value × stage probability' }),
      statTile({
        label: 'Won, last 90 days',
        value: moneyShort(wonCur),
        delta: wonDiff == null ? null : deltaEl(wonDiff, signed(Math.round(wonDiff * 100), '%'), 'vs prior 90 days'),
        foot: wonDiff == null ? `${won(cur).length} ${plural(won(cur).length, 'deal')}` : null,
        trend: sparkline(months, {
          label: peak.value
            ? `Won revenue by month, last 12 months. Peak ${peak.label}, ${money(peak.value)}.`
            : 'Won revenue by month, last 12 months. Nothing won in this period.',
          format: money,
        }),
      }),
      statTile({
        label: 'Win rate, last 90 days',
        value: rateCur == null ? '—' : `${Math.round(rateCur * 100)}%`,
        delta: rateDiff == null ? null : deltaEl(rateDiff, signed(rateDiff, ' pts'), 'vs prior 90 days'),
        foot: `${won(cur).length} won · ${lost(cur).length} lost`,
      }),
    ];
  }

  function viewPipeline(root) {
    document.title = 'Pipeline · Relay';
    const st = ui.pipeline;
    const sub = h('p', { class: 'page-sub' });
    const ownerHost = h('div', { class: 'toolbar-group' });
    const kpiHost = h('section', { class: 'kpis', 'aria-label': 'Pipeline summary' });
    const boardHost = h('div', { class: 'board', 'data-scroll-key': 'board' });

    root.append(
      pageHeader('Pipeline', sub, btn('New deal', { variant: 'primary', iconName: 'plus', onClick: () => openDealForm() })),
      h('div', { class: 'toolbar' },
        searchBox('pipeline-search', 'Search deals', st.q, (v) => { st.q = v; update(); }),
        ownerHost),
      kpiHost,
      h('p', { class: 'board-hint' }, 'Drag a card to change its stage, or open it to edit.'),
      boardHost);

    function update() {
      preserveFocus(() => {
        const deals = db.deals.filter((d) => (st.owner === 'all' || d.ownerId === st.owner) && matchDeal(d, st.q));
        const open = deals.filter(isOpen);
        sub.textContent = `${open.length} open ${plural(open.length, 'deal')} worth ${money(sum(open))}`;

        ownerHost.replaceChildren(segmented('powner',
          [{ value: 'all', label: 'Everyone' },
            ...db.reps.map((r) => ({ value: r.id, label: r.name.split(' ')[0], lead: repAvatar(r, 'xs') }))],
          st.owner, (v) => { st.owner = v; update(); }, 'Filter by deal owner'));

        kpiHost.replaceChildren(...kpiTiles(deals));

        const scrollLeft = boardHost.scrollLeft;
        boardHost.replaceChildren(...STAGES.map((stage) => boardColumn(stage, deals)));
        boardHost.scrollLeft = scrollLeft;
      });
    }
    update();
  }

  function boardColumn(stage, deals) {
    const closedStage = stage.id === 'won' || stage.id === 'lost';
    let list = deals.filter((d) => d.stage === stage.id);
    if (closedStage) {
      list = list.filter((d) => d.closedAt && -daysFromToday(d.closedAt) < 30)
        .sort((a, b) => b.closedAt.localeCompare(a.closedAt));
    } else {
      list.sort((a, b) => a.closeDate.localeCompare(b.closeDate));
    }

    const col = h('section', {
      class: `col col--${stage.id}`,
      'aria-label': `${stage.name}: ${list.length} ${plural(list.length, 'deal')}`,
      ondragover: (e) => {
        if (!ui.dragId) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        col.classList.add('is-over');
      },
      ondragleave: (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('is-over'); },
      ondrop: (e) => {
        e.preventDefault();
        const id = ui.dragId;
        endDrag();
        if (id) moveDeal(id, stage.id);
      },
    },
      h('header', { class: 'col-head' },
        h('div', { class: 'col-title' }, stageMark(stage.id), h('h2', null, stage.name), h('span', { class: 'col-count' }, list.length)),
        h('div', { class: 'col-sub' },
          h('span', { class: 'col-total' }, money(sum(list))),
          closedStage ? ' · last 30 days' : ` · ${Math.round(stage.prob * 100)}% likely`)),
      h('div', { class: 'col-body' }, list.length
        ? list.map(dealCard)
        : h('div', { class: 'col-empty' }, closedStage ? 'Nothing closed in the last 30 days' : 'No deals in this stage')));
    return col;
  }

  function endDrag() {
    ui.dragId = null;
    document.body.classList.remove('is-dragging');
    $$('.col.is-over').forEach((c) => c.classList.remove('is-over'));
    $$('.deal-card.is-dragging').forEach((c) => c.classList.remove('is-dragging'));
  }

  function dealCard(d) {
    const c = contactOf(d.contactId);
    const co = c && companyOf(c.companyId);
    const r = repOf(d.ownerId);
    const open = isOpen(d);
    const overdue = open && daysFromToday(d.closeDate) < 0;
    const stale = open && daysInStage(d) >= 30;
    const when = open
      ? `${overdue ? 'overdue, ' : ''}expected close ${fmtDate(d.closeDate)}`
      : `${STAGE[d.stage].name.toLowerCase()} ${fmtDate(d.closedAt)}`;

    const card = h('div', {
      class: cx('deal-card', overdue && 'is-overdue'),
      role: 'button', tabindex: 0, draggable: 'true',
      'data-fkey': `deal-${d.id}`, 'data-deal-id': d.id,
      'aria-label': `${d.name}, ${co ? co.name : ''}, ${money(d.value)}, ${when}${r ? ', owner ' + r.name : ''}`,
      onclick: () => openDeal(d.id),
      onkeydown: (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDeal(d.id); }
      },
      ondragstart: (e) => {
        ui.dragId = d.id;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', d.id);
        card.classList.add('is-dragging');
        document.body.classList.add('is-dragging');
      },
      ondragend: endDrag,
    },
      h('div', { class: 'deal-name' }, d.name),
      h('div', { class: 'deal-sub' }, co ? co.name : '—', c && ` · ${fullName(c)}`),
      h('div', { class: 'deal-meta' },
        h('span', { class: 'deal-value' }, money(d.value)),
        open
          ? h('span', { class: cx('deal-date', overdue && 'is-overdue'), title: `Expected close ${fmtLongDate(d.closeDate)}` },
            icon(overdue ? 'alert' : 'calendar', 13), overdue ? `Overdue · ${fmtDate(d.closeDate)}` : fmtDate(d.closeDate))
          : h('span', { class: 'deal-date', title: `Closed ${fmtLongDate(d.closedAt)}` }, icon('clock', 13), fmtDate(d.closedAt)),
        r && repAvatar(r, 'xs')),
      stale && h('div', { class: 'deal-stale' }, icon('clock', 12), `${daysInStage(d)} days in ${STAGE[d.stage].name}`));
    return card;
  }

  // ======================================================= deal drawer
  function openDeal(id) {
    if (!dealOf(id)) return;
    ui.openDealId = id;
    renderDrawer();
    const dlg = $('#drawer');
    if (!dlg.open) dlg.showModal();
  }

  function renderDrawer() {
    const dlg = $('#drawer');
    const d = dealOf(ui.openDealId);
    if (!d) { if (dlg.open) dlg.close(); return; }
    preserveFocus(() => setDialogContent(dlg, drawerContent(d)));
  }

  function drawerContent(d) {
    const dlg = $('#drawer');
    const c = contactOf(d.contactId);
    const co = c && companyOf(c.companyId);
    const open = isOpen(d);
    const idx = OPEN_STAGES.findIndex((x) => x.id === d.stage);

    const stepBtn = (st, i) => h('button', {
      type: 'button',
      class: cx('stage-step', (d.stage === 'won' || (idx >= 0 && i <= idx)) && 'is-reached'),
      'aria-pressed': String(d.stage === st.id), 'data-fkey': `dstage-${st.id}`,
      onclick: () => moveDeal(d.id, st.id),
    }, st.name);
    const closeBtn = (st) => h('button', {
      type: 'button', class: `stage-close-btn stage-close-btn--${st.id}`,
      'aria-pressed': String(d.stage === st.id), 'data-fkey': `dstage-${st.id}`,
      onclick: () => moveDeal(d.id, st.id),
    }, stageMark(st.id), d.stage === st.id ? st.name : `Mark ${st.name.toLowerCase()}`);

    const valueIn = h('input', {
      class: 'input', type: 'number', min: 0, step: 500, inputmode: 'numeric', value: d.value, 'data-fkey': 'dval',
      onchange: (e) => updateDeal(d, { value: Math.max(0, Math.round(Number(e.target.value) || 0)) }),
    });
    const dateIn = h('input', {
      class: 'input', type: 'date', value: open ? d.closeDate : d.closedAt, 'data-fkey': 'ddate', required: true,
      onchange: (e) => {
        if (!e.target.value) return;
        updateDeal(d, open ? { closeDate: e.target.value } : { closedAt: e.target.value, closeDate: e.target.value });
      },
    });
    const ownerIn = selectEl(repOptions(), d.ownerId, { 'data-fkey': 'downer', onchange: (e) => updateDeal(d, { ownerId: e.target.value }) });

    const prob = STAGE[d.stage].prob;
    const kv = (label, value) => h('div', { class: 'kv' }, h('dt', null, label), h('dd', null, value));

    return h('div', { class: 'sheet' },
      h('header', { class: 'sheet-head' },
        h('div', { class: 'sheet-heading' },
          h('div', { class: 'eyebrow' }, 'Deal'),
          h('h2', { class: 'sheet-title', id: 'drawer-title' }, d.name),
          h('p', { class: 'sheet-sub' }, co ? co.name : '', c && [co ? ' · ' : '', h('a', { href: `#/contacts/${c.id}`, onclick: () => dlg.close() }, fullName(c))])),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: () => dlg.close() }, icon('x', 18))),
      h('div', { class: 'sheet-body' },
        h('div', null,
          h('div', { class: 'sheet-amount' }, money(d.value)),
          h('div', { class: 'sheet-amount-sub' }, open
            ? `${Math.round(prob * 100)}% likely · ${money(d.value * prob)} weighted`
            : `${STAGE[d.stage].name} on ${fmtLongDate(d.closedAt)}`)),
        h('section', { class: 'sheet-section' },
          h('h3', { class: 'section-label', id: 'stage-label' }, 'Stage'),
          h('div', { class: 'stage-steps', role: 'group', 'aria-labelledby': 'stage-label' }, OPEN_STAGES.map(stepBtn)),
          h('div', { class: 'stage-close', role: 'group', 'aria-label': 'Close the deal' }, closeBtn(STAGE.won), closeBtn(STAGE.lost))),
        h('section', { class: 'sheet-section' },
          h('h3', { class: 'section-label' }, 'Details'),
          h('div', { class: 'form-grid form-grid--2' },
            field('Value (USD)', valueIn),
            field(open ? 'Expected close' : 'Closed on', dateIn),
            field('Owner', ownerIn, { wide: true })),
          h('dl', { class: 'kv-list kv-list--spaced' },
            kv('Created', fmtLongDate(d.createdAt)),
            open && kv('In this stage', `${daysInStage(d)} ${plural(daysInStage(d), 'day')}`),
            d.stage === 'lost' && d.lostReason && kv('Lost reason', d.lostReason))),
        c && h('section', { class: 'sheet-section' },
          h('h3', { class: 'section-label' }, 'Contact'),
          h('div', { class: 'person person--card' },
            contactAvatar(c, 'md'),
            h('div', { class: 'person-body' },
              h('a', { class: 'person-name', href: `#/contacts/${c.id}`, onclick: () => dlg.close() }, fullName(c)),
              h('div', { class: 'person-sub' }, [c.title, co && co.name].filter(Boolean).join(', ')),
              h('div', { class: 'person-links' },
                c.email && h('a', { href: `mailto:${c.email}` }, icon('mail', 14), c.email),
                c.phone && h('a', { href: `tel:${c.phone.replace(/[^\d+]/g, '')}` }, icon('phone', 14), c.phone)))))));
  }

  // ====================================================== contact view
  function viewContact(root, id) {
    const c = contactOf(id);
    if (!c) {
      document.title = 'Not found · Relay';
      root.append(
        pageHeader('Contact not found', h('p', { class: 'page-sub' }, 'It may have been removed, or the link is wrong.')),
        btn('Back to contacts', { href: '#/contacts', iconName: 'chevronLeft' }));
      return;
    }
    document.title = `${fullName(c)} · Relay`;
    const co = companyOf(c.companyId);
    const deals = db.deals.filter((d) => d.contactId === c.id);
    const acts = db.activities.filter((a) => a.contactId === c.id).sort((a, b) => b.at.localeCompare(a.at));
    const tasks = db.tasks.filter((t) => t.contactId === c.id);

    const order = ui.contactOrder && ui.contactOrder.includes(id) ? ui.contactOrder : defaultContactOrder();
    const pos = order.indexOf(id);
    const pager = (targetId, label, iconName) => targetId
      ? h('a', { class: 'icon-btn', href: `#/contacts/${targetId}`, 'aria-label': label, title: label }, icon(iconName, 18))
      : h('span', { class: 'icon-btn is-disabled', 'aria-hidden': 'true' }, icon(iconName, 18));

    const openDeals = deals.filter(isOpen);
    const wonDeals = deals.filter((d) => d.stage === 'won');
    const lastAct = acts[0];
    const nextTask = tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due))[0];

    root.append(
      h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' },
        h('a', { class: 'crumb-back', href: '#/contacts' }, icon('chevronLeft'), 'Contacts'),
        h('div', { class: 'pager' },
          h('span', { class: 'pager-pos' }, `${pos + 1} of ${order.length}`),
          pager(order[pos - 1], 'Previous contact', 'chevronLeft'),
          pager(order[pos + 1], 'Next contact', 'chevronRight'))),

      h('section', { class: 'card contact-hero' },
        contactAvatar(c, 'xl'),
        h('div', { class: 'hero-main' },
          h('h1', { class: 'page-title', tabindex: -1 }, fullName(c)),
          h('p', { class: 'hero-sub' }, c.title || 'No title', co && [' at ', h('strong', null, co.name)]),
          h('div', { class: 'chip-row' }, lifecycleChip(c.stage), (c.tags || []).map((t) => h('span', { class: 'chip chip--tag' }, t)))),
        h('div', { class: 'hero-actions' },
          c.email && btn('Email', { href: `mailto:${c.email}`, iconName: 'mail' }),
          c.phone && btn('Call', { href: `tel:${c.phone.replace(/[^\d+]/g, '')}`, iconName: 'phone' }),
          btn('New deal', { variant: 'primary', iconName: 'plus', onClick: () => openDealForm({ contactId: c.id }) }))),

      h('section', { class: 'contact-stats', 'aria-label': 'Summary' },
        statTile({ compact: true, label: 'Open deals', value: moneyShort(sum(openDeals)), foot: `${openDeals.length} open` }),
        statTile({ compact: true, label: 'Won to date', value: moneyShort(sum(wonDeals)), foot: `${wonDeals.length} ${plural(wonDeals.length, 'deal')}` }),
        statTile({
          compact: true, label: 'Last activity', value: lastAct ? relDay(lastAct.at) : 'None',
          foot: lastAct ? `${ACTIVITY[lastAct.type].label} · ${repOf(lastAct.authorId)?.name.split(' ')[0] || ''}` : 'Log one below',
        }),
        statTile({
          compact: true, label: 'Next task',
          value: !nextTask ? 'None' : daysFromToday(nextTask.due) < 0 ? `Overdue · ${fmtDate(nextTask.due)}` : dueLabel(nextTask.due),
          foot: nextTask ? nextTask.title : 'Nothing scheduled',
        })),

      h('div', { class: 'contact-grid' },
        h('div', { class: 'contact-main' }, activityCard(c, acts)),
        h('div', { class: 'contact-side' },
          aboutCard(c, co),
          dealsCard(c, deals),
          tasksCard(c, tasks),
          colleaguesCard(c, co))));
  }

  function activityCard(c, acts) {
    const type = ui.composerType;
    const meta = ACTIVITY[type];
    const draft = ui.drafts[c.id] || '';
    const submitBtn = h('button', { class: 'btn btn--primary', type: 'submit', disabled: !draft.trim() }, meta.verb);
    const ta = h('textarea', {
      class: 'input composer-input', rows: 3, placeholder: meta.placeholder(c.first), 'aria-label': `${meta.label} details`,
      'data-fkey': 'composer', value: draft,
      oninput: (e) => { ui.drafts[c.id] = e.target.value; submitBtn.disabled = !e.target.value.trim(); },
      onkeydown: (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); form.requestSubmit(); }
      },
    });
    const form = h('form', {
      class: 'composer',
      onsubmit: (e) => {
        e.preventDefault();
        const text = ta.value.trim();
        if (!text) return;
        addActivity(c.id, type, meta.label, text);
        ui.drafts[c.id] = '';
        commit();
        toast(`${meta.label} logged`);
      },
    },
      segmented('ctype', ['note', 'call', 'email', 'meeting'].map((t) => ({ value: t, label: ACTIVITY[t].label, lead: icon(ACTIVITY[t].icon, 14) })),
        type, (v) => { ui.composerType = v; rerender(); }, 'Activity type'),
      ta,
      h('div', { class: 'composer-foot' },
        h('span', { class: 'composer-hint' }, h('kbd', null, navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'), ' + ', h('kbd', null, 'Enter'), ' to save'),
        submitBtn));

    const counts = {};
    for (const a of acts) counts[a.type] = (counts[a.type] || 0) + 1;
    const filter = counts[ui.timeline] ? ui.timeline : 'all';
    const filters = [{ value: 'all', label: 'All', count: acts.length },
      ...['note', 'call', 'email', 'meeting', 'deal'].filter((t) => counts[t]).map((t) => ({ value: t, label: ACTIVITY[t].plural, count: counts[t] }))];

    const shown = acts.filter((a) => filter === 'all' || a.type === filter);
    const items = [];
    let lastMonth = null;
    for (const a of shown) {
      const d = parseDateTime(a.at);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (key !== lastMonth) {
        items.push(h('li', { class: 'tl-month' }, d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })));
        lastMonth = key;
      }
      items.push(timelineItem(a));
    }

    return h('section', { class: 'card activity-card', 'aria-labelledby': 'activity-h' },
      h('div', { class: 'card-head' }, h('h2', { class: 'card-title', id: 'activity-h' }, 'Activity')),
      form,
      h('div', { class: 'timeline-filters' },
        segmented('tl', filters, filter, (v) => { ui.timeline = v; rerender(); }, 'Filter activity')),
      shown.length
        ? h('ol', { class: 'timeline' }, items)
        : emptyState('No activity yet', `Log a note, call, email or meeting with ${c.first} above.`));
  }

  function timelineItem(a) {
    const r = repOf(a.authorId);
    const meta = ACTIVITY[a.type] || ACTIVITY.note;
    return h('li', { class: `tl-item tl-item--${a.type}` },
      h('span', { class: 'tl-icon', title: meta.label }, icon(meta.icon, 15)),
      h('div', { class: 'tl-content' },
        h('div', { class: 'tl-head' },
          h('span', { class: 'tl-title' }, a.title || meta.label),
          h('span', { class: 'tl-meta' },
            h('time', { datetime: a.at }, fmtDateTime(a.at)), r && ` · ${r.name}`)),
        a.body && h('p', { class: 'tl-body' }, a.body)));
  }

  function aboutCard(c, co) {
    const kv = (label, value) => h('div', { class: 'kv' }, h('dt', null, label), h('dd', null, value));
    const ownerSel = selectEl(repOptions(), c.ownerId, { id: 'about-owner', 'data-fkey': 'about-owner', onchange: (e) => updateContact(c, { ownerId: e.target.value }) });
    const stageSel = selectEl(LIFECYCLE.map((l) => ({ value: l.id, label: l.name })), c.stage, {
      id: 'about-stage', 'data-fkey': 'about-stage', onchange: (e) => updateContact(c, { stage: e.target.value }),
    });
    return h('section', { class: 'card card--pad', 'aria-labelledby': 'about-h' },
      h('div', { class: 'card-head' }, h('h2', { class: 'card-title', id: 'about-h' }, 'About')),
      h('dl', { class: 'kv-list' },
        kv('Email', c.email ? h('a', { href: `mailto:${c.email}` }, c.email) : '—'),
        kv('Phone', c.phone ? h('a', { href: `tel:${c.phone.replace(/[^\d+]/g, '')}` }, c.phone) : '—'),
        kv('Location', c.city || (co && co.city) || '—'),
        kv('Company', co
          ? [h('div', null, co.name), h('div', { class: 'kv-sub' }, [co.industry, co.size && `${co.size.toLocaleString()} employees`].filter(Boolean).join(' · '))]
          : '—'),
        kv(h('label', { for: 'about-owner' }, 'Owner'), ownerSel),
        kv(h('label', { for: 'about-stage' }, 'Lifecycle'), stageSel),
        kv('Added', fmtLongDate(c.createdAt))));
  }

  function dealsCard(c, deals) {
    const sorted = [...deals].sort((a, b) => {
      if (isOpen(a) !== isOpen(b)) return isOpen(a) ? -1 : 1;
      return isOpen(a) ? a.closeDate.localeCompare(b.closeDate) : b.closedAt.localeCompare(a.closedAt);
    });
    return h('section', { class: 'card card--pad', 'aria-labelledby': 'deals-h' },
      h('div', { class: 'card-head' },
        h('h2', { class: 'card-title', id: 'deals-h' }, 'Deals', h('span', { class: 'card-count' }, deals.length)),
        btn(null, { variant: 'ghost', iconName: 'plus', onClick: () => openDealForm({ contactId: c.id }), attrs: { 'aria-label': 'New deal', title: 'New deal' } })),
      sorted.length
        ? h('ul', { class: 'mini-list' }, sorted.map((d) => {
          const overdue = isOpen(d) && daysFromToday(d.closeDate) < 0;
          return h('li', null, h('button', { type: 'button', class: 'mini-deal', 'data-deal-id': d.id, 'data-fkey': `deal-${d.id}`, onclick: () => openDeal(d.id) },
            h('span', { class: 'mini-deal-top' }, h('span', { class: 'mini-deal-name' }, d.name), h('span', { class: 'mini-deal-value' }, money(d.value))),
            h('span', { class: 'mini-deal-bottom' }, stageChip(d.stage),
              isOpen(d)
                ? h('span', { class: cx(overdue && 'is-overdue') }, overdue && icon('alert', 12), `${overdue ? 'Overdue' : 'Closes'} ${fmtDate(d.closeDate)}`)
                : h('span', null, fmtDate(d.closedAt)))));
        }))
        : h('p', { class: 'empty-inline' }, 'No deals yet.'));
  }

  function tasksCard(c, tasks) {
    const open = tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due));
    const done = tasks.filter((t) => t.done).sort((a, b) => b.due.localeCompare(a.due));
    const row = (t) => {
      const n = daysFromToday(t.due);
      const overdue = !t.done && n < 0;
      const cid = `task-${t.id}`;
      return h('li', { class: cx('task', t.done && 'is-done') },
        h('input', {
          type: 'checkbox', id: cid, 'data-fkey': cid, checked: t.done,
          onchange: (e) => { t.done = e.target.checked; commit(); },
        }),
        h('label', { for: cid, class: 'task-title' }, t.title),
        h('span', { class: cx('task-due', overdue && 'is-overdue', !t.done && n === 0 && 'is-today') },
          overdue && icon('alert', 12), overdue ? `Overdue · ${fmtDate(t.due)}` : dueLabel(t.due)));
    };
    const titleIn = h('input', { class: 'input', placeholder: 'Add a task…', 'aria-label': 'New task', 'data-fkey': 'task-title', required: true });
    const dueIn = h('input', { class: 'input', type: 'date', 'aria-label': 'Due date', value: toDateStr(addDays(today(), 3)), required: true });

    return h('section', { class: 'card card--pad', 'aria-labelledby': 'tasks-h' },
      h('div', { class: 'card-head' },
        h('h2', { class: 'card-title', id: 'tasks-h' }, 'Tasks', h('span', { class: 'card-count' }, `${open.length} open`))),
      open.length ? h('ul', { class: 'task-list' }, open.map(row)) : h('p', { class: 'empty-inline' }, 'No open tasks.'),
      h('form', {
        class: 'task-form',
        onsubmit: (e) => {
          e.preventDefault();
          const title = titleIn.value.trim();
          if (!title) return;
          db.tasks.push({ id: newId('t'), contactId: c.id, title, due: dueIn.value || todayStr(), done: false, ownerId: ME });
          commit();
          toast('Task added');
        },
      }, titleIn, dueIn, h('button', { class: 'btn btn--default', type: 'submit' }, 'Add')),
      done.length > 0 && [h('h3', { class: 'subhead' }, `Completed (${done.length})`), h('ul', { class: 'task-list' }, done.map(row))]);
  }

  function colleaguesCard(c, co) {
    if (!co) return null;
    const others = db.contacts.filter((x) => x.companyId === co.id && x.id !== c.id);
    if (!others.length) return null;
    return h('section', { class: 'card card--pad', 'aria-labelledby': 'people-h' },
      h('div', { class: 'card-head' }, h('h2', { class: 'card-title', id: 'people-h' }, `Others at ${co.name}`)),
      h('ul', { class: 'people' }, others.map((o) => h('li', { class: 'person' },
        contactAvatar(o, 'sm'),
        h('div', { class: 'person-body' },
          h('a', { class: 'person-name', href: `#/contacts/${o.id}` }, fullName(o)),
          h('div', { class: 'person-sub' }, o.title || ''))))));
  }

  // ============================================================ modals
  function openModal(title, buildBody) {
    const dlg = $('#modal');
    const close = () => dlg.close();
    setDialogContent(dlg, h('div', { class: 'modal-inner' },
      h('header', { class: 'modal-head' },
        h('h2', { id: 'modal-title' }, title),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: close }, icon('x', 18))),
      buildBody(close)));
    dlg.showModal();
    const first = $('input:not([type=hidden]), select, textarea', dlg);
    if (first) first.focus();
  }

  function openContactForm() {
    openModal('New contact', (close) => {
      const inp = (props) => h('input', { class: 'input', ...props });
      const first = inp({ required: true, autocomplete: 'off' });
      const last = inp({ required: true, autocomplete: 'off' });
      const email = inp({ type: 'email', autocomplete: 'off' });
      const phone = inp({ type: 'tel', autocomplete: 'off' });
      const title = inp({ autocomplete: 'off' });
      const company = inp({ list: 'company-options', autocomplete: 'off', placeholder: 'Pick or type a new one' });
      const owner = selectEl(repOptions(), ME);
      const stage = selectEl(LIFECYCLE.map((l) => ({ value: l.id, label: l.name })), 'lead');

      return h('form', {
        class: 'modal-body',
        onsubmit: (e) => {
          e.preventDefault();
          let co = null;
          const coName = company.value.trim();
          if (coName) {
            co = db.companies.find((x) => x.name.toLowerCase() === coName.toLowerCase());
            if (!co) {
              co = { id: newId('co'), name: coName, industry: '', size: null, city: '', domain: '' };
              db.companies.push(co);
            }
          }
          const c = {
            id: newId('c'), first: first.value.trim(), last: last.value.trim(), title: title.value.trim(),
            companyId: co ? co.id : null, stage: stage.value, ownerId: owner.value, createdAt: todayStr(),
            tags: [], email: email.value.trim(), phone: phone.value.trim(), city: co ? co.city : '',
          };
          db.contacts.push(c);
          save();
          close();
          ui.contactOrder = null;
          location.hash = `#/contacts/${c.id}`;
          toast(`${fullName(c)} added`);
        },
      },
        h('datalist', { id: 'company-options' }, db.companies.map((x) => h('option', { value: x.name }))),
        h('div', { class: 'form-grid form-grid--2' },
          field('First name', first), field('Last name', last),
          field('Email', email), field('Phone', phone),
          field('Job title', title, { wide: true }),
          field('Company', company, { wide: true }),
          field('Owner', owner), field('Lifecycle stage', stage)),
        h('footer', { class: 'modal-foot' },
          btn('Cancel', { onClick: close }),
          btn('Create contact', { variant: 'primary', type: 'submit' })));
    });
  }

  function openDealForm(preset = {}) {
    openModal('New deal', (close) => {
      const presetContact = contactOf(preset.contactId);
      const name = h('input', { class: 'input', required: true, autocomplete: 'off', placeholder: 'e.g. Annual plan, 40 seats' });
      const contactSel = selectEl(
        [{ value: '', label: 'Choose a contact…' },
          ...[...db.contacts].sort((a, b) => fullName(a).localeCompare(fullName(b)))
            .map((c) => ({ value: c.id, label: `${fullName(c)}${companyOf(c.companyId) ? ' — ' + companyOf(c.companyId).name : ''}` }))],
        presetContact ? presetContact.id : '', { required: true });
      const value = h('input', { class: 'input', type: 'number', min: 0, step: 'any', required: true, inputmode: 'numeric', placeholder: '25000' });
      const stage = selectEl(OPEN_STAGES.map((st) => ({ value: st.id, label: st.name })), 'lead');
      const closeDate = h('input', { class: 'input', type: 'date', required: true, value: toDateStr(addDays(today(), 30)) });
      let ownerTouched = false;
      const owner = selectEl(repOptions(), presetContact ? presetContact.ownerId : ME, { onchange: () => { ownerTouched = true; } });
      contactSel.addEventListener('change', () => {
        const c = contactOf(contactSel.value);
        if (c && !ownerTouched) owner.value = c.ownerId;
      });

      return h('form', {
        class: 'modal-body',
        onsubmit: (e) => {
          e.preventDefault();
          const d = {
            id: newId('d'), contactId: contactSel.value, name: name.value.trim(),
            stage: stage.value, value: Math.max(0, Math.round(Number(value.value) || 0)),
            ownerId: owner.value, closeDate: closeDate.value, createdAt: todayStr(), stageChangedAt: todayStr(),
            closedAt: null, lostReason: null,
          };
          db.deals.push(d);
          addActivity(d.contactId, 'deal', 'Deal created', `${d.name} · ${money(d.value)}`);
          close();
          commit();
          toast(`“${d.name}” added to ${STAGE[d.stage].name}`);
        },
      },
        h('div', { class: 'form-grid form-grid--2' },
          field('Deal name', name, { wide: true }),
          field('Contact', contactSel, { wide: true }),
          field('Value (USD)', value), field('Stage', stage),
          field('Expected close', closeDate), field('Owner', owner)),
        h('footer', { class: 'modal-foot' },
          btn('Cancel', { onClick: close }),
          btn('Create deal', { variant: 'primary', type: 'submit' })));
    });
  }

  // ============================================================ router
  const main = $('#main');

  function parseRoute() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[0] === 'pipeline') return { name: 'pipeline' };
    if (parts[0] === 'contacts' && parts[1]) return { name: 'contact', id: decodeURIComponent(parts[1]) };
    return { name: 'contacts' };
  }

  function render(navigated) {
    const r = parseRoute();
    main.replaceChildren();
    if (r.name === 'pipeline') viewPipeline(main);
    else if (r.name === 'contact') viewContact(main, r.id);
    else viewContacts(main);

    const section = r.name === 'contact' ? 'contacts' : r.name;
    for (const a of $$('.nav-link')) {
      const active = a.dataset.nav === section;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    $('#nav-count-contacts').textContent = db.contacts.length;
    $('#nav-count-pipeline').textContent = db.deals.filter(isOpen).length;

    if (navigated) {
      window.scrollTo(0, 0);
      const h1 = $('h1', main);
      if (h1) h1.focus({ preventScroll: true });
    }
  }

  /** Redraw the current view in place, keeping scroll positions and focus. */
  function rerender() {
    const scrolls = $$('[data-scroll-key]', main).map((el) => [el.dataset.scrollKey, el.scrollLeft, el.scrollTop]);
    const y = window.scrollY;
    preserveFocus(() => render(false));
    for (const [k, left, top] of scrolls) {
      const el = $(`[data-scroll-key="${k}"]`, main);
      if (el) { el.scrollLeft = left; el.scrollTop = top; }
    }
    window.scrollTo(0, y);
  }

  // ============================================================== boot
  function effectiveTheme() {
    return document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  function renderThemeToggle() {
    const dark = effectiveTheme() === 'dark';
    $('#theme-toggle').replaceChildren(icon(dark ? 'sun' : 'moon'), h('span', null, dark ? 'Light mode' : 'Dark mode'));
  }

  function boot() {
    for (const el of $$('[data-icon]')) el.replaceWith(icon(el.dataset.icon, 18));

    const me = repOf(ME);
    if (me) $('#me').replaceChildren(repAvatar(me, 'md'), h('div', null, h('div', { class: 'me-name' }, me.name), h('div', { class: 'me-role' }, me.role)));

    renderThemeToggle();
    $('#theme-toggle').addEventListener('click', () => {
      const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
      renderThemeToggle();
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', renderThemeToggle);

    $('#reset-data').addEventListener('click', () => {
      if (!confirm('Reset all demo data? Any deals, contacts, notes or tasks you added will be lost.')) return;
      try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
      db = freshData();
      ui.drafts = {};
      ui.contactOrder = null;
      rerender();
      toast('Demo data reset');
    });

    const drawer = $('#drawer');
    const modal = $('#modal');
    for (const dlg of [drawer, modal]) {
      // A click that starts and ends on the backdrop (the dialog element itself) closes it.
      let downOnBackdrop = false;
      dlg.addEventListener('pointerdown', (e) => { downOnBackdrop = e.target === dlg; });
      dlg.addEventListener('click', (e) => { if (e.target === dlg && downOnBackdrop) dlg.close(); });
      dlg.addEventListener('close', () => {
        if (toastsEl.parentNode === dlg) document.body.append(toastsEl);
      });
    }
    drawer.addEventListener('close', () => {
      const id = ui.openDealId;
      ui.openDealId = null;
      setTimeout(() => {
        if (!id || (document.activeElement && document.activeElement !== document.body)) return;
        const el = $(`[data-deal-id="${CSS.escape(id)}"]`, main);
        if (el) el.focus();
      }, 0);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      if ($('dialog[open]')) return;
      const search = $('[data-search]', main);
      if (search) { e.preventDefault(); search.focus(); search.select(); }
    });

    window.addEventListener('hashchange', () => {
      if (drawer.open) drawer.close();
      if (modal.open) modal.close();
      render(true);
    });

    render(false);
  }

  boot();
})();

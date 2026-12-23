/*
 * Marlow Cargo sales CRM. Plain script, no build step: open index.html.
 *
 * Three views behind a hash router:
 *   #/pipeline        deals board
 *   #/contacts        contacts table
 *   #/contacts/:id    one contact
 *
 * Everything lives in memory, so edits last until the page is reloaded.
 */
(function () {
  'use strict';

  const D = window.CRM_DATA;
  const main = document.getElementById('main');
  const sidebar = document.getElementById('sidebar');
  const dialogEl = document.getElementById('dialog');
  const toastsEl = document.getElementById('toasts');
  if (!D || !main || !sidebar || !dialogEl || !toastsEl) return;

  const $ = id => document.getElementById(id);

  /* ---------- Dates ---------- */
  const DAY = 86400000;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  function dayAt(offset, time) {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    if (time) {
      const p = time.split(':');
      d.setHours(Number(p[0]), Number(p[1]), 0, 0);
    }
    return d;
  }
  function dayDiff(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return Math.round((d - today) / DAY);
  }
  function isoDate(d) {
    const p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function parseIso(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : dayAt(30);
  }

  const fmt = {
    md: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }),
    mdy: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    my: new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }),
    month: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }),
    time: new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }),
    full: new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  };

  const dateShort = d => (d.getFullYear() === today.getFullYear() ? fmt.md : fmt.mdy).format(d);

  function ago(d) {
    const n = -dayDiff(d);
    if (n <= 0) return 'Today';
    if (n === 1) return 'Yesterday';
    if (n < 14) return n + ' days ago';
    if (n < 56) return Math.round(n / 7) + ' weeks ago';
    if (n < 365) return Math.round(n / 30) + ' months ago';
    return fmt.my.format(d);
  }
  function dueLabel(d) {
    const n = dayDiff(d);
    if (n === 0) return 'Today';
    if (n === 1) return 'Tomorrow';
    if (n < 0) return plural(-n, 'day') + ' overdue';
    if (n < 7) return 'In ' + n + ' days';
    return dateShort(d);
  }
  function stamp(d) {
    const n = dayDiff(d);
    const t = fmt.time.format(d);
    if (n === 0) return 'Today, ' + t;
    if (n === -1) return 'Yesterday, ' + t;
    return dateShort(d) + ', ' + t;
  }

  /* ---------- Text and number helpers ---------- */
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ESC[ch]);
  const clean = v => String(v == null ? '' : v).trim();
  const first = name => String(name).trim().split(/\s+/)[0];
  const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));
  const sum = (list, fn) => list.reduce((n, x) => n + fn(x), 0);

  function initials(name) {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
    return (parts[0].charAt(0) + last).toUpperCase();
  }
  function slug(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function uniqueId(base, list) {
    const root = base || 'item';
    let id = root;
    let n = 2;
    while (list.some(x => x.id === id)) id = root + '-' + n++;
    return id;
  }
  function telHref(phone) {
    const digits = String(phone).replace(/[^\d+]/g, '');
    return digits.length === 10 ? '+1' + digits : digits;
  }

  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const trimZeros = s => (s.indexOf('.') === -1 ? s : s.replace(/\.?0+$/, ''));
  /* Compact money for totals and stat tiles: $9,600 / $65.3K / $505K / $1.11M */
  function compact(n) {
    const a = Math.abs(n);
    if (a >= 999500) return '$' + trimZeros((n / 1e6).toFixed(2)) + 'M';
    if (a >= 99950) return '$' + Math.round(n / 1e3) + 'K';
    if (a >= 10000) return '$' + trimZeros((n / 1e3).toFixed(1)) + 'K';
    return money(n);
  }

  /* ---------- Model ---------- */
  const STAGES = [
    { id: 'lead', label: 'Lead', prob: 0.1 },
    { id: 'qualified', label: 'Qualified', prob: 0.3 },
    { id: 'proposal', label: 'Proposal', prob: 0.55 },
    { id: 'negotiation', label: 'Negotiation', prob: 0.8 },
    { id: 'won', label: 'Won', prob: 1 },
    { id: 'lost', label: 'Lost', prob: 0 }
  ];
  const STAGE = {};
  STAGES.forEach(s => { STAGE[s.id] = s; });
  const OPEN = ['lead', 'qualified', 'proposal', 'negotiation'];

  const STATUS = { lead: 'Lead', prospect: 'Prospect', customer: 'Customer', dormant: 'Dormant' };
  const STATUS_ORDER = ['lead', 'prospect', 'customer', 'dormant'];
  const STATUS_TABS = [['all', 'All'], ['lead', 'Leads'], ['prospect', 'Prospects'], ['customer', 'Customers'], ['dormant', 'Dormant']];

  const TYPE = {
    note: { label: 'Note', icon: 'note' },
    call: { label: 'Call', icon: 'phone' },
    email: { label: 'Email', icon: 'mail' },
    meeting: { label: 'Meeting', icon: 'calendar' },
    stage: { label: 'Deal update', icon: 'forward' }
  };

  const QUIET_DAYS = 14;   // an open deal with no contact for longer than this is flagged
  const WINDOW_DAYS = 90;  // how far back the Won and Lost columns reach

  const ME = D.me;
  const team = D.team;
  const companies = D.companies.map(c => Object.assign({}, c));
  const contacts = D.contacts.map(c => ({
    id: c.id, name: c.name, title: c.title, companyId: c.company, email: c.email, phone: c.phone,
    ownerId: c.owner, status: c.status, role: c.role, source: c.source, added: dayAt(c.added)
  }));
  const deals = D.deals.map(d => ({
    id: d.id, name: d.name, contactId: d.contact, ownerId: d.owner, value: d.value, stage: d.stage,
    closeDate: dayAt(d.close), closedAt: d.closed == null ? null : dayAt(d.closed, '12:00'),
    created: dayAt(d.created), reason: d.reason || ''
  }));
  let seq = 0;
  const newId = prefix => prefix + '-' + (++seq);
  const tasks = D.tasks.map(t => ({
    id: newId('t'), contactId: t.contact, dealId: t.deal || null, text: t.text, due: dayAt(t.due), done: !!t.done
  }));
  const activities = D.activities.map(a => ({
    id: newId('a'), contactId: a.c, type: a.type, by: a.by, at: dayAt(a.day, a.time), text: a.text, inbound: !!a.inbound
  }));

  const getRep = id => team.find(r => r.id === id) || team[0];
  const getCompany = id => companies.find(c => c.id === id) || { id: '', name: 'Unknown company', industry: '', city: '' };
  const getContact = id => contacts.find(c => c.id === id) || null;
  const getDeal = id => deals.find(d => d.id === id) || null;
  const companyOfDeal = d => {
    const c = getContact(d.contactId);
    return getCompany(c ? c.companyId : '');
  };

  const isOpen = d => OPEN.indexOf(d.stage) !== -1;
  const inWindow = d => !!d.closedAt && -dayDiff(d.closedAt) <= WINDOW_DAYS;
  const dealsOf = contactId => deals.filter(d => d.contactId === contactId);
  const byStageDesc = (a, b) => OPEN.indexOf(b.stage) - OPEN.indexOf(a.stage);
  const taskOrder = (a, b) => (a.done - b.done) || (a.done ? b.due - a.due : a.due - b.due);

  /* Most recent real touchpoint with a contact (stage changes do not count). */
  function lastTouch(contactId) {
    let best = null;
    for (const a of activities) {
      if (a.contactId === contactId && a.type !== 'stage' && (!best || a.at > best.at)) best = a;
    }
    return best;
  }
  function nextTask(d) {
    let best = null;
    for (const t of tasks) {
      if (t.dealId === d.id && !t.done && (!best || t.due < best.due)) best = t;
    }
    return best;
  }
  /* Next steps shown on a contact: their own, plus any tied to their deals. */
  function tasksFor(contactId) {
    return tasks.filter(t => {
      if (t.contactId === contactId) return true;
      const d = t.dealId ? getDeal(t.dealId) : null;
      return !!d && d.contactId === contactId;
    }).sort(taskOrder);
  }

  /* Why an open deal needs attention. Empty array means it is healthy. */
  function dealFlags(d) {
    if (!isOpen(d)) return [];
    const out = [];
    const closeIn = dayDiff(d.closeDate);
    if (closeIn < 0) out.push({ kind: 'close', level: 'critical', label: 'Close date passed ' + plural(-closeIn, 'day') + ' ago' });
    const next = nextTask(d);
    if (next && dayDiff(next.due) < 0) out.push({ kind: 'task', level: 'critical', label: 'Next step ' + plural(-dayDiff(next.due), 'day') + ' overdue' });
    if (!next) out.push({ kind: 'next', level: 'warning', label: 'No next step' });
    const touch = lastTouch(d.contactId);
    const quiet = touch ? -dayDiff(touch.at) : 0;
    if (quiet > QUIET_DAYS) out.push({ kind: 'quiet', level: 'warning', label: 'No contact in ' + quiet + ' days' });
    return out;
  }

  /* ---------- App state ---------- */
  const SORT_DEFAULT = { name: 'asc', company: 'asc', status: 'asc', owner: 'asc', deals: 'desc', last: 'desc' };
  const state = {
    route: { name: 'pipeline' },
    booted: false,
    recent: ['maren', 'bruno', 'odette'],
    pipeline: { owner: 'all', q: '', attention: false, showLost: false },
    contacts: { q: '', owner: 'all', status: 'all', sort: { key: 'last', dir: 'desc' } },
    dialog: null,
    dialogReturn: null,
    drag: null
  };

  /* ---------- Small pieces of markup ---------- */
  const ICONS = {
    pipeline: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="11" rx="1.5"/><rect x="16" y="4" width="5" height="7" rx="1.5"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14.3c2.1.8 3.5 2.8 3.5 5.7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7.5 8.5 6 8.5-6"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    note: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14.5 3.5V8H19M9.5 13h5M9.5 16.5h3"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    forward: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
  };
  function icon(name, size) {
    const s = size || 16;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }

  /* Status marks differ by shape as well as colour: tick, circle, triangle. */
  function flagIcon(level) {
    const open = '<svg class="flag-icon" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">';
    if (level === 'good') {
      return open + '<circle cx="8" cy="8" r="7" style="fill:var(--good)"/><path d="m4.9 8.3 2.1 2.1 4.1-4.5" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    if (level === 'critical') {
      return open + '<circle cx="8" cy="8" r="7" style="fill:var(--critical)"/><path d="M8 4.4v4.3" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="8" cy="11.4" r="1" fill="#fff"/></svg>';
    }
    return open + '<path d="M8 2.2 14.6 13.6H1.4z" style="fill:var(--warning);stroke:var(--warning)" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 6.2v3.4" fill="none" stroke="#0b0b0b" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.7" r=".85" fill="#0b0b0b"/></svg>';
  }

  function avatar(name, size) {
    return '<span class="avatar' + (size ? ' ' + size : '') + '" aria-hidden="true">' + esc(initials(name)) + '</span>';
  }
  function repAvatar(rep, size) {
    return '<span class="avatar rep rep-' + rep.color + (size ? ' ' + size : '') + '" title="' + esc(rep.name) + '" aria-hidden="true">' + esc(initials(rep.name)) + '</span>';
  }

  /* Four pips for the four open stages; always printed next to the stage name. */
  function pips(stageId) {
    const filled = stageId === 'won' ? 4 : stageId === 'lost' ? 0 : OPEN.indexOf(stageId) + 1;
    let out = '<span class="pips' + (stageId === 'won' ? ' is-won' : '') + '" aria-hidden="true">';
    for (let i = 0; i < 4; i++) out += '<i' + (i < filled ? ' class="on"' : '') + '></i>';
    return out + '</span>';
  }

  function statHTML(s) {
    return `<div class="stat">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value">${s.value}</div>
      ${s.meter == null ? '' : `<div class="meter" aria-hidden="true"><span style="width:${s.meter}%"></span></div>`}
      <div class="stat-sub">${s.sub}</div>
    </div>`;
  }

  function taskHTML(t, showDeal) {
    const late = !t.done && dayDiff(t.due) < 0;
    const d = showDeal && t.dealId ? getDeal(t.dealId) : null;
    return `<li class="task${t.done ? ' is-done' : ''}${late ? ' is-late' : ''}">
      <label class="task-check">
        <input type="checkbox" data-change="toggle-task" data-task="${esc(t.id)}" data-fk="task-${esc(t.id)}"${t.done ? ' checked' : ''}>
        <span><span class="task-text">${esc(t.text)}</span>${d ? `<span class="task-deal">${esc(d.name)}</span>` : ''}</span>
      </label>
      <span class="task-due">${t.done ? 'Done' : (late ? flagIcon('critical') : '') + dueLabel(t.due)}</span>
    </li>`;
  }

  /* ---------- Focus, toasts, dialog plumbing ---------- */

  /* Re-rendering replaces DOM nodes; this puts focus back on the same control. */
  function keepFocus(fn) {
    const active = document.activeElement;
    const key = active && active.getAttribute ? active.getAttribute('data-fk') : null;
    fn();
    if (!key) return;
    const sel = '[data-fk="' + key + '"]';
    const el = (dialogEl.open && dialogEl.querySelector(sel)) || document.querySelector(sel);
    if (el && el !== document.activeElement) el.focus({ preventScroll: true });
  }

  let toastTimer = 0;
  function toast(message, undo) {
    if (dialogEl.open) return; // a modal makes the rest of the page inert
    clearTimeout(toastTimer);
    const el = document.createElement('div');
    el.className = 'toast';
    const text = document.createElement('span');
    text.textContent = message;
    el.appendChild(text);
    if (undo) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'toast-undo';
      b.textContent = 'Undo';
      b.addEventListener('click', () => {
        clearTimeout(toastTimer);
        toastsEl.textContent = '';
        undo();
      });
      el.appendChild(b);
    }
    toastsEl.textContent = '';
    toastsEl.appendChild(el);
    toastTimer = setTimeout(() => { toastsEl.textContent = ''; }, undo ? 8000 : 4000);
  }

  function showDialog(kind, returnSel) {
    dialogEl.className = 'dialog dialog-' + kind;
    state.dialogReturn = returnSel || null;
    if (!dialogEl.open) dialogEl.showModal();
  }
  function closeDialog() {
    state.dialog = null;
    if (dialogEl.open) dialogEl.close();
  }
  dialogEl.addEventListener('close', () => {
    const sel = state.dialogReturn;
    state.dialog = null;
    state.dialogReturn = null;
    dialogEl.innerHTML = '';
    const target = sel ? document.querySelector(sel) : null;
    if (target) target.focus({ preventScroll: true });
  });
  dialogEl.addEventListener('click', e => {
    if (e.target === dialogEl) closeDialog(); // click on the backdrop
  });

  /* ---------- Sidebar ---------- */
  function renderSidebar() {
    const name = state.route.name;
    const meRep = getRep(ME);
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const recent = state.recent.map(getContact).filter(Boolean);
    const contactsCurrent = name === 'contacts' ? ' aria-current="page"' : name === 'contact' ? ' aria-current="true"' : '';

    sidebar.innerHTML = `
      <a class="brand" href="#/pipeline" data-fk="brand">
        <span class="brand-mark" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12V4l5 5.5L13 4v8"/></svg></span>
        <span class="brand-text"><span class="brand-name">${esc(D.workspace.name)}</span><span class="brand-sub">${esc(D.workspace.team)}</span></span>
      </a>
      <nav class="nav" aria-label="Main">
        <a class="nav-link" href="#/pipeline" data-fk="nav-pipeline"${name === 'pipeline' ? ' aria-current="page"' : ''}>${icon('pipeline', 18)}<span>Pipeline</span><span class="nav-count">${deals.filter(isOpen).length}</span></a>
        <a class="nav-link" href="#/contacts" data-fk="nav-contacts"${contactsCurrent}>${icon('people', 18)}<span>Contacts</span><span class="nav-count">${contacts.length}</span></a>
      </nav>
      <div class="side-section">
        <h2 class="side-label">Recently viewed</h2>
        <ul class="recent-list">
          ${recent.map(c => `<li><a class="recent" href="#/contacts/${encodeURIComponent(c.id)}" data-fk="recent-${esc(c.id)}"${name === 'contact' && state.route.id === c.id ? ' aria-current="page"' : ''}>${avatar(c.name, 'sm')}<span class="recent-name">${esc(c.name)}</span></a></li>`).join('')}
        </ul>
      </div>
      <div class="side-foot">
        ${repAvatar(meRep)}
        <span class="me"><span class="me-name">${esc(meRep.name)}</span><span class="me-role">${esc(meRep.role)}</span></span>
        <button type="button" class="icon-btn" data-action="toggle-theme" data-fk="theme" aria-label="Switch to ${dark ? 'light' : 'dark'} theme" title="Switch to ${dark ? 'light' : 'dark'} theme">${icon(dark ? 'sun' : 'moon', 18)}</button>
      </div>`;
  }

  /* ---------- Pipeline ---------- */
  function mountPipeline() {
    document.title = 'Pipeline · ' + D.workspace.name;
    main.innerHTML = `
      <div class="view view-pipeline">
        <header class="page-head">
          <div>
            <h1 class="page-title">Pipeline</h1>
            <p class="page-sub" id="pl-sub"></p>
          </div>
          <button type="button" class="btn btn-primary" data-action="new-deal" data-fk="new-deal">${icon('plus')}New deal</button>
        </header>
        <section class="stats" id="pl-stats" aria-label="Pipeline summary"></section>
        <div class="toolbar">
          <div class="toolbar-group" id="pl-filters"></div>
          <label class="search">
            <span class="sr-only">Search deals</span>
            ${icon('search')}
            <input type="search" data-input="pl-q" placeholder="Search deals" autocomplete="off" aria-keyshortcuts="/" value="${esc(state.pipeline.q)}">
            <kbd class="search-kbd" aria-hidden="true">/</kbd>
          </label>
        </div>
        <div class="board" id="board"></div>
        <p class="board-hint">Drag a card to change its stage, or focus a card and press <kbd>Shift</kbd> + <kbd>←</kbd> or <kbd>→</kbd>. Won and Lost show the last ${WINDOW_DAYS} days.</p>
      </div>`;
    updatePipeline();
  }

  function updatePipeline() {
    const p = state.pipeline;
    const scope = deals.filter(d => p.owner === 'all' || d.ownerId === p.owner);
    const open = scope.filter(isOpen);
    const won = scope.filter(d => d.stage === 'won' && inWindow(d));
    const lost = scope.filter(d => d.stage === 'lost' && inWindow(d));
    const attention = open.filter(d => dealFlags(d).length > 0);

    const who = p.owner === 'all' ? 'across the team' : p.owner === ME ? 'owned by you' : 'owned by ' + first(getRep(p.owner).name);
    $('pl-sub').textContent = plural(open.length, 'open deal') + ' ' + who;

    const openValue = sum(open, d => d.value);
    const weighted = sum(open, d => d.value * STAGE[d.stage].prob);
    const wonValue = sum(won, d => d.value);
    const target = p.owner === 'all' ? sum(team, r => r.target) : getRep(p.owner).target;
    const pct = target ? Math.round(wonValue / target * 100) : 0;

    $('pl-stats').innerHTML = [
      { label: 'Open pipeline', value: compact(openValue), sub: plural(open.length, 'deal') + ' in play' },
      { label: 'Weighted forecast', value: compact(weighted), sub: 'Adjusted for stage likelihood' },
      { label: 'Won in the last ' + WINDOW_DAYS + ' days', value: compact(wonValue), meter: Math.min(100, pct), sub: pct + '% of ' + compact(target) + ' target' },
      { label: 'Needs attention', value: attention.length ? plural(attention.length, 'deal') : 'None', sub: attention.length ? 'Overdue, quiet or unplanned' : 'All open deals are on track' }
    ].map(statHTML).join('');

    $('pl-filters').innerHTML = `
      <div class="seg" role="group" aria-label="Filter by owner">
        <button type="button" data-action="pl-owner" data-owner="all" data-fk="pl-owner-all" aria-pressed="${p.owner === 'all'}">Everyone</button>
        ${team.map(r => `<button type="button" data-action="pl-owner" data-owner="${esc(r.id)}" data-fk="pl-owner-${esc(r.id)}" aria-pressed="${p.owner === r.id}"><span class="rep-dot rep-${r.color}" aria-hidden="true"></span>${esc(first(r.name))}${r.id === ME ? ' (you)' : ''}</button>`).join('')}
      </div>
      <button type="button" class="toggle" data-action="pl-attention" data-fk="pl-attention" aria-pressed="${p.attention}">${flagIcon('warning')}Needs attention<span class="count">${attention.length}</span></button>
      <button type="button" class="toggle" data-action="pl-lost" data-fk="pl-lost" aria-pressed="${p.showLost}">Show lost<span class="count">${lost.length}</span></button>`;

    const q = p.q.trim().toLowerCase();
    let visible = scope.filter(d => isOpen(d) || inWindow(d));
    if (q) visible = visible.filter(d => dealText(d).indexOf(q) !== -1);
    if (p.attention) visible = visible.filter(d => dealFlags(d).length > 0);
    const filtered = !!q || p.attention;

    $('board').innerHTML = STAGES
      .filter(s => s.id !== 'lost' || p.showLost)
      .map(s => columnHTML(s, visible.filter(d => d.stage === s.id), filtered))
      .join('');
  }

  function dealText(d) {
    const c = getContact(d.contactId);
    return [d.name, companyOfDeal(d).name, c ? c.name : '', getRep(d.ownerId).name].join(' ').toLowerCase();
  }

  function columnHTML(stage, list, filtered) {
    const closed = stage.id === 'won' || stage.id === 'lost';
    const sorted = list.slice().sort((a, b) => (closed ? b.closedAt - a.closedAt : a.closeDate - b.closeDate));
    const empty = filtered ? 'No matching deals' : closed ? 'Nothing in the last ' + WINDOW_DAYS + ' days' : 'No deals in this stage';
    return `<section class="col" data-stage="${stage.id}" aria-labelledby="col-${stage.id}">
      <header class="col-head">
        <h2 class="col-title" id="col-${stage.id}">${stage.label}</h2>
        <span class="col-count"><span class="sr-only">Deals: </span>${list.length}</span>
        <span class="col-total">${list.length ? compact(sum(list, d => d.value)) : ''}</span>
      </header>
      <ol class="col-list">
        ${sorted.length ? sorted.map(dealCard).join('') : `<li class="col-empty">${empty}</li>`}
      </ol>
    </section>`;
  }

  function dealCard(d) {
    const co = companyOfDeal(d);
    const owner = getRep(d.ownerId);
    const flags = dealFlags(d);
    const lines = [];

    if (d.stage === 'won') {
      lines.push(`<div class="deal-line">${flagIcon('good')}<span>Won${d.closedAt ? ' ' + dateShort(d.closedAt) : ''}</span></div>`);
    } else if (d.stage === 'lost') {
      lines.push(`<div class="deal-line"><span>Lost${d.closedAt ? ' ' + dateShort(d.closedAt) : ''}${d.reason ? ' · ' + esc(d.reason) : ''}</span></div>`);
    } else {
      const next = nextTask(d);
      if (next) {
        const late = dayDiff(next.due) < 0;
        lines.push(`<div class="deal-line${late ? ' is-critical' : ''}">${late ? flagIcon('critical') : icon('forward', 14)}<span class="clamp"><span class="deal-due">${dueLabel(next.due)}</span> · ${esc(next.text)}</span></div>`);
      }
      const close = flags.find(f => f.kind === 'close');
      if (close) lines.push(`<div class="deal-line is-critical">${flagIcon('critical')}<span class="deal-due">${close.label}</span></div>`);
      const warn = flags.filter(f => f.level === 'warning');
      if (warn.length) lines.push(`<div class="deal-line">${flagIcon('warning')}<span>${warn.map((f, i) => (i ? lower(f.label) : f.label)).join(' · ')}</span></div>`);
    }

    const closeText = !isOpen(d) ? '' : (dayDiff(d.closeDate) < 0 ? 'Expected ' : 'Closes ') + dateShort(d.closeDate);
    const label = co.name + ': ' + d.name + '. ' + money(d.value) + ', ' + STAGE[d.stage].label + ', owned by ' + owner.name + '.' +
      (flags.length ? ' ' + flags.map(f => f.label).join('. ') + '.' : '');

    return `<li>
      <div class="deal" draggable="true" tabindex="0" role="button" aria-haspopup="dialog" data-action="open-deal" data-deal="${esc(d.id)}" data-fk="deal-${esc(d.id)}" aria-label="${esc(label)}">
        <div class="deal-top"><span class="deal-co">${esc(co.name)}</span>${repAvatar(owner, 'sm')}</div>
        <div class="deal-name">${esc(d.name)}</div>
        <div class="deal-meta"><span class="deal-value">${money(d.value)}</span>${closeText ? `<span class="deal-close">${closeText}</span>` : ''}</div>
        ${lines.length ? `<div class="deal-foot">${lines.join('')}</div>` : ''}
      </div>
    </li>`;
  }

  /* Change a deal's stage, log it on the contact's timeline, offer an undo. */
  function moveDeal(id, stageId) {
    const d = getDeal(id);
    if (!d || !STAGE[stageId] || d.stage === stageId) return;
    const c = getContact(d.contactId);
    const before = { stage: d.stage, closedAt: d.closedAt, status: c ? c.status : null };

    d.stage = stageId;
    d.closedAt = isOpen(d) ? null : new Date();
    if (c && stageId === 'won') c.status = 'customer';

    const summary = d.name + (isOpen(d) ? ' moved to ' : ' marked ') + STAGE[stageId].label;
    const entry = { id: newId('a'), contactId: d.contactId, type: 'stage', by: ME, at: new Date(), text: summary, inbound: false };
    activities.push(entry);

    refresh();
    toast(summary, () => {
      d.stage = before.stage;
      d.closedAt = before.closedAt;
      if (c && before.status) c.status = before.status;
      const i = activities.indexOf(entry);
      if (i !== -1) activities.splice(i, 1);
      refresh();
    });
  }

  function shiftDeal(id, step) {
    const d = getDeal(id);
    if (!d) return;
    const order = STAGES.filter(s => s.id !== 'lost' || state.pipeline.showLost).map(s => s.id);
    const target = order[order.indexOf(d.stage) + step];
    if (target) moveDeal(id, target);
  }

  /* ---------- Deal side sheet ---------- */
  function openDeal(id, fk) {
    if (!getDeal(id)) return;
    state.dialog = { kind: 'deal', id: id };
    renderDealSheet();
    showDialog('sheet', fk ? '[data-fk="' + fk + '"]' : null);
  }

  function renderDealSheet() {
    const d = state.dialog ? getDeal(state.dialog.id) : null;
    if (!d) return;
    const c = getContact(d.contactId);
    const co = companyOfDeal(d);
    const owner = getRep(d.ownerId);
    const open = isOpen(d);
    const flags = dealFlags(d);
    const prob = STAGE[d.stage].prob;
    const steps = tasks.filter(t => t.dealId === d.id).sort(taskOrder);
    const recent = activities.filter(a => a.contactId === d.contactId && a.type !== 'stage').sort((a, b) => b.at - a.at).slice(0, 2);
    const href = c ? '#/contacts/' + encodeURIComponent(c.id) : '#/contacts';

    const closeIn = dayDiff(d.closeDate);
    const closeRel = closeIn === 0 ? 'today' : closeIn < 0 ? plural(-closeIn, 'day') + ' ago' : 'in ' + plural(closeIn, 'day');
    const figureSub = open
      ? Math.round(prob * 100) + '% likely at this stage · ' + money(d.value * prob) + ' weighted'
      : d.stage === 'won' ? 'Won' + (d.closedAt ? ' ' + dateShort(d.closedAt) : '')
      : 'Lost' + (d.closedAt ? ' ' + dateShort(d.closedAt) : '') + (d.reason ? ' · ' + esc(d.reason) : '');

    dialogEl.innerHTML = `
      <div class="sheet">
        <header class="sheet-head">
          <div>
            <p class="sheet-eyebrow">${esc(co.name)}</p>
            <h2 class="sheet-title" id="dlg-title">${esc(d.name)}</h2>
          </div>
          <button type="button" class="icon-btn" data-action="close-dialog" aria-label="Close">${icon('x', 18)}</button>
        </header>
        <div class="sheet-body">
          <div>
            <span class="deal-figure-value">${money(d.value)}</span>
            <span class="deal-figure-sub">${figureSub}</span>
          </div>
          ${flags.length ? `<ul class="flags">${flags.map(f => `<li class="flag">${flagIcon(f.level)}<span>${f.label}</span></li>`).join('')}</ul>` : ''}
          <label class="field">
            <span class="field-label">Stage</span>
            <select class="input" data-change="deal-stage" data-deal="${esc(d.id)}" data-fk="deal-stage">
              ${STAGES.map(s => `<option value="${s.id}"${s.id === d.stage ? ' selected' : ''}>${s.label}</option>`).join('')}
            </select>
          </label>
          <dl class="facts">
            <div><dt>Owner</dt><dd>${repAvatar(owner, 'sm')}${esc(owner.name)}</dd></div>
            ${open ? `<div><dt>Expected close</dt><dd>${dateShort(d.closeDate)} <span class="muted">(${closeRel})</span></dd></div>` : ''}
            ${c ? `<div><dt>Contact</dt><dd><a href="${href}" data-action="close-dialog">${esc(c.name)}</a>${c.title ? ', ' + esc(c.title) : ''}</dd></div>` : ''}
            <div><dt>Opened</dt><dd>${dateShort(d.created)}</dd></div>
          </dl>
          <section>
            <h3 class="sheet-h">Next steps</h3>
            <ul class="tasks">
              ${steps.length ? steps.map(t => taskHTML(t, false)).join('') : `<li class="empty">Nothing planned.${c && open ? ' Add a next step from ' + esc(first(c.name)) + '’s page.' : ''}</li>`}
            </ul>
          </section>
          ${recent.length ? `<section>
            <h3 class="sheet-h">Latest activity</h3>
            <ul class="mini-list">
              ${recent.map(a => `<li>
                <p class="mini-meta"><strong>${a.type === 'email' && a.inbound && c ? 'Email from ' + esc(first(c.name)) : (TYPE[a.type] || TYPE.note).label}</strong> · ${esc(first(getRep(a.by).name))} · ${ago(a.at)}</p>
                <p class="mini-text">${esc(a.text)}</p>
              </li>`).join('')}
            </ul>
          </section>` : ''}
        </div>
        ${c ? `<footer class="sheet-foot"><a class="btn" href="${href}" data-action="close-dialog">Open ${esc(first(c.name))}’s page${icon('forward')}</a></footer>` : ''}
      </div>`;
  }

  /* ---------- Forms: new deal, new contact ---------- */
  function openNewDeal(contactId, fk) {
    const c = contactId ? getContact(contactId) : null;
    const options = contacts.slice().sort((a, b) => a.name.localeCompare(b.name)).map(x =>
      `<option value="${esc(x.id)}"${c && c.id === x.id ? ' selected' : ''}>${esc(x.name)} · ${esc(getCompany(x.companyId).name)}</option>`).join('');
    const defaultOwner = c ? c.ownerId : ME;

    state.dialog = { kind: 'form' };
    dialogEl.innerHTML = `
      <form class="modal" data-submit="create-deal">
        <header class="modal-head">
          <h2 class="modal-title" id="dlg-title">New deal</h2>
          <button type="button" class="icon-btn" data-action="close-dialog" aria-label="Close">${icon('x', 18)}</button>
        </header>
        <label class="field">
          <span class="field-label">Contact</span>
          <select class="input" name="contact" required${c ? '' : ' autofocus'}><option value="">Choose a contact</option>${options}</select>
        </label>
        <label class="field">
          <span class="field-label">Deal name</span>
          <input class="input" name="name" required maxlength="80" placeholder="Pilot fleet — 6 Haulers" autocomplete="off"${c ? ' autofocus' : ''}>
        </label>
        <div class="field-row">
          <label class="field">
            <span class="field-label">Value in US dollars</span>
            <input class="input" name="value" type="number" min="0" step="1" required inputmode="numeric" placeholder="0">
          </label>
          <label class="field">
            <span class="field-label">Expected close</span>
            <input class="input" name="close" type="date" required value="${isoDate(dayAt(30))}">
          </label>
        </div>
        <div class="field-row">
          <label class="field">
            <span class="field-label">Stage</span>
            <select class="input" name="stage">${OPEN.map(id => `<option value="${id}">${STAGE[id].label}</option>`).join('')}</select>
          </label>
          <label class="field">
            <span class="field-label">Owner</span>
            <select class="input" name="owner">${team.map(r => `<option value="${esc(r.id)}"${r.id === defaultOwner ? ' selected' : ''}>${esc(r.name)}${r.id === ME ? ' (you)' : ''}</option>`).join('')}</select>
          </label>
        </div>
        <footer class="modal-foot">
          <button type="button" class="btn" data-action="close-dialog">Cancel</button>
          <button type="submit" class="btn btn-primary">Add deal</button>
        </footer>
      </form>`;
    showDialog('modal', fk ? '[data-fk="' + fk + '"]' : null);
  }

  function openNewContact(fk) {
    state.dialog = { kind: 'form' };
    dialogEl.innerHTML = `
      <form class="modal" data-submit="create-contact">
        <header class="modal-head">
          <h2 class="modal-title" id="dlg-title">New contact</h2>
          <button type="button" class="icon-btn" data-action="close-dialog" aria-label="Close">${icon('x', 18)}</button>
        </header>
        <div class="field-row">
          <label class="field">
            <span class="field-label">Full name</span>
            <input class="input" name="name" required maxlength="80" autocomplete="off" autofocus>
          </label>
          <label class="field">
            <span class="field-label">Job title</span>
            <input class="input" name="title" maxlength="80" autocomplete="off">
          </label>
        </div>
        <label class="field">
          <span class="field-label">Company</span>
          <input class="input" name="company" required maxlength="80" list="company-options" autocomplete="off">
          <datalist id="company-options">${companies.map(co => `<option value="${esc(co.name)}"></option>`).join('')}</datalist>
        </label>
        <div class="field-row">
          <label class="field">
            <span class="field-label">Email</span>
            <input class="input" name="email" type="email" maxlength="120" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Phone</span>
            <input class="input" name="phone" type="tel" maxlength="40" autocomplete="off">
          </label>
        </div>
        <label class="field">
          <span class="field-label">Owner</span>
          <select class="input" name="owner">${team.map(r => `<option value="${esc(r.id)}"${r.id === ME ? ' selected' : ''}>${esc(r.name)}${r.id === ME ? ' (you)' : ''}</option>`).join('')}</select>
        </label>
        <footer class="modal-foot">
          <button type="button" class="btn" data-action="close-dialog">Cancel</button>
          <button type="submit" class="btn btn-primary">Add contact</button>
        </footer>
      </form>`;
    showDialog('modal', fk ? '[data-fk="' + fk + '"]' : null);
  }

  /* ---------- Contacts list ---------- */
  function mountContacts() {
    const s = state.contacts;
    document.title = 'Contacts · ' + D.workspace.name;
    main.innerHTML = `
      <div class="view view-contacts">
        <header class="page-head">
          <div>
            <h1 class="page-title">Contacts</h1>
            <p class="page-sub" id="ct-sub"></p>
          </div>
          <button type="button" class="btn btn-primary" data-action="new-contact" data-fk="new-contact">${icon('plus')}New contact</button>
        </header>
        <div class="toolbar">
          <label class="search">
            <span class="sr-only">Search contacts</span>
            ${icon('search')}
            <input type="search" data-input="ct-q" placeholder="Search name, company or email" autocomplete="off" aria-keyshortcuts="/" value="${esc(s.q)}">
            <kbd class="search-kbd" aria-hidden="true">/</kbd>
          </label>
          <div class="toolbar-group" id="ct-status"></div>
          <select class="input toolbar-owner" data-change="ct-owner" aria-label="Filter by owner">
            <option value="all"${s.owner === 'all' ? ' selected' : ''}>All owners</option>
            ${team.map(r => `<option value="${esc(r.id)}"${s.owner === r.id ? ' selected' : ''}>${esc(r.name)}${r.id === ME ? ' (you)' : ''}</option>`).join('')}
          </select>
        </div>
        <div class="table-wrap"><table class="table" id="ct-table"></table></div>
      </div>`;
    updateContacts();
  }

  function contactText(c) {
    return [c.name, c.title, getCompany(c.companyId).name, c.email].join(' ').toLowerCase();
  }
  function sortValue(c, key) {
    if (key === 'company') return getCompany(c.companyId).name.toLowerCase();
    if (key === 'status') return STATUS_ORDER.indexOf(c.status);
    if (key === 'owner') return getRep(c.ownerId).name.toLowerCase();
    if (key === 'deals') return sum(dealsOf(c.id).filter(isOpen), d => d.value);
    if (key === 'last') {
      const a = lastTouch(c.id);
      return a ? a.at.getTime() : 0;
    }
    return c.name.toLowerCase();
  }

  function updateContacts() {
    const s = state.contacts;
    const q = s.q.trim().toLowerCase();
    const base = contacts.filter(c => (s.owner === 'all' || c.ownerId === s.owner) && (!q || contactText(c).indexOf(q) !== -1));
    const rows = base.filter(c => s.status === 'all' || c.status === s.status);
    const dir = s.sort.dir === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      const x = sortValue(a, s.sort.key);
      const y = sortValue(b, s.sort.key);
      const r = typeof x === 'string' ? x.localeCompare(y) : x - y;
      return r * dir || a.name.localeCompare(b.name);
    });

    const filtered = !!q || s.owner !== 'all' || s.status !== 'all';
    const companyCount = new Set(contacts.map(c => c.companyId)).size;
    $('ct-sub').textContent = filtered
      ? 'Showing ' + rows.length + ' of ' + plural(contacts.length, 'person', 'people')
      : plural(contacts.length, 'person', 'people') + ' at ' + plural(companyCount, 'company', 'companies');

    $('ct-status').innerHTML = `<div class="seg" role="group" aria-label="Filter by status">${STATUS_TABS.map(t => {
      const n = t[0] === 'all' ? base.length : base.filter(c => c.status === t[0]).length;
      return `<button type="button" data-action="ct-status" data-status="${t[0]}" data-fk="ct-status-${t[0]}" aria-pressed="${s.status === t[0]}">${t[1]}<span class="count">${n}</span></button>`;
    }).join('')}</div>`;

    const cols = [
      { key: 'name', label: 'Name', cls: '' },
      { key: 'company', label: 'Company', cls: 'col-company' },
      { key: 'status', label: 'Status', cls: 'col-status' },
      { key: 'owner', label: 'Owner', cls: 'col-owner' },
      { key: 'deals', label: 'Open deals', cls: 'col-deals num' },
      { key: 'last', label: 'Last contact', cls: 'col-last' }
    ];
    const head = cols.map(col => {
      const active = s.sort.key === col.key;
      const aria = active ? (s.sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
      return `<th scope="col" class="${col.cls}" aria-sort="${aria}"><button type="button" class="th-btn" data-action="ct-sort" data-key="${col.key}" data-fk="ct-sort-${col.key}">${col.label}${active ? icon(s.sort.dir === 'asc' ? 'up' : 'down', 14) : ''}</button></th>`;
    }).join('');

    const body = rows.length
      ? rows.map(contactRow).join('')
      : `<tr class="empty-row"><td colspan="${cols.length}"><p>No contacts match these filters.</p><button type="button" class="btn" data-action="ct-clear">Clear filters</button></td></tr>`;

    $('ct-table').innerHTML = `<caption class="sr-only">Contacts</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody>`;
  }

  function contactRow(c) {
    const co = getCompany(c.companyId);
    const owner = getRep(c.ownerId);
    const open = dealsOf(c.id).filter(isOpen).sort(byStageDesc);
    const last = lastTouch(c.id);
    const href = '#/contacts/' + encodeURIComponent(c.id);

    const dealCell = open.length
      ? `<span class="cell-deal"><span class="cell-value">${money(sum(open, d => d.value))}</span><span class="cell-stage">${pips(open[0].stage)}${STAGE[open[0].stage].label}${open.length > 1 ? ' +' + (open.length - 1) : ''}</span></span>`
      : '<span class="muted" aria-hidden="true">—</span><span class="sr-only">No open deals</span>';

    return `<tr data-action="go" data-href="${href}">
      <td>
        <div class="person">
          ${avatar(c.name)}
          <div>
            <a class="person-name" href="${href}">${esc(c.name)}</a>
            <div class="person-sub">${esc(c.title)}<span class="sub-company">${c.title ? ' · ' : ''}${esc(co.name)}</span></div>
          </div>
        </div>
      </td>
      <td class="col-company">${esc(co.name)}</td>
      <td class="col-status"><span class="status status-${esc(c.status)}">${STATUS[c.status] || 'Lead'}</span></td>
      <td class="col-owner"><span class="owner">${repAvatar(owner, 'sm')}${esc(first(owner.name))}</span></td>
      <td class="col-deals num">${dealCell}</td>
      <td class="col-last">${last ? `<span title="${esc(fmt.full.format(last.at))}">${ago(last.at)}</span>` : '<span class="muted">Not yet</span>'}</td>
    </tr>`;
  }

  /* ---------- One contact ---------- */
  function mountContact(id) {
    const c = getContact(id);
    if (!c) return mountMissing();
    document.title = c.name + ' · ' + D.workspace.name;
    main.innerHTML = `
      <div class="view view-contact">
        <a class="back" href="#/contacts">${icon('back')}Contacts</a>
        <header class="profile" id="cp-head"></header>
        <section class="stats" id="cp-stats" aria-label="Relationship summary"></section>
        <div class="contact-grid">
          <div class="contact-main">
            <section class="panel" aria-labelledby="cp-tasks-title">
              <h2 class="panel-title" id="cp-tasks-title">Next steps</h2>
              <ul class="tasks" id="cp-tasks"></ul>
              <form class="task-add" data-submit="add-task">
                <label class="sr-only" for="task-text">New next step</label>
                <input class="input" id="task-text" name="text" required maxlength="140" placeholder="Add a next step" autocomplete="off">
                <label class="sr-only" for="task-due">Due</label>
                <select class="input" id="task-due" name="due">
                  <option value="0">Today</option>
                  <option value="1" selected>Tomorrow</option>
                  <option value="3">In 3 days</option>
                  <option value="7">In a week</option>
                  <option value="14">In 2 weeks</option>
                </select>
                <button type="submit" class="btn">Add</button>
              </form>
            </section>
            <section class="panel" aria-labelledby="cp-activity-title">
              <h2 class="panel-title" id="cp-activity-title">Activity</h2>
              <form class="composer" data-submit="log-activity">
                <div class="seg" role="radiogroup" aria-label="Activity type">
                  ${['note', 'call', 'email', 'meeting'].map((t, i) => `<label><input class="sr-only" type="radio" name="type" value="${t}"${i === 0 ? ' checked' : ''}><span>${icon(TYPE[t].icon, 14)}${TYPE[t].label}</span></label>`).join('')}
                </div>
                <label class="sr-only" for="act-text">What happened</label>
                <textarea class="input" id="act-text" name="text" rows="3" required maxlength="1200" placeholder="What happened? The whole team can see this."></textarea>
                <div class="composer-foot"><button type="submit" class="btn btn-primary">Log activity</button></div>
              </form>
              <div id="cp-timeline"></div>
            </section>
          </div>
          <aside class="contact-side" id="cp-side" aria-label="Details and deals"></aside>
        </div>
      </div>`;
    updateContact();
  }

  function updateContact() {
    const c = getContact(state.route.id);
    if (!c || !$('cp-head')) return;
    const co = getCompany(c.companyId);
    const owner = getRep(c.ownerId);
    const mine = dealsOf(c.id);
    const open = mine.filter(isOpen).sort(byStageDesc);
    const won = mine.filter(d => d.stage === 'won');
    const last = lastTouch(c.id);

    $('cp-head').innerHTML = `
      <div class="profile-id">
        ${avatar(c.name, 'xl')}
        <div>
          <h1 class="profile-name">${esc(c.name)}</h1>
          <p class="profile-role">${esc([c.title, co.name].filter(Boolean).join(' · '))}</p>
          <p class="profile-meta">
            <span class="status status-${esc(c.status)}">${STATUS[c.status] || 'Lead'}</span>
            <span class="owner">${repAvatar(owner, 'sm')}Owned by ${owner.id === ME ? 'you' : esc(owner.name)}</span>
          </p>
        </div>
      </div>
      <div class="profile-actions">
        ${c.email ? `<a class="btn" href="mailto:${esc(c.email)}">${icon('mail')}Email</a>` : ''}
        ${c.phone ? `<a class="btn" href="tel:${esc(telHref(c.phone))}">${icon('phone')}Call</a>` : ''}
        <button type="button" class="btn btn-primary" data-action="new-deal" data-contact="${esc(c.id)}" data-fk="new-deal">${icon('plus')}New deal</button>
      </div>`;

    $('cp-stats').innerHTML = [
      { label: 'Open pipeline', value: open.length ? compact(sum(open, d => d.value)) : '$0', sub: open.length ? plural(open.length, 'deal') + ', furthest at ' + STAGE[open[0].stage].label : 'No open deals' },
      { label: 'Won to date', value: won.length ? compact(sum(won, d => d.value)) : '$0', sub: won.length ? plural(won.length, 'deal') + ' closed' : 'Nothing closed yet' },
      { label: 'Last contact', value: last ? ago(last.at) : 'Not yet', sub: last ? (last.type === 'email' && last.inbound ? 'Email from ' + esc(first(c.name)) : (TYPE[last.type] || TYPE.note).label + ' by ' + esc(first(getRep(last.by).name))) : 'No activity logged' },
      { label: 'In the CRM since', value: fmt.my.format(c.added), sub: c.source ? 'Source: ' + esc(c.source) : 'Source not recorded' }
    ].map(statHTML).join('');

    const steps = tasksFor(c.id);
    $('cp-tasks').innerHTML = steps.length
      ? steps.map(t => taskHTML(t, mine.length > 1)).join('')
      : '<li class="empty">No next steps yet. Add one so this relationship keeps moving.</li>';

    $('cp-timeline').innerHTML = timelineHTML(c);

    const details = [
      ['Email', c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''],
      ['Phone', c.phone ? `<a href="tel:${esc(telHref(c.phone))}">${esc(c.phone)}</a>` : ''],
      ['Company', esc(co.name)],
      ['Industry', esc(co.industry)],
      ['Location', esc(co.city)],
      ['Buying role', esc(c.role)],
      ['Source', esc(c.source)]
    ].filter(row => row[1]);

    const ordered = mine.slice().sort((a, b) =>
      (isOpen(b) - isOpen(a)) || (isOpen(a) ? byStageDesc(a, b) : (b.closedAt || 0) - (a.closedAt || 0)));
    const colleagues = contacts.filter(x => x.companyId === c.companyId && x.id !== c.id);

    $('cp-side').innerHTML = `
      <section class="card" aria-labelledby="cp-details-title">
        <h2 class="card-title" id="cp-details-title">Details</h2>
        <dl class="facts">${details.map(row => `<div><dt>${row[0]}</dt><dd>${row[1]}</dd></div>`).join('')}</dl>
      </section>
      <section class="card" aria-labelledby="cp-deals-title">
        <h2 class="card-title" id="cp-deals-title">Deals</h2>
        ${ordered.length ? `<ul class="deal-list">${ordered.map(dealRow).join('')}</ul>` : '<p class="empty">No deals yet.</p>'}
      </section>
      ${colleagues.length ? `<section class="card" aria-labelledby="cp-people-title">
        <h2 class="card-title" id="cp-people-title">Also at ${esc(co.name)}</h2>
        <ul class="people">${colleagues.map(x => `<li><a class="person-link" href="#/contacts/${encodeURIComponent(x.id)}">${avatar(x.name)}<span><span class="person-name">${esc(x.name)}</span><span class="person-sub">${esc(x.title)}</span></span></a></li>`).join('')}</ul>
      </section>` : ''}`;
  }

  function dealRow(d) {
    const sub = isOpen(d)
      ? STAGE[d.stage].label + ' · ' + (dayDiff(d.closeDate) < 0 ? 'expected ' : 'closes ') + dateShort(d.closeDate)
      : STAGE[d.stage].label + (d.closedAt ? ' ' + dateShort(d.closedAt) : '');
    return `<li><button type="button" class="deal-row" data-action="open-deal" data-deal="${esc(d.id)}" data-fk="cdeal-${esc(d.id)}">
      <span class="deal-row-top"><span class="deal-row-name">${esc(d.name)}</span><span class="deal-row-value">${money(d.value)}</span></span>
      <span class="deal-row-sub">${pips(d.stage)}${sub}</span>
    </button></li>`;
  }

  function timelineHTML(c) {
    const list = activities.filter(a => a.contactId === c.id).sort((a, b) => b.at - a.at);
    if (!list.length) return '<p class="empty">Nothing logged yet. Notes, calls, emails and meetings will appear here.</p>';
    let out = '';
    let month = '';
    list.forEach(a => {
      const m = fmt.month.format(a.at);
      if (m !== month) {
        if (month) out += '</ol>';
        out += `<h3 class="tl-month">${m}</h3><ol class="tl">`;
        month = m;
      }
      const type = TYPE[a.type] || TYPE.note;
      const by = getRep(a.by);
      let what;
      if (a.type === 'stage') what = `${esc(a.text)} <span class="by">· ${esc(first(by.name))}</span>`;
      else if (a.type === 'email' && a.inbound) what = 'Email from ' + esc(first(c.name));
      else what = `${type.label} <span class="by">· ${esc(by.name)}</span>`;
      out += `<li class="tl-item tl-${esc(a.type)}">
        <span class="tl-icon">${icon(type.icon, 15)}</span>
        <div class="tl-body">
          <div class="tl-head"><span class="tl-what">${what}</span><time class="tl-when" datetime="${a.at.toISOString()}" title="${esc(fmt.full.format(a.at))}">${stamp(a.at)}</time></div>
          ${a.type !== 'stage' && a.text ? `<p class="tl-text">${esc(a.text)}</p>` : ''}
        </div>
      </li>`;
    });
    return out + '</ol>';
  }

  function mountMissing() {
    document.title = 'Not found · ' + D.workspace.name;
    main.innerHTML = `
      <div class="view view-missing">
        <h1 class="page-title">Nothing here</h1>
        <p class="page-sub">That page or contact doesn’t exist.</p>
        <a class="btn" href="#/pipeline">Go to the pipeline</a>
      </div>`;
  }

  /* ---------- Router and refresh ---------- */
  function parseRoute() {
    let parts;
    try {
      parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    } catch (err) {
      return { name: 'missing' };
    }
    if (!parts.length || parts[0] === 'pipeline') return { name: 'pipeline' };
    if (parts[0] === 'contacts') return parts[1] ? { name: 'contact', id: parts[1] } : { name: 'contacts' };
    return { name: 'missing' };
  }

  function route() {
    state.dialogReturn = null;
    closeDialog();
    const r = parseRoute();
    if (r.name === 'contact') {
      if (getContact(r.id)) state.recent = [r.id].concat(state.recent.filter(x => x !== r.id)).slice(0, 5);
      else r.name = 'missing';
    }
    state.route = r;
    renderSidebar();
    if (r.name === 'pipeline') mountPipeline();
    else if (r.name === 'contacts') mountContacts();
    else if (r.name === 'contact') mountContact(r.id);
    else mountMissing();
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    if (state.booted) main.focus({ preventScroll: true });
    state.booted = true;
  }

  /* Re-draw whatever is on screen after the data changes. */
  function refresh() {
    keepFocus(() => {
      renderSidebar();
      const name = state.route.name;
      if (name === 'pipeline') updatePipeline();
      else if (name === 'contacts') updateContacts();
      else if (name === 'contact') updateContact();
      if (state.dialog && state.dialog.kind === 'deal') renderDealSheet();
    });
  }

  /* ---------- Events ---------- */
  const actions = {
    'skip'(el, e) {
      e.preventDefault();
      main.focus();
    },
    'toggle-theme'() {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('crm-theme', next); } catch (err) { /* storage can be blocked on file:// */ }
      keepFocus(renderSidebar);
    },
    'pl-owner'(el) {
      state.pipeline.owner = el.dataset.owner;
      keepFocus(updatePipeline);
    },
    'pl-attention'() {
      state.pipeline.attention = !state.pipeline.attention;
      keepFocus(updatePipeline);
    },
    'pl-lost'() {
      state.pipeline.showLost = !state.pipeline.showLost;
      keepFocus(updatePipeline);
    },
    'open-deal'(el) {
      openDeal(el.dataset.deal, el.dataset.fk);
    },
    'close-dialog'() {
      closeDialog();
    },
    'new-deal'(el) {
      openNewDeal(el.dataset.contact, el.dataset.fk);
    },
    'new-contact'(el) {
      openNewContact(el.dataset.fk);
    },
    'ct-status'(el) {
      state.contacts.status = el.dataset.status;
      keepFocus(updateContacts);
    },
    'ct-sort'(el) {
      const s = state.contacts.sort;
      const key = el.dataset.key;
      if (s.key === key) s.dir = s.dir === 'asc' ? 'desc' : 'asc';
      else { s.key = key; s.dir = SORT_DEFAULT[key] || 'asc'; }
      keepFocus(updateContacts);
    },
    'ct-clear'() {
      state.contacts.q = '';
      state.contacts.owner = 'all';
      state.contacts.status = 'all';
      mountContacts();
      main.focus({ preventScroll: true });
    },
    'go'(el, e) {
      if (e.target.closest('a, button, input, select, label')) return;
      if (window.getSelection && String(window.getSelection()) !== '') return;
      location.hash = el.dataset.href;
    }
  };

  const submits = {
    'add-task'(form) {
      const c = getContact(state.route.id);
      const fd = new FormData(form);
      const text = clean(fd.get('text'));
      if (!c || !text) return;
      const open = dealsOf(c.id).filter(isOpen).sort(byStageDesc);
      tasks.push({ id: newId('t'), contactId: c.id, dealId: open.length ? open[0].id : null, text: text, due: dayAt(Number(fd.get('due')) || 0), done: false });
      form.elements.text.value = '';
      refresh();
    },
    'log-activity'(form) {
      const c = getContact(state.route.id);
      const fd = new FormData(form);
      const text = clean(fd.get('text'));
      const type = TYPE[fd.get('type')] ? String(fd.get('type')) : 'note';
      if (!c || !text) return;
      activities.push({ id: newId('a'), contactId: c.id, type: type, by: ME, at: new Date(), text: text, inbound: false });
      form.elements.text.value = '';
      refresh();
      toast(TYPE[type].label + ' logged for ' + first(c.name));
    },
    'create-deal'(form) {
      const fd = new FormData(form);
      const c = getContact(String(fd.get('contact')));
      const name = clean(fd.get('name'));
      const stageId = OPEN.indexOf(String(fd.get('stage'))) !== -1 ? String(fd.get('stage')) : 'lead';
      if (!c || !name) return;
      const d = {
        id: newId('d'), name: name, contactId: c.id, ownerId: String(fd.get('owner') || ME),
        value: Math.max(0, Math.round(Number(fd.get('value')) || 0)), stage: stageId,
        closeDate: parseIso(fd.get('close')), closedAt: null, created: new Date(), reason: ''
      };
      deals.push(d);
      if (c.status === 'lead' && stageId !== 'lead') c.status = 'prospect';
      activities.push({ id: newId('a'), contactId: c.id, type: 'stage', by: ME, at: new Date(), text: name + ' opened at ' + STAGE[stageId].label, inbound: false });
      closeDialog();
      refresh();
      toast(name + ' added to ' + STAGE[stageId].label);
    },
    'create-contact'(form) {
      const fd = new FormData(form);
      const name = clean(fd.get('name'));
      const companyName = clean(fd.get('company'));
      if (!name || !companyName) return;
      let co = companies.find(x => x.name.toLowerCase() === companyName.toLowerCase());
      if (!co) {
        co = { id: uniqueId(slug(companyName), companies), name: companyName, industry: '', city: '' };
        companies.push(co);
      }
      const c = {
        id: uniqueId(slug(name), contacts), name: name, title: clean(fd.get('title')), companyId: co.id,
        email: clean(fd.get('email')), phone: clean(fd.get('phone')), ownerId: String(fd.get('owner') || ME),
        status: 'lead', role: '', source: 'Added by ' + first(getRep(ME).name), added: new Date()
      };
      contacts.push(c);
      state.dialogReturn = null;
      closeDialog();
      location.hash = '#/contacts/' + encodeURIComponent(c.id);
      toast(name + ' added to contacts');
    }
  };

  document.addEventListener('click', e => {
    const el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    const fn = actions[el.dataset.action];
    if (fn) fn(el, e);
  });

  document.addEventListener('submit', e => {
    const form = e.target.closest ? e.target.closest('form[data-submit]') : null;
    if (!form) return;
    e.preventDefault();
    const fn = submits[form.dataset.submit];
    if (fn) fn(form);
  });

  document.addEventListener('input', e => {
    const key = e.target.dataset ? e.target.dataset.input : null;
    if (key === 'pl-q') {
      state.pipeline.q = e.target.value;
      updatePipeline();
    } else if (key === 'ct-q') {
      state.contacts.q = e.target.value;
      updateContacts();
    }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    const key = t.dataset ? t.dataset.change : null;
    if (key === 'ct-owner') {
      state.contacts.owner = t.value;
      updateContacts();
    } else if (key === 'deal-stage') {
      moveDeal(t.dataset.deal, t.value);
    } else if (key === 'toggle-task') {
      const task = tasks.find(x => x.id === t.dataset.task);
      if (task) {
        task.done = t.checked;
        refresh();
      }
    }
  });

  document.addEventListener('keydown', e => {
    const t = e.target;
    if (t.classList && t.classList.contains('deal')) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDeal(t.dataset.deal, t.dataset.fk);
        return;
      }
      if (e.shiftKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        shiftDeal(t.dataset.deal, e.key === 'ArrowRight' ? 1 : -1);
        return;
      }
    }
    // "/" jumps to the search box of the current view.
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !dialogEl.open) {
      const tag = t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable) return;
      const box = main.querySelector('.search input');
      if (box) {
        e.preventDefault();
        box.focus();
        box.select();
      }
    }
  });

  /* Drag and drop between pipeline columns. */
  const elementOf = node => (node && node.nodeType === 1 ? node : node ? node.parentElement : null);
  const columnOf = e => {
    const el = elementOf(e.target);
    return el ? el.closest('.col') : null;
  };
  const clearOver = () => {
    main.querySelectorAll('.col.is-over').forEach(col => col.classList.remove('is-over'));
  };

  main.addEventListener('dragstart', e => {
    const el = elementOf(e.target);
    const card = el ? el.closest('.deal') : null;
    if (!card) return;
    state.drag = card.dataset.deal;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', state.drag);
    setTimeout(() => card.classList.add('is-dragging'), 0);
  });
  main.addEventListener('dragover', e => {
    const col = columnOf(e);
    if (!col || !state.drag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!col.classList.contains('is-over')) {
      clearOver();
      col.classList.add('is-over');
    }
  });
  main.addEventListener('dragleave', e => {
    const col = columnOf(e);
    if (col && !col.contains(e.relatedTarget)) col.classList.remove('is-over');
  });
  main.addEventListener('drop', e => {
    const col = columnOf(e);
    if (!col || !state.drag) return;
    e.preventDefault();
    const id = state.drag;
    state.drag = null;
    clearOver();
    moveDeal(id, col.dataset.stage);
  });
  main.addEventListener('dragend', () => {
    state.drag = null;
    clearOver();
    main.querySelectorAll('.deal.is-dragging').forEach(card => card.classList.remove('is-dragging'));
  });

  /* ---------- Boot ---------- */
  window.addEventListener('hashchange', route);
  route();
})();

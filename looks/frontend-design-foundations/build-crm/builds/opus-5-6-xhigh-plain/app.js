(function () {
  'use strict';

  const { TEAM, STAGES, SOURCES, LOST_REASONS, makeSampleData } = window.CRM;

  const ME = 'megan';
  const QUIET_AFTER = 14; // days without a call, email or meeting
  const STORE_KEY = 'feltham-crm-v1';
  const COMPANY = 'Feltham Acoustics';

  const main = document.getElementById('main');
  const dialog = document.getElementById('dialog');
  const toasts = document.getElementById('toasts');

  let state = load();

  // View state that should survive moving between pages, but not a reload.
  const ui = {
    owner: 'all', show: 'all', q: '', sort: 'name', dir: 1,
    logType: 'call', drafts: {}, editingNext: false, flash: null, boardLeft: 0
  };

  /* ---------- Storage ---------- */

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      if (saved && saved.contacts && saved.deals && saved.activities) return saved;
    } catch (err) { /* storage blocked or unreadable: use the sample data */ }
    return makeSampleData();
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) { /* changes last until reload */ }
  }

  /* ---------- Small helpers ---------- */

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fold = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const pad = n => String(n).padStart(2, '0');
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
  const sum = list => list.reduce((total, n) => total + n, 0);
  let counter = 0;
  const uid = prefix => prefix + Date.now().toString(36) + (counter++).toString(36);

  const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
  const money = n => gbp.format(n);

  /* ---------- Dates (stored as local YYYY-MM-DD or YYYY-MM-DDTHH:MM) ---------- */

  const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => isoDay(new Date());
  const now = () => { const d = new Date(); return `${isoDay(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const parseDay = iso => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const daysAway = iso => Math.round((parseDay(iso) - parseDay(today())) / 864e5);

  function shortDate(iso) {
    const far = Math.abs(daysAway(iso)) > 300;
    return parseDay(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: far ? 'numeric' : undefined });
  }

  function dueText(iso) {
    const n = daysAway(iso);
    if (n < 0) return `${plural(-n, 'day')} overdue`;
    if (n === 0) return 'Today';
    if (n === 1) return 'Tomorrow';
    if (n < 7) return parseDay(iso).toLocaleDateString('en-GB', { weekday: 'long' });
    return shortDate(iso);
  }

  function dueClass(iso) {
    const n = daysAway(iso);
    return n < 0 ? 'due due-late' : n === 0 ? 'due due-today' : 'due';
  }

  function agoText(iso) {
    const n = -daysAway(iso);
    if (n <= 0) return 'Today';
    if (n === 1) return 'Yesterday';
    return n < 60 ? `${n} days ago` : shortDate(iso);
  }

  function whenText(at) {
    const n = -daysAway(at);
    const dayPart = n === 0 ? 'Today' : n === 1 ? 'Yesterday' : shortDate(at);
    return `${dayPart}, ${at.slice(11, 16)}`;
  }

  function nextWorkday() {
    const d = new Date();
    do { d.setDate(d.getDate() + 1); } while (d.getDay() === 0 || d.getDay() === 6);
    return isoDay(d);
  }

  /* ---------- Looking things up ---------- */

  const stageOf = id => STAGES.find(s => s.id === id);
  const memberOf = id => TEAM.find(t => t.id === id) || { id, name: 'Unassigned' };
  const firstName = id => memberOf(id).name.split(' ')[0];
  const contactById = id => state.contacts.find(c => c.id === id);
  const dealById = id => state.deals.find(d => d.id === id);
  const isOpen = d => !stageOf(d.stage).closed;
  const dealsOf = contactId => state.deals.filter(d => d.contactId === contactId);
  const openValue = c => sum(dealsOf(c.id).filter(isOpen).map(d => d.value));
  const isDue = c => Boolean(c.next) && daysAway(c.next.due) <= 0;
  const byOwner = item => ui.owner === 'all' || item.owner === ui.owner;

  function lastTouch(contactId) {
    return state.activities
      .filter(a => a.contactId === contactId && ['call', 'email', 'meeting'].includes(a.type))
      .reduce((latest, a) => (!latest || a.at > latest ? a.at : latest), null);
  }

  function quietDays(c) {
    const since = -daysAway(lastTouch(c.id) || c.added);
    return since >= QUIET_AFTER ? since : 0;
  }

  const isQuiet = c => quietDays(c) > 0 && dealsOf(c.id).some(isOpen);

  /* ---------- Shared pieces of markup ---------- */

  const ICONS = {
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 7 9 6 9-6"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    note: '<path d="M4 4h16v10l-6 6H4z"/><path d="M14 20v-6h6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  const KINDS = {
    call: { label: 'Call', icon: 'phone' },
    email: { label: 'Email', icon: 'mail' },
    meeting: { label: 'Meeting', icon: 'calendar' },
    task: { label: 'To-do', icon: 'check' },
    note: { label: 'Note', icon: 'note' },
    deal: { label: 'Deal', icon: 'right' }
  };

  function segmented(name, legend, options, value) {
    return `<fieldset class="seg"><legend class="vh">${esc(legend)}</legend>${options.map(([v, label]) => `
      <label><input type="radio" name="${name}" value="${v}" data-focus="${name}-${v}"${v === value ? ' checked' : ''}><span>${label}</span></label>`).join('')}
    </fieldset>`;
  }

  const ownerPicker = () => segmented('owner-filter', 'Show work owned by',
    [['all', 'Everyone'], ...TEAM.map(t => [t.id, esc(firstName(t.id))])], ui.owner);

  function options(list, value) {
    return list.map(([v, label]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(label)}</option>`).join('');
  }

  function field(name, label, control, wide) {
    return `<div class="field${wide ? ' field-wide' : ''}">
      <label for="f-${name}">${label}</label>${control}
      <p class="error" id="f-${name}-err" hidden></p>
    </div>`;
  }

  const input = (name, value, attrs = '') =>
    `<input id="f-${name}" name="${name}" value="${esc(value)}" autocomplete="off" ${attrs}>`;

  function meter(stageId) {
    const open = STAGES.filter(s => !s.closed);
    const at = open.findIndex(s => s.id === stageId);
    return `<span class="meter" aria-hidden="true">${open.map((s, i) => `<i${i <= at ? ' class="on"' : ''}></i>`).join('')}</span>`;
  }

  /* ---------- Deals page ---------- */

  function dealsSummary(open) {
    if (!open.length) return 'No open deals here.';
    const people = [...new Set(open.map(d => d.contactId))].map(contactById).filter(c => c.next);
    const late = people.filter(c => daysAway(c.next.due) < 0).length;
    const due = people.filter(c => daysAway(c.next.due) === 0).length;
    const parts = [];
    if (late) parts.push(`${plural(late, 'follow-up')} overdue`);
    if (due) parts.push(`${late ? due : plural(due, 'follow-up')} due today`);
    return `${money(sum(open.map(d => d.value)))} in ${plural(open.length, 'open deal')}. ${parts.length ? parts.join(', ') : 'No follow-ups due today'}.`;
  }

  function cardNext(d, c) {
    const quiet = quietDays(c);
    const quietNote = quiet ? `<span class="quiet">Quiet for ${quiet} days</span>` : '';
    if (!c.next) {
      return `<div class="card-next"><p>No next step</p><p class="card-due">${quietNote}</p></div>`;
    }
    return `<div class="card-next"><p>${esc(c.next.text)}</p>
      <p class="card-due"><span class="${dueClass(c.next.due)}">${dueText(c.next.due)}</span>${quietNote}</p></div>`;
  }

  function dealCard(d) {
    const c = contactById(d.contactId);
    const stage = stageOf(d.stage);
    const following = STAGES[STAGES.indexOf(stage) + 1];
    const moveLabel = !stage.closed && (following.id === 'won' ? 'Mark as won' : `Move to ${following.name}`);
    return `<li class="card${ui.flash === d.id ? ' flash' : ''}" draggable="true" data-deal="${esc(d.id)}">
      <h3 class="card-title"><button type="button" data-action="edit-deal" data-id="${esc(d.id)}" data-focus="deal-${esc(d.id)}">${esc(d.title)}</button></h3>
      <p class="card-who"><a href="#/contacts/${esc(c.id)}" draggable="false">${esc(c.name)}</a>, ${esc(c.company)}</p>
      <p class="card-money"><strong class="money">${money(d.value)}</strong><span>${esc(firstName(d.owner))}</span></p>
      ${stage.closed
        ? `<div class="card-next"><p>${d.closedOn ? shortDate(d.closedOn) : ''}${d.lostReason ? `. ${esc(d.lostReason)}` : ''}</p></div>`
        : cardNext(d, c)}
      ${moveLabel ? `<button type="button" class="icon-btn advance" data-action="advance" data-id="${esc(d.id)}" data-focus="adv-${esc(d.id)}" title="${moveLabel}" aria-label="${moveLabel}: ${esc(d.title)}">${icon('right')}</button>` : ''}
    </li>`;
  }

  function stageColumn(stage, deals) {
    const list = deals.filter(d => d.stage === stage.id);
    if (stage.closed) {
      list.sort((a, b) => (a.closedOn < b.closedOn ? 1 : -1));
    } else {
      const due = d => (contactById(d.contactId).next || { due: '9999' }).due;
      list.sort((a, b) => due(a).localeCompare(due(b)));
    }
    return `<section class="col" data-stage="${stage.id}" aria-labelledby="col-${stage.id}">
      <header class="col-head">
        <h2 id="col-${stage.id}">${stage.name}</h2>
        <span class="count">${plural(list.length, 'deal')}</span>
        <p class="money">${money(sum(list.map(d => d.value)))}</p>
      </header>
      ${list.length
        ? `<ul class="cards" role="list">${list.map(dealCard).join('')}</ul>`
        : '<p class="col-empty">No deals at this stage.</p>'}
    </section>`;
  }

  function dealsView() {
    const deals = state.deals.filter(byOwner);
    const column = id => stageColumn(stageOf(id), deals);
    return `<div class="page page-board">
      <header class="page-head">
        <div>
          <h1 tabindex="-1">Deals</h1>
          <p class="summary">${dealsSummary(deals.filter(isOpen))}</p>
        </div>
        <div class="page-tools">
          ${ownerPicker()}
          <button type="button" class="btn primary" data-action="new-deal" data-focus="new-deal">New deal</button>
        </div>
      </header>
      <div class="board">
        ${STAGES.filter(s => !s.closed).map(s => column(s.id)).join('')}
        <div class="col-stack">${column('won')}${column('lost')}</div>
      </div>
    </div>`;
  }

  /* ---------- Contacts page ---------- */

  const SHOW = {
    all: { label: 'All', test: () => true },
    due: { label: 'Due now', test: isDue },
    quiet: { label: 'Gone quiet', test: isQuiet }
  };

  const COLUMNS = [
    { key: 'name', label: 'Name', value: c => fold(c.name) },
    { key: 'company', label: 'Company', value: c => fold(c.company), wide: true },
    { key: 'due', label: 'Next step', value: c => (c.next ? c.next.due : null) },
    { key: 'touch', label: 'Last contact', value: c => lastTouch(c.id), wide: true },
    { key: 'value', label: 'Open deals', value: openValue, wide: true, num: true, firstDir: -1 },
    { key: 'owner', label: 'Owner', value: c => memberOf(c.owner).name, wide: true }
  ];

  function visibleContacts() {
    const q = fold(ui.q.trim());
    const { value } = COLUMNS.find(col => col.key === ui.sort);
    return state.contacts
      .filter(byOwner)
      .filter(SHOW[ui.show].test)
      .filter(c => !q || fold([c.name, c.company, c.role, c.city, c.email].join(' ')).includes(q))
      .sort((a, b) => {
        const x = value(a), y = value(b);
        if (x === y) return a.name.localeCompare(b.name);
        if (x === null) return 1; // blanks go last in either direction
        if (y === null) return -1;
        return (x < y ? -1 : 1) * ui.dir;
      });
  }

  function contactsSummary(shown) {
    const total = state.contacts.length;
    return shown === total ? plural(total, 'contact') : `Showing ${shown} of ${plural(total, 'contact')}`;
  }

  function contactRow(c) {
    const touch = lastTouch(c.id);
    const value = openValue(c);
    const href = `#/contacts/${esc(c.id)}`;
    return `<tr data-href="${href}">
      <th scope="row"><a href="${href}">${esc(c.name)}</a>
        <span class="sub">${esc(c.role)}<span class="narrow-only">${c.role ? ', ' : ''}${esc(c.company)}</span></span></th>
      <td class="wide">${esc(c.company)}<span class="sub">${esc(c.city)}</span></td>
      <td>${c.next
        ? `${esc(c.next.text)}<span class="sub"><span class="${dueClass(c.next.due)}">${dueText(c.next.due)}</span></span>`
        : '<span class="muted">None</span>'}</td>
      <td class="wide">${touch ? agoText(touch) : '<span class="muted">Not yet</span>'}</td>
      <td class="wide num">${value ? money(value) : '<span class="muted">None</span>'}</td>
      <td class="wide">${esc(firstName(c.owner))}</td>
    </tr>`;
  }

  function contactResults(list) {
    if (!list.length) {
      const q = ui.q.trim();
      const why = q ? `No contacts match “${esc(q)}” with these filters.`
        : ui.show === 'due' ? 'Nothing is due. Everyone here is up to date.'
        : ui.show === 'quiet' ? `Everyone with an open deal has been in touch in the last ${QUIET_AFTER} days.`
        : 'No contacts here yet.';
      const filtered = q || ui.show !== 'all' || ui.owner !== 'all';
      return `<div class="empty"><p>${why}</p>${filtered ? '<button type="button" class="btn" data-action="clear-filters">Show all contacts</button>' : ''}</div>`;
    }
    const head = COLUMNS.map(col => {
      const on = ui.sort === col.key;
      const classes = [col.wide && 'wide', col.num && 'num'].filter(Boolean).join(' ');
      return `<th scope="col" class="${classes}"${on ? ` aria-sort="${ui.dir === 1 ? 'ascending' : 'descending'}"` : ''}>
        <button type="button" data-action="sort" data-key="${col.key}" data-focus="sort-${col.key}">${col.label}<svg class="sort" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 2 9 8H1z"/></svg></button></th>`;
    }).join('');
    return `<table class="table"><caption class="vh">Contacts</caption>
      <thead><tr>${head}</tr></thead><tbody>${list.map(contactRow).join('')}</tbody></table>`;
  }

  function contactsView() {
    const list = visibleContacts();
    const mine = state.contacts.filter(byOwner);
    const show = Object.entries(SHOW).map(([id, s]) => [id, `${s.label} <span class="seg-count">${mine.filter(s.test).length}</span>`]);
    return `<div class="page">
      <header class="page-head">
        <div>
          <h1 tabindex="-1">Contacts</h1>
          <p class="summary" id="contacts-summary" role="status">${contactsSummary(list.length)}</p>
        </div>
        <button type="button" class="btn primary" data-action="new-contact" data-focus="new-contact">New contact</button>
      </header>
      <div class="filters">
        <div class="search">${icon('search')}
          <input type="search" id="contact-search" data-focus="search" value="${esc(ui.q)}" placeholder="Name, company or city" aria-label="Search contacts" autocomplete="off" spellcheck="false"></div>
        ${segmented('show', 'Show', show, ui.show)}
        ${ownerPicker()}
      </div>
      <div id="contact-results">${contactResults(list)}</div>
    </div>`;
  }

  function refreshContactResults() {
    const list = visibleContacts();
    document.getElementById('contact-results').innerHTML = contactResults(list);
    document.getElementById('contacts-summary').textContent = contactsSummary(list.length);
  }

  /* ---------- One contact ---------- */

  function nextStepForm(c) {
    const step = c.next || { kind: 'call', text: '', due: nextWorkday() };
    const kinds = ['call', 'email', 'meeting', 'task'].map(k => [k, KINDS[k].label]);
    return `<form class="next-form" data-form="next" novalidate>
      ${field('step', 'What happens next?', input('step', step.text, 'maxlength="140"'), true)}
      ${field('kind', 'Type', `<select id="f-kind" name="kind">${options(kinds, step.kind)}</select>`)}
      ${field('due', 'Due', input('due', step.due, 'type="date"'))}
      <div class="form-actions">
        <button class="btn primary">Save next step</button>
        <button type="button" class="btn quiet-btn" data-action="cancel-next">Cancel</button>
      </div>
    </form>`;
  }

  function nextStepSection(c) {
    let body;
    if (ui.editingNext) {
      body = nextStepForm(c);
    } else if (c.next) {
      const kind = KINDS[c.next.kind] || KINDS.task;
      body = `<p class="next-text">${esc(c.next.text)}</p>
        <p class="next-meta">${icon(kind.icon)}<span>${kind.label}</span><span class="${dueClass(c.next.due)}">${dueText(c.next.due)}</span></p>
        <div class="form-actions">
          <button type="button" class="btn primary" data-action="finish-next">Mark as done</button>
          <button type="button" class="btn" data-action="edit-next" data-focus="edit-next">Change</button>
        </div>`;
    } else {
      body = `<p class="next-text">Nothing planned</p>
        <div class="form-actions"><button type="button" class="btn primary" data-action="edit-next" data-focus="edit-next">Add next step</button></div>`;
    }
    return `<section class="next${c.next || ui.editingNext ? '' : ' next-none'}" aria-labelledby="next-h"><h2 id="next-h">Next step</h2>${body}</section>`;
  }

  function historySection(c) {
    const events = state.activities.filter(a => a.contactId === c.id).reverse()
      .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
    const types = ['call', 'email', 'meeting', 'note'].map(k => [k, KINDS[k].label]);
    return `<section class="history" aria-labelledby="history-h">
      <h2 id="history-h">History</h2>
      <form class="log-form" data-form="log" novalidate>
        ${segmented('log-type', 'What are you adding?', types, ui.logType)}
        <div class="field">
          <label class="vh" for="f-note">What happened?</label>
          <textarea id="f-note" name="note" rows="3" placeholder="What happened?">${esc(ui.drafts[c.id] || '')}</textarea>
          <p class="error" id="f-note-err" hidden></p>
        </div>
        <button class="btn" data-focus="log-save">Add to history</button>
      </form>
      ${events.length ? `<ol class="events" role="list">${events.map(a => {
        const kind = KINDS[a.type] || KINDS.note;
        return `<li class="event event-${esc(a.type)}">
          <span class="event-icon">${icon(kind.icon)}</span>
          <div>
            <p class="event-meta"><strong>${kind.label}</strong><span>${esc(firstName(a.by))}</span><time datetime="${esc(a.at)}">${whenText(a.at)}</time></p>
            <p class="event-text">${esc(a.text)}</p>
          </div></li>`;
      }).join('')}</ol>` : '<p class="muted">Nothing yet. Add your first call or email above.</p>'}
    </section>`;
  }

  function contactDeals(c) {
    const deals = dealsOf(c.id).sort((a, b) => isOpen(b) - isOpen(a) || (a.closedOn < b.closedOn ? 1 : -1));
    return `<section class="panel panel-deals" aria-labelledby="cd-h">
      <div class="panel-head"><h2 id="cd-h">Deals</h2>
        <button type="button" class="btn small" data-action="new-deal" data-contact="${esc(c.id)}" data-focus="new-deal">New deal</button></div>
      ${deals.length ? `<ul class="deal-list" role="list">${deals.map(d => {
        const stage = stageOf(d.stage);
        const status = stage.closed
          ? `${stage.name}${d.closedOn ? ` ${shortDate(d.closedOn)}` : ''}${d.lostReason ? `. ${esc(d.lostReason)}` : ''}`
          : `${meter(d.stage)}${stage.name}`;
        return `<li class="${stage.closed ? 'is-closed' : ''}">
          <button type="button" class="deal-link" data-action="edit-deal" data-id="${esc(d.id)}" data-focus="deal-${esc(d.id)}">${esc(d.title)}</button>
          <strong class="money">${money(d.value)}</strong>
          <p class="deal-status">${status}</p>
          ${!stage.closed && d.close ? `<p class="deal-close">Expected ${shortDate(d.close)}</p>` : ''}
        </li>`;
      }).join('')}</ul>` : '<p class="muted">No deals yet.</p>'}
    </section>`;
  }

  function contactDetails(c) {
    const colleagues = state.contacts.filter(o => o.id !== c.id && fold(o.company) === fold(c.company));
    const touch = lastTouch(c.id);
    const row = (label, value) => (value ? `<div><dt>${label}</dt><dd>${value}</dd></div>` : '');
    return `<section class="panel panel-details" aria-labelledby="det-h">
      <h2 id="det-h">Details</h2>
      <dl class="details">
        ${row('Owner', esc(memberOf(c.owner).name))}
        ${row('Last contact', touch ? agoText(touch) : 'Not yet')}
        ${row('Found us through', esc(c.source))}
        ${row('Added', shortDate(c.added))}
        ${row('Colleagues', colleagues.map(o => `<a href="#/contacts/${esc(o.id)}">${esc(o.name)}</a><span class="sub">${esc(o.role)}</span>`).join(''))}
      </dl>
    </section>`;
  }

  function contactView(id) {
    const c = contactById(id);
    if (!c) {
      return `<div class="page"><h1 tabindex="-1">Contact not found</h1>
        <p class="summary">They may have been deleted. <a href="#/contacts">See all contacts</a></p></div>`;
    }
    const place = [c.role && esc(c.role), esc(c.company), c.city && esc(c.city)].filter(Boolean).join(', ');
    return `<div class="page page-contact">
      <a class="back" href="#/contacts">${icon('left')}All contacts</a>
      <header class="contact-head">
        <div><h1 tabindex="-1">${esc(c.name)}</h1><p class="contact-place">${place}</p></div>
        <div class="reach">
          ${c.phone ? `<a class="btn" href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${icon('phone')}${esc(c.phone)}</a>` : ''}
          ${c.email ? `<a class="btn" href="mailto:${esc(c.email)}">${icon('mail')}<span class="clip">${esc(c.email)}</span></a>` : ''}
          <button type="button" class="btn quiet-btn" data-action="edit-contact" data-id="${esc(c.id)}" data-focus="edit-contact">Edit details</button>
        </div>
      </header>
      <div class="contact-grid">
        <div class="contact-main">${nextStepSection(c)}${historySection(c)}</div>
        <div class="contact-side">${contactDeals(c)}${contactDetails(c)}</div>
      </div>
    </div>`;
  }

  /* ---------- Routing and rendering ---------- */

  function route() {
    const [page, id] = location.hash.replace(/^#\/?/, '').split('/');
    if (page === 'contacts' && id) return { page: 'contact', id };
    return { page: page === 'contacts' ? 'contacts' : 'deals' };
  }

  const VIEWS = { deals: dealsView, contacts: contactsView, contact: contactView };

  // Redraws the current page, keeping keyboard focus and the board's sideways scroll where they were.
  function render() {
    const { page, id } = route();
    const active = document.activeElement;
    const focusKey = main.contains(active) ? active.dataset.focus : null;
    const oldBoard = main.querySelector('.board');
    if (oldBoard) ui.boardLeft = oldBoard.scrollLeft;

    main.innerHTML = VIEWS[page](id);

    const board = main.querySelector('.board');
    if (board) board.scrollLeft = ui.boardLeft;
    if (focusKey) focusOn(focusKey) || focusOn(focusKey.replace(/^adv-/, 'deal-'));
    if (ui.flash) {
      const moved = main.querySelector('.flash');
      if (moved) moved.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      ui.flash = null;
    }

    const contact = page === 'contact' && contactById(id);
    document.title = `${contact ? contact.name : page === 'deals' ? 'Deals' : 'Contacts'} · ${COMPANY}`;
    document.querySelectorAll('[data-nav]').forEach(link => {
      if (link.dataset.nav === (page === 'deals' ? 'deals' : 'contacts')) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function focusOn(key) {
    const el = [...main.querySelectorAll('[data-focus]')].find(node => node.dataset.focus === key);
    if (el) el.focus({ preventScroll: true });
    return Boolean(el);
  }

  // Following a link starts at the top. Going back returns to where you were in the list.
  let followedLink = false;
  let currentHash = location.hash;
  const scrollPositions = {};
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function goTo(hash) {
    followedLink = true;
    location.hash = hash;
  }

  window.addEventListener('hashchange', () => {
    scrollPositions[currentHash] = window.scrollY;
    currentHash = location.hash;
    ui.editingNext = false;
    if (dialog.open) dialog.close();
    render();
    window.scrollTo(0, followedLink ? 0 : scrollPositions[currentHash] || 0);
    followedLink = false;
    const heading = main.querySelector('h1');
    if (heading) heading.focus({ preventScroll: true });
  });

  /* ---------- Changing data ---------- */

  function log(contactId, type, text) {
    state.activities.push({ id: uid('a'), contactId, type, text, by: ME, at: now() });
  }

  // Every change goes through here, so every change is saved and can be undone.
  function commit(message, change) {
    const before = JSON.stringify(state);
    change();
    save();
    render();
    toast(message, () => {
      state = JSON.parse(before);
      ui.editingNext = false;
      save();
      const { page, id } = route();
      if (page === 'contact' && !contactById(id)) goTo('#/contacts');
      else render();
      main.focus({ preventScroll: true });
    });
  }

  let toastTimer;
  function toast(message, undo) {
    toasts.innerHTML = '<div class="toast"><span></span><button type="button">Undo</button></div>';
    const box = toasts.firstElementChild;
    const hide = () => { if (box.isConnected) box.remove(); };
    const start = () => { clearTimeout(toastTimer); toastTimer = setTimeout(hide, 8000); };
    const pause = () => clearTimeout(toastTimer);
    box.firstElementChild.textContent = message;
    box.lastElementChild.addEventListener('click', () => { pause(); hide(); undo(); });
    box.addEventListener('mouseenter', pause);
    box.addEventListener('mouseleave', start);
    box.addEventListener('focusin', pause);
    box.addEventListener('focusout', start);
    start();
  }

  function applyStage(d, stageId) {
    const stage = stageOf(stageId);
    d.stage = stageId;
    d.closedOn = stage.closed ? today() : '';
    if (stageId !== 'lost') d.lostReason = '';
    log(d.contactId, 'deal', `${d.title} moved to ${stage.name}`);
  }

  function moveDeal(id, stageId) {
    const d = dealById(id);
    if (!d || d.stage === stageId) return;
    ui.flash = id;
    commit(`${d.title} moved to ${stageOf(stageId).name}.`, () => applyStage(d, stageId));
  }

  /* ---------- Dialogs ---------- */

  function openDialog({ title, form, id, fields, submit, remove, aside }) {
    dialog.innerHTML = `<form data-form="${form}" data-id="${esc(id || '')}" novalidate>
      <header class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>
        <button type="button" class="icon-btn" data-action="close-dialog" aria-label="Close">${icon('close')}</button></header>
      <div class="dialog-body">${fields}${aside || ''}</div>
      <footer class="dialog-foot">
        ${remove ? `<button type="button" class="btn danger" data-action="${remove.action}" data-id="${esc(id)}">${remove.label}</button>` : ''}
        <button type="button" class="btn quiet-btn" data-action="close-dialog">Cancel</button>
        <button class="btn primary">${submit}</button>
      </footer></form>`;
    dialog.showModal();
    const first = dialog.querySelector('.field input, .field select');
    if (first) first.focus();
  }

  const teamOptions = () => TEAM.map(t => [t.id, t.name]);

  function openDealDialog(id, contactId) {
    const existing = id && dealById(id);
    if (!existing && !state.contacts.length) return openContactDialog();
    const c = contactById(contactId);
    const d = existing || {
      title: '', contactId: contactId || '', value: '', stage: 'enquiry', close: '', lostReason: '',
      owner: ui.owner !== 'all' ? ui.owner : c ? c.owner : ME
    };
    const people = state.contacts.slice().sort((a, b) => a.name.localeCompare(b.name)).map(p => [p.id, `${p.name}, ${p.company}`]);
    openDialog({
      title: existing ? 'Edit deal' : 'New deal', form: 'deal', id,
      submit: existing ? 'Save deal' : 'Add deal',
      remove: existing && { action: 'delete-deal', label: 'Delete deal' },
      fields:
        field('title', 'What are they buying?', input('title', d.title, 'maxlength="90"'), true) +
        field('contactId', 'Contact', `<select id="f-contactId" name="contactId">${options([['', 'Choose a contact'], ...people], d.contactId)}</select>`, true) +
        field('value', 'Value in pounds', input('value', d.value === '' ? '' : Number(d.value).toLocaleString('en-GB'), 'inputmode="decimal"')) +
        field('stage', 'Stage', `<select id="f-stage" name="stage">${options(STAGES.map(s => [s.id, s.name]), d.stage)}</select>`) +
        field('close', 'Expected to close', input('close', d.close, 'type="date"')) +
        field('dealOwner', 'Owner', `<select id="f-dealOwner" name="dealOwner">${options(teamOptions(), d.owner)}</select>`) +
        `<div class="field-wide" data-lost${d.stage === 'lost' ? '' : ' hidden'}>${
          field('lostReason', 'Why was it lost?', `<select id="f-lostReason" name="lostReason">${options([['', 'Not recorded'], ...LOST_REASONS.map(r => [r, r])], d.lostReason)}</select>`)}</div>`
    });
  }

  function openContactDialog(id) {
    const existing = id && contactById(id);
    const c = existing || { name: '', role: '', company: '', city: '', email: '', phone: '', source: SOURCES[0], owner: ui.owner !== 'all' ? ui.owner : ME };
    openDialog({
      title: existing ? 'Edit contact' : 'New contact', form: 'contact', id,
      submit: existing ? 'Save contact' : 'Add contact',
      remove: existing && { action: 'delete-contact', label: 'Delete contact' },
      fields:
        field('name', 'Name', input('name', c.name)) +
        field('company', 'Company', input('company', c.company)) +
        field('role', 'Role (optional)', input('role', c.role)) +
        field('city', 'Town or city (optional)', input('city', c.city)) +
        field('email', 'Email (optional)', input('email', c.email, 'type="email"')) +
        field('phone', 'Phone (optional)', input('phone', c.phone, 'type="tel"')) +
        field('contactOwner', 'Owner', `<select id="f-contactOwner" name="contactOwner">${options(teamOptions(), c.owner)}</select>`) +
        field('source', 'Found us through', `<select id="f-source" name="source">${options(SOURCES.map(s => [s, s]), c.source)}</select>`)
    });
  }

  /* ---------- Forms ---------- */

  // Shows messages next to the fields they are about. Returns true when there is nothing to fix.
  function passes(form, errors) {
    form.querySelectorAll('[aria-invalid]').forEach(el => { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
    form.querySelectorAll('.error').forEach(p => { p.hidden = true; p.textContent = ''; });
    const names = Object.keys(errors).filter(name => errors[name]);
    names.forEach(name => {
      const el = form.querySelector(`#f-${name}`);
      const p = form.querySelector(`#f-${name}-err`);
      p.textContent = errors[name];
      p.hidden = false;
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', p.id);
    });
    if (names.length) form.querySelector(`#f-${names[0]}`).focus();
    return !names.length;
  }

  const formValues = form => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));

  const SUBMIT = {
    deal(form) {
      const v = formValues(form);
      const value = Number(v.value.replace(/[£,\s]/g, ''));
      if (!passes(form, {
        title: !v.title && 'Say what the deal is for.',
        contactId: !v.contactId && 'Choose who the deal is with.',
        value: (!v.value || !(value >= 0) || !isFinite(value)) && 'Enter an amount, such as 4500.'
      })) return;
      const id = form.dataset.id;
      const fields = { title: v.title, contactId: v.contactId, value: Math.round(value), close: v.close, owner: v.dealOwner };
      dialog.close();
      if (id) {
        commit(`${v.title} saved.`, () => {
          const d = dealById(id);
          Object.assign(d, fields);
          if (d.stage !== v.stage) applyStage(d, v.stage);
          if (d.stage === 'lost') d.lostReason = v.lostReason;
        });
      } else {
        const d = Object.assign({ id: uid('d'), stage: v.stage, closedOn: stageOf(v.stage).closed ? today() : '', lostReason: v.stage === 'lost' ? v.lostReason : '' }, fields);
        ui.flash = d.id;
        if (ui.owner !== 'all' && ui.owner !== d.owner) ui.owner = 'all';
        commit(`${d.title} added to ${stageOf(d.stage).name}.`, () => {
          state.deals.push(d);
          log(d.contactId, 'deal', `${d.title} added at ${money(d.value)}`);
        });
      }
    },

    contact(form) {
      const v = formValues(form);
      if (!passes(form, {
        name: !v.name && 'Enter their name.',
        company: !v.company && 'Enter the company they work for.',
        email: v.email && !/^\S+@\S+\.\S+$/.test(v.email) && 'This email address looks incomplete.'
      })) return;
      const fields = { name: v.name, company: v.company, role: v.role, city: v.city, email: v.email, phone: v.phone, source: v.source, owner: v.contactOwner };
      const id = form.dataset.id;
      dialog.close();
      if (id) {
        commit(`${v.name} saved.`, () => Object.assign(contactById(id), fields));
      } else {
        const c = Object.assign({ id: uid('c'), added: today(), next: null }, fields);
        commit(`${c.name} added.`, () => state.contacts.push(c));
        goTo(`#/contacts/${c.id}`);
      }
    },

    next(form) {
      const v = formValues(form);
      if (!passes(form, {
        step: !v.step && 'Say what you will do next.',
        due: !v.due && 'Pick a date.'
      })) return;
      const { id } = route();
      ui.editingNext = false;
      commit('Next step saved.', () => { contactById(id).next = { kind: v.kind, text: v.step, due: v.due }; });
      focusOn('edit-next');
    },

    log(form) {
      const v = formValues(form);
      if (!passes(form, { note: !v.note && 'Write a line about what happened.' })) return;
      const { id } = route();
      const type = v['log-type'];
      delete ui.drafts[id];
      commit(`${KINDS[type].label} added to history.`, () => log(id, type, v.note));
    }
  };

  /* ---------- Buttons ---------- */

  const ACTIONS = {
    skip(el, event) {
      event.preventDefault(); // the hash is used for routing
      main.focus();
    },
    'new-deal': el => openDealDialog(null, el.dataset.contact),
    'edit-deal': el => openDealDialog(el.dataset.id),
    'new-contact': () => openContactDialog(),
    'edit-contact': el => openContactDialog(el.dataset.id),
    'close-dialog': () => dialog.close(),

    advance(el) {
      const d = dealById(el.dataset.id);
      moveDeal(d.id, STAGES[STAGES.indexOf(stageOf(d.stage)) + 1].id);
    },

    'delete-deal'(el) {
      const d = dealById(el.dataset.id);
      dialog.close();
      commit(`${d.title} deleted.`, () => { state.deals = state.deals.filter(x => x.id !== d.id); });
    },

    'delete-contact'(el) {
      const c = contactById(el.dataset.id);
      const count = dealsOf(c.id).length;
      dialog.close();
      goTo('#/contacts');
      commit(`${c.name}${count ? ` and ${plural(count, 'deal')}` : ''} deleted.`, () => {
        state.contacts = state.contacts.filter(x => x.id !== c.id);
        state.deals = state.deals.filter(x => x.contactId !== c.id);
        state.activities = state.activities.filter(x => x.contactId !== c.id);
      });
    },

    'edit-next'() {
      ui.editingNext = true;
      render();
      main.querySelector('#f-step').focus();
    },
    'cancel-next'() {
      ui.editingNext = false;
      render();
      focusOn('edit-next');
    },
    'finish-next'() {
      const c = contactById(route().id);
      const step = c.next;
      ui.editingNext = true; // go straight on to planning the one after
      commit('Done, and added to history.', () => { log(c.id, step.kind, step.text); c.next = null; });
      main.querySelector('#f-step').focus();
    },

    sort(el) {
      const { key } = el.dataset;
      if (ui.sort === key) ui.dir *= -1;
      else { ui.sort = key; ui.dir = COLUMNS.find(col => col.key === key).firstDir || 1; }
      render();
    },
    'clear-filters'() {
      Object.assign(ui, { q: '', show: 'all', owner: 'all' });
      render();
      focusOn('search');
    },

    reset() {
      const menu = document.getElementById('me-menu');
      if (menu.hidePopover) menu.hidePopover();
      commit('Sample data reset.', () => { state = makeSampleData(); });
    }
  };

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href^="#/"]');
    if (link) {
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey && link.getAttribute('href') !== location.hash) followedLink = true;
      return;
    }
    const button = event.target.closest('[data-action]');
    if (button) return ACTIONS[button.dataset.action](button, event);

    // Clicking anywhere on a row or card is a shortcut for the link or button inside it.
    if (event.target.closest('a, button, input, select, textarea, label')) return;
    if (String(window.getSelection())) return;
    const row = event.target.closest('tr[data-href]');
    if (row) return goTo(row.dataset.href);
    const card = event.target.closest('li[data-deal]');
    if (card) openDealDialog(card.dataset.deal);
  });

  document.addEventListener('submit', event => {
    const name = event.target.dataset.form;
    if (!name) return;
    event.preventDefault();
    SUBMIT[name](event.target);
  });

  main.addEventListener('change', event => {
    const { name, value } = event.target;
    if (name === 'owner-filter') { ui.owner = value; render(); }
    if (name === 'show') { ui.show = value; render(); }
    if (name === 'log-type') ui.logType = value;
  });

  main.addEventListener('input', event => {
    if (event.target.id === 'contact-search') { ui.q = event.target.value; refreshContactResults(); }
    if (event.target.id === 'f-note') ui.drafts[route().id] = event.target.value;
  });

  dialog.addEventListener('change', event => {
    if (event.target.name === 'stage') dialog.querySelector('[data-lost]').hidden = event.target.value !== 'lost';
  });

  /* ---------- Dragging deals between stages ---------- */

  let dragging = null;
  let overColumn = null;

  function setOver(column) {
    if (column === overColumn) return;
    if (overColumn) overColumn.classList.remove('over');
    if (column) column.classList.add('over');
    overColumn = column;
  }

  function endDrag() {
    setOver(null);
    dragging = null;
    main.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging'));
  }

  main.addEventListener('dragstart', event => {
    const card = event.target instanceof Element && event.target.closest('li[data-deal]');
    if (!card) return;
    dragging = card.dataset.deal;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', dragging);
    requestAnimationFrame(() => card.classList.add('dragging')); // after the browser has taken its drag picture
  });

  main.addEventListener('dragover', event => {
    if (!dragging) return;
    const column = event.target instanceof Element ? event.target.closest('[data-stage]') : null;
    if (column) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    }
    setOver(column);
  });

  main.addEventListener('drop', event => {
    if (!dragging || !overColumn) return;
    event.preventDefault();
    const id = dragging;
    const { stage } = overColumn.dataset;
    endDrag();
    moveDeal(id, stage);
  });

  main.addEventListener('dragend', endDrag);

  render();
})();

/* Tallybook: contacts, pipeline, contact page.
   Vanilla JS, classic script, hash routes. Works from file://.
   State lives in memory: changes last until the page is reloaded. */
(() => {
  'use strict';

  const { team, me, stages, contacts, deals, activities } = window.CRM;
  const DAY = 864e5;

  const main = document.getElementById('main');
  const modal = document.getElementById('modal');
  const drawer = document.getElementById('drawer');
  const toastRegion = document.getElementById('toasts');
  const announcer = document.getElementById('announcer');
  const $ = (selector, root = document) => root.querySelector(selector);

  const ui = {
    q: '', owner: 'all', status: 'all',
    sortKey: 'name', sortDir: 'asc',
    pipelineOwner: 'all',
    page: null, contactId: null, expandedFor: null, landedId: null
  };
  let seq = 100;

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const submitKeys = isMac ? '⌘ Enter' : 'Ctrl + Enter';


  /* ------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------ */

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
  const icon = (name) => `<svg class="ui-icon" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const startOfDay = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const dayDiff = (ts) => Math.round((startOfDay(ts) - startOfDay(Date.now())) / DAY); // negative = in the past
  const shortDate = (ts) => new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const longDate = (ts) => new Date(ts).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const stamp = (ts) => new Date(ts).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const pad = (n) => String(n).padStart(2, '0');
  const toInputDate = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const fromInputDate = (s) => new Date(`${s}T12:00:00`).getTime();
  const parseAmount = (s) => Number(String(s).replace(/[^0-9]/g, '')) || 0;

  function ago(ts) {
    const n = -dayDiff(ts);
    if (n <= 0) return 'Today';
    if (n === 1) return 'Yesterday';
    if (n < 14) return `${n} days ago`;
    if (n < 60) return `${Math.round(n / 7)} weeks ago`;
    return `${Math.round(n / 30)} months ago`;
  }
  function dueText(ts) {
    const n = dayDiff(ts);
    if (n === 0) return 'Due today';
    if (n === 1) return 'Due tomorrow';
    if (n > 1) return `Due in ${n} days`;
    return `Overdue by ${plural(-n, 'day')}`;
  }

  const person = (id) => team.find((p) => p.id === id) || team[0];
  const contactById = (id) => contacts.find((c) => c.id === id);
  const dealById = (id) => deals.find((d) => d.id === id);
  const stageIndex = (id) => stages.findIndex((s) => s.id === id);
  const stageOf = (id) => stages[stageIndex(id)];

  const activitiesFor = (id) => activities.filter((a) => a.contactId === id).sort((a, b) => b.at - a.at);
  const touchAt = (c) => { const latest = activitiesFor(c.id)[0]; return latest ? latest.at : c.addedAt; };
  const liveDeals = () => deals.filter((d) => !d.lost);
  const openDealsFor = (id) => liveDeals().filter((d) => d.contactId === id && d.stage !== 'won');
  const wonDealsFor = (id) => liveDeals().filter((d) => d.contactId === id && d.stage === 'won');
  const statusOf = (c) => (openDealsFor(c.id).length ? 'pipeline' : wonDealsFor(c.id).length ? 'customer' : 'none');
  const STATUS = {
    pipeline: { label: 'In pipeline', icon: 'columns' },
    customer: { label: 'Customer', icon: 'check-circle' },
    none: { label: 'No open deal', icon: 'dash' }
  };

  const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const tone = (name) => 1 + ([...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 5);
  const avatar = (name, size) => (
    `<span class="ui-avatar ui-avatar--tone-${tone(name)}${size ? ` ui-avatar--size-${size}` : ''}" aria-hidden="true">${esc(initials(name))}</span>`
  );

  function stageMeter(stageId) {
    const i = stageIndex(stageId);
    const bars = stages.map((_, k) => `<span class="ui-stage-meter__bar${k <= i ? ' is-filled' : ''}"></span>`).join('');
    // Decorative: the stage name always sits beside it, so screen readers get the name once.
    return `<span class="ui-stage-meter${stageId === 'won' ? ' ui-stage-meter--complete' : ''}" aria-hidden="true">${bars}</span>`;
  }

  const ACTIVITY = {
    note:    { label: 'Note',      icon: 'note',     verb: 'Log note',    hint: 'What did you learn? Decisions, objections, what they asked for.' },
    call:    { label: 'Call',      icon: 'phone',    verb: 'Log call',    hint: 'What was said on the call, and what was agreed?' },
    email:   { label: 'Email',     icon: 'mail',     verb: 'Log email',   hint: 'Summarize the email you sent or received.' },
    meeting: { label: 'Meeting',   icon: 'calendar', verb: 'Log meeting', hint: 'Who was there, what was decided, what is still open?' },
    task:    { label: 'Task done', icon: 'check',    verb: '',            hint: '' }
  };

  function setTitle(text) { document.title = `${text} · Tallybook`; }
  function announce(message) {
    announcer.textContent = '';
    setTimeout(() => { announcer.textContent = message; }, 50);
  }

  function selectHtml({ id, bind, label, options, value }) {
    return `
      <label class="ui-visually-hidden" for="${id}">${esc(label)}</label>
      <span class="ui-select">
        <select class="ui-select__control" id="${id}" data-bind="${bind}">
          ${options.map((o) => `<option value="${esc(o.value)}"${o.value === value ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}
        </select>
        <span class="ui-select__icon">${icon('chevron-down')}</span>
      </span>`;
  }
  const ownerOptions = (allLabel) => [
    { value: 'all', label: allLabel },
    ...team.map((p) => ({ value: p.id, label: p.id === me ? `${p.name} (you)` : p.name }))
  ];


  /* ------------------------------------------------------------------
     Toasts (popover, so they sit above an open dialog)
     ------------------------------------------------------------------ */

  function showToastRegion() {
    if (!toastRegion.showPopover) return;
    try {
      if (!toastRegion.matches(':popover-open')) toastRegion.showPopover();
      else if (document.querySelector('dialog:modal')) { toastRegion.hidePopover(); toastRegion.showPopover(); }
    } catch (_) { /* popover unsupported: the region still renders in place */ }
  }

  function toast(message, { action, duration } = {}) {
    const el = document.createElement('div');
    el.className = 'ui-toast';
    el.innerHTML = `
      <div class="ui-toast__body ui-surface ui-surface--elevation-4">
        <p class="ui-toast__text">${esc(message)}</p>
        ${action ? `<button class="ui-toast__action" type="button">${esc(action.label)}</button>` : ''}
      </div>`;
    toastRegion.appendChild(el);
    showToastRegion();
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-visible')));

    // Longer messages and messages with an action stay longer. Hover, focus and a hidden tab pause the clock.
    let remaining = duration || Math.min(10000, 3500 + message.length * 45 + (action ? 3000 : 0));
    let startedAt = 0;
    let timer = 0;
    let dismissed = false;
    const holds = new Set();

    const run = () => { if (dismissed || holds.size) return; startedAt = Date.now(); timer = setTimeout(dismiss, remaining); };
    const hold = () => {
      clearTimeout(timer);
      if (startedAt) { remaining = Math.max(1500, remaining - (Date.now() - startedAt)); startedAt = 0; }
    };
    const addHold = (k) => { holds.add(k); hold(); };
    const dropHold = (k) => { holds.delete(k); run(); };
    const onVisibility = () => (document.hidden ? addHold('hidden') : dropHold('hidden'));

    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      el.classList.remove('is-visible');
      setTimeout(() => el.remove(), 200);
    }

    el.addEventListener('pointerenter', () => addHold('pointer'));
    el.addEventListener('pointerleave', () => dropHold('pointer'));
    el.addEventListener('focusin', () => addHold('focus'));
    el.addEventListener('focusout', () => dropHold('focus'));
    document.addEventListener('visibilitychange', onVisibility);
    if (action) {
      $('.ui-toast__action', el).addEventListener('click', () => { action.run(); dismiss(); });
    }
    run();
  }


  /* ------------------------------------------------------------------
     Router
     ------------------------------------------------------------------ */

  function route(initial) {
    if (drawer.open) drawer.close();
    if (modal.open) modal.close();
    const [section, id] = location.hash.replace(/^#\/?/, '').split('/');
    if (section === 'pipeline') renderPipelinePage();
    else if (section === 'contacts' && id) renderContactPage(decodeURIComponent(id));
    else renderContactsPage();
    syncNav();
    if (!initial) {
      window.scrollTo(0, 0);
      const heading = $('h1', main);
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  function syncNav() {
    const active = ui.page === 'pipeline' ? 'pipeline' : 'contacts';
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const on = link.dataset.nav === active;
      link.classList.toggle('is-current', on);
      if (on) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
  }

  function renderNotFound(what) {
    ui.page = 'missing';
    setTitle('Not found');
    main.innerHTML = `
      <div class="ui-empty">
        <h1 class="ui-empty__title" tabindex="-1">That ${what} isn’t in Tallybook</h1>
        <p class="ui-empty__text">The link may be old, or the ${what} was removed.</p>
        <a class="ui-button ui-button--tone-secondary" href="#/contacts">Back to contacts</a>
      </div>`;
  }

  /* Re-render only the regions that depend on deal/contact data, so typed text elsewhere survives. */
  function refreshRegions() {
    if (ui.page === 'pipeline') { renderPipelineSummary(); renderBoard(); }
    else if (ui.page === 'contacts') updateContactResults();
    else if (ui.page === 'contact') {
      const c = contactById(ui.contactId);
      if (c) { renderStatus(c); renderContactDeals(c); }
    }
  }


  /* ------------------------------------------------------------------
     Contacts
     ------------------------------------------------------------------ */

  const STATUS_OPTIONS = [
    { value: 'all', label: 'All contacts' },
    { value: 'pipeline', label: 'In pipeline' },
    { value: 'customer', label: 'Customers' },
    { value: 'none', label: 'No open deal' }
  ];
  const DEFAULT_SORT_DIR = { name: 'asc', last: 'desc', value: 'desc' };

  function renderContactsPage() {
    ui.page = 'contacts';
    setTitle('Contacts');
    main.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-head__title" tabindex="-1">Contacts</h1>
          <p class="page-head__meta" id="contacts-summary" aria-live="polite"></p>
        </div>
        <div class="page-head__actions">
          <button class="ui-button ui-button--tone-primary" type="button" data-action="add-contact">${icon('plus')}Add contact</button>
        </div>
      </div>

      <section class="contact-list" aria-label="Contact list">
        <form class="contact-list__toolbar" role="search" data-form="search">
          <div class="contact-list__search">
            <label class="ui-visually-hidden" for="contact-search">Search contacts by name, company or email</label>
            <div class="ui-search">
              <span class="ui-search__icon">${icon('search')}</span>
              <input class="ui-search__input" id="contact-search" type="search" placeholder="Search name, company or email"
                     value="${esc(ui.q)}" autocomplete="off" spellcheck="false" data-bind="q">
            </div>
          </div>
          <div class="contact-list__filter">
            ${selectHtml({ id: 'filter-owner', bind: 'owner', label: 'Filter by owner', options: ownerOptions('All owners'), value: ui.owner })}
          </div>
          <div class="contact-list__filter">
            ${selectHtml({ id: 'filter-status', bind: 'status', label: 'Filter by deal status', options: STATUS_OPTIONS, value: ui.status })}
          </div>
        </form>
        <div id="contact-results"></div>
      </section>`;
    updateContactResults();
  }

  function filteredContacts() {
    const q = ui.q.trim().toLowerCase();
    const list = contacts.filter((c) => {
      if (ui.owner !== 'all' && c.owner !== ui.owner) return false;
      if (ui.status !== 'all' && statusOf(c) !== ui.status) return false;
      if (q && ![c.name, c.company, c.email, c.role].some((v) => v.toLowerCase().includes(q))) return false;
      return true;
    });
    const dir = ui.sortDir === 'asc' ? 1 : -1;
    const key = {
      name: (c) => c.name.toLowerCase(),
      last: (c) => Date.now() - touchAt(c),            // ascending = most recent first
      value: (c) => openDealsFor(c.id).reduce((sum, d) => sum + d.value, 0)
    }[ui.sortKey];
    return list.sort((a, b) => {
      const x = key(a), y = key(b);
      return (x < y ? -1 : x > y ? 1 : 0) * dir || a.name.localeCompare(b.name);
    });
  }

  function updateContactResults() {
    const host = $('#contact-results');
    if (!host) return;
    const list = filteredContacts();
    const filtering = ui.q.trim() || ui.owner !== 'all' || ui.status !== 'all';
    const companies = new Set(contacts.map((c) => c.company)).size;
    $('#contacts-summary').textContent = filtering
      ? `${list.length} of ${contacts.length} people`
      : `${contacts.length} people at ${companies} companies`;
    host.innerHTML = list.length ? tableHtml(list) : emptyContactsHtml();
  }

  function sortHead(key, label, extra = '') {
    const active = ui.sortKey === key;
    const iconName = !active ? 'sort' : ui.sortDir === 'asc' ? 'chevron-up' : 'chevron-down';
    const aria = active ? ` aria-sort="${ui.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
    return `
      <th scope="col" class="contact-table__head-cell${extra}"${aria}>
        <button class="contact-table__sort${active ? ' is-sorted' : ''}" type="button" data-action="sort" data-key="${key}">${label}${icon(iconName)}</button>
      </th>`;
  }

  function tableHtml(list) {
    const sortName = { name: 'name', last: 'last contact', value: 'open deal value' }[ui.sortKey];
    return `
      <table class="contact-table">
        <caption class="ui-visually-hidden">Contacts, sorted by ${sortName}, ${ui.sortDir === 'asc' ? 'ascending' : 'descending'}</caption>
        <thead>
          <tr>
            ${sortHead('name', 'Name')}
            <th scope="col" class="contact-table__head-cell contact-table__head-cell--wide-only">Role</th>
            <th scope="col" class="contact-table__head-cell contact-table__head-cell--wide-only">Owner</th>
            ${sortHead('last', 'Last contact', ' contact-table__head-cell--medium-up')}
            ${sortHead('value', 'Open deals', ' contact-table__head-cell--numeric')}
          </tr>
        </thead>
        <tbody>${list.map(rowHtml).join('')}</tbody>
      </table>`;
  }

  function rowHtml(c) {
    const owner = person(c.owner);
    const hasActivity = activitiesFor(c.id).length > 0;
    const at = touchAt(c);
    const stale = hasActivity && -dayDiff(at) > 14;
    const open = openDealsFor(c.id);
    const total = open.reduce((sum, d) => sum + d.value, 0);

    const touch = !hasActivity
      ? '<span class="contact-table__touch-muted">No activity yet</span>'
      : stale
        ? `<span class="contact-table__touch is-stale" title="${esc(stamp(at))}">${icon('clock')}${ago(at)}<span class="ui-visually-hidden">. Time to follow up.</span></span>`
        : `<span class="contact-table__touch" title="${esc(stamp(at))}">${ago(at)}</span>`;

    const value = open.length
      ? `<span class="contact-table__value">${money.format(total)}</span>${open.length > 1 ? `<span class="contact-table__deal-count">${open.length} deals</span>` : ''}`
      : '<span class="contact-table__none">None</span>';

    return `
      <tr class="contact-table__row" data-href="#/contacts/${c.id}">
        <td class="contact-table__cell">
          <div class="contact-table__person">
            ${avatar(c.name)}
            <div class="contact-table__person-text">
              <a class="contact-table__link" href="#/contacts/${c.id}">${esc(c.name)}</a>
              <span class="contact-table__company">${esc(c.company)}</span>
            </div>
          </div>
        </td>
        <td class="contact-table__cell contact-table__cell--wide-only">${esc(c.role)}</td>
        <td class="contact-table__cell contact-table__cell--wide-only"><span class="contact-table__owner">${avatar(owner.name, 'sm')}${esc(owner.name)}</span></td>
        <td class="contact-table__cell contact-table__cell--medium-up">${touch}</td>
        <td class="contact-table__cell contact-table__cell--numeric">${value}</td>
      </tr>`;
  }

  function emptyContactsHtml() {
    const q = ui.q.trim();
    return `
      <div class="ui-empty">
        <h2 class="ui-empty__title">${q ? `No contacts match “${esc(q)}”` : 'No contacts match these filters'}</h2>
        <p class="ui-empty__text">Try a company name or an email address, or clear the filters to see all ${contacts.length} people.</p>
        <button class="ui-button ui-button--tone-secondary" type="button" data-action="clear-filters">Clear filters</button>
      </div>`;
  }


  /* ------------------------------------------------------------------
     Contact page
     ------------------------------------------------------------------ */

  function renderContactPage(id) {
    const c = contactById(id);
    if (!c) { renderNotFound('contact'); return; }
    ui.page = 'contact';
    ui.contactId = id;
    if (ui.expandedFor !== id) ui.expandedFor = null;
    setTitle(c.name);
    const owner = person(c.owner);

    main.innerHTML = `
      <a class="page-back" href="#/contacts">${icon('arrow-left')}Contacts</a>

      <header class="contact-profile">
        ${avatar(c.name, 'lg')}
        <div class="contact-profile__text">
          <h1 class="contact-profile__name" tabindex="-1">${esc(c.name)}</h1>
          <p class="contact-profile__role">${esc(c.role)} at ${esc(c.company)}</p>
          <div id="contact-status"></div>
        </div>
        <div class="contact-profile__actions">
          <a class="ui-button ui-button--tone-secondary" href="mailto:${esc(c.email)}">${icon('mail')}Email</a>
          ${c.phone ? `<a class="ui-button ui-button--tone-secondary" href="tel:${esc(c.phone.replace(/[^+\d]/g, ''))}">${icon('phone')}Call</a>` : ''}
        </div>
      </header>

      <div class="layout-sidebar">
        <div class="layout-stack layout-stack--loose">
          <div id="next-step"></div>

          <form class="activity-composer" data-form="activity" novalidate>
            <fieldset class="ui-segmented">
              <legend class="ui-visually-hidden">Activity type</legend>
              ${['note', 'call', 'email', 'meeting'].map((t, i) => `
                <span class="ui-segmented__option">
                  <input class="ui-segmented__input" type="radio" name="type" id="type-${t}" value="${t}"${i === 0 ? ' checked' : ''}>
                  <label class="ui-segmented__label" for="type-${t}">${icon(ACTIVITY[t].icon)}${ACTIVITY[t].label}</label>
                </span>`).join('')}
            </fieldset>
            <label class="ui-visually-hidden" for="activity-body">Activity details</label>
            <textarea class="ui-input ui-input--multiline" id="activity-body" name="body" rows="3"
                      placeholder="${esc(ACTIVITY.note.hint)}"></textarea>
            <div class="activity-composer__foot">
              <span class="activity-composer__hint">${submitKeys} to log</span>
              <button class="ui-button ui-button--tone-primary" type="submit" disabled>${ACTIVITY.note.verb}</button>
            </div>
          </form>

          <section class="page-section" aria-labelledby="activity-title">
            <div class="page-section__head">
              <h2 class="page-section__title" id="activity-title">Activity</h2>
              <span class="page-section__count" id="activity-count"></span>
            </div>
            <div id="activity-list"></div>
          </section>
        </div>

        <aside class="layout-stack layout-stack--loose" aria-label="About ${esc(c.name)}">
          <section class="page-section" aria-labelledby="deals-title">
            <div class="page-section__head">
              <h2 class="page-section__title" id="deals-title">Deals</h2>
              <button class="ui-button ui-button--tone-quiet" type="button" data-action="add-deal" data-contact="${c.id}">${icon('plus')}Add deal</button>
            </div>
            <div class="contact-deals" id="contact-deals"></div>
          </section>

          <section class="page-section" aria-labelledby="details-title">
            <div class="page-section__head">
              <h2 class="page-section__title" id="details-title">Details</h2>
            </div>
            <div class="contact-details">
              <dl class="contact-details__list">
                <dt class="contact-details__term">Email</dt>
                <dd class="contact-details__value">
                  <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>
                  <button class="ui-icon-button" type="button" data-action="copy-email" aria-label="Copy email address">${icon('copy')}</button>
                  <span class="ui-visually-hidden" id="copy-status" role="status"></span>
                </dd>
                <dt class="contact-details__term">Phone</dt>
                <dd class="contact-details__value">${c.phone ? `<a href="tel:${esc(c.phone.replace(/[^+\d]/g, ''))}">${esc(c.phone)}</a>` : '<span class="contact-details__empty">Not added</span>'}</dd>
                <dt class="contact-details__term">Location</dt>
                <dd class="contact-details__value">${c.city ? esc(c.city) : '<span class="contact-details__empty">Not added</span>'}</dd>
                <dt class="contact-details__term">Owner</dt>
                <dd class="contact-details__value"><span class="contact-details__owner">${avatar(owner.name, 'sm')}${esc(owner.name)}${owner.id === me ? ' (you)' : ''}</span></dd>
                <dt class="contact-details__term">Source</dt>
                <dd class="contact-details__value">${esc(c.source)}</dd>
                <dt class="contact-details__term">Added</dt>
                <dd class="contact-details__value">${esc(shortDate(c.addedAt))}</dd>
              </dl>
            </div>
          </section>
        </aside>
      </div>`;

    renderStatus(c);
    renderNextStep(c);
    renderTimeline(c);
    renderContactDeals(c);
  }

  function renderStatus(c) {
    const host = $('#contact-status');
    if (!host) return;
    const s = statusOf(c);
    host.innerHTML = `<p class="contact-profile__status${s === 'customer' ? ' is-customer' : ''}">${icon(STATUS[s].icon)}${STATUS[s].label}</p>`;
  }

  function nextStepFields(c) {
    return `
      <div class="contact-next-step__form">
        <div class="contact-next-step__fields">
          <div class="contact-next-step__field-grow">
            ${fieldHtml({ prefix: 'ns', name: 'text', id: 'next-step-text', label: 'What happens next?', placeholder: 'Send revised quote, book a demo…' })}
          </div>
          <div class="contact-next-step__field-date">
            ${fieldHtml({ prefix: 'ns', name: 'due', label: 'Due', type: 'date', value: toInputDate(Date.now() + 3 * DAY) })}
          </div>
        </div>
        <div class="contact-next-step__actions">
          <button class="ui-button ui-button--tone-primary" type="submit">Set next step</button>
        </div>
      </div>`;
  }

  function renderNextStep(c) {
    const host = $('#next-step');
    if (!host) return;
    if (c.nextStep) {
      const overdue = dayDiff(c.nextStep.due) < 0;
      host.innerHTML = `
        <section class="contact-next-step${overdue ? ' is-overdue' : ''}" aria-labelledby="next-step-title">
          <div class="contact-next-step__body">
            <h2 class="contact-next-step__title" id="next-step-title">Next step</h2>
            <p class="contact-next-step__text">${esc(c.nextStep.text)}</p>
            <p class="contact-next-step__due${overdue ? ' is-overdue' : ''}">${icon(overdue ? 'alert' : 'calendar')}<span>${dueText(c.nextStep.due)} · ${longDate(c.nextStep.due)}</span></p>
          </div>
          <button class="ui-button ui-button--tone-secondary" type="button" data-action="complete-step">${icon('check')}Mark done</button>
        </section>`;
    } else {
      host.innerHTML = `
        <form class="contact-next-step" data-form="next-step" novalidate aria-labelledby="next-step-title">
          <div class="contact-next-step__body">
            <h2 class="contact-next-step__title" id="next-step-title">Next step</h2>
            <p class="contact-next-step__text">Nothing planned with ${esc(c.name.split(' ')[0])}.</p>
            <p class="ui-field__hint">Set the next move now. Contacts without one tend to go quiet.</p>
          </div>
          ${nextStepFields(c)}
        </form>`;
    }
  }

  function renderTimeline(c, newId) {
    const host = $('#activity-list');
    if (!host) return;
    const items = activitiesFor(c.id);
    $('#activity-count').textContent = items.length ? `${items.length} ${items.length === 1 ? 'entry' : 'entries'}` : '';
    if (!items.length) {
      host.innerHTML = `
        <div class="ui-empty">
          <h3 class="ui-empty__title">Nothing logged with ${esc(c.name.split(' ')[0])} yet</h3>
          <p class="ui-empty__text">Log the first call, email or note above so the team can see what was said.</p>
        </div>`;
      return;
    }
    const limit = ui.expandedFor === c.id ? items.length : 6;
    const shown = items.slice(0, limit);
    host.innerHTML = `
      <ol class="activity-timeline">
        ${shown.map((a) => {
          const t = ACTIVITY[a.type] || ACTIVITY.note;
          return `
            <li class="activity-timeline__item${a.id === newId ? ' is-new' : ''}">
              <span class="activity-timeline__icon">${icon(t.icon)}</span>
              <div>
                <p class="activity-timeline__head">
                  <span class="activity-timeline__type">${t.label}</span>
                  <span>${esc(person(a.by).name)}</span>
                  <time datetime="${new Date(a.at).toISOString()}" title="${esc(stamp(a.at))}">${ago(a.at)}</time>
                </p>
                <p class="activity-timeline__body">${esc(a.body)}</p>
              </div>
            </li>`;
        }).join('')}
      </ol>
      ${items.length > limit ? `
        <div class="activity-timeline__more">
          <button class="ui-button ui-button--tone-secondary" type="button" data-action="show-earlier">Show ${items.length - limit} earlier ${items.length - limit === 1 ? 'entry' : 'entries'}</button>
        </div>` : ''}`;
  }

  function renderContactDeals(c) {
    const host = $('#contact-deals');
    if (!host) return;
    const list = liveDeals().filter((d) => d.contactId === c.id).sort((a, b) => stageIndex(a.stage) - stageIndex(b.stage));
    if (!list.length) {
      host.innerHTML = `<p class="contact-deals__empty">No deals with ${esc(c.name.split(' ')[0])} yet. Add one when they ask for pricing.</p>`;
      return;
    }
    host.innerHTML = `
      <ul class="contact-deals__list">
        ${list.map((d) => `
          <li>
            <button class="contact-deals__item" type="button" data-action="open-deal" data-id="${d.id}">
              <span class="contact-deals__name">${esc(d.name)}</span>
              <span class="contact-deals__value">${money.format(d.value)}</span>
              <span class="contact-deals__stage">${stageMeter(d.stage)}${esc(stageOf(d.stage).name)}</span>
              <span class="contact-deals__date">${esc(closeLabel(d).text)}</span>
            </button>
          </li>`).join('')}
      </ul>`;
  }

  function syncComposer(form) {
    const type = form.elements.type.value;
    const body = form.elements.body;
    body.placeholder = ACTIVITY[type].hint;
    const submit = $('button[type="submit"]', form);
    submit.textContent = ACTIVITY[type].verb;
    submit.disabled = !body.value.trim();
  }

  function submitActivity(form) {
    const c = contactById(ui.contactId);
    const body = form.elements.body.value.trim();
    if (!c || !body) return;
    const entry = { id: `a${++seq}`, contactId: c.id, type: form.elements.type.value, by: me, at: Date.now(), body };
    activities.push(entry);
    form.reset();
    syncComposer(form);
    renderTimeline(c, entry.id);
    announce(`${ACTIVITY[entry.type].label} logged.`);
  }

  function submitNextStep(form) {
    const c = contactById(ui.contactId);
    const text = form.elements.text.value.trim();
    const due = form.elements.due.value;
    const errors = {};
    if (!text) errors.text = 'Say what happens next, like “Send revised quote”.';
    if (!due) errors.due = 'Pick a due date.';
    if (showErrors(form, errors)) return;
    c.nextStep = { text, due: fromInputDate(due) };
    renderNextStep(c);
    $('[data-action="complete-step"]', main)?.focus();
    announce(`Next step set: ${text}`);
  }


  /* ------------------------------------------------------------------
     Pipeline
     ------------------------------------------------------------------ */

  function renderPipelinePage() {
    ui.page = 'pipeline';
    setTitle('Pipeline');
    main.innerHTML = `
      <div class="page-head">
        <div>
          <h1 class="page-head__title" tabindex="-1">Pipeline</h1>
          <p class="pipeline-summary" id="pipeline-summary"></p>
        </div>
        <div class="page-head__actions">
          <div class="pipeline-filter">
            ${selectHtml({ id: 'pipeline-owner', bind: 'pipelineOwner', label: 'Show deals owned by', options: ownerOptions('All owners'), value: ui.pipelineOwner })}
          </div>
          <button class="ui-button ui-button--tone-primary" type="button" data-action="add-deal">${icon('plus')}Add deal</button>
        </div>
      </div>
      <div class="pipeline-board" id="pipeline-board" role="group" aria-label="Deals by stage"></div>
      <p class="pipeline-hint">Drag a deal to change its stage. With a deal focused, press Alt + ← or Alt + → to move it.</p>`;
    renderPipelineSummary();
    renderBoard();
  }

  const boardDeals = () => liveDeals().filter((d) => ui.pipelineOwner === 'all' || d.owner === ui.pipelineOwner);

  function renderPipelineSummary() {
    const host = $('#pipeline-summary');
    if (!host) return;
    const open = boardDeals().filter((d) => d.stage !== 'won');
    const total = open.reduce((sum, d) => sum + d.value, 0);
    const weighted = open.reduce((sum, d) => sum + d.value * stageOf(d.stage).prob, 0);
    const overdue = open.filter((d) => dayDiff(d.closeAt) < 0).length;
    host.innerHTML = `
      <span class="pipeline-summary__item"><span class="pipeline-summary__figure">${money.format(total)}</span>open across ${plural(open.length, 'deal')}</span>
      <span class="pipeline-summary__item"><span class="pipeline-summary__figure">${money.format(Math.round(weighted))}</span>weighted by stage</span>
      ${overdue ? `<span class="pipeline-summary__alert">${icon('alert')}${plural(overdue, 'deal')} past ${overdue === 1 ? 'its' : 'their'} close date</span>` : ''}`;
  }

  function closeLabel(d) {
    if (d.stage === 'won') return { text: `Closed ${shortDate(d.closeAt)}`, state: 'is-won', icon: 'check-circle' };
    const n = dayDiff(d.closeAt);
    if (n < 0) return { text: `${-n}d past due`, state: 'is-overdue', icon: 'alert' };
    return { text: `Closes ${shortDate(d.closeAt)}`, state: '', icon: '' };
  }

  function cardHtml(d) {
    const c = contactById(d.contactId);
    const owner = person(d.owner);
    const close = closeLabel(d);
    return `
      <li class="pipeline-column__item${d.id === ui.landedId ? ' is-landed' : ''}">
        <button class="deal-card ui-surface ui-surface--interactive" type="button" data-action="open-deal" data-id="${d.id}">
          <span class="deal-card__name">${esc(d.name)}</span>
          <span class="deal-card__meta">
            <span class="deal-card__company">${esc(c ? c.company : '')}</span>
            ${avatar(owner.name, 'sm')}<span class="ui-visually-hidden">Owner ${esc(owner.name)}</span>
          </span>
          <span class="deal-card__foot">
            <span class="deal-card__value">${money.format(d.value)}</span>
            <span class="deal-card__close${close.state ? ` ${close.state}` : ''}">${close.icon ? icon(close.icon) : ''}${esc(close.text)}</span>
          </span>
        </button>
      </li>`;
  }

  function columnHtml(stage, list) {
    const sorted = list.slice().sort((a, b) => (stage.id === 'won' ? b.closeAt - a.closeAt : a.closeAt - b.closeAt));
    const total = sorted.reduce((sum, d) => sum + d.value, 0);
    return `
      <section class="pipeline-column" data-stage="${stage.id}" aria-labelledby="col-${stage.id}">
        <header class="pipeline-column__head">
          <h2 class="pipeline-column__name" id="col-${stage.id}">${stageMeter(stage.id)}${esc(stage.name)}</h2>
          <span class="pipeline-column__count"><span aria-hidden="true">${sorted.length}</span><span class="ui-visually-hidden">${plural(sorted.length, 'deal')}</span></span>
          <p class="pipeline-column__total">${money.format(total)}</p>
        </header>
        <ul class="pipeline-column__list">
          ${sorted.length ? sorted.map(cardHtml).join('') : `<li class="pipeline-column__empty">${esc(stage.empty)}</li>`}
        </ul>
      </section>`;
  }

  function renderBoard() {
    const board = $('#pipeline-board');
    if (!board) return;
    const scroll = board.scrollLeft;
    const focused = document.activeElement && document.activeElement.closest ? document.activeElement.closest('.deal-card') : null;
    const focusId = focused ? focused.dataset.id : null;
    const visible = boardDeals();
    board.innerHTML = stages.map((s) => columnHtml(s, visible.filter((d) => d.stage === s.id))).join('');
    board.scrollLeft = scroll;
    if (focusId) {
      const again = $(`.deal-card[data-id="${focusId}"]`, board);
      if (again) again.focus({ preventScroll: true });
    }
    ui.landedId = null;
  }

  function setStage(d, stageId) {
    d.stage = stageId;
    if (stageId === 'won') d.closeAt = Date.now();
  }

  function moveDeal(d, stageId) {
    setStage(d, stageId);
    ui.landedId = d.id;
    refreshRegions();
    announce(`${d.name} moved to ${stageOf(stageId).name}. Stage ${stageIndex(stageId) + 1} of ${stages.length}.`);
  }


  /* ------------------------------------------------------------------
     Deal drawer
     ------------------------------------------------------------------ */

  function weightedText(d) {
    const s = stageOf(d.stage);
    return d.stage === 'won' ? 'Closed and won' : `${Math.round(s.prob * 100)}% likely at this stage · ${money.format(Math.round(d.value * s.prob))} weighted`;
  }

  function openDeal(id) {
    const d = dealById(id);
    if (!d) return;
    const c = contactById(d.contactId);
    const owner = person(d.owner);
    drawer.dataset.dealId = id;
    drawer.innerHTML = `
      <div class="deal-panel">
        <header class="deal-panel__head">
          <div>
            <h2 class="deal-panel__title" id="drawer-title">${esc(d.name)}</h2>
            <p class="deal-panel__sub"><a class="deal-panel__link" href="#/contacts/${c.id}">${esc(c.name)}</a> at ${esc(c.company)}</p>
          </div>
          <button class="ui-icon-button" type="button" data-action="close-dialog" aria-label="Close deal panel">${icon('x')}</button>
        </header>

        <div class="deal-panel__body">
          <div>
            <p class="deal-panel__value" id="deal-value-display">${money.format(d.value)}</p>
            <p class="deal-panel__weighted" id="deal-weighted">${weightedText(d)}</p>
          </div>

          <fieldset class="stage-picker">
            <legend class="stage-picker__legend">Stage</legend>
            ${stages.map((s) => `
              <div class="stage-picker__option">
                <input class="stage-picker__input" type="radio" name="deal-stage" id="stage-${s.id}" value="${s.id}"${s.id === d.stage ? ' checked autofocus' : ''}>
                <label class="stage-picker__label" for="stage-${s.id}">
                  ${stageMeter(s.id)}
                  <span>${esc(s.name)}</span>
                  <span class="stage-picker__prob">${Math.round(s.prob * 100)}%</span>
                  <span class="stage-picker__check">${icon('check')}</span>
                </label>
              </div>`).join('')}
          </fieldset>

          <form class="deal-panel__form" data-form="deal-edit" novalidate
                data-initial-amount="${d.value.toLocaleString('en-US')}" data-initial-close="${toInputDate(d.closeAt)}">
            <div class="layout-grid">
              ${fieldHtml({ prefix: 'de', name: 'amount', label: 'Deal value', affix: '$', value: d.value.toLocaleString('en-US'), inputmode: 'numeric' })}
              ${fieldHtml({ prefix: 'de', name: 'close', label: d.stage === 'won' ? 'Closed on' : 'Expected close', type: 'date', value: toInputDate(d.closeAt) })}
            </div>
            <div class="deal-panel__actions">
              <button class="ui-button ui-button--tone-primary" type="submit" disabled>Save changes</button>
            </div>
          </form>
        </div>

        <footer class="deal-panel__foot">
          <p class="deal-panel__owner">${avatar(owner.name, 'sm')}Owned by ${esc(owner.name)}${owner.id === me ? ' (you)' : ''}</p>
          <button class="ui-button ui-button--tone-danger" type="button" data-action="lose-deal">Mark as lost</button>
        </footer>
      </div>`;
    drawer.showModal();
  }

  function updateDrawerSummary(d) {
    $('#deal-value-display', drawer).textContent = money.format(d.value);
    $('#deal-weighted', drawer).textContent = weightedText(d);
  }

  function syncDealForm(form, d) {
    form.elements.amount.value = d.value.toLocaleString('en-US');
    form.elements.close.value = toInputDate(d.closeAt);
    form.dataset.initialAmount = form.elements.amount.value;
    form.dataset.initialClose = form.elements.close.value;
    $('button[type="submit"]', form).disabled = true;
  }

  function syncDealDirty(form) {
    const dirty = form.elements.amount.value.trim() !== form.dataset.initialAmount
      || form.elements.close.value !== form.dataset.initialClose;
    $('button[type="submit"]', form).disabled = !dirty;
  }

  function submitDealEdit(form) {
    const d = dealById(drawer.dataset.dealId);
    if (!d) return;
    const amount = parseAmount(form.elements.amount.value);
    const close = form.elements.close.value;
    const errors = {};
    if (!amount) errors.amount = 'Enter a deal value above $0, like 24,000.';
    if (!close) errors.close = 'Pick the date you expect this deal to close.';
    if (showErrors(form, errors)) return;
    d.value = amount;
    d.closeAt = fromInputDate(close);
    syncDealForm(form, d);
    updateDrawerSummary(d);
    refreshRegions();
    toast(`Saved changes to ${d.name}.`);
  }

  function loseDeal() {
    const d = dealById(drawer.dataset.dealId);
    if (!d) return;
    d.lost = true;
    drawer.close();
    refreshRegions();
    toast(`${d.name} marked as lost.`, {
      action: { label: 'Undo', run: () => { d.lost = false; refreshRegions(); announce(`${d.name} restored.`); } }
    });
  }


  /* ------------------------------------------------------------------
     Forms: fields, validation, add contact, add deal
     ------------------------------------------------------------------ */

  function fieldHtml({ prefix = 'f', name, id, label, type = 'text', value = '', optional = false, hint = '', inputmode = '', placeholder = '', affix = '', autofocus = false }) {
    const fid = id || `${prefix}-${name}`;
    const describedBy = `${fid}-error${hint ? ` ${fid}-hint` : ''}`;
    const control = `<input class="ui-input${affix ? ' ui-input--prefixed' : ''}" id="${fid}" name="${name}" type="${type}" value="${esc(value)}"
        autocomplete="off" spellcheck="false" aria-describedby="${describedBy}"${inputmode ? ` inputmode="${inputmode}"` : ''}${placeholder ? ` placeholder="${esc(placeholder)}"` : ''}${autofocus ? ' autofocus' : ''}>`;
    return `
      <div class="ui-field">
        <label class="ui-field__label" for="${fid}">${esc(label)}${optional ? ' <span class="ui-field__optional">optional</span>' : ''}</label>
        ${affix ? `<div class="ui-affix"><span class="ui-affix__prefix" aria-hidden="true">${esc(affix)}</span>${control}</div>` : control}
        ${hint ? `<p class="ui-field__hint" id="${fid}-hint">${esc(hint)}</p>` : ''}
        <p class="ui-field__error" id="${fid}-error" hidden>${icon('alert')}<span class="ui-field__error-text"></span></p>
      </div>`;
  }

  function selectFieldHtml({ prefix = 'f', name, label, options, value = '' }) {
    const fid = `${prefix}-${name}`;
    return `
      <div class="ui-field">
        <label class="ui-field__label" for="${fid}">${esc(label)}</label>
        <span class="ui-select">
          <select class="ui-select__control" id="${fid}" name="${name}" aria-describedby="${fid}-error">
            ${options.map((o) => `<option value="${esc(o.value)}"${o.value === value ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}
          </select>
          <span class="ui-select__icon">${icon('chevron-down')}</span>
        </span>
        <p class="ui-field__error" id="${fid}-error" hidden>${icon('alert')}<span class="ui-field__error-text"></span></p>
      </div>`;
  }

  /* Returns true when there are errors. Keeps what the user typed and focuses the first problem. */
  function showErrors(form, errors) {
    let first = null;
    form.querySelectorAll('.ui-field').forEach((field) => {
      const control = $('[name]', field);
      const box = $('.ui-field__error', field);
      if (!control || !box) return;
      const message = errors[control.name];
      box.hidden = !message;
      $('.ui-field__error-text', box).textContent = message || '';
      control.classList.toggle('is-invalid', Boolean(message));
      if (message) { control.setAttribute('aria-invalid', 'true'); first = first || control; }
      else control.removeAttribute('aria-invalid');
    });
    if (first) first.focus();
    return Boolean(first);
  }

  function clearFieldError(control) {
    const field = control.closest('.ui-field');
    const box = field && $('.ui-field__error', field);
    if (!box) return;
    box.hidden = true;
    control.classList.remove('is-invalid');
    control.removeAttribute('aria-invalid');
  }

  function openModal(html) {
    modal.innerHTML = html;
    modal.showModal();
  }

  function modalShell(title, closeLabel, body, submitLabel) {
    return `
      <div class="ui-modal__head">
        <h2 class="ui-modal__title" id="modal-title">${esc(title)}</h2>
        <button class="ui-icon-button" type="button" data-action="close-dialog" aria-label="${esc(closeLabel)}">${icon('x')}</button>
      </div>
      <div class="ui-modal__body">${body}</div>
      <div class="ui-modal__foot">
        <button class="ui-button ui-button--tone-quiet" type="button" data-action="close-dialog">Cancel</button>
        <button class="ui-button ui-button--tone-primary" type="submit">${esc(submitLabel)}</button>
      </div>`;
  }

  function openContactModal() {
    const body = `
      ${fieldHtml({ prefix: 'nc', name: 'name', label: 'Full name', autofocus: true })}
      <div class="layout-grid">
        ${fieldHtml({ prefix: 'nc', name: 'email', label: 'Email', type: 'email', inputmode: 'email' })}
        ${fieldHtml({ prefix: 'nc', name: 'phone', label: 'Phone', type: 'tel', inputmode: 'tel', optional: true })}
      </div>
      <div class="layout-grid">
        ${fieldHtml({ prefix: 'nc', name: 'company', label: 'Company' })}
        ${fieldHtml({ prefix: 'nc', name: 'role', label: 'Role', optional: true })}
      </div>
      ${selectFieldHtml({ prefix: 'nc', name: 'owner', label: 'Owner', options: team.map((p) => ({ value: p.id, label: p.id === me ? `${p.name} (you)` : p.name })), value: me })}`;
    openModal(`<form data-form="contact" novalidate>${modalShell('Add contact', 'Close add contact form', body, 'Add contact')}</form>`);
  }

  function submitContact(form) {
    const val = (n) => form.elements[n].value.trim();
    const email = val('email');
    const errors = {};
    if (!val('name')) errors.name = 'Add a name so the team can find this contact.';
    if (!email) errors.email = 'Add an email address, like name@company.com.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Email needs an @ and a domain, like name@company.com.';
    else {
      const dupe = contacts.find((c) => c.email.toLowerCase() === email.toLowerCase());
      if (dupe) errors.email = `${dupe.name} already uses this email. Search for them instead.`;
    }
    if (!val('company')) errors.company = 'Add the company this person works for.';
    if (showErrors(form, errors)) return;

    const c = {
      id: `c${++seq}`, name: val('name'), role: val('role'), company: val('company'), city: '',
      owner: form.elements.owner.value, source: 'Added by hand', email, phone: val('phone'),
      addedAt: Date.now(), nextStep: null
    };
    contacts.push(c);
    modal.close();
    location.hash = `#/contacts/${c.id}`;
    toast(`Added ${c.name}. Log the first activity below.`);
  }

  function openDealModal(contactId) {
    const sorted = contacts.slice().sort((a, b) => a.name.localeCompare(b.name));
    const body = `
      ${fieldHtml({ prefix: 'nd', name: 'name', label: 'Deal name', placeholder: 'Annual plan, 40 seats', autofocus: true })}
      ${selectFieldHtml({
        prefix: 'nd', name: 'contact', label: 'Contact',
        options: [{ value: '', label: 'Choose a contact' }, ...sorted.map((c) => ({ value: c.id, label: `${c.name} · ${c.company}` }))],
        value: contactId || ''
      })}
      <div class="layout-grid">
        ${fieldHtml({ prefix: 'nd', name: 'amount', label: 'Deal value', affix: '$', inputmode: 'numeric', placeholder: '24,000' })}
        ${selectFieldHtml({ prefix: 'nd', name: 'stage', label: 'Stage', options: stages.map((s) => ({ value: s.id, label: s.name })), value: 'lead' })}
      </div>
      ${fieldHtml({ prefix: 'nd', name: 'close', label: 'Expected close', type: 'date', value: toInputDate(Date.now() + 30 * DAY) })}`;
    openModal(`<form data-form="deal" novalidate>${modalShell('Add deal', 'Close add deal form', body, 'Add deal')}</form>`);
  }

  function submitDeal(form) {
    const val = (n) => form.elements[n].value.trim();
    const amount = parseAmount(val('amount'));
    const errors = {};
    if (!val('name')) errors.name = 'Name the deal so it is easy to spot on the board, like “Annual plan, 40 seats”.';
    if (!val('contact')) errors.contact = 'Choose who this deal is with.';
    if (!amount) errors.amount = 'Enter a deal value above $0, like 24,000.';
    if (!val('close')) errors.close = 'Pick the date you expect this deal to close.';
    if (showErrors(form, errors)) return;

    const contact = contactById(val('contact'));
    const deal = {
      id: `d${++seq}`, name: val('name'), contactId: contact.id, stage: form.elements.stage.value,
      value: amount, closeAt: fromInputDate(val('close')), owner: contact.owner, lost: false
    };
    if (deal.stage === 'won') deal.closeAt = Date.now();
    deals.push(deal);
    modal.close();

    let note = '';
    if (ui.page === 'pipeline' && ui.pipelineOwner !== 'all' && ui.pipelineOwner !== deal.owner) {
      ui.pipelineOwner = 'all';
      const select = $('#pipeline-owner');
      if (select) select.value = 'all';
      note = ' Showing all owners.';
    }
    ui.landedId = deal.id;
    refreshRegions();
    toast(`Added ${deal.name} to ${stageOf(deal.stage).name}.${note}`);
  }


  /* ------------------------------------------------------------------
     Events
     ------------------------------------------------------------------ */

  let suppressClick = false;
  let drawerPointerDownOnBackdrop = false;

  const actions = {
    'add-contact': () => openContactModal(),
    'add-deal': (el) => openDealModal(el.dataset.contact),
    'open-deal': (el) => openDeal(el.dataset.id),
    'close-dialog': (el) => el.closest('dialog').close(),
    'lose-deal': () => loseDeal(),

    sort(el) {
      const key = el.dataset.key;
      if (ui.sortKey === key) ui.sortDir = ui.sortDir === 'asc' ? 'desc' : 'asc';
      else { ui.sortKey = key; ui.sortDir = DEFAULT_SORT_DIR[key]; }
      updateContactResults();
      const again = $(`.contact-table__sort[data-key="${key}"]`);
      if (again) again.focus();
    },

    'clear-filters'() {
      ui.q = ''; ui.owner = 'all'; ui.status = 'all';
      $('#contact-search').value = '';
      $('#filter-owner').value = 'all';
      $('#filter-status').value = 'all';
      updateContactResults();
      $('#contact-search').focus();
    },

    'show-earlier'() {
      ui.expandedFor = ui.contactId;
      const c = contactById(ui.contactId);
      renderTimeline(c);
    },

    'complete-step'() {
      const c = contactById(ui.contactId);
      if (!c || !c.nextStep) return;
      const previous = c.nextStep;
      const entry = { id: `a${++seq}`, contactId: c.id, type: 'task', by: me, at: Date.now(), body: `Done: ${previous.text}` };
      activities.push(entry);
      c.nextStep = null;
      renderNextStep(c);
      renderTimeline(c, entry.id);
      const input = $('#next-step-text');
      if (input) input.focus();
      toast('Next step marked done.', {
        action: {
          label: 'Undo',
          run: () => {
            const at = activities.indexOf(entry);
            if (at > -1) activities.splice(at, 1);
            c.nextStep = previous;
            if (ui.page === 'contact' && ui.contactId === c.id) { renderNextStep(c); renderTimeline(c); }
          }
        }
      });
    },

    async 'copy-email'(el) {
      const c = contactById(ui.contactId);
      let ok = false;
      try { await navigator.clipboard.writeText(c.email); ok = true; } catch (_) {
        const scratch = document.createElement('textarea');
        scratch.value = c.email;
        scratch.setAttribute('readonly', '');
        scratch.style.position = 'fixed';
        scratch.style.opacity = '0';
        document.body.appendChild(scratch);
        scratch.select();
        try { ok = document.execCommand('copy'); } catch (__) { ok = false; }
        scratch.remove();
      }
      const status = $('#copy-status');
      if (!ok) { if (status) status.textContent = 'Could not copy. Select the address and copy it manually.'; return; }
      el.classList.add('is-done');
      el.setAttribute('aria-label', 'Email address copied');
      el.innerHTML = icon('check');
      if (status) status.textContent = 'Email address copied';
      setTimeout(() => {
        el.classList.remove('is-done');
        el.setAttribute('aria-label', 'Copy email address');
        el.innerHTML = icon('copy');
      }, 1800);
    }
  };

  document.addEventListener('click', (e) => {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); return; }
    const target = e.target;

    // Clicking the dimmed area beside the drawer closes it (only if the press also started there).
    if (target === drawer) { if (drawerPointerDownOnBackdrop) drawer.close(); return; }

    // Following a link out of a dialog closes the dialog first.
    const link = target.closest('a[href^="#/"]');
    const dialog = link && link.closest('dialog');
    if (dialog) dialog.close();

    // The whole contact row is a click target; the name link stays the keyboard target.
    const row = target.closest('.contact-table__row');
    if (row && !target.closest('a, button')) { location.hash = row.dataset.href; return; }

    const el = target.closest('[data-action]');
    if (el && actions[el.dataset.action]) actions[el.dataset.action](el, e);
  });

  drawer.addEventListener('pointerdown', (e) => { drawerPointerDownOnBackdrop = e.target === drawer; });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.bind === 'q') { ui.q = t.value; updateContactResults(); return; }
    if (t.id === 'activity-body') { syncComposer(t.form); return; }
    if (t.form && t.form.dataset.form === 'deal-edit') syncDealDirty(t.form);
    if (t.classList && t.classList.contains('is-invalid')) clearFieldError(t);
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    const bind = t.dataset ? t.dataset.bind : '';
    if (bind === 'owner') { ui.owner = t.value; updateContactResults(); }
    else if (bind === 'status') { ui.status = t.value; updateContactResults(); }
    else if (bind === 'pipelineOwner') { ui.pipelineOwner = t.value; renderPipelineSummary(); renderBoard(); }
    else if (t.name === 'type' && t.form && t.form.dataset.form === 'activity') syncComposer(t.form);
    else if (t.name === 'deal-stage') {
      const d = dealById(drawer.dataset.dealId);
      if (!d) return;
      setStage(d, t.value);
      // Only the close date can change with the stage; keep any unsaved edit to the value.
      const form = $('[data-form="deal-edit"]', drawer);
      form.elements.close.value = toInputDate(d.closeAt);
      form.dataset.initialClose = form.elements.close.value;
      syncDealDirty(form);
      $('label[for="de-close"]', form).textContent = d.stage === 'won' ? 'Closed on' : 'Expected close';
      updateDrawerSummary(d);
      refreshRegions();
      announce(`${d.name} moved to ${stageOf(d.stage).name}.`);
    }
    else if (t.form && t.form.dataset.form === 'deal-edit') syncDealDirty(t.form);
    else if (t.classList && t.classList.contains('is-invalid')) clearFieldError(t);
  });

  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    switch (form.dataset.form) {
      case 'activity': submitActivity(form); break;
      case 'next-step': submitNextStep(form); break;
      case 'contact': submitContact(form); break;
      case 'deal': submitDeal(form); break;
      case 'deal-edit': submitDealEdit(form); break;
      default: break; // search: results already update as you type
    }
  });

  document.addEventListener('keydown', (e) => {
    // Cmd/Ctrl + Enter submits the activity composer.
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && e.target.matches && e.target.matches('textarea') && e.target.form) {
      e.preventDefault();
      e.target.form.requestSubmit();
      return;
    }
    // Alt + Left/Right moves a focused deal one stage: the keyboard path for drag and drop.
    const card = e.target.closest ? e.target.closest('.deal-card') : null;
    if (card && e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const d = dealById(card.dataset.id);
      const next = d ? stageIndex(d.stage) + (e.key === 'ArrowRight' ? 1 : -1) : -1;
      if (d && next >= 0 && next < stages.length) { e.preventDefault(); moveDeal(d, stages[next].id); }
      return;
    }
    if (e.key === 'Escape' && drag && drag.active) endDrag(false);
  });

  // Dialogs keep their content until the exit transition has finished.
  [modal, drawer].forEach((dialog) => dialog.addEventListener('close', () => {
    setTimeout(() => { if (!dialog.open) dialog.innerHTML = ''; }, 300);
    if (document.activeElement === document.body) {
      const heading = $('h1', main);
      if (heading) heading.focus({ preventScroll: true });
    }
  }));


  /* ------------------------------------------------------------------
     Drag a deal between stages (mouse and pen). Touch scrolls the board;
     touch and keyboard change stage from the deal panel or with Alt + arrows.
     ------------------------------------------------------------------ */

  let drag = null;

  function beginDrag() {
    const rect = drag.card.getBoundingClientRect();
    drag.offX = drag.startX - rect.left;
    drag.offY = drag.startY - rect.top;
    const clone = drag.card.cloneNode(true);
    clone.classList.remove('ui-surface--interactive');
    clone.classList.add('ui-surface--elevation-3');
    clone.removeAttribute('data-action');
    clone.tabIndex = -1;
    const ghost = document.createElement('div');
    ghost.className = 'deal-ghost';
    ghost.style.width = `${rect.width}px`;
    ghost.appendChild(clone);
    document.body.appendChild(ghost);
    drag.ghost = ghost;
    drag.active = true;
    drag.card.closest('.pipeline-column__item').classList.add('is-dragging');
    $('#pipeline-board').classList.add('is-dragging');
  }

  function endDrag(drop) {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.active) return;
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 0);
    d.ghost.remove();
    if (d.col) d.col.classList.remove('is-drop-target');
    const item = d.card.closest('.pipeline-column__item');
    if (item) item.classList.remove('is-dragging');
    const board = $('#pipeline-board');
    if (board) board.classList.remove('is-dragging');
    const deal = dealById(d.id);
    if (drop && d.col && deal && d.col.dataset.stage !== deal.stage) moveDeal(deal, d.col.dataset.stage);
  }

  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const card = e.target.closest ? e.target.closest('.deal-card') : null;
    if (!card || card.tabIndex === -1) return;
    drag = { card, id: card.dataset.id, startX: e.clientX, startY: e.clientY, active: false, ghost: null, col: null, offX: 0, offY: 0 };
  });

  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 6) return; // a click, not a drag
      beginDrag();
    }
    drag.ghost.style.transform = `translate3d(${e.clientX - drag.offX}px, ${e.clientY - drag.offY}px, 0)`;

    const board = $('#pipeline-board');
    if (board) {
      const r = board.getBoundingClientRect();
      if (e.clientX < r.left + 48) board.scrollLeft -= 14;
      else if (e.clientX > r.right - 48) board.scrollLeft += 14;
    }

    const under = document.elementFromPoint(e.clientX, e.clientY);
    const col = under && under.closest ? under.closest('.pipeline-column') : null;
    if (col !== drag.col) {
      if (drag.col) drag.col.classList.remove('is-drop-target');
      if (col) col.classList.add('is-drop-target');
      drag.col = col;
    }
  });

  document.addEventListener('pointerup', () => endDrag(true));
  document.addEventListener('pointercancel', () => endDrag(false));


  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */

  const topbarAvatar = $('.app-bar__user .ui-avatar');
  if (topbarAvatar) topbarAvatar.outerHTML = avatar(person(me).name);
  window.addEventListener('hashchange', () => route(false));
  route(true);
})();

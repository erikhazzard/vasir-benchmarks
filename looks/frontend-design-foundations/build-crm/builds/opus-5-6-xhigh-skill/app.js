(() => {
  'use strict';

  const data = window.CRM_DATA;
  const $ = (selector, root = document) => root.querySelector(selector);

  const view = $('#view');
  const modal = $('#modal');
  const menu = $('#deal-menu');
  const toast = $('#toast');
  const announcer = $('#announcer');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const isMac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);


  /* ------------------------------------------------------------------ */
  /* Formatting                                                          */
  /* ------------------------------------------------------------------ */

  const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ENTITIES[character]);
  const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
  const firstName = (name) => name.split(' ')[0];

  const icon = (name) =>
    `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#icon-${name}"></use></svg>`;

  const moneyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const money = (value) => moneyFormat.format(value);

  const DAY = 86400000;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const pad = (number) => String(number).padStart(2, '0');
  const toIso = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const fromIso = (iso) => {
    const [year, month, day] = iso.split('-').map(Number);
    return new Date(year, month - 1, day);
  };
  const isoIn = (days) => {
    const date = new Date(today);
    date.setDate(date.getDate() + days);
    return toIso(date);
  };
  const daysUntil = (iso) => Math.round((fromIso(iso) - today) / DAY);
  const daysSince = (iso) => -daysUntil(iso);

  const weekdayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long' });
  const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const dateYearFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  /* The year only appears when the date is more than half a year away. */
  const shortDate = (iso) =>
    (Math.abs(daysUntil(iso)) > 182 ? dateYearFormat : dateFormat).format(fromIso(iso));

  function describeDue(iso) {
    if (!iso) return { text: 'Not set', tone: 'none' };
    const days = daysUntil(iso);
    if (days < 0) return { text: `${plural(-days, 'day')} late`, tone: 'late' };
    if (days === 0) return { text: 'Today', tone: 'today' };
    if (days === 1) return { text: 'Tomorrow', tone: 'later' };
    if (days < 7) return { text: weekdayFormat.format(fromIso(iso)), tone: 'later' };
    return { text: shortDate(iso), tone: 'later' };
  }

  function describePast(iso) {
    const days = daysSince(iso);
    if (days <= 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 60) return `${days} days ago`;
    return shortDate(iso);
  }


  /* ------------------------------------------------------------------ */
  /* Records                                                             */
  /* ------------------------------------------------------------------ */

  let sequence = 0;
  const nextId = (prefix) => `${prefix}-${++sequence}`;

  const contacts = data.contacts.map((seed) => ({
    ...seed,
    added: isoIn(-seed.added),
    nextStep: seed.nextStep ? { text: seed.nextStep[0], due: isoIn(seed.nextStep[1]) } : null,
    activity: seed.activity.map(([daysAgo, type, by, text]) => ({
      id: nextId('activity'), date: isoIn(-daysAgo), type, by, text,
    })),
  }));

  const deals = data.deals.map((seed) => ({
    id: seed.id,
    contactId: seed.contact,
    title: seed.title,
    value: seed.value,
    stage: seed.stage,
    stageSince: isoIn(-seed.inStage),
    closes: seed.closes === undefined ? null : isoIn(seed.closes),
    lostReason: seed.lostReason || '',
  }));

  const state = {
    owner: 'all',
    query: '',
    sort: { key: 'due', direction: 'asc' },
    step: { mode: 'view', reason: null },
    movedDealId: null,
    newActivityId: null,
  };

  const STAGE_LOST = { id: 'lost', name: 'Lost' };
  const openStages = data.stages.filter((stage) => stage.id !== 'won');
  const findStage = (id) => data.stages.find((stage) => stage.id === id) || STAGE_LOST;
  const findPerson = (id) => data.team.find((person) => person.id === id);
  const findContact = (id) => contacts.find((contact) => contact.id === id);
  const findDeal = (id) => deals.find((deal) => deal.id === id);

  const isOpen = (deal) => deal.stage !== 'won' && deal.stage !== 'lost';
  const isStuck = (deal) => isOpen(deal) && daysSince(deal.stageSince) > findStage(deal.stage).limit;
  const dealsFor = (contact) => deals.filter((deal) => deal.contactId === contact.id);
  const openDealsFor = (contact) => dealsFor(contact).filter(isOpen);
  const sumValue = (list) => list.reduce((total, deal) => total + deal.value, 0);
  const matchesOwner = (contact) => state.owner === 'all' || contact.owner === state.owner;

  const CONTACT_TYPES = ['call', 'email', 'meeting'];
  const lastContacted = (contact) => contact.activity.find((entry) => CONTACT_TYPES.includes(entry.type)) || null;

  /* Activity stays newest first, so new entries go to the front. */
  function addActivity(contact, type, text) {
    const entry = { id: nextId('activity'), date: isoIn(0), type, by: data.currentUser, text };
    contact.activity.unshift(entry);
    state.newActivityId = entry.id;
    return entry;
  }

  function removeActivity(contact, entry) {
    contact.activity = contact.activity.filter((item) => item !== entry);
  }


  /* ------------------------------------------------------------------ */
  /* Shared markup                                                       */
  /* ------------------------------------------------------------------ */

  function segmented({ name, legend, options, value, hideLegend = false, onInk = false }) {
    return `
      <fieldset class="ui-segmented">
        <legend class="${hideLegend ? 'ui-visually-hidden' : 'ui-segmented__legend'}">${esc(legend)}</legend>
        <div class="ui-segmented__track${onInk ? ' ui-segmented__track--on-ink' : ''}">
          ${options.map(([id, label]) => `
            <label class="ui-segmented__option">
              <input class="ui-segmented__input" type="radio" name="${name}" value="${esc(id)}"${id === value ? ' checked' : ''}>
              <span class="ui-segmented__label${onInk ? ' ui-segmented__label--on-ink' : ''}">${esc(label)}</span>
            </label>`).join('')}
        </div>
      </fieldset>`;
  }

  function field({ form, name, label, value = '', type = 'text', optional = false, short = false, prefix = '', attributes = '' }) {
    const id = `${form}-${name}`;
    return `
      <div class="ui-field${short ? ' ui-field--short' : ''}">
        <label class="ui-field__label" for="${id}">${esc(label)}${optional ? ' <span class="ui-field__optional">(optional)</span>' : ''}</label>
        <div class="ui-field__control">
          ${prefix ? `<span class="ui-field__prefix" aria-hidden="true">${esc(prefix)}</span>` : ''}
          <input class="ui-field__input${prefix ? ' ui-field__input--prefixed' : ''}" id="${id}" name="${name}" type="${type}"
            value="${esc(value)}" autocomplete="off" aria-describedby="${id}-error" ${attributes}>
        </div>
        <p class="ui-field__error" id="${id}-error" hidden></p>
      </div>`;
  }

  function masthead({ title, summary, actions = '', filters = '', back = '' }) {
    return `
      <header class="page-masthead">
        <div class="page-masthead__inner">
          ${back}
          <div class="page-masthead__heading">
            <h1 class="page-masthead__title" tabindex="-1">${esc(title)}</h1>
            <p class="page-masthead__summary" id="page-summary">${summary}</p>
          </div>
          ${actions ? `<div class="page-masthead__actions">${actions}</div>` : ''}
          ${filters ? `<div class="page-masthead__filters">${filters}</div>` : ''}
        </div>
      </header>`;
  }

  function ownerFilter(legend) {
    const people = data.team.map((person) => [
      person.id,
      person.id === data.currentUser ? 'Mine' : firstName(person.name),
    ]);
    return segmented({
      name: 'owner-filter',
      legend,
      hideLegend: true,
      onInk: true,
      options: [['all', 'Everyone'], ...people],
      value: state.owner,
    });
  }

  function emptyState({ title, text, action = '' }) {
    return `
      <div class="ui-empty">
        <p class="ui-empty__title">${esc(title)}</p>
        <p class="ui-empty__text">${esc(text)}</p>
        ${action}
      </div>`;
  }

  const dealMenuButton = (deal) => `
    <button type="button" class="ui-icon-button" data-action="deal-menu" data-deal-menu="${deal.id}"
      aria-haspopup="menu" aria-expanded="false" aria-label="Move ${esc(deal.title)}">${icon('more')}</button>`;


  /* ------------------------------------------------------------------ */
  /* Contacts                                                            */
  /* ------------------------------------------------------------------ */

  const COLUMNS = [
    { key: 'due', label: 'Due', first: 'asc' },
    { key: 'contact', label: 'Contact', first: 'asc' },
    { key: 'step', label: 'Next step' },
    { key: 'last', label: 'Last contact', first: 'desc' },
    { key: 'value', label: 'Open deals', first: 'desc' },
    { key: 'owner', label: 'Owner', first: 'asc' },
  ];

  /* Last contact and Owner drop out on medium screens. A section heading that spanned
     all six columns would leave two phantom ones behind, so it spans the four that stay. */
  const ALWAYS_SHOWN = 4;

  const sortValue = {
    due: (contact) => (contact.nextStep ? daysUntil(contact.nextStep.due) : null),
    contact: (contact) => contact.name,
    last: (contact) => {
      const entry = lastContacted(contact);
      return entry ? daysSince(entry.date) : Number.MAX_SAFE_INTEGER;
    },
    value: (contact) => sumValue(openDealsFor(contact)),
    owner: (contact) => findPerson(contact.owner).name,
  };

  function dueGroup(contact) {
    if (!contact.nextStep) return 'No next step';
    const days = daysUntil(contact.nextStep.due);
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Today';
    if (days <= 7) return 'Next 7 days';
    return 'Later';
  }

  function visibleContacts() {
    const query = state.query.trim().toLowerCase();
    const { key, direction } = state.sort;
    const sign = direction === 'asc' ? 1 : -1;
    const read = sortValue[key];

    return contacts
      .filter(matchesOwner)
      .filter((contact) => !query ||
        [contact.name, contact.company, contact.role, contact.city, contact.email]
          .some((text) => (text || '').toLowerCase().includes(query)))
      .sort((a, b) => {
        const left = read(a);
        const right = read(b);
        if (left === null || right === null) {
          if (left !== right) return left === null ? 1 : -1;
        } else {
          const order = typeof left === 'string' ? left.localeCompare(right) : left - right;
          if (order !== 0) return order * sign;
        }
        return a.name.localeCompare(b.name);
      });
  }

  function contactsSummary() {
    const mine = contacts.filter(matchesOwner);
    const late = mine.filter((contact) => dueGroup(contact) === 'Overdue').length;
    const due = mine.filter((contact) => dueGroup(contact) === 'Today').length;
    const lateText = late
      ? `<strong class="page-masthead__alert">${plural(late, 'follow-up')} overdue</strong>`
      : 'Nothing overdue';
    return `${lateText}, ${due || 'none'} due today`;
  }

  function contactRow(contact) {
    const due = describeDue(contact.nextStep?.due);
    const last = lastContacted(contact);
    const open = openDealsFor(contact);
    const subtitle = [contact.role, contact.company].filter(Boolean).join(', ');

    return `
      <tr class="contact-table__row" role="row" data-href="#/contacts/${contact.id}">
        <td class="contact-table__cell contact-table__cell--due" role="cell">
          <span class="contact-table__due contact-table__due--${due.tone}">${due.text}</span>
        </td>
        <th class="contact-table__cell contact-table__cell--contact" scope="row" role="rowheader">
          <a class="contact-table__name" href="#/contacts/${contact.id}">${esc(contact.name)}</a>
          <span class="contact-table__meta">${esc(subtitle)}</span>
        </th>
        <td class="contact-table__cell contact-table__cell--step" role="cell">
          ${contact.nextStep ? esc(contact.nextStep.text) : '<span class="contact-table__blank">No next step</span>'}
        </td>
        <td class="contact-table__cell contact-table__cell--last" role="cell">
          ${last ? describePast(last.date) : '<span class="contact-table__blank">Never</span>'}
        </td>
        <td class="contact-table__cell contact-table__cell--value" role="cell">
          ${open.length ? `
            <span class="contact-table__figure">${money(sumValue(open))}</span>
            <span class="contact-table__meta">${open.length === 1 ? esc(findStage(open[0].stage).name) : plural(open.length, 'deal')}</span>`
            : '<span class="contact-table__blank">None</span>'}
        </td>
        <td class="contact-table__cell contact-table__cell--owner" role="cell">${esc(firstName(findPerson(contact.owner).name))}</td>
      </tr>`;
  }

  function contactColumn({ key, label, first }) {
    const active = state.sort.key === key;
    const direction = active ? state.sort.direction : first;
    const ariaSort = active ? ` aria-sort="${direction === 'asc' ? 'ascending' : 'descending'}"` : '';
    const content = first
      ? `<button type="button" class="contact-table__sort${key === 'value' ? ' contact-table__sort--end' : ''}${active ? ' is-sorted' : ''}" data-action="sort" data-sort="${key}">
           ${esc(label)}<span class="contact-table__sort-mark">${active ? icon(direction === 'asc' ? 'arrow-up' : 'arrow-down') : ''}</span>
         </button>`
      : esc(label);
    return `<th class="contact-table__column contact-table__column--${key}" scope="col" role="columnheader"${ariaSort}>${content}</th>`;
  }

  function contactResults() {
    const rows = visibleContacts();

    if (!rows.length) {
      const owner = state.owner === 'all' ? '' : findPerson(state.owner).name;
      return state.query.trim()
        ? emptyState({
          title: `No contacts match “${state.query.trim()}”`,
          text: owner ? `Only contacts owned by ${owner} were searched.` : 'Check the spelling, or search by company or city.',
          action: `<button type="button" class="ui-button" data-action="clear-filters">${owner ? 'Search everyone’s contacts' : 'Clear search'}</button>`,
        })
        : emptyState({
          title: `${owner || 'The team'} has no contacts yet`,
          text: 'New contacts appear here in the order they need a follow-up.',
          action: '<button type="button" class="ui-button" data-action="add-contact">Add contact</button>',
        });
    }

    /* Sorted by due date, the rows fall into sections. Any other sort is one plain list. */
    const groups = [];
    rows.forEach((contact) => {
      const label = state.sort.key === 'due' ? dueGroup(contact) : '';
      const current = groups[groups.length - 1];
      if (current && current.label === label) current.rows.push(contact);
      else groups.push({ label, rows: [contact] });
    });

    return `
      <table class="contact-table" role="table">
        <caption class="ui-visually-hidden">Contacts and their next step</caption>
        <thead class="contact-table__head" role="rowgroup">
          <tr class="contact-table__head-row" role="row">${COLUMNS.map(contactColumn).join('')}</tr>
        </thead>
        ${groups.map((group) => `
          <tbody class="contact-table__group" role="rowgroup">
            ${group.label ? `
              <tr class="contact-table__group-row" role="row">
                <th class="contact-table__group-label" colspan="${ALWAYS_SHOWN}" scope="rowgroup" role="rowheader">
                  ${group.label} <span class="contact-table__group-count">${group.rows.length}</span>
                </th>
              </tr>` : ''}
            ${group.rows.map(contactRow).join('')}
          </tbody>`).join('')}
      </table>`;
  }

  function updateContacts() {
    $('#page-summary').innerHTML = contactsSummary();
    $('#contact-results').innerHTML = contactResults();
  }

  function renderContacts() {
    view.innerHTML = `
      ${masthead({
        title: 'Contacts',
        summary: contactsSummary(),
        actions: `<button type="button" class="ui-button ui-button--tone-primary" data-action="add-contact">${icon('plus')}Add contact</button>`,
        filters: `
          <div class="contact-search">
            <label class="ui-visually-hidden" for="contact-search">Search contacts</label>
            <span class="contact-search__icon">${icon('search')}</span>
            <input class="contact-search__input" id="contact-search" type="search" value="${esc(state.query)}"
              placeholder="Name, company or city" autocomplete="off" spellcheck="false" aria-keyshortcuts="/">
            <kbd class="contact-search__key" aria-hidden="true">/</kbd>
          </div>
          ${ownerFilter('Show contacts owned by')}`,
      })}
      <div class="contact-results" id="contact-results">${contactResults()}</div>`;
  }


  /* ------------------------------------------------------------------ */
  /* Pipeline                                                            */
  /* ------------------------------------------------------------------ */

  const WON_WINDOW = 30;

  const visibleDeals = () => deals.filter((deal) => matchesOwner(findContact(deal.contactId)));

  function dealsInStage(stage) {
    return visibleDeals()
      .filter((deal) => deal.stage === stage.id)
      .filter((deal) => stage.id !== 'won' || daysSince(deal.stageSince) <= WON_WINDOW)
      .sort((a, b) => b.value - a.value);
  }

  function pipelineSummary() {
    const open = visibleDeals().filter(isOpen);
    if (!open.length) return 'No open deals';
    const soon = open.filter((deal) => deal.closes && daysUntil(deal.closes) <= 30);
    return `<strong class="page-masthead__figure">${money(sumValue(open))}</strong> open in ${plural(open.length, 'deal')}, ${money(sumValue(soon))} expected to close within 30 days`;
  }

  function dealStatus(deal) {
    if (deal.stage === 'won') {
      const days = daysSince(deal.stageSince);
      return `<span class="ui-flag ui-flag--won">${icon('check')}Won ${days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`}</span>`;
    }
    if (isStuck(deal)) {
      return `<span class="ui-flag ui-flag--late">${icon('alert')}${plural(daysSince(deal.stageSince), 'day')} in stage</span>`;
    }
    if (!deal.closes) return '<span class="ui-flag">No close date</span>';
    if (daysUntil(deal.closes) < 0) {
      return `<span class="ui-flag ui-flag--late">${icon('alert')}Was due to close ${shortDate(deal.closes)}</span>`;
    }
    return `<span class="ui-flag">Closes ${shortDate(deal.closes)}</span>`;
  }

  function dealCard(deal) {
    const contact = findContact(deal.contactId);
    const moved = state.movedDealId === deal.id;
    return `
      <li class="deal-board__item">
        <article class="deal-card${moved ? ' deal-card--moved' : ''}" draggable="true" data-deal-card="${deal.id}" aria-label="${esc(deal.title)}">
          <div class="deal-card__top">
            <p class="deal-card__value">${money(deal.value)}</p>
            ${dealMenuButton(deal)}
          </div>
          <a class="deal-card__title" href="#/contacts/${contact.id}" draggable="false">${esc(deal.title)}</a>
          <p class="deal-card__company">${esc(contact.company)}</p>
          <div class="deal-card__foot">
            ${dealStatus(deal)}
            <span class="deal-card__owner">${esc(firstName(findPerson(contact.owner).name))}</span>
          </div>
        </article>
      </li>`;
  }

  function board() {
    const columns = data.stages.map((stage) => {
      const list = dealsInStage(stage);
      const count = stage.id === 'won' ? `${list.length} in ${WON_WINDOW} days` : plural(list.length, 'deal');
      return { stage, list, total: money(sumValue(list)), count };
    });

    /* On wide screens the headings run across the ink band and stay in view.
       The same facts are in each column's own heading for screen readers and narrow screens. */
    return `
      <div class="deal-board__heads" aria-hidden="true">
        <div class="deal-board__heads-inner">
          ${columns.map(({ stage, total, count }) => `
            <div class="deal-board__head">
              <p class="deal-board__stage">${esc(stage.name)}</p>
              <p class="deal-board__total">${total}</p>
              <p class="deal-board__count">${count}</p>
            </div>`).join('')}
        </div>
      </div>
      <div class="deal-board__columns">
        ${columns.map(({ stage, list, total, count }) => `
          <section class="deal-board__column" data-stage-column="${stage.id}" aria-labelledby="stage-${stage.id}">
            <h2 class="deal-board__title" id="stage-${stage.id}">
              ${esc(stage.name)} <span class="deal-board__title-note">${total}, ${count}</span>
            </h2>
            ${list.length
              ? `<ul class="deal-board__list">${list.map(dealCard).join('')}</ul>`
              : `<p class="deal-board__empty">${stage.id === 'won' ? 'Nothing won yet' : 'No deals at this stage'}</p>`}
          </section>`).join('')}
      </div>`;
  }

  function updatePipeline() {
    $('#page-summary').innerHTML = pipelineSummary();
    $('#deal-board').innerHTML = board();
  }

  function renderPipeline() {
    view.innerHTML = `
      ${masthead({
        title: 'Pipeline',
        summary: pipelineSummary(),
        actions: `<button type="button" class="ui-button ui-button--tone-primary" data-action="add-deal">${icon('plus')}Add deal</button>`,
        filters: ownerFilter('Show deals owned by'),
      })}
      <div class="deal-board" id="deal-board">${board()}</div>`;
  }


  /* ------------------------------------------------------------------ */
  /* One contact                                                         */
  /* ------------------------------------------------------------------ */

  const QUICK_DATES = [['Tomorrow', 1], ['In 3 days', 3], ['In a week', 7], ['In a month', 30]];

  function nextStepPanel(contact) {
    const step = contact.nextStep;

    if (step && state.step.mode === 'view') {
      const due = describeDue(step.due);
      return `
        <section class="next-step" aria-labelledby="next-step-title">
          <h2 class="next-step__title" id="next-step-title">Next step</h2>
          <div class="next-step__body">
            <p class="next-step__due next-step__due--${due.tone}">${due.text}</p>
            <p class="next-step__text">${esc(step.text)}</p>
          </div>
          <div class="next-step__actions">
            <button type="button" class="ui-button ui-button--tone-primary" data-action="step-done">${icon('check')}Mark done</button>
            <button type="button" class="ui-button" data-action="step-edit">Change</button>
          </div>
        </section>`;
    }

    const due = step ? step.due : isoIn(1);
    const prompt = state.step.reason === 'done' ? 'Done. What happens next?' : 'Nothing planned yet';
    return `
      <section class="next-step" aria-labelledby="next-step-title">
        <h2 class="next-step__title" id="next-step-title">Next step</h2>
        ${step ? '' : `<p class="next-step__prompt">${prompt}</p>`}
        <form class="next-step__form" data-form="step" novalidate>
          ${field({ form: 'step', name: 'text', label: 'What to do', value: step ? step.text : '' })}
          <div class="next-step__when">
            ${field({ form: 'step', name: 'due', label: 'Due', type: 'date', value: due, short: true })}
            <div class="next-step__quick" role="group" aria-label="Quick due dates">
              ${QUICK_DATES.map(([label, days]) => {
                const selected = isoIn(days) === due;
                return `<button type="button" class="ui-chip${selected ? ' is-selected' : ''}" data-action="step-quick" data-date="${isoIn(days)}" aria-pressed="${selected}">${label}</button>`;
              }).join('')}
            </div>
          </div>
          <div class="next-step__actions">
            <button type="submit" class="ui-button ui-button--tone-primary">Save next step</button>
            ${step ? '<button type="button" class="ui-button" data-action="step-cancel">Cancel</button>' : ''}
          </div>
        </form>
      </section>`;
  }

  function stageTrack(deal) {
    const reached = data.stages.findIndex((stage) => stage.id === deal.stage);
    const tone = deal.stage === 'won' ? 'won' : 'reached';
    return `
      <div class="ui-stage-track" aria-hidden="true">
        ${data.stages.map((stage, index) =>
          `<span class="ui-stage-track__step${index <= reached ? ` ui-stage-track__step--${tone}` : ''}"></span>`).join('')}
      </div>`;
  }

  function contactDeals(contact) {
    const rank = (deal) => (isOpen(deal) ? 0 : deal.stage === 'won' ? 1 : 2);
    const list = dealsFor(contact).sort((a, b) => rank(a) - rank(b) || b.value - a.value);

    const items = list.map((deal) => {
      const lost = deal.stage === 'lost';
      return `
        <li class="contact-deals__item">
          <div class="contact-deals__row">
            <p class="contact-deals__value${lost ? ' contact-deals__value--lost' : ''}">${money(deal.value)}</p>
            ${dealMenuButton(deal)}
          </div>
          <p class="contact-deals__title">${esc(deal.title)}</p>
          ${lost ? '' : stageTrack(deal)}
          <p class="contact-deals__status">
            ${lost
              ? `<span class="ui-flag">Lost ${shortDate(deal.stageSince)}. ${esc(deal.lostReason)}</span>`
              : `${isOpen(deal) ? `<span class="contact-deals__stage">${esc(findStage(deal.stage).name)}</span>` : ''}${dealStatus(deal)}`}
          </p>
        </li>`;
    }).join('');

    return `
      <section class="contact-deals" aria-labelledby="deals-title">
        <div class="ui-section-head">
          <h2 class="ui-section-head__title" id="deals-title">Deals</h2>
          <button type="button" class="ui-button ui-button--compact" data-action="add-deal" data-contact="${contact.id}">Add deal</button>
        </div>
        ${list.length
          ? `<ul class="contact-deals__list">${items}</ul>`
          : `<p class="contact-deals__empty">No deals with ${esc(firstName(contact.name))} yet.</p>`}
      </section>`;
  }

  function detailRow(label, value, { href = '', copy = false } = {}) {
    /* A long email breaks after the @ before it breaks anywhere else. */
    const shown = esc(value).replace('@', '@<wbr>');
    const text = !value
      ? '<span class="contact-details__blank">Not added</span>'
      : href
        ? `<a class="contact-details__link" href="${esc(href)}">${shown}</a>`
        : `<span>${shown}</span>`;
    const button = value && copy
      ? `<button type="button" class="ui-button ui-button--compact" data-action="copy" data-copy="${esc(value)}" aria-label="Copy ${label.toLowerCase()}">Copy</button>`
      : '';
    return `
      <div class="contact-details__row">
        <dt class="contact-details__label">${label}</dt>
        <dd class="contact-details__value">${text}${button}</dd>
      </div>`;
  }

  const phoneHref = (phone) => `tel:+1${phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')}`;

  function contactDetails(contact) {
    const colleagues = contacts.filter((other) => other.id !== contact.id && other.company === contact.company);
    return `
      <section class="contact-details" aria-labelledby="details-title">
        <div class="ui-section-head">
          <h2 class="ui-section-head__title" id="details-title">Details</h2>
          <button type="button" class="ui-button ui-button--compact" data-action="edit-contact">Edit</button>
        </div>
        <dl class="contact-details__list">
          ${detailRow('Email', contact.email, { href: `mailto:${contact.email}`, copy: true })}
          ${detailRow('Phone', contact.phone, { href: phoneHref(contact.phone), copy: true })}
          ${detailRow('City', contact.city)}
          ${detailRow('Owner', findPerson(contact.owner).name)}
          ${contact.source ? detailRow('Source', contact.source) : ''}
          ${detailRow('Added', shortDate(contact.added))}
        </dl>
        ${colleagues.length ? `
          <h3 class="contact-details__subtitle">Also at ${esc(contact.company)}</h3>
          <ul class="contact-details__colleagues">
            ${colleagues.map((other) => `
              <li class="contact-details__colleague">
                <a class="contact-details__link" href="#/contacts/${other.id}">${esc(other.name)}</a>
                <span class="contact-details__role">${esc(other.role)}</span>
              </li>`).join('')}
          </ul>` : ''}
      </section>`;
  }

  const ACTIVITY = {
    call: { label: 'Call', icon: 'phone', save: 'Log call' },
    email: { label: 'Email', icon: 'mail', save: 'Log email' },
    meeting: { label: 'Meeting', icon: 'users', save: 'Log meeting' },
    note: { label: 'Note', icon: 'note', save: 'Save note' },
    stage: { label: 'Deal moved', icon: 'arrow-right' },
    done: { label: 'Follow-up done', icon: 'check' },
    deal: { label: 'Deal added', icon: 'plus' },
    added: { label: 'Contact added', icon: 'plus' },
  };

  function activityLog(contact) {
    if (!contact.activity.length) {
      return emptyState({ title: 'Nothing logged yet', text: 'Calls, emails and meetings show up here, newest first.' });
    }
    return `
      <ol class="activity-log">
        ${contact.activity.map((entry) => `
          <li class="activity-log__item${entry.id === state.newActivityId ? ' activity-log__item--new' : ''}">
            <span class="activity-log__icon">${icon(ACTIVITY[entry.type].icon)}</span>
            <div class="activity-log__body">
              <p class="activity-log__head">
                <span class="activity-log__type">${ACTIVITY[entry.type].label}</span>
                <span class="activity-log__by">${esc(findPerson(entry.by).name)}</span>
                <time class="activity-log__date" datetime="${entry.date}">${describePast(entry.date)}</time>
              </p>
              ${entry.text ? `<p class="activity-log__text">${esc(entry.text)}</p>` : ''}
            </div>
          </li>`).join('')}
      </ol>`;
  }

  function activityComposer() {
    return `
      <form class="activity-composer" data-form="activity" novalidate>
        ${segmented({
          name: 'activity-type',
          legend: 'Type of activity',
          hideLegend: true,
          options: ['call', 'email', 'meeting', 'note'].map((type) => [type, ACTIVITY[type].label]),
          value: 'call',
        })}
        <div class="ui-field">
          <label class="ui-field__label" for="activity-text">What happened?</label>
          <textarea class="ui-field__input ui-field__input--multiline" id="activity-text" name="text" rows="3" aria-describedby="activity-text-error"></textarea>
          <p class="ui-field__error" id="activity-text-error" hidden></p>
        </div>
        <div class="activity-composer__actions">
          <button type="submit" class="ui-button" id="activity-save">${ACTIVITY.call.save}</button>
          <span class="activity-composer__hint">${isMac ? '⌘ Return' : 'Ctrl Enter'}</span>
        </div>
      </form>`;
  }

  function contactSummary(contact) {
    const place = contact.role ? `${contact.role}, ${contact.company}` : contact.company;
    return esc(place);
  }

  const currentContact = () => (route.name === 'contact' ? findContact(route.id) : null);

  function updateNextStep() { $('#contact-next').innerHTML = nextStepPanel(currentContact()); }
  function updateContactSide() { $('#contact-side').innerHTML = contactDeals(currentContact()) + contactDetails(currentContact()); }
  function updateActivity() { $('#contact-activity').innerHTML = activityLog(currentContact()); }

  const backLink = () => `<a class="page-masthead__back" href="#/contacts">${icon('arrow-left')}Contacts</a>`;

  function contactMasthead(contact) {
    return masthead({
      title: contact.name,
      summary: contactSummary(contact),
      back: backLink(),
      actions: `
        ${contact.phone ? `<a class="ui-button ui-button--tone-on-ink" href="${phoneHref(contact.phone)}">${icon('phone')}Call</a>` : ''}
        ${contact.email ? `<a class="ui-button ui-button--tone-on-ink" href="mailto:${esc(contact.email)}">${icon('mail')}Email</a>` : ''}`,
    });
  }

  function updateContactMasthead() {
    $('.page-masthead').outerHTML = contactMasthead(currentContact());
    updateTitle();
  }

  function renderContact() {
    const contact = currentContact();

    if (!contact) {
      view.innerHTML = `
        ${masthead({ title: 'Contact not found', summary: 'The link may be old, or the contact was never saved.', back: backLink() })}
        <div class="contact-results">
          ${emptyState({
            title: 'Look for the person by name',
            text: 'Everyone the team knows is in the contacts list.',
            action: '<a class="ui-button" href="#/contacts">Open contacts</a>',
          })}
        </div>`;
      return;
    }

    view.innerHTML = `
      ${contactMasthead(contact)}
      <div class="contact-page">
        <div class="contact-page__next" id="contact-next">${nextStepPanel(contact)}</div>
        <div class="contact-page__side" id="contact-side">${contactDeals(contact)}${contactDetails(contact)}</div>
        <section class="contact-page__activity" aria-labelledby="activity-title">
          <div class="ui-section-head">
            <h2 class="ui-section-head__title" id="activity-title">Activity</h2>
          </div>
          ${activityComposer()}
          <div class="contact-page__log" id="contact-activity">${activityLog(contact)}</div>
        </section>
      </div>`;
  }


  /* ------------------------------------------------------------------ */
  /* Routing                                                             */
  /* ------------------------------------------------------------------ */

  let route = { name: 'contacts' };
  const scrollPositions = {};

  function parseRoute() {
    const [page, id] = window.location.hash.replace(/^#\/?/, '').split('/');
    if (page === 'pipeline') return { name: 'pipeline' };
    if (page === 'contacts' && id) return { name: 'contact', id };
    return { name: 'contacts' };
  }

  function render() {
    if (route.name === 'pipeline') renderPipeline();
    else if (route.name === 'contact') renderContact();
    else renderContacts();

    const section = route.name === 'pipeline' ? 'pipeline' : 'contacts';
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const current = link.dataset.nav === section;
      link.classList.toggle('is-current', current);
      if (current) link.setAttribute('aria-current', route.name === 'contact' ? 'true' : 'page');
      else link.removeAttribute('aria-current');
    });
    updateTitle();
  }

  function updateTitle() {
    document.title = `${$('.page-masthead__title').textContent} – Northgate`;
  }

  function navigate() {
    const previous = route;
    scrollPositions[previous.name] = window.scrollY;
    route = parseRoute();
    state.step = { mode: 'view', reason: null };
    state.movedDealId = null;
    if (previous.name !== 'contact') state.newActivityId = null;
    closeMenu({ instant: true });
    closeModal({ instant: true });
    render();

    /* Coming back from a contact returns to the same place in the list. */
    const returnLink = previous.name === 'contact' && route.name !== 'contact'
      ? view.querySelector(`a[href="#/contacts/${CSS.escape(previous.id)}"]`)
      : null;
    if (returnLink) {
      window.scrollTo(0, scrollPositions[route.name] || 0);
      returnLink.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      $('.page-masthead__title').focus({ preventScroll: true });
    }
  }


  /* ------------------------------------------------------------------ */
  /* Announcements and toast                                             */
  /* ------------------------------------------------------------------ */

  let announceTimer = 0;
  function announce(message) {
    announcer.textContent = '';
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => { announcer.textContent = message; }, 60);
  }

  const TOAST_TIME = 7000;
  const toastState = { timer: 0, hideTimer: 0, startedAt: 0, remaining: 0, undo: null };

  function showToast(message, undo) {
    clearTimeout(toastState.timer);
    clearTimeout(toastState.hideTimer);
    toastState.undo = undo;
    toastState.remaining = TOAST_TIME;
    toast.innerHTML = `
      <p class="ui-toast__text">${esc(message)}</p>
      <button type="button" class="ui-button ui-button--tone-on-ink" data-action="toast-undo">Undo</button>`;
    toast.hidden = false;
    void toast.offsetWidth;
    toast.classList.add('is-open');
    announce(`${message}. Undo is available at the end of the page.`);
    resumeToast();
  }

  function hideToast() {
    clearTimeout(toastState.timer);
    toastState.undo = null;
    toast.classList.remove('is-open');
    toastState.hideTimer = setTimeout(() => { toast.hidden = true; }, 200);
  }

  function pauseToast() {
    if (!toastState.timer) return;
    clearTimeout(toastState.timer);
    toastState.timer = 0;
    toastState.remaining -= Date.now() - toastState.startedAt;
  }

  function resumeToast() {
    if (toast.hidden || !toastState.undo) return;
    clearTimeout(toastState.timer);
    toastState.startedAt = Date.now();
    toastState.timer = setTimeout(hideToast, Math.max(toastState.remaining, 1500));
  }

  toast.addEventListener('pointerenter', pauseToast);
  toast.addEventListener('pointerleave', resumeToast);
  toast.addEventListener('focusin', pauseToast);
  toast.addEventListener('focusout', resumeToast);
  document.addEventListener('visibilitychange', () => (document.hidden ? pauseToast() : resumeToast()));


  /* ------------------------------------------------------------------ */
  /* Deal menu                                                           */
  /* ------------------------------------------------------------------ */

  let menuTrigger = null;
  let menuTimer = 0;

  function openMenu(trigger, { instant }) {
    if (menuTrigger === trigger) {
      closeMenu({ instant, restoreFocus: true });
      return;
    }
    closeMenu({ instant: true });
    clearTimeout(menuTimer);

    const deal = findDeal(trigger.dataset.dealMenu);
    menuTrigger = trigger;
    trigger.setAttribute('aria-expanded', 'true');
    trigger.classList.add('is-open');

    menu.innerHTML = `
      <p class="ui-menu__label" role="presentation">Move to</p>
      ${data.stages.map((stage) => `
        <button type="button" class="ui-menu__item" role="menuitemradio" tabindex="-1" aria-checked="${stage.id === deal.stage}"
          data-action="menu-move" data-stage="${stage.id}">
          <span class="ui-menu__mark">${stage.id === deal.stage ? icon('check') : ''}</span>${esc(stage.name)}
        </button>`).join('')}
      ${deal.stage === 'lost' ? '' : `
        <div class="ui-menu__divider" role="separator"></div>
        <button type="button" class="ui-menu__item" role="menuitem" tabindex="-1" data-action="menu-move" data-stage="lost">
          <span class="ui-menu__mark">${icon('close')}</span>Mark as lost
        </button>`}`;
    menu.hidden = false;

    const anchor = trigger.getBoundingClientRect();
    const width = menu.offsetWidth;
    const height = menu.offsetHeight;
    const gap = 4;
    const opensUp = anchor.bottom + gap + height > window.innerHeight - 8 && anchor.top - gap - height > 8;
    const left = Math.max(8, Math.min(anchor.right - width, document.documentElement.clientWidth - width - 8));
    const top = opensUp ? anchor.top - gap - height : Math.max(8, Math.min(anchor.bottom + gap, window.innerHeight - height - 8));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    menu.style.transformOrigin = `${Math.round(anchor.left + anchor.width / 2 - left)}px ${opensUp ? '100%' : '0'}`;

    menu.classList.toggle('ui-menu--instant', instant);
    void menu.offsetWidth;
    menu.classList.add('is-open');
    ($('[aria-checked="true"]', menu) || $('.ui-menu__item', menu)).focus({ preventScroll: true });
  }

  function closeMenu({ instant = false, restoreFocus = false } = {}) {
    if (!menuTrigger) return;
    const trigger = menuTrigger;
    menuTrigger = null;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.classList.remove('is-open');
    menu.classList.toggle('ui-menu--instant', instant);
    menu.classList.remove('is-open');
    clearTimeout(menuTimer);
    if (instant) menu.hidden = true;
    else menuTimer = setTimeout(() => { menu.hidden = true; }, 100);
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  menu.addEventListener('keydown', (event) => {
    const items = [...menu.querySelectorAll('.ui-menu__item')];
    const index = items.indexOf(document.activeElement);
    const targets = {
      ArrowDown: items[(index + 1) % items.length],
      ArrowUp: items[(index - 1 + items.length) % items.length],
      Home: items[0],
      End: items[items.length - 1],
    };
    if (targets[event.key]) {
      event.preventDefault();
      targets[event.key].focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu({ instant: true, restoreFocus: true });
    } else if (event.key === 'Tab') {
      closeMenu({ instant: true, restoreFocus: true });
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (!menuTrigger) return;
    if (menu.contains(event.target) || menuTrigger.contains(event.target)) return;
    closeMenu();
  });
  window.addEventListener('scroll', () => closeMenu({ instant: true }), { passive: true });
  window.addEventListener('resize', () => closeMenu({ instant: true }));


  /* ------------------------------------------------------------------ */
  /* Moving deals                                                        */
  /* ------------------------------------------------------------------ */

  function readCardPositions() {
    return new Map([...view.querySelectorAll('[data-deal-card]')]
      .map((card) => [card.dataset.dealCard, card.getBoundingClientRect()]));
  }

  /* The moved card travels from its old column to its new one, and its neighbours close the gap. */
  function playCardPositions(before, movedId) {
    if (reducedMotion.matches) return;
    const easing = getComputedStyle(document.documentElement).getPropertyValue('--ease-in-out').trim() || 'ease-in-out';
    [...view.querySelectorAll('[data-deal-card]')]
      .map((card) => {
        const start = before.get(card.dataset.dealCard);
        const end = card.getBoundingClientRect();
        return { card, x: start ? start.left - end.left : 0, y: start ? start.top - end.top : 0 };
      })
      /* On narrow screens the stages stack, and a card crossing several screens would only be a blur. */
      .filter(({ x, y }) => (x || y) && Math.abs(y) < window.innerHeight)
      .forEach(({ card, x, y }) => {
        const zIndex = card.dataset.dealCard === movedId ? 2 : 1;
        card.animate(
          [{ transform: `translate(${x}px, ${y}px)`, zIndex }, { transform: 'translate(0, 0)', zIndex }],
          { duration: 250, easing },
        );
      });
  }

  function focusDeal(id, fallbackId) {
    const button = view.querySelector(`[data-deal-menu="${id}"]`) || view.querySelector(`[data-deal-menu="${fallbackId}"]`);
    if (button) button.focus({ preventScroll: true });
    else $('.page-masthead__title').focus({ preventScroll: true });
    return button;
  }

  function redrawDeals() {
    if (route.name === 'pipeline') updatePipeline();
    else if (currentContact()) {
      updateContactSide();
      updateActivity();
    }
  }

  function moveDeal(id, stageId, { animate = false, dropped = false } = {}) {
    const deal = findDeal(id);
    if (!deal || deal.stage === stageId) {
      focusDeal(id);
      return;
    }

    const contact = findContact(deal.contactId);
    const snapshot = { stage: deal.stage, stageSince: deal.stageSince, lostReason: deal.lostReason };
    const from = findStage(deal.stage).name;
    const to = findStage(stageId).name;
    const cards = [...view.querySelectorAll('[data-stage-column] [data-deal-card]')].map((card) => card.dataset.dealCard);
    const place = cards.indexOf(id);
    const neighbour = cards[place + 1] || cards[place - 1];

    const positions = readCardPositions();
    if (dropped) positions.delete(id);

    deal.stage = stageId;
    deal.stageSince = isoIn(0);
    deal.lostReason = '';
    const entry = addActivity(contact, 'stage', stageId === 'lost'
      ? `Marked ${deal.title} as lost`
      : `Moved ${deal.title} from ${from} to ${to}`);
    state.movedDealId = id;

    redrawDeals();
    const button = focusDeal(id, neighbour);
    if (animate) playCardPositions(positions, id);
    if (button) button.closest('li').scrollIntoView({ block: 'nearest' });

    if (stageId === 'lost') {
      showToast(`${deal.title} marked as lost`, () => {
        Object.assign(deal, snapshot);
        removeActivity(contact, entry);
        redrawDeals();
        if (route.name === 'contacts') updateContacts();
        focusDeal(id);
      });
    } else {
      announce(`${deal.title} moved to ${to}`);
    }
  }

  let draggedDealId = null;
  let dropColumn = null;

  function setDropColumn(column) {
    if (dropColumn === column) return;
    dropColumn?.classList.remove('deal-board__column--drop-target');
    dropColumn = column;
    dropColumn?.classList.add('deal-board__column--drop-target');
  }

  function endDrag() {
    setDropColumn(null);
    if (draggedDealId) {
      view.querySelector(`[data-deal-card="${draggedDealId}"]`)?.classList.remove('deal-card--dragging');
    }
    draggedDealId = null;
  }

  document.addEventListener('dragstart', (event) => {
    const card = event.target.closest?.('[data-deal-card]');
    if (!card) return;
    closeMenu({ instant: true });
    draggedDealId = card.dataset.dealCard;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', draggedDealId);
    /* Wait a frame so the picture under the pointer is taken from the full-strength card. */
    requestAnimationFrame(() => card.classList.add('deal-card--dragging'));
  });

  document.addEventListener('dragover', (event) => {
    if (!draggedDealId) return;
    const column = event.target.closest?.('[data-stage-column]');
    setDropColumn(column || null);
    if (column) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    }
  });

  document.addEventListener('drop', (event) => {
    if (!draggedDealId || !dropColumn) return;
    event.preventDefault();
    const id = draggedDealId;
    const stageId = dropColumn.dataset.stageColumn;
    endDrag();
    if (findDeal(id).stage !== stageId) moveDeal(id, stageId, { animate: true, dropped: true });
  });

  document.addEventListener('dragend', endDrag);


  /* ------------------------------------------------------------------ */
  /* Modal and its forms                                                 */
  /* ------------------------------------------------------------------ */

  let modalTimer = 0;

  function openModal({ title, body, instant }) {
    clearTimeout(modalTimer);
    modal.innerHTML = `
      <div class="ui-modal__head">
        <h2 class="ui-modal__title" id="modal-title" tabindex="-1">${esc(title)}</h2>
        <button type="button" class="ui-icon-button" data-action="close-modal" aria-label="Close">${icon('close')}</button>
      </div>
      ${body}`;
    modal.classList.toggle('ui-modal--instant', instant);
    if (!modal.open) modal.showModal();
    void modal.offsetWidth;
    modal.classList.add('is-open');

    /* On touch screens focus goes to the title, so the keyboard does not cover the form. */
    const target = finePointer.matches ? $('.ui-field__input', modal) : $('#modal-title');
    target.focus();
  }

  function closeModal({ instant = false } = {}) {
    if (!modal.open) return;
    modal.classList.toggle('ui-modal--instant', instant);
    modal.classList.remove('is-open');
    clearTimeout(modalTimer);
    if (instant) modal.close();
    else modalTimer = setTimeout(() => modal.close(), 150);
  }

  modal.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal({ instant: true });
  });
  modal.addEventListener('close', () => modal.classList.remove('is-open'));

  const modalActions = (label) => `
    <div class="ui-modal__actions">
      <button type="button" class="ui-button" data-action="close-modal">Cancel</button>
      <button type="submit" class="ui-button ui-button--tone-primary">${label}</button>
    </div>`;

  function openContactForm(contact, instant) {
    const value = contact || { name: '', company: '', role: '', city: '', email: '', phone: '', owner: data.currentUser };
    openModal({
      title: contact ? 'Edit contact' : 'Add contact',
      instant,
      body: `
        <form class="ui-modal__form" data-form="contact" data-id="${contact ? contact.id : ''}" novalidate>
          <div class="ui-modal__grid">
            ${field({ form: 'contact', name: 'name', label: 'Name', value: value.name })}
            ${field({ form: 'contact', name: 'role', label: 'Role', value: value.role, optional: true })}
            ${field({ form: 'contact', name: 'company', label: 'Company', value: value.company })}
            ${field({ form: 'contact', name: 'city', label: 'City', value: value.city, optional: true })}
            ${field({ form: 'contact', name: 'email', label: 'Email', type: 'email', value: value.email, attributes: 'spellcheck="false"' })}
            ${field({ form: 'contact', name: 'phone', label: 'Phone', type: 'tel', value: value.phone })}
          </div>
          ${segmented({
            name: 'contact-owner',
            legend: 'Owner',
            options: data.team.map((person) => [person.id, firstName(person.name)]),
            value: value.owner,
          })}
          ${modalActions(contact ? 'Save changes' : 'Add contact')}
        </form>`,
    });
  }

  function openDealForm(contactId, instant) {
    const fixed = contactId ? findContact(contactId) : null;
    const people = [...contacts].sort((a, b) => a.name.localeCompare(b.name));
    openModal({
      title: fixed ? `Add deal with ${fixed.name}` : 'Add deal',
      instant,
      body: `
        <form class="ui-modal__form" data-form="deal" data-contact="${fixed ? fixed.id : ''}" novalidate>
          ${fixed ? '' : `
            <div class="ui-field">
              <label class="ui-field__label" for="deal-contact">Contact</label>
              <div class="ui-field__control">
                <select class="ui-field__input ui-field__input--select" id="deal-contact" name="contact" aria-describedby="deal-contact-error">
                  <option value="">Choose a contact</option>
                  ${people.map((person) => `<option value="${person.id}">${esc(person.name)}, ${esc(person.company)}</option>`).join('')}
                </select>
                <span class="ui-field__suffix">${icon('chevron-down')}</span>
              </div>
              <p class="ui-field__error" id="deal-contact-error" hidden></p>
            </div>`}
          ${field({ form: 'deal', name: 'title', label: 'What they want to buy' })}
          <div class="ui-modal__grid">
            ${field({ form: 'deal', name: 'value', label: 'Value', prefix: '$', attributes: 'inputmode="decimal" spellcheck="false"' })}
            ${field({ form: 'deal', name: 'closes', label: 'Expected close', type: 'date', optional: true })}
          </div>
          ${segmented({
            name: 'deal-stage',
            legend: 'Stage',
            options: openStages.map((stage) => [stage.id, stage.name]),
            value: openStages[0].id,
          })}
          ${modalActions('Add deal')}
        </form>`,
    });
  }

  function setError(form, name, message) {
    const input = form.elements[name];
    const error = document.getElementById(`${input.id}-error`);
    input.classList.toggle('is-invalid', Boolean(message));
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    error.innerHTML = message ? `${icon('alert')}<span>${esc(message)}</span>` : '';
    error.hidden = !message;
  }

  /* Shows every problem at once, moves to the first, and reports whether the form can be saved. */
  function validate(form, errors) {
    const failing = Object.entries(errors).filter(([, message]) => message);
    Object.entries(errors).forEach(([name, message]) => setError(form, name, message));
    if (failing.length) form.elements[failing[0][0]].focus();
    return !failing.length;
  }

  const read = (form, name) => form.elements[name].value.trim();

  const submitHandlers = {
    contact(form) {
      const values = Object.fromEntries(
        ['name', 'role', 'company', 'city', 'email', 'phone'].map((name) => [name, read(form, name)]),
      );
      values.owner = form.elements['contact-owner'].value;

      const valid = validate(form, {
        name: values.name ? '' : 'Enter a name.',
        company: values.company ? '' : 'Enter a company.',
        email: values.email
          ? (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) ? '' : 'Enter a full email, such as name@company.com.')
          : (values.phone ? '' : 'Enter an email or a phone number.'),
        phone: values.phone && values.phone.replace(/\D/g, '').length < 10 ? 'Enter all 10 digits, with the area code.' : '',
      });
      if (!valid) return;

      const existing = form.dataset.id ? findContact(form.dataset.id) : null;
      if (existing) {
        Object.assign(existing, values);
        closeModal({ instant: true });
        /* Only the header and details change, so anything half-written elsewhere on the page stays. */
        updateContactMasthead();
        updateContactSide();
        $('[data-action="edit-contact"]').focus({ preventScroll: true });
        announce(`${existing.name} saved`);
        return;
      }

      const contact = { id: nextId('contact'), ...values, source: '', added: isoIn(0), nextStep: null, activity: [] };
      addActivity(contact, 'added', '');
      contacts.push(contact);
      closeModal({ instant: true });
      window.location.hash = `#/contacts/${contact.id}`;
      announce(`${contact.name} added`);
    },

    deal(form) {
      const contactId = form.dataset.contact || read(form, 'contact');
      const amount = read(form, 'value').replace(/[$,\s]/g, '');
      const value = Number(amount);
      const errors = {
        title: read(form, 'title') ? '' : 'Enter what they want to buy.',
        value: amount && Number.isFinite(value) && value > 0 ? '' : 'Enter an amount in dollars, such as 12,500.',
      };
      if (!form.dataset.contact) errors.contact = contactId ? '' : 'Choose a contact.';
      /* Contact comes first on screen, so it is checked first. */
      const ordered = form.dataset.contact ? errors : { contact: errors.contact, title: errors.title, value: errors.value };
      if (!validate(form, ordered)) return;

      const contact = findContact(contactId);
      const deal = {
        id: nextId('deal'),
        contactId,
        title: read(form, 'title'),
        value: Math.round(value),
        stage: form.elements['deal-stage'].value,
        stageSince: isoIn(0),
        closes: read(form, 'closes') || null,
        lostReason: '',
      };
      deals.push(deal);
      addActivity(contact, 'deal', `${deal.title}, ${money(deal.value)}`);
      state.movedDealId = deal.id;
      closeModal({ instant: true });

      if (!matchesOwner(contact)) {
        state.owner = 'all';
        if (route.name === 'pipeline') renderPipeline();
      }
      redrawDeals();
      const button = focusDeal(deal.id);
      if (button) button.closest('li').scrollIntoView({ block: 'nearest' });
      announce(`${deal.title} added at ${findStage(deal.stage).name}`);
    },

    step(form) {
      const text = read(form, 'text');
      const due = read(form, 'due');
      if (!validate(form, {
        text: text ? '' : 'Enter what needs to happen.',
        due: due ? '' : 'Choose a due date.',
      })) return;

      currentContact().nextStep = { text, due };
      state.step = { mode: 'view', reason: null };
      /* Undoing the finished step now would overwrite the new one. */
      if (toastState.undo) hideToast();
      updateNextStep();
      $('[data-action="step-edit"]').focus({ preventScroll: true });
      announce(`Next step saved, due ${describeDue(due).text}`);
    },

    activity(form) {
      const type = form.elements['activity-type'].value;
      const text = read(form, 'text');
      if (!validate(form, {
        text: text ? '' : `Write a line about the ${ACTIVITY[type].label.toLowerCase()} first.`,
      })) return;

      addActivity(currentContact(), type, text);
      form.elements.text.value = '';
      updateActivity();
      announce(`${ACTIVITY[type].label} saved`);
    },
  };


  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  async function copyValue(button) {
    let copied = true;
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = button.dataset.copy;
      helper.className = 'ui-visually-hidden';
      document.body.append(helper);
      helper.select();
      copied = document.execCommand('copy');
      helper.remove();
      button.focus({ preventScroll: true });
    }
    button.textContent = copied ? 'Copied' : 'Failed';
    announce(copied ? 'Copied' : 'Could not copy. Select the text and copy it by hand.');
    clearTimeout(Number(button.dataset.timer));
    button.dataset.timer = setTimeout(() => { button.textContent = 'Copy'; }, 1600);
  }

  function focusStepField() {
    if (finePointer.matches) $('#step-text').focus({ preventScroll: true });
    else $('.page-masthead__title').focus({ preventScroll: true });
  }

  function markQuickDate(value) {
    view.querySelectorAll('[data-action="step-quick"]').forEach((chip) => {
      const selected = chip.dataset.date === value;
      chip.classList.toggle('is-selected', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });
  }

  const clickActions = {
    skip(target, event) {
      event.preventDefault();
      view.focus();
    },

    sort(target) {
      const { sort: key } = target.dataset;
      state.sort = state.sort.key === key
        ? { key, direction: state.sort.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: COLUMNS.find((column) => column.key === key).first };
      updateContacts();
      view.querySelector(`[data-sort="${key}"]`).focus({ preventScroll: true });
    },

    'clear-filters'() {
      if (state.owner === 'all') state.query = '';
      state.owner = 'all';
      renderContacts();
      $('#contact-search').focus({ preventScroll: true });
    },

    'add-contact'(target, event, instant) { openContactForm(null, instant); },
    'edit-contact'(target, event, instant) { openContactForm(currentContact(), instant); },
    'add-deal'(target, event, instant) { openDealForm(target.dataset.contact, instant); },
    'close-modal'(target, event, instant) { closeModal({ instant }); },
    'deal-menu'(target, event, instant) { openMenu(target, { instant }); },

    'menu-move'(target, event, instant) {
      if (!menuTrigger) return;
      const id = menuTrigger.dataset.dealMenu;
      closeMenu({ instant: true });
      moveDeal(id, target.dataset.stage, { animate: !instant });
    },

    'step-done'() {
      const contact = currentContact();
      const step = contact.nextStep;
      const entry = addActivity(contact, 'done', step.text);
      contact.nextStep = null;
      state.step = { mode: 'edit', reason: 'done' };
      updateNextStep();
      updateActivity();
      focusStepField();
      showToast('Follow-up marked done', () => {
        contact.nextStep = step;
        removeActivity(contact, entry);
        if (currentContact() === contact) {
          state.step = { mode: 'view', reason: null };
          updateNextStep();
          updateActivity();
          $('[data-action="step-done"]').focus({ preventScroll: true });
        } else {
          if (route.name === 'contacts') updateContacts();
          $('.page-masthead__title').focus({ preventScroll: true });
        }
      });
    },

    'step-edit'() {
      state.step = { mode: 'edit', reason: null };
      updateNextStep();
      focusStepField();
    },

    'step-cancel'() {
      state.step = { mode: 'view', reason: null };
      updateNextStep();
      $('[data-action="step-edit"]').focus({ preventScroll: true });
    },

    'step-quick'(target) {
      const input = $('#step-due');
      input.value = target.dataset.date;
      setError(input.form, 'due', '');
      markQuickDate(input.value);
    },

    copy(target) { copyValue(target); },

    'toast-undo'() {
      const { undo } = toastState;
      hideToast();
      if (undo) undo();
      announce('Undone');
    },
  };

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (target) {
      /* A click with no pointer behind it came from the keyboard, and those are never animated. */
      clickActions[target.dataset.action](target, event, event.detail === 0);
      return;
    }

    /* The whole row opens the contact, unless a link was clicked or text is being selected. */
    const row = event.target.closest('[data-href]');
    if (row && !event.target.closest('a') && !String(window.getSelection())) {
      if (event.metaKey || event.ctrlKey) window.open(row.dataset.href);
      else window.location.hash = row.dataset.href;
    }
  });

  document.addEventListener('submit', (event) => {
    const handler = submitHandlers[event.target.dataset.form];
    if (!handler) return;
    event.preventDefault();
    handler(event.target);
  });

  let searchTimer = 0;
  document.addEventListener('input', (event) => {
    const { target } = event;
    if (target.id === 'contact-search') {
      state.query = target.value;
      updateContacts();
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => announce(plural(visibleContacts().length, 'contact')), 500);
      return;
    }
    if (target.classList.contains('is-invalid')) setError(target.form, target.name, '');
    /* A phone number also settles "Enter an email or a phone number." */
    if (target.id === 'contact-phone' && !target.form.elements.email.value) setError(target.form, 'email', '');
    if (target.id === 'step-due') markQuickDate(target.value);
  });

  document.addEventListener('change', (event) => {
    const { target } = event;
    if (target.name === 'owner-filter') {
      state.owner = target.value;
      state.movedDealId = null;
      /* Only the records are redrawn, so focus stays on the filter. */
      if (route.name === 'pipeline') updatePipeline();
      else updateContacts();
    }
    if (target.name === 'activity-type') $('#activity-save').textContent = ACTIVITY[target.value].save;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && event.target.matches('textarea')) {
      event.preventDefault();
      event.target.form.requestSubmit();
      return;
    }
    const typing = event.target.matches('input:not([type="radio"]), textarea, select');
    if (event.key === '/' && !typing && !modal.open && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      if (route.name !== 'contacts') {
        /* The hash changes later, so the search box gets focus once the list is on screen. */
        window.addEventListener('hashchange', () => $('#contact-search').focus(), { once: true });
        window.location.hash = '#/contacts';
      } else {
        $('#contact-search').focus();
      }
    }
  });

  window.addEventListener('hashchange', navigate);
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

  $('#current-user').textContent = findPerson(data.currentUser).name;
  route = parseRoute();
  render();
})();

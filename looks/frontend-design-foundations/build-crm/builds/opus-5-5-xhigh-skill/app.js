/* Daybook — app logic.
   A classic script (not an ES module) so index.html works when opened straight from disk.
   Hash routes: #/pipeline, #/contacts, #/contacts/<id>. All changes live in memory. */
(() => {
  'use strict';

  /* ---------------------------------------------------------------- setup */

  const DATA = window.DAYBOOK_DATA;
  const DAY = 86400000;
  const TODAY = new Date(2026, 10, 17);          // the demo's "today": Tue, Nov 17 2026
  const TODAY_ISO = '2026-11-17';
  const QUARTER = { name: 'Q4 2026', start: new Date(2026, 9, 1), end: new Date(2026, 11, 31) };
  const STALL_DAYS = 30; // a deal sitting in one stage longer than this gets a "Stalled" flag

  const STAGES = DATA.stages;                    // lead → won, in board order
  const LOST = { id: 'lost', name: 'Lost', probability: 0 };
  const OPEN_STAGE_IDS = STAGES.filter((s) => s.id !== 'won').map((s) => s.id);

  const ACTIVITY_TYPES = [
    { id: 'note', label: 'Note', icon: 'note', verb: 'Save note', placeholder: 'What should the team know?' },
    { id: 'call', label: 'Call', icon: 'phone', verb: 'Log call', placeholder: 'Who did you speak to, and what did they decide?' },
    { id: 'email', label: 'Email', icon: 'mail', verb: 'Log email', placeholder: 'What did you send, or what came back?' },
    { id: 'meeting', label: 'Meeting', icon: 'users', verb: 'Log meeting', placeholder: 'Who was there, and what changed?' }
  ];

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const state = {
    team: DATA.team,
    contacts: clone(DATA.contacts),
    deals: clone(DATA.deals),
    activities: clone(DATA.activities),
    contactsView: { query: '', owner: 'all', show: 'all', sort: 'name', dir: 'asc' },
    pipelineView: { owner: 'all' },
    composerType: 'note',
    seq: 1000
  };
  const ME = state.team.find((t) => t.me).id;

  const root = document.documentElement;
  const main = document.getElementById('main');
  const menuEl = document.getElementById('move-menu');
  const modalEl = document.getElementById('modal');
  const toastRegion = document.getElementById('toasts');
  const announcer = document.getElementById('announcer');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  /* ---------------------------------------------------------------- helpers */

  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));

  const moneyFull = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const moneyShort = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumSignificantDigits: 3 });
  const money = (n) => moneyFull.format(n);
  const moneyCompact = (n) => moneyShort.format(n);
  const pct = (ratio) => `${Math.round(ratio * 100)}%`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : (many || `${one}s`)}`;
  const sumValue = (deals) => deals.reduce((total, d) => total + d.value, 0);

  function parseDay(iso) {
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function parseDateTime(iso) {
    const date = parseDay(iso);
    const time = iso.split('T')[1] || '00:00';
    const [h, min] = time.split(':').map(Number);
    date.setHours(h, min);
    return date;
  }
  const toISO = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const isoPlusDays = (n) => toISO(new Date(TODAY.getTime() + n * DAY));
  const daysUntil = (iso) => Math.round((parseDay(iso) - TODAY) / DAY);
  const daysSince = (iso) => -daysUntil(iso);
  const inQuarter = (iso) => !!iso && parseDay(iso) >= QUARTER.start && parseDay(iso) <= QUARTER.end;

  const fmtShort = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const fmtWeekday = (date) => date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const fmtLong = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const fmtTime = (date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  function fmtWhen(date) {
    const days = Math.round((TODAY - new Date(date.getFullYear(), date.getMonth(), date.getDate())) / DAY);
    const day = days === 0 ? 'Today' : days === 1 ? 'Yesterday' : (date.getFullYear() === TODAY.getFullYear() ? fmtWeekday(date) : fmtLong(date));
    return `${day}, ${fmtTime(date)}`;
  }
  function relativeDay(iso) {
    if (!iso) return null;
    const n = daysSince(iso);
    if (n <= 0) return 'Today';
    if (n === 1) return 'Yesterday';
    if (n < 14) return `${n} days ago`;
    if (n < 45) return `${Math.round(n / 7)} weeks ago`;
    return parseDay(iso).getFullYear() === TODAY.getFullYear() ? fmtShort(parseDay(iso)) : fmtLong(parseDay(iso));
  }

  function nowISO() {
    const now = new Date();
    return `${TODAY_ISO}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }
  const nextId = (prefix) => `${prefix}${++state.seq}`;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /** Read a duration token (e.g. "--duration-250") so JS motion matches the CSS tokens. */
  function token(name) {
    return getComputedStyle(root).getPropertyValue(name).trim();
  }
  function tokenMs(name) {
    const v = token(name);
    return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000 || 0;
  }

  const icon = (name, size) =>
    `<svg class="ui-icon${size ? ` ui-icon--${size}` : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;

  function initials(name) {
    const parts = name.trim().split(/\s+/);
    const first = parts[0] ? parts[0][0] : '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
  }
  const monogram = (name, size) =>
    `<span class="ui-monogram${size ? ` ui-monogram--${size}` : ''}" aria-hidden="true">${esc(initials(name))}</span>`;
  const firstName = (name) => name.trim().split(/\s+/)[0];

  // A span, so it is valid inside both block and inline containers.
  const status = (tone, iconName, text) =>
    `<span class="ui-status${tone ? ` ui-status--${tone}` : ''}">${icon(iconName, 'sm')}<span>${esc(text)}</span></span>`;

  function announce(message) {
    announcer.textContent = '';
    window.setTimeout(() => { announcer.textContent = message; }, 50);
  }

  /* ---------------------------------------------------------------- lookups */

  const teamById = (id) => state.team.find((t) => t.id === id);
  const contactById = (id) => state.contacts.find((c) => c.id === id);
  const dealById = (id) => state.deals.find((d) => d.id === id);
  const stageById = (id) => STAGES.find((s) => s.id === id) || LOST;
  const typeById = (id) => ACTIVITY_TYPES.find((t) => t.id === id) || ACTIVITY_TYPES[0];
  const isOpenDeal = (deal) => OPEN_STAGE_IDS.includes(deal.stage);
  const ownerLabel = (id) => { const t = teamById(id); return t.me ? `${t.name} (you)` : t.name; };

  function contactInfo(contact) {
    const deals = state.deals.filter((d) => d.contactId === contact.id);
    const open = deals.filter(isOpenDeal);
    const overdue = !!contact.nextStep && daysUntil(contact.nextStep.due) < 0;
    const missing = !contact.nextStep && open.length > 0;
    return { deals, open, openValue: sumValue(open), overdue, missing, needsFollowUp: overdue || missing };
  }

  function nextStepStatus(step) {
    const n = daysUntil(step.due);
    const due = fmtWeekday(parseDay(step.due));
    if (n < 0) return { tone: 'danger', icon: 'alert', short: `Overdue ${plural(-n, 'day')}`, long: `Overdue by ${plural(-n, 'day')}, was due ${due}` };
    if (n === 0) return { tone: 'strong', icon: 'clock', short: 'Due today', long: 'Due today' };
    if (n === 1) return { tone: '', icon: 'calendar', short: 'Due tomorrow', long: `Due tomorrow, ${due}` };
    return { tone: '', icon: 'calendar', short: `Due ${due}`, long: `Due ${due}` };
  }

  function dealFlags(deal) {
    if (!isOpenDeal(deal)) return [];
    const flags = [];
    if (daysUntil(deal.closeDate) < 0) {
      flags.push({ tone: 'danger', icon: 'alert', text: `Close date passed (${fmtShort(parseDay(deal.closeDate))})` });
    }
    const age = daysSince(deal.stageSince);
    if (age > STALL_DAYS) {
      flags.push({ tone: 'warning', icon: 'clock', text: `Stalled ${age} days in ${stageById(deal.stage).name}` });
    }
    return flags;
  }

  function metrics(owner) {
    const mine = state.deals.filter((d) => owner === 'all' || d.owner === owner);
    const open = mine.filter(isOpenDeal);
    const closing = open.filter((d) => { const n = daysUntil(d.closeDate); return n >= 0 && n <= 30; });
    const won = mine.filter((d) => d.stage === 'won' && inQuarter(d.closedOn));
    const lost = mine.filter((d) => d.stage === 'lost' && inQuarter(d.closedOn));
    const quota = owner === 'all' ? state.team.reduce((t, m) => t + m.quota, 0) : teamById(owner).quota;
    const totalDays = Math.round((QUARTER.end - QUARTER.start) / DAY) + 1;
    const elapsed = Math.round((TODAY - QUARTER.start) / DAY);
    return {
      open,
      openValue: sumValue(open),
      weighted: open.reduce((t, d) => t + d.value * stageById(d.stage).probability, 0),
      closing,
      closingValue: sumValue(closing),
      pastDue: open.filter((d) => daysUntil(d.closeDate) < 0),
      won,
      wonValue: sumValue(won),
      lost,
      lostValue: sumValue(lost),
      quota,
      pace: elapsed / totalDays,
      daysLeft: Math.round((QUARTER.end - TODAY) / DAY)
    };
  }

  /* ---------------------------------------------------------------- shared controls */

  function ownerSelect(id, value) {
    return `
      <div class="ui-field ui-field--inline">
        <label class="ui-field__label" for="${id}">Owner</label>
        <select class="ui-select ui-select--inline" id="${id}" data-control="${id}">
          <option value="all"${value === 'all' ? ' selected' : ''}>Everyone</option>
          ${state.team.map((t) => `<option value="${t.id}"${value === t.id ? ' selected' : ''}>${esc(ownerLabel(t.id))}</option>`).join('')}
        </select>
      </div>`;
  }

  function segOption(name, value, label, current, opts = {}) {
    const id = `${name}-${value}`;
    return `
      <span class="ui-segmented__option">
        <input class="ui-segmented__input" type="radio" name="${name}" id="${id}" value="${value}"${current === value ? ' checked' : ''} data-control="${name}">
        <label class="ui-segmented__label" for="${id}">${opts.icon ? icon(opts.icon) : ''}${esc(label)}${opts.count != null ? `<span class="ui-segmented__count" id="${id}-count">${opts.count}</span>` : ''}</label>
      </span>`;
  }

  function inputField({ id, label, type = 'text', value = '', optional = false, placeholder = '', attrs = '' }) {
    return `
      <div class="ui-field">
        <label class="ui-field__label" for="${id}">${esc(label)}${optional ? '<span class="ui-field__optional">Optional</span>' : ''}</label>
        <input class="ui-input" id="${id}" name="${id}" type="${type}" value="${esc(value)}"${placeholder ? ` placeholder="${esc(placeholder)}"` : ''}${optional ? '' : ' aria-required="true"'} aria-describedby="${id}-error" ${attrs}>
        <p class="ui-field__error" id="${id}-error" hidden></p>
      </div>`;
  }

  function setFieldError(input, message) {
    const error = document.getElementById(`${input.id}-error`);
    if (message) {
      input.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      if (error) { error.innerHTML = `${icon('alert')}<span>${esc(message)}</span>`; error.hidden = false; }
    } else {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      if (error) { error.hidden = true; error.textContent = ''; }
    }
  }

  /** Apply a { inputId: message|null } map; returns the first invalid input. */
  function applyErrors(errors) {
    let first = null;
    Object.keys(errors).forEach((id) => {
      const input = document.getElementById(id);
      if (!input) return;
      setFieldError(input, errors[id]);
      if (errors[id] && !first) first = input;
    });
    return first;
  }

  /** Lock a submit button while "saving", preserving its width. */
  async function withLoading(button, label, work) {
    const original = button.innerHTML;
    button.style.minWidth = `${button.offsetWidth}px`;
    button.disabled = true;
    button.classList.add('is-loading');
    button.setAttribute('aria-busy', 'true');
    button.innerHTML = `<span class="ui-spinner" aria-hidden="true"></span><span>${esc(label)}</span>`;
    await wait(550);
    try {
      work();
    } finally {
      if (button.isConnected) {
        button.innerHTML = original;
        button.disabled = false;
        button.classList.remove('is-loading');
        button.removeAttribute('aria-busy');
        button.style.minWidth = '';
      }
    }
  }

  /* ---------------------------------------------------------------- pipeline page */

  function renderPipelinePage() {
    const m = metrics(state.pipelineView.owner);
    return `
      <header class="page-header">
        <div class="page-header__heading">
          <h1 class="page-header__title" tabindex="-1">Pipeline</h1>
          <p class="page-header__meta">${QUARTER.name}, ${plural(m.daysLeft, 'day')} left in the quarter</p>
        </div>
        <div class="page-header__actions">
          ${ownerSelect('pipeline-owner', state.pipelineView.owner)}
          <button class="ui-button ui-button--primary" type="button" data-action="open-add-deal">${icon('plus')}Add deal</button>
        </div>
      </header>
      <section class="pipeline-summary" id="pipeline-summary" aria-label="Pipeline totals">${renderSummary(m)}</section>
      <div class="pipeline-board" id="pipeline-board">${renderBoard()}</div>
      <div id="pipeline-lost">${renderLost(m)}</div>`;
  }

  function renderSummary(m) {
    const ratio = m.quota ? m.wonValue / m.quota : 0;
    let tone = 'strong';
    let iconName = 'trend';
    let caption = `On pace: ${pct(ratio)} of quota won`;
    let meterMod = '';
    if (ratio >= 1) {
      tone = 'success'; iconName = 'check-circle'; caption = `Quota reached: ${pct(ratio)} of target`;
    } else if (ratio < m.pace) {
      tone = 'warning'; iconName = 'alert'; meterMod = ' quota-meter--behind';
      caption = `Behind pace by ${moneyCompact(m.pace * m.quota - m.wonValue)}`;
    }
    const pastDue = `<p class="pipeline-summary__note">${plural(m.closing.length, 'deal')} due to close</p>${
      m.pastDue.length ? status('danger', 'alert', `${plural(m.pastDue.length, 'deal')} already past close date`) : ''}`;

    return `
      <div class="pipeline-summary__cell pipeline-summary__cell--hero">
        <p class="pipeline-summary__label">Open pipeline</p>
        <p class="pipeline-summary__hero">${moneyCompact(m.openValue)}</p>
        <p class="pipeline-summary__note">${plural(m.open.length, 'open deal')}, ${money(m.openValue)} in total</p>
      </div>
      <div class="pipeline-summary__cell">
        <p class="pipeline-summary__label">Weighted forecast</p>
        <p class="pipeline-summary__figure">${moneyCompact(m.weighted)}</p>
        <p class="pipeline-summary__note">Each deal × its stage win rate</p>
      </div>
      <div class="pipeline-summary__cell">
        <p class="pipeline-summary__label">Closing in 30 days</p>
        <p class="pipeline-summary__figure">${moneyCompact(m.closingValue)}</p>
        ${pastDue}
      </div>
      <div class="pipeline-summary__cell">
        <p class="pipeline-summary__label">Won this quarter</p>
        <p class="pipeline-summary__figure">${moneyCompact(m.wonValue)} <span class="pipeline-summary__of">of ${moneyCompact(m.quota)} quota</span></p>
        <div class="quota-meter${meterMod}">
          <div class="quota-meter__bar" role="meter" aria-label="Won this quarter against quota"
               aria-valuemin="0" aria-valuemax="${m.quota}" aria-valuenow="${Math.min(m.wonValue, m.quota)}"
               aria-valuetext="${money(m.wonValue)} of ${money(m.quota)}, ${pct(ratio)}. ${pct(m.pace)} of the quarter has passed.">
            <span class="quota-meter__track"><span class="quota-meter__fill" style="--fill: ${Math.min(ratio, 1).toFixed(4)}"></span></span>
            <span class="quota-meter__pace" style="--pace: ${m.pace.toFixed(4)}"></span>
            <span class="quota-meter__pace-label" style="--pace: ${m.pace.toFixed(4)}" aria-hidden="true">Today</span>
          </div>
          <div class="quota-meter__caption">${status(tone, iconName, caption)}</div>
        </div>
      </div>`;
  }

  function boardDeals(stageId) {
    const owner = state.pipelineView.owner;
    return state.deals
      .filter((d) => d.stage === stageId && (owner === 'all' || d.owner === owner) && (stageId !== 'won' || inQuarter(d.closedOn)))
      .sort((a, b) => (stageId === 'won'
        ? b.closedOn.localeCompare(a.closedOn)
        : a.closeDate.localeCompare(b.closeDate)));
  }

  function renderBoard() {
    const owner = state.pipelineView.owner;
    return STAGES.map((stage) => {
      const deals = boardDeals(stage.id);
      const total = sumValue(deals);
      const isWon = stage.id === 'won';
      const who = owner === 'all' ? 'No deals' : `${firstName(teamById(owner).name)} has no deals`;
      return `
        <section class="pipeline-board__column${isWon ? ' pipeline-board__column--won' : ''}" data-stage="${stage.id}" aria-labelledby="stage-${stage.id}">
          <header class="pipeline-board__header">
            <div class="pipeline-board__heading">
              <h2 class="pipeline-board__stage" id="stage-${stage.id}">${isWon ? icon('check-circle', 'sm') : ''}${isWon ? 'Won in Q4' : esc(stage.name)}</h2>
              <span class="pipeline-board__count">${deals.length}<span class="ui-visually-hidden"> ${deals.length === 1 ? 'deal' : 'deals'}</span></span>
            </div>
            <p class="pipeline-board__total">${money(total)}</p>
            <p class="pipeline-board__weighted">${isWon ? 'Counts toward quota' : `${pct(stage.probability)} win rate, ${moneyCompact(total * stage.probability)} weighted`}</p>
          </header>
          ${deals.length
            ? `<ul class="pipeline-board__list">${deals.map(renderDealCard).join('')}</ul>`
            : `<p class="pipeline-board__empty">${who} in ${esc(isWon ? 'Won' : stage.name)}. Drag a card here, or use a card’s move button.</p>`}
        </section>`;
    }).join('');
  }

  function renderDealCard(deal) {
    const contact = contactById(deal.contactId);
    const owner = teamById(deal.owner);
    const isWon = deal.stage === 'won';
    const flags = dealFlags(deal);
    const closing = isWon
      ? `<span class="deal-card__close">${status('success', 'check', `Won ${fmtShort(parseDay(deal.closedOn))}`)}</span>`
      : `<span class="deal-card__close">Closes ${fmtShort(parseDay(deal.closeDate))}</span>`;
    return `
      <li>
        <article class="deal-card${isWon ? ' deal-card--won' : ''}" draggable="true" data-deal-id="${deal.id}" aria-labelledby="deal-${deal.id}-name">
          <div class="deal-card__top">
            <a class="deal-card__name" id="deal-${deal.id}-name" href="#/contacts/${encodeURIComponent(contact.id)}" draggable="false">${esc(deal.name)}</a>
            <button class="deal-card__move" type="button" data-action="open-move-menu" data-deal-id="${deal.id}"
                    aria-haspopup="menu" aria-expanded="false" aria-label="Move ${esc(deal.name)} to another stage">${icon('move')}</button>
          </div>
          <p class="deal-card__company">${esc(contact.company)} · ${esc(contact.name)}</p>
          <p class="deal-card__value">${money(deal.value)}</p>
          ${flags.length ? `<div class="deal-card__flags">${flags.map((f) => status(f.tone, f.icon, f.text)).join('')}</div>` : ''}
          <div class="deal-card__footer">
            ${monogram(owner.name, 'xs')}<span>${esc(firstName(owner.name))}<span class="ui-visually-hidden"> owns this deal</span></span>
            ${closing}
          </div>
        </article>
      </li>`;
  }

  function renderLost(m) {
    if (!m.lost.length) return '';
    const list = m.lost.map((d) => {
      const c = contactById(d.contactId);
      return `<a class="pipeline-lost__link" href="#/contacts/${encodeURIComponent(c.id)}">${esc(d.name)}</a> at ${esc(c.company)}${d.lostReason ? ` (${esc(d.lostReason)})` : ''}`;
    }).join('; ');
    return `<p class="pipeline-lost">${icon('x-circle', 'sm')}<span>${plural(m.lost.length, 'deal')} lost this quarter, ${money(m.lostValue)}: ${list}.</span></p>`;
  }

  function refreshPipeline() {
    const board = document.getElementById('pipeline-board');
    if (!board) { updateNavCounts(); return; }
    const m = metrics(state.pipelineView.owner);
    const scroll = board.scrollLeft;
    document.getElementById('pipeline-summary').innerHTML = renderSummary(m);
    board.innerHTML = renderBoard();
    board.scrollLeft = scroll;
    document.getElementById('pipeline-lost').innerHTML = renderLost(m);
    updateNavCounts();
  }

  const cardEl = (id) => document.querySelector(`.deal-card[data-deal-id="${CSS.escape(id)}"]`);

  /* ---- moving deals */

  function applyStage(deal, stageId) {
    deal.stage = stageId;
    deal.stageSince = TODAY_ISO;
    if (stageId === 'won' || stageId === 'lost') deal.closedOn = TODAY_ISO;
    else delete deal.closedOn;
  }

  /** FLIP: the card glides from where it was to its new column (pointer moves only). */
  function flip(el, first) {
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const last = el.getBoundingClientRect();
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    el.classList.add('is-moving');
    const animation = el.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
      { duration: tokenMs('--duration-250'), easing: token('--ease-in-out') }
    );
    const done = () => el.classList.remove('is-moving');
    animation.finished.then(done, done);
  }

  function moveDeal(id, stageId, { keyboard = false, animate = true } = {}) {
    const deal = dealById(id);
    if (!deal || deal.stage === stageId) return;
    const before = { stage: deal.stage, stageSince: deal.stageSince, closedOn: deal.closedOn };
    const oldCard = cardEl(id);
    const oldColumn = oldCard && oldCard.closest('.pipeline-board__column');
    const first = animate && !keyboard && !reducedMotion.matches && oldCard ? oldCard.getBoundingClientRect() : null;

    applyStage(deal, stageId);
    refreshPipeline();

    const card = cardEl(id);
    if (card && first) flip(card, first);
    if (card && !keyboard) card.querySelector('.deal-card__move').focus({ preventScroll: true }); // focus follows the deal
    if (keyboard) {
      if (card) {
        card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        card.querySelector('.deal-card__move').focus({ preventScroll: true });
      } else {
        const stage = oldColumn && document.querySelector(`.pipeline-board__column[data-stage="${oldColumn.dataset.stage}"] .deal-card__move`);
        (stage || document.querySelector('[data-action="open-add-deal"]')).focus();
      }
    }

    let message = `Moved “${deal.name}” to ${stageById(stageId).name}.`;
    if (stageId === 'won') message = `Marked “${deal.name}” as won. ${money(deal.value)} added to Q4.`;
    if (stageId === 'lost') message = `Marked “${deal.name}” as lost.`;

    showToast(message, {
      actionLabel: 'Undo',
      onAction: () => {
        deal.stage = before.stage;
        deal.stageSince = before.stageSince;
        if (before.closedOn) deal.closedOn = before.closedOn; else delete deal.closedOn;
        refreshPipeline();
        const restored = cardEl(id);
        if (restored) {
          restored.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          restored.querySelector('.deal-card__move').focus({ preventScroll: true });
        }
        announce(`“${deal.name}” is back in ${stageById(before.stage).name}.`);
      }
    });
  }

  /* ---- move menu */

  const menu = { trigger: null, dealId: null };

  function openMoveMenu(trigger, keyboard) {
    const deal = dealById(trigger.dataset.dealId);
    if (!deal) return;
    closeMenu(false);
    menu.trigger = trigger;
    menu.dealId = deal.id;

    const targets = STAGES.filter((s) => s.id !== deal.stage);
    menuEl.innerHTML = `
      <p class="ui-menu__heading" role="presentation">Move from ${esc(stageById(deal.stage).name)} to</p>
      ${targets.map((s) => `<button class="ui-menu__item" type="button" role="menuitem" tabindex="-1" data-action="move-deal" data-stage="${s.id}">${esc(s.name)}<span class="ui-menu__meta">${pct(s.probability)}</span></button>`).join('')}
      <div class="ui-menu__divider" role="separator"></div>
      <button class="ui-menu__item ui-menu__item--danger" type="button" role="menuitem" tabindex="-1" data-action="move-deal" data-stage="lost">${icon('x-circle')}Mark as lost</button>`;
    menuEl.setAttribute('aria-label', `Move ${deal.name}`);

    // Measure, then place under the trigger (or above it when there is no room).
    menuEl.classList.remove('is-open');
    menuEl.classList.toggle('is-instant', keyboard || reducedMotion.matches);
    menuEl.style.visibility = 'hidden';
    menuEl.hidden = false;
    const r = trigger.getBoundingClientRect();
    const h = menuEl.offsetHeight;
    const w = menuEl.offsetWidth;
    const below = r.bottom + 4 + h <= window.innerHeight - 8;
    const top = below ? r.bottom + 4 : Math.max(8, r.top - 4 - h);
    const left = Math.min(Math.max(8, r.right - w), window.innerWidth - w - 8);
    menuEl.style.top = `${top}px`;
    menuEl.style.left = `${left}px`;
    menuEl.style.transformOrigin = `${below ? 'top' : 'bottom'} right`;
    menuEl.style.visibility = '';
    void menuEl.offsetWidth; // commit the closed state so the open state transitions
    menuEl.classList.add('is-open');

    trigger.setAttribute('aria-expanded', 'true');
    trigger.classList.add('is-active');
    const firstItem = menuEl.querySelector('.ui-menu__item');
    if (keyboard) firstItem.focus({ preventScroll: true });
    else menuEl.focus({ preventScroll: true });
  }

  function closeMenu(returnFocus) {
    if (menuEl.hidden) return;
    menuEl.hidden = true;
    menuEl.classList.remove('is-open');
    if (menu.trigger) {
      menu.trigger.setAttribute('aria-expanded', 'false');
      menu.trigger.classList.remove('is-active');
      if (returnFocus && menu.trigger.isConnected) menu.trigger.focus({ preventScroll: true });
    }
    menu.trigger = null;
    menu.dealId = null;
  }

  function onMenuKeydown(e) {
    const items = Array.from(menuEl.querySelectorAll('.ui-menu__item'));
    const index = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(index + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[index <= 0 ? items.length - 1 : index - 1].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
    else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeMenu(true); }
  }

  /* ---- drag and drop (pointer); the move menu is the keyboard and touch path */

  let dragId = null;

  function clearDropTargets() {
    document.querySelectorAll('.pipeline-board__column.is-drop-target').forEach((col) => col.classList.remove('is-drop-target'));
  }

  main.addEventListener('dragstart', (e) => {
    const card = e.target instanceof Element && e.target.closest('.deal-card');
    if (!card) return;
    closeMenu(false);
    dragId = card.dataset.dealId;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', dragId);
    requestAnimationFrame(() => card.classList.add('is-dragging'));
  });
  main.addEventListener('dragend', (e) => {
    const card = e.target instanceof Element && e.target.closest('.deal-card');
    if (card) card.classList.remove('is-dragging');
    clearDropTargets();
    dragId = null;
  });
  main.addEventListener('dragover', (e) => {
    if (!dragId || !(e.target instanceof Element)) return;
    const col = e.target.closest('.pipeline-board__column');
    const deal = dealById(dragId);
    if (!col || !deal || col.dataset.stage === deal.stage) { clearDropTargets(); return; }
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!col.classList.contains('is-drop-target')) { clearDropTargets(); col.classList.add('is-drop-target'); }
  });
  main.addEventListener('dragleave', (e) => {
    if (!(e.target instanceof Element)) return;
    const col = e.target.closest('.pipeline-board__column');
    if (col && !col.contains(e.relatedTarget)) col.classList.remove('is-drop-target');
  });
  main.addEventListener('drop', (e) => {
    if (!dragId || !(e.target instanceof Element)) return;
    const col = e.target.closest('.pipeline-board__column');
    if (!col) return;
    e.preventDefault();
    const id = dragId;
    dragId = null;
    clearDropTargets();
    moveDeal(id, col.dataset.stage, { animate: false });
  });

  /* ---- add deal */

  function openAddDeal(trigger) {
    const contacts = state.contacts.slice().sort((a, b) => a.company.localeCompare(b.company) || a.name.localeCompare(b.name));
    openModal(`
      <form class="ui-modal__form" data-form="add-deal" novalidate>
        <header class="ui-modal__header">
          <h2 class="ui-modal__title" id="modal-title">Add a deal</h2>
          <button class="ui-modal__close" type="button" data-action="close-modal" aria-label="Close without adding a deal">${icon('x')}</button>
        </header>
        <div class="ui-modal__body">
          ${inputField({ id: 'deal-name', label: 'Deal name', placeholder: 'e.g. Patio furniture, 30 seats', attrs: 'autocomplete="off"' })}
          <div class="ui-field">
            <label class="ui-field__label" for="deal-contact">Contact</label>
            <select class="ui-select" id="deal-contact" aria-required="true" aria-describedby="deal-contact-error">
              <option value="">Choose who the deal is with…</option>
              ${contacts.map((c) => `<option value="${esc(c.id)}">${esc(c.company)}: ${esc(c.name)}</option>`).join('')}
            </select>
            <p class="ui-field__error" id="deal-contact-error" hidden></p>
          </div>
          <div class="ui-modal__row">
            <div class="ui-field">
              <label class="ui-field__label" for="deal-value">Value</label>
              <div class="ui-money">
                <span class="ui-money__prefix" aria-hidden="true">$</span>
                <input class="ui-money__input" id="deal-value" type="text" inputmode="numeric" autocomplete="off" placeholder="24,500" aria-required="true" aria-describedby="deal-value-error">
              </div>
              <p class="ui-field__error" id="deal-value-error" hidden></p>
            </div>
            <div class="ui-field">
              <label class="ui-field__label" for="deal-stage">Stage</label>
              <select class="ui-select" id="deal-stage">
                ${STAGES.filter((s) => s.id !== 'won').map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="ui-modal__row">
            ${inputField({ id: 'deal-close', label: 'Expected close', type: 'date', value: isoPlusDays(45), attrs: `min="${TODAY_ISO}"` })}
            <div class="ui-field">
              <label class="ui-field__label" for="deal-owner">Owner</label>
              <select class="ui-select" id="deal-owner">
                ${state.team.map((t) => `<option value="${t.id}"${t.id === ME ? ' selected' : ''}>${esc(ownerLabel(t.id))}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
        <footer class="ui-modal__footer">
          <button class="ui-button ui-button--quiet" type="button" data-action="close-modal">Cancel</button>
          <button class="ui-button ui-button--primary" type="submit">Add deal</button>
        </footer>
      </form>`, trigger);
  }

  function validateDeal() {
    const name = document.getElementById('deal-name').value.trim();
    const contactId = document.getElementById('deal-contact').value;
    const rawValue = document.getElementById('deal-value').value.trim();
    const value = Number(rawValue.replace(/[$,\s]/g, ''));
    const close = document.getElementById('deal-close').value;
    return {
      data: { name, contactId, value: Math.round(value), close },
      errors: {
        'deal-name': name ? null : 'Name the deal, for example “Patio furniture, 30 seats”.',
        'deal-contact': contactId ? null : 'Choose who the deal is with.',
        'deal-value': !rawValue ? 'Enter the deal value in dollars.'
          : (!Number.isFinite(value) || value <= 0) ? 'Use a number above zero, like 24,500.' : null,
        'deal-close': !close ? 'Pick an expected close date.'
          : close < TODAY_ISO ? 'Expected close can’t be before today.' : null
      }
    };
  }

  async function submitAddDeal(form) {
    form.dataset.submitted = 'true';
    const { data, errors } = validateDeal();
    const firstInvalid = applyErrors(errors);
    if (firstInvalid) { firstInvalid.focus(); return; }

    const stageId = document.getElementById('deal-stage').value;
    const owner = document.getElementById('deal-owner').value;
    await withLoading(form.querySelector('[type="submit"]'), 'Adding…', () => {
      const deal = { id: nextId('d'), name: data.name, contactId: data.contactId, value: data.value, stage: stageId, owner, closeDate: data.close, stageSince: TODAY_ISO };
      state.deals.push(deal);
      closeModal();
      if (state.pipelineView.owner !== 'all' && state.pipelineView.owner !== owner) {
        state.pipelineView.owner = 'all';
        const select = document.getElementById('pipeline-owner');
        if (select) select.value = 'all';
      }
      refreshPipeline();
      const card = cardEl(deal.id);
      if (card) {
        card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        markNew(card);
      }
      showToast(`Added “${deal.name}” to ${stageById(stageId).name}.`);
    });
  }

  /* ---------------------------------------------------------------- contacts page */

  function contactRows({ ignoreShow = false } = {}) {
    const v = state.contactsView;
    const q = v.query.trim().toLowerCase();
    let rows = state.contacts.map((c) => ({ c, info: contactInfo(c) }));
    if (v.owner !== 'all') rows = rows.filter((r) => r.c.owner === v.owner);
    if (q) rows = rows.filter((r) => [r.c.name, r.c.company, r.c.email, r.c.title].some((s) => (s || '').toLowerCase().includes(q)));
    if (!ignoreShow && v.show === 'follow-up') rows = rows.filter((r) => r.info.needsFollowUp);
    if (!ignoreShow && v.show === 'open') rows = rows.filter((r) => r.info.open.length > 0);
    return rows;
  }

  function sortRows(rows) {
    const { sort, dir } = state.contactsView;
    const sign = dir === 'asc' ? 1 : -1;
    const nullLast = (a, b, cmp) => (a == null && b == null ? 0 : a == null ? 1 : b == null ? -1 : cmp(a, b) * sign);
    return rows.slice().sort((a, b) => {
      switch (sort) {
        case 'company': return a.c.company.localeCompare(b.c.company) * sign || a.c.name.localeCompare(b.c.name);
        case 'value': return (a.info.openValue - b.info.openValue) * sign || a.c.name.localeCompare(b.c.name);
        case 'last': return nullLast(a.c.lastContact, b.c.lastContact, (x, y) => x.localeCompare(y));
        case 'next': return nullLast(a.c.nextStep && a.c.nextStep.due, b.c.nextStep && b.c.nextStep.due, (x, y) => x.localeCompare(y));
        default: return a.c.name.localeCompare(b.c.name) * sign;
      }
    });
  }

  function showCounts() {
    const base = contactRows({ ignoreShow: true });
    return {
      all: base.length,
      followUp: base.filter((r) => r.info.needsFollowUp).length,
      open: base.filter((r) => r.info.open.length > 0).length
    };
  }

  function renderContactsPage() {
    const v = state.contactsView;
    const companies = new Set(state.contacts.map((c) => c.company)).size;
    const counts = showCounts();
    return `
      <header class="page-header">
        <div class="page-header__heading">
          <h1 class="page-header__title" tabindex="-1">Contacts</h1>
          <p class="page-header__meta" id="contacts-meta">${plural(state.contacts.length, 'person', 'people')} at ${plural(companies, 'company', 'companies')}</p>
        </div>
        <div class="page-header__actions">
          <button class="ui-button ui-button--primary" type="button" data-action="open-add-contact">${icon('plus')}Add contact</button>
        </div>
      </header>
      <form class="contact-filters" role="search" aria-label="Filter contacts" data-form="contact-filters">
        <div class="ui-search">
          <label class="ui-visually-hidden" for="contact-search">Search contacts</label>
          <span class="ui-search__icon">${icon('search')}</span>
          <input class="ui-search__input" id="contact-search" type="search" placeholder="Search name, company or email"
                 value="${esc(v.query)}" autocomplete="off" spellcheck="false" data-control="contact-search">
        </div>
        ${ownerSelect('contacts-owner', v.owner)}
        <fieldset class="ui-segmented">
          <legend class="ui-visually-hidden">Show</legend>
          ${segOption('show', 'all', 'All', v.show, { count: counts.all })}
          ${segOption('show', 'follow-up', 'Needs follow-up', v.show, { count: counts.followUp })}
          ${segOption('show', 'open', 'Open deals', v.show, { count: counts.open })}
        </fieldset>
      </form>
      <div id="contact-results">${renderContactResults()}</div>`;
  }

  function sortHeader(key, label, opts = {}) {
    const v = state.contactsView;
    const sorted = v.sort === key;
    const classes = ['contact-table__head'];
    if (opts.num) classes.push('contact-table__head--num');
    if (opts.hide) classes.push(`contact-table__head--hide-${opts.hide}`);
    const ariaSort = sorted ? ` aria-sort="${v.dir === 'asc' ? 'ascending' : 'descending'}"` : '';
    return `
      <th class="${classes.join(' ')}" scope="col"${ariaSort}>
        <button class="contact-table__sort${sorted ? ' is-sorted' : ''}" type="button" data-action="sort-contacts" data-sort="${key}">
          ${esc(label)}<span class="contact-table__sort-icon${sorted && v.dir === 'asc' ? ' contact-table__sort-icon--asc' : ''}">${icon('arrow-down', 'sm')}</span>
        </button>
      </th>`;
  }

  function renderNextCell(c, info) {
    if (c.nextStep) {
      const s = nextStepStatus(c.nextStep);
      return `<div class="contact-table__next"><span class="contact-table__next-text" title="${esc(c.nextStep.text)}">${esc(c.nextStep.text)}</span>${status(s.tone, s.icon, s.short)}</div>`;
    }
    if (info.missing) {
      return `<div class="contact-table__next">${status('warning', 'alert', `No next step on ${plural(info.open.length, 'open deal')}`)}</div>`;
    }
    return '<span class="contact-table__muted">None</span>';
  }

  function renderContactRow({ c, info }) {
    const owner = teamById(c.owner);
    const last = relativeDay(c.lastContact);
    return `
      <tr class="contact-table__row" data-contact-id="${esc(c.id)}">
        <td class="contact-table__cell">
          <div class="contact-table__person">
            ${monogram(c.name)}
            <div class="contact-table__identity">
              <a class="contact-table__name" href="#/contacts/${encodeURIComponent(c.id)}">${esc(c.name)}</a>
              <span class="contact-table__title">${esc(c.title || 'No title')}<span class="contact-table__company-inline">, ${esc(c.company)}</span></span>
            </div>
          </div>
        </td>
        <td class="contact-table__cell contact-table__cell--hide-sm">${esc(c.company)}</td>
        <td class="contact-table__cell contact-table__cell--hide-md"><span class="contact-table__owner">${monogram(owner.name, 'xs')}${esc(firstName(owner.name))}</span></td>
        <td class="contact-table__cell contact-table__cell--num contact-table__cell--hide-sm">
          ${info.open.length
            ? `<span class="contact-table__value">${money(info.openValue)}</span><span class="contact-table__sub">${plural(info.open.length, 'deal')}</span>`
            : '<span class="contact-table__muted">None</span>'}
        </td>
        <td class="contact-table__cell contact-table__cell--hide-md">${last ? esc(last) : '<span class="contact-table__muted">Not yet</span>'}</td>
        <td class="contact-table__cell">${renderNextCell(c, info)}</td>
      </tr>`;
  }

  function renderContactResults() {
    const v = state.contactsView;
    const rows = sortRows(contactRows());
    if (!rows.length) return renderContactsEmpty();
    const total = rows.reduce((t, r) => t + r.info.openValue, 0);
    const sortLabels = { name: 'name', company: 'company', value: 'open deal value', last: 'last contact', next: 'next step due date' };
    return `
      <table class="contact-table">
        <caption class="ui-visually-hidden">${plural(rows.length, 'contact')}, sorted by ${sortLabels[v.sort]}, ${v.dir === 'asc' ? 'ascending' : 'descending'}</caption>
        <thead>
          <tr>
            ${sortHeader('name', 'Name')}
            ${sortHeader('company', 'Company', { hide: 'sm' })}
            <th class="contact-table__head contact-table__head--hide-md" scope="col">Owner</th>
            ${sortHeader('value', 'Open deals', { num: true, hide: 'sm' })}
            ${sortHeader('last', 'Last contact', { hide: 'md' })}
            ${sortHeader('next', 'Next step')}
          </tr>
        </thead>
        <tbody>${rows.map(renderContactRow).join('')}</tbody>
      </table>
      <div class="contact-total">
        <span class="contact-total__label">Open deal value, ${plural(rows.length, 'contact')} shown</span>
        <span class="contact-total__value">${money(total)}</span>
      </div>`;
  }

  function renderContactsEmpty() {
    const v = state.contactsView;
    const q = v.query.trim();
    const whose = v.owner === 'all' ? '' : ` owned by ${firstName(teamById(v.owner).name)}`;
    let title;
    let text;
    if (q) {
      title = `Nobody${whose} matches “${esc(q)}”`;
      text = 'Search looks at names, companies, titles and email addresses. Try a shorter term, or clear the search and filters to see everyone.';
    } else if (v.show === 'follow-up') {
      title = `Nobody${whose} needs a follow-up`;
      text = 'Every contact with an open deal has a next step, and none are overdue.';
    } else if (v.show === 'open') {
      title = `No open deals${whose}`;
      text = 'Contacts appear here once they have a deal in Lead through Negotiation.';
    } else {
      title = `No contacts${whose} yet`;
      text = 'Add the first person you are talking to so the team can see who owns the relationship.';
    }
    return `
      <div class="contact-empty">
        <p class="contact-empty__title">${title}</p>
        <p class="contact-empty__text">${text}</p>
        <button class="ui-button ui-button--secondary" type="button" data-action="clear-filters">Show all contacts</button>
      </div>`;
  }

  function refreshContactResults(focusSortKey) {
    const results = document.getElementById('contact-results');
    if (!results) return;
    results.innerHTML = renderContactResults();
    const counts = showCounts();
    const setCount = (id, n) => { const el = document.getElementById(id); if (el) el.textContent = n; };
    setCount('show-all-count', counts.all);
    setCount('show-follow-up-count', counts.followUp);
    setCount('show-open-count', counts.open);
    const meta = document.getElementById('contacts-meta');
    if (meta) {
      const companies = new Set(state.contacts.map((c) => c.company)).size;
      meta.textContent = `${plural(state.contacts.length, 'person', 'people')} at ${plural(companies, 'company', 'companies')}`;
    }
    if (focusSortKey) {
      const btn = results.querySelector(`[data-sort="${focusSortKey}"]`);
      if (btn) btn.focus();
    }
    updateNavCounts();
  }

  function sortContacts(key) {
    const v = state.contactsView;
    if (v.sort === key) v.dir = v.dir === 'asc' ? 'desc' : 'asc';
    else { v.sort = key; v.dir = key === 'value' || key === 'last' ? 'desc' : 'asc'; }
    refreshContactResults(key);
  }

  function clearFilters() {
    state.contactsView.query = '';
    state.contactsView.owner = 'all';
    state.contactsView.show = 'all';
    const search = document.getElementById('contact-search');
    const owner = document.getElementById('contacts-owner');
    const all = document.getElementById('show-all');
    if (search) search.value = '';
    if (owner) owner.value = 'all';
    if (all) all.checked = true;
    refreshContactResults();
    if (search) search.focus();
  }

  /* ---- add contact */

  function openAddContact(trigger) {
    // autocomplete="off": these fields describe someone else, and browser autofill would insert the user's own details.
    openModal(`
      <form class="ui-modal__form" data-form="add-contact" novalidate>
        <header class="ui-modal__header">
          <h2 class="ui-modal__title" id="modal-title">Add a contact</h2>
          <button class="ui-modal__close" type="button" data-action="close-modal" aria-label="Close without adding a contact">${icon('x')}</button>
        </header>
        <div class="ui-modal__body">
          ${inputField({ id: 'contact-name', label: 'Full name', attrs: 'autocomplete="off" spellcheck="false"' })}
          ${inputField({ id: 'contact-email', label: 'Email', type: 'email', placeholder: 'name@company.com', attrs: 'autocomplete="off" spellcheck="false" inputmode="email"' })}
          <div class="ui-modal__row">
            ${inputField({ id: 'contact-company', label: 'Company', attrs: 'autocomplete="off" list="company-options"' })}
            ${inputField({ id: 'contact-title', label: 'Job title', optional: true, attrs: 'autocomplete="off"' })}
          </div>
          <datalist id="company-options">${Array.from(new Set(state.contacts.map((c) => c.company))).sort().map((name) => `<option value="${esc(name)}">`).join('')}</datalist>
          <div class="ui-modal__row">
            ${inputField({ id: 'contact-phone', label: 'Phone', type: 'tel', optional: true, attrs: 'autocomplete="off"' })}
            <div class="ui-field">
              <label class="ui-field__label" for="contact-owner">Owner</label>
              <select class="ui-select" id="contact-owner">
                ${state.team.map((t) => `<option value="${t.id}"${t.id === ME ? ' selected' : ''}>${esc(ownerLabel(t.id))}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
        <footer class="ui-modal__footer">
          <button class="ui-button ui-button--quiet" type="button" data-action="close-modal">Cancel</button>
          <button class="ui-button ui-button--primary" type="submit">Add contact</button>
        </footer>
      </form>`, trigger);
  }

  function validateContact() {
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const company = document.getElementById('contact-company').value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const duplicate = emailOk && state.contacts.find((c) => c.email.toLowerCase() === email.toLowerCase());
    return {
      data: { name, email, company },
      errors: {
        'contact-name': name ? null : 'Enter the person’s name.',
        'contact-email': !email ? 'Enter an email address so the team can reach them.'
          : !email.includes('@') ? 'Email must include @, like name@company.com.'
          : !emailOk ? 'Email needs a domain after the @, like name@company.com.'
          : duplicate ? `${duplicate.name} already uses this email.` : null,
        'contact-company': company ? null : 'Enter the company they work for.'
      }
    };
  }

  function slugFor(name) {
    const base = name.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'contact';
    let slug = base;
    let n = 2;
    while (contactById(slug)) slug = `${base}-${n++}`;
    return slug;
  }

  async function submitAddContact(form) {
    form.dataset.submitted = 'true';
    const { data, errors } = validateContact();
    const firstInvalid = applyErrors(errors);
    if (firstInvalid) { firstInvalid.focus(); return; }

    const title = document.getElementById('contact-title').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
    const owner = document.getElementById('contact-owner').value;
    await withLoading(form.querySelector('[type="submit"]'), 'Adding…', () => {
      const contact = {
        id: slugFor(data.name), name: data.name, title, company: data.company, email: data.email, phone, city: '',
        owner, source: 'Added by hand', created: TODAY_ISO, lastContact: null, nextStep: null, tags: []
      };
      state.contacts.push(contact);
      closeModal();
      refreshContactResults();
      const row = document.querySelector(`.contact-table__row[data-contact-id="${CSS.escape(contact.id)}"]`);
      if (row) markNew(row);
      showToast(`Added ${contact.name} to contacts.`, {
        actionLabel: 'Open',
        onAction: () => { location.hash = `#/contacts/${encodeURIComponent(contact.id)}`; }
      });
    });
  }

  /* ---------------------------------------------------------------- contact page */

  function renderContactPage(c) {
    const info = contactInfo(c);
    const owner = teamById(c.owner);
    const tel = (c.phone || '').replace(/[^\d+]/g, '');
    const channels = [
      `<li class="contact-profile__channel">${icon('mail')}<a class="contact-profile__channel-link" href="mailto:${esc(c.email)}">${esc(c.email)}</a>${copyButton(c.email, 'email address')}</li>`,
      c.phone ? `<li class="contact-profile__channel">${icon('phone')}<a class="contact-profile__channel-link" href="tel:${esc(tel)}">${esc(c.phone)}</a>${copyButton(c.phone, 'phone number')}</li>` : '',
      c.city ? `<li class="contact-profile__channel">${icon('pin')}<span>${esc(c.city)}</span></li>` : '',
      `<li class="contact-profile__channel">${monogram(owner.name, 'xs')}<span>Owned by ${esc(ownerLabel(owner.id))}</span></li>`
    ].join('');

    return `
      <article class="contact-page">
        <a class="contact-page__back" href="#/contacts">${icon('arrow-left')}All contacts</a>
        <header class="contact-profile">
          ${monogram(c.name, 'lg')}
          <div class="contact-profile__identity">
            <h1 class="contact-profile__name" tabindex="-1">${esc(c.name)}</h1>
            <p class="contact-profile__role">${c.title ? `${esc(c.title)} at ` : ''}${esc(c.company)}</p>
          </div>
          <div class="contact-profile__actions">
            <a class="ui-button ui-button--secondary" href="mailto:${esc(c.email)}">${icon('mail')}Email ${esc(firstName(c.name))}</a>
            ${tel ? `<a class="ui-button ui-button--secondary" href="tel:${esc(tel)}">${icon('phone')}Call</a>` : ''}
          </div>
          <ul class="contact-profile__channels" aria-label="Contact details">${channels}</ul>
        </header>

        <div class="contact-page__grid">
          <div class="contact-page__main">
            <div id="next-step-slot">${renderNextStep(c, info)}</div>
            ${renderComposer(c)}
            <section class="activity-timeline" aria-labelledby="timeline-title">
              <h2 class="ui-section-title" id="timeline-title">History</h2>
              <div id="timeline-slot">${renderTimeline(c)}</div>
            </section>
          </div>
          <aside class="contact-page__aside" aria-label="Deals and details">
            <div id="deals-slot">${renderContactDeals(c, info)}</div>
            <div id="details-slot">${renderDetails(c)}</div>
            ${renderColleagues(c)}
          </aside>
        </div>
      </article>`;
  }

  function copyButton(value, label) {
    return `<button class="ui-button ui-button--copy" type="button" data-action="copy" data-copy="${esc(value)}" data-label="${esc(label)}" aria-label="Copy ${esc(label)}">${icon('copy', 'sm')}<span>Copy</span></button>`;
  }

  function renderNextStep(c, info) {
    if (c.nextStep) {
      const s = nextStepStatus(c.nextStep);
      return `
        <section class="next-step${s.tone === 'danger' ? ' next-step--overdue' : ''}" aria-labelledby="next-step-title">
          <div class="next-step__body">
            <h2 class="next-step__label" id="next-step-title" tabindex="-1">Next step</h2>
            <p class="next-step__text">${esc(c.nextStep.text)}</p>
            ${status(s.tone, s.icon, s.long)}
          </div>
          <button class="ui-button ui-button--secondary" type="button" data-action="mark-step-done" data-contact-id="${esc(c.id)}">${icon('check')}Mark done</button>
        </section>`;
    }
    const attention = info.open.length > 0;
    return `
      <section class="next-step next-step--empty${attention ? ' next-step--attention' : ''}" aria-labelledby="next-step-title">
        <div class="next-step__body">
          <h2 class="next-step__label" id="next-step-title" tabindex="-1">Next step</h2>
          ${attention ? status('warning', 'alert', `No next step on ${plural(info.open.length, 'open deal')}`) : ''}
          <p class="next-step__prompt">Write down the next move while it’s fresh, so this relationship doesn’t go quiet.</p>
        </div>
        <form class="next-step__form" data-form="next-step" data-contact-id="${esc(c.id)}" novalidate>
          ${inputField({ id: 'next-step-text', label: 'What’s next', placeholder: 'e.g. Send the revised quote', attrs: 'autocomplete="off"' })}
          ${inputField({ id: 'next-step-due', label: 'Due', type: 'date', value: isoPlusDays(3), attrs: `min="${TODAY_ISO}"` })}
          <div class="next-step__submit">
            <button class="ui-button ui-button--secondary" type="submit">Save next step</button>
          </div>
        </form>
      </section>`;
  }

  function renderComposer(c) {
    const t = typeById(state.composerType);
    return `
      <section class="activity-composer" aria-labelledby="composer-title">
        <h2 class="ui-section-title" id="composer-title">Log activity</h2>
        <form class="activity-composer__form" data-form="log-activity" data-contact-id="${esc(c.id)}" novalidate>
          <fieldset class="ui-segmented">
            <legend class="ui-visually-hidden">Activity type</legend>
            ${ACTIVITY_TYPES.map((a) => segOption('activity-type', a.id, a.label, state.composerType, { icon: a.icon })).join('')}
          </fieldset>
          <div class="ui-field">
            <label class="ui-field__label" for="activity-body">What happened with ${esc(firstName(c.name))}?</label>
            <textarea class="ui-textarea" id="activity-body" rows="3" placeholder="${esc(t.placeholder)}" aria-describedby="activity-body-error activity-hint"></textarea>
            <p class="ui-field__error" id="activity-body-error" hidden></p>
          </div>
          <div class="activity-composer__footer">
            <p class="activity-composer__hint" id="activity-hint"><kbd class="activity-composer__key">${isMac ? '⌘' : 'Ctrl'}</kbd><kbd class="activity-composer__key">Enter</kbd> also saves</p>
            <button class="ui-button ui-button--primary" type="submit" id="activity-submit">${esc(t.verb)}</button>
          </div>
        </form>
      </section>`;
  }

  function renderActivity(a, isNew) {
    const type = typeById(a.type);
    const author = teamById(a.author);
    const date = parseDateTime(a.at);
    return `
      <li class="activity-timeline__item${isNew ? ' is-new' : ''}">
        <span class="activity-timeline__marker" aria-hidden="true">${icon(type.icon)}</span>
        <div class="activity-timeline__content">
          <p class="activity-timeline__meta">
            <span class="activity-timeline__type">${esc(type.label)}</span>
            <span>${esc(ownerLabel(author.id))}</span>
            <span aria-hidden="true">·</span>
            <time datetime="${esc(a.at)}">${esc(fmtWhen(date))}</time>
          </p>
          <p class="activity-timeline__text">${esc(a.body)}</p>
        </div>
      </li>`;
  }

  function renderTimeline(c, newId) {
    const items = state.activities.filter((a) => a.contactId === c.id).sort((a, b) => b.at.localeCompare(a.at));
    if (!items.length) {
      return `
        <div class="activity-timeline__empty">
          <p class="activity-timeline__empty-title">Nothing logged with ${esc(firstName(c.name))} yet</p>
          <p>Record the first call, email or note above so the team can see where things stand.</p>
        </div>`;
    }
    const groups = [];
    items.forEach((a) => {
      const key = a.at.slice(0, 7);
      let group = groups[groups.length - 1];
      if (!group || group.key !== key) { group = { key, items: [] }; groups.push(group); }
      group.items.push(a);
    });
    return groups.map((g) => {
      const label = parseDay(`${g.key}-01`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return `
        <section class="activity-timeline__group" aria-labelledby="month-${g.key}">
          <h3 class="activity-timeline__month" id="month-${g.key}">${esc(label)}</h3>
          <ol class="activity-timeline__list">${g.items.map((a) => renderActivity(a, a.id === newId)).join('')}</ol>
        </section>`;
    }).join('');
  }

  function renderContactDeals(c, info) {
    const order = { negotiation: 0, proposal: 1, qualified: 2, lead: 3, won: 4, lost: 5 };
    const deals = info.deals.slice().sort((a, b) => order[a.stage] - order[b.stage]);
    const items = deals.map((d) => {
      const stage = stageById(d.stage);
      let body;
      if (d.stage === 'won') {
        body = status('success', 'check-circle', `Won ${fmtShort(parseDay(d.closedOn))}`);
      } else if (d.stage === 'lost') {
        body = status('', 'x-circle', `Lost ${fmtShort(parseDay(d.closedOn))}${d.lostReason ? `: ${d.lostReason}` : ''}`);
      } else {
        const step = OPEN_STAGE_IDS.indexOf(d.stage);
        body = `
          <div class="contact-deals__track" aria-hidden="true">
            ${OPEN_STAGE_IDS.map((_, i) => `<span class="contact-deals__step${i <= step ? ' contact-deals__step--reached' : ''}"></span>`).join('')}
          </div>
          <p class="contact-deals__meta"><span>${esc(stage.name)}, stage ${step + 1} of ${OPEN_STAGE_IDS.length}</span><span>Closes ${fmtShort(parseDay(d.closeDate))}</span></p>
          ${dealFlags(d).map((f) => status(f.tone, f.icon, f.text)).join('')}`;
      }
      // Lost deals and wins from earlier quarters are not on the board, so they don't link there.
      const onBoard = isOpenDeal(d) || (d.stage === 'won' && inQuarter(d.closedOn));
      return `
        <li class="contact-deals__item">
          <div class="contact-deals__head">
            ${onBoard
              ? `<a class="contact-deals__name" href="#/pipeline?deal=${encodeURIComponent(d.id)}">${esc(d.name)}</a>`
              : `<span class="contact-deals__name">${esc(d.name)}</span>`}
            <span class="contact-deals__value">${money(d.value)}</span>
          </div>
          ${body}
        </li>`;
    }).join('');
    return `
      <section class="contact-deals" aria-labelledby="deals-title">
        <div class="contact-deals__header">
          <h2 class="ui-section-title" id="deals-title">Deals</h2>
          ${info.open.length ? `<span class="contact-deals__total">${money(info.openValue)} open</span>` : ''}
        </div>
        ${deals.length
          ? `<ul>${items}</ul>`
          : `<p class="contact-deals__empty">No deals with ${esc(firstName(c.name))} yet. Add one from the pipeline when there’s something to quote.</p>`}
      </section>`;
  }

  function renderDetails(c) {
    const rows = [
      ['Company', c.company],
      ['Title', c.title],
      ['Location', c.city],
      ['Owner', ownerLabel(c.owner)],
      ['Source', c.source],
      ['Added', c.created ? fmtLong(parseDay(c.created)) : ''],
      ['Last contact', c.lastContact ? `${relativeDay(c.lastContact)} (${fmtShort(parseDay(c.lastContact))})` : 'Not yet'],
      ['Tags', (c.tags || []).join(', ')]
    ].filter((r) => r[1]);
    return `
      <section class="contact-details" aria-labelledby="details-title">
        <h2 class="ui-section-title" id="details-title">Details</h2>
        <dl class="contact-details__list">
          ${rows.map(([term, desc]) => `<dt class="contact-details__term">${esc(term)}</dt><dd class="contact-details__desc">${esc(desc)}</dd>`).join('')}
        </dl>
      </section>`;
  }

  function renderColleagues(c) {
    const others = state.contacts.filter((o) => o.company === c.company && o.id !== c.id);
    if (!others.length) return '';
    return `
      <section class="contact-colleagues" aria-labelledby="colleagues-title">
        <h2 class="ui-section-title" id="colleagues-title">Also at ${esc(c.company)}</h2>
        <ul class="contact-colleagues__list">
          ${others.map((o) => `
            <li class="contact-colleagues__item">
              ${monogram(o.name, 'sm')}
              <div>
                <a class="contact-colleagues__link" href="#/contacts/${encodeURIComponent(o.id)}">${esc(o.name)}</a>
                <span class="contact-colleagues__title">${esc(o.title || '')}</span>
              </div>
            </li>`).join('')}
        </ul>
      </section>`;
  }

  function renderNotFound() {
    return `
      <div class="contact-missing">
        <h1 class="contact-missing__title" tabindex="-1">Contact not found</h1>
        <p class="contact-missing__text">This link doesn’t match anyone in Daybook. The contact may have been added in another session, which isn’t kept between visits.</p>
        <a class="ui-button ui-button--secondary" href="#/contacts">${icon('arrow-left')}Back to contacts</a>
      </div>`;
  }

  function refreshContactSections(c, newActivityId) {
    const info = contactInfo(c);
    const slots = {
      'next-step-slot': () => renderNextStep(c, info),
      'timeline-slot': () => renderTimeline(c, newActivityId),
      'deals-slot': () => renderContactDeals(c, info),
      'details-slot': () => renderDetails(c)
    };
    Object.keys(slots).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = slots[id]();
    });
    const fresh = document.querySelector('.activity-timeline__item.is-new');
    if (fresh) markNew(fresh);
    updateNavCounts();
  }

  /* ---- contact page actions */

  async function submitActivity(form) {
    const contact = contactById(form.dataset.contactId);
    const textarea = document.getElementById('activity-body');
    const body = textarea.value.trim();
    form.dataset.submitted = 'true';
    if (!body) {
      setFieldError(textarea, 'Write a line about what happened before saving.');
      textarea.focus();
      return;
    }
    setFieldError(textarea, null);
    const button = document.getElementById('activity-submit');
    await withLoading(button, 'Saving…', () => {
      const activity = { id: nextId('a'), contactId: contact.id, type: state.composerType, author: ME, at: nowISO(), body };
      state.activities.push(activity);
      contact.lastContact = TODAY_ISO;
      textarea.value = '';
      delete form.dataset.submitted;
      refreshContactSections(contact, activity.id);
      announce(`${typeById(activity.type).label} saved to ${contact.name}’s history.`);
    });
    if (textarea.isConnected) textarea.focus();
  }

  function markStepDone(id, keyboard) {
    const contact = contactById(id);
    if (!contact || !contact.nextStep) return;
    const previous = contact.nextStep;
    const activity = { id: nextId('a'), contactId: id, type: 'note', author: ME, at: nowISO(), body: `Done: ${previous.text}` };
    contact.nextStep = null;
    state.activities.push(activity);
    refreshContactSections(contact, activity.id);

    const input = document.getElementById('next-step-text');
    if (input && (keyboard || finePointer.matches)) input.focus();
    else { const heading = document.getElementById('next-step-title'); if (heading) heading.focus(); }

    showToast('Next step marked done.', {
      actionLabel: 'Undo',
      onAction: () => {
        contact.nextStep = previous;
        state.activities = state.activities.filter((a) => a.id !== activity.id);
        refreshContactSections(contact);
        const heading = document.getElementById('next-step-title');
        if (heading) heading.focus();
      }
    });
  }

  function submitNextStep(form) {
    const contact = contactById(form.dataset.contactId);
    const textInput = document.getElementById('next-step-text');
    const dueInput = document.getElementById('next-step-due');
    const text = textInput.value.trim();
    const due = dueInput.value;
    form.dataset.submitted = 'true';
    const firstInvalid = applyErrors({
      'next-step-text': text ? null : 'Describe the next step, for example “Send the revised quote”.',
      'next-step-due': !due ? 'Pick a due date.' : due < TODAY_ISO ? 'Pick today or a later date.' : null
    });
    if (firstInvalid) { firstInvalid.focus(); return; }
    contact.nextStep = { text, due };
    refreshContactSections(contact);
    const done = document.querySelector('[data-action="mark-step-done"]');
    if (done) done.focus();
    announce('Next step saved.');
  }

  async function copyValue(button) {
    const value = button.dataset.copy;
    const label = button.dataset.label;
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
    }
    if (!ok) {
      showToast(`Couldn’t copy the ${label}. Select it and copy it by hand.`);
      return;
    }
    button.style.minWidth = `${button.offsetWidth}px`;
    button.classList.add('is-copied');
    button.innerHTML = `${icon('check', 'sm')}<span>Copied</span>`;
    button.setAttribute('aria-label', `Copied ${label}`);
    announce(`Copied ${label}.`);
    window.clearTimeout(button._reset);
    button._reset = window.setTimeout(() => {
      if (!button.isConnected) return;
      button.classList.remove('is-copied');
      button.innerHTML = `${icon('copy', 'sm')}<span>Copy</span>`;
      button.setAttribute('aria-label', `Copy ${label}`);
      button.style.minWidth = '';
    }, 2000);
  }

  /* ---------------------------------------------------------------- modal */

  const modal = { trigger: null, closing: false, timer: 0 };

  function openModal(html, trigger) {
    if (modalEl.open) return;
    modal.trigger = trigger;
    modalEl.innerHTML = html;
    modalEl.showModal();
    void modalEl.offsetWidth; // commit the closed state so the open state transitions
    modalEl.classList.add('is-open');
    // Autofocus the first field on desktop; on touch, leave focus on the dialog so no keyboard pops up.
    const field = modalEl.querySelector('input, select, textarea');
    if (field && finePointer.matches) field.focus();
  }

  function closeModal({ restoreFocus = true } = {}) {
    if (!modalEl.open || modal.closing) return;
    modal.closing = true;
    modalEl.classList.remove('is-open');
    window.clearTimeout(modal.timer);
    modal.timer = window.setTimeout(() => {
      modalEl.close();
      modalEl.innerHTML = '';
      modal.closing = false;
      if (restoreFocus && modal.trigger && modal.trigger.isConnected) modal.trigger.focus();
      modal.trigger = null;
    }, tokenMs('--duration-150'));
  }

  // A click on the ::backdrop targets the dialog itself at a point outside its box. Require the press to
  // start there too, so a text selection dragged out of a field doesn't dismiss the form.
  const outsideModal = (e) => {
    const r = modalEl.getBoundingClientRect();
    return e.target === modalEl && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  };
  let pressedBackdrop = false;
  modalEl.addEventListener('cancel', (e) => { e.preventDefault(); closeModal(); });
  modalEl.addEventListener('pointerdown', (e) => { pressedBackdrop = outsideModal(e); });
  modalEl.addEventListener('click', (e) => {
    if (pressedBackdrop && outsideModal(e)) closeModal();
    pressedBackdrop = false;
  });

  /* ---------------------------------------------------------------- toasts */

  const liveToasts = new Set();

  function showToast(message, { actionLabel, onAction } = {}) {
    const toast = document.createElement('div');
    toast.className = 'ui-toast';
    toast.innerHTML = `
      <p class="ui-toast__message">${esc(message)}</p>
      ${actionLabel ? `<button class="ui-toast__action" type="button">${esc(actionLabel)}</button>` : ''}
      <button class="ui-toast__close" type="button" aria-label="Dismiss">${icon('x')}</button>`;
    toastRegion.append(toast);
    while (toastRegion.children.length > 3) {
      const oldest = toastRegion.firstElementChild;
      if (oldest._controls) oldest._controls.dismiss(true);
      else oldest.remove();
    }
    void toast.offsetWidth;
    toast.classList.add('is-visible');

    // Time scales with reading length; anything with Undo stays longer. Pauses on hover, focus and hidden tabs.
    let remaining = Math.max(actionLabel ? 6500 : 4000, message.length * 60);
    let started = Date.now();
    let paused = false;
    let timer = window.setTimeout(() => controls.dismiss(), remaining);

    const controls = {
      pause() {
        if (paused) return;
        paused = true;
        window.clearTimeout(timer);
        remaining -= Date.now() - started;
      },
      resume() {
        if (!paused) return;
        paused = false;
        started = Date.now();
        timer = window.setTimeout(() => controls.dismiss(), Math.max(remaining, 1500));
      },
      dismiss(immediate) {
        window.clearTimeout(timer);
        liveToasts.delete(controls);
        if (!toast.isConnected) return;
        const hadFocus = toast.contains(document.activeElement);
        if (immediate) toast.remove();
        else {
          toast.classList.remove('is-visible');
          window.setTimeout(() => toast.remove(), tokenMs('--duration-150'));
        }
        if (hadFocus) { const h = main.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
      }
    };
    toast._controls = controls;
    liveToasts.add(controls);

    toast.addEventListener('mouseenter', controls.pause);
    toast.addEventListener('mouseleave', controls.resume);
    toast.addEventListener('focusin', controls.pause);
    toast.addEventListener('focusout', (e) => { if (!toast.contains(e.relatedTarget)) controls.resume(); });
    toast.querySelector('.ui-toast__close').addEventListener('click', () => controls.dismiss());
    if (actionLabel) {
      toast.querySelector('.ui-toast__action').addEventListener('click', () => {
        toast.classList.remove('is-visible');
        window.clearTimeout(timer);
        liveToasts.delete(controls);
        window.setTimeout(() => toast.remove(), tokenMs('--duration-150'));
        if (onAction) onAction();
      });
    }
  }

  document.addEventListener('visibilitychange', () => {
    liveToasts.forEach((t) => (document.hidden ? t.pause() : t.resume()));
  });

  function markNew(el) {
    el.classList.add('is-new');
    el.addEventListener('animationend', () => el.classList.remove('is-new'), { once: true });
  }

  /* ---------------------------------------------------------------- routing */

  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, query = ''] = raw.split('?');
    const parts = path.split('/').filter(Boolean).map((p) => decodeURIComponent(p));
    const params = new URLSearchParams(query);
    if (parts[0] === 'contacts' && parts[1]) return { page: 'contact', id: parts[1], params };
    if (parts[0] === 'contacts') return { page: 'contacts', params };
    return { page: 'pipeline', params };
  }

  function updateNavCounts() {
    document.getElementById('nav-count-pipeline').textContent = state.deals.filter(isOpenDeal).length;
    document.getElementById('nav-count-contacts').textContent = state.contacts.length;
  }

  function updateNav(route) {
    document.querySelectorAll('.app-shell__nav-link').forEach((link) => {
      const section = route.page === 'pipeline' ? 'pipeline' : 'contacts';
      const current = link.dataset.nav === section;
      link.classList.toggle('is-current', current);
      if (current) link.setAttribute('aria-current', route.page === 'contact' ? 'true' : 'page');
      else link.removeAttribute('aria-current');
    });
    updateNavCounts();
  }

  let firstRender = true;

  function render() {
    closeMenu(false);
    if (modalEl.open) closeModal({ restoreFocus: false });
    const route = parseRoute();
    let title = 'Pipeline';
    if (route.page === 'pipeline') {
      // A deep link to a deal must show it, even if the owner filter would hide it.
      const linked = route.params.get('deal') && dealById(route.params.get('deal'));
      if (linked && state.pipelineView.owner !== 'all' && linked.owner !== state.pipelineView.owner) state.pipelineView.owner = 'all';
      main.innerHTML = renderPipelinePage();
    } else if (route.page === 'contacts') {
      main.innerHTML = renderContactsPage();
      title = 'Contacts';
    } else {
      const contact = contactById(route.id);
      main.innerHTML = contact ? renderContactPage(contact) : renderNotFound();
      title = contact ? contact.name : 'Contact not found';
    }
    document.title = `${title} · Daybook`;
    updateNav(route);

    const dealId = route.page === 'pipeline' && route.params.get('deal');
    const card = dealId && cardEl(dealId);
    if (card) {
      card.scrollIntoView({ block: 'center', inline: 'center' });
      card.querySelector('.deal-card__name').focus({ preventScroll: true });
    } else if (!firstRender) {
      window.scrollTo(0, 0);
      const heading = main.querySelector('h1');
      if (heading) heading.focus({ preventScroll: true });
    }
    firstRender = false;
  }

  /* ---------------------------------------------------------------- events */

  document.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    if (!menuEl.hidden && !menuEl.contains(target) && !target.closest('[data-action="open-move-menu"]')) closeMenu(false);

    const el = target.closest('[data-action]');
    const keyboard = e.detail === 0; // keyboard-activated clicks report detail 0
    if (!el) {
      // Row click (mouse convenience; the name link is the real, keyboard-reachable target).
      const row = target.closest('.contact-table__row');
      if (row && !target.closest('a, button, input, select, textarea') && !String(window.getSelection())) {
        location.hash = `#/contacts/${encodeURIComponent(row.dataset.contactId)}`;
      }
      return;
    }

    switch (el.dataset.action) {
      case 'open-move-menu':
        if (menu.trigger === el) closeMenu(true);
        else openMoveMenu(el, keyboard);
        break;
      case 'move-deal': {
        const id = menu.dealId;
        closeMenu(false);
        moveDeal(id, el.dataset.stage, { keyboard });
        break;
      }
      case 'open-add-deal': openAddDeal(el); break;
      case 'open-add-contact': openAddContact(el); break;
      case 'close-modal': closeModal(); break;
      case 'sort-contacts': sortContacts(el.dataset.sort); break;
      case 'clear-filters': clearFilters(); break;
      case 'copy': copyValue(el); break;
      case 'mark-step-done': markStepDone(el.dataset.contactId, keyboard); break;
      default: break;
    }
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'contact-search') {
      state.contactsView.query = t.value;
      refreshContactResults();
      return;
    }
    // After a failed submit, re-check a field as the user fixes it.
    const form = t.closest && t.closest('form');
    if (!form || form.dataset.submitted !== 'true' || !t.classList.contains('is-invalid')) return;
    if (form.dataset.form === 'add-deal') setFieldError(t, validateDeal().errors[t.id] || null);
    if (form.dataset.form === 'add-contact') setFieldError(t, validateContact().errors[t.id] || null);
    if (form.dataset.form === 'log-activity' && t.value.trim()) setFieldError(t, null);
    if (form.dataset.form === 'next-step' && t.value) setFieldError(t, null);
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    switch (t.dataset && t.dataset.control) {
      case 'pipeline-owner':
        state.pipelineView.owner = t.value;
        refreshPipeline();
        break;
      case 'contacts-owner':
        state.contactsView.owner = t.value;
        refreshContactResults();
        break;
      case 'show':
        state.contactsView.show = t.value;
        refreshContactResults();
        break;
      case 'activity-type': {
        state.composerType = t.value;
        const type = typeById(t.value);
        const button = document.getElementById('activity-submit');
        const textarea = document.getElementById('activity-body');
        if (button && !button.disabled) button.textContent = type.verb;
        if (textarea) textarea.placeholder = type.placeholder;
        break;
      }
      default:
        if (t.id === 'deal-contact' && t.classList.contains('is-invalid')) setFieldError(t, t.value ? null : validateDeal().errors['deal-contact']);
        break;
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    switch (form.dataset.form) {
      case 'contact-filters': e.preventDefault(); break;
      case 'add-deal': e.preventDefault(); submitAddDeal(form); break;
      case 'add-contact': e.preventDefault(); submitAddContact(form); break;
      case 'log-activity': e.preventDefault(); submitActivity(form); break;
      case 'next-step': e.preventDefault(); submitNextStep(form); break;
      default: break;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!menuEl.hidden) { onMenuKeydown(e); return; }
    if (e.target.id === 'activity-body' && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      e.target.form.requestSubmit();
    }
  });

  window.addEventListener('resize', () => closeMenu(false));
  window.addEventListener('scroll', () => closeMenu(false), { passive: true });
  main.addEventListener('scroll', () => closeMenu(false), { capture: true, passive: true });
  window.addEventListener('hashchange', render);

  render(); // no hash yet means the pipeline; no history rewrite, which some browsers refuse on file://
})();

/* Daybook: a CRM for a small sales team. Plain JavaScript, no build step.
   Order: constants, helpers, shared UI (buttons, fields, toast, dialog),
   domain actions, dialogs, views, router. Data lives in memory and resets on reload. */
(function () {
  'use strict';

  const data = window.DAYBOOK_DATA;
  if (!data) return;
  const { ME, TARGET_PER_REP, USERS, STAGES, CONTACTS, DEALS, ACTIVITIES } = data;

  /* ---------------------------------------------------------------------------
     Constants
     --------------------------------------------------------------------------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const DAY_MS = 86400000;
  const QUIET_AFTER_DAYS = 14;  // an open deal untouched this long gets flagged
  const WON_WINDOW_DAYS = 30;   // how far back the Won lane and the target look
  const SAVE_DELAY_MS = 450;    // stands in for the round trip a real save would make
  const TOAST_EXIT_MS = 200;    // a little longer than the CSS exit, then the node goes
  const COPIED_MS = 2000;

  const LANES = STAGES.filter(stage => stage.id !== 'lost');
  const EMPTY_LANE = {
    lead: 'No new leads. Add a deal when a conversation starts.',
    qualified: 'Nothing qualified yet. Move a lead here once there is a real need and a budget.',
    proposal: 'No proposals out. Move a deal here when pricing has been sent.',
    negotiation: 'Nothing in negotiation. Move a deal here when terms are on the table.',
    won: 'No wins in the last 30 days. Deals you close will show up here.',
  };
  const TOUCH_TYPES = ['call', 'email', 'meeting'];
  const TOUCH_LABEL = { call: 'Call', email: 'Email', meeting: 'Meeting' };
  const ACTIVITY_KIND = {
    call: ['phone', 'logged a call'],
    email: ['mail', 'logged an email'],
    meeting: ['calendar', 'logged a meeting'],
    note: ['note', 'left a note'],
    stage: ['arrow-right', 'updated a deal'],
    task: ['check', 'finished a next step'],
  };

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  const state = {
    pipelineOwner: 'all',
    contactOwner: 'all',
    contactQuery: '',
    contactSort: { key: 'step', dir: 1 },
  };

  /* ---------------------------------------------------------------------------
     Formatting
     --------------------------------------------------------------------------- */
  // Minimum digits are set explicitly: some engines reject a maximum below the currency's default of 2.
  const fmtMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const fmtCompact = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 });
  const fmtNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const fmtDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  const fmtFull = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const fmtMonthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
  const fmtRelative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  function startOfDay(date) {
    const copy = new Date(date);
    copy.setHours(0, 0, 0, 0);
    return copy;
  }
  // Whole days from b to a. Rounding absorbs daylight-saving hours.
  function daysBetween(a, b) {
    return Math.round((startOfDay(a) - startOfDay(b)) / DAY_MS);
  }
  const daysUntil = date => daysBetween(date, new Date());
  const daysSince = date => daysBetween(new Date(), date);
  const relDay = date => fmtRelative.format(daysUntil(date), 'day'); // "yesterday", "in 3 days"
  const cap = text => text.charAt(0).toUpperCase() + text.slice(1);
  const plural = (count, one, many) => count + ' ' + (count === 1 ? one : many);

  function addDays(date, days) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
  }
  function toInputDate(date) {
    const pad = n => String(n).padStart(2, '0');
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }
  function fromInputDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12) : null;
  }
  // Accepts "12000", "12,000", "$12k", "1.2m". Returns 0 for anything else.
  function parseAmount(text) {
    const match = String(text).trim().toLowerCase().replace(/[$,\s]/g, '').match(/^(\d+(?:\.\d+)?)([km])?$/);
    if (!match) return 0;
    const scale = match[2] === 'k' ? 1e3 : match[2] === 'm' ? 1e6 : 1;
    return Math.round(Number(match[1]) * scale);
  }

  /* ---------------------------------------------------------------------------
     DOM helpers
     --------------------------------------------------------------------------- */
  function append(parent, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(item => append(parent, item));
      return;
    }
    parent.appendChild(child.nodeType ? child : document.createTextNode(String(child)));
  }

  // h('div', { class: 'x', onclick: fn, dataset: { id: 1 } }, ...children)
  // Text always goes in as text nodes, so nothing a user types is parsed as HTML.
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(key => {
        const value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === 'class') el.className = value;
        else if (key === 'dataset') Object.assign(el.dataset, value);
        else if (key.slice(0, 2) === 'on' && typeof value === 'function') el.addEventListener(key.slice(2), value);
        else el.setAttribute(key, value === true ? '' : value);
      });
    }
    children.forEach(child => append(el, child));
    return el;
  }

  function mount(parent, ...children) {
    parent.replaceChildren();
    children.forEach(child => append(parent, child));
  }

  function icon(name, size) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', size ? 'ui-icon ui-icon--' + size : 'ui-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#icon-' + name);
    svg.appendChild(use);
    return svg;
  }

  /* ---------------------------------------------------------------------------
     Domain helpers
     --------------------------------------------------------------------------- */
  const userById = id => USERS.find(user => user.id === id);
  const contactById = id => CONTACTS.find(contact => contact.id === id);
  const dealById = id => DEALS.find(deal => deal.id === id);
  const stageById = id => STAGES.find(stage => stage.id === id);
  const isOpen = deal => deal.stage !== 'won' && deal.stage !== 'lost';
  const sum = deals => deals.reduce((total, deal) => total + deal.amount, 0);
  const firstName = person => person.name.split(/\s+/)[0];
  const openDealsFor = contactId => DEALS.filter(deal => deal.contactId === contactId && isOpen(deal));
  const ownerOptions = () => USERS.map(user => [user.id, user.id === ME ? user.name + ' (you)' : user.name]);

  function initials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (parts[0][0] + last).toUpperCase();
  }

  function lastTouch(contactId) {
    let latest = null;
    ACTIVITIES.forEach(activity => {
      if (activity.contactId !== contactId || !TOUCH_TYPES.includes(activity.type)) return;
      if (!latest || activity.at > latest.at) latest = activity;
    });
    return latest;
  }

  let idCount = 0;
  const nextId = prefix => prefix + 'n' + (++idCount);

  /* ---------------------------------------------------------------------------
     Small UI builders
     --------------------------------------------------------------------------- */
  function button({ label, icon: iconName, variant, iconOnly, type, busyLabel, ariaLabel, onclick }) {
    const classes = ['ui-button'];
    if (variant) classes.push('ui-button--' + variant);
    if (iconOnly) classes.push('ui-button--icon');
    return h('button', { class: classes.join(' '), type: type || 'button', 'aria-label': ariaLabel, onclick },
      h('span', { class: 'ui-button__label' }, iconName ? icon(iconName) : null, iconOnly ? null : label),
      busyLabel ? h('span', { class: 'ui-button__busy' }, h('span', { class: 'ui-spinner' }), busyLabel) : null);
  }

  function linkButton({ label, icon: iconName, href }) {
    return h('a', { class: 'ui-button', href },
      h('span', { class: 'ui-button__label' }, iconName ? icon(iconName) : null, label));
  }

  // Loading keeps the button focusable (aria-disabled, not disabled) so focus is not thrown out of the dialog.
  function setBusy(btn, busy) {
    btn.classList.toggle('is-loading', busy);
    ['aria-busy', 'aria-disabled'].forEach(name => {
      if (busy) btn.setAttribute(name, 'true');
      else btn.removeAttribute(name);
    });
  }

  function avatar(name, size, label) {
    const cls = size ? 'ui-avatar ui-avatar--' + size : 'ui-avatar';
    const attrs = label ? { class: cls, role: 'img', 'aria-label': label } : { class: cls, 'aria-hidden': 'true' };
    return h('span', attrs, initials(name));
  }

  function flag(tone, iconName, text) {
    return h('span', { class: 'ui-flag ui-flag--' + tone }, icon(iconName, 'sm'), text);
  }

  // One line that says where a deal stands in time. Risk outranks routine.
  function dealTiming(deal) {
    if (deal.stage === 'won') return flag('success', 'check-circle', 'Won ' + fmtDay.format(deal.wonAt));
    if (deal.stage === 'lost') return 'Lost ' + fmtDay.format(deal.lostAt);
    const until = daysUntil(deal.closeDate);
    if (until < 0) return flag('danger', 'alert-circle', plural(-until, 'day', 'days') + ' past close');
    const quiet = daysSince(deal.lastActivity);
    if (quiet >= QUIET_AFTER_DAYS) return flag('warning', 'clock', 'Quiet for ' + quiet + ' days');
    return 'Closes ' + (until <= 7 ? relDay(deal.closeDate) : fmtDay.format(deal.closeDate));
  }

  /* ---- fields ---- */
  let fieldCount = 0;

  function fieldShell(label, input, control, options) {
    const { optional, hint } = options || {};
    const id = 'field-' + (++fieldCount);
    input.id = id;
    const message = h('p', { class: 'ui-field__message', id: id + '-message' }, hint);
    input.setAttribute('aria-describedby', message.id);
    const el = h('div', { class: 'ui-field' },
      h('label', { class: 'ui-field__label', for: id }, label,
        optional ? h('span', { class: 'ui-field__optional' }, ' (optional)') : null),
      control,
      message);
    const field = { el, input, message, hint: hint || '' };
    input.addEventListener('input', () => clearError(field));
    input.addEventListener('change', () => clearError(field));
    return field;
  }

  function textField({ label, type, value, required, optional, hint, autofocus, prefix, area, attrs }) {
    const input = h(area ? 'textarea' : 'input', Object.assign({
      class: area ? 'ui-input ui-input--area' : prefix ? 'ui-input ui-input--prefixed' : 'ui-input',
      type: area ? null : type || 'text',
      required: Boolean(required),
      // Autofocus only where it cannot pop a touch keyboard
      autofocus: Boolean(autofocus) && finePointer.matches,
    }, attrs));
    if (value) input.value = value;
    const control = prefix
      ? h('span', { class: 'ui-affix' }, h('span', { class: 'ui-affix__prefix', 'aria-hidden': 'true' }, prefix), input)
      : input;
    return fieldShell(label, input, control, { optional, hint });
  }

  function selectControl(options, value, attrs) {
    const select = h('select', Object.assign({ class: 'ui-input ui-input--select' }, attrs),
      options.map(([optionValue, text]) => h('option', { value: optionValue }, text)));
    select.value = value;
    const wrap = h('span', { class: 'ui-select' }, select, h('span', { class: 'ui-select__caret' }, icon('chevron-down')));
    return { select, wrap };
  }

  function selectField({ label, value, options, required }) {
    const { select, wrap } = selectControl(options, value, { required: Boolean(required) });
    return fieldShell(label, select, wrap);
  }

  function setError(field, text) {
    field.input.classList.add('is-invalid');
    field.input.setAttribute('aria-invalid', 'true');
    field.message.className = 'ui-field__message ui-field__message--error';
    mount(field.message, icon('alert-circle', 'sm'), text);
  }

  function clearError(field) {
    if (!field.input.classList.contains('is-invalid')) return;
    field.input.classList.remove('is-invalid');
    field.input.removeAttribute('aria-invalid');
    field.message.className = 'ui-field__message';
    field.message.textContent = field.hint;
  }

  // checks: [[field, 'what is wrong and how to fix it' | null], ...]. Focuses the first problem.
  function validate(checks) {
    let firstBad = null;
    checks.forEach(([field, problem]) => {
      if (problem) {
        setError(field, problem);
        firstBad = firstBad || field;
      } else {
        clearError(field);
      }
    });
    if (firstBad) firstBad.input.focus();
    return !firstBad;
  }

  const formItem = (field, full) =>
    h('div', { class: full ? 'ui-form__item ui-form__item--full' : 'ui-form__item' }, field.el);

  /* ---------------------------------------------------------------------------
     Announcements and toast
     --------------------------------------------------------------------------- */
  const viewRoot = document.getElementById('view');
  const liveRegion = document.getElementById('live');
  const toastRegion = document.getElementById('toasts');

  // For changes that are already visible on screen: screen readers hear it, nobody sees a banner.
  function announce(text) {
    liveRegion.textContent = '';
    requestAnimationFrame(() => { liveRegion.textContent = text; });
  }

  function focusPageTitle() {
    const title = viewRoot.querySelector('.app-page__title');
    if (title) title.focus({ preventScroll: true });
  }

  let liveToast = null; // one toast at a time; a new one replaces the old

  function toast(text, options) {
    const { action, tone } = options || {};
    if (liveToast) {
      clearTimeout(liveToast.timer);
      liveToast.el.remove();
      liveToast = null;
    }
    const el = h('div', { class: 'ui-toast ui-surface ui-surface--elevation-4', role: tone === 'error' ? 'alert' : null },
      h('span', { class: 'ui-toast__icon' }, icon(tone === 'error' ? 'alert-circle' : 'check-circle')),
      h('p', { class: 'ui-toast__text' }, text),
      action ? h('button', {
        class: 'ui-toast__action',
        type: 'button',
        onclick() {
          action.run();
          dismissToast();
          focusPageTitle();
        },
      }, action.label) : null,
      h('button', { class: 'ui-toast__close', type: 'button', 'aria-label': 'Dismiss notification', onclick: () => dismissToast() }, icon('x')));

    // Reading time scales with length; an action earns extra time to reach it.
    liveToast = { el, timer: 0, since: 0, remaining: Math.max(4000, 1500 + text.length * 70) + (action ? 4000 : 0) };
    el.addEventListener('pointerenter', pauseToast);
    el.addEventListener('pointerleave', resumeToast);
    el.addEventListener('focusin', pauseToast);
    el.addEventListener('focusout', resumeToast);
    toastRegion.appendChild(el);
    resumeToast();
  }

  function pauseToast() {
    const t = liveToast;
    if (!t || !t.timer) return;
    clearTimeout(t.timer);
    t.timer = 0;
    t.remaining -= Date.now() - t.since;
  }

  function resumeToast() {
    const t = liveToast;
    if (!t || t.timer || document.hidden) return;
    t.since = Date.now();
    t.timer = setTimeout(dismissToast, Math.max(t.remaining, 1000));
  }

  function dismissToast() {
    const t = liveToast;
    if (!t) return;
    liveToast = null;
    clearTimeout(t.timer);
    t.el.classList.add('is-leaving');
    t.el.setAttribute('aria-hidden', 'true');
    setTimeout(() => t.el.remove(), TOAST_EXIT_MS);
  }

  // The clock stops while the tab is in the background
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseToast();
    else resumeToast();
  });

  /* ---------------------------------------------------------------------------
     Dialog: one native <dialog>, filled per use.
     showModal() traps focus and makes the page behind it inert.
     --------------------------------------------------------------------------- */
  const modal = document.getElementById('modal');
  let modalReturn = null;     // () => element to focus once the dialog has closed
  let pressedBackdrop = false;

  function openModal({ title, body, footer, onSubmit, instant, returnFocus }) {
    const form = h('form', {
      class: 'ui-modal__panel ui-surface ui-surface--elevation-5',
      novalidate: true,
      onsubmit(event) {
        event.preventDefault();
        onSubmit();
      },
    },
      h('header', { class: 'ui-modal__header' },
        h('h2', { class: 'ui-modal__title', id: 'modal-title' }, title),
        button({ icon: 'x', iconOnly: true, variant: 'quiet', ariaLabel: 'Close dialog', onclick: () => closeModal() })),
      h('div', { class: 'ui-modal__body' }, body),
      h('footer', { class: 'ui-modal__footer' }, footer));
    mount(modal, form);
    modal.classList.toggle('ui-modal--instant', Boolean(instant)); // opened from the keyboard: no animation
    modalReturn = returnFocus || null;
    modal.showModal();
  }

  function closeModal(options) {
    if (!modal.open) return;
    if (options && options.instant) modal.classList.add('ui-modal--instant');
    modal.close();
  }

  // Escape is a keyboard action, so the exit is instant too
  modal.addEventListener('cancel', () => modal.classList.add('ui-modal--instant'));

  // A click on the scrim closes, but only if the press started there too
  // (so dragging a text selection out of the panel does not dismiss it).
  modal.addEventListener('pointerdown', event => { pressedBackdrop = event.target === modal; });
  modal.addEventListener('click', event => {
    if (event.target === modal && pressedBackdrop) closeModal();
    pressedBackdrop = false;
  });

  // The view may have been redrawn while the dialog was open, so the element
  // that opened it can be gone. Ask for a fresh one.
  modal.addEventListener('close', () => {
    const find = modalReturn;
    modalReturn = null;
    if (!find) return;
    const target = find();
    if (target && target.isConnected) target.focus();
    else focusPageTitle();
  });

  /* ---------------------------------------------------------------------------
     Domain actions
     --------------------------------------------------------------------------- */
  let currentView = null;
  const refresh = () => { if (currentView) currentView.update(); };

  function logActivity(contactId, type, body) {
    const entry = { id: nextId('a'), contactId, type, userId: ME, at: new Date(), body };
    ACTIVITIES.push(entry);
    return entry;
  }

  // Changes a deal's stage and records it on the contact. Returns a function that undoes both.
  function moveDeal(deal, stageId) {
    const before = { stage: deal.stage, wonAt: deal.wonAt, lostAt: deal.lostAt, lastActivity: deal.lastActivity };
    const now = new Date();
    deal.stage = stageId;
    deal.lastActivity = now;
    if (stageId === 'won') deal.wonAt = now;
    if (stageId === 'lost') deal.lostAt = now;
    const entry = logActivity(deal.contactId, 'stage',
      'Moved “' + deal.name + '” from ' + stageById(before.stage).name + ' to ' + stageById(stageId).name + '.');
    return function undo() {
      Object.assign(deal, before);
      const index = ACTIVITIES.indexOf(entry);
      if (index > -1) ACTIVITIES.splice(index, 1);
    };
  }

  /* ---------------------------------------------------------------------------
     Deal dialog: add or edit. Also where keyboard and touch users change stage.
     --------------------------------------------------------------------------- */
  function openDealDialog(options) {
    const { dealId, contactId, instant, returnFocus } = options || {};
    const deal = dealId ? dealById(dealId) : null;
    const editing = Boolean(deal);
    let focusId = deal ? deal.id : null;
    let saving = false;

    const contactOptions = CONTACTS.slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(contact => [contact.id, contact.company ? contact.name + ', ' + contact.company : contact.name]);

    const name = textField({ label: 'Deal name', value: deal ? deal.name : '', required: true, autofocus: true, attrs: { autocomplete: 'off' } });
    const contact = selectField({ label: 'Contact', value: deal ? deal.contactId : contactId || '', required: true, options: [['', 'Choose a contact']].concat(contactOptions) });
    const amount = textField({ label: 'Value', value: deal ? fmtNumber.format(deal.amount) : '', required: true, prefix: '$', hint: 'In dollars. 12k works too.', attrs: { inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false' } });
    const close = textField({ label: 'Expected close', type: 'date', value: toInputDate(deal ? deal.closeDate : addDays(new Date(), 30)), required: true });
    const stage = selectField({ label: 'Stage', value: deal ? deal.stage : 'lead', options: STAGES.map(s => [s.id, s.name]) });
    const owner = selectField({ label: 'Owner', value: deal ? deal.ownerId : ME, options: ownerOptions() });

    amount.input.addEventListener('blur', () => {
      const parsed = parseAmount(amount.input.value);
      if (parsed > 0) amount.input.value = fmtNumber.format(parsed);
    });

    const save = button({ label: editing ? 'Save deal' : 'Add deal', busyLabel: editing ? 'Saving…' : 'Adding…', variant: 'primary', type: 'submit' });
    const cancel = button({ label: 'Cancel', variant: 'quiet', onclick: () => closeModal() });
    const remove = editing ? button({ label: 'Delete deal', icon: 'trash', variant: 'danger', onclick: onDelete }) : null;

    function onSubmit() {
      if (saving) return;
      const value = parseAmount(amount.input.value);
      const closeDate = fromInputDate(close.input.value);
      const valid = validate([
        [name, name.input.value.trim() ? null : 'Give the deal a name, like “Dispatch rollout, 40 trucks”.'],
        [contact, contact.input.value ? null : 'Choose who this deal is with.'],
        [amount, value > 0 ? null : 'Enter the value in dollars, like 12,000.'],
        [close, closeDate ? null : 'Pick the date you expect this to close.'],
      ]);
      if (!valid) return;

      saving = true;
      setBusy(save, true);
      cancel.disabled = true;
      if (remove) remove.disabled = true;

      setTimeout(() => {
        const next = {
          name: name.input.value.trim(),
          amount: value,
          closeDate,
          contactId: contact.input.value,
          ownerId: owner.input.value,
        };
        const stageId = stage.input.value;
        let saved;
        if (editing) {
          Object.assign(deal, next);
          if (stageId !== deal.stage) moveDeal(deal, stageId);
          saved = deal;
        } else {
          const now = new Date();
          saved = Object.assign({ id: nextId('d'), stage: stageId, lastActivity: now }, next);
          if (stageId === 'won') saved.wonAt = now;
          if (stageId === 'lost') saved.lostAt = now;
          DEALS.push(saved);
          logActivity(saved.contactId, 'stage', 'Opened “' + saved.name + '” at ' + stageById(stageId).name + '.');
        }
        focusId = saved.id;
        closeModal();
        refresh();
        toast(editing
          ? 'Saved “' + saved.name + '”.'
          : 'Added “' + saved.name + '” to ' + stageById(saved.stage).name + '.');
      }, SAVE_DELAY_MS);
    }

    // Deleting is undoable for a few seconds rather than gated behind a second dialog
    function onDelete() {
      if (saving) return;
      const index = DEALS.indexOf(deal);
      if (index > -1) DEALS.splice(index, 1);
      focusId = null;
      closeModal();
      refresh();
      toast('Deleted “' + deal.name + '”.', {
        action: {
          label: 'Undo',
          run() {
            DEALS.splice(Math.min(index, DEALS.length), 0, deal);
            refresh();
          },
        },
      });
    }

    openModal({
      title: editing ? 'Edit deal' : 'Add a deal',
      body: h('div', { class: 'ui-form' },
        formItem(name, true),
        formItem(contact, true),
        formItem(amount),
        formItem(close),
        formItem(stage),
        formItem(owner)),
      footer: [remove ? h('span', { class: 'ui-modal__aside-action' }, remove) : null, cancel, save],
      onSubmit,
      instant,
      returnFocus() {
        const opener = focusId ? viewRoot.querySelector('[data-open-deal="' + focusId + '"]') : null;
        return opener || (returnFocus ? returnFocus() : null);
      },
    });
  }

  /* ---------------------------------------------------------------------------
     Contact dialog: add
     --------------------------------------------------------------------------- */
  function openContactDialog(options) {
    const { instant, returnFocus } = options || {};
    let saving = false;

    // These fields describe someone else, so the browser's own autofill would only get in the way.
    const other = { autocomplete: 'off' };
    const name = textField({ label: 'Full name', required: true, autofocus: true, attrs: other });
    const email = textField({ label: 'Email', type: 'email', optional: true, attrs: { autocomplete: 'off', spellcheck: 'false', autocapitalize: 'none' } });
    const phone = textField({ label: 'Phone', type: 'tel', optional: true, attrs: other });
    const company = textField({ label: 'Company', optional: true, attrs: other });
    const title = textField({ label: 'Job title', optional: true, attrs: other });
    const owner = selectField({ label: 'Owner', value: ME, options: ownerOptions() });

    const save = button({ label: 'Add contact', busyLabel: 'Adding…', variant: 'primary', type: 'submit' });
    const cancel = button({ label: 'Cancel', variant: 'quiet', onclick: () => closeModal() });

    function onSubmit() {
      if (saving) return;
      const address = email.input.value.trim();
      const valid = validate([
        [name, name.input.value.trim() ? null : 'Enter the person’s name.'],
        [email, !address || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) ? null : 'Email needs an @ and a domain, like name@company.com.'],
      ]);
      if (!valid) return;

      saving = true;
      setBusy(save, true);
      cancel.disabled = true;

      setTimeout(() => {
        const contact = {
          id: nextId('c'),
          name: name.input.value.trim(),
          title: title.input.value.trim(),
          company: company.input.value.trim(),
          email: address,
          phone: phone.input.value.trim(),
          location: '',
          ownerId: owner.input.value,
          addedAt: new Date(),
          nextStep: null,
        };
        CONTACTS.push(contact);
        closeModal();
        toast('Added ' + contact.name + '. Set a next step so they don’t go quiet.');
        location.hash = '#/contacts/' + contact.id; // straight to the page where the first useful thing happens
      }, SAVE_DELAY_MS);
    }

    openModal({
      title: 'Add a contact',
      body: h('div', { class: 'ui-form' },
        formItem(name, true),
        formItem(email),
        formItem(phone),
        formItem(company),
        formItem(title),
        formItem(owner, true)),
      footer: [cancel, save],
      onSubmit,
      instant,
      returnFocus,
    });
  }

  /* ---------------------------------------------------------------------------
     View: pipeline
     --------------------------------------------------------------------------- */
  function pipelineView() {
    const owner = selectControl(
      [['all', 'Everyone’s deals']].concat(USERS.map(user => [user.id, user.id === ME ? 'My deals' : firstName(user) + '’s deals'])),
      state.pipelineOwner,
      { 'aria-label': 'Show deals owned by' });
    owner.select.addEventListener('change', () => {
      state.pipelineOwner = owner.select.value;
      update();
    });

    const add = button({
      label: 'Add deal',
      icon: 'plus',
      variant: 'primary',
      onclick: event => openDealDialog({ instant: event.detail === 0, returnFocus: () => add }),
    });

    const summary = h('dl', { class: 'pipeline-summary__grid' });
    const board = h('div', { class: 'pipeline-board', role: 'group', 'aria-label': 'Deals by stage' });

    const el = h('div', { class: 'app-page' },
      h('header', { class: 'app-page__header' },
        h('h1', { class: 'app-page__title', tabindex: '-1' }, 'Pipeline'),
        h('div', { class: 'layout-cluster' }, h('div', { class: 'app-page__control' }, owner.wrap), add)),
      h('section', { class: 'pipeline-summary', 'aria-label': 'Summary' }, summary),
      board);

    function tile(label, value, note, extra, lead) {
      return h('div', { class: lead ? 'pipeline-summary__tile pipeline-summary__tile--lead' : 'pipeline-summary__tile' },
        h('dt', { class: 'pipeline-summary__label' }, label),
        h('dd', { class: 'pipeline-summary__value' }, value),
        extra,
        h('dd', { class: 'pipeline-summary__note' }, note));
    }

    function summaryTiles(deals, open) {
      const won = deals.filter(deal => deal.stage === 'won' && daysSince(deal.wonAt) <= WON_WINDOW_DAYS);
      const wonTotal = sum(won);
      const target = TARGET_PER_REP * (state.pipelineOwner === 'all' ? USERS.length : 1);
      const share = Math.round((wonTotal / target) * 100);
      const late = open.filter(deal => daysUntil(deal.closeDate) < 0);
      const soon = open.filter(deal => {
        const until = daysUntil(deal.closeDate);
        return until >= 0 && until <= 30;
      });
      const weighted = open.reduce((total, deal) => total + deal.amount * stageById(deal.stage).odds, 0);

      // The bar repeats what the words beside it say, so assistive tech skips it
      const meter = h('span', { class: 'ui-meter', 'aria-hidden': 'true' }, h('span', { class: 'ui-meter__fill' }));
      meter.style.setProperty('--meter-value', Math.min(share, 100) + '%');
      const against = share + '% of the ' + fmtCompact.format(target) + ' target';

      return [
        tile('Won in the last 30 days', fmtCompact.format(wonTotal),
          share >= 100 ? flag('success', 'check-circle', 'Target met: ' + against) : against,
          h('dd', { class: 'pipeline-summary__meter' }, meter), true),
        tile('Open pipeline', fmtCompact.format(sum(open)), plural(open.length, 'deal', 'deals')),
        tile('Weighted forecast', fmtCompact.format(weighted), 'Open value × the odds at each stage'),
        tile('Closing within 30 days', fmtCompact.format(sum(soon)), [
          plural(soon.length, 'deal', 'deals'),
          late.length ? flag('danger', 'alert-circle', late.length + ' past close date') : null,
        ]),
      ];
    }

    function dealCard(deal) {
      const contact = contactById(deal.contactId);
      const dealOwner = userById(deal.ownerId);
      return h('article', { class: 'deal-card ui-surface ui-surface--interactive', draggable: 'true', dataset: { dealId: deal.id } },
        h('h3', { class: 'deal-card__title' },
          h('button', { class: 'deal-card__open', type: 'button', dataset: { openDeal: deal.id } }, deal.name)),
        h('p', { class: 'deal-card__party' }, contact ? [contact.company, contact.name].filter(Boolean).join(' · ') : 'No contact'),
        h('p', { class: 'deal-card__when' }, dealTiming(deal)),
        h('div', { class: 'deal-card__foot' },
          h('span', { class: 'deal-card__amount' }, fmtMoney.format(deal.amount)),
          avatar(dealOwner.name, 'sm', 'Owner: ' + dealOwner.name)));
    }

    function lane(stage, deals) {
      const headingId = 'lane-' + stage.id;
      return h('section', { class: 'pipeline-lane', 'aria-labelledby': headingId, dataset: { stage: stage.id } },
        h('header', { class: 'pipeline-lane__header' },
          h('h2', { class: 'pipeline-lane__name', id: headingId }, stage.name),
          h('span', { class: 'pipeline-lane__count' }, String(deals.length),
            h('span', { class: 'ui-visually-hidden' }, deals.length === 1 ? ' deal' : ' deals')),
          deals.length ? h('span', { class: 'pipeline-lane__total' }, fmtCompact.format(sum(deals))) : null),
        deals.length
          ? h('ul', { class: 'pipeline-lane__list', role: 'list' }, deals.map(deal => h('li', null, dealCard(deal))))
          : h('p', { class: 'pipeline-lane__empty' }, EMPTY_LANE[stage.id]));
    }

    function laneDeals(deals, stage) {
      if (stage.id === 'won') {
        return deals
          .filter(deal => deal.stage === 'won' && daysSince(deal.wonAt) <= WON_WINDOW_DAYS)
          .sort((a, b) => b.wonAt - a.wonAt);
      }
      // Soonest close first, so anything overdue sits at the top of its lane
      return deals.filter(deal => deal.stage === stage.id).sort((a, b) => a.closeDate - b.closeDate);
    }

    function update(options) {
      const mine = state.pipelineOwner;
      const deals = DEALS.filter(deal => mine === 'all' || deal.ownerId === mine);
      mount(summary, summaryTiles(deals, deals.filter(isOpen)));
      const scrolled = board.scrollLeft;
      mount(board, LANES.map(stage => lane(stage, laneDeals(deals, stage))));
      board.scrollLeft = scrolled;
      if (options && options.dropped) {
        const card = board.querySelector('[data-deal-id="' + options.dropped + '"]');
        if (card) card.classList.add('deal-card--dropped');
      }
    }

    /* Opening: the whole card is the target for a pointer; the title button serves keyboard and assistive tech. */
    board.addEventListener('click', event => {
      const card = event.target.closest('.deal-card');
      if (card) openDealDialog({ dealId: card.dataset.dealId, instant: event.detail === 0 });
    });

    /* Dragging between lanes: a pointer shortcut. The same change is in the deal dialog for everyone else. */
    let dragId = null;
    const elementOf = event => (event.target.nodeType === 1 ? event.target : event.target.parentElement);
    const clearDropTarget = () => {
      board.querySelectorAll('.is-drop-target').forEach(node => node.classList.remove('is-drop-target'));
    };

    board.addEventListener('dragstart', event => {
      const origin = elementOf(event);
      const card = origin ? origin.closest('.deal-card') : null;
      if (!card) return;
      dragId = card.dataset.dealId;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', dragId);
      // Dim on the next frame, after the browser has taken its drag image
      requestAnimationFrame(() => card.classList.add('is-dragging'));
    });

    board.addEventListener('dragover', event => {
      if (!dragId) return;
      const origin = elementOf(event);
      const target = origin ? origin.closest('.pipeline-lane') : null;
      if (!target) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      if (target.classList.contains('is-drop-target')) return;
      clearDropTarget();
      const deal = dealById(dragId);
      if (deal && deal.stage !== target.dataset.stage) target.classList.add('is-drop-target');
    });

    board.addEventListener('dragleave', event => {
      const box = board.getBoundingClientRect();
      const outside = event.clientX <= box.left || event.clientX >= box.right || event.clientY <= box.top || event.clientY >= box.bottom;
      if (outside) clearDropTarget();
    });

    board.addEventListener('drop', event => {
      const origin = elementOf(event);
      const target = origin ? origin.closest('.pipeline-lane') : null;
      if (!target || !dragId) return;
      event.preventDefault();
      const deal = dealById(dragId);
      const stage = stageById(target.dataset.stage);
      dragId = null;
      if (!deal || !stage || deal.stage === stage.id) {
        clearDropTarget();
        return;
      }
      const undo = moveDeal(deal, stage.id);
      update({ dropped: deal.id });
      toast('Moved “' + deal.name + '” to ' + stage.name + '.', {
        action: {
          label: 'Undo',
          run() {
            undo();
            refresh();
          },
        },
      });
    });

    board.addEventListener('dragend', () => {
      dragId = null;
      clearDropTarget();
      const ghost = board.querySelector('.is-dragging');
      if (ghost) ghost.classList.remove('is-dragging');
    });

    update();
    return { el, update, title: 'Pipeline', nav: 'pipeline' };
  }

  /* ---------------------------------------------------------------------------
     View: contacts
     --------------------------------------------------------------------------- */
  function contactsView() {
    const meta = h('p', { class: 'app-page__meta' });

    const search = h('input', {
      class: 'ui-input ui-input--prefixed',
      type: 'search',
      placeholder: 'Name, company or email',
      'aria-label': 'Search contacts by name, company or email',
      autocomplete: 'off',
      spellcheck: 'false',
    });
    search.value = state.contactQuery;
    search.addEventListener('input', () => {
      state.contactQuery = search.value;
      update();
    });

    const owner = selectControl(
      [['all', 'All owners']].concat(USERS.map(user => [user.id, user.id === ME ? 'Owned by me' : 'Owned by ' + firstName(user)])),
      state.contactOwner,
      { 'aria-label': 'Filter contacts by owner' });
    owner.select.addEventListener('change', () => {
      state.contactOwner = owner.select.value;
      update();
    });

    const add = button({
      label: 'Add contact',
      icon: 'plus',
      variant: 'primary',
      onclick: event => openContactDialog({ instant: event.detail === 0, returnFocus: () => add }),
    });

    const results = h('div', { class: 'contact-list' });

    const el = h('div', { class: 'app-page app-page--bounded' },
      h('header', { class: 'app-page__header' },
        h('div', { class: 'app-page__heading' },
          h('h1', { class: 'app-page__title', tabindex: '-1' }, 'Contacts'),
          meta),
        add),
      h('div', { class: 'contact-filters' },
        h('div', { class: 'contact-filters__search' },
          h('span', { class: 'ui-affix' }, h('span', { class: 'ui-affix__prefix' }, icon('search')), search)),
        h('div', { class: 'contact-filters__owner' }, owner.wrap)),
      results);

    function rowData(contact) {
      const open = openDealsFor(contact.id);
      const touch = lastTouch(contact.id);
      return {
        contact,
        owner: userById(contact.ownerId),
        open,
        value: sum(open),
        touch,
        touchDays: touch ? daysSince(touch.at) : null,
        stepDue: contact.nextStep ? daysUntil(contact.nextStep.due) : null,
        haystack: [contact.name, contact.company, contact.email, contact.title].join(' ').toLowerCase(),
      };
    }

    // Each returns a number: negative puts a first. A missing next step is Infinity, so it always sorts last.
    const SORTS = {
      name: (a, b) => a.contact.name.localeCompare(b.contact.name),
      value: (a, b) => a.value - b.value,
      touch: (a, b) => (b.touchDays === null ? 1e6 : b.touchDays) - (a.touchDays === null ? 1e6 : a.touchDays),
      step: (a, b) => (a.stepDue === null ? Infinity : a.stepDue) - (b.stepDue === null ? Infinity : b.stepDue),
    };

    function sortRows(rows) {
      const { key, dir } = state.contactSort;
      rows.sort((a, b) => {
        const order = SORTS[key](a, b);
        let primary = 0;
        if (Number.isFinite(order)) primary = order * dir;
        else if (order > 0) primary = 1;
        else if (order < 0) primary = -1;
        return primary || SORTS.name(a, b);
      });
    }

    function headCell(label, sortKey, modifier) {
      const { key, dir } = state.contactSort;
      const active = Boolean(sortKey) && sortKey === key;
      const th = h('th', {
        class: modifier ? 'contact-table__head contact-table__head--' + modifier : 'contact-table__head',
        scope: 'col',
        'aria-sort': active ? (dir === 1 ? 'ascending' : 'descending') : null,
      });
      if (!sortKey) {
        th.textContent = label;
        return th;
      }
      th.appendChild(h('button', {
        class: active ? 'contact-table__sort is-active' : 'contact-table__sort',
        type: 'button',
        dataset: { sort: sortKey },
      }, label, icon(active ? (dir === 1 ? 'chevron-up' : 'chevron-down') : 'sort', 'sm')));
      return th;
    }

    function touchCell(row) {
      if (!row.touch) return h('span', { class: 'contact-table__none' }, 'Not yet contacted');
      if (row.open.length && row.touchDays >= QUIET_AFTER_DAYS) return flag('warning', 'clock', 'Quiet for ' + row.touchDays + ' days');
      return [cap(relDay(row.touch.at)), h('p', { class: 'contact-table__sub' }, TOUCH_LABEL[row.touch.type])];
    }

    function stepCell(row) {
      const step = row.contact.nextStep;
      if (!step) return h('span', { class: 'contact-table__none' }, 'None set');
      const due = row.stepDue < 0
        ? flag('danger', 'alert-circle', 'Overdue by ' + plural(-row.stepDue, 'day', 'days'))
        : h('p', { class: 'contact-table__sub' }, 'Due ' + (row.stepDue <= 7 ? relDay(step.due) : fmtDay.format(step.due)));
      return [h('div', { class: 'contact-table__step' }, step.text), due];
    }

    function rowEl(row) {
      const contact = row.contact;
      const href = '#/contacts/' + contact.id;
      return h('tr', { class: 'contact-table__row', dataset: { href } },
        h('td', { class: 'contact-table__cell' },
          h('div', { class: 'contact-table__person' },
            avatar(contact.name),
            h('div', { class: 'contact-table__identity' },
              h('a', { class: 'contact-table__name', href }, contact.name),
              h('p', { class: 'contact-table__sub' }, [contact.title, contact.company].filter(Boolean).join(', '))))),
        h('td', { class: 'contact-table__cell contact-table__cell--owner' }, row.owner.id === ME ? 'You' : row.owner.name),
        h('td', { class: 'contact-table__cell contact-table__cell--value' }, row.open.length
          ? [h('span', { class: 'contact-table__figure' }, fmtMoney.format(row.value)),
            h('p', { class: 'contact-table__sub' }, plural(row.open.length, 'open deal', 'open deals'))]
          : h('span', { class: 'contact-table__none' }, 'No open deals')),
        h('td', { class: 'contact-table__cell contact-table__cell--touch' }, touchCell(row)),
        h('td', { class: 'contact-table__cell contact-table__cell--step' }, stepCell(row)));
    }

    function table(rows) {
      return h('table', { class: 'contact-table', 'aria-label': 'Contacts' },
        h('thead', null, h('tr', null,
          headCell('Contact', 'name'),
          headCell('Owner', null, 'owner'),
          headCell('Open deals', 'value', 'value'),
          headCell('Last touch', 'touch', 'touch'),
          headCell('Next step', 'step'))),
        h('tbody', null, rows.map(rowEl)));
    }

    function resetFilters() {
      state.contactQuery = '';
      state.contactOwner = 'all';
      search.value = '';
      owner.select.value = 'all';
      update();
      search.focus();
    }

    function noMatches() {
      const query = state.contactQuery.trim();
      const filtered = state.contactOwner !== 'all';
      return h('div', { class: 'ui-empty' },
        h('h2', { class: 'ui-empty__title' }, query ? 'No contacts match “' + query + '”' : 'No contacts for this owner yet'),
        h('p', { class: 'ui-empty__text' }, query
          ? 'Check the spelling, or try a company name or an email address' + (filtered ? '. The owner filter is on too.' : '.')
          : 'Contacts they own will be listed here.'),
        button({ label: query && filtered ? 'Clear search and filter' : query ? 'Clear search' : 'Show all owners', onclick: resetFilters }));
    }

    function update() {
      const query = state.contactQuery.trim().toLowerCase();
      const rows = CONTACTS.map(rowData).filter(row =>
        (state.contactOwner === 'all' || row.contact.ownerId === state.contactOwner) &&
        (!query || row.haystack.includes(query)));
      sortRows(rows);
      const overdue = rows.filter(row => row.stepDue !== null && row.stepDue < 0).length;
      mount(meta,
        rows.length === CONTACTS.length
          ? plural(CONTACTS.length, 'contact', 'contacts')
          : 'Showing ' + rows.length + ' of ' + CONTACTS.length + ' contacts',
        overdue ? flag('danger', 'alert-circle', plural(overdue, 'next step', 'next steps') + ' overdue') : null);
      mount(results, rows.length ? table(rows) : noMatches());
    }

    results.addEventListener('click', event => {
      const sort = event.target.closest('[data-sort]');
      if (sort) {
        const key = sort.dataset.sort;
        const current = state.contactSort;
        // Same column flips direction. A new column starts where it is most useful: biggest value first, the rest ascending.
        state.contactSort = current.key === key ? { key, dir: -current.dir } : { key, dir: key === 'value' ? -1 : 1 };
        update();
        const again = results.querySelector('[data-sort="' + key + '"]');
        if (again) again.focus();
        return;
      }
      if (event.target.closest('a, button')) return;
      // The whole row opens the contact, unless the click was the end of a text selection
      const row = event.target.closest('.contact-table__row');
      if (row && !String(window.getSelection())) location.hash = row.dataset.href;
    });

    update();
    return { el, update, title: 'Contacts', nav: 'contacts' };
  }

  /* ---------------------------------------------------------------------------
     Activity composer (contact page)
     --------------------------------------------------------------------------- */
  function activityComposer(contact, onLogged) {
    const TYPES = [
      { id: 'call', label: 'Call', icon: 'phone', prompt: 'What came up on the call?' },
      { id: 'email', label: 'Email', icon: 'mail', prompt: 'What did the email cover?' },
      { id: 'meeting', label: 'Meeting', icon: 'calendar', prompt: 'What was decided in the meeting?' },
      { id: 'note', label: 'Note', icon: 'note', prompt: 'What should the team know?' },
    ];
    let type = TYPES[0];

    const body = textField({
      label: type.prompt,
      area: true,
      hint: finePointer.matches ? (isMac ? '⌘ Enter to log' : 'Ctrl + Enter to log') : '',
      attrs: { rows: '3' },
    });
    const bodyLabel = body.el.querySelector('.ui-field__label');
    const submit = button({ label: 'Log call', variant: 'primary', type: 'submit' });
    const submitLabel = submit.querySelector('.ui-button__label');

    const form = h('form', {
      class: 'activity-composer',
      novalidate: true,
      'aria-label': 'Log activity with ' + contact.name,
      onsubmit(event) {
        event.preventDefault();
        const text = body.input.value.trim();
        if (!validate([[body, text ? null : 'Write a line about what happened, then log it.']])) return;
        logActivity(contact.id, type.id, text);
        // A real touch resets the quiet clock on this contact's open deals
        if (TOUCH_TYPES.includes(type.id)) {
          const now = new Date();
          openDealsFor(contact.id).forEach(deal => { deal.lastActivity = now; });
        }
        body.input.value = '';
        onLogged();
        announce(type.label + ' logged.');
      },
    },
      h('fieldset', {
        class: 'ui-segmented',
        onchange(event) {
          type = TYPES.find(item => item.id === event.target.value) || type;
          bodyLabel.textContent = type.prompt;
          submitLabel.textContent = 'Log ' + type.label.toLowerCase();
        },
      },
        h('legend', { class: 'ui-visually-hidden' }, 'Kind of activity'),
        TYPES.map((item, index) => h('label', { class: 'ui-segmented__option' },
          h('input', { class: 'ui-segmented__input', type: 'radio', name: 'activity-type', value: item.id, checked: index === 0 }),
          h('span', { class: 'ui-segmented__label' }, icon(item.icon), item.label)))),
      body.el,
      h('div', { class: 'activity-composer__actions' }, h('span', { class: 'activity-composer__submit' }, submit)));

    body.input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        form.requestSubmit();
      }
    });

    return form;
  }

  function activityEntry(activity) {
    const [iconName, verb] = ACTIVITY_KIND[activity.type];
    const who = userById(activity.userId);
    const age = daysSince(activity.at);
    return h('li', { class: 'contact-activity__entry' },
      h('span', { class: 'contact-activity__icon' }, icon(iconName)),
      h('p', { class: 'contact-activity__head' },
        h('span', { class: 'contact-activity__who' }, who.id === ME ? 'You' : who.name),
        h('span', null, verb),
        h('time', { class: 'contact-activity__time', datetime: activity.at.toISOString(), title: fmtFull.format(activity.at) },
          age < 7 ? cap(relDay(activity.at)) : fmtDay.format(activity.at))),
      h('p', { class: 'contact-activity__body' }, activity.body));
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      // fall through to the older path below
    }
    const scratch = h('textarea', { class: 'ui-visually-hidden', readonly: true, 'aria-hidden': 'true', tabindex: '-1' });
    scratch.value = text;
    document.body.appendChild(scratch);
    scratch.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    scratch.remove();
    return copied;
  }

  /* ---------------------------------------------------------------------------
     View: one contact
     --------------------------------------------------------------------------- */
  function contactView(id) {
    const contact = contactById(id);
    if (!contact) {
      return missingView('That contact isn’t in Daybook', 'The link may be out of date, or the contact was removed.', '#/contacts', 'Go to contacts');
    }
    const owner = userById(contact.ownerId);
    const first = firstName(contact);

    // Slots that are redrawn when data changes. The composer is not one of them, so a draft survives.
    const stepSlot = h('div');
    const timelineSlot = h('div');
    const dealsSlot = h('div');
    const dealsTotal = h('span', { class: 'app-section__aside' });

    /* ---- next step ---- */
    function focusStep() {
      const input = finePointer.matches ? stepSlot.querySelector('input') : null;
      const target = input || stepSlot.firstElementChild;
      if (target) target.focus();
    }

    function completeStep() {
      logActivity(contact.id, 'task', 'Completed: ' + contact.nextStep.text);
      contact.nextStep = null;
      update();
      announce('Marked done. ' + first + ' has no next step.');
      focusStep();
    }

    function stepBand() {
      const step = contact.nextStep;
      if (step) {
        const until = daysUntil(step.due);
        const late = until < 0;
        return h('section', {
          class: late ? 'contact-next-step contact-next-step--late' : 'contact-next-step',
          'aria-labelledby': 'next-step-label',
          tabindex: '-1',
        },
          h('span', { class: 'contact-next-step__icon' }, icon(late ? 'alert-circle' : 'arrow-right', 'lg')),
          h('div', { class: 'contact-next-step__body' },
            h('h2', { class: 'contact-next-step__label', id: 'next-step-label' }, 'Next step'),
            h('p', { class: 'contact-next-step__text' }, step.text),
            h('p', { class: 'contact-next-step__due' }, late
              ? 'Overdue by ' + plural(-until, 'day', 'days') + '. It was due ' + fmtDay.format(step.due) + '.'
              : 'Due ' + relDay(step.due) + ', ' + fmtDay.format(step.due))),
          button({ label: 'Mark done', icon: 'check', onclick: completeStep }));
      }

      const what = textField({ label: 'What you’ll do', attrs: { autocomplete: 'off' } });
      const when = textField({ label: 'Due', type: 'date', value: toInputDate(addDays(new Date(), 3)) });
      return h('form', {
        class: 'contact-next-step contact-next-step--empty',
        novalidate: true,
        'aria-labelledby': 'next-step-label',
        tabindex: '-1',
        onsubmit(event) {
          event.preventDefault();
          const text = what.input.value.trim();
          const due = fromInputDate(when.input.value);
          const valid = validate([
            [what, text ? null : 'Say what you’ll do, like “Send pricing”.'],
            [when, due ? null : 'Pick a due date.'],
          ]);
          if (!valid) return;
          contact.nextStep = { text, due };
          update();
          announce('Next step set.');
          if (stepSlot.firstElementChild) stepSlot.firstElementChild.focus();
        },
      },
        h('div', { class: 'contact-next-step__body' },
          h('h2', { class: 'contact-next-step__text', id: 'next-step-label' }, 'Nothing planned with ' + first),
          h('p', { class: 'contact-next-step__due' }, 'Contacts without a next step tend to go quiet. Decide what you’ll do, and by when.')),
        h('div', { class: 'contact-next-step__form' },
          h('div', { class: 'contact-next-step__what' }, what.el),
          h('div', { class: 'contact-next-step__when' }, when.el),
          h('div', { class: 'contact-next-step__submit' }, button({ label: 'Set next step', type: 'submit' }))));
    }

    /* ---- timeline ---- */
    function timeline() {
      const entries = ACTIVITIES.filter(activity => activity.contactId === contact.id).sort((a, b) => b.at - a.at);
      if (!entries.length) {
        return h('p', { class: 'contact-activity__empty' },
          'Nothing logged with ' + first + ' yet. Log your first call, email or meeting above so the team can see where things stand.');
      }
      return h('ol', { class: 'contact-activity', role: 'list' }, entries.map(activityEntry));
    }

    /* ---- details (drawn once) ---- */
    function detailsList() {
      const none = text => h('span', { class: 'contact-details__none' }, text);
      const row = (term, value) => [
        h('dt', { class: 'contact-details__term' }, term),
        h('dd', { class: 'contact-details__value' }, value),
      ];
      let copiedTimer = 0;
      const copy = button({ icon: 'copy', iconOnly: true, variant: 'quiet', ariaLabel: 'Copy email address', onclick: onCopy });

      function setCopyState(iconName, label) {
        mount(copy.querySelector('.ui-button__label'), icon(iconName));
        copy.setAttribute('aria-label', label);
      }

      async function onCopy() {
        const copied = await copyText(contact.email);
        copy.focus();
        if (!copied) {
          toast('Couldn’t copy the address. Select it and copy it by hand.', { tone: 'error' });
          return;
        }
        // The button itself shows that it worked, then goes back to being a copy button
        setCopyState('check', 'Email address copied');
        announce('Email address copied.');
        clearTimeout(copiedTimer);
        copiedTimer = setTimeout(() => setCopyState('copy', 'Copy email address'), COPIED_MS);
      }

      return h('dl', { class: 'contact-details' },
        row('Email', contact.email
          ? [h('a', { class: 'contact-details__link', href: 'mailto:' + contact.email }, contact.email), copy]
          : none('No email on file')),
        row('Phone', contact.phone
          ? h('a', { class: 'contact-details__link', href: 'tel:' + contact.phone.replace(/[^\d+]/g, '') }, contact.phone)
          : none('No phone on file')),
        row('Company', contact.company || none('Not set')),
        row('Location', contact.location || none('Not set')),
        row('Owner', owner.id === ME ? 'You' : owner.name),
        row('Added', fmtMonthYear.format(contact.addedAt)));
    }

    /* ---- deals ---- */
    function dealsList() {
      const deals = DEALS.filter(deal => deal.contactId === contact.id)
        .sort((a, b) => (Number(isOpen(b)) - Number(isOpen(a))) || b.amount - a.amount);
      const open = deals.filter(isOpen);
      dealsTotal.textContent = open.length ? fmtMoney.format(sum(open)) + ' open' : '';
      if (!deals.length) {
        return h('p', { class: 'contact-deals__empty' }, 'No deals with ' + first + ' yet. Add one when there’s something to quote.');
      }
      return h('ul', { class: 'contact-deals', role: 'list' }, deals.map(deal => h('li', { class: 'contact-deals__item' },
        h('button', { class: 'contact-deals__open', type: 'button', dataset: { openDeal: deal.id } }, deal.name),
        h('span', { class: 'contact-deals__amount' }, fmtMoney.format(deal.amount)),
        h('p', { class: 'contact-deals__status' },
          isOpen(deal) ? h('span', { class: 'contact-deals__stage' }, stageById(deal.stage).name) : null,
          dealTiming(deal)))));
    }

    const addDeal = button({
      label: 'Add deal',
      icon: 'plus',
      variant: 'quiet',
      onclick: event => openDealDialog({ contactId: contact.id, instant: event.detail === 0, returnFocus: () => addDeal }),
    });

    dealsSlot.addEventListener('click', event => {
      const opener = event.target.closest('[data-open-deal]');
      if (opener) openDealDialog({ dealId: opener.dataset.openDeal, instant: event.detail === 0, returnFocus: () => addDeal });
    });

    function roleLine() {
      if (contact.title && contact.company) return contact.title + ' at ' + contact.company;
      return contact.title || contact.company || 'No role or company on file';
    }

    function update() {
      mount(stepSlot, stepBand());
      mount(timelineSlot, timeline());
      mount(dealsSlot, dealsList());
    }

    const el = h('div', { class: 'app-page app-page--bounded' },
      h('a', { class: 'app-page__back', href: '#/contacts' }, icon('arrow-left'), 'Contacts'),
      h('header', { class: 'app-page__header' },
        h('div', { class: 'contact-profile' },
          avatar(contact.name, 'lg'),
          h('div', { class: 'contact-profile__text' },
            h('h1', { class: 'app-page__title', tabindex: '-1' }, contact.name),
            h('p', { class: 'contact-profile__role' }, roleLine()))),
        h('div', { class: 'layout-cluster' },
          contact.email ? linkButton({ label: 'Email', icon: 'mail', href: 'mailto:' + contact.email }) : null,
          contact.phone ? linkButton({ label: 'Call', icon: 'phone', href: 'tel:' + contact.phone.replace(/[^\d+]/g, '') }) : null)),
      h('div', { class: 'layout-split' },
        h('div', { class: 'layout-stack' },
          stepSlot,
          h('section', { class: 'app-section', 'aria-labelledby': 'activity-title' },
            h('h2', { class: 'app-section__title', id: 'activity-title' }, 'Activity'),
            activityComposer(contact, update),
            timelineSlot)),
        h('aside', { class: 'layout-stack' },
          h('section', { class: 'app-section', 'aria-labelledby': 'details-title' },
            h('h2', { class: 'app-section__title', id: 'details-title' }, 'Details'),
            detailsList()),
          h('section', { class: 'app-section', 'aria-labelledby': 'deals-title' },
            h('div', { class: 'app-section__header' },
              h('h2', { class: 'app-section__title', id: 'deals-title' }, 'Deals'),
              dealsTotal,
              addDeal),
            dealsSlot))));

    update();
    return { el, update, title: contact.name, nav: 'contacts' };
  }

  /* ---------------------------------------------------------------------------
     View: nothing at this address
     --------------------------------------------------------------------------- */
  function missingView(title, text, href, label) {
    const el = h('div', { class: 'app-page app-page--bounded' },
      h('h1', { class: 'app-page__title', tabindex: '-1' }, title),
      h('div', { class: 'ui-empty' },
        h('p', { class: 'ui-empty__text' }, text),
        linkButton({ label, icon: 'arrow-left', href })));
    return { el, update() {}, title: 'Not found', nav: null };
  }

  /* ---------------------------------------------------------------------------
     Router: #/pipeline, #/contacts, #/contacts/:id
     --------------------------------------------------------------------------- */
  let hasRendered = false;

  function buildView() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!parts.length || (parts[0] === 'pipeline' && parts.length === 1)) return pipelineView();
    if (parts[0] === 'contacts' && parts.length === 1) return contactsView();
    if (parts[0] === 'contacts' && parts.length === 2) return contactView(decodeURIComponent(parts[1]));
    return missingView('There’s no page at this address', 'Check the link, or start again from the pipeline.', '#/pipeline', 'Go to the pipeline');
  }

  function render() {
    closeModal({ instant: true });
    currentView = buildView();
    mount(viewRoot, currentView.el);
    document.title = currentView.title + ' · Daybook';

    document.querySelectorAll('.app-nav__link').forEach(link => {
      const current = link.dataset.nav === currentView.nav;
      link.classList.toggle('is-current', current);
      if (current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    window.scrollTo(0, 0);
    // After a navigation, move focus to the new page's title so it is announced. Not on first load.
    if (hasRendered) focusPageTitle();
    hasRendered = true;
  }

  // The skip link targets the main region without touching the hash the router reads
  document.querySelector('.app-shell__skip').addEventListener('click', event => {
    event.preventDefault();
    viewRoot.focus();
  });

  window.addEventListener('hashchange', render);
  render();
})();

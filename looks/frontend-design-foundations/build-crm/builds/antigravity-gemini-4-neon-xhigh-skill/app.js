(function () {
  'use strict';

  const STORAGE_KEY = 'alder-crm-state-v1';
  const THEME_KEY = 'alder-crm-theme';
  const SEED = window.ALDER_SEED;
  const IS_MAC = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');

  /* ========================================================================
     1. UNIFORM SINGLE-STROKE SVG ICON SET (1.5px stroke, 24x24 grid)
     ======================================================================== */
  const ICONS = {
    users: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    columns: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="14" rx="1"/></svg>',
    user: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    plus: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    x: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    alert: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
    clock: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    check: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    arrowLeft: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    arrowRight: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    phone: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    mail: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    calendar: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    note: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8M8 17h5"/></svg>',
    copy: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    more: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',
    sun: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    moon: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    move: '<svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>'
  };

  /* ========================================================================
     2. STATE & PERSISTENCE
     ======================================================================== */
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadPersistedData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.contacts) && Array.isArray(parsed.deals) && Array.isArray(parsed.activities)) {
          return { ...parsed, isDirty: true };
        }
      }
    } catch (e) {
      /* Ignore storage access errors under strict file:// policies */
    }
    return {
      contacts: clone(SEED.contacts),
      deals: clone(SEED.deals),
      activities: clone(SEED.activities),
      isDirty: false
    };
  }

  const loaded = loadPersistedData();

  const state = {
    today: SEED.today,
    currentUserId: SEED.currentUserId,
    team: SEED.team,
    stages: SEED.stages,
    contacts: loaded.contacts,
    deals: loaded.deals,
    activities: loaded.activities,
    isDirty: loaded.isDirty,

    /* Navigation & View Filters */
    route: { view: 'contacts', contactId: 'c-01' },
    activeContactId: 'c-01',
    returnTo: 'contacts',
    mountedView: null,

    contactFilters: {
      search: '',
      scope: 'all',     /* all | mine | followup | open-deal */
      ownerId: 'all',
      sort: 'followup'  /* followup | value | touched | name */
    },

    dealFilters: {
      search: '',
      ownerId: 'all',
      focus: 'all',     /* all | stalled | closing */
      showWon: false
    },

    contactView: {
      activityFilter: 'all',
      composerType: 'note',
      composerBody: '',
      composerOutcome: ''
    },

    openMenuId: null,
    draggingDealId: null,
    modalTriggerEl: null,
    toastTimer: null
  };

  function saveState() {
    state.isDirty = true;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          contacts: state.contacts,
          deals: state.deals,
          activities: state.activities
        })
      );
    } catch (e) {}
    updateResetButton();
  }

  function resetDemoData() {
    state.contacts = clone(SEED.contacts);
    state.deals = clone(SEED.deals);
    state.activities = clone(SEED.activities);
    state.isDirty = false;
    state.activeContactId = 'c-01';
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    updateResetButton();
    if (state.route.view === 'contact' && !getContact(state.route.contactId)) {
      navigate('#contact/c-01');
      return;
    }
    state.mountedView = null;
    renderAll();
    showToast('Restored original sample data.');
  }

  /* ========================================================================
     3. DOMAIN HELPERS & FORMATTING
     ======================================================================== */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function daysBetween(dateStrA, dateStrB) {
    if (!dateStrA || !dateStrB) return 0;
    const a = new Date(dateStrA + 'T00:00:00');
    const b = new Date(dateStrB + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }

  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount || 0);
  }

  function formatShortDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatFullDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function getOwner(ownerId) {
    return state.team.find((m) => m.id === ownerId) || state.team[0];
  }

  function getStage(stageId) {
    return state.stages.find((s) => s.id === stageId) || state.stages[0];
  }

  function getContact(contactId) {
    return state.contacts.find((c) => c.id === contactId) || null;
  }

  function getContactDeals(contactId) {
    return state.deals.filter((d) => d.contactId === contactId);
  }

  function getContactOpenValue(contactId) {
    return getContactDeals(contactId)
      .filter((d) => d.stage !== 'won')
      .reduce((sum, d) => sum + d.amount, 0);
  }

  function getContactWonValue(contactId) {
    return getContactDeals(contactId)
      .filter((d) => d.stage === 'won')
      .reduce((sum, d) => sum + d.amount, 0);
  }

  function getContactActivities(contactId) {
    return state.activities
      .filter((a) => a.contactId === contactId)
      .sort((a, b) => (b.date + ' ' + b.time).localeCompare(a.date + ' ' + a.time));
  }

  function getFollowUpStatus(contact) {
    if (!contact.nextStep || contact.nextStep.done || !contact.nextStep.dueDate) {
      return { kind: 'none', days: 0, label: 'None scheduled', summary: '' };
    }
    const overdueDays = daysBetween(contact.nextStep.dueDate, state.today);
    if (overdueDays > 0) {
      return {
        kind: 'overdue',
        days: overdueDays,
        label: 'Overdue ' + overdueDays + (overdueDays === 1 ? ' day' : ' days'),
        summary: contact.nextStep.summary
      };
    }
    if (overdueDays === 0) {
      return {
        kind: 'today',
        days: 0,
        label: 'Due today',
        summary: contact.nextStep.summary
      };
    }
    return {
      kind: 'upcoming',
      days: overdueDays,
      label: formatShortDate(contact.nextStep.dueDate),
      summary: contact.nextStep.summary
    };
  }

  function getDealAttention(deal) {
    if (deal.stage === 'won') {
      return { kind: 'won', label: 'Won ' + formatShortDate(deal.closeDate) };
    }
    const silentDays = daysBetween(deal.lastActivityDate, state.today);
    const pastClose = daysBetween(deal.closeDate, state.today);
    if (pastClose > 0) {
      return { kind: 'overdue', label: 'Close date passed' };
    }
    if (silentDays >= 14) {
      return { kind: 'stalled', label: 'Stalled ' + silentDays + 'd' };
    }
    return null;
  }

  function isDealStalled(deal) {
    if (deal.stage === 'won') return false;
    return daysBetween(deal.lastActivityDate, state.today) >= 14;
  }

  function isDealClosingSoon(deal) {
    if (deal.stage === 'won') return false;
    const until = daysBetween(state.today, deal.closeDate);
    return until <= 30;
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '??';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function pickTone(seedStr) {
    const tones = ['petrol', 'sage', 'ochre', 'plum', 'slate'];
    let hash = 0;
    for (let i = 0; i < seedStr.length; i += 1) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) % tones.length;
    }
    return tones[Math.abs(hash) % tones.length];
  }

  function nextId(prefix) {
    return prefix + '-' + Math.random().toString(36).slice(2, 8);
  }

  function announce(message) {
    const el = document.getElementById('sr-announcer');
    if (!el) return;
    el.textContent = '';
    requestAnimationFrame(() => {
      el.textContent = message;
    });
  }

  /* ========================================================================
     4. ROUTING & SHELL NAVIGATION
     ======================================================================== */
  function parseHash() {
    const raw = (window.location.hash || '').replace(/^#\/?/, '');
    if (raw === 'pipeline') {
      return { view: 'pipeline', contactId: state.activeContactId };
    }
    if (raw.startsWith('contact/')) {
      const id = decodeURIComponent(raw.slice('contact/'.length));
      if (getContact(id)) {
        return { view: 'contact', contactId: id };
      }
    }
    if (raw === 'contact') {
      const fallbackId = getContact(state.activeContactId) ? state.activeContactId : (state.contacts[0] ? state.contacts[0].id : null);
      if (fallbackId) {
        return { view: 'contact', contactId: fallbackId };
      }
    }
    return { view: 'contacts', contactId: state.activeContactId };
  }

  function navigate(hash, options) {
    const opts = options || {};
    if (opts.returnTo) {
      state.returnTo = opts.returnTo;
    }
    closeMobileNav();
    closeAllMenus();
    if (window.location.hash === hash) {
      handleRouteChange();
    } else {
      window.location.hash = hash;
    }
  }

  function handleRouteChange() {
    const next = parseHash();
    const prevView = state.route.view;
    const prevContact = state.route.contactId;
    state.route = next;
    if (next.view === 'contact' && next.contactId) {
      state.activeContactId = next.contactId;
      if (prevContact !== next.contactId) {
        state.contactView.activityFilter = 'all';
        state.contactView.composerBody = '';
        state.contactView.composerOutcome = '';
      }
    }
    if (prevView !== next.view || (next.view === 'contact' && prevContact !== next.contactId)) {
      state.mountedView = null;
    }
    renderAll();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ========================================================================
     5. RENDER NAVIGATION RAIL & TOPBAR
     ======================================================================== */
  function renderNavigation() {
    const primaryList = document.getElementById('primary-nav-list');
    const queueList = document.getElementById('queue-nav-list');
    const topbarLabel = document.getElementById('topbar-view-label');

    const openDeals = state.deals.filter((d) => d.stage !== 'won');
    const overdueContacts = state.contacts.filter((c) => getFollowUpStatus(c).kind === 'overdue');
    const stalledDeals = openDeals.filter((d) => isDealStalled(d));
    const currentContact = getContact(state.activeContactId) || state.contacts[0];

    const primaryItems = [
      {
        id: 'nav-contacts',
        href: '#contacts',
        icon: ICONS.users,
        label: 'Contacts',
        count: String(state.contacts.length),
        active: state.route.view === 'contacts'
      },
      {
        id: 'nav-pipeline',
        href: '#pipeline',
        icon: ICONS.columns,
        label: 'Deals pipeline',
        count: String(openDeals.length),
        active: state.route.view === 'pipeline'
      }
    ];

    if (currentContact) {
      primaryItems.push({
        id: 'nav-contact',
        href: '#contact/' + encodeURIComponent(currentContact.id),
        icon: ICONS.user,
        label: currentContact.name,
        count: 'Dossier',
        active: state.route.view === 'contact'
      });
    }

    primaryList.innerHTML = primaryItems
      .map((item) => {
        const activeClass = item.active ? ' is-active' : '';
        const ariaCurrent = item.active ? ' aria-current="page"' : '';
        return (
          '<li>' +
            '<a class="crm-nav__link' + activeClass + '" href="' + item.href + '"' + ariaCurrent + '>' +
              '<span class="crm-nav__link-main">' +
                item.icon +
                '<span class="crm-nav__link-label">' + escapeHtml(item.label) + '</span>' +
              '</span>' +
              '<span class="crm-nav__count">' + escapeHtml(item.count) + '</span>' +
            '</a>' +
          '</li>'
        );
      })
      .join('');

    queueList.innerHTML =
      '<li>' +
        '<button type="button" class="crm-nav__link" data-action="jump-overdue">' +
          '<span class="crm-nav__link-main">' +
            ICONS.alert +
            '<span class="crm-nav__link-label">Overdue follow-ups</span>' +
          '</span>' +
          '<span class="crm-nav__count' + (overdueContacts.length ? ' crm-nav__count--alert' : '') + '">' + overdueContacts.length + '</span>' +
        '</button>' +
      '</li>' +
      '<li>' +
        '<button type="button" class="crm-nav__link" data-action="jump-stalled">' +
          '<span class="crm-nav__link-main">' +
            ICONS.clock +
            '<span class="crm-nav__link-label">Stalled deals</span>' +
          '</span>' +
          '<span class="crm-nav__count' + (stalledDeals.length ? ' crm-nav__count--warning' : '') + '">' + stalledDeals.length + '</span>' +
        '</button>' +
      '</li>';

    if (topbarLabel) {
      if (state.route.view === 'pipeline') {
        topbarLabel.textContent = 'Pipeline';
      } else if (state.route.view === 'contact') {
        topbarLabel.textContent = 'Dossier';
      } else {
        topbarLabel.textContent = 'Contacts';
      }
    }

    updateResetButton();
    updateThemeButton();
  }

  function updateResetButton() {
    const wrap = document.getElementById('reset-demo-wrap');
    if (!wrap) return;
    if (state.isDirty) {
      wrap.hidden = false;
      wrap.classList.remove('is-hidden');
    } else {
      wrap.hidden = true;
      wrap.classList.add('is-hidden');
    }
  }

  /* ========================================================================
     6. VIEW 1: CONTACTS DIRECTORY
     ======================================================================== */
  function getFilteredContacts() {
    const f = state.contactFilters;
    const query = f.search.trim().toLowerCase();

    const list = state.contacts.filter((c) => {
      if (f.scope === 'mine' && c.ownerId !== state.currentUserId) return false;
      if (f.scope === 'followup') {
        const status = getFollowUpStatus(c).kind;
        if (status !== 'overdue' && status !== 'today') return false;
      }
      if (f.scope === 'open-deal' && getContactOpenValue(c.id) <= 0) return false;
      if (f.ownerId !== 'all' && c.ownerId !== f.ownerId) return false;
      if (query) {
        const hay = [c.name, c.company, c.title, c.email, c.location].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (f.sort === 'value') {
        return getContactOpenValue(b.id) - getContactOpenValue(a.id) || a.name.localeCompare(b.name);
      }
      if (f.sort === 'touched') {
        return (b.lastTouched || '').localeCompare(a.lastTouched || '');
      }
      if (f.sort === 'name') {
        return a.name.localeCompare(b.name);
      }
      /* Default: prioritize overdue, then today, then soonest upcoming, then none */
      const rank = { overdue: 0, today: 1, upcoming: 2, none: 3 };
      const sa = getFollowUpStatus(a);
      const sb = getFollowUpStatus(b);
      if (rank[sa.kind] !== rank[sb.kind]) return rank[sa.kind] - rank[sb.kind];
      if (sa.kind === 'overdue') return sb.days - sa.days;
      if (a.nextStep && b.nextStep && a.nextStep.dueDate && b.nextStep.dueDate) {
        return a.nextStep.dueDate.localeCompare(b.nextStep.dueDate);
      }
      return getContactOpenValue(b.id) - getContactOpenValue(a.id);
    });

    return list;
  }

  function renderContactsView() {
    const main = document.getElementById('main-content');
    const overdueCount = state.contacts.filter((c) => getFollowUpStatus(c).kind === 'overdue').length;
    const activeTotal = state.deals.filter((d) => d.stage !== 'won').reduce((s, d) => s + d.amount, 0);
    const summaryText =
      state.contacts.length + ' contacts · ' +
      overdueCount + ' overdue follow-' + (overdueCount === 1 ? 'up' : 'ups') + ' · ' +
      formatCurrency(activeTotal) + ' active pipeline';

    if (state.mountedView !== 'contacts') {
      const ownerOptions =
        '<option value="all">All reps</option>' +
        state.team.map((m) => '<option value="' + m.id + '">' + escapeHtml(m.name) + '</option>').join('');

      main.innerHTML =
        '<section class="layout-stack layout-stack--loose" aria-labelledby="contacts-heading">' +
          '<header class="crm-header">' +
            '<div class="crm-header__intro">' +
              '<h1 class="crm-header__title" id="contacts-heading">Contacts</h1>' +
              '<p class="crm-header__summary" id="contacts-summary">' + escapeHtml(summaryText) + '</p>' +
            '</div>' +
            '<div class="crm-header__actions">' +
              '<button type="button" class="ui-button ui-button--primary" data-action="open-new-contact">' +
                ICONS.plus + '<span>Add contact</span>' +
              '</button>' +
            '</div>' +
          '</header>' +

          '<div class="contact-toolbar">' +
            '<div class="ui-tabs" role="tablist" aria-label="Filter contacts by status" id="contact-scope-tabs">' +
              renderScopeTab('all', 'All contacts') +
              renderScopeTab('mine', 'Assigned to Maya') +
              renderScopeTab('followup', 'Needs follow-up') +
              renderScopeTab('open-deal', 'Active deal') +
            '</div>' +

            '<div class="contact-toolbar__row">' +
              '<div class="contact-toolbar__search">' +
                '<div class="ui-search ui-surface ui-surface--elevation-1">' +
                  '<span class="ui-search__icon">' + ICONS.search + '</span>' +
                  '<label class="ui-sr-only" for="contact-search-input">Search contacts</label>' +
                  '<input class="ui-search__input" id="contact-search-input" type="search" autocomplete="off" spellcheck="false" placeholder="Search name, company, or email…" value="' + escapeHtml(state.contactFilters.search) + '">' +
                  '<button type="button" class="ui-search__clear is-hidden" id="contact-search-clear" aria-label="Clear search" hidden>' + ICONS.x + '</button>' +
                  '<kbd class="ui-search__key" aria-hidden="true">/</kbd>' +
                '</div>' +
              '</div>' +

              '<div class="contact-toolbar__controls">' +
                '<div class="ui-field ui-field--inline">' +
                  '<label class="ui-field__label" for="contact-owner-filter">Owner</label>' +
                  '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
                    '<select class="ui-field__select" id="contact-owner-filter">' + ownerOptions + '</select>' +
                  '</div>' +
                '</div>' +

                '<div class="ui-field ui-field--inline">' +
                  '<label class="ui-field__label" for="contact-sort-select">Sort</label>' +
                  '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
                    '<select class="ui-field__select" id="contact-sort-select">' +
                      '<option value="followup">Next follow-up</option>' +
                      '<option value="value">Pipeline value</option>' +
                      '<option value="touched">Last touched</option>' +
                      '<option value="name">Name (A–Z)</option>' +
                    '</select>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div id="contacts-table-host"></div>' +
        '</section>';

      state.mountedView = 'contacts';
      bindContactsControls();
    }

    /* Update dynamic elements without disrupting search input focus */
    const summaryEl = document.getElementById('contacts-summary');
    if (summaryEl) summaryEl.textContent = summaryText;

    const searchInput = document.getElementById('contact-search-input');
    const clearBtn = document.getElementById('contact-search-clear');
    if (searchInput && document.activeElement !== searchInput) {
      searchInput.value = state.contactFilters.search;
    }
    if (clearBtn) {
      const hasSearch = state.contactFilters.search.length > 0;
      clearBtn.hidden = !hasSearch;
      clearBtn.classList.toggle('is-hidden', !hasSearch);
    }

    const ownerSel = document.getElementById('contact-owner-filter');
    if (ownerSel) ownerSel.value = state.contactFilters.ownerId;
    const sortSel = document.getElementById('contact-sort-select');
    if (sortSel) sortSel.value = state.contactFilters.sort;

    document.querySelectorAll('#contact-scope-tabs .ui-tabs__tab').forEach((btn) => {
      const selected = btn.getAttribute('data-scope') === state.contactFilters.scope;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
    });

    renderContactsTableBody();
  }

  function renderScopeTab(scope, label) {
    const selected = state.contactFilters.scope === scope;
    return (
      '<button type="button" role="tab" class="ui-tabs__tab' + (selected ? ' is-selected' : '') + '" ' +
      'aria-selected="' + (selected ? 'true' : 'false') + '" tabindex="' + (selected ? '0' : '-1') + '" ' +
      'data-action="set-contact-scope" data-scope="' + scope + '">' +
        escapeHtml(label) +
      '</button>'
    );
  }

  function bindContactsControls() {
    const searchInput = document.getElementById('contact-search-input');
    const clearBtn = document.getElementById('contact-search-clear');
    const ownerSel = document.getElementById('contact-owner-filter');
    const sortSel = document.getElementById('contact-sort-select');
    const tablist = document.getElementById('contact-scope-tabs');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.contactFilters.search = e.target.value;
        const hasSearch = state.contactFilters.search.length > 0;
        clearBtn.hidden = !hasSearch;
        clearBtn.classList.toggle('is-hidden', !hasSearch);
        renderContactsTableBody();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.contactFilters.search = '';
        searchInput.value = '';
        clearBtn.hidden = true;
        clearBtn.classList.add('is-hidden');
        renderContactsTableBody();
        searchInput.focus();
      });
    }

    if (ownerSel) {
      ownerSel.addEventListener('change', (e) => {
        state.contactFilters.ownerId = e.target.value;
        renderContactsTableBody();
      });
    }

    if (sortSel) {
      sortSel.addEventListener('change', (e) => {
        state.contactFilters.sort = e.target.value;
        renderContactsTableBody();
      });
    }

    if (tablist) {
      tablist.addEventListener('keydown', (e) => {
        const tabs = Array.from(tablist.querySelectorAll('.ui-tabs__tab'));
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') nextIdx = 0;
        if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          const target = tabs[nextIdx];
          state.contactFilters.scope = target.getAttribute('data-scope');
          renderContactsView();
          target.focus();
        }
      });
    }
  }

  function renderContactsTableBody() {
    const host = document.getElementById('contacts-table-host');
    if (!host) return;
    const contacts = getFilteredContacts();

    if (contacts.length === 0) {
      const activeSearch = state.contactFilters.search.trim();
      const reason = activeSearch
        ? 'No contacts match “' + activeSearch + '” under the current filter.'
        : 'No contacts match the active owner or status filter.';
      host.innerHTML =
        '<div class="ui-empty">' +
          '<h2 class="ui-empty__title">No matching contacts</h2>' +
          '<p class="ui-empty__body">' + escapeHtml(reason) + '</p>' +
          '<div class="layout-cluster layout-cluster--tight">' +
            '<button type="button" class="ui-button ui-button--secondary" data-action="clear-contact-filters">Reset filters</button>' +
            '<button type="button" class="ui-button ui-button--primary" data-action="open-new-contact">Add contact</button>' +
          '</div>' +
        '</div>';
      return;
    }

    const rowsHtml = contacts.map((c) => {
      const owner = getOwner(c.ownerId);
      const deals = getContactDeals(c.id);
      const openDeals = deals.filter((d) => d.stage !== 'won');
      const openValue = openDeals.reduce((s, d) => s + d.amount, 0);
      const wonDeals = deals.filter((d) => d.stage === 'won');
      const follow = getFollowUpStatus(c);

      let dealSummaryHtml = '<span class="contact-table__muted">No open deals</span>';
      if (openDeals.length > 0) {
        const primaryDeal = openDeals.slice().sort((a, b) => b.amount - a.amount)[0];
        const extra = openDeals.length > 1 ? ' · +' + (openDeals.length - 1) + ' more' : '';
        dealSummaryHtml =
          '<div class="contact-table__deal">' +
            '<span class="contact-table__deal-stage">' + escapeHtml(getStage(primaryDeal.stage).label) + '</span>' +
            '<span class="contact-table__deal-count">' + openDeals.length + (openDeals.length === 1 ? ' open deal' : ' open deals') + extra + '</span>' +
          '</div>';
      } else if (wonDeals.length > 0) {
        dealSummaryHtml =
          '<div class="contact-table__deal">' +
            '<span class="contact-table__deal-stage">Customer</span>' +
            '<span class="contact-table__deal-count">' + formatCurrency(wonDeals.reduce((s, d) => s + d.amount, 0)) + ' closed won</span>' +
          '</div>';
      }

      let followHtml = '<span class="contact-table__muted">None scheduled</span>';
      if (follow.kind === 'overdue') {
        followHtml =
          '<div class="contact-table__followup">' +
            '<div><span class="ui-badge ui-badge--danger">' + ICONS.alert + '<span>' + escapeHtml(follow.label) + '</span></span></div>' +
            '<span class="contact-table__followup-text">' + escapeHtml(follow.summary) + '</span>' +
          '</div>';
      } else if (follow.kind === 'today') {
        followHtml =
          '<div class="contact-table__followup">' +
            '<div><span class="ui-badge ui-badge--accent">' + ICONS.calendar + '<span>Due today</span></span></div>' +
            '<span class="contact-table__followup-text">' + escapeHtml(follow.summary) + '</span>' +
          '</div>';
      } else if (follow.kind === 'upcoming') {
        followHtml =
          '<div class="contact-table__followup">' +
            '<span class="contact-table__deal-stage">' + escapeHtml(follow.label) + '</span>' +
            '<span class="contact-table__followup-text">' + escapeHtml(follow.summary) + '</span>' +
          '</div>';
      }

      return (
        '<tr class="contact-table__row">' +
          '<td class="contact-table__cell contact-table__cell--person">' +
            '<div class="contact-table__person">' +
              '<span class="ui-avatar ui-avatar--md ui-avatar--tone-' + c.tone + '" aria-hidden="true">' + escapeHtml(c.initials) + '</span>' +
              '<div class="contact-table__person-text">' +
                '<a class="contact-table__name" href="#contact/' + encodeURIComponent(c.id) + '" data-action="open-contact" data-contact-id="' + c.id + '" data-return-to="contacts">' +
                  escapeHtml(c.name) +
                '</a>' +
                '<span class="contact-table__sub">' + escapeHtml(c.title + ' · ' + c.company) + '</span>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td class="contact-table__cell contact-table__cell--owner">' + escapeHtml(owner.name) + '</td>' +
          '<td class="contact-table__cell contact-table__cell--stage">' + dealSummaryHtml + '</td>' +
          '<td class="contact-table__cell contact-table__cell--numeric contact-table__cell--value">' +
            (openValue > 0 ? formatCurrency(openValue) : '<span class="contact-table__muted">—</span>') +
          '</td>' +
          '<td class="contact-table__cell contact-table__cell--followup">' + followHtml + '</td>' +
          '<td class="contact-table__cell contact-table__cell--numeric contact-table__cell--touched">' +
            '<span class="contact-table__muted">' + formatShortDate(c.lastTouched) + '</span>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    host.innerHTML =
      '<table class="contact-table">' +
        '<thead class="contact-table__head">' +
          '<tr>' +
            '<th class="contact-table__th contact-table__th--person" scope="col">Contact &amp; company</th>' +
            '<th class="contact-table__th contact-table__th--owner" scope="col">Owner</th>' +
            '<th class="contact-table__th contact-table__th--stage" scope="col">Stage</th>' +
            '<th class="contact-table__th contact-table__th--value" scope="col">Open value</th>' +
            '<th class="contact-table__th contact-table__th--followup" scope="col">Next follow-up</th>' +
            '<th class="contact-table__th contact-table__th--touched" scope="col">Last touch</th>' +
          '</tr>' +
        '</thead>' +
        '<tbody class="contact-table__body">' + rowsHtml + '</tbody>' +
      '</table>';
  }

  /* ========================================================================
     7. VIEW 2: DEALS PIPELINE
     ======================================================================== */
  function getFilteredDeals() {
    const f = state.dealFilters;
    const query = f.search.trim().toLowerCase();

    return state.deals.filter((d) => {
      if (!f.showWon && d.stage === 'won') return false;
      if (f.ownerId !== 'all' && d.ownerId !== f.ownerId) return false;
      if (f.focus === 'stalled' && !isDealStalled(d)) return false;
      if (f.focus === 'closing' && !isDealClosingSoon(d)) return false;
      if (query) {
        const contact = getContact(d.contactId);
        const hay = [d.title, d.company, contact ? contact.name : '', d.notes].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function renderPipelineView() {
    const main = document.getElementById('main-content');

    if (state.mountedView !== 'pipeline') {
      const ownerOptions =
        '<option value="all">All reps</option>' +
        state.team.map((m) => '<option value="' + m.id + '">' + escapeHtml(m.name) + '</option>').join('');

      main.innerHTML =
        '<section class="layout-stack layout-stack--loose" aria-labelledby="pipeline-heading">' +
          '<header class="crm-header">' +
            '<div class="crm-header__intro">' +
              '<h1 class="crm-header__title" id="pipeline-heading">Deals pipeline</h1>' +
              '<p class="crm-header__summary" id="pipeline-summary"></p>' +
            '</div>' +
            '<div class="crm-header__actions">' +
              '<button type="button" class="ui-button ui-button--primary" data-action="open-new-deal">' +
                ICONS.plus + '<span>New deal</span>' +
              '</button>' +
            '</div>' +
          '</header>' +

          '<div class="crm-ledger" id="pipeline-ledger"></div>' +

          '<div class="deal-toolbar">' +
            '<div class="deal-toolbar__search">' +
              '<div class="ui-search ui-surface ui-surface--elevation-1">' +
                '<span class="ui-search__icon">' + ICONS.search + '</span>' +
                '<label class="ui-sr-only" for="deal-search-input">Search deals</label>' +
                '<input class="ui-search__input" id="deal-search-input" type="search" autocomplete="off" spellcheck="false" placeholder="Search deal, account, or contact…" value="' + escapeHtml(state.dealFilters.search) + '">' +
                '<button type="button" class="ui-search__clear is-hidden" id="deal-search-clear" aria-label="Clear search" hidden>' + ICONS.x + '</button>' +
                '<kbd class="ui-search__key" aria-hidden="true">/</kbd>' +
              '</div>' +
            '</div>' +

            '<div class="deal-toolbar__controls">' +
              '<div class="ui-field ui-field--inline">' +
                '<label class="ui-field__label" for="deal-owner-filter">Owner</label>' +
                '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
                  '<select class="ui-field__select" id="deal-owner-filter">' + ownerOptions + '</select>' +
                '</div>' +
              '</div>' +

              '<div class="ui-field ui-field--inline">' +
                '<label class="ui-field__label" for="deal-focus-filter">Focus</label>' +
                '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
                  '<select class="ui-field__select" id="deal-focus-filter">' +
                    '<option value="all">All deals</option>' +
                    '<option value="stalled">Stalled (&gt; 14 days)</option>' +
                    '<option value="closing">Closing in 30 days</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +

              '<label class="deal-toolbar__toggle">' +
                '<input type="checkbox" class="deal-toolbar__checkbox" id="deal-show-won">' +
                '<span id="deal-show-won-label">Show closed won</span>' +
              '</label>' +
            '</div>' +
          '</div>' +

          '<div class="deal-pipeline" id="pipeline-board-host"></div>' +
        '</section>';

      state.mountedView = 'pipeline';
      bindPipelineControls();
    }

    const searchInput = document.getElementById('deal-search-input');
    const clearBtn = document.getElementById('deal-search-clear');
    if (searchInput && document.activeElement !== searchInput) {
      searchInput.value = state.dealFilters.search;
    }
    if (clearBtn) {
      const hasSearch = state.dealFilters.search.length > 0;
      clearBtn.hidden = !hasSearch;
      clearBtn.classList.toggle('is-hidden', !hasSearch);
    }

    const ownerSel = document.getElementById('deal-owner-filter');
    if (ownerSel) ownerSel.value = state.dealFilters.ownerId;
    const focusSel = document.getElementById('deal-focus-filter');
    if (focusSel) focusSel.value = state.dealFilters.focus;
    const showWonBox = document.getElementById('deal-show-won');
    if (showWonBox) showWonBox.checked = state.dealFilters.showWon;
    const wonCount = state.deals.filter((d) => d.stage === 'won').length;
    const showWonLabel = document.getElementById('deal-show-won-label');
    if (showWonLabel) showWonLabel.textContent = 'Show closed won (' + wonCount + ')';

    renderPipelineBoard();
  }

  function bindPipelineControls() {
    const searchInput = document.getElementById('deal-search-input');
    const clearBtn = document.getElementById('deal-search-clear');
    const ownerSel = document.getElementById('deal-owner-filter');
    const focusSel = document.getElementById('deal-focus-filter');
    const showWonBox = document.getElementById('deal-show-won');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.dealFilters.search = e.target.value;
        const hasSearch = state.dealFilters.search.length > 0;
        clearBtn.hidden = !hasSearch;
        clearBtn.classList.toggle('is-hidden', !hasSearch);
        renderPipelineBoard();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.dealFilters.search = '';
        searchInput.value = '';
        clearBtn.hidden = true;
        clearBtn.classList.add('is-hidden');
        renderPipelineBoard();
        searchInput.focus();
      });
    }

    if (ownerSel) {
      ownerSel.addEventListener('change', (e) => {
        state.dealFilters.ownerId = e.target.value;
        renderPipelineBoard();
      });
    }

    if (focusSel) {
      focusSel.addEventListener('change', (e) => {
        state.dealFilters.focus = e.target.value;
        renderPipelineBoard();
      });
    }

    if (showWonBox) {
      showWonBox.addEventListener('change', (e) => {
        state.dealFilters.showWon = e.target.checked;
        renderPipelineBoard();
      });
    }
  }

  function renderPipelineBoard() {
    const summaryEl = document.getElementById('pipeline-summary');
    const ledgerEl = document.getElementById('pipeline-ledger');
    const host = document.getElementById('pipeline-board-host');
    if (!host || !ledgerEl) return;

    const filtered = getFilteredDeals();
    const scopedOpen = filtered.filter((d) => d.stage !== 'won');
    const weightedTotal = scopedOpen.reduce((sum, d) => sum + Math.round(d.amount * getStage(d.stage).probability), 0);
    const openTotal = scopedOpen.reduce((sum, d) => sum + d.amount, 0);
    const closingSoon = scopedOpen.filter((d) => isDealClosingSoon(d));
    const closingTotal = closingSoon.reduce((sum, d) => sum + d.amount, 0);
    const stalled = scopedOpen.filter((d) => isDealStalled(d));
    const stalledTotal = stalled.reduce((sum, d) => sum + d.amount, 0);

    if (summaryEl) {
      summaryEl.textContent =
        scopedOpen.length + ' open ' + (scopedOpen.length === 1 ? 'deal' : 'deals') +
        ' · Drag cards or use Move to update stage';
    }

    ledgerEl.innerHTML =
      '<div class="crm-ledger__item">' +
        '<span class="crm-ledger__label">Weighted forecast</span>' +
        '<span class="crm-ledger__value">' + formatCurrency(weightedTotal) + '</span>' +
        '<span class="crm-ledger__note">Stage-weighted open value</span>' +
      '</div>' +
      '<div class="crm-ledger__item">' +
        '<span class="crm-ledger__label">Open pipeline</span>' +
        '<span class="crm-ledger__value">' + formatCurrency(openTotal) + '</span>' +
        '<span class="crm-ledger__note">' + scopedOpen.length + ' active opportunities</span>' +
      '</div>' +
      '<div class="crm-ledger__item">' +
        '<span class="crm-ledger__label">Closing within 30 days</span>' +
        '<span class="crm-ledger__value">' + formatCurrency(closingTotal) + '</span>' +
        '<span class="crm-ledger__note">' + closingSoon.length + (closingSoon.length === 1 ? ' deal' : ' deals') + ' due by Dec 28</span>' +
      '</div>' +
      '<div class="crm-ledger__item">' +
        '<span class="crm-ledger__label">Stalled (&gt; 14 days quiet)</span>' +
        '<span class="crm-ledger__value' + (stalled.length > 0 ? ' crm-ledger__value--warning' : '') + '">' + stalled.length + '</span>' +
        '<span class="crm-ledger__note">' + (stalled.length > 0 ? formatCurrency(stalledTotal) + ' at risk' : 'All deals active') + '</span>' +
      '</div>';

    if (filtered.length === 0) {
      host.innerHTML =
        '<div class="ui-empty">' +
          '<h2 class="ui-empty__title">No deals match these filters</h2>' +
          '<p class="ui-empty__body">Clear the search query or switch owner and focus filters to view the full board.</p>' +
          '<div class="layout-cluster layout-cluster--tight">' +
            '<button type="button" class="ui-button ui-button--secondary" data-action="clear-deal-filters">Reset filters</button>' +
            '<button type="button" class="ui-button ui-button--primary" data-action="open-new-deal">New deal</button>' +
          '</div>' +
        '</div>';
      return;
    }

    const visibleStages = state.dealFilters.showWon
      ? state.stages
      : state.stages.filter((s) => s.id !== 'won');

    const columnsHtml = visibleStages
      .map((stage) => {
        const deals = filtered
          .filter((d) => d.stage === stage.id)
          .sort((a, b) => b.amount - a.amount);
        const stageTotal = deals.reduce((s, d) => s + d.amount, 0);

        const cardsHtml =
          deals.length === 0
            ? '<div class="deal-column__empty">No deals in ' + escapeHtml(stage.label) + '.</div>'
            : deals.map((deal) => renderDealCard(deal)).join('');

        return (
          '<section class="deal-column" data-stage-column="' + stage.id + '" aria-label="' + escapeHtml(stage.label) + ' stage">' +
            '<header class="deal-column__header">' +
              '<div class="deal-column__title-row">' +
                '<h2 class="deal-column__title">' + escapeHtml(stage.label) + '</h2>' +
                '<span class="deal-column__count">' + deals.length + '</span>' +
              '</div>' +
              '<div class="deal-column__meta">' +
                '<span class="deal-column__total">' + formatCurrency(stageTotal) + '</span>' +
                '<span class="deal-column__prob">' + Math.round(stage.probability * 100) + '%</span>' +
              '</div>' +
            '</header>' +
            '<div class="deal-column__list">' + cardsHtml + '</div>' +
          '</section>'
        );
      })
      .join('');

    host.innerHTML = '<div class="deal-pipeline__track">' + columnsHtml + '</div>';
    bindPipelineDragAndDrop();
  }

  function renderDealCard(deal) {
    const contact = getContact(deal.contactId);
    const owner = getOwner(deal.ownerId);
    const attention = getDealAttention(deal);
    const menuId = 'move-deal-' + deal.id;
    const isMenuOpen = state.openMenuId === menuId;

    let signalHtml = '';
    if (attention) {
      if (attention.kind === 'overdue') {
        signalHtml = '<div class="deal-card__signal"><span class="ui-badge ui-badge--danger">' + ICONS.alert + '<span>' + escapeHtml(attention.label) + '</span></span></div>';
      } else if (attention.kind === 'stalled') {
        signalHtml = '<div class="deal-card__signal"><span class="ui-badge ui-badge--warning">' + ICONS.clock + '<span>' + escapeHtml(attention.label) + '</span></span></div>';
      } else if (attention.kind === 'won') {
        signalHtml = '<div class="deal-card__signal"><span class="ui-badge ui-badge--success">' + ICONS.check + '<span>' + escapeHtml(attention.label) + '</span></span></div>';
      }
    }

    const stageMenuItems = state.stages
      .map((s) => {
        const isCurrent = s.id === deal.stage;
        return (
          '<button type="button" role="menuitem" class="ui-menu__item' + (isCurrent ? ' is-active' : '') + '" ' +
            'data-action="move-deal-stage" data-deal-id="' + deal.id + '" data-stage-id="' + s.id + '">' +
            '<span>' + escapeHtml(s.label) + '</span>' +
            (isCurrent ? ICONS.check : '') +
          '</button>'
        );
      })
      .join('');

    return (
      '<article class="ui-surface ui-surface--elevation-1" draggable="true" data-deal-card="' + deal.id + '">' +
        '<div class="deal-card">' +
          '<div class="deal-card__header">' +
            '<h3 class="deal-card__title">' + escapeHtml(deal.title) + '</h3>' +
            '<span class="deal-card__company">' + escapeHtml(deal.company) + '</span>' +
          '</div>' +

          '<div class="deal-card__figures">' +
            '<span class="deal-card__amount">' + formatCurrency(deal.amount) + '</span>' +
            '<span class="deal-card__close">Close ' + formatShortDate(deal.closeDate) + '</span>' +
          '</div>' +

          signalHtml +

          '<div class="deal-card__footer">' +
            (contact
              ? '<a class="deal-card__contact" href="#contact/' + encodeURIComponent(contact.id) + '" data-action="open-contact" data-contact-id="' + contact.id + '" data-return-to="pipeline">' + escapeHtml(contact.name) + '</a>'
              : '<span class="contact-table__muted">Unassigned contact</span>') +
            '<div class="deal-card__controls">' +
              '<span class="ui-avatar ui-avatar--sm ui-avatar--tone-' + owner.tone + '" title="Owner: ' + escapeHtml(owner.name) + '" aria-label="Owner: ' + escapeHtml(owner.name) + '">' + escapeHtml(owner.initials) + '</span>' +
              '<div class="ui-menu">' +
                '<button type="button" class="ui-button ui-button--ghost ui-button--compact" ' +
                  'aria-haspopup="menu" aria-expanded="' + (isMenuOpen ? 'true' : 'false') + '" ' +
                  'aria-label="Move ' + escapeHtml(deal.title) + ' to another stage" ' +
                  'data-action="toggle-menu" data-menu-id="' + menuId + '">' +
                  ICONS.move + '<span>Move</span>' +
                '</button>' +
                '<div class="ui-menu__popover' + (isMenuOpen ? ' is-open' : '') + '" data-menu-panel="' + menuId + '">' +
                  '<div class="ui-surface ui-surface--elevation-3">' +
                    '<div class="ui-menu__list" role="menu">' + stageMenuItems + '</div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function bindPipelineDragAndDrop() {
    document.querySelectorAll('[data-deal-card]').forEach((cardEl) => {
      cardEl.addEventListener('dragstart', (e) => {
        const dealId = cardEl.getAttribute('data-deal-card');
        state.draggingDealId = dealId;
        const inner = cardEl.querySelector('.deal-card');
        if (inner) inner.classList.add('is-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', dealId);
        }
      });

      cardEl.addEventListener('dragend', () => {
        state.draggingDealId = null;
        const inner = cardEl.querySelector('.deal-card');
        if (inner) inner.classList.remove('is-dragging');
        document.querySelectorAll('.deal-column.is-drop-target').forEach((col) => {
          col.classList.remove('is-drop-target');
        });
      });
    });

    document.querySelectorAll('[data-stage-column]').forEach((colEl) => {
      colEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        colEl.classList.add('is-drop-target');
      });

      colEl.addEventListener('dragleave', (e) => {
        if (!colEl.contains(e.relatedTarget)) {
          colEl.classList.remove('is-drop-target');
        }
      });

      colEl.addEventListener('drop', (e) => {
        e.preventDefault();
        colEl.classList.remove('is-drop-target');
        const targetStage = colEl.getAttribute('data-stage-column');
        const dealId = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || state.draggingDealId;
        if (dealId && targetStage) {
          moveDealToStage(dealId, targetStage);
        }
      });
    });
  }

  function moveDealToStage(dealId, targetStageId) {
    const deal = state.deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === targetStageId) return;

    const prevStage = deal.stage;
    const prevDate = deal.lastActivityDate;
    deal.stage = targetStageId;
    deal.lastActivityDate = state.today;
    closeAllMenus();
    saveState();
    renderAll();

    const stageLabel = getStage(targetStageId).label;
    announce('Moved ' + deal.title + ' to ' + stageLabel);
    showToast('Moved “' + deal.title + '” to ' + stageLabel + '.', {
      actionLabel: 'Undo',
      onAction: () => {
        deal.stage = prevStage;
        deal.lastActivityDate = prevDate;
        saveState();
        renderAll();
        announce('Reverted ' + deal.title + ' to ' + getStage(prevStage).label);
      }
    });
  }

  /* ========================================================================
     8. VIEW 3: SINGLE CONTACT PAGE (CONTACT DOSSIER)
     ======================================================================== */
  function renderContactDetailView() {
    const main = document.getElementById('main-content');
    const contact = getContact(state.route.contactId);
    if (!contact) {
      main.innerHTML =
        '<div class="ui-empty">' +
          '<h1 class="ui-empty__title">Contact not found</h1>' +
          '<p class="ui-empty__body">This contact may have been removed from the directory.</p>' +
          '<a class="ui-button ui-button--primary" href="#contacts">Return to contacts</a>' +
        '</div>';
      return;
    }

    const idx = state.contacts.findIndex((c) => c.id === contact.id);
    const prevContact = state.contacts[(idx - 1 + state.contacts.length) % state.contacts.length];
    const nextContact = state.contacts[(idx + 1) % state.contacts.length];

    const deals = getContactDeals(contact.id);
    const allActivities = getContactActivities(contact.id);
    const filteredActivities = state.contactView.activityFilter === 'all'
      ? allActivities
      : allActivities.filter((a) => a.type === state.contactView.activityFilter);

    const openValue = getContactOpenValue(contact.id);
    const wonValue = getContactWonValue(contact.id);
    const follow = getFollowUpStatus(contact);
    const moreMenuId = 'contact-more-' + contact.id;
    const isMoreOpen = state.openMenuId === moreMenuId;

    const backHref = state.returnTo === 'pipeline' ? '#pipeline' : '#contacts';
    const backLabel = state.returnTo === 'pipeline' ? 'Back to Deals pipeline' : 'Back to Contacts';

    const bannerHtml = renderContactFollowUpBanner(contact, follow);
    const dealsHtml = renderContactDealsSection(contact, deals);
    const activityHtml = renderContactActivitySection(contact, allActivities, filteredActivities);
    const factsHtml = renderContactFactsSidebar(contact, openValue, wonValue, allActivities.length);

    main.innerHTML =
      '<article class="contact-dossier" aria-labelledby="dossier-name">' +
        '<div class="contact-dossier__nav">' +
          '<a class="contact-dossier__crumb" href="' + backHref + '">' +
            ICONS.arrowLeft + '<span>' + backLabel + '</span>' +
          '</a>' +
          '<div class="contact-dossier__stepper">' +
            '<span>' + (idx + 1) + ' of ' + state.contacts.length + '</span>' +
            '<a class="ui-button ui-button--ghost ui-button--compact" href="#contact/' + encodeURIComponent(prevContact.id) + '" aria-label="Previous contact: ' + escapeHtml(prevContact.name) + '">' +
              ICONS.arrowLeft + '<span>Prev</span>' +
            '</a>' +
            '<a class="ui-button ui-button--ghost ui-button--compact" href="#contact/' + encodeURIComponent(nextContact.id) + '" aria-label="Next contact: ' + escapeHtml(nextContact.name) + '">' +
              '<span>Next</span>' + ICONS.arrowRight +
            '</a>' +
          '</div>' +
        '</div>' +

        '<header class="contact-dossier__hero">' +
          '<div class="contact-dossier__identity">' +
            '<span class="ui-avatar ui-avatar--lg ui-avatar--tone-' + contact.tone + '" aria-hidden="true">' + escapeHtml(contact.initials) + '</span>' +
            '<div>' +
              '<h1 class="contact-dossier__name" id="dossier-name">' + escapeHtml(contact.name) + '</h1>' +
              '<p class="contact-dossier__role">' + escapeHtml(contact.title + ' · ' + contact.company) + '</p>' +
            '</div>' +
          '</div>' +

          '<div class="contact-dossier__actions">' +
            '<button type="button" class="ui-button ui-button--primary" data-action="focus-composer">' +
              ICONS.plus + '<span>Log activity</span>' +
            '</button>' +
            '<button type="button" class="ui-button ui-button--secondary" data-action="open-edit-contact" data-contact-id="' + contact.id + '">Edit contact</button>' +
            '<button type="button" class="ui-button ui-button--secondary" data-action="open-new-deal" data-contact-id="' + contact.id + '">New deal</button>' +
            '<div class="ui-menu">' +
              '<button type="button" class="ui-button ui-button--secondary ui-button--icon" ' +
                'aria-haspopup="menu" aria-expanded="' + (isMoreOpen ? 'true' : 'false') + '" ' +
                'aria-label="More actions for ' + escapeHtml(contact.name) + '" ' +
                'data-action="toggle-menu" data-menu-id="' + moreMenuId + '">' +
                ICONS.more +
              '</button>' +
              '<div class="ui-menu__popover' + (isMoreOpen ? ' is-open' : '') + '" data-menu-panel="' + moreMenuId + '">' +
                '<div class="ui-surface ui-surface--elevation-3">' +
                  '<div class="ui-menu__list" role="menu">' +
                    '<button type="button" role="menuitem" class="ui-menu__item" data-action="open-reschedule" data-contact-id="' + contact.id + '">Schedule follow-up</button>' +
                    '<div class="ui-menu__divider" role="separator"></div>' +
                    '<button type="button" role="menuitem" class="ui-menu__item ui-menu__item--danger" data-action="open-delete-contact" data-contact-id="' + contact.id + '">Delete contact…</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</header>' +

        bannerHtml +

        '<div class="layout-split">' +
          '<div class="layout-stack layout-stack--loose">' +
            dealsHtml +
            activityHtml +
          '</div>' +
          factsHtml +
        '</div>' +
      '</article>';

    state.mountedView = 'contact';
    bindContactDetailControls(contact);
  }

  function renderContactFollowUpBanner(contact, follow) {
    if (follow.kind === 'none') {
      return (
        '<section class="contact-banner" aria-label="Next follow-up">' +
          '<div class="contact-banner__main">' +
            '<span class="contact-banner__icon contact-banner__icon--clear">' + ICONS.calendar + '</span>' +
            '<div class="contact-banner__copy">' +
              '<div class="contact-banner__label">Next follow-up</div>' +
              '<p class="contact-banner__text">No next step scheduled for ' + escapeHtml(contact.name) + '.</p>' +
            '</div>' +
          '</div>' +
          '<div class="layout-cluster layout-cluster--tight">' +
            '<button type="button" class="ui-button ui-button--secondary ui-button--compact" data-action="open-reschedule" data-contact-id="' + contact.id + '">Schedule follow-up</button>' +
          '</div>' +
        '</section>'
      );
    }

    const modifier = follow.kind === 'overdue'
      ? ' contact-banner--overdue'
      : follow.kind === 'today'
        ? ' contact-banner--today'
        : '';
    const iconMod = follow.kind === 'overdue'
      ? ' contact-banner__icon--overdue'
      : follow.kind === 'today'
        ? ' contact-banner__icon--today'
        : ' contact-banner__icon--clear';
    const labelMod = follow.kind === 'overdue'
      ? ' contact-banner__label--overdue'
      : follow.kind === 'today'
        ? ' contact-banner__label--today'
        : '';
    const icon = follow.kind === 'overdue' ? ICONS.alert : ICONS.calendar;
    const dueContext = follow.kind === 'overdue'
      ? follow.label + ' · Was due ' + formatShortDate(contact.nextStep.dueDate)
      : follow.kind === 'today'
        ? 'Due today · ' + formatShortDate(contact.nextStep.dueDate)
        : 'Scheduled · ' + formatFullDate(contact.nextStep.dueDate);

    return (
      '<section class="contact-banner' + modifier + '" aria-label="Next follow-up">' +
        '<div class="contact-banner__main">' +
          '<span class="contact-banner__icon' + iconMod + '">' + icon + '</span>' +
          '<div class="contact-banner__copy">' +
            '<div class="contact-banner__label' + labelMod + '">' + escapeHtml(dueContext) + '</div>' +
            '<p class="contact-banner__text">' + escapeHtml(follow.summary) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="layout-cluster layout-cluster--tight">' +
          '<button type="button" class="ui-button ui-button--secondary ui-button--compact" data-action="complete-followup" data-contact-id="' + contact.id + '">' +
            ICONS.check + '<span>Mark done</span>' +
          '</button>' +
          '<button type="button" class="ui-button ui-button--ghost ui-button--compact" data-action="open-reschedule" data-contact-id="' + contact.id + '">Reschedule</button>' +
        '</div>' +
      '</section>'
    );
  }

  function renderContactDealsSection(contact, deals) {
    let bodyHtml;
    if (deals.length === 0) {
      bodyHtml =
        '<div class="ui-empty">' +
          '<h3 class="ui-empty__title">No deals linked yet</h3>' +
          '<p class="ui-empty__body">' + escapeHtml(contact.name) + ' does not have an active opportunity in the pipeline.</p>' +
          '<button type="button" class="ui-button ui-button--secondary" data-action="open-new-deal" data-contact-id="' + contact.id + '">' +
            ICONS.plus + '<span>Create deal for ' + escapeHtml(contact.name.split(' ')[0]) + '</span>' +
          '</button>' +
        '</div>';
    } else {
      const sorted = deals.slice().sort((a, b) => (a.stage === 'won') - (b.stage === 'won') || b.amount - a.amount);
      const rows = sorted
        .map((deal) => {
          const attention = getDealAttention(deal);
          let badge = '';
          if (attention && attention.kind === 'stalled') {
            badge = '<span class="ui-badge ui-badge--warning">' + ICONS.clock + '<span>' + escapeHtml(attention.label) + '</span></span>';
          } else if (attention && attention.kind === 'overdue') {
            badge = '<span class="ui-badge ui-badge--danger">' + ICONS.alert + '<span>' + escapeHtml(attention.label) + '</span></span>';
          } else if (attention && attention.kind === 'won') {
            badge = '<span class="ui-badge ui-badge--success">' + ICONS.check + '<span>Closed won</span></span>';
          }

          const options = state.stages
            .map((s) => '<option value="' + s.id + '"' + (s.id === deal.stage ? ' selected' : '') + '>' + escapeHtml(s.label) + '</option>')
            .join('');

          return (
            '<div class="contact-deals__row">' +
              '<div class="contact-deals__info">' +
                '<div class="contact-deals__title">' + escapeHtml(deal.title) + '</div>' +
                '<div class="contact-deals__meta"><span>Close ' + formatFullDate(deal.closeDate) + ' · Last activity ' + formatShortDate(deal.lastActivityDate) + '</span>' + badge + '</div>' +
              '</div>' +
              '<div class="contact-deals__controls">' +
                '<span class="contact-deals__amount">' + formatCurrency(deal.amount) + '</span>' +
                '<div class="contact-deals__stage">' +
                  '<label class="ui-sr-only" for="deal-stage-' + deal.id + '">Stage for ' + escapeHtml(deal.title) + '</label>' +
                  '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
                    '<select class="ui-field__select" id="deal-stage-' + deal.id + '" data-action="inline-deal-stage" data-deal-id="' + deal.id + '">' + options + '</select>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        })
        .join('');

      bodyHtml = '<div class="contact-deals">' + rows + '</div>';
    }

    return (
      '<section class="contact-dossier__section" aria-labelledby="section-deals-heading">' +
        '<div class="contact-dossier__section-head">' +
          '<h2 class="contact-dossier__section-title" id="section-deals-heading">Deals (' + deals.length + ')</h2>' +
          '<a class="ui-button ui-button--ghost ui-button--compact" href="#pipeline">Open pipeline</a>' +
        '</div>' +
        bodyHtml +
      '</section>'
    );
  }

  function renderContactActivitySection(contact, allActivities, filteredActivities) {
    const types = [
      { id: 'note', label: 'Note', icon: ICONS.note, cta: 'Log note' },
      { id: 'call', label: 'Call', icon: ICONS.phone, cta: 'Log call' },
      { id: 'email', label: 'Email', icon: ICONS.mail, cta: 'Log email' },
      { id: 'meeting', label: 'Meeting', icon: ICONS.calendar, cta: 'Log meeting' }
    ];
    const activeType = types.find((t) => t.id === state.contactView.composerType) || types[0];
    const shortcutLabel = IS_MAC ? '⌘+Enter to log' : 'Ctrl+Enter to log';

    const typeButtonsHtml = types
      .map((t) => {
        const selected = t.id === activeType.id;
        return (
          '<button type="button" class="activity-composer__type' + (selected ? ' is-selected' : '') + '" ' +
            'aria-pressed="' + (selected ? 'true' : 'false') + '" ' +
            'data-action="set-composer-type" data-activity-type="' + t.id + '">' +
            t.icon + '<span>' + t.label + '</span>' +
          '</button>'
        );
      })
      .join('');

    const filterTabs = [
      { id: 'all', label: 'All (' + allActivities.length + ')' },
      { id: 'call', label: 'Calls' },
      { id: 'email', label: 'Emails' },
      { id: 'meeting', label: 'Meetings' },
      { id: 'note', label: 'Notes' }
    ]
      .map((tab) => {
        const selected = state.contactView.activityFilter === tab.id;
        return (
          '<button type="button" role="tab" class="ui-tabs__tab' + (selected ? ' is-selected' : '') + '" ' +
            'aria-selected="' + (selected ? 'true' : 'false') + '" ' +
            'data-action="set-activity-filter" data-filter="' + tab.id + '">' +
            escapeHtml(tab.label) +
          '</button>'
        );
      })
      .join('');

    let timelineHtml;
    if (allActivities.length === 0) {
      timelineHtml =
        '<div class="ui-empty">' +
          '<h3 class="ui-empty__title">No activity logged yet</h3>' +
          '<p class="ui-empty__body">Record your first call, email, or discovery note with ' + escapeHtml(contact.name) + ' above so the team shares full context.</p>' +
        '</div>';
    } else if (filteredActivities.length === 0) {
      timelineHtml =
        '<div class="ui-empty">' +
          '<h3 class="ui-empty__title">No ' + escapeHtml(state.contactView.activityFilter) + 's recorded</h3>' +
          '<p class="ui-empty__body">Switch back to All to inspect the complete touchpoint history.</p>' +
          '<button type="button" class="ui-button ui-button--secondary ui-button--compact" data-action="set-activity-filter" data-filter="all">Show all activity</button>' +
        '</div>';
    } else {
      const items = filteredActivities
        .map((act) => {
          const author = getOwner(act.authorId);
          const iconMap = { call: ICONS.phone, email: ICONS.mail, meeting: ICONS.calendar, note: ICONS.note };
          const labelMap = { call: 'logged a call', email: 'logged an email', meeting: 'logged a meeting', note: 'added a note' };
          return (
            '<li class="activity-feed__item">' +
              '<span class="activity-feed__marker" aria-hidden="true">' + (iconMap[act.type] || ICONS.note) + '</span>' +
              '<div class="activity-feed__content">' +
                '<div class="activity-feed__top">' +
                  '<div class="activity-feed__meta">' +
                    '<span class="activity-feed__author">' + escapeHtml(author.name) + '</span>' +
                    '<span class="activity-feed__kind">' + (labelMap[act.type] || 'added a note') + '</span>' +
                    (act.outcome ? '<span class="ui-badge ui-badge--neutral">' + escapeHtml(act.outcome) + '</span>' : '') +
                  '</div>' +
                  '<time class="activity-feed__time" datetime="' + escapeHtml(act.date) + '">' + formatFullDate(act.date) + ' · ' + escapeHtml(act.time) + '</time>' +
                '</div>' +
                '<p class="activity-feed__body">' + escapeHtml(act.body) + '</p>' +
              '</div>' +
            '</li>'
          );
        })
        .join('');

      timelineHtml = '<ol class="activity-feed__list">' + items + '</ol>';
    }

    return (
      '<section class="contact-dossier__section" aria-labelledby="section-activity-heading">' +
        '<div class="contact-dossier__section-head">' +
          '<h2 class="contact-dossier__section-title" id="section-activity-heading">Activity &amp; notes</h2>' +
        '</div>' +

        '<div class="ui-surface ui-surface--elevation-2">' +
          '<form class="activity-composer" id="activity-composer-form" novalidate>' +
            '<div class="activity-composer__types" role="group" aria-label="Activity type">' + typeButtonsHtml + '</div>' +
            (activeType.id !== 'note'
              ? '<div class="ui-field">' +
                  '<label class="ui-field__label" for="composer-outcome">Outcome (optional)</label>' +
                  '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
                    '<input class="ui-field__input" id="composer-outcome" type="text" placeholder="e.g. Connected · 15 min, Left voicemail, Replied" value="' + escapeHtml(state.contactView.composerOutcome) + '">' +
                  '</div>' +
                '</div>'
              : '') +
            '<div class="ui-field" id="composer-body-field">' +
              '<label class="ui-field__label" for="composer-body">Summary</label>' +
              '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
                '<textarea class="ui-field__textarea" id="composer-body" rows="3" placeholder="Capture what was agreed, blockers raised, or next commitments…">' + escapeHtml(state.contactView.composerBody) + '</textarea>' +
              '</div>' +
              '<span class="ui-field__error" id="composer-body-error" role="alert"></span>' +
            '</div>' +
            '<div class="activity-composer__footer">' +
              '<span class="activity-composer__shortcut">' + shortcutLabel + '</span>' +
              '<button type="submit" class="ui-button ui-button--primary" id="composer-submit-btn">' + escapeHtml(activeType.cta) + '</button>' +
            '</div>' +
          '</form>' +
        '</div>' +

        '<div class="activity-feed">' +
          '<div class="ui-tabs" role="tablist" aria-label="Filter activity timeline">' + filterTabs + '</div>' +
          timelineHtml +
        '</div>' +
      '</section>'
    );
  }

  function renderContactFactsSidebar(contact, openValue, wonValue, activityCount) {
    const ownerOptions = state.team
      .map((m) => '<option value="' + m.id + '"' + (m.id === contact.ownerId ? ' selected' : '') + '>' + escapeHtml(m.name) + '</option>')
      .join('');

    const phoneRow = contact.phone
      ? '<div class="contact-facts__value">' +
          '<a class="contact-facts__link" href="tel:' + escapeHtml(contact.phone.replace(/[^\d+]/g, '')) + '">' + escapeHtml(contact.phone) + '</a>' +
          '<button type="button" class="ui-button ui-button--ghost ui-button--compact" data-action="copy-text" data-copy-value="' + escapeHtml(contact.phone) + '" aria-label="Copy phone number">' +
            ICONS.copy + '<span>Copy</span>' +
          '</button>' +
        '</div>'
      : '<div class="contact-facts__value">' +
          '<span class="contact-facts__missing">No phone on file</span>' +
          '<button type="button" class="ui-button ui-button--ghost ui-button--compact" data-action="open-edit-contact" data-contact-id="' + contact.id + '" data-focus-field="contact-phone">Add phone</button>' +
        '</div>';

    return (
      '<aside class="contact-facts" aria-label="Contact details and account context">' +
        '<div class="contact-facts__stats">' +
          '<div class="contact-facts__stat">' +
            '<span class="contact-facts__stat-value">' + formatCurrency(openValue) + '</span>' +
            '<span class="contact-facts__stat-label">Open value</span>' +
          '</div>' +
          '<div class="contact-facts__stat">' +
            '<span class="contact-facts__stat-value">' + formatCurrency(wonValue) + '</span>' +
            '<span class="contact-facts__stat-label">Closed won</span>' +
          '</div>' +
          '<div class="contact-facts__stat">' +
            '<span class="contact-facts__stat-value">' + activityCount + '</span>' +
            '<span class="contact-facts__stat-label">Touchpoints</span>' +
          '</div>' +
        '</div>' +

        '<div class="contact-facts__group">' +
          '<h2 class="contact-facts__heading">Direct channels</h2>' +
          '<dl class="contact-facts__list">' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Email</dt>' +
              '<dd class="contact-facts__value">' +
                '<a class="contact-facts__link" href="mailto:' + escapeHtml(contact.email) + '">' + escapeHtml(contact.email) + '</a>' +
                '<button type="button" class="ui-button ui-button--ghost ui-button--compact" data-action="copy-text" data-copy-value="' + escapeHtml(contact.email) + '" aria-label="Copy email address">' +
                  ICONS.copy + '<span>Copy</span>' +
                '</button>' +
              '</dd>' +
            '</div>' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Phone</dt>' +
              '<dd>' + phoneRow + '</dd>' +
            '</div>' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Location</dt>' +
              '<dd class="contact-facts__value">' + escapeHtml(contact.location || 'Not listed') + '</dd>' +
            '</div>' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Website</dt>' +
              '<dd class="contact-facts__value">' +
                (contact.website
                  ? '<a class="contact-facts__link" href="https://' + escapeHtml(contact.website.replace(/^https?:\/\//, '')) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(contact.website) + '</a>'
                  : '<span class="contact-facts__missing">Not listed</span>') +
              '</dd>' +
            '</div>' +
          '</dl>' +
        '</div>' +

        '<div class="contact-facts__group">' +
          '<h2 class="contact-facts__heading">Account &amp; ownership</h2>' +
          '<dl class="contact-facts__list">' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Account owner</dt>' +
              '<dd>' +
                '<label class="ui-sr-only" for="dossier-owner-select">Account owner</label>' +
                '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
                  '<select class="ui-field__select" id="dossier-owner-select" data-contact-id="' + contact.id + '">' + ownerOptions + '</select>' +
                '</div>' +
              '</dd>' +
            '</div>' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Company</dt>' +
              '<dd class="contact-facts__value">' + escapeHtml(contact.company) + '</dd>' +
            '</div>' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Industry &amp; footprint</dt>' +
              '<dd class="contact-facts__value">' + escapeHtml([contact.industry, contact.companySize].filter(Boolean).join(' · ') || 'Not listed') + '</dd>' +
            '</div>' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Buying role</dt>' +
              '<dd class="contact-facts__value">' + escapeHtml(contact.buyingRole || 'Unassigned') + '</dd>' +
            '</div>' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Lead source</dt>' +
              '<dd class="contact-facts__value">' + escapeHtml(contact.source || 'Direct') + '</dd>' +
            '</div>' +
            '<div class="contact-facts__row">' +
              '<dt class="contact-facts__term">Created · Last touch</dt>' +
              '<dd class="contact-facts__value">' + formatFullDate(contact.createdAt) + ' · ' + formatShortDate(contact.lastTouched) + '</dd>' +
            '</div>' +
          '</dl>' +
        '</div>' +
      '</aside>'
    );
  }

  function bindContactDetailControls(contact) {
    const form = document.getElementById('activity-composer-form');
    const bodyInput = document.getElementById('composer-body');
    const outcomeInput = document.getElementById('composer-outcome');
    const ownerSelect = document.getElementById('dossier-owner-select');

    if (bodyInput) {
      bodyInput.addEventListener('input', (e) => {
        state.contactView.composerBody = e.target.value;
        const field = document.getElementById('composer-body-field');
        const err = document.getElementById('composer-body-error');
        if (field) field.classList.remove('is-invalid');
        if (err) err.textContent = '';
        bodyInput.removeAttribute('aria-invalid');
      });

      bodyInput.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault();
          if (form) form.requestSubmit();
        }
      });
    }

    if (outcomeInput) {
      outcomeInput.addEventListener('input', (e) => {
        state.contactView.composerOutcome = e.target.value;
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = (bodyInput ? bodyInput.value : '').trim();
        if (!text) {
          const field = document.getElementById('composer-body-field');
          const err = document.getElementById('composer-body-error');
          if (field) field.classList.add('is-invalid');
          if (err) err.textContent = 'Add a short note before logging this activity.';
          if (bodyInput) {
            bodyInput.setAttribute('aria-invalid', 'true');
            bodyInput.focus();
          }
          return;
        }

        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const newAct = {
          id: nextId('a'),
          contactId: contact.id,
          type: state.contactView.composerType,
          authorId: state.currentUserId,
          date: state.today,
          time: hh + ':' + mm,
          outcome: (outcomeInput ? outcomeInput.value : '').trim(),
          body: text
        };

        state.activities.unshift(newAct);
        contact.lastTouched = state.today;
        state.deals.forEach((d) => {
          if (d.contactId === contact.id && d.stage !== 'won') {
            d.lastActivityDate = state.today;
          }
        });

        state.contactView.composerBody = '';
        state.contactView.composerOutcome = '';
        saveState();
        renderAll();
        showToast('Logged ' + newAct.type + ' on ' + contact.name + '’s dossier.');
      });
    }

    if (ownerSelect) {
      ownerSelect.addEventListener('change', (e) => {
        const nextOwnerId = e.target.value;
        contact.ownerId = nextOwnerId;
        saveState();
        renderNavigation();
        showToast('Reassigned ' + contact.name + ' to ' + getOwner(nextOwnerId).name + '.');
      });
    }

    document.querySelectorAll('[data-action="inline-deal-stage"]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const dealId = sel.getAttribute('data-deal-id');
        moveDealToStage(dealId, e.target.value);
      });
    });
  }

  /* ========================================================================
     9. MODALS (Add/Edit Contact, New Deal, Reschedule Follow-up, Delete)
     ======================================================================== */
  function openModal(html, options) {
    const opts = options || {};
    const modalRoot = document.getElementById('modal-root');
    const modalPanel = document.getElementById('modal-panel');
    const shell = document.getElementById('app-shell');

    state.modalTriggerEl = opts.triggerEl || document.activeElement;
    modalPanel.innerHTML = html;

    if (shell) shell.inert = true;
    modalRoot.hidden = false;
    modalRoot.classList.remove('is-hidden');

    requestAnimationFrame(() => {
      modalRoot.classList.add('is-open');
      const focusTarget = opts.focusId
        ? document.getElementById(opts.focusId)
        : modalPanel.querySelector('input, select, textarea, button');
      if (focusTarget && !window.matchMedia('(pointer: coarse)').matches) {
        focusTarget.focus();
      } else if (modalPanel) {
        modalPanel.setAttribute('tabindex', '-1');
        modalPanel.focus();
      }
    });
  }

  function closeModal() {
    const modalRoot = document.getElementById('modal-root');
    const shell = document.getElementById('app-shell');
    if (!modalRoot || modalRoot.hidden) return;

    modalRoot.classList.remove('is-open');
    if (shell) shell.inert = false;

    const finish = () => {
      modalRoot.hidden = true;
      modalRoot.classList.add('is-hidden');
      if (state.modalTriggerEl && typeof state.modalTriggerEl.focus === 'function' && document.contains(state.modalTriggerEl)) {
        state.modalTriggerEl.focus();
      }
      state.modalTriggerEl = null;
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(finish, reduced ? 160 : 250);
  }

  function openContactFormModal(existingContact, triggerEl, focusFieldId) {
    const isEdit = Boolean(existingContact);
    const c = existingContact || {
      name: '',
      title: '',
      company: '',
      email: '',
      phone: '',
      location: '',
      buyingRole: 'Champion',
      ownerId: state.currentUserId,
      source: 'Inbound demo'
    };

    const ownerOptions = state.team
      .map((m) => '<option value="' + m.id + '"' + (m.id === c.ownerId ? ' selected' : '') + '>' + escapeHtml(m.name) + '</option>')
      .join('');

    const roles = ['Economic buyer', 'Champion', 'Technical evaluator', 'End user'];
    const roleOptions = roles
      .map((r) => '<option value="' + r + '"' + (r === c.buyingRole ? ' selected' : '') + '>' + r + '</option>')
      .join('');

    const html =
      '<div class="ui-modal__header">' +
        '<div>' +
          '<h2 class="ui-modal__title" id="modal-title">' + (isEdit ? 'Edit ' + escapeHtml(c.name) : 'Add contact') + '</h2>' +
          '<p class="ui-modal__description">' + (isEdit ? 'Update contact details and account ownership.' : 'Create a new person in the Strata team directory.') + '</p>' +
        '</div>' +
        '<button type="button" class="ui-button ui-button--ghost ui-button--icon" data-action="close-modal" aria-label="Close dialog">' + ICONS.x + '</button>' +
      '</div>' +
      '<form class="ui-modal__body" id="contact-modal-form" novalidate>' +
        '<div class="ui-modal__row">' +
          '<div class="ui-field" id="field-contact-name">' +
            '<label class="ui-field__label" for="contact-name">Full name</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<input class="ui-field__input" id="contact-name" name="name" type="text" autocomplete="name" required value="' + escapeHtml(c.name) + '">' +
            '</div>' +
            '<span class="ui-field__error" id="err-contact-name" role="alert"></span>' +
          '</div>' +
          '<div class="ui-field" id="field-contact-email">' +
            '<label class="ui-field__label" for="contact-email">Work email</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<input class="ui-field__input" id="contact-email" name="email" type="email" autocomplete="email" spellcheck="false" required value="' + escapeHtml(c.email) + '">' +
            '</div>' +
            '<span class="ui-field__error" id="err-contact-email" role="alert"></span>' +
          '</div>' +
        '</div>' +

        '<div class="ui-modal__row">' +
          '<div class="ui-field" id="field-contact-company">' +
            '<label class="ui-field__label" for="contact-company">Company</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<input class="ui-field__input" id="contact-company" name="company" type="text" autocomplete="organization" required value="' + escapeHtml(c.company) + '">' +
            '</div>' +
            '<span class="ui-field__error" id="err-contact-company" role="alert"></span>' +
          '</div>' +
          '<div class="ui-field">' +
            '<label class="ui-field__label" for="contact-title">Job title</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<input class="ui-field__input" id="contact-title" name="title" type="text" autocomplete="organization-title" value="' + escapeHtml(c.title) + '">' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ui-modal__row">' +
          '<div class="ui-field">' +
            '<label class="ui-field__label" for="contact-phone">Phone (optional)</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<input class="ui-field__input" id="contact-phone" name="phone" type="tel" autocomplete="tel" value="' + escapeHtml(c.phone) + '">' +
            '</div>' +
          '</div>' +
          '<div class="ui-field">' +
            '<label class="ui-field__label" for="contact-location">Location &amp; timezone</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<input class="ui-field__input" id="contact-location" name="location" type="text" placeholder="e.g. Austin, TX (CST)" value="' + escapeHtml(c.location) + '">' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ui-modal__row">' +
          '<div class="ui-field">' +
            '<label class="ui-field__label" for="contact-owner">Account owner</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<select class="ui-field__select" id="contact-owner" name="ownerId">' + ownerOptions + '</select>' +
            '</div>' +
          '</div>' +
          '<div class="ui-field">' +
            '<label class="ui-field__label" for="contact-buying-role">Buying role</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<select class="ui-field__select" id="contact-buying-role" name="buyingRole">' + roleOptions + '</select>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ui-modal__footer">' +
          '<button type="button" class="ui-button ui-button--secondary" data-action="close-modal">Cancel</button>' +
          '<button type="submit" class="ui-button ui-button--primary">' + (isEdit ? 'Save changes' : 'Add contact') + '</button>' +
        '</div>' +
      '</form>';

    openModal(html, { triggerEl: triggerEl, focusId: focusFieldId || 'contact-name' });

    const form = document.getElementById('contact-modal-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = document.getElementById('contact-name').value.trim();
      const emailVal = document.getElementById('contact-email').value.trim();
      const companyVal = document.getElementById('contact-company').value.trim();
      const titleVal = document.getElementById('contact-title').value.trim() || 'Operations Lead';
      const phoneVal = document.getElementById('contact-phone').value.trim();
      const locationVal = document.getElementById('contact-location').value.trim();
      const ownerIdVal = document.getElementById('contact-owner').value;
      const buyingRoleVal = document.getElementById('contact-buying-role').value;

      let firstInvalid = null;
      const setFieldErr = (id, msg) => {
        const wrap = document.getElementById('field-' + id);
        const err = document.getElementById('err-' + id);
        const inp = document.getElementById(id);
        if (msg) {
          wrap.classList.add('is-invalid');
          err.textContent = msg;
          inp.setAttribute('aria-invalid', 'true');
          if (!firstInvalid) firstInvalid = inp;
        } else {
          wrap.classList.remove('is-invalid');
          err.textContent = '';
          inp.removeAttribute('aria-invalid');
        }
      };

      setFieldErr('contact-name', nameVal ? '' : 'Enter the contact’s full name.');
      setFieldErr(
        'contact-email',
        !emailVal
          ? 'Enter a work email address.'
          : !emailVal.includes('@') || !emailVal.includes('.')
            ? 'Email must include @ and a domain (e.g. name@company.com).'
            : ''
      );
      setFieldErr('contact-company', companyVal ? '' : 'Enter the company name.');

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (isEdit) {
        existingContact.name = nameVal;
        existingContact.initials = getInitials(nameVal);
        existingContact.email = emailVal;
        existingContact.company = companyVal;
        existingContact.title = titleVal;
        existingContact.phone = phoneVal;
        existingContact.location = locationVal;
        existingContact.ownerId = ownerIdVal;
        existingContact.buyingRole = buyingRoleVal;
        state.deals.forEach((d) => {
          if (d.contactId === existingContact.id) d.company = companyVal;
        });
        saveState();
        closeModal();
        renderAll();
        showToast('Saved updates for ' + nameVal + '.');
      } else {
        const created = {
          id: nextId('c'),
          name: nameVal,
          initials: getInitials(nameVal),
          tone: pickTone(nameVal),
          title: titleVal,
          company: companyVal,
          industry: '',
          companySize: '',
          email: emailVal,
          phone: phoneVal,
          location: locationVal,
          website: emailVal.split('@')[1] || '',
          buyingRole: buyingRoleVal,
          source: 'Direct entry',
          ownerId: ownerIdVal,
          createdAt: state.today,
          lastTouched: state.today,
          nextStep: null
        };
        state.contacts.unshift(created);
        saveState();
        closeModal();
        renderAll();
        showToast('Added ' + created.name + ' to Contacts.', {
          actionLabel: 'Open dossier',
          onAction: () => navigate('#contact/' + encodeURIComponent(created.id), { returnTo: 'contacts' })
        });
      }
    });
  }

  function openNewDealModal(presetContactId, triggerEl) {
    const contactOptions = state.contacts
      .map((c) => '<option value="' + c.id + '"' + (c.id === presetContactId ? ' selected' : '') + '>' + escapeHtml(c.name + ' — ' + c.company) + '</option>')
      .join('');

    const stageOptions = state.stages
      .map((s) => '<option value="' + s.id + '"' + (s.id === 'qualified' ? ' selected' : '') + '>' + escapeHtml(s.label) + '</option>')
      .join('');

    const ownerOptions = state.team
      .map((m) => '<option value="' + m.id + '"' + (m.id === state.currentUserId ? ' selected' : '') + '>' + escapeHtml(m.name) + '</option>')
      .join('');

    const html =
      '<div class="ui-modal__header">' +
        '<div>' +
          '<h2 class="ui-modal__title" id="modal-title">Create deal</h2>' +
          '<p class="ui-modal__description">Add an opportunity to the sales pipeline and link it to a primary contact.</p>' +
        '</div>' +
        '<button type="button" class="ui-button ui-button--ghost ui-button--icon" data-action="close-modal" aria-label="Close dialog">' + ICONS.x + '</button>' +
      '</div>' +
      '<form class="ui-modal__body" id="deal-modal-form" novalidate>' +
        '<div class="ui-field" id="field-deal-title">' +
          '<label class="ui-field__label" for="deal-title">Deal name</label>' +
          '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
            '<input class="ui-field__input" id="deal-title" type="text" placeholder="e.g. West Coast Cold-Storage Rollout" required>' +
          '</div>' +
          '<span class="ui-field__error" id="err-deal-title" role="alert"></span>' +
        '</div>' +

        '<div class="ui-field">' +
          '<label class="ui-field__label" for="deal-contact">Primary contact</label>' +
          '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
            '<select class="ui-field__select" id="deal-contact">' + contactOptions + '</select>' +
          '</div>' +
        '</div>' +

        '<div class="ui-modal__row">' +
          '<div class="ui-field" id="field-deal-amount">' +
            '<label class="ui-field__label" for="deal-amount">Annual value (USD)</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<input class="ui-field__input" id="deal-amount" type="text" inputmode="numeric" placeholder="45000" required>' +
            '</div>' +
            '<span class="ui-field__error" id="err-deal-amount" role="alert"></span>' +
          '</div>' +
          '<div class="ui-field" id="field-deal-close">' +
            '<label class="ui-field__label" for="deal-close">Expected close date</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<input class="ui-field__input" id="deal-close" type="date" value="2026-12-22" required>' +
            '</div>' +
            '<span class="ui-field__error" id="err-deal-close" role="alert"></span>' +
          '</div>' +
        '</div>' +

        '<div class="ui-modal__row">' +
          '<div class="ui-field">' +
            '<label class="ui-field__label" for="deal-stage">Stage</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<select class="ui-field__select" id="deal-stage">' + stageOptions + '</select>' +
            '</div>' +
          '</div>' +
          '<div class="ui-field">' +
            '<label class="ui-field__label" for="deal-owner">Owner</label>' +
            '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
              '<select class="ui-field__select" id="deal-owner">' + ownerOptions + '</select>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ui-modal__footer">' +
          '<button type="button" class="ui-button ui-button--secondary" data-action="close-modal">Cancel</button>' +
          '<button type="submit" class="ui-button ui-button--primary">Create deal</button>' +
        '</div>' +
      '</form>';

    openModal(html, { triggerEl: triggerEl, focusId: 'deal-title' });

    const form = document.getElementById('deal-modal-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('deal-title').value.trim();
      const contactId = document.getElementById('deal-contact').value;
      const rawAmount = document.getElementById('deal-amount').value.replace(/[^\d.]/g, '');
      const amount = Math.round(Number(rawAmount));
      const closeDate = document.getElementById('deal-close').value;
      const stage = document.getElementById('deal-stage').value;
      const ownerId = document.getElementById('deal-owner').value;

      let firstInvalid = null;
      const setErr = (id, msg) => {
        const wrap = document.getElementById('field-' + id);
        const err = document.getElementById('err-' + id);
        const inp = document.getElementById(id);
        if (msg) {
          wrap.classList.add('is-invalid');
          err.textContent = msg;
          inp.setAttribute('aria-invalid', 'true');
          if (!firstInvalid) firstInvalid = inp;
        } else {
          wrap.classList.remove('is-invalid');
          err.textContent = '';
          inp.removeAttribute('aria-invalid');
        }
      };

      setErr('deal-title', title ? '' : 'Enter a descriptive deal name.');
      setErr('deal-amount', Number.isFinite(amount) && amount > 0 ? '' : 'Enter a dollar value greater than 0.');
      setErr('deal-close', closeDate ? '' : 'Choose an expected close date.');

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const contact = getContact(contactId);
      const created = {
        id: nextId('d'),
        title: title,
        contactId: contactId,
        company: contact ? contact.company : 'Unassigned account',
        amount: amount,
        stage: stage,
        closeDate: closeDate,
        ownerId: ownerId,
        lastActivityDate: state.today,
        notes: ''
      };

      state.deals.unshift(created);
      saveState();
      closeModal();
      renderAll();
      showToast('Created deal “' + created.title + '” (' + formatCurrency(created.amount) + ').');
    });
  }

  function openRescheduleModal(contact, triggerEl) {
    const due = (contact.nextStep && contact.nextStep.dueDate) || '2026-12-03';
    const summary = (contact.nextStep && contact.nextStep.summary) || '';

    const html =
      '<div class="ui-modal__header">' +
        '<div>' +
          '<h2 class="ui-modal__title" id="modal-title">Schedule follow-up</h2>' +
          '<p class="ui-modal__description">Set the next concrete commitment for ' + escapeHtml(contact.name) + '.</p>' +
        '</div>' +
        '<button type="button" class="ui-button ui-button--ghost ui-button--icon" data-action="close-modal" aria-label="Close dialog">' + ICONS.x + '</button>' +
      '</div>' +
      '<form class="ui-modal__body" id="reschedule-form" novalidate>' +
        '<div class="ui-field" id="field-followup-date">' +
          '<label class="ui-field__label" for="followup-date">Due date</label>' +
          '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
            '<input class="ui-field__input" id="followup-date" type="date" value="' + escapeHtml(due) + '" required>' +
          '</div>' +
          '<span class="ui-field__error" id="err-followup-date" role="alert"></span>' +
        '</div>' +
        '<div class="ui-field" id="field-followup-summary">' +
          '<label class="ui-field__label" for="followup-summary">Next action</label>' +
          '<div class="ui-field__control ui-surface ui-surface--elevation-1">' +
            '<input class="ui-field__input" id="followup-summary" type="text" placeholder="e.g. Send revised contract terms before Tuesday" value="' + escapeHtml(summary) + '" required>' +
          '</div>' +
          '<span class="ui-field__error" id="err-followup-summary" role="alert"></span>' +
        '</div>' +
        '<div class="ui-modal__footer">' +
          '<button type="button" class="ui-button ui-button--secondary" data-action="close-modal">Cancel</button>' +
          '<button type="submit" class="ui-button ui-button--primary">Save follow-up</button>' +
        '</div>' +
      '</form>';

    openModal(html, { triggerEl: triggerEl, focusId: 'followup-summary' });

    const form = document.getElementById('reschedule-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const dateVal = document.getElementById('followup-date').value;
      const summaryVal = document.getElementById('followup-summary').value.trim();

      if (!dateVal) {
        document.getElementById('field-followup-date').classList.add('is-invalid');
        document.getElementById('err-followup-date').textContent = 'Select a due date.';
        document.getElementById('followup-date').focus();
        return;
      }
      if (!summaryVal) {
        document.getElementById('field-followup-summary').classList.add('is-invalid');
        document.getElementById('err-followup-summary').textContent = 'Describe what needs to happen next.';
        document.getElementById('followup-summary').focus();
        return;
      }

      contact.nextStep = { dueDate: dateVal, summary: summaryVal, done: false };
      saveState();
      closeModal();
      renderAll();
      showToast('Scheduled follow-up for ' + formatFullDate(dateVal) + '.');
    });
  }

  function openDeleteContactModal(contact, triggerEl) {
    const linkedDeals = getContactDeals(contact.id).length;
    const html =
      '<div class="ui-modal__header">' +
        '<div>' +
          '<h2 class="ui-modal__title" id="modal-title">Delete ' + escapeHtml(contact.name) + '?</h2>' +
          '<p class="ui-modal__description">This permanently removes ' + escapeHtml(contact.name) + ' from Contacts' +
            (linkedDeals > 0 ? ', along with ' + linkedDeals + ' linked ' + (linkedDeals === 1 ? 'deal' : 'deals') + ' and all logged activity.' : ' and all logged activity.') +
            ' This cannot be undone.</p>' +
        '</div>' +
        '<button type="button" class="ui-button ui-button--ghost ui-button--icon" data-action="close-modal" aria-label="Close dialog">' + ICONS.x + '</button>' +
      '</div>' +
      '<div class="ui-modal__footer">' +
        '<button type="button" class="ui-button ui-button--secondary" data-action="close-modal">Keep contact</button>' +
        '<button type="button" class="ui-button ui-button--danger" id="confirm-delete-contact">Delete ' + escapeHtml(contact.name.split(' ')[0]) + '</button>' +
      '</div>';

    openModal(html, { triggerEl: triggerEl, focusId: 'confirm-delete-contact' });

    document.getElementById('confirm-delete-contact').addEventListener('click', () => {
      const removedName = contact.name;
      state.contacts = state.contacts.filter((c) => c.id !== contact.id);
      state.deals = state.deals.filter((d) => d.contactId !== contact.id);
      state.activities = state.activities.filter((a) => a.contactId !== contact.id);
      state.activeContactId = state.contacts[0] ? state.contacts[0].id : null;
      saveState();
      closeModal();
      navigate('#contacts');
      showToast('Deleted ' + removedName + ' from Contacts.');
    });
  }

  /* ========================================================================
     10. MENUS, TOASTS, CLIPBOARD, MOBILE DRAWER & THEME
     ======================================================================== */
  function closeAllMenus() {
    if (!state.openMenuId) return;
    state.openMenuId = null;
    document.querySelectorAll('.ui-menu__popover.is-open').forEach((panel) => {
      panel.classList.remove('is-open');
    });
    document.querySelectorAll('[data-action="toggle-menu"]').forEach((btn) => {
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  function toggleMenu(menuId, triggerBtn) {
    const wasOpen = state.openMenuId === menuId;
    closeAllMenus();
    if (!wasOpen) {
      state.openMenuId = menuId;
      const panel = document.querySelector('[data-menu-panel="' + menuId + '"]');
      if (panel) {
        panel.classList.add('is-open');
        if (triggerBtn) triggerBtn.setAttribute('aria-expanded', 'true');
        const firstItem = panel.querySelector('.ui-menu__item');
        if (firstItem && document.documentElement.classList.contains('input-keyboard')) {
          firstItem.focus();
        }
      }
    }
  }

  function showToast(message, options) {
    const opts = options || {};
    const region = document.getElementById('toast-region');
    if (!region) return;

    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }

    region.innerHTML =
      '<div class="ui-toast" id="active-toast">' +
        '<div class="ui-toast__inner ui-surface ui-surface--elevation-4">' +
          '<span class="ui-toast__body">' + escapeHtml(message) + '</span>' +
          (opts.actionLabel
            ? '<button type="button" class="ui-toast__action" id="toast-action-btn">' + escapeHtml(opts.actionLabel) + '</button>'
            : '') +
          '<button type="button" class="ui-toast__dismiss" id="toast-dismiss-btn" aria-label="Dismiss notification">' + ICONS.x + '</button>' +
        '</div>' +
      '</div>';

    const toastEl = document.getElementById('active-toast');
    const dismiss = () => {
      if (!toastEl) return;
      toastEl.classList.remove('is-visible');
      window.setTimeout(() => {
        if (region.contains(toastEl)) region.innerHTML = '';
      }, 200);
    };

    const actionBtn = document.getElementById('toast-action-btn');
    if (actionBtn && typeof opts.onAction === 'function') {
      actionBtn.addEventListener('click', () => {
        opts.onAction();
        dismiss();
      });
    }

    const dismissBtn = document.getElementById('toast-dismiss-btn');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', dismiss);
    }

    requestAnimationFrame(() => {
      if (toastEl) toastEl.classList.add('is-visible');
    });

    /* Duration scales with reading length; longer when Undo is offered */
    const durationMs = opts.actionLabel ? 6500 : Math.min(5200, Math.max(3000, message.length * 60));
    state.toastTimer = window.setTimeout(dismiss, durationMs);
  }

  function handleCopy(text, btn) {
    const markCopied = () => {
      const original = btn.innerHTML;
      btn.classList.add('is-copied');
      btn.innerHTML = ICONS.check + '<span>Copied</span>';
      announce('Copied ' + text + ' to clipboard');
      window.setTimeout(() => {
        if (document.contains(btn)) {
          btn.classList.remove('is-copied');
          btn.innerHTML = original;
        }
      }, 2200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(() => {
        fallbackCopy(text);
        markCopied();
      });
    } else {
      fallbackCopy(text);
      markCopied();
    }
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(area);
  }

  function isDarkTheme() {
    return document.documentElement.classList.contains('theme-dark');
  }

  function updateThemeButton() {
    const btn = document.getElementById('theme-toggle');
    const iconEl = document.getElementById('theme-toggle-icon');
    const labelEl = document.getElementById('theme-toggle-label');
    if (!btn || !iconEl || !labelEl) return;
    const dark = isDarkTheme();
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    iconEl.innerHTML = dark ? ICONS.sun : ICONS.moon;
    labelEl.textContent = dark ? 'Light mode' : 'Dark mode';
  }

  function toggleTheme() {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    const nextDark = !isDarkTheme();
    root.classList.toggle('theme-dark', nextDark);
    root.classList.toggle('theme-light', !nextDark);
    try {
      localStorage.setItem(THEME_KEY, nextDark ? 'dark' : 'light');
    } catch (e) {}
    updateThemeButton();
    /* Force synchronous layout flush before re-enabling transitions */
    void root.offsetWidth;
    requestAnimationFrame(() => {
      root.classList.remove('theme-switching');
    });
  }

  function openMobileNav() {
    const rail = document.getElementById('nav-rail');
    const scrim = document.getElementById('nav-scrim');
    const toggleBtn = document.getElementById('mobile-nav-open');
    if (rail) rail.classList.add('is-open');
    if (scrim) scrim.classList.add('is-open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileNav() {
    const rail = document.getElementById('nav-rail');
    const scrim = document.getElementById('nav-scrim');
    const toggleBtn = document.getElementById('mobile-nav-open');
    if (rail) rail.classList.remove('is-open');
    if (scrim) scrim.classList.remove('is-open');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
  }

  /* ========================================================================
     11. MASTER RENDER & GLOBAL EVENT DELEGATION
     ======================================================================== */
  function renderAll() {
    renderNavigation();
    if (state.route.view === 'pipeline') {
      renderPipelineView();
    } else if (state.route.view === 'contact') {
      renderContactDetailView();
    } else {
      renderContactsView();
    }
  }

  function setupGlobalListeners() {
    window.addEventListener('hashchange', handleRouteChange);

    /* Keyboard vs Pointer modality tracking (motion.md keyboard-instant rule) */
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' || e.key.startsWith('Arrow') || e.key === 'Enter' || e.key === ' ') {
        document.documentElement.classList.add('input-keyboard');
      }

      /* Global Escape closes modal, menu, or mobile drawer */
      if (e.key === 'Escape') {
        const modalRoot = document.getElementById('modal-root');
        if (modalRoot && !modalRoot.hidden) {
          closeModal();
          return;
        }
        if (state.openMenuId) {
          const trigger = document.querySelector('[data-menu-id="' + state.openMenuId + '"]');
          closeAllMenus();
          if (trigger) trigger.focus();
          return;
        }
        closeMobileNav();
      }

      /* Focus trap inside open modal */
      if (e.key === 'Tab') {
        const modalRoot = document.getElementById('modal-root');
        const panel = document.getElementById('modal-panel');
        if (modalRoot && !modalRoot.hidden && panel) {
          const focusables = Array.from(
            panel.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')
          );
          if (focusables.length > 0) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
      }

      /* '/' focuses active search bar when not editing a field */
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          const searchEl = document.getElementById('contact-search-input') || document.getElementById('deal-search-input');
          if (searchEl) {
            e.preventDefault();
            searchEl.focus();
          }
        }
      }
    });

    window.addEventListener('pointerdown', () => {
      document.documentElement.classList.remove('input-keyboard');
    });

    /* Click delegation across app */
    document.addEventListener('click', (e) => {
      /* Close open menus on outside click */
      if (state.openMenuId && !e.target.closest('.ui-menu')) {
        closeAllMenus();
      }

      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;

      const action = actionEl.getAttribute('data-action');

      if (action === 'open-contact') {
        const ret = actionEl.getAttribute('data-return-to');
        if (ret) state.returnTo = ret;
        return;
      }

      if (action === 'jump-overdue') {
        state.contactFilters.scope = 'followup';
        state.contactFilters.ownerId = 'all';
        state.contactFilters.search = '';
        navigate('#contacts');
        return;
      }

      if (action === 'jump-stalled') {
        state.dealFilters.focus = 'stalled';
        state.dealFilters.ownerId = 'all';
        state.dealFilters.search = '';
        navigate('#pipeline');
        return;
      }

      if (action === 'set-contact-scope') {
        state.contactFilters.scope = actionEl.getAttribute('data-scope');
        renderContactsView();
        return;
      }

      if (action === 'clear-contact-filters') {
        state.contactFilters = { search: '', scope: 'all', ownerId: 'all', sort: 'followup' };
        renderContactsView();
        return;
      }

      if (action === 'clear-deal-filters') {
        state.dealFilters = { search: '', ownerId: 'all', focus: 'all', showWon: true };
        renderPipelineView();
        return;
      }

      if (action === 'open-new-contact') {
        openContactFormModal(null, actionEl);
        return;
      }

      if (action === 'open-edit-contact') {
        const contact = getContact(actionEl.getAttribute('data-contact-id'));
        const focusField = actionEl.getAttribute('data-focus-field');
        if (contact) openContactFormModal(contact, actionEl, focusField);
        return;
      }

      if (action === 'open-new-deal') {
        const presetId = actionEl.getAttribute('data-contact-id') || (state.contacts[0] ? state.contacts[0].id : '');
        openNewDealModal(presetId, actionEl);
        return;
      }

      if (action === 'open-reschedule') {
        closeAllMenus();
        const contact = getContact(actionEl.getAttribute('data-contact-id'));
        if (contact) openRescheduleModal(contact, actionEl);
        return;
      }

      if (action === 'open-delete-contact') {
        closeAllMenus();
        const contact = getContact(actionEl.getAttribute('data-contact-id'));
        if (contact) openDeleteContactModal(contact, actionEl);
        return;
      }

      if (action === 'close-modal') {
        closeModal();
        return;
      }

      if (action === 'toggle-menu') {
        e.stopPropagation();
        toggleMenu(actionEl.getAttribute('data-menu-id'), actionEl);
        return;
      }

      if (action === 'move-deal-stage') {
        moveDealToStage(actionEl.getAttribute('data-deal-id'), actionEl.getAttribute('data-stage-id'));
        return;
      }

      if (action === 'complete-followup') {
        const contact = getContact(actionEl.getAttribute('data-contact-id'));
        if (!contact || !contact.nextStep) return;
        const snapshot = clone(contact.nextStep);
        contact.nextStep.done = true;
        contact.lastTouched = state.today;
        saveState();
        renderAll();
        showToast('Marked follow-up complete for ' + contact.name + '.', {
          actionLabel: 'Undo',
          onAction: () => {
            contact.nextStep = snapshot;
            saveState();
            renderAll();
          }
        });
        return;
      }

      if (action === 'focus-composer') {
        const body = document.getElementById('composer-body');
        if (body) {
          body.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
          body.focus();
        }
        return;
      }

      if (action === 'set-composer-type') {
        state.contactView.composerType = actionEl.getAttribute('data-activity-type');
        renderContactDetailView();
        const body = document.getElementById('composer-body');
        if (body) body.focus();
        return;
      }

      if (action === 'set-activity-filter') {
        state.contactView.activityFilter = actionEl.getAttribute('data-filter');
        renderContactDetailView();
        return;
      }

      if (action === 'copy-text') {
        handleCopy(actionEl.getAttribute('data-copy-value') || '', actionEl);
      }
    });

    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) backdrop.addEventListener('click', closeModal);

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    const resetBtn = document.getElementById('reset-demo-btn');
    if (resetBtn) resetBtn.addEventListener('click', resetDemoData);

    const mobileOpen = document.getElementById('mobile-nav-open');
    if (mobileOpen) mobileOpen.addEventListener('click', openMobileNav);

    const scrim = document.getElementById('nav-scrim');
    if (scrim) scrim.addEventListener('click', closeMobileNav);
  }

  /* Boot */
  setupGlobalListeners();
  handleRouteChange();
})();

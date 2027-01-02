/* ==========================================================================
   Kestrel CRM — Application Controller & Views
   Vanilla JS · Zero build step · file:// compatible · LocalStorage persisted
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'kestrel_crm_state_v1';

  // --------------------------------------------------------------------------
  // Safe Storage & State Management
  // --------------------------------------------------------------------------
  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.contacts && parsed.deals && parsed.stages) {
          return parsed;
        }
      }
    } catch (_) {
      // Ignore storage restrictions on strict file:// contexts
    }
    return window.CRM_SEED.createSeedData();
  }

  let state = loadState();

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota / restriction errors
    }
  }

  // Ephemeral UI state (not persisted)
  const ui = {
    route: { view: 'pipeline', contactId: null },
    pipelineViewMode: 'board', // 'board' | 'list'
    pipelineSearch: '',
    pipelineOwner: 'all',
    pipelineShowLost: false,
    pipelineListSort: 'closeDate',
    contactsSearch: '',
    contactsStatus: 'all',
    contactsOwner: 'all',
    contactsSort: 'lastActivity',
    selectedContacts: new Set(),
    contactEditingProfile: false,
    contactEditingIntel: false,
    composerTab: 'note',
    timelineFilter: 'all',
    openDealId: null,
    draggingDealId: null,
    cmdOpen: false,
    cmdQuery: '',
    cmdIndex: 0,
  };

  // --------------------------------------------------------------------------
  // Helpers & Formatters
  // --------------------------------------------------------------------------
  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function formatMoney(amount, compact = false) {
    const n = Number(amount) || 0;
    if (compact) {
      if (n >= 1000000) return `$${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
      if (n >= 1000) return `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace(/\.0$/, '')}k`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(n);
  }

  function getInitials(name) {
    return (name || '?')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
  }

  function getTeamMember(id) {
    return state.team.find((m) => m.id === id) || state.team[0];
  }

  function getCompany(id) {
    return state.companies[id] || {
      id: id || 'co-unknown',
      name: 'Independent',
      industry: 'B2B',
      employees: '—',
      revenue: '—',
      hq: '—',
      website: '',
      summary: '',
    };
  }

  function getStage(id) {
    return state.stages.find((s) => s.id === id) || state.stages[0];
  }

  function getContact(id) {
    return state.contacts.find((c) => c.id === id) || null;
  }

  function getContactDeals(contactId) {
    return state.deals.filter((d) => d.contactId === contactId);
  }

  function getContactOpenPipeline(contactId) {
    return state.deals
      .filter((d) => d.contactId === contactId && d.stage !== 'won' && d.stage !== 'lost')
      .reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  }

  function getContactWonTotal(contactId) {
    return state.deals
      .filter((d) => d.contactId === contactId && d.stage === 'won')
      .reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  }

  function getContactActivities(contactId) {
    return state.activities
      .filter((a) => a.contactId === contactId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  function getContactLastActivity(contactId) {
    const acts = getContactActivities(contactId);
    return acts.length ? acts[0] : null;
  }

  function daysSince(isoStr) {
    if (!isoStr) return 999;
    return Math.floor((Date.now() - new Date(isoStr).getTime()) / (24 * 3600 * 1000));
  }

  function relativeTime(isoStr) {
    if (!isoStr) return 'Never';
    const diffMs = Date.now() - new Date(isoStr).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 2) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    if (days < 14) return `${days}d ago`;
    const d = new Date(isoStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatFullDateTime(isoStr) {
    const d = new Date(isoStr);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  function parseLocalDate(yyyyMmDd) {
    if (!yyyyMmDd) return null;
    const [y, m, d] = yyyyMmDd.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function daysUntilDate(yyyyMmDd) {
    const target = parseLocalDate(yyyyMmDd);
    if (!target) return 999;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target - today) / (24 * 3600 * 1000));
  }

  function formatShortDate(yyyyMmDd) {
    const d = parseLocalDate(yyyyMmDd);
    if (!d) return '—';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatDueBadge(yyyyMmDd) {
    const diff = daysUntilDate(yyyyMmDd);
    if (diff < 0) return { label: `Overdue · ${Math.abs(diff)}d`, cls: 'overdue' };
    if (diff === 0) return { label: 'Due Today', cls: 'today' };
    if (diff === 1) return { label: 'Tomorrow', cls: 'today' };
    return { label: formatShortDate(yyyyMmDd), cls: '' };
  }

  function statusMeta(status) {
    const map = {
      active: { label: 'Active Deal', cls: 'status-active' },
      lead: { label: 'Lead', cls: 'status-lead' },
      customer: { label: 'Customer', cls: 'status-customer' },
      nurture: { label: 'Nurture', cls: 'status-nurture' },
    };
    return map[status] || map.lead;
  }

  function activityTypeMeta(type) {
    const map = {
      call: { label: 'Call', icon: ICONS.phone, cls: 'type-call' },
      email: { label: 'Email', icon: ICONS.mail, cls: 'type-email' },
      meeting: { label: 'Meeting', icon: ICONS.calendar, cls: 'type-meeting' },
      note: { label: 'Note', icon: ICONS.note, cls: 'type-note' },
      stage: { label: 'Deal Update', icon: ICONS.arrowRight, cls: 'type-stage' },
    };
    return map[type] || map.note;
  }

  const ICONS = {
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>',
    mail: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/></svg>',
    phone: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    calendar: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    note: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>',
    copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>',
    arrowLeft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
    chevronLeft: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>',
    chevronRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>',
    close: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    pin: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1 1 1 0 0 1 1 1z"/></svg>',
    download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
    board: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="5" height="14" rx="1"/><rect x="10" y="3" width="5" height="18" rx="1"/><rect x="17" y="3" width="5" height="10" rx="1"/></svg>',
    list: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    trash: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    edit: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  };

  function renderAvatar(name, color, bg, size = 'sm') {
    return `<span class="avatar avatar-${size}" style="background:${esc(bg)};color:${esc(color)}">${esc(getInitials(name))}</span>`;
  }

  function renderOwnerAvatar(ownerId, size = 'xs') {
    const m = getTeamMember(ownerId);
    return `<span class="avatar avatar-${size}" style="background:${esc(m.bg)};color:${esc(m.color)}" title="${esc(m.name)} (${esc(m.role)})">${esc(m.initials)}</span>`;
  }

  // --------------------------------------------------------------------------
  // Toasts & Clipboard
  // --------------------------------------------------------------------------
  function showToast(message, undoFn = null) {
    const stack = document.getElementById('toast-stack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${esc(message)}</span>${undoFn ? '<button class="toast-undo" type="button">Undo</button>' : ''}`;
    if (undoFn) {
      el.querySelector('.toast-undo').addEventListener('click', () => {
        undoFn();
        el.remove();
      });
    }
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s';
      setTimeout(() => el.remove(), 220);
    }, undoFn ? 5200 : 3000);
  }

  function copyToClipboard(text, label = 'Copied') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(`${label}: ${text}`),
        () => fallbackCopy(text, label)
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(`${label}: ${text}`);
    } catch (_) {
      showToast(text);
    }
    ta.remove();
  }

  // --------------------------------------------------------------------------
  // Hash Router
  // --------------------------------------------------------------------------
  function parseHash() {
    const raw = (window.location.hash || '').replace(/^#/, '');
    if (raw.startsWith('contact/')) {
      const id = raw.slice('contact/'.length);
      if (getContact(id)) return { view: 'contact', contactId: id };
      return { view: 'contact', contactId: state.contacts[0]?.id || null };
    }
    if (raw === 'contacts') return { view: 'contacts', contactId: null };
    return { view: 'pipeline', contactId: null };
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      handleRouteChange();
    } else {
      window.location.hash = hash;
    }
    closeMobileSidebar();
  }

  function handleRouteChange() {
    ui.route = parseHash();
    ui.contactEditingProfile = false;
    ui.contactEditingIntel = false;
    renderAll();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // --------------------------------------------------------------------------
  // Core Domain Mutations
  // --------------------------------------------------------------------------
  function moveDealToStage(dealId, newStageId, logActivity = true) {
    const deal = state.deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === newStageId) return;

    const prevStage = deal.stage;
    const prevProb = deal.probability;
    const prevDays = deal.daysInStage;
    const oldMeta = getStage(prevStage);
    const newMeta = getStage(newStageId);

    deal.stage = newStageId;
    deal.probability = newMeta.prob;
    deal.daysInStage = 0;

    let createdActivityId = null;
    if (logActivity) {
      createdActivityId = uid('a');
      state.activities.unshift({
        id: createdActivityId,
        contactId: deal.contactId,
        dealId: deal.id,
        type: 'stage',
        authorId: deal.ownerId,
        body:
          newStageId === 'won'
            ? `Closed Won ${deal.title} — ${formatMoney(deal.amount)}`
            : `Moved ${deal.title} from ${oldMeta.label} → ${newMeta.label}`,
        timestamp: new Date().toISOString(),
        pinned: false,
      });
    }

    // Auto-update contact status on Closed Won if appropriate
    const contact = getContact(deal.contactId);
    const prevContactStatus = contact ? contact.status : null;
    if (contact && newStageId === 'won') {
      contact.status = 'customer';
    } else if (contact && newStageId !== 'lost' && contact.status === 'lead') {
      contact.status = 'active';
    }

    saveState();
    renderAll();
    if (ui.openDealId === dealId) renderDealDrawer();

    showToast(`Moved "${deal.title}" to ${newMeta.label}`, () => {
      deal.stage = prevStage;
      deal.probability = prevProb;
      deal.daysInStage = prevDays;
      if (createdActivityId) {
        state.activities = state.activities.filter((a) => a.id !== createdActivityId);
      }
      if (contact && prevContactStatus) contact.status = prevContactStatus;
      saveState();
      renderAll();
      if (ui.openDealId === dealId) renderDealDrawer();
    });
  }

  // --------------------------------------------------------------------------
  // Sidebar Rendering
  // --------------------------------------------------------------------------
  function renderSidebar() {
    const openDealsCount = state.deals.filter((d) => d.stage !== 'won' && d.stage !== 'lost').length;
    document.getElementById('badge-pipeline').textContent = openDealsCount;
    document.getElementById('badge-contacts').textContent = state.contacts.length;

    document.getElementById('nav-pipeline').classList.toggle('active', ui.route.view === 'pipeline');
    document.getElementById('nav-contacts').classList.toggle('active', ui.route.view === 'contacts');

    // Pinned Contacts list
    const pinnedEl = document.getElementById('sidebar-pinned-contacts');
    const pinned = state.contacts.filter((c) => c.pinned);
    const listToShow = pinned.length ? pinned : state.contacts.slice(0, 4);

    pinnedEl.innerHTML = listToShow
      .map((c) => {
        const company = getCompany(c.companyId);
        const openVal = getContactOpenPipeline(c.id);
        const isActive = ui.route.view === 'contact' && ui.route.contactId === c.id;
        return `
          <a href="#contact/${esc(c.id)}" class="pinned-item ${isActive ? 'active' : ''}">
            ${renderAvatar(c.name, c.avatarColor, c.avatarBg, 'xs')}
            <div class="pinned-meta">
              <span class="pinned-name">${esc(c.name)}</span>
              <span class="pinned-sub">${esc(company.name)}</span>
            </div>
            ${openVal > 0 ? `<span class="pinned-val">${formatMoney(openVal, true)}</span>` : ''}
          </a>
        `;
      })
      .join('');

    // Team filter list
    const teamEl = document.getElementById('sidebar-team-list');
    teamEl.innerHTML = state.team
      .map((m) => {
        const activeCount = state.deals.filter(
          (d) => d.ownerId === m.id && d.stage !== 'won' && d.stage !== 'lost'
        ).length;
        const isFiltered =
          (ui.route.view === 'pipeline' && ui.pipelineOwner === m.id) ||
          (ui.route.view === 'contacts' && ui.contactsOwner === m.id);
        return `
          <div class="team-mini-item ${isFiltered ? 'active' : ''}" data-team-filter="${esc(m.id)}" style="${isFiltered ? 'background:var(--bg-surface);font-weight:600;color:var(--accent);box-shadow:var(--shadow-xs);' : ''}">
            ${renderOwnerAvatar(m.id, 'xs')}
            <span>${esc(m.name)}</span>
            <span class="team-mini-count">${activeCount} open</span>
          </div>
        `;
      })
      .join('');

    teamEl.querySelectorAll('[data-team-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.teamFilter;
        if (ui.route.view === 'contacts') {
          ui.contactsOwner = ui.contactsOwner === id ? 'all' : id;
          renderAll();
        } else {
          ui.pipelineOwner = ui.pipelineOwner === id ? 'all' : id;
          if (ui.route.view !== 'pipeline') navigate('#pipeline');
          else renderAll();
        }
        closeMobileSidebar();
      });
    });

    // Q4 Quota Progress
    const wonTotal = state.deals
      .filter((d) => d.stage === 'won')
      .reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
    const quota = state.teamQuotaQ4 || 250000;
    const pct = Math.min(100, Math.round((wonTotal / quota) * 100));
    document.getElementById('sidebar-quota-card').innerHTML = `
      <div class="quota-top">
        <span class="quota-label">Q4 Team Quota</span>
        <span class="quota-pct">${pct}%</span>
      </div>
      <div class="quota-bar"><div class="quota-fill" style="width:${pct}%"></div></div>
      <div class="quota-sub">${formatMoney(wonTotal)} of ${formatMoney(quota)} won</div>
    `;
  }

  // --------------------------------------------------------------------------
  // View 1: Deals Pipeline (#pipeline)
  // --------------------------------------------------------------------------
  function getFilteredDeals() {
    const q = ui.pipelineSearch.trim().toLowerCase();
    return state.deals.filter((d) => {
      if (ui.pipelineOwner !== 'all' && d.ownerId !== ui.pipelineOwner) return false;
      if (q) {
        const company = getCompany(d.companyId);
        const contact = getContact(d.contactId);
        const hay = `${d.title} ${company.name} ${contact ? contact.name : ''} ${d.nextStep || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderPipelineView(container) {
    const filtered = getFilteredDeals();
    const openDeals = filtered.filter((d) => d.stage !== 'won' && d.stage !== 'lost');
    const wonDeals = filtered.filter((d) => d.stage === 'won');
    const lostDeals = filtered.filter((d) => d.stage === 'lost');

    const openTotal = openDeals.reduce((s, d) => s + Number(d.amount || 0), 0);
    const weightedTotal = openDeals.reduce(
      (s, d) => s + Number(d.amount || 0) * ((Number(d.probability) || 0) / 100),
      0
    );
    const avgProb = openTotal > 0 ? Math.round((weightedTotal / openTotal) * 100) : 0;

    const closing30 = openDeals.filter((d) => daysUntilDate(d.closeDate) <= 30);
    const closing30Total = closing30.reduce((s, d) => s + Number(d.amount || 0), 0);

    const wonTotal = wonDeals.reduce((s, d) => s + Number(d.amount || 0), 0);
    const closedCount = wonDeals.length + lostDeals.length;
    const winRate = closedCount > 0 ? Math.round((wonDeals.length / closedCount) * 100) : 0;

    const visibleStages = state.stages.filter((s) => ui.pipelineShowLost || s.id !== 'lost');

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Deals Pipeline</h1>
          <p class="page-subtitle">Drag deals between stages to update forecast · Click any card to inspect or edit</p>
        </div>
        <div class="page-actions">
          <div class="segmented" role="tablist" aria-label="Pipeline display mode">
            <button class="segmented-btn ${ui.pipelineViewMode === 'board' ? 'active' : ''}" data-pipe-mode="board" type="button">
              ${ICONS.board} Board
            </button>
            <button class="segmented-btn ${ui.pipelineViewMode === 'list' ? 'active' : ''}" data-pipe-mode="list" type="button">
              ${ICONS.list} List
            </button>
          </div>
          <button class="btn btn-primary" id="btn-new-deal" type="button">
            ${ICONS.plus} New Deal
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label"><span>Open Pipeline</span></div>
          <div class="kpi-value">${formatMoney(openTotal)}</div>
          <div class="kpi-sub"><strong>${openDeals.length}</strong> active opportunities</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Weighted Forecast</span></div>
          <div class="kpi-value">${formatMoney(Math.round(weightedTotal))}</div>
          <div class="kpi-sub"><strong>${avgProb}%</strong> average probability</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Closing in 30 Days</span></div>
          <div class="kpi-value">${formatMoney(closing30Total)}</div>
          <div class="kpi-sub"><strong>${closing30.length}</strong> deals due soon</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Closed Won</span></div>
          <div class="kpi-value" style="color:var(--stage-won)">${formatMoney(wonTotal)}</div>
          <div class="kpi-sub"><strong>${wonDeals.length}</strong> won · <strong>${winRate}%</strong> win rate</div>
        </div>
      </div>

      <div class="toolbar">
        <div class="toolbar-left">
          <div class="search-input-wrap" style="width:240px;">
            ${ICONS.search}
            <input type="text" class="input" id="pipe-search" placeholder="Filter deals, companies..." value="${esc(ui.pipelineSearch)}" />
          </div>
          <div class="filter-pills">
            <button class="filter-pill ${ui.pipelineOwner === 'all' ? 'active' : ''}" data-pipe-owner="all" type="button">All Team</button>
            ${state.team
              .map(
                (m) => `
              <button class="filter-pill ${ui.pipelineOwner === m.id ? 'active' : ''}" data-pipe-owner="${esc(m.id)}" type="button">
                ${esc(m.firstName)}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="toolbar-right">
          ${
            ui.pipelineViewMode === 'board'
              ? `
            <label class="toggle-label">
              <input type="checkbox" id="pipe-show-lost" ${ui.pipelineShowLost ? 'checked' : ''} />
              Show Closed Lost (${lostDeals.length})
            </label>
          `
              : `
            <select class="select" id="pipe-list-sort" style="width:auto;">
              <option value="closeDate" ${ui.pipelineListSort === 'closeDate' ? 'selected' : ''}>Sort: Close Date</option>
              <option value="amount" ${ui.pipelineListSort === 'amount' ? 'selected' : ''}>Sort: Highest Value</option>
              <option value="stage" ${ui.pipelineListSort === 'stage' ? 'selected' : ''}>Sort: Stage</option>
            </select>
          `
          }
        </div>
      </div>

      ${ui.pipelineViewMode === 'board' ? renderPipelineBoardHTML(visibleStages, filtered) : renderPipelineListHTML(filtered)}
    `;

    // Bind events
    container.querySelector('#btn-new-deal').addEventListener('click', () => openDealModal());

    container.querySelectorAll('[data-pipe-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.pipelineViewMode = btn.dataset.pipeMode;
        renderMain();
      });
    });

    const searchInput = container.querySelector('#pipe-search');
    searchInput.addEventListener('input', (e) => {
      ui.pipelineSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderMain();
      const refreshed = document.getElementById('pipe-search');
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(pos, pos);
      }
    });

    container.querySelectorAll('[data-pipe-owner]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.pipelineOwner = btn.dataset.pipeOwner;
        renderAll();
      });
    });

    const lostToggle = container.querySelector('#pipe-show-lost');
    if (lostToggle) {
      lostToggle.addEventListener('change', (e) => {
        ui.pipelineShowLost = e.target.checked;
        renderMain();
      });
    }

    const listSort = container.querySelector('#pipe-list-sort');
    if (listSort) {
      listSort.addEventListener('change', (e) => {
        ui.pipelineListSort = e.target.value;
        renderMain();
      });
    }

    if (ui.pipelineViewMode === 'board') {
      bindPipelineBoardEvents(container);
    } else {
      bindPipelineListEvents(container);
    }
  }

  function renderPipelineBoardHTML(stages, deals) {
    return `
      <div class="pipeline-board ${stages.length === 6 ? 'cols-6' : ''}">
        ${stages
          .map((stage) => {
            const stageDeals = deals
              .filter((d) => d.stage === stage.id)
              .sort((a, b) => Number(b.amount) - Number(a.amount));
            const stageSum = stageDeals.reduce((s, d) => s + Number(d.amount || 0), 0);

            return `
              <section class="stage-col" data-stage-col="${esc(stage.id)}">
                <div class="stage-col-header">
                  <div class="stage-col-top">
                    <div class="stage-title-wrap">
                      <span class="stage-dot" style="background:${esc(stage.color)}"></span>
                      <span class="stage-name">${esc(stage.label)}</span>
                      <span class="stage-count">${stageDeals.length}</span>
                    </div>
                    <button class="stage-add-btn" data-add-stage="${esc(stage.id)}" title="Add deal to ${esc(stage.label)}" type="button">
                      ${ICONS.plus}
                    </button>
                  </div>
                  <div class="stage-totals">
                    <span class="stage-sum">${formatMoney(stageSum)}</span>
                    <span class="stage-prob">${stage.prob}% prob</span>
                  </div>
                </div>
                <div class="stage-cards" data-stage-dropzone="${esc(stage.id)}">
                  ${
                    stageDeals.length
                      ? stageDeals.map((d) => renderDealCardHTML(d)).join('')
                      : `<div class="stage-empty">Drop a deal here</div>`
                  }
                </div>
              </section>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function renderDealCardHTML(deal) {
    const company = getCompany(deal.companyId);
    const contact = getContact(deal.contactId);
    const isOpen = deal.stage !== 'won' && deal.stage !== 'lost';
    const dUntil = daysUntilDate(deal.closeDate);
    let dateCls = '';
    let dateText = formatShortDate(deal.closeDate);
    if (isOpen) {
      if (dUntil < 0) {
        dateCls = 'overdue';
        dateText = `Overdue (${formatShortDate(deal.closeDate)})`;
      } else if (dUntil <= 7) {
        dateCls = 'soon';
        dateText = dUntil === 0 ? 'Closes today' : `In ${dUntil}d · ${formatShortDate(deal.closeDate)}`;
      }
    }

    let healthHTML = '';
    if (isOpen && deal.health === 'risk') {
      healthHTML = `<span class="deal-health-badge health-risk">At Risk</span>`;
    } else if (isOpen && deal.health === 'hot') {
      healthHTML = `<span class="deal-health-badge health-hot">Commit</span>`;
    }

    return `
      <article class="deal-card ${isOpen && deal.health === 'risk' ? 'is-risk' : ''}" draggable="true" data-deal-id="${esc(deal.id)}">
        <div class="deal-card-top">
          <span class="deal-company">${esc(company.name)}</span>
          ${healthHTML}
        </div>
        <h3 class="deal-title">${esc(deal.title)}</h3>
        <div class="deal-value-row">
          <span class="deal-amount">${formatMoney(deal.amount)}</span>
          <span class="deal-close-date ${dateCls}">${esc(dateText)}</span>
        </div>
        ${
          deal.nextStep
            ? `<div class="deal-next-step"><div class="deal-next-step-inner"><strong>Next</strong>${esc(deal.nextStep)}</div></div>`
            : ''
        }
        <div class="deal-card-footer">
          ${
            contact
              ? `
            <a href="#contact/${esc(contact.id)}" class="deal-contact-link" data-contact-jump="${esc(contact.id)}" title="Open ${esc(contact.name)}'s contact page">
              ${renderAvatar(contact.name, contact.avatarColor, contact.avatarBg, 'xs')}
              <span>${esc(contact.name)}</span>
            </a>
          `
              : `<span></span>`
          }
          <div class="deal-card-meta-right">
            ${isOpen ? `<span class="deal-days-pill" title="Days in current stage">${deal.daysInStage}d</span>` : ''}
            ${renderOwnerAvatar(deal.ownerId, 'xs')}
          </div>
        </div>
      </article>
    `;
  }

  function bindPipelineBoardEvents(container) {
    // Quick add deal to stage
    container.querySelectorAll('[data-add-stage]').forEach((btn) => {
      btn.addEventListener('click', () => openDealModal({ stage: btn.dataset.addStage }));
    });

    // Deal card click & drag
    container.querySelectorAll('.deal-card').forEach((card) => {
      const dealId = card.dataset.dealId;

      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-contact-jump]')) return;
        openDealDrawer(dealId);
      });

      card.addEventListener('dragstart', (e) => {
        ui.draggingDealId = dealId;
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', dealId);
      });

      card.addEventListener('dragend', () => {
        ui.draggingDealId = null;
        card.classList.remove('dragging');
        container.querySelectorAll('.stage-col.drag-over').forEach((c) => c.classList.remove('drag-over'));
      });
    });

    // Stage columns drop targets
    container.querySelectorAll('.stage-col').forEach((col) => {
      const stageId = col.dataset.stageCol;

      col.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        col.classList.add('drag-over');
      });

      col.addEventListener('dragleave', (e) => {
        if (!col.contains(e.relatedTarget)) {
          col.classList.remove('drag-over');
        }
      });

      col.addEventListener('drop', (e) => {
        e.preventDefault();
        col.classList.remove('drag-over');
        const dealId = ui.draggingDealId || e.dataTransfer.getData('text/plain');
        if (dealId) {
          moveDealToStage(dealId, stageId);
        }
      });
    });
  }

  function renderPipelineListHTML(deals) {
    const stageOrder = state.stages.reduce((acc, s, idx) => ((acc[s.id] = idx), acc), {});
    const sorted = [...deals].sort((a, b) => {
      if (ui.pipelineListSort === 'amount') return Number(b.amount) - Number(a.amount);
      if (ui.pipelineListSort === 'stage') return (stageOrder[a.stage] || 0) - (stageOrder[b.stage] || 0);
      return (a.closeDate || '').localeCompare(b.closeDate || '');
    });

    if (!sorted.length) {
      return `
        <div class="table-card">
          <div class="empty-state">
            <h3>No matching deals</h3>
            <p>Try clearing your filters or create a new opportunity.</p>
          </div>
        </div>
      `;
    }

    return `
      <div class="table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Deal & Company</th>
                <th>Contact</th>
                <th>Stage</th>
                <th>Value</th>
                <th>Weighted</th>
                <th>Close Date</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              ${sorted
                .map((d) => {
                  const company = getCompany(d.companyId);
                  const contact = getContact(d.contactId);
                  const owner = getTeamMember(d.ownerId);
                  const weighted = Math.round((Number(d.amount) || 0) * ((Number(d.probability) || 0) / 100));
                  return `
                    <tr class="clickable-row" data-list-deal="${esc(d.id)}">
                      <td>
                        <div class="company-cell-name">${esc(d.title)}</div>
                        <div class="company-cell-meta">${esc(company.name)}</div>
                      </td>
                      <td>
                        ${
                          contact
                            ? `<a href="#contact/${esc(contact.id)}" class="deal-contact-link" data-stop-row>
                                ${renderAvatar(contact.name, contact.avatarColor, contact.avatarBg, 'xs')}
                                <span>${esc(contact.name)}</span>
                               </a>`
                            : '—'
                        }
                      </td>
                      <td data-stop-row>
                        <select class="side-deal-stage-select" data-inline-deal-stage="${esc(d.id)}">
                          ${state.stages
                            .map(
                              (s) => `<option value="${esc(s.id)}" ${d.stage === s.id ? 'selected' : ''}>${esc(s.label)}</option>`
                            )
                            .join('')}
                        </select>
                      </td>
                      <td class="num" style="font-weight:700">${formatMoney(d.amount)}</td>
                      <td class="num" style="color:var(--ink-secondary)">${formatMoney(weighted)} <span style="font-size:11px;color:var(--ink-muted)">(${d.probability}%)</span></td>
                      <td class="num" style="white-space:nowrap">${formatShortDate(d.closeDate)}</td>
                      <td>
                        <span class="owner-cell">${renderOwnerAvatar(d.ownerId, 'xs')} ${esc(owner.firstName)}</span>
                      </td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function bindPipelineListEvents(container) {
    container.querySelectorAll('[data-list-deal]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-row]')) return;
        openDealDrawer(row.dataset.listDeal);
      });
    });

    container.querySelectorAll('[data-inline-deal-stage]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        moveDealToStage(sel.dataset.inlineDealStage, e.target.value);
      });
    });
  }

  // --------------------------------------------------------------------------
  // View 2: Contacts Directory (#contacts)
  // --------------------------------------------------------------------------
  function getFilteredContacts() {
    const q = ui.contactsSearch.trim().toLowerCase();
    const list = state.contacts.filter((c) => {
      if (ui.contactsStatus !== 'all' && c.status !== ui.contactsStatus) return false;
      if (ui.contactsOwner !== 'all' && c.ownerId !== ui.contactsOwner) return false;
      if (q) {
        const company = getCompany(c.companyId);
        const hay = `${c.name} ${c.title} ${company.name} ${company.industry} ${c.email} ${c.location} ${(c.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (ui.contactsSort === 'name') return a.name.localeCompare(b.name);
      if (ui.contactsSort === 'company') {
        return getCompany(a.companyId).name.localeCompare(getCompany(b.companyId).name);
      }
      if (ui.contactsSort === 'pipeline') {
        return getContactOpenPipeline(b.id) - getContactOpenPipeline(a.id);
      }
      if (ui.contactsSort === 'created') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      // Default: lastActivity (most recent first)
      const aAct = getContactLastActivity(a.id);
      const bAct = getContactLastActivity(b.id);
      const aTs = aAct ? new Date(aAct.timestamp).getTime() : 0;
      const bTs = bAct ? new Date(bAct.timestamp).getTime() : 0;
      return bTs - aTs;
    });

    return list;
  }

  function renderContactsView(container) {
    const filtered = getFilteredContacts();
    const totalCompanies = new Set(state.contacts.map((c) => c.companyId)).size;
    const activeCount = state.contacts.filter((c) => c.status === 'active').length;
    const customerCount = state.contacts.filter((c) => c.status === 'customer').length;
    const leadCount = state.contacts.filter((c) => c.status === 'lead').length;
    const nurtureCount = state.contacts.filter((c) => c.status === 'nurture').length;

    const staleCount = state.contacts.filter((c) => {
      if (c.status !== 'active') return false;
      const last = getContactLastActivity(c.id);
      return !last || daysSince(last.timestamp) >= 7;
    }).length;

    const allVisibleSelected =
      filtered.length > 0 && filtered.every((c) => ui.selectedContacts.has(c.id));

    container.innerHTML = `
      <div class="page-header">
        <div class="page-title-group">
          <h1>Contacts</h1>
          <p class="page-subtitle">${state.contacts.length} people across ${totalCompanies} accounts · Click any contact to open their full page</p>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary" id="btn-export-csv" type="button">
            ${ICONS.download} Export CSV
          </button>
          <button class="btn btn-primary" id="btn-new-contact" type="button">
            ${ICONS.plus} New Contact
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label"><span>Total Contacts</span></div>
          <div class="kpi-value">${state.contacts.length}</div>
          <div class="kpi-sub">Across <strong>${totalCompanies}</strong> accounts</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>In Active Deals</span></div>
          <div class="kpi-value">${activeCount}</div>
          <div class="kpi-sub"><strong>${leadCount}</strong> new leads to qualify</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Needs Follow-Up</span></div>
          <div class="kpi-value" style="${staleCount > 0 ? 'color:var(--danger)' : ''}">${staleCount}</div>
          <div class="kpi-sub">Active deals quiet 7+ days</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Customers</span></div>
          <div class="kpi-value" style="color:var(--stage-won)">${customerCount}</div>
          <div class="kpi-sub"><strong>${nurtureCount}</strong> in nurture queue</div>
        </div>
      </div>

      <div class="toolbar">
        <div class="toolbar-left">
          <div class="search-input-wrap" style="width:250px;">
            ${ICONS.search}
            <input type="text" class="input" id="contacts-search" placeholder="Search name, company, role, tag..." value="${esc(ui.contactsSearch)}" />
          </div>
          <div class="filter-pills">
            ${[
              { id: 'all', label: 'All', count: state.contacts.length },
              { id: 'active', label: 'Active Deal', count: activeCount },
              { id: 'lead', label: 'Lead', count: leadCount },
              { id: 'customer', label: 'Customer', count: customerCount },
              { id: 'nurture', label: 'Nurture', count: nurtureCount },
            ]
              .map(
                (p) => `
              <button class="filter-pill ${ui.contactsStatus === p.id ? 'active' : ''}" data-c-status="${p.id}" type="button">
                ${p.label} <span class="count">${p.count}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
        <div class="toolbar-right">
          <select class="select" id="contacts-owner" style="width:auto;">
            <option value="all" ${ui.contactsOwner === 'all' ? 'selected' : ''}>All Owners</option>
            ${state.team
              .map(
                (m) => `<option value="${esc(m.id)}" ${ui.contactsOwner === m.id ? 'selected' : ''}>${esc(m.name)}</option>`
              )
              .join('')}
          </select>
          <select class="select" id="contacts-sort" style="width:auto;">
            <option value="lastActivity" ${ui.contactsSort === 'lastActivity' ? 'selected' : ''}>Sort: Last Activity</option>
            <option value="pipeline" ${ui.contactsSort === 'pipeline' ? 'selected' : ''}>Sort: Open Pipeline</option>
            <option value="name" ${ui.contactsSort === 'name' ? 'selected' : ''}>Sort: Name A–Z</option>
            <option value="company" ${ui.contactsSort === 'company' ? 'selected' : ''}>Sort: Company A–Z</option>
            <option value="created" ${ui.contactsSort === 'created' ? 'selected' : ''}>Sort: Recently Added</option>
          </select>
        </div>
      </div>

      ${
        ui.selectedContacts.size > 0
          ? `
        <div class="bulk-bar">
          <div class="bulk-bar-left">
            <span>${ui.selectedContacts.size} selected</span>
            <button class="bulk-btn" id="bulk-clear" type="button">Clear</button>
          </div>
          <div class="bulk-bar-right">
            <select class="bulk-select" id="bulk-owner">
              <option value="">Assign owner...</option>
              ${state.team.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}
            </select>
            <select class="bulk-select" id="bulk-status">
              <option value="">Set status...</option>
              <option value="active">Active Deal</option>
              <option value="lead">Lead</option>
              <option value="customer">Customer</option>
              <option value="nurture">Nurture</option>
            </select>
            <button class="bulk-btn" id="bulk-export" type="button">Export Selected</button>
          </div>
        </div>
      `
          : ''
      }

      <div class="table-card">
        ${
          filtered.length
            ? `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th class="col-check"><input type="checkbox" id="select-all-contacts" ${allVisibleSelected ? 'checked' : ''} aria-label="Select all contacts" /></th>
                  <th>Contact</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Pipeline</th>
                  <th>Last Activity</th>
                  <th>Owner</th>
                  <th style="text-align:right">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((c) => renderContactRowHTML(c)).join('')}
              </tbody>
            </table>
          </div>
        `
            : `
          <div class="empty-state">
            <h3>No contacts match your filters</h3>
            <p>Adjust your search query or clear active filters to view the full directory.</p>
            <button class="btn btn-secondary btn-sm" id="btn-clear-contact-filters" type="button">Clear Filters</button>
          </div>
        `
        }
      </div>
    `;

    // Bind Contacts events
    container.querySelector('#btn-new-contact').addEventListener('click', () => openContactModal());
    container.querySelector('#btn-export-csv').addEventListener('click', () => exportContactsCSV(filtered));

    const searchInput = container.querySelector('#contacts-search');
    searchInput.addEventListener('input', (e) => {
      ui.contactsSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderMain();
      const refreshed = document.getElementById('contacts-search');
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(pos, pos);
      }
    });

    container.querySelectorAll('[data-c-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.contactsStatus = btn.dataset.cStatus;
        renderMain();
      });
    });

    container.querySelector('#contacts-owner').addEventListener('change', (e) => {
      ui.contactsOwner = e.target.value;
      renderAll();
    });

    container.querySelector('#contacts-sort').addEventListener('change', (e) => {
      ui.contactsSort = e.target.value;
      renderMain();
    });

    const clearFiltersBtn = container.querySelector('#btn-clear-contact-filters');
    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener('click', () => {
        ui.contactsSearch = '';
        ui.contactsStatus = 'all';
        ui.contactsOwner = 'all';
        renderAll();
      });
    }

    const selectAll = container.querySelector('#select-all-contacts');
    if (selectAll) {
      selectAll.addEventListener('change', (e) => {
        if (e.target.checked) filtered.forEach((c) => ui.selectedContacts.add(c.id));
        else filtered.forEach((c) => ui.selectedContacts.delete(c.id));
        renderMain();
      });
    }

    container.querySelectorAll('[data-row-check]').forEach((cb) => {
      cb.addEventListener('change', (e) => {
        const id = cb.dataset.rowCheck;
        if (e.target.checked) ui.selectedContacts.add(id);
        else ui.selectedContacts.delete(id);
        renderMain();
      });
    });

    // Bulk bar actions
    const bulkClear = container.querySelector('#bulk-clear');
    if (bulkClear) {
      bulkClear.addEventListener('click', () => {
        ui.selectedContacts.clear();
        renderMain();
      });
      container.querySelector('#bulk-owner').addEventListener('change', (e) => {
        if (!e.target.value) return;
        const owner = getTeamMember(e.target.value);
        state.contacts.forEach((c) => {
          if (ui.selectedContacts.has(c.id)) c.ownerId = owner.id;
        });
        const count = ui.selectedContacts.size;
        ui.selectedContacts.clear();
        saveState();
        renderAll();
        showToast(`Assigned ${count} contacts to ${owner.name}`);
      });
      container.querySelector('#bulk-status').addEventListener('change', (e) => {
        if (!e.target.value) return;
        const st = e.target.value;
        state.contacts.forEach((c) => {
          if (ui.selectedContacts.has(c.id)) c.status = st;
        });
        const count = ui.selectedContacts.size;
        ui.selectedContacts.clear();
        saveState();
        renderAll();
        showToast(`Updated ${count} contacts to ${statusMeta(st).label}`);
      });
      container.querySelector('#bulk-export').addEventListener('click', () => {
        const subset = state.contacts.filter((c) => ui.selectedContacts.has(c.id));
        exportContactsCSV(subset);
      });
    }

    // Row click -> Contact page
    container.querySelectorAll('[data-contact-row]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-row]')) return;
        navigate(`#contact/${row.dataset.contactRow}`);
      });
    });

    // Quick copy email
    container.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        copyToClipboard(btn.dataset.copyEmail, 'Email copied');
      });
    });
  }

  function renderContactRowHTML(c) {
    const company = getCompany(c.companyId);
    const st = statusMeta(c.status);
    const owner = getTeamMember(c.ownerId);
    const openDeals = state.deals.filter(
      (d) => d.contactId === c.id && d.stage !== 'won' && d.stage !== 'lost'
    );
    const openVal = openDeals.reduce((s, d) => s + Number(d.amount || 0), 0);
    const wonVal = getContactWonTotal(c.id);
    const last = getContactLastActivity(c.id);
    const isStale = c.status === 'active' && (!last || daysSince(last.timestamp) >= 7);
    const checked = ui.selectedContacts.has(c.id);

    let pipelineHTML = `<span style="color:var(--ink-muted)">—</span>`;
    if (openVal > 0) {
      const topStage = getStage(openDeals[0].stage);
      pipelineHTML = `
        <div class="pipeline-cell-val">${formatMoney(openVal)}</div>
        <div class="pipeline-cell-sub">${esc(topStage.label)}${openDeals.length > 1 ? ` · +${openDeals.length - 1}` : ''}</div>
      `;
    } else if (wonVal > 0) {
      pipelineHTML = `
        <div class="pipeline-cell-val" style="color:var(--stage-won)">${formatMoney(wonVal)}</div>
        <div class="pipeline-cell-sub">Closed Won</div>
      `;
    }

    return `
      <tr class="clickable-row ${checked ? 'selected-row' : ''}" data-contact-row="${esc(c.id)}">
        <td class="col-check" data-stop-row>
          <input type="checkbox" data-row-check="${esc(c.id)}" ${checked ? 'checked' : ''} aria-label="Select ${esc(c.name)}" />
        </td>
        <td>
          <div class="contact-cell">
            ${renderAvatar(c.name, c.avatarColor, c.avatarBg, 'md')}
            <div class="contact-cell-info">
              <div class="contact-cell-name">
                <span>${esc(c.name)}</span>
                ${c.pinned ? `<span title="Pinned in sidebar" style="color:var(--accent);display:inline-flex">${ICONS.pin}</span>` : ''}
              </div>
              <div class="contact-cell-role">${esc(c.title)}</div>
            </div>
          </div>
        </td>
        <td>
          <div class="company-cell-name">${esc(company.name)}</div>
          <div class="company-cell-meta">${esc(company.industry)}</div>
        </td>
        <td>
          <span class="pill ${st.cls}"><span class="pill-dot"></span>${st.label}</span>
        </td>
        <td>${pipelineHTML}</td>
        <td>
          <div class="activity-cell ${isStale ? 'stale' : ''}">${last ? relativeTime(last.timestamp) : 'No touch'}</div>
          <div class="activity-cell-sub">${last ? esc(activityTypeMeta(last.type).label) : '—'}</div>
        </td>
        <td>
          <span class="owner-cell">${renderOwnerAvatar(c.ownerId, 'xs')} ${esc(owner.firstName)}</span>
        </td>
        <td data-stop-row>
          <div class="row-actions">
            <button class="icon-btn" data-copy-email="${esc(c.email)}" title="Copy email" type="button">${ICONS.copy}</button>
            <a href="#contact/${esc(c.id)}" class="icon-btn" title="Open contact page">${ICONS.arrowRight}</a>
          </div>
        </td>
      </tr>
    `;
  }

  function exportContactsCSV(contacts) {
    const headers = ['Name', 'Title', 'Company', 'Email', 'Phone', 'Status', 'Open Pipeline', 'Owner', 'Location'];
    const rows = contacts.map((c) => {
      const company = getCompany(c.companyId);
      const owner = getTeamMember(c.ownerId);
      return [
        c.name,
        c.title,
        company.name,
        c.email,
        c.phone,
        statusMeta(c.status).label,
        getContactOpenPipeline(c.id),
        owner.name,
        c.location,
      ]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kestrel-contacts-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${contacts.length} contacts to CSV`);
  }

  // --------------------------------------------------------------------------
  // View 3: Single Contact Page (#contact/<id>)
  // --------------------------------------------------------------------------
  function renderContactDetailView(container, contactId) {
    const contact = getContact(contactId) || state.contacts[0];
    if (!contact) {
      container.innerHTML = `<div class="empty-state"><h3>No contacts yet</h3></div>`;
      return;
    }

    const company = getCompany(contact.companyId);
    const idx = state.contacts.findIndex((c) => c.id === contact.id);
    const prevContact = state.contacts[(idx - 1 + state.contacts.length) % state.contacts.length];
    const nextContact = state.contacts[(idx + 1) % state.contacts.length];

    const deals = getContactDeals(contact.id).sort((a, b) => Number(b.amount) - Number(a.amount));
    const openDeals = deals.filter((d) => d.stage !== 'won' && d.stage !== 'lost');
    const openVal = openDeals.reduce((s, d) => s + Number(d.amount || 0), 0);
    const wonVal = deals.filter((d) => d.stage === 'won').reduce((s, d) => s + Number(d.amount || 0), 0);

    const allActivities = getContactActivities(contact.id);
    const pinnedNote = allActivities.find((a) => a.pinned);
    const filteredActivities = allActivities.filter(
      (a) => ui.timelineFilter === 'all' || a.type === ui.timelineFilter
    );

    const tasks = state.tasks
      .filter((t) => t.contactId === contact.id)
      .sort((a, b) => Number(a.done) - Number(b.done) || (a.dueDate || '').localeCompare(b.dueDate || ''));
    const nextOpenTask = tasks.find((t) => !t.done);
    const colleagues = state.contacts.filter((c) => c.companyId === contact.companyId && c.id !== contact.id);
    const st = statusMeta(contact.status);

    container.innerHTML = `
      <div class="contact-topbar">
        <div class="breadcrumb-group">
          <a href="#contacts" class="breadcrumb-back">${ICONS.arrowLeft} Contacts</a>
          <span class="breadcrumb-sep">/</span>
          <select class="contact-switcher-select" id="contact-switcher" aria-label="Switch contact">
            ${state.contacts
              .map(
                (c) =>
                  `<option value="${esc(c.id)}" ${c.id === contact.id ? 'selected' : ''}>${esc(c.name)} · ${esc(getCompany(c.companyId).name)}</option>`
              )
              .join('')}
          </select>
          <div class="contact-pager">
            <a href="#contact/${esc(prevContact.id)}" class="icon-btn bordered" title="Previous: ${esc(prevContact.name)}">${ICONS.chevronLeft}</a>
            <a href="#contact/${esc(nextContact.id)}" class="icon-btn bordered" title="Next: ${esc(nextContact.name)}">${ICONS.chevronRight}</a>
          </div>
        </div>
        <div class="page-actions">
          <button class="btn btn-secondary btn-sm" id="btn-toggle-pin" type="button" title="Pin to sidebar">
            ${ICONS.pin} ${contact.pinned ? 'Pinned' : 'Pin'}
          </button>
          <button class="btn btn-secondary btn-sm" id="btn-copy-contact-email" type="button">
            ${ICONS.copy} Copy Email
          </button>
          <button class="btn btn-primary btn-sm" id="btn-contact-new-deal" type="button">
            ${ICONS.plus} New Deal
          </button>
        </div>
      </div>

      <div class="contact-layout">
        <!-- LEFT COLUMN: Profile, Details, Company -->
        <div class="contact-col">
          <section class="card">
            <div class="profile-hero">
              <div class="profile-hero-top">
                ${renderAvatar(contact.name, contact.avatarColor, contact.avatarBg, 'lg')}
                <div style="min-width:0">
                  <h1 class="profile-name">${esc(contact.name)}</h1>
                  <div class="profile-role">${esc(contact.title)}</div>
                  <div class="profile-company-line">${esc(company.name)}</div>
                </div>
              </div>
              <div class="profile-status-row">
                <select class="inline-status-select ${st.cls}" id="contact-status-select" aria-label="Contact status">
                  <option value="active" ${contact.status === 'active' ? 'selected' : ''}>Active Deal</option>
                  <option value="lead" ${contact.status === 'lead' ? 'selected' : ''}>Lead</option>
                  <option value="customer" ${contact.status === 'customer' ? 'selected' : ''}>Customer</option>
                  <option value="nurture" ${contact.status === 'nurture' ? 'selected' : ''}>Nurture</option>
                </select>
                <span style="font-size:11.5px;color:var(--ink-muted)">Added ${relativeTime(contact.createdAt)}</span>
              </div>
              <div class="quick-action-strip">
                <button class="quick-action-tile" data-quick-tab="note" type="button">${ICONS.note}<span>Note</span></button>
                <button class="quick-action-tile" data-quick-tab="call" type="button">${ICONS.phone}<span>Call</span></button>
                <button class="quick-action-tile" data-quick-tab="email" type="button">${ICONS.mail}<span>Email</span></button>
                <button class="quick-action-tile" data-quick-tab="meeting" type="button">${ICONS.calendar}<span>Meeting</span></button>
              </div>
            </div>

            <div class="card-header">
              <h2 class="card-title">Contact Details</h2>
              <button class="text-action-btn" id="btn-edit-profile" type="button">
                ${ICONS.edit} ${ui.contactEditingProfile ? 'Cancel' : 'Edit'}
              </button>
            </div>
            <div class="card-body">
              ${
                ui.contactEditingProfile
                  ? renderContactEditFormHTML(contact)
                  : renderContactDetailsReadHTML(contact)
              }
            </div>
          </section>

          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Company Account</h2>
              ${company.website ? `<span style="font-size:11.5px;color:var(--accent);font-weight:500">${esc(company.website)}</span>` : ''}
            </div>
            <div class="card-body">
              <div style="font-weight:700;font-size:14px;margin-bottom:4px">${esc(company.name)}</div>
              ${company.summary ? `<p style="margin:0 0 12px;font-size:12.5px;color:var(--ink-secondary);line-height:1.48">${esc(company.summary)}</p>` : ''}
              <div class="company-stats-grid">
                <div class="company-stat">
                  <div class="company-stat-label">Industry</div>
                  <div class="company-stat-val">${esc(company.industry)}</div>
                </div>
                <div class="company-stat">
                  <div class="company-stat-label">Team Size</div>
                  <div class="company-stat-val">${esc(company.employees)}</div>
                </div>
                <div class="company-stat">
                  <div class="company-stat-label">Scale</div>
                  <div class="company-stat-val">${esc(company.revenue)}</div>
                </div>
                <div class="company-stat">
                  <div class="company-stat-label">HQ</div>
                  <div class="company-stat-val">${esc(company.hq)}</div>
                </div>
              </div>
              ${
                colleagues.length
                  ? `
                <div style="border-top:1px solid var(--border-subtle);padding-top:11px">
                  <div class="detail-label" style="margin-bottom:6px">Other Contacts at ${esc(company.name)}</div>
                  ${colleagues
                    .map(
                      (col) => `
                    <a href="#contact/${esc(col.id)}" class="colleague-item">
                      ${renderAvatar(col.name, col.avatarColor, col.avatarBg, 'sm')}
                      <div style="min-width:0;flex:1">
                        <div style="font-size:12.5px;font-weight:600;color:var(--ink-primary)">${esc(col.name)}</div>
                        <div style="font-size:11.5px;color:var(--ink-muted)">${esc(col.title)}</div>
                      </div>
                      ${ICONS.chevronRight}
                    </a>
                  `
                    )
                    .join('')}
                </div>
              `
                  : ''
              }
            </div>
          </section>
        </div>

        <!-- CENTER COLUMN: KPIs, Activity Composer, Chronological Timeline -->
        <div class="contact-col">
          <div class="contact-kpi-strip">
            <div class="contact-kpi">
              <div class="contact-kpi-label">Open Pipeline</div>
              <div class="contact-kpi-val">${formatMoney(openVal)}</div>
              <div class="contact-kpi-sub">${openDeals.length} active ${openDeals.length === 1 ? 'deal' : 'deals'}</div>
            </div>
            <div class="contact-kpi">
              <div class="contact-kpi-label">Lifetime Won</div>
              <div class="contact-kpi-val" style="${wonVal > 0 ? 'color:var(--stage-won)' : ''}">${formatMoney(wonVal)}</div>
              <div class="contact-kpi-sub">${deals.filter((d) => d.stage === 'won').length} closed won</div>
            </div>
            <div class="contact-kpi">
              <div class="contact-kpi-label">Next Follow-Up</div>
              <div class="contact-kpi-val" style="font-size:15px;margin-top:4px">${nextOpenTask ? esc(formatDueBadge(nextOpenTask.dueDate).label) : 'All clear'}</div>
              <div class="contact-kpi-sub">${allActivities.length ? `Last touch ${relativeTime(allActivities[0].timestamp)}` : 'No activity yet'}</div>
            </div>
          </div>

          <!-- Inline Activity Composer -->
          <section class="card" id="activity-composer-card">
            <div class="composer-tabs">
              ${[
                { id: 'note', label: 'Note', icon: ICONS.note },
                { id: 'call', label: 'Log Call', icon: ICONS.phone },
                { id: 'email', label: 'Log Email', icon: ICONS.mail },
                { id: 'meeting', label: 'Meeting', icon: ICONS.calendar },
              ]
                .map(
                  (t) => `
                <button class="composer-tab ${ui.composerTab === t.id ? 'active' : ''}" data-composer-tab="${t.id}" type="button">
                  ${t.icon} ${t.label}
                </button>
              `
                )
                .join('')}
            </div>
            <form class="composer-body" id="activity-composer-form">
              ${
                ui.composerTab === 'call'
                  ? `
                <div class="composer-meta-row">
                  <select class="select" id="comp-outcome" style="width:auto;min-width:170px">
                    <option value="Connected · 15 min">Connected · 15 min</option>
                    <option value="Connected · 30 min">Connected · 30 min</option>
                    <option value="Left Voicemail">Left Voicemail</option>
                    <option value="No Answer">No Answer</option>
                  </select>
                </div>
              `
                  : ''
              }
              ${
                ui.composerTab === 'email' || ui.composerTab === 'meeting'
                  ? `
                <input type="text" class="input" id="comp-subject" placeholder="${
                  ui.composerTab === 'email' ? 'Email subject line...' : 'Meeting title (e.g., Security Review & Demo)...'
                }" />
              `
                  : ''
              }
              <textarea class="textarea" id="comp-body" placeholder="${
                ui.composerTab === 'note'
                  ? `Write an internal note about ${esc(contact.name)}...`
                  : ui.composerTab === 'call'
                  ? 'Summarize key takeaways, objections, and next steps from the call...'
                  : ui.composerTab === 'email'
                  ? 'Log email summary or key commitment...'
                  : 'Log attendees, agenda highlights, and agreed action items...'
              }" required></textarea>
              <div class="composer-footer">
                <div class="composer-meta-row">
                  <select class="select" id="comp-author" style="width:auto;font-size:12px;padding:5px 8px">
                    ${state.team
                      .map(
                        (m) => `<option value="${esc(m.id)}" ${m.id === contact.ownerId ? 'selected' : ''}>As ${esc(m.name)}</option>`
                      )
                      .join('')}
                  </select>
                  ${
                    deals.length
                      ? `
                    <select class="select" id="comp-deal" style="width:auto;font-size:12px;padding:5px 8px;max-width:168px">
                      <option value="">General (no deal)</option>
                      ${deals
                        .map((d, i) => `<option value="${esc(d.id)}" ${i === 0 ? 'selected' : ''}>${esc(d.title)}</option>`)
                        .join('')}
                    </select>
                  `
                      : ''
                  }
                  <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--ink-secondary);cursor:pointer">
                    <input type="checkbox" id="comp-pin" style="accent-color:var(--accent)" /> Pin
                  </label>
                </div>
                <button class="btn btn-primary btn-sm" type="submit">
                  Save ${ui.composerTab === 'note' ? 'Note' : ui.composerTab === 'call' ? 'Call' : ui.composerTab === 'email' ? 'Email' : 'Meeting'}
                </button>
              </div>
            </form>
          </section>

          <!-- Timeline Card -->
          <section class="card">
            <div class="timeline-header">
              <h2 class="card-title">Activity Timeline (${allActivities.length})</h2>
              <div class="timeline-filters">
                ${[
                  { id: 'all', label: 'All' },
                  { id: 'note', label: 'Notes' },
                  { id: 'call', label: 'Calls' },
                  { id: 'email', label: 'Emails' },
                  { id: 'meeting', label: 'Meetings' },
                  { id: 'stage', label: 'Deals' },
                ]
                  .map(
                    (f) => `
                  <button class="mini-filter-btn ${ui.timelineFilter === f.id ? 'active' : ''}" data-tl-filter="${f.id}" type="button">${f.label}</button>
                `
                  )
                  .join('')}
              </div>
            </div>
            <div class="timeline-body">
              ${
                pinnedNote
                  ? `
                <div class="pinned-note-banner">
                  <div class="pinned-note-head">
                    <span>Pinned Context · ${esc(getTeamMember(pinnedNote.authorId).name)}</span>
                    <button class="timeline-mini-link" data-unpin-act="${esc(pinnedNote.id)}" type="button">Unpin</button>
                  </div>
                  <div class="pinned-note-text">${esc(pinnedNote.body)}</div>
                </div>
              `
                  : ''
              }
              ${renderGroupedTimelineHTML(filteredActivities)}
            </div>
          </section>
        </div>

        <!-- RIGHT COLUMN: Deals, Tasks, Buying Intel -->
        <div class="contact-col contact-col-right">
          <!-- Associated Deals -->
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Deals (${deals.length})</h2>
              <button class="text-action-btn" id="btn-side-add-deal" type="button">${ICONS.plus} Add</button>
            </div>
            <div class="card-body">
              ${
                deals.length
                  ? deals.map((d) => renderSideDealCardHTML(d)).join('')
                  : `
                <div style="text-align:center;padding:12px 6px;color:var(--ink-muted);font-size:12.5px">
                  No deals linked yet.
                  <div style="margin-top:8px">
                    <button class="btn btn-secondary btn-sm" id="btn-empty-create-deal" type="button">${ICONS.plus} Create Opportunity</button>
                  </div>
                </div>
              `
              }
            </div>
          </section>

          <!-- Tasks & Follow-Ups -->
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Tasks (${tasks.filter((t) => !t.done).length} open)</h2>
            </div>
            <div class="card-body">
              <div class="task-list">
                ${
                  tasks.length
                    ? tasks
                        .map((t) => {
                          const due = formatDueBadge(t.dueDate);
                          const assignee = getTeamMember(t.assigneeId);
                          return `
                          <div class="task-item ${t.done ? 'done' : ''}">
                            <input type="checkbox" class="task-check" data-task-toggle="${esc(t.id)}" ${t.done ? 'checked' : ''} />
                            <div class="task-content">
                              <div class="task-title">${esc(t.title)}</div>
                              <div class="task-meta">
                                <span class="task-due ${t.done ? '' : due.cls}">${t.done ? 'Completed' : esc(due.label)}</span>
                                <span>·</span>
                                <span>${esc(assignee.firstName)}</span>
                              </div>
                            </div>
                            <button class="copy-mini-btn" data-task-del="${esc(t.id)}" title="Delete task" type="button">${ICONS.close}</button>
                          </div>
                        `;
                        })
                        .join('')
                    : `<div style="font-size:12.5px;color:var(--ink-muted);padding:4px 0">No tasks scheduled. Add a follow-up below.</div>`
                }
              </div>
              <form class="task-add-form" id="contact-add-task-form">
                <input type="text" class="input" id="new-task-title" placeholder="Add a follow-up task..." required style="font-size:12.5px;padding:6.5px 9px" />
                <div class="task-add-row">
                  <input type="date" class="input" id="new-task-date" value="${window.CRM_SEED.dateOffset(2)}" style="font-size:12px;padding:5px 7px;flex:1" />
                  <select class="select" id="new-task-assignee" style="font-size:12px;padding:5px 7px;width:96px">
                    ${state.team
                      .map((m) => `<option value="${esc(m.id)}" ${m.id === contact.ownerId ? 'selected' : ''}>${esc(m.firstName)}</option>`)
                      .join('')}
                  </select>
                  <button class="btn btn-secondary btn-sm" type="submit">Add</button>
                </div>
              </form>
            </div>
          </section>

          <!-- Buying Context / Sales Intelligence -->
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Buying Context</h2>
              <button class="text-action-btn" id="btn-edit-intel" type="button">
                ${ICONS.edit} ${ui.contactEditingIntel ? 'Cancel' : 'Edit'}
              </button>
            </div>
            <div class="card-body">
              ${
                ui.contactEditingIntel
                  ? renderIntelEditFormHTML(contact)
                  : renderIntelReadHTML(contact)
              }
            </div>
          </section>
        </div>
      </div>
    `;

    bindContactDetailEvents(container, contact);
  }

  function renderContactDetailsReadHTML(contact) {
    return `
      <div class="detail-list">
        <div class="detail-row">
          <span class="detail-label">Email</span>
          <div class="detail-value">
            <a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>
            <button class="copy-mini-btn" data-copy-val="${esc(contact.email)}" data-copy-label="Email copied" title="Copy email" type="button">${ICONS.copy}</button>
          </div>
        </div>
        <div class="detail-row">
          <span class="detail-label">Phone</span>
          <div class="detail-value num">
            <span>${esc(contact.phone || '—')}</span>
            ${contact.phone ? `<button class="copy-mini-btn" data-copy-val="${esc(contact.phone)}" data-copy-label="Phone copied" title="Copy phone" type="button">${ICONS.copy}</button>` : ''}
          </div>
        </div>
        <div class="detail-row">
          <span class="detail-label">Location</span>
          <div class="detail-value"><span>${esc(contact.location || '—')}${contact.timezone ? ` · <span style="color:var(--ink-muted)">${esc(contact.timezone)}</span>` : ''}</span></div>
        </div>
        <div class="detail-row">
          <span class="detail-label">LinkedIn</span>
          <div class="detail-value" style="color:var(--ink-secondary);font-size:12.5px">${esc(contact.linkedin || '—')}</div>
        </div>
        <div class="detail-row">
          <span class="detail-label">Owner</span>
          <select class="select" id="contact-owner-select" style="padding:5.5px 8px;font-size:12.5px">
            ${state.team
              .map((m) => `<option value="${esc(m.id)}" ${contact.ownerId === m.id ? 'selected' : ''}>${esc(m.name)} (${esc(m.role)})</option>`)
              .join('')}
          </select>
        </div>
        <div class="detail-row">
          <span class="detail-label">Lead Source</span>
          <div class="detail-value">${esc(contact.source || 'Direct')}</div>
        </div>
        <div class="detail-row">
          <span class="detail-label">Tags</span>
          <div class="tags-wrap">
            ${(contact.tags || [])
              .map(
                (tag) => `
              <span class="tag-chip">${esc(tag)} <button type="button" data-remove-tag="${esc(tag)}" aria-label="Remove tag ${esc(tag)}">&times;</button></span>
            `
              )
              .join('')}
            <form class="add-tag-inline" id="add-tag-form">
              <input type="text" class="add-tag-input" id="add-tag-input" placeholder="+ Add tag" maxlength="24" />
            </form>
          </div>
        </div>
      </div>
    `;
  }

  function renderContactEditFormHTML(contact) {
    return `
      <form id="contact-edit-profile-form" class="detail-list">
        <div class="field"><label>Full Name</label><input class="input" name="name" value="${esc(contact.name)}" required /></div>
        <div class="field"><label>Title / Role</label><input class="input" name="title" value="${esc(contact.title)}" /></div>
        <div class="field"><label>Email</label><input class="input" type="email" name="email" value="${esc(contact.email)}" required /></div>
        <div class="field"><label>Phone</label><input class="input" name="phone" value="${esc(contact.phone || '')}" /></div>
        <div class="field"><label>Location</label><input class="input" name="location" value="${esc(contact.location || '')}" /></div>
        <div class="field"><label>Timezone</label><input class="input" name="timezone" value="${esc(contact.timezone || '')}" /></div>
        <div class="field"><label>LinkedIn</label><input class="input" name="linkedin" value="${esc(contact.linkedin || '')}" /></div>
        <div class="field"><label>Lead Source</label><input class="input" name="source" value="${esc(contact.source || '')}" /></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px">
          <button class="btn btn-secondary btn-sm" id="btn-cancel-edit-profile" type="button">Cancel</button>
          <button class="btn btn-primary btn-sm" type="submit">Save Changes</button>
        </div>
      </form>
    `;
  }

  function renderGroupedTimelineHTML(activities) {
    if (!activities.length) {
      return `<div style="text-align:center;padding:24px 12px;color:var(--ink-muted);font-size:13px">No matching activity logged yet. Use the composer above to add a note, call, or email.</div>`;
    }

    const groups = { Today: [], 'This Week': [], Earlier: [] };
    activities.forEach((a) => {
      const d = daysSince(a.timestamp);
      if (d < 1) groups.Today.push(a);
      else if (d <= 7) groups['This Week'].push(a);
      else groups.Earlier.push(a);
    });

    return Object.entries(groups)
      .filter(([, list]) => list.length > 0)
      .map(
        ([groupName, list]) => `
        <div class="timeline-group-label">${groupName}</div>
        <div class="timeline-list">
          ${list
            .map((a) => {
              const meta = activityTypeMeta(a.type);
              const author = getTeamMember(a.authorId);
              const linkedDeal = a.dealId ? state.deals.find((d) => d.id === a.dealId) : null;
              return `
                <div class="timeline-item">
                  <div class="timeline-icon ${meta.cls}">${meta.icon}</div>
                  <div class="timeline-content">
                    <div class="timeline-item-head">
                      <div class="timeline-item-title">
                        <span>${esc(a.subject || meta.label)}</span>
                        ${a.outcome ? `<span class="tag-chip">${esc(a.outcome)}</span>` : ''}
                        ${linkedDeal ? `<span class="tag-chip" style="cursor:pointer" data-tl-deal="${esc(linkedDeal.id)}">${esc(linkedDeal.title)}</span>` : ''}
                      </div>
                      <span class="timeline-item-time" title="${esc(formatFullDateTime(a.timestamp))}">${relativeTime(a.timestamp)}</span>
                    </div>
                    <div class="timeline-item-body">${esc(a.body)}</div>
                    <div class="timeline-item-footer">
                      <span style="display:inline-flex;align-items:center;gap:5px">
                        ${renderOwnerAvatar(author.id, 'xs')}
                        ${esc(author.name)}
                      </span>
                      <div class="timeline-item-actions">
                        <button class="timeline-mini-link" data-pin-act="${esc(a.id)}" type="button">${a.pinned ? 'Unpin' : 'Pin'}</button>
                        <button class="timeline-mini-link" data-del-act="${esc(a.id)}" type="button">Delete</button>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      )
      .join('');
  }

  function renderSideDealCardHTML(deal) {
    const stage = getStage(deal.stage);
    return `
      <div class="side-deal-card">
        <div class="side-deal-top">
          <span class="side-deal-title" data-open-side-deal="${esc(deal.id)}">${esc(deal.title)}</span>
          <span class="side-deal-amount">${formatMoney(deal.amount)}</span>
        </div>
        <div class="side-deal-controls">
          <select class="side-deal-stage-select" data-side-deal-stage="${esc(deal.id)}">
            ${state.stages
              .map((s) => `<option value="${esc(s.id)}" ${deal.stage === s.id ? 'selected' : ''}>${esc(s.label)}</option>`)
              .join('')}
          </select>
          <span style="font-size:11.5px;color:var(--ink-muted)" class="num">Close ${formatShortDate(deal.closeDate)}</span>
        </div>
        <div class="side-deal-bar">
          <div class="side-deal-bar-fill" style="width:${deal.probability}%;background:${esc(stage.color)}"></div>
        </div>
        ${deal.nextStep ? `<div style="font-size:11.5px;color:var(--ink-secondary);line-height:1.4"><strong>Next:</strong> ${esc(deal.nextStep)}</div>` : ''}
      </div>
    `;
  }

  function renderIntelReadHTML(contact) {
    const bn = contact.buyingNotes || {};
    return `
      <div class="intel-list">
        <div>
          <div class="intel-item-label">Pain Points</div>
          <div class="intel-item-val">${esc(bn.painPoints || 'Not documented yet.')}</div>
        </div>
        <div>
          <div class="intel-item-label">Decision Process</div>
          <div class="intel-item-val">${esc(bn.decisionProcess || 'Not documented yet.')}</div>
        </div>
        <div>
          <div class="intel-item-label">Current / Incumbent</div>
          <div class="intel-item-val">${esc(bn.incumbent || 'Unknown')}</div>
        </div>
        <div>
          <div class="intel-item-label">Budget & Timeline</div>
          <div class="intel-item-val">${esc(bn.budgetCycle || 'Not documented yet.')}</div>
        </div>
      </div>
    `;
  }

  function renderIntelEditFormHTML(contact) {
    const bn = contact.buyingNotes || {};
    return `
      <form id="contact-edit-intel-form" class="detail-list">
        <div class="field"><label>Pain Points</label><textarea class="textarea" name="painPoints" style="min-height:60px">${esc(bn.painPoints || '')}</textarea></div>
        <div class="field"><label>Decision Process</label><textarea class="textarea" name="decisionProcess" style="min-height:60px">${esc(bn.decisionProcess || '')}</textarea></div>
        <div class="field"><label>Current / Incumbent</label><input class="input" name="incumbent" value="${esc(bn.incumbent || '')}" /></div>
        <div class="field"><label>Budget & Timeline</label><input class="input" name="budgetCycle" value="${esc(bn.budgetCycle || '')}" /></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px">
          <button class="btn btn-secondary btn-sm" id="btn-cancel-edit-intel" type="button">Cancel</button>
          <button class="btn btn-primary btn-sm" type="submit">Save Context</button>
        </div>
      </form>
    `;
  }

  function bindContactDetailEvents(container, contact) {
    // Contact switcher
    container.querySelector('#contact-switcher').addEventListener('change', (e) => {
      navigate(`#contact/${e.target.value}`);
    });

    // Pin toggle
    container.querySelector('#btn-toggle-pin').addEventListener('click', () => {
      contact.pinned = !contact.pinned;
      saveState();
      renderAll();
      showToast(contact.pinned ? `Pinned ${contact.name} to sidebar` : `Unpinned ${contact.name}`);
    });

    // Copy email button
    container.querySelector('#btn-copy-contact-email').addEventListener('click', () => {
      copyToClipboard(contact.email, 'Email copied');
    });

    // New Deal pre-linked to this contact
    const openNewDeal = () => openDealModal({ contactId: contact.id });
    container.querySelector('#btn-contact-new-deal').addEventListener('click', openNewDeal);
    container.querySelector('#btn-side-add-deal').addEventListener('click', openNewDeal);
    const emptyDealBtn = container.querySelector('#btn-empty-create-deal');
    if (emptyDealBtn) emptyDealBtn.addEventListener('click', openNewDeal);

    // Inline status selector
    container.querySelector('#contact-status-select').addEventListener('change', (e) => {
      contact.status = e.target.value;
      saveState();
      renderAll();
      showToast(`Status updated to ${statusMeta(contact.status).label}`);
    });

    // Quick action tiles -> switch composer tab and focus textarea
    container.querySelectorAll('[data-quick-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.composerTab = btn.dataset.quickTab;
        renderMain();
        const ta = document.getElementById('comp-body');
        if (ta) {
          ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
          ta.focus();
        }
      });
    });

    // Inline owner dropdown & tags (read mode)
    const ownerSel = container.querySelector('#contact-owner-select');
    if (ownerSel) {
      ownerSel.addEventListener('change', (e) => {
        contact.ownerId = e.target.value;
        saveState();
        renderAll();
        showToast(`Reassigned to ${getTeamMember(contact.ownerId).name}`);
      });
    }

    container.querySelectorAll('[data-copy-val]').forEach((btn) => {
      btn.addEventListener('click', () => copyToClipboard(btn.dataset.copyVal, btn.dataset.copyLabel));
    });

    container.querySelectorAll('[data-remove-tag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        contact.tags = (contact.tags || []).filter((t) => t !== btn.dataset.removeTag);
        saveState();
        renderMain();
      });
    });

    const addTagForm = container.querySelector('#add-tag-form');
    if (addTagForm) {
      addTagForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = container.querySelector('#add-tag-input');
        const val = input.value.trim();
        if (!val) return;
        contact.tags = contact.tags || [];
        if (!contact.tags.includes(val)) {
          contact.tags.push(val);
          saveState();
        }
        renderMain();
      });
    }

    // Profile edit toggle & save
    container.querySelector('#btn-edit-profile').addEventListener('click', () => {
      ui.contactEditingProfile = !ui.contactEditingProfile;
      renderMain();
    });

    const editProfileForm = container.querySelector('#contact-edit-profile-form');
    if (editProfileForm) {
      container.querySelector('#btn-cancel-edit-profile').addEventListener('click', () => {
        ui.contactEditingProfile = false;
        renderMain();
      });
      editProfileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(editProfileForm);
        contact.name = fd.get('name').trim() || contact.name;
        contact.title = fd.get('title').trim();
        contact.email = fd.get('email').trim() || contact.email;
        contact.phone = fd.get('phone').trim();
        contact.location = fd.get('location').trim();
        contact.timezone = fd.get('timezone').trim();
        contact.linkedin = fd.get('linkedin').trim();
        contact.source = fd.get('source').trim();
        ui.contactEditingProfile = false;
        saveState();
        renderAll();
        showToast('Contact details updated');
      });
    }

    // Buying Intel edit toggle & save
    container.querySelector('#btn-edit-intel').addEventListener('click', () => {
      ui.contactEditingIntel = !ui.contactEditingIntel;
      renderMain();
    });

    const editIntelForm = container.querySelector('#contact-edit-intel-form');
    if (editIntelForm) {
      container.querySelector('#btn-cancel-edit-intel').addEventListener('click', () => {
        ui.contactEditingIntel = false;
        renderMain();
      });
      editIntelForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(editIntelForm);
        contact.buyingNotes = {
          painPoints: fd.get('painPoints').trim(),
          decisionProcess: fd.get('decisionProcess').trim(),
          incumbent: fd.get('incumbent').trim(),
          budgetCycle: fd.get('budgetCycle').trim(),
        };
        ui.contactEditingIntel = false;
        saveState();
        renderMain();
        showToast('Buying context saved');
      });
    }

    // Activity composer tabs & submit
    container.querySelectorAll('[data-composer-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.composerTab = btn.dataset.composerTab;
        renderMain();
        const ta = document.getElementById('comp-body');
        if (ta) ta.focus();
      });
    });

    container.querySelector('#activity-composer-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const body = container.querySelector('#comp-body').value.trim();
      if (!body) return;
      const authorId = container.querySelector('#comp-author').value;
      const dealSel = container.querySelector('#comp-deal');
      const subjectEl = container.querySelector('#comp-subject');
      const outcomeEl = container.querySelector('#comp-outcome');
      const pinChecked = container.querySelector('#comp-pin').checked;

      if (pinChecked) {
        state.activities.forEach((a) => {
          if (a.contactId === contact.id) a.pinned = false;
        });
      }

      state.activities.unshift({
        id: uid('a'),
        contactId: contact.id,
        dealId: dealSel && dealSel.value ? dealSel.value : undefined,
        type: ui.composerTab,
        authorId,
        subject: subjectEl ? subjectEl.value.trim() : undefined,
        outcome: outcomeEl ? outcomeEl.value : undefined,
        body,
        timestamp: new Date().toISOString(),
        pinned: pinChecked,
      });

      saveState();
      renderAll();
      showToast(`Logged ${activityTypeMeta(ui.composerTab).label.toLowerCase()} for ${contact.name}`);
    });

    // Timeline filter & actions
    container.querySelectorAll('[data-tl-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.timelineFilter = btn.dataset.tlFilter;
        renderMain();
      });
    });

    container.querySelectorAll('[data-pin-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = state.activities.find((a) => a.id === btn.dataset.pinAct);
        if (!target) return;
        const willPin = !target.pinned;
        state.activities.forEach((a) => {
          if (a.contactId === contact.id) a.pinned = false;
        });
        target.pinned = willPin;
        saveState();
        renderMain();
      });
    });

    const unpinBanner = container.querySelector('[data-unpin-act]');
    if (unpinBanner) {
      unpinBanner.addEventListener('click', () => {
        const target = state.activities.find((a) => a.id === unpinBanner.dataset.unpinAct);
        if (target) target.pinned = false;
        saveState();
        renderMain();
      });
    }

    container.querySelectorAll('[data-del-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idxAct = state.activities.findIndex((a) => a.id === btn.dataset.delAct);
        if (idxAct === -1) return;
        const [removed] = state.activities.splice(idxAct, 1);
        saveState();
        renderMain();
        showToast('Activity deleted', () => {
          state.activities.splice(idxAct, 0, removed);
          saveState();
          renderMain();
        });
      });
    });

    container.querySelectorAll('[data-tl-deal]').forEach((chip) => {
      chip.addEventListener('click', () => openDealDrawer(chip.dataset.tlDeal));
    });

    // Side deals interactions
    container.querySelectorAll('[data-open-side-deal]').forEach((el) => {
      el.addEventListener('click', () => openDealDrawer(el.dataset.openSideDeal));
    });

    container.querySelectorAll('[data-side-deal-stage]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        moveDealToStage(sel.dataset.sideDealStage, e.target.value);
      });
    });

    // Tasks toggle, delete, add
    container.querySelectorAll('[data-task-toggle]').forEach((cb) => {
      cb.addEventListener('change', (e) => {
        const task = state.tasks.find((t) => t.id === cb.dataset.taskToggle);
        if (!task) return;
        task.done = e.target.checked;
        saveState();
        renderMain();
      });
    });

    container.querySelectorAll('[data-task-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tasks = state.tasks.filter((t) => t.id !== btn.dataset.taskDel);
        saveState();
        renderMain();
      });
    });

    container.querySelector('#contact-add-task-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = container.querySelector('#new-task-title').value.trim();
      const dueDate = container.querySelector('#new-task-date').value;
      const assigneeId = container.querySelector('#new-task-assignee').value;
      if (!title) return;
      state.tasks.unshift({
        id: uid('t'),
        contactId: contact.id,
        title,
        dueDate: dueDate || window.CRM_SEED.dateOffset(2),
        assigneeId,
        done: false,
      });
      saveState();
      renderMain();
      showToast('Follow-up task added');
    });
  }

  // --------------------------------------------------------------------------
  // Deal Slide-Over Drawer
  // --------------------------------------------------------------------------
  function openDealDrawer(dealId) {
    ui.openDealId = dealId;
    renderDealDrawer();
    document.getElementById('deal-drawer').classList.add('open');
    document.getElementById('deal-drawer').setAttribute('aria-hidden', 'false');
    document.getElementById('deal-drawer-backdrop').classList.add('open');
  }

  function closeDealDrawer() {
    ui.openDealId = null;
    document.getElementById('deal-drawer').classList.remove('open');
    document.getElementById('deal-drawer').setAttribute('aria-hidden', 'true');
    document.getElementById('deal-drawer-backdrop').classList.remove('open');
  }

  function renderDealDrawer() {
    const drawer = document.getElementById('deal-drawer');
    const deal = state.deals.find((d) => d.id === ui.openDealId);
    if (!deal) {
      drawer.innerHTML = '';
      return;
    }

    const company = getCompany(deal.companyId);
    const contact = getContact(deal.contactId);
    const activeStageList = state.stages.filter((s) => s.id !== 'lost');
    const currentIdx = activeStageList.findIndex((s) => s.id === deal.stage);
    const weighted = Math.round((Number(deal.amount) || 0) * ((Number(deal.probability) || 0) / 100));

    drawer.innerHTML = `
      <div class="drawer-header">
        <div style="min-width:0">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted);margin-bottom:3px">
            ${esc(company.name)}
          </div>
          <h2 style="margin:0;font-size:17px;font-weight:700;letter-spacing:-0.02em;line-height:1.25">${esc(deal.title)}</h2>
        </div>
        <button class="icon-btn" id="drawer-close-btn" aria-label="Close deal drawer" type="button">${ICONS.close}</button>
      </div>

      <div class="drawer-body">
        <!-- Stage Stepper -->
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <span class="detail-label">Pipeline Stage</span>
            ${
              deal.stage === 'lost'
                ? `<span class="pill stage-lost">Closed Lost</span>`
                : `<button class="timeline-mini-link" id="drawer-mark-lost" type="button" style="color:var(--danger)">Mark Closed Lost</button>`
            }
          </div>
          <div class="stage-stepper">
            ${activeStageList
              .map((s, idx) => {
                const cls =
                  deal.stage === s.id ? 'current' : currentIdx > idx && deal.stage !== 'lost' ? 'passed' : '';
                return `<button class="stage-step-btn ${cls}" data-drawer-stage="${esc(s.id)}" type="button" title="${esc(s.label)} (${s.prob}%)">${esc(s.label.replace('Closed ', ''))}</button>`;
              })
              .join('')}
          </div>
        </div>

        <!-- Linked Contact Card -->
        ${
          contact
            ? `
          <div style="background:var(--bg-subtle);border:1px solid var(--border-default);border-radius:var(--radius-sm);padding:11px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div style="display:flex;align-items:center;gap:10px;min-width:0">
              ${renderAvatar(contact.name, contact.avatarColor, contact.avatarBg, 'md')}
              <div style="min-width:0">
                <div style="font-weight:600;font-size:13px">${esc(contact.name)}</div>
                <div style="font-size:11.5px;color:var(--ink-muted)">${esc(contact.title)}</div>
              </div>
            </div>
            <button class="btn btn-secondary btn-sm" id="drawer-open-contact" type="button">
              Contact Page ${ICONS.arrowRight}
            </button>
          </div>
        `
            : ''
        }

        <!-- Editable Deal Form -->
        <form id="drawer-deal-form" style="display:flex;flex-direction:column;gap:13px">
          <div class="field">
            <label>Deal Name</label>
            <input class="input" name="title" value="${esc(deal.title)}" required />
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Deal Value ($)</label>
              <input class="input num" type="number" name="amount" min="0" step="500" value="${Number(deal.amount) || 0}" required />
            </div>
            <div class="field">
              <label>Probability (%) · Weighted ${formatMoney(weighted)}</label>
              <input class="input num" type="number" name="probability" min="0" max="100" value="${Number(deal.probability) || 0}" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Expected Close Date</label>
              <input class="input num" type="date" name="closeDate" value="${esc(deal.closeDate || '')}" />
            </div>
            <div class="field">
              <label>Deal Health</label>
              <select class="select" name="health">
                <option value="on_track" ${deal.health === 'on_track' ? 'selected' : ''}>On Track</option>
                <option value="hot" ${deal.health === 'hot' ? 'selected' : ''}>Commit / Hot</option>
                <option value="risk" ${deal.health === 'risk' ? 'selected' : ''}>At Risk</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label>Owner</label>
            <select class="select" name="ownerId">
              ${state.team
                .map((m) => `<option value="${esc(m.id)}" ${deal.ownerId === m.id ? 'selected' : ''}>${esc(m.name)} — ${esc(m.role)}</option>`)
                .join('')}
            </select>
          </div>
          <div class="field">
            <label>Next Step</label>
            <input class="input" name="nextStep" value="${esc(deal.nextStep || '')}" placeholder="Concrete next action & owner..." />
          </div>
          <div class="field">
            <label>Deal Notes</label>
            <textarea class="textarea" name="notes">${esc(deal.notes || '')}</textarea>
          </div>
        </form>
      </div>

      <div class="drawer-footer">
        <button class="btn btn-danger-soft btn-sm" id="drawer-delete-deal" type="button">
          ${ICONS.trash} Delete
        </button>
        <div style="display:flex;gap:8px">
          <button class="btn btn-secondary btn-sm" id="drawer-cancel-btn" type="button">Close</button>
          <button class="btn btn-primary btn-sm" id="drawer-save-btn" type="button">Save Changes</button>
        </div>
      </div>
    `;

    drawer.querySelector('#drawer-close-btn').addEventListener('click', closeDealDrawer);
    drawer.querySelector('#drawer-cancel-btn').addEventListener('click', closeDealDrawer);

    drawer.querySelectorAll('[data-drawer-stage]').forEach((btn) => {
      btn.addEventListener('click', () => moveDealToStage(deal.id, btn.dataset.drawerStage));
    });

    const markLostBtn = drawer.querySelector('#drawer-mark-lost');
    if (markLostBtn) {
      markLostBtn.addEventListener('click', () => moveDealToStage(deal.id, 'lost'));
    }

    const openContactBtn = drawer.querySelector('#drawer-open-contact');
    if (openContactBtn && contact) {
      openContactBtn.addEventListener('click', () => {
        closeDealDrawer();
        navigate(`#contact/${contact.id}`);
      });
    }

    drawer.querySelector('#drawer-save-btn').addEventListener('click', () => {
      const form = drawer.querySelector('#drawer-deal-form');
      const fd = new FormData(form);
      deal.title = fd.get('title').trim() || deal.title;
      deal.amount = Math.max(0, Number(fd.get('amount')) || 0);
      deal.probability = Math.min(100, Math.max(0, Number(fd.get('probability')) || 0));
      deal.closeDate = fd.get('closeDate') || deal.closeDate;
      deal.health = fd.get('health');
      deal.ownerId = fd.get('ownerId');
      deal.nextStep = fd.get('nextStep').trim();
      deal.notes = fd.get('notes').trim();
      saveState();
      renderAll();
      renderDealDrawer();
      showToast('Deal updated');
    });

    drawer.querySelector('#drawer-delete-deal').addEventListener('click', () => {
      const idx = state.deals.findIndex((d) => d.id === deal.id);
      if (idx === -1) return;
      const [removed] = state.deals.splice(idx, 1);
      saveState();
      closeDealDrawer();
      renderAll();
      showToast(`Deleted "${removed.title}"`, () => {
        state.deals.splice(idx, 0, removed);
        saveState();
        renderAll();
      });
    });
  }

  // --------------------------------------------------------------------------
  // Modals: New Contact & New Deal
  // --------------------------------------------------------------------------
  function openModal(html) {
    const backdrop = document.getElementById('modal-backdrop');
    const dialog = document.getElementById('modal-dialog');
    dialog.innerHTML = html;
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    const firstInput = dialog.querySelector('input, select, textarea');
    if (firstInput) setTimeout(() => firstInput.focus(), 50);
  }

  function closeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
  }

  function openContactModal() {
    const companiesList = Object.values(state.companies).sort((a, b) => a.name.localeCompare(b.name));
    openModal(`
      <div class="modal-header">
        <h2>New Contact</h2>
        <button class="icon-btn" id="modal-close" type="button" aria-label="Close">${ICONS.close}</button>
      </div>
      <form id="new-contact-form">
        <div class="modal-body">
          <div class="form-grid-2">
            <div class="field">
              <label>Full Name *</label>
              <input class="input" name="name" placeholder="e.g., Jordan Patel" required />
            </div>
            <div class="field">
              <label>Title / Role</label>
              <input class="input" name="title" placeholder="e.g., VP of Operations" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Email *</label>
              <input class="input" type="email" name="email" placeholder="jordan@company.com" required />
            </div>
            <div class="field">
              <label>Phone</label>
              <input class="input" name="phone" placeholder="+1 (312) 555-0199" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Company *</label>
              <input class="input" name="companyName" list="existing-companies-list" placeholder="Pick or type new company..." required />
              <datalist id="existing-companies-list">
                ${companiesList.map((co) => `<option value="${esc(co.name)}"></option>`).join('')}
              </datalist>
            </div>
            <div class="field">
              <label>Industry (for new company)</label>
              <input class="input" name="industry" placeholder="e.g., Supply Chain" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Status</label>
              <select class="select" name="status">
                <option value="lead">Lead</option>
                <option value="active">Active Deal</option>
                <option value="customer">Customer</option>
                <option value="nurture">Nurture</option>
              </select>
            </div>
            <div class="field">
              <label>Owner</label>
              <select class="select" name="ownerId">
                ${state.team.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Location</label>
              <input class="input" name="location" placeholder="e.g., Seattle, WA" />
            </div>
            <div class="field">
              <label>Lead Source</label>
              <input class="input" name="source" placeholder="e.g., Inbound Demo" value="Inbound Demo" />
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="modal-cancel" type="button">Cancel</button>
          <button class="btn btn-primary" type="submit">Create Contact</button>
        </div>
      </form>
    `);

    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-cancel').addEventListener('click', closeModal);
    document.getElementById('new-contact-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const companyName = fd.get('companyName').trim();
      let company = Object.values(state.companies).find(
        (co) => co.name.toLowerCase() === companyName.toLowerCase()
      );
      if (!company) {
        const coId = uid('co');
        company = {
          id: coId,
          name: companyName || 'Independent',
          industry: fd.get('industry').trim() || 'B2B Operations',
          employees: '50–200 employees',
          revenue: 'Mid-Market',
          hq: fd.get('location').trim() || 'United States',
          website: '',
          summary: '',
        };
        state.companies[coId] = company;
      }

      const palette = [
        { color: '#165B48', bg: '#DFF0EA' },
        { color: '#2F5580', bg: '#E3ECF6' },
        { color: '#A34828', bg: '#F9E8E1' },
        { color: '#5A438A', bg: '#ECE7F7' },
        { color: '#8B5A12', bg: '#FAF0DC' },
      ];
      const swatch = palette[state.contacts.length % palette.length];

      const newContact = {
        id: uid('c'),
        name: fd.get('name').trim(),
        title: fd.get('title').trim() || 'Operations Lead',
        companyId: company.id,
        email: fd.get('email').trim(),
        phone: fd.get('phone').trim(),
        location: fd.get('location').trim(),
        timezone: '',
        linkedin: '',
        status: fd.get('status'),
        ownerId: fd.get('ownerId'),
        source: fd.get('source').trim() || 'Direct',
        pinned: false,
        avatarColor: swatch.color,
        avatarBg: swatch.bg,
        tags: ['New'],
        createdAt: new Date().toISOString(),
        buyingNotes: {
          painPoints: '',
          decisionProcess: '',
          incumbent: '',
          budgetCycle: '',
        },
      };

      state.contacts.unshift(newContact);
      state.activities.unshift({
        id: uid('a'),
        contactId: newContact.id,
        type: 'note',
        authorId: newContact.ownerId,
        body: `Added ${newContact.name} (${newContact.title} at ${company.name}) via ${newContact.source}.`,
        timestamp: new Date().toISOString(),
        pinned: false,
      });

      saveState();
      closeModal();
      navigate(`#contact/${newContact.id}`);
      showToast(`Created contact ${newContact.name}`);
    });
  }

  function openDealModal(prefill = {}) {
    const defaultContact = prefill.contactId
      ? getContact(prefill.contactId)
      : state.contacts[0];
    const defaultStage = prefill.stage || 'qualified';
    const defaultOwner = defaultContact ? defaultContact.ownerId : state.team[0].id;

    openModal(`
      <div class="modal-header">
        <h2>New Deal</h2>
        <button class="icon-btn" id="modal-close" type="button" aria-label="Close">${ICONS.close}</button>
      </div>
      <form id="new-deal-form">
        <div class="modal-body">
          <div class="field">
            <label>Deal Title *</label>
            <input class="input" name="title" placeholder="e.g., Warehouse Telemetry Expansion" required />
          </div>
          <div class="field">
            <label>Primary Contact *</label>
            <select class="select" name="contactId" required>
              ${state.contacts
                .map(
                  (c) => `
                <option value="${esc(c.id)}" ${defaultContact && c.id === defaultContact.id ? 'selected' : ''}>
                  ${esc(c.name)} — ${esc(getCompany(c.companyId).name)}
                </option>
              `
                )
                .join('')}
            </select>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Deal Value ($) *</label>
              <input class="input num" type="number" name="amount" min="0" step="500" value="35000" required />
            </div>
            <div class="field">
              <label>Stage</label>
              <select class="select" name="stage">
                ${state.stages
                  .map(
                    (s) => `<option value="${esc(s.id)}" ${s.id === defaultStage ? 'selected' : ''}>${esc(s.label)} (${s.prob}%)</option>`
                  )
                  .join('')}
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>Expected Close Date</label>
              <input class="input num" type="date" name="closeDate" value="${window.CRM_SEED.dateOffset(30)}" />
            </div>
            <div class="field">
              <label>Owner</label>
              <select class="select" name="ownerId">
                ${state.team
                  .map((m) => `<option value="${esc(m.id)}" ${m.id === defaultOwner ? 'selected' : ''}>${esc(m.name)}</option>`)
                  .join('')}
              </select>
            </div>
          </div>
          <div class="field">
            <label>Next Step</label>
            <input class="input" name="nextStep" placeholder="e.g., Schedule technical discovery call with Ops team" />
          </div>
          <div class="field">
            <label>Notes</label>
            <textarea class="textarea" name="notes" placeholder="Scope, seat count, key requirements..."></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="modal-cancel" type="button">Cancel</button>
          <button class="btn btn-primary" type="submit">Create Deal</button>
        </div>
      </form>
    `);

    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-cancel').addEventListener('click', closeModal);
    document.getElementById('new-deal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const contact = getContact(fd.get('contactId'));
      const stageId = fd.get('stage');
      const stage = getStage(stageId);

      const newDeal = {
        id: uid('d'),
        title: fd.get('title').trim(),
        companyId: contact ? contact.companyId : 'co-unknown',
        contactId: contact ? contact.id : null,
        ownerId: fd.get('ownerId'),
        stage: stageId,
        amount: Math.max(0, Number(fd.get('amount')) || 0),
        probability: stage.prob,
        closeDate: fd.get('closeDate') || window.CRM_SEED.dateOffset(30),
        daysInStage: 0,
        health: 'on_track',
        nextStep: fd.get('nextStep').trim(),
        notes: fd.get('notes').trim(),
        createdAt: new Date().toISOString(),
      };

      state.deals.unshift(newDeal);
      if (contact) {
        if (contact.status === 'lead' && stageId !== 'lost') contact.status = 'active';
        if (stageId === 'won') contact.status = 'customer';
        state.activities.unshift({
          id: uid('a'),
          contactId: contact.id,
          dealId: newDeal.id,
          type: 'stage',
          authorId: newDeal.ownerId,
          body: `Opened deal "${newDeal.title}" (${formatMoney(newDeal.amount)}) in ${stage.label}`,
          timestamp: new Date().toISOString(),
          pinned: false,
        });
      }

      saveState();
      closeModal();
      renderAll();
      showToast(`Created deal "${newDeal.title}"`);
    });
  }

  // --------------------------------------------------------------------------
  // Command Palette (Cmd+K / Ctrl+K)
  // --------------------------------------------------------------------------
  function openCmdPalette() {
    ui.cmdOpen = true;
    ui.cmdQuery = '';
    ui.cmdIndex = 0;
    const backdrop = document.getElementById('cmd-backdrop');
    const input = document.getElementById('cmd-input');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    input.value = '';
    renderCmdResults();
    setTimeout(() => input.focus(), 20);
  }

  function closeCmdPalette() {
    ui.cmdOpen = false;
    const backdrop = document.getElementById('cmd-backdrop');
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
  }

  function getCmdItems() {
    const q = ui.cmdQuery.trim().toLowerCase();
    const items = [];

    const actions = [
      { group: 'Quick Actions', title: 'Go to Deals Pipeline', sub: 'Kanban board & forecast', right: 'View', run: () => navigate('#pipeline') },
      { group: 'Quick Actions', title: 'Go to Contacts Directory', sub: 'All team contacts', right: 'View', run: () => navigate('#contacts') },
      { group: 'Quick Actions', title: 'Create New Contact', sub: 'Add a person to the CRM', right: 'Action', run: () => openContactModal() },
      { group: 'Quick Actions', title: 'Create New Deal', sub: 'Add an opportunity to the pipeline', right: 'Action', run: () => openDealModal() },
    ];

    state.contacts.forEach((c) => {
      const company = getCompany(c.companyId);
      const hay = `${c.name} ${c.title} ${company.name} ${c.email}`.toLowerCase();
      if (!q || hay.includes(q)) {
        items.push({
          group: 'Contacts',
          avatar: renderAvatar(c.name, c.avatarColor, c.avatarBg, 'xs'),
          title: c.name,
          sub: `${c.title} · ${company.name}`,
          right: statusMeta(c.status).label,
          run: () => navigate(`#contact/${c.id}`),
        });
      }
    });

    state.deals.forEach((d) => {
      const company = getCompany(d.companyId);
      const hay = `${d.title} ${company.name} ${getStage(d.stage).label}`.toLowerCase();
      if (!q || hay.includes(q)) {
        items.push({
          group: 'Deals',
          title: d.title,
          sub: `${company.name} · ${getStage(d.stage).label}`,
          right: formatMoney(d.amount),
          run: () => openDealDrawer(d.id),
        });
      }
    });

    actions.forEach((act) => {
      if (!q || `${act.title} ${act.sub}`.toLowerCase().includes(q)) {
        items.push(act);
      }
    });

    return items.slice(0, 14);
  }

  function renderCmdResults() {
    const container = document.getElementById('cmd-results');
    const items = getCmdItems();
    if (!items.length) {
      container.innerHTML = `<div style="padding:22px;text-align:center;color:var(--ink-muted);font-size:13px">No results for "${esc(ui.cmdQuery)}"</div>`;
      return;
    }

    if (ui.cmdIndex >= items.length) ui.cmdIndex = 0;

    let html = '';
    let lastGroup = null;
    items.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        html += `<div class="cmd-group-title">${esc(item.group)}</div>`;
        lastGroup = item.group;
      }
      html += `
        <div class="cmd-item ${idx === ui.cmdIndex ? 'selected' : ''}" data-cmd-idx="${idx}">
          <div class="cmd-item-left">
            ${item.avatar || ''}
            <div>
              <div class="cmd-item-title">${esc(item.title)}</div>
              <div class="cmd-item-sub">${esc(item.sub)}</div>
            </div>
          </div>
          <span class="cmd-item-right num">${esc(item.right)}</span>
        </div>
      `;
    });
    container.innerHTML = html;

    container.querySelectorAll('[data-cmd-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.cmdIdx);
        closeCmdPalette();
        items[idx].run();
      });
    });
  }

  // --------------------------------------------------------------------------
  // Render Orchestration
  // --------------------------------------------------------------------------
  function renderMain() {
    const main = document.getElementById('main-content');
    if (ui.route.view === 'contacts') {
      renderContactsView(main);
    } else if (ui.route.view === 'contact') {
      renderContactDetailView(main, ui.route.contactId);
    } else {
      renderPipelineView(main);
    }
  }

  function renderAll() {
    renderSidebar();
    renderMain();
  }

  // --------------------------------------------------------------------------
  // Mobile Sidebar Helpers & Global Event Wiring
  // --------------------------------------------------------------------------
  function openMobileSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebar-backdrop').classList.add('open');
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
  }

  function init() {
    // Route listeners
    window.addEventListener('hashchange', handleRouteChange);

    // Mobile nav
    document.getElementById('mobile-menu-btn').addEventListener('click', openMobileSidebar);
    document.getElementById('sidebar-close-btn').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);
    document.getElementById('mobile-search-btn').addEventListener('click', openCmdPalette);

    // Command palette triggers
    document.getElementById('open-cmd-palette').addEventListener('click', openCmdPalette);
    document.getElementById('cmd-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'cmd-backdrop') closeCmdPalette();
    });

    const cmdInput = document.getElementById('cmd-input');
    cmdInput.addEventListener('input', (e) => {
      ui.cmdQuery = e.target.value;
      ui.cmdIndex = 0;
      renderCmdResults();
    });

    cmdInput.addEventListener('keydown', (e) => {
      const items = getCmdItems();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        ui.cmdIndex = (ui.cmdIndex + 1) % Math.max(1, items.length);
        renderCmdResults();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        ui.cmdIndex = (ui.cmdIndex - 1 + Math.max(1, items.length)) % Math.max(1, items.length);
        renderCmdResults();
      } else if (e.key === 'Enter' && items[ui.cmdIndex]) {
        e.preventDefault();
        closeCmdPalette();
        items[ui.cmdIndex].run();
      } else if (e.key === 'Escape') {
        closeCmdPalette();
      }
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (ui.cmdOpen) closeCmdPalette();
        else openCmdPalette();
      } else if (e.key === 'Escape') {
        if (ui.cmdOpen) closeCmdPalette();
        else if (document.getElementById('modal-backdrop').classList.contains('open')) closeModal();
        else if (ui.openDealId) closeDealDrawer();
      }
    });

    // Backdrops
    document.getElementById('deal-drawer-backdrop').addEventListener('click', closeDealDrawer);
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    // Reset demo data
    document.getElementById('reset-demo-btn').addEventListener('click', () => {
      state = window.CRM_SEED.createSeedData();
      ui.selectedContacts.clear();
      ui.pipelineSearch = '';
      ui.pipelineOwner = 'all';
      ui.contactsSearch = '';
      ui.contactsStatus = 'all';
      ui.contactsOwner = 'all';
      saveState();
      closeDealDrawer();
      renderAll();
      showToast('Demo data restored');
    });

    // Initial render
    handleRouteChange();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

(function () {
  'use strict';

  var D = window.CRMData;
  var I = window.CRMIcons;

  var app = {
    state: D.loadState(),
    ui: {
      repFilter: 'all',
      contacts: {
        search: '',
        status: 'all',
        sort: 'activity'
      },
      pipeline: {
        search: '',
        mode: 'board',
        showLost: false,
        sort: 'closeDate'
      },
      contactDetail: {
        activityFilter: 'all',
        composerTab: 'note'
      }
    },

    persist: function () {
      D.saveState(this.state);
    },

    getContactById: function (id) {
      for (var i = 0; i < this.state.contacts.length; i++) {
        if (this.state.contacts[i].id === id) return this.state.contacts[i];
      }
      return null;
    },

    getDealById: function (id) {
      for (var i = 0; i < this.state.deals.length; i++) {
        if (this.state.deals[i].id === id) return this.state.deals[i];
      }
      return null;
    },

    createContact: function (payload) {
      var now = new Date().toISOString();
      var contact = {
        id: D.generateId('c'),
        firstName: payload.firstName,
        lastName: payload.lastName,
        title: payload.title || 'Operations Lead',
        company: payload.company,
        companyIndustry: payload.companyIndustry || 'B2B Operations',
        companySize: payload.companySize || '100–250 employees',
        companyRevenue: payload.companyRevenue || '—',
        companyWebsite: payload.companyWebsite || '',
        email: payload.email,
        phone: payload.phone || '',
        mobile: payload.mobile || '',
        linkedin: payload.linkedin || '',
        location: payload.location || 'United States',
        timezone: payload.timezone || '',
        status: payload.status || 'Lead',
        ownerId: payload.ownerId || D.REPS[0].id,
        source: payload.source || 'Inbound Demo',
        tags: Array.isArray(payload.tags) ? payload.tags : [],
        pinned: false,
        avatarTone: this.state.contacts.length % D.AVATAR_TONES.length,
        createdAt: now,
        lastActivityAt: now,
        lastActivitySummary: 'Contact added to Kestrel CRM',
        bio: payload.bio || ''
      };

      this.state.contacts.unshift(contact);
      this.state.activities.unshift({
        id: D.generateId('a'),
        contactId: contact.id,
        dealId: null,
        type: 'note',
        title: 'Contact Created',
        body: 'Added ' + D.getFullName(contact) + ' (' + contact.title + ' at ' + contact.company + ') via ' + contact.source + '.',
        outcome: null,
        authorId: contact.ownerId,
        createdAt: now
      });

      this.persist();
      this.render();
      return contact;
    },

    updateContact: function (id, patch) {
      var c = this.getContactById(id);
      if (!c) return;
      var oldCompany = c.company;
      Object.keys(patch).forEach(function (k) {
        c[k] = patch[k];
      });
      if (patch.company && patch.company !== oldCompany) {
        this.state.deals.forEach(function (d) {
          if (d.contactId === c.id) d.company = c.company;
        });
      }
      this.persist();
      this.render();
    },

    togglePinContact: function (id) {
      var c = this.getContactById(id);
      if (!c) return;
      c.pinned = !c.pinned;
      this.persist();
      this.render();
      window.CRMModals.showToast(c.pinned ? 'Pinned ' + D.getFullName(c) + ' to sidebar' : 'Unpinned ' + D.getFullName(c));
    },

    createDeal: function (payload) {
      var now = new Date().toISOString();
      var deal = {
        id: D.generateId('d'),
        title: payload.title,
        contactId: payload.contactId,
        company: payload.company,
        value: Number(payload.value) || 0,
        stage: payload.stage || 'discovery',
        probability: typeof payload.probability === 'number' ? payload.probability : D.getStage(payload.stage || 'discovery').defaultProb,
        ownerId: payload.ownerId || D.REPS[0].id,
        closeDate: payload.closeDate || D.isoDateOnly(21),
        createdAt: now,
        nextStep: payload.nextStep || '',
        notes: payload.notes || '',
        priority: payload.priority || 'normal'
      };

      this.state.deals.unshift(deal);
      var contact = this.getContactById(deal.contactId);
      if (contact) {
        if (deal.stage === 'won') {
          contact.status = 'Customer';
        } else if (contact.status === 'Lead') {
          contact.status = 'Opportunity';
        }
        var stageLabel = D.getStage(deal.stage).label;
        this.recordActivityInternal({
          contactId: contact.id,
          dealId: deal.id,
          type: 'deal',
          title: 'Created deal: ' + deal.title + ' (' + D.formatCurrency(deal.value) + ')',
          body: 'Added to ' + stageLabel + ' stage' + (deal.nextStep ? '. Next step: ' + deal.nextStep : '.'),
          outcome: stageLabel,
          authorId: deal.ownerId
        });
      }

      this.persist();
      this.render();
      return deal;
    },

    updateDeal: function (id, patch) {
      var deal = this.getDealById(id);
      if (!deal) return;
      var prevStage = deal.stage;
      Object.keys(patch).forEach(function (k) {
        deal[k] = patch[k];
      });
      if (patch.stage && patch.stage !== prevStage) {
        if (patch.stage === 'won') {
          var contact = this.getContactById(deal.contactId);
          if (contact) contact.status = 'Customer';
        }
        this.logStageChange(deal, prevStage, patch.stage);
      }
      this.persist();
      this.render();
    },

    moveDealStage: function (dealId, targetStageId, silent) {
      var deal = this.getDealById(dealId);
      if (!deal || deal.stage === targetStageId) return;

      var prevStageId = deal.stage;
      var prevProb = deal.probability;
      var nextStage = D.getStage(targetStageId);

      deal.stage = targetStageId;
      deal.probability = nextStage.defaultProb;

      var contact = this.getContactById(deal.contactId);
      if (contact && targetStageId === 'won') {
        contact.status = 'Customer';
      }

      if (!silent) {
        this.logStageChange(deal, prevStageId, targetStageId);
      }

      this.persist();
      this.render();

      if (!silent) {
        var self = this;
        window.CRMModals.showToast(
          'Moved “' + deal.title + '” to ' + nextStage.label,
          {
            tone: targetStageId === 'won' ? 'success' : '',
            actionLabel: 'Undo',
            onAction: function () {
              deal.stage = prevStageId;
              deal.probability = prevProb;
              self.persist();
              self.render();
              window.CRMModals.showToast('Reverted “' + deal.title + '” to ' + D.getStage(prevStageId).label);
            }
          }
        );
      }
    },

    logStageChange: function (deal, fromStageId, toStageId) {
      var fromSt = D.getStage(fromStageId);
      var toSt = D.getStage(toStageId);
      var contact = this.getContactById(deal.contactId);
      if (!contact) return;

      this.recordActivityInternal({
        contactId: contact.id,
        dealId: deal.id,
        type: 'deal',
        title: toStageId === 'won'
          ? 'Closed Won: ' + deal.title + ' — ' + D.formatCurrency(deal.value)
          : 'Stage moved: ' + fromSt.label + ' → ' + toSt.label,
        body: deal.title + ' (' + D.formatCurrency(deal.value) + ') updated to ' + toSt.label + ' (' + deal.probability + '% probability).',
        outcome: toStageId === 'won' ? 'Closed Won' : 'Stage Change',
        authorId: this.ui.repFilter !== 'all' ? this.ui.repFilter : deal.ownerId
      });
    },

    deleteDeal: function (id) {
      this.state.deals = this.state.deals.filter(function (d) { return d.id !== id; });
      this.persist();
      this.render();
    },

    recordActivityInternal: function (payload) {
      var now = new Date().toISOString();
      var act = {
        id: D.generateId('a'),
        contactId: payload.contactId,
        dealId: payload.dealId || null,
        type: payload.type || 'note',
        title: payload.title,
        body: payload.body || '',
        outcome: payload.outcome || null,
        authorId: payload.authorId || D.REPS[0].id,
        createdAt: now,
        pinned: false
      };
      this.state.activities.unshift(act);

      var contact = this.getContactById(payload.contactId);
      if (contact) {
        contact.lastActivityAt = now;
        contact.lastActivitySummary = payload.title || (payload.body ? payload.body.slice(0, 72) : 'Activity logged');
      }
      return act;
    },

    createActivity: function (payload) {
      this.recordActivityInternal(payload);
      this.persist();
      this.render();
    },

    togglePinActivity: function (activityId) {
      for (var i = 0; i < this.state.activities.length; i++) {
        if (this.state.activities[i].id === activityId) {
          this.state.activities[i].pinned = !this.state.activities[i].pinned;
          break;
        }
      }
      this.persist();
      this.render();
    },

    deleteActivity: function (activityId) {
      this.state.activities = this.state.activities.filter(function (a) { return a.id !== activityId; });
      this.persist();
      this.render();
      window.CRMModals.showToast('Activity removed');
    },

    createTask: function (payload) {
      this.state.tasks.unshift({
        id: D.generateId('t'),
        contactId: payload.contactId,
        title: payload.title,
        dueDate: payload.dueDate || D.isoDateOnly(2),
        ownerId: payload.ownerId || D.REPS[0].id,
        completed: false,
        createdAt: new Date().toISOString()
      });
      this.persist();
      this.render();
      window.CRMModals.showToast('Follow-up task added');
    },

    toggleTask: function (taskId) {
      for (var i = 0; i < this.state.tasks.length; i++) {
        if (this.state.tasks[i].id === taskId) {
          this.state.tasks[i].completed = !this.state.tasks[i].completed;
          var done = this.state.tasks[i].completed;
          this.persist();
          this.render();
          window.CRMModals.showToast(done ? 'Task marked complete' : 'Task reopened');
          return;
        }
      }
    },

    deleteTask: function (taskId) {
      this.state.tasks = this.state.tasks.filter(function (t) { return t.id !== taskId; });
      this.persist();
      this.render();
    },

    copyToClipboard: function (text, successMsg) {
      var msg = successMsg || 'Copied to clipboard';
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          window.CRMModals.showToast(msg);
        }).catch(function () {
          fallbackCopy(text, msg);
        });
      } else {
        fallbackCopy(text, msg);
      }
    },

    parseRoute: function () {
      var raw = (window.location.hash || '').replace(/^#/, '');
      if (!raw || raw === 'contacts') {
        return { view: 'contacts', id: null };
      }
      if (raw === 'pipeline') {
        return { view: 'pipeline', id: null };
      }
      if (raw.indexOf('contact/') === 0) {
        return { view: 'contact', id: decodeURIComponent(raw.slice('contact/'.length)) };
      }
      return { view: 'contacts', id: null };
    },

    navigate: function (hash) {
      this.closeMobileSidebar();
      if (window.location.hash === hash) {
        this.render();
      } else {
        window.location.hash = hash;
      }
    },

    closeMobileSidebar: function () {
      var sidebar = document.getElementById('sidebar');
      var backdrop = document.getElementById('sidebarBackdrop');
      var btn = document.getElementById('mobileMenuBtn');
      if (sidebar) sidebar.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-open');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    },

    renderSidebar: function (route) {
      var repFilter = this.ui.repFilter;

      var scopedContacts = this.state.contacts.filter(function (c) {
        return repFilter === 'all' || c.ownerId === repFilter;
      });
      var scopedOpenDeals = this.state.deals.filter(function (d) {
        return D.getStage(d.stage).isOpen && (repFilter === 'all' || d.ownerId === repFilter);
      });

      var contactBadge = document.getElementById('sidebarContactCount');
      var dealBadge = document.getElementById('sidebarDealCount');
      if (contactBadge) contactBadge.textContent = String(scopedContacts.length);
      if (dealBadge) dealBadge.textContent = String(scopedOpenDeals.length);

      // Active state on main nav
      var navItems = document.querySelectorAll('.nav-item[data-nav]');
      for (var i = 0; i < navItems.length; i++) {
        var navType = navItems[i].getAttribute('data-nav');
        var isActive = route.view === navType;
        navItems[i].classList.toggle('is-active', isActive);
      }

      // Pinned / Key Contacts
      var pinned = this.state.contacts.filter(function (c) { return c.pinned; });
      if (!pinned.length) pinned = this.state.contacts.slice(0, 4);

      var pinnedEl = document.getElementById('pinnedContactsList');
      if (pinnedEl) {
        pinnedEl.innerHTML = pinned.slice(0, 6).map(function (c) {
          var tone = D.getAvatarTone(c.avatarTone);
          var isCurrent = route.view === 'contact' && route.id === c.id;
          return (
            '<a href="#contact/' + D.escapeHtml(c.id) + '" class="pinned-contact-item' + (isCurrent ? ' is-active' : '') + '">' +
              '<span class="avatar avatar-xxs" style="background:' + tone.bg + ';color:' + tone.fg + '">' +
                D.escapeHtml(D.getInitials(c.firstName, c.lastName)) +
              '</span>' +
              '<span class="pinned-contact-copy">' +
                '<span class="pinned-contact-name">' + D.escapeHtml(D.getFullName(c)) + '</span>' +
                '<span class="pinned-contact-co">' + D.escapeHtml(c.company) + '</span>' +
              '</span>' +
            '</a>'
          );
        }).join('');
      }

      // Live Team Quota Widget
      var wonAll = this.state.deals
        .filter(function (d) { return d.stage === 'won' && (repFilter === 'all' || d.ownerId === repFilter); })
        .reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);

      var quota = repFilter === 'all' ? (this.state.teamQuota || 240000) : Math.round((this.state.teamQuota || 240000) / D.REPS.length);
      var pct = Math.min(100, Math.round((wonAll / quota) * 100));
      var quotaTitle = repFilter === 'all' ? 'Q2 Team Quota' : D.getRep(repFilter).firstName + '’s Q2 Quota';

      var quotaEl = document.getElementById('sidebarQuotaCard');
      if (quotaEl) {
        quotaEl.innerHTML =
          '<div class="quota-header">' +
            '<span class="quota-title">' + D.escapeHtml(quotaTitle) + '</span>' +
            '<span class="quota-pct tabular">' + pct + '%</span>' +
          '</div>' +
          '<div class="quota-bar-track" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100">' +
            '<div class="quota-bar-fill" style="width:' + pct + '%"></div>' +
          '</div>' +
          '<div class="quota-sub tabular">' +
            D.escapeHtml(D.formatCurrency(wonAll, true)) + ' of ' + D.escapeHtml(D.formatCurrency(quota, true)) + ' closed won' +
          '</div>';
      }
    },

    render: function () {
      var route = this.parseRoute();
      this.renderSidebar(route);

      var main = document.getElementById('mainContent');
      if (!main) return;

      if (route.view === 'pipeline') {
        document.title = 'Deals Pipeline · Kestrel CRM';
        window.CRMViews.pipeline.render(main, this);
      } else if (route.view === 'contact') {
        var c = this.getContactById(route.id);
        document.title = (c ? D.getFullName(c) + ' · ' : 'Contact · ') + 'Kestrel CRM';
        window.CRMViews.contactDetail.render(main, this, route.id);
      } else {
        document.title = 'Contacts · Kestrel CRM';
        window.CRMViews.contacts.render(main, this);
      }
    },

    init: function () {
      var self = this;

      // Populate sidebar icons
      var contactsIconEl = document.getElementById('navIconContacts');
      var pipelineIconEl = document.getElementById('navIconPipeline');
      if (contactsIconEl) contactsIconEl.innerHTML = I.users(16);
      if (pipelineIconEl) pipelineIconEl.innerHTML = I.kanban(16);

      // Populate rep selector
      var repSelect = document.getElementById('globalRepSelect');
      if (repSelect) {
        var opts = '<option value="all">All Reps (4)</option>';
        D.REPS.forEach(function (r) {
          opts += '<option value="' + D.escapeHtml(r.id) + '">' + D.escapeHtml(r.name) + '</option>';
        });
        repSelect.innerHTML = opts;
        repSelect.value = this.ui.repFilter;
        repSelect.addEventListener('change', function (e) {
          self.ui.repFilter = e.target.value;
          self.render();
        });
      }

      // Quick search buttons & Cmd+K shortcut
      var openSearchBtn = document.getElementById('openQuickSearch');
      var mobileSearchBtn = document.getElementById('mobileSearchBtn');
      if (openSearchBtn) {
        openSearchBtn.addEventListener('click', function () {
          self.closeMobileSidebar();
          window.CRMModals.openQuickSearch();
        });
      }
      if (mobileSearchBtn) {
        mobileSearchBtn.addEventListener('click', function () {
          window.CRMModals.openQuickSearch();
        });
      }

      document.addEventListener('keydown', function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          window.CRMModals.openQuickSearch();
          return;
        }
        if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
          var tag = document.activeElement ? document.activeElement.tagName : '';
          if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !document.body.classList.contains('modal-open')) {
            e.preventDefault();
            window.CRMModals.openQuickSearch();
          }
        }
      });

      // Reset demo data button
      var resetBtn = document.getElementById('resetDemoBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          if (window.confirm('Reset all contacts, deals, tasks, and notes back to the original demo dataset?')) {
            self.state = D.resetState();
            self.ui.repFilter = 'all';
            if (repSelect) repSelect.value = 'all';
            self.ui.contacts = { search: '', status: 'all', sort: 'activity' };
            self.ui.pipeline = { search: '', mode: 'board', showLost: false, sort: 'closeDate' };
            self.render();
            window.CRMModals.showToast('Demo data restored');
          }
        });
      }

      // Mobile menu drawer toggle
      var mobileMenuBtn = document.getElementById('mobileMenuBtn');
      var sidebar = document.getElementById('sidebar');
      var backdrop = document.getElementById('sidebarBackdrop');

      function openMobile() {
        if (sidebar) sidebar.classList.add('is-open');
        if (backdrop) backdrop.classList.add('is-open');
        if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'true');
      }

      if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function () {
          if (sidebar && sidebar.classList.contains('is-open')) {
            self.closeMobileSidebar();
          } else {
            openMobile();
          }
        });
      }
      if (backdrop) {
        backdrop.addEventListener('click', function () {
          self.closeMobileSidebar();
        });
      }

      if (sidebar) {
        sidebar.addEventListener('click', function (e) {
          if (e.target.closest('a[href^="#"]')) {
            self.closeMobileSidebar();
          }
        });
      }

      window.addEventListener('hashchange', function () {
        self.render();
        window.scrollTo(0, 0);
      });

      this.render();
    }
  };

  function fallbackCopy(text, msg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      window.CRMModals.showToast(msg);
    } catch (e) {
      window.CRMModals.showToast(text);
    }
  }

  window.CRMApp = app;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { app.init(); });
  } else {
    app.init();
  }
})();

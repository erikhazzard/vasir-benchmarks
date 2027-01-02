(function () {
  'use strict';

  var D = window.CRMData;
  var I = window.CRMIcons;
  var activeEscHandler = null;

  function getModalRoot() {
    return document.getElementById('modalRoot');
  }

  function closeModal() {
    var root = getModalRoot();
    if (root) root.innerHTML = '';
    if (activeEscHandler) {
      document.removeEventListener('keydown', activeEscHandler);
      activeEscHandler = null;
    }
    document.body.classList.remove('modal-open');
  }

  function bindModalClose(backdropEl) {
    document.body.classList.add('modal-open');
    if (activeEscHandler) {
      document.removeEventListener('keydown', activeEscHandler);
    }
    activeEscHandler = function (e) {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    document.addEventListener('keydown', activeEscHandler);

    if (backdropEl) {
      backdropEl.addEventListener('click', function (e) {
        if (e.target === backdropEl) {
          closeModal();
        }
      });
    }
  }

  // Toast notifications
  function showToast(message, opts) {
    var options = opts || {};
    var stack = document.getElementById('toastStack');
    if (!stack) return;

    var toast = document.createElement('div');
    toast.className = 'toast' + (options.tone ? ' toast-' + options.tone : '');

    var html = '<span class="toast-msg">' + D.escapeHtml(message) + '</span>';
    if (options.actionLabel && typeof options.onAction === 'function') {
      html += '<button type="button" class="toast-action">' + D.escapeHtml(options.actionLabel) + '</button>';
    }
    toast.innerHTML = html;
    stack.appendChild(toast);

    var removed = false;
    function dismiss() {
      if (removed) return;
      removed = true;
      toast.classList.add('is-leaving');
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 180);
    }

    if (options.actionLabel && typeof options.onAction === 'function') {
      var btn = toast.querySelector('.toast-action');
      if (btn) {
        btn.addEventListener('click', function () {
          options.onAction();
          dismiss();
        });
      }
    }

    setTimeout(dismiss, options.duration || 3600);
  }

  // New or Edit Contact Modal
  function openContactModal(existingContact) {
    var isEdit = Boolean(existingContact);
    var c = existingContact || {};
    var app = window.CRMApp;
    var defaultRep = app.ui.repFilter !== 'all' ? app.ui.repFilter : D.REPS[0].id;

    var repOptions = D.REPS.map(function (rep) {
      var selected = (c.ownerId || defaultRep) === rep.id ? ' selected' : '';
      return '<option value="' + D.escapeHtml(rep.id) + '"' + selected + '>' + D.escapeHtml(rep.name) + '</option>';
    }).join('');

    var statusOptions = D.STATUSES.map(function (st) {
      var selected = (c.status || 'Lead') === st ? ' selected' : '';
      return '<option value="' + D.escapeHtml(st) + '"' + selected + '>' + D.escapeHtml(st) + '</option>';
    }).join('');

    var sources = ['Inbound Demo', 'Outbound Sequence', 'Executive Referral', 'Partner Referral', 'Trade Show (Modex)', 'Webinar Attendee', 'Account Expansion'];
    var sourceOptions = sources.map(function (src) {
      var selected = (c.source || 'Inbound Demo') === src ? ' selected' : '';
      return '<option value="' + D.escapeHtml(src) + '"' + selected + '>' + D.escapeHtml(src) + '</option>';
    }).join('');

    var modalHtml =
      '<div class="modal-backdrop" id="contactModalBackdrop">' +
        '<div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="contactModalTitle">' +
          '<div class="modal-header">' +
            '<div>' +
              '<h2 class="modal-title" id="contactModalTitle">' + (isEdit ? 'Edit Contact' : 'New Contact') + '</h2>' +
              '<p class="modal-subtitle">' + (isEdit ? 'Update contact details and account metadata.' : 'Add a person to the team directory.') + '</p>' +
            '</div>' +
            '<button type="button" class="icon-btn" id="closeContactModal" aria-label="Close modal">' + I.x(18) + '</button>' +
          '</div>' +
          '<form id="contactModalForm" class="modal-form">' +
            '<div class="modal-body">' +
              '<div class="form-grid-2">' +
                '<div class="form-field">' +
                  '<label for="cfFirstName">First Name *</label>' +
                  '<input id="cfFirstName" name="firstName" type="text" required placeholder="e.g. Jordan" value="' + D.escapeHtml(c.firstName || '') + '" />' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="cfLastName">Last Name *</label>' +
                  '<input id="cfLastName" name="lastName" type="text" required placeholder="e.g. Alvarez" value="' + D.escapeHtml(c.lastName || '') + '" />' +
                '</div>' +
              '</div>' +

              '<div class="form-grid-2">' +
                '<div class="form-field">' +
                  '<label for="cfCompany">Company *</label>' +
                  '<input id="cfCompany" name="company" type="text" required placeholder="e.g. Northstar Logistics" value="' + D.escapeHtml(c.company || '') + '" />' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="cfTitle">Job Title</label>' +
                  '<input id="cfTitle" name="title" type="text" placeholder="e.g. VP of Operations" value="' + D.escapeHtml(c.title || '') + '" />' +
                '</div>' +
              '</div>' +

              '<div class="form-grid-2">' +
                '<div class="form-field">' +
                  '<label for="cfEmail">Email *</label>' +
                  '<input id="cfEmail" name="email" type="email" required placeholder="name@company.com" value="' + D.escapeHtml(c.email || '') + '" />' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="cfPhone">Work Phone</label>' +
                  '<input id="cfPhone" name="phone" type="text" placeholder="(555) 555-0100" value="' + D.escapeHtml(c.phone || '') + '" />' +
                '</div>' +
              '</div>' +

              '<div class="form-grid-3">' +
                '<div class="form-field">' +
                  '<label for="cfStatus">Lifecycle Status</label>' +
                  '<select id="cfStatus" name="status">' + statusOptions + '</select>' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="cfOwner">Owner</label>' +
                  '<select id="cfOwner" name="ownerId">' + repOptions + '</select>' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="cfSource">Lead Source</label>' +
                  '<select id="cfSource" name="source">' + sourceOptions + '</select>' +
                '</div>' +
              '</div>' +

              '<div class="form-grid-2">' +
                '<div class="form-field">' +
                  '<label for="cfLocation">Location</label>' +
                  '<input id="cfLocation" name="location" type="text" placeholder="e.g. Chicago, IL" value="' + D.escapeHtml(c.location || '') + '" />' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="cfIndustry">Industry</label>' +
                  '<input id="cfIndustry" name="companyIndustry" type="text" placeholder="e.g. Manufacturing" value="' + D.escapeHtml(c.companyIndustry || '') + '" />' +
                '</div>' +
              '</div>' +

              '<div class="form-grid-2">' +
                '<div class="form-field">' +
                  '<label for="cfSize">Company Size</label>' +
                  '<input id="cfSize" name="companySize" type="text" placeholder="e.g. 200 employees" value="' + D.escapeHtml(c.companySize || '') + '" />' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="cfTags">Tags (comma separated)</label>' +
                  '<input id="cfTags" name="tags" type="text" placeholder="Champion, Enterprise, Q2" value="' + D.escapeHtml((c.tags || []).join(', ')) + '" />' +
                '</div>' +
              '</div>' +

              '<div class="form-field">' +
                '<label for="cfBio">Context / Summary</label>' +
                '<textarea id="cfBio" name="bio" rows="3" placeholder="Key context, role in buying committee, or priorities…">' + D.escapeHtml(c.bio || '') + '</textarea>' +
              '</div>' +
            '</div>' +
            '<div class="modal-footer">' +
              '<button type="button" class="btn btn-secondary" id="cancelContactModal">Cancel</button>' +
              '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Changes' : 'Create Contact') + '</button>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>';

    var root = getModalRoot();
    root.innerHTML = modalHtml;
    var backdrop = document.getElementById('contactModalBackdrop');
    bindModalClose(backdrop);

    document.getElementById('closeContactModal').addEventListener('click', closeModal);
    document.getElementById('cancelContactModal').addEventListener('click', closeModal);
    document.getElementById('cfFirstName').focus();

    document.getElementById('contactModalForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var rawTags = String(fd.get('tags') || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);

      var payload = {
        firstName: String(fd.get('firstName') || '').trim(),
        lastName: String(fd.get('lastName') || '').trim(),
        company: String(fd.get('company') || '').trim(),
        title: String(fd.get('title') || '').trim() || 'Operations Lead',
        email: String(fd.get('email') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        status: String(fd.get('status') || 'Lead'),
        ownerId: String(fd.get('ownerId') || D.REPS[0].id),
        source: String(fd.get('source') || 'Inbound Demo'),
        location: String(fd.get('location') || '').trim() || 'United States',
        companyIndustry: String(fd.get('companyIndustry') || '').trim() || 'B2B Operations',
        companySize: String(fd.get('companySize') || '').trim() || '100–250 employees',
        tags: rawTags,
        bio: String(fd.get('bio') || '').trim()
      };

      if (!payload.firstName || !payload.lastName || !payload.company || !payload.email) {
        return;
      }

      if (isEdit) {
        app.updateContact(c.id, payload);
        closeModal();
        showToast('Updated ' + payload.firstName + ' ' + payload.lastName);
      } else {
        var created = app.createContact(payload);
        closeModal();
        showToast('Added ' + D.getFullName(created), {
          actionLabel: 'Open profile',
          onAction: function () {
            app.navigate('#contact/' + created.id);
          }
        });
      }
    });
  }

  // Deal Slide-Over Drawer (Create or Inspect & Edit)
  function openDealDrawer(opts) {
    var options = opts || {};
    var app = window.CRMApp;
    var existingDeal = options.dealId ? app.getDealById(options.dealId) : null;
    var isEdit = Boolean(existingDeal);

    var d = existingDeal || {
      title: '',
      contactId: options.contactId || (app.state.contacts[0] ? app.state.contacts[0].id : ''),
      value: 25000,
      stage: options.stage || 'discovery',
      probability: D.getStage(options.stage || 'discovery').defaultProb,
      ownerId: app.ui.repFilter !== 'all' ? app.ui.repFilter : D.REPS[0].id,
      closeDate: D.isoDateOnly(21),
      nextStep: '',
      notes: '',
      priority: 'normal'
    };

    var selectedStage = d.stage;
    var linkedContact = app.getContactById(d.contactId);

    var contactOptions = app.state.contacts
      .slice()
      .sort(function (a, b) { return D.getFullName(a).localeCompare(D.getFullName(b)); })
      .map(function (c) {
        var sel = c.id === d.contactId ? ' selected' : '';
        return '<option value="' + D.escapeHtml(c.id) + '"' + sel + '>' +
          D.escapeHtml(D.getFullName(c) + ' — ' + c.company) + '</option>';
      }).join('');

    var repOptions = D.REPS.map(function (rep) {
      var sel = rep.id === d.ownerId ? ' selected' : '';
      return '<option value="' + D.escapeHtml(rep.id) + '"' + sel + '>' + D.escapeHtml(rep.name) + '</option>';
    }).join('');

    var stagePills = D.STAGES.map(function (st) {
      var active = st.id === selectedStage ? ' is-selected' : '';
      return (
        '<button type="button" class="stage-choice-pill' + active + '" data-stage-pick="' + st.id + '">' +
          '<span class="stage-dot" style="background:' + st.color + '"></span>' +
          '<span>' + D.escapeHtml(st.label) + '</span>' +
        '</button>'
      );
    }).join('');

    var contactQuickBanner = '';
    if (isEdit && linkedContact) {
      var tone = D.getAvatarTone(linkedContact.avatarTone);
      contactQuickBanner =
        '<div class="drawer-contact-banner">' +
          '<div class="drawer-contact-left">' +
            '<span class="avatar avatar-sm" style="background:' + tone.bg + ';color:' + tone.fg + '">' +
              D.escapeHtml(D.getInitials(linkedContact.firstName, linkedContact.lastName)) +
            '</span>' +
            '<div>' +
              '<div class="drawer-contact-name">' + D.escapeHtml(D.getFullName(linkedContact)) + '</div>' +
              '<div class="drawer-contact-sub">' + D.escapeHtml(linkedContact.title + ' · ' + linkedContact.company) + '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="drawerOpenContactBtn">' +
            'View Contact ' + I.chevronRight(14) +
          '</button>' +
        '</div>';
    }

    var drawerHtml =
      '<div class="modal-backdrop modal-backdrop-drawer" id="dealDrawerBackdrop">' +
        '<div class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="dealDrawerTitle">' +
          '<div class="drawer-header">' +
            '<div>' +
              '<div class="drawer-eyebrow">' + (isEdit ? 'Deal Record' : 'New Deal') + '</div>' +
              '<h2 class="drawer-title" id="dealDrawerTitle">' + (isEdit ? D.escapeHtml(d.title) : 'Create Pipeline Deal') + '</h2>' +
            '</div>' +
            '<button type="button" class="icon-btn" id="closeDealDrawer" aria-label="Close drawer">' + I.x(18) + '</button>' +
          '</div>' +
          '<form id="dealDrawerForm" class="drawer-form">' +
            '<div class="drawer-body">' +
              contactQuickBanner +
              '<div class="form-field">' +
                '<label>Pipeline Stage</label>' +
                '<div class="stage-choice-grid" id="dealStageGrid">' + stagePills + '</div>' +
                '<input type="hidden" id="dfStage" name="stage" value="' + D.escapeHtml(selectedStage) + '" />' +
              '</div>' +

              '<div class="form-field">' +
                '<label for="dfTitle">Deal Name *</label>' +
                '<input id="dfTitle" name="title" type="text" required placeholder="e.g. Annual Platform License" value="' + D.escapeHtml(d.title || '') + '" />' +
              '</div>' +

              '<div class="form-field">' +
                '<label for="dfContact">Primary Contact *</label>' +
                '<select id="dfContact" name="contactId" required>' + contactOptions + '</select>' +
              '</div>' +

              '<div class="form-grid-3">' +
                '<div class="form-field">' +
                  '<label for="dfValue">Amount (USD) *</label>' +
                  '<input id="dfValue" name="value" type="number" min="0" step="500" required value="' + D.escapeHtml(d.value) + '" />' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="dfProb">Probability (%)</label>' +
                  '<input id="dfProb" name="probability" type="number" min="0" max="100" value="' + D.escapeHtml(d.probability) + '" />' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="dfCloseDate">Target Close</label>' +
                  '<input id="dfCloseDate" name="closeDate" type="date" value="' + D.escapeHtml(d.closeDate || '') + '" />' +
                '</div>' +
              '</div>' +

              '<div class="form-grid-2">' +
                '<div class="form-field">' +
                  '<label for="dfOwner">Deal Owner</label>' +
                  '<select id="dfOwner" name="ownerId">' + repOptions + '</select>' +
                '</div>' +
                '<div class="form-field">' +
                  '<label for="dfPriority">Priority</label>' +
                  '<select id="dfPriority" name="priority">' +
                    '<option value="normal"' + (d.priority !== 'high' ? ' selected' : '') + '>Standard</option>' +
                    '<option value="high"' + (d.priority === 'high' ? ' selected' : '') + '>High Priority</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +

              '<div class="form-field">' +
                '<label for="dfNextStep">Next Step</label>' +
                '<input id="dfNextStep" name="nextStep" type="text" placeholder="e.g. Review security questionnaire with IT" value="' + D.escapeHtml(d.nextStep || '') + '" />' +
              '</div>' +

              '<div class="form-field">' +
                '<label for="dfNotes">Deal Notes & Context</label>' +
                '<textarea id="dfNotes" name="notes" rows="4" placeholder="Decision criteria, competitors, pricing structure…">' + D.escapeHtml(d.notes || '') + '</textarea>' +
              '</div>' +
            '</div>' +

            '<div class="drawer-footer">' +
              (isEdit
                ? '<button type="button" class="btn btn-danger-ghost" id="deleteDealBtn">' + I.trash(15) + ' Delete</button>'
                : '<span></span>') +
              '<div class="drawer-footer-right">' +
                '<button type="button" class="btn btn-secondary" id="cancelDealDrawer">Cancel</button>' +
                '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Deal' : 'Create Deal') + '</button>' +
              '</div>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>';

    var root = getModalRoot();
    root.innerHTML = drawerHtml;
    var backdrop = document.getElementById('dealDrawerBackdrop');
    bindModalClose(backdrop);

    document.getElementById('closeDealDrawer').addEventListener('click', closeModal);
    document.getElementById('cancelDealDrawer').addEventListener('click', closeModal);

    var openContactBtn = document.getElementById('drawerOpenContactBtn');
    if (openContactBtn && linkedContact) {
      openContactBtn.addEventListener('click', function () {
        closeModal();
        app.navigate('#contact/' + linkedContact.id);
      });
    }

    // Stage pill toggle + auto-sync default probability
    var stageGrid = document.getElementById('dealStageGrid');
    var stageInput = document.getElementById('dfStage');
    var probInput = document.getElementById('dfProb');

    stageGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-stage-pick]');
      if (!btn) return;
      var newStage = btn.getAttribute('data-stage-pick');
      stageInput.value = newStage;
      probInput.value = D.getStage(newStage).defaultProb;

      var allPills = stageGrid.querySelectorAll('.stage-choice-pill');
      for (var i = 0; i < allPills.length; i++) {
        allPills[i].classList.toggle('is-selected', allPills[i] === btn);
      }
    });

    if (isEdit) {
      var delBtn = document.getElementById('deleteDealBtn');
      if (delBtn) {
        delBtn.addEventListener('click', function () {
          if (window.confirm('Delete deal "' + d.title + '"? This cannot be undone.')) {
            app.deleteDeal(d.id);
            closeModal();
            showToast('Deleted deal "' + d.title + '"');
          }
        });
      }
    } else {
      document.getElementById('dfTitle').focus();
    }

    document.getElementById('dealDrawerForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var contactId = String(fd.get('contactId') || '');
      var contact = app.getContactById(contactId);
      var payload = {
        title: String(fd.get('title') || '').trim(),
        contactId: contactId,
        company: contact ? contact.company : (d.company || 'Account'),
        value: Math.max(0, Number(fd.get('value')) || 0),
        stage: String(fd.get('stage') || 'discovery'),
        probability: Math.min(100, Math.max(0, Number(fd.get('probability')) || 0)),
        closeDate: String(fd.get('closeDate') || ''),
        ownerId: String(fd.get('ownerId') || D.REPS[0].id),
        priority: String(fd.get('priority') || 'normal'),
        nextStep: String(fd.get('nextStep') || '').trim(),
        notes: String(fd.get('notes') || '').trim()
      };

      if (!payload.title || !payload.contactId) return;

      if (isEdit) {
        app.updateDeal(d.id, payload);
        closeModal();
        showToast('Updated "' + payload.title + '"');
      } else {
        app.createDeal(payload);
        closeModal();
        showToast('Created deal "' + payload.title + '" (' + D.formatCurrency(payload.value) + ')');
      }
    });
  }

  // Quick Command Palette (Cmd+K / Ctrl+K)
  function openQuickSearch() {
    var app = window.CRMApp;
    var root = getModalRoot();

    root.innerHTML =
      '<div class="modal-backdrop modal-backdrop-palette" id="quickSearchBackdrop">' +
        '<div class="palette-dialog" role="dialog" aria-modal="true" aria-label="Quick jump">' +
          '<div class="palette-input-row">' +
            '<span class="palette-search-icon">' + I.search(17) + '</span>' +
            '<input type="text" id="quickSearchInput" class="palette-input" placeholder="Search contacts, companies, or deals…" autocomplete="off" />' +
            '<kbd class="kbd-hint">ESC</kbd>' +
          '</div>' +
          '<div class="palette-results" id="quickSearchResults"></div>' +
          '<div class="palette-footer">' +
            '<span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span>' +
            '<span><kbd>↵</kbd> open</span>' +
          '</div>' +
        '</div>' +
      '</div>';

    var backdrop = document.getElementById('quickSearchBackdrop');
    bindModalClose(backdrop);

    var input = document.getElementById('quickSearchInput');
    var resultsEl = document.getElementById('quickSearchResults');
    var items = [];
    var activeIndex = 0;

    function buildResults(query) {
      var q = (query || '').trim().toLowerCase();
      var contactMatches = app.state.contacts.filter(function (c) {
        if (!q) return c.pinned;
        var hay = (D.getFullName(c) + ' ' + c.company + ' ' + c.title + ' ' + c.email + ' ' + c.location).toLowerCase();
        return hay.indexOf(q) !== -1;
      }).slice(0, 6);

      if (!q && contactMatches.length < 4) {
        contactMatches = app.state.contacts.slice(0, 5);
      }

      var dealMatches = app.state.deals.filter(function (d) {
        if (!q) return D.getStage(d.stage).isOpen;
        var hay = (d.title + ' ' + d.company + ' ' + d.nextStep).toLowerCase();
        return hay.indexOf(q) !== -1;
      }).slice(0, 5);

      items = [];
      var html = '';

      if (contactMatches.length) {
        html += '<div class="palette-group-label">' + (q ? 'Contacts' : 'Key Contacts') + '</div>';
        contactMatches.forEach(function (c) {
          var idx = items.length;
          var tone = D.getAvatarTone(c.avatarTone);
          items.push({ type: 'contact', id: c.id });
          html +=
            '<button type="button" class="palette-item" data-idx="' + idx + '">' +
              '<span class="avatar avatar-xs" style="background:' + tone.bg + ';color:' + tone.fg + '">' +
                D.escapeHtml(D.getInitials(c.firstName, c.lastName)) +
              '</span>' +
              '<span class="palette-item-main">' +
                '<span class="palette-item-title">' + D.escapeHtml(D.getFullName(c)) + '</span>' +
                '<span class="palette-item-sub">' + D.escapeHtml(c.title + ' · ' + c.company) + '</span>' +
              '</span>' +
              '<span class="status-pill status-' + c.status.toLowerCase() + '">' + D.escapeHtml(c.status) + '</span>' +
            '</button>';
        });
      }

      if (dealMatches.length) {
        html += '<div class="palette-group-label">' + (q ? 'Deals' : 'Active Deals') + '</div>';
        dealMatches.forEach(function (d) {
          var idx = items.length;
          var stage = D.getStage(d.stage);
          items.push({ type: 'deal', id: d.id });
          html +=
            '<button type="button" class="palette-item" data-idx="' + idx + '">' +
              '<span class="stage-dot-lg" style="background:' + stage.color + '"></span>' +
              '<span class="palette-item-main">' +
                '<span class="palette-item-title">' + D.escapeHtml(d.title) + '</span>' +
                '<span class="palette-item-sub">' + D.escapeHtml(d.company + ' · ' + stage.label) + '</span>' +
              '</span>' +
              '<span class="palette-item-amount tabular">' + D.escapeHtml(D.formatCurrency(d.value)) + '</span>' +
            '</button>';
        });
      }

      if (!items.length) {
        html = '<div class="palette-empty">No matching contacts or deals for “' + D.escapeHtml(query) + '”.</div>';
      }

      resultsEl.innerHTML = html;
      activeIndex = 0;
      syncActive();
    }

    function syncActive() {
      var btns = resultsEl.querySelectorAll('.palette-item');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('is-active', i === activeIndex);
      }
      if (btns[activeIndex]) {
        btns[activeIndex].scrollIntoView({ block: 'nearest' });
      }
    }

    function openItem(item) {
      if (!item) return;
      closeModal();
      if (item.type === 'contact') {
        app.navigate('#contact/' + item.id);
      } else {
        openDealDrawer({ dealId: item.id });
      }
    }

    resultsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.palette-item');
      if (!btn) return;
      var idx = Number(btn.getAttribute('data-idx'));
      openItem(items[idx]);
    });

    input.addEventListener('input', function () {
      buildResults(input.value);
    });

    input.addEventListener('keydown', function (e) {
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % items.length;
        syncActive();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        syncActive();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        openItem(items[activeIndex]);
      }
    });

    buildResults('');
    input.focus();
  }

  window.CRMModals = {
    closeModal: closeModal,
    showToast: showToast,
    openContactModal: openContactModal,
    openDealDrawer: openDealDrawer,
    openQuickSearch: openQuickSearch
  };
})();

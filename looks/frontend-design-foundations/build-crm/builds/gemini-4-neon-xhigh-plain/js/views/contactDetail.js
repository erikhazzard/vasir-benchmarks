(function () {
  'use strict';

  var D = window.CRMData;
  var I = window.CRMIcons;

  window.CRMViews = window.CRMViews || {};

  var COMPOSER_TABS = [
    { id: 'note', label: 'Note', placeholder: 'Capture call prep, champion insights, or internal context…', titlePlaceholder: 'Note headline (optional)' },
    { id: 'call', label: 'Call', placeholder: 'What was discussed? Key objections, next steps…', titlePlaceholder: 'Call summary (e.g. Pricing alignment call)' },
    { id: 'email', label: 'Email', placeholder: 'Paste key takeaways or recap of the email thread…', titlePlaceholder: 'Email subject line' },
    { id: 'meeting', label: 'Meeting', placeholder: 'Attendees, decisions made, action items…', titlePlaceholder: 'Meeting title (e.g. Executive Demo)' }
  ];

  var OUTCOMES_BY_TYPE = {
    call: ['Connected', 'Voicemail', 'Left Message', 'No Answer'],
    email: ['Sent', 'Replied', 'Opened', 'Follow-up'],
    meeting: ['Completed', 'Scheduled', 'Rescheduled']
  };

  function getActivityIcon(type) {
    if (type === 'call') return I.phone(14);
    if (type === 'email') return I.mail(14);
    if (type === 'meeting') return I.calendar(14);
    if (type === 'deal') return I.deal(14);
    return I.note(14);
  }

  function renderStageProgress(stageId) {
    var steps = ['discovery', 'qualified', 'proposal', 'negotiation', 'won'];
    if (stageId === 'lost') {
      return '<div class="deal-progress-lost">Closed Lost</div>';
    }
    var currentIdx = steps.indexOf(stageId);
    return (
      '<div class="deal-stage-track" aria-label="Deal progress">' +
        steps.map(function (stId, idx) {
          var st = D.getStage(stId);
          var stateClass = idx < currentIdx ? ' is-done' : (idx === currentIdx ? ' is-current' : '');
          return (
            '<div class="deal-stage-step' + stateClass + '" title="' + D.escapeHtml(st.label) + '">' +
              '<span class="deal-stage-bar"></span>' +
              '<span class="deal-stage-name">' + D.escapeHtml(stId === 'won' ? 'Won' : st.label) + '</span>' +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  }

  function getNextOpenStage(stageId) {
    var order = ['discovery', 'qualified', 'proposal', 'negotiation', 'won'];
    var idx = order.indexOf(stageId);
    if (idx >= 0 && idx < order.length - 1) return order[idx + 1];
    return null;
  }

  function renderContactDetailView(container, app, contactId) {
    var contact = app.getContactById(contactId);

    if (!contact) {
      container.innerHTML =
        '<div class="page-wrap">' +
          '<div class="empty-state">' +
            '<div class="empty-state-icon">' + I.users(22) + '</div>' +
            '<h3>Contact not found</h3>' +
            '<p>This contact may have been removed or the URL is outdated.</p>' +
            '<a href="#contacts" class="btn btn-primary btn-sm">Back to Contacts</a>' +
          '</div>' +
        '</div>';
      return;
    }

    var allContacts = app.state.contacts;
    var currentIdx = -1;
    for (var i = 0; i < allContacts.length; i++) {
      if (allContacts[i].id === contact.id) {
        currentIdx = i;
        break;
      }
    }
    var prevContact = currentIdx > 0 ? allContacts[currentIdx - 1] : null;
    var nextContact = currentIdx >= 0 && currentIdx < allContacts.length - 1 ? allContacts[currentIdx + 1] : null;

    var tone = D.getAvatarTone(contact.avatarTone);
    var rep = D.getRep(contact.ownerId);

    var deals = app.state.deals
      .filter(function (d) { return d.contactId === contact.id; })
      .sort(function (a, b) {
        var aOpen = D.getStage(a.stage).isOpen ? 1 : 0;
        var bOpen = D.getStage(b.stage).isOpen ? 1 : 0;
        if (aOpen !== bOpen) return bOpen - aOpen;
        return (Number(b.value) || 0) - (Number(a.value) || 0);
      });

    var openDeals = deals.filter(function (d) { return D.getStage(d.stage).isOpen; });
    var openPipelineVal = openDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);
    var wonVal = deals
      .filter(function (d) { return d.stage === 'won'; })
      .reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);

    var tasks = app.state.tasks
      .filter(function (t) { return t.contactId === contact.id; })
      .sort(function (a, b) {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'));
      });

    var openTasks = tasks.filter(function (t) { return !t.completed; });
    var nextTaskDue = openTasks.length ? D.getDueStatus(openTasks[0].dueDate) : null;

    var colleagues = app.state.contacts.filter(function (other) {
      return other.id !== contact.id &&
        other.company &&
        contact.company &&
        other.company.toLowerCase() === contact.company.toLowerCase();
    });

    var allActivities = app.state.activities
      .filter(function (a) { return a.contactId === contact.id; })
      .sort(function (a, b) {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

    var activityFilter = app.ui.contactDetail.activityFilter || 'all';
    var composerTab = app.ui.contactDetail.composerTab || 'note';

    var filteredActivities = allActivities.filter(function (a) {
      return activityFilter === 'all' || a.type === activityFilter;
    });

    var statusOpts = D.STATUSES.map(function (st) {
      return '<option value="' + D.escapeHtml(st) + '"' + (st === contact.status ? ' selected' : '') + '>' + D.escapeHtml(st) + '</option>';
    }).join('');

    var ownerOpts = D.REPS.map(function (r) {
      return '<option value="' + D.escapeHtml(r.id) + '"' + (r.id === contact.ownerId ? ' selected' : '') + '>' + D.escapeHtml(r.name) + '</option>';
    }).join('');

    var tagsHtml = (contact.tags || []).map(function (tag) {
      return (
        '<span class="tag-chip">' +
          '<span>' + D.escapeHtml(tag) + '</span>' +
          '<button type="button" class="tag-remove-btn" data-remove-tag="' + D.escapeHtml(tag) + '" aria-label="Remove tag ' + D.escapeHtml(tag) + '">×</button>' +
        '</span>'
      );
    }).join('');

    // Deals Cards HTML
    var dealsHtml = deals.length
      ? deals.map(function (deal) {
          var st = D.getStage(deal.stage);
          var nextStageId = getNextOpenStage(deal.stage);
          var nextStageObj = nextStageId ? D.getStage(nextStageId) : null;
          var due = D.getDueStatus(deal.closeDate);
          var isOverdue = st.isOpen && due.state === 'overdue';

          return (
            '<div class="contact-deal-card" data-open-deal="' + D.escapeHtml(deal.id) + '">' +
              '<div class="contact-deal-top">' +
                '<div>' +
                  '<div class="contact-deal-title-row">' +
                    '<h3 class="contact-deal-title">' + D.escapeHtml(deal.title) + '</h3>' +
                    '<span class="stage-pill" style="--stage-color:' + st.color + '">' +
                      '<span class="stage-dot" style="background:' + st.color + '"></span>' +
                      D.escapeHtml(st.label) +
                    '</span>' +
                  '</div>' +
                  '<div class="contact-deal-meta">' +
                    '<span class="tabular">' + D.escapeHtml(deal.probability) + '% probability</span>' +
                    '<span>·</span>' +
                    '<span class="tabular' + (isOverdue ? ' text-overdue' : '') + '">Target close ' + D.escapeHtml(D.formatShortDate(deal.closeDate)) + (isOverdue ? ' (' + D.escapeHtml(due.label) + ')' : '') + '</span>' +
                  '</div>' +
                '</div>' +
                '<div class="contact-deal-right">' +
                  '<div class="contact-deal-amount tabular">' + D.escapeHtml(D.formatCurrency(deal.value)) + '</div>' +
                  (nextStageObj
                    ? '<button type="button" class="btn btn-secondary btn-xs" data-advance-deal="' + D.escapeHtml(deal.id) + '" data-next-stage="' + nextStageObj.id + '">' +
                        'Move to ' + D.escapeHtml(nextStageObj.id === 'won' ? 'Closed Won' : nextStageObj.label) +
                      '</button>'
                    : '') +
                '</div>' +
              '</div>' +
              renderStageProgress(deal.stage) +
              (deal.nextStep
                ? '<div class="contact-deal-next"><strong>Next step:</strong> ' + D.escapeHtml(deal.nextStep) + '</div>'
                : '') +
            '</div>'
          );
        }).join('')
      : '<div class="inline-empty">' +
          '<span>No deals linked to ' + D.escapeHtml(contact.firstName) + ' yet.</span>' +
          '<button type="button" class="btn btn-secondary btn-xs" id="emptyAddDealBtn">' + I.plus(13) + ' Create Deal</button>' +
        '</div>';

    // Colleagues HTML
    var colleaguesHtml = colleagues.length
      ? '<div class="colleagues-section">' +
          '<div class="mini-section-label">Also at ' + D.escapeHtml(contact.company) + '</div>' +
          colleagues.map(function (col) {
            var ct = D.getAvatarTone(col.avatarTone);
            return (
              '<a href="#contact/' + D.escapeHtml(col.id) + '" class="colleague-row">' +
                '<span class="avatar avatar-xs" style="background:' + ct.bg + ';color:' + ct.fg + '">' +
                  D.escapeHtml(D.getInitials(col.firstName, col.lastName)) +
                '</span>' +
                '<span class="colleague-info">' +
                  '<span class="colleague-name">' + D.escapeHtml(D.getFullName(col)) + '</span>' +
                  '<span class="colleague-title">' + D.escapeHtml(col.title) + '</span>' +
                '</span>' +
                '<span class="colleague-arrow">' + I.chevronRight(14) + '</span>' +
              '</a>'
            );
          }).join('') +
        '</div>'
      : '';

    // Tasks HTML
    var tasksHtml = tasks.length
      ? tasks.map(function (t) {
          var due = D.getDueStatus(t.dueDate);
          var dueClass = t.completed ? 'is-done' : ('is-' + due.state);
          return (
            '<div class="task-item' + (t.completed ? ' is-completed' : '') + '">' +
              '<label class="task-check-label">' +
                '<input type="checkbox" class="task-checkbox" data-toggle-task="' + D.escapeHtml(t.id) + '"' + (t.completed ? ' checked' : '') + ' />' +
                '<span class="task-title">' + D.escapeHtml(t.title) + '</span>' +
              '</label>' +
              '<div class="task-item-right">' +
                '<span class="task-due ' + dueClass + ' tabular">' + D.escapeHtml(t.completed ? 'Done' : due.label) + '</span>' +
                '<button type="button" class="icon-btn-tiny" data-delete-task="' + D.escapeHtml(t.id) + '" aria-label="Delete task" title="Delete task">' + I.x(12) + '</button>' +
              '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="tasks-empty">No follow-up tasks scheduled.</div>';

    // Composer Tabs & Dynamic Fields
    var activeTabMeta = COMPOSER_TABS[0];
    for (var tIdx = 0; tIdx < COMPOSER_TABS.length; tIdx++) {
      if (COMPOSER_TABS[tIdx].id === composerTab) activeTabMeta = COMPOSER_TABS[tIdx];
    }

    var composerTabsHtml = COMPOSER_TABS.map(function (tab) {
      var active = tab.id === composerTab ? ' is-active' : '';
      return (
        '<button type="button" class="composer-tab' + active + '" data-composer-tab="' + tab.id + '">' +
          getActivityIcon(tab.id) +
          '<span>' + D.escapeHtml(tab.label) + '</span>' +
        '</button>'
      );
    }).join('');

    var outcomes = OUTCOMES_BY_TYPE[composerTab] || null;
    var outcomeSelectHtml = outcomes
      ? '<select name="outcome" class="select-compact" aria-label="Activity outcome">' +
          outcomes.map(function (o) { return '<option value="' + D.escapeHtml(o) + '">' + D.escapeHtml(o) + '</option>'; }).join('') +
        '</select>'
      : '';

    var dealSelectHtml = deals.length
      ? '<select name="dealId" class="select-compact" aria-label="Associate with deal">' +
          '<option value="">No specific deal</option>' +
          deals.map(function (d) {
            return '<option value="' + D.escapeHtml(d.id) + '">' + D.escapeHtml(d.title) + '</option>';
          }).join('') +
        '</select>'
      : '';

    // Timeline Filter Tabs
    var filterDefs = [
      { id: 'all', label: 'All' },
      { id: 'note', label: 'Notes' },
      { id: 'call', label: 'Calls' },
      { id: 'email', label: 'Emails' },
      { id: 'meeting', label: 'Meetings' },
      { id: 'deal', label: 'Deals' }
    ];
    var timelineFiltersHtml = filterDefs.map(function (f) {
      var count = f.id === 'all'
        ? allActivities.length
        : allActivities.filter(function (a) { return a.type === f.id; }).length;
      var active = activityFilter === f.id ? ' is-active' : '';
      return (
        '<button type="button" class="timeline-filter-btn' + active + '" data-act-filter="' + f.id + '">' +
          D.escapeHtml(f.label) +
          '<span class="timeline-filter-count tabular">' + count + '</span>' +
        '</button>'
      );
    }).join('');

    // Timeline Entries HTML
    var timelineHtml = filteredActivities.length
      ? '<div class="timeline-list">' +
          filteredActivities.map(function (act) {
            var author = D.getRep(act.authorId);
            var linkedDeal = act.dealId ? app.getDealById(act.dealId) : null;
            return (
              '<article class="timeline-item' + (act.pinned ? ' is-pinned' : '') + '">' +
                '<div class="timeline-icon timeline-icon-' + D.escapeHtml(act.type) + '">' +
                  getActivityIcon(act.type) +
                '</div>' +
                '<div class="timeline-card">' +
                  '<div class="timeline-card-header">' +
                    '<div class="timeline-card-title-wrap">' +
                      '<h4 class="timeline-card-title">' + D.escapeHtml(act.title) + '</h4>' +
                      (act.outcome ? '<span class="outcome-pill">' + D.escapeHtml(act.outcome) + '</span>' : '') +
                      (act.pinned ? '<span class="pinned-badge">Pinned</span>' : '') +
                    '</div>' +
                    '<div class="timeline-card-meta">' +
                      '<span class="timeline-time" title="' + D.escapeHtml(D.formatFullDateTime(act.createdAt)) + '">' +
                        D.escapeHtml(D.formatRelativeTime(act.createdAt)) +
                      '</span>' +
                      '<button type="button" class="icon-btn-tiny' + (act.pinned ? ' is-active' : '') + '" data-pin-activity="' + D.escapeHtml(act.id) + '" title="' + (act.pinned ? 'Unpin' : 'Pin to top') + '" aria-label="' + (act.pinned ? 'Unpin activity' : 'Pin activity') + '">' +
                        I.star(12) +
                      '</button>' +
                      '<button type="button" class="icon-btn-tiny" data-delete-activity="' + D.escapeHtml(act.id) + '" title="Delete entry" aria-label="Delete activity">' +
                        I.trash(12) +
                      '</button>' +
                    '</div>' +
                  '</div>' +
                  (act.body ? '<p class="timeline-card-body">' + D.escapeHtml(act.body) + '</p>' : '') +
                  '<div class="timeline-card-footer">' +
                    '<div class="rep-chip rep-chip-sm">' +
                      '<span class="rep-dot rep-dot-xs" style="background:' + author.bg + ';color:' + author.color + '">' + D.escapeHtml(author.initials) + '</span>' +
                      '<span>' + D.escapeHtml(author.name) + '</span>' +
                    '</div>' +
                    (linkedDeal
                      ? '<button type="button" class="timeline-deal-link" data-open-deal="' + D.escapeHtml(linkedDeal.id) + '">' +
                          I.deal(12) + ' ' + D.escapeHtml(linkedDeal.title) +
                        '</button>'
                      : '') +
                  '</div>' +
                '</div>' +
              '</article>'
            );
          }).join('') +
        '</div>'
      : '<div class="timeline-empty">No ' + (activityFilter === 'all' ? 'activities logged yet' : activityFilter + ' entries yet') + '. Use the composer above to log an update.</div>';

    container.innerHTML =
      '<div class="page-wrap">' +
        '<!-- Top Breadcrumb & Navigation Bar -->' +
        '<div class="detail-topbar">' +
          '<nav class="breadcrumb" aria-label="Breadcrumb">' +
            '<a href="#contacts" class="breadcrumb-link">' + I.arrowLeft(15) + ' Contacts</a>' +
            '<span class="breadcrumb-sep">/</span>' +
            '<span class="breadcrumb-current">' + D.escapeHtml(D.getFullName(contact)) + '</span>' +
          '</nav>' +
          '<div class="detail-topbar-actions">' +
            '<div class="pager-group" aria-label="Switch contact">' +
              '<button type="button" class="icon-btn-sm" id="prevContactBtn"' + (prevContact ? '' : ' disabled') + ' title="' + (prevContact ? 'Previous: ' + D.escapeHtml(D.getFullName(prevContact)) : 'First contact') + '" aria-label="Previous contact">' + I.chevronLeft(15) + '</button>' +
              '<span class="pager-index tabular">' + (currentIdx + 1) + ' / ' + allContacts.length + '</span>' +
              '<button type="button" class="icon-btn-sm" id="nextContactBtn"' + (nextContact ? '' : ' disabled') + ' title="' + (nextContact ? 'Next: ' + D.escapeHtml(D.getFullName(nextContact)) : 'Last contact') + '" aria-label="Next contact">' + I.chevronRight(15) + '</button>' +
            '</div>' +
            '<button type="button" class="btn btn-secondary btn-sm' + (contact.pinned ? ' is-pinned-btn' : '') + '" id="detailPinBtn">' +
              I.star(14) + (contact.pinned ? ' Pinned' : ' Pin') +
            '</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="editContactBtn">' + I.edit(14) + ' Edit</button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="detailNewDealBtn">' + I.plus(15) + ' New Deal</button>' +
          '</div>' +
        '</div>' +

        '<!-- Contact Hero Card -->' +
        '<section class="contact-hero">' +
          '<div class="contact-hero-main">' +
            '<div class="contact-hero-identity">' +
              '<span class="avatar avatar-xl" style="background:' + tone.bg + ';color:' + tone.fg + '">' +
                D.escapeHtml(D.getInitials(contact.firstName, contact.lastName)) +
              '</span>' +
              '<div class="contact-hero-copy">' +
                '<div class="contact-hero-name-row">' +
                  '<h1 class="contact-hero-name">' + D.escapeHtml(D.getFullName(contact)) + '</h1>' +
                  '<select id="inlineStatusSelect" class="status-select status-' + contact.status.toLowerCase() + '" aria-label="Lifecycle status">' +
                    statusOpts +
                  '</select>' +
                '</div>' +
                '<p class="contact-hero-role">' +
                  D.escapeHtml(contact.title) + ' at <strong>' + D.escapeHtml(contact.company) + '</strong>' +
                  (contact.location ? ' · ' + D.escapeHtml(contact.location) : '') +
                '</p>' +
                (contact.bio ? '<p class="contact-hero-bio">' + D.escapeHtml(contact.bio) + '</p>' : '') +
                '<div class="contact-quick-actions">' +
                  '<button type="button" class="quick-pill-btn" data-copy-text="' + D.escapeHtml(contact.email) + '" data-copy-label="Email">' +
                    I.mail(14) + '<span>' + D.escapeHtml(contact.email) + '</span>' + I.copy(12) +
                  '</button>' +
                  (contact.phone
                    ? '<button type="button" class="quick-pill-btn" data-copy-text="' + D.escapeHtml(contact.phone) + '" data-copy-label="Phone">' +
                        I.phone(14) + '<span class="tabular">' + D.escapeHtml(contact.phone) + '</span>' + I.copy(12) +
                      '</button>'
                    : '') +
                  '<a href="mailto:' + D.escapeHtml(contact.email) + '" class="quick-pill-btn quick-pill-link">' +
                    I.external(13) + '<span>Send Email</span>' +
                  '</a>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="contact-hero-stats">' +
            '<div class="hero-stat">' +
              '<span class="hero-stat-label">Open Pipeline</span>' +
              '<span class="hero-stat-value tabular">' + D.escapeHtml(D.formatCurrency(openPipelineVal)) + '</span>' +
              '<span class="hero-stat-sub">' + openDeals.length + (openDeals.length === 1 ? ' active deal' : ' active deals') + '</span>' +
            '</div>' +
            '<div class="hero-stat">' +
              '<span class="hero-stat-label">Won Revenue</span>' +
              '<span class="hero-stat-value hero-stat-accent tabular">' + D.escapeHtml(D.formatCurrency(wonVal)) + '</span>' +
              '<span class="hero-stat-sub">Lifetime closed won</span>' +
            '</div>' +
            '<div class="hero-stat">' +
              '<span class="hero-stat-label">Next Task</span>' +
              '<span class="hero-stat-value tabular' + (nextTaskDue && nextTaskDue.state === 'overdue' ? ' text-overdue' : '') + '">' +
                D.escapeHtml(nextTaskDue ? nextTaskDue.label : 'All clear') +
              '</span>' +
              '<span class="hero-stat-sub">' + openTasks.length + ' open ' + (openTasks.length === 1 ? 'task' : 'tasks') + '</span>' +
            '</div>' +
            '<div class="hero-stat">' +
              '<span class="hero-stat-label">Last Touch</span>' +
              '<span class="hero-stat-value tabular">' + D.escapeHtml(D.formatRelativeTime(contact.lastActivityAt)) + '</span>' +
              '<span class="hero-stat-sub">Owner: ' + D.escapeHtml(rep.firstName) + '</span>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<!-- Two-Column Detail Workspace -->' +
        '<div class="detail-grid">' +
          '<!-- Left Sidebar Column -->' +
          '<div class="detail-left-col">' +
            '<!-- Contact Metadata Card -->' +
            '<section class="surface-card">' +
              '<div class="surface-card-header">' +
                '<h2 class="surface-card-title">Contact Details</h2>' +
              '</div>' +
              '<dl class="detail-dl">' +
                '<div class="detail-dl-row">' +
                  '<dt>Owner</dt>' +
                  '<dd>' +
                    '<select id="inlineOwnerSelect" class="inline-select" aria-label="Contact owner">' + ownerOpts + '</select>' +
                  '</dd>' +
                '</div>' +
                '<div class="detail-dl-row">' +
                  '<dt>Work Email</dt>' +
                  '<dd><button type="button" class="inline-copy-val" data-copy-text="' + D.escapeHtml(contact.email) + '" data-copy-label="Email">' + D.escapeHtml(contact.email) + '</button></dd>' +
                '</div>' +
                '<div class="detail-dl-row">' +
                  '<dt>Direct Phone</dt>' +
                  '<dd class="tabular">' + D.escapeHtml(contact.phone || '—') + '</dd>' +
                '</div>' +
                (contact.mobile
                  ? '<div class="detail-dl-row"><dt>Mobile</dt><dd class="tabular">' + D.escapeHtml(contact.mobile) + '</dd></div>'
                  : '') +
                '<div class="detail-dl-row">' +
                  '<dt>Location</dt>' +
                  '<dd>' + D.escapeHtml(contact.location || '—') + (contact.timezone ? ' · ' + D.escapeHtml(contact.timezone) : '') + '</dd>' +
                '</div>' +
                (contact.linkedin
                  ? '<div class="detail-dl-row"><dt>LinkedIn</dt><dd class="text-muted-mono">' + D.escapeHtml(contact.linkedin) + '</dd></div>'
                  : '') +
                '<div class="detail-dl-row">' +
                  '<dt>Lead Source</dt>' +
                  '<dd>' + D.escapeHtml(contact.source || '—') + '</dd>' +
                '</div>' +
                '<div class="detail-dl-row">' +
                  '<dt>Added</dt>' +
                  '<dd class="tabular">' + D.escapeHtml(D.formatShortDate(contact.createdAt)) + '</dd>' +
                '</div>' +
              '</dl>' +
              '<div class="tags-block">' +
                '<div class="mini-section-label">Tags</div>' +
                '<div class="tags-list">' + tagsHtml + '</div>' +
                '<form id="addTagForm" class="inline-add-form">' +
                  '<input type="text" id="newTagInput" class="inline-add-input" placeholder="Add tag…" maxlength="28" />' +
                  '<button type="submit" class="btn btn-secondary btn-xs">Add</button>' +
                '</form>' +
              '</div>' +
            '</section>' +

            '<!-- Company Snapshot Card -->' +
            '<section class="surface-card">' +
              '<div class="surface-card-header">' +
                '<h2 class="surface-card-title">' + I.building(15) + ' Account</h2>' +
              '</div>' +
              '<div class="company-heading">' + D.escapeHtml(contact.company) + '</div>' +
              '<dl class="detail-dl detail-dl-compact">' +
                '<div class="detail-dl-row"><dt>Industry</dt><dd>' + D.escapeHtml(contact.companyIndustry || '—') + '</dd></div>' +
                '<div class="detail-dl-row"><dt>Size</dt><dd>' + D.escapeHtml(contact.companySize || '—') + '</dd></div>' +
                '<div class="detail-dl-row"><dt>Est. Revenue</dt><dd class="tabular">' + D.escapeHtml(contact.companyRevenue || '—') + '</dd></div>' +
                (contact.companyWebsite
                  ? '<div class="detail-dl-row"><dt>Website</dt><dd class="text-muted-mono">' + D.escapeHtml(contact.companyWebsite) + '</dd></div>'
                  : '') +
              '</dl>' +
              colleaguesHtml +
            '</section>' +

            '<!-- Tasks Card -->' +
            '<section class="surface-card">' +
              '<div class="surface-card-header">' +
                '<h2 class="surface-card-title">Follow-up Tasks</h2>' +
                '<span class="count-pill tabular">' + openTasks.length + ' open</span>' +
              '</div>' +
              '<div class="tasks-list" id="contactTasksList">' + tasksHtml + '</div>' +
              '<form id="addTaskForm" class="add-task-form">' +
                '<input type="text" id="newTaskTitle" class="inline-add-input" placeholder="Add a follow-up task…" required />' +
                '<div class="add-task-row">' +
                  '<input type="date" id="newTaskDate" class="inline-date-input" value="' + D.escapeHtml(D.isoDateOnly(2)) + '" aria-label="Task due date" />' +
                  '<button type="submit" class="btn btn-secondary btn-xs">' + I.plus(13) + ' Add Task</button>' +
                '</div>' +
              '</form>' +
            '</section>' +
          '</div>' +

          '<!-- Right Main Workspace Column -->' +
          '<div class="detail-right-col">' +
            '<!-- Associated Deals Section -->' +
            '<section class="surface-card">' +
              '<div class="surface-card-header">' +
                '<div class="surface-card-title-group">' +
                  '<h2 class="surface-card-title">Deals</h2>' +
                  '<span class="count-pill tabular">' + deals.length + '</span>' +
                '</div>' +
                '<button type="button" class="btn btn-secondary btn-xs" id="sectionAddDealBtn">' + I.plus(13) + ' Add Deal</button>' +
              '</div>' +
              '<div class="contact-deals-list" id="contactDealsList">' + dealsHtml + '</div>' +
            '</section>' +

            '<!-- Activity Composer -->' +
            '<section class="surface-card composer-card">' +
              '<div class="composer-tabs" id="composerTabs">' + composerTabsHtml + '</div>' +
              '<form id="activityComposerForm" class="composer-form">' +
                '<input type="text" name="title" id="composerTitle" class="composer-title-input" placeholder="' + D.escapeHtml(activeTabMeta.titlePlaceholder) + '" />' +
                '<textarea name="body" id="composerBody" class="composer-textarea" rows="3" required placeholder="' + D.escapeHtml(activeTabMeta.placeholder) + '"></textarea>' +
                '<div class="composer-footer">' +
                  '<div class="composer-footer-left">' +
                    outcomeSelectHtml +
                    dealSelectHtml +
                  '</div>' +
                  '<button type="submit" class="btn btn-primary btn-sm">Log ' + D.escapeHtml(activeTabMeta.label) + '</button>' +
                '</div>' +
              '</form>' +
            '</section>' +

            '<!-- Activity Timeline -->' +
            '<section class="surface-card">' +
              '<div class="surface-card-header surface-card-header-wrap">' +
                '<h2 class="surface-card-title">Activity Timeline</h2>' +
                '<div class="timeline-filters" id="timelineFilters">' + timelineFiltersHtml + '</div>' +
              '</div>' +
              '<div id="timelineRegion">' + timelineHtml + '</div>' +
            '</section>' +
          '</div>' +
        '</div>' +
      '</div>';

    // Bind navigation & actions
    if (prevContact) {
      document.getElementById('prevContactBtn').addEventListener('click', function () {
        app.navigate('#contact/' + prevContact.id);
      });
    }
    if (nextContact) {
      document.getElementById('nextContactBtn').addEventListener('click', function () {
        app.navigate('#contact/' + nextContact.id);
      });
    }

    document.getElementById('detailPinBtn').addEventListener('click', function () {
      app.togglePinContact(contact.id);
    });

    document.getElementById('editContactBtn').addEventListener('click', function () {
      window.CRMModals.openContactModal(contact);
    });

    function openNewDealForContact() {
      window.CRMModals.openDealDrawer({ contactId: contact.id });
    }
    document.getElementById('detailNewDealBtn').addEventListener('click', openNewDealForContact);
    document.getElementById('sectionAddDealBtn').addEventListener('click', openNewDealForContact);
    var emptyAddDeal = document.getElementById('emptyAddDealBtn');
    if (emptyAddDeal) emptyAddDeal.addEventListener('click', openNewDealForContact);

    // Inline status & owner changes
    document.getElementById('inlineStatusSelect').addEventListener('change', function (e) {
      app.updateContact(contact.id, { status: e.target.value });
      window.CRMModals.showToast(D.getFullName(contact) + ' status set to ' + e.target.value);
    });

    document.getElementById('inlineOwnerSelect').addEventListener('change', function (e) {
      var newRep = D.getRep(e.target.value);
      app.updateContact(contact.id, { ownerId: newRep.id });
      window.CRMModals.showToast('Reassigned to ' + newRep.name);
    });

    // Copy buttons
    var copyBtns = container.querySelectorAll('[data-copy-text]');
    for (var cIdx = 0; cIdx < copyBtns.length; cIdx++) {
      copyBtns[cIdx].addEventListener('click', function () {
        var text = this.getAttribute('data-copy-text');
        var lbl = this.getAttribute('data-copy-label') || 'Text';
        app.copyToClipboard(text, lbl + ' copied: ' + text);
      });
    }

    // Tags add/remove
    document.getElementById('addTagForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('newTagInput');
      var val = input.value.trim();
      if (!val) return;
      var currentTags = (contact.tags || []).slice();
      var exists = currentTags.some(function (t) { return t.toLowerCase() === val.toLowerCase(); });
      if (!exists) {
        currentTags.push(val);
        app.updateContact(contact.id, { tags: currentTags });
      }
      input.value = '';
    });

    var removeTagBtns = container.querySelectorAll('[data-remove-tag]');
    for (var rIdx = 0; rIdx < removeTagBtns.length; rIdx++) {
      removeTagBtns[rIdx].addEventListener('click', function () {
        var tagToRemove = this.getAttribute('data-remove-tag');
        var nextTags = (contact.tags || []).filter(function (t) { return t !== tagToRemove; });
        app.updateContact(contact.id, { tags: nextTags });
      });
    }

    // Tasks toggle, delete, add
    document.getElementById('contactTasksList').addEventListener('change', function (e) {
      var cb = e.target.closest('[data-toggle-task]');
      if (!cb) return;
      app.toggleTask(cb.getAttribute('data-toggle-task'));
    });

    document.getElementById('contactTasksList').addEventListener('click', function (e) {
      var del = e.target.closest('[data-delete-task]');
      if (!del) return;
      app.deleteTask(del.getAttribute('data-delete-task'));
    });

    document.getElementById('addTaskForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var titleInput = document.getElementById('newTaskTitle');
      var dateInput = document.getElementById('newTaskDate');
      var title = titleInput.value.trim();
      if (!title) return;
      app.createTask({
        contactId: contact.id,
        title: title,
        dueDate: dateInput.value || D.isoDateOnly(2),
        ownerId: contact.ownerId
      });
    });

    // Deals card click & quick advance
    document.getElementById('contactDealsList').addEventListener('click', function (e) {
      var advBtn = e.target.closest('[data-advance-deal]');
      if (advBtn) {
        e.stopPropagation();
        app.moveDealStage(advBtn.getAttribute('data-advance-deal'), advBtn.getAttribute('data-next-stage'));
        return;
      }
      var dealCard = e.target.closest('[data-open-deal]');
      if (dealCard) {
        window.CRMModals.openDealDrawer({ dealId: dealCard.getAttribute('data-open-deal') });
      }
    });

    // Composer tab switching (preserves any in-progress draft text)
    document.getElementById('composerTabs').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-composer-tab]');
      if (!btn) return;
      var curTitle = document.getElementById('composerTitle');
      var curBody = document.getElementById('composerBody');
      var savedTitle = curTitle ? curTitle.value : '';
      var savedBody = curBody ? curBody.value : '';
      app.ui.contactDetail.composerTab = btn.getAttribute('data-composer-tab');
      app.render();
      var nextTitle = document.getElementById('composerTitle');
      var nextBody = document.getElementById('composerBody');
      if (nextTitle) nextTitle.value = savedTitle;
      if (nextBody) {
        nextBody.value = savedBody;
        nextBody.focus();
      }
    });

    // Composer form submit
    document.getElementById('activityComposerForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var body = String(fd.get('body') || '').trim();
      if (!body) return;
      var rawTitle = String(fd.get('title') || '').trim();
      var fallbackTitles = {
        note: 'Internal Note',
        call: 'Call with ' + contact.firstName,
        email: 'Email with ' + contact.firstName,
        meeting: 'Meeting with ' + contact.firstName
      };
      app.createActivity({
        contactId: contact.id,
        dealId: String(fd.get('dealId') || '') || null,
        type: app.ui.contactDetail.composerTab || 'note',
        title: rawTitle || fallbackTitles[app.ui.contactDetail.composerTab || 'note'],
        body: body,
        outcome: String(fd.get('outcome') || '') || null,
        authorId: app.ui.repFilter !== 'all' ? app.ui.repFilter : contact.ownerId
      });
      window.CRMModals.showToast('Logged ' + (app.ui.contactDetail.composerTab || 'note') + ' on ' + contact.firstName + '’s timeline');
    });

    // Timeline filter & entry actions
    document.getElementById('timelineFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act-filter]');
      if (!btn) return;
      app.ui.contactDetail.activityFilter = btn.getAttribute('data-act-filter');
      app.render();
    });

    document.getElementById('timelineRegion').addEventListener('click', function (e) {
      var dealLink = e.target.closest('[data-open-deal]');
      if (dealLink) {
        window.CRMModals.openDealDrawer({ dealId: dealLink.getAttribute('data-open-deal') });
        return;
      }
      var pinAct = e.target.closest('[data-pin-activity]');
      if (pinAct) {
        app.togglePinActivity(pinAct.getAttribute('data-pin-activity'));
        return;
      }
      var delAct = e.target.closest('[data-delete-activity]');
      if (delAct) {
        app.deleteActivity(delAct.getAttribute('data-delete-activity'));
      }
    });
  }

  window.CRMViews.contactDetail = {
    render: renderContactDetailView
  };
})();

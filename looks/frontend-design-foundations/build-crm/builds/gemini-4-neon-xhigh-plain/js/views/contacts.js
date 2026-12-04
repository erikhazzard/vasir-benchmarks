(function () {
  'use strict';

  var D = window.CRMData;
  var I = window.CRMIcons;

  window.CRMViews = window.CRMViews || {};

  function computeContactStats(app, contact) {
    var deals = app.state.deals.filter(function (d) { return d.contactId === contact.id; });
    var openDeals = deals.filter(function (d) { return D.getStage(d.stage).isOpen; });
    var openValue = openDeals.reduce(function (sum, d) { return sum + (Number(d.value) || 0); }, 0);
    var wonValue = deals
      .filter(function (d) { return d.stage === 'won'; })
      .reduce(function (sum, d) { return sum + (Number(d.value) || 0); }, 0);
    var openTasks = app.state.tasks.filter(function (t) {
      return t.contactId === contact.id && !t.completed;
    });
    return {
      totalDeals: deals.length,
      openDealsCount: openDeals.length,
      openValue: openValue,
      wonValue: wonValue,
      openTasksCount: openTasks.length
    };
  }

  function getFilteredContacts(app) {
    var filters = app.ui.contacts;
    var repFilter = app.ui.repFilter;
    var q = (filters.search || '').trim().toLowerCase();

    var list = app.state.contacts.filter(function (c) {
      if (repFilter !== 'all' && c.ownerId !== repFilter) return false;
      if (filters.status !== 'all' && c.status !== filters.status) return false;
      if (q) {
        var hay = [
          D.getFullName(c),
          c.company,
          c.title,
          c.email,
          c.location,
          (c.tags || []).join(' ')
        ].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var statsMap = {};
    list.forEach(function (c) {
      statsMap[c.id] = computeContactStats(app, c);
    });

    list.sort(function (a, b) {
      if (filters.sort === 'name') {
        return D.getFullName(a).localeCompare(D.getFullName(b));
      }
      if (filters.sort === 'company') {
        return (a.company || '').localeCompare(b.company || '');
      }
      if (filters.sort === 'pipeline') {
        return statsMap[b.id].openValue - statsMap[a.id].openValue;
      }
      // Default: recent activity
      return new Date(b.lastActivityAt || 0).getTime() - new Date(a.lastActivityAt || 0).getTime();
    });

    return { list: list, statsMap: statsMap };
  }

  function renderTableMarkup(app, result) {
    var list = result.list;
    var statsMap = result.statsMap;

    if (!list.length) {
      return (
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' + I.users(22) + '</div>' +
          '<h3>No matching contacts</h3>' +
          '<p>Try adjusting your search or lifecycle status filters.</p>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="clearContactFiltersBtn">Clear filters</button>' +
        '</div>'
      );
    }

    var rows = list.map(function (c) {
      var tone = D.getAvatarTone(c.avatarTone);
      var rep = D.getRep(c.ownerId);
      var st = statsMap[c.id];
      var pipelineHtml = st.openValue > 0
        ? '<div class="cell-money tabular">' + D.escapeHtml(D.formatCurrency(st.openValue)) + '</div>' +
          '<div class="cell-sub">' + st.openDealsCount + (st.openDealsCount === 1 ? ' open deal' : ' open deals') + '</div>'
        : (st.wonValue > 0
            ? '<div class="cell-money-muted tabular">' + D.escapeHtml(D.formatCurrency(st.wonValue)) + '</div>' +
              '<div class="cell-sub">Closed won</div>'
            : '<div class="cell-muted">—</div>');

      var taskDot = st.openTasksCount > 0
        ? '<span class="task-pill" title="' + st.openTasksCount + ' open task(s)">' + st.openTasksCount + ' due</span>'
        : '';

      return (
        '<tr class="contact-row" data-contact-id="' + D.escapeHtml(c.id) + '" tabindex="0">' +
          '<td class="col-pin">' +
            '<button type="button" class="pin-star-btn' + (c.pinned ? ' is-pinned' : '') + '" ' +
              'data-pin-contact="' + D.escapeHtml(c.id) + '" ' +
              'aria-label="' + (c.pinned ? 'Unpin contact' : 'Pin contact to sidebar') + '" ' +
              'title="' + (c.pinned ? 'Pinned to sidebar' : 'Pin to sidebar') + '">' +
              I.star(14) +
            '</button>' +
          '</td>' +
          '<td>' +
            '<div class="contact-cell">' +
              '<span class="avatar avatar-md" style="background:' + tone.bg + ';color:' + tone.fg + '">' +
                D.escapeHtml(D.getInitials(c.firstName, c.lastName)) +
              '</span>' +
              '<div class="contact-cell-text">' +
                '<div class="contact-cell-name">' + D.escapeHtml(D.getFullName(c)) + '</div>' +
                '<div class="contact-cell-sub">' + D.escapeHtml(c.title) + '</div>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td>' +
            '<div class="cell-primary">' + D.escapeHtml(c.company) + '</div>' +
            '<div class="cell-sub">' + D.escapeHtml(c.companyIndustry || c.location) + '</div>' +
          '</td>' +
          '<td>' +
            '<span class="status-pill status-' + c.status.toLowerCase() + '">' + D.escapeHtml(c.status) + '</span>' +
          '</td>' +
          '<td class="num-col">' + pipelineHtml + '</td>' +
          '<td>' +
            '<div class="rep-chip">' +
              '<span class="rep-dot" style="background:' + rep.bg + ';color:' + rep.color + '">' + D.escapeHtml(rep.initials) + '</span>' +
              '<span>' + D.escapeHtml(rep.firstName) + '</span>' +
            '</div>' +
          '</td>' +
          '<td class="col-activity">' +
            '<div class="activity-snippet-row">' +
              '<span class="activity-time tabular">' + D.escapeHtml(D.formatRelativeTime(c.lastActivityAt)) + '</span>' +
              taskDot +
            '</div>' +
            '<div class="cell-sub cell-truncate">' + D.escapeHtml(c.lastActivitySummary || 'No recent activity') + '</div>' +
          '</td>' +
          '<td class="col-actions">' +
            '<div class="row-actions">' +
              '<button type="button" class="icon-btn-sm" data-copy-email="' + D.escapeHtml(c.email) + '" title="Copy email: ' + D.escapeHtml(c.email) + '" aria-label="Copy email">' +
                I.mail(15) +
              '</button>' +
              '<span class="row-chevron" aria-hidden="true">' + I.chevronRight(16) + '</span>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="table-card">' +
        '<div class="table-scroll">' +
          '<table class="data-table contacts-table">' +
            '<thead>' +
              '<tr>' +
                '<th class="col-pin" aria-label="Pinned"></th>' +
                '<th>Contact</th>' +
                '<th>Company</th>' +
                '<th>Status</th>' +
                '<th class="num-col">Pipeline</th>' +
                '<th>Owner</th>' +
                '<th>Last Activity</th>' +
                '<th class="col-actions" aria-label="Actions"></th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  function renderContactsView(container, app) {
    var filters = app.ui.contacts;
    var repFilter = app.ui.repFilter;

    // Scoped contacts by global rep switcher for counts & KPIs
    var repScopedContacts = app.state.contacts.filter(function (c) {
      return repFilter === 'all' || c.ownerId === repFilter;
    });
    var repScopedDeals = app.state.deals.filter(function (d) {
      return repFilter === 'all' || d.ownerId === repFilter;
    });
    var repScopedTasks = app.state.tasks.filter(function (t) {
      return !t.completed && (repFilter === 'all' || t.ownerId === repFilter);
    });

    var openDeals = repScopedDeals.filter(function (d) { return D.getStage(d.stage).isOpen; });
    var totalOpenPipeline = openDeals.reduce(function (sum, d) { return sum + (Number(d.value) || 0); }, 0);
    var customerCount = repScopedContacts.filter(function (c) { return c.status === 'Customer'; }).length;
    var oppCount = repScopedContacts.filter(function (c) { return c.status === 'Opportunity'; }).length;

    var statusCounts = { all: repScopedContacts.length };
    D.STATUSES.forEach(function (st) {
      statusCounts[st] = repScopedContacts.filter(function (c) { return c.status === st; }).length;
    });

    var statusTabs = ['all'].concat(D.STATUSES).map(function (st) {
      var label = st === 'all' ? 'All' : st;
      var active = filters.status === st ? ' is-active' : '';
      return (
        '<button type="button" class="filter-pill' + active + '" data-status-filter="' + D.escapeHtml(st) + '">' +
          '<span>' + D.escapeHtml(label) + '</span>' +
          '<span class="pill-count tabular">' + (statusCounts[st] || 0) + '</span>' +
        '</button>'
      );
    }).join('');

    var filteredResult = getFilteredContacts(app);
    var repLabel = repFilter === 'all' ? 'All reps' : D.getRep(repFilter).name;

    container.innerHTML =
      '<div class="page-wrap">' +
        '<header class="page-header">' +
          '<div class="page-header-left">' +
            '<h1 class="page-title">Contacts</h1>' +
            '<p class="page-subtitle">' +
              '<span id="contactsSubtitleCount">' + filteredResult.list.length + '</span> of ' + repScopedContacts.length +
              ' people · ' + D.escapeHtml(repLabel) +
            '</p>' +
          '</div>' +
          '<div class="page-header-actions">' +
            '<a href="#pipeline" class="btn btn-secondary">' + I.kanban(15) + ' View Pipeline</a>' +
            '<button type="button" class="btn btn-primary" id="newContactBtn">' + I.plus(16) + ' New Contact</button>' +
          '</div>' +
        '</header>' +

        '<section class="kpi-strip" aria-label="Contacts summary">' +
          '<div class="kpi-card">' +
            '<div class="kpi-label">Total Contacts</div>' +
            '<div class="kpi-value tabular">' + repScopedContacts.length + '</div>' +
            '<div class="kpi-meta">' + customerCount + ' active customers</div>' +
          '</div>' +
          '<div class="kpi-card">' +
            '<div class="kpi-label">Active Opportunities</div>' +
            '<div class="kpi-value tabular">' + oppCount + '</div>' +
            '<div class="kpi-meta">' + openDeals.length + ' deals in motion</div>' +
          '</div>' +
          '<div class="kpi-card">' +
            '<div class="kpi-label">Open Pipeline</div>' +
            '<div class="kpi-value tabular">' + D.escapeHtml(D.formatCurrency(totalOpenPipeline)) + '</div>' +
            '<div class="kpi-meta">Across active contacts</div>' +
          '</div>' +
          '<div class="kpi-card">' +
            '<div class="kpi-label">Open Follow-ups</div>' +
            '<div class="kpi-value tabular">' + repScopedTasks.length + '</div>' +
            '<div class="kpi-meta">Tasks assigned to team</div>' +
          '</div>' +
        '</section>' +

        '<section class="toolbar" aria-label="Filter contacts">' +
          '<div class="filter-pills" id="contactStatusPills">' + statusTabs + '</div>' +
          '<div class="toolbar-right">' +
            '<div class="search-field">' +
              '<span class="search-field-icon">' + I.search(15) + '</span>' +
              '<input type="search" id="contactsSearchInput" class="search-input" placeholder="Search name, company, tag…" value="' + D.escapeHtml(filters.search) + '" />' +
            '</div>' +
            '<select id="contactsSortSelect" class="select-compact" aria-label="Sort contacts">' +
              '<option value="activity"' + (filters.sort === 'activity' ? ' selected' : '') + '>Sort: Recent Activity</option>' +
              '<option value="pipeline"' + (filters.sort === 'pipeline' ? ' selected' : '') + '>Sort: Open Pipeline</option>' +
              '<option value="name"' + (filters.sort === 'name' ? ' selected' : '') + '>Sort: Name (A–Z)</option>' +
              '<option value="company"' + (filters.sort === 'company' ? ' selected' : '') + '>Sort: Company (A–Z)</option>' +
            '</select>' +
          '</div>' +
        '</section>' +

        '<section id="contactsTableRegion">' +
          renderTableMarkup(app, filteredResult) +
        '</section>' +
      '</div>';

    var tableRegion = document.getElementById('contactsTableRegion');
    var subtitleCount = document.getElementById('contactsSubtitleCount');

    function updateTableOnly() {
      var res = getFilteredContacts(app);
      tableRegion.innerHTML = renderTableMarkup(app, res);
      if (subtitleCount) subtitleCount.textContent = String(res.list.length);
    }

    document.getElementById('newContactBtn').addEventListener('click', function () {
      window.CRMModals.openContactModal(null);
    });

    document.getElementById('contactStatusPills').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-status-filter]');
      if (!btn) return;
      app.ui.contacts.status = btn.getAttribute('data-status-filter');
      var all = document.querySelectorAll('#contactStatusPills .filter-pill');
      for (var i = 0; i < all.length; i++) {
        all[i].classList.toggle('is-active', all[i] === btn);
      }
      updateTableOnly();
    });

    document.getElementById('contactsSearchInput').addEventListener('input', function (e) {
      app.ui.contacts.search = e.target.value;
      updateTableOnly();
    });

    document.getElementById('contactsSortSelect').addEventListener('change', function (e) {
      app.ui.contacts.sort = e.target.value;
      updateTableOnly();
    });

    // Event delegation inside table region
    tableRegion.addEventListener('click', function (e) {
      var clearBtn = e.target.closest('#clearContactFiltersBtn');
      if (clearBtn) {
        app.ui.contacts.search = '';
        app.ui.contacts.status = 'all';
        app.render();
        return;
      }

      var pinBtn = e.target.closest('[data-pin-contact]');
      if (pinBtn) {
        e.stopPropagation();
        var cid = pinBtn.getAttribute('data-pin-contact');
        app.togglePinContact(cid);
        return;
      }

      var copyBtn = e.target.closest('[data-copy-email]');
      if (copyBtn) {
        e.stopPropagation();
        var email = copyBtn.getAttribute('data-copy-email');
        app.copyToClipboard(email, 'Copied ' + email);
        return;
      }

      var row = e.target.closest('.contact-row');
      if (row) {
        var id = row.getAttribute('data-contact-id');
        app.navigate('#contact/' + id);
      }
    });

    tableRegion.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var row = e.target.closest('.contact-row');
        if (row && e.target === row) {
          e.preventDefault();
          app.navigate('#contact/' + row.getAttribute('data-contact-id'));
        }
      }
    });
  }

  window.CRMViews.contacts = {
    render: renderContactsView
  };
})();

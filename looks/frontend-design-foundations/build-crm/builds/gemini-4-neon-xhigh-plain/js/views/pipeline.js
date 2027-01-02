(function () {
  'use strict';

  var D = window.CRMData;
  var I = window.CRMIcons;

  window.CRMViews = window.CRMViews || {};

  var draggedDealId = null;

  function getFilteredDeals(app) {
    var filters = app.ui.pipeline;
    var repFilter = app.ui.repFilter;
    var q = (filters.search || '').trim().toLowerCase();

    var list = app.state.deals.filter(function (d) {
      if (repFilter !== 'all' && d.ownerId !== repFilter) return false;
      if (!filters.showLost && d.stage === 'lost') return false;
      if (q) {
        var contact = app.getContactById(d.contactId);
        var hay = [
          d.title,
          d.company,
          d.nextStep,
          contact ? D.getFullName(contact) : ''
        ].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (filters.sort === 'value') {
        return (Number(b.value) || 0) - (Number(a.value) || 0);
      }
      // Default: close date soonest first
      var da = a.closeDate ? new Date(a.closeDate).getTime() : 9e15;
      var db = b.closeDate ? new Date(b.closeDate).getTime() : 9e15;
      return da - db;
    });

    return list;
  }

  function renderDealCard(app, deal) {
    var contact = app.getContactById(deal.contactId);
    var rep = D.getRep(deal.ownerId);
    var stage = D.getStage(deal.stage);
    var due = D.getDueStatus(deal.closeDate);
    var isOverdue = stage.isOpen && due.state === 'overdue';
    var isSoon = stage.isOpen && (due.state === 'today' || due.state === 'soon');

    var contactBadge = '';
    if (contact) {
      var tone = D.getAvatarTone(contact.avatarTone);
      contactBadge =
        '<button type="button" class="deal-contact-link" data-open-contact="' + D.escapeHtml(contact.id) + '" title="Open ' + D.escapeHtml(D.getFullName(contact)) + '">' +
          '<span class="avatar avatar-xxs" style="background:' + tone.bg + ';color:' + tone.fg + '">' +
            D.escapeHtml(D.getInitials(contact.firstName, contact.lastName)) +
          '</span>' +
          '<span>' + D.escapeHtml(D.getFullName(contact)) + '</span>' +
        '</button>';
    }

    var badgeRight = '';
    if (isOverdue) {
      badgeRight = '<span class="deal-flag deal-flag-overdue">' + D.escapeHtml(due.label) + '</span>';
    } else if (deal.priority === 'high' && stage.isOpen) {
      badgeRight = '<span class="deal-flag deal-flag-priority">Priority</span>';
    } else if (stage.id === 'lost' && deal.lostReason) {
      badgeRight = '<span class="deal-flag deal-flag-lost">Lost</span>';
    }

    return (
      '<article class="deal-card" draggable="true" data-deal-id="' + D.escapeHtml(deal.id) + '" tabindex="0">' +
        '<div class="deal-card-top">' +
          '<span class="deal-company">' + D.escapeHtml(deal.company) + '</span>' +
          badgeRight +
        '</div>' +
        '<h3 class="deal-title">' + D.escapeHtml(deal.title) + '</h3>' +
        '<div class="deal-metrics">' +
          '<span class="deal-amount tabular">' + D.escapeHtml(D.formatCurrency(deal.value)) + '</span>' +
          '<span class="deal-prob tabular">' + D.escapeHtml(deal.probability) + '%</span>' +
        '</div>' +
        (deal.nextStep
          ? '<p class="deal-next-step">' + D.escapeHtml(deal.nextStep) + '</p>'
          : '') +
        '<div class="deal-card-footer">' +
          contactBadge +
          '<div class="deal-card-meta">' +
            '<span class="deal-date tabular' + (isOverdue ? ' is-overdue' : (isSoon ? ' is-soon' : '')) + '" title="Target close date">' +
              D.escapeHtml(D.formatShortDate(deal.closeDate)) +
            '</span>' +
            '<span class="rep-dot rep-dot-xs" style="background:' + rep.bg + ';color:' + rep.color + '" title="Owner: ' + D.escapeHtml(rep.name) + '">' +
              D.escapeHtml(rep.initials) +
            '</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderBoardMarkup(app, filteredDeals) {
    var visibleStages = D.STAGES.filter(function (st) {
      return st.id !== 'lost' || app.ui.pipeline.showLost;
    });

    var columnsHtml = visibleStages.map(function (st) {
      var stageDeals = filteredDeals.filter(function (d) { return d.stage === st.id; });
      var colTotal = stageDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);
      var colWeighted = stageDeals.reduce(function (s, d) {
        return s + ((Number(d.value) || 0) * (Number(d.probability) || 0) / 100);
      }, 0);

      var cardsHtml = stageDeals.length
        ? stageDeals.map(function (d) { return renderDealCard(app, d); }).join('')
        : '<div class="kanban-empty">Drop a deal here</div>';

      return (
        '<section class="kanban-col" data-stage-col="' + st.id + '" aria-label="' + D.escapeHtml(st.label) + ' stage">' +
          '<div class="kanban-col-header">' +
            '<div class="kanban-col-title-row">' +
              '<div class="kanban-col-title-left">' +
                '<span class="stage-dot" style="background:' + st.color + '"></span>' +
                '<h2 class="kanban-col-title">' + D.escapeHtml(st.label) + '</h2>' +
                '<span class="kanban-col-count tabular">' + stageDeals.length + '</span>' +
              '</div>' +
              '<button type="button" class="icon-btn-xs" data-add-stage="' + st.id + '" title="Add deal to ' + D.escapeHtml(st.label) + '" aria-label="Add deal to ' + D.escapeHtml(st.label) + '">' +
                I.plus(14) +
              '</button>' +
            '</div>' +
            '<div class="kanban-col-totals">' +
              '<span class="kanban-col-sum tabular">' + D.escapeHtml(D.formatCurrency(colTotal)) + '</span>' +
              (st.isOpen && colTotal > 0
                ? '<span class="kanban-col-weighted tabular">Wtd ' + D.escapeHtml(D.formatCurrency(colWeighted, true)) + '</span>'
                : '') +
            '</div>' +
          '</div>' +
          '<div class="kanban-col-body" data-drop-stage="' + st.id + '">' +
            cardsHtml +
          '</div>' +
        '</section>'
      );
    }).join('');

    return '<div class="kanban-board" id="kanbanBoard">' + columnsHtml + '</div>';
  }

  function renderListMarkup(app, filteredDeals) {
    if (!filteredDeals.length) {
      return (
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' + I.deal(22) + '</div>' +
          '<h3>No matching deals</h3>' +
          '<p>Try clearing your search or enabling Closed Lost deals.</p>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="clearPipelineFiltersBtn">Reset filters</button>' +
        '</div>'
      );
    }

    var rows = filteredDeals.map(function (d) {
      var contact = app.getContactById(d.contactId);
      var rep = D.getRep(d.ownerId);
      var stage = D.getStage(d.stage);
      var due = D.getDueStatus(d.closeDate);
      var weighted = Math.round((Number(d.value) || 0) * (Number(d.probability) || 0) / 100);
      var isOverdue = stage.isOpen && due.state === 'overdue';

      var stageOpts = D.STAGES.map(function (st) {
        return '<option value="' + st.id + '"' + (st.id === d.stage ? ' selected' : '') + '>' + D.escapeHtml(st.label) + '</option>';
      }).join('');

      return (
        '<tr class="deal-list-row" data-deal-id="' + D.escapeHtml(d.id) + '" tabindex="0">' +
          '<td>' +
            '<div class="cell-primary">' + D.escapeHtml(d.title) + '</div>' +
            '<div class="cell-sub">' + D.escapeHtml(d.company) + '</div>' +
          '</td>' +
          '<td>' +
            (contact
              ? '<button type="button" class="inline-link-btn" data-open-contact="' + D.escapeHtml(contact.id) + '">' +
                  D.escapeHtml(D.getFullName(contact)) +
                '</button>'
              : '<span class="cell-muted">—</span>') +
          '</td>' +
          '<td>' +
            '<div class="inline-stage-wrap">' +
              '<span class="stage-dot" style="background:' + stage.color + '"></span>' +
              '<select class="inline-stage-select" data-inline-stage="' + D.escapeHtml(d.id) + '" aria-label="Change stage for ' + D.escapeHtml(d.title) + '">' +
                stageOpts +
              '</select>' +
            '</div>' +
          '</td>' +
          '<td class="num-col">' +
            '<div class="cell-money tabular">' + D.escapeHtml(D.formatCurrency(d.value)) + '</div>' +
            '<div class="cell-sub tabular">' + D.escapeHtml(d.probability) + '% · Wtd ' + D.escapeHtml(D.formatCurrency(weighted, true)) + '</div>' +
          '</td>' +
          '<td>' +
            '<span class="tabular' + (isOverdue ? ' text-overdue' : '') + '">' + D.escapeHtml(D.formatShortDate(d.closeDate)) + '</span>' +
            (isOverdue ? '<div class="cell-sub text-overdue">' + D.escapeHtml(due.label) + '</div>' : '') +
          '</td>' +
          '<td>' +
            '<div class="rep-chip">' +
              '<span class="rep-dot" style="background:' + rep.bg + ';color:' + rep.color + '">' + D.escapeHtml(rep.initials) + '</span>' +
              '<span>' + D.escapeHtml(rep.firstName) + '</span>' +
            '</div>' +
          '</td>' +
          '<td class="col-activity">' +
            '<div class="cell-sub cell-truncate">' + D.escapeHtml(d.nextStep || '—') + '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="table-card">' +
        '<div class="table-scroll">' +
          '<table class="data-table deals-table">' +
            '<thead>' +
              '<tr>' +
                '<th>Deal & Company</th>' +
                '<th>Contact</th>' +
                '<th>Stage</th>' +
                '<th class="num-col">Amount</th>' +
                '<th>Close Date</th>' +
                '<th>Owner</th>' +
                '<th>Next Step</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  function renderPipelineView(container, app) {
    var filters = app.ui.pipeline;
    var repFilter = app.ui.repFilter;

    var repDeals = app.state.deals.filter(function (d) {
      return repFilter === 'all' || d.ownerId === repFilter;
    });
    var openDeals = repDeals.filter(function (d) { return D.getStage(d.stage).isOpen; });
    var wonDeals = repDeals.filter(function (d) { return d.stage === 'won'; });
    var lostDeals = repDeals.filter(function (d) { return d.stage === 'lost'; });

    var openTotal = openDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);
    var weightedTotal = openDeals.reduce(function (s, d) {
      return s + ((Number(d.value) || 0) * (Number(d.probability) || 0) / 100);
    }, 0);
    var wonTotal = wonDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);
    var closedCount = wonDeals.length + lostDeals.length;
    var winRate = closedCount ? Math.round((wonDeals.length / closedCount) * 100) : 0;
    var avgOpenDeal = openDeals.length ? Math.round(openTotal / openDeals.length) : 0;

    var filteredDeals = getFilteredDeals(app);
    var repLabel = repFilter === 'all' ? 'All reps' : D.getRep(repFilter).name;

    container.innerHTML =
      '<div class="page-wrap page-wrap-wide">' +
        '<header class="page-header">' +
          '<div class="page-header-left">' +
            '<h1 class="page-title">Deals Pipeline</h1>' +
            '<p class="page-subtitle">' +
              openDeals.length + ' open deals · ' + D.escapeHtml(repLabel) + ' · Drag cards between stages to update forecast' +
            '</p>' +
          '</div>' +
          '<div class="page-header-actions">' +
            '<div class="segmented-control" role="group" aria-label="Pipeline display mode">' +
              '<button type="button" class="seg-btn' + (filters.mode === 'board' ? ' is-active' : '') + '" data-mode="board">' +
                I.kanban(14) + ' Board' +
              '</button>' +
              '<button type="button" class="seg-btn' + (filters.mode === 'list' ? ' is-active' : '') + '" data-mode="list">' +
                I.list(14) + ' List' +
              '</button>' +
            '</div>' +
            '<button type="button" class="btn btn-primary" id="newDealBtn">' + I.plus(16) + ' New Deal</button>' +
          '</div>' +
        '</header>' +

        '<section class="kpi-strip" aria-label="Pipeline metrics">' +
          '<div class="kpi-card">' +
            '<div class="kpi-label">Open Pipeline</div>' +
            '<div class="kpi-value tabular">' + D.escapeHtml(D.formatCurrency(openTotal)) + '</div>' +
            '<div class="kpi-meta">' + openDeals.length + ' active deals · Avg ' + D.escapeHtml(D.formatCurrency(avgOpenDeal, true)) + '</div>' +
          '</div>' +
          '<div class="kpi-card">' +
            '<div class="kpi-label">Weighted Forecast</div>' +
            '<div class="kpi-value tabular">' + D.escapeHtml(D.formatCurrency(weightedTotal)) + '</div>' +
            '<div class="kpi-meta">Stage-probability adjusted</div>' +
          '</div>' +
          '<div class="kpi-card">' +
            '<div class="kpi-label">Closed Won</div>' +
            '<div class="kpi-value kpi-value-accent tabular">' + D.escapeHtml(D.formatCurrency(wonTotal)) + '</div>' +
            '<div class="kpi-meta">' + wonDeals.length + ' deals won this cycle</div>' +
          '</div>' +
          '<div class="kpi-card">' +
            '<div class="kpi-label">Win Rate</div>' +
            '<div class="kpi-value tabular">' + winRate + '%</div>' +
            '<div class="kpi-meta">' + wonDeals.length + ' won · ' + lostDeals.length + ' lost</div>' +
          '</div>' +
        '</section>' +

        '<section class="toolbar" aria-label="Filter deals">' +
          '<div class="toolbar-left">' +
            '<div class="search-field">' +
              '<span class="search-field-icon">' + I.search(15) + '</span>' +
              '<input type="search" id="pipelineSearchInput" class="search-input" placeholder="Search deals, company, contact…" value="' + D.escapeHtml(filters.search) + '" />' +
            '</div>' +
            '<label class="toggle-chip">' +
              '<input type="checkbox" id="showLostToggle"' + (filters.showLost ? ' checked' : '') + ' />' +
              '<span>Show Closed Lost (' + lostDeals.length + ')</span>' +
            '</label>' +
          '</div>' +
          '<div class="toolbar-right">' +
            '<select id="pipelineSortSelect" class="select-compact" aria-label="Sort deals">' +
              '<option value="closeDate"' + (filters.sort === 'closeDate' ? ' selected' : '') + '>Sort: Close Date</option>' +
              '<option value="value"' + (filters.sort === 'value' ? ' selected' : '') + '>Sort: Highest Value</option>' +
            '</select>' +
          '</div>' +
        '</section>' +

        '<section id="pipelineContentRegion">' +
          (filters.mode === 'list' ? renderListMarkup(app, filteredDeals) : renderBoardMarkup(app, filteredDeals)) +
        '</section>' +
      '</div>';

    var contentRegion = document.getElementById('pipelineContentRegion');

    function updateContentOnly() {
      var list = getFilteredDeals(app);
      contentRegion.innerHTML = app.ui.pipeline.mode === 'list'
        ? renderListMarkup(app, list)
        : renderBoardMarkup(app, list);
      bindBoardDragAndDrop(contentRegion, app);
    }

    document.getElementById('newDealBtn').addEventListener('click', function () {
      window.CRMModals.openDealDrawer({});
    });

    var segButtons = container.querySelectorAll('.seg-btn');
    for (var i = 0; i < segButtons.length; i++) {
      segButtons[i].addEventListener('click', function () {
        var mode = this.getAttribute('data-mode');
        if (app.ui.pipeline.mode !== mode) {
          app.ui.pipeline.mode = mode;
          app.render();
        }
      });
    }

    document.getElementById('pipelineSearchInput').addEventListener('input', function (e) {
      app.ui.pipeline.search = e.target.value;
      updateContentOnly();
    });

    document.getElementById('showLostToggle').addEventListener('change', function (e) {
      app.ui.pipeline.showLost = e.target.checked;
      updateContentOnly();
    });

    document.getElementById('pipelineSortSelect').addEventListener('change', function (e) {
      app.ui.pipeline.sort = e.target.value;
      updateContentOnly();
    });

    // Click delegation inside board/list region
    contentRegion.addEventListener('click', function (e) {
      var clearBtn = e.target.closest('#clearPipelineFiltersBtn');
      if (clearBtn) {
        app.ui.pipeline.search = '';
        app.ui.pipeline.showLost = true;
        app.render();
        return;
      }

      var addStageBtn = e.target.closest('[data-add-stage]');
      if (addStageBtn) {
        window.CRMModals.openDealDrawer({ stage: addStageBtn.getAttribute('data-add-stage') });
        return;
      }

      var contactBtn = e.target.closest('[data-open-contact]');
      if (contactBtn) {
        e.stopPropagation();
        app.navigate('#contact/' + contactBtn.getAttribute('data-open-contact'));
        return;
      }

      if (e.target.closest('.inline-stage-select')) {
        return;
      }

      var card = e.target.closest('.deal-card, .deal-list-row');
      if (card) {
        window.CRMModals.openDealDrawer({ dealId: card.getAttribute('data-deal-id') });
      }
    });

    contentRegion.addEventListener('change', function (e) {
      var sel = e.target.closest('[data-inline-stage]');
      if (!sel) return;
      var dealId = sel.getAttribute('data-inline-stage');
      var newStage = sel.value;
      app.moveDealStage(dealId, newStage);
    });

    contentRegion.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var card = e.target.closest('.deal-card, .deal-list-row');
        if (card && e.target === card) {
          e.preventDefault();
          window.CRMModals.openDealDrawer({ dealId: card.getAttribute('data-deal-id') });
        }
      }
    });

    bindBoardDragAndDrop(contentRegion, app);
  }

  function bindBoardDragAndDrop(region, app) {
    var board = region.querySelector('#kanbanBoard');
    if (!board) return;

    board.addEventListener('dragstart', function (e) {
      var card = e.target.closest('.deal-card');
      if (!card) return;
      draggedDealId = card.getAttribute('data-deal-id');
      card.classList.add('is-dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', draggedDealId);
      }
    });

    board.addEventListener('dragend', function (e) {
      var card = e.target.closest('.deal-card');
      if (card) card.classList.remove('is-dragging');
      draggedDealId = null;
      var highlighted = board.querySelectorAll('.is-drag-over');
      for (var i = 0; i < highlighted.length; i++) {
        highlighted[i].classList.remove('is-drag-over');
      }
    });

    var dropZones = board.querySelectorAll('[data-drop-stage]');
    for (var i = 0; i < dropZones.length; i++) {
      (function (zone) {
        zone.addEventListener('dragover', function (e) {
          e.preventDefault();
          if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
          zone.classList.add('is-drag-over');
        });

        zone.addEventListener('dragleave', function (e) {
          if (!zone.contains(e.relatedTarget)) {
            zone.classList.remove('is-drag-over');
          }
        });

        zone.addEventListener('drop', function (e) {
          e.preventDefault();
          zone.classList.remove('is-drag-over');
          var dealId = draggedDealId || (e.dataTransfer ? e.dataTransfer.getData('text/plain') : '');
          var targetStage = zone.getAttribute('data-drop-stage');
          if (dealId && targetStage) {
            app.moveDealStage(dealId, targetStage);
          }
          draggedDealId = null;
        });
      })(dropZones[i]);
    }
  }

  window.CRMViews.pipeline = {
    render: renderPipelineView
  };
})();

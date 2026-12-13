// Canopy CRM — Application Controller
// Runs directly from index.html over file:// with zero build step.

(function () {
  "use strict";

  const STORAGE_KEY = "canopy_crm_state_v1";
  const CONFIG = window.CRM_CONFIG;
  const SEED = window.CRM_SEED_DATA;

  const AVATAR_PALETTE = [
    { color: "#165b48", bg: "#e3f2ed" },
    { color: "#2b4c7e", bg: "#e6eef8" },
    { color: "#9a4a17", bg: "#faece3" },
    { color: "#5b3a7d", bg: "#efe9f6" },
    { color: "#1d5d7a", bg: "#e4f2f8" },
    { color: "#8c2d56", bg: "#f9e6ef" }
  ];

  // Ephemeral UI state
  const ui = {
    route: "pipeline", // 'pipeline' | 'contacts' | 'contact-detail'
    activeContactId: SEED.featuredContactId,
    repFilter: "all",

    // Pipeline filters
    pipelineSearch: "",
    pipelineLens: "all", // 'all' | 'high' | 'closing' | 'attention'
    pipelineLayout: "board", // 'board' | 'table'
    draggingDealId: null,

    // Contacts filters
    contactsSegment: "all", // 'all' | 'followup' | 'decision' | 'pipeline' | 'customers'
    contactsSearch: "",
    contactsSort: "recent", // 'recent' | 'attention' | 'value' | 'name' | 'company'

    // Contact detail UI
    composerType: "note", // 'note' | 'call' | 'email' | 'meeting'
    timelineFilter: "all", // 'all' | 'calls' | 'email' | 'note' | 'stage'
    editingSummary: false,
    addingTag: false,

    // Overlays
    inspectingDealId: null,
    cmdSelectedIndex: 0,
    cmdItems: []
  };

  let state = loadState();

  /* ========================================================================
     Persistence & Helpers
     ======================================================================== */

  function cloneSeed() {
    return JSON.parse(JSON.stringify(SEED));
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.contacts) && Array.isArray(parsed.deals)) {
          return parsed;
        }
      }
    } catch (e) {
      // localStorage may be disabled on strict file:// settings; fall back cleanly
    }
    return cloneSeed();
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage write errors in restricted environments
    }
  }

  function esc(val) {
    if (val === null || val === undefined) return "";
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(num) {
    const n = Number(num) || 0;
    return "$" + Math.round(n).toLocaleString("en-US");
  }

  function formatCompactCurrency(num) {
    const n = Number(num) || 0;
    if (n >= 1000000) return "$" + (n / 1000000).toFixed(2) + "M";
    if (n >= 1000) return "$" + Math.round(n / 1000) + "k";
    return "$" + n;
  }

  function getInitials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "??";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function parseYMD(ymd) {
    if (!ymd) return null;
    const parts = String(ymd).split("-").map(Number);
    if (parts.length !== 3 || isNaN(parts[0])) return null;
    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
  }

  function daysFromAnchor(ymd) {
    const target = parseYMD(ymd);
    const anchor = parseYMD(CONFIG.anchorDate);
    if (target === null || anchor === null) return 0;
    return Math.round((target - anchor) / 86400000);
  }

  function formatShortDate(ymd) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const parts = String(ymd || "").split("-").map(Number);
    if (parts.length !== 3 || !months[parts[1] - 1]) return String(ymd || "");
    return months[parts[1] - 1] + " " + parts[2];
  }

  function formatRelativePast(ymd) {
    const diff = daysFromAnchor(ymd);
    if (diff === 0) return "Today";
    if (diff === -1) return "Yesterday";
    if (diff < -1) return Math.abs(diff) + "d ago";
    return formatShortDate(ymd);
  }

  function formatDueBadge(ymd, completed) {
    if (completed) {
      return { label: "Completed", cls: "badge-neutral", overdue: false };
    }
    const diff = daysFromAnchor(ymd);
    if (diff < 0) {
      return { label: Math.abs(diff) + "d overdue", cls: "badge-danger", overdue: true };
    }
    if (diff === 0) {
      return { label: "Due today", cls: "badge-warn", overdue: false };
    }
    if (diff === 1) {
      return { label: "Tomorrow", cls: "badge-brand", overdue: false };
    }
    return { label: "Due " + formatShortDate(ymd), cls: "badge-neutral", overdue: false };
  }

  function nowTimeLabel() {
    const d = new Date();
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return h + ":" + m + " " + ampm;
  }

  function uid(prefix) {
    return prefix + "-" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  }

  function getRep(repId) {
    return CONFIG.reps.find(function (r) { return r.id === repId; }) || CONFIG.reps[0];
  }

  function getStage(stageId) {
    return CONFIG.stages.find(function (s) { return s.id === stageId; }) || CONFIG.stages[0];
  }

  function getContact(contactId) {
    return state.contacts.find(function (c) { return c.id === contactId; }) || null;
  }

  function getDeal(dealId) {
    return state.deals.find(function (d) { return d.id === dealId; }) || null;
  }

  function getDealsForContact(contactId) {
    return state.deals.filter(function (d) {
      return d.contactId === contactId || (Array.isArray(d.stakeholderIds) && d.stakeholderIds.indexOf(contactId) !== -1);
    });
  }

  function getOpenTasksForContact(contactId) {
    return state.tasks
      .filter(function (t) { return t.contactId === contactId && !t.completed; })
      .sort(function (a, b) { return String(a.dueDate).localeCompare(String(b.dueDate)); });
  }

  function contactNeedsAttention(contact) {
    const openTasks = getOpenTasksForContact(contact.id);
    const hasOverdueTask = openTasks.some(function (t) { return daysFromAnchor(t.dueDate) < 0; });
    if (hasOverdueTask) return true;
    const openDeals = getDealsForContact(contact.id).filter(function (d) { return d.stage !== "won"; });
    if (openDeals.length > 0 && daysFromAnchor(contact.lastTouchDate) <= -7) return true;
    return false;
  }

  function dealNeedsAttention(deal) {
    if (deal.stage === "won") return false;
    if (daysFromAnchor(deal.lastActivityDate) <= -7) return true;
    const contactTasks = getOpenTasksForContact(deal.contactId);
    return contactTasks.some(function (t) { return daysFromAnchor(t.dueDate) < 0; });
  }

  function statusBadgeClass(status) {
    switch (status) {
      case "Decision Maker": return "badge-brand";
      case "Economic Buyer": return "badge-purple";
      case "Champion": return "badge-info";
      case "Evaluator": return "badge-neutral";
      case "Customer": return "badge-success";
      case "Warm Lead": return "badge-warn";
      default: return "badge-info";
    }
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.4"><path d="M20 6L9 17l-5-5"/></svg>' +
      "<span>" + esc(message) + "</span>";
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2800);
  }

  function copyToClipboard(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Copied " + label + ": " + text);
      }).catch(function () {
        showToast(label + ": " + text);
      });
    } else {
      showToast(label + ": " + text);
    }
  }

  /* ========================================================================
     Routing & Shell Chrome
     ======================================================================== */

  function parseHash() {
    const hash = (window.location.hash || "#pipeline").replace(/^#/, "");
    if (hash.indexOf("contacts/") === 0) {
      const cid = decodeURIComponent(hash.slice("contacts/".length));
      const found = getContact(cid);
      ui.route = "contact-detail";
      ui.activeContactId = found ? found.id : (state.contacts[0] ? state.contacts[0].id : "");
      ui.editingSummary = false;
      ui.addingTag = false;
    } else if (hash === "contacts") {
      ui.route = "contacts";
    } else {
      ui.route = "pipeline";
    }
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      parseHash();
      renderApp();
    } else {
      window.location.hash = hash;
    }
    closeMobileSidebar();
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");
  }

  function renderSidebarAndTopbar() {
    const openDeals = state.deals.filter(function (d) { return d.stage !== "won"; });
    const overdueContactsCount = state.contacts.filter(contactNeedsAttention).length;

    document.getElementById("navPipelineCount").textContent = openDeals.length;
    document.getElementById("navContactsCount").textContent = state.contacts.length;
    document.getElementById("navOverdueDot").hidden = overdueContactsCount === 0;

    const activeContact = getContact(ui.activeContactId) || state.contacts[0];
    const navContactRecord = document.getElementById("navContactRecord");
    if (activeContact) {
      navContactRecord.setAttribute("href", "#contacts/" + encodeURIComponent(activeContact.id));
      document.getElementById("navActiveContactName").textContent = activeContact.name + " · " + activeContact.company.split(" ")[0];
    }

    document.getElementById("navPipeline").classList.toggle("active", ui.route === "pipeline");
    document.getElementById("navContacts").classList.toggle("active", ui.route === "contacts");
    navContactRecord.classList.toggle("active", ui.route === "contact-detail");

    // Sales Team Rep Filter List
    document.getElementById("clearRepFilterBtn").hidden = ui.repFilter === "all";
    const repListHtml = CONFIG.reps.map(function (rep) {
      const repOpenVal = state.deals
        .filter(function (d) { return d.ownerId === rep.id && d.stage !== "won"; })
        .reduce(function (sum, d) { return sum + (Number(d.value) || 0); }, 0);
      const isActive = ui.repFilter === rep.id;
      return (
        '<button type="button" class="rep-row-btn ' + (isActive ? "active" : "") + '" data-rep-toggle="' + esc(rep.id) + '">' +
          '<span class="avatar avatar-xs" style="background:' + esc(rep.bg) + ";color:" + esc(rep.color) + '">' + esc(rep.initials) + "</span>" +
          '<span class="rep-name">' + esc(rep.name) + "</span>" +
          '<span class="rep-pipeline-val">' + esc(formatCompactCurrency(repOpenVal)) + "</span>" +
        "</button>"
      );
    }).join("");
    document.getElementById("sidebarRepList").innerHTML = repListHtml;

    // Starred / Key Contacts
    const starredIds = ["c-elena", "c-devon", "c-kenji", "c-amara", "c-liam"];
    const starredContacts = starredIds.map(getContact).filter(Boolean);
    if (starredContacts.length < 4) {
      state.contacts.slice(0, 5).forEach(function (c) {
        if (starredContacts.indexOf(c) === -1) starredContacts.push(c);
      });
    }
    document.getElementById("sidebarPinnedContacts").innerHTML = starredContacts.slice(0, 5).map(function (c) {
      const isCurrent = ui.route === "contact-detail" && ui.activeContactId === c.id;
      return (
        '<a href="#contacts/' + encodeURIComponent(c.id) + '" class="pinned-contact-link ' + (isCurrent ? "active" : "") + '">' +
          '<span class="avatar avatar-xs" style="background:' + esc(c.avatarBg || "#e3f2ed") + ";color:" + esc(c.avatarColor || "#165b48") + '">' + esc(getInitials(c.name)) + "</span>" +
          '<span class="pinned-contact-meta">' +
            '<span class="pinned-contact-name">' + esc(c.name) + "</span>" +
            '<span class="pinned-contact-co">' + esc(c.company) + "</span>" +
          "</span>" +
        "</a>"
      );
    }).join("");

    // Quota Box
    const wonVal = state.deals
      .filter(function (d) { return d.stage === "won"; })
      .reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);
    const weightedOpen = openDeals.reduce(function (s, d) {
      return s + (Number(d.value) || 0) * ((Number(d.probability) || 0) / 100);
    }, 0);
    const wonPct = Math.min(100, Math.round((wonVal / CONFIG.teamQuota) * 100));
    const weightedPct = Math.min(100 - wonPct, Math.round((weightedOpen / CONFIG.teamQuota) * 100));

    document.getElementById("sidebarQuotaBox").innerHTML =
      '<div class="quota-header">' +
        '<span class="quota-title">' + esc(CONFIG.currentQuarterLabel) + ' Team Quota</span>' +
        '<span class="quota-nums">' + esc(formatCompactCurrency(wonVal)) + " / " + esc(formatCompactCurrency(CONFIG.teamQuota)) + "</span>" +
      "</div>" +
      '<div class="quota-bar-track">' +
        '<div class="quota-bar-won" style="width:' + wonPct + '%" title="Closed Won"></div>' +
        '<div class="quota-bar-weighted" style="width:' + weightedPct + '%" title="Weighted Open Pipeline"></div>' +
      "</div>" +
      '<div class="quota-legend">' +
        "<span>" + wonPct + "% won</span>" +
        "<span>+" + esc(formatCompactCurrency(weightedOpen)) + " weighted</span>" +
      "</div>";

    // Topbar Breadcrumb & Rep Pill
    const crumbEl = document.getElementById("topbarBreadcrumb");
    if (ui.route === "pipeline") {
      crumbEl.innerHTML =
        '<span class="crumb-muted">' + esc(CONFIG.workspaceName) + "</span>" +
        '<span class="crumb-sep">/</span>' +
        '<span class="crumb-current">Deals Pipeline</span>';
    } else if (ui.route === "contacts") {
      crumbEl.innerHTML =
        '<span class="crumb-muted">' + esc(CONFIG.workspaceName) + "</span>" +
        '<span class="crumb-sep">/</span>' +
        '<span class="crumb-current">Contacts Directory</span>';
    } else if (ui.route === "contact-detail" && activeContact) {
      crumbEl.innerHTML =
        '<a href="#contacts" class="crumb-muted">Contacts</a>' +
        '<span class="crumb-sep">/</span>' +
        '<span class="crumb-current">' + esc(activeContact.name) + "</span>";
    }

    const repPill = document.getElementById("topbarRepPill");
    if (ui.repFilter !== "all") {
      const rep = getRep(ui.repFilter);
      repPill.hidden = false;
      repPill.innerHTML =
        "<span>Filtered: " + esc(rep.name) + "</span>" +
        '<button type="button" id="topbarClearRepBtn" aria-label="Clear rep filter">&times;</button>';
    } else {
      repPill.hidden = true;
      repPill.innerHTML = "";
    }
  }

  /* ========================================================================
     View 1: Deals Pipeline (#pipeline)
     ======================================================================== */

  function getFilteredDeals() {
    const q = ui.pipelineSearch.trim().toLowerCase();
    return state.deals.filter(function (deal) {
      if (ui.repFilter !== "all" && deal.ownerId !== ui.repFilter) return false;

      if (ui.pipelineLens === "high" && deal.priority !== "High") return false;
      if (ui.pipelineLens === "closing") {
        if (deal.stage === "won") return false;
        const diff = daysFromAnchor(deal.closeDate);
        if (diff < 0 || diff > 18) return false;
      }
      if (ui.pipelineLens === "attention" && !dealNeedsAttention(deal)) return false;

      if (q) {
        const contact = getContact(deal.contactId);
        const hay = [
          deal.title,
          deal.company,
          deal.nextStep,
          contact ? contact.name : ""
        ].join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderPipelineView() {
    const repScopedDeals = state.deals.filter(function (d) {
      return ui.repFilter === "all" || d.ownerId === ui.repFilter;
    });
    const openDeals = repScopedDeals.filter(function (d) { return d.stage !== "won"; });
    const wonDeals = repScopedDeals.filter(function (d) { return d.stage === "won"; });

    const openTotal = openDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);
    const weightedTotal = openDeals.reduce(function (s, d) {
      return s + (Number(d.value) || 0) * ((Number(d.probability) || 0) / 100);
    }, 0);
    const closingSoonDeals = openDeals.filter(function (d) {
      const diff = daysFromAnchor(d.closeDate);
      return diff >= 0 && diff <= 18;
    });
    const closingSoonTotal = closingSoonDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);
    const wonTotal = wonDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);

    const filteredDeals = getFilteredDeals();
    const attentionCount = repScopedDeals.filter(dealNeedsAttention).length;

    let boardOrTableHtml = "";
    if (ui.pipelineLayout === "board") {
      const colsHtml = CONFIG.stages.map(function (stage) {
        const stageDeals = filteredDeals.filter(function (d) { return d.stage === stage.id; });
        const stageSum = stageDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);

        const cardsHtml = stageDeals.length
          ? stageDeals.map(renderDealCardHtml).join("")
          : '<div class="kanban-empty">Drop a deal here or click + to add</div>';

        return (
          '<section class="kanban-col" data-stage-col="' + esc(stage.id) + '">' +
            '<header class="kanban-col-header">' +
              '<div class="kanban-col-top">' +
                '<div class="stage-title-group">' +
                  '<span class="stage-dot" style="background:' + esc(stage.accent) + '"></span>' +
                  '<span class="stage-name">' + esc(stage.label) + "</span>" +
                  '<span class="stage-count">' + stageDeals.length + "</span>" +
                "</div>" +
                '<button type="button" class="stage-add-btn" data-new-deal-stage="' + esc(stage.id) + '" title="Add deal in ' + esc(stage.label) + '">' +
                  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>' +
                "</button>" +
              "</div>" +
              '<div class="kanban-col-sub">' +
                '<span class="stage-total">' + esc(formatCurrency(stageSum)) + "</span>" +
                '<span class="stage-prob">' + stage.probability + "% prob</span>" +
              "</div>" +
            "</header>" +
            '<div class="kanban-cards" data-stage-dropzone="' + esc(stage.id) + '">' +
              cardsHtml +
            "</div>" +
          "</section>"
        );
      }).join("");

      boardOrTableHtml =
        '<div class="kanban-scroll">' +
          '<div class="kanban-board">' + colsHtml + "</div>" +
        "</div>";
    } else {
      boardOrTableHtml = renderPipelineTableHtml(filteredDeals);
    }

    const html =
      '<section class="kpi-strip" aria-label="Pipeline summary">' +
        '<div class="kpi-cell">' +
          '<span class="kpi-label">Open Pipeline</span>' +
          '<span class="kpi-value">' + esc(formatCurrency(openTotal)) + "</span>" +
          '<span class="kpi-sub"><strong>' + openDeals.length + "</strong> active opportunities</span>" +
        "</div>" +
        '<div class="kpi-cell">' +
          '<span class="kpi-label">Weighted Forecast</span>' +
          '<span class="kpi-value">' + esc(formatCurrency(weightedTotal)) + "</span>" +
          '<span class="kpi-sub">Stage probability adjusted</span>' +
        "</div>" +
        '<div class="kpi-cell">' +
          '<span class="kpi-label">Closing in May</span>' +
          '<span class="kpi-value">' + esc(formatCurrency(closingSoonTotal)) + "</span>" +
          '<span class="kpi-sub"><strong>' + closingSoonDeals.length + "</strong> deals due within 18d</span>" +
        "</div>" +
        '<div class="kpi-cell">' +
          '<span class="kpi-label">Closed Won (' + esc(CONFIG.currentQuarterLabel) + ")</span>" +
          '<span class="kpi-value">' + esc(formatCurrency(wonTotal)) + "</span>" +
          '<span class="kpi-sub"><strong>' + wonDeals.length + "</strong> won · Avg " + esc(formatCurrency(wonDeals.length ? wonTotal / wonDeals.length : 0)) + "</span>" +
        "</div>" +
      "</section>" +

      '<div class="controls-bar">' +
        '<div class="controls-left">' +
          '<div class="search-input-wrap">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
            '<input type="search" class="search-input" id="pipelineSearchInput" placeholder="Filter deals, companies, contacts..." value="' + esc(ui.pipelineSearch) + '" />' +
          "</div>" +
          '<div class="chip-group" role="group" aria-label="Deal lenses">' +
            '<button type="button" class="filter-chip ' + (ui.pipelineLens === "all" ? "active" : "") + '" data-lens="all">All <span class="chip-count">' + repScopedDeals.length + "</span></button>" +
            '<button type="button" class="filter-chip ' + (ui.pipelineLens === "high" ? "active" : "") + '" data-lens="high">High Priority</button>' +
            '<button type="button" class="filter-chip ' + (ui.pipelineLens === "closing" ? "active" : "") + '" data-lens="closing">Closing Soon</button>' +
            '<button type="button" class="filter-chip ' + (ui.pipelineLens === "attention" ? "active" : "") + '" data-lens="attention">Needs Attention <span class="chip-count">' + attentionCount + "</span></button>" +
          "</div>" +
        "</div>" +
        '<div class="controls-right">' +
          '<select class="select-control" id="pipelineRepSelect" aria-label="Filter by sales rep">' +
            '<option value="all"' + (ui.repFilter === "all" ? " selected" : "") + ">All Sales Reps (4)</option>" +
            CONFIG.reps.map(function (r) {
              return '<option value="' + esc(r.id) + '"' + (ui.repFilter === r.id ? " selected" : "") + ">" + esc(r.name) + "</option>";
            }).join("") +
          "</select>" +
          '<div class="chip-group" role="group" aria-label="Pipeline layout">' +
            '<button type="button" class="filter-chip ' + (ui.pipelineLayout === "board" ? "active" : "") + '" data-layout="board">Board</button>' +
            '<button type="button" class="filter-chip ' + (ui.pipelineLayout === "table" ? "active" : "") + '" data-layout="table">Forecast Table</button>' +
          "</div>" +
        "</div>" +
      "</div>" +

      boardOrTableHtml;

    const root = document.getElementById("viewRoot");
    root.innerHTML = html;
    bindPipelineEvents(root);
  }

  function renderDealCardHtml(deal) {
    const contact = getContact(deal.contactId);
    const rep = getRep(deal.ownerId);
    const closeDiff = daysFromAnchor(deal.closeDate);
    const idleDays = Math.abs(daysFromAnchor(deal.lastActivityDate));
    const needsAttn = dealNeedsAttention(deal);

    let statusPill = "";
    if (deal.stage === "won") {
      statusPill = '<span class="badge badge-success">Won</span>';
    } else if (needsAttn) {
      statusPill = '<span class="badge badge-warn">' + (idleDays >= 7 ? idleDays + "d idle" : "Follow-up due") + "</span>";
    } else if (deal.priority === "High") {
      statusPill = '<span class="badge badge-brand">High</span>';
    }

    const closeLabel = deal.stage === "won"
      ? "Closed " + formatShortDate(deal.closeDate)
      : "Close " + formatShortDate(deal.closeDate);
    const closingSoonCls = deal.stage !== "won" && closeDiff >= 0 && closeDiff <= 14 ? "closing-soon" : "";

    const extraStakeholders = Array.isArray(deal.stakeholderIds) && deal.stakeholderIds.length > 1
      ? " +" + (deal.stakeholderIds.length - 1)
      : "";

    const stageOptions = CONFIG.stages.map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (s.id === deal.stage ? " selected" : "") + ">" + esc(s.label) + "</option>";
    }).join("");

    return (
      '<article class="deal-card" draggable="true" data-deal-card="' + esc(deal.id) + '">' +
        '<div class="deal-card-top">' +
          '<span class="deal-company">' + esc(deal.company) + "</span>" +
          statusPill +
        "</div>" +
        '<div class="deal-title">' + esc(deal.title) + "</div>" +
        '<div class="deal-metrics-row">' +
          '<span class="deal-value">' + esc(formatCurrency(deal.value)) + "</span>" +
          '<span class="deal-close-date ' + closingSoonCls + '">' + esc(closeLabel) + "</span>" +
        "</div>" +
        (deal.nextStep
          ? '<div class="deal-next-step" title="' + esc(deal.nextStep) + '">' + esc(deal.nextStep) + "</div>"
          : "") +
        '<div class="deal-card-footer">' +
          (contact
            ? '<a href="#contacts/' + encodeURIComponent(contact.id) + '" class="deal-contact-chip" data-stop-card="true" title="Open ' + esc(contact.name) + ' profile">' +
                '<span class="avatar avatar-xs" style="background:' + esc(contact.avatarBg || "#e3f2ed") + ";color:" + esc(contact.avatarColor || "#165b48") + '">' + esc(getInitials(contact.name)) + "</span>" +
                '<span class="truncate">' + esc(contact.name) + esc(extraStakeholders) + "</span>" +
              "</a>"
            : '<span class="deal-company">Unassigned</span>') +
          '<div class="deal-card-right-actions" data-stop-card="true">' +
            '<select class="mini-stage-select" data-quick-stage="' + esc(deal.id) + '" aria-label="Move stage">' +
              stageOptions +
            "</select>" +
            '<span class="avatar avatar-xs" style="background:' + esc(rep.bg) + ";color:" + esc(rep.color) + '" title="Owner: ' + esc(rep.name) + '">' + esc(rep.initials) + "</span>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderPipelineTableHtml(deals) {
    if (!deals.length) {
      return (
        '<div class="table-card"><div class="empty-state">' +
          "<h3>No deals match your current filters</h3>" +
          "<p>Try clearing search filters or add a new opportunity to the pipeline.</p>" +
        "</div></div>"
      );
    }

    const sorted = deals.slice().sort(function (a, b) {
      return String(a.closeDate).localeCompare(String(b.closeDate));
    });

    const rows = sorted.map(function (deal) {
      const contact = getContact(deal.contactId);
      const rep = getRep(deal.ownerId);
      const stage = getStage(deal.stage);
      const weighted = Math.round((Number(deal.value) || 0) * ((Number(deal.probability) || 0) / 100));

      return (
        '<tr class="clickable-row" data-deal-row="' + esc(deal.id) + '">' +
          '<td><span class="contact-cell-name">' + esc(deal.title) + '</span><span class="company-cell-sub">' + esc(deal.company) + "</span></td>" +
          "<td>" +
            (contact
              ? '<a href="#contacts/' + encodeURIComponent(contact.id) + '" class="deal-contact-chip" data-stop-card="true">' +
                  '<span class="avatar avatar-xs" style="background:' + esc(contact.avatarBg) + ";color:" + esc(contact.avatarColor) + '">' + esc(getInitials(contact.name)) + "</span>" +
                  '<span class="truncate">' + esc(contact.name) + "</span>" +
                "</a>"
              : "—") +
          "</td>" +
          '<td><span class="badge" style="background:' + esc(stage.softBg) + ";color:" + esc(stage.accent) + '">' + esc(stage.label) + "</span></td>" +
          '<td class="tabular"><strong>' + esc(formatCurrency(deal.value)) + "</strong></td>" +
          '<td class="tabular">' + esc(formatCurrency(weighted)) + ' <span class="company-cell-sub">(' + deal.probability + "%)</span></td>" +
          '<td class="tabular">' + esc(formatShortDate(deal.closeDate)) + "</td>" +
          '<td><span class="company-cell-sub">' + esc(deal.nextStep || "—") + "</span></td>" +
          '<td><span class="rep-inline"><span class="avatar avatar-xs" style="background:' + esc(rep.bg) + ";color:" + esc(rep.color) + '">' + esc(rep.initials) + "</span>" + esc(rep.shortName) + "</span></td>" +
        "</tr>"
      );
    }).join("");

    return (
      '<div class="table-card"><div class="table-scroll">' +
        '<table class="crm-table">' +
          "<thead><tr>" +
            "<th>Deal & Account</th>" +
            "<th>Primary Contact</th>" +
            "<th>Stage</th>" +
            "<th>Annual Value</th>" +
            "<th>Weighted</th>" +
            "<th>Target Close</th>" +
            "<th>Next Step</th>" +
            "<th>Owner</th>" +
          "</tr></thead>" +
          "<tbody>" + rows + "</tbody>" +
        "</table>" +
      "</div></div>"
    );
  }

  function bindPipelineEvents(root) {
    const searchInput = document.getElementById("pipelineSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        const pos = e.target.selectionStart;
        ui.pipelineSearch = e.target.value;
        renderPipelineView();
        const nextInput = document.getElementById("pipelineSearchInput");
        if (nextInput) {
          nextInput.focus();
          try { nextInput.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }

    const repSelect = document.getElementById("pipelineRepSelect");
    if (repSelect) {
      repSelect.addEventListener("change", function (e) {
        ui.repFilter = e.target.value;
        renderApp();
      });
    }

    root.querySelectorAll("[data-lens]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.pipelineLens = btn.getAttribute("data-lens");
        renderPipelineView();
      });
    });

    root.querySelectorAll("[data-layout]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.pipelineLayout = btn.getAttribute("data-layout");
        renderPipelineView();
      });
    });

    root.querySelectorAll("[data-new-deal-stage]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openNewDealModal({ stage: btn.getAttribute("data-new-deal-stage") });
      });
    });

    root.querySelectorAll("[data-stop-card]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    });

    root.querySelectorAll("[data-quick-stage]").forEach(function (sel) {
      sel.addEventListener("change", function (e) {
        e.stopPropagation();
        moveDealStage(sel.getAttribute("data-quick-stage"), sel.value);
      });
    });

    root.querySelectorAll("[data-deal-card]").forEach(function (card) {
      const dealId = card.getAttribute("data-deal-card");
      card.addEventListener("click", function () {
        openDealDrawer(dealId);
      });
      card.addEventListener("dragstart", function (e) {
        ui.draggingDealId = dealId;
        card.classList.add("dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", dealId);
        }
      });
      card.addEventListener("dragend", function () {
        ui.draggingDealId = null;
        card.classList.remove("dragging");
        root.querySelectorAll(".kanban-col").forEach(function (c) { c.classList.remove("drag-over"); });
      });
    });

    root.querySelectorAll("[data-stage-col]").forEach(function (col) {
      const stageId = col.getAttribute("data-stage-col");
      col.addEventListener("dragover", function (e) {
        e.preventDefault();
        col.classList.add("drag-over");
      });
      col.addEventListener("dragleave", function (e) {
        if (!col.contains(e.relatedTarget)) {
          col.classList.remove("drag-over");
        }
      });
      col.addEventListener("drop", function (e) {
        e.preventDefault();
        col.classList.remove("drag-over");
        const droppedId = ui.draggingDealId || (e.dataTransfer ? e.dataTransfer.getData("text/plain") : "");
        if (droppedId) {
          moveDealStage(droppedId, stageId);
        }
      });
    });

    root.querySelectorAll("[data-deal-row]").forEach(function (row) {
      row.addEventListener("click", function () {
        openDealDrawer(row.getAttribute("data-deal-row"));
      });
    });
  }

  function moveDealStage(dealId, newStageId) {
    const deal = getDeal(dealId);
    if (!deal || deal.stage === newStageId) return;

    const oldStage = getStage(deal.stage);
    const nextStage = getStage(newStageId);
    deal.stage = newStageId;
    deal.probability = nextStage.probability;
    deal.lastActivityDate = CONFIG.anchorDate;

    // Record stage transition on the primary contact's timeline
    state.activities.unshift({
      id: uid("a"),
      contactId: deal.contactId,
      dealId: deal.id,
      type: "stage",
      authorId: deal.ownerId,
      date: CONFIG.anchorDate,
      time: nowTimeLabel(),
      subject: "Deal moved: " + oldStage.label + " → " + nextStage.label + " (" + formatCurrency(deal.value) + ")",
      body: "Updated pipeline stage for " + deal.title + "."
    });

    saveState();
    renderApp();
    showToast("Moved \"" + deal.title + "\" to " + nextStage.label);
  }

  /* ========================================================================
     View 2: Contacts Directory (#contacts)
     ======================================================================== */

  function getFilteredContacts() {
    const q = ui.contactsSearch.trim().toLowerCase();

    const filtered = state.contacts.filter(function (c) {
      if (ui.repFilter !== "all" && c.ownerId !== ui.repFilter) return false;

      if (ui.contactsSegment === "followup" && !contactNeedsAttention(c)) return false;
      if (ui.contactsSegment === "decision" && c.status !== "Decision Maker" && c.status !== "Economic Buyer") return false;
      if (ui.contactsSegment === "pipeline") {
        const hasOpen = getDealsForContact(c.id).some(function (d) { return d.stage !== "won"; });
        if (!hasOpen) return false;
      }
      if (ui.contactsSegment === "customers" && c.status !== "Customer") return false;

      if (q) {
        const hay = [
          c.name,
          c.role,
          c.company,
          c.industry,
          c.email,
          c.location,
          (c.tags || []).join(" ")
        ].join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    filtered.sort(function (a, b) {
      if (ui.contactsSort === "name") return a.name.localeCompare(b.name);
      if (ui.contactsSort === "company") return a.company.localeCompare(b.company);
      if (ui.contactsSort === "value") {
        const valA = getDealsForContact(a.id).reduce(function (s, d) { return s + (d.stage !== "won" ? Number(d.value) || 0 : 0); }, 0);
        const valB = getDealsForContact(b.id).reduce(function (s, d) { return s + (d.stage !== "won" ? Number(d.value) || 0 : 0); }, 0);
        return valB - valA;
      }
      if (ui.contactsSort === "attention") {
        const attnA = contactNeedsAttention(a) ? 1 : 0;
        const attnB = contactNeedsAttention(b) ? 1 : 0;
        if (attnB !== attnA) return attnB - attnA;
      }
      return String(b.lastTouchDate).localeCompare(String(a.lastTouchDate));
    });

    return filtered;
  }

  function renderContactsView() {
    const repContacts = state.contacts.filter(function (c) {
      return ui.repFilter === "all" || c.ownerId === ui.repFilter;
    });
    const followupCount = repContacts.filter(contactNeedsAttention).length;
    const decisionCount = repContacts.filter(function (c) {
      return c.status === "Decision Maker" || c.status === "Economic Buyer";
    }).length;
    const activePipeCount = repContacts.filter(function (c) {
      return getDealsForContact(c.id).some(function (d) { return d.stage !== "won"; });
    }).length;
    const customerCount = repContacts.filter(function (c) { return c.status === "Customer"; }).length;

    const contacts = getFilteredContacts();

    const rowsHtml = contacts.map(function (c) {
      const rep = getRep(c.ownerId);
      const linkedDeals = getDealsForContact(c.id);
      const openDeals = linkedDeals.filter(function (d) { return d.stage !== "won"; });
      const wonDeals = linkedDeals.filter(function (d) { return d.stage === "won"; });

      let pipelineCell = '<span class="company-cell-sub">No active deal</span>';
      if (openDeals.length) {
        const sumOpen = openDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);
        const topStage = getStage(openDeals[0].stage);
        pipelineCell =
          '<span class="company-cell-name tabular">' + esc(formatCurrency(sumOpen)) + "</span>" +
          '<span class="company-cell-sub">' + esc(topStage.label) + (openDeals.length > 1 ? " (+" + (openDeals.length - 1) + ")" : "") + "</span>";
      } else if (wonDeals.length) {
        const sumWon = wonDeals.reduce(function (s, d) { return s + (Number(d.value) || 0); }, 0);
        pipelineCell =
          '<span class="badge badge-success">Won ' + esc(formatCompactCurrency(sumWon)) + "</span>";
      }

      const touchDiff = daysFromAnchor(c.lastTouchDate);
      const isStale = openDeals.length > 0 && touchDiff <= -7;
      const lastTouchHtml =
        '<span class="' + (isStale ? "badge badge-warn" : "company-cell-name") + '">' +
          esc(formatRelativePast(c.lastTouchDate)) +
        "</span>" +
        '<span class="company-cell-sub">via ' + esc(c.lastTouchType || "Note") + "</span>";

      const openTasks = getOpenTasksForContact(c.id);
      let nextStepHtml = '<span class="company-cell-sub">Up to date</span>';
      if (openTasks.length) {
        const nextTask = openTasks[0];
        const due = formatDueBadge(nextTask.dueDate, false);
        nextStepHtml =
          '<span class="badge ' + due.cls + '">' + esc(due.label) + "</span>" +
          '<span class="company-cell-sub" title="' + esc(nextTask.title) + '">' + esc(nextTask.title.slice(0, 34)) + (nextTask.title.length > 34 ? "…" : "") + "</span>";
      }

      return (
        '<tr class="clickable-row" data-contact-row="' + esc(c.id) + '">' +
          "<td>" +
            '<div class="contact-cell">' +
              '<span class="avatar avatar-md" style="background:' + esc(c.avatarBg || "#e3f2ed") + ";color:" + esc(c.avatarColor || "#165b48") + '">' + esc(getInitials(c.name)) + "</span>" +
              "<div>" +
                '<span class="contact-cell-name">' + esc(c.name) + "</span>" +
                '<span class="contact-cell-role">' + esc(c.role) + "</span>" +
              "</div>" +
            "</div>" +
          "</td>" +
          "<td>" +
            '<span class="company-cell-name">' + esc(c.company) + "</span>" +
            '<span class="company-cell-sub">' + esc(c.industry || "B2B") + (c.location ? " · " + esc(c.location) : "") + "</span>" +
          "</td>" +
          '<td><span class="badge ' + statusBadgeClass(c.status) + '">' + esc(c.status) + "</span></td>" +
          "<td>" + pipelineCell + "</td>" +
          "<td>" + lastTouchHtml + "</td>" +
          "<td>" + nextStepHtml + "</td>" +
          '<td><span class="rep-inline"><span class="avatar avatar-xs" style="background:' + esc(rep.bg) + ";color:" + esc(rep.color) + '">' + esc(rep.initials) + "</span>" + esc(rep.shortName) + "</span></td>" +
          '<td><span class="row-open-link">Profile →</span></td>' +
        "</tr>"
      );
    }).join("");

    const tableSection = contacts.length
      ? '<div class="table-card"><div class="table-scroll">' +
          '<table class="crm-table">' +
            "<thead><tr>" +
              "<th>Contact</th>" +
              "<th>Company</th>" +
              "<th>Buying Role</th>" +
              "<th>Deal Pipeline</th>" +
              "<th>Last Touch</th>" +
              "<th>Next Follow-up</th>" +
              "<th>Owner</th>" +
              "<th></th>" +
            "</tr></thead>" +
            "<tbody>" + rowsHtml + "</tbody>" +
          "</table>" +
        "</div></div>"
      : '<div class="table-card"><div class="empty-state">' +
          "<h3>No contacts match these filters</h3>" +
          "<p>Adjust the segment tab or search query, or add a new contact.</p>" +
        "</div></div>";

    const html =
      '<div class="controls-bar">' +
        '<div class="controls-left">' +
          '<div class="chip-group" role="tablist" aria-label="Contact segments">' +
            '<button type="button" class="filter-chip ' + (ui.contactsSegment === "all" ? "active" : "") + '" data-segment="all">All <span class="chip-count">' + repContacts.length + "</span></button>" +
            '<button type="button" class="filter-chip ' + (ui.contactsSegment === "followup" ? "active" : "") + '" data-segment="followup">Needs Follow-up <span class="chip-count">' + followupCount + "</span></button>" +
            '<button type="button" class="filter-chip ' + (ui.contactsSegment === "decision" ? "active" : "") + '" data-segment="decision">Decision Makers <span class="chip-count">' + decisionCount + "</span></button>" +
            '<button type="button" class="filter-chip ' + (ui.contactsSegment === "pipeline" ? "active" : "") + '" data-segment="pipeline">Active Deals <span class="chip-count">' + activePipeCount + "</span></button>" +
            '<button type="button" class="filter-chip ' + (ui.contactsSegment === "customers" ? "active" : "") + '" data-segment="customers">Customers <span class="chip-count">' + customerCount + "</span></button>" +
          "</div>" +
        "</div>" +
        '<div class="controls-right">' +
          '<div class="search-input-wrap">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
            '<input type="search" class="search-input" id="contactsSearchInput" placeholder="Search name, company, role, tag..." value="' + esc(ui.contactsSearch) + '" />' +
          "</div>" +
          '<select class="select-control" id="contactsSortSelect" aria-label="Sort contacts">' +
            '<option value="recent"' + (ui.contactsSort === "recent" ? " selected" : "") + ">Sort: Last Touch</option>" +
            '<option value="attention"' + (ui.contactsSort === "attention" ? " selected" : "") + ">Sort: Needs Follow-up</option>" +
            '<option value="value"' + (ui.contactsSort === "value" ? " selected" : "") + ">Sort: Open Deal Value</option>" +
            '<option value="name"' + (ui.contactsSort === "name" ? " selected" : "") + ">Sort: Name (A–Z)</option>" +
            '<option value="company"' + (ui.contactsSort === "company" ? " selected" : "") + ">Sort: Company (A–Z)</option>" +
          "</select>" +
        "</div>" +
      "</div>" +
      tableSection;

    const root = document.getElementById("viewRoot");
    root.innerHTML = html;

    const searchInput = document.getElementById("contactsSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        const pos = e.target.selectionStart;
        ui.contactsSearch = e.target.value;
        renderContactsView();
        const next = document.getElementById("contactsSearchInput");
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    }

    const sortSel = document.getElementById("contactsSortSelect");
    if (sortSel) {
      sortSel.addEventListener("change", function (e) {
        ui.contactsSort = e.target.value;
        renderContactsView();
      });
    }

    root.querySelectorAll("[data-segment]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.contactsSegment = btn.getAttribute("data-segment");
        renderContactsView();
      });
    });

    root.querySelectorAll("[data-contact-row]").forEach(function (row) {
      row.addEventListener("click", function () {
        navigate("#contacts/" + encodeURIComponent(row.getAttribute("data-contact-row")));
      });
    });
  }

  /* ========================================================================
     View 3: Single Contact Page (#contacts/:id)
     ======================================================================== */

  function renderContactDetailView() {
    const contact = getContact(ui.activeContactId) || state.contacts[0];
    const root = document.getElementById("viewRoot");
    if (!contact) {
      root.innerHTML = '<div class="empty-state"><h3>No contact found</h3></div>';
      return;
    }

    const idx = state.contacts.findIndex(function (c) { return c.id === contact.id; });
    const prevContact = state.contacts[(idx - 1 + state.contacts.length) % state.contacts.length];
    const nextContact = state.contacts[(idx + 1) % state.contacts.length];

    const linkedDeals = getDealsForContact(contact.id);
    const colleagues = state.contacts.filter(function (c) {
      return c.id !== contact.id && c.company.toLowerCase() === contact.company.toLowerCase();
    });

    const contactTasks = state.tasks
      .filter(function (t) { return t.contactId === contact.id; })
      .sort(function (a, b) {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return String(a.dueDate).localeCompare(String(b.dueDate));
      });

    const allActivities = state.activities.filter(function (a) { return a.contactId === contact.id; });
    const filteredActivities = allActivities.filter(function (a) {
      if (ui.timelineFilter === "calls") return a.type === "call" || a.type === "meeting";
      if (ui.timelineFilter === "email") return a.type === "email";
      if (ui.timelineFilter === "note") return a.type === "note";
      if (ui.timelineFilter === "stage") return a.type === "stage";
      return true;
    });

    // Composer presets
    let presetsHtml = "";
    if (ui.composerType === "call") {
      presetsHtml =
        '<div class="composer-presets">' +
          ["Connected · 20 min", "Left voicemail", "Pricing & ROI review", "Discovery call"].map(function (p) {
            return '<button type="button" class="preset-chip" data-preset="' + esc(p) + '">' + esc(p) + "</button>";
          }).join("") +
        "</div>";
    } else if (ui.composerType === "email") {
      presetsHtml =
        '<div class="composer-presets">' +
          ["Sent proposal & pricing", "Security / SOC2 packet", "Contract redlines follow-up"].map(function (p) {
            return '<button type="button" class="preset-chip" data-preset="' + esc(p) + '">' + esc(p) + "</button>";
          }).join("") +
        "</div>";
    }

    const subjectPlaceholders = {
      note: "Headline (e.g. Buying committee budget notes)",
      call: "Call outcome & duration (e.g. Connected · 18 min — Next steps)",
      email: "Email subject line",
      meeting: "Meeting title & attendees"
    };

    const html =
      // Top context bar with contact switcher
      '<div class="contact-context-bar">' +
        '<a href="#contacts" class="back-link">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>' +
          "<span>All Contacts</span>" +
        "</a>" +
        '<div class="contact-switcher">' +
          '<button type="button" class="icon-btn" id="prevContactBtn" title="Previous: ' + esc(prevContact.name) + '">' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>' +
          "</button>" +
          '<select id="contactJumpSelect" aria-label="Switch active contact">' +
            state.contacts.map(function (c) {
              return '<option value="' + esc(c.id) + '"' + (c.id === contact.id ? " selected" : "") + ">" + esc(c.name) + " — " + esc(c.company) + "</option>";
            }).join("") +
          "</select>" +
          '<button type="button" class="icon-btn" id="nextContactBtn" title="Next: ' + esc(nextContact.name) + '">' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>' +
          "</button>" +
        "</div>" +
      "</div>" +

      // Hero Header Card
      '<section class="contact-hero">' +
        '<div class="contact-hero-left">' +
          '<div class="avatar avatar-lg" style="background:' + esc(contact.avatarBg || "#e3f2ed") + ";color:" + esc(contact.avatarColor || "#165b48") + '">' +
            esc(getInitials(contact.name)) +
          "</div>" +
          "<div>" +
            '<div class="contact-hero-title-row">' +
              '<h1 class="contact-hero-name">' + esc(contact.name) + "</h1>" +
              '<span class="badge ' + statusBadgeClass(contact.status) + '">' + esc(contact.status) + "</span>" +
              (contactNeedsAttention(contact) ? '<span class="badge badge-danger">Needs Follow-up</span>' : "") +
            "</div>" +
            '<p class="contact-hero-role">' + esc(contact.role) + " at <strong>" + esc(contact.company) + "</strong></p>" +
            '<div class="contact-quick-meta">' +
              '<button type="button" class="meta-pill-btn" data-copy-val="' + esc(contact.email) + '" data-copy-label="email" title="Click to copy email">' +
                '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/></svg>' +
                "<span>" + esc(contact.email) + "</span>" +
              "</button>" +
              (contact.phone
                ? '<button type="button" class="meta-pill-btn" data-copy-val="' + esc(contact.phone) + '" data-copy-label="phone" title="Click to copy phone">' +
                    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
                    "<span>" + esc(contact.phone) + "</span>" +
                  "</button>"
                : "") +
              (contact.location
                ? '<span class="meta-pill-static">' +
                    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>' +
                    "<span>" + esc(contact.location) + "</span>" +
                  "</span>"
                : "") +
              '<span class="meta-pill-static">Last touch: ' + esc(formatRelativePast(contact.lastTouchDate)) + " (" + esc(contact.lastTouchType || "Note") + ")</span>" +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="contact-hero-actions">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="heroLogActivityBtn">Log Activity</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="heroEditContactBtn">Edit Contact</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="heroNewDealBtn">+ New Deal</button>' +
        "</div>" +
      "</section>" +

      // 3-Column Workspace Grid
      '<div class="contact-grid">' +

        // LEFT RAIL: Sales Context, Contact Properties, Account & Buying Committee
        '<div class="rail-stack contact-rail-left">' +
          '<section class="panel-card panel-card-parchment">' +
            '<div class="panel-header">' +
              '<h2 class="panel-title">' +
                '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1 1 1 0 0 1 1 1z"/></svg>' +
                "Pinned Sales Context" +
              "</h2>" +
              '<button type="button" class="text-link-btn" id="toggleSummaryEditBtn">' + (ui.editingSummary ? "Cancel" : "Edit") + "</button>" +
            "</div>" +
            (ui.editingSummary
              ? '<div>' +
                  '<textarea class="summary-edit-area" id="summaryEditTextarea" rows="5">' + esc(contact.pinnedSummary || "") + "</textarea>" +
                  '<button type="button" class="btn btn-primary btn-xs" id="saveSummaryBtn">Save Summary</button>' +
                "</div>"
              : '<p class="pinned-summary-text">' + esc(contact.pinnedSummary || "No pinned sales notes yet. Click Edit to capture key buying pain, timeline, and decision criteria.") + "</p>") +
          "</section>" +

          '<section class="panel-card">' +
            '<div class="panel-header"><h2 class="panel-title">Contact Details</h2></div>' +
            '<div class="prop-list">' +
              '<div class="prop-row"><span class="prop-label">Assigned Rep</span>' +
                '<select class="inline-owner-select" id="detailOwnerSelect" aria-label="Assigned sales rep">' +
                  CONFIG.reps.map(function (r) {
                    return '<option value="' + esc(r.id) + '"' + (r.id === contact.ownerId ? " selected" : "") + ">" + esc(r.name) + "</option>";
                  }).join("") +
                "</select>" +
              "</div>" +
              '<div class="prop-row"><span class="prop-label">Lead Source</span><span class="prop-val">' + esc(contact.source || "Direct") + "</span></div>" +
              '<div class="prop-row"><span class="prop-label">Timezone</span><span class="prop-val">' + esc(contact.timezone || "Local") + "</span></div>" +
              (contact.linkedin
                ? '<div class="prop-row"><span class="prop-label">LinkedIn</span><span class="prop-val">' + esc(contact.linkedin) + "</span></div>"
                : "") +
            "</div>" +
            '<div class="tags-wrap">' +
              (contact.tags || []).map(function (tag) {
                return (
                  '<span class="tag-chip">' +
                    esc(tag) +
                    '<button type="button" class="tag-remove-btn" data-remove-tag="' + esc(tag) + '" aria-label="Remove tag">&times;</button>' +
                  "</span>"
                );
              }).join("") +
              (ui.addingTag
                ? '<form class="add-tag-form" id="inlineTagForm">' +
                    '<input type="text" class="add-tag-input" id="inlineTagInput" placeholder="Tag name..." maxlength="24" />' +
                    '<button type="submit" class="btn btn-primary btn-xs">Add</button>' +
                  "</form>"
                : '<button type="button" class="preset-chip" id="showAddTagBtn">+ Tag</button>') +
            "</div>" +
          "</section>" +

          '<section class="panel-card">' +
            '<div class="panel-header">' +
              '<h2 class="panel-title">Account & Buying Team</h2>' +
              '<button type="button" class="text-link-btn" id="addColleagueBtn">+ Add stakeholder</button>' +
            "</div>" +
            '<div class="prop-list">' +
              '<div class="prop-row"><span class="prop-label">Account</span><span class="prop-val">' + esc(contact.company) + "</span></div>" +
              '<div class="prop-row"><span class="prop-label">Industry</span><span class="prop-val">' + esc(contact.industry || "—") + "</span></div>" +
              '<div class="prop-row"><span class="prop-label">Headcount</span><span class="prop-val">' + esc(contact.companySize || "—") + "</span></div>" +
              '<div class="prop-row"><span class="prop-label">Current Stack</span><span class="prop-val">' + esc(contact.currentStack || "—") + "</span></div>" +
            "</div>" +
            '<div class="colleague-list">' +
              (colleagues.length
                ? colleagues.map(function (col) {
                    return (
                      '<a href="#contacts/' + encodeURIComponent(col.id) + '" class="colleague-card">' +
                        '<span class="avatar avatar-xs" style="background:' + esc(col.avatarBg || "#e6eef8") + ";color:" + esc(col.avatarColor || "#2b4c7e") + '">' + esc(getInitials(col.name)) + "</span>" +
                        '<span class="colleague-info">' +
                          '<span class="colleague-name">' + esc(col.name) + "</span>" +
                          '<span class="colleague-role">' + esc(col.role) + " · " + esc(col.status) + "</span>" +
                        "</span>" +
                        '<span class="row-open-link">→</span>' +
                      "</a>"
                    );
                  }).join("")
                : '<span class="company-cell-sub">Only mapped contact at ' + esc(contact.company) + ".</span>") +
            "</div>" +
          "</section>" +
        "</div>" +

        // CENTER MAIN: Activity Composer + Chronological Feed
        '<div class="contact-main">' +
          '<section class="composer-card" id="activityComposerCard">' +
            '<div class="composer-tabs" role="tablist">' +
              [
                { id: "note", label: "Log Note" },
                { id: "call", label: "Log Call" },
                { id: "email", label: "Log Email" },
                { id: "meeting", label: "Meeting Summary" }
              ].map(function (t) {
                return '<button type="button" class="composer-tab ' + (ui.composerType === t.id ? "active" : "") + '" data-composer-tab="' + t.id + '">' + t.label + "</button>";
              }).join("") +
            "</div>" +
            '<form class="composer-body" id="activityComposerForm">' +
              presetsHtml +
              '<input type="text" class="composer-subject" id="composerSubject" placeholder="' + esc(subjectPlaceholders[ui.composerType]) + '" required />' +
              '<textarea class="composer-textarea" id="composerBody" placeholder="Capture key takeaways, objections, pricing feedback, or next commitments..." required></textarea>' +
              '<div class="composer-footer">' +
                '<div class="composer-context-selects">' +
                  '<select class="composer-mini-select" id="composerAuthorSelect" aria-label="Logged by rep">' +
                    CONFIG.reps.map(function (r) {
                      return '<option value="' + esc(r.id) + '"' + (r.id === contact.ownerId ? " selected" : "") + ">As " + esc(r.name) + "</option>";
                    }).join("") +
                  "</select>" +
                  (linkedDeals.length
                    ? '<select class="composer-mini-select" id="composerDealSelect" aria-label="Linked deal">' +
                        linkedDeals.map(function (d) {
                          return '<option value="' + esc(d.id) + '">Deal: ' + esc(d.title) + "</option>";
                        }).join("") +
                        '<option value="">No specific deal</option>' +
                      "</select>"
                    : "") +
                "</div>" +
                '<button type="submit" class="btn btn-primary btn-sm">Post to Timeline</button>' +
              "</div>" +
            "</form>" +
          "</section>" +

          '<div class="timeline-header">' +
            '<h2 class="timeline-title">Activity Timeline (' + allActivities.length + ")</h2>" +
            '<div class="chip-group">' +
              [
                { id: "all", label: "All" },
                { id: "calls", label: "Calls & Mtgs" },
                { id: "email", label: "Emails" },
                { id: "note", label: "Notes" },
                { id: "stage", label: "Deal Moves" }
              ].map(function (f) {
                return '<button type="button" class="filter-chip ' + (ui.timelineFilter === f.id ? "active" : "") + '" data-tl-filter="' + f.id + '">' + f.label + "</button>";
              }).join("") +
            "</div>" +
          "</div>" +

          (filteredActivities.length
            ? '<div class="timeline-list">' + filteredActivities.map(renderTimelineItemHtml).join("") + "</div>"
            : '<div class="panel-card"><p class="company-cell-sub">No activity entries in this filter yet. Log a note, call, or email above.</p></div>') +
        "</div>" +

        // RIGHT RAIL: Associated Deals & Next-Step Tasks
        '<div class="rail-stack contact-rail-right">' +
          '<section class="panel-card">' +
            '<div class="panel-header">' +
              '<h2 class="panel-title">Deals (' + linkedDeals.length + ")</h2>" +
              '<button type="button" class="text-link-btn" id="railNewDealBtn">+ New deal</button>' +
            "</div>" +
            (linkedDeals.length
              ? '<div class="linked-deals-stack">' + linkedDeals.map(renderLinkedDealCardHtml).join("") + "</div>"
              : '<p class="company-cell-sub">No deals linked to ' + esc(contact.name) + " yet.</p>") +
          "</section>" +

          '<section class="panel-card">' +
            '<div class="panel-header">' +
              '<h2 class="panel-title">Follow-up Tasks (' + contactTasks.filter(function (t) { return !t.completed; }).length + " open)</h2>" +
            "</div>" +
            '<div class="task-list">' +
              (contactTasks.length
                ? contactTasks.map(function (task) {
                    const badge = formatDueBadge(task.dueDate, task.completed);
                    return (
                      '<div class="task-item ' + (task.completed ? "completed" : "") + '">' +
                        '<input type="checkbox" data-toggle-task="' + esc(task.id) + '"' + (task.completed ? " checked" : "") + ' aria-label="Mark task complete" />' +
                        '<div class="task-content">' +
                          '<span class="task-title">' + esc(task.title) + "</span>" +
                          '<div class="task-meta">' +
                            '<span class="badge ' + badge.cls + '">' + esc(badge.label) + "</span>" +
                            (task.type ? "<span>" + esc(task.type) + "</span>" : "") +
                          "</div>" +
                        "</div>" +
                        '<button type="button" class="task-delete-btn" data-delete-task="' + esc(task.id) + '" title="Delete task">&times;</button>' +
                      "</div>"
                    );
                  }).join("")
                : '<span class="company-cell-sub">No tasks scheduled for this contact.</span>') +
            "</div>" +
            '<form class="quick-task-form" id="quickTaskForm">' +
              '<input type="text" id="quickTaskTitle" placeholder="Add follow-up step for ' + esc(contact.name.split(" ")[0]) + '..." required />' +
              '<div class="quick-task-row">' +
                '<input type="date" id="quickTaskDue" value="2025-05-19" required />' +
                '<button type="submit" class="btn btn-secondary btn-xs">Add Task</button>' +
              "</div>" +
            "</form>" +
          "</section>" +
        "</div>" +

      "</div>";

    root.innerHTML = html;
    bindContactDetailEvents(root, contact, prevContact, nextContact);
  }

  function renderTimelineItemHtml(item) {
    const author = getRep(item.authorId);
    const deal = item.dealId ? getDeal(item.dealId) : null;

    let iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/></svg>';
    if (item.type === "call") {
      iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
    } else if (item.type === "email") {
      iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/></svg>';
    } else if (item.type === "meeting") {
      iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
    } else if (item.type === "stage") {
      iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/></svg>';
    }

    return (
      '<article class="timeline-item">' +
        '<span class="timeline-icon type-' + esc(item.type) + '">' + iconSvg + "</span>" +
        '<div class="timeline-card">' +
          '<div class="timeline-meta">' +
            '<span><span class="timeline-author">' + esc(author.name) + "</span> · " + esc(formatRelativePast(item.date)) + (item.time ? " at " + esc(item.time) : "") + "</span>" +
            (deal ? '<button type="button" class="text-link-btn" data-inspect-deal="' + esc(deal.id) + '">' + esc(deal.title) + "</button>" : "") +
          "</div>" +
          (item.subject ? '<div class="timeline-subject">' + esc(item.subject) + "</div>" : "") +
          '<p class="timeline-body">' + esc(item.body) + "</p>" +
        "</div>" +
      "</article>"
    );
  }

  function renderLinkedDealCardHtml(deal) {
    const stageIdx = CONFIG.stages.findIndex(function (s) { return s.id === deal.stage; });
    const stepperHtml = CONFIG.stages.map(function (s, idx) {
      return '<span class="stage-step-bar ' + (idx <= stageIdx ? "filled" : "") + '" title="' + esc(s.label) + '"></span>';
    }).join("");

    return (
      '<div class="linked-deal-card">' +
        '<div class="linked-deal-top">' +
          '<span class="linked-deal-title" data-inspect-deal="' + esc(deal.id) + '">' + esc(deal.title) + "</span>" +
          '<span class="linked-deal-val">' + esc(formatCurrency(deal.value)) + "</span>" +
        "</div>" +
        '<div class="stage-stepper">' + stepperHtml + "</div>" +
        '<div class="linked-deal-controls">' +
          '<select class="mini-stage-select" style="max-width:135px" data-contact-deal-stage="' + esc(deal.id) + '" aria-label="Change deal stage">' +
            CONFIG.stages.map(function (s) {
              return '<option value="' + esc(s.id) + '"' + (s.id === deal.stage ? " selected" : "") + ">" + esc(s.label) + "</option>";
            }).join("") +
          "</select>" +
          "<span>Close " + esc(formatShortDate(deal.closeDate)) + " · " + deal.probability + "%</span>" +
        "</div>" +
      "</div>"
    );
  }

  function bindContactDetailEvents(root, contact, prevContact, nextContact) {
    document.getElementById("prevContactBtn").addEventListener("click", function () {
      navigate("#contacts/" + encodeURIComponent(prevContact.id));
    });
    document.getElementById("nextContactBtn").addEventListener("click", function () {
      navigate("#contacts/" + encodeURIComponent(nextContact.id));
    });
    document.getElementById("contactJumpSelect").addEventListener("change", function (e) {
      navigate("#contacts/" + encodeURIComponent(e.target.value));
    });

    root.querySelectorAll("[data-copy-val]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        copyToClipboard(btn.getAttribute("data-copy-val"), btn.getAttribute("data-copy-label"));
      });
    });

    document.getElementById("heroLogActivityBtn").addEventListener("click", function () {
      const sub = document.getElementById("composerSubject");
      if (sub) {
        sub.scrollIntoView({ behavior: "smooth", block: "center" });
        sub.focus();
      }
    });

    document.getElementById("heroEditContactBtn").addEventListener("click", function () {
      openContactModal(contact);
    });

    const openDealForThisContact = function () {
      openNewDealModal({ contactId: contact.id });
    };
    document.getElementById("heroNewDealBtn").addEventListener("click", openDealForThisContact);
    document.getElementById("railNewDealBtn").addEventListener("click", openDealForThisContact);

    document.getElementById("addColleagueBtn").addEventListener("click", function () {
      openContactModal(null, {
        company: contact.company,
        industry: contact.industry,
        companySize: contact.companySize,
        currentStack: contact.currentStack,
        location: contact.location,
        ownerId: contact.ownerId
      });
    });

    // Pinned summary edit
    document.getElementById("toggleSummaryEditBtn").addEventListener("click", function () {
      ui.editingSummary = !ui.editingSummary;
      renderContactDetailView();
      if (ui.editingSummary) {
        const ta = document.getElementById("summaryEditTextarea");
        if (ta) ta.focus();
      }
    });

    const saveSumBtn = document.getElementById("saveSummaryBtn");
    if (saveSumBtn) {
      saveSumBtn.addEventListener("click", function () {
        const ta = document.getElementById("summaryEditTextarea");
        contact.pinnedSummary = ta ? ta.value.trim() : "";
        ui.editingSummary = false;
        saveState();
        renderContactDetailView();
        showToast("Updated pinned sales context");
      });
    }

    // Owner change
    document.getElementById("detailOwnerSelect").addEventListener("change", function (e) {
      contact.ownerId = e.target.value;
      saveState();
      renderApp();
      showToast("Reassigned contact to " + getRep(contact.ownerId).name);
    });

    // Tags add/remove
    root.querySelectorAll("[data-remove-tag]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const t = btn.getAttribute("data-remove-tag");
        contact.tags = (contact.tags || []).filter(function (x) { return x !== t; });
        saveState();
        renderContactDetailView();
      });
    });

    const showAddTagBtn = document.getElementById("showAddTagBtn");
    if (showAddTagBtn) {
      showAddTagBtn.addEventListener("click", function () {
        ui.addingTag = true;
        renderContactDetailView();
        const inp = document.getElementById("inlineTagInput");
        if (inp) inp.focus();
      });
    }

    const inlineTagForm = document.getElementById("inlineTagForm");
    if (inlineTagForm) {
      inlineTagForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const val = document.getElementById("inlineTagInput").value.trim();
        if (val) {
          contact.tags = contact.tags || [];
          if (contact.tags.indexOf(val) === -1) contact.tags.push(val);
          saveState();
        }
        ui.addingTag = false;
        renderContactDetailView();
      });
    }

    // Composer tabs, presets & submit
    root.querySelectorAll("[data-composer-tab]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        ui.composerType = tab.getAttribute("data-composer-tab");
        renderContactDetailView();
      });
    });

    root.querySelectorAll("[data-preset]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        const sub = document.getElementById("composerSubject");
        if (sub) {
          sub.value = chip.getAttribute("data-preset");
          document.getElementById("composerBody").focus();
        }
      });
    });

    document.getElementById("activityComposerForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const subject = document.getElementById("composerSubject").value.trim();
      const body = document.getElementById("composerBody").value.trim();
      const authorId = document.getElementById("composerAuthorSelect").value;
      const dealSel = document.getElementById("composerDealSelect");
      const dealId = dealSel ? dealSel.value : "";

      if (!subject || !body) return;

      const typeLabelMap = { note: "Note", call: "Call", email: "Email", meeting: "Meeting" };
      state.activities.unshift({
        id: uid("a"),
        contactId: contact.id,
        dealId: dealId || undefined,
        type: ui.composerType,
        authorId: authorId,
        date: CONFIG.anchorDate,
        time: nowTimeLabel(),
        subject: subject,
        body: body
      });

      contact.lastTouchDate = CONFIG.anchorDate;
      contact.lastTouchType = typeLabelMap[ui.composerType] || "Note";

      if (dealId) {
        const d = getDeal(dealId);
        if (d) d.lastActivityDate = CONFIG.anchorDate;
      }

      saveState();
      renderApp();
      showToast("Logged " + (typeLabelMap[ui.composerType] || "activity") + " on " + contact.name);
    });

    // Timeline filter
    root.querySelectorAll("[data-tl-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        ui.timelineFilter = btn.getAttribute("data-tl-filter");
        renderContactDetailView();
      });
    });

    // Linked deals inspect & stage change
    root.querySelectorAll("[data-inspect-deal]").forEach(function (el) {
      el.addEventListener("click", function () {
        openDealDrawer(el.getAttribute("data-inspect-deal"));
      });
    });

    root.querySelectorAll("[data-contact-deal-stage]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        moveDealStage(sel.getAttribute("data-contact-deal-stage"), sel.value);
      });
    });

    // Tasks toggle, delete & quick add
    root.querySelectorAll("[data-toggle-task]").forEach(function (chk) {
      chk.addEventListener("change", function () {
        const task = state.tasks.find(function (t) { return t.id === chk.getAttribute("data-toggle-task"); });
        if (task) {
          task.completed = chk.checked;
          saveState();
          renderApp();
          showToast(task.completed ? "Completed follow-up task" : "Reopened follow-up task");
        }
      });
    });

    root.querySelectorAll("[data-delete-task]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const tid = btn.getAttribute("data-delete-task");
        state.tasks = state.tasks.filter(function (t) { return t.id !== tid; });
        saveState();
        renderApp();
      });
    });

    document.getElementById("quickTaskForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const title = document.getElementById("quickTaskTitle").value.trim();
      const due = document.getElementById("quickTaskDue").value || CONFIG.anchorDate;
      if (!title) return;

      state.tasks.push({
        id: uid("t"),
        contactId: contact.id,
        title: title,
        dueDate: due,
        completed: false,
        ownerId: contact.ownerId,
        type: "Follow-up"
      });
      saveState();
      renderApp();
      showToast("Added follow-up task");
    });
  }

  /* ========================================================================
     Deal Slide-Over Inspector Drawer
     ======================================================================== */

  function openDealDrawer(dealId) {
    const deal = getDeal(dealId);
    if (!deal) return;
    ui.inspectingDealId = deal.id;

    const primaryContact = getContact(deal.contactId);
    const overlay = document.getElementById("dealDrawerOverlay");
    const content = document.getElementById("dealDrawerContent");

    content.innerHTML =
      '<div class="drawer-header">' +
        "<div>" +
          '<span class="company-cell-sub">' + esc(deal.company) + "</span>" +
          '<h2 id="dealDrawerTitle" style="margin:2px 0 0;font-size:18px;font-family:var(--font-display)">' + esc(deal.title) + "</h2>" +
        "</div>" +
        '<button type="button" class="icon-btn" id="closeDealDrawerBtn" aria-label="Close inspector">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
        "</button>" +
      "</div>" +
      '<form id="dealInspectorForm" class="drawer-body">' +
        (primaryContact
          ? '<div class="panel-card" style="padding:11px 12px;background:var(--bg-canvas)">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
                '<div class="contact-cell">' +
                  '<span class="avatar avatar-md" style="background:' + esc(primaryContact.avatarBg) + ";color:" + esc(primaryContact.avatarColor) + '">' + esc(getInitials(primaryContact.name)) + "</span>" +
                  "<div>" +
                    '<span class="contact-cell-name">' + esc(primaryContact.name) + "</span>" +
                    '<span class="contact-cell-role">' + esc(primaryContact.role) + "</span>" +
                  "</div>" +
                "</div>" +
                '<a href="#contacts/' + encodeURIComponent(primaryContact.id) + '" class="btn btn-secondary btn-xs" id="drawerJumpContactBtn">Open Contact →</a>' +
              "</div>" +
            "</div>"
          : "") +
        '<div class="form-field">' +
          '<label for="diTitle">Deal title</label>' +
          '<input type="text" id="diTitle" value="' + esc(deal.title) + '" required />' +
        "</div>" +
        '<div class="form-grid-2">' +
          '<div class="form-field">' +
            '<label for="diStage">Stage</label>' +
            '<select id="diStage">' +
              CONFIG.stages.map(function (s) {
                return '<option value="' + esc(s.id) + '"' + (s.id === deal.stage ? " selected" : "") + ">" + esc(s.label) + " (" + s.probability + "%)</option>";
              }).join("") +
            "</select>" +
          "</div>" +
          '<div class="form-field">' +
            '<label for="diValue">Annual value (USD)</label>' +
            '<input type="number" id="diValue" min="0" step="500" value="' + esc(deal.value) + '" required />' +
          "</div>" +
        "</div>" +
        '<div class="form-grid-3">' +
          '<div class="form-field">' +
            '<label for="diProb">Win prob (%)</label>' +
            '<input type="number" id="diProb" min="0" max="100" value="' + esc(deal.probability) + '" required />' +
          "</div>" +
          '<div class="form-field">' +
            '<label for="diClose">Expected close</label>' +
            '<input type="date" id="diClose" value="' + esc(deal.closeDate) + '" required />' +
          "</div>" +
          '<div class="form-field">' +
            '<label for="diPriority">Priority</label>' +
            '<select id="diPriority">' +
              ["High", "Medium", "Standard"].map(function (p) {
                return '<option value="' + p + '"' + (deal.priority === p ? " selected" : "") + ">" + p + "</option>";
              }).join("") +
            "</select>" +
          "</div>" +
        "</div>" +
        '<div class="form-field">' +
          '<label for="diOwner">Owner</label>' +
          '<select id="diOwner">' +
            CONFIG.reps.map(function (r) {
              return '<option value="' + esc(r.id) + '"' + (r.id === deal.ownerId ? " selected" : "") + ">" + esc(r.name) + "</option>";
            }).join("") +
          "</select>" +
        "</div>" +
        '<div class="form-field">' +
          '<label for="diNextStep">Immediate next step</label>' +
          '<input type="text" id="diNextStep" value="' + esc(deal.nextStep || "") + '" />' +
        "</div>" +
        '<div class="form-field">' +
          '<label for="diNotes">Deal notes & commercial context</label>' +
          '<textarea id="diNotes" rows="4">' + esc(deal.notes || "") + "</textarea>" +
        "</div>" +
        '<div class="drawer-footer" style="margin:auto -20px -18px">' +
          '<button type="button" class="btn btn-danger-ghost btn-sm" id="diDeleteBtn">Delete Deal</button>' +
          '<div style="display:flex;gap:8px">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="diCancelBtn">Cancel</button>' +
            '<button type="submit" class="btn btn-primary btn-sm">Save Changes</button>' +
          "</div>" +
        "</div>" +
      "</form>";

    overlay.hidden = false;

    document.getElementById("diStage").addEventListener("change", function (e) {
      const st = getStage(e.target.value);
      document.getElementById("diProb").value = st.probability;
    });

    const closeDrawer = function () {
      overlay.hidden = true;
      ui.inspectingDealId = null;
    };
    document.getElementById("closeDealDrawerBtn").addEventListener("click", closeDrawer);
    document.getElementById("diCancelBtn").addEventListener("click", closeDrawer);

    const jumpBtn = document.getElementById("drawerJumpContactBtn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", function () {
        closeDrawer();
      });
    }

    document.getElementById("diDeleteBtn").addEventListener("click", function () {
      state.deals = state.deals.filter(function (d) { return d.id !== deal.id; });
      saveState();
      closeDrawer();
      renderApp();
      showToast("Removed deal \"" + deal.title + "\"");
    });

    document.getElementById("dealInspectorForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const prevStage = deal.stage;
      const newStage = document.getElementById("diStage").value;

      deal.title = document.getElementById("diTitle").value.trim() || deal.title;
      deal.value = Number(document.getElementById("diValue").value) || 0;
      deal.probability = Math.min(100, Math.max(0, Number(document.getElementById("diProb").value) || 0));
      deal.closeDate = document.getElementById("diClose").value || deal.closeDate;
      deal.priority = document.getElementById("diPriority").value;
      deal.ownerId = document.getElementById("diOwner").value;
      deal.nextStep = document.getElementById("diNextStep").value.trim();
      deal.notes = document.getElementById("diNotes").value.trim();
      deal.lastActivityDate = CONFIG.anchorDate;

      if (prevStage !== newStage) {
        const oldS = getStage(prevStage);
        const newS = getStage(newStage);
        deal.stage = newStage;
        state.activities.unshift({
          id: uid("a"),
          contactId: deal.contactId,
          dealId: deal.id,
          type: "stage",
          authorId: deal.ownerId,
          date: CONFIG.anchorDate,
          time: nowTimeLabel(),
          subject: "Deal moved: " + oldS.label + " → " + newS.label + " (" + formatCurrency(deal.value) + ")",
          body: deal.nextStep ? "Next step: " + deal.nextStep : "Updated in Deal Inspector."
        });
      }

      saveState();
      closeDrawer();
      renderApp();
      showToast("Saved changes to \"" + deal.title + "\"");
    });
  }

  /* ========================================================================
     Contact Modal & New Deal Modal
     ======================================================================== */

  function openContactModal(existingContact, defaults) {
    const overlay = document.getElementById("contactModalOverlay");
    document.getElementById("contactModalHeading").textContent = existingContact ? "Edit Contact" : "New Contact";
    document.getElementById("cfSubmitBtn").textContent = existingContact ? "Save Changes" : "Create Contact";

    const ownerSelect = document.getElementById("cfOwner");
    ownerSelect.innerHTML = CONFIG.reps.map(function (r) {
      return '<option value="' + esc(r.id) + '">' + esc(r.name) + "</option>";
    }).join("");

    const d = existingContact || defaults || {};
    document.getElementById("cfId").value = existingContact ? existingContact.id : "";
    document.getElementById("cfName").value = d.name || "";
    document.getElementById("cfRole").value = d.role || "";
    document.getElementById("cfCompany").value = d.company || "";
    document.getElementById("cfIndustry").value = d.industry || "";
    document.getElementById("cfEmail").value = d.email || "";
    document.getElementById("cfPhone").value = d.phone || "";
    document.getElementById("cfStatus").value = d.status || "Decision Maker";
    ownerSelect.value = d.ownerId || (ui.repFilter !== "all" ? ui.repFilter : CONFIG.reps[0].id);
    document.getElementById("cfLocation").value = d.location || "";
    document.getElementById("cfCompanySize").value = d.companySize || "";
    document.getElementById("cfStack").value = d.currentStack || "";
    document.getElementById("cfSummary").value = d.pinnedSummary || "";

    overlay.hidden = false;
    document.getElementById("cfName").focus();
  }

  function openNewDealModal(opts) {
    const options = opts || {};
    const overlay = document.getElementById("dealModalOverlay");

    const contactSel = document.getElementById("dfContact");
    contactSel.innerHTML = state.contacts.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + " (" + esc(c.company) + ")</option>";
    }).join("");

    const stageSel = document.getElementById("dfStage");
    stageSel.innerHTML = CONFIG.stages.map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.label) + " (" + s.probability + "%)</option>";
    }).join("");

    const ownerSel = document.getElementById("dfOwner");
    ownerSel.innerHTML = CONFIG.reps.map(function (r) {
      return '<option value="' + esc(r.id) + '">' + esc(r.name) + "</option>";
    }).join("");

    const preContactId = options.contactId || (ui.route === "contact-detail" ? ui.activeContactId : (state.contacts[0] ? state.contacts[0].id : ""));
    if (preContactId) contactSel.value = preContactId;

    const chosen = getContact(contactSel.value);
    document.getElementById("dfTitle").value = "";
    document.getElementById("dfCompany").value = chosen ? chosen.company : "";
    document.getElementById("dfValue").value = "";
    stageSel.value = options.stage || "qualified";
    document.getElementById("dfCloseDate").value = "2025-06-20";
    ownerSel.value = chosen ? chosen.ownerId : (ui.repFilter !== "all" ? ui.repFilter : CONFIG.reps[0].id);
    document.getElementById("dfPriority").value = "Medium";
    document.getElementById("dfNextStep").value = "";
    document.getElementById("dfNotes").value = "";

    overlay.hidden = false;
    document.getElementById("dfTitle").focus();
  }

  /* ========================================================================
     Command Palette (⌘K / /)
     ======================================================================== */

  function openCmdPalette() {
    const overlay = document.getElementById("cmdModalOverlay");
    const input = document.getElementById("cmdSearchInput");
    overlay.hidden = false;
    input.value = "";
    ui.cmdSelectedIndex = 0;
    renderCmdResults("");
    input.focus();
  }

  function closeCmdPalette() {
    document.getElementById("cmdModalOverlay").hidden = true;
  }

  function renderCmdResults(query) {
    const q = query.trim().toLowerCase();
    const matchedContacts = state.contacts.filter(function (c) {
      if (!q) return true;
      return (c.name + " " + c.company + " " + c.role + " " + c.email).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 6);

    const matchedDeals = state.deals.filter(function (d) {
      if (!q) return true;
      return (d.title + " " + d.company).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 5);

    ui.cmdItems = [];
    matchedContacts.forEach(function (c) {
      ui.cmdItems.push({ kind: "contact", id: c.id, title: c.name, sub: c.role + " · " + c.company, badge: c.status });
    });
    matchedDeals.forEach(function (d) {
      ui.cmdItems.push({ kind: "deal", id: d.id, title: d.title, sub: d.company, badge: formatCurrency(d.value) });
    });

    if (ui.cmdSelectedIndex >= ui.cmdItems.length) ui.cmdSelectedIndex = 0;

    const container = document.getElementById("cmdResults");
    if (!ui.cmdItems.length) {
      container.innerHTML = '<div class="empty-state" style="padding:22px"><p>No matching contacts or deals.</p></div>';
      return;
    }

    let idxCounter = 0;
    let html = "";
    if (matchedContacts.length) {
      html += '<div class="cmd-group-title">Contacts</div>';
      matchedContacts.forEach(function (c) {
        const myIdx = idxCounter++;
        html +=
          '<button type="button" class="cmd-item ' + (myIdx === ui.cmdSelectedIndex ? "selected" : "") + '" data-cmd-idx="' + myIdx + '">' +
            '<span class="cmd-item-left">' +
              '<span class="avatar avatar-xs" style="background:' + esc(c.avatarBg) + ";color:" + esc(c.avatarColor) + '">' + esc(getInitials(c.name)) + "</span>" +
              '<span><span class="cmd-item-title">' + esc(c.name) + '</span> <span class="cmd-item-sub">· ' + esc(c.company) + "</span></span>" +
            "</span>" +
            '<span class="badge badge-neutral">' + esc(c.status) + "</span>" +
          "</button>";
      });
    }
    if (matchedDeals.length) {
      html += '<div class="cmd-group-title">Deals</div>';
      matchedDeals.forEach(function (d) {
        const myIdx = idxCounter++;
        const st = getStage(d.stage);
        html +=
          '<button type="button" class="cmd-item ' + (myIdx === ui.cmdSelectedIndex ? "selected" : "") + '" data-cmd-idx="' + myIdx + '">' +
            '<span class="cmd-item-left">' +
              '<span class="stage-dot" style="background:' + esc(st.accent) + ';margin:0 6px"></span>' +
              '<span><span class="cmd-item-title">' + esc(d.title) + '</span> <span class="cmd-item-sub">· ' + esc(formatCurrency(d.value)) + "</span></span>" +
            "</span>" +
            '<span class="badge badge-neutral">' + esc(st.label) + "</span>" +
          "</button>";
      });
    }

    container.innerHTML = html;
    container.querySelectorAll("[data-cmd-idx]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activateCmdItem(Number(btn.getAttribute("data-cmd-idx")));
      });
    });
  }

  function activateCmdItem(index) {
    const item = ui.cmdItems[index];
    if (!item) return;
    closeCmdPalette();
    if (item.kind === "contact") {
      navigate("#contacts/" + encodeURIComponent(item.id));
    } else if (item.kind === "deal") {
      navigate("#pipeline");
      openDealDrawer(item.id);
    }
  }

  /* ========================================================================
     Master Render & Global Event Wiring
     ======================================================================== */

  function renderApp() {
    renderSidebarAndTopbar();
    if (ui.route === "contacts") {
      renderContactsView();
    } else if (ui.route === "contact-detail") {
      renderContactDetailView();
    } else {
      renderPipelineView();
    }
  }

  function bindGlobalEvents() {
    window.addEventListener("hashchange", function () {
      parseHash();
      renderApp();
    });

    // Mobile sidebar open/close
    document.getElementById("openSidebarBtn").addEventListener("click", function () {
      document.getElementById("sidebar").classList.add("open");
      document.getElementById("sidebarBackdrop").classList.add("open");
    });
    document.getElementById("closeSidebarBtn").addEventListener("click", closeMobileSidebar);
    document.getElementById("sidebarBackdrop").addEventListener("click", closeMobileSidebar);

    // Sidebar rep filter delegation
    document.getElementById("sidebarRepList").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-rep-toggle]");
      if (!btn) return;
      const repId = btn.getAttribute("data-rep-toggle");
      ui.repFilter = ui.repFilter === repId ? "all" : repId;
      renderApp();
    });

    document.getElementById("clearRepFilterBtn").addEventListener("click", function () {
      ui.repFilter = "all";
      renderApp();
    });

    document.getElementById("topbarRepPill").addEventListener("click", function (e) {
      if (e.target.id === "topbarClearRepBtn") {
        ui.repFilter = "all";
        renderApp();
      }
    });

    // Reset demo data
    document.getElementById("resetDemoBtn").addEventListener("click", function () {
      state = cloneSeed();
      saveState();
      ui.repFilter = "all";
      ui.pipelineSearch = "";
      ui.contactsSearch = "";
      renderApp();
      showToast("Restored initial Vanguard Supply demo dataset");
    });

    // Topbar New Contact / New Deal
    document.getElementById("topbarNewContactBtn").addEventListener("click", function () {
      openContactModal(null);
    });
    document.getElementById("topbarNewDealBtn").addEventListener("click", function () {
      openNewDealModal();
    });

    // Close modal buttons & backdrop click
    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.getElementById(btn.getAttribute("data-close-modal")).hidden = true;
      });
    });

    ["contactModalOverlay", "dealModalOverlay", "cmdModalOverlay", "dealDrawerOverlay"].forEach(function (id) {
      const ov = document.getElementById(id);
      ov.addEventListener("click", function (e) {
        if (e.target === ov) ov.hidden = true;
      });
    });

    // Contact form submit
    document.getElementById("contactForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const existingId = document.getElementById("cfId").value;
      const palette = AVATAR_PALETTE[state.contacts.length % AVATAR_PALETTE.length];

      const payload = {
        name: document.getElementById("cfName").value.trim(),
        role: document.getElementById("cfRole").value.trim(),
        company: document.getElementById("cfCompany").value.trim(),
        industry: document.getElementById("cfIndustry").value.trim() || "B2B Operations",
        email: document.getElementById("cfEmail").value.trim(),
        phone: document.getElementById("cfPhone").value.trim(),
        status: document.getElementById("cfStatus").value,
        ownerId: document.getElementById("cfOwner").value,
        location: document.getElementById("cfLocation").value.trim(),
        companySize: document.getElementById("cfCompanySize").value.trim(),
        currentStack: document.getElementById("cfStack").value.trim(),
        pinnedSummary: document.getElementById("cfSummary").value.trim()
      };

      if (existingId) {
        const c = getContact(existingId);
        if (c) Object.assign(c, payload);
        saveState();
        document.getElementById("contactModalOverlay").hidden = true;
        renderApp();
        showToast("Updated " + payload.name);
      } else {
        const newContact = Object.assign({
          id: uid("c"),
          source: "Manual Entry",
          timezone: "Local",
          lastTouchDate: CONFIG.anchorDate,
          lastTouchType: "Note",
          tags: ["New Contact"],
          avatarColor: palette.color,
          avatarBg: palette.bg
        }, payload);

        state.contacts.unshift(newContact);
        state.activities.unshift({
          id: uid("a"),
          contactId: newContact.id,
          type: "note",
          authorId: newContact.ownerId,
          date: CONFIG.anchorDate,
          time: nowTimeLabel(),
          subject: "Contact created in Canopy CRM",
          body: newContact.pinnedSummary || ("Added " + newContact.name + " (" + newContact.role + " at " + newContact.company + ").")
        });
        saveState();
        document.getElementById("contactModalOverlay").hidden = true;
        navigate("#contacts/" + encodeURIComponent(newContact.id));
        showToast("Created contact " + newContact.name);
      }
    });

    // Deal modal contact -> company auto-sync
    document.getElementById("dfContact").addEventListener("change", function (e) {
      const c = getContact(e.target.value);
      if (c) {
        document.getElementById("dfCompany").value = c.company;
        document.getElementById("dfOwner").value = c.ownerId;
      }
    });

    // Deal form submit
    document.getElementById("dealForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const stageObj = getStage(document.getElementById("dfStage").value);
      const contactId = document.getElementById("dfContact").value;
      const newDeal = {
        id: uid("d"),
        title: document.getElementById("dfTitle").value.trim(),
        company: document.getElementById("dfCompany").value.trim(),
        contactId: contactId,
        stakeholderIds: [contactId],
        stage: stageObj.id,
        value: Number(document.getElementById("dfValue").value) || 0,
        probability: stageObj.probability,
        closeDate: document.getElementById("dfCloseDate").value || "2025-06-20",
        ownerId: document.getElementById("dfOwner").value,
        priority: document.getElementById("dfPriority").value,
        nextStep: document.getElementById("dfNextStep").value.trim(),
        lastActivityDate: CONFIG.anchorDate,
        notes: document.getElementById("dfNotes").value.trim()
      };

      state.deals.unshift(newDeal);
      state.activities.unshift({
        id: uid("a"),
        contactId: contactId,
        dealId: newDeal.id,
        type: "stage",
        authorId: newDeal.ownerId,
        date: CONFIG.anchorDate,
        time: nowTimeLabel(),
        subject: "New deal created: " + newDeal.title + " (" + formatCurrency(newDeal.value) + ")",
        body: "Opened in " + stageObj.label + "." + (newDeal.nextStep ? " Next step: " + newDeal.nextStep : "")
      });

      saveState();
      document.getElementById("dealModalOverlay").hidden = true;
      renderApp();
      showToast("Added \"" + newDeal.title + "\" to pipeline");
    });

    // Command search trigger & keyboard shortcuts
    document.getElementById("cmdTrigger").addEventListener("click", openCmdPalette);

    const cmdInput = document.getElementById("cmdSearchInput");
    cmdInput.addEventListener("input", function (e) {
      ui.cmdSelectedIndex = 0;
      renderCmdResults(e.target.value);
    });
    cmdInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (ui.cmdItems.length) {
          ui.cmdSelectedIndex = (ui.cmdSelectedIndex + 1) % ui.cmdItems.length;
          renderCmdResults(cmdInput.value);
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (ui.cmdItems.length) {
          ui.cmdSelectedIndex = (ui.cmdSelectedIndex - 1 + ui.cmdItems.length) % ui.cmdItems.length;
          renderCmdResults(cmdInput.value);
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        activateCmdItem(ui.cmdSelectedIndex);
      }
    });

    document.addEventListener("keydown", function (e) {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
      const isTyping = tag === "input" || tag === "textarea" || tag === "select" || (e.target && e.target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openCmdPalette();
        return;
      }
      if (!isTyping && e.key === "/") {
        e.preventDefault();
        openCmdPalette();
        return;
      }
      if (e.key === "Escape") {
        document.getElementById("cmdModalOverlay").hidden = true;
        document.getElementById("contactModalOverlay").hidden = true;
        document.getElementById("dealModalOverlay").hidden = true;
        document.getElementById("dealDrawerOverlay").hidden = true;
      }
    });
  }

  // Initialize application
  parseHash();
  bindGlobalEvents();
  renderApp();
})();

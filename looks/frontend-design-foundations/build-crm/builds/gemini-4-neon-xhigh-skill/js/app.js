/* ==========================================================================
   Kestrel CRM — Application Controller
   Views: Contacts Ledger (#contacts), Deals Pipeline (#deals), Contact Dossier (#contact/:id)
   Zero build step; runs directly from index.html over file:// or http://
   ========================================================================== */

(function () {
  "use strict";

  const Data = window.KestrelData;
  const Icons = window.KestrelIcons;

  const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
  const SHORTCUT_LABEL = IS_MAC ? "\u2318\u21B5" : "Ctrl+\u21B5";
  const THEME_STORAGE_KEY = "kestrel_crm_theme_v1";

  let state = Data.loadState();

  const ui = {
    view: "contacts",
    contactId: state.selectedContactId || "c-nadia",
    search: "",
    ownerFilter: "all",
    statusFilter: "all",
    sortBy: "followup",
    dealsOwnerFilter: "all",
    stalledOnly: false,
    composerType: "note",
    timelineFilter: "all",
    openMenuId: null,
    draggingDealId: null,
    mobileNavOpen: false,
    theme: "light",
    modal: null,
    lastFocus: null,
    toastTimer: null,
    undoPayload: null
  };

  /* ─────────────────────────────
     Utilities & Formatting
     ───────────────────────────── */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(amount) {
    if (typeof amount !== "number" || !Number.isFinite(amount)) return "\u2014";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(amount);
  }

  function daysFromToday(dateISO) {
    if (!dateISO) return null;
    const parts = dateISO.split("-").map(Number);
    if (parts.length !== 3) return null;
    const target = new Date(parts[0], parts[1] - 1, parts[2]);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target - today) / 86400000);
  }

  function formatShortDate(dateISO) {
    if (!dateISO) return "\u2014";
    const parts = dateISO.split("-").map(Number);
    if (parts.length !== 3) return dateISO;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function formatFollowUp(dateISO, done) {
    if (!dateISO) {
      return { label: "No follow-up set", tone: "neutral", urgency: "none", shape: "ring" };
    }
    if (done) {
      return { label: "Completed", tone: "success", urgency: "done", shape: "square" };
    }
    const diff = daysFromToday(dateISO);
    if (diff < 0) {
      const abs = Math.abs(diff);
      return {
        label: abs === 1 ? "1 day overdue" : abs + " days overdue",
        tone: "danger",
        urgency: "overdue",
        shape: "triangle"
      };
    }
    if (diff === 0) {
      return { label: "Due today", tone: "warning", urgency: "today", shape: "diamond" };
    }
    if (diff === 1) {
      return { label: "Tomorrow", tone: "selected", urgency: "soon", shape: "circle" };
    }
    return {
      label: formatShortDate(dateISO),
      tone: "neutral",
      urgency: "future",
      shape: "circle"
    };
  }

  function formatTimestamp(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 2) return "Just now";
    if (diffMins < 60) return diffMins + "m ago";
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffDays === 0) {
      return "Today \u00B7 " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    if (diffDays === 1) {
      return "Yesterday \u00B7 " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function isDealStalled(deal) {
    if (deal.stage === "won") return false;
    const closeDiff = daysFromToday(deal.closeDate);
    return deal.daysInStage >= 10 || (closeDiff !== null && closeDiff < 0);
  }

  function getDealRisk(deal) {
    if (deal.stage === "won") return null;
    const closeDiff = daysFromToday(deal.closeDate);
    if (closeDiff !== null && closeDiff < 0) {
      return { label: "Close date overdue", tone: "danger", icon: "alert" };
    }
    if (deal.daysInStage >= 10) {
      return { label: "Stalled " + deal.daysInStage + "d", tone: "warning", icon: "clock" };
    }
    return null;
  }

  function getContact(contactId) {
    return state.contacts.find(function (c) {
      return c.id === contactId;
    });
  }

  function getContactDeals(contactId) {
    return state.deals.filter(function (d) {
      return d.contactId === contactId;
    });
  }

  function getContactOpenValue(contactId) {
    return state.deals
      .filter(function (d) {
        return d.contactId === contactId && d.stage !== "won";
      })
      .reduce(function (sum, d) {
        return sum + d.amount;
      }, 0);
  }

  function getOverdueContacts() {
    return state.contacts.filter(function (c) {
      if (!c.nextFollowUp || c.nextFollowUpDone) return false;
      const diff = daysFromToday(c.nextFollowUp);
      return diff !== null && diff < 0;
    });
  }

  function persist() {
    state.selectedContactId = ui.contactId;
    Data.saveState(state);
  }

  /* ─────────────────────────────
     Hash Router
     ───────────────────────────── */
  function parseHash() {
    const raw = (window.location.hash || "").replace(/^#\/?/, "");
    if (raw === "deals") {
      ui.view = "deals";
      return;
    }
    if (raw.indexOf("contact/") === 0) {
      const id = decodeURIComponent(raw.slice("contact/".length));
      if (getContact(id)) {
        ui.view = "contact";
        ui.contactId = id;
        return;
      }
    }
    if (raw === "contact") {
      if (!getContact(ui.contactId) && state.contacts.length > 0) {
        ui.contactId = state.contacts[0].id;
      }
      ui.view = "contact";
      return;
    }
    ui.view = "contacts";
  }

  function navigate(hash) {
    ui.openMenuId = null;
    closeMobileNav();
    if (window.location.hash === hash) {
      parseHash();
      renderAll();
      return;
    }
    window.location.hash = hash;
  }

  /* ─────────────────────────────
     Theme Switching (Zero-flash transition pause)
     ───────────────────────────── */
  function initTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        ui.theme = saved;
      }
    } catch (_err) {
      /* Default light */
    }
    applyTheme(ui.theme, false);
  }

  function applyTheme(nextTheme, animateGuard) {
    const root = document.documentElement;
    if (animateGuard) {
      root.classList.add("crm-theme-switching");
    }
    if (nextTheme === "dark") {
      root.classList.add("crm-theme--dark");
    } else {
      root.classList.remove("crm-theme--dark");
    }
    ui.theme = nextTheme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (_err) {
      /* Ignore storage failure */
    }
    if (animateGuard) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          root.classList.remove("crm-theme-switching");
        });
      });
    }
  }

  function toggleTheme() {
    applyTheme(ui.theme === "dark" ? "light" : "dark", true);
    renderNav();
  }

  /* ─────────────────────────────
     Toasts (Non-focus-stealing live status with optional Undo)
     ───────────────────────────── */
  function showToast(message, options) {
    const opts = options || {};
    const host = document.getElementById("crm-toast-host");
    if (!host) return;

    if (ui.toastTimer) {
      window.clearTimeout(ui.toastTimer);
      ui.toastTimer = null;
    }

    ui.undoPayload = opts.onUndo || null;

    const tone = opts.tone || "success";
    const iconName = tone === "danger" ? "alert" : tone === "warning" ? "clock" : "check";
    const iconClass =
      tone === "danger"
        ? "ui-toast__icon ui-toast__icon--danger"
        : tone === "warning"
          ? "ui-toast__icon ui-toast__icon--warning"
          : "ui-toast__icon";

    const undoHtml = opts.onUndo
      ? '<button type="button" class="ui-button ui-button--ghost ui-button--compact" data-action="toast-undo">Undo</button>'
      : "";

    host.innerHTML =
      '<div class="ui-toast__item" role="status" aria-hidden="false">' +
      '<div class="ui-surface ui-surface--elevation-4">' +
      '<div class="ui-toast__body">' +
      '<span class="' + iconClass + '">' + Icons.icon(iconName, 16) + "</span>" +
      "<span>" + esc(message) + "</span>" +
      undoHtml +
      "</div>" +
      "</div>" +
      "</div>";

    const item = host.querySelector(".ui-toast__item");
    window.requestAnimationFrame(function () {
      if (item) item.classList.add("is-visible");
    });

    const duration = opts.onUndo ? 6000 : Math.max(2800, message.length * 55);
    ui.toastTimer = window.setTimeout(function () {
      if (item) {
        item.classList.remove("is-visible");
        item.setAttribute("aria-hidden", "true");
      }
      ui.undoPayload = null;
    }, duration);
  }

  /* ─────────────────────────────
     Mobile Drawer Controls
     ───────────────────────────── */
  function openMobileNav() {
    ui.mobileNavOpen = true;
    syncMobileNavDom();
    const closeBtn = document.querySelector('[data-action="close-mobile-nav"]');
    if (closeBtn) closeBtn.focus();
  }

  function closeMobileNav(restoreFocus) {
    if (!ui.mobileNavOpen) return;
    ui.mobileNavOpen = false;
    syncMobileNavDom();
    if (restoreFocus) {
      const trigger = document.getElementById("crm-mobile-menu-btn");
      if (trigger) trigger.focus();
    }
  }

  function syncMobileNavDom() {
    const rail = document.getElementById("crm-rail");
    const scrim = document.getElementById("crm-drawer-scrim");
    const trigger = document.getElementById("crm-mobile-menu-btn");
    const isMobileViewport =
      window.matchMedia && window.matchMedia("(max-width: 56rem)").matches;
    if (rail) {
      rail.classList.toggle("is-open", ui.mobileNavOpen);
      if (isMobileViewport) {
        rail.setAttribute("aria-hidden", ui.mobileNavOpen ? "false" : "true");
      } else {
        rail.removeAttribute("aria-hidden");
      }
    }
    if (scrim) {
      scrim.classList.toggle("is-open", ui.mobileNavOpen);
      scrim.setAttribute("aria-hidden", ui.mobileNavOpen ? "false" : "true");
    }
    if (trigger) {
      trigger.setAttribute("aria-expanded", ui.mobileNavOpen ? "true" : "false");
    }
  }

  /* ─────────────────────────────
     Render: Workspace Rail Navigation
     ───────────────────────────── */
  function renderNav() {
    const rail = document.getElementById("crm-rail");
    if (!rail) return;

    const openDealsCount = state.deals.filter(function (d) {
      return d.stage !== "won";
    }).length;
    const overdueList = getOverdueContacts();
    const activeContact = getContact(ui.contactId) || state.contacts[0];

    const pinnedIds = [activeContact ? activeContact.id : "c-nadia", "c-mateo", "c-caleb"]
      .filter(function (id, idx, arr) {
        return id && arr.indexOf(id) === idx && getContact(id);
      })
      .slice(0, 3);

    const overdueHtml =
      overdueList.length > 0
        ? '<button type="button" class="crm-nav__alert" data-action="filter-overdue">' +
          '<span class="crm-nav__alert-main">' +
          Icons.icon("alert", 15) +
          "<span>" +
          overdueList.length +
          (overdueList.length === 1 ? " overdue follow-up" : " overdue follow-ups") +
          "</span>" +
          "</span>" +
          Icons.icon("chevronRight", 14) +
          "</button>"
        : "";

    const pinnedHtml = pinnedIds
      .map(function (id) {
        const c = getContact(id);
        const isCurrent = ui.view === "contact" && ui.contactId === c.id;
        return (
          '<li>' +
          '<a href="#contact/' + encodeURIComponent(c.id) + '" class="crm-nav__contact-link' +
          (isCurrent ? " is-active" : "") +
          '"' +
          (isCurrent ? ' aria-current="page"' : "") +
          ">" +
          '<span class="ui-avatar ui-avatar--sm ui-avatar--tone-' + esc(c.tone) + '" aria-hidden="true">' +
          esc(c.initials) +
          "</span>" +
          '<span class="crm-nav__contact-meta">' +
          '<span class="crm-nav__contact-name">' + esc(c.name) + "</span>" +
          '<span class="crm-nav__contact-company">' + esc(c.company) + "</span>" +
          "</span>" +
          "</a>" +
          "</li>"
        );
      })
      .join("");

    const themeLabel = ui.theme === "dark" ? "Light theme" : "Dark theme";
    const themeIcon = ui.theme === "dark" ? "sun" : "moon";

    rail.innerHTML =
      '<nav class="crm-nav" aria-label="Workspace navigation">' +
      '<div class="crm-nav__brand">' +
      '<a href="#contacts" class="crm-nav__brand-link">' +
      '<span class="crm-nav__mark" aria-hidden="true">' + Icons.icon("brand", 16) + "</span>" +
      '<span class="crm-nav__brand-copy">' +
      '<span class="crm-nav__brand-name">Kestrel</span>' +
      '<span class="crm-nav__brand-team">Northbeam Sales Desk</span>' +
      "</span>" +
      "</a>" +
      '<div class="crm-nav__close">' +
      '<button type="button" class="ui-icon-button" data-action="close-mobile-nav" aria-label="Close navigation menu">' +
      Icons.icon("close", 18) +
      "</button>" +
      "</div>" +
      "</div>" +

      overdueHtml +

      '<div class="crm-nav__section">' +
      '<p class="crm-nav__label">Workspace</p>' +
      '<ul class="crm-nav__list">' +
      "<li>" +
      '<a href="#contacts" class="crm-nav__link' + (ui.view === "contacts" ? " is-active" : "") + '"' +
      (ui.view === "contacts" ? ' aria-current="page"' : "") +
      ">" +
      '<span class="crm-nav__link-main">' +
      Icons.icon("contacts", 16) +
      '<span class="crm-nav__link-text">Contacts</span>' +
      "</span>" +
      '<span class="crm-nav__count">' + state.contacts.length + "</span>" +
      "</a>" +
      "</li>" +
      "<li>" +
      '<a href="#deals" class="crm-nav__link' + (ui.view === "deals" ? " is-active" : "") + '"' +
      (ui.view === "deals" ? ' aria-current="page"' : "") +
      ">" +
      '<span class="crm-nav__link-main">' +
      Icons.icon("pipeline", 16) +
      '<span class="crm-nav__link-text">Deals pipeline</span>' +
      "</span>" +
      '<span class="crm-nav__count">' + openDealsCount + "</span>" +
      "</a>" +
      "</li>" +
      (activeContact
        ? "<li>" +
          '<a href="#contact/' + encodeURIComponent(activeContact.id) + '" class="crm-nav__link' +
          (ui.view === "contact" ? " is-active" : "") +
          '"' +
          (ui.view === "contact" ? ' aria-current="page"' : "") +
          ">" +
          '<span class="crm-nav__link-main">' +
          Icons.icon("dossier", 16) +
          '<span class="crm-nav__link-text">Contact page</span>' +
          "</span>" +
          "</a>" +
          "</li>"
        : "") +
      "</ul>" +
      "</div>" +

      '<div class="crm-nav__section">' +
      '<p class="crm-nav__label">Active dossiers</p>' +
      '<ul class="crm-nav__list">' +
      pinnedHtml +
      "</ul>" +
      "</div>" +

      '<div class="crm-nav__footer">' +
      '<div class="crm-nav__user">' +
      '<div class="crm-nav__user-info">' +
      '<span class="ui-avatar ui-avatar--sm ui-avatar--tone-a" aria-hidden="true">ML</span>' +
      '<div class="crm-nav__contact-meta">' +
      '<span class="crm-nav__user-name">Maren Lindholm</span>' +
      '<span class="crm-nav__user-role">Sales Lead \u00B7 4 reps</span>' +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="crm-nav__tools">' +
      '<button type="button" class="ui-button ui-button--ghost ui-button--compact" data-action="toggle-theme" aria-pressed="' +
      (ui.theme === "dark" ? "true" : "false") +
      '">' +
      Icons.icon(themeIcon, 14) +
      "<span>" + themeLabel + "</span>" +
      "</button>" +
      '<button type="button" class="ui-icon-button" data-action="reset-demo" aria-label="Reset demo data" title="Reset demo data">' +
      Icons.icon("rotate", 15) +
      "</button>" +
      "</div>" +
      "</div>" +
      "</nav>";
  }

  /* ─────────────────────────────
     Render: Contacts Ledger View
     ───────────────────────────── */
  function getFilteredContacts() {
    const q = ui.search.trim().toLowerCase();
    const list = state.contacts.filter(function (c) {
      if (ui.ownerFilter !== "all" && c.ownerId !== ui.ownerFilter) return false;
      if (ui.statusFilter === "overdue") {
        if (!c.nextFollowUp || c.nextFollowUpDone) return false;
        const diff = daysFromToday(c.nextFollowUp);
        if (diff === null || diff >= 0) return false;
      } else if (ui.statusFilter !== "all" && c.status !== ui.statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().indexOf(q) !== -1 ||
        c.company.toLowerCase().indexOf(q) !== -1 ||
        c.email.toLowerCase().indexOf(q) !== -1 ||
        c.role.toLowerCase().indexOf(q) !== -1 ||
        c.city.toLowerCase().indexOf(q) !== -1
      );
    });

    list.sort(function (a, b) {
      if (ui.sortBy === "value") {
        return getContactOpenValue(b.id) - getContactOpenValue(a.id);
      }
      if (ui.sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (ui.sortBy === "recent") {
        return (b.lastContacted || "").localeCompare(a.lastContacted || "");
      }
      /* Default: next follow-up urgency (overdue first, missing last) */
      const da = a.nextFollowUp && !a.nextFollowUpDone ? daysFromToday(a.nextFollowUp) : 9999;
      const db = b.nextFollowUp && !b.nextFollowUpDone ? daysFromToday(b.nextFollowUp) : 9999;
      if (da !== db) return da - db;
      return getContactOpenValue(b.id) - getContactOpenValue(a.id);
    });

    return list;
  }

  function renderContactsResultsHtml(filtered) {
    if (filtered.length === 0) {
      const hasSearch = ui.search.trim().length > 0;
      return (
        '<div class="ui-empty">' +
        '<h2 class="ui-empty__title">' +
        (hasSearch
          ? 'No contacts match \u201C' + esc(ui.search.trim()) + '\u201D'
          : "No contacts match these filters") +
        "</h2>" +
        '<p class="ui-empty__text">Clear your current filters to view the full team ledger, or add a new contact to Northbeam\u2019s roster.</p>' +
        '<div class="layout-cluster">' +
        '<button type="button" class="ui-button ui-button--secondary" data-action="clear-contact-filters">Reset filters</button>' +
        '<button type="button" class="ui-button ui-button--primary" data-action="open-add-contact">' +
        Icons.icon("plus", 15) +
        "<span>Add contact</span>" +
        "</button>" +
        "</div>" +
        "</div>"
      );
    }

    const rowsHtml = filtered
      .map(function (c) {
        const rep = Data.getRep(c.ownerId);
        const statusMeta = Data.CONTACT_STATUSES[c.status] || Data.CONTACT_STATUSES.warm;
        const openDeals = state.deals.filter(function (d) {
          return d.contactId === c.id && d.stage !== "won";
        });
        const openVal = openDeals.reduce(function (sum, d) {
          return sum + d.amount;
        }, 0);
        const follow = formatFollowUp(c.nextFollowUp, c.nextFollowUpDone);
        const followClass =
          follow.urgency === "overdue"
            ? "ui-status ui-status--framed-danger"
            : follow.urgency === "today"
              ? "ui-status ui-status--framed-warning"
              : "ui-status ui-status--" + follow.tone;

        return (
          '<tr class="crm-ledger__row">' +
          '<td class="crm-ledger__cell crm-ledger__cell--contact">' +
          '<a href="#contact/' + encodeURIComponent(c.id) + '" class="crm-ledger__person-link">' +
          '<span class="ui-avatar ui-avatar--tone-' + esc(c.tone) + '" aria-hidden="true">' +
          esc(c.initials) +
          "</span>" +
          '<span class="crm-ledger__person-copy">' +
          '<span class="crm-ledger__person-name">' + esc(c.name) + "</span>" +
          '<span class="crm-ledger__sub">' + esc(c.role) + "</span>" +
          "</span>" +
          "</a>" +
          "</td>" +

          '<td class="crm-ledger__cell">' +
          '<span class="crm-ledger__mobile-label">Company</span>' +
          '<div class="crm-ledger__company">' +
          '<span class="crm-ledger__company-name">' + esc(c.company) + "</span>" +
          '<span class="crm-ledger__sub">' + esc(c.city || "Location not set") + "</span>" +
          "</div>" +
          "</td>" +

          '<td class="crm-ledger__cell">' +
          '<span class="crm-ledger__mobile-label">Status</span>' +
          '<span class="ui-status ui-status--' + statusMeta.tone + '">' +
          Icons.statusMark(statusMeta.shape) +
          "<span>" + esc(statusMeta.label) + "</span>" +
          "</span>" +
          "</td>" +

          '<td class="crm-ledger__cell crm-ledger__cell--numeric">' +
          '<span class="crm-ledger__mobile-label">Open pipeline</span>' +
          (openDeals.length > 0
            ? '<div class="crm-ledger__amount">' + formatMoney(openVal) + "</div>" +
              '<div class="crm-ledger__sub">' +
              openDeals.length +
              (openDeals.length === 1 ? " open deal" : " open deals") +
              "</div>"
            : '<span class="crm-ledger__amount crm-ledger__amount--empty">\u2014</span>') +
          "</td>" +

          '<td class="crm-ledger__cell">' +
          '<span class="crm-ledger__mobile-label">Owner</span>' +
          '<span class="crm-ledger__owner">' +
          '<span class="ui-avatar ui-avatar--sm ui-avatar--tone-' + esc(rep.tone) + '" aria-hidden="true">' +
          esc(rep.initials) +
          "</span>" +
          '<span class="crm-ledger__owner-name">' + esc(rep.name.split(" ")[0]) + "</span>" +
          "</span>" +
          "</td>" +

          '<td class="crm-ledger__cell">' +
          '<span class="crm-ledger__mobile-label">Next follow-up</span>' +
          '<span class="' + followClass + '">' +
          (follow.urgency === "overdue"
            ? Icons.icon("alert", 13)
            : follow.urgency === "today"
              ? Icons.icon("clock", 13)
              : Icons.statusMark(follow.shape)) +
          "<span>" + esc(follow.label) + "</span>" +
          "</span>" +
          "</td>" +
          "</tr>"
        );
      })
      .join("");

    return (
      '<div class="crm-ledger">' +
      '<table class="crm-ledger__table">' +
      '<thead class="crm-ledger__head">' +
      "<tr>" +
      '<th scope="col" class="crm-ledger__head-cell crm-ledger__head-cell--col-contact">Contact</th>' +
      '<th scope="col" class="crm-ledger__head-cell crm-ledger__head-cell--col-company">Company</th>' +
      '<th scope="col" class="crm-ledger__head-cell crm-ledger__head-cell--col-status">Status</th>' +
      '<th scope="col" class="crm-ledger__head-cell crm-ledger__head-cell--numeric crm-ledger__head-cell--col-value">Open value</th>' +
      '<th scope="col" class="crm-ledger__head-cell crm-ledger__head-cell--col-owner">Owner</th>' +
      '<th scope="col" class="crm-ledger__head-cell crm-ledger__head-cell--col-followup">Next follow-up</th>' +
      "</tr>" +
      "</thead>" +
      '<tbody class="crm-ledger__body">' +
      rowsHtml +
      "</tbody>" +
      "</table>" +
      "</div>"
    );
  }

  function renderContactsView(animateView) {
    const filtered = getFilteredContacts();
    const overdueCount = getOverdueContacts().length;
    const totalPipeline = state.deals
      .filter(function (d) {
        return d.stage !== "won";
      })
      .reduce(function (sum, d) {
        return sum + d.amount;
      }, 0);

    const ownerOptions =
      '<option value="all"' + (ui.ownerFilter === "all" ? " selected" : "") + ">All reps</option>" +
      Data.REPS.map(function (rep) {
        return (
          '<option value="' + esc(rep.id) + '"' +
          (ui.ownerFilter === rep.id ? " selected" : "") +
          ">" + esc(rep.name) + "</option>"
        );
      }).join("");

    const statusOptions = [
      { value: "all", label: "All statuses" },
      { value: "overdue", label: "Overdue follow-up" },
      { value: "followup", label: "Needs follow-up" },
      { value: "prospect", label: "Active prospect" },
      { value: "customer", label: "Customer" },
      { value: "warm", label: "Warm lead" },
      { value: "cold", label: "Cold" }
    ]
      .map(function (opt) {
        return (
          '<option value="' + opt.value + '"' +
          (ui.statusFilter === opt.value ? " selected" : "") +
          ">" + opt.label + "</option>"
        );
      })
      .join("");

    const sortOptions = [
      { value: "followup", label: "Sort: Next follow-up" },
      { value: "value", label: "Sort: Open value" },
      { value: "recent", label: "Sort: Last contacted" },
      { value: "name", label: "Sort: Name A\u2013Z" }
    ]
      .map(function (opt) {
        return (
          '<option value="' + opt.value + '"' +
          (ui.sortBy === opt.value ? " selected" : "") +
          ">" + opt.label + "</option>"
        );
      })
      .join("");

    const clearSearchHtml = ui.search
      ? '<span class="ui-input-group__suffix" id="crm-search-clear-wrap">' +
        '<button type="button" class="ui-icon-button" data-action="clear-search" aria-label="Clear search">' +
        Icons.icon("close", 14) +
        "</button>" +
        "</span>"
      : '<span class="ui-input-group__suffix" id="crm-search-clear-wrap"></span>';

    const exportDisabled = filtered.length === 0;
    const exportClasses = exportDisabled
      ? "ui-button ui-button--secondary is-disabled"
      : "ui-button ui-button--secondary";

    return (
      '<section class="' + (animateView ? "crm-view crm-view--entering" : "crm-view") + '" aria-labelledby="contacts-heading">' +
      '<header class="crm-header">' +
      '<div class="crm-header__intro">' +
      '<h1 id="contacts-heading" class="crm-header__title">Contacts</h1>' +
      '<div class="crm-header__meta">' +
      '<span id="crm-contacts-count" class="crm-header__stat">' + filtered.length + " of " + state.contacts.length + " contacts</span>" +
      '<span class="crm-header__dot" aria-hidden="true">\u00B7</span>' +
      '<span class="crm-header__stat">' + formatMoney(totalPipeline) + " active pipeline</span>" +
      (overdueCount > 0
        ? '<span class="crm-header__dot" aria-hidden="true">\u00B7</span>' +
          '<span class="ui-status ui-status--danger">' +
          Icons.icon("alert", 13) +
          "<span>" + overdueCount + " overdue</span>" +
          "</span>"
        : "") +
      "</div>" +
      "</div>" +
      '<div class="crm-header__actions">' +
      '<button type="button" id="crm-export-btn" class="' + exportClasses +
      '" data-action="export-contacts"' +
      (exportDisabled ? ' disabled aria-disabled="true"' : "") +
      ">" +
      '<span class="ui-button__label">Export CSV</span>' +
      "</button>" +
      '<button type="button" class="ui-button ui-button--primary" data-action="open-add-contact">' +
      Icons.icon("plus", 15) +
      "<span>Add contact</span>" +
      "</button>" +
      "</div>" +
      "</header>" +

      '<div class="crm-toolbar" role="region" aria-label="Filter contacts">' +
      '<div class="crm-toolbar__search">' +
      '<label for="crm-contact-search" class="ui-sr-only">Search contacts</label>' +
      '<div class="ui-input-group">' +
      '<span class="ui-input-group__prefix">' + Icons.icon("search", 15) + "</span>" +
      '<input id="crm-contact-search" class="ui-input ui-input--search" type="search" value="' +
      esc(ui.search) +
      '" placeholder="Search name, company, or city\u2026 (/)" autocomplete="off" spellcheck="false" data-control="contact-search">' +
      clearSearchHtml +
      "</div>" +
      "</div>" +

      '<div class="crm-toolbar__filters">' +
      '<div class="crm-toolbar__control">' +
      '<label for="crm-owner-filter" class="ui-sr-only">Filter by sales rep</label>' +
      '<select id="crm-owner-filter" class="ui-select" data-control="contact-owner">' +
      ownerOptions +
      "</select>" +
      "</div>" +

      '<div class="crm-toolbar__control">' +
      '<label for="crm-status-filter" class="ui-sr-only">Filter by status</label>' +
      '<select id="crm-status-filter" class="ui-select" data-control="contact-status">' +
      statusOptions +
      "</select>" +
      "</div>" +

      '<div class="crm-toolbar__control">' +
      '<label for="crm-sort-select" class="ui-sr-only">Sort contacts</label>' +
      '<select id="crm-sort-select" class="ui-select" data-control="contact-sort">' +
      sortOptions +
      "</select>" +
      "</div>" +
      "</div>" +
      "</div>" +

      '<div id="crm-contacts-results">' +
      renderContactsResultsHtml(filtered) +
      "</div>" +
      "</section>"
    );
  }

  /* ─────────────────────────────
     Render: Deals Pipeline View
     ───────────────────────────── */
  function renderDealsView(animateView) {
    const visibleDeals = state.deals.filter(function (d) {
      if (ui.dealsOwnerFilter !== "all" && d.ownerId !== ui.dealsOwnerFilter) return false;
      if (ui.stalledOnly && !isDealStalled(d)) return false;
      return true;
    });

    const activeDeals = visibleDeals.filter(function (d) {
      return d.stage !== "won";
    });
    const wonDeals = visibleDeals.filter(function (d) {
      return d.stage === "won";
    });
    const stalledDeals = state.deals.filter(function (d) {
      if (ui.dealsOwnerFilter !== "all" && d.ownerId !== ui.dealsOwnerFilter) return false;
      return isDealStalled(d);
    });

    const activeTotal = activeDeals.reduce(function (s, d) {
      return s + d.amount;
    }, 0);
    const weightedTotal = activeDeals.reduce(function (s, d) {
      const stage = Data.getStage(d.stage);
      return s + Math.round(d.amount * stage.probability);
    }, 0);
    const wonTotal = wonDeals.reduce(function (s, d) {
      return s + d.amount;
    }, 0);
    const stalledTotal = stalledDeals.reduce(function (s, d) {
      return s + d.amount;
    }, 0);
    const grandTotal = activeTotal + wonTotal;

    const ownerOptions =
      '<option value="all"' + (ui.dealsOwnerFilter === "all" ? " selected" : "") + ">All reps</option>" +
      Data.REPS.map(function (rep) {
        return (
          '<option value="' + esc(rep.id) + '"' +
          (ui.dealsOwnerFilter === rep.id ? " selected" : "") +
          ">" + esc(rep.name) + "</option>"
        );
      }).join("");

    const barSegments = Data.STAGES.map(function (stage) {
      const stageSum = visibleDeals
        .filter(function (d) {
          return d.stage === stage.id;
        })
        .reduce(function (s, d) {
          return s + d.amount;
        }, 0);
      if (stageSum <= 0 || grandTotal <= 0) return "";
      const pct = Math.max(2, Math.round((stageSum / grandTotal) * 100));
      return (
        '<span class="crm-pipeline-summary__segment crm-pipeline-summary__segment--' +
        stage.id +
        '" style="flex: ' +
        pct +
        ' 1 0%" title="' +
        esc(stage.label + ": " + formatMoney(stageSum)) +
        '"></span>'
      );
    }).join("");

    const legendHtml = Data.STAGES.map(function (stage) {
      const stageDeals = visibleDeals.filter(function (d) {
        return d.stage === stage.id;
      });
      const stageSum = stageDeals.reduce(function (s, d) {
        return s + d.amount;
      }, 0);
      return (
        '<span class="crm-pipeline-summary__legend-item">' +
        '<span class="crm-pipeline-summary__swatch crm-pipeline-summary__swatch--' + stage.id + '" aria-hidden="true"></span>' +
        "<span>" + esc(stage.label) + "</span>" +
        "<span>" + formatMoney(stageSum) + "</span>" +
        "</span>"
      );
    }).join("");

    const lanesHtml = Data.STAGES.map(function (stage) {
      const stageDeals = visibleDeals
        .filter(function (d) {
          return d.stage === stage.id;
        })
        .sort(function (a, b) {
          return b.amount - a.amount;
        });

      const stageSum = stageDeals.reduce(function (s, d) {
        return s + d.amount;
      }, 0);

      const cardsHtml =
        stageDeals.length === 0
          ? '<div class="crm-pipeline-lane__empty">No deals in ' + esc(stage.label.toLowerCase()) + "</div>"
          : stageDeals
              .map(function (deal) {
                const contact = getContact(deal.contactId);
                const rep = Data.getRep(deal.ownerId);
                const risk = getDealRisk(deal);
                const menuId = "deal-menu-" + deal.id;
                const menuOpen = ui.openMenuId === menuId;

                const stageMenuItems = Data.STAGES.map(function (targetStage) {
                  const isCurrent = targetStage.id === deal.stage;
                  return (
                    '<button type="button" class="ui-menu__item' +
                    (isCurrent ? " is-active" : "") +
                    '" role="menuitemradio" aria-checked="' +
                    (isCurrent ? "true" : "false") +
                    '" data-action="move-deal-stage" data-deal-id="' +
                    esc(deal.id) +
                    '" data-stage-id="' +
                    esc(targetStage.id) +
                    '">' +
                    "<span>" + esc(targetStage.label) + "</span>" +
                    (isCurrent ? Icons.icon("check", 14) : "") +
                    "</button>"
                  );
                }).join("");

                const riskHtml = risk
                  ? '<div><span class="ui-status ui-status--framed-' + risk.tone + '">' +
                    Icons.icon(risk.icon, 13) +
                    "<span>" + esc(risk.label) + "</span>" +
                    "</span></div>"
                  : "";

                return (
                  '<article class="crm-deal-card" draggable="true" data-deal-card="' + esc(deal.id) + '">' +
                  '<div class="ui-surface ui-surface--elevation-1 ui-surface--radius-md">' +
                  '<div class="crm-deal-card__body">' +
                  '<div class="crm-deal-card__top">' +
                  "<div>" +
                  '<button type="button" class="crm-deal-card__title-btn" data-action="open-deal" data-deal-id="' +
                  esc(deal.id) +
                  '">' +
                  esc(deal.title) +
                  "</button>" +
                  '<p class="crm-deal-card__company">' + esc(deal.company) + "</p>" +
                  "</div>" +
                  '<div class="ui-menu">' +
                  '<button type="button" class="ui-icon-button' + (menuOpen ? " is-active" : "") +
                  '" data-action="toggle-menu" data-menu-id="' + esc(menuId) +
                  '" aria-haspopup="menu" aria-expanded="' + (menuOpen ? "true" : "false") +
                  '" aria-label="Move stage for ' + esc(deal.title) + '">' +
                  Icons.icon("move", 15) +
                  "</button>" +
                  '<div class="ui-menu__panel' + (menuOpen ? " is-open" : "") +
                  '" role="menu" aria-label="Move to stage" aria-hidden="' + (menuOpen ? "false" : "true") + '">' +
                  '<div class="ui-surface ui-surface--elevation-3">' +
                  '<div class="ui-menu__list">' +
                  '<p class="ui-menu__heading">Move stage</p>' +
                  stageMenuItems +
                  '<div class="ui-menu__divider" role="separator"></div>' +
                  '<button type="button" class="ui-menu__item" role="menuitem" data-action="open-deal" data-deal-id="' +
                  esc(deal.id) +
                  '">' +
                  "<span>Edit deal details</span>" +
                  Icons.icon("edit", 14) +
                  "</button>" +
                  "</div>" +
                  "</div>" +
                  "</div>" +
                  "</div>" +
                  "</div>" +

                  '<div class="crm-deal-card__figure-row">' +
                  '<span class="crm-deal-card__amount">' + formatMoney(deal.amount) + "</span>" +
                  '<span class="crm-deal-card__close">' +
                  (deal.stage === "won" ? "Closed " : "Target ") +
                  formatShortDate(deal.closeDate) +
                  "</span>" +
                  "</div>" +

                  riskHtml +

                  (deal.nextStep
                    ? '<p class="crm-deal-card__next">' + esc(deal.nextStep) + "</p>"
                    : "") +

                  '<div class="crm-deal-card__footer">' +
                  (contact
                    ? '<a href="#contact/' + encodeURIComponent(contact.id) + '" class="crm-deal-card__contact">' +
                      '<span class="ui-avatar ui-avatar--sm ui-avatar--tone-' + esc(contact.tone) + '" aria-hidden="true">' +
                      esc(contact.initials) +
                      "</span>" +
                      '<span class="crm-deal-card__contact-name">' + esc(contact.name) + "</span>" +
                      "</a>"
                    : '<span class="crm-deal-card__contact">Unassigned contact</span>') +
                  '<span class="ui-avatar ui-avatar--sm ui-avatar--tone-' + esc(rep.tone) +
                  '" title="Owner: ' + esc(rep.name) + '" aria-label="Owner ' + esc(rep.name) + '">' +
                  esc(rep.initials) +
                  "</span>" +
                  "</div>" +
                  "</div>" +
                  "</div>" +
                  "</article>"
                );
              })
              .join("");

      return (
        '<section class="crm-pipeline-lane" data-stage-lane="' + esc(stage.id) +
        '" aria-label="' + esc(stage.label) + ' stage">' +
        '<header class="crm-pipeline-lane__header">' +
        '<div class="crm-pipeline-lane__top">' +
        '<div class="crm-pipeline-lane__title-group">' +
        '<span class="crm-pipeline-summary__swatch crm-pipeline-summary__swatch--' + stage.id + '" aria-hidden="true"></span>' +
        '<h2 class="crm-pipeline-lane__title">' + esc(stage.label) + "</h2>" +
        '<span class="crm-pipeline-lane__count">' + stageDeals.length + "</span>" +
        "</div>" +
        '<span class="crm-pipeline-lane__total">' + formatMoney(stageSum) + "</span>" +
        "</div>" +
        "</header>" +
        '<div class="crm-pipeline-lane__list">' +
        cardsHtml +
        "</div>" +
        "</section>"
      );
    }).join("");

    return (
      '<section class="' + (animateView ? "crm-view crm-view--entering" : "crm-view") + '" aria-labelledby="deals-heading">' +
      '<header class="crm-header">' +
      '<div class="crm-header__intro">' +
      '<h1 id="deals-heading" class="crm-header__title">Deals pipeline</h1>' +
      '<div class="crm-header__meta">' +
      '<span class="crm-header__stat">' + activeDeals.length + " open deals</span>" +
      '<span class="crm-header__dot" aria-hidden="true">\u00B7</span>' +
      "<span>Drag a deal or use the stage button to advance</span>" +
      "</div>" +
      "</div>" +
      '<div class="crm-header__actions">' +
      '<button type="button" class="ui-button ui-button--primary" data-action="open-add-deal">' +
      Icons.icon("plus", 15) +
      "<span>New deal</span>" +
      "</button>" +
      "</div>" +
      "</header>" +

      '<div class="crm-pipeline-summary" aria-label="Pipeline totals">' +
      '<div class="crm-pipeline-summary__metrics">' +
      '<div class="crm-pipeline-summary__primary">' +
      '<span class="crm-pipeline-summary__label">Active pipeline</span>' +
      '<span class="crm-pipeline-summary__figure">' + formatMoney(activeTotal) + "</span>" +
      "</div>" +

      '<div class="crm-pipeline-summary__secondary-group">' +
      '<div class="crm-pipeline-summary__metric">' +
      '<span class="crm-pipeline-summary__label">Weighted forecast</span>' +
      '<span class="crm-pipeline-summary__value">' + formatMoney(weightedTotal) + "</span>" +
      '<span class="crm-pipeline-summary__note">Stage-adjusted</span>' +
      "</div>" +

      '<div class="crm-pipeline-summary__metric">' +
      '<span class="crm-pipeline-summary__label">Needs attention</span>' +
      '<span class="crm-pipeline-summary__value crm-pipeline-summary__value--warning">' +
      stalledDeals.length + (stalledDeals.length === 1 ? " deal" : " deals") +
      "</span>" +
      '<span class="crm-pipeline-summary__note">' + formatMoney(stalledTotal) + " stalled or overdue</span>" +
      "</div>" +

      '<div class="crm-pipeline-summary__metric">' +
      '<span class="crm-pipeline-summary__label">Closed won</span>' +
      '<span class="crm-pipeline-summary__value crm-pipeline-summary__value--success">' + formatMoney(wonTotal) + "</span>" +
      '<span class="crm-pipeline-summary__note">' + wonDeals.length + " booked this quarter</span>" +
      "</div>" +
      "</div>" +
      "</div>" +

      '<div class="crm-pipeline-summary__bar" role="img" aria-label="Deal value distribution across pipeline stages">' +
      barSegments +
      "</div>" +

      '<div class="crm-pipeline-summary__legend">' +
      legendHtml +
      "</div>" +
      "</div>" +

      '<div class="crm-toolbar" role="region" aria-label="Filter deals">' +
      '<div class="crm-toolbar__filters">' +
      '<div class="crm-toolbar__control">' +
      '<label for="crm-deals-owner" class="ui-sr-only">Filter deals by rep</label>' +
      '<select id="crm-deals-owner" class="ui-select" data-control="deals-owner">' +
      ownerOptions +
      "</select>" +
      "</div>" +
      '<button type="button" class="crm-toolbar__toggle' + (ui.stalledOnly ? " is-active" : "") +
      '" data-action="toggle-stalled" aria-pressed="' + (ui.stalledOnly ? "true" : "false") + '">' +
      Icons.icon("clock", 15) +
      "<span>Needs attention only (" + stalledDeals.length + ")</span>" +
      "</button>" +
      "</div>" +
      "</div>" +

      '<div class="crm-pipeline-board">' +
      lanesHtml +
      "</div>" +
      "</section>"
    );
  }

  /* ─────────────────────────────
     Render: Single Contact Page (Dossier)
     ───────────────────────────── */
  function renderContactDossierView(animateView) {
    const contact = getContact(ui.contactId) || state.contacts[0];
    if (!contact) {
      return (
        '<div class="ui-empty">' +
        '<h1 class="ui-empty__title">No contacts in workspace</h1>' +
        '<p class="ui-empty__text">Add your first customer or prospect to start tracking deals and notes.</p>' +
        '<button type="button" class="ui-button ui-button--primary" data-action="open-add-contact">' +
        Icons.icon("plus", 15) +
        "<span>Add contact</span>" +
        "</button>" +
        "</div>"
      );
    }

    ui.contactId = contact.id;
    const rep = Data.getRep(contact.ownerId);
    const statusMeta = Data.CONTACT_STATUSES[contact.status] || Data.CONTACT_STATUSES.warm;
    const contactDeals = getContactDeals(contact.id);
    const contactActivities = state.activities
      .filter(function (a) {
        if (a.contactId !== contact.id) return false;
        if (ui.timelineFilter !== "all" && a.type !== ui.timelineFilter) return false;
        return true;
      })
      .sort(function (a, b) {
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      });

    const switcherOptions = state.contacts
      .map(function (c) {
        return (
          '<option value="' + esc(c.id) + '"' +
          (c.id === contact.id ? " selected" : "") +
          ">" + esc(c.name) + " \u2014 " + esc(c.company) + "</option>"
        );
      })
      .join("");

    const follow = formatFollowUp(contact.nextFollowUp, contact.nextFollowUpDone);
    const nextStepMod =
      follow.urgency === "overdue"
        ? " crm-next-step--overdue"
        : follow.urgency === "today"
          ? " crm-next-step--today"
          : follow.urgency === "done"
            ? " crm-next-step--done"
            : "";

    const nextStepHtml = contact.nextFollowUp
      ? '<div class="crm-next-step' + nextStepMod + '">' +
        '<div class="crm-next-step__main">' +
        '<button type="button" class="crm-next-step__check' + (contact.nextFollowUpDone ? " is-done" : "") +
        '" role="checkbox" aria-checked="' + (contact.nextFollowUpDone ? "true" : "false") +
        '" aria-label="Mark follow-up complete" data-action="toggle-followup-done">' +
        Icons.icon("check", 14) +
        "</button>" +
        '<div class="crm-next-step__text">' +
        '<p class="crm-next-step__heading">' +
        esc(contact.nextFollowUpNote || "Scheduled follow-up with " + contact.name) +
        "</p>" +
        '<p class="crm-next-step__detail">' +
        esc(follow.label) + " (" + formatShortDate(contact.nextFollowUp) + ") \u00B7 Assigned to " + esc(rep.name) +
        "</p>" +
        "</div>" +
        "</div>" +
        '<button type="button" class="ui-button ui-button--ghost ui-button--compact" data-action="open-edit-contact">' +
        "Reschedule" +
        "</button>" +
        "</div>"
      : '<div class="crm-next-step">' +
        '<div class="crm-next-step__main">' +
        '<div class="crm-next-step__text">' +
        '<p class="crm-next-step__heading">No next follow-up scheduled</p>' +
        '<p class="crm-next-step__detail">Set a reminder date so ' + esc(contact.name.split(" ")[0]) + " does not slip through the cracks.</p>" +
        "</div>" +
        "</div>" +
        '<button type="button" class="ui-button ui-button--secondary ui-button--compact" data-action="open-edit-contact">' +
        "Set follow-up" +
        "</button>" +
        "</div>";

    const composerTypes = [
      { id: "note", label: "Note", verb: "Save note", icon: "note", placeholder: "Record commercial context, technical constraints, or pricing feedback\u2026" },
      { id: "call", label: "Call", verb: "Log call", icon: "call", placeholder: "Summarize what was discussed on the call and what happens next\u2026" },
      { id: "email", label: "Email", verb: "Log email", icon: "email", placeholder: "Capture key takeaways from the email thread or quote sent\u2026" },
      { id: "meeting", label: "Meeting", verb: "Log meeting", icon: "meeting", placeholder: "Document site visit findings, demo results, or attendees\u2026" }
    ];
    const activeComposer =
      composerTypes.find(function (t) {
        return t.id === ui.composerType;
      }) || composerTypes[0];

    const composerTabsHtml = composerTypes
      .map(function (t) {
        const active = t.id === ui.composerType;
        return (
          '<button type="button" class="ui-tabs__tab' + (active ? " is-active" : "") +
          '" role="tab" aria-selected="' + (active ? "true" : "false") +
          '" data-action="set-composer-type" data-composer-type="' + t.id + '">' +
          Icons.icon(t.icon, 14) +
          "<span>" + t.label + "</span>" +
          "</button>"
        );
      })
      .join("");

    const timelineTabsHtml = [
      { id: "all", label: "All" },
      { id: "note", label: "Notes" },
      { id: "call", label: "Calls" },
      { id: "email", label: "Emails" },
      { id: "meeting", label: "Meetings" }
    ]
      .map(function (t) {
        const active = t.id === ui.timelineFilter;
        return (
          '<button type="button" class="ui-tabs__tab' + (active ? " is-active" : "") +
          '" role="tab" aria-selected="' + (active ? "true" : "false") +
          '" data-action="set-timeline-filter" data-timeline-filter="' + t.id + '">' +
          t.label +
          "</button>"
        );
      })
      .join("");

    const timelineHtml =
      contactActivities.length === 0
        ? '<div class="ui-empty">' +
          '<h3 class="ui-empty__title">No ' + (ui.timelineFilter === "all" ? "activity" : ui.timelineFilter + " entries") + " logged yet</h3>" +
          '<p class="ui-empty__text">Use the composer above to log a call, email, site visit, or commercial note for ' + esc(contact.name) + ".</p>" +
          "</div>"
        : '<ol class="crm-timeline__list">' +
          contactActivities
            .map(function (act) {
              const author = Data.getRep(act.authorId);
              const kindLabel =
                act.type === "call"
                  ? "Call"
                  : act.type === "email"
                    ? "Email"
                    : act.type === "meeting"
                      ? "Meeting"
                      : "Note";
              const markerMod =
                act.type === "call"
                  ? " crm-timeline__marker--call"
                  : act.type === "meeting"
                    ? " crm-timeline__marker--meeting"
                    : "";

              return (
                '<li class="crm-timeline__item">' +
                '<div class="crm-timeline__marker' + markerMod + '" aria-hidden="true">' +
                Icons.icon(act.type, 15) +
                "</div>" +
                '<div class="crm-timeline__content">' +
                '<div class="crm-timeline__meta">' +
                '<div class="crm-timeline__meta-left">' +
                '<span class="crm-timeline__kind">' + kindLabel + "</span>" +
                (act.outcome ? "<span>\u00B7 " + esc(act.outcome) + "</span>" : "") +
                "<span>\u00B7 " + esc(author.name) + "</span>" +
                '<time class="crm-timeline__time" datetime="' + esc(act.createdAt) + '">\u00B7 ' +
                esc(formatTimestamp(act.createdAt)) +
                "</time>" +
                "</div>" +
                '<button type="button" class="ui-icon-button" data-action="delete-activity" data-activity-id="' +
                esc(act.id) +
                '" aria-label="Remove activity entry">' +
                Icons.icon("trash", 14) +
                "</button>" +
                "</div>" +
                '<p class="crm-timeline__body">' + esc(act.body) + "</p>" +
                "</div>" +
                "</li>"
              );
            })
            .join("") +
          "</ol>";

    const dealsSideHtml =
      contactDeals.length === 0
        ? '<p class="crm-contact-facts__note">No open or past deals linked to ' +
          esc(contact.name.split(" ")[0]) +
          ' yet.</p>'
        : '<div class="crm-contact-facts__deals">' +
          contactDeals
            .map(function (deal) {
              const stage = Data.getStage(deal.stage);
              const risk = getDealRisk(deal);
              return (
                '<div class="ui-surface ui-surface--elevation-1 ui-surface--radius-md">' +
                '<button type="button" class="crm-contact-facts__deal-btn" data-action="open-deal" data-deal-id="' +
                esc(deal.id) +
                '">' +
                '<span class="crm-contact-facts__deal-row">' +
                '<span class="crm-contact-facts__deal-title">' + esc(deal.title) + "</span>" +
                '<span class="crm-contact-facts__deal-amount">' + formatMoney(deal.amount) + "</span>" +
                "</span>" +
                '<span class="crm-contact-facts__deal-meta">' +
                "<span>" + esc(stage.label) + "</span>" +
                (risk
                  ? '<span class="ui-status ui-status--' + risk.tone + '">' +
                    Icons.icon(risk.icon, 12) +
                    "<span>" + esc(risk.label) + "</span>" +
                    "</span>"
                  : "<span>Target " + formatShortDate(deal.closeDate) + "</span>") +
                "</span>" +
                "</button>" +
                "</div>"
              );
            })
            .join("") +
          "</div>";

    const moreMenuId = "dossier-more-menu";
    const moreOpen = ui.openMenuId === moreMenuId;

    return (
      '<section class="' + (animateView ? "crm-view crm-view--entering" : "crm-view") + '" aria-labelledby="dossier-heading">' +
      '<div class="crm-dossier__crumb-bar">' +
      '<nav class="crm-dossier__breadcrumb" aria-label="Breadcrumb">' +
      '<a href="#contacts" class="crm-dossier__back">' +
      Icons.icon("chevronLeft", 15) +
      "<span>Contacts</span>" +
      "</a>" +
      '<span aria-hidden="true">/</span>' +
      "<span>" + esc(contact.name) + "</span>" +
      "</nav>" +

      '<div class="crm-dossier__switcher">' +
      '<label for="crm-dossier-switcher" class="crm-dossier__switcher-label">Switch contact</label>' +
      '<select id="crm-dossier-switcher" class="ui-select" data-control="switch-contact">' +
      switcherOptions +
      "</select>" +
      "</div>" +
      "</div>" +

      '<header class="crm-dossier__header">' +
      '<div class="crm-dossier__identity">' +
      '<span class="ui-avatar ui-avatar--lg ui-avatar--tone-' + esc(contact.tone) + '" aria-hidden="true">' +
      esc(contact.initials) +
      "</span>" +
      '<div class="crm-dossier__title-block">' +
      '<div class="crm-dossier__name-row">' +
      '<h1 id="dossier-heading" class="crm-dossier__name">' + esc(contact.name) + "</h1>" +
      '<span class="ui-status ui-status--framed-' + (statusMeta.tone === "neutral" ? "selected" : statusMeta.tone) + '">' +
      Icons.statusMark(statusMeta.shape) +
      "<span>" + esc(statusMeta.label) + "</span>" +
      "</span>" +
      "</div>" +
      '<p class="crm-dossier__role">' + esc(contact.role) + " at " + esc(contact.company) + "</p>" +
      '<div class="crm-dossier__submeta">' +
      "<span>Owner: " + esc(rep.name) + "</span>" +
      "<span>\u00B7 Last touched " + formatShortDate(contact.lastContacted) + "</span>" +
      (contact.city ? "<span>\u00B7 " + esc(contact.city) + "</span>" : "") +
      "</div>" +
      "</div>" +
      "</div>" +

      '<div class="crm-dossier__actions">' +
      '<button type="button" class="ui-button ui-button--secondary" data-action="open-add-deal" data-contact-id="' +
      esc(contact.id) +
      '">' +
      Icons.icon("plus", 15) +
      "<span>New deal</span>" +
      "</button>" +
      '<button type="button" class="ui-button ui-button--primary" data-action="focus-composer">' +
      Icons.icon("note", 15) +
      "<span>Log activity</span>" +
      "</button>" +

      '<div class="ui-menu">' +
      '<button type="button" class="ui-icon-button ui-icon-button--bordered' + (moreOpen ? " is-active" : "") +
      '" data-action="toggle-menu" data-menu-id="' + moreMenuId +
      '" aria-haspopup="menu" aria-expanded="' + (moreOpen ? "true" : "false") +
      '" aria-label="More contact actions">' +
      Icons.icon("more", 16) +
      "</button>" +
      '<div class="ui-menu__panel' + (moreOpen ? " is-open" : "") +
      '" role="menu" aria-label="Contact actions" aria-hidden="' + (moreOpen ? "false" : "true") + '">' +
      '<div class="ui-surface ui-surface--elevation-3">' +
      '<div class="ui-menu__list">' +
      '<button type="button" class="ui-menu__item" role="menuitem" data-action="open-edit-contact">' +
      "<span>Edit contact details</span>" +
      Icons.icon("edit", 14) +
      "</button>" +
      '<button type="button" class="ui-menu__item" role="menuitem" data-action="copy-text" data-copy-value="' +
      esc(contact.email) +
      '" data-copy-label="Email address">' +
      "<span>Copy email</span>" +
      Icons.icon("copy", 14) +
      "</button>" +
      '<div class="ui-menu__divider" role="separator"></div>' +
      '<button type="button" class="ui-menu__item ui-menu__item--danger" role="menuitem" data-action="open-delete-contact">' +
      "<span>Delete contact</span>" +
      Icons.icon("trash", 14) +
      "</button>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</header>" +

      '<div class="layout-dossier">' +
      '<div class="layout-dossier__primary">' +
      '<div class="layout-stack layout-stack--loose">' +
      nextStepHtml +

      '<form class="crm-composer" data-form="activity-composer" novalidate>' +
      '<div class="crm-composer__top">' +
      '<div class="ui-tabs" role="tablist" aria-label="Activity type">' +
      composerTabsHtml +
      "</div>" +
      '<span class="crm-composer__shortcut">' + SHORTCUT_LABEL + " to save</span>" +
      "</div>" +

      '<div class="ui-field">' +
      '<label for="crm-activity-body" class="ui-sr-only">Activity details</label>' +
      '<textarea id="crm-activity-body" name="body" class="ui-textarea" placeholder="' +
      esc(activeComposer.placeholder) +
      '"></textarea>' +
      '<span class="ui-field__error" id="crm-activity-error" role="alert"></span>' +
      "</div>" +

      '<div class="crm-composer__footer">' +
      '<div class="crm-composer__extras">' +
      '<label class="crm-composer__inline-field">' +
      "<span>Outcome</span>" +
      '<input type="text" name="outcome" class="ui-input" placeholder="' +
      (ui.composerType === "call"
        ? "e.g. Connected \u00B7 15 min"
        : ui.composerType === "email"
          ? "e.g. Quote attached"
          : "Optional tag") +
      '">' +
      "</label>" +
      '<label class="crm-composer__inline-field">' +
      "<span>Next follow-up</span>" +
      '<input type="date" name="nextFollowUp" class="ui-input" value="' + esc(contact.nextFollowUp || "") + '">' +
      "</label>" +
      "</div>" +
      '<button type="submit" class="ui-button ui-button--primary">' +
      esc(activeComposer.verb) +
      "</button>" +
      "</div>" +
      "</form>" +

      '<section class="crm-timeline" aria-labelledby="timeline-heading">' +
      '<div class="crm-timeline__header">' +
      '<h2 id="timeline-heading" class="crm-timeline__title">Activity history</h2>' +
      '<div class="ui-tabs" role="tablist" aria-label="Filter activity history">' +
      timelineTabsHtml +
      "</div>" +
      "</div>" +
      timelineHtml +
      "</section>" +
      "</div>" +
      "</div>" +

      '<aside class="layout-dossier__aside" aria-label="Contact details and deals">' +
      '<div class="crm-contact-facts">' +
      '<section class="crm-contact-facts__section">' +
      '<div class="crm-contact-facts__section-head">' +
      '<h2 class="crm-contact-facts__heading">Deals (' + contactDeals.length + ")</h2>" +
      '<button type="button" class="ui-button ui-button--ghost ui-button--compact" data-action="open-add-deal" data-contact-id="' +
      esc(contact.id) +
      '">Add deal</button>' +
      "</div>" +
      dealsSideHtml +
      "</section>" +

      '<section class="crm-contact-facts__section">' +
      '<div class="crm-contact-facts__section-head">' +
      '<h2 class="crm-contact-facts__heading">Contact details</h2>' +
      '<button type="button" class="ui-button ui-button--ghost ui-button--compact" data-action="open-edit-contact">Edit</button>' +
      "</div>" +
      '<dl class="crm-contact-facts__dl">' +
      '<div class="crm-contact-facts__row">' +
      '<dt class="crm-contact-facts__term">Email</dt>' +
      '<dd class="crm-contact-facts__value">' +
      "<span>" + esc(contact.email) + "</span>" +
      '<button type="button" class="ui-copy-button" data-action="copy-inline" data-copy-value="' +
      esc(contact.email) +
      '" aria-pressed="false" aria-label="Copy email address">' +
      Icons.icon("copy", 13) +
      "<span>Copy</span>" +
      "</button>" +
      "</dd>" +
      "</div>" +

      '<div class="crm-contact-facts__row">' +
      '<dt class="crm-contact-facts__term">Phone</dt>' +
      '<dd class="crm-contact-facts__value">' +
      (contact.phone
        ? "<span>" + esc(contact.phone) + "</span>" +
          '<button type="button" class="ui-copy-button" data-action="copy-inline" data-copy-value="' +
          esc(contact.phone) +
          '" aria-pressed="false" aria-label="Copy phone number">' +
          Icons.icon("copy", 13) +
          "<span>Copy</span>" +
          "</button>"
        : '<span class="crm-contact-facts__missing">Not on file</span>' +
          '<button type="button" class="ui-copy-button" data-action="open-edit-contact">Add</button>') +
      "</dd>" +
      "</div>" +

      '<div class="crm-contact-facts__row">' +
      '<dt class="crm-contact-facts__term">Location</dt>' +
      '<dd class="crm-contact-facts__value">' +
      (contact.city
        ? esc(contact.city)
        : '<span class="crm-contact-facts__missing">Not set</span>') +
      "</dd>" +
      "</div>" +

      '<div class="crm-contact-facts__row">' +
      '<dt class="crm-contact-facts__term">Lead source</dt>' +
      '<dd class="crm-contact-facts__value">' + esc(contact.source || "Direct") + "</dd>" +
      "</div>" +

      '<div class="crm-contact-facts__row">' +
      '<dt class="crm-contact-facts__term">Added</dt>' +
      '<dd class="crm-contact-facts__value">' + formatShortDate(contact.createdAt) + "</dd>" +
      "</div>" +
      "</dl>" +
      "</section>" +

      '<section class="crm-contact-facts__section">' +
      '<div class="crm-contact-facts__section-head">' +
      '<h2 class="crm-contact-facts__heading">Account context</h2>' +
      "</div>" +
      '<dl class="crm-contact-facts__dl">' +
      '<div class="crm-contact-facts__row">' +
      '<dt class="crm-contact-facts__term">Organization</dt>' +
      '<dd class="crm-contact-facts__value">' +
      (contact.companySize
        ? esc(contact.companySize)
        : '<span class="crm-contact-facts__missing">Not recorded</span>') +
      "</dd>" +
      "</div>" +
      '<div class="crm-contact-facts__row">' +
      '<dt class="crm-contact-facts__term">Equipment interest</dt>' +
      '<dd class="crm-contact-facts__value">' +
      (contact.equipmentFocus
        ? esc(contact.equipmentFocus)
        : '<span class="crm-contact-facts__missing">Not recorded</span>') +
      "</dd>" +
      "</div>" +
      '<div class="crm-contact-facts__row">' +
      '<dt class="crm-contact-facts__term">Commercial terms</dt>' +
      '<dd class="crm-contact-facts__value">' +
      (contact.billingTerms
        ? esc(contact.billingTerms)
        : '<span class="crm-contact-facts__missing">Standard pending review</span>') +
      "</dd>" +
      "</div>" +
      "</dl>" +
      (contact.background
        ? '<p class="crm-contact-facts__note">' + esc(contact.background) + "</p>"
        : "") +
      "</section>" +
      "</div>" +
      "</aside>" +
      "</div>" +
      "</section>"
    );
  }

  /* ─────────────────────────────
     Modals (Focus Trap, Inert Background, Paired Overlay Motion)
     ───────────────────────────── */
  function openModal(config) {
    ui.lastFocus = document.activeElement;
    ui.openMenuId = null;
    ui.modal = config;
    renderModal();
  }

  function closeModal() {
    const host = document.getElementById("crm-modal-host");
    const shell = document.getElementById("crm-app-shell");
    if (shell) shell.removeAttribute("inert");
    if (host) {
      host.classList.remove("is-open");
      host.setAttribute("aria-hidden", "true");
    }
    ui.modal = null;
    const toRestore = ui.lastFocus;
    ui.lastFocus = null;
    if (toRestore && typeof toRestore.focus === "function") {
      window.requestAnimationFrame(function () {
        toRestore.focus();
      });
    }
  }

  function renderModal() {
    const host = document.getElementById("crm-modal-host");
    const shell = document.getElementById("crm-app-shell");
    if (!host || !ui.modal) return;

    const modal = ui.modal;
    let title = "";
    let subtitle = "";
    let bodyHtml = "";
    let narrow = false;

    if (modal.type === "contact") {
      const existing = modal.contactId ? getContact(modal.contactId) : null;
      title = existing ? "Edit contact" : "Add contact";
      subtitle = existing
        ? existing.name + " \u00B7 " + existing.company
        : "Create a new contact record in Northbeam\u2019s team ledger.";

      const repOptions = Data.REPS.map(function (r) {
        const selected = existing ? existing.ownerId === r.id : r.id === "rep-maren";
        return '<option value="' + esc(r.id) + '"' + (selected ? " selected" : "") + ">" + esc(r.name) + "</option>";
      }).join("");

      const statusOpts = Object.keys(Data.CONTACT_STATUSES)
        .map(function (key) {
          const selected = existing ? existing.status === key : key === "prospect";
          return (
            '<option value="' + key + '"' + (selected ? " selected" : "") + ">" +
            esc(Data.CONTACT_STATUSES[key].label) +
            "</option>"
          );
        })
        .join("");

      bodyHtml =
        '<form data-form="save-contact" novalidate>' +
        '<div class="ui-modal__body">' +
        '<div class="layout-stack">' +
        '<div class="layout-form-grid">' +
        '<div class="ui-field">' +
        '<label for="cf-name" class="ui-field__label">Full name<span class="ui-field__required" aria-hidden="true">*</span></label>' +
        '<input id="cf-name" name="name" class="ui-input" type="text" autocomplete="name" required value="' + esc(existing ? existing.name : "") + '">' +
        '<span class="ui-field__error" data-error-for="name" role="alert"></span>' +
        "</div>" +
        '<div class="ui-field">' +
        '<label for="cf-role" class="ui-field__label">Job title</label>' +
        '<input id="cf-role" name="role" class="ui-input" type="text" autocomplete="organization-title" value="' + esc(existing ? existing.role : "") + '">' +
        "</div>" +
        "</div>" +

        '<div class="layout-form-grid">' +
        '<div class="ui-field">' +
        '<label for="cf-company" class="ui-field__label">Company<span class="ui-field__required" aria-hidden="true">*</span></label>' +
        '<input id="cf-company" name="company" class="ui-input" type="text" autocomplete="organization" required value="' + esc(existing ? existing.company : "") + '">' +
        '<span class="ui-field__error" data-error-for="company" role="alert"></span>' +
        "</div>" +
        '<div class="ui-field">' +
        '<label for="cf-city" class="ui-field__label">City</label>' +
        '<input id="cf-city" name="city" class="ui-input" type="text" placeholder="e.g. Portland, OR" value="' + esc(existing ? existing.city : "") + '">' +
        "</div>" +
        "</div>" +

        '<div class="layout-form-grid">' +
        '<div class="ui-field">' +
        '<label for="cf-email" class="ui-field__label">Email<span class="ui-field__required" aria-hidden="true">*</span></label>' +
        '<input id="cf-email" name="email" class="ui-input" type="email" autocomplete="email" spellcheck="false" required value="' + esc(existing ? existing.email : "") + '">' +
        '<span class="ui-field__error" data-error-for="email" role="alert"></span>' +
        "</div>" +
        '<div class="ui-field">' +
        '<label for="cf-phone" class="ui-field__label">Phone</label>' +
        '<input id="cf-phone" name="phone" class="ui-input" type="tel" autocomplete="tel" placeholder="(503) 555-0100" value="' + esc(existing ? existing.phone : "") + '">' +
        "</div>" +
        "</div>" +

        '<div class="layout-form-grid">' +
        '<div class="ui-field">' +
        '<label for="cf-status" class="ui-field__label">Status</label>' +
        '<select id="cf-status" name="status" class="ui-select">' + statusOpts + "</select>" +
        "</div>" +
        '<div class="ui-field">' +
        '<label for="cf-owner" class="ui-field__label">Owner</label>' +
        '<select id="cf-owner" name="ownerId" class="ui-select">' + repOptions + "</select>" +
        "</div>" +
        "</div>" +

        '<div class="layout-form-grid">' +
        '<div class="ui-field">' +
        '<label for="cf-followup" class="ui-field__label">Next follow-up date</label>' +
        '<input id="cf-followup" name="nextFollowUp" class="ui-input" type="date" value="' + esc(existing ? existing.nextFollowUp : Data.offsetDateISO(3)) + '">' +
        "</div>" +
        '<div class="ui-field">' +
        '<label for="cf-equipment" class="ui-field__label">Equipment focus</label>' +
        '<input id="cf-equipment" name="equipmentFocus" class="ui-input" type="text" placeholder="e.g. 12kg drum roaster" value="' + esc(existing ? existing.equipmentFocus : "") + '">' +
        "</div>" +
        "</div>" +

        '<div class="ui-field">' +
        '<label for="cf-followup-note" class="ui-field__label">Next step note</label>' +
        '<input id="cf-followup-note" name="nextFollowUpNote" class="ui-input" type="text" placeholder="What happens on the next touchpoint?" value="' + esc(existing ? existing.nextFollowUpNote : "") + '">' +
        "</div>" +
        "</div>" +
        "</div>" +

        '<div class="ui-modal__footer">' +
        '<div class="ui-modal__footer-actions">' +
        '<button type="button" class="ui-button ui-button--ghost" data-action="close-modal">Cancel</button>' +
        '<button type="submit" class="ui-button ui-button--primary">' +
        (existing ? "Save contact changes" : "Add contact") +
        "</button>" +
        "</div>" +
        "</div>" +
        "</form>";
    } else if (modal.type === "deal") {
      const existing = modal.dealId ? state.deals.find(function (d) { return d.id === modal.dealId; }) : null;
      const defaultContactId = existing ? existing.contactId : modal.contactId || (state.contacts[0] && state.contacts[0].id) || "";
      const linkedContact = getContact(defaultContactId);

      title = existing ? "Edit deal" : "New deal";
      subtitle = existing
        ? existing.company + " \u00B7 " + formatMoney(existing.amount)
        : "Track an active equipment opportunity in the team pipeline.";

      const contactOptions = state.contacts
        .map(function (c) {
          return (
            '<option value="' + esc(c.id) + '"' +
            (c.id === defaultContactId ? " selected" : "") +
            ">" + esc(c.name) + " \u2014 " + esc(c.company) + "</option>"
          );
        })
        .join("");

      const stageOptions = Data.STAGES.map(function (s) {
        const selected = existing ? existing.stage === s.id : s.id === "qualified";
        return '<option value="' + s.id + '"' + (selected ? " selected" : "") + ">" + esc(s.label) + " (" + Math.round(s.probability * 100) + "%)</option>";
      }).join("");

      const repOptions = Data.REPS.map(function (r) {
        const selected = existing ? existing.ownerId === r.id : r.id === "rep-maren";
        return '<option value="' + esc(r.id) + '"' + (selected ? " selected" : "") + ">" + esc(r.name) + "</option>";
      }).join("");

      const linkedContactCard =
        existing && linkedContact
          ? '<div class="crm-deal-modal__contact-bar">' +
            '<div class="crm-deal-modal__contact-info">' +
            '<span class="ui-avatar ui-avatar--sm ui-avatar--tone-' + esc(linkedContact.tone) + '" aria-hidden="true">' +
            esc(linkedContact.initials) +
            "</span>" +
            "<div>" +
            '<div class="crm-deal-modal__contact-name">' + esc(linkedContact.name) + "</div>" +
            '<div class="crm-deal-modal__contact-role">' + esc(linkedContact.role) + " \u00B7 " + esc(linkedContact.company) + "</div>" +
            "</div>" +
            "</div>" +
            '<button type="button" class="ui-button ui-button--secondary ui-button--compact" data-action="jump-to-contact" data-contact-id="' +
            esc(linkedContact.id) +
            '">' +
            "<span>Open contact</span>" +
            Icons.icon("arrowRight", 13) +
            "</button>" +
            "</div>"
          : "";

      bodyHtml =
        '<form data-form="save-deal" novalidate>' +
        '<div class="ui-modal__body">' +
        '<div class="layout-stack">' +
        linkedContactCard +
        '<div class="ui-field">' +
        '<label for="df-title" class="ui-field__label">Deal name<span class="ui-field__required" aria-hidden="true">*</span></label>' +
        '<input id="df-title" name="title" class="ui-input" type="text" placeholder="e.g. 15kg Drum Roaster + Afterburner" required value="' + esc(existing ? existing.title : "") + '">' +
        '<span class="ui-field__error" data-error-for="title" role="alert"></span>' +
        "</div>" +

        '<div class="layout-form-grid">' +
        '<div class="ui-field">' +
        '<label for="df-amount" class="ui-field__label">Value (USD)<span class="ui-field__required" aria-hidden="true">*</span></label>' +
        '<input id="df-amount" name="amount" class="ui-input ui-input--numeric" type="text" inputmode="numeric" placeholder="45000" aria-describedby="df-amount-hint" required value="' + esc(existing ? String(existing.amount) : "") + '">' +
        '<span id="df-amount-hint" class="ui-field__hint">Whole US dollars, excluding freight</span>' +
        '<span class="ui-field__error" data-error-for="amount" role="alert"></span>' +
        "</div>" +
        '<div class="ui-field">' +
        '<label for="df-stage" class="ui-field__label">Pipeline stage</label>' +
        '<select id="df-stage" name="stage" class="ui-select">' + stageOptions + "</select>" +
        "</div>" +
        "</div>" +

        '<div class="layout-form-grid">' +
        '<div class="ui-field">' +
        '<label for="df-contact" class="ui-field__label">Primary contact</label>' +
        '<select id="df-contact" name="contactId" class="ui-select">' + contactOptions + "</select>" +
        "</div>" +
        '<div class="ui-field">' +
        '<label for="df-owner" class="ui-field__label">Deal owner</label>' +
        '<select id="df-owner" name="ownerId" class="ui-select">' + repOptions + "</select>" +
        "</div>" +
        "</div>" +

        '<div class="ui-field">' +
        '<label for="df-close" class="ui-field__label">Target close date</label>' +
        '<input id="df-close" name="closeDate" class="ui-input" type="date" value="' + esc(existing ? existing.closeDate : Data.offsetDateISO(21)) + '">' +
        "</div>" +

        '<div class="ui-field">' +
        '<label for="df-next" class="ui-field__label">Next step</label>' +
        '<textarea id="df-next" name="nextStep" class="ui-textarea" placeholder="What concrete milestone unlocks the next stage?">' + esc(existing ? existing.nextStep : "") + "</textarea>" +
        "</div>" +
        "</div>" +
        "</div>" +

        '<div class="ui-modal__footer">' +
        (existing
          ? '<button type="button" class="ui-button ui-button--danger-quiet" data-action="confirm-delete-deal" data-deal-id="' +
            esc(existing.id) +
            '">Delete deal</button>'
          : "") +
        '<div class="ui-modal__footer-actions">' +
        '<button type="button" class="ui-button ui-button--ghost" data-action="close-modal">Cancel</button>' +
        '<button type="submit" class="ui-button ui-button--primary">' +
        (existing ? "Save deal" : "Create deal") +
        "</button>" +
        "</div>" +
        "</div>" +
        "</form>";
    } else if (modal.type === "delete-deal") {
      narrow = true;
      const deal = state.deals.find(function (d) { return d.id === modal.dealId; });
      if (!deal) {
        closeModal();
        return;
      }
      title = "Delete deal?";
      subtitle = deal.title;
      bodyHtml =
        '<div class="ui-modal__body">' +
        '<div class="crm-confirm-box">' +
        '<p class="crm-confirm-box__text">Deleting <strong>' + esc(deal.title) + "</strong> (" + formatMoney(deal.amount) +
        ") removes it from the team pipeline and forecast totals. The linked contact record stays intact.</p>" +
        "</div>" +
        "</div>" +
        '<div class="ui-modal__footer">' +
        '<div class="ui-modal__footer-actions">' +
        '<button type="button" class="ui-button ui-button--secondary" data-action="close-modal">Keep deal</button>' +
        '<button type="button" class="ui-button ui-button--danger" data-action="execute-delete-deal" data-deal-id="' +
        esc(deal.id) +
        '">Delete deal</button>' +
        "</div>" +
        "</div>";
    } else if (modal.type === "delete-contact") {
      narrow = true;
      const contact = getContact(modal.contactId);
      if (!contact) {
        closeModal();
        return;
      }
      const linkedDeals = getContactDeals(contact.id).length;
      title = "Delete contact?";
      subtitle = contact.name + " \u00B7 " + contact.company;
      bodyHtml =
        '<div class="ui-modal__body">' +
        '<div class="crm-confirm-box">' +
        '<p class="crm-confirm-box__text">Deleting <strong>' + esc(contact.name) + "</strong> removes their dossier, activity history" +
        (linkedDeals > 0 ? ", and " + linkedDeals + (linkedDeals === 1 ? " linked deal" : " linked deals") : "") +
        ". You can undo this immediately after deleting.</p>" +
        "</div>" +
        "</div>" +
        '<div class="ui-modal__footer">' +
        '<div class="ui-modal__footer-actions">' +
        '<button type="button" class="ui-button ui-button--secondary" data-action="close-modal">Keep contact</button>' +
        '<button type="button" class="ui-button ui-button--danger" data-action="execute-delete-contact" data-contact-id="' +
        esc(contact.id) +
        '">Delete contact</button>' +
        "</div>" +
        "</div>";
    }

    host.innerHTML =
      '<div class="ui-modal__scrim" data-action="close-modal"></div>' +
      '<div class="ui-modal__dialog' + (narrow ? " ui-modal__dialog--narrow" : "") +
      '" role="dialog" aria-modal="true" aria-labelledby="crm-modal-title">' +
      '<div class="ui-surface ui-surface--elevation-5">' +
      '<div class="ui-modal__content">' +
      '<header class="ui-modal__header">' +
      "<div>" +
      '<h2 id="crm-modal-title" class="ui-modal__title">' + esc(title) + "</h2>" +
      (subtitle ? '<p class="ui-modal__subtitle">' + esc(subtitle) + "</p>" : "") +
      "</div>" +
      '<button type="button" class="ui-icon-button" data-action="close-modal" aria-label="Close dialog">' +
      Icons.icon("close", 18) +
      "</button>" +
      "</header>" +
      bodyHtml +
      "</div>" +
      "</div>" +
      "</div>";

    if (shell) shell.setAttribute("inert", "");
    host.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(function () {
      host.classList.add("is-open");
      /* Focus first sensible interactive field on desktop (avoid surprise mobile keyboard) */
      const isFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
      const firstTarget = isFinePointer
        ? host.querySelector("input:not([type=hidden]), select, textarea, button[data-action='close-modal']")
        : host.querySelector("button[data-action='close-modal']");
      if (firstTarget) firstTarget.focus();
    });
  }

  /* ─────────────────────────────
     Main Render Orchestrator
     ───────────────────────────── */
  function renderWorkspace(animateView) {
    const main = document.getElementById("crm-main");
    if (!main) return;

    if (ui.view === "deals") {
      main.innerHTML = '<div class="crm-page">' + renderDealsView(Boolean(animateView)) + "</div>";
      document.title = "Deals pipeline \u2014 Kestrel CRM";
    } else if (ui.view === "contact") {
      main.innerHTML = '<div class="crm-page">' + renderContactDossierView(Boolean(animateView)) + "</div>";
      const c = getContact(ui.contactId);
      document.title = (c ? c.name + " \u2014 " : "") + "Kestrel CRM";
    } else {
      main.innerHTML = '<div class="crm-page">' + renderContactsView(Boolean(animateView)) + "</div>";
      document.title = "Contacts \u2014 Kestrel CRM";
    }
  }

  function renderAll(animateView) {
    renderNav();
    renderWorkspace(Boolean(animateView));
    syncMobileNavDom();
  }

  /* ─────────────────────────────
     Mutations & Form Handlers
     ───────────────────────────── */
  function handleSaveContact(form) {
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const role = String(fd.get("role") || "").trim();
    const company = String(fd.get("company") || "").trim();
    const city = String(fd.get("city") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const status = String(fd.get("status") || "prospect");
    const ownerId = String(fd.get("ownerId") || "rep-maren");
    const nextFollowUp = String(fd.get("nextFollowUp") || "");
    const nextFollowUpNote = String(fd.get("nextFollowUpNote") || "").trim();
    const equipmentFocus = String(fd.get("equipmentFocus") || "").trim();

    /* Clear prior field errors */
    form.querySelectorAll(".is-invalid").forEach(function (el) {
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    });
    form.querySelectorAll("[data-error-for]").forEach(function (el) {
      el.textContent = "";
    });

    const errors = {};
    if (!name) errors.name = "Enter the contact\u2019s full name.";
    if (!company) errors.company = "Enter the company name.";
    if (!email) {
      errors.email = "Enter an email address.";
    } else if (email.indexOf("@") === -1 || email.indexOf(".") === -1) {
      errors.email = "Email must include @ and a domain.";
    }

    const errorKeys = Object.keys(errors);
    if (errorKeys.length > 0) {
      errorKeys.forEach(function (field) {
        const input = form.querySelector('[name="' + field + '"]');
        const msg = form.querySelector('[data-error-for="' + field + '"]');
        if (input) {
          input.classList.add("is-invalid");
          input.setAttribute("aria-invalid", "true");
        }
        if (msg) msg.textContent = errors[field];
      });
      const firstBad = form.querySelector(".is-invalid");
      if (firstBad) firstBad.focus();
      return;
    }

    const existing = ui.modal && ui.modal.contactId ? getContact(ui.modal.contactId) : null;
    if (existing) {
      existing.name = name;
      existing.initials = Data.makeInitials(name);
      existing.role = role || "Contact";
      existing.company = company;
      existing.city = city;
      existing.email = email;
      existing.phone = phone;
      existing.status = status;
      existing.ownerId = ownerId;
      existing.nextFollowUp = nextFollowUp;
      existing.nextFollowUpNote = nextFollowUpNote;
      existing.nextFollowUpDone = false;
      existing.equipmentFocus = equipmentFocus;

      /* Keep linked deal company names synchronized */
      state.deals.forEach(function (d) {
        if (d.contactId === existing.id) {
          d.company = company;
        }
      });

      persist();
      closeModal();
      renderAll();
      showToast("Saved changes for " + existing.name + ".");
    } else {
      const id = "c-" + Date.now().toString(36);
      const newContact = {
        id: id,
        name: name,
        initials: Data.makeInitials(name),
        tone: Data.pickTone(name),
        role: role || "Contact",
        company: company,
        city: city,
        email: email,
        phone: phone,
        status: status,
        ownerId: ownerId,
        source: "Manual entry",
        companySize: "",
        equipmentFocus: equipmentFocus,
        billingTerms: "",
        background: "",
        nextFollowUp: nextFollowUp,
        nextFollowUpNote: nextFollowUpNote,
        nextFollowUpDone: false,
        lastContacted: Data.offsetDateISO(0),
        createdAt: Data.offsetDateISO(0)
      };
      state.contacts.unshift(newContact);
      ui.contactId = id;
      persist();
      closeModal();
      navigate("#contact/" + encodeURIComponent(id));
      showToast("Added " + newContact.name + " to contacts.");
    }
  }

  function handleSaveDeal(form) {
    const fd = new FormData(form);
    const title = String(fd.get("title") || "").trim();
    const rawAmount = String(fd.get("amount") || "").replace(/[$,\s]/g, "");
    const amount = Number(rawAmount);
    const stage = String(fd.get("stage") || "qualified");
    const contactId = String(fd.get("contactId") || "");
    const ownerId = String(fd.get("ownerId") || "rep-maren");
    const closeDate = String(fd.get("closeDate") || Data.offsetDateISO(21));
    const nextStep = String(fd.get("nextStep") || "").trim();

    form.querySelectorAll(".is-invalid").forEach(function (el) {
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    });
    form.querySelectorAll("[data-error-for]").forEach(function (el) {
      el.textContent = "";
    });

    const errors = {};
    if (!title) errors.title = "Enter a descriptive deal name.";
    if (!rawAmount || !Number.isFinite(amount) || amount <= 0) {
      errors.amount = "Enter a deal value greater than $0.";
    }

    const errorKeys = Object.keys(errors);
    if (errorKeys.length > 0) {
      errorKeys.forEach(function (field) {
        const input = form.querySelector('[name="' + field + '"]');
        const msg = form.querySelector('[data-error-for="' + field + '"]');
        if (input) {
          input.classList.add("is-invalid");
          input.setAttribute("aria-invalid", "true");
        }
        if (msg) msg.textContent = errors[field];
      });
      const firstBad = form.querySelector(".is-invalid");
      if (firstBad) firstBad.focus();
      return;
    }

    const contact = getContact(contactId);
    const company = contact ? contact.company : "Unassigned account";
    const existing = ui.modal && ui.modal.dealId
      ? state.deals.find(function (d) { return d.id === ui.modal.dealId; })
      : null;

    if (existing) {
      const stageChanged = existing.stage !== stage;
      existing.title = title;
      existing.amount = Math.round(amount);
      existing.stage = stage;
      existing.contactId = contactId;
      existing.company = company;
      existing.ownerId = ownerId;
      existing.closeDate = closeDate;
      existing.nextStep = nextStep;
      if (stageChanged) existing.daysInStage = 0;

      persist();
      closeModal();
      renderAll();
      showToast("Updated \u201C" + existing.title + "\u201D.");
    } else {
      const newDeal = {
        id: "d-" + Date.now().toString(36),
        title: title,
        contactId: contactId,
        company: company,
        amount: Math.round(amount),
        stage: stage,
        ownerId: ownerId,
        closeDate: closeDate,
        daysInStage: 0,
        nextStep: nextStep
      };
      state.deals.unshift(newDeal);
      persist();
      closeModal();
      renderAll();
      showToast("Created deal \u201C" + newDeal.title + "\u201D (" + formatMoney(newDeal.amount) + ").");
    }
  }

  function handleAddActivity(form) {
    const contact = getContact(ui.contactId);
    if (!contact) return;

    const textarea = form.querySelector("#crm-activity-body");
    const errorEl = form.querySelector("#crm-activity-error");
    const outcomeInput = form.querySelector('input[name="outcome"]');
    const dateInput = form.querySelector('input[name="nextFollowUp"]');

    const body = textarea ? textarea.value.trim() : "";
    if (!body) {
      if (textarea) {
        textarea.classList.add("is-invalid");
        textarea.setAttribute("aria-invalid", "true");
        textarea.focus();
      }
      if (errorEl) errorEl.textContent = "Write a brief summary before logging this activity.";
      return;
    }

    const newAct = {
      id: "a-" + Date.now().toString(36),
      contactId: contact.id,
      type: ui.composerType,
      authorId: "rep-maren",
      createdAt: new Date().toISOString(),
      outcome: outcomeInput ? outcomeInput.value.trim() : "",
      body: body
    };

    state.activities.unshift(newAct);
    contact.lastContacted = Data.offsetDateISO(0);

    if (dateInput && dateInput.value && dateInput.value !== contact.nextFollowUp) {
      contact.nextFollowUp = dateInput.value;
      contact.nextFollowUpDone = false;
    }

    persist();
    renderAll();

    const kindWord =
      ui.composerType === "call"
        ? "Call"
        : ui.composerType === "email"
          ? "Email"
          : ui.composerType === "meeting"
            ? "Meeting"
            : "Note";
    showToast(kindWord + " logged on " + contact.name + "\u2019s timeline.");
  }

  function moveDealToStage(dealId, stageId) {
    const deal = state.deals.find(function (d) { return d.id === dealId; });
    if (!deal || deal.stage === stageId) {
      ui.openMenuId = null;
      renderAll();
      return;
    }
    const prevStage = deal.stage;
    const prevDays = deal.daysInStage;
    const stageMeta = Data.getStage(stageId);

    deal.stage = stageId;
    deal.daysInStage = 0;
    ui.openMenuId = null;
    persist();
    renderAll();

    showToast("Moved \u201C" + deal.title + "\u201D to " + stageMeta.label + ".", {
      onUndo: function () {
        deal.stage = prevStage;
        deal.daysInStage = prevDays;
        persist();
        renderAll();
        showToast("Restored deal to " + Data.getStage(prevStage).label + ".");
      }
    });
  }

  function copyValue(value, buttonEl, label) {
    function markCopied() {
      if (buttonEl) {
        buttonEl.classList.add("is-copied");
        buttonEl.setAttribute("aria-pressed", "true");
        buttonEl.innerHTML = Icons.icon("check", 13) + "<span>Copied</span>";
        window.setTimeout(function () {
          if (document.body.contains(buttonEl)) {
            buttonEl.classList.remove("is-copied");
            buttonEl.setAttribute("aria-pressed", "false");
            buttonEl.innerHTML = Icons.icon("copy", 13) + "<span>Copy</span>";
          }
        }, 2000);
      } else {
        showToast((label || "Value") + " copied to clipboard.");
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(markCopied).catch(function () {
        fallbackCopy(value);
        markCopied();
      });
    } else {
      fallbackCopy(value);
      markCopied();
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_err) {
      /* Ignore fallback failure */
    }
    document.body.removeChild(ta);
  }

  function handleExportContacts(btnEl) {
    const filtered = getFilteredContacts();
    if (filtered.length === 0 || !btnEl || btnEl.disabled) return;

    /* Loading state: preserve width, prevent duplicate clicks, pair ARIA busy */
    btnEl.classList.add("is-loading");
    btnEl.setAttribute("aria-busy", "true");
    btnEl.disabled = true;
    const spinnerWrap = document.createElement("span");
    spinnerWrap.className = "ui-button__spinner";
    spinnerWrap.setAttribute("aria-hidden", "true");
    spinnerWrap.innerHTML = '<span class="ui-spinner"></span>';
    btnEl.appendChild(spinnerWrap);

    window.setTimeout(function () {
      try {
        const headers = ["Name", "Role", "Company", "City", "Email", "Phone", "Status", "Open Value (USD)", "Owner", "Next Follow-up"];
        const rows = filtered.map(function (c) {
          const rep = Data.getRep(c.ownerId);
          const statusMeta = Data.CONTACT_STATUSES[c.status] || Data.CONTACT_STATUSES.warm;
          const cells = [
            c.name,
            c.role,
            c.company,
            c.city,
            c.email,
            c.phone,
            statusMeta.label,
            String(getContactOpenValue(c.id)),
            rep.name,
            c.nextFollowUp || ""
          ];
          return cells
            .map(function (val) {
              return '"' + String(val || "").replace(/"/g, '""') + '"';
            })
            .join(",");
        });
        const csv = [headers.join(",")].concat(rows).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "kestrel-contacts.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast(
          "Export ready. Downloaded " +
            filtered.length +
            (filtered.length === 1 ? " contact." : " contacts.")
        );
      } catch (_err) {
        showToast("Could not build CSV export in this browser.", { tone: "danger" });
      } finally {
        if (document.body.contains(btnEl)) {
          btnEl.classList.remove("is-loading");
          btnEl.removeAttribute("aria-busy");
          btnEl.disabled = false;
          if (spinnerWrap.parentNode === btnEl) btnEl.removeChild(spinnerWrap);
        }
      }
    }, 240);
  }

  /* ─────────────────────────────
     Event Delegation
     ───────────────────────────── */
  function bindEvents() {
    /* Track keyboard vs pointer modality so keyboard-triggered changes are instant (0ms) */
    document.addEventListener("keydown", function (e) {
      if (e.key === "Tab" || e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        document.documentElement.classList.add("crm-input--keyboard");
      }

      /* Escape closes open menus, modals, or mobile drawer */
      if (e.key === "Escape") {
        if (ui.modal) {
          e.preventDefault();
          closeModal();
          return;
        }
        if (ui.openMenuId) {
          e.preventDefault();
          const prevMenuId = ui.openMenuId;
          ui.openMenuId = null;
          renderWorkspace();
          const trigger = document.querySelector('[data-menu-id="' + prevMenuId + '"]');
          if (trigger) trigger.focus();
          return;
        }
        if (ui.mobileNavOpen) {
          e.preventDefault();
          closeMobileNav(true);
        }
      }

      /* Keyboard navigation inside open dropdown menu */
      if (ui.openMenuId && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End")) {
        const panel = document.querySelector(".ui-menu__panel.is-open");
        if (panel) {
          const items = Array.prototype.slice.call(panel.querySelectorAll(".ui-menu__item"));
          if (items.length > 0) {
            e.preventDefault();
            const currentIdx = items.indexOf(document.activeElement);
            let nextIdx = 0;
            if (e.key === "ArrowDown") nextIdx = currentIdx < items.length - 1 ? currentIdx + 1 : 0;
            else if (e.key === "ArrowUp") nextIdx = currentIdx > 0 ? currentIdx - 1 : items.length - 1;
            else if (e.key === "Home") nextIdx = 0;
            else if (e.key === "End") nextIdx = items.length - 1;
            items[nextIdx].focus();
          }
        }
      }

      /* Focus trap inside open modal */
      if (e.key === "Tab" && ui.modal) {
        const host = document.getElementById("crm-modal-host");
        if (!host) return;
        const focusables = host.querySelectorAll(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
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

      /* Quick "/" shortcut focuses contact search on Contacts view */
      if (e.key === "/" && !ui.modal && ui.view === "contacts") {
        const tag = (document.activeElement && document.activeElement.tagName) || "";
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          const searchEl = document.getElementById("crm-contact-search");
          if (searchEl) {
            e.preventDefault();
            searchEl.focus();
          }
        }
      }

      /* Cmd/Ctrl + Enter submits inline activity composer */
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        const target = e.target;
        if (target && target.id === "crm-activity-body") {
          const form = target.closest("form");
          if (form) {
            e.preventDefault();
            handleAddActivity(form);
          }
        }
      }
    });

    document.addEventListener("pointerdown", function () {
      document.documentElement.classList.remove("crm-input--keyboard");
    });

    /* Click delegation */
    document.addEventListener("click", function (e) {
      const actionEl = e.target.closest("[data-action]");

      /* Close open dropdown menu when clicking outside */
      if (ui.openMenuId && !e.target.closest(".ui-menu")) {
        ui.openMenuId = null;
        renderWorkspace();
      }

      if (!actionEl) return;
      const action = actionEl.getAttribute("data-action");

      switch (action) {
        case "open-mobile-nav":
          openMobileNav();
          break;
        case "close-mobile-nav":
          closeMobileNav(true);
          break;
        case "toggle-theme":
          toggleTheme();
          break;
        case "reset-demo":
          state = Data.resetState();
          ui.contactId = state.selectedContactId;
          ui.search = "";
          ui.ownerFilter = "all";
          ui.statusFilter = "all";
          ui.dealsOwnerFilter = "all";
          ui.stalledOnly = false;
          renderAll();
          showToast("Demo data restored to initial state.");
          break;
        case "filter-overdue":
          ui.statusFilter = "overdue";
          ui.search = "";
          ui.ownerFilter = "all";
          navigate("#contacts");
          break;
        case "clear-search":
          ui.search = "";
          renderWorkspace();
          {
            const input = document.getElementById("crm-contact-search");
            if (input) input.focus();
          }
          break;
        case "clear-contact-filters":
          ui.search = "";
          ui.ownerFilter = "all";
          ui.statusFilter = "all";
          renderWorkspace();
          break;
        case "export-contacts":
          handleExportContacts(actionEl);
          break;
        case "toggle-stalled":
          ui.stalledOnly = !ui.stalledOnly;
          renderWorkspace();
          break;
        case "open-add-contact":
          openModal({ type: "contact", contactId: null });
          break;
        case "open-edit-contact":
          openModal({ type: "contact", contactId: ui.contactId });
          break;
        case "open-delete-contact":
          openModal({ type: "delete-contact", contactId: ui.contactId });
          break;
        case "open-add-deal":
          openModal({
            type: "deal",
            dealId: null,
            contactId: actionEl.getAttribute("data-contact-id") || null
          });
          break;
        case "open-deal":
          openModal({ type: "deal", dealId: actionEl.getAttribute("data-deal-id") });
          break;
        case "confirm-delete-deal":
          openModal({ type: "delete-deal", dealId: actionEl.getAttribute("data-deal-id") });
          break;
        case "execute-delete-deal": {
          const dealId = actionEl.getAttribute("data-deal-id");
          const idx = state.deals.findIndex(function (d) { return d.id === dealId; });
          if (idx !== -1) {
            const removed = state.deals.splice(idx, 1)[0];
            persist();
            closeModal();
            renderAll();
            showToast("Deleted deal \u201C" + removed.title + "\u201D.", {
              tone: "warning",
              onUndo: function () {
                state.deals.splice(idx, 0, removed);
                persist();
                renderAll();
                showToast("Restored deal \u201C" + removed.title + "\u201D.");
              }
            });
          }
          break;
        }
        case "execute-delete-contact": {
          const cId = actionEl.getAttribute("data-contact-id");
          const cIdx = state.contacts.findIndex(function (c) { return c.id === cId; });
          if (cIdx !== -1) {
            const removedContact = state.contacts.splice(cIdx, 1)[0];
            const removedDeals = state.deals.filter(function (d) { return d.contactId === cId; });
            const removedActs = state.activities.filter(function (a) { return a.contactId === cId; });
            state.deals = state.deals.filter(function (d) { return d.contactId !== cId; });
            state.activities = state.activities.filter(function (a) { return a.contactId !== cId; });
            ui.contactId = state.contacts[0] ? state.contacts[0].id : "";
            persist();
            closeModal();
            navigate("#contacts");
            showToast("Deleted " + removedContact.name + ".", {
              tone: "warning",
              onUndo: function () {
                state.contacts.splice(cIdx, 0, removedContact);
                state.deals = removedDeals.concat(state.deals);
                state.activities = removedActs.concat(state.activities);
                ui.contactId = removedContact.id;
                persist();
                navigate("#contact/" + encodeURIComponent(removedContact.id));
                showToast("Restored " + removedContact.name + ".");
              }
            });
          }
          break;
        }
        case "jump-to-contact": {
          const targetContactId = actionEl.getAttribute("data-contact-id");
          closeModal();
          if (targetContactId) {
            navigate("#contact/" + encodeURIComponent(targetContactId));
          }
          break;
        }
        case "close-modal":
          closeModal();
          break;
        case "toggle-menu": {
          const mId = actionEl.getAttribute("data-menu-id");
          const opening = ui.openMenuId !== mId;
          ui.openMenuId = opening ? mId : null;
          renderWorkspace();
          if (opening && document.documentElement.classList.contains("crm-input--keyboard")) {
            const firstItem = document.querySelector(".ui-menu__panel.is-open .ui-menu__item");
            if (firstItem) firstItem.focus();
          }
          break;
        }
        case "move-deal-stage":
          moveDealToStage(
            actionEl.getAttribute("data-deal-id"),
            actionEl.getAttribute("data-stage-id")
          );
          break;
        case "focus-composer": {
          const composerArea = document.getElementById("crm-activity-body");
          if (composerArea) {
            const prefersReduced =
              window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            composerArea.scrollIntoView({
              behavior: prefersReduced ? "auto" : "smooth",
              block: "center"
            });
            composerArea.focus();
          }
          break;
        }
        case "set-composer-type":
          ui.composerType = actionEl.getAttribute("data-composer-type") || "note";
          renderWorkspace();
          {
            const ta = document.getElementById("crm-activity-body");
            if (ta) ta.focus();
          }
          break;
        case "set-timeline-filter":
          ui.timelineFilter = actionEl.getAttribute("data-timeline-filter") || "all";
          renderWorkspace();
          break;
        case "toggle-followup-done": {
          const c = getContact(ui.contactId);
          if (c) {
            c.nextFollowUpDone = !c.nextFollowUpDone;
            persist();
            renderAll();
            showToast(
              c.nextFollowUpDone
                ? "Follow-up marked complete."
                : "Follow-up reopened."
            );
          }
          break;
        }
        case "delete-activity": {
          const actId = actionEl.getAttribute("data-activity-id");
          const aIdx = state.activities.findIndex(function (a) { return a.id === actId; });
          if (aIdx !== -1) {
            const removedAct = state.activities.splice(aIdx, 1)[0];
            persist();
            renderWorkspace();
            showToast("Removed activity entry.", {
              tone: "warning",
              onUndo: function () {
                state.activities.splice(aIdx, 0, removedAct);
                persist();
                renderWorkspace();
                showToast("Activity entry restored.");
              }
            });
          }
          break;
        }
        case "copy-inline":
          copyValue(actionEl.getAttribute("data-copy-value") || "", actionEl);
          break;
        case "copy-text":
          ui.openMenuId = null;
          renderWorkspace();
          copyValue(
            actionEl.getAttribute("data-copy-value") || "",
            null,
            actionEl.getAttribute("data-copy-label")
          );
          break;
        case "toast-undo":
          if (typeof ui.undoPayload === "function") {
            const fn = ui.undoPayload;
            ui.undoPayload = null;
            fn();
          }
          break;
        default:
          break;
      }
    });

    /* Input & Select controls */
    document.addEventListener("input", function (e) {
      const control = e.target.getAttribute("data-control");
      if (control === "contact-search") {
        ui.search = e.target.value;
        const filtered = getFilteredContacts();
        const resultsEl = document.getElementById("crm-contacts-results");
        const countEl = document.getElementById("crm-contacts-count");
        const clearWrap = document.getElementById("crm-search-clear-wrap");
        if (resultsEl) {
          resultsEl.innerHTML = renderContactsResultsHtml(filtered);
        }
        if (countEl) {
          countEl.textContent = filtered.length + " of " + state.contacts.length + " contacts";
        }
        if (clearWrap) {
          clearWrap.innerHTML = ui.search
            ? '<button type="button" class="ui-icon-button" data-action="clear-search" aria-label="Clear search">' +
              Icons.icon("close", 14) +
              "</button>"
            : "";
        }
        const exportBtn = document.getElementById("crm-export-btn");
        if (exportBtn) {
          const noRows = filtered.length === 0;
          exportBtn.disabled = noRows;
          exportBtn.classList.toggle("is-disabled", noRows);
          if (noRows) {
            exportBtn.setAttribute("aria-disabled", "true");
          } else {
            exportBtn.removeAttribute("aria-disabled");
          }
        }
      }
    });

    document.addEventListener("change", function (e) {
      const control = e.target.getAttribute("data-control");
      if (control === "contact-owner") {
        ui.ownerFilter = e.target.value;
        renderWorkspace();
      } else if (control === "contact-status") {
        ui.statusFilter = e.target.value;
        renderWorkspace();
      } else if (control === "contact-sort") {
        ui.sortBy = e.target.value;
        renderWorkspace();
      } else if (control === "deals-owner") {
        ui.dealsOwnerFilter = e.target.value;
        renderWorkspace();
      } else if (control === "switch-contact") {
        navigate("#contact/" + encodeURIComponent(e.target.value));
      }
    });

    /* Form submissions */
    document.addEventListener("submit", function (e) {
      const formType = e.target.getAttribute("data-form");
      if (!formType) return;
      e.preventDefault();
      if (formType === "save-contact") {
        handleSaveContact(e.target);
      } else if (formType === "save-deal") {
        handleSaveDeal(e.target);
      } else if (formType === "activity-composer") {
        handleAddActivity(e.target);
      }
    });

    /* Pipeline HTML5 Drag-and-Drop */
    document.addEventListener("dragstart", function (e) {
      const card = e.target.closest("[data-deal-card]");
      if (!card) return;
      ui.draggingDealId = card.getAttribute("data-deal-card");
      card.classList.add("crm-deal-card--dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", ui.draggingDealId);
      }
    });

    document.addEventListener("dragend", function () {
      ui.draggingDealId = null;
      document.querySelectorAll(".crm-deal-card--dragging").forEach(function (el) {
        el.classList.remove("crm-deal-card--dragging");
      });
      document.querySelectorAll(".crm-pipeline-lane--accepting").forEach(function (el) {
        el.classList.remove("crm-pipeline-lane--accepting");
      });
    });

    document.addEventListener("dragover", function (e) {
      const lane = e.target.closest("[data-stage-lane]");
      if (!lane || !ui.draggingDealId) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
      document.querySelectorAll(".crm-pipeline-lane--accepting").forEach(function (el) {
        if (el !== lane) el.classList.remove("crm-pipeline-lane--accepting");
      });
      lane.classList.add("crm-pipeline-lane--accepting");
    });

    document.addEventListener("drop", function (e) {
      const lane = e.target.closest("[data-stage-lane]");
      if (!lane) return;
      e.preventDefault();
      const dealId = ui.draggingDealId || (e.dataTransfer && e.dataTransfer.getData("text/plain"));
      const stageId = lane.getAttribute("data-stage-lane");
      lane.classList.remove("crm-pipeline-lane--accepting");
      if (dealId && stageId) {
        moveDealToStage(dealId, stageId);
      }
    });

    /* Keep mobile nav drawer ARIA state synced across viewport resizes */
    if (window.matchMedia) {
      const mobileMq = window.matchMedia("(max-width: 56rem)");
      const handleMqChange = function () {
        if (!mobileMq.matches && ui.mobileNavOpen) {
          ui.mobileNavOpen = false;
        }
        syncMobileNavDom();
      };
      if (typeof mobileMq.addEventListener === "function") {
        mobileMq.addEventListener("change", handleMqChange);
      } else if (typeof mobileMq.addListener === "function") {
        mobileMq.addListener(handleMqChange);
      }
    }

    /* Hash changes (browser Back/Forward) */
    window.addEventListener("hashchange", function () {
      parseHash();
      renderAll(true);
      window.scrollTo({ top: 0 });
    });
  }

  /* ─────────────────────────────
     Bootstrap
     ───────────────────────────── */
  function init() {
    initTheme();
    parseHash();
    bindEvents();
    renderAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

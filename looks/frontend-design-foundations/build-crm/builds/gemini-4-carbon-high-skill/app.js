(function () {
  "use strict";

  /* ========================================================================
     UNIFORM ICON SET (20x20 grid, 1.75px stroke, matched to Plus Jakarta 500)
     ======================================================================== */
  var ICONS = {
    pipeline:
      '<svg class="crm-nav__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3" width="4" height="11" rx="1"/><rect x="8" y="3" width="4" height="14" rx="1"/><rect x="13.5" y="3" width="4" height="8" rx="1"/></svg>',
    contacts:
      '<svg class="crm-nav__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="6.5" r="2.75"/><path d="M2.75 16.25c0-2.5 2.1-4.25 4.75-4.25s4.75 1.75 4.75 4.25"/><circle cx="13.75" cy="7.25" r="2"/><path d="M14.25 12.25c1.8.25 3 1.55 3 3.5"/></svg>',
    person:
      '<svg class="crm-nav__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="6.5" r="3"/><path d="M4 16.5c0-2.9 2.7-4.75 6-4.75s6 1.85 6 4.75"/></svg>',
    plus:
      '<svg class="ui-button__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4.25v11.5M4.25 10h11.5"/></svg>',
    search:
      '<svg class="ui-field__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="5.25"/><path d="M13 13l3.5 3.5"/></svg>',
    warning:
      '<svg class="ui-badge__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.25L17.25 16H2.75L10 3.25z"/><path d="M10 8.25v3.5M10 14h.01"/></svg>',
    check:
      '<svg class="ui-badge__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.25 10.5l3.75 3.75 7.75-8"/></svg>',
    spark:
      '<svg class="ui-badge__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="6.25"/><path d="M10 6.75v3.5l2.25 1.5"/></svg>',
    arrowLeft:
      '<svg class="ui-button__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.25 5.5L7.75 10l4.5 4.5"/></svg>',
    arrowRight:
      '<svg class="ui-button__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.75 5.5L12.25 10l-4.5 4.5"/></svg>',
    copy:
      '<svg class="ui-button__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="7" width="9.5" height="9.5" rx="1.5"/><path d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4 3h7a1.5 1.5 0 0 1 1.5 1.5V5"/></svg>',
    copied:
      '<svg class="ui-button__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5l4 4 8-8.5"/></svg>',
    close:
      '<svg class="ui-button__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>',
    sun:
      '<svg class="ui-button__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="3.5"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/></svg>',
    moon:
      '<svg class="ui-button__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 12.6A6.5 6.5 0 0 1 7.4 4.5a6.5 6.5 0 1 0 8.1 8.1z"/></svg>'
  };

  /* ========================================================================
     PIPELINE STAGES & TEAM DATA
     ======================================================================== */
  var STAGES = [
    { id: "qualified", label: "Qualified", probability: 0.2 },
    { id: "discovery", label: "Discovery", probability: 0.4 },
    { id: "proposal", label: "Proposal Sent", probability: 0.65 },
    { id: "negotiation", label: "Negotiation", probability: 0.85 },
    { id: "won", label: "Closed Won", probability: 1.0 }
  ];

  var TEAM = [
    { id: "ml", name: "Maya Lin", initials: "ML", role: "Account Executive" },
    { id: "tv", name: "Tomas Vega", initials: "TV", role: "Founding AE" },
    { id: "pn", name: "Priya Nair", initials: "PN", role: "Enterprise AE" },
    { id: "so", name: "Samira Okafor", initials: "SO", role: "Technical Sales" }
  ];

  /* ========================================================================
     INITIAL SALES LEDGER DATA
     ======================================================================== */
  var state = {
    route: "pipeline", // "pipeline" | "contacts" | "contact"
    activeContactId: "c-1",
    previousRoute: "contacts",
    darkMode: false,

    pipelineFilter: {
      query: "",
      owner: "all",
      staleOnly: false
    },

    contactsFilter: {
      query: "",
      status: "all",
      owner: "all",
      sort: "recent"
    },

    contactViewState: {
      composerType: "note",
      timelineFilter: "all",
      confirmingArchive: false,
      copiedChannel: null
    },

    draggedDealId: null,
    activeModal: null, // "deal" | "contact" | null
    modalTriggerEl: null,
    lastArchivedContact: null,

    contacts: [
      {
        id: "c-1",
        name: "Elena Rostova",
        initials: "ER",
        role: "VP of Fleet Operations",
        company: "Northwind Freight",
        email: "elena.rostova@northwindfreight.com",
        phone: "+1 (312) 555-0194",
        location: "Chicago, IL · CT",
        ownerId: "tv",
        buyingRole: "Economic buyer",
        status: "Active deal",
        lastTouchedLabel: "2 hours ago",
        lastTouchedOrder: 1,
        nextStep: "Legal redline review on MSA §8",
        procurementNote: "Requires SOC 2 Type II letter and Net-45 billing schedule.",
        archived: false,
        activities: [
          {
            id: "a-101",
            type: "call",
            author: "Tomas Vega",
            timestamp: "Today · 10:15 AM",
            outcome: "24 min call · Legal & billing terms aligned",
            body: "Walked Elena and Northwind controller Dan Cho through the revised annual seat commitment. Elena signed off on 140 refrigerated trailer nodes for Phase 1. Only remaining redline is capping liability at 2x annual fees; sending clean PDF by 4 PM."
          },
          {
            id: "a-102",
            type: "deal",
            author: "Tomas Vega",
            timestamp: "May 11 · 4:40 PM",
            outcome: "Stage moved: Proposal Sent → Negotiation",
            body: "Security questionnaire cleared by Northwind IT without exceptions. Procurement opened vendor onboarding ticket #NW-4481."
          },
          {
            id: "a-103",
            type: "note",
            author: "Samira Okafor",
            timestamp: "May 7 · 2:10 PM",
            outcome: "Pilot validation wrap-up",
            body: "Gate telemetry pilot in Joliet yard caught two compressor relay faults before departure, saving an estimated $38k spoiled produce load. Elena asked us to include that incident summary in her board memo."
          },
          {
            id: "a-104",
            type: "email",
            author: "Elena Rostova",
            timestamp: "May 2 · 9:05 AM",
            outcome: "Inbound email · Multi-depot pricing request",
            body: "Shared Q3 roll-out map covering Milwaukee, Detroit, and Columbus terminals. Requested volume tier breakdown if they expand from 140 to 320 trailers before November."
          }
        ]
      },
      {
        id: "c-2",
        name: "Marcus Vance",
        initials: "MV",
        role: "Director of Plant Engineering",
        company: "Halcyon Biologics",
        email: "m.vance@halcyonbio.io",
        phone: "+1 (617) 555-0148",
        location: "Cambridge, MA · ET",
        ownerId: "pn",
        buyingRole: "Technical champion",
        status: "Needs follow-up",
        lastTouchedLabel: "9 days ago",
        lastTouchedOrder: 7,
        nextStep: "Follow up on QA validation sign-off",
        procurementNote: "21 CFR Part 11 audit trail documentation attached to quote.",
        archived: false,
        activities: [
          {
            id: "a-201",
            type: "email",
            author: "Priya Nair",
            timestamp: "9 days ago",
            outcome: "Proposal delivered ($94,000/yr)",
            body: "Sent turnkey cleanroom differential-pressure monitoring proposal with 3-year price lock. Marcus noted QA Director was traveling in Basel through Friday; needs a crisp check-in call."
          },
          {
            id: "a-202",
            type: "call",
            author: "Samira Okafor",
            timestamp: "16 days ago",
            outcome: "38 min technical architecture review",
            body: "Confirmed OPC-UA bridge reads their existing Siemens PLC tags at 1Hz without opening inbound firewall ports."
          }
        ]
      },
      {
        id: "c-3",
        name: "Claire Lindqvist",
        initials: "CL",
        role: "Head of Grid Reliability",
        company: "Vespera Energy",
        email: "claire@vesperagrid.se",
        phone: "+46 8 555 02 19",
        location: "Stockholm · CET",
        ownerId: "ml",
        buyingRole: "Decision maker",
        status: "Active deal",
        lastTouchedLabel: "Yesterday",
        lastTouchedOrder: 2,
        nextStep: "Live substation fault replay with ops leads",
        procurementNote: "EU data residency (Frankfurt region) mandatory.",
        archived: false,
        activities: [
          {
            id: "a-301",
            type: "call",
            author: "Maya Lin",
            timestamp: "Yesterday · 9:30 AM",
            outcome: "Discovery call · Scoped 18 regional substations",
            body: "Claire's team currently reconciles breaker trip logs manually across three legacy SCADA exports. Scheduled a 45-minute fault replay workshop for Thursday with her two senior dispatchers."
          }
        ]
      },
      {
        id: "c-4",
        name: "Devon Brooks",
        initials: "DB",
        role: "Chief Operating Officer",
        company: "Quarry Cloud Logistics",
        email: "dbrooks@quarrycloud.com",
        phone: "+1 (415) 555-0172",
        location: "Oakland, CA · PT",
        ownerId: "tv",
        buyingRole: "Economic buyer",
        status: "Needs follow-up",
        lastTouchedLabel: "11 days ago",
        lastTouchedOrder: 8,
        nextStep: "Unblock CFO budget freeze question",
        procurementNote: "Prefers quarterly billing during first 6 months.",
        archived: false,
        activities: [
          {
            id: "a-401",
            type: "note",
            author: "Tomas Vega",
            timestamp: "11 days ago",
            outcome: "Contract redlines paused",
            body: "Devon texted that Q2 warehouse consolidation pulled CFO attention for a week. Need to propose a phased July 1 start date so signature stays in May."
          }
        ]
      },
      {
        id: "c-5",
        name: "Kenji Takahashi",
        initials: "KT",
        role: "Principal Automation Architect",
        company: "Kova Robotics",
        email: "ktakahashi@kovarobotics.jp",
        phone: "+1 (206) 555-0133",
        location: "Seattle, WA · PT",
        ownerId: "so",
        buyingRole: "Technical evaluator",
        status: "Champion",
        lastTouchedLabel: "3 days ago",
        lastTouchedOrder: 4,
        nextStep: "Send SDK benchmark repo & pricing tiers",
        procurementNote: "Engineering-led purchase up to $50k on VP card or PO.",
        archived: false,
        activities: [
          {
            id: "a-501",
            type: "note",
            author: "Samira Okafor",
            timestamp: "3 days ago",
            outcome: "Inbound benchmark request",
            body: "Kenji tested our Rust telemetry agent on ARM64 warehouse bots and saw 40% lower memory overhead than their homegrown collector."
          }
        ]
      },
      {
        id: "c-6",
        name: "Hannah Alverez",
        initials: "HA",
        role: "VP of Manufacturing",
        company: "Marrow & Co. Millworks",
        email: "halverez@marrowmill.com",
        phone: "+1 (503) 555-0161",
        location: "Portland, OR · PT",
        ownerId: "ml",
        buyingRole: "Economic buyer",
        status: "Customer",
        lastTouchedLabel: "4 days ago",
        lastTouchedOrder: 5,
        nextStep: "30-day onboarding health check",
        procurementNote: "Signed annual upfront PO #MM-908.",
        archived: false,
        activities: [
          {
            id: "a-601",
            type: "deal",
            author: "Maya Lin",
            timestamp: "4 days ago",
            outcome: "Closed Won · $29,000 ARR",
            body: "Countersigned order form received and all four kiln sensors online within 48 hours."
          }
        ]
      },
      {
        id: "c-7",
        name: "Tariq Mansour",
        initials: "TM",
        role: "VP of Supply Chain",
        company: "Sable Cold Storage",
        email: "tmansour@sablecold.com",
        phone: "+1 (404) 555-0189",
        location: "Atlanta, GA · ET",
        ownerId: "pn",
        buyingRole: "Decision maker",
        status: "Active deal",
        lastTouchedLabel: "2 days ago",
        lastTouchedOrder: 3,
        nextStep: "Walk facility managers through ROI model",
        procurementNote: "Comparing us against incumbent legacy cellular logger.",
        archived: false,
        activities: [
          {
            id: "a-701",
            type: "email",
            author: "Priya Nair",
            timestamp: "2 days ago",
            outcome: "Sent 3-site commercial quote ($46,000)",
            body: "Shared insurance deductible rebate worksheet showing 5.5-month payback across Savannah and Macon cold rooms."
          }
        ]
      },
      {
        id: "c-8",
        name: "Nadia Novak",
        initials: "NN",
        role: "Head of Trackside Systems",
        company: "Boreal Rail Corp",
        email: "n.novak@borealrail.ca",
        phone: "+1 (416) 555-0126",
        location: "Toronto, ON · ET",
        ownerId: "so",
        buyingRole: "Champion",
        status: "Active deal",
        lastTouchedLabel: "5 days ago",
        lastTouchedOrder: 6,
        nextStep: "Confirm offline sync demo in tunnel corridor",
        procurementNote: "Canadian Crown vendor questionnaire in progress.",
        archived: false,
        activities: [
          {
            id: "a-801",
            type: "call",
            author: "Samira Okafor",
            timestamp: "5 days ago",
            outcome: "Discovery workshop with field inspectors",
            body: "Field tablets go offline for up to 90 minutes in northern subdivisions; deterministic conflict resolution is their primary buying criterion."
          }
        ]
      }
    ],

    deals: [
      {
        id: "d-1",
        title: "Cold-Chain Telemetry Rollout",
        company: "Northwind Freight",
        contactId: "c-1",
        ownerId: "tv",
        value: 68000,
        stage: "negotiation",
        closeDate: "May 28",
        closingThisMonth: true,
        staleDays: 0,
        nextStep: "MSA §8 cap sign-off today"
      },
      {
        id: "d-2",
        title: "Cleanroom Batch Compliance Suite",
        company: "Halcyon Biologics",
        contactId: "c-2",
        ownerId: "pn",
        value: 94000,
        stage: "proposal",
        closeDate: "Jun 12",
        closingThisMonth: false,
        staleDays: 9,
        nextStep: "9d quiet · Call Marcus re: QA sign-off"
      },
      {
        id: "d-3",
        title: "Substation Fault Dispatch Licensing",
        company: "Vespera Energy",
        contactId: "c-3",
        ownerId: "ml",
        value: 120000,
        stage: "discovery",
        closeDate: "Jun 26",
        closingThisMonth: false,
        staleDays: 1,
        nextStep: "Fault replay workshop Thu"
      },
      {
        id: "d-4",
        title: "Multi-Depot Routing Core",
        company: "Quarry Cloud Logistics",
        contactId: "c-4",
        ownerId: "tv",
        value: 52000,
        stage: "negotiation",
        closeDate: "May 30",
        closingThisMonth: true,
        staleDays: 11,
        nextStep: "11d quiet · Send July 1 phased billing"
      },
      {
        id: "d-5",
        title: "Edge Firmware Telemetry Pack",
        company: "Kova Robotics",
        contactId: "c-5",
        ownerId: "so",
        value: 38500,
        stage: "qualified",
        closeDate: "Jul 10",
        closingThisMonth: false,
        staleDays: 3,
        nextStep: "Deliver ARM64 benchmark sheet"
      },
      {
        id: "d-6",
        title: "Kiln Moisture Ledger Annual",
        company: "Marrow & Co. Millworks",
        contactId: "c-6",
        ownerId: "ml",
        value: 29000,
        stage: "won",
        closeDate: "Closed May 10",
        closingThisMonth: true,
        staleDays: 0,
        nextStep: "Live in production"
      },
      {
        id: "d-7",
        title: "Ammonia Chiller Alerting Node",
        company: "Sable Cold Storage",
        contactId: "c-7",
        ownerId: "pn",
        value: 46000,
        stage: "proposal",
        closeDate: "May 29",
        closingThisMonth: true,
        staleDays: 2,
        nextStep: "Review insurer rebate math"
      },
      {
        id: "d-8",
        title: "Trackside Inspection Mobile Sync",
        company: "Boreal Rail Corp",
        contactId: "c-8",
        ownerId: "so",
        value: 76000,
        stage: "discovery",
        closeDate: "Jun 19",
        closingThisMonth: false,
        staleDays: 5,
        nextStep: "Offline tunnel sync demo"
      },
      {
        id: "d-9",
        title: "Yard Gate Sensor Pilot",
        company: "Northwind Freight",
        contactId: "c-1",
        ownerId: "tv",
        value: 14500,
        stage: "won",
        closeDate: "Closed Apr 22",
        closingThisMonth: false,
        staleDays: 0,
        nextStep: "Converting to fleet rollout"
      }
    ]
  };

  /* ========================================================================
     HELPERS
     ======================================================================== */
  var currencyFmt = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });

  function formatMoney(n) {
    return currencyFmt.format(n);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getOwner(ownerId) {
    for (var i = 0; i < TEAM.length; i++) {
      if (TEAM[i].id === ownerId) return TEAM[i];
    }
    return TEAM[0];
  }

  function getContact(contactId) {
    for (var i = 0; i < state.contacts.length; i++) {
      if (state.contacts[i].id === contactId) return state.contacts[i];
    }
    return null;
  }

  function getActiveContacts() {
    return state.contacts.filter(function (c) {
      return !c.archived;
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
        return sum + d.value;
      }, 0);
  }

  function getStageObj(stageId) {
    for (var i = 0; i < STAGES.length; i++) {
      if (STAGES[i].id === stageId) return STAGES[i];
    }
    return STAGES[0];
  }

  function getStageIndex(stageId) {
    for (var i = 0; i < STAGES.length; i++) {
      if (STAGES[i].id === stageId) return i;
    }
    return 0;
  }

  function makeInitials(name) {
    var parts = String(name).trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  var isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");

  /* ========================================================================
     ROUTING
     ======================================================================== */
  function parseHash() {
    var raw = window.location.hash.replace(/^#/, "");
    if (!raw || raw === "pipeline") {
      state.route = "pipeline";
      return;
    }
    if (raw === "contacts") {
      state.route = "contacts";
      return;
    }
    if (raw.indexOf("contact/") === 0) {
      var id = raw.slice("contact/".length);
      var found = getContact(id);
      if (found && !found.archived) {
        if (state.route !== "contact") {
          state.previousRoute = state.route;
        }
        state.route = "contact";
        state.activeContactId = id;
        state.contactViewState.confirmingArchive = false;
        return;
      }
    }
    state.route = "pipeline";
  }

  function navigateTo(hash, fromRoute) {
    if (fromRoute) {
      state.previousRoute = fromRoute;
    }
    if (window.location.hash === "#" + hash) {
      parseHash();
      renderApp();
    } else {
      window.location.hash = hash;
    }
  }

  /* ========================================================================
     TOAST ANNOUNCEMENTS (pauses when tab is hidden per app.md)
     ======================================================================== */
  var toastTimer = null;

  function showToast(message, actionLabel, onAction) {
    var toastEl = document.getElementById("crm-toast");
    var innerEl = document.getElementById("crm-toast-inner");
    if (!toastEl || !innerEl) return;

    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }

    var html = '<span>' + escapeHtml(message) + "</span>";
    if (actionLabel) {
      html +=
        '<button type="button" class="ui-button ui-button--compact" id="crm-toast-action">' +
        escapeHtml(actionLabel) +
        "</button>";
    }
    innerEl.innerHTML = html;
    toastEl.classList.add("is-visible");
    toastEl.setAttribute("aria-hidden", "false");

    if (actionLabel && onAction) {
      var btn = document.getElementById("crm-toast-action");
      if (btn) {
        btn.addEventListener("click", function () {
          onAction();
          hideToast();
        });
      }
    }

    var duration = actionLabel ? 5000 : 3200;
    function scheduleDismiss() {
      toastTimer = setTimeout(function () {
        if (document.hidden) {
          scheduleDismiss();
          return;
        }
        hideToast();
      }, duration);
    }
    scheduleDismiss();
  }

  function hideToast() {
    var toastEl = document.getElementById("crm-toast");
    if (!toastEl) return;
    toastEl.classList.remove("is-visible");
    toastEl.setAttribute("aria-hidden", "true");
  }

  /* ========================================================================
     RENDER NAVIGATION RAIL COUNTS & ACTIVE LINKS
     ======================================================================== */
  function renderNav() {
    var activeContacts = getActiveContacts();
    var openDealsCount = state.deals.filter(function (d) {
      var c = getContact(d.contactId);
      return (!c || !c.archived) && d.stage !== "won";
    }).length;

    var wonTotal = state.deals
      .filter(function (d) {
        return d.stage === "won";
      })
      .reduce(function (s, d) {
        return s + d.value;
      }, 0);
    var quotaTarget = 120000;
    var pct = Math.min(100, Math.round((wonTotal / quotaTarget) * 100));

    var navPipeline = document.getElementById("nav-link-pipeline");
    var navContacts = document.getElementById("nav-link-contacts");
    var countPipeline = document.getElementById("nav-count-pipeline");
    var countContacts = document.getElementById("nav-count-contacts");

    if (countPipeline) countPipeline.textContent = String(openDealsCount);
    if (countContacts) countContacts.textContent = String(activeContacts.length);

    if (navPipeline) {
      var isPipe = state.route === "pipeline";
      navPipeline.classList.toggle("is-current", isPipe);
      if (isPipe) navPipeline.setAttribute("aria-current", "page");
      else navPipeline.removeAttribute("aria-current");
    }

    if (navContacts) {
      var isCont = state.route === "contacts";
      navContacts.classList.toggle("is-current", isCont);
      if (isCont) navContacts.setAttribute("aria-current", "page");
      else navContacts.removeAttribute("aria-current");
    }

    /* Pinned key contacts in rail so 1-click access to single contact page is unmistakable */
    var pinnedList = document.getElementById("nav-pinned-contacts");
    if (pinnedList) {
      var pinnedIds = ["c-1", "c-2", "c-3"];
      var itemsHtml = "";
      for (var i = 0; i < pinnedIds.length; i++) {
        var c = getContact(pinnedIds[i]);
        if (!c || c.archived) continue;
        var isCurrent = state.route === "contact" && state.activeContactId === c.id;
        itemsHtml +=
          "<li>" +
          '<a href="#contact/' +
          escapeHtml(c.id) +
          '" class="crm-nav__link' +
          (isCurrent ? " is-current" : "") +
          '"' +
          (isCurrent ? ' aria-current="page"' : "") +
          ">" +
          '<span class="crm-nav__link-label">' +
          ICONS.person +
          "<span>" +
          escapeHtml(c.name) +
          "</span>" +
          "</span>" +
          '<span class="crm-nav__count">' +
          escapeHtml(c.company.split(" ")[0]) +
          "</span>" +
          "</a>" +
          "</li>";
      }
      pinnedList.innerHTML = itemsHtml;
    }

    var quotaLabel = document.getElementById("nav-quota-value");
    var quotaFill = document.getElementById("nav-quota-fill");
    if (quotaLabel) {
      quotaLabel.textContent = formatMoney(wonTotal) + " / " + formatMoney(quotaTarget);
    }
    if (quotaFill) {
      quotaFill.style.width = pct + "%";
    }

    var themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
      themeBtn.innerHTML =
        (state.darkMode ? ICONS.sun : ICONS.moon) +
        "<span>" +
        (state.darkMode ? "Limestone light" : "Obsidian dark") +
        "</span>";
      themeBtn.setAttribute("aria-pressed", state.darkMode ? "true" : "false");
    }
  }

  /* ========================================================================
     VIEW 1: DEALS PIPELINE
     ======================================================================== */
  function getVisibleDeals() {
    var q = state.pipelineFilter.query.trim().toLowerCase();
    return state.deals.filter(function (d) {
      var contact = getContact(d.contactId);
      if (contact && contact.archived) return false;
      if (state.pipelineFilter.owner !== "all" && d.ownerId !== state.pipelineFilter.owner) {
        return false;
      }
      if (state.pipelineFilter.staleOnly && (d.staleDays < 7 || d.stage === "won")) {
        return false;
      }
      if (q) {
        var contactName = contact ? contact.name.toLowerCase() : "";
        var match =
          d.title.toLowerCase().indexOf(q) !== -1 ||
          d.company.toLowerCase().indexOf(q) !== -1 ||
          contactName.indexOf(q) !== -1;
        if (!match) return false;
      }
      return true;
    });
  }

  function renderPipelineView(container) {
    var activeDeals = state.deals.filter(function (d) {
      var c = getContact(d.contactId);
      return !c || !c.archived;
    });

    var openPipeline = 0;
    var weightedForecast = 0;
    var closingMonthTotal = 0;
    var closingMonthCount = 0;
    var staleCount = 0;

    for (var i = 0; i < activeDeals.length; i++) {
      var deal = activeDeals[i];
      var stageObj = getStageObj(deal.stage);
      if (deal.stage !== "won") {
        openPipeline += deal.value;
        weightedForecast += Math.round(deal.value * stageObj.probability);
        if (deal.staleDays >= 7) staleCount++;
      }
      if (deal.closingThisMonth && deal.stage !== "won") {
        closingMonthTotal += deal.value;
        closingMonthCount++;
      }
    }

    var visibleDeals = getVisibleDeals();

    var ownerOptions = '<option value="all">All 4 team reps</option>';
    for (var t = 0; t < TEAM.length; t++) {
      ownerOptions +=
        '<option value="' +
        TEAM[t].id +
        '"' +
        (state.pipelineFilter.owner === TEAM[t].id ? " selected" : "") +
        ">" +
        escapeHtml(TEAM[t].name) +
        "</option>";
    }

    var columnsHtml = "";
    for (var s = 0; s < STAGES.length; s++) {
      var stage = STAGES[s];
      var stageDeals = visibleDeals.filter(function (d) {
        return d.stage === stage.id;
      });
      var stageSum = stageDeals.reduce(function (acc, d) {
        return acc + d.value;
      }, 0);

      var cardsHtml = "";
      if (stageDeals.length === 0) {
        cardsHtml =
          '<div class="pipeline-column__empty">' +
          (state.pipelineFilter.query || state.pipelineFilter.staleOnly || state.pipelineFilter.owner !== "all"
            ? "No matching deals in " + escapeHtml(stage.label)
            : "Drop a deal card here to move into " + escapeHtml(stage.label)) +
          "</div>";
      } else {
        for (var k = 0; k < stageDeals.length; k++) {
          var item = stageDeals[k];
          var contact = getContact(item.contactId);
          var owner = getOwner(item.ownerId);
          var isStale = item.staleDays >= 7 && item.stage !== "won";
          var stageIdx = getStageIndex(item.stage);
          var prevStage = stageIdx > 0 ? STAGES[stageIdx - 1] : null;
          var nextStage = stageIdx < STAGES.length - 1 ? STAGES[stageIdx + 1] : null;

          var statusBadge = "";
          if (isStale) {
            statusBadge =
              '<span class="ui-badge ui-badge--warning">' +
              ICONS.warning +
              "<span>Stale " +
              item.staleDays +
              "d</span></span>";
          } else if (item.stage === "won") {
            statusBadge =
              '<span class="ui-badge ui-badge--success">' +
              ICONS.check +
              "<span>Booked</span></span>";
          }

          cardsHtml +=
            '<div class="ui-surface ui-surface--elevation-1">' +
            '<article class="deal-card' +
            (isStale ? " deal-card--stale" : "") +
            '" draggable="true" data-deal-id="' +
            escapeHtml(item.id) +
            '" aria-grabbed="false">' +
            '<div class="deal-card__top">' +
            '<span class="deal-card__company">' +
            escapeHtml(item.company) +
            "</span>" +
            '<span class="deal-card__amount">' +
            formatMoney(item.value) +
            "</span>" +
            "</div>" +
            '<h3 class="deal-card__title">' +
            escapeHtml(item.title) +
            "</h3>" +
            '<div class="layout-cluster layout-cluster--between">' +
            (contact
              ? '<button type="button" class="deal-card__contact-btn" data-open-contact="' +
                escapeHtml(contact.id) +
                '">' +
                '<span class="ui-avatar ui-avatar--sm" aria-hidden="true">' +
                escapeHtml(contact.initials) +
                "</span>" +
                "<span>" +
                escapeHtml(contact.name) +
                "</span>" +
                "</button>"
              : "") +
            statusBadge +
            "</div>" +
            '<div class="deal-card__footer">' +
            '<span class="deal-card__next" title="' +
            escapeHtml(item.nextStep) +
            '">' +
            escapeHtml(item.nextStep) +
            "</span>" +
            '<div class="deal-card__controls">' +
            '<span class="ui-avatar ui-avatar--sm" title="Owner: ' +
            escapeHtml(owner.name) +
            '">' +
            escapeHtml(owner.initials) +
            "</span>" +
            '<button type="button" class="ui-button ui-button--compact' +
            (!prevStage ? " is-disabled" : "") +
            '"' +
            (!prevStage ? " disabled" : "") +
            ' data-move-deal="' +
            escapeHtml(item.id) +
            '" data-target-stage="' +
            (prevStage ? prevStage.id : "") +
            '" aria-label="' +
            (prevStage
              ? "Move " + escapeHtml(item.title) + " back to " + escapeHtml(prevStage.label)
              : "Already in first stage") +
            '">' +
            ICONS.arrowLeft +
            "</button>" +
            '<button type="button" class="ui-button ui-button--compact' +
            (!nextStage ? " is-disabled" : "") +
            '"' +
            (!nextStage ? " disabled" : "") +
            ' data-move-deal="' +
            escapeHtml(item.id) +
            '" data-target-stage="' +
            (nextStage ? nextStage.id : "") +
            '" aria-label="' +
            (nextStage
              ? "Advance " + escapeHtml(item.title) + " to " + escapeHtml(nextStage.label)
              : "Deal already closed won") +
            '">' +
            ICONS.arrowRight +
            "</button>" +
            "</div>" +
            "</div>" +
            "</article>" +
            "</div>";
        }
      }

      columnsHtml +=
        '<section class="pipeline-column" data-stage-column="' +
        stage.id +
        '" aria-label="' +
        escapeHtml(stage.label) +
        ' column">' +
        '<header class="pipeline-column__header">' +
        '<h2 class="pipeline-column__title">' +
        escapeHtml(stage.label) +
        '<span class="pipeline-column__count">' +
        stageDeals.length +
        "</span></h2>" +
        '<span class="pipeline-column__total">' +
        formatMoney(stageSum) +
        "</span>" +
        "</header>" +
        '<div class="pipeline-column__list">' +
        cardsHtml +
        "</div>" +
        "</section>";
    }

    container.innerHTML =
      '<div class="layout-stack">' +
      '<header class="crm-topbar">' +
      "<div>" +
      '<p class="crm-topbar__eyebrow">Q2 Revenue Ledger · May Cycle</p>' +
      '<h1 class="crm-topbar__title">Deals pipeline</h1>' +
      '<p class="crm-topbar__subtitle">Drag deals across stages or use arrow buttons on each card. Click any buyer to open their contact record.</p>' +
      "</div>" +
      '<div class="layout-cluster">' +
      '<button type="button" class="ui-button ui-button--ghost" data-switch-route="contacts">View all contacts</button>' +
      '<button type="button" class="ui-button ui-button--primary" id="open-new-deal-btn">' +
      ICONS.plus +
      "<span>Log new deal</span>" +
      "</button>" +
      "</div>" +
      "</header>" +
      '<section class="pipeline-summary" aria-label="Pipeline metrics">' +
      '<div class="pipeline-summary__item">' +
      '<span class="pipeline-summary__label">Open pipeline</span>' +
      '<span class="pipeline-summary__value">' +
      formatMoney(openPipeline) +
      "</span>" +
      '<span class="pipeline-summary__meta">' +
      activeDeals.filter(function (d) {
        return d.stage !== "won";
      }).length +
      " active opportunities</span>" +
      "</div>" +
      '<div class="pipeline-summary__item">' +
      '<span class="pipeline-summary__label">Weighted forecast</span>' +
      '<span class="pipeline-summary__value">' +
      formatMoney(weightedForecast) +
      "</span>" +
      '<span class="pipeline-summary__meta">Stage-adjusted expected ARR</span>' +
      "</div>" +
      '<div class="pipeline-summary__item">' +
      '<span class="pipeline-summary__label">Closing in May</span>' +
      '<span class="pipeline-summary__value">' +
      formatMoney(closingMonthTotal) +
      "</span>" +
      '<span class="pipeline-summary__meta">' +
      closingMonthCount +
      " deals scheduled this month</span>" +
      "</div>" +
      '<div class="pipeline-summary__item pipeline-summary__item--last">' +
      '<span class="pipeline-summary__label">Needs follow-up (&gt;7d quiet)</span>' +
      '<span class="pipeline-summary__value' +
      (staleCount > 0 ? " pipeline-summary__value--warning" : "") +
      '">' +
      staleCount +
      (staleCount === 1 ? " deal" : " deals") +
      "</span>" +
      '<span class="pipeline-summary__meta">Preattentive stall alert</span>' +
      "</div>" +
      "</section>" +
      '<div class="crm-filters">' +
      '<div class="crm-filters__search">' +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="pipeline-search-input">Filter deals, accounts, or buyers</label>' +
      '<div class="ui-field__control">' +
      ICONS.search +
      '<input class="ui-field__input ui-field__input--with-icon" id="pipeline-search-input" type="search" placeholder="Northwind, telemetry, Elena…" value="' +
      escapeHtml(state.pipelineFilter.query) +
      '">' +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="layout-cluster">' +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="pipeline-owner-select">Deal owner</label>' +
      '<div class="ui-field__control">' +
      '<select class="ui-field__select" id="pipeline-owner-select">' +
      ownerOptions +
      "</select>" +
      "</div>" +
      "</div>" +
      '<div class="ui-tabs" role="group" aria-label="Attention filter">' +
      '<button type="button" class="ui-tabs__tab' +
      (!state.pipelineFilter.staleOnly ? " is-selected" : "") +
      '" data-stale-toggle="all" aria-pressed="' +
      (!state.pipelineFilter.staleOnly ? "true" : "false") +
      '">All deals</button>' +
      '<button type="button" class="ui-tabs__tab' +
      (state.pipelineFilter.staleOnly ? " is-selected" : "") +
      '" data-stale-toggle="stale" aria-pressed="' +
      (state.pipelineFilter.staleOnly ? "true" : "false") +
      '">Stale &gt; 7d (' +
      staleCount +
      ")</button>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="pipeline-board" id="pipeline-board">' +
      columnsHtml +
      "</div>" +
      "</div>";

    bindPipelineEvents(container);
  }

  function bindPipelineEvents(container) {
    var newDealBtn = document.getElementById("open-new-deal-btn");
    if (newDealBtn) {
      newDealBtn.addEventListener("click", function () {
        openModal("deal", newDealBtn);
      });
    }

    var searchInput = document.getElementById("pipeline-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        state.pipelineFilter.query = e.target.value;
        var pos = e.target.selectionStart;
        renderPipelineView(container);
        var nextInput = document.getElementById("pipeline-search-input");
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    var ownerSelect = document.getElementById("pipeline-owner-select");
    if (ownerSelect) {
      ownerSelect.addEventListener("change", function (e) {
        state.pipelineFilter.owner = e.target.value;
        renderPipelineView(container);
      });
    }

    var staleBtns = container.querySelectorAll("[data-stale-toggle]");
    staleBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.pipelineFilter.staleOnly = btn.getAttribute("data-stale-toggle") === "stale";
        renderPipelineView(container);
      });
    });

    var switchRouteBtns = container.querySelectorAll("[data-switch-route]");
    switchRouteBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigateTo(btn.getAttribute("data-switch-route"), "pipeline");
      });
    });

    var contactBtns = container.querySelectorAll("[data-open-contact]");
    contactBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-open-contact");
        navigateTo("contact/" + cid, "pipeline");
      });
    });

    var moveBtns = container.querySelectorAll("[data-move-deal]");
    moveBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dealId = btn.getAttribute("data-move-deal");
        var targetStage = btn.getAttribute("data-target-stage");
        if (dealId && targetStage) {
          moveDealStage(dealId, targetStage);
        }
      });
    });

    /* Drag and drop on Deal Cards */
    var cards = container.querySelectorAll("[data-deal-id]");
    cards.forEach(function (card) {
      card.addEventListener("dragstart", function (e) {
        var id = card.getAttribute("data-deal-id");
        state.draggedDealId = id;
        card.classList.add("is-dragging");
        card.setAttribute("aria-grabbed", "true");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", id);
        }
      });

      card.addEventListener("dragend", function () {
        state.draggedDealId = null;
        card.classList.remove("is-dragging");
        card.setAttribute("aria-grabbed", "false");
        container.querySelectorAll("[data-stage-column]").forEach(function (col) {
          col.classList.remove("is-drop-target");
          col.removeAttribute("aria-dropeffect");
        });
      });
    });

    var columns = container.querySelectorAll("[data-stage-column]");
    columns.forEach(function (col) {
      col.addEventListener("dragover", function (e) {
        e.preventDefault();
        col.classList.add("is-drop-target");
        col.setAttribute("aria-dropeffect", "move");
      });

      col.addEventListener("dragleave", function (e) {
        if (!col.contains(e.relatedTarget)) {
          col.classList.remove("is-drop-target");
          col.removeAttribute("aria-dropeffect");
        }
      });

      col.addEventListener("drop", function (e) {
        e.preventDefault();
        col.classList.remove("is-drop-target");
        col.removeAttribute("aria-dropeffect");
        var dealId = state.draggedDealId || (e.dataTransfer && e.dataTransfer.getData("text/plain"));
        var stageId = col.getAttribute("data-stage-column");
        if (dealId && stageId) {
          moveDealStage(dealId, stageId);
        }
      });
    });
  }

  function moveDealStage(dealId, newStageId) {
    var targetDeal = null;
    for (var i = 0; i < state.deals.length; i++) {
      if (state.deals[i].id === dealId) {
        targetDeal = state.deals[i];
        break;
      }
    }
    if (!targetDeal || targetDeal.stage === newStageId) return;

    var oldStage = getStageObj(targetDeal.stage);
    var nextStage = getStageObj(newStageId);
    targetDeal.stage = newStageId;
    if (newStageId === "won") {
      targetDeal.staleDays = 0;
      targetDeal.nextStep = "Signed · Kickoff scheduled";
    }

    var contact = getContact(targetDeal.contactId);
    if (contact) {
      if (newStageId === "won") contact.status = "Customer";
      contact.lastTouchedLabel = "Just now";
      contact.lastTouchedOrder = 0;
      contact.activities.unshift({
        id: "a-" + Date.now(),
        type: "deal",
        author: getOwner(targetDeal.ownerId).name,
        timestamp: "Just now",
        outcome: "Stage moved: " + oldStage.label + " → " + nextStage.label,
        body: targetDeal.title + " (" + formatMoney(targetDeal.value) + ") updated to " + nextStage.label + "."
      });
    }

    renderApp();
    showToast(targetDeal.company + " moved to " + nextStage.label + ".");
  }

  /* ========================================================================
     VIEW 2: CONTACTS DIRECTORY LEDGER
     ======================================================================== */
  function getFilteredContacts() {
    var q = state.contactsFilter.query.trim().toLowerCase();
    var list = getActiveContacts().filter(function (c) {
      if (state.contactsFilter.status !== "all" && c.status !== state.contactsFilter.status) {
        return false;
      }
      if (state.contactsFilter.owner !== "all" && c.ownerId !== state.contactsFilter.owner) {
        return false;
      }
      if (q) {
        var hay = (c.name + " " + c.company + " " + c.role + " " + c.email).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (state.contactsFilter.sort === "value") {
        return getContactOpenValue(b.id) - getContactOpenValue(a.id);
      }
      if (state.contactsFilter.sort === "name") {
        return a.name.localeCompare(b.name);
      }
      return a.lastTouchedOrder - b.lastTouchedOrder;
    });

    return list;
  }

  function renderContactsView(container) {
    var filtered = getFilteredContacts();
    var allActive = getActiveContacts();
    var followUpCount = allActive.filter(function (c) {
      return c.status === "Needs follow-up";
    }).length;

    var ownerOptions = '<option value="all">All owners</option>';
    for (var i = 0; i < TEAM.length; i++) {
      ownerOptions +=
        '<option value="' +
        TEAM[i].id +
        '"' +
        (state.contactsFilter.owner === TEAM[i].id ? " selected" : "") +
        ">" +
        escapeHtml(TEAM[i].name) +
        "</option>";
    }

    var statuses = ["all", "Active deal", "Needs follow-up", "Champion", "Customer"];
    var statusLabels = {
      all: "All relationships",
      "Active deal": "Active deal",
      "Needs follow-up": "Needs follow-up (" + followUpCount + ")",
      Champion: "Champion",
      Customer: "Customer"
    };
    var statusOptions = "";
    for (var j = 0; j < statuses.length; j++) {
      var st = statuses[j];
      statusOptions +=
        '<option value="' +
        escapeHtml(st) +
        '"' +
        (state.contactsFilter.status === st ? " selected" : "") +
        ">" +
        escapeHtml(statusLabels[st]) +
        "</option>";
    }

    var tableOrEmpty = "";
    if (filtered.length === 0) {
      tableOrEmpty =
        '<div class="ui-empty">' +
        '<h2 class="ui-empty__title">No contacts match your current ledger filters</h2>' +
        '<p class="ui-empty__body">You filtered by ' +
        (state.contactsFilter.query
          ? "“" + escapeHtml(state.contactsFilter.query) + "”"
          : "specific relationship or owner criteria") +
        ". Clear the active filters to see all " +
        allActive.length +
        " team contacts, or add a new buyer record.</p>" +
        '<div class="layout-cluster">' +
        '<button type="button" class="ui-button" id="reset-contacts-filter-btn">Clear contact filters</button>' +
        '<button type="button" class="ui-button ui-button--primary" id="empty-add-contact-btn">' +
        ICONS.plus +
        "<span>Add contact</span></button>" +
        "</div>" +
        "</div>";
    } else {
      var rowsHtml = "";
      for (var r = 0; r < filtered.length; r++) {
        var c = filtered[r];
        var owner = getOwner(c.ownerId);
        var openVal = getContactOpenValue(c.id);
        var badgeMarkup = "";

        if (c.status === "Needs follow-up") {
          badgeMarkup =
            '<span class="ui-badge ui-badge--warning">' +
            ICONS.warning +
            "<span>Needs follow-up</span></span>";
        } else if (c.status === "Customer") {
          badgeMarkup =
            '<span class="ui-badge ui-badge--success">' +
            ICONS.check +
            "<span>Customer</span></span>";
        } else if (c.status === "Active deal") {
          badgeMarkup =
            '<span class="ui-badge ui-badge--accent">' +
            ICONS.spark +
            "<span>Active deal</span></span>";
        } else {
          badgeMarkup = '<span class="ui-badge"><span>' + escapeHtml(c.status) + "</span></span>";
        }

        rowsHtml +=
          '<tr class="contacts-ledger__row">' +
          '<td class="contacts-ledger__td">' +
          '<div class="contacts-ledger__person">' +
          '<span class="ui-avatar" aria-hidden="true">' +
          escapeHtml(c.initials) +
          "</span>" +
          "<div>" +
          '<button type="button" class="contacts-ledger__name-link" data-open-profile="' +
          escapeHtml(c.id) +
          '">' +
          escapeHtml(c.name) +
          "</button>" +
          '<span class="contacts-ledger__role">' +
          escapeHtml(c.role) +
          "</span>" +
          "</div>" +
          "</div>" +
          "</td>" +
          '<td class="contacts-ledger__td">' +
          "<div>" +
          escapeHtml(c.company) +
          "</div>" +
          '<div class="contacts-ledger__secondary">' +
          escapeHtml(c.buyingRole) +
          "</div>" +
          "</td>" +
          '<td class="contacts-ledger__td">' +
          badgeMarkup +
          "</td>" +
          '<td class="contacts-ledger__td contacts-ledger__td--num">' +
          (openVal > 0 ? formatMoney(openVal) : "—") +
          "</td>" +
          '<td class="contacts-ledger__td">' +
          "<div>" +
          escapeHtml(c.lastTouchedLabel) +
          "</div>" +
          '<div class="contacts-ledger__secondary">' +
          escapeHtml(c.nextStep) +
          "</div>" +
          "</td>" +
          '<td class="contacts-ledger__td">' +
          '<div class="layout-cluster layout-cluster--tight">' +
          '<span class="ui-avatar ui-avatar--sm" aria-hidden="true">' +
          escapeHtml(owner.initials) +
          "</span>" +
          '<span class="contacts-ledger__secondary">' +
          escapeHtml(owner.name) +
          "</span>" +
          "</div>" +
          "</td>" +
          "</tr>";
      }

      tableOrEmpty =
        '<div class="contacts-ledger ui-surface ui-surface--elevation-2">' +
        '<table class="contacts-ledger__table">' +
        "<thead>" +
        "<tr>" +
        '<th scope="col" class="contacts-ledger__th">Contact</th>' +
        '<th scope="col" class="contacts-ledger__th">Account &amp; role</th>' +
        '<th scope="col" class="contacts-ledger__th">Status</th>' +
        '<th scope="col" class="contacts-ledger__th contacts-ledger__th--num">Open deal ARR</th>' +
        '<th scope="col" class="contacts-ledger__th">Last touch &amp; next action</th>' +
        '<th scope="col" class="contacts-ledger__th">Owner</th>' +
        "</tr>" +
        "</thead>" +
        "<tbody>" +
        rowsHtml +
        "</tbody>" +
        "</table>" +
        "</div>";
    }

    container.innerHTML =
      '<div class="layout-stack">' +
      '<header class="crm-topbar">' +
      "<div>" +
      '<p class="crm-topbar__eyebrow">Account Directory · ' +
      allActive.length +
      " Stakeholders</p>" +
      '<h1 class="crm-topbar__title">Contacts</h1>' +
      '<p class="crm-topbar__subtitle">Select any stakeholder to read call notes, log follow-ups, or update their active deals.</p>' +
      "</div>" +
      '<div class="layout-cluster">' +
      '<button type="button" class="ui-button" id="open-featured-contact-btn">Open Elena Rostova</button>' +
      '<button type="button" class="ui-button ui-button--primary" id="open-add-contact-btn">' +
      ICONS.plus +
      "<span>Add contact</span>" +
      "</button>" +
      "</div>" +
      "</header>" +
      '<div class="crm-filters">' +
      '<div class="crm-filters__search">' +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="contacts-search-input">Search name, company, title, or email</label>' +
      '<div class="ui-field__control">' +
      ICONS.search +
      '<input class="ui-field__input ui-field__input--with-icon" id="contacts-search-input" type="search" placeholder="Halcyon, VP, elena@…" value="' +
      escapeHtml(state.contactsFilter.query) +
      '">' +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="layout-cluster">' +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="contacts-status-select">Relationship</label>' +
      '<div class="ui-field__control">' +
      '<select class="ui-field__select" id="contacts-status-select">' +
      statusOptions +
      "</select>" +
      "</div>" +
      "</div>" +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="contacts-owner-select">Owner</label>' +
      '<div class="ui-field__control">' +
      '<select class="ui-field__select" id="contacts-owner-select">' +
      ownerOptions +
      "</select>" +
      "</div>" +
      "</div>" +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="contacts-sort-select">Sort ledger</label>' +
      '<div class="ui-field__control">' +
      '<select class="ui-field__select" id="contacts-sort-select">' +
      '<option value="recent"' +
      (state.contactsFilter.sort === "recent" ? " selected" : "") +
      ">Recent activity</option>" +
      '<option value="value"' +
      (state.contactsFilter.sort === "value" ? " selected" : "") +
      ">Highest open ARR</option>" +
      '<option value="name"' +
      (state.contactsFilter.sort === "name" ? " selected" : "") +
      ">Name (A–Z)</option>" +
      "</select>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      tableOrEmpty +
      "</div>";

    bindContactsEvents(container);
  }

  function bindContactsEvents(container) {
    var addBtn = document.getElementById("open-add-contact-btn");
    if (addBtn) {
      addBtn.addEventListener("click", function () {
        openModal("contact", addBtn);
      });
    }

    var emptyAddBtn = document.getElementById("empty-add-contact-btn");
    if (emptyAddBtn) {
      emptyAddBtn.addEventListener("click", function () {
        openModal("contact", emptyAddBtn);
      });
    }

    var featuredBtn = document.getElementById("open-featured-contact-btn");
    if (featuredBtn) {
      featuredBtn.addEventListener("click", function () {
        var target = getContact("c-1");
        var id = target && !target.archived ? "c-1" : (getActiveContacts()[0] && getActiveContacts()[0].id);
        if (id) navigateTo("contact/" + id, "contacts");
      });
    }

    var resetBtn = document.getElementById("reset-contacts-filter-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.contactsFilter.query = "";
        state.contactsFilter.status = "all";
        state.contactsFilter.owner = "all";
        renderContactsView(container);
      });
    }

    var searchInput = document.getElementById("contacts-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        state.contactsFilter.query = e.target.value;
        var pos = e.target.selectionStart;
        renderContactsView(container);
        var nextInput = document.getElementById("contacts-search-input");
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }

    var statusSelect = document.getElementById("contacts-status-select");
    if (statusSelect) {
      statusSelect.addEventListener("change", function (e) {
        state.contactsFilter.status = e.target.value;
        renderContactsView(container);
      });
    }

    var ownerSelect = document.getElementById("contacts-owner-select");
    if (ownerSelect) {
      ownerSelect.addEventListener("change", function (e) {
        state.contactsFilter.owner = e.target.value;
        renderContactsView(container);
      });
    }

    var sortSelect = document.getElementById("contacts-sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", function (e) {
        state.contactsFilter.sort = e.target.value;
        renderContactsView(container);
      });
    }

    var profileBtns = container.querySelectorAll("[data-open-profile]");
    profileBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigateTo("contact/" + btn.getAttribute("data-open-profile"), "contacts");
      });
    });
  }

  /* ========================================================================
     VIEW 3: SINGLE CONTACT RECORD PAGE
     ======================================================================== */
  function renderContactDetailView(container) {
    var contact = getContact(state.activeContactId);
    if (!contact || contact.archived) {
      var fallback = getActiveContacts()[0];
      if (!fallback) {
        navigateTo("contacts");
        return;
      }
      contact = fallback;
      state.activeContactId = fallback.id;
    }

    var owner = getOwner(contact.ownerId);
    var contactDeals = getContactDeals(contact.id);
    var backTarget = state.previousRoute === "pipeline" ? "pipeline" : "contacts";
    var backLabel =
      backTarget === "pipeline" ? "Back to Deals pipeline" : "Back to Contacts";

    var statusBadge = "";
    if (contact.status === "Needs follow-up") {
      statusBadge =
        '<span class="ui-badge ui-badge--warning">' +
        ICONS.warning +
        "<span>Needs follow-up</span></span>";
    } else if (contact.status === "Customer") {
      statusBadge =
        '<span class="ui-badge ui-badge--success">' +
        ICONS.check +
        "<span>Customer</span></span>";
    } else {
      statusBadge =
        '<span class="ui-badge ui-badge--accent">' +
        ICONS.spark +
        "<span>" +
        escapeHtml(contact.status) +
        "</span></span>";
    }

    var composerTabs = [
      { id: "note", label: "Internal note", action: "Save note" },
      { id: "call", label: "Call log", action: "Log call" },
      { id: "email", label: "Email summary", action: "Log email" }
    ];
    var currentComposer = composerTabs[0];
    var tabsHtml = "";
    for (var i = 0; i < composerTabs.length; i++) {
      var tab = composerTabs[i];
      var selected = state.contactViewState.composerType === tab.id;
      if (selected) currentComposer = tab;
      tabsHtml +=
        '<button type="button" role="tab" class="ui-tabs__tab' +
        (selected ? " is-selected" : "") +
        '" aria-selected="' +
        (selected ? "true" : "false") +
        '" data-composer-tab="' +
        tab.id +
        '">' +
        escapeHtml(tab.label) +
        "</button>";
    }

    var feedFilter = state.contactViewState.timelineFilter;
    var activities = contact.activities.filter(function (act) {
      if (feedFilter === "all") return true;
      return act.type === feedFilter;
    });

    var timelineHtml = "";
    if (activities.length === 0) {
      timelineHtml =
        '<div class="ui-empty">' +
        '<h3 class="ui-empty__title">No ' +
        escapeHtml(feedFilter) +
        " entries recorded yet</h3>" +
        '<p class="ui-empty__body">Use the activity composer above to record the latest conversation with ' +
        escapeHtml(contact.name) +
        ", or switch back to all activity.</p>" +
        '<button type="button" class="ui-button" id="reset-timeline-filter-btn">Show all activity</button>' +
        "</div>";
    } else {
      var items = "";
      for (var a = 0; a < activities.length; a++) {
        var entry = activities[a];
        var isHighlight = a === 0 || entry.type === "deal";
        items +=
          '<li class="activity-feed__item">' +
          '<span class="activity-feed__marker' +
          (isHighlight ? " activity-feed__marker--accent" : "") +
          '" aria-hidden="true"></span>' +
          '<div class="activity-feed__meta">' +
          '<span class="activity-feed__author">' +
          escapeHtml(entry.author) +
          "</span>" +
          '<span>·</span>' +
          "<span>" +
          escapeHtml(entry.timestamp) +
          "</span>" +
          "</div>" +
          '<span class="activity-feed__outcome">' +
          escapeHtml(entry.outcome) +
          "</span>" +
          '<p class="activity-feed__body">' +
          escapeHtml(entry.body) +
          "</p>" +
          "</li>";
      }
      timelineHtml = '<ol class="activity-feed__list">' + items + "</ol>";
    }

    var dealsHtml = "";
    if (contactDeals.length === 0) {
      dealsHtml =
        '<p class="contacts-ledger__secondary">No commercial opportunities linked to ' +
        escapeHtml(contact.name) +
        " yet.</p>";
    } else {
      for (var d = 0; d < contactDeals.length; d++) {
        var deal = contactDeals[d];
        var stageOpts = "";
        for (var st = 0; st < STAGES.length; st++) {
          stageOpts +=
            '<option value="' +
            STAGES[st].id +
            '"' +
            (deal.stage === STAGES[st].id ? " selected" : "") +
            ">" +
            escapeHtml(STAGES[st].label) +
            "</option>";
        }

        dealsHtml +=
          '<div class="deal-panel__deal">' +
          '<div class="deal-panel__deal-top">' +
          '<span class="deal-panel__deal-name">' +
          escapeHtml(deal.title) +
          "</span>" +
          '<span class="deal-panel__deal-value">' +
          formatMoney(deal.value) +
          "</span>" +
          "</div>" +
          '<div class="contacts-ledger__secondary">Target close: ' +
          escapeHtml(deal.closeDate) +
          " · " +
          escapeHtml(deal.nextStep) +
          "</div>" +
          '<div class="ui-field">' +
          '<label class="ui-field__label" for="deal-stage-' +
          escapeHtml(deal.id) +
          '">Pipeline stage</label>' +
          '<div class="ui-field__control">' +
          '<select class="ui-field__select" id="deal-stage-' +
          escapeHtml(deal.id) +
          '" data-contact-deal-stage="' +
          escapeHtml(deal.id) +
          '">' +
          stageOpts +
          "</select>" +
          "</div>" +
          "</div>" +
          "</div>";
      }
    }

    var copiedEmail = state.contactViewState.copiedChannel === "email";
    var copiedPhone = state.contactViewState.copiedChannel === "phone";
    var firstName = contact.name.split(" ")[0];
    var shortcutText = isMac ? "⌘ + Enter" : "Ctrl + Enter";

    var archiveSectionHtml = "";
    if (!state.contactViewState.confirmingArchive) {
      archiveSectionHtml =
        '<button type="button" class="ui-button ui-button--danger" id="start-archive-contact-btn">' +
        "Archive " +
        escapeHtml(firstName) +
        "’s record" +
        "</button>";
    } else {
      archiveSectionHtml =
        '<div class="ui-surface ui-surface--elevation-3">' +
        '<div class="deal-panel__deal">' +
        '<p class="contacts-ledger__secondary">Archiving hides ' +
        escapeHtml(contact.name) +
        " and their deals from active pipeline views. You can undo immediately after.</p>" +
        '<div class="layout-cluster layout-cluster--tight">' +
        '<button type="button" class="ui-button ui-button--danger-solid" id="confirm-archive-contact-btn">Archive ' +
        escapeHtml(firstName) +
        "</button>" +
        '<button type="button" class="ui-button" id="cancel-archive-contact-btn">Keep active</button>' +
        "</div>" +
        "</div>" +
        "</div>";
    }

    container.innerHTML =
      '<div class="contact-profile">' +
      '<button type="button" class="contact-profile__back" id="contact-back-btn">' +
      ICONS.arrowLeft +
      "<span>" +
      escapeHtml(backLabel) +
      "</span>" +
      "</button>" +
      '<header class="contact-profile__hero">' +
      '<div class="contact-profile__identity">' +
      '<span class="ui-avatar ui-avatar--lg" aria-hidden="true">' +
      escapeHtml(contact.initials) +
      "</span>" +
      "<div>" +
      '<div class="layout-cluster layout-cluster--tight">' +
      '<h1 class="contact-profile__name">' +
      escapeHtml(contact.name) +
      "</h1>" +
      statusBadge +
      "</div>" +
      '<p class="contact-profile__headline">' +
      escapeHtml(contact.role) +
      " at " +
      escapeHtml(contact.company) +
      "</p>" +
      '<div class="contact-profile__channels">' +
      '<button type="button" class="ui-button ui-button--compact" data-copy-value="' +
      escapeHtml(contact.email) +
      '" data-copy-channel="email">' +
      (copiedEmail ? ICONS.copied : ICONS.copy) +
      "<span>" +
      (copiedEmail ? "Copied email" : escapeHtml(contact.email)) +
      "</span>" +
      "</button>" +
      '<button type="button" class="ui-button ui-button--compact" data-copy-value="' +
      escapeHtml(contact.phone) +
      '" data-copy-channel="phone">' +
      (copiedPhone ? ICONS.copied : ICONS.copy) +
      "<span>" +
      (copiedPhone ? "Copied phone" : escapeHtml(contact.phone)) +
      "</span>" +
      "</button>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="layout-cluster">' +
      '<button type="button" class="ui-button" id="contact-new-deal-btn">' +
      ICONS.plus +
      "<span>Log deal for " +
      escapeHtml(firstName) +
      "</span>" +
      "</button>" +
      '<button type="button" class="ui-button ui-button--primary" id="focus-composer-btn">Log activity</button>' +
      "</div>" +
      "</header>" +
      '<div class="layout-sidebar">' +
      '<div class="layout-stack layout-stack--loose">' +
      '<section class="activity-composer ui-surface ui-surface--elevation-0" aria-labelledby="composer-heading">' +
      '<form id="activity-composer-form" novalidate>' +
      '<div class="activity-composer__header">' +
      '<h2 class="activity-composer__title" id="composer-heading">Record touchpoint with ' +
      escapeHtml(firstName) +
      "</h2>" +
      '<div class="ui-tabs" role="tablist" aria-label="Activity type">' +
      tabsHtml +
      "</div>" +
      "</div>" +
      '<div class="layout-stack">' +
      '<div class="ui-field" id="composer-body-field">' +
      '<label class="ui-field__label" for="composer-body-input">Summary &amp; buyer takeaways</label>' +
      '<div class="ui-field__control">' +
      '<textarea class="ui-field__textarea" id="composer-body-input" placeholder="Capture concrete numbers, blockers, or procurement dates…"></textarea>' +
      "</div>" +
      '<span class="ui-field__error" id="composer-body-error" aria-live="polite"></span>' +
      "</div>" +
      '<div class="layout-grid">' +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="composer-outcome-input">Headline outcome</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="composer-outcome-input" type="text" placeholder="e.g. Aligned on Q2 rollout">' +
      "</div>" +
      "</div>" +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="composer-next-input">Update next step</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="composer-next-input" type="text" value="' +
      escapeHtml(contact.nextStep) +
      '">' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="activity-composer__footer">' +
      '<span class="activity-composer__hint">Press ' +
      shortcutText +
      " to post straight to ledger</span>" +
      '<button type="submit" class="ui-button ui-button--primary">' +
      escapeHtml(currentComposer.action) +
      "</button>" +
      "</div>" +
      "</form>" +
      "</section>" +
      '<section class="activity-feed" aria-labelledby="timeline-heading">' +
      '<div class="activity-feed__header">' +
      '<h2 class="activity-feed__heading" id="timeline-heading">Chronological ledger (' +
      contact.activities.length +
      ")</h2>" +
      '<div class="ui-tabs" role="group" aria-label="Filter timeline">' +
      '<button type="button" class="ui-tabs__tab' +
      (feedFilter === "all" ? " is-selected" : "") +
      '" data-feed-filter="all" aria-pressed="' +
      (feedFilter === "all" ? "true" : "false") +
      '">All</button>' +
      '<button type="button" class="ui-tabs__tab' +
      (feedFilter === "note" ? " is-selected" : "") +
      '" data-feed-filter="note" aria-pressed="' +
      (feedFilter === "note" ? "true" : "false") +
      '">Notes</button>' +
      '<button type="button" class="ui-tabs__tab' +
      (feedFilter === "call" ? " is-selected" : "") +
      '" data-feed-filter="call" aria-pressed="' +
      (feedFilter === "call" ? "true" : "false") +
      '">Calls</button>' +
      '<button type="button" class="ui-tabs__tab' +
      (feedFilter === "deal" ? " is-selected" : "") +
      '" data-feed-filter="deal" aria-pressed="' +
      (feedFilter === "deal" ? "true" : "false") +
      '">Deal updates</button>' +
      "</div>" +
      "</div>" +
      timelineHtml +
      "</section>" +
      "</div>" +
      '<aside class="deal-panel ui-surface ui-surface--sunken" aria-label="Stakeholder context">' +
      '<div class="deal-panel__section">' +
      '<h2 class="deal-panel__heading">Associated deals (' +
      contactDeals.length +
      ")</h2>" +
      dealsHtml +
      "</div>" +
      '<div class="deal-panel__section">' +
      '<h2 class="deal-panel__heading">Stakeholder dossier</h2>' +
      '<dl class="deal-panel__dl">' +
      '<dt class="deal-panel__dt">Buying role</dt>' +
      '<dd class="deal-panel__dd">' +
      escapeHtml(contact.buyingRole) +
      "</dd>" +
      '<dt class="deal-panel__dt">Account owner</dt>' +
      '<dd class="deal-panel__dd">' +
      escapeHtml(owner.name) +
      "</dd>" +
      '<dt class="deal-panel__dt">Location</dt>' +
      '<dd class="deal-panel__dd">' +
      escapeHtml(contact.location) +
      "</dd>" +
      '<dt class="deal-panel__dt">Last touched</dt>' +
      '<dd class="deal-panel__dd">' +
      escapeHtml(contact.lastTouchedLabel) +
      "</dd>" +
      '<dt class="deal-panel__dt">Next step</dt>' +
      '<dd class="deal-panel__dd">' +
      escapeHtml(contact.nextStep) +
      "</dd>" +
      '<dt class="deal-panel__dt">Procurement</dt>' +
      '<dd class="deal-panel__dd">' +
      escapeHtml(contact.procurementNote) +
      "</dd>" +
      "</dl>" +
      "</div>" +
      '<div class="deal-panel__section deal-panel__section--last">' +
      '<h2 class="deal-panel__heading">Record hygiene</h2>' +
      archiveSectionHtml +
      "</div>" +
      "</aside>" +
      "</div>" +
      "</div>";

    bindContactDetailEvents(container, contact, backTarget);
  }

  function bindContactDetailEvents(container, contact, backTarget) {
    var backBtn = document.getElementById("contact-back-btn");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        navigateTo(backTarget);
      });
    }

    var focusBtn = document.getElementById("focus-composer-btn");
    if (focusBtn) {
      focusBtn.addEventListener("click", function () {
        var input = document.getElementById("composer-body-input");
        if (input) input.focus();
      });
    }

    var newDealBtn = document.getElementById("contact-new-deal-btn");
    if (newDealBtn) {
      newDealBtn.addEventListener("click", function () {
        openModal("deal", newDealBtn, contact.id);
      });
    }

    /* Copy email / phone with explicit state confirmation */
    var copyBtns = container.querySelectorAll("[data-copy-value]");
    copyBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var val = btn.getAttribute("data-copy-value");
        var channel = btn.getAttribute("data-copy-channel");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).catch(function () {});
        }
        state.contactViewState.copiedChannel = channel;
        renderContactDetailView(container);
        showToast("Copied " + val + " to clipboard.");
        setTimeout(function () {
          if (state.contactViewState.copiedChannel === channel) {
            state.contactViewState.copiedChannel = null;
            if (state.route === "contact") renderContactDetailView(container);
          }
        }, 2200);
      });
    });

    /* Composer tabs with keyboard left/right support */
    var tabBtns = Array.prototype.slice.call(container.querySelectorAll("[data-composer-tab]"));
    tabBtns.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        state.contactViewState.composerType = btn.getAttribute("data-composer-tab");
        renderContactDetailView(container);
      });

      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          var dir = e.key === "ArrowRight" ? 1 : -1;
          var nextIdx = (idx + dir + tabBtns.length) % tabBtns.length;
          var nextType = tabBtns[nextIdx].getAttribute("data-composer-tab");
          state.contactViewState.composerType = nextType;
          renderContactDetailView(container);
          var newTabs = container.querySelectorAll("[data-composer-tab]");
          if (newTabs[nextIdx]) newTabs[nextIdx].focus();
        }
      });
    });

    /* Activity form submit + Cmd/Ctrl+Enter */
    var form = document.getElementById("activity-composer-form");
    var bodyInput = document.getElementById("composer-body-input");
    if (bodyInput && form) {
      bodyInput.addEventListener("keydown", function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
          e.preventDefault();
          form.requestSubmit();
        }
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var bodyEl = document.getElementById("composer-body-input");
        var outcomeEl = document.getElementById("composer-outcome-input");
        var nextEl = document.getElementById("composer-next-input");
        var fieldWrap = document.getElementById("composer-body-field");
        var errEl = document.getElementById("composer-body-error");

        var text = bodyEl ? bodyEl.value.trim() : "";
        if (!text) {
          if (fieldWrap) fieldWrap.classList.add("is-invalid");
          if (bodyEl) bodyEl.setAttribute("aria-invalid", "true");
          if (errEl) errEl.textContent = "Write a brief summary before logging to the ledger.";
          if (bodyEl) bodyEl.focus();
          return;
        }

        var type = state.contactViewState.composerType;
        var defaultOutcomes = {
          note: "Internal team note",
          call: "Outbound buyer call",
          email: "Email thread summary"
        };
        var outcome =
          outcomeEl && outcomeEl.value.trim() ? outcomeEl.value.trim() : defaultOutcomes[type];
        var nextStep = nextEl && nextEl.value.trim() ? nextEl.value.trim() : contact.nextStep;

        contact.activities.unshift({
          id: "a-" + Date.now(),
          type: type,
          author: getOwner(contact.ownerId).name,
          timestamp: "Just now",
          outcome: outcome,
          body: text
        });
        contact.lastTouchedLabel = "Just now";
        contact.lastTouchedOrder = 0;
        contact.nextStep = nextStep;
        if (contact.status === "Needs follow-up") {
          contact.status = "Active deal";
        }

        /* Clear stale flag on associated deals when rep touches contact */
        var cDeals = getContactDeals(contact.id);
        for (var i = 0; i < cDeals.length; i++) {
          cDeals[i].staleDays = 0;
          cDeals[i].nextStep = nextStep;
        }

        state.contactViewState.timelineFilter = "all";
        renderApp();
        showToast("Logged " + type + " on " + contact.name + "’s record.");
      });
    }

    /* Timeline filter buttons */
    var filterBtns = container.querySelectorAll("[data-feed-filter]");
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.contactViewState.timelineFilter = btn.getAttribute("data-feed-filter");
        renderContactDetailView(container);
      });
    });

    var resetFeedBtn = document.getElementById("reset-timeline-filter-btn");
    if (resetFeedBtn) {
      resetFeedBtn.addEventListener("click", function () {
        state.contactViewState.timelineFilter = "all";
        renderContactDetailView(container);
      });
    }

    /* Live stage update on associated deals */
    var stageSelects = container.querySelectorAll("[data-contact-deal-stage]");
    stageSelects.forEach(function (sel) {
      sel.addEventListener("change", function (e) {
        moveDealStage(sel.getAttribute("data-contact-deal-stage"), e.target.value);
      });
    });

    /* Two-step archive confirmation + undo recovery */
    var startArchive = document.getElementById("start-archive-contact-btn");
    if (startArchive) {
      startArchive.addEventListener("click", function () {
        state.contactViewState.confirmingArchive = true;
        renderContactDetailView(container);
      });
    }

    var cancelArchive = document.getElementById("cancel-archive-contact-btn");
    if (cancelArchive) {
      cancelArchive.addEventListener("click", function () {
        state.contactViewState.confirmingArchive = false;
        renderContactDetailView(container);
      });
    }

    var confirmArchive = document.getElementById("confirm-archive-contact-btn");
    if (confirmArchive) {
      confirmArchive.addEventListener("click", function () {
        contact.archived = true;
        state.lastArchivedContact = contact;
        state.contactViewState.confirmingArchive = false;
        navigateTo("contacts");
        showToast("Archived " + contact.name + ".", "Undo", function () {
          if (state.lastArchivedContact) {
            state.lastArchivedContact.archived = false;
            var restoredId = state.lastArchivedContact.id;
            state.lastArchivedContact = null;
            navigateTo("contact/" + restoredId, "contacts");
          }
        });
      });
    }
  }

  /* ========================================================================
     MODALS: LOG NEW DEAL & ADD CONTACT (Focus trap + trigger transform-origin)
     ======================================================================== */
  function openModal(kind, triggerEl, preselectedContactId) {
    state.activeModal = kind;
    state.modalTriggerEl = triggerEl || null;

    var modalRoot = document.getElementById("crm-modal");
    var modalPanel = document.getElementById("crm-modal-panel");
    var appShell = document.getElementById("crm-shell");
    if (!modalRoot || !modalPanel) return;

    /* Compute transform-origin relative to viewport from trigger button */
    if (triggerEl && triggerEl.getBoundingClientRect) {
      var rect = triggerEl.getBoundingClientRect();
      var ox = Math.round(rect.left + rect.width / 2) + "px";
      var oy = Math.round(rect.top + rect.height / 2) + "px";
      modalPanel.style.setProperty("--modal-origin", ox + " " + oy);
    } else {
      modalPanel.style.setProperty("--modal-origin", "center center");
    }

    if (kind === "deal") {
      renderDealModal(modalPanel, preselectedContactId);
    } else {
      renderContactModal(modalPanel);
    }

    modalRoot.classList.remove("is-hidden");
    modalRoot.removeAttribute("hidden");
    modalRoot.setAttribute("aria-hidden", "false");
    if (appShell) appShell.setAttribute("inert", "");

    requestAnimationFrame(function () {
      modalRoot.classList.add("is-open");
      /* Desktop autofocus advances obvious task; avoid surprise keyboard on touch */
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        var firstInput = modalPanel.querySelector("input, select, textarea");
        if (firstInput) firstInput.focus();
      } else {
        var closeBtn = document.getElementById("modal-close-btn");
        if (closeBtn) closeBtn.focus();
      }
    });
  }

  function closeModal() {
    var modalRoot = document.getElementById("crm-modal");
    var appShell = document.getElementById("crm-shell");
    if (!modalRoot || !state.activeModal) return;

    state.activeModal = null;
    modalRoot.classList.remove("is-open");
    modalRoot.setAttribute("aria-hidden", "true");
    if (appShell) appShell.removeAttribute("inert");

    var trigger = state.modalTriggerEl;
    state.modalTriggerEl = null;

    setTimeout(function () {
      if (!state.activeModal) {
        modalRoot.classList.add("is-hidden");
        modalRoot.setAttribute("hidden", "");
      }
      if (trigger && typeof trigger.focus === "function") {
        trigger.focus();
      }
    }, 250);
  }

  function renderDealModal(panel, preselectedContactId) {
    var contacts = getActiveContacts();
    var contactOptions = "";
    for (var i = 0; i < contacts.length; i++) {
      var c = contacts[i];
      contactOptions +=
        '<option value="' +
        escapeHtml(c.id) +
        '"' +
        (preselectedContactId === c.id ? " selected" : "") +
        ">" +
        escapeHtml(c.name) +
        " · " +
        escapeHtml(c.company) +
        "</option>";
    }

    var stageOptions = "";
    for (var s = 0; s < STAGES.length; s++) {
      stageOptions +=
        '<option value="' +
        STAGES[s].id +
        '">' +
        escapeHtml(STAGES[s].label) +
        "</option>";
    }

    var ownerOptions = "";
    for (var t = 0; t < TEAM.length; t++) {
      ownerOptions +=
        '<option value="' +
        TEAM[t].id +
        '">' +
        escapeHtml(TEAM[t].name) +
        "</option>";
    }

    panel.innerHTML =
      '<div class="ui-modal__header">' +
      "<div>" +
      '<h2 class="ui-modal__title" id="crm-modal-title">Log new deal</h2>' +
      '<p class="ui-modal__subtitle">Attach an opportunity to a contact and assign a concrete next action.</p>' +
      "</div>" +
      '<button type="button" class="ui-button ui-button--ghost" id="modal-close-btn" aria-label="Close dialog">' +
      ICONS.close +
      "</button>" +
      "</div>" +
      '<form id="new-deal-form" novalidate>' +
      '<div class="layout-stack">' +
      '<div class="ui-field" id="field-deal-title">' +
      '<label class="ui-field__label" for="input-deal-title">Opportunity title</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="input-deal-title" type="text" placeholder="e.g. Regional Yard Telemetry Expansion" required>' +
      "</div>" +
      '<span class="ui-field__error" id="err-deal-title" aria-live="polite"></span>' +
      "</div>" +
      '<div class="layout-grid">' +
      '<div class="ui-field" id="field-deal-value">' +
      '<label class="ui-field__label" for="input-deal-value">Annual value (USD)</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="input-deal-value" type="text" inputmode="numeric" spellcheck="false" placeholder="48000" required>' +
      "</div>" +
      '<span class="ui-field__error" id="err-deal-value" aria-live="polite"></span>' +
      "</div>" +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="input-deal-stage">Initial stage</label>' +
      '<div class="ui-field__control">' +
      '<select class="ui-field__select" id="input-deal-stage">' +
      stageOptions +
      "</select>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="layout-grid">' +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="input-deal-contact">Primary contact</label>' +
      '<div class="ui-field__control">' +
      '<select class="ui-field__select" id="input-deal-contact">' +
      contactOptions +
      "</select>" +
      "</div>" +
      "</div>" +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="input-deal-owner">Deal owner</label>' +
      '<div class="ui-field__control">' +
      '<select class="ui-field__select" id="input-deal-owner">' +
      ownerOptions +
      "</select>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="ui-field" id="field-deal-next">' +
      '<label class="ui-field__label" for="input-deal-next">Next concrete step</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="input-deal-next" type="text" placeholder="e.g. Technical architecture scoping on Tue" required>' +
      "</div>" +
      '<span class="ui-field__error" id="err-deal-next" aria-live="polite"></span>' +
      "</div>" +
      "</div>" +
      '<div class="ui-modal__footer">' +
      '<button type="button" class="ui-button" id="modal-cancel-btn">Cancel</button>' +
      '<button type="submit" class="ui-button ui-button--primary" id="submit-deal-btn">Create deal</button>' +
      "</div>" +
      "</form>";

    document.getElementById("modal-close-btn").addEventListener("click", closeModal);
    document.getElementById("modal-cancel-btn").addEventListener("click", closeModal);

    var form = document.getElementById("new-deal-form");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var titleEl = document.getElementById("input-deal-title");
      var valEl = document.getElementById("input-deal-value");
      var nextEl = document.getElementById("input-deal-next");
      var stageEl = document.getElementById("input-deal-stage");
      var contactEl = document.getElementById("input-deal-contact");
      var ownerEl = document.getElementById("input-deal-owner");

      var valid = true;
      var title = titleEl.value.trim();
      var numericVal = Number(valEl.value.replace(/[^0-9.]/g, ""));
      var nextStep = nextEl.value.trim();

      setFieldError("field-deal-title", "input-deal-title", "err-deal-title", "");
      setFieldError("field-deal-value", "input-deal-value", "err-deal-value", "");
      setFieldError("field-deal-next", "input-deal-next", "err-deal-next", "");

      if (!title) {
        setFieldError(
          "field-deal-title",
          "input-deal-title",
          "err-deal-title",
          "Enter an opportunity name so the team recognizes the deal."
        );
        valid = false;
      }
      if (!numericVal || numericVal <= 0) {
        setFieldError(
          "field-deal-value",
          "input-deal-value",
          "err-deal-value",
          "Enter a positive dollar amount using numbers (for example 48000)."
        );
        valid = false;
      }
      if (!nextStep) {
        setFieldError(
          "field-deal-next",
          "input-deal-next",
          "err-deal-next",
          "Every open deal requires a next step."
        );
        valid = false;
      }

      if (!valid) return;

      var submitBtn = document.getElementById("submit-deal-btn");
      submitBtn.classList.add("is-loading");
      submitBtn.setAttribute("aria-busy", "true");
      submitBtn.disabled = true;

      var chosenContact = getContact(contactEl.value);
      var newDeal = {
        id: "d-" + Date.now(),
        title: title,
        company: chosenContact ? chosenContact.company : "New Account",
        contactId: contactEl.value,
        ownerId: ownerEl.value,
        value: Math.round(numericVal),
        stage: stageEl.value,
        closeDate: "Jun 30",
        closingThisMonth: false,
        staleDays: 0,
        nextStep: nextStep
      };

      state.deals.unshift(newDeal);
      if (chosenContact) {
        chosenContact.status = stageEl.value === "won" ? "Customer" : "Active deal";
        chosenContact.lastTouchedLabel = "Just now";
        chosenContact.lastTouchedOrder = 0;
        chosenContact.nextStep = nextStep;
        chosenContact.activities.unshift({
          id: "a-" + Date.now(),
          type: "deal",
          author: getOwner(ownerEl.value).name,
          timestamp: "Just now",
          outcome: "Created deal · " + formatMoney(newDeal.value),
          body: "Opened " + newDeal.title + " in " + getStageObj(newDeal.stage).label + ". Next step: " + nextStep
        });
      }

      closeModal();
      renderApp();
      showToast("Added " + newDeal.title + " (" + formatMoney(newDeal.value) + ").");
    });
  }

  function renderContactModal(panel) {
    var ownerOptions = "";
    for (var t = 0; t < TEAM.length; t++) {
      ownerOptions +=
        '<option value="' +
        TEAM[t].id +
        '">' +
        escapeHtml(TEAM[t].name) +
        "</option>";
    }

    panel.innerHTML =
      '<div class="ui-modal__header">' +
      "<div>" +
      '<h2 class="ui-modal__title" id="crm-modal-title">Add contact</h2>' +
      '<p class="ui-modal__subtitle">Create a buyer stakeholder record in the team directory.</p>' +
      "</div>" +
      '<button type="button" class="ui-button ui-button--ghost" id="modal-close-btn" aria-label="Close dialog">' +
      ICONS.close +
      "</button>" +
      "</div>" +
      '<form id="new-contact-form" novalidate>' +
      '<div class="layout-stack">' +
      '<div class="layout-grid">' +
      '<div class="ui-field" id="field-contact-name">' +
      '<label class="ui-field__label" for="input-contact-name">Full name</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="input-contact-name" type="text" autocomplete="name" placeholder="Jordan Patel" required>' +
      "</div>" +
      '<span class="ui-field__error" id="err-contact-name" aria-live="polite"></span>' +
      "</div>" +
      '<div class="ui-field" id="field-contact-company">' +
      '<label class="ui-field__label" for="input-contact-company">Company</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="input-contact-company" type="text" autocomplete="organization" placeholder="Redwood Cold Chain" required>' +
      "</div>" +
      '<span class="ui-field__error" id="err-contact-company" aria-live="polite"></span>' +
      "</div>" +
      "</div>" +
      '<div class="layout-grid">' +
      '<div class="ui-field" id="field-contact-role">' +
      '<label class="ui-field__label" for="input-contact-role">Title / role</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="input-contact-role" type="text" autocomplete="organization-title" placeholder="Director of Fleet Systems" required>' +
      "</div>" +
      '<span class="ui-field__error" id="err-contact-role" aria-live="polite"></span>' +
      "</div>" +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="input-contact-buying">Buying role</label>' +
      '<div class="ui-field__control">' +
      '<select class="ui-field__select" id="input-contact-buying">' +
      '<option value="Decision maker">Decision maker</option>' +
      '<option value="Economic buyer">Economic buyer</option>' +
      '<option value="Technical champion">Technical champion</option>' +
      '<option value="Technical evaluator">Technical evaluator</option>' +
      "</select>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="layout-grid">' +
      '<div class="ui-field" id="field-contact-email">' +
      '<label class="ui-field__label" for="input-contact-email">Work email</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="input-contact-email" type="email" autocomplete="email" spellcheck="false" placeholder="jordan@redwoodcold.com" required>' +
      "</div>" +
      '<span class="ui-field__error" id="err-contact-email" aria-live="polite"></span>' +
      "</div>" +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="input-contact-phone">Direct phone</label>' +
      '<div class="ui-field__control">' +
      '<input class="ui-field__input" id="input-contact-phone" type="tel" autocomplete="tel" placeholder="+1 (303) 555-0199">' +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="ui-field">' +
      '<label class="ui-field__label" for="input-contact-owner">Account owner</label>' +
      '<div class="ui-field__control">' +
      '<select class="ui-field__select" id="input-contact-owner">' +
      ownerOptions +
      "</select>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="ui-modal__footer">' +
      '<button type="button" class="ui-button" id="modal-cancel-btn">Cancel</button>' +
      '<button type="submit" class="ui-button ui-button--primary" id="submit-contact-btn">Save contact</button>' +
      "</div>" +
      "</form>";

    document.getElementById("modal-close-btn").addEventListener("click", closeModal);
    document.getElementById("modal-cancel-btn").addEventListener("click", closeModal);

    var form = document.getElementById("new-contact-form");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameEl = document.getElementById("input-contact-name");
      var compEl = document.getElementById("input-contact-company");
      var roleEl = document.getElementById("input-contact-role");
      var emailEl = document.getElementById("input-contact-email");
      var phoneEl = document.getElementById("input-contact-phone");
      var buyingEl = document.getElementById("input-contact-buying");
      var ownerEl = document.getElementById("input-contact-owner");

      var name = nameEl.value.trim();
      var company = compEl.value.trim();
      var role = roleEl.value.trim();
      var email = emailEl.value.trim();

      setFieldError("field-contact-name", "input-contact-name", "err-contact-name", "");
      setFieldError("field-contact-company", "input-contact-company", "err-contact-company", "");
      setFieldError("field-contact-role", "input-contact-role", "err-contact-role", "");
      setFieldError("field-contact-email", "input-contact-email", "err-contact-email", "");

      var valid = true;
      if (!name) {
        setFieldError("field-contact-name", "input-contact-name", "err-contact-name", "Enter the contact’s full name.");
        valid = false;
      }
      if (!company) {
        setFieldError("field-contact-company", "input-contact-company", "err-contact-company", "Enter the account or company name.");
        valid = false;
      }
      if (!role) {
        setFieldError("field-contact-role", "input-contact-role", "err-contact-role", "Enter their job title.");
        valid = false;
      }
      if (!email || email.indexOf("@") === -1 || email.indexOf(".") === -1) {
        setFieldError("field-contact-email", "input-contact-email", "err-contact-email", "Email must include @ and a domain (e.g. name@company.com).");
        valid = false;
      }
      if (!valid) return;

      var newId = "c-" + Date.now();
      var created = {
        id: newId,
        name: name,
        initials: makeInitials(name),
        role: role,
        company: company,
        email: email,
        phone: phoneEl.value.trim() || "+1 (415) 555-0100",
        location: "United States",
        ownerId: ownerEl.value,
        buyingRole: buyingEl.value,
        status: "Champion",
        lastTouchedLabel: "Just now",
        lastTouchedOrder: 0,
        nextStep: "Schedule intro discovery call",
        procurementNote: "Standard commercial terms.",
        archived: false,
        activities: [
          {
            id: "a-" + Date.now(),
            type: "note",
            author: getOwner(ownerEl.value).name,
            timestamp: "Just now",
            outcome: "Contact added to ledger",
            body: "Added " + name + " (" + role + " at " + company + ") as " + buyingEl.value.toLowerCase() + "."
          }
        ]
      };

      state.contacts.unshift(created);
      closeModal();
      navigateTo("contact/" + newId, "contacts");
      showToast("Saved " + name + " and opened their contact page.");
    });
  }

  function setFieldError(wrapId, inputId, errId, message) {
    var wrap = document.getElementById(wrapId);
    var input = document.getElementById(inputId);
    var err = document.getElementById(errId);
    if (wrap) wrap.classList.toggle("is-invalid", Boolean(message));
    if (input) {
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
    if (err) err.textContent = message || "";
  }

  /* ========================================================================
     THEME FLIP WITHOUT ANIMATION FLASH
     ======================================================================== */
  function applyTheme(dark) {
    var root = document.documentElement;
    root.classList.add("is-switching-theme");
    state.darkMode = dark;
    root.classList.toggle("theme-dark", dark);
    renderNav();
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.remove("is-switching-theme");
      });
    });
  }

  /* ========================================================================
     APP RENDER ROOT & GLOBAL KEYBOARD / MODAL TRAPS
     ======================================================================== */
  function renderApp() {
    renderNav();
    var viewEl = document.getElementById("crm-main-view");
    if (!viewEl) return;

    if (state.route === "pipeline") {
      renderPipelineView(viewEl);
    } else if (state.route === "contacts") {
      renderContactsView(viewEl);
    } else {
      renderContactDetailView(viewEl);
    }
  }

  function init() {
    /* Respect OS color scheme on initial boot */
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      state.darkMode = true;
      document.documentElement.classList.add("theme-dark");
    }

    var themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        applyTheme(!state.darkMode);
      });
    }

    var modalRoot = document.getElementById("crm-modal");
    if (modalRoot) {
      modalRoot.addEventListener("mousedown", function (e) {
        if (e.target === modalRoot) closeModal();
      });
    }

    /* Escape & Tab focus trap inside modal */
    document.addEventListener("keydown", function (e) {
      if (!state.activeModal) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === "Tab") {
        var panel = document.getElementById("crm-modal-panel");
        if (!panel) return;
        var focusables = panel.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener("hashchange", function () {
      parseHash();
      renderApp();
      window.scrollTo(0, 0);
    });

    parseHash();
    renderApp();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

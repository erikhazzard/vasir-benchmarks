/* ==========================================================================
   Kestrel CRM — Seed Data & Local State Store
   Team: Northbeam Equipment (4-person B2B commercial coffee equipment desk)
   Dates are generated relative to today so follow-ups and stalled flags stay accurate.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "kestrel_crm_state_v1";

  function offsetDateISO(daysFromToday) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + daysFromToday);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function offsetTimestampISO(daysFromToday, hoursAgo) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromToday);
    if (typeof hoursAgo === "number") {
      d.setHours(d.getHours() - hoursAgo);
    }
    return d.toISOString();
  }

  const REPS = [
    { id: "rep-maren", name: "Maren Lindholm", initials: "ML", role: "Sales Lead", tone: "a" },
    { id: "rep-devon", name: "Devon Okafor", initials: "DO", role: "Account Executive", tone: "b" },
    { id: "rep-priya", name: "Priya Subramanian", initials: "PS", role: "Account Executive", tone: "c" },
    { id: "rep-tomasz", name: "Tomasz Kowalski", initials: "TK", role: "Solutions Rep", tone: "d" }
  ];

  const STAGES = [
    { id: "qualified", label: "Qualified", probability: 0.2 },
    { id: "discovery", label: "Discovery", probability: 0.4 },
    { id: "proposal", label: "Proposal", probability: 0.65 },
    { id: "negotiation", label: "Negotiation", probability: 0.85 },
    { id: "won", label: "Closed won", probability: 1.0 }
  ];

  const CONTACT_STATUSES = {
    customer: { label: "Customer", tone: "success", shape: "square" },
    prospect: { label: "Active prospect", tone: "selected", shape: "diamond" },
    warm: { label: "Warm lead", tone: "neutral", shape: "circle" },
    followup: { label: "Needs follow-up", tone: "danger", shape: "triangle" },
    cold: { label: "Cold", tone: "neutral", shape: "ring" }
  };

  function createSeedState() {
    const contacts = [
      {
        id: "c-nadia",
        name: "Nadia Benali",
        initials: "NB",
        tone: "a",
        role: "Director of Coffee Operations",
        company: "Saffron & Steam Roastery",
        city: "Portland, OR",
        email: "nadia@saffronandsteam.com",
        phone: "(503) 555-0194",
        status: "customer",
        ownerId: "rep-maren",
        source: "Trade show — SCA Expo",
        companySize: "28 employees · 3 cafes",
        equipmentFocus: "15kg cast-iron drum roaster + catalytic afterburner",
        billingTerms: "Net 30 · 40% deposit on fabrication",
        background:
          "Existing spare-parts customer upgrading from a 5kg sample roaster to support wholesale grocery distribution across Oregon and Washington. Electrical permit approved for their SE Stark production bay.",
        nextFollowUp: offsetDateISO(1),
        nextFollowUpNote: "Review revised afterburner ducting spec and confirm Q2 delivery slot",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-1),
        createdAt: offsetDateISO(-142)
      },
      {
        id: "c-caleb",
        name: "Caleb Thornton",
        initials: "CT",
        tone: "c",
        role: "Co-Founder",
        company: "Redwood Provisions",
        city: "Sacramento, CA",
        email: "caleb@redwoodprovisions.co",
        phone: "(916) 555-0148",
        status: "prospect",
        ownerId: "rep-devon",
        source: "Inbound spec request",
        companySize: "19 employees · Roastery & bakery",
        equipmentFocus: "12kg roaster + pneumatic green loader",
        billingTerms: "Leasing via commercial equipment lender",
        background:
          "Requested formal quote after visiting our Oakland showroom. Waiting on final landlord sign-off for roof flue penetration before signing.",
        nextFollowUp: offsetDateISO(0),
        nextFollowUpNote: "Check in on landlord roof flue approval before quote expires Friday",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-12),
        createdAt: offsetDateISO(-58)
      },
      {
        id: "c-mateo",
        name: "Mateo Villarreal",
        initials: "MV",
        tone: "d",
        role: "Facilities Manager",
        company: "Solis Hospitality Group",
        city: "Austin, TX",
        email: "mvillarreal@solishospitality.com",
        phone: "(512) 555-0172",
        status: "followup",
        ownerId: "rep-maren",
        source: "Customer referral",
        companySize: "94 employees · 4 boutique hotels",
        equipmentFocus: "Multi-group espresso rollout (6 locations)",
        billingTerms: "Net 45 · Master service agreement",
        background:
          "Standardizing espresso machines and water filtration across all four Austin and San Antonio properties. CFO asked for two-year preventive maintenance bundle pricing.",
        nextFollowUp: offsetDateISO(-3),
        nextFollowUpNote: "Send updated two-year maintenance schedule with weekend SLA clauses",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-6),
        createdAt: offsetDateISO(-91)
      },
      {
        id: "c-keiko",
        name: "Keiko Takahashi",
        initials: "KT",
        tone: "b",
        role: "Head Roaster",
        company: "Kuroshio Coffee Works",
        city: "Seattle, WA",
        email: "keiko@kuroshiocoffee.com",
        phone: "(206) 555-0129",
        status: "prospect",
        ownerId: "rep-priya",
        source: "Direct outbound",
        companySize: "12 employees · Specialty roaster",
        equipmentFocus: "5kg precision sample & micro-lot roaster",
        billingTerms: "Standard 50/50",
        background:
          "Looking to replace an aging drum roaster with tighter airflow telemetry and Cropster integration. Technical cupping session scheduled with Tomasz.",
        nextFollowUp: offsetDateISO(3),
        nextFollowUpNote: "Host live roasting telemetry walkthrough from Seattle demo lab",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-2),
        createdAt: offsetDateISO(-34)
      },
      {
        id: "c-claire",
        name: "Claire Beaumont",
        initials: "CB",
        tone: "a",
        role: "Purchasing Director",
        company: "Hearthstone Bakeries",
        city: "Denver, CO",
        email: "c.beaumont@hearthstonebakeries.com",
        phone: "(303) 555-0161",
        status: "customer",
        ownerId: "rep-priya",
        source: "Existing account",
        companySize: "62 employees · 7 storefronts",
        equipmentFocus: "Batch brewer & commercial grinder fleet refresh",
        billingTerms: "Net 30",
        background:
          "Bought their original brewer fleet from us in 2022. Adding two Denver suburban bakeries this autumn and replacing worn burrs across legacy units.",
        nextFollowUp: offsetDateISO(2),
        nextFollowUpNote: "Confirm installation dates for Cherry Creek and Boulder stores",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-4),
        createdAt: offsetDateISO(-310)
      },
      {
        id: "c-tessa",
        name: "Tessa Gallagher",
        initials: "TG",
        tone: "d",
        role: "General Manager",
        company: "Copper Kettle Collective",
        city: "Boston, MA",
        email: "tessa@copperkettlebos.com",
        phone: "(617) 555-0183",
        status: "followup",
        ownerId: "rep-devon",
        source: "Partner referral — Roaster Guild",
        companySize: "24 employees · Cafe & wholesale",
        equipmentFocus: "10kg roaster + destoner + weigh-and-fill",
        billingTerms: "Pending finance review",
        background:
          "Expanding wholesale bag production for regional grocers. Comparing our destoner footprint against two European competitors.",
        nextFollowUp: offsetDateISO(-1),
        nextFollowUpNote: "Follow up on CAD floorplan fit and freight estimate to South Boston",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-8),
        createdAt: offsetDateISO(-49)
      },
      {
        id: "c-beatriz",
        name: "Beatriz Nogueira",
        initials: "BN",
        tone: "b",
        role: "Culinary Director",
        company: "Casa Brava Markets",
        city: "Miami, FL",
        email: "beatriz@casabrava.com",
        phone: "(305) 555-0155",
        status: "customer",
        ownerId: "rep-maren",
        source: "Existing account",
        companySize: "110 employees · 3 specialty markets",
        equipmentFocus: "In-store glass-walled roastery installation",
        billingTerms: "Net 30 · 50% deposit",
        background:
          "Flagship Wynwood market opening includes a visible 10kg roasting counter. Legal is redlining warranty indemnity clause; target close next week.",
        nextFollowUp: offsetDateISO(1),
        nextFollowUpNote: "Finalize legal redlines on warranty addendum with counsel",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-1),
        createdAt: offsetDateISO(-205)
      },
      {
        id: "c-rachel",
        name: "Rachel Goldstein",
        initials: "RG",
        tone: "c",
        role: "VP of Operations",
        company: "Loomis Culinary Group",
        city: "Philadelphia, PA",
        email: "rgoldstein@loomisculinary.com",
        phone: "(215) 555-0136",
        status: "prospect",
        ownerId: "rep-tomasz",
        source: "Website demo form",
        companySize: "85 employees · Restaurant group",
        equipmentFocus: "Central commissary cold brew & grinding line",
        billingTerms: "Net 30",
        background:
          "Building a central beverage commissary to serve 8 restaurants. Discovery went well, then went quiet after their head chef departed.",
        nextFollowUp: offsetDateISO(0),
        nextFollowUpNote: "Re-engage on commissary timeline after leadership transition",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-16),
        createdAt: offsetDateISO(-64)
      },
      {
        id: "c-darius",
        name: "Darius Mensah",
        initials: "DM",
        tone: "a",
        role: "Owner",
        company: "Gold Coast Espresso Bar",
        city: "Chicago, IL",
        email: "darius@goldcoastespresso.com",
        phone: "(312) 555-0118",
        status: "warm",
        ownerId: "rep-devon",
        source: "Trade show — Coffee Fest",
        companySize: "9 employees · 2 cafes",
        equipmentFocus: "Dual-boiler espresso bar + Mythos grinders",
        billingTerms: "Equipment financing",
        background:
          "Opening a second bar near Fulton Market in late Q3. Wants preliminary budget numbers for bank loan packet.",
        nextFollowUp: offsetDateISO(5),
        nextFollowUpNote: "Send good-better-best bar equipment budget sheet",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-3),
        createdAt: offsetDateISO(-21)
      },
      {
        id: "c-ingrid",
        name: "Ingrid Solberg",
        initials: "IS",
        tone: "b",
        role: "Operations Lead",
        company: "Fjord & Grain Cafe",
        city: "Minneapolis, MN",
        email: "ingrid@fjordandgrain.com",
        phone: "(612) 555-0140",
        status: "prospect",
        ownerId: "rep-tomasz",
        source: "Inbound spec request",
        companySize: "16 employees · Cafe & mill",
        equipmentFocus: "5kg electric roaster (zero-gas buildout)",
        billingTerms: "Standard 50/50",
        background:
          "Historic building forbids new natural gas lines, so our 3-phase electric 5kg roaster is a rare fit. Reviewing 208V panel capacity with their electrician.",
        nextFollowUp: offsetDateISO(4),
        nextFollowUpNote: "Review electrician panel load report with Tomasz",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-2),
        createdAt: offsetDateISO(-29)
      },
      {
        id: "c-owen",
        name: "Owen MacAllister",
        initials: "OM",
        tone: "c",
        role: "Head of Production",
        company: "Thistle & Rye Roasters",
        city: "Asheville, NC",
        email: "owen@thistleandrye.com",
        phone: "", /* Deliberately sparse field */
        status: "warm",
        ownerId: "rep-priya",
        source: "Webinar — Clean Exhaust 101",
        companySize: "7 employees · Micro-roaster",
        equipmentFocus: "Afterburner retrofit for existing 12kg drum",
        billingTerms: "", /* Deliberately sparse field */
        background:
          "Attended our exhaust emissions webinar after receiving a city odor inquiry. Prefers email communication during morning roast shifts.",
        nextFollowUp: offsetDateISO(7),
        nextFollowUpNote: "Share muffler & thermal oxidizer sizing worksheet",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-5),
        createdAt: offsetDateISO(-18)
      },
      {
        id: "c-rohan",
        name: "Rohan Kulkarni",
        initials: "RK",
        tone: "a",
        role: "Supply Chain Manager",
        company: "Deccan Spice & Bean",
        city: "San Jose, CA",
        email: "rohan@deccanspicebean.com",
        phone: "(408) 555-0167",
        status: "customer",
        ownerId: "rep-devon",
        source: "Existing account",
        companySize: "34 employees · Importer & roaster",
        equipmentFocus: "Commissioned 25kg production roaster last month",
        billingTerms: "Net 30",
        background:
          "Installation signed off ahead of schedule. Great reference account for Northern California prospects considering our 25kg line.",
        nextFollowUp: offsetDateISO(18),
        nextFollowUpNote: "90-day post-commissioning check-in and calibration offer",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-9),
        createdAt: offsetDateISO(-185)
      },
      {
        id: "c-gideon",
        name: "Gideon Park",
        initials: "GP",
        tone: "b",
        role: "Equipment Buyer",
        company: "Harborline Cafes",
        city: "San Diego, CA",
        email: "gpark@harborlinecafes.com",
        phone: "(619) 555-0124",
        status: "customer",
        ownerId: "rep-priya",
        source: "Direct outbound",
        companySize: "41 employees · 5 coastal cafes",
        equipmentFocus: "Grinder fleet + reverse osmosis filtration",
        billingTerms: "Net 30",
        background:
          "Closed grinder replacement package for five cafes last week. Warehouse shipping first three pallets Monday.",
        nextFollowUp: offsetDateISO(10),
        nextFollowUpNote: "Verify freight delivery and schedule technician commissioning",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-2),
        createdAt: offsetDateISO(-76)
      },
      {
        id: "c-samir",
        name: "Samir Haddad",
        initials: "SH",
        tone: "c",
        role: "Founder",
        company: "Cedar & Cardamom Co.",
        city: "Detroit, MI",
        email: "samir@cedarcardamom.com",
        phone: "(313) 555-0190",
        status: "cold",
        ownerId: "rep-tomasz",
        source: "Inbound spec request",
        companySize: "5 employees · Specialty roaster",
        equipmentFocus: "Paused expansion until next spring",
        billingTerms: "",
        background:
          "Put warehouse lease search on hold due to construction delays. Asked us to keep him on the quarterly equipment availability bulletin.",
        nextFollowUp: "", /* Deliberately sparse field */
        nextFollowUpNote: "",
        nextFollowUpDone: false,
        lastContacted: offsetDateISO(-42),
        createdAt: offsetDateISO(-120)
      }
    ];

    const deals = [
      {
        id: "d-saffron-15kg",
        title: "15kg Drum Roaster + Afterburner",
        contactId: "c-nadia",
        company: "Saffron & Steam Roastery",
        amount: 64500,
        stage: "negotiation",
        ownerId: "rep-maren",
        closeDate: offsetDateISO(9),
        daysInStage: 4,
        nextStep: "Confirm ducting elevation drawing and release 40% fabrication deposit invoice"
      },
      {
        id: "d-solis-espresso",
        title: "6-Site Espresso & Filtration Rollout",
        contactId: "c-mateo",
        company: "Solis Hospitality Group",
        amount: 78000,
        stage: "negotiation",
        ownerId: "rep-maren",
        closeDate: offsetDateISO(-2), /* Overdue close date! */
        daysInStage: 11,
        nextStep: "Deliver revised 2-year preventive maintenance SLA for CFO signature"
      },
      {
        id: "d-casabrava-glass",
        title: "Wynwood In-Store 10kg Roastery",
        contactId: "c-beatriz",
        company: "Casa Brava Markets",
        amount: 54000,
        stage: "negotiation",
        ownerId: "rep-maren",
        closeDate: offsetDateISO(6),
        daysInStage: 3,
        nextStep: "Close warranty indemnity redline with Casa Brava legal counsel"
      },
      {
        id: "d-redwood-12kg",
        title: "12kg Roaster + Green Coffee Loader",
        contactId: "c-caleb",
        company: "Redwood Provisions",
        amount: 46500,
        stage: "proposal",
        ownerId: "rep-devon",
        closeDate: offsetDateISO(14),
        daysInStage: 12, /* Stalled >= 10d */
        nextStep: "Obtain landlord roof-flue sign-off and lock Q3 build queue slot"
      },
      {
        id: "d-hearthstone-fleet",
        title: "Batch Brewer & Grinder Refresh (7 Sites)",
        contactId: "c-claire",
        company: "Hearthstone Bakeries",
        amount: 31200,
        stage: "proposal",
        ownerId: "rep-priya",
        closeDate: offsetDateISO(16),
        daysInStage: 5,
        nextStep: "Confirm autumn installation windows for Cherry Creek & Boulder"
      },
      {
        id: "d-copper-10kg",
        title: "10kg Roaster + Destoner + Weigh-Fill",
        contactId: "c-tessa",
        company: "Copper Kettle Collective",
        amount: 42800,
        stage: "proposal",
        ownerId: "rep-devon",
        closeDate: offsetDateISO(21),
        daysInStage: 8,
        nextStep: "Send South Boston lift-gate freight quote and revised CAD footprint"
      },
      {
        id: "d-kuroshio-5kg",
        title: "5kg Precision Telemetry Roaster",
        contactId: "c-keiko",
        company: "Kuroshio Coffee Works",
        amount: 24900,
        stage: "discovery",
        ownerId: "rep-priya",
        closeDate: offsetDateISO(28),
        daysInStage: 4,
        nextStep: "Run live Cropster profile logging session in Seattle demo lab"
      },
      {
        id: "d-loomis-coldbrew",
        title: "Commissary Cold Brew & Grinding Line",
        contactId: "c-rachel",
        company: "Loomis Culinary Group",
        amount: 39500,
        stage: "discovery",
        ownerId: "rep-tomasz",
        closeDate: offsetDateISO(32),
        daysInStage: 16, /* Stalled >= 10d */
        nextStep: "Re-confirm project sponsor and commissary buildout schedule"
      },
      {
        id: "d-fjord-electric",
        title: "5kg 3-Phase Electric Roaster",
        contactId: "c-ingrid",
        company: "Fjord & Grain Cafe",
        amount: 27400,
        stage: "discovery",
        ownerId: "rep-tomasz",
        closeDate: offsetDateISO(25),
        daysInStage: 6,
        nextStep: "Verify 208V 100A panel headroom with Minneapolis electrical contractor"
      },
      {
        id: "d-goldcoast-bar",
        title: "Fulton Market Espresso Bar Package",
        contactId: "c-darius",
        company: "Gold Coast Espresso Bar",
        amount: 22600,
        stage: "qualified",
        ownerId: "rep-devon",
        closeDate: offsetDateISO(45),
        daysInStage: 3,
        nextStep: "Deliver good-better-best equipment budget for SBA loan packet"
      },
      {
        id: "d-thistle-afterburner",
        title: "12kg Catalytic Afterburner Retrofit",
        contactId: "c-owen",
        company: "Thistle & Rye Roasters",
        amount: 16800,
        stage: "qualified",
        ownerId: "rep-priya",
        closeDate: offsetDateISO(39),
        daysInStage: 5,
        nextStep: "Confirm exhaust collar diameter and stack height via email"
      },
      {
        id: "d-saffron-kit",
        title: "Preventive Maintenance & Probe Kit",
        contactId: "c-nadia",
        company: "Saffron & Steam Roastery",
        amount: 6200,
        stage: "won",
        ownerId: "rep-maren",
        closeDate: offsetDateISO(-24),
        daysInStage: 0,
        nextStep: "Delivered and calibrated — spares stocked on site"
      },
      {
        id: "d-deccan-25kg",
        title: "25kg Production Roaster Commissioning",
        contactId: "c-rohan",
        company: "Deccan Spice & Bean",
        amount: 84000,
        stage: "won",
        ownerId: "rep-devon",
        closeDate: offsetDateISO(-14),
        daysInStage: 0,
        nextStep: "Final sign-off complete; 90-day check-in scheduled"
      },
      {
        id: "d-harborline-grinders",
        title: "5-Cafe Grinder & RO Filtration Fleet",
        contactId: "c-gideon",
        company: "Harborline Cafes",
        amount: 28400,
        stage: "won",
        ownerId: "rep-priya",
        closeDate: offsetDateISO(-5),
        daysInStage: 0,
        nextStep: "Freight pallets shipping Monday from Oakland warehouse"
      }
    ];

    const activities = [
      {
        id: "a-1",
        contactId: "c-nadia",
        type: "call",
        authorId: "rep-maren",
        createdAt: offsetTimestampISO(-1, 3),
        outcome: "Connected · 18 min",
        body:
          "Walked through the updated SE Stark bay mechanical drawings with Nadia and her HVAC contractor. They confirmed 14-inch Class-A double-wall clearance through the roof parapet. Nadia asked us to reflect the shorter elbow run on the final quote and include a spare thermocouple kit."
      },
      {
        id: "a-2",
        contactId: "c-nadia",
        type: "email",
        authorId: "rep-tomasz",
        createdAt: offsetTimestampISO(-3, 5),
        outcome: "Sent · Spec sheet attached",
        body:
          "Sent stamped catalytic afterburner airflow specs and UL electrical load table (480V 3-phase) for City of Portland mechanical permit submission."
      },
      {
        id: "a-3",
        contactId: "c-nadia",
        type: "meeting",
        authorId: "rep-maren",
        createdAt: offsetTimestampISO(-9, 2),
        outcome: "On-site walk-through · Portland",
        body:
          "Visited the SE Stark production space. Loading dock has a 48-inch bed height with clear straight-line pallet jack access to the roasting pad—no crane lift needed, which saves ~$2,400 on rigging."
      },
      {
        id: "a-4",
        contactId: "c-nadia",
        type: "note",
        authorId: "rep-maren",
        createdAt: offsetTimestampISO(-15, 4),
        outcome: "Pricing note",
        body:
          "Nadia has board approval up to $68,000 all-in including crating and freight. Holding firm on our $64,500 unit + afterburner bundle and including commissioning labor at no extra charge if deposit lands before month-end."
      },
      {
        id: "a-5",
        contactId: "c-nadia",
        type: "email",
        authorId: "rep-maren",
        createdAt: offsetTimestampISO(-24, 1),
        outcome: "Closed won follow-up",
        body:
          "Confirmed delivery of the maintenance and probe kit ($6,200). Nadia reported zero drift on the bean-temp probes during morning production."
      },
      {
        id: "a-6",
        contactId: "c-mateo",
        type: "call",
        authorId: "rep-maren",
        createdAt: offsetTimestampISO(-6, 4),
        outcome: "Connected · 24 min",
        body:
          "Mateo and his property controller reviewed the 6-site rollout pricing. Machine unit pricing is approved; the only blocker before PO release is adding guaranteed 24-hour weekend technician dispatch for the two downtown Austin hotels."
      },
      {
        id: "a-7",
        contactId: "c-mateo",
        type: "note",
        authorId: "rep-tomasz",
        createdAt: offsetTimestampISO(-8, 2),
        outcome: "Field service check",
        body:
          "Confirmed our Austin service partner can cover 24-hour weekend response for an additional $185/month per location."
      },
      {
        id: "a-8",
        contactId: "c-caleb",
        type: "email",
        authorId: "rep-devon",
        createdAt: offsetTimestampISO(-12, 3),
        outcome: "Proposal delivered",
        body:
          "Sent formal proposal #NB-4092 for the 12kg cast-iron roaster and pneumatic loader ($46,500), including lender-ready equipment schedule and 14-week lead-time guarantee."
      },
      {
        id: "a-9",
        contactId: "c-caleb",
        type: "meeting",
        authorId: "rep-devon",
        createdAt: offsetTimestampISO(-19, 1),
        outcome: "Showroom demo · Oakland",
        body:
          "Caleb and his head baker roasted three test batches of washed Colombian lots. Impressed by recovery time between back-to-back 10kg charges."
      },
      {
        id: "a-10",
        contactId: "c-keiko",
        type: "call",
        authorId: "rep-priya",
        createdAt: offsetTimestampISO(-2, 2),
        outcome: "Connected · 14 min",
        body:
          "Keiko confirmed they want side-by-side thermocouple responsiveness testing on light Nordic-style Ethiopian profiles. Booked Tomasz for a live session later this week."
      },
      {
        id: "a-11",
        contactId: "c-beatriz",
        type: "email",
        authorId: "rep-maren",
        createdAt: offsetTimestampISO(-1, 5),
        outcome: "Redlines received",
        body:
          "Casa Brava counsel returned minor wording edits on section 6.2 (preventive glass-enclosure cleaning access). No commercial or payment term changes."
      },
      {
        id: "a-12",
        contactId: "c-tessa",
        type: "call",
        authorId: "rep-devon",
        createdAt: offsetTimestampISO(-8, 3),
        outcome: "Voicemail + email",
        body:
          "Left voicemail checking whether their South Boston landlord approved the destoner power drop. Attached updated CAD footprint showing 28-inch aisle clearance."
      },
      {
        id: "a-13",
        contactId: "c-claire",
        type: "email",
        authorId: "rep-priya",
        createdAt: offsetTimestampISO(-4, 6),
        outcome: "Quote reviewed",
        body:
          "Claire approved the 7-site burr and batch brewer package ($31,200) pending final construction handover dates for Cherry Creek."
      },
      {
        id: "a-14",
        contactId: "c-rachel",
        type: "note",
        authorId: "rep-tomasz",
        createdAt: offsetTimestampISO(-16, 4),
        outcome: "Account risk",
        body:
          "Heard through our Philadelphia installer that Loomis's culinary director left last week. Need to verify directly with Rachel whether the commissary cold-brew line stays on Q3 capex."
      },
      {
        id: "a-15",
        contactId: "c-ingrid",
        type: "call",
        authorId: "rep-tomasz",
        createdAt: offsetTimestampISO(-2, 1),
        outcome: "Connected · 11 min",
        body:
          "Reviewed breaker clearance for the 5kg electric roaster. Their electrician is pulling a load report on the main 208V service this Thursday."
      },
      {
        id: "a-16",
        contactId: "c-rohan",
        type: "meeting",
        authorId: "rep-devon",
        createdAt: offsetTimestampISO(-14, 2),
        outcome: "Commissioning sign-off",
        body:
          "Completed full commissioning on the 25kg drum roaster in San Jose. Signed acceptance certificate and handed over spare belt and gasket set."
      },
      {
        id: "a-17",
        contactId: "c-gideon",
        type: "email",
        authorId: "rep-priya",
        createdAt: offsetTimestampISO(-2, 4),
        outcome: "PO countersigned",
        body:
          "Received signed PO #HC-8841 for five cafe grinder packages and RO filtration racks ($28,400). Scheduled pallet staging with Oakland warehouse."
      }
    ];

    return {
      contacts: contacts,
      deals: deals,
      activities: activities,
      selectedContactId: "c-nadia"
    };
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
    } catch (_err) {
      /* localStorage unavailable under restricted file:// contexts — fall back cleanly */
    }
    return createSeedState();
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      /* Safe no-op when storage is unavailable */
    }
  }

  function resetState() {
    const fresh = createSeedState();
    saveState(fresh);
    return fresh;
  }

  function getRep(repId) {
    return REPS.find(function (r) {
      return r.id === repId;
    }) || REPS[0];
  }

  function getStage(stageId) {
    return STAGES.find(function (s) {
      return s.id === stageId;
    }) || STAGES[0];
  }

  function makeInitials(fullName) {
    const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function pickTone(str) {
    const tones = ["a", "b", "c", "d"];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) % 997;
    }
    return tones[Math.abs(hash) % tones.length];
  }

  window.KestrelData = {
    REPS: REPS,
    STAGES: STAGES,
    CONTACT_STATUSES: CONTACT_STATUSES,
    offsetDateISO: offsetDateISO,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    getRep: getRep,
    getStage: getStage,
    makeInitials: makeInitials,
    pickTone: pickTone
  };
})();

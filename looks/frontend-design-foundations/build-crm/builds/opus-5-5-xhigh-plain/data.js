/* Relay CRM: demo data.
   Everything here is invented: people, companies, phone numbers (555-01xx is
   reserved for fiction) and `.example` email domains.
   Dates are written relative to SEED_TODAY. app.js shifts every date forward
   on first load so the pipeline looks current whatever day it is opened. */
window.CRM_SEED = (function () {
  'use strict';

  const SEED_TODAY = '2026-11-16';

  // ---------------------------------------------------------------- team
  const reps = [
    { id: 'r1', name: 'Maya Okafor', role: 'Account Executive', color: 1 },
    { id: 'r2', name: 'Daniel Reyes', role: 'Account Executive', color: 2 },
    { id: 'r3', name: 'Priya Natarajan', role: 'Senior Account Executive', color: 3 },
    { id: 'r4', name: 'Sam Whitfield', role: 'Sales Manager', color: 4 },
  ];

  // ----------------------------------------------------------- companies
  const companies = [
    { id: 'co1', name: 'Harbor & Pine Logistics', industry: 'Logistics', size: 220, city: 'Portland, OR', area: '503', domain: 'harborpine.example' },
    { id: 'co2', name: 'Kestrel Health', industry: 'Healthcare', size: 540, city: 'Denver, CO', area: '303', domain: 'kestrelhealth.example' },
    { id: 'co3', name: 'Bluefin Analytics', industry: 'Software', size: 85, city: 'Austin, TX', area: '512', domain: 'bluefin.example' },
    { id: 'co4', name: 'Copperleaf Foods', industry: 'Food & beverage', size: 310, city: 'Sacramento, CA', area: '916', domain: 'copperleaf.example' },
    { id: 'co5', name: 'Northgate Property Group', industry: 'Real estate', size: 140, city: 'Chicago, IL', area: '312', domain: 'northgatepg.example' },
    { id: 'co6', name: 'Lumen Dental Partners', industry: 'Healthcare', size: 95, city: 'Phoenix, AZ', area: '602', domain: 'lumendental.example' },
    { id: 'co7', name: 'Summit Ridge Outfitters', industry: 'Retail', size: 410, city: 'Salt Lake City, UT', area: '801', domain: 'summitridge.example' },
    { id: 'co8', name: 'Ironwood Manufacturing', industry: 'Manufacturing', size: 760, city: 'Columbus, OH', area: '614', domain: 'ironwoodmfg.example' },
    { id: 'co9', name: 'Tidewater Credit Union', industry: 'Financial services', size: 180, city: 'Norfolk, VA', area: '757', domain: 'tidewatercu.example' },
    { id: 'co10', name: 'Fernhill Academy', industry: 'Education', size: 120, city: 'Seattle, WA', area: '206', domain: 'fernhill.example' },
    { id: 'co11', name: 'Brightline Architecture', industry: 'Professional services', size: 60, city: 'Minneapolis, MN', area: '612', domain: 'brightline.example' },
    { id: 'co12', name: 'Orchard Lane Bakeries', industry: 'Food & beverage', size: 75, city: 'Burlington, VT', area: '802', domain: 'orchardlane.example' },
    { id: 'co13', name: 'Meridian Urgent Care', industry: 'Healthcare', size: 260, city: 'Nashville, TN', area: '615', domain: 'meridianuc.example' },
    { id: 'co14', name: 'Granite Peak Construction', industry: 'Construction', size: 330, city: 'Boise, ID', area: '208', domain: 'granitepeak.example' },
    { id: 'co15', name: 'Silverlake Hotels', industry: 'Hospitality', size: 890, city: 'San Diego, CA', area: '619', domain: 'silverlake.example' },
    { id: 'co16', name: 'Wrenfield Insurance', industry: 'Insurance', size: 450, city: 'Hartford, CT', area: '860', domain: 'wrenfield.example' },
  ];

  // ------------------------------------------------------------ contacts
  // [id, first, last, title, company, lifecycle, owner, createdAt, daysSinceLastTouch, tags]
  const contactRows = [
    ['c1', 'Elena', 'Vasquez', 'VP of Operations', 'co1', 'customer', 'r1', '2025-03-12', 2, ['Champion', 'Renewal Q1']],
    ['c2', 'Marcus', 'Bell', 'IT Director', 'co1', 'customer', 'r1', '2025-04-02', 2, ['Technical']],
    ['c3', 'Jordan', 'Kim', 'Chief Operating Officer', 'co2', 'prospect', 'r2', '2026-06-18', 1, ['Decision maker']],
    ['c4', 'Aisha', 'Rahman', 'Procurement Manager', 'co2', 'prospect', 'r2', '2026-03-09', 12, []],
    ['c5', 'Liam', "O'Connor", 'Head of Data', 'co3', 'customer', 'r3', '2025-06-21', 4, ['Champion']],
    ['c6', 'Sofia', 'Marchetti', 'CFO', 'co4', 'prospect', 'r1', '2026-08-27', 6, ['Decision maker']],
    ['c7', 'Ben', 'Adeyemi', 'Plant Manager', 'co4', 'lead', 'r1', '2026-10-09', 9, []],
    ['c8', 'Hannah', 'Greer', 'Director of Facilities', 'co5', 'prospect', 'r4', '2026-07-14', 3, []],
    ['c9', 'Victor', 'Lindqvist', 'Practice Administrator', 'co6', 'customer', 'r2', '2025-11-03', 5, ['Renewal Q4']],
    ['c10', 'Grace', 'Thompson', 'VP of Retail Operations', 'co7', 'prospect', 'r3', '2026-05-20', 0, ['Decision maker']],
    ['c11', 'Noah', 'Patel', 'E-commerce Lead', 'co7', 'lead', 'r3', '2026-10-22', 15, []],
    ['c12', 'Rachel', 'Dunn', 'Operations Director', 'co8', 'prospect', 'r1', '2026-06-04', 1, ['Champion']],
    ['c13', 'Kenji', 'Watanabe', 'CIO', 'co8', 'lead', 'r1', '2026-09-15', 8, ['Technical']],
    ['c14', 'Olivia', 'Brooks', 'VP of Member Services', 'co9', 'customer', 'r4', '2025-09-08', 7, ['Champion']],
    ['c15', 'Ethan', 'Morales', 'Head of IT', 'co10', 'lead', 'r2', '2026-10-01', 11, ['Technical']],
    ['c16', 'Chloe', 'Fischer', 'Principal', 'co11', 'former', 'r4', '2025-07-15', 58, []],
    ['c17', 'David', 'Osei', 'Owner', 'co12', 'customer', 'r3', '2026-02-11', 10, []],
    ['c18', 'Isabel', 'Cruz', 'Regional Director', 'co13', 'prospect', 'r2', '2026-04-16', 4, []],
    ['c19', 'Tyler', 'Nguyen', 'Project Controls Manager', 'co14', 'lead', 'r4', '2026-05-27', 20, []],
    ['c20', 'Amara', 'Nwosu', 'Director of Revenue Management', 'co15', 'prospect', 'r1', '2026-07-30', 3, ['Decision maker']],
    ['c21', 'Patrick', 'Hale', 'General Manager', 'co15', 'lead', 'r1', '2026-08-12', 44, []],
    ['c22', 'Mei', 'Chen', 'Claims Operations Lead', 'co16', 'lead', 'r3', '2026-10-13', 6, []],
    ['c23', 'Samuel', 'Ortiz', 'VP of Finance', 'co16', 'prospect', 'r3', '2026-09-02', 2, ['Decision maker']],
    ['c24', 'Zoe', 'Hartman', 'Office Manager', 'co6', 'customer', 'r2', '2026-01-19', 26, []],
    ['c25', 'Lucas', 'Ferreira', 'Logistics Coordinator', 'co1', 'customer', 'r1', '2026-04-21', 33, []],
    ['c26', 'Nadia', 'Haddad', 'Director of Clinical Operations', 'co2', 'lead', 'r2', '2026-10-27', 8, []],
    ['c27', 'Owen', 'McAllister', 'Site Superintendent', 'co14', 'lead', 'r4', '2026-09-29', 13, []],
    ['c28', 'Priscilla', 'Grant', 'Chief of Staff', 'co5', 'lead', 'r4', '2026-10-19', 17, []],
    ['c29', 'Felix', 'Romero', 'Store Systems Manager', 'co7', 'prospect', 'r3', '2026-06-08', 9, ['Technical']],
    ['c30', 'Ruth', 'Abernathy', 'Branch Operations Manager', 'co9', 'customer', 'r4', '2026-03-03', 4, []],
    ['c31', 'Jonah', 'Weiss', 'Controller', 'co3', 'customer', 'r3', '2025-12-02', 39, []],
    ['c32', 'Leah', 'Sorensen', 'Facilities Manager', 'co10', 'lead', 'r2', '2026-04-28', 13, []],
  ];

  // --------------------------------------------------------------- deals
  // [id, contact, name, stage, value, closeDate, createdAt, stageChangedAt, lostReason]
  // Open deals: closeDate is the expected close. Won/lost: the actual close.
  const dealRows = [
    ['d1', 'c1', 'Fleet module expansion', 'negotiation', 48000, '2026-11-28', '2026-10-02', '2026-11-05'],
    ['d2', 'c3', 'Clinic scheduling rollout (12 sites)', 'proposal', 126000, '2026-12-19', '2026-08-24', '2026-10-30'],
    ['d3', 'c6', 'Ops Suite for 3 plants', 'qualified', 72000, '2027-01-29', '2026-09-10', '2026-10-15'],
    ['d4', 'c7', 'Fresno plant pilot', 'lead', 9500, '2026-12-11', '2026-10-09', '2026-10-09'],
    ['d5', 'c8', 'Maintenance work orders', 'proposal', 38000, '2026-12-04', '2026-07-20', '2026-10-21'],
    ['d6', 'c10', 'Store ops platform (42 stores)', 'negotiation', 164000, '2026-12-15', '2026-05-28', '2026-11-02'],
    ['d7', 'c11', 'Online fulfilment add-on', 'lead', 18000, '2027-02-12', '2026-10-22', '2026-10-22'],
    ['d8', 'c12', 'Shop-floor scheduling', 'proposal', 92000, '2026-12-22', '2026-06-15', '2026-11-09'],
    ['d9', 'c13', 'ERP integration package', 'qualified', 24000, '2027-01-15', '2026-09-18', '2026-10-26'],
    ['d10', 'c15', 'Campus facilities pilot', 'lead', 12000, '2027-01-20', '2026-10-01', '2026-10-01'],
    ['d11', 'c18', 'Clinic staffing (8 locations)', 'qualified', 66000, '2027-01-08', '2026-09-21', '2026-10-12'],
    ['d12', 'c19', 'Field crew scheduling', 'lead', 28000, '2027-02-26', '2026-10-26', '2026-10-26'],
    ['d13', 'c20', 'Housekeeping ops (6 properties)', 'proposal', 110000, '2026-12-30', '2026-08-03', '2026-11-04'],
    ['d14', 'c23', 'Claims team workflow', 'qualified', 54000, '2027-01-29', '2026-09-04', '2026-10-08'],
    ['d15', 'c22', 'Adjuster mobile app', 'lead', 15000, '2027-03-12', '2026-10-13', '2026-10-13'],
    ['d16', 'c5', 'Analytics add-on', 'negotiation', 21000, '2026-11-20', '2026-10-06', '2026-11-03'],
    ['d17', 'c14', 'Branch expansion (4 branches)', 'proposal', 32000, '2026-12-10', '2026-09-23', '2026-11-06'],
    ['d18', 'c9', '2027 renewal + 2 new offices', 'negotiation', 27500, '2026-11-13', '2026-09-15', '2026-10-20'],
    ['d19', 'c26', 'Clinical ops analytics', 'lead', 22000, '2027-02-05', '2026-10-27', '2026-10-27'],
    ['d20', 'c1', '2027 renewal', 'qualified', 84000, '2027-01-29', '2026-10-28', '2026-11-10'],
    ['d21', 'c17', 'Second bakery location', 'proposal', 7800, '2026-12-01', '2026-10-05', '2026-11-01'],
    ['d22', 'c28', 'Tenant portal integration', 'lead', 14000, '2027-03-01', '2026-10-19', '2026-10-19'],
    ['d23', 'c27', 'Equipment tracking', 'qualified', 19500, '2027-01-22', '2026-09-29', '2026-10-23'],
    ['d24', 'c29', 'Handheld scanner integration', 'qualified', 16000, '2027-01-14', '2026-08-11', '2026-09-30'],

    ['w1', 'c1', 'Ops Suite annual plan', 'won', 84000, '2026-01-28', '2025-10-14'],
    ['w2', 'c5', 'Platform subscription', 'won', 46000, '2025-12-12', '2025-08-19'],
    ['w3', 'c9', 'Practice scheduling (6 offices)', 'won', 24000, '2026-02-20', '2025-11-10'],
    ['w4', 'c14', 'Member services suite', 'won', 58000, '2026-03-17', '2025-10-01'],
    ['w5', 'c17', 'Starter plan', 'won', 6200, '2026-04-08', '2026-02-16'],
    ['w6', 'c25', 'Dock scheduling add-on', 'won', 18500, '2026-05-14', '2026-04-21'],
    ['w7', 'c30', 'Branch operations pilot', 'won', 12000, '2026-06-03', '2026-03-10'],
    ['w8', 'c31', 'Seat expansion (+25)', 'won', 15000, '2026-06-26', '2026-05-30'],
    ['w9', 'c24', 'Patient reminders add-on', 'won', 8400, '2026-07-22', '2026-06-15'],
    ['w10', 'c2', 'Driver app rollout', 'won', 36000, '2026-08-12', '2026-05-19'],
    ['w11', 'c14', 'Compliance reporting', 'won', 22000, '2026-09-09', '2026-07-07'],
    ['w12', 'c5', 'Data warehouse connector', 'won', 19000, '2026-09-30', '2026-08-04'],
    ['w13', 'c1', 'Warehouse labor planning', 'won', 41000, '2026-10-14', '2026-07-21'],
    ['w14', 'c9', 'Onboarding services', 'won', 6500, '2026-10-29', '2026-10-08'],
    ['w15', 'c17', 'Inventory add-on', 'won', 4800, '2026-11-06', '2026-10-16'],
    ['w16', 'c30', 'Mobile member app', 'won', 26000, '2026-11-12', '2026-08-25'],
    ['w17', 'c16', 'Project tracking', 'won', 14000, '2025-12-18', '2025-07-15'],

    ['l1', 'c16', '2026 renewal', 'lost', 14000, '2026-09-18', '2026-08-01', null, 'Budget cut; moving back to spreadsheets'],
    ['l2', 'c4', 'Two-clinic pilot', 'lost', 18000, '2026-08-05', '2026-04-02', null, 'Chose the incumbent vendor'],
    ['l3', 'c19', 'Safety compliance module', 'lost', 11000, '2026-10-21', '2026-06-02', null, 'No decision; project shelved'],
    ['l4', 'c21', 'Front desk pilot', 'lost', 9000, '2026-10-02', '2026-08-12', null, 'Went with a cheaper point solution'],
    ['l5', 'c18', 'Telehealth scheduling', 'lost', 24000, '2026-06-11', '2026-04-20', null, 'Timing; revisit in 2027'],
    ['l6', 'c32', 'Summer program scheduling', 'lost', 6000, '2026-11-03', '2026-05-04', null, 'Budget frozen until next fiscal year'],
  ];

  // --------------------------------------------------------------- tasks
  const tasks = [
    ['t1', 'c1', 'Send MSA redlines back to legal', '2026-11-18'],
    ['t2', 'c1', 'Confirm telematics API access with Marcus', '2026-11-15'],
    ['t3', 'c1', 'Prepare 2027 renewal pricing', '2026-12-08'],
    ['t4', 'c1', 'Share QBR deck', '2026-10-05', true],
    ['t5', 'c3', 'Send security questionnaire answers', '2026-11-19'],
    ['t6', 'c10', 'Review redlines on order form', '2026-11-17'],
    ['t7', 'c12', 'Book on-site demo at the Columbus plant', '2026-11-20'],
    ['t8', 'c20', 'Follow up after proposal walkthrough', '2026-11-13'],
    ['t9', 'c9', 'Chase signature on renewal', '2026-11-14'],
    ['t10', 'c8', 'Send work-order case study', '2026-11-21'],
    ['t11', 'c6', 'Intro call with plant operations lead', '2026-11-24'],
    ['t12', 'c18', 'Pitch staffing angle after telehealth loss', '2026-11-25'],
    ['t13', 'c14', 'Schedule branch rollout kickoff', '2026-11-30'],
    ['t14', 'c5', 'Send add-on order form', '2026-11-18'],
    ['t15', 'c23', 'Business case review with finance', '2026-12-02'],
    ['t16', 'c16', 'Check in on 2027 budget', '2027-01-12'],
    ['t17', 'c13', 'Send ERP integration spec', '2026-11-16'],
    ['t18', 'c3', 'Draft mutual action plan', '2026-11-10', true],
  ];

  // ---------------------------------------------------------- activities
  // Hand-written history for a couple of contacts; templated for the rest.
  const HANDWRITTEN = {
    c1: [
      ['meeting', '2026-11-14T10:30', 'Fleet module scoping session', 'Walked through the fleet module with Elena, Marcus and two regional dispatch leads. They want GPS hand-off from their telematics provider; Marcus is confirming API access. Pricing accepted in principle, legal review is next.'],
      ['email', '2026-11-10T16:05', 'Sent revised order form', 'Updated the order form with a 3-year option (8% discount) and the dispatcher training package. Elena forwarded it to legal the same afternoon.'],
      ['call', '2026-11-05T11:00', 'Pricing call', 'Elena asked for per-vehicle pricing instead of per-seat. At their fleet size it comes out about 6% higher, but she prefers it for budget predictability. Moved the deal to negotiation.'],
      ['note', '2026-10-28T09:15', 'Note', 'After the regional reorg Elena also owns the Tacoma warehouse. Good expansion candidate once the fleet rollout lands. Opened the 2027 renewal early so it does not collide with year-end.'],
      ['meeting', '2026-10-02T14:00', 'Quarterly business review', 'Adoption is at 91% of licensed seats. Dispatch asked for better offline support in the mobile app (shared with product). Elena brought up fleet tracking unprompted, so I opened a deal.'],
      ['call', '2026-09-16T13:30', 'Check-in call', 'Labor planning pilot is going well at the Portland DC. Elena wants all three warehouses live before peak season.'],
      ['meeting', '2026-08-27T10:00', 'Labor planning demo', 'Demo for Elena and her three warehouse GMs. They liked forecast-based staffing and asked about union shift rules, which we support.'],
      ['note', '2026-08-03T08:45', 'Note', 'Elena prefers a short agenda the day before any meeting and does not like cold outreach to her team. Route new contacts through her.'],
      ['email', '2026-06-12T15:20', 'Shared usage report', 'Sent the Q2 usage report. Last-minute schedule changes are down 38% since go-live.'],
      ['meeting', '2026-02-04T09:30', 'Implementation kickoff', 'Kickoff for the Ops Suite with Elena, Marcus and the dispatch leads. Go-live targeted for March 15.'],
    ],
    c16: [
      ['email', '2026-09-19T10:10', 'Checked in after renewal', 'Thanked Chloe for the candid feedback on the renewal. She said to check back in January once their 2027 budget is set.'],
      ['call', '2026-09-11T15:00', 'Renewal call', 'Software budget was cut 30% after they lost a large client. Project tracking is moving back to spreadsheets for now. Relationship is still good.'],
      ['meeting', '2026-04-22T11:00', 'Quarterly business review', 'Usage dropped after two project managers left. Offered a free admin refresher session.'],
    ],
  };

  // [phase, title, body]. Phase orders pre-sale touches so older ones read earlier in the funnel.
  const PRESALE = {
    call: [
      [0, 'Discovery call', 'Walked through how {company} schedules today: spreadsheets plus a shared calendar. {first} estimates managers lose about six hours a week to rework.'],
      [0, 'Left voicemail', 'No answer. Left a short voicemail and followed up by email with two times for a call.'],
      [2, 'Check-in call', '{first} confirmed the evaluation is on track. Next step is looping in finance for budget sign-off.'],
      [3, 'Pricing questions', '{first} asked for per-site and per-seat pricing side by side. Sending both, plus a 3-year scenario.'],
    ],
    email: [
      [0, 'Sent intro and case study', 'Shared the case study from a {industry} team of similar size and suggested a 30-minute intro.'],
      [1, 'Sent recap and next steps', 'Recapped owners, timeline and what we need from their IT team before a pilot.'],
      [2, 'Answered security questions', 'Covered SSO, data retention and audit logs. Attached our latest SOC 2 report.'],
      [3, 'Sent proposal', 'Proposal sent with two pricing options and an implementation plan. {first} is sharing it with finance this week.'],
      [3, 'Follow-up', 'Nudged {first} on the open questions from last week and offered a short call if easier.'],
    ],
    meeting: [
      [1, 'Product demo', 'Demo for {first} and three team leads. Strongest reactions to the mobile app and automated shift swaps.'],
      [2, 'Technical deep-dive', 'Went through integrations and SSO with their IT team. No blockers; they want a sandbox first.'],
      [2, 'Stakeholder meeting', 'Met {first} and their finance partner. Agreed on success criteria for a 60-day pilot.'],
    ],
    note: [
      [0, 'Note', '{first} prefers email over calls and is easiest to reach before 9am.'],
      [1, 'Note', 'Budget planning at {company} starts in January. We need a proposal in their hands before then.'],
      [1, 'Note', 'Procurement at {company} needs about three weeks to onboard any new vendor. Build that into the timeline.'],
      [2, 'Note', 'They are also looking at a larger all-in-one suite. Our angle: live in weeks, not quarters.'],
    ],
  };

  const CUSTOMER = {
    call: [
      [0, 'Check-in call', 'Quick pulse check with {first}. The team is happy; the main ask is better reporting for regional managers.'],
      [0, 'Support follow-up', 'Followed up on last week’s sync issue. Fixed in the latest release and {first} confirmed it is resolved.'],
      [0, 'Renewal timing', 'Talked through renewal timing. {first} wants paperwork early to avoid the year-end freeze.'],
    ],
    email: [
      [0, 'Shared usage report', 'Sent the quarterly usage report: weekly active users up, last-minute schedule changes down.'],
      [0, 'Sent release notes', 'Highlighted the new availability rules and offline mode for {first}’s team.'],
      [0, 'Sent admin guide', 'Shared the admin setup guide and a recording of the last training session.'],
    ],
    meeting: [
      [0, 'Quarterly business review', 'Reviewed adoption, support tickets and goals for next quarter. {first} asked about rolling out to more sites.'],
      [0, 'Admin training', 'Ran admin training for {first}’s team leads. Good engagement and a few requests for templates.'],
      [0, 'On-site visit', 'Visited the {city} office and met the frontline managers who use it every day.'],
    ],
    note: [
      [0, 'Note', '{first} mentioned another region is still on spreadsheets. Possible expansion next year.'],
      [0, 'Note', 'Feature request from {first}: export schedules straight to payroll. Logged with product.'],
      [0, 'Note', '{first} prefers a short agenda the day before any meeting.'],
    ],
  };

  const MIX = {
    lead: ['email', 'email', 'call', 'call', 'note'],
    prospect: ['call', 'email', 'email', 'meeting', 'meeting', 'note'],
    customer: ['meeting', 'email', 'call', 'note'],
  };

  const STAGE_NAMES = { lead: 'Lead', qualified: 'Qualified', proposal: 'Proposal', negotiation: 'Negotiation' };

  // ------------------------------------------------------------- helpers
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function addDays(dateStr, n) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  }
  const pad = (n) => String(n).padStart(2, '0');
  const usd = (n) => '$' + n.toLocaleString('en-US');
  function stamp(dateStr, rnd) {
    return `${dateStr}T${pad(8 + Math.floor(rnd() * 9))}:${pad(Math.floor(rnd() * 12) * 5)}`;
  }

  // --------------------------------------------------------------- build
  const companyById = Object.fromEntries(companies.map((c) => [c.id, c]));

  const contacts = contactRows.map(([id, first, last, title, companyId, stage, ownerId, createdAt, touch, tags], i) => {
    const co = companyById[companyId];
    const slug = `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, '');
    return {
      id, first, last, title, companyId, stage, ownerId, createdAt, tags,
      email: `${slug}@${co.domain}`,
      phone: `(${co.area}) 555-01${pad(10 + i)}`,
      city: co.city,
      touch,
    };
  });
  const contactById = Object.fromEntries(contacts.map((c) => [c.id, c]));

  const deals = dealRows.map(([id, contactId, name, stage, value, closeDate, createdAt, stageChangedAt, lostReason]) => {
    const closed = stage === 'won' || stage === 'lost';
    return {
      id, contactId, name, stage, value,
      ownerId: contactById[contactId].ownerId,
      closeDate, createdAt,
      stageChangedAt: closed ? closeDate : stageChangedAt,
      closedAt: closed ? closeDate : null,
      lostReason: lostReason || null,
    };
  });

  let seq = 0;
  const nextId = () => 'a' + ++seq;
  const activities = [];

  function fill(text, c) {
    const co = companyById[c.companyId];
    return text
      .replace(/\{first\}/g, c.first)
      .replace(/\{company\}/g, co.name)
      .replace(/\{city\}/g, co.city.split(',')[0])
      .replace(/\{industry\}/g, co.industry.toLowerCase());
  }

  contacts.forEach((c, i) => {
    const handwritten = HANDWRITTEN[c.id];
    if (handwritten) {
      handwritten.forEach(([type, at, title, body]) =>
        activities.push({ id: nextId(), contactId: c.id, type, title, body, authorId: c.ownerId, at }));
      return;
    }
    const rnd = mulberry32(1000 + i * 7919);
    const presale = c.stage === 'lead' || c.stage === 'prospect';
    const lib = presale ? PRESALE : CUSTOMER;
    const mix = MIX[c.stage] || MIX.customer;
    const count = c.stage === 'lead' ? 2 + Math.floor(rnd() * 2) : 3 + Math.floor(rnd() * 3);

    const picks = [];
    const used = new Set();
    for (let guard = 0; picks.length < count && guard < 40; guard++) {
      const type = mix[Math.floor(rnd() * mix.length)];
      const pool = lib[type]
        .map((t, idx) => ({ t, type, key: type + idx }))
        .filter((o) => !used.has(o.key) && (c.stage !== 'lead' || o.t[0] <= 1));
      if (!pool.length) continue;
      const o = pool[Math.floor(rnd() * pool.length)];
      used.add(o.key);
      picks.push(o);
    }
    picks.sort((a, b) => b.t[0] - a.t[0]); // furthest along = most recent

    let daysAgo = c.touch;
    for (const o of picks) {
      const date = addDays(SEED_TODAY, -daysAgo);
      if (date < c.createdAt) break;
      activities.push({
        id: nextId(), contactId: c.id, type: o.type, title: o.t[1], body: fill(o.t[2], c),
        authorId: c.ownerId, at: stamp(date, rnd),
      });
      daysAgo += 4 + Math.floor(rnd() * 14);
    }
  });

  deals.forEach((d) => {
    const rnd = mulberry32(hash(d.id));
    const push = (date, title, body) =>
      activities.push({ id: nextId(), contactId: d.contactId, type: 'deal', title, body, authorId: d.ownerId, at: stamp(date, rnd) });
    push(d.createdAt, 'Deal created', `${d.name} · ${usd(d.value)}`);
    if (d.stage === 'won') push(d.closedAt, 'Deal won', `${d.name} · ${usd(d.value)}`);
    else if (d.stage === 'lost') push(d.closedAt, 'Deal lost', `${d.name} · ${d.lostReason}`);
    else if (d.stageChangedAt !== d.createdAt) push(d.stageChangedAt, `Deal moved to ${STAGE_NAMES[d.stage]}`, d.name);
  });

  contacts.forEach((c) => delete c.touch);

  return {
    today: SEED_TODAY,
    data: {
      reps,
      companies: companies.map(({ area, ...co }) => co),
      contacts,
      deals,
      activities,
      tasks: tasks.map(([id, contactId, title, due, done]) => ({
        id, contactId, title, due, done: !!done, ownerId: contactById[contactId].ownerId,
      })),
    },
  };
})();

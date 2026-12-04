/* Sample data for the Tern CRM demo. Everything here is invented.
   Dates are stored as offsets from "now" so the app always looks current. */
(function () {
  'use strict';

  const DAY = 864e5;
  const now = Date.now();
  const ago = (d) => new Date(now - d * DAY).toISOString();
  const ahead = (d) => new Date(now + d * DAY).toISOString(); // negative = in the past
  // Activity timestamps get a varied time of day so they don't all read as "now".
  const stamp = (d, i) => {
    const t = new Date(now - d * DAY);
    t.setHours(9 + ((i * 7) % 9), (i * 17) % 60, 0, 0);
    return t.toISOString();
  };

  const team = [
    { id: 'maya', name: 'Maya Okafor', role: 'Head of Sales' },
    { id: 'dev', name: 'Dev Patel', role: 'Account Executive' },
    { id: 'lena', name: 'Lena Fischer', role: 'Account Executive' },
    { id: 'tomas', name: 'Tomás Rivera', role: 'Sales Development' },
  ];

  // prob = how likely a deal in this stage is to close (used for the weighted forecast).
  // ramp = which step of the one-hue stage ramp (--stage-N in styles.css) the stage wears.
  const stages = [
    { id: 'lead', name: 'Lead', prob: 0.1, open: true, board: true, ramp: 1 },
    { id: 'qualified', name: 'Qualified', prob: 0.3, open: true, board: true, ramp: 2 },
    { id: 'proposal', name: 'Proposal', prob: 0.6, open: true, board: true, ramp: 3 },
    { id: 'negotiation', name: 'Negotiation', prob: 0.8, open: true, board: true, ramp: 4 },
    { id: 'won', name: 'Won', prob: 1, open: false, board: true },
    { id: 'lost', name: 'Lost', prob: 0, open: false, board: false },
  ];

  // Period-over-period changes for the stat tiles. Invented: the sample data has no history to compute them from.
  const deltas = {
    open: { dir: 'up', pct: 8, good: true, vs: 'last month' },
    weighted: { dir: 'down', pct: 3, good: false, vs: 'last month' },
    won: { dir: 'up', pct: 14, good: true, vs: 'last quarter' },
  };

  const companies = [
    { id: 'co1', name: 'Harbor & Pine Hotels', domain: 'harborpine.example', industry: 'Hospitality', size: 120, city: 'Portland, ME' },
    { id: 'co2', name: 'Lumen Dental Group', domain: 'lumendental.example', industry: 'Healthcare', size: 85, city: 'Columbus, OH' },
    { id: 'co3', name: 'Tidewater Logistics', domain: 'tidewaterlog.example', industry: 'Logistics', size: 340, city: 'Norfolk, VA' },
    { id: 'co4', name: 'Brightpath Schools', domain: 'brightpath.example', industry: 'Education', size: 210, city: 'Austin, TX' },
    { id: 'co5', name: 'Ferro Studio', domain: 'ferrostudio.example', industry: 'Design', size: 18, city: 'Brooklyn, NY' },
    { id: 'co6', name: 'Copperleaf Foods', domain: 'copperleaf.example', industry: 'Food & beverage', size: 460, city: 'Denver, CO' },
    { id: 'co7', name: 'Alder Health', domain: 'alderhealth.example', industry: 'Healthcare', size: 600, city: 'Seattle, WA' },
    { id: 'co8', name: 'Kestrel Robotics', domain: 'kestrelrobotics.example', industry: 'Manufacturing', size: 150, city: 'Pittsburgh, PA' },
    { id: 'co9', name: 'Mosaic Legal', domain: 'mosaiclegal.example', industry: 'Professional services', size: 40, city: 'Chicago, IL' },
    { id: 'co10', name: 'Vantage Fitness', domain: 'vantagefit.example', industry: 'Fitness & wellness', size: 75, city: 'Phoenix, AZ' },
    { id: 'co11', name: 'Orchard Works', domain: 'orchardworks.example', industry: 'Agriculture', size: 55, city: 'Sacramento, CA' },
    { id: 'co12', name: 'Summit Outfitters', domain: 'summitoutfit.example', industry: 'Retail', size: 280, city: 'Boulder, CO' },
    { id: 'co13', name: 'Quill & Co.', domain: 'quillco.example', industry: 'Publishing', size: 25, city: 'Boston, MA' },
    { id: 'co14', name: 'Bluefin Marine', domain: 'bluefinmarine.example', industry: 'Manufacturing', size: 95, city: 'San Diego, CA' },
    { id: 'co15', name: 'Redwood Credit Union', domain: 'redwoodcu.example', industry: 'Financial services', size: 410, city: 'Santa Rosa, CA' },
    { id: 'co16', name: 'Parallel Labs', domain: 'parallellabs.example', industry: 'Software', size: 62, city: 'Toronto, ON' },
  ];

  const domainOf = Object.fromEntries(companies.map((c) => [c.id, c.domain]));
  const person = (id, first, last, title, company, status, owner, phone, createdDaysAgo, tags = []) => ({
    id, first, last, title, company, status, owner, phone, tags,
    email: `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, '') + '@' + domainOf[company],
    created: ago(createdDaysAgo),
  });

  const contacts = [
    person('c1', 'Priya', 'Nair', 'Director of Operations', 'co1', 'customer', 'maya', '(207) 555-0142', 140, ['Champion', 'Renewal']),
    person('c2', 'Marcus', 'Hale', 'General Manager', 'co1', 'prospect', 'dev', '(207) 555-0187', 62),
    person('c3', 'Elena', 'Voss', 'Practice Owner', 'co2', 'prospect', 'dev', '(614) 555-0119', 33, ['Decision maker']),
    person('c4', 'Jamal', 'Whitfield', 'VP of Operations', 'co3', 'prospect', 'lena', '(757) 555-0163', 54, ['Decision maker']),
    person('c5', 'Sofia', 'Marchetti', 'Head of Procurement', 'co3', 'lead', 'tomas', '(757) 555-0128', 22, ['Referral']),
    person('c6', 'Grace', 'Lindqvist', 'Technology Superintendent', 'co4', 'prospect', 'maya', '(512) 555-0174', 47, ['Public sector']),
    person('c7', 'Theo', 'Brandt', 'Founder', 'co5', 'customer', 'lena', '(718) 555-0136', 210),
    person('c8', 'Aisha', 'Rahman', 'COO', 'co6', 'prospect', 'maya', '(303) 555-0109', 41, ['Decision maker', 'Multi-site']),
    person('c9', 'Noah', 'Kessler', 'IT Director', 'co7', 'lead', 'tomas', '(206) 555-0191', 26, ['Security review']),
    person('c10', 'Camille', 'Durand', 'Director of Clinical Staffing', 'co7', 'prospect', 'dev', '(206) 555-0153', 38, ['HIPAA']),
    person('c11', 'Ravi', 'Subramanian', 'Plant Manager', 'co8', 'prospect', 'lena', '(412) 555-0147', 30),
    person('c12', 'Hannah', 'Cole', 'Managing Partner', 'co9', 'customer', 'maya', '(312) 555-0166', 190, ['Champion']),
    person('c13', 'Diego', 'Alvarez', 'Owner', 'co10', 'lead', 'tomas', '(602) 555-0122', 8, ['Inbound']),
    person('c14', 'Mei-Ling', 'Zhou', 'Front Desk Lead', 'co10', 'lead', 'tomas', '(602) 555-0138', 19),
    person('c15', 'Oliver', 'Grant', 'Farm Manager', 'co11', 'inactive', 'dev', '(916) 555-0171', 180),
    person('c16', 'Zainab', 'Bello', 'Retail Director', 'co12', 'prospect', 'lena', '(303) 555-0182', 36, ['Seasonal']),
    person('c17', 'Callum', 'Ross', 'E-commerce Manager', 'co12', 'lead', 'tomas', '(303) 555-0114', 12),
    person('c18', 'Ingrid', 'Solheim', 'Editor in Chief', 'co13', 'customer', 'dev', '(617) 555-0155', 120),
    person('c19', 'Tobias', 'Wren', 'Production Lead', 'co14', 'prospect', 'dev', '(619) 555-0168', 44),
    person('c20', 'Fatima', 'Al-Sayed', 'VP of Member Experience', 'co15', 'prospect', 'maya', '(707) 555-0194', 29, ['Decision maker', 'Competitive']),
    person('c21', 'Lucas', 'Ferreira', 'Branch Operations Manager', 'co15', 'lead', 'tomas', '(707) 555-0121', 23),
    person('c22', 'Anya', 'Petrova', 'CTO', 'co16', 'customer', 'lena', '(416) 555-0148', 160, ['Champion', 'Expansion']),
    person('c23', 'Ben', 'Okoye', 'Product Manager', 'co16', 'prospect', 'lena', '(416) 555-0133', 70),
    person('c24', 'Rosa', 'Delgado', 'Office Manager', 'co2', 'inactive', 'tomas', '(614) 555-0176', 220),
  ];

  // [id, name, contact, owner, stage, value, close date (days from now; negative = already closed), lost reason?]
  const dealRows = [
    // Open
    ['d1', 'Renewal + 3 properties', 'c1', 'maya', 'negotiation', 48000, 12],
    ['d2', 'Six-location practice suite', 'c3', 'dev', 'proposal', 36500, 25],
    ['d3', 'Dispatch platform pilot', 'c4', 'lena', 'negotiation', 92000, 9],
    ['d4', 'Procurement module', 'c5', 'tomas', 'lead', 14000, 60],
    ['d5', 'District rollout, 14 campuses', 'c6', 'maya', 'proposal', 78000, 34],
    ['d6', 'Team plan upgrade', 'c7', 'lena', 'qualified', 6400, 21],
    ['d7', 'Multi-plant scheduling', 'c8', 'maya', 'negotiation', 64000, 15],
    ['d8', 'Security review pilot', 'c9', 'tomas', 'lead', 22000, 75],
    ['d9', 'Clinical staffing module', 'c10', 'dev', 'qualified', 118000, 50],
    ['d10', 'Floor tablets, two shifts', 'c11', 'lena', 'proposal', 41000, 28],
    ['d11', 'Studio bundle, 4 locations', 'c13', 'tomas', 'lead', 9800, 45],
    ['d12', 'Seasonal staffing, 5 stores', 'c16', 'lena', 'qualified', 27500, 30],
    ['d13', 'E-commerce integration', 'c17', 'tomas', 'lead', 12000, 55],
    ['d14', 'Yard scheduling', 'c19', 'dev', 'qualified', 33000, -2], // slipped past its close date
    ['d15', 'Member experience suite', 'c20', 'maya', 'proposal', 85000, 38],
    ['d16', 'API seat expansion, 18 seats', 'c22', 'lena', 'proposal', 18200, 14],
    ['d17', 'Analytics add-on', 'c23', 'lena', 'qualified', 7500, 26],
    ['d18', 'Front-desk pilot', 'c2', 'dev', 'qualified', 11000, 33],
    ['d19', 'Editorial calendar add-on', 'c18', 'dev', 'negotiation', 8900, 6],
    // Won
    ['d20', 'Annual plan', 'c12', 'maya', 'won', 24000, -3],
    ['d21', 'Annual plan', 'c7', 'lena', 'won', 5200, -9],
    ['d22', 'Annual plan', 'c18', 'dev', 'won', 7600, -20],
    ['d23', 'Platform + onboarding', 'c22', 'lena', 'won', 52000, -34],
    ['d24', 'Initial two properties', 'c1', 'maya', 'won', 31000, -70],
    // Lost
    ['d25', 'Harvest crew scheduling', 'c15', 'dev', 'lost', 15000, -98, 'Budget freeze'],
    ['d26', 'Single-location plan', 'c24', 'tomas', 'lost', 4800, -145, 'Chose the incumbent'],
  ];
  const deals = dealRows.map(([id, name, contact, owner, stage, value, close, lostReason]) => ({
    id, name, contact, owner, stage, value, lostReason,
    closeDate: ahead(close),
  }));

  // [contact, type, days ago, by, text]
  const activityRows = [
    ['c1', 'meeting', 2, 'maya', 'Renewal walkthrough. Priya wants three more properties on the plan and asked for multi-property pricing by Friday.'],
    ['c1', 'email', 5, 'maya', 'Sent the revised order form with the 3-property tier and a 5% annual prepay discount.'],
    ['c1', 'call', 12, 'maya', 'Quarterly check-in. Usage is up 22% since the spring rollout; front-desk teams are the heaviest users.'],
    ['c1', 'note', 12, 'maya', 'Priya is our internal champion. Her GM, Marcus, still needs convincing on the front-desk pilot.'],
    ['c1', 'meeting', 48, 'maya', 'Onboarding retro with both property managers. No blockers.'],
    ['c1', 'email', 70, 'maya', 'Welcome email and kickoff agenda after signing the first two properties.'],

    ['c2', 'call', 15, 'dev', 'Intro call. Interested in the front-desk pilot but wants to see it at one property first.'],
    ['c2', 'email', 16, 'dev', 'Sent the pilot scope and a two-week timeline.'],
    ['c2', 'note', 15, 'dev', 'Priya says he is the real decision-maker for the pilot.'],

    ['c3', 'meeting', 4, 'dev', 'Demo for the six-location rollout. The front-desk manager joined and asked about insurance eligibility checks.'],
    ['c3', 'email', 4, 'dev', 'Sent a recap and the integration FAQ.'],
    ['c3', 'call', 19, 'dev', 'Discovery call. They run on spreadsheets and a paper sign-in sheet today.'],

    ['c4', 'call', 1, 'lena', 'Contract redlines: they want net-60 terms and a 90-day exit clause on the pilot. Checking with finance.'],
    ['c4', 'meeting', 6, 'lena', 'On-site with the dispatch team in Norfolk. Strong fit; two depot leads were enthusiastic.'],
    ['c4', 'email', 11, 'lena', 'Sent answers to the security questionnaire.'],
    ['c4', 'note', 11, 'lena', 'Procurement (Sofia) will be involved in the final signature.'],
    ['c4', 'call', 26, 'lena', 'Discovery call. 40 dispatchers across three depots.'],

    ['c5', 'email', 9, 'tomas', 'Introduced the procurement module. She is out of office until the 20th.'],
    ['c5', 'note', 22, 'tomas', 'Came in through Jamal’s referral. Handles vendor onboarding for all depots.'],

    ['c6', 'meeting', 6, 'maya', 'Presented to the district technology committee. The budget vote is scheduled for early December.'],
    ['c6', 'email', 13, 'maya', 'Sent the proposal with a phased, campus-by-campus rollout.'],
    ['c6', 'call', 32, 'maya', 'Discovery call. 14 campuses, currently running three different tools.'],

    ['c7', 'email', 9, 'lena', 'Annual plan signed. Invoice sent and welcome pack delivered.'],
    ['c7', 'email', 21, 'lena', 'He asked about adding two freelancers; sent upgrade pricing.'],
    ['c7', 'call', 40, 'lena', 'Check-in. Happy with the tool, no issues.'],

    ['c8', 'call', 3, 'maya', 'Walked through pricing for 9 plants. She is asking for a volume discount above 400 seats.'],
    ['c8', 'meeting', 10, 'maya', 'Plant tour at the Denver facility.'],
    ['c8', 'email', 17, 'maya', 'Sent a case study from a comparable food-processing customer.'],

    ['c9', 'email', 12, 'tomas', 'He requested the security whitepaper; sent our SOC 2 summary.'],
    ['c9', 'call', 25, 'tomas', 'Cold call. Booked a callback.'],

    ['c10', 'meeting', 5, 'dev', 'Scoping workshop for clinical staffing. She wants shift-swap approvals and credential tracking.'],
    ['c10', 'note', 5, 'dev', 'Needs a HIPAA BAA before any pilot. Legal has been looped in.'],
    ['c10', 'email', 14, 'dev', 'Shared the scheduling demo recording.'],

    ['c11', 'call', 2, 'lena', 'Proposal feedback is positive. He asked about ruggedized tablets for the floor.'],
    ['c11', 'meeting', 15, 'lena', 'Plant walk-through across two shifts.'],

    ['c12', 'email', 3, 'maya', 'Annual plan signed. Welcome pack sent.'],
    ['c12', 'call', 30, 'maya', 'Pricing conversation. She wants annual billing and two extra seats.'],
    ['c12', 'meeting', 45, 'maya', 'Demo for the partners.'],

    ['c13', 'call', 7, 'tomas', 'Inbound demo request from the website. He owns four studios.'],
    ['c13', 'email', 7, 'tomas', 'Sent a booking link for a full demo.'],

    ['c14', 'email', 18, 'tomas', 'Intro email. She runs the front desk at the flagship studio.'],

    ['c15', 'email', 96, 'dev', 'Closing the loop after the budget freeze. He will reach out again before next harvest season.'],
    ['c15', 'call', 110, 'dev', 'Final pricing discussion.'],
    ['c15', 'meeting', 125, 'dev', 'On-site demo with the crew leads.'],

    ['c16', 'call', 8, 'lena', 'Peak-season needs: 60 seasonal hires across 5 stores.'],
    ['c16', 'email', 8, 'lena', 'Sent the seasonal staffing overview.'],
    ['c16', 'meeting', 28, 'lena', 'Intro with the district managers.'],

    ['c17', 'email', 3, 'tomas', 'He answered our integration question. They run a Shopify Plus stack.'],

    ['c18', 'call', 11, 'dev', 'Editorial calendar add-on. She asked for a discount on annual prepay; taking it to Maya.'],
    ['c18', 'email', 20, 'dev', 'Annual plan signed.'],
    ['c18', 'meeting', 35, 'dev', 'Demoed the editorial calendar to her team of six.'],

    ['c19', 'call', 3, 'dev', 'Decision slipped; the CFO is traveling. The close date needs updating.'],
    ['c19', 'email', 14, 'dev', 'Sent the yard scheduling proposal. He is waiting on his CFO to review the budget.'],

    ['c20', 'meeting', 1, 'maya', 'Exec briefing with the member experience team. She asked for a reference from another credit union.'],
    ['c20', 'email', 1, 'maya', 'Sent two reference customers and a proposal summary.'],
    ['c20', 'call', 9, 'maya', 'Discovery call. Branch wait times are the main pain point.'],
    ['c20', 'note', 9, 'maya', 'An incumbent branch-queue vendor is in play. Differentiate on mobile check-in.'],
    ['c20', 'email', 24, 'maya', 'Intro email after the conference follow-up.'],

    ['c21', 'email', 20, 'tomas', 'Intro email. He oversees 12 branches.'],

    ['c22', 'call', 5, 'lena', 'Seat expansion: engineering is adding 18 API seats next quarter.'],
    ['c22', 'meeting', 16, 'lena', 'Quarterly review. NPS of 9; she asked about the analytics roadmap.'],
    ['c22', 'email', 34, 'lena', 'Platform + onboarding agreement signed.'],
    ['c22', 'note', 34, 'lena', 'Procurement closed fast because Anya is the economic buyer.'],
    ['c22', 'call', 52, 'lena', 'Final scoping call before contract. Security review passed.'],

    ['c23', 'email', 10, 'lena', 'He asked about analytics add-on pricing.'],
    ['c23', 'meeting', 22, 'lena', 'Product feedback session.'],

    ['c24', 'email', 140, 'tomas', 'No reply to the third follow-up; moving to inactive.'],
    ['c24', 'call', 160, 'tomas', 'Single-location pricing discussion.'],
  ];
  const activities = activityRows.map(([contact, type, d, by, text], i) => ({
    id: 'a' + (i + 1), contact, type, by, text, at: stamp(d, i),
  }));

  window.CRM_SEED = { team, stages, deltas, companies, contacts, deals, activities };
})();

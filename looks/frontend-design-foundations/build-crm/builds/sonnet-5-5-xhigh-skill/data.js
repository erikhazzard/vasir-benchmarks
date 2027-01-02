/* Made-up data for Tallybook. Every date is an offset from "now", so the
   relative labels ("3 days ago", "overdue by 2 days") are true whenever the
   file is opened. All people, companies and numbers are invented. */
(function () {
  'use strict';

  var DAY = 864e5;
  var now = Date.now();
  var ago = function (days) { return now - days * DAY; };
  var ahead = function (days) { return now + days * DAY; };

  var team = [
    { id: 'ines',   name: 'Ines Duarte',   title: 'Account executive' },
    { id: 'marcus', name: 'Marcus Bell',   title: 'Account executive' },
    { id: 'priya',  name: 'Priya Raman',   title: 'Sales lead' },
    { id: 'tomasz', name: 'Tomasz Wrona',  title: 'Account executive' },
    { id: 'hana',   name: 'Hana Okafor',   title: 'Sales development' }
  ];

  var stages = [
    { id: 'lead',        name: 'Lead',        prob: 0.10, empty: 'No new leads. Add a deal when someone asks for pricing.' },
    { id: 'qualified',   name: 'Qualified',   prob: 0.25, empty: 'Nothing qualified yet. Move a lead here once budget and timing are confirmed.' },
    { id: 'proposal',    name: 'Proposal',    prob: 0.50, empty: 'No open proposals. Move a deal here when the quote goes out.' },
    { id: 'negotiation', name: 'Negotiation', prob: 0.75, empty: 'Nothing in negotiation. Deals land here once terms are being redlined.' },
    { id: 'won',         name: 'Closed won',  prob: 1,    empty: 'No wins on this board yet.' }
  ];

  function c(id, name, role, company, city, owner, source, addedAgo, next) {
    // First word of the company, letters only: "Alder & Finch Logistics" -> alder.example
    var slug = company.toLowerCase().split(/[\s&]+/)[0].replace(/[^a-z]/g, '');
    var first = name.split(' ')[0].toLowerCase();
    var last = name.split(' ').slice(-1)[0].toLowerCase();
    var n = parseInt(id.slice(1), 10);
    return {
      id: id, name: name, role: role, company: company, city: city, owner: owner, source: source,
      email: first + '.' + last + '@' + slug + '.example',
      phone: '+1 ' + (200 + (n * 53) % 700) + ' 555 0' + (100 + n * 37),
      addedAt: ago(addedAgo),
      nextStep: next || null
    };
  }

  var contacts = [
    c('c01', 'Dana Whitfield',  'VP Operations',            'Alder & Finch Logistics', 'Columbus, OH',    'ines',   'Referral',            71, { text: 'Send the DPA and confirm a signature date with Dana', due: ahead(2) }),
    c('c02', 'Rahul Mehta',     'Director of Clinics',      'Brightwater Dental Group', 'Tampa, FL',      'marcus', 'Inbound demo request', 29, { text: 'Follow up on proposal v1 after Rahul’s board meeting', due: ahead(3) }),
    c('c03', 'Sofia Lindqvist', 'Head of Retail Operations','Kestrel Outdoor Co.',     'Boulder, CO',     'ines',   'Trade show',          44, { text: 'Send pilot scope and per-store pricing', due: ahead(4) }),
    c('c04', 'Theo Marchetti',  'General Manager',          'Marlowe Hospitality',     'Charleston, SC',  'priya',  'Outbound',            36, { text: 'Set up the two-venue trial and send Theo access', due: ahead(1) }),
    c('c05', 'Amara Nwosu',     'Practice Owner',           'Northgate Veterinary',    'Minneapolis, MN', 'hana',   'Inbound form',        28, { text: 'Check in after the first week live', due: ahead(5) }),
    c('c06', 'Jonas Becker',    'COO',                      'Pinecone Robotics',       'Pittsburgh, PA',  'priya',  'Referral',            55, { text: 'Chase Pinecone’s legal team for the MSA signature', due: ahead(-3) }),
    c('c07', 'Lucy Armitage',   'Co-founder',               'Saltmarsh Brewing',       'Portland, ME',    'marcus', 'Webinar',             21, { text: 'Send pricing for the two taprooms', due: ahead(-2) }),
    c('c08', 'Victor Salazar',  'IT Director',              'Tidewater Credit Union',  'Norfolk, VA',     'tomasz', 'Outbound',            24, { text: 'Send the SOC 2 report under NDA', due: ahead(1) }),
    c('c09', 'Mei Tanaka',      'Principal',                'Hollis Architecture',     'Seattle, WA',     'ines',   'Referral',            61, { text: 'Send the add-on quote for 5 more seats', due: ahead(2) }),
    c('c10', 'Gareth Owens',    'Owner',                    'Quillfeather Books',      'Madison, WI',     'hana',   'Inbound form',         5, { text: 'Send the starter plan summary with an event booking example', due: ahead(1) }),
    c('c11', 'Noor Haddad',     'Operations Lead',          'Orrin Solar',             'Phoenix, AZ',     'tomasz', 'Trade show',          46, { text: 'Demo offline mode to Noor’s crew leads', due: ahead(3) }),
    c('c12', 'Felix Brandt',    'Creative Director',        'Vantage Row Studios',     'Austin, TX',      'marcus', 'Outbound',            15, { text: 'Draft the booking portal scope for Felix', due: ahead(6) }),
    c('c13', 'Ingrid Solheim',  'CFO',                      'Alder & Finch Logistics', 'Columbus, OH',    'ines',   'Referral',            10, { text: 'Get a net-60 answer from Priya and reply to Ingrid', due: ahead(-1) }),
    c('c14', 'Beatriz Moreno',  'Owner',                    'Moreno Tile & Stone',     'San Antonio, TX', 'hana',   'Purchased list',      56, null),
    c('c15', 'Priyanka Shah',   'Clinic Manager',           'Brightwater Dental Group', 'Tampa, FL',      'marcus', 'Referral',             9, { text: 'Scope a one-clinic reminders pilot', due: ahead(7) }),
    c('c16', 'Callum Reyes',    'Facilities Manager',       'Tidewater Credit Union',  'Norfolk, VA',     'tomasz', 'Introduced by Victor',  4, null)
  ];

  function d(id, name, contactId, stage, value, closeAt, owner) {
    return { id: id, name: name, contactId: contactId, stage: stage, value: value, closeAt: closeAt, owner: owner, lost: false };
  }

  var deals = [
    d('d01', 'Fleet routing, 120 seats',           'c01', 'negotiation', 86400, ahead(9),   'ines'),
    d('d02', 'Rollout across 14 locations',        'c02', 'proposal',    61200, ahead(16),  'marcus'),
    d('d03', 'Seasonal scheduling pilot',          'c03', 'qualified',   18500, ahead(34),  'ines'),
    d('d04', 'Staff scheduling, 6 venues',         'c04', 'proposal',    42000, ahead(4),   'priya'),
    d('d05', 'Starter plan',                       'c05', 'won',          7800, ago(6),     'hana'),
    d('d06', 'Field service add-on',               'c06', 'negotiation', 54000, ahead(-2),  'priya'),
    d('d07', 'Taproom scheduling',                 'c07', 'lead',         6400, ahead(45),  'marcus'),
    d('d08', 'Branch appointment booking',         'c08', 'qualified',   73000, ahead(52),  'tomasz'),
    d('d09', 'Team plan, 25 seats',                'c09', 'won',         14400, ago(19),    'ines'),
    d('d10', 'Starter plan',                       'c10', 'lead',         2900, ahead(21),  'hana'),
    d('d11', 'Install crew dispatch',              'c11', 'proposal',    38500, ahead(11),  'tomasz'),
    d('d12', 'Studio booking portal',              'c12', 'qualified',   12000, ahead(28),  'marcus'),
    d('d13', 'Finance reporting module',           'c13', 'lead',        22000, ahead(60),  'ines'),
    d('d14', 'Patient reminders add-on',           'c15', 'lead',         9600, ahead(40),  'marcus')
  ];

  var seq = 0;
  var activities = [];
  function a(contactId, type, by, daysAgo, body) {
    activities.push({ id: 'a' + (++seq), contactId: contactId, type: type, by: by, at: ago(daysAgo), body: body });
  }

  // Dana Whitfield · Alder & Finch
  a('c01', 'meeting', 'ines',   2.1, 'Walked Dana and Ingrid through the 120-seat quote. Dana wants driver-app pricing split out from dispatch. Ingrid raised payment terms and will follow up on those.');
  a('c01', 'email',   'ines',   5,   'Sent revised quote (v3) with the driver app broken out as its own line.');
  a('c01', 'call',    'ines',   12,  'Thirty minutes with Dana. Security review is finished on their side. Legal needs our DPA before anyone can sign.');
  a('c01', 'note',    'priya',  20,  'Dana offered to introduce us to a Columbus logistics group once this closes. Worth asking again at signature.');
  a('c01', 'email',   'ines',   33,  'Sent the case study from the regional freight customer Dana asked about.');
  a('c01', 'meeting', 'ines',   48,  'Discovery call. 140 drivers across 3 depots, dispatch runs from spreadsheets. Biggest pain is no live view of late deliveries.');

  // Ingrid Solheim · Alder & Finch
  a('c13', 'note',    'ines',   2.1, 'Joined the quote walkthrough for the last 15 minutes. Wants net-60 terms. Told her I would check with Priya.');
  a('c13', 'email',   'ines',   9,   'Ingrid asked whether invoices can export straight to their ledger. Told her CSV works today and direct sync is planned for Q1.');

  // Rahul Mehta · Brightwater Dental
  a('c02', 'call',    'marcus', 1.2, 'Rahul confirmed 14 locations, but 3 are on leases that end in March. The proposal could phase those three in.');
  a('c02', 'email',   'marcus', 4,   'Sent proposal v1: 11 locations at launch, 3 added in March.');
  a('c02', 'meeting', 'marcus', 11,  'Demo with Rahul and two clinic managers. Appointment reminder texts were what landed.');
  a('c02', 'note',    'marcus', 18,  'Website demo request. Their goal is fewer no-shows, currently around 14%.');

  // Priyanka Shah · Brightwater Dental
  a('c15', 'call',    'marcus', 6,   'Priyanka runs the Tampa clinic and likes the reminders. Asked whether her clinic could pilot before the full rollout.');
  a('c15', 'email',   'marcus', 8.5, 'Introduced by Rahul. Sent the one-pager on patient reminders.');

  // Sofia Lindqvist · Kestrel Outdoor
  a('c03', 'email',   'ines',   3,   'Sofia sent last season’s schedule exports: 9 stores, 160 seasonal staff.');
  a('c03', 'call',    'ines',   10,  'Qualified. Budget exists and Sofia owns it. A pilot has to be live before the January inventory push.');
  a('c03', 'note',    'ines',   40,  'Met at the Denver retail expo. Sofia stopped by the booth twice.');

  // Theo Marchetti · Marlowe Hospitality
  a('c04', 'meeting', 'priya',  0.15,'Site visit at the Charleston flagship. Theo wants managers to swap shifts from their phones. Showed it live and he asked for a trial at two venues.');
  a('c04', 'email',   'priya',  6,   'Proposal sent: 6 venues, annual plan.');
  a('c04', 'call',    'priya',  15,  'Theo’s main worry is switching during peak season. Offered a staggered start, venue by venue.');
  a('c04', 'note',    'priya',  31,  'Theo replied to cold outreach with “not now, ask me after the summer.” Followed up in October.');

  // Amara Nwosu · Northgate Veterinary
  a('c05', 'email',   'hana',   5,   'Sent the welcome email and onboarding checklist.');
  a('c05', 'call',    'hana',   6,   'Signed. Amara wants reminders live by the 1st and the paper appointment book retired by January.');
  a('c05', 'meeting', 'hana',   14,  'Demo for Amara and her two vets.');
  a('c05', 'note',    'hana',   27,  'Inbound form: the clinic is double-booking surgeries.');

  // Jonas Becker · Pinecone Robotics
  a('c06', 'call',    'priya',  7,   'Jonas says procurement is slow, not hesitant. The contract is with their legal team now.');
  a('c06', 'email',   'priya',  13,  'Sent redlines on the MSA.');
  a('c06', 'meeting', 'priya',  25,  'Technical review with Jonas and two engineers. API rate limits were the only open question and we answered it.');
  a('c06', 'note',    'priya',  52,  'Referred by Mei Tanaka at Hollis. Friendly but busy.');

  // Lucy Armitage · Saltmarsh Brewing
  a('c07', 'email',   'marcus', 17,  'Lucy replied after the webinar asking about pricing for two locations.');
  a('c07', 'note',    'marcus', 20,  'Attended the taproom scheduling webinar. 11 staff across two taprooms.');

  // Victor Salazar · Tidewater Credit Union
  a('c08', 'call',    'tomasz', 4,   'Victor needs our SOC 2 report and a pen-test summary before he can take this to the vendor committee.');
  a('c08', 'email',   'tomasz', 9,   'Sent the security overview and asked for the committee date.');
  a('c08', 'meeting', 'tomasz', 23,  'Intro call. 9 branches, appointments are booked by phone today.');

  // Callum Reyes · Tidewater Credit Union
  a('c16', 'note',    'tomasz', 3.8, 'Callum handles branch logistics. Victor wants him looped in for rollout planning, not before.');

  // Mei Tanaka · Hollis Architecture
  a('c09', 'email',   'ines',   8,   'Mei asked for 5 more seats. Told her a quote for the add-on is coming this week.');
  a('c09', 'call',    'ines',   19,  'Signed the 25-seat team plan. Kickoff is booked.');
  a('c09', 'meeting', 'ines',   30,  'Proposal review with Mei and her office manager.');
  a('c09', 'note',    'ines',   60,  'Referred by an existing customer.');

  // Gareth Owens · Quillfeather Books
  a('c10', 'email',   'hana',   3,   'Gareth replied: 4 staff, and event nights are the problem. The starter plan is probably enough.');
  a('c10', 'note',    'hana',   4,   'Inbound form asking about booking for author events.');

  // Noor Haddad · Orrin Solar
  a('c11', 'call',    'tomasz', 2.5, 'Noor is comparing us with one other vendor. Her deciding factor is crew dispatch on mobile with an offline mode.');
  a('c11', 'email',   'tomasz', 7,   'Proposal sent for 3 crews and 38 technicians.');
  a('c11', 'meeting', 'tomasz', 21,  'Demo at the Phoenix office. Noor’s manager joined.');
  a('c11', 'note',    'tomasz', 45,  'Met at the Solar Ops trade show.');

  // Felix Brandt · Vantage Row Studios
  a('c12', 'email',   'marcus', 6,   'Felix wants a booking portal for studio rentals. Sent examples.');
  a('c12', 'call',    'marcus', 14,  'Qualified on budget and timing. He wants it live in February.');

  // Beatriz Moreno · Moreno Tile & Stone
  a('c14', 'email',   'hana',   41,  'Sent an intro email. No reply.');
  a('c14', 'note',    'hana',   55,  'From the home-services list. Tile showroom with 2 installers.');

  window.CRM = {
    team: team,
    me: 'ines',
    stages: stages,
    contacts: contacts,
    deals: deals,
    activities: activities
  };
})();

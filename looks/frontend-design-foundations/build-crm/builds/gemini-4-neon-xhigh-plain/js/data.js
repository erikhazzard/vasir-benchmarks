(function () {
  'use strict';

  var STORAGE_KEY = 'kestrel_crm_state_v1';

  // Relative date helpers so demo timestamps always feel fresh
  function offsetDate(daysOffset, hoursOffset) {
    var d = new Date();
    d.setDate(d.getDate() + (daysOffset || 0));
    if (typeof hoursOffset === 'number') {
      d.setHours(d.getHours() + hoursOffset);
    }
    return d.toISOString();
  }

  function isoDateOnly(daysOffset) {
    var d = new Date();
    d.setDate(d.getDate() + (daysOffset || 0));
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  var REPS = [
    {
      id: 'rep-maya',
      name: 'Maya Chen',
      firstName: 'Maya',
      role: 'VP of Sales',
      initials: 'MC',
      color: '#1B5E4A',
      bg: '#E6F2EE'
    },
    {
      id: 'rep-devon',
      name: 'Devon Brooks',
      firstName: 'Devon',
      role: 'Senior AE',
      initials: 'DB',
      color: '#2B4C7E',
      bg: '#E8EFF8'
    },
    {
      id: 'rep-priya',
      name: 'Priya Patel',
      firstName: 'Priya',
      role: 'Account Executive',
      initials: 'PP',
      color: '#9A5B13',
      bg: '#FAF0E1'
    },
    {
      id: 'rep-samir',
      name: 'Samir Al-Mansoor',
      firstName: 'Samir',
      role: 'Account Executive',
      initials: 'SA',
      color: '#6B3FA0',
      bg: '#F1EAF9'
    }
  ];

  var STAGES = [
    { id: 'discovery', label: 'Discovery', defaultProb: 20, color: '#64748B', isOpen: true, isWon: false },
    { id: 'qualified', label: 'Qualified', defaultProb: 40, color: '#3B6CB7', isOpen: true, isWon: false },
    { id: 'proposal', label: 'Proposal', defaultProb: 65, color: '#B45309', isOpen: true, isWon: false },
    { id: 'negotiation', label: 'Negotiation', defaultProb: 85, color: '#7C3AED', isOpen: true, isWon: false },
    { id: 'won', label: 'Closed Won', defaultProb: 100, color: '#1B5E4A', isOpen: false, isWon: true },
    { id: 'lost', label: 'Closed Lost', defaultProb: 0, color: '#B91C1C', isOpen: false, isWon: false }
  ];

  var STATUSES = ['Lead', 'Prospect', 'Opportunity', 'Customer'];

  var AVATAR_TONES = [
    { bg: '#E6F2EE', fg: '#1B5E4A' },
    { bg: '#E8EFF8', fg: '#244A7C' },
    { bg: '#FAF0E1', fg: '#8E4F0E' },
    { bg: '#F2EBF9', fg: '#5E3891' },
    { bg: '#F9ECEB', fg: '#9A2E2B' },
    { bg: '#EBF3F5', fg: '#1E5B6B' }
  ];

  function createSeedData() {
    var contacts = [
      {
        id: 'c-1',
        firstName: 'Elena',
        lastName: 'Vance',
        title: 'VP of Operations',
        company: 'Meridian Freight Systems',
        companyIndustry: 'Logistics & Freight',
        companySize: '280 employees',
        companyRevenue: '$64M',
        companyWebsite: 'meridianfreight.example.com',
        email: 'elena.vance@meridianfreight.com',
        phone: '(312) 555-0184',
        mobile: '(312) 555-0192',
        linkedin: 'linkedin.com/in/elenavance-ops',
        location: 'Chicago, IL',
        timezone: 'Central (CT)',
        status: 'Opportunity',
        ownerId: 'rep-maya',
        source: 'Executive Referral',
        tags: ['Champion', 'Multi-Site', 'Q2 Priority'],
        pinned: true,
        avatarTone: 0,
        createdAt: offsetDate(-78),
        lastActivityAt: offsetDate(0, -3),
        lastActivitySummary: 'Reviewed redlined MSA & confirmed security sign-off',
        bio: 'Runs dispatch and warehouse automation across 6 Midwest hubs. Strong internal sponsor after the successful Joliet regional pilot.'
      },
      {
        id: 'c-2',
        firstName: 'Marcus',
        lastName: 'Bell',
        title: 'Director of IT Infrastructure',
        company: 'Meridian Freight Systems',
        companyIndustry: 'Logistics & Freight',
        companySize: '280 employees',
        companyRevenue: '$64M',
        companyWebsite: 'meridianfreight.example.com',
        email: 'm.bell@meridianfreight.com',
        phone: '(312) 555-0147',
        mobile: '(312) 555-0161',
        linkedin: 'linkedin.com/in/marcusbell-it',
        location: 'Chicago, IL',
        timezone: 'Central (CT)',
        status: 'Opportunity',
        ownerId: 'rep-maya',
        source: 'Account Expansion',
        tags: ['Technical Buyer', 'Security Review'],
        pinned: false,
        avatarTone: 1,
        createdAt: offsetDate(-52),
        lastActivityAt: offsetDate(-1, -4),
        lastActivitySummary: 'Approved SOC 2 Type II report and SSO setup docs',
        bio: 'Owns ERP integrations (NetSuite) and SSO/Okta compliance for Meridian Freight.'
      },
      {
        id: 'c-3',
        firstName: 'David',
        lastName: 'Okafor',
        title: 'Head of Supply Chain',
        company: 'Vanguard Cold Storage',
        companyIndustry: 'Cold Chain Warehousing',
        companySize: '410 employees',
        companyRevenue: '$92M',
        companyWebsite: 'vanguardcold.example.com',
        email: 'dokafor@vanguardcold.com',
        phone: '(404) 555-0129',
        mobile: '(404) 555-0174',
        linkedin: 'linkedin.com/in/davidokafor-sc',
        location: 'Atlanta, GA',
        timezone: 'Eastern (ET)',
        status: 'Opportunity',
        ownerId: 'rep-devon',
        source: 'Inbound Demo',
        tags: ['Enterprise', 'Cold Chain'],
        pinned: true,
        avatarTone: 5,
        createdAt: offsetDate(-44),
        lastActivityAt: offsetDate(-1, -1),
        lastActivitySummary: 'Sent custom 4-warehouse pricing breakdown',
        bio: 'Replacing homegrown spreadsheets across 4 temperature-controlled distribution facilities in the Southeast.'
      },
      {
        id: 'c-4',
        firstName: 'Sofia',
        lastName: 'Lindqvist',
        title: 'Chief Operating Officer',
        company: 'Nordic BioLabs',
        companyIndustry: 'Biotech & Diagnostics',
        companySize: '190 employees',
        companyRevenue: '$48M',
        companyWebsite: 'nordicbiolabs.example.com',
        email: 'sofia@nordicbiolabs.com',
        phone: '(617) 555-0136',
        mobile: '(617) 555-0188',
        linkedin: 'linkedin.com/in/sofialindqvist',
        location: 'Boston, MA',
        timezone: 'Eastern (ET)',
        status: 'Customer',
        ownerId: 'rep-maya',
        source: 'Outbound Sequence',
        tags: ['Customer', 'Expansion', 'Reference'],
        pinned: true,
        avatarTone: 3,
        createdAt: offsetDate(-145),
        lastActivityAt: offsetDate(-2, -2),
        lastActivitySummary: 'Quarterly business review — scoped Lab Compliance add-on',
        bio: 'Happy flagship customer since Q1. Agreed to serve as a reference call for enterprise prospects.'
      },
      {
        id: 'c-5',
        firstName: 'Carlos',
        lastName: 'Mendez',
        title: 'VP of Manufacturing',
        company: 'Solstice Packaging Co.',
        companyIndustry: 'Sustainable Packaging',
        companySize: '320 employees',
        companyRevenue: '$71M',
        companyWebsite: 'solsticepack.example.com',
        email: 'cmendez@solsticepack.com',
        phone: '(512) 555-0163',
        mobile: '(512) 555-0115',
        linkedin: 'linkedin.com/in/carlosmendez-mfg',
        location: 'Austin, TX',
        timezone: 'Central (CT)',
        status: 'Opportunity',
        ownerId: 'rep-priya',
        source: 'Trade Show (Modex)',
        tags: ['Q2 Priority', 'Manufacturing'],
        pinned: true,
        avatarTone: 2,
        createdAt: offsetDate(-38),
        lastActivityAt: offsetDate(0, -6),
        lastActivitySummary: 'Aligned on implementation timeline; waiting on CFO counter-sign',
        bio: 'Modernizing shift scheduling across 3 automated packaging lines in Austin and San Antonio.'
      },
      {
        id: 'c-6',
        firstName: 'Hannah',
        lastName: 'Sterling',
        title: 'Director of Procurement',
        company: 'Alder & Pine Hospitality',
        companyIndustry: 'Hospitality Group',
        companySize: '540 employees',
        companyRevenue: '$110M',
        companyWebsite: 'alderandpine.example.com',
        email: 'h.sterling@alderandpine.com',
        phone: '(303) 555-0198',
        mobile: '(303) 555-0142',
        linkedin: 'linkedin.com/in/hannahsterling',
        location: 'Denver, CO',
        timezone: 'Mountain (MT)',
        status: 'Prospect',
        ownerId: 'rep-samir',
        source: 'Inbound Demo',
        tags: ['Hospitality', 'Multi-Property'],
        pinned: false,
        avatarTone: 4,
        createdAt: offsetDate(-16),
        lastActivityAt: offsetDate(-3),
        lastActivitySummary: 'Completed initial discovery call across 11 boutique properties',
        bio: 'Looking to consolidate vendor ordering and invoice approvals for 11 mountain resort properties.'
      },
      {
        id: 'c-7',
        firstName: 'Kenji',
        lastName: 'Takahashi',
        title: 'Operations Manager',
        company: 'Pacific Coast Roasters',
        companyIndustry: 'Food & Beverage',
        companySize: '145 employees',
        companyRevenue: '$32M',
        companyWebsite: 'pacificcoastroasters.example.com',
        email: 'kenji@pcr-coffee.com',
        phone: '(206) 555-0177',
        mobile: '(206) 555-0124',
        linkedin: 'linkedin.com/in/kenjitakahashi-ops',
        location: 'Seattle, WA',
        timezone: 'Pacific (PT)',
        status: 'Opportunity',
        ownerId: 'rep-devon',
        source: 'Partner Referral',
        tags: ['Wholesale', 'NetSuite'],
        pinned: false,
        avatarTone: 1,
        createdAt: offsetDate(-29),
        lastActivityAt: offsetDate(-2, -5),
        lastActivitySummary: 'Walked through live NetSuite inventory sync sandbox',
        bio: 'Oversees roasting production schedules and wholesale fulfillment to 400+ specialty grocers.'
      },
      {
        id: 'c-8',
        firstName: 'Rachel',
        lastName: 'Zimmerman',
        title: 'Chief Financial Officer',
        company: 'Bramble Medical Devices',
        companyIndustry: 'Medical Hardware',
        companySize: '230 employees',
        companyRevenue: '$59M',
        companyWebsite: 'bramblemed.example.com',
        email: 'rzimmerman@bramblemed.com',
        phone: '(612) 555-0155',
        mobile: '(612) 555-0109',
        linkedin: 'linkedin.com/in/rachelzimmerman-cfo',
        location: 'Minneapolis, MN',
        timezone: 'Central (CT)',
        status: 'Customer',
        ownerId: 'rep-priya',
        source: 'Executive Referral',
        tags: ['Customer', 'Annual Contract'],
        pinned: false,
        avatarTone: 0,
        createdAt: offsetDate(-112),
        lastActivityAt: offsetDate(-6),
        lastActivitySummary: 'Kickoff onboarding milestone 2 completed ahead of schedule',
        bio: 'Economic buyer for Bramble Medical. Focused on inventory carrying-cost visibility and audit trails.'
      },
      {
        id: 'c-9',
        firstName: 'Liam',
        lastName: 'Gallagher',
        title: 'Head of Logistics',
        company: 'Redwood Building Supply',
        companyIndustry: 'Construction Supply',
        companySize: '360 employees',
        companyRevenue: '$84M',
        companyWebsite: 'redwoodsupply.example.com',
        email: 'lgallagher@redwoodsupply.com',
        phone: '(503) 555-0144',
        mobile: '(503) 555-0190',
        linkedin: 'linkedin.com/in/liamgallagher-log',
        location: 'Portland, OR',
        timezone: 'Pacific (PT)',
        status: 'Prospect',
        ownerId: 'rep-samir',
        source: 'Outbound Sequence',
        tags: ['Fleet', 'Regional'],
        pinned: false,
        avatarTone: 5,
        createdAt: offsetDate(-34),
        lastActivityAt: offsetDate(-4),
        lastActivitySummary: 'Qualified fleet routing pain points; demo booked with dispatch team',
        bio: 'Managing 48 flatbed delivery trucks across Oregon and Washington lumber yards.'
      },
      {
        id: 'c-10',
        firstName: 'Amara',
        lastName: 'Mensah',
        title: 'VP of Engineering',
        company: 'Helios Solar Components',
        companyIndustry: 'Clean Energy Hardware',
        companySize: '275 employees',
        companyRevenue: '$77M',
        companyWebsite: 'heliossolar.example.com',
        email: 'amensah@heliossolar.com',
        phone: '(602) 555-0132',
        mobile: '(602) 555-0181',
        linkedin: 'linkedin.com/in/amaramensah',
        location: 'Phoenix, AZ',
        timezone: 'Mountain (MT)',
        status: 'Lead',
        ownerId: 'rep-devon',
        source: 'Webinar Attendee',
        tags: ['CleanTech', 'API Heavy'],
        pinned: false,
        avatarTone: 3,
        createdAt: offsetDate(-9),
        lastActivityAt: offsetDate(-1, -7),
        lastActivitySummary: 'Requested REST API webhook documentation after webinar',
        bio: 'Evaluating automated QA exception workflows for solar inverter assembly lines.'
      },
      {
        id: 'c-11',
        firstName: 'Claire',
        lastName: 'Beaumont',
        title: 'Director of Operations',
        company: 'Lumen Retail Group',
        companyIndustry: 'Specialty Retail',
        companySize: '490 employees',
        companyRevenue: '$125M',
        companyWebsite: 'lumenretail.example.com',
        email: 'cbeaumont@lumenretail.com',
        phone: '(212) 555-0168',
        mobile: '(917) 555-0133',
        linkedin: 'linkedin.com/in/clairebeaumont',
        location: 'New York, NY',
        timezone: 'Eastern (ET)',
        status: 'Prospect',
        ownerId: 'rep-priya',
        source: 'Inbound Demo',
        tags: ['Re-engage Q4', 'Retail'],
        pinned: false,
        avatarTone: 4,
        createdAt: offsetDate(-94),
        lastActivityAt: offsetDate(-12),
        lastActivitySummary: 'Paused due to Q2 IT budget freeze — revisit in October',
        bio: 'Loved the product demo, but board froze non-POS software spend until Q4 budget planning.'
      },
      {
        id: 'c-12',
        firstName: 'Tomasz',
        lastName: 'Kowalski',
        title: 'Plant Director',
        company: 'Ironclad Precision Metals',
        companyIndustry: 'Industrial Manufacturing',
        companySize: '185 employees',
        companyRevenue: '$41M',
        companyWebsite: 'ironcladmetals.example.com',
        email: 'tkowalski@ironcladmetals.com',
        phone: '(412) 555-0118',
        mobile: '(412) 555-0172',
        linkedin: 'linkedin.com/in/tomaszkowalski-mfg',
        location: 'Pittsburgh, PA',
        timezone: 'Eastern (ET)',
        status: 'Prospect',
        ownerId: 'rep-samir',
        source: 'Trade Show (Modex)',
        tags: ['Shop Floor', 'Hardware Sync'],
        pinned: false,
        avatarTone: 2,
        createdAt: offsetDate(-24),
        lastActivityAt: offsetDate(-5),
        lastActivitySummary: 'Shared sample CSV export from CNC shift logs',
        bio: 'Focused on cutting unplanned machine changeover delays at the Pittsburgh fabrication facility.'
      },
      {
        id: 'c-13',
        firstName: 'Nadia',
        lastName: 'Al-Khouri',
        title: 'Chief of Staff',
        company: 'Cinderbrook Foods',
        companyIndustry: 'Consumer Packaged Goods',
        companySize: '95 employees',
        companyRevenue: '$21M',
        companyWebsite: 'cinderbrookfoods.example.com',
        email: 'nadia@cinderbrookfoods.com',
        phone: '(415) 555-0151',
        mobile: '(415) 555-0195',
        linkedin: 'linkedin.com/in/nadiaalkhouri',
        location: 'San Francisco, CA',
        timezone: 'Pacific (PT)',
        status: 'Lead',
        ownerId: 'rep-maya',
        source: 'Inbound Demo',
        tags: ['Fast Growth', 'Inbound'],
        pinned: false,
        avatarTone: 0,
        createdAt: offsetDate(-4),
        lastActivityAt: offsetDate(-1, -2),
        lastActivitySummary: 'Submitted website inquiry — intro call scheduled',
        bio: 'Rapidly scaling natural pantry brand exploring ops software ahead of Series B.'
      },
      {
        id: 'c-14',
        firstName: 'Graham',
        lastName: 'Whitaker',
        title: 'VP of Distribution',
        company: 'Crestview Beverage Co.',
        companyIndustry: 'Beverage Distribution',
        companySize: '310 employees',
        companyRevenue: '$88M',
        companyWebsite: 'crestviewbev.example.com',
        email: 'gwhitaker@crestviewbev.com',
        phone: '(615) 555-0126',
        mobile: '(615) 555-0169',
        linkedin: 'linkedin.com/in/grahamwhitaker',
        location: 'Nashville, TN',
        timezone: 'Central (CT)',
        status: 'Customer',
        ownerId: 'rep-devon',
        source: 'Partner Referral',
        tags: ['Customer', 'Multi-Site'],
        pinned: false,
        avatarTone: 1,
        createdAt: offsetDate(-130),
        lastActivityAt: offsetDate(-8),
        lastActivitySummary: 'Live across all 3 Tennessee depots; NPS score 9/10',
        bio: 'Rolled out Kestrel workflow modules across regional beverage distribution centers.'
      },
      {
        id: 'c-15',
        firstName: 'Tessa',
        lastName: 'Lindholm',
        title: 'Senior Operations Analyst',
        company: 'Vanguard Cold Storage',
        companyIndustry: 'Cold Chain Warehousing',
        companySize: '410 employees',
        companyRevenue: '$92M',
        companyWebsite: 'vanguardcold.example.com',
        email: 'tlindholm@vanguardcold.com',
        phone: '(404) 555-0183',
        mobile: '(404) 555-0121',
        linkedin: 'linkedin.com/in/tessalindholm',
        location: 'Atlanta, GA',
        timezone: 'Eastern (ET)',
        status: 'Prospect',
        ownerId: 'rep-devon',
        source: 'Inbound Demo',
        tags: ['Champion', 'End User'],
        pinned: false,
        avatarTone: 5,
        createdAt: offsetDate(-46),
        lastActivityAt: offsetDate(-3, -4),
        lastActivitySummary: 'Built internal ROI model to share with David Okafor',
        bio: 'Day-to-day power user evaluating automated dock scheduling and temperature exception alerts.'
      },
      {
        id: 'c-16',
        firstName: 'Omar',
        lastName: 'Farooq',
        title: 'Director of Facilities',
        company: 'Apex Cleanroom Systems',
        companyIndustry: 'Semiconductor & Labs',
        companySize: '165 employees',
        companyRevenue: '$46M',
        companyWebsite: 'apexcleanroom.example.com',
        email: 'ofarooq@apexcleanroom.com',
        phone: '(919) 555-0140',
        mobile: '(919) 555-0187',
        linkedin: 'linkedin.com/in/omarfarooq-ops',
        location: 'Raleigh, NC',
        timezone: 'Eastern (ET)',
        status: 'Opportunity',
        ownerId: 'rep-priya',
        source: 'Outbound Sequence',
        tags: ['Compliance', 'High Margin'],
        pinned: false,
        avatarTone: 2,
        createdAt: offsetDate(-31),
        lastActivityAt: offsetDate(-2),
        lastActivitySummary: 'Delivered formal proposal with preventive maintenance tier',
        bio: 'Needs auditable preventive maintenance checklists and calibration logs for ISO-6 cleanrooms.'
      }
    ];

    var deals = [
      {
        id: 'd-1',
        title: 'Enterprise Fleet Automation',
        contactId: 'c-1',
        company: 'Meridian Freight Systems',
        value: 58000,
        stage: 'negotiation',
        probability: 85,
        ownerId: 'rep-maya',
        closeDate: isoDateOnly(6),
        createdAt: offsetDate(-48),
        nextStep: 'Finalize redlined indemnity clause with legal',
        notes: 'Expanding Joliet pilot to all 6 hubs (280 seats). Marcus Bell signed off on Okta SSO & SOC 2.',
        priority: 'high'
      },
      {
        id: 'd-2',
        title: 'Regional Hub Pilot (Joliet)',
        contactId: 'c-1',
        company: 'Meridian Freight Systems',
        value: 14500,
        stage: 'won',
        probability: 100,
        ownerId: 'rep-maya',
        closeDate: isoDateOnly(-42),
        createdAt: offsetDate(-74),
        nextStep: 'Pilot completed — rolled into enterprise expansion',
        notes: '90-day pilot cut dock turnaround times by 22%. Direct catalyst for the $58k expansion.',
        priority: 'normal'
      },
      {
        id: 'd-3',
        title: 'Multi-Warehouse Rollout',
        contactId: 'c-3',
        company: 'Vanguard Cold Storage',
        value: 42000,
        stage: 'proposal',
        probability: 65,
        ownerId: 'rep-devon',
        closeDate: isoDateOnly(14),
        createdAt: offsetDate(-36),
        nextStep: 'Review ROI deck with VP Finance on Thursday',
        notes: '4 facilities in GA/FL. Tessa built the internal labor-savings model showing 4.5-month payback.',
        priority: 'high'
      },
      {
        id: 'd-4',
        title: 'Lab Compliance Add-on',
        contactId: 'c-4',
        company: 'Nordic BioLabs',
        value: 24000,
        stage: 'qualified',
        probability: 45,
        ownerId: 'rep-maya',
        closeDate: isoDateOnly(28),
        createdAt: offsetDate(-12),
        nextStep: 'Run CFR Part 11 audit trail walkthrough with QA lead',
        notes: 'Existing customer expansion. Budget already pre-approved in Q3 quality engineering pool.',
        priority: 'normal'
      },
      {
        id: 'd-5',
        title: 'Annual Platform License',
        contactId: 'c-4',
        company: 'Nordic BioLabs',
        value: 68000,
        stage: 'won',
        probability: 100,
        ownerId: 'rep-maya',
        closeDate: isoDateOnly(-55),
        createdAt: offsetDate(-140),
        nextStep: 'Active annual contract (renewal next year)',
        notes: '2-year commitment with annual upfront billing. Deployed across Boston and Cambridge labs.',
        priority: 'normal'
      },
      {
        id: 'd-6',
        title: 'Q3 Line Scheduling Suite',
        contactId: 'c-5',
        company: 'Solstice Packaging Co.',
        value: 34500,
        stage: 'negotiation',
        probability: 80,
        ownerId: 'rep-priya',
        closeDate: isoDateOnly(-2),
        createdAt: offsetDate(-33),
        nextStep: 'Follow up with CFO for DocuSign signature',
        notes: 'Verbal yes from Carlos. CFO requested net-45 payment terms instead of net-30; approved by Maya.',
        priority: 'high'
      },
      {
        id: 'd-7',
        title: 'Vendor Portal Rollout',
        contactId: 'c-6',
        company: 'Alder & Pine Hospitality',
        value: 19000,
        stage: 'discovery',
        probability: 20,
        ownerId: 'rep-samir',
        closeDate: isoDateOnly(42),
        createdAt: offsetDate(-14),
        nextStep: 'Map approval hierarchy across 11 resort GMs',
        notes: 'Early discovery. Main blocker is unifying food & beverage vendor catalogs.',
        priority: 'normal'
      },
      {
        id: 'd-8',
        title: 'Inventory Sync Pro',
        contactId: 'c-7',
        company: 'Pacific Coast Roasters',
        value: 27500,
        stage: 'proposal',
        probability: 60,
        ownerId: 'rep-devon',
        closeDate: isoDateOnly(11),
        createdAt: offsetDate(-26),
        nextStep: 'Confirm NetSuite connector scope & onboarding fee',
        notes: 'Competing against a legacy warehouse plugin. Our real-time lot tracking is the clear differentiator.',
        priority: 'normal'
      },
      {
        id: 'd-9',
        title: 'Core Ops Enterprise',
        contactId: 'c-8',
        company: 'Bramble Medical Devices',
        value: 52000,
        stage: 'won',
        probability: 100,
        ownerId: 'rep-priya',
        closeDate: isoDateOnly(-21),
        createdAt: offsetDate(-95),
        nextStep: 'Onboarding phase 2 in progress',
        notes: 'Closed cleanly after security review. Referenceable customer once go-live completes.',
        priority: 'normal'
      },
      {
        id: 'd-10',
        title: 'Fleet Dispatch Module',
        contactId: 'c-9',
        company: 'Redwood Building Supply',
        value: 31000,
        stage: 'qualified',
        probability: 40,
        ownerId: 'rep-samir',
        closeDate: isoDateOnly(24),
        createdAt: offsetDate(-22),
        nextStep: 'Live route-optimization demo with 3 yard dispatchers',
        notes: 'Liam has budget authority up to $35k. Needs mobile proof-of-delivery photo capture.',
        priority: 'normal'
      },
      {
        id: 'd-11',
        title: 'Automated QA Pipeline',
        contactId: 'c-10',
        company: 'Helios Solar Components',
        value: 45000,
        stage: 'discovery',
        probability: 20,
        ownerId: 'rep-devon',
        closeDate: isoDateOnly(49),
        createdAt: offsetDate(-7),
        nextStep: 'Technical scoping call with manufacturing systems engineer',
        notes: 'High-potential inbound from API webinar. Needs webhook latency under 2 seconds.',
        priority: 'normal'
      },
      {
        id: 'd-12',
        title: 'Omnichannel Fulfillment',
        contactId: 'c-11',
        company: 'Lumen Retail Group',
        value: 38000,
        stage: 'lost',
        probability: 0,
        ownerId: 'rep-priya',
        closeDate: isoDateOnly(-12),
        createdAt: offsetDate(-88),
        nextStep: 'Check back in October for Q4 budget cycle',
        notes: 'Lost to no-decision due to company-wide Q2 IT freeze.',
        lostReason: 'Budget freeze until Q4',
        priority: 'normal'
      },
      {
        id: 'd-13',
        title: 'Shop Floor Telemetry',
        contactId: 'c-12',
        company: 'Ironclad Precision Metals',
        value: 29000,
        stage: 'qualified',
        probability: 40,
        ownerId: 'rep-samir',
        closeDate: isoDateOnly(19),
        createdAt: offsetDate(-19),
        nextStep: 'Validate CNC log ingestion script with plant IT',
        notes: 'Tomasz wants a 2-week sandbox trial using their actual shift changeover CSVs.',
        priority: 'normal'
      },
      {
        id: 'd-14',
        title: 'Regional Distribution License',
        contactId: 'c-14',
        company: 'Crestview Beverage Co.',
        value: 44000,
        stage: 'won',
        probability: 100,
        ownerId: 'rep-devon',
        closeDate: isoDateOnly(-31),
        createdAt: offsetDate(-118),
        nextStep: 'Explore expansion to Kentucky depot in Q3',
        notes: 'Smooth deployment across 3 Tennessee depots.',
        priority: 'normal'
      },
      {
        id: 'd-15',
        title: 'Maintenance Scheduling Tier',
        contactId: 'c-16',
        company: 'Apex Cleanroom Systems',
        value: 22500,
        stage: 'proposal',
        probability: 65,
        ownerId: 'rep-priya',
        closeDate: isoDateOnly(9),
        createdAt: offsetDate(-27),
        nextStep: 'Confirm ISO-6 calibration template inclusion',
        notes: 'Omar is presenting our proposal to the GM on Friday morning.',
        priority: 'normal'
      },
      {
        id: 'd-16',
        title: 'Legacy ERP Bridge',
        contactId: 'c-9',
        company: 'Redwood Building Supply',
        value: 16000,
        stage: 'lost',
        probability: 0,
        ownerId: 'rep-samir',
        closeDate: isoDateOnly(-29),
        createdAt: offsetDate(-50),
        nextStep: 'Deprioritized in favor of Fleet Dispatch Module',
        notes: 'Decided to retire their legacy AS/400 bridge internally instead of buying middleware.',
        lostReason: 'Built in-house / scope changed',
        priority: 'normal'
      }
    ];

    var activities = [
      // Elena Vance (rich flagship timeline!)
      {
        id: 'a-1',
        contactId: 'c-1',
        dealId: 'd-1',
        type: 'email',
        title: 'Re: Meridian Freight Enterprise MSA — Final Redlines',
        body: 'Sent back the clean redline accepting their 30-day cure period and mutual confidentiality edits. Elena replied within 20 minutes saying their general counsel only wants one small tweak on liability cap wording and they are targeting signature before Friday.',
        outcome: 'Replied',
        authorId: 'rep-maya',
        createdAt: offsetDate(0, -3),
        pinned: true
      },
      {
        id: 'a-2',
        contactId: 'c-1',
        dealId: 'd-1',
        type: 'call',
        title: 'Pre-signature alignment call with Elena',
        body: 'Confirmed rollout sequence for the 6 hubs: Joliet (already live) + Gary + Milwaukee in Month 1, followed by Indianapolis, Columbus, and St. Louis in Month 2. Elena asked for an executive kickoff slide deck she can show the COO.',
        outcome: 'Connected · 24 min',
        authorId: 'rep-maya',
        createdAt: offsetDate(-2, -4)
      },
      {
        id: 'a-3',
        contactId: 'c-1',
        dealId: 'd-1',
        type: 'deal',
        title: 'Stage moved: Proposal → Negotiation',
        body: 'Enterprise Fleet Automation ($58,000) advanced to Negotiation (85% probability) after Marcus Bell cleared IT security review.',
        outcome: 'Stage Change',
        authorId: 'rep-maya',
        createdAt: offsetDate(-4, -2)
      },
      {
        id: 'a-4',
        contactId: 'c-1',
        dealId: 'd-1',
        type: 'meeting',
        title: 'Pilot Results Readout & Multi-Site Pricing Review',
        body: 'Presented 90-day Joliet hub results to Elena, Marcus Bell, and Regional Ops Lead: 22% faster dock turnarounds, 14 hrs/week saved per dispatcher, zero missed SLA alerts. Agreed on $58k annual tier for 6 hubs with quarterly onboarding check-ins.',
        outcome: 'Completed · 45 min',
        authorId: 'rep-maya',
        createdAt: offsetDate(-9)
      },
      {
        id: 'a-5',
        contactId: 'c-1',
        dealId: 'd-2',
        type: 'note',
        title: 'Champion insight — budget timing',
        body: 'Elena mentioned that Q2 CapEx has leftover allocation specifically earmarked for fleet visibility. If we get countersignature before month-end, they can pay the full annual invoice upfront without going back to the board.',
        authorId: 'rep-maya',
        createdAt: offsetDate(-16)
      },
      {
        id: 'a-6',
        contactId: 'c-1',
        dealId: 'd-2',
        type: 'deal',
        title: 'Closed Won: Regional Hub Pilot (Joliet) — $14,500',
        body: 'Signed 90-day pilot agreement. Success criteria: cut average truck wait time by >=15% and integrate cleanly with NetSuite dispatch exports.',
        outcome: 'Closed Won',
        authorId: 'rep-maya',
        createdAt: offsetDate(-42)
      },

      // Marcus Bell
      {
        id: 'a-7',
        contactId: 'c-2',
        dealId: 'd-1',
        type: 'email',
        title: 'SOC 2 Type II + Okta SAML Guide Approved',
        body: 'Marcus confirmed our security questionnaire and SAML 2.0 metadata passed Meridian IT review with no open findings.',
        outcome: 'Approved',
        authorId: 'rep-maya',
        createdAt: offsetDate(-1, -4)
      },
      {
        id: 'a-8',
        contactId: 'c-2',
        dealId: 'd-1',
        type: 'meeting',
        title: 'NetSuite Webhook & SSO Architecture Review',
        body: 'Walked through API rate limits, audit logging, and role-based permissions for dispatchers vs. regional managers.',
        outcome: 'Completed · 35 min',
        authorId: 'rep-maya',
        createdAt: offsetDate(-8)
      },

      // David Okafor
      {
        id: 'a-9',
        contactId: 'c-3',
        dealId: 'd-3',
        type: 'email',
        title: 'Proposal: Vanguard Cold Storage 4-Site Rollout',
        body: 'Delivered formal $42,000 proposal with phased onboarding for Atlanta, Savannah, Jacksonville, and Tampa facilities, including Tessa’s labor-savings appendix.',
        outcome: 'Sent',
        authorId: 'rep-devon',
        createdAt: offsetDate(-1, -1),
        pinned: true
      },
      {
        id: 'a-10',
        contactId: 'c-3',
        dealId: 'd-3',
        type: 'meeting',
        title: 'Executive Demo with Supply Chain & Dock Leads',
        body: 'Demonstrated live cold-storage temperature exception alerts and automated carrier dock booking. David loved the carrier self-service portal.',
        outcome: 'Completed · 50 min',
        authorId: 'rep-devon',
        createdAt: offsetDate(-7)
      },
      {
        id: 'a-11',
        contactId: 'c-3',
        type: 'call',
        title: 'Intro discovery — replacing legacy Excel dock boards',
        body: 'Vanguard loses ~$9k/month in detention fees across Atlanta & Savannah due to manual scheduling bottlenecks. Wants go-live before summer produce peak.',
        outcome: 'Connected · 28 min',
        authorId: 'rep-devon',
        createdAt: offsetDate(-25)
      },

      // Sofia Lindqvist
      {
        id: 'a-12',
        contactId: 'c-4',
        dealId: 'd-4',
        type: 'meeting',
        title: 'Q2 Business Review & Compliance Expansion',
        body: 'Reviewed adoption metrics (94% weekly active users across lab ops). Sofia wants to scope the 21 CFR Part 11 Lab Compliance Add-on ($24k) before their Q3 FDA prep.',
        outcome: 'Completed · 40 min',
        authorId: 'rep-maya',
        createdAt: offsetDate(-2, -2),
        pinned: true
      },
      {
        id: 'a-13',
        contactId: 'c-4',
        dealId: 'd-5',
        type: 'note',
        title: 'Reference willingness',
        body: 'Sofia happily offered to do 15-minute peer reference calls for prospective life sciences or biotech COO buyers.',
        authorId: 'rep-maya',
        createdAt: offsetDate(-20)
      },

      // Carlos Mendez
      {
        id: 'a-14',
        contactId: 'c-5',
        dealId: 'd-6',
        type: 'call',
        title: 'Payment terms & go-live schedule',
        body: 'Confirmed Net-45 approval from our side. Carlos is walking the DocuSign packet into the CFO’s office tomorrow morning.',
        outcome: 'Connected · 14 min',
        authorId: 'rep-priya',
        createdAt: offsetDate(0, -6),
        pinned: true
      },
      {
        id: 'a-15',
        contactId: 'c-5',
        dealId: 'd-6',
        type: 'deal',
        title: 'Stage moved: Proposal → Negotiation',
        body: 'Q3 Line Scheduling Suite ($34,500) moved to Negotiation after verbal vendor selection over two competitors.',
        outcome: 'Stage Change',
        authorId: 'rep-priya',
        createdAt: offsetDate(-5)
      },

      // Other contacts
      {
        id: 'a-16',
        contactId: 'c-6',
        dealId: 'd-7',
        type: 'call',
        title: 'Discovery call — property purchasing workflows',
        body: 'Each of Alder & Pine’s 11 resorts currently submits vendor POs over email. Hannah wants centralized spend thresholds and approval routing.',
        outcome: 'Connected · 30 min',
        authorId: 'rep-samir',
        createdAt: offsetDate(-3)
      },
      {
        id: 'a-17',
        contactId: 'c-7',
        dealId: 'd-8',
        type: 'meeting',
        title: 'Live NetSuite Sandbox Walkthrough',
        body: 'Showed real-time green bean lot sync between roasting batches and NetSuite wholesale orders. Kenji wants pricing for 45 users.',
        outcome: 'Completed · 45 min',
        authorId: 'rep-devon',
        createdAt: offsetDate(-2, -5)
      },
      {
        id: 'a-18',
        contactId: 'c-8',
        dealId: 'd-9',
        type: 'note',
        title: 'Onboarding Milestone 2 complete',
        body: 'Inventory reconciliation module is live with zero discrepancies during parallel run. Rachel thanked Priya in Slack.',
        authorId: 'rep-priya',
        createdAt: offsetDate(-6)
      },
      {
        id: 'a-19',
        contactId: 'c-9',
        dealId: 'd-10',
        type: 'call',
        title: 'Fleet dispatch qualification',
        body: 'Confirmed 48 flatbed vehicles across 4 Pacific Northwest yards. Dispatch team demo locked for next Tuesday.',
        outcome: 'Connected · 22 min',
        authorId: 'rep-samir',
        createdAt: offsetDate(-4)
      },
      {
        id: 'a-20',
        contactId: 'c-10',
        dealId: 'd-11',
        type: 'email',
        title: 'Sent Webhook & API Latency Benchmarks',
        body: 'Shared p95 webhook delivery metrics (410ms) and sample Python SDK snippet for Helios QA sensor integration.',
        outcome: 'Opened',
        authorId: 'rep-devon',
        createdAt: offsetDate(-1, -7)
      },
      {
        id: 'a-21',
        contactId: 'c-11',
        dealId: 'd-12',
        type: 'note',
        title: 'Closed Lost Post-Mortem',
        body: 'Strong champion fit, but CFO froze all non-POS software until October. Set Q4 reminder to reconnect with Claire.',
        authorId: 'rep-priya',
        createdAt: offsetDate(-12)
      },
      {
        id: 'a-22',
        contactId: 'c-12',
        dealId: 'd-13',
        type: 'email',
        title: 'Received CNC shift CSV sample',
        body: 'Tomasz uploaded anonymized 30-day changeover logs so we can load realistic data into his sandbox.',
        outcome: 'Replied',
        authorId: 'rep-samir',
        createdAt: offsetDate(-5)
      },
      {
        id: 'a-23',
        contactId: 'c-13',
        type: 'email',
        title: 'Inbound demo request confirmed',
        body: 'Nadia requested an intro walkthrough focused on co-packer inventory tracking. Intro call booked for tomorrow.',
        outcome: 'Scheduled',
        authorId: 'rep-maya',
        createdAt: offsetDate(-1, -2)
      },
      {
        id: 'a-24',
        contactId: 'c-14',
        dealId: 'd-14',
        type: 'call',
        title: 'Post-launch check-in',
        body: 'All 3 Tennessee depots running smoothly. Graham mentioned they may add their Lexington depot in Q3.',
        outcome: 'Connected · 18 min',
        authorId: 'rep-devon',
        createdAt: offsetDate(-8)
      },
      {
        id: 'a-25',
        contactId: 'c-15',
        dealId: 'd-3',
        type: 'note',
        title: 'Internal champion ROI spreadsheet',
        body: 'Tessa calculated $114k/year in reduced carrier detention fees and overtime scheduling. Shared directly with David Okafor.',
        authorId: 'rep-devon',
        createdAt: offsetDate(-3, -4)
      },
      {
        id: 'a-26',
        contactId: 'c-16',
        dealId: 'd-15',
        type: 'email',
        title: 'Proposal delivered — Preventive Maintenance Tier',
        body: 'Sent $22,500 annual quote with ISO-6 calibration templates and 2-week implementation plan.',
        outcome: 'Sent',
        authorId: 'rep-priya',
        createdAt: offsetDate(-2)
      }
    ];

    var tasks = [
      {
        id: 't-1',
        contactId: 'c-1',
        title: 'Send final countersign-ready MSA with updated liability cap',
        dueDate: isoDateOnly(0),
        ownerId: 'rep-maya',
        completed: false,
        createdAt: offsetDate(-1)
      },
      {
        id: 't-2',
        contactId: 'c-1',
        title: 'Share 3-slide executive rollout deck for COO briefing',
        dueDate: isoDateOnly(1),
        ownerId: 'rep-maya',
        completed: false,
        createdAt: offsetDate(-2)
      },
      {
        id: 't-3',
        contactId: 'c-1',
        title: 'Confirm Okta SSO sandbox clearance with Marcus Bell',
        dueDate: isoDateOnly(-2),
        ownerId: 'rep-maya',
        completed: true,
        createdAt: offsetDate(-6)
      },
      {
        id: 't-4',
        contactId: 'c-3',
        title: 'Prep VP Finance ROI call with Tessa & David',
        dueDate: isoDateOnly(2),
        ownerId: 'rep-devon',
        completed: false,
        createdAt: offsetDate(-1)
      },
      {
        id: 't-5',
        contactId: 'c-5',
        title: 'Check in with Carlos on CFO DocuSign signature',
        dueDate: isoDateOnly(0),
        ownerId: 'rep-priya',
        completed: false,
        createdAt: offsetDate(-1)
      },
      {
        id: 't-6',
        contactId: 'c-4',
        title: 'Send 21 CFR Part 11 feature sheet ahead of QA walkthrough',
        dueDate: isoDateOnly(3),
        ownerId: 'rep-maya',
        completed: false,
        createdAt: offsetDate(-2)
      },
      {
        id: 't-7',
        contactId: 'c-7',
        title: 'Finalize NetSuite connector hours estimate with Solutions Eng',
        dueDate: isoDateOnly(2),
        ownerId: 'rep-devon',
        completed: false,
        createdAt: offsetDate(-2)
      },
      {
        id: 't-8',
        contactId: 'c-13',
        title: 'Run 25-min intro discovery call with Nadia',
        dueDate: isoDateOnly(1),
        ownerId: 'rep-maya',
        completed: false,
        createdAt: offsetDate(-1)
      },
      {
        id: 't-9',
        contactId: 'c-16',
        title: 'Follow up with Omar after Friday GM review',
        dueDate: isoDateOnly(3),
        ownerId: 'rep-priya',
        completed: false,
        createdAt: offsetDate(-2)
      }
    ];

    return {
      version: 1,
      teamQuota: 240000,
      contacts: contacts,
      deals: deals,
      activities: activities,
      tasks: tasks
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.contacts) && Array.isArray(parsed.deals)) {
          return parsed;
        }
      }
    } catch (e) {
      // Ignore storage errors (e.g. private browsing or restricted file:// mode)
    }
    return createSeedData();
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage errors cleanly
    }
  }

  function resetState() {
    var fresh = createSeedData();
    saveState(fresh);
    return fresh;
  }

  // Formatting & Utility helpers
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(amount, compact) {
    var num = Number(amount) || 0;
    if (compact && Math.abs(num) >= 1000) {
      var k = num / 1000;
      var formatted = k % 1 === 0 ? k.toFixed(0) : k.toFixed(1);
      return '$' + formatted + 'k';
    }
    return '$' + Math.round(num).toLocaleString('en-US');
  }

  function getInitials(firstName, lastName) {
    var f = (firstName || '').trim().charAt(0);
    var l = (lastName || '').trim().charAt(0);
    return (f + l).toUpperCase() || '?';
  }

  function getFullName(contact) {
    if (!contact) return 'Unknown Contact';
    return ((contact.firstName || '') + ' ' + (contact.lastName || '')).trim();
  }

  function getRep(repId) {
    for (var i = 0; i < REPS.length; i++) {
      if (REPS[i].id === repId) return REPS[i];
    }
    return REPS[0];
  }

  function getStage(stageId) {
    for (var i = 0; i < STAGES.length; i++) {
      if (STAGES[i].id === stageId) return STAGES[i];
    }
    return STAGES[0];
  }

  function getAvatarTone(toneIndex) {
    var idx = Math.abs(Number(toneIndex) || 0) % AVATAR_TONES.length;
    return AVATAR_TONES[idx];
  }

  function formatRelativeTime(isoString) {
    if (!isoString) return '—';
    var date = new Date(isoString);
    if (isNaN(date.getTime())) return '—';
    var diffMs = Date.now() - date.getTime();
    var diffMin = Math.floor(diffMs / 60000);
    var diffHr = Math.floor(diffMs / 3600000);
    var diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return diffMin + 'm ago';
    if (diffHr < 24) return diffHr + 'h ago';
    if (diffDay === 1) return 'Yesterday';
    if (diffDay < 14) return diffDay + 'd ago';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatShortDate(dateStr) {
    if (!dateStr) return '—';
    var parts = String(dateStr).split('T')[0].split('-');
    var d;
    if (parts.length === 3) {
      d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    } else {
      d = new Date(dateStr);
    }
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatFullDateTime(isoString) {
    if (!isoString) return '—';
    var d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }) + ' · ' + d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  function getDueStatus(dateStr) {
    if (!dateStr) return { label: 'No date', state: 'neutral', daysDiff: 999 };
    var parts = String(dateStr).split('T')[0].split('-');
    var target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);

    if (diffDays < 0) {
      return {
        label: Math.abs(diffDays) === 1 ? '1d overdue' : Math.abs(diffDays) + 'd overdue',
        state: 'overdue',
        daysDiff: diffDays
      };
    }
    if (diffDays === 0) return { label: 'Today', state: 'today', daysDiff: 0 };
    if (diffDays === 1) return { label: 'Tomorrow', state: 'soon', daysDiff: 1 };
    if (diffDays <= 7) return { label: 'In ' + diffDays + 'd', state: 'soon', daysDiff: diffDays };
    return { label: formatShortDate(dateStr), state: 'neutral', daysDiff: diffDays };
  }

  function generateId(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  window.CRMData = {
    REPS: REPS,
    STAGES: STAGES,
    STATUSES: STATUSES,
    AVATAR_TONES: AVATAR_TONES,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    isoDateOnly: isoDateOnly,
    escapeHtml: escapeHtml,
    formatCurrency: formatCurrency,
    getInitials: getInitials,
    getFullName: getFullName,
    getRep: getRep,
    getStage: getStage,
    getAvatarTone: getAvatarTone,
    formatRelativeTime: formatRelativeTime,
    formatShortDate: formatShortDate,
    formatFullDateTime: formatFullDateTime,
    getDueStatus: getDueStatus,
    generateId: generateId
  };
})();

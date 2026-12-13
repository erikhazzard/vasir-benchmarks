(function () {
  'use strict';

  /* Fixed reference date so relative overdue / stalled badges remain crisp and deterministic */
  const TODAY = '2026-11-28';

  const TEAM = [
    { id: 'maya', name: 'Maya Lin', initials: 'ML', role: 'Account Executive', tone: 'petrol' },
    { id: 'david', name: 'David Okafor', initials: 'DO', role: 'Account Executive', tone: 'sage' },
    { id: 'hannah', name: 'Hannah Novak', initials: 'HN', role: 'Head of Sales', tone: 'ochre' },
    { id: 'tomasz', name: 'Tomasz Kowalski', initials: 'TK', role: 'Solutions AE', tone: 'slate' },
    { id: 'priya', name: 'Priya Nair', initials: 'PN', role: 'Account Executive', tone: 'plum' }
  ];

  const STAGES = [
    { id: 'lead', label: 'Lead in', probability: 0.2 },
    { id: 'qualified', label: 'Qualified', probability: 0.45 },
    { id: 'proposal', label: 'Proposal sent', probability: 0.7 },
    { id: 'negotiation', label: 'Negotiation', probability: 0.85 },
    { id: 'won', label: 'Closed won', probability: 1.0 }
  ];

  const INITIAL_CONTACTS = [
    {
      id: 'c-01',
      name: 'Elena Rostova',
      initials: 'ER',
      tone: 'petrol',
      title: 'VP of Operations',
      company: 'Northstar Cold Storage',
      industry: 'Cold-chain logistics',
      companySize: '420 employees · 14 sites',
      email: 'e.rostova@northstarcold.com',
      phone: '+1 (312) 555-0194',
      location: 'Chicago, IL (CST)',
      website: 'northstarcold.com',
      buyingRole: 'Economic buyer',
      source: 'Referral',
      ownerId: 'maya',
      createdAt: '2026-08-14',
      lastTouched: '2026-11-24',
      nextStep: {
        dueDate: '2026-11-26',
        summary: 'Send SOC 2 Type II appendix before Thursday security sign-off',
        done: false
      }
    },
    {
      id: 'c-02',
      name: 'Henrik Lindqvist',
      initials: 'HL',
      tone: 'slate',
      title: 'Director of Facility Telemetry',
      company: 'Vandenberg & Lindqvist Cold-Chain Logistics GmbH',
      industry: 'Pharmaceutical freight',
      companySize: '680 employees · 9 hubs',
      email: 'h.lindqvist@vl-coldchain.de',
      phone: '+49 40 5550 1824',
      location: 'Hamburg, DE (CET)',
      website: 'vl-coldchain.de',
      buyingRole: 'Technical evaluator',
      source: 'Inbound demo',
      ownerId: 'tomasz',
      createdAt: '2026-09-03',
      lastTouched: '2026-11-08',
      nextStep: {
        dueDate: '2026-11-22',
        summary: 'Confirm DIN-rail gateway certifications with Hamburg IT lead',
        done: false
      }
    },
    {
      id: 'c-03',
      name: 'Camille Desrosiers',
      initials: 'CD',
      tone: 'sage',
      title: 'Head of Supply Chain',
      company: 'Veridian Fresh Foods',
      industry: 'Regional grocery distribution',
      companySize: '290 employees · 6 depots',
      email: 'camille@veridianfresh.ca',
      phone: '+1 (514) 555-0148',
      location: 'Montreal, QC (EST)',
      website: 'veridianfresh.ca',
      buyingRole: 'Champion',
      source: 'Inbound demo',
      ownerId: 'maya',
      createdAt: '2026-09-19',
      lastTouched: '2026-11-27',
      nextStep: {
        dueDate: '2026-11-28',
        summary: 'Walk finance through 3-year hardware lease addendum on 2pm call',
        done: false
      }
    },
    {
      id: 'c-04',
      name: 'Marcus Vance',
      initials: 'MV',
      tone: 'ochre',
      title: 'Chief Engineer',
      company: 'Redwood Urban Properties',
      industry: 'Commercial real estate',
      companySize: '185 employees · 22 buildings',
      email: 'mvance@redwoodurban.com',
      phone: '',
      location: 'Oakland, CA (PST)',
      website: 'redwoodurban.com',
      buyingRole: 'Technical evaluator',
      source: 'Outbound',
      ownerId: 'david',
      createdAt: '2026-11-25',
      lastTouched: '2026-11-25',
      nextStep: {
        dueDate: '2026-12-02',
        summary: 'Send 2-page Oakland portfolio energy audit summary',
        done: false
      }
    },
    {
      id: 'c-05',
      name: 'Nadia Al-Mansoor',
      initials: 'NA',
      tone: 'plum',
      title: 'Procurement Lead',
      company: 'Kestrel Maritime Terminals',
      industry: 'Port warehousing',
      companySize: '510 employees · 4 terminals',
      email: 'nalmansoor@kestrelterminals.com',
      phone: '+1 (206) 555-0177',
      location: 'Tacoma, WA (PST)',
      website: 'kestrelterminals.com',
      buyingRole: 'Economic buyer',
      source: 'Partner',
      ownerId: 'hannah',
      createdAt: '2026-07-28',
      lastTouched: '2026-11-26',
      nextStep: {
        dueDate: '2026-12-01',
        summary: 'Share redlined MSA indemnity clause with legal counsel',
        done: false
      }
    },
    {
      id: 'c-06',
      name: 'Kenji Takahashi',
      initials: 'KT',
      tone: 'petrol',
      title: 'Plant Operations Manager',
      company: 'Pacific Crest Roasters',
      industry: 'Specialty food manufacturing',
      companySize: '115 employees · 2 roasteries',
      email: 'ktakahashi@pacificcrestroasters.com',
      phone: '+1 (503) 555-0132',
      location: 'Portland, OR (PST)',
      website: 'pacificcrestroasters.com',
      buyingRole: 'Champion',
      source: 'Inbound demo',
      ownerId: 'david',
      createdAt: '2026-10-12',
      lastTouched: '2026-11-20',
      nextStep: {
        dueDate: '2026-12-03',
        summary: 'Review humidity alert thresholds from Portland pilot',
        done: false
      }
    },
    {
      id: 'c-07',
      name: 'Sonia Benitez',
      initials: 'SB',
      tone: 'ochre',
      title: 'Director of Quality Assurance',
      company: 'Solstice BioLabs',
      industry: 'Biotech cold storage',
      companySize: '210 employees · 3 labs',
      email: 'sbenitez@solsticebiolabs.io',
      phone: '+1 (617) 555-0169',
      location: 'Cambridge, MA (EST)',
      website: 'solsticebiolabs.io',
      buyingRole: 'Champion',
      source: 'Referral',
      ownerId: 'priya',
      createdAt: '2026-10-01',
      lastTouched: '2026-11-09',
      nextStep: {
        dueDate: '2026-11-24',
        summary: 'Follow up on FDA 21 CFR Part 11 audit trail questions',
        done: false
      }
    },
    {
      id: 'c-08',
      name: 'Gareth Pritchard',
      initials: 'GP',
      tone: 'sage',
      title: 'VP of Real Estate',
      company: 'Hearthstone Hospitality Group',
      industry: 'Boutique hotels',
      companySize: '640 employees · 11 properties',
      email: 'gpritchard@hearthstonehotels.com',
      phone: '+1 (615) 555-0115',
      location: 'Nashville, TN (CST)',
      website: 'hearthstonehotels.com',
      buyingRole: 'Economic buyer',
      source: 'Outbound',
      ownerId: 'hannah',
      createdAt: '2026-06-11',
      lastTouched: '2026-11-18',
      nextStep: null
    },
    {
      id: 'c-09',
      name: 'Tessa Van Der Berg',
      initials: 'TV',
      tone: 'slate',
      title: 'Operations Analyst',
      company: 'Canalway Distribution',
      industry: 'Beverage logistics',
      companySize: '160 employees · 5 depots',
      email: 'tessa@canalwaydist.com',
      phone: '+1 (215) 555-0183',
      location: 'Philadelphia, PA (EST)',
      website: 'canalwaydist.com',
      buyingRole: 'End user',
      source: 'Inbound demo',
      ownerId: 'maya',
      createdAt: '2026-11-11',
      lastTouched: '2026-11-26',
      nextStep: {
        dueDate: '2026-12-04',
        summary: 'Confirm Philly warehouse walk-through date with depot lead',
        done: false
      }
    },
    {
      id: 'c-10',
      name: 'Devon Brooks',
      initials: 'DB',
      tone: 'plum',
      title: 'Sustainability Director',
      company: 'Alderbrook Grocer Co-op',
      industry: 'Regional supermarkets',
      companySize: '890 employees · 19 stores',
      email: 'dbrooks@alderbrookcoop.org',
      phone: '+1 (612) 555-0141',
      location: 'Minneapolis, MN (CST)',
      website: 'alderbrookcoop.org',
      buyingRole: 'Champion',
      source: 'Partner',
      ownerId: 'priya',
      createdAt: '2026-08-29',
      lastTouched: '2026-11-23',
      nextStep: {
        dueDate: '2026-12-01',
        summary: 'Deliver compressor savings report for board packet',
        done: false
      }
    },
    {
      id: 'c-11',
      name: 'Claire Fontaine',
      initials: 'CF',
      tone: 'petrol',
      title: 'COO',
      company: 'Loomis Wine & Spirits Cellars',
      industry: 'Climate-controlled storage',
      companySize: '74 employees · 3 vaults',
      email: 'cfontaine@loomiscellars.com',
      phone: '+1 (707) 555-0126',
      location: 'Napa, CA (PST)',
      website: 'loomiscellars.com',
      buyingRole: 'Economic buyer',
      source: 'Referral',
      ownerId: 'david',
      createdAt: '2026-05-04',
      lastTouched: '2026-11-14',
      nextStep: null
    },
    {
      id: 'c-12',
      name: 'Rafiq Hassan',
      initials: 'RH',
      tone: 'ochre',
      title: 'IT Infrastructure Manager',
      company: 'Meridian Freightways',
      industry: 'Midwest LTL freight',
      companySize: '340 employees · 8 cross-docks',
      email: 'rhassan@meridianfreight.com',
      phone: '',
      location: 'Columbus, OH (EST)',
      website: 'meridianfreight.com',
      buyingRole: 'Technical evaluator',
      source: 'Inbound demo',
      ownerId: 'tomasz',
      createdAt: '2026-11-04',
      lastTouched: '2026-11-19',
      nextStep: {
        dueDate: '2026-12-05',
        summary: 'Test MQTT broker webhook in Columbus staging VLAN',
        done: false
      }
    },
    {
      id: 'c-13',
      name: 'Anika Lindstrom',
      initials: 'AL',
      tone: 'sage',
      title: 'Facilities Coordinator',
      company: 'Fjord Bakery Commissary',
      industry: 'Commercial food prep',
      companySize: '95 employees · 2 kitchens',
      email: 'anika@fjordcommissary.com',
      phone: '+1 (206) 555-0190',
      location: 'Seattle, WA (PST)',
      website: 'fjordcommissary.com',
      buyingRole: 'Champion',
      source: 'Inbound demo',
      ownerId: 'maya',
      createdAt: '2026-11-17',
      lastTouched: '2026-11-21',
      nextStep: null
    },
    {
      id: 'c-14',
      name: 'Owen McAllister',
      initials: 'OM',
      tone: 'slate',
      title: 'General Manager',
      company: 'Bramble & Pine Florals',
      industry: 'Wholesale perishables',
      companySize: '62 employees · 2 coolers',
      email: 'owen@bramblepine.com',
      phone: '+1 (303) 555-0155',
      location: 'Denver, CO (MST)',
      website: 'bramblepine.com',
      buyingRole: 'Economic buyer',
      source: 'Outbound',
      ownerId: 'priya',
      createdAt: '2026-10-20',
      lastTouched: '2026-11-22',
      nextStep: {
        dueDate: '2026-12-08',
        summary: 'Confirm cooler sensor count after Denver expansion permit',
        done: false
      }
    }
  ];

  const INITIAL_DEALS = [
    {
      id: 'd-01',
      title: 'Midwest Multi-Site Cold Rollout (14 Sites)',
      contactId: 'c-01',
      company: 'Northstar Cold Storage',
      amount: 84000,
      stage: 'negotiation',
      closeDate: '2026-12-11',
      ownerId: 'maya',
      lastActivityDate: '2026-11-24',
      notes: 'Security review is final gate before PO issuance.'
    },
    {
      id: 'd-02',
      title: 'Chicago Flagship Annual Renewal',
      contactId: 'c-01',
      company: 'Northstar Cold Storage',
      amount: 24000,
      stage: 'won',
      closeDate: '2026-10-15',
      ownerId: 'maya',
      lastActivityDate: '2026-10-15',
      notes: 'Signed 12-month renewal ahead of multi-site expansion.'
    },
    {
      id: 'd-03',
      title: 'Hamburg & Bremen Pharma Hub Telemetry',
      contactId: 'c-02',
      company: 'Vandenberg & Lindqvist Cold-Chain Logistics GmbH',
      amount: 96000,
      stage: 'proposal',
      closeDate: '2026-12-18',
      ownerId: 'tomasz',
      lastActivityDate: '2026-11-08',
      notes: 'Waiting on German IT compliance sign-off; 20 days quiet.'
    },
    {
      id: 'd-04',
      title: '6-Depot Refrigeration Monitoring Lease',
      contactId: 'c-03',
      company: 'Veridian Fresh Foods',
      amount: 52500,
      stage: 'negotiation',
      closeDate: '2026-12-04',
      ownerId: 'maya',
      lastActivityDate: '2026-11-27',
      notes: 'CFO reviewing 36-month hardware financing addendum.'
    },
    {
      id: 'd-05',
      title: 'Tacoma Terminal Cold-Dock Expansion',
      contactId: 'c-05',
      company: 'Kestrel Maritime Terminals',
      amount: 64000,
      stage: 'proposal',
      closeDate: '2026-12-19',
      ownerId: 'hannah',
      lastActivityDate: '2026-11-26',
      notes: 'Legal trading final redlines on MSA section 8.'
    },
    {
      id: 'd-06',
      title: 'Portland Roastery Humidity Pilot',
      contactId: 'c-06',
      company: 'Pacific Crest Roasters',
      amount: 18500,
      stage: 'qualified',
      closeDate: '2026-12-22',
      ownerId: 'david',
      lastActivityDate: '2026-11-20',
      notes: '24 sensors deployed on loaner kit; positive weekly readings.'
    },
    {
      id: 'd-07',
      title: 'Cambridge Biobank Audit Compliance Tier',
      contactId: 'c-07',
      company: 'Solstice BioLabs',
      amount: 41000,
      stage: 'proposal',
      closeDate: '2026-11-25',
      ownerId: 'priya',
      lastActivityDate: '2026-11-09',
      notes: 'QA lead requested FDA Part 11 validation pack.'
    },
    {
      id: 'd-08',
      title: 'Philly Depot Pilot (5 Depots)',
      contactId: 'c-09',
      company: 'Canalway Distribution',
      amount: 27000,
      stage: 'qualified',
      closeDate: '2027-01-15',
      ownerId: 'maya',
      lastActivityDate: '2026-11-26',
      notes: 'Initial site walk scheduled for early December.'
    },
    {
      id: 'd-09',
      title: '19-Store Compressor Energy Pack',
      contactId: 'c-10',
      company: 'Alderbrook Grocer Co-op',
      amount: 72000,
      stage: 'negotiation',
      closeDate: '2026-12-15',
      ownerId: 'priya',
      lastActivityDate: '2026-11-23',
      notes: 'Board vote set for Dec 10; champion confident.'
    },
    {
      id: 'd-10',
      title: 'Columbus Cross-Dock Telemetry Starter',
      contactId: 'c-12',
      company: 'Meridian Freightways',
      amount: 31500,
      stage: 'qualified',
      closeDate: '2027-01-20',
      ownerId: 'tomasz',
      lastActivityDate: '2026-11-19',
      notes: 'MQTT broker integration validation in progress.'
    },
    {
      id: 'd-11',
      title: 'Napa Vault Sensor Upgrade',
      contactId: 'c-11',
      company: 'Loomis Wine & Spirits Cellars',
      amount: 29500,
      stage: 'won',
      closeDate: '2026-11-12',
      ownerId: 'david',
      lastActivityDate: '2026-11-14',
      notes: 'Hardware shipped; onboarding completed smoothly.'
    },
    {
      id: 'd-12',
      title: 'Seattle Commissary Walk-In Sensors',
      contactId: 'c-13',
      company: 'Fjord Bakery Commissary',
      amount: 14000,
      stage: 'lead',
      closeDate: '2027-01-28',
      ownerId: 'maya',
      lastActivityDate: '2026-11-21',
      notes: 'Inbound inquiry after local health inspection audit.'
    },
    {
      id: 'd-13',
      title: 'Denver Perishables Cooler Kit',
      contactId: 'c-14',
      company: 'Bramble & Pine Florals',
      amount: 16000,
      stage: 'lead',
      closeDate: '2027-02-05',
      ownerId: 'priya',
      lastActivityDate: '2026-11-22',
      notes: 'Waiting on warehouse expansion permit before final count.'
    },
    {
      id: 'd-14',
      title: '11-Property HVAC Night-Setback License',
      contactId: 'c-08',
      company: 'Hearthstone Hospitality Group',
      amount: 58000,
      stage: 'won',
      closeDate: '2026-11-02',
      ownerId: 'hannah',
      lastActivityDate: '2026-11-18',
      notes: 'Live across Nashville and Savannah properties.'
    }
  ];

  const INITIAL_ACTIVITIES = [
    {
      id: 'a-01',
      contactId: 'c-01',
      type: 'call',
      authorId: 'maya',
      date: '2026-11-24',
      time: '14:20',
      outcome: 'Connected · 22 min',
      body: 'Reviewed commercial terms for the 14-site rollout with Elena and her controller. Pricing at $84,000/yr is approved in principle; the only remaining blocker is sending our SOC 2 Type II penetration-test appendix before their Thursday security committee meets.'
    },
    {
      id: 'a-02',
      contactId: 'c-01',
      type: 'email',
      authorId: 'maya',
      date: '2026-11-19',
      time: '09:45',
      outcome: 'Replied',
      body: 'Sent updated hardware installation schedule broken into two waves (7 Illinois/Wisconsin sites in January, 7 Michigan/Ohio sites in February). Elena confirmed wave one fits their post-holiday maintenance window.'
    },
    {
      id: 'a-03',
      contactId: 'c-01',
      type: 'meeting',
      authorId: 'tomasz',
      date: '2026-11-11',
      time: '11:00',
      outcome: 'On-site walkthrough',
      body: 'Walked the Cicero blast-freezer facility with site engineers. Confirmed cellular backhaul penetrates loading bay B without external repeaters; 4 deep-freeze doors need low-temp lithium battery packs.'
    },
    {
      id: 'a-04',
      contactId: 'c-01',
      type: 'note',
      authorId: 'hannah',
      date: '2026-10-16',
      time: '16:10',
      outcome: '',
      body: 'Chicago flagship renewal ($24k) signed cleanly. Elena offered to be a reference customer for cold-storage prospects once the January rollout goes live.'
    },
    {
      id: 'a-05',
      contactId: 'c-02',
      type: 'email',
      authorId: 'tomasz',
      date: '2026-11-08',
      time: '10:15',
      outcome: 'Sent',
      body: 'Delivered EU CE/RED conformance sheets and DIN-rail gateway power specs to Henrik and Hamburg IT security. No response since the 8th — worth checking whether procurement paused for Q4 freeze.'
    },
    {
      id: 'a-06',
      contactId: 'c-03',
      type: 'meeting',
      authorId: 'maya',
      date: '2026-11-27',
      time: '15:30',
      outcome: 'Completed',
      body: 'Reviewed lease vs. capex purchase options with Camille and Veridian finance. They strongly prefer the 36-month lease addendum to keep rollout inside operating budget. Final call booked for today at 2pm.'
    },
    {
      id: 'a-07',
      contactId: 'c-05',
      type: 'email',
      authorId: 'hannah',
      date: '2026-11-26',
      time: '13:05',
      outcome: 'Replied',
      body: 'Nadia returned Kestrel legal redlines on section 8 (liability cap). Our counsel approved the mutual 2x annual fees compromise; sending clean execution copy Monday morning.'
    },
    {
      id: 'a-08',
      contactId: 'c-06',
      type: 'call',
      authorId: 'david',
      date: '2026-11-20',
      time: '11:40',
      outcome: 'Connected · 14 min',
      body: 'Kenji shared two weeks of green-bean warehouse humidity charts from the Portland pilot. Caught an overnight dehumidifier fault that would have ruined a seasonal Ethiopian lot.'
    },
    {
      id: 'a-09',
      contactId: 'c-07',
      type: 'email',
      authorId: 'priya',
      date: '2026-11-09',
      time: '16:50',
      outcome: 'Sent',
      body: 'Sent FDA 21 CFR Part 11 audit-log export samples and role-permission matrix. Sonia was traveling for an industry symposium; need to re-engage immediately.'
    },
    {
      id: 'a-10',
      contactId: 'c-09',
      type: 'call',
      authorId: 'maya',
      date: '2026-11-26',
      time: '10:30',
      outcome: 'Connected · 18 min',
      body: 'Tessa confirmed their regional operations VP wants to start with the Philadelphia depot before rolling to New Jersey and Delaware. Gathering floorplans before next Thursday.'
    },
    {
      id: 'a-11',
      contactId: 'c-10',
      type: 'meeting',
      authorId: 'priya',
      date: '2026-11-23',
      time: '14:00',
      outcome: 'Completed',
      body: 'Modelled 19-store compressor energy savings with Devon using utility interval data from Minneapolis stores. Projected payback sits at 11.4 months — strong case for Dec 10 board vote.'
    },
    {
      id: 'a-12',
      contactId: 'c-11',
      type: 'note',
      authorId: 'david',
      date: '2026-11-14',
      time: '12:00',
      outcome: '',
      body: 'All three Napa vaults online with 15-minute telemetry. Claire noted zero false alarms during last week’s utility brownout.'
    },
    {
      id: 'a-13',
      contactId: 'c-12',
      type: 'call',
      authorId: 'tomasz',
      date: '2026-11-19',
      time: '15:15',
      outcome: 'Connected · 26 min',
      body: 'Walked Rafiq through TLS certificate pinning for our MQTT telemetry feed. He will spin up an isolated staging VLAN in Columbus next week.'
    },
    {
      id: 'a-14',
      contactId: 'c-13',
      type: 'email',
      authorId: 'maya',
      date: '2026-11-21',
      time: '09:10',
      outcome: 'Replied',
      body: 'Anika requested simple walk-in cooler pricing for two Seattle commissary kitchens. Quoted standard starter bundle; she is checking with the bakery owner.'
    }
    /* Note: c-04 (Marcus Vance) intentionally has 0 activities to show the authentic empty-timeline state */
  ];

  window.ALDER_SEED = {
    today: TODAY,
    currentUserId: 'maya',
    team: TEAM,
    stages: STAGES,
    contacts: INITIAL_CONTACTS,
    deals: INITIAL_DEALS,
    activities: INITIAL_ACTIVITIES
  };
})();

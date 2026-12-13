/* Daybook — demo data for the Brightwater Fixtures sales team.
   Brightwater sells and installs furniture for restaurants, cafés and hotels.
   "Today" in this demo is Tuesday, November 17, 2026. */
window.DAYBOOK_DATA = {
  team: [
    { id: 'priya', name: 'Priya Raman', role: 'Account executive', quota: 150000, me: true },
    { id: 'maya', name: 'Maya Okafor', role: 'Account executive', quota: 150000 },
    { id: 'theo', name: 'Theo Lindqvist', role: 'Senior account executive', quota: 180000 },
    { id: 'jonah', name: 'Jonah Reyes', role: 'Account executive', quota: 120000 }
  ],

  stages: [
    { id: 'lead', name: 'Lead', probability: 0.1 },
    { id: 'qualified', name: 'Qualified', probability: 0.25 },
    { id: 'proposal', name: 'Proposal', probability: 0.5 },
    { id: 'negotiation', name: 'Negotiation', probability: 0.75 },
    { id: 'won', name: 'Won', probability: 1 }
  ],

  contacts: [
    { id: 'dana-whitfield', name: 'Dana Whitfield', title: 'Owner & executive chef', company: 'Harbor Room', email: 'dana@harborroom.com', phone: '(207) 555-0142', city: 'Portland, ME', owner: 'priya', source: 'Referral from Lucía Ferraro (Ostra)', created: '2026-08-12', lastContact: '2026-11-13', nextStep: { text: 'Send revised quote with walnut tabletops', due: '2026-11-16' }, tags: ['Restaurant', 'Full fit-out'] },
    { id: 'rita-okonkwo', name: 'Rita Okonkwo', title: 'General manager', company: 'Harbor Room', email: 'rita@harborroom.com', phone: '(207) 555-0187', city: 'Portland, ME', owner: 'priya', source: 'Referral', created: '2026-09-02', lastContact: '2026-11-10', nextStep: { text: 'Confirm install window around the January closure', due: '2026-11-24' }, tags: ['Restaurant'] },
    { id: 'marcus-bell', name: 'Marcus Bell', title: 'Director of operations', company: 'Lumen Café', email: 'marcus.bell@lumencafe.co', phone: '(503) 555-0119', city: 'Portland, OR', owner: 'maya', source: 'Northwest Restaurant Show', created: '2026-07-21', lastContact: '2026-11-11', nextStep: { text: 'Walk the Pearl District site with Ines', due: '2026-11-19' }, tags: ['Café', 'Multi-site'] },
    { id: 'ines-duarte', name: 'Ines Duarte', title: 'Store design lead', company: 'Lumen Café', email: 'ines@lumencafe.co', phone: '(503) 555-0164', city: 'Portland, OR', owner: 'maya', source: 'Introduced by Marcus Bell', created: '2026-09-15', lastContact: '2026-11-06', nextStep: null, tags: ['Café', 'Decision maker'] },
    { id: 'sofia-brandt', name: 'Sofia Brandt', title: 'Procurement manager', company: 'Hotel Calder', email: 's.brandt@hotelcalder.com', phone: '(617) 555-0133', city: 'Boston, MA', owner: 'theo', source: 'Website inquiry', created: '2026-10-02', lastContact: '2026-11-12', nextStep: { text: 'Send finish samples for the lobby bar', due: '2026-11-20' }, tags: ['Hotel'] },
    { id: 'raymond-achebe', name: 'Raymond Achebe', title: 'General manager', company: 'Hotel Calder', email: 'r.achebe@hotelcalder.com', phone: '(617) 555-0178', city: 'Boston, MA', owner: 'theo', source: 'Introduced by Sofia Brandt', created: '2026-10-02', lastContact: '2026-10-20', nextStep: null, tags: ['Hotel', 'Decision maker'] },
    { id: 'eli-navarro', name: 'Eli Navarro', title: 'Co-owner', company: 'Saltgrass Oyster Co.', email: 'eli@saltgrassoysters.com', phone: '(401) 555-0126', city: 'Newport, RI', owner: 'jonah', source: 'Cold outreach', created: '2026-11-03', lastContact: '2026-11-09', nextStep: { text: 'Intro call about patio layout and wind exposure', due: '2026-11-18' }, tags: ['Restaurant', 'Outdoor'] },
    { id: 'hannah-seo', name: 'Hannah Seo', title: 'Taproom manager', company: 'Copperline Brewing', email: 'hannah@copperlinebrew.com', phone: '(802) 555-0151', city: 'Burlington, VT', owner: 'priya', source: 'Referral from Callum Rhys (Pine & Pour)', created: '2026-09-28', lastContact: '2026-10-22', nextStep: { text: 'Follow up on bench sample feedback', due: '2026-11-10' }, tags: ['Taproom'] },
    { id: 'gregory-paulsen', name: 'Gregory Paulsen', title: 'Facilities buyer', company: 'Northgate University Dining', email: 'gpaulsen@northgate.edu', phone: '(315) 555-0108', city: 'Syracuse, NY', owner: 'theo', source: 'RFP', created: '2026-06-14', lastContact: '2026-11-16', nextStep: { text: 'Resolve legal redlines on the master agreement', due: '2026-11-23' }, tags: ['Education', 'RFP'] },
    { id: 'keisha-morrow', name: 'Keisha Morrow', title: 'Director of dining services', company: 'Northgate University Dining', email: 'kmorrow@northgate.edu', phone: '(315) 555-0172', city: 'Syracuse, NY', owner: 'theo', source: 'RFP', created: '2026-06-14', lastContact: '2026-11-04', nextStep: null, tags: ['Education', 'Decision maker'] },
    { id: 'anouk-verbeek', name: 'Anouk Verbeek', title: 'Owner', company: 'Fig & Thistle', email: 'anouk@figandthistle.com', phone: '(518) 555-0194', city: 'Albany, NY', owner: 'maya', source: 'Repeat customer', created: '2025-03-10', lastContact: '2026-11-03', nextStep: { text: 'Check in after the chairs are delivered', due: '2026-12-01' }, tags: ['Restaurant', 'Repeat buyer'] },
    { id: 'tomas-ilic', name: 'Tomás Ilić', title: 'Founder', company: 'Pressroom Coffee', email: 'tomas@pressroom.coffee', phone: '(503) 555-0147', city: 'Portland, OR', owner: 'priya', source: 'Website inquiry', created: '2026-10-08', lastContact: '2026-11-12', nextStep: { text: 'Send two floor plan options for the Burnside site', due: '2026-11-19' }, tags: ['Café', 'New opening'] },
    { id: 'claire-ashdown', name: 'Claire Ashdown', title: 'Director of food & beverage', company: 'The Merriweather', email: 'cashdown@themerriweather.com', phone: '(212) 555-0161', city: 'New York, NY', owner: 'jonah', source: 'Hospitality Design Expo', created: '2026-08-30', lastContact: '2026-10-14', nextStep: { text: 'Chase the decision on terrace heaters', due: '2026-11-05' }, tags: ['Hotel', 'Outdoor'] },
    { id: 'walter-kim', name: 'Walter Kim', title: 'Chief financial officer', company: 'Bluebird Diner Group', email: 'wkim@bluebirddiners.com', phone: '(609) 555-0115', city: 'Trenton, NJ', owner: 'theo', source: 'Referral', created: '2026-04-19', lastContact: '2026-10-30', nextStep: { text: 'Review install schedule for diners 4 to 9', due: '2026-12-03' }, tags: ['Restaurant group', 'Decision maker'] },
    { id: 'rosa-delgado', name: 'Rosa Delgado', title: 'VP of operations', company: 'Bluebird Diner Group', email: 'rdelgado@bluebirddiners.com', phone: '(609) 555-0182', city: 'Trenton, NJ', owner: 'theo', source: 'Introduced by Walter Kim', created: '2026-04-19', lastContact: '2026-11-05', nextStep: null, tags: ['Restaurant group'] },
    { id: 'mei-lin-zhao', name: 'Mei Lin Zhao', title: 'Owner', company: 'Kiln Bakery', email: 'meilin@kilnbakery.com', phone: '(413) 555-0139', city: 'Northampton, MA', owner: 'maya', source: 'Website inquiry', created: '2026-11-10', lastContact: '2026-11-10', nextStep: { text: 'Send seating catalog and lead times', due: '2026-11-18' }, tags: ['Bakery'] },
    { id: 'patrick-oyelaran', name: 'Patrick Oyelaran', title: 'Cafeteria manager', company: 'Riverside Medical Center', email: 'poyelaran@riversidemed.org', phone: '(860) 555-0124', city: 'Hartford, CT', owner: 'jonah', source: 'Cold outreach', created: '2026-09-09', lastContact: '2026-11-02', nextStep: { text: 'Get the infection-control spec for upholstery', due: '2026-11-20' }, tags: ['Healthcare'] },
    { id: 'lucia-ferraro', name: 'Lucía Ferraro', title: 'General manager', company: 'Ostra', email: 'lucia@ostrabar.com', phone: '(207) 555-0158', city: 'Portland, ME', owner: 'priya', source: 'Referral', created: '2026-05-11', lastContact: '2026-11-12', nextStep: { text: 'Ask for an intro to Saltgrass Oyster Co.', due: '2026-11-25' }, tags: ['Restaurant', 'Referrer'] },
    { id: 'jasper-moore', name: 'Jasper Moore', title: 'VP of operations', company: 'Tidewater Hospitality', email: 'jmoore@tidewaterhotels.com', phone: '(757) 555-0110', city: 'Norfolk, VA', owner: 'theo', source: 'Hospitality Design Expo', created: '2026-11-05', lastContact: '2026-11-06', nextStep: { text: 'Discovery call with the brand standards team', due: '2026-11-21' }, tags: ['Hotel group'] },
    { id: 'nadia-haddad', name: 'Nadia Haddad', title: 'Store development manager', company: 'Greenleaf Market', email: 'nhaddad@greenleafmarket.com', phone: '(802) 555-0177', city: 'Montpelier, VT', owner: 'maya', source: 'Website inquiry', created: '2026-08-04', lastContact: '2026-11-13', nextStep: { text: 'Final pricing call', due: '2026-11-18' }, tags: ['Grocery'] },
    { id: 'ben-carver', name: 'Ben Carver', title: 'Workplace lead', company: 'Atlas Coworking', email: 'ben@atlascowork.com', phone: '(617) 555-0191', city: 'Cambridge, MA', owner: 'jonah', source: 'Website inquiry', created: '2026-08-22', lastContact: '2026-11-02', nextStep: null, tags: ['Workplace'] },
    { id: 'kenji-watanabe', name: 'Kenji Watanabe', title: 'Owner', company: 'Little Ferry Noodle', email: 'kenji@littleferry.com', phone: '(201) 555-0136', city: 'Hoboken, NJ', owner: 'priya', source: 'Showroom walk-in', created: '2026-10-19', lastContact: '2026-11-09', nextStep: { text: 'Revise the quote for 30-inch counter stools', due: '2026-11-17' }, tags: ['Restaurant'] },
    { id: 'erin-mcallister', name: 'Erin McAllister', title: 'Purchasing manager', company: 'Summit Lodge', email: 'emcallister@summitlodge.com', phone: '(802) 555-0145', city: 'Stowe, VT', owner: 'maya', source: 'RFP', created: '2026-09-30', lastContact: '2026-11-05', nextStep: { text: 'Site visit before snow closes the access road', due: '2026-11-20' }, tags: ['Hotel', 'RFP'] },
    { id: 'arun-sethi', name: 'Arun Sethi', title: 'Concessions manager', company: 'Canal Street Cinema', email: 'arun@canalstcinema.com', phone: '(215) 555-0129', city: 'Philadelphia, PA', owner: 'jonah', source: 'Cold outreach', created: '2026-11-11', lastContact: null, nextStep: null, tags: ['Entertainment'] },
    { id: 'margaret-doyle', name: 'Margaret Doyle', title: 'Innkeeper', company: 'Old Mill Inn', email: 'maggie@oldmillinn.com', phone: '(603) 555-0168', city: 'Hanover, NH', owner: 'jonah', source: 'Repeat customer', created: '2024-10-02', lastContact: '2026-10-09', nextStep: null, tags: ['Inn', 'Repeat buyer'] },
    { id: 'gianni-russo', name: 'Gianni Russo', title: 'Owner', company: 'Ferro Pizza', email: 'gianni@ferropizza.com', phone: '(973) 555-0153', city: 'Montclair, NJ', owner: 'maya', source: 'Showroom walk-in', created: '2026-07-07', lastContact: '2026-10-28', nextStep: null, tags: ['Restaurant'] },
    { id: 'helen-strand', name: 'Helen Strand', title: 'Director of dining services', company: 'Westbrook Senior Living', email: 'hstrand@westbrooksl.org', phone: '(207) 555-0117', city: 'Westbrook, ME', owner: 'theo', source: 'Referral', created: '2026-07-28', lastContact: '2026-11-02', nextStep: { text: "Present chair trial results to the residents' council", due: '2026-11-12' }, tags: ['Senior living'] },
    { id: 'callum-rhys', name: 'Callum Rhys', title: 'Owner', company: 'Pine & Pour', email: 'callum@pineandpour.com', phone: '(802) 555-0181', city: 'Burlington, VT', owner: 'priya', source: 'Showroom walk-in', created: '2026-10-01', lastContact: '2026-11-09', nextStep: null, tags: ['Wine bar', 'Referrer'] },
    { id: 'dorothy-baines', name: 'Dorothy Baines', title: 'Managing partner', company: 'Corner Table Group', email: 'dbaines@cornertable.co', phone: '(401) 555-0175', city: 'Providence, RI', owner: 'theo', source: 'Referral', created: '2026-05-30', lastContact: '2026-11-06', nextStep: { text: 'Kickoff call for restaurant two', due: '2026-11-30' }, tags: ['Restaurant group'] },
    { id: 'victor-osei', name: 'Victor Osei', title: 'Clubhouse manager', company: 'Lakeside Country Club', email: 'vosei@lakesidecc.org', phone: '(860) 555-0102', city: 'Glastonbury, CT', owner: 'maya', source: 'Hospitality Design Expo', created: '2026-07-12', lastContact: '2026-10-15', nextStep: null, tags: ['Club'] }
  ],

  deals: [
    { id: 'd01', name: 'Dining room refit, 64 seats', contactId: 'dana-whitfield', value: 86500, stage: 'negotiation', owner: 'priya', closeDate: '2026-11-30', stageSince: '2026-11-02' },
    { id: 'd02', name: 'Counter seating, 3 locations', contactId: 'marcus-bell', value: 42000, stage: 'proposal', owner: 'maya', closeDate: '2026-12-12', stageSince: '2026-10-28' },
    { id: 'd03', name: 'Lobby bar and 120 guest-room desks', contactId: 'sofia-brandt', value: 184000, stage: 'qualified', owner: 'theo', closeDate: '2027-01-29', stageSince: '2026-11-04' },
    { id: 'd04', name: 'Weatherproof patio set', contactId: 'eli-navarro', value: 27800, stage: 'lead', owner: 'jonah', closeDate: '2027-03-15', stageSince: '2026-11-03' },
    { id: 'd05', name: 'Taproom benches and high-tops', contactId: 'hannah-seo', value: 38400, stage: 'proposal', owner: 'priya', closeDate: '2026-11-14', stageSince: '2026-10-12' },
    { id: 'd06', name: 'Food hall seating, phase 1', contactId: 'gregory-paulsen', value: 212000, stage: 'negotiation', owner: 'theo', closeDate: '2026-12-18', stageSince: '2026-10-26' },
    { id: 'd07', name: 'Burnside café fit-out', contactId: 'tomas-ilic', value: 56000, stage: 'qualified', owner: 'priya', closeDate: '2027-01-15', stageSince: '2026-10-30' },
    { id: 'd08', name: 'Rooftop terrace furniture', contactId: 'claire-ashdown', value: 74000, stage: 'proposal', owner: 'jonah', closeDate: '2026-12-01', stageSince: '2026-10-06' },
    { id: 'd09', name: 'Bakery café seating', contactId: 'mei-lin-zhao', value: 14200, stage: 'lead', owner: 'maya', closeDate: '2027-02-01', stageSince: '2026-11-10' },
    { id: 'd10', name: 'Staff cafeteria chairs', contactId: 'patrick-oyelaran', value: 46500, stage: 'qualified', owner: 'jonah', closeDate: '2027-01-08', stageSince: '2026-10-21' },
    { id: 'd11', name: 'Brand standard package, 4 hotels', contactId: 'jasper-moore', value: 260000, stage: 'lead', owner: 'theo', closeDate: '2027-04-30', stageSince: '2026-11-05' },
    { id: 'd12', name: 'In-store café counter', contactId: 'nadia-haddad', value: 22500, stage: 'negotiation', owner: 'maya', closeDate: '2026-11-27', stageSince: '2026-11-09' },
    { id: 'd13', name: 'Counter stools and two-tops', contactId: 'kenji-watanabe', value: 11800, stage: 'proposal', owner: 'priya', closeDate: '2026-12-05', stageSince: '2026-11-04' },
    { id: 'd14', name: 'Ski lodge dining hall', contactId: 'erin-mcallister', value: 97000, stage: 'qualified', owner: 'maya', closeDate: '2027-01-22', stageSince: '2026-10-15' },
    { id: 'd15', name: 'Lobby café seating', contactId: 'arun-sethi', value: 18600, stage: 'lead', owner: 'jonah', closeDate: '2027-02-20', stageSince: '2026-11-11' },
    { id: 'd16', name: 'Dining room refresh, 2 campuses', contactId: 'helen-strand', value: 142000, stage: 'proposal', owner: 'theo', closeDate: '2026-12-15', stageSince: '2026-10-20' },
    { id: 'd17', name: 'Patio heaters and umbrellas', contactId: 'dana-whitfield', value: 12400, stage: 'lead', owner: 'priya', closeDate: '2027-03-01', stageSince: '2026-11-13' },

    { id: 'd20', name: 'Bistro chairs reorder', contactId: 'anouk-verbeek', value: 9600, stage: 'won', owner: 'maya', closeDate: '2026-11-03', stageSince: '2026-11-03', closedOn: '2026-11-03' },
    { id: 'd21', name: 'Booth reupholstery, 9 diners', contactId: 'walter-kim', value: 118000, stage: 'won', owner: 'theo', closeDate: '2026-10-21', stageSince: '2026-10-21', closedOn: '2026-10-21' },
    { id: 'd22', name: 'Private dining room', contactId: 'lucia-ferraro', value: 31000, stage: 'won', owner: 'priya', closeDate: '2026-11-12', stageSince: '2026-11-12', closedOn: '2026-11-12' },
    { id: 'd23', name: 'Dining room chairs, 40', contactId: 'margaret-doyle', value: 16400, stage: 'won', owner: 'jonah', closeDate: '2026-10-09', stageSince: '2026-10-09', closedOn: '2026-10-09' },
    { id: 'd24', name: 'Bar stools', contactId: 'callum-rhys', value: 7900, stage: 'won', owner: 'priya', closeDate: '2026-11-09', stageSince: '2026-11-09', closedOn: '2026-11-09' },
    { id: 'd25', name: 'Restaurant one fit-out', contactId: 'dorothy-baines', value: 88000, stage: 'won', owner: 'theo', closeDate: '2026-11-06', stageSince: '2026-11-06', closedOn: '2026-11-06' },
    { id: 'd26', name: 'Clubhouse dining room', contactId: 'victor-osei', value: 64500, stage: 'won', owner: 'maya', closeDate: '2026-10-15', stageSince: '2026-10-15', closedOn: '2026-10-15' },

    { id: 'd30', name: 'Café lounge furniture', contactId: 'ben-carver', value: 33900, stage: 'lost', owner: 'jonah', closeDate: '2026-11-02', stageSince: '2026-11-02', closedOn: '2026-11-02', lostReason: 'went with a cheaper import' },
    { id: 'd31', name: 'Second location seating', contactId: 'gianni-russo', value: 24000, stage: 'lost', owner: 'maya', closeDate: '2026-10-28', stageSince: '2026-10-28', closedOn: '2026-10-28', lostReason: 'the lease fell through' }
  ],

  activities: [
    { id: 'a001', contactId: 'dana-whitfield', type: 'note', author: 'priya', at: '2026-11-13T15:40', body: 'Opened a second deal for patio heaters and umbrellas for the spring season. Small, but she wants a single supplier for inside and out.' },
    { id: 'a002', contactId: 'dana-whitfield', type: 'call', author: 'priya', at: '2026-11-13T15:20', body: 'Dana wants walnut tabletops instead of the ash we quoted. Fine with a price bump of about 6% if we can still hold the January install. Asked for the revised quote by Monday.' },
    { id: 'a003', contactId: 'dana-whitfield', type: 'meeting', author: 'priya', at: '2026-11-10T11:05', body: 'Walked the dining room with Dana and Rita. 64 seats confirmed: 12 two-tops, 6 four-tops and 2 eight-person communal tables. The banquette on the window wall stays; they will reupholster it themselves.' },
    { id: 'a004', contactId: 'dana-whitfield', type: 'email', author: 'priya', at: '2026-11-06T09:40', body: 'Sent proposal v2: ash finish, delivery in two drops so the bar can stay open.' },
    { id: 'a005', contactId: 'dana-whitfield', type: 'note', author: 'priya', at: '2026-11-02T16:00', body: 'Moved to negotiation. The only competing bid is a catalog supplier quoting 14-week lead times. Our 6 weeks is the strongest lever we have.' },
    { id: 'a006', contactId: 'dana-whitfield', type: 'meeting', author: 'priya', at: '2026-10-21T13:30', body: 'Showroom visit. Dana sat in every chair we own and picked the Calloway side chair. Rita asked about stain-resistant seat fabric.' },
    { id: 'a007', contactId: 'dana-whitfield', type: 'call', author: 'priya', at: '2026-09-18T10:15', body: 'Intro call. The restaurant closes for three weeks in January, which is the install window. Budget is "somewhere under 90".' },
    { id: 'a008', contactId: 'dana-whitfield', type: 'note', author: 'priya', at: '2026-08-12T12:00', body: 'Lucía at Ostra introduced us. Harbor Room is refitting the dining room after 11 years.' },

    { id: 'a010', contactId: 'rita-okonkwo', type: 'meeting', author: 'priya', at: '2026-11-10T11:05', body: 'Joined the dining room walkthrough. Rita owns the install schedule and staff training on chair care.' },
    { id: 'a011', contactId: 'rita-okonkwo', type: 'email', author: 'priya', at: '2026-09-02T14:00', body: 'Introduced herself as the day-to-day contact. Prefers email to calls before 3 PM.' },

    { id: 'a020', contactId: 'marcus-bell', type: 'call', author: 'maya', at: '2026-11-11T10:30', body: 'The proposal landed well. He wants Pearl District first, then the two east-side cafés in Q1. Ines has to sign off on finishes.' },
    { id: 'a021', contactId: 'marcus-bell', type: 'email', author: 'maya', at: '2026-10-28T16:15', body: 'Sent proposal: 54 counter stools across 3 locations, staggered delivery.' },
    { id: 'a022', contactId: 'marcus-bell', type: 'meeting', author: 'maya', at: '2026-07-21T12:00', body: 'Met at the Northwest Restaurant Show. Their current stools work loose within 18 months.' },
    { id: 'a023', contactId: 'ines-duarte', type: 'meeting', author: 'maya', at: '2026-11-06T13:00', body: 'Finish review. Leaning toward blackened oak with cognac leather. Asked for a sample seat by the 20th.' },

    { id: 'a030', contactId: 'sofia-brandt', type: 'call', author: 'theo', at: '2026-11-12T09:45', body: '120 desks confirmed. The lobby bar is still being redesigned by their architect. Budget is approved for the desks; the bar is pending.' },
    { id: 'a031', contactId: 'sofia-brandt', type: 'meeting', author: 'theo', at: '2026-11-04T11:00', body: 'Qualified. Decision in January, signed off by Raymond. We are up against two hospitality specialists.' },
    { id: 'a032', contactId: 'sofia-brandt', type: 'email', author: 'theo', at: '2026-10-02T15:30', body: 'Website inquiry asking for guest-room desk pricing.' },
    { id: 'a033', contactId: 'raymond-achebe', type: 'call', author: 'theo', at: '2026-10-20T10:00', body: 'Short call. Cares about durability and lead time; delegated the detail to Sofia.' },

    { id: 'a040', contactId: 'eli-navarro', type: 'email', author: 'jonah', at: '2026-11-09T17:10', body: 'Replied to our outreach. They lose two patio sets a year to salt air and asked about powder-coated aluminum.' },

    { id: 'a050', contactId: 'hannah-seo', type: 'call', author: 'priya', at: '2026-10-22T14:20', body: 'Bench samples delivered. She likes the seat height, but staff say the high-tops rock on the uneven floor. Waiting on her feedback.' },
    { id: 'a051', contactId: 'hannah-seo', type: 'email', author: 'priya', at: '2026-10-12T10:00', body: 'Proposal sent: 8 communal benches and 14 high-tops with leveling feet.' },
    { id: 'a052', contactId: 'hannah-seo', type: 'note', author: 'priya', at: '2026-09-28T16:45', body: 'Referral from Callum at Pine & Pour.' },

    { id: 'a060', contactId: 'gregory-paulsen', type: 'call', author: 'theo', at: '2026-11-16T15:00', body: 'Procurement accepts our pricing. Legal is redlining the master agreement; the indemnity clause is the sticking point.' },
    { id: 'a061', contactId: 'gregory-paulsen', type: 'meeting', author: 'theo', at: '2026-10-26T09:30', body: 'Final presentation to the dining committee. Shortlisted with one other vendor.' },
    { id: 'a062', contactId: 'gregory-paulsen', type: 'note', author: 'theo', at: '2026-06-14T13:00', body: 'RFP received for the new food hall: 480 seats across three phases.' },
    { id: 'a063', contactId: 'keisha-morrow', type: 'meeting', author: 'theo', at: '2026-11-04T11:30', body: 'Walked the food hall site. Phase 1 must be installed over winter break. Hard deadline January 11.' },

    { id: 'a070', contactId: 'anouk-verbeek', type: 'email', author: 'maya', at: '2026-11-03T10:15', body: 'Reorder confirmed: 24 bistro chairs in the original sage. Delivery November 24.' },
    { id: 'a071', contactId: 'anouk-verbeek', type: 'note', author: 'maya', at: '2025-03-10T12:00', body: 'First order, 40 bistro chairs. Very particular about color matching between batches.' },

    { id: 'a080', contactId: 'tomas-ilic', type: 'call', author: 'priya', at: '2026-11-12T11:20', body: 'Lease on the Burnside site is signed. Wants a standing bar along the window and 30 seats. Will compare two floor plans.' },
    { id: 'a081', contactId: 'tomas-ilic', type: 'meeting', author: 'priya', at: '2026-10-30T09:00', body: 'Qualified. Budget around $55K, opening target March 1.' },
    { id: 'a082', contactId: 'tomas-ilic', type: 'email', author: 'priya', at: '2026-10-08T08:40', body: 'Website inquiry about café fit-outs.' },

    { id: 'a090', contactId: 'claire-ashdown', type: 'call', author: 'jonah', at: '2026-10-14T16:30', body: 'The terrace proposal is with ownership. They are debating heaters, which changes the layout. She said she would come back "next week".' },
    { id: 'a091', contactId: 'claire-ashdown', type: 'email', author: 'jonah', at: '2026-10-06T10:00', body: 'Sent proposal: 22 lounge chairs, 8 dining sets and umbrellas.' },
    { id: 'a092', contactId: 'claire-ashdown', type: 'meeting', author: 'jonah', at: '2026-08-30T15:00', body: 'Met at the Hospitality Design Expo booth. The rooftop reopens in April.' },

    { id: 'a100', contactId: 'walter-kim', type: 'call', author: 'theo', at: '2026-10-30T14:00', body: 'Diners 1 to 3 are installed. He wants to review the schedule for the other six before the Christmas closures.' },
    { id: 'a101', contactId: 'walter-kim', type: 'note', author: 'theo', at: '2026-10-21T10:00', body: 'Signed: $118K for booth reupholstery across nine diners.' },
    { id: 'a102', contactId: 'rosa-delgado', type: 'email', author: 'theo', at: '2026-11-05T09:15', body: 'Shared the install calendar. Diner 4 needs a weekend install.' },

    { id: 'a110', contactId: 'mei-lin-zhao', type: 'email', author: 'maya', at: '2026-11-10T13:30', body: 'Inbound. Opening an 18-seat café corner inside the bakery. Asked for the catalog and lead times.' },

    { id: 'a120', contactId: 'patrick-oyelaran', type: 'meeting', author: 'jonah', at: '2026-11-02T11:00', body: 'Toured the staff cafeteria. Upholstery has to meet their infection-control spec; waiting on the document.' },
    { id: 'a121', contactId: 'patrick-oyelaran', type: 'call', author: 'jonah', at: '2026-10-21T09:30', body: 'Qualified. 150 chairs to replace, budget set for this fiscal year.' },

    { id: 'a130', contactId: 'lucia-ferraro', type: 'note', author: 'priya', at: '2026-11-12T18:00', body: 'Private dining room signed, $31K. She offered to introduce us to Saltgrass Oyster Co.' },
    { id: 'a131', contactId: 'lucia-ferraro', type: 'email', author: 'priya', at: '2026-08-12T11:30', body: 'Introduced us to Dana at Harbor Room.' },

    { id: 'a140', contactId: 'jasper-moore', type: 'call', author: 'theo', at: '2026-11-06T10:00', body: 'First call. Four hotels on one brand standard, and they want a single supplier for every public space. Big, slow and early.' },

    { id: 'a150', contactId: 'nadia-haddad', type: 'call', author: 'maya', at: '2026-11-13T15:30', body: 'Down to price. A competitor is about 8% lower but cannot hit their February opening. Final call on Wednesday.' },
    { id: 'a151', contactId: 'nadia-haddad', type: 'email', author: 'maya', at: '2026-11-09T10:00', body: 'Sent the final quote for the café counter and 12 stools.' },

    { id: 'a160', contactId: 'ben-carver', type: 'email', author: 'jonah', at: '2026-11-02T09:00', body: 'Lost. They went with a cheaper import, but will revisit for the second floor next year.' },

    { id: 'a170', contactId: 'kenji-watanabe', type: 'meeting', author: 'priya', at: '2026-11-09T12:30', body: 'Showroom visit. Their counter is 40 inches, so our standard stool is too short. Needs a 30-inch seat height.' },
    { id: 'a171', contactId: 'kenji-watanabe', type: 'email', author: 'priya', at: '2026-11-04T16:00', body: 'Sent proposal: 16 stools and 6 two-tops.' },

    { id: 'a180', contactId: 'erin-mcallister', type: 'call', author: 'maya', at: '2026-11-05T14:00', body: 'Still collecting bids. The access road closes once snow sets in, so she wants a site visit before then.' },
    { id: 'a181', contactId: 'erin-mcallister', type: 'email', author: 'maya', at: '2026-10-15T10:00', body: 'Submitted our RFP response for the lodge dining hall.' },

    { id: 'a190', contactId: 'margaret-doyle', type: 'note', author: 'jonah', at: '2026-10-09T11:00', body: 'Third order from the Old Mill: 40 dining chairs to match the 2024 set.' },
    { id: 'a200', contactId: 'gianni-russo', type: 'call', author: 'maya', at: '2026-10-28T17:00', body: 'The second location fell through when the landlord pulled out. Keep warm for 2027.' },

    { id: 'a210', contactId: 'helen-strand', type: 'meeting', author: 'theo', at: '2026-11-02T13:45', body: "Chair trial at the Westbrook campus. Residents liked the arms and the seat height. The residents' council meets on the 12th." },
    { id: 'a211', contactId: 'helen-strand', type: 'email', author: 'theo', at: '2026-10-20T10:30', body: 'Proposal sent for both campuses.' },

    { id: 'a220', contactId: 'callum-rhys', type: 'note', author: 'priya', at: '2026-11-09T19:00', body: 'Bar stools signed. He referred Hannah at Copperline earlier this fall.' },
    { id: 'a230', contactId: 'dorothy-baines', type: 'note', author: 'theo', at: '2026-11-06T10:00', body: 'Restaurant one fit-out signed. Two more locations planned for 2027.' },
    { id: 'a240', contactId: 'victor-osei', type: 'note', author: 'maya', at: '2026-10-15T15:00', body: 'Clubhouse dining room signed after the member committee vote.' }
  ]
};

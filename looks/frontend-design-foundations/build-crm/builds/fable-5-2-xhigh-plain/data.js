/*
 * Made-up sample data for the Marlow Cargo sales CRM.
 *
 * Marlow Cargo is a fictional maker of electric cargo bikes ("Haulers") and
 * trikes, sold as fleets to businesses. Every person, company, phone number
 * and email address here is invented.
 *
 * Dates are stored as day offsets from today (negative = past), so the demo
 * reads as current whenever it is opened.
 */
window.CRM_DATA = {
  workspace: { name: 'Marlow Cargo', team: 'Sales team' },

  me: 'priya',

  team: [
    { id: 'priya', name: 'Priya Nair', role: 'Account executive', color: 1, target: 70000 },
    { id: 'tomas', name: 'Tomás Rivera', role: 'Account executive', color: 2, target: 60000 },
    { id: 'dana', name: 'Dana Whitfield', role: 'Head of sales', color: 3, target: 50000 }
  ],

  companies: [
    { id: 'portside', name: 'Portside Couriers', industry: 'Courier and last-mile delivery', city: 'Seattle, WA' },
    { id: 'greenline', name: 'Greenline Grocers Co-op', industry: 'Grocery, 9 stores', city: 'Portland, OR' },
    { id: 'sundown', name: 'Sundown Supper Kits', industry: 'Meal-kit delivery', city: 'Seattle, WA' },
    { id: 'rainier', name: 'Rainier Linen Service', industry: 'Commercial laundry', city: 'Tacoma, WA' },
    { id: 'montoya', name: 'Montoya Coffee Roasters', industry: 'Coffee roaster', city: 'Portland, OR' },
    { id: 'threeferries', name: 'Three Ferries Brewing', industry: 'Brewery', city: 'Bremerton, WA' },
    { id: 'farmersmkt', name: 'Sound Farmers Market Alliance', industry: 'Non-profit', city: 'Seattle, WA' },
    { id: 'marchand', name: 'Marchand & Daughters Bakery', industry: 'Bakery, 3 shops', city: 'Portland, OR' },
    { id: 'stempetal', name: 'Stem & Petal', industry: 'Florist, 4 shops', city: 'Seattle, WA' },
    { id: 'postpoint', name: 'PostPoint Shipping', industry: 'Shipping franchise', city: 'Spokane, WA' },
    { id: 'tanabe', name: 'Tanabe Furniture Studio', industry: 'Furniture maker', city: 'Portland, OR' },
    { id: 'papadakis', name: 'Papadakis Produce', industry: 'Produce wholesale', city: 'Seattle, WA' },
    { id: 'brandt', name: 'Brandt’s Window Cleaning', industry: 'Trade services', city: 'Bellingham, WA' },
    { id: 'lanternquay', name: 'Lantern Quay Hotels', industry: 'Hospitality, 3 properties', city: 'Vancouver, BC' },
    { id: 'whitlock', name: 'Whitlock University', industry: 'Higher education', city: 'Eugene, OR' },
    { id: 'alderbay-parks', name: 'City of Alder Bay Parks', industry: 'Municipal government', city: 'Alder Bay, WA' },
    { id: 'stbrendan', name: 'St. Brendan Medical Campus', industry: 'Healthcare', city: 'Tacoma, WA' },
    { id: 'kittredge', name: 'Kittredge Pharmacy Group', industry: 'Pharmacy, 31 stores', city: 'Seattle, WA' },
    { id: 'cascadelib', name: 'Cascade Regional Libraries', industry: 'Public library system', city: 'Olympia, WA' },
    { id: 'alderbay-schools', name: 'Alder Bay School District', industry: 'K–12 education', city: 'Alder Bay, WA' }
  ],

  /* status: lead | prospect | customer | dormant */
  contacts: [
    { id: 'maren', name: 'Maren Lindqvist', title: 'Operations Director', company: 'portside', email: 'maren.lindqvist@portsidecouriers.example', phone: '(206) 555-0142', owner: 'priya', status: 'customer', role: 'Decision maker', source: 'Trade show', added: -612 },
    { id: 'callum', name: 'Callum Reyes', title: 'Fleet Manager', company: 'portside', email: 'callum.reyes@portsidecouriers.example', phone: '(206) 555-0177', owner: 'priya', status: 'customer', role: 'Technical evaluator', source: 'Introduced by Maren Lindqvist', added: -598 },
    { id: 'bruno', name: 'Bruno Castellanos', title: 'Chief Operating Officer', company: 'greenline', email: 'bruno@greenlinegrocers.example', phone: '(503) 555-0119', owner: 'priya', status: 'prospect', role: 'Champion', source: 'Outbound', added: -34 },
    { id: 'sunita', name: 'Sunita Rao', title: 'Chief Financial Officer', company: 'greenline', email: 'sunita.rao@greenlinegrocers.example', phone: '(503) 555-0121', owner: 'priya', status: 'prospect', role: 'Budget holder', source: 'Introduced by Bruno Castellanos', added: -5 },
    { id: 'kwame', name: 'Kwame Mensah', title: 'Co-founder', company: 'sundown', email: 'kwame@sundownsupper.example', phone: '(206) 555-0163', owner: 'priya', status: 'prospect', role: 'Decision maker', source: 'Referral', added: -41 },
    { id: 'gideon', name: 'Gideon Oyelaran', title: 'Fleet Supervisor', company: 'rainier', email: 'g.oyelaran@rainierlinen.example', phone: '(253) 555-0108', owner: 'priya', status: 'prospect', role: 'Champion', source: 'Outbound', added: -38 },
    { id: 'beatriz', name: 'Beatriz Montoya', title: 'Owner', company: 'montoya', email: 'beatriz@montoyacoffee.example', phone: '(503) 555-0185', owner: 'priya', status: 'customer', role: 'Decision maker', source: 'Website', added: -47 },
    { id: 'ansel', name: 'Ansel Whitaker', title: 'Co-owner and Head Brewer', company: 'threeferries', email: 'ansel@threeferries.example', phone: '(360) 555-0134', owner: 'priya', status: 'lead', role: 'Decision maker', source: 'Website', added: -6 },
    { id: 'harriet', name: 'Harriet Vance', title: 'Events Lead', company: 'farmersmkt', email: 'harriet.vance@soundmarkets.example', phone: '(206) 555-0191', owner: 'priya', status: 'lead', role: 'Connector', source: 'Meetup', added: -30 },

    { id: 'odette', name: 'Odette Marchand', title: 'Owner', company: 'marchand', email: 'odette@marchandbakery.example', phone: '(503) 555-0156', owner: 'tomas', status: 'prospect', role: 'Decision maker', source: 'Showroom visit', added: -22 },
    { id: 'leila', name: 'Leila Haddad', title: 'Founder', company: 'stempetal', email: 'leila@stemandpetal.example', phone: '(206) 555-0112', owner: 'tomas', status: 'customer', role: 'Decision maker', source: 'Referral', added: -96 },
    { id: 'mateo', name: 'Mateo Fuentes', title: 'Franchise Owner', company: 'postpoint', email: 'mateo.fuentes@postpoint.example', phone: '(509) 555-0147', owner: 'tomas', status: 'prospect', role: 'Decision maker', source: 'Outbound', added: -19 },
    { id: 'yuki', name: 'Yuki Tanabe', title: 'Workshop Manager', company: 'tanabe', email: 'yuki@tanabestudio.example', phone: '(503) 555-0170', owner: 'tomas', status: 'customer', role: 'Decision maker', source: 'Website', added: -52 },
    { id: 'niko', name: 'Niko Papadakis', title: 'Owner', company: 'papadakis', email: 'niko@papadakisproduce.example', phone: '(206) 555-0128', owner: 'tomas', status: 'prospect', role: 'Decision maker', source: 'Referral', added: -27 },
    { id: 'elias', name: 'Elias Brandt', title: 'Owner', company: 'brandt', email: 'elias@brandtwindows.example', phone: '(360) 555-0103', owner: 'tomas', status: 'dormant', role: 'Decision maker', source: 'Website', added: -33 },
    { id: 'ingrid', name: 'Ingrid Solberg', title: 'General Manager', company: 'lanternquay', email: 'ingrid.solberg@lanternquay.example', phone: '(604) 555-0166', owner: 'tomas', status: 'lead', role: 'Decision maker', source: 'Website', added: -24 },

    { id: 'samuel', name: 'Samuel Adeyemi', title: 'Director of Campus Sustainability', company: 'whitlock', email: 's.adeyemi@whitlock.example', phone: '(541) 555-0139', owner: 'dana', status: 'prospect', role: 'Champion', source: 'Conference', added: -20 },
    { id: 'camille', name: 'Camille Okonkwo', title: 'Director of Dining', company: 'whitlock', email: 'c.okonkwo@whitlock.example', phone: '(541) 555-0152', owner: 'dana', status: 'lead', role: 'Decision maker', source: 'Introduced by Samuel Adeyemi', added: -7 },
    { id: 'hyejin', name: 'Hye-jin Park', title: 'Procurement Lead', company: 'alderbay-parks', email: 'hpark@alderbay.example', phone: '(360) 555-0181', owner: 'dana', status: 'prospect', role: 'Procurement', source: 'Public tender', added: -44 },
    { id: 'rosalind', name: 'Rosalind Achterberg', title: 'Facilities Manager', company: 'stbrendan', email: 'r.achterberg@stbrendan.example', phone: '(253) 555-0114', owner: 'dana', status: 'prospect', role: 'Decision maker', source: 'Outbound', added: -58 },
    { id: 'darius', name: 'Darius Kamali', title: 'VP Logistics', company: 'kittredge', email: 'darius.kamali@kittredgerx.example', phone: '(206) 555-0159', owner: 'dana', status: 'prospect', role: 'Decision maker', source: 'Conference', added: -18 },
    { id: 'thandiwe', name: 'Thandiwe Mokoena', title: 'Operations Manager', company: 'kittredge', email: 'thandiwe.mokoena@kittredgerx.example', phone: '(206) 555-0160', owner: 'dana', status: 'prospect', role: 'Technical evaluator', source: 'Introduced by Darius Kamali', added: -5 },
    { id: 'fiona', name: 'Fiona Gallagher', title: 'Sustainability Program Manager', company: 'cascadelib', email: 'fgallagher@cascadelibraries.example', phone: '(360) 555-0125', owner: 'dana', status: 'lead', role: 'Champion', source: 'Website', added: -11 },
    { id: 'walter', name: 'Walter Pruitt', title: 'Purchasing Agent', company: 'alderbay-schools', email: 'wpruitt@alderbayschools.example', phone: '(360) 555-0198', owner: 'dana', status: 'dormant', role: 'Procurement', source: 'Public tender', added: -62 }
  ],

  /*
   * stage: lead | qualified | proposal | negotiation | won | lost
   * close: expected close date. closed: the day it was actually won or lost.
   */
  deals: [
    { id: 'd1', name: 'Keg delivery trikes ×2', contact: 'ansel', owner: 'priya', value: 13800, stage: 'lead', close: 52, created: -6 },
    { id: 'd2', name: 'Luggage and shuttle trikes ×6', contact: 'ingrid', owner: 'tomas', value: 39000, stage: 'lead', close: 70, created: -22 },
    { id: 'd3', name: 'Book bikes for five branches', contact: 'fiona', owner: 'dana', value: 31500, stage: 'lead', close: 85, created: -9 },
    { id: 'd4', name: 'Dining commissary runs — 4 trikes', contact: 'camille', owner: 'dana', value: 21200, stage: 'lead', close: 60, created: -7 },

    { id: 'd5', name: 'Campus mail pilot — 12 trikes', contact: 'samuel', owner: 'dana', value: 58800, stage: 'qualified', close: 41, created: -16 },
    { id: 'd6', name: 'Home delivery fleet — 30 Haulers', contact: 'bruno', owner: 'priya', value: 141000, stage: 'qualified', close: 48, created: -15 },
    { id: 'd7', name: 'Last-mile pilot — 4 Haulers', contact: 'mateo', owner: 'tomas', value: 18800, stage: 'qualified', close: 33, created: -11 },
    { id: 'd8', name: 'Prescription delivery — 60 Haulers', contact: 'darius', owner: 'dana', value: 276000, stage: 'qualified', close: 75, created: -18 },

    { id: 'd9', name: '3 Haulers with bread boxes', contact: 'odette', owner: 'tomas', value: 14400, stage: 'proposal', close: 12, created: -13 },
    { id: 'd10', name: 'Grounds crew fleet — 18 trikes', contact: 'hyejin', owner: 'dana', value: 97200, stage: 'proposal', close: 26, created: -24 },
    { id: 'd11', name: '22-Hauler lease', contact: 'kwame', owner: 'priya', value: 88000, stage: 'proposal', close: 19, created: -17 },
    { id: 'd12', name: 'Downtown routes pilot — 10 Haulers', contact: 'gideon', owner: 'priya', value: 47000, stage: 'proposal', close: -3, created: -20 },
    { id: 'd13', name: 'Annual service plan', contact: 'leila', owner: 'tomas', value: 3600, stage: 'proposal', close: 9, created: -3 },

    { id: 'd14', name: 'Fleet expansion — 40 Haulers', contact: 'maren', owner: 'priya', value: 186000, stage: 'negotiation', close: 17, created: -23 },
    { id: 'd15', name: 'Campus logistics — 8 trikes', contact: 'rosalind', owner: 'dana', value: 46400, stage: 'negotiation', close: 8, created: -21 },
    { id: 'd16', name: 'Market delivery — 6 Haulers', contact: 'niko', owner: 'tomas', value: 27600, stage: 'negotiation', close: 5, created: -12 },

    { id: 'd17', name: '5 Haulers with flower crates', contact: 'leila', owner: 'tomas', value: 23500, stage: 'won', close: -34, closed: -34, created: -60 },
    { id: 'd18', name: 'Custom flatbed trike', contact: 'yuki', owner: 'tomas', value: 9600, stage: 'won', close: -12, closed: -12, created: -30 },
    { id: 'd19', name: '2 Haulers for wholesale runs', contact: 'beatriz', owner: 'priya', value: 9800, stage: 'won', close: -21, closed: -21, created: -40 },
    { id: 'd20', name: 'Service plan renewal — 12 bikes', contact: 'maren', owner: 'priya', value: 22400, stage: 'won', close: -40, closed: -40, created: -75 },
    { id: 'd0', name: 'Pilot fleet — 12 Haulers', contact: 'maren', owner: 'priya', value: 57600, stage: 'won', close: -590, closed: -590, created: -612 },

    { id: 'd21', name: '2 Haulers with tool boxes', contact: 'elias', owner: 'tomas', value: 8900, stage: 'lost', close: -18, closed: -18, created: -30, reason: 'Chose a second van' },
    { id: 'd22', name: 'Lunch delivery trikes ×7', contact: 'walter', owner: 'dana', value: 34300, stage: 'lost', close: -27, closed: -27, created: -45, reason: 'Budget deferred a year' }
  ],

  /* Next steps. `deal` links a step to a deal so it shows on the pipeline card. */
  tasks: [
    { contact: 'maren', deal: 'd14', text: 'Send revised lease terms with the 36-month option', due: 1 },
    { contact: 'maren', deal: 'd14', text: 'Book a depot walk-through for the new charging bay', due: 6 },
    { contact: 'maren', deal: 'd14', text: 'Send proposal v3 with volume pricing', due: -5, done: true },
    { contact: 'callum', text: 'Confirm the delivery window for charging racks', due: 4 },
    { contact: 'bruno', deal: 'd6', text: 'Share the cost-per-delivery model with Sunita', due: 2 },
    { contact: 'kwame', deal: 'd11', text: 'Follow up on the lease proposal', due: -1 },
    { contact: 'ansel', deal: 'd1', text: 'Intro call: confirm keg weights and routes', due: 3 },
    { contact: 'beatriz', text: 'Thirty-day check-in after delivery', due: 8 },
    { contact: 'harriet', text: 'Pitch a vendor demo day', due: 14 },

    { contact: 'odette', deal: 'd9', text: 'Drop off a demo Hauler for the weekend trial', due: 2 },
    { contact: 'leila', deal: 'd13', text: 'Send the service plan side-by-side', due: 4 },
    { contact: 'mateo', deal: 'd7', text: 'Schedule a test ride at the downtown store', due: 7 },
    { contact: 'yuki', text: 'Ask for a testimonial and photos of the flatbed', due: 3 },
    { contact: 'niko', deal: 'd16', text: 'Confirm the delivery date before market season', due: 0 },

    { contact: 'samuel', deal: 'd5', text: 'Draft pilot success metrics for the grant', due: 5 },
    { contact: 'camille', deal: 'd4', text: 'Send the commissary route questionnaire', due: 6 },
    { contact: 'hyejin', deal: 'd10', text: 'Join the council budget hearing remotely', due: 9 },
    { contact: 'rosalind', deal: 'd15', text: 'Chase legal redlines from their counsel', due: -2 },
    { contact: 'thandiwe', deal: 'd8', text: 'Return the security and insurance questionnaire', due: 3 },
    { contact: 'fiona', deal: 'd3', text: 'Send a quote in the grant’s format', due: 10 },
    { contact: 'walter', text: 'Re-quote when the new fiscal year opens', due: 120 }
  ],

  /*
   * type: note | call | email | meeting | stage
   * `inbound: true` marks an email the contact sent to us.
   */
  activities: [
    /* Maren Lindqvist, Portside Couriers */
    { c: 'maren', type: 'note', by: 'priya', day: -1, time: '16:10', text: 'Maren confirmed the board approved the capital line. The one open point is lease length: they want 36 months, not 48. Their finance team needs revised numbers before anyone signs.' },
    { c: 'maren', type: 'call', by: 'priya', day: -2, time: '10:30', text: 'Thirty minutes on the delivery schedule: 20 bikes in the first wave, 20 two months later. She asked whether we can pre-fit insulated boxes for the pharmacy routes. We can; it adds four days to lead time.' },
    { c: 'maren', type: 'email', by: 'priya', day: -5, time: '09:12', text: 'Sent proposal v3: volume pricing at $4,650 per unit and the two-wave delivery plan.' },
    { c: 'maren', type: 'email', by: 'priya', inbound: true, day: -6, time: '17:45', text: '“Can you rework the quote for 40 units instead of 32? We’ve picked up two more pharmacy routes and need the capacity sooner than planned.”' },
    { c: 'maren', type: 'stage', by: 'priya', day: -9, time: '16:40', text: 'Fleet expansion — 40 Haulers moved to Negotiation' },
    { c: 'maren', type: 'meeting', by: 'priya', day: -9, time: '14:00', text: 'On site at the Georgetown depot with Maren and Callum. Riders rate the current twelve highly, and uptime has held at 97%. The charging bay needs a second circuit before the fleet grows.' },
    { c: 'maren', type: 'call', by: 'priya', day: -23, time: '11:00', text: 'Discovery for the expansion. The twelve Haulers are at capacity downtown, and each van still loses about 40 minutes a day to parking. They want a signed order before the new routes start.' },
    { c: 'maren', type: 'stage', by: 'priya', day: -40, time: '15:05', text: 'Service plan renewal — 12 bikes marked Won' },
    { c: 'maren', type: 'email', by: 'priya', day: -44, time: '08:50', text: 'Sent the renewal paperwork for the service plan: twelve bikes, twelve months, same rate as last year.' },
    { c: 'maren', type: 'call', by: 'priya', day: -75, time: '13:30', text: 'Quarterly check-in. Two battery swaps under warranty, otherwise no issues. She mentioned they are bidding on new routes and may need more bikes.' },
    { c: 'maren', type: 'stage', by: 'dana', day: -590, time: '11:20', text: 'Pilot fleet — 12 Haulers marked Won' },
    { c: 'maren', type: 'note', by: 'dana', day: -590, time: '10:00', text: 'Pilot fleet signed. Maren ran the evaluation herself and rode every route before she agreed.' },

    /* Callum Reyes, Portside Couriers */
    { c: 'callum', type: 'email', by: 'priya', day: -3, time: '15:45', text: 'Sent the charging rack spec sheet and a floor-plan template for the second bay.' },
    { c: 'callum', type: 'call', by: 'priya', day: -3, time: '15:20', text: 'Callum has the electrician’s quote for a second 60-amp circuit. He wants our rack dimensions before he approves it.' },
    { c: 'callum', type: 'meeting', by: 'priya', day: -9, time: '14:00', text: 'Depot visit with Maren. Callum shared his maintenance log: 1.4 service hours per bike per month, mostly brake pads.' },

    /* Bruno Castellanos and Sunita Rao, Greenline Grocers */
    { c: 'bruno', type: 'stage', by: 'priya', day: -4, time: '13:50', text: 'Home delivery fleet — 30 Haulers moved to Qualified' },
    { c: 'bruno', type: 'meeting', by: 'priya', day: -4, time: '13:00', text: 'Video call with Bruno and Sunita. Bruno wants to start with the Hawthorne and Sellwood stores. Sunita needs a cost-per-delivery model against their current van contract before it goes to the board.' },
    { c: 'bruno', type: 'email', by: 'priya', day: -7, time: '09:40', text: 'Sent the Portside Couriers case study and a draft rollout for two pilot stores.' },
    { c: 'bruno', type: 'call', by: 'priya', day: -15, time: '11:20', text: 'Intro call. Nine stores, home delivery from four. Their vans are contracted through a third party and that contract is up for renewal soon. That is our window.' },
    { c: 'sunita', type: 'email', by: 'priya', inbound: true, day: -3, time: '16:30', text: '“Before this goes to our board I need a five-year total cost comparison, including insurance and rider wages.”' },
    { c: 'sunita', type: 'meeting', by: 'priya', day: -4, time: '13:00', text: 'Joined the call with Bruno. Sharp on the numbers and skeptical of our resale values. She decides whether this reaches the board.' },

    /* Kwame Mensah, Sundown Supper Kits */
    { c: 'kwame', type: 'email', by: 'priya', day: -8, time: '10:05', text: 'Sent the lease proposal: 22 Haulers over 36 months, maintenance included.' },
    { c: 'kwame', type: 'call', by: 'priya', day: -10, time: '15:00', text: 'Kwame wants the scooters gone before the insurance renewal. Theft is the real cost: four scooters stolen in three months.' },
    { c: 'kwame', type: 'meeting', by: 'priya', day: -17, time: '12:00', text: 'Test-ride day at the Capitol Hill kitchen. Six riders tried the Hauler. Feedback was strongly positive, with one concern about range on hills with a full load.' },

    /* Gideon Oyelaran, Rainier Linen Service */
    { c: 'gideon', type: 'email', by: 'priya', day: -16, time: '09:30', text: 'Sent the pilot proposal: ten Haulers on the downtown hotel routes.' },
    { c: 'gideon', type: 'call', by: 'priya', day: -20, time: '14:15', text: 'Gideon likes the idea. His general manager doubts the bikes can carry wet linen. Promised payload figures (180 kg rated).' },

    /* Beatriz Montoya, Montoya Coffee Roasters */
    { c: 'beatriz', type: 'note', by: 'priya', day: -14, time: '11:00', text: 'Delivered both Haulers. Beatriz did the first wholesale run herself and sent a photo from the last stop.' },
    { c: 'beatriz', type: 'stage', by: 'priya', day: -21, time: '10:20', text: '2 Haulers for wholesale runs marked Won' },
    { c: 'beatriz', type: 'call', by: 'priya', day: -26, time: '09:00', text: 'Agreed on two Haulers with front racks. She is paying outright, no lease.' },

    /* Ansel Whitaker, Three Ferries Brewing */
    { c: 'ansel', type: 'email', by: 'priya', day: -5, time: '09:05', text: 'Replied with trike payload specs (250 kg) and offered an intro call.' },
    { c: 'ansel', type: 'email', by: 'priya', inbound: true, day: -6, time: '18:22', text: '“Do your trikes handle full kegs? We deliver to about twenty taprooms, all within three miles of the brewery.”' },

    /* Harriet Vance, Sound Farmers Market Alliance */
    { c: 'harriet', type: 'email', by: 'priya', day: -29, time: '08:45', text: 'Sent a thank-you note and the one-page overview for vendors.' },
    { c: 'harriet', type: 'meeting', by: 'priya', day: -30, time: '18:30', text: 'Met at the Urban Freight meetup. The Alliance does not buy vehicles, but its sixty-plus vendors do. She is open to hosting a vendor demo day.' },

    /* Odette Marchand, Marchand & Daughters Bakery */
    { c: 'odette', type: 'call', by: 'tomas', day: -2, time: '08:40', text: 'Odette wants to see the bread boxes loaded before she commits. Fourteen crates per bike is her line. Arranged a weekend trial.' },
    { c: 'odette', type: 'email', by: 'tomas', day: -6, time: '10:15', text: 'Sent the proposal: three Haulers with insulated bread boxes at $4,800 each.' },
    { c: 'odette', type: 'meeting', by: 'tomas', day: -13, time: '05:10', text: 'Rode along on the 5 a.m. wholesale route from the Division Street shop. Two stops have no parking at all; the van double-parks every day.' },

    /* Leila Haddad, Stem & Petal */
    { c: 'leila', type: 'email', by: 'tomas', inbound: true, day: -3, time: '12:10', text: '“What does the service plan cover that pay-as-you-go doesn’t? I’d like to decide before our busy season.”' },
    { c: 'leila', type: 'note', by: 'tomas', day: -20, time: '15:30', text: 'Thirty-day check-in: all five bikes are in daily use. She wants a spare battery for the Ballard shop.' },
    { c: 'leila', type: 'stage', by: 'tomas', day: -34, time: '11:45', text: '5 Haulers with flower crates marked Won' },
    { c: 'leila', type: 'meeting', by: 'tomas', day: -45, time: '10:00', text: 'Demo at the Ballard shop. Leila loaded a full wedding order into one Hauler, which settled it.' },

    /* Mateo Fuentes, PostPoint Shipping */
    { c: 'mateo', type: 'call', by: 'tomas', day: -6, time: '16:00', text: 'Mateo runs three stores and wants to pilot at the downtown one first. He needs franchise sign-off to put our bikes in PostPoint colors.' },
    { c: 'mateo', type: 'email', by: 'tomas', day: -11, time: '09:30', text: 'Sent the pilot outline and a branding mock-up.' },

    /* Yuki Tanabe, Tanabe Furniture Studio */
    { c: 'yuki', type: 'note', by: 'tomas', day: -5, time: '14:20', text: 'Flatbed trike delivered. Yuki moved a 2.1 m dining table across town on day one.' },
    { c: 'yuki', type: 'stage', by: 'tomas', day: -12, time: '09:15', text: 'Custom flatbed trike marked Won' },
    { c: 'yuki', type: 'call', by: 'tomas', day: -19, time: '11:30', text: 'Finalized the flatbed with our workshop: 2.2 m bed and tie-down rails on both sides.' },

    /* Niko Papadakis, Papadakis Produce */
    { c: 'niko', type: 'call', by: 'tomas', day: -1, time: '11:15', text: 'Niko agreed on price. The open item is delivery: he needs all six before market season opens.' },
    { c: 'niko', type: 'email', by: 'tomas', day: -4, time: '08:20', text: 'Sent the final quote with the six-unit discount.' },
    { c: 'niko', type: 'meeting', by: 'tomas', day: -12, time: '07:00', text: 'Walked the market loading zone with Niko. Hand carts take three trips per stall; one Hauler does it in one.' },

    /* Elias Brandt, Brandt’s Window Cleaning */
    { c: 'elias', type: 'stage', by: 'tomas', day: -18, time: '13:55', text: '2 Haulers with tool boxes marked Lost' },
    { c: 'elias', type: 'call', by: 'tomas', day: -18, time: '13:40', text: 'Elias went with a second van. Ladders were the deal-breaker. He would look again if we offered a ladder rack.' },
    { c: 'elias', type: 'email', by: 'tomas', day: -25, time: '10:00', text: 'Sent a quote for two Haulers with lockable tool boxes.' },

    /* Ingrid Solberg, Lantern Quay Hotels */
    { c: 'ingrid', type: 'email', by: 'tomas', day: -19, time: '11:10', text: 'Sent the overview deck for luggage and guest-shuttle trikes.' },
    { c: 'ingrid', type: 'call', by: 'tomas', day: -22, time: '09:30', text: 'Ingrid saw our trikes at a hotel in Copenhagen. She runs three waterfront properties with constant short hops between them. No budget set yet.' },

    /* Samuel Adeyemi and Camille Okonkwo, Whitlock University */
    { c: 'samuel', type: 'meeting', by: 'dana', day: -3, time: '10:00', text: 'Pilot scoping with Samuel and the mail services lead. Twelve trikes would replace four vans on the inner-campus loops. He needs success metrics agreed up front for the climate-fund grant.' },
    { c: 'samuel', type: 'email', by: 'dana', day: -8, time: '14:30', text: 'Sent the emissions comparison for the current van loops.' },
    { c: 'samuel', type: 'call', by: 'dana', day: -16, time: '11:00', text: 'Intro call. The university’s climate fund can pay for pilots under $75,000 without a full tender.' },
    { c: 'camille', type: 'call', by: 'dana', day: -5, time: '15:10', text: 'Short call. Interested, but she wants to watch the mail pilot first. Her concern is whether the hot boxes hold temperature.' },
    { c: 'camille', type: 'email', by: 'dana', day: -7, time: '09:00', text: 'Introduced by Samuel. Camille’s team makes eleven commissary runs a day between kitchens and dining halls.' },

    /* Hye-jin Park, City of Alder Bay Parks */
    { c: 'hyejin', type: 'email', by: 'dana', inbound: true, day: -2, time: '10:40', text: '“Your proposal is on the agenda for the council budget hearing. Public comment is open if you’d like to attend.”' },
    { c: 'hyejin', type: 'email', by: 'dana', day: -12, time: '16:00', text: 'Submitted the formal proposal through the city portal: 18 trikes with tool racks and five years of service.' },
    { c: 'hyejin', type: 'meeting', by: 'dana', day: -24, time: '08:30', text: 'Demo at the maintenance yard with the grounds crew. The crew lead asked for a trailer hitch option.' },

    /* Rosalind Achterberg, St. Brendan Medical Campus */
    { c: 'rosalind', type: 'email', by: 'dana', day: -6, time: '09:20', text: 'Sent the contract draft to their counsel.' },
    { c: 'rosalind', type: 'call', by: 'dana', day: -10, time: '13:00', text: 'Rosalind has budget approval. Legal wants the indemnity language changed for pedestrian zones on campus.' },
    { c: 'rosalind', type: 'meeting', by: 'dana', day: -21, time: '10:30', text: 'Walked the tunnel and courtyard routes. Eight trikes would cover lab samples, linens and meal carts.' },

    /* Darius Kamali and Thandiwe Mokoena, Kittredge Pharmacy Group */
    { c: 'darius', type: 'meeting', by: 'dana', day: -5, time: '14:00', text: 'Executive presentation. Darius wants same-day prescription delivery brought in-house across 31 stores: 60 Haulers in three waves. Insurance and the handling of patient addresses are the gating questions.' },
    { c: 'darius', type: 'call', by: 'dana', day: -13, time: '10:00', text: 'Discovery. They currently pay gig couriers about $7.80 per drop.' },
    { c: 'darius', type: 'note', by: 'dana', day: -18, time: '17:30', text: 'Met Darius at the Northwest Logistics Forum. He asked for a fleet-scale quote.' },
    { c: 'thandiwe', type: 'email', by: 'dana', inbound: true, day: -4, time: '11:25', text: '“Attaching our vendor security and insurance questionnaire. Forty-two questions, I’m afraid.”' },

    /* Fiona Gallagher, Cascade Regional Libraries */
    { c: 'fiona', type: 'call', by: 'dana', day: -9, time: '10:30', text: 'Fiona is applying for a state mobility grant to put book bikes at five branches. She needs our quote in the grant’s format.' },
    { c: 'fiona', type: 'email', by: 'dana', inbound: true, day: -11, time: '13:15', text: '“We’d like to take the library to people who can’t get to a branch. Do you work with public agencies?”' },

    /* Walter Pruitt, Alder Bay School District */
    { c: 'walter', type: 'stage', by: 'dana', day: -27, time: '15:10', text: 'Lunch delivery trikes ×7 marked Lost' },
    { c: 'walter', type: 'call', by: 'dana', day: -27, time: '15:00', text: 'The board deferred the lunch-delivery program to the next fiscal year. Walter asked us to re-quote then.' },
    { c: 'walter', type: 'email', by: 'dana', day: -35, time: '11:00', text: 'Sent a quote for seven trikes with hot boxes.' }
  ]
};

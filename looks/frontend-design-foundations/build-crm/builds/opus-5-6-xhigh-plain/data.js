/*
  Sample data for the CRM. Everything here is invented.
  Phone numbers use ranges Ofcom reserves for fiction, and emails use the reserved .example domain.
  Dates are written as day offsets from today, so the data always looks current.
*/
(function () {
  'use strict';

  const TEAM = [
    { id: 'megan', name: 'Megan Pryce' },
    { id: 'orla', name: 'Orla Devlin' },
    { id: 'tunde', name: 'Tunde Bakare' },
    { id: 'karim', name: 'Karim Haddad' }
  ];

  const STAGES = [
    { id: 'enquiry', name: 'Enquiry' },
    { id: 'survey', name: 'Site survey' },
    { id: 'quoted', name: 'Quote sent' },
    { id: 'terms', name: 'Agreeing terms' },
    { id: 'won', name: 'Won', closed: true },
    { id: 'lost', name: 'Lost', closed: true }
  ];

  const SOURCES = ['Website', 'Referral', 'Trade show', 'Repeat customer', 'We called them'];
  const LOST_REASONS = ['Price', 'Chose another supplier', 'No budget', 'Project cancelled', 'Stopped replying'];

  const pad = n => String(n).padStart(2, '0');

  // Turns an offset into a date, nudged off weekends: past dates back to Friday, future ones on to Monday.
  function day(offset) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + offset);
    const weekday = d.getDay();
    if (offset < 0 && weekday === 6) d.setDate(d.getDate() - 1);
    if (offset < 0 && weekday === 0) d.setDate(d.getDate() - 2);
    if (offset > 0 && weekday === 6) d.setDate(d.getDate() + 2);
    if (offset > 0 && weekday === 0) d.setDate(d.getDate() + 1);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  const next = (kind, offset, text) => ({ kind, due: day(offset), text });

  function makeSampleData() {
    const contacts = [
      {
        id: 'c1', name: 'Halima Sesay', role: 'Head of Estates', company: 'Brightwater Academy Trust', city: 'Leeds',
        email: 'h.sesay@brightwater.example', phone: '0113 496 0142', owner: 'megan', source: 'Referral', added: day(-34),
        next: next('meeting', 3, 'Measure the sports hall with the caretaker')
      },
      {
        id: 'c2', name: 'Tom Ashdown', role: 'Owner', company: 'Ashdown & Daughters', city: 'Bristol',
        email: 'tom@ashdowndaughters.example', phone: '0117 496 0818', owner: 'megan', source: 'Website', added: day(-40),
        next: next('call', -2, 'Ask if the landlord has approved the beam fixings')
      },
      {
        id: 'c3', name: 'Ingrid Solheim', role: 'Associate architect', company: 'Marlow Finch Architects', city: 'Edinburgh',
        email: 'ingrid@marlowfinch.example', phone: '0131 496 0277', owner: 'orla', source: 'Trade show', added: day(-61),
        next: next('email', 6, 'Send care sheet and warranty')
      },
      {
        id: 'c4', name: 'Gareth Boyle', role: 'Facilities manager', company: 'Corrib Insurance', city: 'Belfast',
        email: 'gareth.boyle@corrib.example', phone: '028 9649 6310', owner: 'orla', source: 'We called them', added: day(-41),
        next: next('call', -5, 'Check whether the quote has reached procurement')
      },
      {
        id: 'c5', name: 'Nadia Rahimi', role: 'Office manager', company: 'Tallow Street Studios', city: 'Manchester',
        email: 'nadia@tallowstreet.example', phone: '0161 496 0553', owner: 'tunde', source: 'Referral', added: day(-25),
        next: next('email', 0, 'Confirm booth delivery dates')
      },
      {
        id: 'c6', name: 'Callum Reid', role: 'Project manager', company: 'Kestrel Fit-Out', city: 'Glasgow',
        email: 'c.reid@kestrelfitout.example', phone: '0141 496 0906', owner: 'tunde', source: 'Repeat customer', added: day(-120),
        next: next('meeting', 1, 'Settle the payment schedule')
      },
      {
        id: 'c7', name: 'Beatriz Moura', role: 'Operations director', company: 'Lantern Coworking', city: 'London',
        email: 'beatriz@lanterncoworking.example', phone: '020 7946 0384', owner: 'karim', source: 'Website', added: day(-75),
        next: next('task', 0, 'Send the contract with 30-day terms')
      },
      {
        id: 'c8', name: 'Yusuf Demir', role: 'Chef and owner', company: 'Demir Grill House', city: 'Birmingham',
        email: 'yusuf@demirgrill.example', phone: '0121 496 0671', owner: 'karim', source: 'Website', added: day(-13),
        next: next('meeting', 2, 'Survey the dining room before lunch service')
      },
      {
        id: 'c9', name: 'Lynne Cartwright', role: 'School business manager', company: 'St Aidan’s Primary', city: 'Newcastle',
        email: 'office@staidans.example', phone: '0191 498 0124', owner: 'megan', source: 'Referral', added: day(-36),
        next: null
      },
      {
        id: 'c10', name: 'Piotr Zielinski', role: 'Studio engineer', company: 'Low Ceiling Records', city: 'Sheffield',
        email: 'piotr@lowceiling.example', phone: '0114 496 0439', owner: 'tunde', source: 'Trade show', added: day(-11),
        next: next('call', 4, 'Talk through panel depth for the low end')
      },
      {
        id: 'c11', name: 'Eleri Vaughan', role: 'Practice manager', company: 'Taff Dental Care', city: 'Cardiff',
        email: 'eleri@taffdental.example', phone: '029 2018 0265', owner: 'megan', source: 'Website', added: day(-32),
        next: null
      },
      {
        id: 'c12', name: 'Marcus Oyelaran', role: 'Interior designer', company: 'Oyelaran Interiors', city: 'London',
        email: 'marcus@oyelaran.example', phone: '020 7946 0759', owner: 'karim', source: 'Trade show', added: day(-88),
        next: next('call', 9, 'Ask about the hotel lobby job')
      },
      {
        id: 'c13', name: 'Siobhán Keane', role: 'Venue manager', company: 'The Weigh House', city: 'Liverpool',
        email: 'siobhan@weighhouse.example', phone: '0151 496 0188', owner: 'orla', source: 'We called them', added: day(-95),
        next: next('email', 1, 'Send three ceiling options with photos')
      },
      {
        id: 'c14', name: 'Dev Malhotra', role: 'Head of workplace', company: 'Northgate Software', city: 'Reading',
        email: 'dev.malhotra@northgate.example', phone: '0118 496 0532', owner: 'karim', source: 'Referral', added: day(-24),
        next: next('task', -1, 'Write up the survey and noise readings')
      },
      {
        id: 'c15', name: 'Frances Whitlock', role: 'Hall secretary', company: 'St Columb’s Parish Hall', city: 'Nottingham',
        email: 'hall@stcolumbs.example', phone: '0115 496 0347', owner: 'megan', source: 'Website', added: day(-6),
        next: next('call', 5, 'Find out who signs off spending on the hall')
      },
      {
        id: 'c16', name: 'Jonas Lindqvist', role: 'Project architect', company: 'Marlow Finch Architects', city: 'Edinburgh',
        email: 'jonas@marlowfinch.example', phone: '0131 496 0278', owner: 'orla', source: 'Referral', added: day(-37),
        next: next('task', 2, 'Post the wool felt sample box')
      },
      {
        id: 'c17', name: 'Amara Nwosu', role: 'Deputy head', company: 'Brightwater Academy Trust', city: 'Leeds',
        email: 'a.nwosu@brightwater.example', phone: '0113 496 0145', owner: 'megan', source: 'Referral', added: day(-20),
        next: null
      },
      {
        id: 'c18', name: 'Rhys Pemberton', role: 'Site manager', company: 'Kestrel Fit-Out', city: 'Glasgow',
        email: 'r.pemberton@kestrelfitout.example', phone: '07700 900 318', owner: 'tunde', source: 'Repeat customer', added: day(-118),
        next: null
      },
      {
        id: 'c19', name: 'Colette Barrow', role: 'HR lead', company: 'Harbour Lane Solicitors', city: 'Southampton',
        email: 'colette.barrow@harbourlane.example', phone: '07700 900 746', owner: 'karim', source: 'Website', added: day(-3),
        next: next('email', 1, 'Offer two dates for a site survey')
      }
    ];

    const deal = (id, contactId, stage, title, value, owner, extra) =>
      Object.assign({ id, contactId, stage, title, value, owner, close: '', closedOn: '', lostReason: '' }, extra);

    const deals = [
      deal('d1', 'c15', 'enquiry', 'Hall ceiling baffles', 7900, 'megan', { close: day(70) }),
      deal('d2', 'c19', 'enquiry', 'Wall panels for two meeting rooms', 5250, 'karim', { close: day(45) }),
      deal('d3', 'c10', 'enquiry', 'Live room panels', 3400, 'tunde', { close: day(38) }),
      deal('d4', 'c13', 'enquiry', 'Function room ceiling', 14800, 'orla', { close: day(80) }),

      deal('d5', 'c1', 'survey', 'Sports hall baffles, 140 m²', 28600, 'megan', { close: day(60) }),
      deal('d6', 'c14', 'survey', 'Ceiling rafts for the open-plan floor', 46000, 'karim', { close: day(66) }),
      deal('d7', 'c8', 'survey', 'Dining room ceiling panels', 6750, 'karim', { close: day(35) }),

      deal('d8', 'c2', 'quoted', 'Restaurant ceiling and banquette panels', 9480, 'megan', { close: day(18) }),
      deal('d9', 'c4', 'quoted', 'Desk screens for the call centre', 22300, 'orla', { close: day(28) }),
      deal('d10', 'c5', 'quoted', 'Three phone booths', 16500, 'tunde', { close: day(12) }),
      deal('d11', 'c9', 'quoted', 'Music room panels', 4150, 'megan', { close: day(24) }),

      deal('d12', 'c7', 'terms', 'Bermondsey booths and wall panels', 38900, 'karim', { close: day(5) }),
      deal('d13', 'c6', 'terms', 'Council offices, three floors', 61200, 'tunde', { close: day(10) }),

      deal('d14', 'c3', 'won', 'Library atrium rafts', 33750, 'orla', { closedOn: day(-8) }),
      deal('d15', 'c11', 'won', 'Treatment room panels', 5600, 'megan', { closedOn: day(-12) }),
      deal('d16', 'c12', 'won', 'Private dining room panels', 8200, 'karim', { closedOn: day(-26) }),
      deal('d17', 'c7', 'won', 'Hackney phone booths', 11000, 'karim', { closedOn: day(-58) }),

      deal('d18', 'c18', 'lost', 'Site office screens', 3900, 'tunde', { closedOn: day(-48), lostReason: 'Chose another supplier' }),
      deal('d19', 'c13', 'lost', 'Bar area panels', 6100, 'orla', { closedOn: day(-70), lostReason: 'Price' })
    ];

    // contact, days ago, time, type, who, text
    const log = [
      ['c1', -6, '10:20', 'call', 'megan', 'They have stopped using the sports hall for assemblies because of the echo. The budget has to be spent before the financial year ends.'],
      ['c1', -13, '15:05', 'email', 'megan', 'Sent two case studies, both school sports halls, with a rough price per square metre.'],
      ['c1', -20, '11:00', 'meeting', 'megan', 'Walked round the site. The sports hall comes first and the corridors could follow. Ceiling height is 7.5 m, so we will need a tower.'],
      ['c1', -34, '09:45', 'call', 'megan', 'Introduced by the buying group. Halima looks after estates for six schools.'],

      ['c2', -4, '15:40', 'call', 'megan', 'He is happy with the revised quote, but the landlord has to approve fixings into the beams. Tom is speaking to them this week.'],
      ['c2', -9, '12:15', 'email', 'megan', 'Sent the revised quote at £9,480. Moved the banquette panels to recycled felt to bring the price down.'],
      ['c2', -16, '16:10', 'call', 'megan', 'The first quote was about £2,000 over. He asked if we could do the ceiling now and the banquettes later.'],
      ['c2', -24, '10:30', 'email', 'megan', 'Sent the quote with two finishes, charcoal and rust.'],
      ['c2', -31, '09:30', 'meeting', 'megan', 'Measured up before service. 62 covers, a hard floor and exposed brick on three sides. Tom wants to keep the brick visible.'],
      ['c2', -40, '14:00', 'note', 'megan', 'Came in through the website form. His online reviews keep mentioning the noise.'],

      ['c3', -8, '11:25', 'email', 'orla', 'Purchase order received. Installation is booked with the main contractor.'],
      ['c3', -15, '14:50', 'call', 'orla', 'The client signed off the lighter grey. Purchase order to follow.'],
      ['c3', -37, '13:00', 'meeting', 'orla', 'Presented at their office. Jonas sat in and asked about fire ratings for timber ceilings.'],

      ['c4', -19, '16:30', 'email', 'orla', 'Sent the quote for 60 desk screens, delivered and fitted.'],
      ['c4', -27, '10:00', 'meeting', 'orla', 'Walked the call centre floor. 60 desks now, possibly 20 more next year.'],
      ['c4', -41, '11:10', 'call', 'orla', 'Staff are complaining that callers can hear the desks around them.'],

      ['c5', -3, '09:50', 'call', 'tunde', 'Happy with the price. She needs all three booths in before their open day, so the delivery date decides it.'],
      ['c5', -10, '13:35', 'email', 'tunde', 'Sent the quote for three single booths with power and ventilation.'],
      ['c5', -17, '14:00', 'meeting', 'tunde', 'Nadia visited the showroom and made a test call from inside the booth. That settled it for her.'],

      ['c6', -1, '15:15', 'call', 'tunde', 'The council wants to pay in four stages and we can manage three. Meeting booked to settle it.'],
      ['c6', -7, '10:05', 'email', 'tunde', 'Sent draft terms and the method statement.'],
      ['c6', -21, '09:00', 'meeting', 'tunde', 'Priced up all three floors with Rhys. The ceiling grid is ours, the partitions are theirs.'],
      ['c6', -38, '12:40', 'call', 'tunde', 'Kestrel have the main contract and need an acoustics supplier.'],

      ['c7', -3, '11:45', 'call', 'karim', 'Agreed 30-day terms. She can sign as soon as our contract arrives.'],
      ['c7', -8, '16:20', 'email', 'karim', 'Sent the price for both floors, with 5% off for ordering them together.'],
      ['c7', -18, '10:30', 'meeting', 'karim', 'Bermondsey is bigger than Hackney: eight booths and a run of wall panels by the kitchen.'],
      ['c7', -52, '15:00', 'meeting', 'karim', 'Hackney booths installed. No snags.'],
      ['c7', -75, '09:20', 'call', 'karim', 'Wants phone booths for the Hackney site.'],

      ['c8', -5, '15:30', 'call', 'karim', 'The grill is open to the room, so everything near it has to be fire rated. Booked a survey.'],
      ['c8', -12, '10:15', 'email', 'karim', 'Replied to his enquiry with the restaurant price guide.'],

      ['c9', -24, '14:25', 'email', 'megan', 'Sent the quote for the music room, £4,150 fitted.'],
      ['c9', -33, '15:45', 'call', 'megan', 'The whole school shares one music room and percussion lessons are painful in there.'],

      ['c10', -4, '17:05', 'email', 'tunde', 'He sent a plan of the live room: 5.2 by 4.1 m with a 2.3 m ceiling.'],
      ['c10', -11, '12:00', 'call', 'tunde', 'The studio is moving. He wants to reuse some of his own bass traps.'],

      ['c11', -12, '09:35', 'call', 'megan', 'Approved. Fitting has to be on a day the practice is shut.'],
      ['c11', -22, '11:50', 'email', 'megan', 'Sent the quote for four treatment rooms.'],
      ['c11', -30, '13:30', 'meeting', 'megan', 'Tile and glass everywhere. Four treatment rooms to do, and the waiting area later if this goes well.'],

      ['c12', -14, '16:00', 'call', 'karim', 'His client is pleased with the dining room. Marcus has a hotel lobby coming up.'],
      ['c12', -26, '10:40', 'email', 'karim', 'Order confirmed for the private dining room.'],
      ['c12', -45, '14:15', 'meeting', 'karim', 'Went through felt colours. He picked moss and ochre.'],

      ['c13', -3, '14:35', 'call', 'orla', 'Weddings are the problem: nobody at the back can hear the speeches. It is a listed building, so no drilling into the plaster.'],
      ['c13', -70, '11:30', 'call', 'orla', 'Lost the bar job on price. She said to try again when the function room comes up.'],

      ['c14', -4, '09:15', 'meeting', 'karim', 'Survey done. 210 people on one floor, and readings peak at 74 dB by the kitchen.'],
      ['c14', -15, '13:20', 'call', 'karim', 'Headcount is up by a third since they moved in. The work has to happen without closing the floor.'],
      ['c14', -23, '10:50', 'email', 'karim', 'Sent the office guide and three possible survey dates.'],

      ['c15', -6, '12:30', 'email', 'megan', 'Asked about the echo in the parish hall. It is used by a choir and a weekly lunch club.'],

      ['c16', -9, '15:10', 'call', 'orla', 'Working on a school with timber ceilings. Wants felt samples in hand before he specifies anything.'],
      ['c16', -37, '13:05', 'meeting', 'orla', 'Met at the Marlow Finch presentation with Ingrid.'],

      ['c17', -20, '11:05', 'meeting', 'megan', 'Met on the site walk with Halima. She runs the exam timetable, so she decides when we can get in.'],

      ['c18', -21, '09:05', 'meeting', 'tunde', 'Priced up the council offices with him and Callum.'],
      ['c18', -48, '16:45', 'call', 'tunde', 'The site office screens went to a local joiner.'],

      ['c19', -3, '16:15', 'email', 'karim', 'Two glass-walled meeting rooms where video calls are hard to follow. She wants someone to come and look.']
    ];

    const activities = log.map(([contactId, offset, time, type, by, text], i) =>
      ({ id: `a${i + 1}`, contactId, type, by, text, at: `${day(offset)}T${time}` }));

    return { contacts, deals, activities };
  }

  window.CRM = { TEAM, STAGES, SOURCES, LOST_REASONS, makeSampleData };
})();

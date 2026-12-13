/* Daybook seed data. Every person, company, number and note here is made up.
   Dates are offsets from the moment the page loads, so the pipeline always looks current. */
(function () {
  'use strict';

  const now = new Date();

  // A date `dayOffset` days from today (negative is the past), at `hour` o'clock.
  function at(dayOffset, hour) {
    const d = new Date(now);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour === undefined ? 12 : hour, 0, 0, 0);
    return d;
  }

  const USERS = [
    { id: 'u1', name: 'Priya Raman', role: 'Account executive' },
    { id: 'u2', name: 'Marcus Oyelaran', role: 'Account executive' },
    { id: 'u3', name: 'Lena Fischer', role: 'Sales development' },
    { id: 'u4', name: 'Tomás Rivera', role: 'Sales lead' },
  ];

  // `odds` is the chance a deal at that stage closes; it weights the forecast.
  const STAGES = [
    { id: 'lead', name: 'Lead', odds: 0.1 },
    { id: 'qualified', name: 'Qualified', odds: 0.25 },
    { id: 'proposal', name: 'Proposal', odds: 0.5 },
    { id: 'negotiation', name: 'Negotiation', odds: 0.75 },
    { id: 'won', name: 'Won', odds: 1 },
    { id: 'lost', name: 'Lost', odds: 0 },
  ];

  const CONTACTS = [
    { id: 'c1', name: 'Ingrid Halvorsen', title: 'VP Operations', company: 'Halvorsen Freight', email: 'ingrid.halvorsen@halvorsenfreight.example', phone: '(612) 555-0142', location: 'Minneapolis, MN', ownerId: 'u1', addedAt: at(-212), nextStep: { text: 'Send the redlined contract back to their legal team', due: at(1) } },
    { id: 'c2', name: 'Dev Malhotra', title: 'IT Director', company: 'Brightwater Dental Group', email: 'dev.malhotra@brightwaterdental.example', phone: '(512) 555-0177', location: 'Austin, TX', ownerId: 'u1', addedAt: at(-96), nextStep: { text: 'Demo the multi-clinic calendar to the front-desk leads', due: at(4) } },
    { id: 'c3', name: 'Amara Okonkwo', title: 'COO', company: 'Kestrel Robotics', email: 'amara.okonkwo@kestrelrobotics.example', phone: '(412) 555-0119', location: 'Pittsburgh, PA', ownerId: 'u2', addedAt: at(-41), nextStep: { text: 'Share the pilot success criteria', due: at(7) } },
    { id: 'c4', name: 'Theo Lindqvist', title: 'Founder', company: 'Odd Bird Coffee Roasters', email: 'theo@oddbirdcoffee.example', phone: '', location: 'Portland, OR', ownerId: 'u3', addedAt: at(-12), nextStep: { text: 'Check how the two-bike trial is going', due: at(2) } },
    { id: 'c5', name: 'Sofia Marchetti', title: 'Head of Facilities', company: 'Larkspur Hotels', email: 'sofia.marchetti@larkspurhotels.example', phone: '(303) 555-0163', location: 'Denver, CO', ownerId: 'u1', addedAt: at(-58), nextStep: { text: 'Call with the portfolio rate for all nine hotels', due: at(-3) } },
    { id: 'c6', name: 'Jun Takahashi', title: 'Operations Manager', company: 'Tidewater Brewing', email: 'jun.takahashi@tidewaterbrewing.example', phone: '(757) 555-0108', location: 'Norfolk, VA', ownerId: 'u2', addedAt: at(-74), nextStep: { text: 'Schedule the onboarding kickoff', due: at(5) } },
    { id: 'c7', name: 'Rosa Delgado', title: 'Fleet Manager', company: 'Atlas Courier', email: 'rosa.delgado@atlascourier.example', phone: '(602) 555-0191', location: 'Phoenix, AZ', ownerId: 'u1', addedAt: at(-133), nextStep: { text: 'Confirm a go-live date with the Phoenix hub manager', due: at(-1) } },
    { id: 'c8', name: 'Callum Byrne', title: 'Managing Partner', company: 'Juniper & Vale Architects', email: 'callum@juniperandvale.example', phone: '(617) 555-0125', location: 'Boston, MA', ownerId: 'u4', addedAt: at(-27), nextStep: null },
    { id: 'c9', name: 'Nadia Petrova', title: 'Procurement Lead', company: 'Solstice Solar', email: 'nadia.petrova@solsticesolar.example', phone: '(916) 555-0154', location: 'Sacramento, CA', ownerId: 'u2', addedAt: at(-88), nextStep: { text: 'Return the security questionnaire', due: at(9) } },
    { id: 'c10', name: 'Elias Brandt', title: 'Plant Manager', company: 'Fenwick Tooling', email: 'elias.brandt@fenwicktooling.example', phone: '(616) 555-0136', location: 'Grand Rapids, MI', ownerId: 'u3', addedAt: at(-49), nextStep: { text: 'Ask whether finance approved the budget', due: at(-6) } },
    { id: 'c11', name: 'Maya Goldberg', title: 'Practice Manager', company: 'Pinecrest Veterinary', email: 'maya.goldberg@pinecrestvet.example', phone: '(828) 555-0170', location: 'Asheville, NC', ownerId: 'u1', addedAt: at(-35), nextStep: { text: 'Send the welcome pack and training dates', due: at(0) } },
    { id: 'c12', name: 'Kwame Mensah', title: 'Director of Logistics', company: 'Harborline Logistics', email: 'kwame.mensah@harborline.example', phone: '(912) 555-0102', location: 'Savannah, GA', ownerId: 'u4', addedAt: at(-301), nextStep: { text: 'Intro call with their CFO', due: at(6) } },
    { id: 'c13', name: 'Hannah Whitfield', title: 'Office Manager', company: 'Copperleaf Landscaping', email: 'hannah.whitfield@copperleaf.example', phone: '(208) 555-0148', location: 'Boise, ID', ownerId: 'u3', addedAt: at(-19), nextStep: { text: 'Send the seasonal pricing sheet', due: at(3) } },
    { id: 'c14', name: 'Luis Ortega', title: 'CFO', company: 'Meridian Health Co-op', email: 'luis.ortega@meridianhealth.example', phone: '(505) 555-0185', location: 'Albuquerque, NM', ownerId: 'u2', addedAt: at(-67), nextStep: { text: 'Follow up once their board has met', due: at(-2) } },
    { id: 'c15', name: 'Beatrix Novak', title: 'Operations Director', company: 'Ostrava Glassworks', email: 'beatrix.novak@ostravaglass.example', phone: '(216) 555-0113', location: 'Cleveland, OH', ownerId: 'u1', addedAt: at(-9), nextStep: { text: 'Book a discovery call', due: at(8) } },
    { id: 'c16', name: 'Samir Haddad', title: 'Regional Manager', company: 'Atlas Courier', email: 'samir.haddad@atlascourier.example', phone: '(520) 555-0129', location: 'Tucson, AZ', ownerId: 'u1', addedAt: at(-8), nextStep: null },
    { id: 'c17', name: 'Greta Sorensen', title: 'Owner', company: 'Quillfeather Press', email: 'greta@quillfeatherpress.example', phone: '(608) 555-0160', location: 'Madison, WI', ownerId: 'u3', addedAt: at(-44), nextStep: null },
    { id: 'c18', name: 'Oluwaseun Adeyemi', title: 'Head of Field Service', company: 'Solstice Solar', email: 'oluwaseun.adeyemi@solsticesolar.example', phone: '(916) 555-0197', location: 'Sacramento, CA', ownerId: 'u2', addedAt: at(-80), nextStep: { text: 'Quarterly check-in', due: at(30) } },
  ];

  const DEALS = [
    { id: 'd1', name: 'Dispatch rollout, 40 trucks', contactId: 'c1', ownerId: 'u1', amount: 48000, stage: 'negotiation', closeDate: at(6), lastActivity: at(-1) },
    { id: 'd2', name: 'Scheduling for 12 clinics', contactId: 'c2', ownerId: 'u1', amount: 36500, stage: 'proposal', closeDate: at(14), lastActivity: at(-3) },
    { id: 'd3', name: 'Warehouse robotics pilot', contactId: 'c3', ownerId: 'u2', amount: 82000, stage: 'qualified', closeDate: at(40), lastActivity: at(-5) },
    { id: 'd4', name: 'Café delivery routing', contactId: 'c4', ownerId: 'u3', amount: 6400, stage: 'lead', closeDate: at(30), lastActivity: at(-2) },
    { id: 'd5', name: 'Housekeeping dispatch, 9 hotels', contactId: 'c5', ownerId: 'u1', amount: 54000, stage: 'proposal', closeDate: at(-4), lastActivity: at(-9) },
    { id: 'd6', name: 'Keg delivery tracking', contactId: 'c6', ownerId: 'u2', amount: 11800, stage: 'won', closeDate: at(-8), lastActivity: at(-8), wonAt: at(-8) },
    { id: 'd7', name: 'Courier app, Phoenix hub', contactId: 'c7', ownerId: 'u1', amount: 27500, stage: 'negotiation', closeDate: at(3), lastActivity: at(-16) },
    { id: 'd8', name: 'Site-visit scheduling', contactId: 'c8', ownerId: 'u4', amount: 9200, stage: 'qualified', closeDate: at(21), lastActivity: at(-6) },
    { id: 'd9', name: 'Installer routing, 3 regions', contactId: 'c9', ownerId: 'u2', amount: 128000, stage: 'proposal', closeDate: at(25), lastActivity: at(-2) },
    { id: 'd10', name: 'Maintenance crew scheduling', contactId: 'c10', ownerId: 'u3', amount: 18600, stage: 'lead', closeDate: at(45), lastActivity: at(-22) },
    { id: 'd11', name: 'Mobile vet visits', contactId: 'c11', ownerId: 'u1', amount: 14900, stage: 'won', closeDate: at(-3), lastActivity: at(-3), wonAt: at(-3) },
    { id: 'd12', name: 'Port drayage dispatch', contactId: 'c12', ownerId: 'u4', amount: 96000, stage: 'negotiation', closeDate: at(10), lastActivity: at(-4) },
    { id: 'd13', name: 'Crew scheduling, seasonal', contactId: 'c13', ownerId: 'u3', amount: 7800, stage: 'qualified', closeDate: at(18), lastActivity: at(-1) },
    { id: 'd14', name: 'Home-care visit routing', contactId: 'c14', ownerId: 'u2', amount: 64000, stage: 'qualified', closeDate: at(-9), lastActivity: at(-12) },
    { id: 'd15', name: 'Glass delivery routing', contactId: 'c15', ownerId: 'u1', amount: 22400, stage: 'lead', closeDate: at(35), lastActivity: at(-4) },
    { id: 'd16', name: 'Tucson hub expansion', contactId: 'c16', ownerId: 'u1', amount: 19000, stage: 'lead', closeDate: at(50), lastActivity: at(-7) },
    { id: 'd17', name: 'Print delivery routes', contactId: 'c17', ownerId: 'u3', amount: 4800, stage: 'lost', closeDate: at(-12), lastActivity: at(-12), lostAt: at(-12) },
    { id: 'd18', name: 'Annual plan renewal', contactId: 'c1', ownerId: 'u1', amount: 31200, stage: 'won', closeDate: at(-21), lastActivity: at(-21), wonAt: at(-21) },
    { id: 'd19', name: 'Service van routing', contactId: 'c18', ownerId: 'u2', amount: 41000, stage: 'won', closeDate: at(-14), lastActivity: at(-14), wonAt: at(-14) },
  ];

  const ACTIVITIES = [];
  function log(contactId, type, userId, daysAgo, hour, body) {
    ACTIVITIES.push({ id: 'a' + (ACTIVITIES.length + 1), contactId, type, userId, at: at(-daysAgo, hour), body });
  }

  // Ingrid Halvorsen
  log('c1', 'call', 'u1', 1, 15, 'Ingrid confirmed the 40-truck count and wants drivers live before the January freeze. Legal has two redlines on the liability cap; she expects them back Thursday.');
  log('c1', 'stage', 'u1', 4, 11, 'Moved “Dispatch rollout, 40 trucks” from Proposal to Negotiation.');
  log('c1', 'meeting', 'u1', 6, 14, 'On site with Ingrid and her two dispatch leads. They ran the live map against yesterday’s routes and found three trucks doubling back. Pricing discussed at $1,200 per truck per year.');
  log('c1', 'email', 'u1', 12, 10, 'Sent the proposal and the reference from Harborline. Ingrid forwarded both to her CFO the same afternoon.');
  log('c1', 'stage', 'u1', 21, 16, 'Moved “Annual plan renewal” from Negotiation to Won.');
  log('c1', 'note', 'u4', 24, 9, 'Ingrid is the decision maker, but the CFO signs anything over $40K. Bring him in before the contract goes out.');
  log('c1', 'call', 'u1', 38, 11, 'Intro call. Dispatch runs on spreadsheets and a whiteboard today; two missed pickups last month cost them a retail account.');

  // Dev Malhotra
  log('c2', 'stage', 'u1', 3, 16, 'Moved “Scheduling for 12 clinics” from Qualified to Proposal.');
  log('c2', 'email', 'u1', 3, 11, 'Sent the proposal for all 12 clinics with the phased rollout Dev asked for: four clinics a month.');
  log('c2', 'meeting', 'u1', 10, 13, 'Demo for Dev and the regional manager. The draw is recall scheduling; the worry is training front-desk staff.');

  // Amara Okonkwo
  log('c3', 'call', 'u2', 5, 10, 'Amara wants the pilot limited to the Pittsburgh warehouse and measured on pick-to-dock time.');
  log('c3', 'email', 'u2', 15, 9, 'Intro came from Kwame at Harborline. Sent the overview deck.');

  // Theo Lindqvist
  log('c4', 'email', 'u3', 2, 14, 'Theo started the trial with two delivery bikes. He will know by the end of the week whether the routes save him a rider.');

  // Sofia Marchetti
  log('c5', 'call', 'u1', 9, 15, 'Sofia likes the housekeeping board, but her general managers pushed back on per-property pricing. She asked for one portfolio rate across all nine hotels.');
  log('c5', 'meeting', 'u1', 18, 10, 'Walkthrough at the Denver flagship. Room turnaround is tracked on paper today.');

  // Jun Takahashi
  log('c6', 'stage', 'u2', 8, 16, 'Moved “Keg delivery tracking” from Negotiation to Won.');
  log('c6', 'call', 'u2', 10, 11, 'Jun agreed the final price and wants drivers trained before the holiday rush.');

  // Rosa Delgado
  log('c7', 'call', 'u1', 16, 14, 'Rosa is ready to sign once the Phoenix hub manager agrees a go-live date. She said she would chase him that week.');
  log('c7', 'email', 'u1', 23, 9, 'Sent the contract draft and the onboarding plan.');

  // Callum Byrne
  log('c8', 'meeting', 'u4', 6, 15, 'Callum wants site visits and client meetings on one calendar. Small team, so a quick decision once he has seen pricing.');

  // Nadia Petrova
  log('c9', 'email', 'u2', 2, 10, 'Nadia sent the security questionnaire: 84 questions. She needs it back before her procurement review.');
  log('c9', 'meeting', 'u2', 11, 13, 'Presented the proposal to Nadia and Oluwaseun. Three regions, 210 installers.');

  // Elias Brandt
  log('c10', 'call', 'u3', 22, 11, 'Elias is interested, but the budget request is sitting with finance. He asked us to check back in a few weeks.');

  // Maya Goldberg
  log('c11', 'stage', 'u1', 3, 16, 'Moved “Mobile vet visits” from Negotiation to Won.');
  log('c11', 'call', 'u1', 3, 10, 'Maya signed this morning. Four vets start mobile visits next month.');
  log('c11', 'meeting', 'u1', 13, 9, 'Rode along on two home visits with Maya. The vets lose about an hour a day to planning routes.');

  // Kwame Mensah
  log('c12', 'call', 'u4', 4, 14, 'Kwame agreed commercial terms in principle. Their CFO wants a call before anything is signed.');
  log('c12', 'meeting', 'u4', 14, 10, 'Walked the Savannah yard with Kwame. Sixty drayage moves a day, all dispatched by radio.');

  // Hannah Whitfield
  log('c13', 'email', 'u3', 1, 11, 'Hannah asked for pricing that flexes between 14 crews in summer and 5 in winter.');

  // Luis Ortega
  log('c14', 'email', 'u2', 12, 15, 'Luis said the routing project is on the agenda for the next board meeting. No decision before then.');
  log('c14', 'call', 'u2', 26, 10, 'Discovery call. 140 home-care aides, with visits scheduled by phone each morning.');

  // Beatrix Novak
  log('c15', 'email', 'u1', 4, 9, 'Beatrix replied to the outbound note. Tempered glass is breaking in transit and she wants to hear how routing could help.');

  // Samir Haddad
  log('c16', 'call', 'u1', 7, 13, 'Rosa introduced Samir. The Tucson hub opens in the spring and he wants the same setup as Phoenix.');

  // Greta Sorensen
  log('c17', 'stage', 'u3', 12, 16, 'Moved “Print delivery routes” from Proposal to Lost.');
  log('c17', 'email', 'u3', 12, 10, 'Greta is staying with the tool built into her current courier’s service. Open to another conversation next year.');

  // Oluwaseun Adeyemi
  log('c18', 'stage', 'u2', 14, 16, 'Moved “Service van routing” from Negotiation to Won.');
  log('c18', 'call', 'u2', 14, 11, 'Signed for 30 service vans. Oluwaseun will run the rollout himself.');

  window.DAYBOOK_DATA = {
    ME: 'u1',
    TARGET_PER_REP: 30000, // dollars won per rep, per 30 days
    USERS,
    STAGES,
    CONTACTS,
    DEALS,
    ACTIVITIES,
  };
})();

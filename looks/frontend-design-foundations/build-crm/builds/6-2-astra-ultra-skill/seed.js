(() => {
  'use strict';
  const owners = [
    {id: 'alex', name: 'Alex Morgan', initials: 'AM', role: 'Sales lead'},
    {id: 'maya', name: 'Maya Chen', initials: 'MC', role: 'Account executive'},
    {id: 'sam', name: 'Sam Brooks', initials: 'SB', role: 'Account executive'}
  ];
  const stages = [
    {id: 'lead', name: 'Lead in'}, {id: 'qualified', name: 'Qualified'},
    {id: 'proposal', name: 'Proposal'}, {id: 'won', name: 'Won'}
  ];
  const rows = [
    ['olivia', 'Olivia Reed', 'Layers', 'Head of Brand', 'Brooklyn, NY', 'alex', 'Brand partnership', 18000, 'lead', '2026-12-04', 'Olivia is planning the winter launch. Send two examples of our brand partnership work ahead of the next call.'],
    ['ethan', 'Ethan Park', 'Orbit Studio', 'Studio Director', 'Portland, OR', 'maya', 'Studio expansion', 12500, 'lead', '2026-12-08', 'Their design team is growing from eight to twelve. Ethan wants a proposal for the larger studio.'],
    ['nina', 'Nina Patel', 'Capsule', 'Co-founder', 'Austin, TX', 'sam', 'Product launch', 24000, 'lead', '2026-12-11', 'Nina shared the launch brief. The founding team will choose a partner in December.'],
    ['leo', 'Leo Martinez', 'Boltshift', 'VP of Marketing', 'Denver, CO', 'maya', 'Enterprise rollout', 32000, 'qualified', '2026-12-07', 'The pilot has support from all three regional leads. Leo asked for a deployment timeline.'],
    ['ava', 'Ava Bennett', 'Spherule', 'Growth Director', 'Chicago, IL', 'alex', 'Growth retainer', 16500, 'qualified', '2026-12-12', 'Ava is looking for ongoing support with the next two quarters of growth campaigns.'],
    ['marcus', 'Marcus Bell', 'Lightbox', 'Head of Sales', 'Los Angeles, CA', 'sam', 'Team subscription', 9500, 'qualified', '2026-12-16', 'Discussed the team plan. Marcus will confirm seat count with the operations team.'],
    ['sophie', 'Sophie Laurent', 'Catalog', 'Managing Director', 'New York, NY', 'sam', 'Annual partnership', 42000, 'proposal', '2026-11-24', 'The annual scope is with procurement. Follow up with Sophie after their budget review.'],
    ['lucas', 'Lucas Grant', 'Feather', 'Operations Lead', 'Seattle, WA', 'alex', 'Platform upgrade', 22500, 'proposal', '2026-11-30', 'Lucas reviewed the proposal and requested a phased onboarding schedule.'],
    ['isabel', 'Isabel Kim', 'Mintline', 'Creative Director', 'San Francisco, CA', 'maya', 'Brand refresh', 15000, 'won', '2026-11-12', 'Agreement signed. Isabel is coordinating the handoff to the creative team.'],
    ['noah', 'Noah Ellis', 'Quotient', 'Partnerships Lead', 'Boston, MA', 'alex', 'Design system', 28000, 'won', '2026-11-16', 'The kickoff is scheduled. Noah will share the component inventory in advance.']
  ];
  const contacts = rows.map(([id, name, company, role, location, owner, , , , , note], i) => ({
    id, name, company, role, location, owner,
    email: id + '@' + company.toLowerCase().replace(/\s/g, '') + '.example',
    phone: '+1 (415) 555-01' + String(i + 10),
    notes: [{id: 'note-' + id, text: note, date: '2026-11-' + String(15 - i % 5) + 'T15:30:00'}]
  }));
  const deals = rows.map(([id, , company, , , owner, title, value, stage, closeDate]) => ({
    id: 'deal-' + id, title, company, contactId: id, value, stage, owner, closeDate
  }));
  window.RelaySeed = {owners, stages, contacts, deals, pins: ['olivia', 'leo', 'sophie']};
})();

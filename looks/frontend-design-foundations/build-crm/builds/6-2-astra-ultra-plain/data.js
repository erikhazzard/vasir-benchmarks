(() => {
  const team = ['Jamie Ellis', 'Alex Morgan', 'Sam Rivera', 'Riley Park'];
  const statuses = ['Lead', 'Prospect', 'Customer', 'Partner'];
  const stages = ['Discovery', 'Qualified', 'Proposal', 'Negotiation', 'Won'];
  const today = new Date();

  function dateFromToday(days) {
    const date = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + days));
    return date.toISOString().slice(0, 10);
  }

  const domains = {
    Linear: 'linear.app', Notion: 'notion.so', Figma: 'figma.com', Vercel: 'vercel.com',
    Stripe: 'stripe.com', Loom: 'loom.com', Framer: 'framer.com', Webflow: 'webflow.com',
    Airtable: 'airtable.com', Dropbox: 'dropbox.com', Arc: 'arc.net', Miro: 'miro.com',
    Ramp: 'ramp.com', Retool: 'retool.com', Mercury: 'mercury.com', Asana: 'asana.com',
    Canva: 'canva.com', Pitch: 'pitch.com', Spline: 'spline.design', Intercom: 'intercom.com',
    Brex: 'brex.com', Raycast: 'raycast.com', 'Read.cv': 'read.cv', Zapier: 'zapier.com',
    Squarespace: 'squarespace.com', Calendly: 'calendly.com', Amplitude: 'amplitude.com',
    Attio: 'attio.com', Typeform: 'typeform.com', GitLab: 'gitlab.com'
  };

  // Relationship status, workspace owner, and the latest conversation follow each role.
  const people = [
    ['Maya Chen', 'Linear', 'Head of Design', 'Customer', 0, 'San Francisco, CA', 'Discuss the next phase of the design team rollout at the quarterly review.'],
    ['Oliver Bennett', 'Notion', 'Partnerships Lead', 'Prospect', 1, 'New York, NY', 'Oliver requested a proposal for the partnerships group after the discovery call.'],
    ['Amara Brooks', 'Figma', 'Design Director', 'Lead', 2, 'Brooklyn, NY', 'Met at a design systems roundtable. Follow up with a short introduction.'],
    ['Leo Park', 'Vercel', 'Head of Growth', 'Partner', 0, 'Seattle, WA', 'Interested in running a joint workshop for developer-led businesses.'],
    ['Sofia Ramirez', 'Stripe', 'Product Lead', 'Customer', 3, 'San Francisco, CA', 'The product team is planning its next onboarding cohort.'],
    ['Theo Morgan', 'Loom', 'Director of Sales', 'Prospect', 1, 'Austin, TX', 'Shared the team plan with sales operations for review.'],
    ['Priya Shah', 'Framer', 'Co-marketing Lead', 'Partner', 2, 'Amsterdam, NL', 'Planning a spring event for independent design studios.'],
    ['Felix Carter', 'Webflow', 'VP of Marketing', 'Lead', 0, 'Los Angeles, CA', 'Requested an overview of our marketing team workshops.'],
    ['Nina Laurent', 'Airtable', 'Operations Manager', 'Prospect', 3, 'New York, NY', 'Collecting requirements from the operations and analytics teams.'],
    ['Noah Williams', 'Dropbox', 'Design Manager', 'Customer', 1, 'Portland, OR', 'The new design leads will join the next office hours.'],
    ['Isabel Reed', 'Arc', 'Community Lead', 'Lead', 2, 'Brooklyn, NY', 'Introduced by a community organizer at the product meetup.'],
    ['Miles Davis', 'Miro', 'Account Director', 'Prospect', 0, 'Boston, MA', 'Send a tailored overview before the account team meets next week.'],
    ['Elena Rossi', 'Ramp', 'Head of Operations', 'Customer', 3, 'New York, NY', 'Elena will share the outcomes of the first enablement session.'],
    ['Jonah Lee', 'Retool', 'Growth Manager', 'Prospect', 1, 'San Francisco, CA', 'Interested in a pilot with the growth operations team.'],
    ['Zoe Campbell', 'Mercury', 'Brand Director', 'Lead', 0, 'Portland, OR', 'Asked for examples from other brand teams.'],
    ['Adrian Cole', 'Asana', 'Product Manager', 'Customer', 2, 'Chicago, IL', 'Coordinate a follow-up with the platform group.'],
    ['Anika Patel', 'Canva', 'Partnerships Director', 'Partner', 0, 'Sydney, AU', 'Discussed a creative education partnership with the community team.'],
    ['Simon Weber', 'Pitch', 'Design Lead', 'Prospect', 3, 'Berlin, DE', 'The creative team is evaluating a design systems engagement.'],
    ['Clara Silva', 'Spline', 'Product Designer', 'Lead', 1, 'Lisbon, PT', 'Connected after the motion design session.'],
    ['Marcus Grant', 'Intercom', 'Head of Sales', 'Customer', 2, 'Chicago, IL', 'Preparing a renewal briefing for the customer team.'],
    ['Luna Torres', 'Brex', 'Marketing Manager', 'Lead', 3, 'Miami, FL', 'Looking for a workshop for the new field marketing team.'],
    ['Owen Foster', 'Raycast', 'Community Manager', 'Partner', 0, 'London, UK', 'Owen coordinates a regular series of developer meetups.'],
    ['Imani Walker', 'Linear', 'Product Operations Lead', 'Customer', 1, 'Oakland, CA', 'Partnering with design to prepare the rollout.'],
    ['Hugo Martin', 'Zapier', 'Solutions Director', 'Prospect', 2, 'Denver, CO', 'Gathering internal feedback on the solutions pilot.'],
    ['Alice Kim', 'Squarespace', 'Creative Director', 'Prospect', 3, 'New York, NY', 'Send scope options for the brand team project.'],
    ['Rafael Dias', 'Calendly', 'Revenue Operations Lead', 'Lead', 0, 'Atlanta, GA', 'Discussed reporting needs for the commercial organization.'],
    ['Freya Collins', 'Amplitude', 'Account Manager', 'Customer', 2, 'Austin, TX', 'Schedule a review of the first quarter of the program.'],
    ['Ben Okafor', 'Attio', 'Growth Lead', 'Prospect', 1, 'London, UK', 'Asked for a proposal to support the next customer cohort.'],
    ['Mei Tan', 'Typeform', 'Experience Designer', 'Partner', 3, 'Barcelona, ES', 'Collaborating on a feedback session for design teams.'],
    ['Daniel Mercer', 'GitLab', 'Director of Enablement', 'Lead', 0, 'Boston, MA', 'Referred by the regional enablement manager.'],
    ['Julia Novak', 'Figma', 'Product Marketing Lead', 'Customer', 2, 'San Francisco, CA', 'Follow up after the new product marketing leads have been onboarded.'],
    ['Eli Rivera', 'Notion', 'Community Director', 'Partner', 1, 'New York, NY', 'Planning a small community roundtable for team leads.'],
    ['Tessa Green', 'Stripe', 'Program Manager', 'Customer', 0, 'Dublin, IE', 'Building a schedule for the next team training series.'],
    ['Adam Malik', 'Airtable', 'Head of Strategy', 'Prospect', 3, 'London, UK', 'Asked to review the enterprise rollout proposal.'],
    ['Ava Lewis', 'Miro', 'Design Operations Lead', 'Lead', 1, 'Amsterdam, NL', 'Wants to hear how other design operations teams structure reviews.'],
    ['Finn Archer', 'Framer', 'Partnerships Manager', 'Partner', 2, 'Amsterdam, NL', 'Coordinating speaker introductions for the event.']
  ];

  const favorites = new Set([0, 3, 6, 9, 17, 23, 27, 32]);
  const contacts = people.map(([name, company, role, status, owner, location, note], index) => {
    const addedDaysAgo = 2 + Math.floor(index * 2.4);
    const lastContact = dateFromToday(-Math.min(addedDaysAgo, (index * 5 + 1) % 23));
    const mailbox = name.toLowerCase().split(' ').join('.');
    return {
      id: 'contact-' + (index + 1), name, email: mailbox + '@' + domains[company],
      company, role, status, owner: team[owner], avatar: index, starred: favorites.has(index),
      phone: '+1 (415) 555-' + String(100 + index).padStart(4, '0'),
      location, added: dateFromToday(-addedDaysAgo), lastContact,
      notes: [{ text: note, date: lastContact }]
    };
  });

  // Each opportunity is linked to a relationship by its index in the seed list.
  const opportunities = [
    ['Design team expansion', 0, 24000, 'Negotiation', 10],
    ['Partnerships pilot', 1, 18000, 'Proposal', 16],
    ['Design systems workshop', 2, 8500, 'Discovery', 40],
    ['Developer workshop series', 3, 12000, 'Qualified', 27],
    ['Product team onboarding', 4, 32000, 'Won', -8],
    ['Sales enablement rollout', 5, 22500, 'Proposal', 23],
    ['Creative community series', 6, 9500, 'Qualified', 31],
    ['Marketing team program', 7, 16500, 'Discovery', 49],
    ['Operations engagement', 8, 28500, 'Negotiation', 7],
    ['Design leadership program', 9, 20000, 'Won', -18],
    ['Growth operations pilot', 13, 14000, 'Qualified', 35],
    ['Brand discovery sprint', 14, 7500, 'Discovery', 53],
    ['Design systems engagement', 17, 19500, 'Proposal', 20],
    ['Customer team renewal', 19, 36000, 'Negotiation', 12],
    ['Solutions team pilot', 23, 11250, 'Qualified', 34],
    ['Enterprise rollout', 33, 42500, 'Proposal', 24]
  ];
  const deals = opportunities.map(([title, personIndex, value, stage, daysToClose], index) => {
    const contact = contacts[personIndex];
    return {
      id: 'deal-' + (index + 1), title, contactId: contact.id,
      value, stage, closeDate: dateFromToday(daysToClose), owner: contact.owner
    };
  });

  window.FieldworkSeed = { contacts, deals, team, stages, statuses };
})();

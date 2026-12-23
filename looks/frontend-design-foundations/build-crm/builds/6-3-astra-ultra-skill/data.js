// Keep the sample timeline relative to the first visit, including local calendar dates.
function sampleData() {
  const now = Date.now();
  const hour = 60;
  const day = 24 * hour;

  function dateIn(days) {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    const pad = number => String(number).padStart(2, '0');
    return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  }

  const team = [
    { name: 'Alex Morgan', photo: 'm32', email: 'alex@orbit.team' },
    { name: 'Maya Patel', photo: 'w95', email: 'maya@orbit.team' },
    { name: 'Ben Foster', photo: 'm62', email: 'ben@orbit.team' },
    { name: 'Lucy Chen', photo: 'w90', email: 'lucy@orbit.team' }
  ];

  const favorites = new Set([2, 5, 9, 11, 16, 23]);
  const ago = minutes => now - minutes * 60000;
  const email = (age, text) => ({ type: 'Email', text, at: ago(age) });
  const call = (age, text) => ({ type: 'Call', text, at: ago(age) });
  const meeting = (age, text) => ({ type: 'Meeting', text, at: ago(age) });
  const note = (age, text) => ({ type: 'Note', text, at: ago(age) });

  function person(id, name, title, company, email, location, area, owner, photo, status, ageInDays, activity) {
    return {
      id, name, title, company, email, location, owner, photo, status, activity,
      phone: '+1 (' + area + ') 555-0' + (100 + id),
      favorite: favorites.has(id),
      created: ago(ageInDays * day)
    };
  }

  const contacts = [
    person(1, 'Olivia Bennett', 'Head of Design', 'Figma', 'olivia@figma.com', 'San Francisco, CA', 415, 0, 'w26', 'Customer', 126, [
      email(14, 'Sent Olivia the revised proposal for 30 additional seats. She’ll review it with finance on Friday.'),
      call(1 * day, 'Olivia confirmed the research team wants to join the design workspace. They’d like one invoice for both groups.'),
      note(2 * day, 'Include a separate line for onboarding so Olivia can charge it to the training budget.'),
      meeting(6 * day, 'Reviewed the first quarter of usage. All 45 designers are active and three teams are sharing their templates.'),
      email(98 * day, 'Olivia returned the signed annual agreement for the design team.')
    ]),
    person(2, 'Ethan Brooks', 'VP of Product', 'Linear', 'ethan@linear.app', 'New York, NY', 212, 1, 'm97', 'Prospect', 14, [
      call(hour, 'Ethan has budget for a 15-person pilot. He wants his two product leads at the demo.'),
      email(2 * day, 'Shared a short walkthrough of how to turn customer interviews into a product brief.'),
      note(4 * day, 'Tuesday and Thursday mornings work best for the New York team.'),
      meeting(9 * day, 'Met Ethan at the product roundtable. His team spends three hours a week compiling feedback.')
    ]),
    person(3, 'Sophia Chen', 'Marketing Director', 'Notion', 'sophia@notion.so', 'San Francisco, CA', 415, 0, 'w17', 'Lead', 3, [
      email(3 * hour, 'Sophia asked how guest access works for agency partners. Sent the permissions guide and offered a short demo.'),
      note(day, 'Most campaigns involve two outside agencies. Start with a shared launch calendar.'),
      call(2 * day, 'Sophia found us through a webinar on planning cross-team launches.')
    ]),
    person(4, 'Marcus Reed', 'Director of Operations', 'Slack', 'marcus@slack.com', 'Austin, TX', 512, 2, 'm49', 'Opportunity', 47, [
      meeting(5 * hour, 'Agreed on the rollout schedule for the support team. Procurement still needs a 45-day payment window.'),
      email(3 * day, 'Sent a draft order form for 80 seats and a breakdown of implementation costs.'),
      call(8 * day, 'Marcus confirmed the pilot passed security review. He’ll introduce us to the procurement lead.'),
      note(18 * day, 'Their current contract ends next quarter. Leave two weeks for migration.')
    ]),
    person(5, 'Isabelle Hayes', 'VP of Marketing', 'Airbnb', 'isabelle@airbnb.com', 'Seattle, WA', 206, 3, 'w65', 'Customer', 211, [
      email(day, 'Isabelle shared the new team roster. Sent invitations for Thursday’s reporting workshop.'),
      meeting(7 * day, 'Reviewed the launch dashboard with the regional leads. They want to compare campaigns by market.'),
      note(16 * day, 'Isabelle owns the annual plan. Regional coordinators can request guest seats directly from her.')
    ]),
    person(6, 'Noah Foster', 'Head of Sales', 'Loom', 'noah@loom.com', 'Portland, OR', 503, 0, 'm75', 'Lead', 4, [
      call(day + 2 * hour, 'Noah wants to cut down the time new reps spend looking for call examples. He’s gathering a few sample recordings.'),
      email(2 * day, 'Sent our sales onboarding checklist after Noah’s introduction from Olivia at Figma.')
    ]),
    person(7, 'Amara Davis', 'Product Manager', 'Vercel', 'amara@vercel.com', 'New York, NY', 646, 1, 'w36', 'Prospect', 17, [
      meeting(day + 5 * hour, 'Walked through the release tracker with Amara and two engineers. They’ll run a trial on the next launch.'),
      note(4 * day, 'Amara is evaluating three tools. A working GitHub integration is essential.'),
      email(9 * day, 'Shared an example of an engineering team using release notes to brief customer support.')
    ]),
    person(8, 'Ryan Park', 'Engineering Manager', 'Dropbox', 'ryan@dropbox.com', 'San Jose, CA', 408, 2, 'm4', 'Customer', 308, [
      call(2 * day, 'Ryan approved the seat count for renewal. Legal is reviewing the data retention clause.'),
      email(5 * day, 'Sent a two-year renewal option with the price held flat for the second year.'),
      meeting(16 * day, 'Confirmed usage across all four engineering groups and identified 12 new hires for onboarding.'),
      note(259 * day, 'Initial engineering subscription signed for 40 seats.')
    ]),
    person(9, 'Grace Kim', 'Chief of Staff', 'Asana', 'grace@asana.com', 'San Francisco, CA', 628, 3, 'w44', 'Prospect', 22, [
      email(2 * day + 6 * hour, 'Grace sent a sample planning brief. Offered to walk through a version built for her leadership meeting.'),
      call(7 * day, 'The executive team needs a weekly update that pulls from six departments. Grace owns the evaluation.'),
      note(10 * day, 'Send a one-page summary before each meeting so Grace can circulate it internally.')
    ]),
    person(10, 'Lucas Miller', 'Head of Support', 'Intercom', 'lucas@intercom.com', 'Chicago, IL', 312, 0, 'm33', 'Opportunity', 38, [
      meeting(3 * day, 'Presented options for a 35-person support team. Lucas prefers the annual plan with two training sessions.'),
      email(6 * day, 'Sent an estimate for importing the existing knowledge base.'),
      call(12 * day, 'The pilot cut weekly support handoff time by an hour. Lucas has approval to request pricing.')
    ]),
    person(11, 'Naomi Ellis', 'Partner Manager', 'Shopify', 'naomi@shopify.com', 'Toronto, ON', 416, 1, 'w6', 'Lead', 5, [
      email(3 * day + 5 * hour, 'Naomi asked for a sample partner portal and guest pricing.'),
      note(4 * day, 'Referred by the team at the Toronto commerce meetup.')
    ]),
    person(12, 'Henry Walsh', 'VP of Engineering', 'GitHub', 'henry@github.com', 'Boston, MA', 617, 2, 'm88', 'Opportunity', 92, [
      call(4 * day, 'Henry accepted the revised support terms and asked for a clean copy for signature.'),
      meeting(13 * day, 'Reviewed the security addendum with legal. Only the response time language remains open.')
    ]),
    person(13, 'Mia Zhang', 'Program Manager', 'Google', 'mia@google.com', 'Mountain View, CA', 650, 3, 'w48', 'Opportunity', 57, [
      email(4 * day + 4 * hour, 'Shared the proposal for a six-month program across three offices.'),
      call(8 * day, 'Mia confirmed the program budget covers both licenses and training.')
    ]),
    person(14, 'Arjun Mehta', 'Sales Director', 'Twilio', 'arjun@twilio.com', 'Denver, CO', 303, 1, 'm7', 'Opportunity', 43, [
      meeting(5 * day, 'Presented an onboarding plan for the new Denver office. Arjun requested a quote for 25 reps.'),
      note(12 * day, 'The sales director can approve purchases under $30,000 without a second signature.')
    ]),
    person(15, 'Charlotte King', 'Creative Director', 'Spotify', 'charlotte@spotify.com', 'Los Angeles, CA', 323, 0, 'w3', 'Customer', 78, [
      email(5 * day + 6 * hour, 'Charlotte approved the training calendar for the creative team.'),
      call(9 * day, 'Confirmed payment and introduced Charlotte to her account manager.')
    ]),
    person(16, 'Daniel Costa', 'Growth Lead', 'Discord', 'daniel@discord.com', 'San Francisco, CA', 415, 3, 'm86', 'Lead', 10, [
      call(6 * day, 'Daniel is researching tools for coordinating ambassador events. Budget opens next quarter.'),
      email(8 * day, 'Sent an overview of community team plans.')
    ]),
    person(17, 'Hannah Green', 'Content Director', 'Grammarly', 'hannah@grammarly.com', 'Seattle, WA', 206, 0, 'w75', 'Lead', 11, [
      email(7 * day, 'Hannah requested a walkthrough of editorial approvals for freelance contributors.'),
      note(9 * day, 'Her team publishes in four languages. Show the translation review template.')
    ]),
    person(18, 'Leo Martin', 'Product Designer', 'Framer', 'leo@framer.com', 'Brooklyn, NY', 718, 2, 'm46', 'Prospect', 20, [
      meeting(8 * day, 'Leo tested the design handoff template with two developers. They want to extend the trial to the full team.'),
      email(15 * day, 'Shared access to the trial workspace and the starter kit.')
    ]),
    person(19, 'Julia Collins', 'Operations Lead', 'Airtable', 'julia@airtable.com', 'Miami, FL', 305, 1, 'w52', 'Prospect', 31, [
      call(9 * day, 'Julia is comparing options for standardizing client intake. She’ll share a budget after planning week.'),
      note(14 * day, 'The current form collects more than 60 fields. Keep the intake demo short.')
    ]),
    person(20, 'Miles Carter', 'Head of Partnerships', 'Webflow', 'miles@webflow.com', 'Oakland, CA', 510, 0, 'm91', 'Customer', 260, [
      email(10 * day, 'Miles confirmed all six agency partners can now access the shared workspace.'),
      meeting(17 * day, 'Trained two new administrators on permission settings.')
    ]),
    person(21, 'Natalie Price', 'Account Director', 'Microsoft', 'natalie@microsoft.com', 'Redmond, WA', 425, 3, 'w68', 'Lead', 19, [
      call(11 * day, 'Natalie is interested in a shared planning space for field teams.'),
      email(14 * day, 'Sent the enterprise overview after the Seattle conference.')
    ]),
    person(22, 'Omar Hassan', 'Security Manager', 'Cloudflare', 'omar@cloudflare.com', 'Austin, TX', 737, 1, 'm11', 'Prospect', 53, [
      email(12 * day, 'Omar requested our audit report and the current list of subprocessors.'),
      meeting(23 * day, 'Walked through access logs and single sign-on with the security team.')
    ]),
    person(23, 'Chloe Lin', 'VP of Growth', 'ClickUp', 'chloe@clickup.com', 'San Diego, CA', 619, 2, 'w42', 'Customer', 178, [
      meeting(13 * day, 'Chloe shared adoption figures for the growth team. They’ve retired two weekly status meetings.'),
      note(22 * day, 'Ask Chloe for permission before sharing the adoption figures externally.')
    ]),
    person(24, 'Joseph Grant', 'IT Director', 'Atlassian', 'joseph@atlassian.com', 'Portland, OR', 503, 3, 'm66', 'Customer', 125, [
      email(14 * day, 'Joseph signed the service agreement and sent the list of account administrators.'),
      call(18 * day, 'Confirmed the purchase order number with the finance team.')
    ]),
    person(25, 'Laura Mitchell', 'Finance Director', 'Supabase', 'laura@supabase.com', 'Phoenix, AZ', 602, 0, 'w14', 'Lead', 23, [
      call(15 * day, 'Laura asked about annual billing for distributed teams.'),
      note(20 * day, 'Finance prefers one invoice in US dollars.')
    ]),
    person(26, 'Eric Nguyen', 'Analytics Manager', 'Amplitude', 'eric@amplitude.com', 'San Mateo, CA', 650, 1, 'm98', 'Prospect', 44, [
      meeting(16 * day, 'Eric showed us the monthly reporting workflow. Exporting to spreadsheets is a requirement.'),
      email(25 * day, 'Sent examples of reports for product and marketing leads.')
    ]),
    person(27, 'Sofia Rivera', 'Brand Manager', 'HubSpot', 'sofia@hubspot.com', 'Cambridge, MA', 617, 3, 'w19', 'Lead', 27, [
      email(18 * day, 'Sofia downloaded the brand planning guide and asked about a team trial.'),
      note(21 * day, 'Her next major campaign starts in spring.')
    ]),
    person(28, 'Oliver Baker', 'Head of Engineering', 'Docker', 'oliver@docker.com', 'Palo Alto, CA', 650, 2, 'm22', 'Customer', 239, [
      call(20 * day, 'Oliver confirmed the migration is complete. All project links now point to the new workspace.'),
      email(32 * day, 'Shared a checklist for archiving old engineering projects.')
    ]),
    person(29, 'Ava Tan', 'Product Lead', 'Retool', 'ava@retool.com', 'San Francisco, CA', 415, 1, 'w60', 'Prospect', 65, [
      meeting(23 * day, 'Ava is testing an internal request workflow with the operations team.'),
      note(35 * day, 'The team wants to keep its existing approval rules.')
    ]),
    person(30, 'James Lee', 'Design Director', 'Adobe', 'james@adobe.com', 'San Jose, CA', 408, 0, 'm90', 'Lead', 41, [
      email(25 * day, 'James asked for examples of creative review workflows. Sent a short case study.'),
      call(31 * day, 'Discussed how external reviewers can leave feedback without a paid seat.')
    ]),
    person(31, 'Ella Parker', 'Community Lead', 'Netlify', 'ella@netlify.com', 'Denver, CO', 720, 2, 'w76', 'Customer', 154, [
      call(29 * day, 'Ella confirmed the new volunteer onboarding guide is working well.'),
      email(42 * day, 'Shared a template for coordinating local events.')
    ]),
    person(32, 'Nathan James', 'Sales Operations Lead', 'Contentful', 'nathan@contentful.com', 'Atlanta, GA', 404, 3, 'm80', 'Lead', 58, [
      email(34 * day, 'Nathan is waiting on next quarter’s hiring plan before starting a trial.'),
      meeting(48 * day, 'Discussed support for territory planning and handoffs between sales teams.')
    ])
  ];

  const deals = [
    { id: 1, name: 'Design team expansion', contact: 1, value: 34500, stage: 'Proposal', close: dateIn(12) },
    { id: 2, name: 'Agency workspace', contact: 3, value: 18000, stage: 'Discovery', close: dateIn(34) },
    { id: 3, name: 'Product team pilot', contact: 2, value: 12500, stage: 'Qualified', close: dateIn(16) },
    { id: 4, name: 'Support rollout', contact: 4, value: 72000, stage: 'Negotiation', close: dateIn(6) },
    { id: 5, name: 'Creative team plan', contact: 15, value: 28200, stage: 'Won', close: dateIn(-9) },
    { id: 6, name: 'Sales onboarding', contact: 6, value: 9600, stage: 'Discovery', close: dateIn(41) },
    { id: 7, name: 'Release planning', contact: 7, value: 24000, stage: 'Qualified', close: dateIn(22) },
    { id: 8, name: 'Support knowledge base', contact: 10, value: 39600, stage: 'Proposal', close: dateIn(15) },
    { id: 9, name: 'Engineering renewal', contact: 8, value: 86400, stage: 'Negotiation', close: dateIn(8) },
    { id: 10, name: 'Enterprise agreement', contact: 24, value: 64000, stage: 'Won', close: dateIn(-14) },
    { id: 11, name: 'Editorial workspace', contact: 17, value: 16200, stage: 'Discovery', close: dateIn(46) },
    { id: 12, name: 'Leadership reporting', contact: 9, value: 21000, stage: 'Qualified', close: dateIn(28) },
    { id: 13, name: 'Multi-office pilot', contact: 13, value: 52000, stage: 'Proposal', close: dateIn(20) },
    { id: 14, name: 'Enterprise support', contact: 12, value: 48000, stage: 'Negotiation', close: dateIn(3) },
    { id: 15, name: 'Annual design plan', contact: 1, value: 45000, stage: 'Won', close: dateIn(-98) },
    { id: 16, name: 'Design handoffs', contact: 18, value: 14400, stage: 'Qualified', close: dateIn(29) },
    { id: 17, name: 'Denver sales team', contact: 14, value: 26500, stage: 'Proposal', close: dateIn(24) },
    { id: 18, name: 'Engineering plan', contact: 8, value: 36000, stage: 'Won', close: dateIn(-259) }
  ];

  const tasks = [
    { id: 1, name: 'Send the onboarding cost breakdown', contact: 1, due: dateIn(0), done: false },
    { id: 2, name: 'Share updated renewal terms', contact: 8, due: dateIn(-1), done: false },
    { id: 3, name: 'Schedule a demo with the product leads', contact: 2, due: dateIn(0), done: false },
    { id: 4, name: 'Check payment terms with finance', contact: 4, due: dateIn(1), done: false },
    { id: 5, name: 'Send the final agreement for signature', contact: 12, due: dateIn(1), done: false },
    { id: 6, name: 'Prepare a sample leadership brief', contact: 9, due: dateIn(3), done: false },
    { id: 7, name: 'Review trial feedback with engineering', contact: 7, due: dateIn(6), done: false },
    { id: 8, name: 'Invite the regional leads to training', contact: 5, due: dateIn(-1), done: true }
  ];

  return { team, contacts, deals, tasks };
}

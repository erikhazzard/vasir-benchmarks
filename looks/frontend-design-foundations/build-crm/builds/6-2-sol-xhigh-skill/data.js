"use strict";

const owners = [
  { id: "jamie", name: "Jamie Chen", tone: "blue" },
  { id: "marcus", name: "Marcus Reed", tone: "amber" },
  { id: "nia", name: "Nia Patel", tone: "purple" },
  { id: "alex", name: "Alex Moreno", tone: "green" }
];

const stages = [
  { id: "lead", name: "New lead", probability: 0.1 },
  { id: "qualified", name: "Qualified", probability: 0.3 },
  { id: "proposal", name: "Proposal", probability: 0.6 },
  { id: "negotiation", name: "Negotiation", probability: 0.8 },
  { id: "won", name: "Won", probability: 1 }
];

const statuses = {
  prospect: "Prospect",
  lead: "Active lead",
  customer: "Customer"
};

const seedContacts = [
  ["olivia", "Olivia Bennett", "Head of Marketing", "Northline Studio", "olivia@northline.example", "212-555-0101", "jamie", "lead", "purple", "2026-11-16"],
  ["maya", "Maya Torres", "Brand Director", "Daybreak Coffee", "maya@daybreak.example", "971-555-0103", "nia", "lead", "amber", "2026-11-16"],
  ["noah", "Noah Williams", "Founder", "Pine & Co.", "noah@pineandco.example", "415-555-0108", "marcus", "prospect", "green", "2026-11-13"],
  ["ava", "Ava Robinson", "Head of Growth", "Form & Field", "ava@formandfield.example", "312-555-0109", "alex", "customer", "blue", "2026-11-13"],
  ["leo", "Leo Park", "Marketing Lead", "Ambient Labs", "leo@ambient.example", "617-555-0105", "jamie", "prospect", "blue", "2026-11-12"],
  ["sofia", "Sofia Flores", "Creative Lead", "Morrow Goods", "sofia@morrow.example", "512-555-0106", "marcus", "lead", "purple", "2026-11-12"],
  ["ethan", "Ethan Brooks", "Operations Director", "Westward Supply", "ethan@westward.example", "303-555-0104", "alex", "lead", "amber", "2026-11-10"],
  ["zara", "Zara Ahmed", "Founder", "Juniper House", "zara@juniper.example", "718-555-0107", "nia", "lead", "green", "2026-11-09"],
  ["theo", "Theo Martin", "Communications Director", "Open Range", "theo@openrange.example", "206-555-0102", "jamie", "lead", "green", "2026-11-06"],
  ["mila", "Mila Kim", "Marketing Manager", "Cedar Works", "mila@cedar.example", "312-555-0110", "marcus", "prospect", "purple", "2026-11-06"],
  ["sam", "Sam Okafor", "VP of Marketing", "Orbit Health", "sam@orbit.example", "646-555-0111", "nia", "lead", "blue", "2026-11-05"],
  ["isla", "Isla Murphy", "Co-founder", "Common Thread", "isla@commonthread.example", "213-555-0112", "alex", "prospect", "amber", "2026-11-04"],
  ["eli", "Eli Davis", "Creative Director", "Kinfolk Interiors", "eli@kinfolk.example", "503-555-0113", "jamie", "customer", "green", "2026-11-03"]
];

const seedDeals = [
  ["ambient", "Website refresh", "leo", 4800, "lead", "2026-12-03"],
  ["pine", "Brand discovery", "noah", 8500, "lead", "2026-12-07"],
  ["common", "Launch landing page", "isla", 6300, "lead", "2026-12-10"],
  ["morrow", "E-commerce audit", "sofia", 12000, "qualified", "2026-11-27"],
  ["cedar", "Campaign strategy", "mila", 9500, "qualified", "2026-12-02"],
  ["open", "Content retainer", "theo", 7200, "qualified", "2026-12-04"],
  ["daybreak", "Packaging redesign", "maya", 24000, "proposal", "2026-11-25"],
  ["westward", "Digital storefront", "ethan", 18000, "proposal", "2026-12-01"],
  ["juniper", "Visual identity", "zara", 14500, "proposal", "2026-12-08"],
  ["northline", "Website relaunch", "olivia", 32000, "negotiation", "2026-11-24"],
  ["orbit", "Customer onboarding", "sam", 16500, "negotiation", "2026-11-30"],
  ["form", "Brand system", "ava", 21000, "won", "2026-11-13"],
  ["kinfolk", "Studio site", "eli", 12500, "won", "2026-11-06"]
];

function createSeed() {
  const contacts = seedContacts.map(([id, name, role, company, email, phone, owner, status, tone, last]) =>
    ({ id, name, role, company, email, phone, owner, status, tone, last }));
  const deals = seedDeals.map(([id, name, contact, amount, stage, date]) =>
    ({ id, name, contact, amount, stage, date, owner: contacts.find(person => person.id === contact).owner }));
  const activities = [
    { contact: "olivia", type: "note", title: "Follow-up call", date: "2026-11-16", owner: "jamie",
      body: "Olivia confirmed the launch window. Send the revised timeline and two rollout options before the budget review." },
    { contact: "olivia", type: "deal", title: "Website relaunch moved to Negotiation", date: "2026-11-12", owner: "jamie",
      body: "The team approved the scope. Procurement is reviewing the agreement." },
    { contact: "olivia", type: "email", title: "Proposal sent", date: "2026-11-09", owner: "jamie",
      body: "Shared the relaunch proposal with Olivia and the Northline marketing team." },
    { contact: "maya", type: "note", title: "Packaging brief received", date: "2026-11-16", owner: "nia",
      body: "The first run will cover three coffee blends. Maya will share print specs this week." },
    { contact: "ava", type: "deal", title: "Brand system moved to Won", date: "2026-11-13", owner: "alex",
      body: "Agreement signed. Kickoff is scheduled for next week." }
  ];
  return { contacts, deals, activities };
}

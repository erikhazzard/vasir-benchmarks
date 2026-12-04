"use strict";

const statuses = {
  Lead: "lavender",
  "In progress": "amber",
  Customer: "green",
};

const stages = {
  Discovery: "lavender",
  Qualified: "blue",
  Proposal: "amber",
  Won: "green",
};

const activityTypes = {
  Note: ["note", "lavender"],
  Email: ["mail", "blue"],
  Call: ["phone", "green"],
  Meeting: ["calendar", "amber"],
};

const contactsSeed = [
  ["ava", "Ava Thompson", "Design Director", "Forma Studio", "ava@forma.example", "Customer", "2026-11-16", "peach", "+1 202-555-0148", "New York, NY"],
  ["noah", "Noah Bennett", "Co-founder", "Northstar Labs", "noah@northstar.example", "In progress", "2026-11-15", "lavender", "+1 202-555-0151", "Boston, MA"],
  ["mia", "Mia Chen", "Head of Operations", "Juniper & Co.", "mia@juniper.example", "Lead", "2026-11-13", "mint", "+1 202-555-0127", "Portland, OR"],
  ["leo", "Leo Martinez", "Marketing Lead", "Fieldwork", "leo@fieldwork.example", "In progress", "2026-11-12", "blue", "+1 202-555-0104", "Austin, TX"],
  ["olivia", "Olivia Patel", "Founder", "Goodline", "olivia@goodline.example", "Customer", "2026-11-10", "pink", "+1 202-555-0141", "Brooklyn, NY"],
  ["ethan", "Ethan Brooks", "Partnerships Manager", "Slate Health", "ethan@slate.example", "Lead", "2026-11-09", "gold", "+1 202-555-0115", "Denver, CO"],
  ["isla", "Isla Williams", "Creative Director", "Common Thread", "isla@commonthread.example", "In progress", "2026-11-06", "lavender", "+1 202-555-0132", "Seattle, WA"],
  ["samir", "Samir Rao", "Managing Director", "Daybreak", "samir@daybreak.example", "Customer", "2026-11-05", "blue", "+1 202-555-0167", "Atlanta, GA"],
  ["zoe", "Zoe Rivera", "Studio Manager", "Assembly", "zoe@assembly.example", "Lead", "2026-11-04", "peach", "+1 202-555-0164", "Chicago, IL"],
  ["theo", "Theo Clarke", "Growth Lead", "Ridgeway", "theo@ridgeway.example", "In progress", "2026-11-03", "mint", "+1 202-555-0112", "Boulder, CO"],
  ["amara", "Amara Okafor", "VP of Operations", "Kindred Goods", "amara@kindred.example", "Customer", "2026-11-02", "gold", "+1 202-555-0157", "Philadelphia, PA"],
  ["luca", "Luca Rossi", "Head of Product", "Openlane", "luca@openlane.example", "Lead", "2026-10-29", "pink", "+1 202-555-0193", "San Diego, CA"],
].map(([id, name, role, company, email, status, updated, tone, phone, location]) => ({
  id, name, role, company, email, status, updated, tone, phone, location,
}));

const dealsSeed = [
  ["juniper", "Team onboarding", "mia", "Discovery", 4800, "2026-12-04"],
  ["slate", "Partnership pilot", "ethan", "Discovery", 7200, "2026-12-11"],
  ["assembly", "Studio subscription", "zoe", "Discovery", 3600, "2026-12-18"],
  ["fieldwork", "Customer research sprint", "leo", "Qualified", 8400, "2026-12-02"],
  ["common", "Workflow rollout", "isla", "Qualified", 9600, "2026-12-09"],
  ["ridgeway", "Growth team workspace", "theo", "Qualified", 5400, "2026-12-15"],
  ["northstar", "Annual workspace plan", "noah", "Proposal", 14400, "2026-11-27"],
  ["forma-extension", "Studio expansion", "ava", "Proposal", 6400, "2026-12-08"],
  ["forma", "Design team workspace", "ava", "Won", 12000, "2026-11-06"],
  ["goodline", "Launch support", "olivia", "Won", 7800, "2026-11-03"],
].map(([id, title, contactId, stage, value, close]) => ({ id, title, contactId, stage, value, close }));

const activitySeed = [
  { contactId: "ava", type: "Email", title: "Sent expansion proposal", date: "2026-11-16", body: "Shared pricing for adding the brand team to Forma’s workspace. Ava plans to review the proposal with finance this week." },
  { contactId: "ava", type: "Meeting", title: "Quarterly check-in", date: "2026-11-12", body: "Ava’s team is using the workspace for all new client projects. We discussed bringing in six more teammates next month." },
  { contactId: "ava", type: "Note", title: "Design team workspace signed", date: "2026-11-06", body: "Forma signed an annual plan for the design team. Ava will be the primary point of contact for onboarding." },
  { contactId: "noah", type: "Email", title: "Sent annual plan estimate", date: "2026-11-15", body: "Noah will compare the annual plan with their current monthly spend before the next call." },
  { contactId: "mia", type: "Call", title: "Introductory call", date: "2026-11-13", body: "Mia is looking for a shared workspace for the operations team. Follow up with a short demo." },
  { contactId: "leo", type: "Meeting", title: "Discussed research timeline", date: "2026-11-12", body: "The team wants to start its customer interviews early next month." },
];

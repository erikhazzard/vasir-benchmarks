"use strict";

const TEAM = [
  { id: "jamie", name: "Jamie Parker", role: "Account executive", photo: 9 },
  { id: "maya", name: "Maya Brooks", role: "Sales lead", photo: 10 },
  { id: "ben", name: "Ben Ellis", role: "Sales associate", photo: 11 }
];
const STATUSES = ["Customer", "Prospect", "Lead"];
const STAGES = ["Discovery", "Qualified", "Proposal", "Won"];
const COMPANIES = [
  ["Layers", "layers", "#7659c9"], ["Orbit", "orbit", "#ee7250"],
  ["Spherule", "sphere", "#3679d5"], ["Mintlane", "leaves", "#158773"],
  ["Catalog", "catalog", "#8861cc"], ["Quotient", "quotient", "#d9823a"],
  ["Capsule", "capsule", "#5780c3"], ["Luminous", "beams", "#b75679"],
  ["Outline", "outline", "#53766b"], ["Pinnacle", "peaks", "#5460a5"],
  ["Fable", "fable", "#b97a3d"], ["Forma", "forma", "#be646c"]
];
const PEOPLE = [
  ["Sofia Bennett", "Head of Design", 0, "Customer"],
  ["Marcus Reed", "Co-founder", 1, "Prospect"],
  ["Emily Chen", "VP of Marketing", 2, "Lead"],
  ["Oliver Hayes", "Operations Director", 3, "Customer"],
  ["Amara Lewis", "Product Lead", 4, "Prospect"],
  ["Arjun Patel", "Head of Growth", 5, "Lead"],
  ["Clara Fischer", "Creative Director", 6, "Customer"],
  ["Daniel Park", "Strategy Lead", 7, "Prospect"],
  ["Elena Rossi", "Account Director", 8, "Customer"],
  ["Jonah Miles", "Partnerships Lead", 9, "Lead"],
  ["Priya Shah", "Studio Director", 10, "Prospect"],
  ["Theo Lane", "Founder", 11, "Customer"],
  ["Natalie Fox", "Design Manager", 0, "Prospect"],
  ["Owen Bell", "Head of Sales", 1, "Lead"],
  ["Tessa Moore", "Brand Director", 2, "Customer"],
  ["Oscar Holt", "Procurement Lead", 3, "Prospect"],
  ["Avery Blake", "Product Designer", 4, "Lead"],
  ["Riya Mehta", "Revenue Director", 5, "Customer"],
  ["Max Rivera", "Client Partner", 6, "Prospect"],
  ["Grace Kim", "Managing Director", 7, "Lead"],
  ["Ada Walsh", "Operations Lead", 8, "Customer"],
  ["Miles Stone", "Strategy Director", 9, "Prospect"],
  ["Alex Novak", "Studio Manager", 10, "Lead"],
  ["Sam Cole", "Commercial Lead", 11, "Customer"]
];
function dateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}
function makeWorkspace() {
  const notes = [
    "The design team is planning its next rollout. Send Sofia the onboarding outline before the next review.",
    "Marcus is comparing options for the expansion. He wants to review pricing with his co-founder.",
    "Emily asked for a short overview she can share at the next marketing planning session.",
    "Oliver confirmed the implementation schedule and will introduce the operations team.",
    "Amara is mapping out a pilot for her product group. Follow up after their planning meeting.",
    "Arjun is gathering requirements for the growth team’s next quarter."
  ];
  const contacts = PEOPLE.map(([name, role, companyIndex, status], i) => {
    const company = COMPANIES[companyIndex][0];
    const touched = dateOffset(-Math.floor(i * .8));
    return {
      id: "person-" + (i + 1), name, role, company, status, owner: TEAM[i % 3].id,
      email: name.toLowerCase().split(" ")[0] + "@" + company.toLowerCase() + ".example",
      phone: "+1 (415) 555-" + String(100 + i).padStart(4, "0"),
      location: ["San Francisco, CA", "New York, NY", "Seattle, WA", "Austin, TX", "Chicago, IL", "Boston, MA"][i % 6],
      photo: i < 9 ? i : null, starred: [0, 3, 5, 8].includes(i),
      created: dateOffset(-40 - i), lastContact: touched,
      activity: [
        { type: "Call", text: notes[i] || "Reviewed current priorities and agreed to reconnect after the next team meeting.", date: touched, author: TEAM[i % 3].name },
        { type: "Created", text: "Added to the contact directory.", date: dateOffset(-40 - i), author: TEAM[i % 3].name }
      ]
    };
  });
  const deals = [
    ["Design team expansion",0,18000,2,12], ["Studio pilot",1,8500,0,28], ["Marketing workspace",2,12500,1,22],
    ["Annual renewal",3,24000,3,-4], ["Product team rollout",4,16000,1,17], ["Growth partnership",5,9500,0,35],
    ["Creative services",6,21000,2,8], ["Strategy workshop",7,6500,0,25], ["Enterprise onboarding",8,28000,3,-6],
    ["Partner program",9,14500,1,19], ["Studio expansion",10,11000,2,10], ["Workspace renewal",11,19500,3,-2]
  ].map(([name, i, value, stage, days], index) => ({
    id: "deal-" + (index+1), name, contact: contacts[i].id, value, stage: STAGES[stage], close: dateOffset(days)
  }));
  return { contacts, deals, recent: ["person-1", "person-3", "person-2"] };
}

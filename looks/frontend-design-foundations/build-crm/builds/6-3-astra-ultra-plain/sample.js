const owners = [
  {name:'Alex Morgan', photo:'u12'},
  {name:'Jamie Lee', photo:'u9'},
  {name:'Ryan Cooper', photo:'men4'},
  {name:'Maya Patel', photo:'women8'}
];
const companies = {
  Figma:'figma', Linear:'linear-icon', Notion:'notion-icon', Slack:'slack-icon', Stripe:'stripe',
  Dropbox:'dropbox', Airbnb:'airbnb-icon', Vercel:'vercel-icon', Webflow:'webflow', Loom:'loom-icon',
  Shopify:'shopify', Asana:'asana-icon', Miro:'miro-icon', Airtable:'airtable', GitHub:'github-icon',
  Intercom:'intercom-icon', Spotify:'spotify-icon', Zendesk:'zendesk-icon', Dribbble:'dribbble-icon',
  Framer:'framer', HubSpot:'hubspot', Discord:'discord-icon', ClickUp:'clickup-icon', Zapier:'zapier-icon',
  Mailchimp:'mailchimp-freddie', Trello:'trello', Atlassian:'atlassian', CodePen:'codepen-icon',
  Pinterest:'pinterest', GitLab:'gitlab-icon'
};
const statuses = ['Lead','Prospect','Customer'];
const stages = ['Discovery','Qualified','Proposal','Negotiation','Won','Lost'];
const day = 86400000;
function dateKey(value = Date.now()) {
  const d = new Date(value);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function sampleData(){
  const now = Date.now();
  const daysFromNow = n => dateKey(now + n*day);
  const names = ['Sarah Mitchell','James Wilson','Emily Chen','Marcus Johnson','Olivia Bennett','Noah Davis','Amara Brooks','Lucas Hayes','Ethan Turner','Mia Edwards','Jack Parker','Ava Gomez','Henry Foster','Clara Woods','Leo Sullivan','Hannah Park','Daniel James','Sophie Ford','Jordan Williams','Nina Carter','Liam Reed','Grace Lin','Owen Porter','Isabella Moore','Nathan Adams','Zoe Campbell','Julian Scott','Chloe Nguyen','Theo Young','Avery Evans','Isaac Thompson','Lucia Perez','David Cooper','Rachel Hall','Andre Harris','Leah Shah','Sam Howard','Alice Rogers','Chris Taylor','Ella Kim'];
  const photos = 'u1 u4 women26 u6 u5 u25 u31 u2 u17 u19 u22 u29 u30 u11 u32 women17 men10 women3 men30 u13 men1 women2 men40 u23 men22 women36 men9 women27 men33 women23 men38 women4 men20 women19 men5 women24 men29 women14 men7 women5'.split(' ');
  const first = 'Aiden Stella Charlie Max Evelyn Kate Anthony Brooke Cameron Miles Isabelle Finley Aria Henry Dev Leah Helen Joseph Paul Annika Amir Abby Alexander Frances Tessa Jude Oliver Nathan'.split(' ');
  const last = 'Lee Lewis Murphy Shah Green Davis Foster Collins Williams Rossi Martinez Anderson Nguyen Wright Walker Wilson Thomas Cooper Miller Choi Gray Scott Patel Hill Sanchez Garcia Baker Fitzgerald'.split(' ');
  const roles = ['Head of Marketing','VP of Sales','Product Manager','Co-Founder','Design Director','Head of Growth','VP of Operations','CEO','Engineering Manager','Marketing Director','Product Designer','Account Executive','Sales Manager','Head of Product','CTO','Director of Sales'];
  const cities = ['San Francisco, CA','New York, NY','Seattle, WA','Austin, TX','Portland, OR','Chicago, IL','Los Angeles, CA','Miami, FL','Denver, CO','Boston, MA'];
  const domains = {Notion:'so', Linear:'app', Framer:'com', Loom:'com',CodePen:'io'};
  const statusOrder = [2,0,1,2,0,1,2,0,1,0,2,1,0,2];
  const remaining = [96,64,88];
  const contacts = [];
  for (let i=0; i<248; i++){
    const name = names[i] || first[i%first.length]+' '+last[(i*5+Math.floor(i/first.length))%last.length];
    const company = Object.keys(companies)[(i+Math.floor(i/30)*7)%30];
    const email = (i<40?name.split(' ')[0]:name.replace(' ','.')).toLowerCase()+'@'+company.toLowerCase()+'.'+(domains[company]||'com');
    let group = statusOrder[i%statusOrder.length];
    while (!remaining[group]) group = (group+1)%3;
    remaining[group]--;
    const touched = now - ([12,45,120,240,1440,1680,2880,3000,4320,4600][i] || (i*.38)*1440)*60000;
    const added = Math.min(touched-day*6,now-day*(i*.85+(i%7)*8+9));
    const notes = ['Interested in expanding the team plan. Send pricing for 25 additional seats.','Shared a short overview and asked about the timeline for a new workspace.','Discussed reporting requirements and the approval process for the pilot.','Reviewed the renewal timeline with the operations team.','Requested a follow-up call to discuss onboarding and team training.','Agreed to evaluate a two-week trial with the sales team.'];
    const activity = [
      {kind:['Email','Call','Meeting'][i%3], text:notes[i%notes.length], time:touched},
      {kind:'Note',text:['Prefers email for project updates. The finance team signs off on larger purchases.','Met at the sales summit. Interested in simplifying lead management.','Include the operations team when scheduling a walkthrough.'][i%3],time:touched-2*day},
      {kind:['Meeting','Email','Call'][i%3], text:['Walked through the reporting dashboard and team permissions.','Sent an introductory email with a link to the product overview.','Discussed goals for the next quarter.'][i%3],time:touched-4*day}
    ];
    contacts.push({id:i+1,name,role:roles[i%roles.length],company,email,photo:photos[i],phone:'+1 ('+[415,212,206,512,503,312,213,305,303,617][i%10]+') 555-01'+String((Math.floor(i/10)*17+23)%100).padStart(2,'0'),location:cities[i%cities.length],status:statuses[group],owner:[0,1,2,0,3,1,2,3,0,1,2][i%11],added,touched,activity});
  }
  const deals = [
    [2,'Sales team onboarding',12000,0,12],[6,'Business plan',8600,0,17],[8,'Platform rollout',18000,0,23],
    [3,'Enterprise pilot',24500,1,14],[5,'Design team seats',9250,1,19],[9,'Growth subscription',14800,1,25],
    [1,'Workspace expansion',16500,2,6],[10,'Team license',7200,2,8],[11,'Annual renewal',36000,2,15],
    [7,'Global rollout',52000,3,2],[12,'Premium support',7800,3,4],
    [4,'Annual contract',28000,4,-3],[14,'Platform subscription',16200,4,-8]
  ].map(([contact,title,value,stage,days],i)=>({id:301+i, contact,title,value,stage:stages[stage],close:daysFromNow(days),owner:contacts[contact-1].owner}));
  const tasks = [
    ['Send pricing for 25 more seats',1,0],['Follow up on business plan',6,0],['Confirm team size and timeline',2,1],
    ['Schedule a pilot kickoff',3,1],['Review global rollout terms',7,2],['Prepare onboarding walkthrough',5,3],
    ['Check in with the finance team',1,5],['Share renewal paperwork',11,7],['Send product overview',2,-1,true],
    ['Walk through team permissions',1,-4,true]
  ].map(([title,contact,n,done=false],i)=>({id:401+i,title,contact,due:daysFromNow(n),owner:contacts[contact-1].owner,done}));
  return {contacts,deals,tasks,seen:false,columns:['company','email','status','touched','owner']};
}

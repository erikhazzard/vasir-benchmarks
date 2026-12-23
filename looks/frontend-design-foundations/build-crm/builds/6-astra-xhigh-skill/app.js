/* Gather: browser-local CRM. Classic script and relative assets support file://. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const iconPaths = {
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
    columns:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16M3 9h18"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
    sprout:'<path d="M12 21v-8M12 16C5 17 2 12 3 7c6 0 10 3 9 9Zm0-4C11 6 15 3 21 3c0 6-3 9-9 9Z"/>',
    chevrons:'<path d="m8 9 4-4 4 4m-8 6 4 4 4-4"/>',
    'chevron-right':'<path d="m9 5 7 7-7 7"/>',
    'chevron-left':'<path d="m15 5-7 7 7 7"/>',
    'chevron-down':'<path d="m6 9 6 6 6-6"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 8.5a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4m0 3h.01"/>',
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    filter:'<path d="M4 7h16M7 12h10m-7 5h4"/>',
    sort:'<path d="M8 4v16m-4-4 4 4 4-4m4-12v16m-4-16 4-4 4 4"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone:'<path d="M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2Z"/>',
    pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    note:'<path d="M14 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9M14 3v7h7l-7-7ZM7 14h10M7 17h7"/>',
    edit:'<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14Z"/>',
    briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12a20 20 0 0 0 18 0m-9 0v4"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    flag:'<path d="M5 21V3c5-4 9 4 14 0v10c-5 4-9-4-14 0"/>',
    external:'<path d="M14 3h7v7M10 14 21 3M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>',
    heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>'
  };
  const icon = (name, size='') => `<svg class="ui-icon${size?` ui-icon--${size}`:''}" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name] || iconPaths.note}</svg>`;
  const initials = name => String(name).split(/\s+/).filter(Boolean).map(n=>n[0]).slice(0,2).join('').toUpperCase();
  const avatar = (name, color='sage', size='') => `<span class="ui-avatar ui-avatar--${color}${size ? ` ui-avatar--${size}` : ''}" aria-hidden="true">${escapeHTML(initials(name))}</span>`;
  const money = number => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(number);
  const shortMoney = number => number >= 1000 ? `$${(number/1000).toFixed(number%1000 ? 1 : 0)}k` : money(number);
  const badge = status => `<span class="ui-badge ui-badge--${status.toLowerCase()}">${escapeHTML(status)}</span>`;
  const team = {jamie:{name:'Jamie Lee',color:'sand',role:'Account executive'},alex:{name:'Alex Rivera',color:'sage',role:'Sales lead'},sam:{name:'Sam Taylor',color:'blue',role:'Account executive'}};
  const stages = ['New lead','Discovery','Proposal','Negotiation','Won'];
  const stageClass = ['new','discovery','proposal','negotiation'];
  const colors = ['peach','sage','blue','sand','rose'];
  const rawContacts = [
    ['Maya Chen','Forma','Head of Growth','maya@forma.example','Prospect',0,'jamie','San Francisco, CA',true],
    ['Alex Morgan','Layers','Co-founder & CEO','alex@layers.example','Customer',1,'alex','Brooklyn, NY',true],
    ['Sophie Laurent','Wildflower','Creative Director','sophie@wildflower.example','Partner',2,'jamie','Austin, TX',false],
    ['James Okafor','Orbit','VP of Operations','james@orbit.example','Prospect',3,'sam','Chicago, IL',true],
    ['Emma Wilson','Northstar','Founder','emma@northstar.example','Customer',1,'alex','Portland, OR',false],
    ['Noah Williams','Sonder','Head of Product','noah@sonder.example','Prospect',8,'jamie','Denver, CO',false],
    ['Olivia Martinez','Luma','Marketing Director','olivia@luma.example','Customer',4,'sam','Los Angeles, CA',false],
    ['Daniel Kim','Fable','Co-founder','daniel@fable.example','Partner',5,'jamie','Seattle, WA',false],
    ['Isabel Torres','Goodkind','Partnerships Lead','isabel@goodkind.example','Prospect',9,'alex','Miami, FL',false],
    ['Theo Bennett','Fieldwork','Founder','theo@fieldwork.example','Customer',2,'sam','Boston, MA',true],
    ['Amara Johnson','Kinfolk','Head of Sales','amara@kinfolk.example','Prospect',12,'jamie','Atlanta, GA',false],
    ['Lucas Rossi','Common Ground','Managing Director','lucas@commonground.example','Partner',3,'alex','San Diego, CA',false],
    ['Lily Nguyen','Daybreak','Operations Lead','lily@daybreak.example','Customer',6,'jamie','Oakland, CA',false],
    ['Ethan Clark','Morrow','CEO','ethan@morrow.example','Prospect',4,'sam','Nashville, TN',false],
    ['Zara Ahmed','Sunday','Brand Director','zara@sunday.example','Customer',2,'alex','New York, NY',true],
    ['Leo Anderson','Evergreen','Co-founder','leo@evergreen.example','Prospect',8,'jamie','Boulder, CO',false],
    ['Grace Park','Kindred','Product Lead','grace@kindred.example','Partner',10,'sam','San Jose, CA',false],
    ['Mateo Silva','Outline','Founder','mateo@outline.example','Prospect',1,'alex','Dallas, TX',false],
    ['Ruby Thompson','Gathered','Marketing Lead','ruby@gathered.example','Customer',3,'jamie','Minneapolis, MN',false],
    ['Finn O’Brien','Hearth','CEO','finn@hearth.example','Prospect',14,'sam','Philadelphia, PA',false],
    ['Ava Patel','Terrain','Head of Partnerships','ava@terrain.example','Partner',2,'alex','Raleigh, NC',false],
    ['Oscar Brooks','Open House','Founder','oscar@openhouse.example','Customer',5,'jamie','Salt Lake City, UT',false],
    ['Freya Davis','Studio Eight','Managing Partner','freya@studioeight.example','Prospect',6,'sam','Charleston, SC',false],
    ['Ben Carter','Meadow','Growth Lead','ben@meadow.example','Prospect',3,'alex','Phoenix, AZ',false]
  ];
  const seed = {
    version:1,
    contacts:rawContacts.map((c,i)=>({id:`c${i+1}`,name:c[0],company:c[1],role:c[2],email:c[3],status:c[4],days:c[5],owner:c[6],location:c[7],starred:c[8],color:colors[i%5],phone:`+1 (415) 555-${String(100+i).padStart(4,'0')}`,created:'October 12, 2026',notes:[]})),
    deals:[
      {id:'d1',name:'Brand & growth retainer',contact:'c1',value:24000,stage:'Proposal',close:'2026-11-27',owner:'jamie'},
      {id:'d2',name:'Website redesign',contact:'c6',value:18000,stage:'Discovery',close:'2026-12-05',owner:'jamie'},
      {id:'d3',name:'Launch campaign',contact:'c4',value:32000,stage:'Negotiation',close:'2026-11-24',owner:'sam'},
      {id:'d4',name:'Content partnership',contact:'c9',value:12000,stage:'New lead',close:'2026-12-12',owner:'alex'},
      {id:'d5',name:'Sales enablement',contact:'c11',value:16500,stage:'Discovery',close:'2026-12-08',owner:'jamie'},
      {id:'d6',name:'Product storytelling',contact:'c14',value:22000,stage:'Proposal',close:'2026-11-30',owner:'sam'},
      {id:'d7',name:'Q1 creative retainer',contact:'c16',value:36000,stage:'New lead',close:'2026-12-18',owner:'jamie'},
      {id:'d8',name:'Brand identity',contact:'c18',value:15000,stage:'Discovery',close:'2026-12-04',owner:'alex'},
      {id:'d9',name:'Growth strategy sprint',contact:'c20',value:8500,stage:'New lead',close:'2026-12-15',owner:'sam'},
      {id:'d10',name:'Customer experience',contact:'c24',value:19500,stage:'Negotiation',close:'2026-11-28',owner:'alex'},
      {id:'d11',name:'Annual creative partnership',contact:'c2',value:48000,stage:'Won',close:'2026-11-16',owner:'alex'},
      {id:'d12',name:'Brand refresh',contact:'c5',value:18000,stage:'Won',close:'2026-11-12',owner:'alex'}
    ],
    tasks:[
      {id:'t1',title:'Follow up on the proposal',contact:'c1',time:'10:00 AM',done:false},
      {id:'t2',title:'Send the project outline',contact:'c4',time:'1:30 PM',done:false},
      {id:'t3',title:'Check in after the demo',contact:'c6',time:'3:00 PM',done:false}
    ],
    events:[]
  };
  const STORAGE_KEY='gather-crm-v1';
  let db=structuredClone(seed), storageAvailable=true;
  try{
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
    if(saved?.version===1 && Array.isArray(saved.contacts) && Array.isArray(saved.deals) && Array.isArray(saved.tasks) && Array.isArray(saved.events) && saved.contacts.every(c=>c.id&&c.name&&team[c.owner]&&['Prospect','Customer','Partner'].includes(c.status)) && saved.deals.every(d=>stages.includes(d.stage)&&Number.isFinite(d.value)&&saved.contacts.some(c=>c.id===d.contact))) db=saved;
    localStorage.setItem(STORAGE_KEY,JSON.stringify(db));
  }catch{storageAvailable=false;}
  const ui={query:'',tab:'All contacts',owner:'all',recency:'all',page:1,sort:'default',filters:false,selected:new Set(),view:'all',dealQuery:'',dealOwner:'all',activityTab:'All activity',activityContact:null};
  let modalTrigger=null,keyboardInput=false,toastTimer,activeRoute='',draggedDeal=null;
  function persist(){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(db));storageAvailable=true;}catch{storageAvailable=false;}
    $('#storage-status').innerHTML=storageAvailable?'<span class="crm-footer__dot"></span>Saved on this device':'Changes last for this session';
    if(!storageAvailable) toast('Browser storage is unavailable. Keep this tab open to retain your changes.');
  }
  function toast(message){
    clearTimeout(toastTimer);
    const el=$('#toast');el.innerHTML=`${icon('check')}<span>${escapeHTML(message)}</span><button class="ui-toast__close" data-action="close-toast" aria-label="Dismiss notification">${icon('close')}</button>`;el.hidden=false;
    toastTimer=setTimeout(()=>{el.hidden=true;},6500);
  }
  const findContact=id=>db.contacts.find(c=>c.id===id);
  const findDeal=id=>db.deals.find(d=>d.id===id);
  const ownerOptions = selected => Object.entries(team).map(([id,p])=>`<option value="${id}" ${selected===id?'selected':''}>${escapeHTML(p.name)}</option>`).join('');
  const stageOptions = selected => stages.map(s=>`<option ${s===selected?'selected':''}>${s}</option>`).join('');
  const dateLabel = value => new Date(`${value}T12:00:00`).toLocaleDateString('en-US',{month:'short',day:'numeric'});
  const contactAge = c => c.days===0?'Today':c.days===1?'Yesterday':`${c.days} days ago`;
  const eventTime = value => new Date(value).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  const newID = prefix => `${prefix}${Date.now()}${Math.random().toString(36).slice(2,6)}`;
  function hydrateIcons(root=document){$$('[data-icon]',root).forEach(el=>{el.innerHTML=icon(el.dataset.icon);});}
  function trackEvent(type,title,contact,body=''){db.events.unshift({id:newID('e'),type,title,contact,body,date:new Date().toISOString()});}
  function updateShell(page,contact){
    $('#nav-contact-count').textContent=db.contacts.length;
    $('#nav-deal-count').textContent=db.deals.filter(d=>d.stage!=='Won').length;
    const current=page==='pipeline'?'pipeline':(ui.view==='all'?'contacts':ui.view);
    $$('.crm-nav__link').forEach(link=>{const selected=link.dataset.nav===current;link.classList.toggle('is-current',selected);if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
    $('#breadcrumb').innerHTML=`<span class="crm-breadcrumb__parent">Workspace</span><span class="crm-breadcrumb__separator">${icon('chevron-right')}</span>${contact?`<a href="#contacts">Contacts</a><span>${icon('chevron-right')}</span><span class="crm-breadcrumb__current">${escapeHTML(contact.name)}</span>`:`<span>${page==='pipeline'?'Deals pipeline':'Contacts'}</span>`}`;
    document.title=`${contact?.name||(page==='pipeline'?'Deals pipeline':'Contacts')} · Gather`;
    $('#storage-status').innerHTML=storageAvailable?'<span class="crm-footer__dot"></span>Saved on this device':'Changes last for this session';
  }
  function route(){
    const [path,queryString='']=(location.hash.slice(1)||'contacts').split('?');
    const previous=activeRoute;activeRoute=path;
    if(path==='pipeline'){updateShell('pipeline');renderPipeline();}
    else if(path.startsWith('contact/')){
      const contact=findContact(path.slice(8));
      if(contact){if(ui.activityContact!==contact.id){ui.activityTab='All activity';ui.activityContact=contact.id;}updateShell('contacts',contact);renderContact(contact);}
      else{$('#main').innerHTML=`<div class="ui-empty"><h1 class="ui-empty__title">This contact isn’t in your workspace</h1><p class="ui-empty__text">Return to your contacts to find the right person.</p><a class="ui-button" href="#contacts">View contacts</a></div>`;}
    }else{
      const nextView=new URLSearchParams(queryString).get('view')||'all';
      if(nextView!==ui.view){ui.query='';ui.tab='All contacts';ui.owner='all';ui.recency='all';ui.page=1;ui.selected.clear();}
      ui.view=['all','mine','followup','starred'].includes(nextView)?nextView:'all';
      updateShell('contacts');renderContacts();
    }
    closeNavigation();
    if(previous&&previous!==path){window.scrollTo(0,0);$('#main').focus({preventScroll:true});}
  }
  function summaryStat(value,label){return `<div class="relationship-summary__stat"><span class="relationship-summary__value">${value}</span><span class="relationship-summary__label">${label}</span></div>`;}
  function renderContacts(){
    const titles={all:'Contacts',mine:'Assigned to me',followup:'Needs a follow-up',starred:'Starred contacts'};
    const descriptions={all:'A little context. A stronger connection.',mine:'Your relationships, all in one place.',followup:'A thoughtful check-in can make all the difference.',starred:'Keep your most important connections close.'};
    $('#main').innerHTML=`<section class="page-heading"><div><h1 class="page-heading__title">${titles[ui.view]}</h1><p class="page-heading__description">${descriptions[ui.view]}</p></div><div class="page-heading__actions"><span class="page-heading__export"><button class="ui-button" data-action="export">${icon('download')}Export</button></span><button class="ui-button ui-button--primary" data-action="add-contact">${icon('plus')}Add contact</button></div></section>
      <div class="relationship-summary" aria-label="Relationship summary">${summaryStat(db.contacts.length,'people in your network')}<span class="relationship-summary__divider"></span>${summaryStat(db.contacts.filter(c=>c.status==='Customer').length,'happy customers')}<span class="relationship-summary__divider"></span>${summaryStat(db.contacts.filter(c=>c.days>=7).length,'ready for a follow-up')}<div class="relationship-summary__team"><div class="relationship-summary__faces">${avatar('Jamie Lee','sand','overlap')}${avatar('Alex Rivera','sage','overlap')}${avatar('Sam Taylor','blue','overlap')}</div><div class="relationship-summary__team-copy"><strong class="relationship-summary__team-title">Better, together.</strong>Your team of 3</div></div></div>
      <div class="directory-layout"><section class="contact-directory" aria-label="Contact directory"><div id="contact-tabs"></div><div class="directory-toolbar"><label class="ui-search">${icon('search')}<input class="ui-search__input" id="contact-search" type="search" placeholder="Search people or companies…" aria-label="Search contacts" value="${escapeHTML(ui.query)}"><kbd class="ui-search__key">/</kbd></label><div class="directory-toolbar__actions"><button class="ui-button" data-action="filters" aria-expanded="${ui.filters}" aria-controls="directory-filters">${icon('filter')}Filters${ui.owner!=='all'||ui.recency!=='all'?' · On':''}</button><button class="ui-icon-button" data-action="sort" aria-label="Sort contacts by name ${ui.sort==='asc'?'Z to A':'A to Z'}" title="Sort by name">${icon('sort')}</button></div></div>
      <div class="directory-filters" id="directory-filters" ${ui.filters?'':'hidden'}><label class="ui-field ui-field--filter"><span class="ui-field__label">Contact owner</span><select class="ui-field__input" id="owner-filter"><option value="all">Everyone</option>${ownerOptions(ui.owner)}</select></label><label class="ui-field ui-field--filter"><span class="ui-field__label">Last contacted</span><select class="ui-field__input" id="recency-filter"><option value="all" ${ui.recency==='all'?'selected':''}>Any time</option><option value="recent" ${ui.recency==='recent'?'selected':''}>This week</option><option value="due" ${ui.recency==='due'?'selected':''}>7+ days ago</option></select></label><button class="ui-button ui-button--quiet" data-action="clear-filters">Reset</button></div>
      <div id="contact-results"></div></section><aside class="focus-rail" aria-label="Follow-ups and team activity">${renderRail()}</aside></div>`;
    renderContactResults();
  }
  function filteredContacts(){
    const query=ui.query.trim().toLowerCase();
    let results=db.contacts.filter(c=>(ui.view!=='mine'||c.owner==='jamie')&&(ui.view!=='followup'||c.days>=7)&&(ui.view!=='starred'||c.starred)&&(ui.tab==='All contacts'||c.status===ui.tab.slice(0,-1))&&(ui.owner==='all'||c.owner===ui.owner)&&(ui.recency==='all'||(ui.recency==='recent'?c.days<7:c.days>=7))&&(!query||[c.name,c.company,c.email,c.role].some(v=>v.toLowerCase().includes(query))));
    if(ui.sort!=='default')results.sort((a,b)=>a.name.localeCompare(b.name)*(ui.sort==='asc'?1:-1));
    return results;
  }
  function renderContactResults(){
    const baseContacts=db.contacts.filter(c=>(ui.view!=='mine'||c.owner==='jamie')&&(ui.view!=='followup'||c.days>=7)&&(ui.view!=='starred'||c.starred));
    $('#contact-tabs').innerHTML=`<div class="ui-tabs" aria-label="Filter contacts by relationship">${['All contacts','Customers','Prospects','Partners'].map(tab=>`<button class="ui-tabs__button${ui.tab===tab?' is-current':''}" data-action="contact-tab" data-tab="${tab}" aria-pressed="${ui.tab===tab}">${tab}<span class="ui-tabs__count">${tab==='All contacts'?baseContacts.length:baseContacts.filter(c=>c.status===tab.slice(0,-1)).length}</span></button>`).join('')}</div>`;
    const results=filteredContacts();const pages=Math.max(1,Math.ceil(results.length/8));ui.page=Math.min(ui.page,pages);const start=(ui.page-1)*8;const visible=results.slice(start,start+8);
    const allSelected=visible.length>0&&visible.every(c=>ui.selected.has(c.id));
    let html=ui.selected.size?`<div class="directory-selection"><span>${ui.selected.size} contact${ui.selected.size===1?'':'s'} selected</span><div><button class="ui-button ui-button--quiet" data-action="export">${icon('download')}Export selected</button><button class="ui-icon-button" data-action="clear-selection" aria-label="Clear selection">${icon('close')}</button></div></div>`:'';
    if(!results.length){html+=`<div class="ui-empty">${icon('search')}<h2 class="ui-empty__title">No contacts match this view</h2><p class="ui-empty__text">Try a different name or company, or reset your filters to see more people.</p><button class="ui-button" data-action="clear-filters">Reset search and filters</button></div>`;}
    else{
      html+=`<div class="contact-table__scroll" tabindex="0" role="region" aria-label="Contacts table"><table class="contact-table"><thead><tr><th class="contact-table__heading contact-table__heading--check" scope="col"><label class="contact-table__check-label"><input type="checkbox" id="select-page" aria-label="Select all contacts on this page" ${allSelected?'checked':''}></label></th><th class="contact-table__heading" scope="col" ${ui.sort!=='default'?`aria-sort="${ui.sort==='asc'?'ascending':'descending'}"`:''}><button class="contact-table__sort" data-action="sort">Name ${icon('chevron-down')}</button></th><th class="contact-table__heading" scope="col">Company</th><th class="contact-table__heading" scope="col">Relationship</th><th class="contact-table__heading" scope="col">Last contact</th><th class="contact-table__heading contact-table__owner-column" scope="col">Owner</th></tr></thead><tbody>${visible.map(c=>`<tr class="contact-table__row${ui.selected.has(c.id)?' is-selected':''}"><td class="contact-table__cell"><label class="contact-table__check-label"><input type="checkbox" data-select-contact="${c.id}" aria-label="Select ${escapeHTML(c.name)}" ${ui.selected.has(c.id)?'checked':''}></label></td><td class="contact-table__cell"><a class="contact-table__person" href="#contact/${c.id}">${avatar(c.name,c.color)}<span><span class="contact-table__name">${escapeHTML(c.name)}</span><span class="contact-table__email">${escapeHTML(c.email)}</span></span></a></td><td class="contact-table__cell"><span class="contact-table__company"><span class="company-mark" aria-hidden="true">${escapeHTML(c.company[0])}</span>${escapeHTML(c.company)}</span></td><td class="contact-table__cell">${badge(c.status)}</td><td class="contact-table__cell"><span class="contact-table__date${c.days>=7?' contact-table__date--due':''}">${contactAge(c)}</span></td><td class="contact-table__cell contact-table__owner-column"><span title="${team[c.owner].name}" aria-label="${team[c.owner].name}">${avatar(team[c.owner].name,team[c.owner].color,'small')}</span></td></tr>`).join('')}</tbody></table></div>
      <div class="directory-pagination"><span>Showing ${start+1}–${Math.min(start+8,results.length)} of ${results.length} contacts</span><div class="directory-pagination__buttons"><button class="ui-icon-button" data-action="page" data-page="${ui.page-1}" aria-label="Previous page" ${ui.page===1?'disabled':''}>${icon('chevron-left')}</button>${Array.from({length:pages},(_,i)=>`<button class="directory-pagination__page${ui.page===i+1?' is-current':''}" data-action="page" data-page="${i+1}" aria-label="Page ${i+1}" ${ui.page===i+1?'aria-current="page"':''}>${i+1}</button>`).join('')}<button class="ui-icon-button" data-action="page" data-page="${ui.page+1}" aria-label="Next page" ${ui.page===pages?'disabled':''}>${icon('chevron-right')}</button></div></div>`;
    }
    $('#contact-results').innerHTML=html;
    const pageBox=$('#select-page');if(pageBox)pageBox.indeterminate=!allSelected&&visible.some(c=>ui.selected.has(c.id));
  }
  function renderRail(){
    const pending=db.tasks.filter(t=>!t.done),completed=db.tasks.length-pending.length;
    return `<section><div class="focus-rail__heading"><h2 class="focus-rail__title">Today’s focus</h2><span class="focus-rail__count">${pending.length} to do</span></div><p class="focus-rail__subtitle">A few small steps forward.</p><div>${pending.length?pending.slice(0,3).map((t,i)=>{const c=findContact(t.contact);return `<div class="focus-task"><label class="focus-task__check"><input type="checkbox" data-complete-task="${t.id}" aria-label="Complete: ${escapeHTML(t.title)}"></label><div><p class="focus-task__title">${escapeHTML(t.title)}</p><a class="focus-task__person" href="#contact/${c.id}">${escapeHTML(c.name)} · ${escapeHTML(c.company)}</a><span class="focus-task__time${i>0?' focus-task__time--later':''}">${icon('clock','small')}${t.time}</span></div></div>`;}).join(''):`<div class="ui-empty">${icon('check')}<h3 class="ui-empty__title">A little more breathing room.</h3><p class="ui-empty__text">You’ve completed all ${completed} follow-ups for today.</p></div>`}</div><div class="focus-rail__all-tasks"><button class="ui-button ui-button--quiet" data-action="tasks">${completed?'View completed tasks':'View all tasks'} ${icon('arrow')}</button></div></section>
      <section class="team-activity"><h2 class="focus-rail__title">Around the team</h2><div class="team-activity__list">${renderTeamEvents()}</div><div class="relationship-note"><div class="relationship-note__icon">${icon('sprout')}</div><h3 class="relationship-note__title">Good things take a little tending.</h3><p class="relationship-note__text">${db.contacts.filter(c=>c.days>=7).length} people haven’t heard from you in a week. Make their day with a hello.</p></div></section>`;
  }
  function renderTeamEvents(){
    const recent=db.events.slice(0,2).map(e=>{const c=findContact(e.contact);return `<div class="team-activity__item">${avatar('Jamie Lee','sand','small')}<div class="team-activity__text"><strong class="team-activity__name">You</strong> ${escapeHTML(e.title.toLowerCase())}${c?` for <a class="team-activity__link" href="#contact/${c.id}">${escapeHTML(c.name)}</a>`:''}<span class="team-activity__time">Just now</span></div></div>`;}).join('');
    return recent+`<div class="team-activity__item">${avatar('Alex Rivera','sage','small')}<div class="team-activity__text"><strong class="team-activity__name">Alex</strong> won a deal with <a class="team-activity__link" href="#contact/c2">Layers</a><span class="team-activity__time">${money(48000)} · Yesterday</span></div></div><div class="team-activity__item">${avatar('Sam Taylor','blue','small')}<div class="team-activity__text"><strong class="team-activity__name">Sam</strong> added a note to <a class="team-activity__link" href="#contact/c4">James Okafor</a><span class="team-activity__time">2 hours ago</span></div></div>${recent?'':`<div class="team-activity__item">${avatar('Jamie Lee','sand','small')}<div class="team-activity__text"><strong class="team-activity__name">You</strong> connected with <a class="team-activity__link" href="#contact/c3">Sophie Laurent</a><span class="team-activity__time">Yesterday</span></div></div>`}`;
  }
  function renderPipeline(){
    const open=db.deals.filter(d=>d.stage!=='Won'),total=open.reduce((s,d)=>s+d.value,0),weighted=open.reduce((s,d)=>s+d.value*[.1,.25,.5,.8][stages.indexOf(d.stage)],0),won=db.deals.filter(d=>d.stage==='Won');
    $('#main').innerHTML=`<section class="page-heading"><div><h1 class="page-heading__title">Deals pipeline</h1><p class="page-heading__description">From the first hello to the next big yes.</p></div><div class="page-heading__actions"><button class="ui-button ui-button--primary" data-action="add-deal">${icon('plus')}Add deal</button></div></section><div class="relationship-summary" aria-label="Pipeline summary">${summaryStat(shortMoney(total),'in your pipeline')}<span class="relationship-summary__divider"></span>${summaryStat(open.length,'open opportunities')}<span class="relationship-summary__divider"></span>${summaryStat(shortMoney(weighted),'weighted forecast')}<div class="relationship-summary__team"><div class="relationship-summary__team-copy"><strong class="relationship-summary__team-title">Every conversation counts.</strong>Let’s keep things moving.</div></div></div><div class="pipeline-toolbar"><div class="pipeline-toolbar__filters"><label class="ui-search">${icon('search')}<input class="ui-search__input" type="search" id="deal-search" aria-label="Search deals" placeholder="Find a deal or company…" value="${escapeHTML(ui.dealQuery)}"></label><select class="ui-field__input" id="deal-owner" aria-label="Filter deals by owner"><option value="all">All owners</option>${ownerOptions(ui.dealOwner)}</select></div><span class="pipeline-toolbar__hint">Drag a deal to move it, or open it to change its stage.</span></div><div class="deal-board" id="deal-board" aria-label="Deal stages"></div><div class="pipeline-closed"><div class="pipeline-closed__label">${icon('check')}<span>${won.length} deals won this month <span class="pipeline-closed__value">· ${money(won.reduce((s,d)=>s+d.value,0))}</span></span></div><button class="ui-button ui-button--quiet" data-action="won-deals">View won deals ${icon('arrow')}</button></div>`;
    renderBoard();
  }
  function renderBoard(){
    const q=ui.dealQuery.toLowerCase();
    const matches=db.deals.filter(d=>(ui.dealOwner==='all'||d.owner===ui.dealOwner)&&(!q||[d.name,findContact(d.contact).company,findContact(d.contact).name].some(v=>v.toLowerCase().includes(q))));
    $('#deal-board').innerHTML=stages.slice(0,4).map((stage,index)=>{const deals=matches.filter(d=>d.stage===stage);return `<section class="deal-stage" data-drop-stage="${stage}" aria-label="${stage}: ${deals.length} deals"><header class="deal-stage__header"><div class="deal-stage__heading"><h2 class="deal-stage__name"><span class="deal-stage__marker${index?` deal-stage__marker--${stageClass[index]}`:''}"></span>${stage} <span class="deal-stage__count">${deals.length}</span></h2><button class="deal-card__move" data-action="add-deal" data-stage="${stage}" aria-label="Add deal to ${stage}">${icon('plus')}</button></div><p class="deal-stage__value">${money(deals.reduce((s,d)=>s+d.value,0))}</p></header><div class="deal-stage__cards">${deals.map(dealCard).join('')}${!deals.length?`<div class="ui-empty"><p class="ui-empty__text">${q||ui.dealOwner!=='all'?'No deals match your filters.':'Room for your next opportunity.'}</p></div>`:''}</div><button class="deal-stage__add" data-action="add-deal" data-stage="${stage}">${icon('plus')}Add deal</button></section>`;}).join('');
  }
  function dealCard(d){
    const c=findContact(d.contact);
    return `<article class="deal-card" draggable="true" data-drag-deal="${d.id}" aria-label="${escapeHTML(d.name)}, ${money(d.value)}"><div class="deal-card__company"><span class="company-mark">${escapeHTML(c.company[0])}</span>${escapeHTML(c.company)}</div><button class="deal-card__title" data-action="edit-deal" data-id="${d.id}">${escapeHTML(d.name)}</button><p class="deal-card__value">${money(d.value)}</p><a class="deal-card__contact" href="#contact/${c.id}">${avatar(c.name,c.color,'small')}${escapeHTML(c.name)}</a><div class="deal-card__footer"><span class="deal-card__date">${icon('calendar')}${dateLabel(d.close)}</span><button class="deal-card__move" data-action="edit-deal" data-id="${d.id}" aria-label="Edit or move ${escapeHTML(d.name)}">${icon('arrow')}</button></div></article>`;
  }
  function renderContact(c){
    const person=team[c.owner],deals=db.deals.filter(d=>d.contact===c.id),pending=db.tasks.filter(t=>t.contact===c.id&&!t.done);
    $('#main').innerHTML=`<a class="contact-back" href="#contacts">${icon('back')}All contacts</a><div class="profile-layout"><aside class="contact-profile" aria-label="Contact information"><div class="contact-profile__hero">${avatar(c.name,c.color,'large')}<button class="ui-icon-button${c.starred?' ui-icon-button--starred':''}" data-action="star" data-id="${c.id}" aria-label="${c.starred?'Unstar':'Star'} ${escapeHTML(c.name)}" aria-pressed="${c.starred}">${icon('star')}</button></div><h1 class="contact-profile__name">${escapeHTML(c.name)}</h1><p class="contact-profile__role">${escapeHTML(c.role)} at ${escapeHTML(c.company)}</p>${badge(c.status)}<div class="contact-profile__actions"><a class="ui-button ui-button--primary" href="mailto:${encodeURIComponent(c.email)}">${icon('mail')}Email</a><button class="ui-button" data-action="log-call" data-id="${c.id}">${icon('phone')}Log call</button><button class="ui-icon-button" data-action="edit-contact" data-id="${c.id}" aria-label="Edit contact">${icon('edit')}</button></div><h2 class="contact-profile__section-title">Contact details</h2><div class="contact-profile__fields"><div class="contact-profile__field"><span class="contact-profile__label">Email address</span><a class="contact-profile__value" href="mailto:${encodeURIComponent(c.email)}">${icon('mail')}${escapeHTML(c.email)}</a></div><div class="contact-profile__field"><span class="contact-profile__label">Phone number</span><a class="contact-profile__value" href="tel:${escapeHTML(c.phone.replace(/[^+\d]/g,''))}">${icon('phone')}${escapeHTML(c.phone||'Not added')}</a></div><div class="contact-profile__field"><span class="contact-profile__label">Location</span><span class="contact-profile__value">${icon('pin')}${escapeHTML(c.location||'Not added')}</span></div><div class="contact-profile__field"><span class="contact-profile__label">Contact owner</span><span class="contact-profile__owner">${avatar(person.name,person.color,'small')}${person.name}</span></div><div class="contact-profile__field"><span class="contact-profile__label">Added to Gather</span>${escapeHTML(c.created)}</div></div><hr class="contact-profile__divider"><h2 class="contact-profile__section-title">A little context</h2><p class="contact-profile__about">${c.id==='c1'?'Maya is building the next chapter at Forma. Met through a mutual connection at Design Week. Loves a clear plan and a good flat white.':`A connection at ${escapeHTML(c.company)}. Shared notes keep the team up to date on priorities, preferences, and next steps.`}</p><div class="contact-profile__tags"><span class="contact-profile__tag">#${c.status.toLowerCase()}</span><span class="contact-profile__tag">#${escapeHTML(c.company.toLowerCase().replace(/\s+/g,'-'))}</span></div></aside>
      <section class="contact-activity" aria-label="Contact activity"><div class="contact-activity__heading"><h2 class="contact-activity__title">The conversation so far</h2></div><div class="ui-tabs" aria-label="Filter activity">${['All activity','Notes','Calls'].map(tab=>`<button class="ui-tabs__button${ui.activityTab===tab?' is-current':''}" data-action="activity-tab" data-tab="${tab}" data-id="${c.id}" aria-pressed="${ui.activityTab===tab}">${tab}</button>`).join('')}</div><form class="note-composer" id="note-form" data-contact="${c.id}"><label class="note-composer__label" for="contact-note">Leave a little context for your team</label><textarea class="note-composer__input" id="contact-note" name="note" placeholder="What’s worth remembering?" maxlength="4000" required></textarea><div class="note-composer__footer"><span class="note-composer__hint">Only visible to your team</span><button class="ui-button ui-button--small" type="submit" id="save-note" disabled>${icon('plus')}Add note</button></div></form><div class="contact-timeline" id="contact-timeline">${contactTimeline(c)}</div></section>
      <aside class="contact-deals" aria-label="Related deals and tasks"><div class="contact-deals__header"><h2 class="contact-deals__title">Linked deals <span class="focus-rail__count">${deals.length}</span></h2><button class="ui-icon-button" data-action="add-deal" data-contact="${c.id}" aria-label="Add deal for ${escapeHTML(c.name)}">${icon('plus')}</button></div>${deals.length?deals.map(d=>`<article class="deal-card"><div class="deal-card__company">${icon('briefcase')}${escapeHTML(c.company)}</div><button class="deal-card__title" data-action="edit-deal" data-id="${d.id}">${escapeHTML(d.name)}</button><p class="deal-card__value">${money(d.value)}</p><span class="contact-deals__stage">${icon(d.stage==='Won'?'check':'flag')}${d.stage}</span><div class="contact-deals__progress" role="img" aria-label="Stage ${stages.indexOf(d.stage)+1} of 5">${stages.map((_,i)=>`<span class="contact-deals__step${i<=stages.indexOf(d.stage)?' contact-deals__step--complete':''}"></span>`).join('')}</div><div class="deal-card__footer"><span>Expected close</span><span>${dateLabel(d.close)}</span></div></article>`).join(''):`<div class="ui-empty"><p class="ui-empty__text">The next opportunity starts with a conversation.</p><button class="ui-button ui-button--small" data-action="add-deal" data-contact="${c.id}">Add a deal</button></div>`}<div class="contact-meeting">${icon('calendar')}<h3 class="contact-meeting__title">${pending.length?'Next on your list':'Keep the conversation going'}</h3><p class="contact-meeting__text">${pending.length?`${escapeHTML(pending[0].title)}<br>Today · ${pending[0].time}`:`Last contacted ${contactAge(c).toLowerCase()}.<br>A timely check-in goes a long way.`}</p><div class="contact-meeting__actions">${pending.length?`<button class="ui-button ui-button--small" data-action="finish-task" data-id="${pending[0].id}">${icon('check')}Mark complete</button>`:`<button class="ui-button ui-button--small" data-action="add-task" data-id="${c.id}">${icon('plus')}Add follow-up</button>`}</div></div></aside></div>`;
  }
  function contactTimeline(c){
    const events=db.events.filter(e=>e.contact===c.id&&(ui.activityTab==='All activity'||(ui.activityTab==='Notes'?e.type==='note':e.type==='phone')));
    const saved=events.map(e=>`<article class="contact-timeline__item"><span class="contact-timeline__icon">${icon(e.type)}</span><div class="contact-timeline__content"><h3 class="contact-timeline__title">${escapeHTML(e.title)}</h3><p class="contact-timeline__meta">Jamie Lee · ${new Date(e.date).toLocaleDateString('en-US',{month:'short',day:'numeric'})} at ${eventTime(e.date)}</p>${e.body?`<p class="contact-timeline__excerpt">${escapeHTML(e.body)}</p>`:''}</div></article>`).join('');
    if(!seed.contacts.some(person=>person.id===c.id))return saved||`<div class="ui-empty">${icon('note')}<h3 class="ui-empty__title">A fresh page in the story</h3><p class="ui-empty__text">${ui.activityTab==='Calls'?'Log a call to keep track of your conversations.':'Add a note above to remember what matters about this connection.'}</p></div>`;
    let history='';
    if(ui.activityTab==='All activity')history+=`<p class="contact-timeline__date">November 17, 2026</p><article class="contact-timeline__item"><span class="contact-timeline__icon">${icon('mail')}</span><div class="contact-timeline__content"><h3 class="contact-timeline__title">${c.id==='c1'?'Sent the proposal. Fingers crossed.':'Checked in on next steps'}</h3><p class="contact-timeline__meta">Jamie Lee · 9:12 AM</p><p class="contact-timeline__body">${c.id==='c1'?'Shared the brand & growth proposal with Maya. She’s reviewing it with the team this week.':`Reached out to ${escapeHTML(c.name.split(' ')[0])} about our latest conversation and the next steps for ${escapeHTML(c.company)}.`}</p></div></article>`;
    if(ui.activityTab!=='Calls')history+=`<p class="contact-timeline__date">November 14, 2026</p><article class="contact-timeline__item"><span class="contact-timeline__icon">${icon('note')}</span><div class="contact-timeline__content"><h3 class="contact-timeline__title">A few notes from our conversation</h3><p class="contact-timeline__meta">${team[c.owner].name} · 2:45 PM</p><p class="contact-timeline__excerpt">${c.id==='c1'?'Really good energy on the call. The team wants a partner who can connect brand strategy with growth, not just deliver assets.\n\nBudget is around $24k. Aiming to kick things off in December. Maya is our champion; final sign-off comes from the CEO.':`The ${escapeHTML(c.company)} team values a clear timeline and close collaboration. Share a simple outline before the next call, and leave room for their feedback.`}</p></div></article>`;
    if(ui.activityTab!=='Notes')history+=`<article class="contact-timeline__item"><span class="contact-timeline__icon">${icon('phone')}</span><div class="contact-timeline__content"><h3 class="contact-timeline__title">Discovery call with ${escapeHTML(c.name.split(' ')[0])}</h3><p class="contact-timeline__meta">${team[c.owner].name} · 2:00 PM · 30 min</p><p class="contact-timeline__body">Talked through the team’s priorities, current challenges, and what a great partnership would look like.</p></div></article>`;
    if(ui.activityTab==='All activity')history+=`<p class="contact-timeline__date">October 12, 2026</p><article class="contact-timeline__item"><span class="contact-timeline__icon">${icon('user')}</span><div class="contact-timeline__content"><h3 class="contact-timeline__title">A new connection</h3><p class="contact-timeline__meta">${team[c.owner].name} added ${escapeHTML(c.name)} to Gather</p></div></article>`;
    return saved+history;
  }
  function modal(title,body,footer='',formID=''){
    if(!$('#modal').open)modalTrigger=document.activeElement;
    $('#modal-content').innerHTML=`${formID?`<form id="${formID}" novalidate>`:''}<header class="ui-modal__header"><h2 class="ui-modal__title" id="modal-title">${escapeHTML(title)}</h2><button class="ui-icon-button" type="button" data-action="close-modal" aria-label="Close dialog">${icon('close')}</button></header><div class="ui-modal__body">${body}</div>${footer?`<footer class="ui-modal__footer">${footer}</footer>`:''}${formID?'</form>':''}`;
    const el=$('#modal');if(!el.open)el.showModal();
    if(!keyboardInput&&!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{opacity:0},{opacity:1}],{duration:200,easing:'cubic-bezier(.215,.61,.355,1)'});
    if(matchMedia('(pointer:fine)').matches){const input=$('input:not([type=hidden]),textarea,select',el);if(input)input.focus();}
  }
  function closeModal(){const el=$('#modal');if(el.open)el.close();(modalTrigger?.isConnected?modalTrigger:$('#main')).focus({preventScroll:true});}
  const formFooter=label=>`<button class="ui-button" type="button" data-action="close-modal">Cancel</button><button class="ui-button ui-button--primary" type="submit">${label}</button>`;
  function field(label,name,value='',type='text',required=false,extra=''){
    return `<label class="ui-field"><span class="ui-field__label">${label}${required?' *':''}</span><input class="ui-field__input" name="${name}" type="${type}" value="${escapeHTML(value)}" ${required?'required':''} maxlength="${name==='email'?254:120}" aria-describedby="error-${name}" ${extra}><span class="ui-field__error" id="error-${name}"></span></label>`;
  }
  function contactForm(id){
    const c=findContact(id)||{};
    modal(c.id?'Edit contact':'A new connection',`<p class="ui-modal__description">${c.id?'Keep the details up to date for your team.':'Start with a name. Let the relationship grow from here.'}</p><input type="hidden" name="id" value="${c.id||''}"><div class="ui-modal__columns">${field('Full name','name',c.name,'text',true,'autocomplete="name"')}${field('Email address','email',c.email,'email',true,'autocomplete="email"')}</div><div class="ui-modal__columns">${field('Company','company',c.company,'text',true,'autocomplete="organization"')}${field('Job title','role',c.role,'text',false,'autocomplete="organization-title"')}</div><div class="ui-modal__columns"><label class="ui-field"><span class="ui-field__label">Relationship</span><select class="ui-field__input" name="status">${['Prospect','Customer','Partner'].map(s=>`<option ${c.status===s?'selected':''}>${s}</option>`).join('')}</select></label><label class="ui-field"><span class="ui-field__label">Contact owner</span><select class="ui-field__input" name="owner">${ownerOptions(c.owner||'jamie')}</select></label></div><div class="ui-modal__columns">${field('Phone number','phone',c.phone,'tel',false,'autocomplete="tel"')}${field('Location','location',c.location)}</div>`,formFooter(c.id?'Save changes':'Add contact'),'contact-form');
  }
  function dealForm(id,stage='New lead',contact){
    const d=findDeal(id)||{};
    modal(d.id?'A little closer to yes':'A new opportunity',`<p class="ui-modal__description">${d.id?'Update the details or move this deal to its next stage.':'Give your next opportunity a place to grow.'}</p><input type="hidden" name="id" value="${d.id||''}">${field('Deal name','name',d.name,'text',true)}<label class="ui-field"><span class="ui-field__label">Contact</span><select class="ui-field__input" name="contact">${db.contacts.map(c=>`<option value="${c.id}" ${(d.contact||contact)===c.id?'selected':''}>${escapeHTML(c.name)} · ${escapeHTML(c.company)}</option>`).join('')}</select></label><div class="ui-modal__columns">${field('Value (USD)','value',d.value??'','number',true,'min="1" max="1000000000" step="1" inputmode="numeric"')}<label class="ui-field"><span class="ui-field__label">Stage</span><select class="ui-field__input" name="stage">${stageOptions(d.stage||stage)}</select></label></div><div class="ui-modal__columns">${field('Expected close','close',d.close||'2026-12-01','date',true)}<label class="ui-field"><span class="ui-field__label">Deal owner</span><select class="ui-field__input" name="owner">${ownerOptions(d.owner||findContact(contact)?.owner||'jamie')}</select></label></div>`,formFooter(d.id?'Save deal':'Add deal'),'deal-form');
  }
  function validate(form){
    let valid=true;
    $$('input:not([type=hidden]),textarea',form).forEach(input=>{
      const error=$(`#error-${input.name}`,form);let message='';
      if(input.required&&!input.value.trim())message=`Add ${input.name==='email'?'an email address':input.name==='name'?'a name':input.name==='company'?'a company':input.name==='close'?'a close date':'a value'}.`;
      else if(input.type==='email'&&input.value&&!input.validity.valid)message='Use an email address like name@company.com.';
      else if(input.name==='value'&&(!Number.isFinite(Number(input.value))||Number(input.value)<=0||Number(input.value)>1000000000||!Number.isInteger(Number(input.value))))message='Enter a whole-dollar amount from 1 to 1,000,000,000.';
      else if(!input.validity.valid)message='Check this value and try again.';
      input.classList.toggle('ui-field__input--invalid',Boolean(message));input.setAttribute('aria-invalid',String(Boolean(message)));if(error)error.textContent=message;if(message)valid=false;
    });
    if(!valid)$('[aria-invalid="true"]',form)?.focus();return valid;
  }
  function completeTask(id){
    const task=db.tasks.find(t=>t.id===id);if(!task)return;task.done=true;trackEvent('check',`Completed “${task.title}”`,task.contact);persist();route();($('[data-complete-task]')||$('[data-action="add-task"]')||$('#main')).focus({preventScroll:true});toast('Follow-up complete. One small step forward.');
  }
  function taskModal(){
    modal('Today’s follow-ups',`<p class="ui-modal__description">${db.tasks.filter(t=>t.done).length} of ${db.tasks.length} complete. A little progress adds up.</p>${db.tasks.map(t=>{const c=findContact(t.contact);return `<div class="focus-task"><label class="focus-task__check"><input type="checkbox" data-toggle-task="${t.id}" aria-label="${t.done?'Reopen':'Complete'} ${escapeHTML(t.title)}" ${t.done?'checked':''}></label><div><p class="focus-task__title">${escapeHTML(t.title)}</p><p class="focus-task__person">${escapeHTML(c.name)} · ${t.time}</p><span class="focus-task__time">${t.done?'Completed':'Today'}</span></div></div>`;}).join('')}`);
  }
  function exportContacts(){
    const contacts=ui.selected.size?db.contacts.filter(c=>ui.selected.has(c.id)):filteredContacts();
    if(!contacts.length){toast('There are no matching contacts to export.');return;}
    const csvCell=value=>`"${String(value??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`;
    const rows=[['Name','Email','Company','Role','Relationship','Owner','Phone','Location'],...contacts.map(c=>[c.name,c.email,c.company,c.role,c.status,team[c.owner].name,c.phone,c.location])];
    const blob=new Blob(['\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='gather-contacts.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(`Exported ${contacts.length} contacts.`);
  }
  function closeNavigation(){$('#sidebar').classList.remove('is-open');$('#mobile-menu').setAttribute('aria-expanded','false');$('#mobile-menu').setAttribute('aria-label','Open navigation');}
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-action]');if(!trigger)return;const {action,id}=trigger.dataset;
    switch(action){
      case 'add-contact':contactForm();break;
      case 'edit-contact':contactForm(id);break;
      case 'add-deal':dealForm(null,trigger.dataset.stage,trigger.dataset.contact);break;
      case 'edit-deal':dealForm(id);break;
      case 'close-modal':closeModal();break;
      case 'close-toast':$('#toast').hidden=true;break;
      case 'export':exportContacts();break;
      case 'filters':ui.filters=!ui.filters;$('#directory-filters').hidden=!ui.filters;trigger.setAttribute('aria-expanded',String(ui.filters));break;
      case 'sort':ui.sort=ui.sort==='asc'?'desc':'asc';ui.page=1;renderContactResults();$$('[data-action="sort"]').forEach(b=>b.setAttribute('aria-label',`Sort contacts by name ${ui.sort==='asc'?'Z to A':'A to Z'}`));break;
      case 'contact-tab':ui.tab=trigger.dataset.tab;ui.page=1;ui.selected.clear();renderContactResults();$(`[data-tab="${ui.tab}"]`)?.focus({preventScroll:true});break;
      case 'page':ui.page=Number(trigger.dataset.page);renderContactResults();$(`[data-page="${ui.page}"][aria-current]`)?.focus({preventScroll:true});break;
      case 'clear-filters':ui.query='';ui.tab='All contacts';ui.owner='all';ui.recency='all';ui.page=1;ui.selected.clear();renderContacts();$('#contact-search').focus();break;
      case 'clear-selection':ui.selected.clear();renderContactResults();break;
      case 'star':{const c=findContact(id);c.starred=!c.starred;persist();renderContact(c);$('[data-action="star"]').focus({preventScroll:true});toast(c.starred?'Added to your starred contacts.':'Removed from starred contacts.');break;}
      case 'activity-tab':{const note=$('#contact-note').value;ui.activityTab=trigger.dataset.tab;renderContact(findContact(id));$('#contact-note').value=note;$('#save-note').disabled=!note.trim();$(`[data-tab="${ui.activityTab}"]`).focus({preventScroll:true});break;}
      case 'finish-task':completeTask(id);break;
      case 'tasks':taskModal();break;
      case 'add-task':modal('Make time to reconnect',`<input type="hidden" name="contact" value="${id}">${field('Follow-up','title',`Check in with ${findContact(id).name.split(' ')[0]}`,'text',true)}${field('Time today','time','15:00','time',true)}`,formFooter('Add follow-up'),'task-form');break;
      case 'log-call':modal('Capture the conversation',`<input type="hidden" name="contact" value="${id}"><p class="ui-modal__description">Your call with ${escapeHTML(findContact(id).name)}.</p>${field('Call title','title','Catch-up call','text',true)}<label class="ui-field"><span class="ui-field__label">What did you talk about?</span><textarea class="ui-field__input" name="body" rows="5" maxlength="4000" placeholder="Key takeaways and next steps…"></textarea></label>`,formFooter('Log call'),'call-form');break;
      case 'won-deals':modal('The good news',`<p class="ui-modal__description">${db.deals.filter(d=>d.stage==='Won').length} partnerships started this month.</p>${db.deals.filter(d=>d.stage==='Won').map(dealCard).join('')}`);break;
      case 'team':modal('Small team. Big relationships.',`<p class="ui-modal__description">Your people at Studio North.</p>${Object.values(team).map(p=>`<div class="team-member">${avatar(p.name,p.color)}<div class="team-member__info">${p.name}<span class="team-member__role">${p.role}</span></div></div>`).join('')}`);break;
      case 'notifications':modal('Around the team',`<div class="team-activity__list">${renderTeamEvents()}</div>`);break;
      case 'help':modal('A little help, when you need it',`<p class="ui-modal__description">Gather keeps your contacts, deals, and conversations together. This demo uses made-up data and saves your changes in this browser.</p><div class="shortcut-row"><span>Search contacts or deals</span><kbd class="shortcut-row__key">/</kbd></div><div class="shortcut-row"><span>Close a dialog</span><kbd class="shortcut-row__key">Esc</kbd></div><div class="shortcut-row"><span>Save a contact note</span><kbd class="shortcut-row__key">${navigator.platform.includes('Mac')?'⌘':'Ctrl'} + Enter</kbd></div><p class="ui-modal__description">Open any person to see their details. Drag deals between stages, or open a deal to select its stage with the keyboard. Export contacts to keep a CSV copy.</p>`);break;
    }
  });
  document.addEventListener('input',event=>{
    const el=event.target;
    if(el.id==='contact-search'){ui.query=el.value;ui.page=1;ui.selected.clear();renderContactResults();}
    if(el.id==='deal-search'){ui.dealQuery=el.value;renderBoard();}
    if(el.id==='contact-note')$('#save-note').disabled=!el.value.trim();
    if(el.getAttribute('aria-invalid')==='true'){el.removeAttribute('aria-invalid');el.classList.remove('ui-field__input--invalid');const error=$(`#error-${el.name}`,el.form);if(error)error.textContent='';}
  });
  document.addEventListener('change',event=>{
    const el=event.target;
    if(el.id==='owner-filter'||el.id==='recency-filter'){ui[el.id==='owner-filter'?'owner':'recency']=el.value;ui.page=1;ui.selected.clear();renderContactResults();const filterButton=$('[data-action="filters"]');filterButton.innerHTML=`${icon('filter')}Filters${ui.owner!=='all'||ui.recency!=='all'?' · On':''}`;}
    if(el.id==='deal-owner'){ui.dealOwner=el.value;renderBoard();}
    if(el.dataset.selectContact){const id=el.dataset.selectContact;if(el.checked)ui.selected.add(id);else ui.selected.delete(id);renderContactResults();$(`[data-select-contact="${id}"]`).focus({preventScroll:true});}
    if(el.id==='select-page'){filteredContacts().slice((ui.page-1)*8,ui.page*8).forEach(c=>{if(el.checked)ui.selected.add(c.id);else ui.selected.delete(c.id);});renderContactResults();$('#select-page').focus({preventScroll:true});}
    if(el.dataset.completeTask)completeTask(el.dataset.completeTask);
    if(el.dataset.toggleTask){const t=db.tasks.find(t=>t.id===el.dataset.toggleTask);t.done=el.checked;persist();route();taskModal();$(`[data-toggle-task="${t.id}"]`)?.focus();}
  });
  document.addEventListener('submit',event=>{
    const form=event.target;event.preventDefault();if(!validate(form))return;const values=Object.fromEntries(new FormData(form));
    const submit=$('button[type="submit"]',form);if(submit){submit.disabled=true;submit.setAttribute('aria-busy','true');}
    if(form.id==='contact-form'){
      const data=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v.trim()]));let c=findContact(data.id),isNew=!c;
      if(c)Object.assign(c,data);else{c={...data,id:newID('c'),color:colors[db.contacts.length%colors.length],days:0,starred:false,created:new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}),notes:[]};db.contacts.unshift(c);}
      trackEvent('user',isNew?'Added a new contact':'Updated contact details',c.id);persist();ui.page=1;route();closeModal();toast(isNew?`${c.name} is now part of your network.`:'Contact details updated.');
    }else if(form.id==='deal-form'){
      const d=findDeal(values.id),newDeal={...values,name:values.name.trim(),value:Number(values.value)};
      if(d){const oldStage=d.stage;Object.assign(d,newDeal);trackEvent('briefcase',oldStage!==d.stage?`Moved “${d.name}” to ${d.stage}`:`Updated “${d.name}”`,d.contact);}else{newDeal.id=newID('d');db.deals.unshift(newDeal);trackEvent('briefcase',`Added “${newDeal.name}”`,newDeal.contact);}
      persist();route();closeModal();toast(d?'Deal updated. Keep the conversation going.':'A new opportunity, ready to grow.');
    }else if(form.id==='note-form'){
      const text=values.note.trim();if(!text)return;trackEvent('note','Added a note',form.dataset.contact,text);persist();if(ui.activityTab==='Calls')ui.activityTab='All activity';renderContact(findContact(form.dataset.contact));toast('Note saved for your team.');$('#contact-note').focus();
    }else if(form.id==='call-form'){
      const c=findContact(values.contact);c.days=0;trackEvent('phone',values.title.trim(),c.id,values.body.trim());persist();route();closeModal();toast('Call logged. Your team is in the loop.');
    }else if(form.id==='task-form'){
      const time=new Date(`2026-11-17T${values.time}:00`).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});db.tasks.push({id:newID('t'),title:values.title.trim(),contact:values.contact,time,done:false});persist();route();closeModal();toast('Follow-up added to today’s focus.');
    }
  });
  document.addEventListener('dragstart',event=>{const card=event.target.closest('[data-drag-deal]');if(!card)return;draggedDeal=card.dataset.dragDeal;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',draggedDeal);card.classList.add('is-dragging');card.setAttribute('aria-grabbed','true');});
  document.addEventListener('dragover',event=>{const stage=event.target.closest('[data-drop-stage]');if(!stage||!draggedDeal)return;event.preventDefault();event.dataTransfer.dropEffect='move';$$('.is-drop-target').forEach(s=>{if(s!==stage){s.classList.remove('is-drop-target');s.removeAttribute('aria-dropeffect');}});stage.classList.add('is-drop-target');stage.setAttribute('aria-dropeffect','move');});
  document.addEventListener('drop',event=>{const stage=event.target.closest('[data-drop-stage]');if(!stage||!draggedDeal)return;event.preventDefault();const d=findDeal(draggedDeal);if(d&&d.stage!==stage.dataset.dropStage){d.stage=stage.dataset.dropStage;trackEvent('briefcase',`Moved “${d.name}” to ${d.stage}`,d.contact);persist();renderPipeline();toast(`Moved to ${d.stage}.`);}clearDrag();});
  function clearDrag(){draggedDeal=null;$$('.is-dragging').forEach(e=>{e.classList.remove('is-dragging');e.removeAttribute('aria-grabbed');});$$('.is-drop-target').forEach(e=>{e.classList.remove('is-drop-target');e.removeAttribute('aria-dropeffect');});}
  document.addEventListener('dragend',clearDrag);
  document.addEventListener('pointerdown',()=>{keyboardInput=false;});
  document.addEventListener('keydown',event=>{
    keyboardInput=true;const input=['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName);
    if(event.key==='/'&&!input&&!$('#modal').open){event.preventDefault();($('#contact-search')||$('#deal-search'))?.focus();}
    if(event.key==='Escape'){closeNavigation();$('#toast').hidden=true;}
    if((event.metaKey||event.ctrlKey)&&event.key==='Enter'&&document.activeElement.id==='contact-note'&&$('#contact-note').value.trim())$('#note-form').requestSubmit();
  });
  $('#mobile-menu').addEventListener('click',()=>{const open=$('#sidebar').classList.toggle('is-open');$('#mobile-menu').setAttribute('aria-expanded',String(open));$('#mobile-menu').setAttribute('aria-label',open?'Close navigation':'Open navigation');});
  $('#modal').addEventListener('click',event=>{if(event.target===$('#modal')){const bounds=event.target.getBoundingClientRect();if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)closeModal();}});
  $('#modal').addEventListener('close',()=>{(modalTrigger?.isConnected?modalTrigger:$('#main')).focus({preventScroll:true});});
  $('#modal').addEventListener('click',event=>{if(event.target.closest('a[href^="#"]'))closeModal();});
  window.addEventListener('hashchange',route);
  hydrateIcons();route();
})();

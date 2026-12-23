/* Folio is intentionally buildless: no imports, network requests, or server. */
(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const money = value => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
  const initials = name => name.split(/\s+/).filter(Boolean).slice(0,2).map(n => n[0]).join('').toUpperCase();
  const storageKey = 'folio-crm-v1';
  const today = new Date();
  const day = offset => { const date = new Date(today); date.setDate(date.getDate() + offset); return date.toISOString().slice(0,10); };
  const dateLabel = date => new Date(`${date}T12:00:00`).toLocaleDateString('en-US',{month:'short',day:'numeric'});
  const owners = ['Alex Morgan','Jamie Chen','Taylor Brooks'];
  const tones = ['sage','peach','lilac','blue','rose'];
  const stages = [{id:'discovery',name:'Discovery'},{id:'qualified',name:'Qualified'},{id:'proposal',name:'Proposal'},{id:'negotiation',name:'Negotiation'},{id:'won',name:'Won'}];
  const icons = {
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',
    columns:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 8h18"/>',
    search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    'chevron-left':'<path d="m15 5-7 7 7 7"/>',
    chevrons:'<path d="m8 8 4-4 4 4m-8 8 4 4 4-4"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    upload:'<path d="M12 16V3m-5 5 5-5 5 5M3 16v4a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-4"/>',
    download:'<path d="M12 3v13m-5-5 5 5 5-5M3 16v4a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-4"/>',
    filter:'<path d="M4 7h16M7 12h10M10 17h4"/>',
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    panel:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.2.8-1.2 1.8M12 17h.01"/>',
    'arrow-up-right':'<path d="M7 17 17 7M7 7h10v10"/>',
    trend:'<path d="m3 16 6-6 4 4 8-9M15 5h6v6"/>',
    sprout:'<path d="M12 22V12M12 16C6 16 3 12 3 7c6 0 9 3 9 9ZM12 12c0-6 3-9 9-9 0 6-3 9-9 9Z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    wallet:'<path d="M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7M20 11h-5v5h5M16 13.5h.01"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    sort:'<path d="M8 4v16m-4-4 4 4 4-4M16 20V4m-4 4 4-4 4 4"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z"/>',
    building:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h1m6 0h1M8 11h1m6 0h1M8 15h1m6 0h1M10 21v-3h4v3"/>',
    location:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    link:'<path d="m10 13 4-4m-6 7-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 0 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0)"/>',
    note:'<path d="M14 3H5v18h14V8Z"/><path d="M14 3v5h5M8 12h8M8 16h5"/>',
    edit:'<path d="m16 3 5 5L9 20l-6 1 1-6Z M13 6l5 5"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M8 15h2m4 0h2"/>',
    layers:'<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    trophy:'<path d="M8 3h8v5a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 12v7m-4 2h8m-7-2h6"/>'
  };
  const icon = name => `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.note}</svg>`;
  function hydrateIcons(scope = document) { $$('[data-icon]',scope).forEach(el => {el.innerHTML = icon(el.dataset.icon);}); }
  const ownerTone = name => tones[Math.max(0,owners.indexOf(name))];
  const avatar = (name,tone='sage',size='') => `<span class="ui-avatar ui-avatar--${tone}${size ? ' ui-avatar--'+size : ''}" aria-hidden="true">${escape(initials(name))}</span>`;
  const statusBadge = status => `<span class="ui-status ui-status--${status.toLowerCase()}">${escape(status)}</span>`;
  const companyMark = company => company === 'Layers' ? `<span class="company-mark company-mark--layers">${icon('layers')}</span>` : `<span class="company-mark${['Sonder','Loom'].includes(company) ? ' company-mark--sage' : ['Sienna','Northstar'].includes(company) ? ' company-mark--peach' : ''}" aria-hidden="true">${escape(company[0].toLowerCase())}</span>`;

  function seed() {
    const rows = [
      ['Sophie Laurent','Head of Partnerships','Layers','sophie@layers.studio','Prospect','Alex Morgan','sage','San Francisco, CA',-1],
      ['Marcus Johnson','Co-founder & CEO','Sonder','marcus@sonder.co','Customer','Jamie Chen','peach','Austin, TX',-2],
      ['Emily Park','VP of Marketing','Orbit','emily@orbit.so','Lead','Alex Morgan','lilac','New York, NY',-1],
      ['Daniel Foster','Head of Operations','Northstar','daniel@northstar.io','Prospect','Taylor Brooks','blue','Denver, CO',-3],
      ['Amara Okafor','Creative Director','Sienna','amara@sienna.design','Customer','Alex Morgan','rose','Brooklyn, NY',-2],
      ['Oliver Bennett','Founder','Acme','oliver@acme.com','Lead','Jamie Chen','sage','London, UK',-4],
      ['Isabella Rossi','Director of Sales','Capsule','isabella@capsule.co','Prospect','Taylor Brooks','peach','Chicago, IL',-5],
      ['Noah Williams','Product Lead','Loom','noah@loom.studio','Customer','Alex Morgan','blue','Seattle, WA',-7],
      ['Priya Shah','Chief of Staff','Forma','priya@forma.work','Lead','Jamie Chen','lilac','Boston, MA',-2],
      ['Lucas Chen','Revenue Operations','Evergreen','lucas@evergreen.co','Prospect','Alex Morgan','sage','Portland, OR',-3],
      ['Zoe Anderson','Managing Director','Haven','zoe@haven.design','Customer','Taylor Brooks','rose','Los Angeles, CA',-5],
      ['Ethan Wright','Head of Growth','Bloom','ethan@bloom.so','Lead','Jamie Chen','peach','Austin, TX',-6],
      ['Maya Patel','Partnerships Manager','Linear Labs','maya@linearlabs.co','Prospect','Alex Morgan','lilac','San Francisco, CA',-9],
      ['Leo Martin','CEO','Terrace','leo@terrace.io','Customer','Taylor Brooks','sage','Miami, FL',-10],
      ['Ava Thompson','Marketing Director','Gather','ava@gather.co','Lead','Jamie Chen','blue','Toronto, CA',-8],
      ['Theo Wilson','Head of Finance','Kinfolk','theo@kinfolk.studio','Inactive','Alex Morgan','peach','Copenhagen, DK',-24],
      ['Chloe Davis','Co-founder','Sunday','chloe@sunday.so','Prospect','Taylor Brooks','rose','San Diego, CA',-12],
      ['Rafael Costa','Commercial Director','Fieldwork','rafael@fieldwork.co','Customer','Jamie Chen','blue','Lisbon, PT',-14]
    ];
    const contacts = rows.map((r,i) => ({id:`c${i+1}`,name:r[0],role:r[1],company:r[2],email:r[3],status:r[4],owner:r[5],tone:r[6],location:r[7],lastContact:day(r[8]),created:day(-i*4-2),phone:`+1 (415) 555-${String(100+i).padStart(4,'0')}`,tags:i===0?['Partnership','High priority']:['Inbound'],activities:[],followUp:[0,2,3,6].includes(i)}));
    contacts[0].activities = [
      {id:'a1',type:'email',title:'Partnership proposal sent',text:'Hi Sophie,\nGreat connecting earlier! Here’s the proposal we discussed, including the team rollout and partnership pricing. Looking forward to your thoughts.',by:'Alex Morgan',at:day(-1)+'T14:30:00'},
      {id:'a2',type:'call',title:'Discovery call · 25 minutes',text:'Sophie is looking for a more personal way to manage their growing partner network. A team of 12 to start, with room to grow. Follow up with a tailored proposal.',by:'Alex Morgan',at:day(-2)+'T10:00:00'},
      {id:'a3',type:'note',title:'A good fit from the start',text:'Met at the Creative Futures meetup. Interested in a long-term partnership. Loves a thoughtful, hands-on approach — keep the conversation personal.',by:'Alex Morgan',at:day(-5)+'T16:15:00'},
      {id:'a4',type:'users',title:'Contact added to Folio',text:'Added from the Creative Futures meetup.',by:'Alex Morgan',at:day(-10)+'T09:20:00'}
    ];
    const deals = [
      ['Team workspace','c3',8500,'discovery',12],['Growth plan','c6',12000,'discovery',16],['Brand partnership','c9',6500,'discovery',18],
      ['Annual subscription','c4',18000,'qualified',8],['Studio expansion','c10',14000,'qualified',14],
      ['Partnership program','c1',24000,'proposal',4],['Enterprise rollout','c7',32000,'proposal',7],['Partner workspace','c13',9500,'proposal',10],
      ['Agency team plan','c17',15000,'negotiation',3],['Studio annual plan','c5',11000,'negotiation',2],
      ['Sonder × Folio','c2',22000,'won',-4],['Loom team workspace','c8',16000,'won',-8]
    ].map((r,i)=>({id:`d${i+1}`,title:r[0],contactId:r[1],value:r[2],stage:r[3],closeDate:day(r[4]),owner:contacts.find(c=>c.id===r[1]).owner}));
    return {contacts,deals};
  }
  function readData() {
    try {const value=JSON.parse(localStorage.getItem(storageKey));if(value && Array.isArray(value.contacts) && Array.isArray(value.deals)) return value;} catch { /* Storage may be unavailable for file URLs. In-memory editing still works. */ }
    return seed();
  }
  let data = readData();
  let view = 'contacts', contactId = null, contactTab = 'all', detailTab = 'activity';
  let search = '', statusFilter = '', ownerFilter = '', pipelineSearch = '', pipelineOwner = '', page = 1, sortAscending = null;
  let selected = new Set(), lastTrigger = null, keyboard = false, toastTimer, undoAction = null, storageWarningShown = false;
  const pageSize = 8;
  function save() {
    try {localStorage.setItem(storageKey,JSON.stringify(data));return true;} catch {if(!storageWarningShown){storageWarningShown=true;setTimeout(()=>toast('Browser storage is unavailable. Changes will last for this session.'),1200);}return false;}
  }
  function toast(message, undo = null) {
    clearTimeout(toastTimer); undoAction = undo;
    $('#toast').innerHTML = `${icon('check')}<span>${escape(message)}</span>${undo?'<button class="ui-toast__undo" data-action="undo">Undo</button>':''}<button class="ui-toast__close" data-action="close-toast" aria-label="Dismiss notification">${icon('close')}</button>`;
    $('#toast').hidden = false;
    toastTimer = setTimeout(()=>{$('#toast').hidden=true;undoAction=null;},undo ? 14000 : 6500);
  }
  function metric(label,value,context,iconName,valueClass='') {
    return `<div class="sales-metrics__item"><span class="sales-metrics__label">${icon(iconName)}${label}</span><strong class="sales-metrics__value${valueClass?' sales-metrics__value--'+valueClass:''}">${value}</strong><span class="sales-metrics__context">${context}</span></div>`;
  }
  function metrics(pipeline=false) {
    const active=data.deals.filter(d=>d.stage!=='won');
    return `<section class="sales-metrics" aria-label="${pipeline?'Pipeline':'Contact'} overview">${metric(pipeline?'Pipeline value':'Total contacts',pipeline?money(active.reduce((s,d)=>s+d.value,0)):data.contacts.length,`<span class="sales-metrics__trend">${icon('trend')} ${pipeline?'12%':'3 new'}</span> ${pipeline?'vs. last month':'this month'}`,pipeline?'wallet':'users')}${metric('Active deals',active.length,'Across your team','columns')}${metric(pipeline?'Won this month':'Pipeline value',money(data.deals.filter(d=>pipeline?d.stage==='won':d.stage!=='won').reduce((s,d)=>s+d.value,0)),pipeline?`${data.deals.filter(d=>d.stage==='won').length} deals closed`:'In open opportunities',pipeline?'trophy':'wallet')}${metric(pipeline?'Closing this week':'Follow-ups due',pipeline?active.filter(d=>d.closeDate>=day(0)&&d.closeDate<=day(7)).length:data.contacts.filter(c=>c.followUp).length,pipeline?'A little nudge goes a long way':'A good time to reach out','clock','warm')}</section>`;
  }
  function filteredContacts() {
    const query=search.trim().toLowerCase();
    const result=data.contacts.filter(c=>(!query||[c.name,c.company,c.email,c.role].some(v=>v.toLowerCase().includes(query)))&&(!statusFilter||c.status===statusFilter)&&(!ownerFilter||c.owner===ownerFilter)&&(contactTab!=='mine'||c.owner===owners[0])&&(contactTab!=='recent'||c.created>=day(-30)));
    if(sortAscending!==null)result.sort((a,b)=>sortAscending?a.name.localeCompare(b.name):b.name.localeCompare(a.name));
    return result;
  }
  function contactRows() {
    const filtered=filteredContacts();page=Math.min(page,Math.max(1,Math.ceil(filtered.length/pageSize)));
    return filtered.slice((page-1)*pageSize,page*pageSize);
  }
  function contactRow(c) {
    const daysAgo=Math.max(0,Math.round((new Date(day(0)+'T12:00:00')-new Date(c.lastContact+'T12:00:00'))/86400000));
    return `<tr class="contact-ledger__row${selected.has(c.id)?' is-selected':''}" aria-selected="${selected.has(c.id)}"><td class="contact-ledger__cell"><input type="checkbox" data-select="${c.id}" aria-label="Select ${escape(c.name)}" ${selected.has(c.id)?'checked':''}></td><td class="contact-ledger__cell"><a class="contact-ledger__person" href="#contact/${c.id}">${avatar(c.name,c.tone)}<span><span class="contact-ledger__name">${escape(c.name)}</span><span class="contact-ledger__role">${escape(c.role||'Team member')}</span></span></a></td><td class="contact-ledger__cell"><span class="contact-ledger__company">${companyMark(c.company)}${escape(c.company)}</span></td><td class="contact-ledger__cell">${statusBadge(c.status)}</td><td class="contact-ledger__cell"><a class="contact-ledger__email" href="mailto:${escape(c.email)}">${escape(c.email)}</a></td><td class="contact-ledger__cell"><span class="contact-ledger__owner">${avatar(c.owner,ownerTone(c.owner),'small')}${escape(c.owner.split(' ')[0])}</span></td><td class="contact-ledger__cell"><span class="contact-ledger__last">${daysAgo===0?'Today':daysAgo===1?'Yesterday':`${daysAgo} days ago`}</span></td><td class="contact-ledger__cell"><button class="ui-icon-button" data-action="contact-menu" data-id="${c.id}" aria-label="Actions for ${escape(c.name)}">${icon('more')}</button></td></tr>`;
  }
  function tableContents() {
    const rows=contactRows(), total=filteredContacts().length, allChecked=rows.length>0&&rows.every(c=>selected.has(c.id));
    return `${total?`<div class="contact-ledger__scroll"><table class="contact-ledger__table"><thead class="contact-ledger__head"><tr><th class="contact-ledger__heading" scope="col"><input type="checkbox" id="select-all" aria-label="Select all contacts on this page" ${allChecked?'checked':''}></th><th class="contact-ledger__heading contact-ledger__heading--name" scope="col" aria-sort="${sortAscending===null?'none':sortAscending?'ascending':'descending'}"><button class="contact-ledger__sort" data-action="sort-name">Name ${icon('sort')}</button></th>${['Company','Status','Email address','Owner','Last contacted'].map(x=>`<th class="contact-ledger__heading" scope="col">${x}</th>`).join('')}<th class="contact-ledger__heading" scope="col"><span aria-label="Actions"></span></th></tr></thead><tbody>${rows.map(contactRow).join('')}</tbody></table></div>`:`<div class="contact-empty"><span class="contact-empty__icon">${icon('search')}</span><h2 class="contact-empty__title">${data.contacts.length?'No contacts match these filters':'Your next connection starts here'}</h2><p class="contact-empty__text">${data.contacts.length?'Try another name, company, or a wider set of filters.':'Add a contact or import your team’s contact list.'}</p><button class="ui-button" data-action="${data.contacts.length?'clear-filters':'add-contact'}">${data.contacts.length?'Clear filters':'Add contact'}</button></div>`}<div class="contact-ledger__footer"><span>${total?`Showing <strong>${(page-1)*pageSize+1}–${Math.min(page*pageSize,total)}</strong> of <strong>${total}</strong> contacts`:'0 contacts'}</span><div class="contact-ledger__pagination"><button class="ui-button ui-button--pagination" data-action="previous-page" aria-label="Previous page" ${page===1?'disabled':''}>${icon('chevron-left')}<span>Previous</span></button><span class="contact-ledger__page" aria-label="Page ${page}">${page}</span><button class="ui-button ui-button--pagination" data-action="next-page" aria-label="Next page" ${page*pageSize>=total?'disabled':''}><span>Next</span>${icon('chevron')}</button></div></div>`;
  }
  function updateSelection() {
    const bar=$('#selection');if(!bar)return;
    bar.hidden=!selected.size;
    bar.innerHTML=selected.size?`<span class="selection-bar__count">${selected.size} contact${selected.size===1?'':'s'} selected</span><button class="ui-button ui-button--small" data-action="export-selected">${icon('download')}Export selected</button><button class="ui-button ui-button--small" data-action="bulk-owner">Assign owner</button><button class="ui-button ui-button--quiet" data-action="clear-selection">Clear</button>`:'';
  }
  function restoreFocus(previous) {
    if(!previous||previous.isConnected)return;
    let next=previous.id?document.getElementById(previous.id):null;
    if(!next&&previous.dataset?.action)next=$$('[data-action]').find(el=>el.dataset.action===previous.dataset.action&&el.dataset.id===previous.dataset.id);
    if(next?.disabled)next=$('[data-action="previous-page"]');
    if(next?.disabled)next=null;
    (next||$('#main')).focus({preventScroll:true});
  }
  function updateTable() {const previous=document.activeElement;$('#contact-table').innerHTML=tableContents();updateSelection();const all=$('#select-all');if(all)all.indeterminate=contactRows().some(c=>selected.has(c.id))&&!contactRows().every(c=>selected.has(c.id));restoreFocus(previous);}
  function renderContacts() {
    $('#main').innerHTML=`<div class="page-heading"><div><h1 class="page-heading__title">People, before everything.</h1><p class="page-heading__description">A little context. A better conversation. All your contacts, together.</p></div><div class="page-heading__actions"><button class="ui-button" data-action="import">${icon('upload')}Import</button><button class="ui-button ui-button--primary" data-action="add-contact">${icon('plus')}Add contact</button></div></div>${metrics()}<div class="contact-tabs" role="tablist" aria-label="Contact views">${[['all','All contacts',data.contacts.length],['mine','My contacts',data.contacts.filter(c=>c.owner===owners[0]).length],['recent','Recently added',null]].map(([id,label,count])=>`<button class="contact-tabs__button${contactTab===id?' is-selected':''}" id="tab-${id}" role="tab" aria-selected="${contactTab===id}" aria-controls="contacts-panel" tabindex="${contactTab===id?'0':'-1'}" data-contact-tab="${id}">${label}${count!==null?`<span class="contact-tabs__count">${count}</span>`:''}</button>`).join('')}</div><section id="contacts-panel" role="tabpanel" aria-labelledby="tab-${contactTab}"><div class="contact-toolbar"><div class="ui-search"><span class="ui-search__icon">${icon('search')}</span><input class="ui-search__input" id="contact-search" type="search" aria-label="Search contacts" placeholder="Search contacts…" value="${escape(search)}"><kbd class="ui-search__shortcut">/</kbd></div><div class="contact-toolbar__filters"><label class="ui-filter"><span class="ui-filter__label" aria-hidden="true">${icon('filter')}</span><select class="ui-select" id="status-filter" aria-label="Filter by status"><option value="">All statuses</option>${['Lead','Prospect','Customer','Inactive'].map(s=>`<option ${s===statusFilter?'selected':''}>${s}</option>`).join('')}</select></label><label class="ui-filter"><select class="ui-select" id="owner-filter" aria-label="Filter by owner"><option value="">All owners</option>${owners.map(o=>`<option ${o===ownerFilter?'selected':''}>${o}</option>`).join('')}</select></label><button class="ui-icon-button" data-action="export-all" aria-label="Export filtered contacts as CSV">${icon('download')}</button></div></div><div class="selection-bar" id="selection" hidden></div><div class="contact-ledger" id="contact-table">${tableContents()}</div></section>`;
    updateSelection();
  }
  function dealCard(d) {
    const c=data.contacts.find(c=>c.id===d.contactId);if(!c)return '';
    return `<article class="deal-card" draggable="true" data-deal="${d.id}" aria-label="${escape(d.title)}, ${money(d.value)}, ${escape(c.company)}"><div class="deal-card__company">${companyMark(c.company)}${escape(c.company)}</div><button class="deal-card__title" data-action="edit-deal" data-id="${d.id}">${escape(d.title)}</button><div class="deal-card__value">${money(d.value)}</div><div class="deal-card__footer"><span class="deal-card__date">${icon(d.stage==='won'?'check':'calendar')}${dateLabel(d.closeDate)}</span><span title="${escape(d.owner)}">${avatar(d.owner,ownerTone(d.owner),'tiny')}</span></div></article>`;
  }
  function boardContents() {
    return stages.map(stage=>{
      const deals=data.deals.filter(d=>d.stage===stage.id&&(!pipelineOwner||d.owner===pipelineOwner)&&(!pipelineSearch.trim()||[d.title,data.contacts.find(c=>c.id===d.contactId)?.company||''].some(v=>v.toLowerCase().includes(pipelineSearch.trim().toLowerCase()))));
      return `<section class="deal-board__column" data-stage="${stage.id}" aria-label="${stage.name}, ${deals.length} deals"><div class="deal-board__heading"><span class="deal-board__dot deal-board__dot--${stage.id}"></span>${stage.name}<span class="deal-board__count">${deals.length}</span><button class="deal-board__add" data-action="add-deal" data-stage="${stage.id}" aria-label="Add deal to ${stage.name}">${icon('plus')}</button></div><p class="deal-board__total">${money(deals.reduce((s,d)=>s+d.value,0))}</p>${deals.map(dealCard).join('')}${!deals.length?`<div class="deal-board__empty">${pipelineSearch||pipelineOwner?'No matching deals in this stage.':'Room for your next opportunity.'}</div>`:''}</section>`;
    }).join('');
  }
  function renderPipeline() {
    $('#main').innerHTML=`<div class="page-heading"><div><h1 class="page-heading__title">Good conversations. Real progress.</h1><p class="page-heading__description">Keep the next step in sight, from first hello to a happy customer.</p></div><div class="page-heading__actions"><button class="ui-button ui-button--primary" data-action="add-deal">${icon('plus')}Add deal</button></div></div>${metrics(true)}<div class="deal-toolbar"><div class="deal-toolbar__label">${icon('columns')}Sales pipeline<span class="deal-toolbar__hint">Drag a deal to move it forward</span></div><div class="contact-toolbar__filters"><div class="ui-search"><span class="ui-search__icon">${icon('search')}</span><input class="ui-search__input" id="deal-search" type="search" aria-label="Search deals" placeholder="Search deals…" value="${escape(pipelineSearch)}"></div><select class="ui-select" id="pipeline-owner" aria-label="Filter deals by owner"><option value="">All owners</option>${owners.map(o=>`<option ${o===pipelineOwner?'selected':''}>${o}</option>`).join('')}</select></div></div><div class="deal-board" id="deal-board" aria-label="Sales pipeline">${boardContents()}</div>`;
  }
  function profileField(label,value,iconName) {return `<div class="contact-profile__field"><span class="contact-profile__field-icon">${icon(iconName)}</span><div><span class="contact-profile__field-label">${label}</span><span class="contact-profile__field-value">${value}</span></div></div>`;}
  function contactActivity(c,onlyNotes=false) {
    const list=(c.activities||[]).filter(a=>!onlyNotes||a.type==='note').slice().sort((a,b)=>b.at.localeCompare(a.at));
    if(!list.length)return `<div class="contact-empty"><span class="contact-empty__icon">${icon('note')}</span><h3 class="contact-empty__title">${onlyNotes?'A little context goes a long way':'Every relationship has a first hello'}</h3><p class="contact-empty__text">${onlyNotes?'Add a note above to keep the important details close.':'Log a conversation or add a note to start the story.'}</p></div>`;
    let lastDate='';
    return `<ol class="activity-feed">${list.map(a=>{const thisDate=a.at.slice(0,10);const heading=thisDate!==lastDate?`<li class="activity-feed__day">${thisDate===day(0)?'Today':thisDate===day(-1)?'Yesterday':dateLabel(thisDate)}</li>`:'';lastDate=thisDate;return `${heading}<li class="activity-feed__item"><span class="activity-feed__icon${['email','call'].includes(a.type)?' activity-feed__icon--'+a.type:''}">${icon(a.type==='email'?'mail':a.type==='call'?'phone':a.type)}</span><div class="activity-feed__content"><div class="activity-feed__top"><h3 class="activity-feed__title">${escape(a.title)}</h3><time class="activity-feed__time" datetime="${escape(a.at)}">${new Date(a.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</time></div>${a.text?`<p class="activity-feed__text">${escape(a.text)}</p>`:''}<p class="activity-feed__byline">${escape(a.by)}</p></div></li>`;}).join('')}</ol>`;
  }
  function renderDetailPanel() {
    const c=data.contacts.find(c=>c.id===contactId);if(!c)return;
    if(detailTab==='deals'){
      const deals=data.deals.filter(d=>d.contactId===c.id);
      $('#detail-panel').innerHTML=`<div class="contact-profile__section-heading"><h2 class="contact-profile__section-name">Deals with ${escape(c.company)}</h2><button class="ui-button ui-button--small" data-action="add-deal" data-contact="${c.id}">${icon('plus')}Add deal</button></div><div class="related-deals">${deals.map(d=>`<button class="related-deals__item" data-action="edit-deal" data-id="${d.id}"><span><span class="related-deals__title">${escape(d.title)}</span><span class="related-deals__stage">${stages.find(s=>s.id===d.stage).name} · Closing ${dateLabel(d.closeDate)}</span></span><span class="related-deals__value">${money(d.value)}</span></button>`).join('')}</div>${!deals.length?'<div class="contact-empty"><h3 class="contact-empty__title">A new opportunity is a conversation away</h3><p class="contact-empty__text">Add a deal to track what comes next.</p></div>':''}`;
      return;
    }
    $('#detail-panel').innerHTML=`<form class="activity-composer" id="note-form"><label class="ui-field__label" for="note-text">Keep the little details.</label><textarea class="activity-composer__input" id="note-text" name="note" placeholder="What should the team know about ${escape(c.name.split(' ')[0])}?" aria-label="Note about ${escape(c.name)}" required maxlength="5000"></textarea><div class="activity-composer__footer"><span class="activity-composer__hint">Only your team can see this note.</span><button class="ui-button ui-button--primary" type="submit" id="save-note" disabled>${icon('plus')}Add note</button></div></form>${contactActivity(c,detailTab==='notes')}`;
  }
  function renderContact() {
    const c=data.contacts.find(c=>c.id===contactId);
    if(!c){$('#main').innerHTML=`<div class="contact-empty"><h1 class="contact-empty__title">This contact is no longer here.</h1><p class="contact-empty__text">Find your next conversation in the contact list.</p><a class="ui-button ui-button--primary" href="#contacts">Back to contacts</a></div>`;return;}
    const deals=data.deals.filter(d=>d.contactId===c.id&&d.stage!=='won');
    $('#main').innerHTML=`<a class="contact-back" href="#contacts">${icon('chevron-left')}Back to all contacts</a><div class="page-heading"><div><h1 class="page-heading__title">The person behind the partnership.</h1><p class="page-heading__description">The details that make the next conversation feel personal.</p></div><button class="ui-button" data-action="edit-contact" data-id="${c.id}">${icon('edit')}Edit contact</button></div><div class="contact-profile"><aside class="contact-profile__identity" aria-label="Contact information">${avatar(c.name,c.tone,'large')}<h2 class="contact-profile__name">${escape(c.name)}</h2><p class="contact-profile__role">${escape(c.role)} at ${escape(c.company)}</p>${statusBadge(c.status)}<div class="contact-profile__actions"><a class="ui-button ui-button--primary" href="mailto:${escape(c.email)}">${icon('mail')}Email</a><button class="ui-button" data-action="log-call" data-id="${c.id}">${icon('phone')}Log call</button></div><h3 class="contact-profile__section-title">Contact details</h3><div class="contact-profile__fields">${profileField('Email',`<a href="mailto:${escape(c.email)}">${escape(c.email)}</a>`,'mail')}${profileField('Phone',c.phone?`<a href="tel:${escape(c.phone.replace(/[^+0-9]/g,''))}">${escape(c.phone)}</a>`:'Add a phone number','phone')}${profileField('Company',escape(c.company),'building')}${profileField('Location',escape(c.location||'Not added yet'),'location')}</div><h3 class="contact-profile__section-title">Relationship owner</h3><div class="contact-ledger__owner">${avatar(c.owner,ownerTone(c.owner),'small')}${escape(c.owner)}${c.owner===owners[0]?' (you)':''}</div><h3 class="contact-profile__section-title">Tags</h3><div class="contact-profile__tags">${(c.tags||[]).map(t=>`<span class="contact-profile__tag">${escape(t)}</span>`).join('')||'<span class="ui-form__hint">No tags yet</span>'}</div><p class="contact-profile__added">Added ${dateLabel(c.created)} by ${escape(c.owner.split(' ')[0])}</p></aside><section class="contact-profile__main" aria-label="Relationship history"><div class="contact-profile__summary"><div><p class="contact-profile__summary-title">${c.followUp?'A thoughtful follow-up is due.':'Keep a good thing going.'}</p><p class="contact-profile__summary-copy">${c.followUp?'Check in and keep the conversation moving.':`Last connected ${dateLabel(c.lastContact)}. Make the next one count.`}</p></div><div><p class="contact-profile__summary-label">Open deal value</p><p class="contact-profile__summary-value">${money(deals.reduce((s,d)=>s+d.value,0))}</p></div></div><div class="contact-tabs" role="tablist" aria-label="Contact information views">${[['activity','Activity'],['notes','Notes'],['deals','Deals']].map(([id,label])=>`<button class="contact-tabs__button${detailTab===id?' is-selected':''}" id="detail-tab-${id}" role="tab" aria-selected="${detailTab===id}" aria-controls="detail-panel" tabindex="${detailTab===id?'0':'-1'}" data-detail-tab="${id}">${label}${id==='deals'?`<span class="contact-tabs__count">${data.deals.filter(d=>d.contactId===c.id).length}</span>`:''}</button>`).join('')}</div><div id="detail-panel" role="tabpanel" aria-labelledby="detail-tab-${detailTab}"></div></section></div>`;
    renderDetailPanel();
  }
  function render() {
    const previous=document.activeElement;
    document.title=`${view==='pipeline'?'Deals pipeline':view==='contact'?data.contacts.find(c=>c.id===contactId)?.name||'Contact':'Contacts'} · Folio`;
    $('#breadcrumb').textContent=view==='pipeline'?'Deals pipeline':view==='contact'?`Contacts / ${data.contacts.find(c=>c.id===contactId)?.name||'Contact'}`:'Contacts';
    $('#nav-count').textContent=data.contacts.length;
    $$('[data-nav]').forEach(a=>{const current=a.dataset.nav===(view==='contact'?'contacts':view);a.classList.toggle('is-current',current);if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    if(view==='pipeline')renderPipeline();else if(view==='contact')renderContact();else renderContacts();
    restoreFocus(previous);
  }
  function route() {
    const hash=location.hash.slice(1), previousView=view, previousContact=contactId;
    if(hash.startsWith('contact/')){view='contact';contactId=hash.split('/')[1];if(previousContact!==contactId)detailTab='activity';}
    else{view=hash==='pipeline'?'pipeline':'contacts';contactId=null;}
    render();
    if(previousView!==view||previousContact!==contactId){window.scrollTo(0,0);if(keyboard)$('#main').focus();}
  }
  function modal(title,body,description='') {
    if(!$('#modal').open)lastTrigger=document.activeElement;
    $('#modal-content').innerHTML=`<div class="ui-modal__header"><div><h2 class="ui-modal__title" id="modal-title">${escape(title)}</h2>${description?`<p class="ui-modal__description">${escape(description)}</p>`:''}</div><div class="ui-modal__close"><button class="ui-icon-button" data-action="close-modal" aria-label="Close dialog">${icon('close')}</button></div></div>${body}`;
    $('#modal').classList.toggle('ui-modal--keyboard',keyboard);
    if(!$('#modal').open)$('#modal').showModal();
    if(matchMedia('(pointer:coarse)').matches)$('#modal-title').setAttribute('tabindex','-1');
    const target=matchMedia('(pointer:coarse)').matches?$('#modal-title'):$('input,textarea,select', $('#modal-content'));
    target?.focus({preventScroll:true});
  }
  function closeModal() {$('#modal').close();if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true});}
  const field = (label,name,value='',type='text',required=false,autocomplete='off') => `<label class="ui-field"><span class="ui-field__label">${label}${required?' *':''}</span><input class="ui-field__input" name="${name}" value="${escape(value)}" type="${type}" ${required?'required':''} autocomplete="${autocomplete}" maxlength="${name==='name'?100:200}"></label>`;
  const selectField = (label,name,values,current) => `<label class="ui-field"><span class="ui-field__label">${label}</span><select class="ui-field__input" name="${name}">${values.map(v=>`<option value="${escape(typeof v==='string'?v:v.id)}" ${(typeof v==='string'?v:v.id)===current?'selected':''}>${escape(typeof v==='string'?v:v.name)}</option>`).join('')}</select></label>`;
  const formActions = label => `<p class="ui-form__error" id="form-error" role="alert" hidden></p><div class="ui-modal__actions"><button class="ui-button" type="button" data-action="close-modal">Cancel</button><button class="ui-button ui-button--primary" type="submit">${label}</button></div>`;
  function contactForm(id) {
    const c=data.contacts.find(c=>c.id===id)||{};
    modal(id?'Edit contact':'A new connection.',`<form class="ui-form" id="contact-form" data-id="${id||''}">${field('Full name','name',c.name,'text',true,'name')}<div class="ui-form__row">${field('Work email','email',c.email,'email',true,'email')}${field('Phone','phone',c.phone,'tel',false,'tel')}</div><div class="ui-form__row">${field('Company','company',c.company,'text',true,'organization')}${field('Job title','role',c.role,'text',false,'organization-title')}</div><div class="ui-form__row">${selectField('Status','status',['Lead','Prospect','Customer','Inactive'],c.status||'Lead')}${selectField('Owner','owner',owners,c.owner||owners[0])}</div>${field('Location','location',c.location,'text',false,'address-level2')}${field('Tags, separated by commas','tags',(c.tags||[]).join(', '))}${formActions(id?'Save changes':'Add contact')}</form>`,id?'Keep the little details up to date.':'Start with the essentials. The relationship grows from here.');
  }
  function dealForm(id,stage='discovery',cId=null) {
    if(!data.contacts.length){modal('Start with a person.',`<p class="ui-modal__copy">Add a contact before creating their first deal.</p><button class="ui-button ui-button--primary" data-action="add-contact">${icon('plus')}Add contact</button>`);return;}
    const d=data.deals.find(d=>d.id===id)||{};
    modal(id?'A little progress.':'A new opportunity.',`<form class="ui-form" id="deal-form" data-id="${id||''}">${field('Deal name','title',d.title,'text',true)}${selectField('Contact','contactId',data.contacts.map(c=>({id:c.id,name:`${c.name} · ${c.company}`})),d.contactId||cId||data.contacts[0].id)}<div class="ui-form__row">${field('Deal value (USD)','value',d.value||'','number',true)}${field('Expected close date','closeDate',d.closeDate||day(14),'date',true)}</div><div class="ui-form__row">${selectField('Stage','stage',stages,d.stage||stage)}${selectField('Owner','owner',owners,d.owner||owners[0])}</div>${id?'<p class="ui-form__hint">Change the stage to move this deal along the pipeline.</p>':''}${formActions(id?'Save deal':'Add deal')}</form>`,id?'Update the details and decide what comes next.':'Give your next conversation somewhere to go.');
    const value=$('[name=value]',$('#deal-form'));value.min='1';value.max='1000000000';value.step='1';
  }
  function exportContacts(contacts) {
    if(!contacts.length){toast('Choose at least one contact to export.');return;}
    const columns=['name','email','company','role','phone','status','owner','location'];
    const csv=columns.join(',')+'\r\n'+contacts.map(c=>columns.map(k=>`"${String(c[k]||'').replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'}));
    const link=document.createElement('a');link.href=url;link.download=`folio-contacts-${day(0)}.csv`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast(`${contacts.length} contact${contacts.length===1?'':'s'} exported.`);
  }
  function parseCSV(text) {
    const rows=[];let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){
      const ch=text[i];
      if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}
      else if(ch===','&&!quoted){row.push(cell);cell='';}
      else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}
      else cell+=ch;
    }
    if(quoted)throw new Error('A quoted field is missing its closing quote. Check the CSV and try again.');
    row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
    return rows;
  }
  function importDialog() {
    modal('Bring your people along.',`<p class="ui-modal__copy">Import contacts from a CSV file. Include <strong>name</strong>, <strong>email</strong>, and <strong>company</strong> columns. You can also include role, phone, status, owner, and location.</p><p class="ui-form__hint">Contacts with an email already in Folio will be skipped. Your existing contacts stay in place.</p><div class="ui-modal__actions"><button class="ui-button" data-action="download-template">${icon('download')}Sample CSV</button><button class="ui-button ui-button--primary" data-action="choose-csv">${icon('upload')}Choose CSV file</button></div><p class="ui-form__error" id="import-error" role="alert" hidden></p>`);
  }
  async function importFile(file) {
    try {
      if(file.size>2000000)throw new Error('Choose a CSV smaller than 2 MB.');
      const rows=parseCSV((await file.text()).replace(/^\uFEFF/,''));
      if(rows.length<2)throw new Error('Add at least one contact below the column headings.');
      const headers=rows.shift().map(h=>h.trim().toLowerCase());
      if(!['name','email','company'].every(h=>headers.includes(h)))throw new Error('The first row must include name, email, and company columns.');
      const existing=new Set(data.contacts.map(c=>c.email.toLowerCase()));
      let skipped=0;
      const additions=[];
      rows.forEach((row,i)=>{
        const c=Object.fromEntries(headers.map((h,index)=>[h,(row[index]||'').trim()]));
        if(!c.name||!c.company||!/^\S+@\S+\.\S+$/.test(c.email)||existing.has(c.email.toLowerCase())){skipped++;return;}
        existing.add(c.email.toLowerCase());
        additions.push({id:crypto.randomUUID(),name:c.name.slice(0,100),email:c.email,company:c.company.slice(0,200),role:c.role||'',phone:c.phone||'',status:['Lead','Prospect','Customer','Inactive'].includes(c.status)?c.status:'Lead',owner:owners.includes(c.owner)?c.owner:owners[0],location:c.location||'',tone:tones[i%tones.length],tags:['Imported'],activities:[],created:day(0),lastContact:day(0),followUp:false});
      });
      if(!additions.length)throw new Error(`No contacts were imported. ${skipped} row${skipped===1?' was':'s were'} missing required details, had an invalid email, or already existed.`);
      data.contacts.unshift(...additions);save();closeModal();page=1;render();
      toast(`${additions.length} contact${additions.length===1?'':'s'} imported.${skipped?` ${skipped} duplicate or incomplete rows skipped.`:''}`,()=>{data.contacts=data.contacts.filter(c=>!additions.some(a=>a.id===c.id));save();render();toast('Import undone.');});
    }catch(error){const el=$('#import-error');if(el){el.textContent=error.message;el.hidden=false;}else toast(error.message);}
  }
  function moveDeal(id,newStage) {
    const d=data.deals.find(d=>d.id===id);if(!d||d.stage===newStage)return;
    const oldStage=d.stage;d.stage=newStage;save();render();
    toast(`“${d.title}” moved to ${stages.find(s=>s.id===newStage).name}.`,()=>{d.stage=oldStage;save();render();toast('Deal move undone.');});
  }
  const actions = {
    'skip-main':()=>$('#main').focus(),
    'add-contact':()=>contactForm(),
    'edit-contact':el=>contactForm(el.dataset.id),
    'contact-menu':el=>{const c=data.contacts.find(c=>c.id===el.dataset.id);modal(c.name,`<div class="ui-form"><a class="ui-button" href="#contact/${c.id}" data-action="close-modal">${icon('users')}View contact</a><button class="ui-button" data-action="edit-contact" data-id="${c.id}">${icon('edit')}Edit contact</button><button class="ui-button" data-action="toggle-follow-up" data-id="${c.id}">${icon('clock')}${c.followUp?'Mark follow-up complete':'Add follow-up reminder'}</button><button class="ui-button ui-button--danger" data-action="delete-contact" data-id="${c.id}">Delete contact</button></div>`);},
    'delete-contact':el=>{const c=data.contacts.find(c=>c.id===el.dataset.id);modal('Delete this contact?',`<p class="ui-modal__copy">${escape(c.name)} and their linked deals will be removed from this workspace. You can undo this immediately afterward.</p><div class="ui-modal__actions"><button class="ui-button" data-action="close-modal">Keep contact</button><button class="ui-button ui-button--danger" data-action="confirm-delete" data-id="${c.id}">Delete contact</button></div>`);},
    'confirm-delete':el=>{const c=data.contacts.find(c=>c.id===el.dataset.id),index=data.contacts.indexOf(c),deals=data.deals.filter(d=>d.contactId===c.id);data.contacts.splice(index,1);data.deals=data.deals.filter(d=>d.contactId!==c.id);selected.delete(c.id);save();closeModal();if(view==='contact')location.hash='contacts';else render();toast(`${c.name} deleted.`,()=>{data.contacts.splice(index,0,c);data.deals.push(...deals);save();render();toast('Contact restored.');});},
    'toggle-follow-up':el=>{const c=data.contacts.find(c=>c.id===el.dataset.id);c.followUp=!c.followUp;save();closeModal();render();toast(c.followUp?'Follow-up reminder added.':'Follow-up marked complete.');},
    'close-modal':closeModal,
    'close-toast':()=>{clearTimeout(toastTimer);$('#toast').hidden=true;undoAction=null;},
    undo:()=>{const action=undoAction;undoAction=null;action?.();},
    'next-page':()=>{page++;updateTable();},
    'previous-page':()=>{page--;updateTable();},
    'sort-name':()=>{sortAscending=sortAscending===null?true:!sortAscending;page=1;updateTable();},
    'clear-filters':()=>{search='';statusFilter='';ownerFilter='';contactTab='all';page=1;renderContacts();},
    'clear-selection':()=>{selected.clear();updateTable();},
    'bulk-owner':()=>modal('Give every relationship an owner.',`<form class="ui-form" id="bulk-owner-form">${selectField('Assign selected contacts to','owner',owners,owners[0])}${formActions('Assign owner')}</form>`,`${selected.size} selected contacts will be updated.`),
    'export-selected':()=>exportContacts(data.contacts.filter(c=>selected.has(c.id))),
    'export-all':()=>exportContacts(filteredContacts()),
    import:importDialog,
    'choose-csv':()=>{$('#import-file').value='';$('#import-file').click();},
    'download-template':()=>exportContacts([{name:'Jordan Lee',email:'jordan@example.com',company:'Example Studio',role:'Sales Director',phone:'',status:'Lead',owner:owners[0],location:'New York, NY'}]),
    'add-deal':el=>dealForm(null,el.dataset.stage||'discovery',el.dataset.contact||null),
    'edit-deal':el=>dealForm(el.dataset.id),
    'global-search':()=>{if(view==='contact'){location.hash='contacts';requestAnimationFrame(()=>$('#contact-search')?.focus());}else $(view==='pipeline'?'#deal-search':'#contact-search')?.focus();},
    'log-call':el=>{const c=data.contacts.find(c=>c.id===el.dataset.id);modal('A conversation worth remembering.',`<form class="ui-form" id="call-form" data-id="${c.id}">${field('Call title','title',`Call with ${c.name.split(' ')[0]}`,'text',true)}<label class="ui-field"><span class="ui-field__label">What did you talk about?</span><textarea class="ui-field__input ui-field__input--multiline" name="notes" required maxlength="5000" placeholder="Key takeaways and next steps…"></textarea></label><label class="ui-filter"><input name="complete" type="checkbox" checked>Mark follow-up complete</label>${formActions('Log call')}</form>`,`Keep ${c.name.split(' ')[0]}’s story up to date.`);},
    notifications:()=>{const due=data.contacts.filter(c=>c.followUp);modal('A few people to check in with.',`<div class="reminder-list">${due.map(c=>`<div class="reminder-list__item"><a class="reminder-list__name" href="#contact/${c.id}" data-action="close-modal">${avatar(c.name,c.tone)}${escape(c.name)}${icon('arrow-up-right')}</a><p class="reminder-list__text">${escape(c.company)} · Follow up on the next step</p></div>`).join('')||'<p class="ui-modal__copy">You’re all caught up. Your next follow-up will appear here.</p>'}</div>`,`${due.length} follow-up${due.length===1?'':'s'} need a little attention.`);},
    help:()=>modal('A little help, right here.',`<p class="ui-modal__copy">Folio keeps your contacts, conversations, and deals in one thoughtful workspace.</p><ul class="ui-modal__list"><li>Open any contact to see their story and add notes.</li><li>Drag deals between pipeline stages, or open a deal to edit its stage.</li><li>Press <strong>/</strong> to jump to search.</li><li>Import and export your contacts as CSV files.</li></ul><p class="ui-modal__copy">This is a demo workspace with fictional people. Your changes are saved in this browser.</p><div class="ui-modal__actions"><button class="ui-button ui-button--primary" data-action="close-modal">Back to my workspace</button></div>`),
    profile:()=>modal('Your corner of Folio.',`<div class="contact-ledger__person">${avatar(owners[0],'sage','large')}<div><h3 class="contact-profile__section-name">Alex Morgan</h3><p class="ui-modal__description">alex@studio.co · Workspace admin</p></div></div><p class="ui-modal__copy">You’re part of Studio workspace with Jamie Chen and Taylor Brooks. This demo keeps your team’s data on this device.</p><div class="ui-modal__actions"><button class="ui-button" data-action="export-all">${icon('download')}Export contacts</button><button class="ui-button ui-button--primary" data-action="close-modal">Back to workspace</button></div>`)
  };
  document.addEventListener('click',event=>{
    const actionEl=event.target.closest('[data-action]');
    if(actionEl){if(actionEl.dataset.action==='skip-main')event.preventDefault();actions[actionEl.dataset.action]?.(actionEl);return;}
    const contactTabEl=event.target.closest('[data-contact-tab]');
    if(contactTabEl){contactTab=contactTabEl.dataset.contactTab;page=1;renderContacts();$(`[data-contact-tab="${contactTab}"]`)?.focus({preventScroll:true});return;}
    const detailTabEl=event.target.closest('[data-detail-tab]');
    if(detailTabEl){detailTab=detailTabEl.dataset.detailTab;renderContact();$(`[data-detail-tab="${detailTab}"]`)?.focus({preventScroll:true});}
  });
  document.addEventListener('input',event=>{
    if(event.target.id==='contact-search'){search=event.target.value;page=1;updateTable();}
    if(event.target.id==='deal-search'){pipelineSearch=event.target.value;$('#deal-board').innerHTML=boardContents();}
    if(event.target.id==='note-text')$('#save-note').disabled=!event.target.value.trim();
  });
  document.addEventListener('change',event=>{
    const el=event.target;
    if(el.id==='status-filter'){statusFilter=el.value;page=1;updateTable();}
    if(el.id==='owner-filter'){ownerFilter=el.value;page=1;updateTable();}
    if(el.id==='pipeline-owner'){pipelineOwner=el.value;$('#deal-board').innerHTML=boardContents();}
    if(el.dataset.select){el.checked?selected.add(el.dataset.select):selected.delete(el.dataset.select);updateTable();$(`[data-select="${el.dataset.select}"]`)?.focus({preventScroll:true});}
    if(el.id==='select-all'){contactRows().forEach(c=>el.checked?selected.add(c.id):selected.delete(c.id));updateTable();$('#select-all')?.focus({preventScroll:true});}
    if(el.id==='import-file'&&el.files[0])importFile(el.files[0]);
  });
  document.addEventListener('submit',event=>{
    event.preventDefault();const form=event.target;const values=Object.fromEntries(new FormData(form));
    const error=message=>{const el=$('#form-error');if(el){el.textContent=message;el.hidden=false;}};
    if(form.id==='contact-form'){
      for(const key of Object.keys(values))values[key]=values[key].trim();
      if(!values.name||!values.company)return error('Add a name and company to save this contact.');
      if(!/^\S+@\S+\.\S+$/.test(values.email))return error('Add a complete email address, like name@company.com.');
      if(data.contacts.some(c=>c.email.toLowerCase()===values.email.toLowerCase()&&c.id!==form.dataset.id))return error('A contact with this email is already in your workspace.');
      const existing=data.contacts.find(c=>c.id===form.dataset.id);
      const updates={...values,tags:values.tags.split(',').map(t=>t.trim()).filter(Boolean).slice(0,10)};
      if(existing)Object.assign(existing,updates);else data.contacts.unshift({...updates,id:crypto.randomUUID(),tone:tones[data.contacts.length%tones.length],created:day(0),lastContact:day(0),followUp:false,activities:[]});
      save();closeModal();page=1;render();toast(existing?'Contact details updated.':`${values.name} added. A good place to start.`);
    }
    if(form.id==='deal-form'){
      values.title=values.title.trim();values.value=Number(values.value);
      if(!values.title)return error('Give this deal a name.');
      if(!Number.isFinite(values.value)||values.value<=0||values.value>1000000000)return error('Enter a deal value between $1 and $1,000,000,000.');
      const existing=data.deals.find(d=>d.id===form.dataset.id),oldStage=existing?.stage;
      if(existing)Object.assign(existing,values);else data.deals.unshift({...values,id:crypto.randomUUID()});
      save();closeModal();render();toast(existing?(oldStage!==values.stage?`Deal moved to ${stages.find(s=>s.id===values.stage).name}.`:'Deal details updated.'):'A new opportunity added to your pipeline.');
    }
    if(form.id==='note-form'){
      const text=values.note.trim();if(!text)return;
      const c=data.contacts.find(c=>c.id===contactId);c.activities.unshift({id:crypto.randomUUID(),type:'note',title:'A note from Alex',text,by:owners[0],at:new Date().toISOString()});save();renderDetailPanel();$('#note-text')?.focus({preventScroll:true});toast('Note added. The little details matter.');
    }
    if(form.id==='call-form'){
      if(!values.title.trim()||!values.notes.trim())return error('Add a call title and a few notes before saving.');
      const c=data.contacts.find(c=>c.id===form.dataset.id);c.activities.unshift({id:crypto.randomUUID(),type:'call',title:values.title.trim(),text:values.notes.trim(),by:owners[0],at:new Date().toISOString()});c.lastContact=day(0);if(values.complete)c.followUp=false;save();closeModal();render();toast('Call logged. Your team is up to date.');
    }
    if(form.id==='bulk-owner-form'){
      const before=data.contacts.filter(c=>selected.has(c.id)).map(c=>({id:c.id,owner:c.owner}));
      data.contacts.forEach(c=>{if(selected.has(c.id))c.owner=values.owner;});save();closeModal();selected.clear();render();toast(`${before.length} contacts assigned to ${values.owner.split(' ')[0]}.`,()=>{before.forEach(item=>{const c=data.contacts.find(c=>c.id===item.id);if(c)c.owner=item.owner;});save();render();toast('Owner assignment undone.');});
    }
  });
  document.addEventListener('keydown',event=>{
    keyboard=true;$('.crm-shell').classList.add('crm-shell--keyboard');
    if(event.key==='/'&&!event.metaKey&&!event.ctrlKey&&!event.altKey&&!['INPUT','TEXTAREA','SELECT'].includes(event.target.tagName)&&!$('#modal').open){event.preventDefault();actions['global-search']();}
    if(event.key==='Escape'&&!$('#modal').open&&['contact-search','deal-search'].includes(event.target.id)){event.target.value='';event.target.dispatchEvent(new Event('input',{bubbles:true}));event.target.blur();}
    const tab=event.target.closest('[role=tab]');
    if(tab&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
      event.preventDefault();const tabs=$$('[role=tab]',tab.closest('[role=tablist]'));let index=tabs.indexOf(tab);index=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[index].click();
    }
    if((event.metaKey||event.ctrlKey)&&event.key==='Enter'&&event.target.id==='note-text'&&!$('#save-note')?.disabled)$('#note-form').requestSubmit();
  });
  document.addEventListener('pointerdown',()=>{keyboard=false;$('.crm-shell').classList.remove('crm-shell--keyboard');});
  $('#modal').addEventListener('click',event=>{if(event.target===$('#modal')){const r=$('#modal').getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeModal();}});
  $('#modal').addEventListener('cancel',event=>{event.preventDefault();closeModal();});
  let draggedDeal=null;
  document.addEventListener('dragstart',event=>{const card=event.target.closest('[data-deal]');if(!card)return;draggedDeal=card.dataset.deal;event.dataTransfer.setData('text/plain',draggedDeal);event.dataTransfer.effectAllowed='move';});
  document.addEventListener('dragover',event=>{const column=event.target.closest('[data-stage]');if(!column||!column.classList.contains('deal-board__column')||!draggedDeal)return;event.preventDefault();$$('.is-drop-target').forEach(el=>{if(el!==column){el.classList.remove('is-drop-target');el.removeAttribute('aria-dropeffect');}});column.classList.add('is-drop-target');column.setAttribute('aria-dropeffect','move');event.dataTransfer.dropEffect='move';});
  document.addEventListener('dragleave',event=>{const column=event.target.closest('.deal-board__column');if(column&&!column.contains(event.relatedTarget)){column.classList.remove('is-drop-target');column.removeAttribute('aria-dropeffect');}});
  document.addEventListener('drop',event=>{const column=event.target.closest('.deal-board__column');if(!column||!draggedDeal)return;event.preventDefault();moveDeal(draggedDeal,column.dataset.stage);draggedDeal=null;});
  document.addEventListener('dragend',()=>{draggedDeal=null;$$('.is-drop-target').forEach(el=>{el.classList.remove('is-drop-target');el.removeAttribute('aria-dropeffect');});});
  window.addEventListener('hashchange',()=>{if($('#modal').open)closeModal();route();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(toastTimer);else if(!$('#toast').hidden)toastTimer=setTimeout(()=>{$('#toast').hidden=true;undoAction=null;},6500);});
  $('.workspace-header__date').textContent=today.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
  hydrateIcons();route();
})();

(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = (name, extra = '') => `<svg class="icon ${extra}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const localDate = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const today = localDate(new Date());
  const yesterday = localDate(new Date(new Date().setDate(new Date().getDate()-1)));
  const dateAfterDays = days => {const date=new Date();date.setDate(date.getDate()+days);return localDate(date);};
  const owners = ['Alex Morgan', 'Jamie Chen', 'Sam Rivera'];
  const stages = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won'];
  const colors = ['lavender', 'peach', 'mint', 'blue', 'rose', 'yellow'];
  const money = n => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
  const shortMoney = n => n >= 1000 ? '$' + (n / 1000).toLocaleString('en-US',{maximumFractionDigits:1}) + 'k' : money(n);
  const initials = name => name.split(' ').filter(Boolean).map(s => s[0]).slice(0,2).join('').toUpperCase();
  const fullName = c => `${c.firstName} ${c.lastName}`.trim();
  const uid = prefix => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  const dateLabel = date => !date ? 'Not yet' : new Date(date.slice(0,10) + 'T12:00:00').toLocaleDateString('en-US', {month:'short',day:'numeric'});
  const relativeDate = date => date?.slice(0,10) === today ? 'Today' : date?.slice(0,10) === yesterday ? 'Yesterday' : dateLabel(date);
  const avatar = (c, cls='') => `<span class="avatar ${escape(c.color || 'lavender')} ${cls}" aria-hidden="true">${escape(c.initials || initials(fullName(c)))}</span>`;
  const ownerAvatar = name => `<span class="avatar owner ${name === 'Jamie Chen' ? 'peach' : name === 'Sam Rivera' ? 'mint' : ''}" title="${escape(name)}" aria-hidden="true">${escape(initials(name))}</span>`;
  const company = name => `<span class="company-cell"><span class="company-symbol ${name === 'Layers' ? 'layers' : ''}" aria-hidden="true">${({Layers:'▱',Sisyphus:'✳',Catalog:'◒',Circooles:'◉',Hourglass:'⌛',Command:'⌘',Goodwell:'↗',Quotient:'◈'})[name] || escape(name?.[0] || '·')}</span>${escape(name || 'Independent')}</span>`;
  const badge = status => `<span class="status ${escape(status.toLowerCase())}">${escape(status)}</span>`;
  let storageAvailable = true;
  let data;
  try { const saved = JSON.parse(localStorage.getItem('folio-crm-v1')); data = saved && Array.isArray(saved.contacts) && Array.isArray(saved.deals) && Array.isArray(saved.activities) ? saved : structuredClone(window.FOLIO_DATA); }
  catch { data = structuredClone(window.FOLIO_DATA); }
  data.preferences ||= {workspace:'Acme Studio'};
  const state = {view:'contacts',contactId:null,segment:'all',query:'',owner:'all',status:'all',sort:'recent',page:1,pageSize:8,layout:'list',selected:new Set(),detailTab:'activity',pipelineQuery:'',pipelineOwner:'all',pipelineView:'board',activityType:'all'};
  let lastModalFocus = null;
  let popoverAnchor = null;
  let toastTimer;
  function persist() {
    try {localStorage.setItem('folio-crm-v1', JSON.stringify(data));storageAvailable=true;}
    catch {storageAvailable=false;}
    updateSaveStatus();
  }
  function updateSaveStatus() {
    const footer = $('.workspace-footer>span');
    footer.classList.toggle('save-warning', !storageAvailable);
    footer.innerHTML = `<span class="live-dot"></span>${storageAvailable ? 'All changes saved on this device' : 'Changes kept for this session only'}`;
  }
  function toast(message) {
    clearTimeout(toastTimer);
    $('#toast-root').innerHTML = `<div class="toast">${icon('check')}${escape(message)}</div>`;
    toastTimer = setTimeout(() => {$('#toast-root').innerHTML='';}, 3400);
  }
  function navigate(view, id) {
    closePopover();
    state.view=view;
    state.contactId=id || null;
    if (view === 'contact') state.detailTab='activity';
    const hash = view === 'contact' ? `#contact/${encodeURIComponent(id)}` : `#${view}`;
    if (location.hash !== hash) history.pushState(null,'',hash);
    $('#sidebar').classList.remove('open');
    render();
    window.scrollTo({top:0,behavior:'instant'});
  }
  function readHash() {
    const [view,id] = location.hash.slice(1).split('/');
    state.view = ['contacts','pipeline','activity','contact'].includes(view) ? view : 'contacts';
    state.contactId = id ? decodeURIComponent(id) : null;
    render();
  }
  function sidebar() {
    const activeDeals = data.deals.filter(d=>d.stage!=='Won').length;
    const selectedList = state.view==='contacts' ? state.segment : '';
    $('#sidebar').innerHTML = `
      <a class="brand" href="#contacts" aria-label="Folio home"><span class="brand-mark"><i></i><i></i><i></i></span>folio<span class="brand-period">.</span></a>
      <button class="workspace-picker" data-action="settings"><span class="workspace-icon">${escape(data.preferences.workspace[0] || 'A')}</span><span class="workspace-name">${escape(data.preferences.workspace)}</span>${icon('down')}</button>
      <div class="nav-section-label">WORKSPACE</div>
      <nav aria-label="Main navigation">
        <button class="nav-item ${['contacts','contact'].includes(state.view)?'active':''}" data-action="nav" data-view="contacts">${icon('contacts')}Contacts<span class="nav-count">${data.contacts.length}</span></button>
        <button class="nav-item ${state.view==='pipeline'?'active':''}" data-action="nav" data-view="pipeline">${icon('pipeline')}Deals pipeline<span class="nav-count">${activeDeals}</span></button>
        <button class="nav-item ${state.view==='activity'?'active':''}" data-action="nav" data-view="activity">${icon('activity')}Activity</button>
      </nav>
      <div class="nav-section-label">YOUR LISTS</div>
      <nav aria-label="Contact lists">
        <button class="nav-item ${selectedList==='mine'?'active':''}" data-action="list" data-value="mine">${icon('star')}My contacts</button>
        <button class="nav-item ${selectedList==='Customer'?'active':''}" data-action="list" data-value="Customer"><span class="list-dot pink"></span>Customers</button>
        <button class="nav-item ${selectedList==='Partner'?'active':''}" data-action="list" data-value="Partner"><span class="list-dot"></span>Partners</button>
        <button class="nav-item ${selectedList==='favorite'?'active':''}" data-action="list" data-value="favorite"><span class="list-dot orange"></span>Favorites</button>
      </nav>
      <div class="sidebar-bottom">
        <div class="guide-card"><div class="guide-art">${icon('sparkles')}<span></span></div><strong>Good things grow together.</strong><p>A little organization goes a long way.<br>Make yourself at home.</p><button class="guide-link" data-action="guide">Take a quick tour ${icon('arrow-right')}</button></div>
        <button class="nav-item" data-action="settings">${icon('settings')}Settings</button>
        <button class="user-menu" data-action="settings"><span class="avatar profile">AM</span><span class="user-copy"><strong>Alex Morgan</strong><small>Personal workspace</small></span>${icon('down')}</button>
      </div>`;
  }
  function topbar() {
    const labels = {contacts:'Contacts',pipeline:'Deals pipeline',activity:'Activity',contact:'Contacts'};
    const c = data.contacts.find(c=>c.id===state.contactId);
    $('#topbar').innerHTML=`<div class="breadcrumbs"><button class="icon-button mobile-menu" data-action="toggle-sidebar" aria-label="Open navigation">${icon('menu')}</button><span>Workspace</span>${icon('chevron')}<span>${labels[state.view]}</span>${state.view==='contact' && c ? `${icon('chevron')}<span>${escape(fullName(c))}</span>`:''}</div>
      <div class="topbar-right"><button class="global-search" data-action="global-search" aria-label="Search workspace">${icon('search')}<span>Search anything...</span><span class="kbd">⌘ K</span></button><span class="topbar-separator"></span><button class="notification-button" data-action="notifications" aria-label="View follow-up reminders">${icon('bell')}</button><button class="avatar profile" data-action="settings" aria-label="Alex Morgan account settings">AM</button></div>`;
    document.title = `${state.view==='contact' && c ? fullName(c) : labels[state.view]} · Folio`;
  }
  function render() {
    const active=document.activeElement;
    const focusAction=active?.dataset?.action;
    const focusId=active?.dataset?.id;
    const focusValue=active?.dataset?.value;
    if(state.view==='contact' && !data.contacts.some(c=>c.id===state.contactId)) state.view='contacts';
    sidebar(); topbar();
    if(state.view==='contacts') renderContacts();
    else if(state.view==='pipeline') renderPipeline();
    else if(state.view==='contact') renderContact();
    else renderActivity();
    updateSaveStatus();
    if(focusAction){const target=$$('[data-action]').find(el=>el.dataset.action===focusAction&&el.dataset.id===focusId&&el.dataset.value===focusValue);target?.focus({preventScroll:true});}
  }
  const spark = (i) => `<svg class="sparkline" viewBox="0 0 90 38" fill="none" aria-hidden="true"><defs><linearGradient id="spark${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${i%2?'#c9bdde':'#b6cbbd'}" stop-opacity=".25"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs><path d="M1 30 10 26 19 29 28 19 37 22 46 15 55 18 64 10 73 12 89 2V38H1Z" fill="url(#spark${i})"/><path d="M1 30 10 26 19 29 28 19 37 22 46 15 55 18 64 10 73 12 89 2" stroke="${i%2?'#b8a1d5':'#a0bba9'}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function metric(label,value,ico,change,caption,i) { return `<div class="metric"><div class="metric-top">${label}<span class="metric-icon">${icon(ico)}</span></div><div class="metric-value">${value}</div><div class="metric-bottom"><span class="metric-change">${icon('trend')}${change}</span>${caption}</div>${spark(i)}</div>`; }
  function metrics(pipeline=false) {
    const active = data.deals.filter(d=>d.stage!=='Won');
    const won = data.deals.filter(d=>d.stage==='Won');
    const customers = data.contacts.filter(c=>c.status==='Customer');
    const newContacts = data.contacts.filter(c=>c.createdAt.slice(0,7)===today.slice(0,7));
    const wonThisMonth = won.filter(d=>d.closeDate.slice(0,7)===today.slice(0,7));
    return `<div class="metrics">${pipeline ?
      metric('Pipeline value',shortMoney(active.reduce((s,d)=>s+d.value,0)),'briefcase',`${active.length} deals`,'in the pipeline',0)+metric('Active deals',active.length,'pipeline',`${stages.length-1} stages`,'to make it happen',1)+metric('Closed won',shortMoney(won.reduce((s,d)=>s+d.value,0)),'check',`${won.length} deals`,'worth celebrating',2)+metric('Average deal',shortMoney(active.length?active.reduce((s,d)=>s+d.value,0)/active.length:0),'trend','USD','per active deal',3) :
      metric('Total contacts',data.contacts.length,'contacts',`+${newContacts.length}`,'new this month',0)+metric('Customers',customers.length,'heart',`${Math.round(customers.length/Math.max(1,data.contacts.length)*100)}%`,'of your connections',1)+metric('Active deals',active.length,'pipeline',`${wonThisMonth.length} won`,'this month',2)+metric('Pipeline value',shortMoney(active.reduce((s,d)=>s+d.value,0)),'briefcase',`${active.length} deals`,'full of possibility',3)}</div>`;
  }
  function filteredContacts() {
    let list = data.contacts.filter(c=> (state.segment==='all'||(state.segment==='mine'?c.owner===owners[0]:state.segment==='favorite'?c.favorite:c.status===state.segment)) && (state.owner==='all'||c.owner===state.owner) && (state.status==='all'||c.status===state.status) && `${fullName(c)} ${c.company} ${c.email} ${c.tags.join(' ')}`.toLowerCase().includes(state.query.toLowerCase()));
    if(state.sort==='name') list.sort((a,b)=>fullName(a).localeCompare(fullName(b)));
    else if(state.sort==='name-desc') list.sort((a,b)=>fullName(b).localeCompare(fullName(a)));
    else list.sort((a,b)=>(b.lastContact||'').localeCompare(a.lastContact||''));
    return list;
  }
  function renderContacts() {
    const tab = (label,value,count) => `<button class="tab ${state.segment===value?'active':''}" data-action="segment" data-value="${value}" role="tab" aria-selected="${state.segment===value}">${label}<span class="tab-count">${count}</span></button>`;
    const title = state.segment==='favorite'?'Favorites':state.segment==='Partner'?'Partners':'Contacts';
    $('#main').innerHTML=`<section class="contacts-page"><div class="page-heading"><div><h1>${title}</h1><p class="subtitle">A little context. A stronger connection.</p></div><div class="heading-actions"><button class="button import-contact" data-action="import">${icon('upload')}Import contacts</button><button class="button primary" data-action="add-contact">${icon('plus')}Add contact</button></div></div>${metrics()}
      <section class="contacts-panel" aria-label="Your contacts"><div class="panel-top"><div class="tabs" role="tablist" aria-label="Contact lists">${tab('All contacts','all',data.contacts.length)}${tab('My contacts','mine',data.contacts.filter(c=>c.owner===owners[0]).length)}${tab('Customers','Customer',data.contacts.filter(c=>c.status==='Customer').length)}${tab('Prospects','Prospect',data.contacts.filter(c=>c.status==='Prospect').length)}</div><div class="view-switch" aria-label="Contact display"><button data-action="contact-layout" data-value="list" class="${state.layout==='list'?'active':''}" aria-label="Table view" aria-pressed="${state.layout==='list'}">${icon('list')}</button><button data-action="contact-layout" data-value="grid" class="${state.layout==='grid'?'active':''}" aria-label="Grid view" aria-pressed="${state.layout==='grid'}">${icon('grid')}</button></div></div>
      <div class="table-toolbar"><label class="search-box">${icon('search')}<input id="contact-search" type="search" placeholder="Search by name, company, or email..." aria-label="Search contacts" value="${escape(state.query)}"></label><span class="toolbar-spacer"></span><button class="button ${state.status!=='all'?'filter-active':''}" data-action="status-filter">${icon('filter')}${state.status==='all'?'Filters':escape(state.status)}${icon('down')}</button><button class="button owner-filter ${state.owner!=='all'?'filter-active':''}" data-action="owner-filter">${icon('contacts')}${state.owner==='all'?'All owners':escape(state.owner.split(' ')[0])}${icon('down')}</button><button class="icon-button" data-action="export" title="Export contacts" aria-label="Export contacts as CSV">${icon('download')}</button></div><div id="contact-results"></div></section></section>`;
    renderContactResults();
  }
  function renderContactResults() {
    const focusedSelection=document.activeElement?.dataset?.select;
    const focusedSelectAll=document.activeElement?.hasAttribute('data-select-all');
    const filtered=filteredContacts();
    const pages=Math.max(1,Math.ceil(filtered.length/state.pageSize));
    state.page=Math.max(1,Math.min(state.page,pages));
    const start=(state.page-1)*state.pageSize;
    const visible=filtered.slice(start,start+state.pageSize);
    const selected=state.selected.size;
    const bulk = selected?`<div class="bulk-bar"><span>${selected} contact${selected>1?'s':''} selected</span><button data-action="clear-selection" class="text-link">Clear selection</button><button class="button small" data-action="delete-selected">${icon('trash')}Delete selected</button></div>`:'';
    const table = `<div class="table-scroll"><table class="contacts-table"><thead><tr><th><input type="checkbox" aria-label="Select all contacts on this page" data-select-all ${visible.length && visible.every(c=>state.selected.has(c.id))?'checked':''}></th><th><button class="sort-button" data-action="sort-name">Name ${icon(state.sort==='name-desc'?'down':'arrow-up')}</button></th><th>Company</th><th>Status</th><th>Owner</th><th><button class="sort-button" data-action="sort-recent">Last contacted ${icon('down')}</button></th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>${visible.map(c=>`<tr tabindex="0" data-contact-id="${escape(c.id)}" class="${state.selected.has(c.id)?'selected':''}" aria-label="Open ${escape(fullName(c))}"><td><input type="checkbox" aria-label="Select ${escape(fullName(c))}" data-select="${escape(c.id)}" ${state.selected.has(c.id)?'checked':''}></td><td><div class="person-cell">${avatar(c)}<div><span class="person-name">${escape(fullName(c))}</span><span class="person-email">${escape(c.email)}</span></div></div></td><td>${company(c.company)}</td><td>${badge(c.status)}</td><td><span class="owner-cell">${ownerAvatar(c.owner)}<span class="owner-text">${escape(c.owner.split(' ')[0])}</span></span></td><td class="contact-date">${relativeDate(c.lastContact)}</td><td><button class="icon-button" data-action="contact-menu" data-id="${escape(c.id)}" aria-label="Actions for ${escape(fullName(c))}">${icon('more')}</button></td></tr>`).join('')}</tbody></table></div>`;
    const grid=`<div class="contacts-grid">${visible.map(c=>`<article class="contact-card" tabindex="0" data-contact-id="${escape(c.id)}" aria-label="Open ${escape(fullName(c))}"><button class="icon-button" data-action="contact-menu" data-id="${escape(c.id)}" aria-label="Actions for ${escape(fullName(c))}">${icon('more')}</button>${avatar(c)}<h3>${escape(fullName(c))}</h3><p>${escape(c.role)}</p><p>${escape(c.email)}</p><div class="card-bottom">${company(c.company)}${badge(c.status)}</div></article>`).join('')}</div>`;
    const pageNumbers=[...new Set([1,state.page-1,state.page,state.page+1,pages])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);
    const pageButtons=pageNumbers.map((n,i)=>`${i&&n-pageNumbers[i-1]>1?'<span class="page-gap">…</span>':''}<button data-action="page" data-page="${n}" class="${state.page===n?'active':''}" ${state.page===n?'aria-current="page"':''}>${n}</button>`).join('');
    $('#contact-results').innerHTML=bulk+(visible.length?(state.layout==='grid'?grid:table):empty('No contacts found','Try another search or clear your filters.','contacts','reset-filters','Clear filters'))+`<div class="table-footer"><span>Showing <strong>${filtered.length?start+1:0}–${Math.min(start+state.pageSize,filtered.length)}</strong> of <strong>${filtered.length}</strong> contacts</span><div class="pagination"><button data-action="page" data-page="${state.page-1}" aria-label="Previous page" ${state.page===1?'disabled':''}>${icon('chevron','flip')}<span class="page-label">Previous</span></button>${pageButtons}<button data-action="page" data-page="${state.page+1}" aria-label="Next page" ${state.page===pages?'disabled':''}><span class="page-label">Next</span>${icon('chevron')}</button></div></div>`;
    if(focusedSelection)$$('[data-select]').find(el=>el.dataset.select===focusedSelection)?.focus({preventScroll:true});
    else if(focusedSelectAll)$('[data-select-all]')?.focus({preventScroll:true});
  }
  function empty(title,description,ico,action,label){return `<div class="empty-state">${icon(ico)}<h3>${title}</h3><p>${description}</p>${action?`<button class="button small" data-action="${action}">${label}</button>`:''}</div>`;}
  function renderContact() {
    const c = data.contacts.find(c=>c.id===state.contactId);
    const contactDeals = data.deals.filter(d=>d.contactId===c.id);
    const property=(label,value)=>`<div class="property"><span class="property-label">${label}</span><div class="property-value">${value}</div></div>`;
    $('#main').innerHTML=`<section class="contact-detail"><button class="back-link" data-action="nav" data-view="contacts">${icon('arrow-left')}Back to contacts</button><div class="detail-heading">${avatar(c,'large')}<div class="contact-title"><h1>${escape(fullName(c))}${badge(c.status)}</h1><p class="subtitle">${escape(c.role || 'Team member')} at <strong>${escape(c.company || 'Independent')}</strong></p></div><div class="heading-actions"><button class="icon-button favorite ${c.favorite?'active':''}" data-action="favorite" data-id="${escape(c.id)}" aria-label="${c.favorite?'Remove from':'Add to'} favorites" aria-pressed="${!!c.favorite}">${icon('star')}</button><button class="button" data-action="edit-contact" data-id="${escape(c.id)}">${icon('edit')}Edit contact</button><a class="button primary" href="mailto:${escape(c.email)}">${icon('mail')}Send email</a></div></div>
      <div class="detail-columns"><div class="detail-left"><section class="panel"><div class="detail-panel-header"><h2>Contact details</h2><button class="icon-button" data-action="edit-contact" data-id="${escape(c.id)}" aria-label="Edit contact details">${icon('edit')}</button></div><div class="detail-panel-body">${property('Email',`${icon('mail')}<a href="mailto:${escape(c.email)}">${escape(c.email)}</a>`)}${property('Phone',`${icon('phone')}<a href="tel:${escape(c.phone?.replace(/[^+\d]/g,'') || '')}">${escape(c.phone || 'Not provided')}</a>`)}${property('Company',company(c.company))}${property('Job title',`${icon('briefcase')}${escape(c.role || 'Not provided')}`)}${property('Location',`${icon('location')}${escape(c.location || 'Not provided')}`)}</div></section>
      <section class="panel"><div class="detail-panel-header"><h2>Relationship</h2>${icon('heart')}</div><div class="detail-panel-body">${property('Contact owner',`${ownerAvatar(c.owner)}${escape(c.owner)}`)}${property('Status',badge(c.status))}${property('Tags',`<span class="tag-list">${c.tags.map(t=>`<span class="tag">${escape(t)}</span>`).join('') || '<span class="tag">No tags yet</span>'}</span>`)}${property('Added to Folio',`${icon('calendar')}${dateLabel(c.createdAt)}, ${c.createdAt.slice(0,4)}`)}</div></section></div>
      <div class="detail-right"><div class="relationship-banner"><div class="banner-copy">${icon('calendar')}<div><h3>${c.nextFollowUp?'A little follow-up goes a long way.':'Keep the conversation going.'}</h3><p>${c.nextFollowUp?`Your next follow-up is ${dateLabel(c.nextFollowUp)}.`:'Set a reminder for your next conversation.'}</p></div></div><button class="button small" data-action="follow-up" data-id="${escape(c.id)}">${icon('clock')}${c.nextFollowUp?'Reschedule':'Set reminder'}</button></div><section class="panel"><div class="panel-top"><div class="tabs" role="tablist" aria-label="Contact information"><button class="tab ${state.detailTab==='activity'?'active':''}" data-action="detail-tab" data-value="activity" role="tab" aria-selected="${state.detailTab==='activity'}">Activity</button><button class="tab ${state.detailTab==='notes'?'active':''}" data-action="detail-tab" data-value="notes" role="tab" aria-selected="${state.detailTab==='notes'}">Notes<span class="tab-count">${c.notes.length}</span></button><button class="tab ${state.detailTab==='deals'?'active':''}" data-action="detail-tab" data-value="deals" role="tab" aria-selected="${state.detailTab==='deals'}">Deals<span class="tab-count">${contactDeals.length}</span></button></div>${state.detailTab==='deals'?`<button class="icon-button" data-action="add-deal" data-contact="${escape(c.id)}" aria-label="Add a deal">${icon('plus')}</button>`:`<button class="button subtle small" data-action="log-activity" data-id="${escape(c.id)}">${icon('plus')}Log activity</button>`}</div><div id="detail-content"></div></section></div></div></section>`;
    renderDetailContent(c);
  }
  function renderDetailContent(c) {
    const composer=`<form class="composer" id="note-form"><textarea name="note" aria-label="Add a note" placeholder="A good conversation starts with a little context. Add a note..." required maxlength="5000"></textarea><div class="composer-footer"><span>Only visible to your team</span><button class="button primary small" type="submit">${icon('plus')}Add note</button></div></form>`;
    let content='';
    if(state.detailTab==='deals') {
      const deals=data.deals.filter(d=>d.contactId===c.id);
      content=deals.length?deals.map(d=>`<article class="detail-deal" data-action="edit-deal" data-id="${escape(d.id)}" tabindex="0"><span class="deal-name">${escape(d.title)}</span><div class="deal-meta"><span class="deal-amount">${money(d.value)}</span><span class="stage-pill">${escape(d.stage)}</span></div><div class="deal-meta"><span>Expected close ${dateLabel(d.closeDate)}</span><span>${escape(d.owner)}</span></div></article>`).join(''):empty('Room for opportunity','Create a deal to start something good.','pipeline','add-deal','Add deal');
    } else if(state.detailTab==='notes') {
      content=composer+(c.notes.length?`<div class="timeline">${c.notes.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(n=>timelineItem({type:'note',title:'Added a note',description:n.text,date:n.date,author:n.author})).join('')}</div>`:empty('A fresh page','Add your first note above.','note'));
    } else {
      const activities=data.activities.filter(a=>a.contactId===c.id).sort((a,b)=>b.date.localeCompare(a.date));
      content=composer+(activities.length?`<div class="timeline"><div class="timeline-group-label">Recent activity</div>${activities.map(a=>timelineItem(a)).join('')}</div>`:empty('Your story starts here','Log a conversation or add a note.','activity'));
    }
    $('#detail-content').innerHTML=content;
  }
  function timelineItem(a,withContact=false){
    const c=data.contacts.find(c=>c.id===a.contactId);
    return `<div class="timeline-item"><span class="timeline-icon ${escape(a.type)}">${icon(({email:'mail',call:'phone',meeting:'calendar',note:'note'})[a.type]||'activity')}</span><div class="timeline-content"><div class="timeline-title"><strong>${escape(a.title)}</strong><time datetime="${escape(a.date)}">${relativeDate(a.date)}${a.date.includes('T')?' · '+new Date(a.date).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):''}</time></div>${withContact && c?`<p><button class="text-link activity-contact" data-action="open-contact" data-id="${escape(c.id)}">${escape(fullName(c))}</button> · ${escape(c.company)}</p>`:''}<p class="${a.type==='note'?'note-content':''}">${escape(a.description)}</p><span class="activity-author">${ownerAvatar(a.author)}${escape(a.author)}</span></div></div>`;
  }
  function filteredDeals(){return data.deals.filter(d=>(state.pipelineOwner==='all'||d.owner===state.pipelineOwner)&&`${d.title} ${d.company}`.toLowerCase().includes(state.pipelineQuery.toLowerCase()));}
  function renderPipeline(){
    $('#main').innerHTML=`<section class="pipeline-page"><div class="page-heading"><div><h1>Deals pipeline</h1><p class="subtitle">Small steps. Big possibilities.</p></div><div class="heading-actions"><button class="button primary" data-action="add-deal">${icon('plus')}Add deal</button></div></div>${metrics(true)}<div class="pipeline-toolbar"><div class="pipeline-toolbar-left"><label class="search-box">${icon('search')}<input type="search" id="deal-search" aria-label="Search deals" placeholder="Search deals or companies..." value="${escape(state.pipelineQuery)}"></label><button class="button ${state.pipelineOwner!=='all'?'filter-active':''}" data-action="pipeline-owner">${icon('contacts')}${state.pipelineOwner==='all'?'All owners':escape(state.pipelineOwner.split(' ')[0])}${icon('down')}</button></div><div class="pipeline-toolbar-right"><span class="date-range">${icon('briefcase')}Sales pipeline</span><div class="view-switch"><button class="${state.pipelineView==='board'?'active':''}" data-action="pipeline-view" data-value="board" aria-label="Board view" aria-pressed="${state.pipelineView==='board'}">${icon('pipeline')}</button><button class="${state.pipelineView==='list'?'active':''}" data-action="pipeline-view" data-value="list" aria-label="List view" aria-pressed="${state.pipelineView==='list'}">${icon('list')}</button></div></div></div><div id="pipeline-results"></div><p class="board-hint">${icon('help')}Drag a deal to move it forward, or open it to update its stage.</p></section>`;
    renderPipelineResults();
  }
  function renderPipelineResults(){
    const deals=filteredDeals();
    if(state.pipelineView==='board') $('#pipeline-results').innerHTML=`<div class="board">${stages.map(stage=>{const group=deals.filter(d=>d.stage===stage);return `<section class="board-column" data-stage="${stage}" aria-label="${stage} deals"><div class="column-heading"><span class="stage-dot ${stage.toLowerCase()}"></span>${stage}<span class="column-count">${group.length}</span><button class="icon-button" data-action="add-deal" data-stage="${stage}" aria-label="Add ${stage.toLowerCase()} deal">${icon('plus')}</button></div><p class="column-total">${money(group.reduce((s,d)=>s+d.value,0))}</p>${group.map(dealCard).join('')}<button class="deal-add" data-action="add-deal" data-stage="${stage}">${icon('plus')}Add deal</button></section>`;}).join('')}</div>`;
    else $('#pipeline-results').innerHTML=`<section class="panel"><div class="table-scroll"><table class="contacts-table deals-table"><thead><tr><th>Deal</th><th>Company</th><th>Value</th><th>Stage</th><th>Owner</th><th>Close date</th><th></th></tr></thead><tbody>${deals.map(d=>`<tr data-action="edit-deal" data-id="${escape(d.id)}" tabindex="0"><td><span class="person-name">${escape(d.title)}</span></td><td>${company(d.company)}</td><td>${money(d.value)}</td><td><span class="stage-pill">${d.stage}</span></td><td><span class="owner-cell">${ownerAvatar(d.owner)}${escape(d.owner.split(' ')[0])}</span></td><td>${dateLabel(d.closeDate)}</td><td>${icon('chevron')}</td></tr>`).join('')}</tbody></table></div>${!deals.length?empty('No matching deals','Try another search or owner.','pipeline'):''}</section>`;
  }
  function dealCard(d){return `<article class="deal-card" draggable="true" data-deal-id="${escape(d.id)}" data-action="edit-deal" data-id="${escape(d.id)}" tabindex="0" aria-label="${escape(d.title)}, ${money(d.value)}. Open to edit."><div class="deal-card-top">${company(d.company)}<span class="icon-button">${icon('more')}</span></div><h3>${escape(d.title)}</h3><div class="deal-value">${money(d.value)}</div><div class="deal-card-footer"><span class="deal-date">${icon('calendar')}${dateLabel(d.closeDate)}</span>${ownerAvatar(d.owner)}</div></article>`;}
  function renderActivity(){
    const types=[['all','All activity'],['email','Emails'],['call','Calls'],['meeting','Meetings'],['note','Notes']];
    const activities=data.activities.filter(a=>state.activityType==='all'||a.type===state.activityType).sort((a,b)=>b.date.localeCompare(a.date));
    $('#main').innerHTML=`<section class="activity-page"><div class="page-heading"><div><h1>Activity</h1><p class="subtitle">Every conversation brings you closer.</p></div><button class="button primary" data-action="log-activity">${icon('plus')}Log activity</button></div><section class="panel"><div class="panel-top"><div class="tabs" role="tablist" aria-label="Activity types">${types.map(([value,label])=>`<button class="tab ${state.activityType===value?'active':''}" data-action="activity-type" data-value="${value}" role="tab" aria-selected="${state.activityType===value}">${label}</button>`).join('')}</div><span class="date-range">${activities.length} updates</span></div>${activities.length?`<div class="timeline"><div class="timeline-group-label">Your team, making connections</div>${activities.map(a=>timelineItem(a,true)).join('')}</div>`:empty('Nothing here just yet','Log a conversation to keep your team in the loop.','activity')}</section></section>`;
  }
  function closePopover(){ const inside=$('#popover-root').contains(document.activeElement);$('#popover-root').innerHTML='';if(inside&&popoverAnchor?.isConnected)popoverAnchor.focus({preventScroll:true});popoverAnchor=null; }
  function popover(anchor,html){
    const existing=$('#popover-root').firstElementChild;
    if(existing && popoverAnchor===anchor){closePopover();return;}
    closePopover();
    popoverAnchor=anchor;
    $('#popover-root').innerHTML=`<div class="popover" data-anchor="${escape(anchor.dataset.action)}">${html}</div>`;
    const el=$('#popover-root').firstElementChild;
    const rect=anchor.getBoundingClientRect();
    const width=el.offsetWidth,height=el.offsetHeight;
    el.style.left=Math.max(12,Math.min(rect.right-width,innerWidth-width-12))+'px';
    el.style.top=(rect.bottom+height+7>innerHeight?Math.max(12,rect.top-height-7):rect.bottom+7)+'px';
    $('button',el)?.focus({preventScroll:true});
  }
  function option(label,action,value,selected=false,ico=''){return `<button class="popover-item ${selected?'active':''}" data-action="${action}" data-value="${escape(value)}">${ico?icon(ico):''}${escape(label)}${selected?icon('check','trailing'):''}</button>`;}
  function modal(title,subtitle,body,footer,formId='',wide=false){
    closePopover();
    lastModalFocus=document.activeElement;
    $('#modal-root').innerHTML=`<div class="modal-backdrop"><section class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-header"><div><h2 id="modal-title">${title}</h2><p>${subtitle}</p></div><button class="icon-button" data-action="close-modal" aria-label="Close dialog">${icon('close')}</button></div>${formId?`<form id="${formId}">`:''}<div class="modal-body">${body}</div><div class="modal-footer">${footer}</div>${formId?'</form>':''}</section></div>`;
    document.body.style.overflow='hidden';
    requestAnimationFrame(()=>{const input=$('.modal input:not([type="hidden"]),.modal textarea,.modal select');(input||$('.modal [data-action="close-modal"]'))?.focus();});
  }
  function closeModal(){ if(!$('.modal'))return;$('#modal-root').innerHTML='';document.body.style.overflow='';if(lastModalFocus?.isConnected)lastModalFocus.focus(); }
  const cancel=`<button type="button" class="button" data-action="close-modal">Cancel</button>`;
  const field=(label,name,value='',type='text',required=false,full=false,placeholder='')=>`<label class="field ${full?'full':''}">${label}<input name="${name}" type="${type}" value="${escape(value)}" ${required?'required':''} ${type==='number'?'min="0" max="999999999" step="1"':''} ${type==='date'?'min="2000-01-01" max="2099-12-31"':''} maxlength="${type==='email'?254:150}" placeholder="${escape(placeholder)}"></label>`;
  const selectField=(label,name,options,value,full=false)=>`<label class="field ${full?'full':''}">${label}<select name="${name}">${options.map(o=>{const pair=Array.isArray(o)?o:[o,o];return `<option value="${escape(pair[0])}" ${pair[0]===value?'selected':''}>${escape(pair[1])}</option>`;}).join('')}</select></label>`;
  function contactModal(id){
    const c=data.contacts.find(c=>c.id===id)||{};
    modal(c.id?'Edit contact':'A new connection',c.id?'Keep the little details up to date.':'Good relationships start with a hello.',`<input type="hidden" name="id" value="${escape(c.id||'')}"><div class="form-grid">${field('First name','firstName',c.firstName,'text',true,false,'Olivia')}${field('Last name','lastName',c.lastName,'text',true,false,'Rhye')}${field('Email address','email',c.email,'email',true,true,'olivia@company.com')}${field('Company','company',c.company,'text',false,false,'Company name')}${field('Job title','role',c.role,'text',false,false,'Head of Design')}${field('Phone','phone',c.phone,'tel',false,false,'+1 (415) 555-0100')}${field('Location','location',c.location,'text',false,false,'San Francisco, CA')}${selectField('Relationship','status',['Prospect','Customer','Partner'],c.status||'Prospect')}${selectField('Contact owner','owner',owners,c.owner||owners[0])}${field('Tags, separated by commas','tags',c.tags?.join(', '),'text',false,true,'Priority, Design team')}</div>`,`${cancel}<button class="button primary" type="submit">${icon(c.id?'check':'plus')}${c.id?'Save changes':'Add contact'}</button>`,'contact-form');
  }
  function dealModal(id,stage,contactId){
    if(!data.contacts.length){toast('Add a contact before creating a deal.');contactModal();return;}
    const d=data.deals.find(d=>d.id===id)||{};
    const c=data.contacts.find(c=>c.id===(d.contactId||contactId||state.contactId));
    modal(d.id?'A little closer to yes':'A new opportunity',d.id?'Keep your deal moving in the right direction.':'Turn a good conversation into something great.',`<input type="hidden" name="id" value="${escape(d.id||'')}"><div class="form-grid">${field('Deal name','title',d.title,'text',true,true,'e.g. Enterprise workspace')}${selectField('Contact','contactId',data.contacts.map(c=>[c.id,`${fullName(c)} · ${c.company}`]),d.contactId||c?.id||data.contacts[0].id,true)}${field('Deal value (USD)','value',d.value??'','number',true,false,'24000')}${selectField('Stage','stage',stages,d.stage||stage||'Lead')}${selectField('Deal owner','owner',owners,d.owner||c?.owner||owners[0])}${field('Expected close date','closeDate',d.closeDate||dateAfterDays(14),'date',true)}</div>`,`${d.id?`<button type="button" class="button subtle left" data-action="delete-deal" data-id="${escape(d.id)}">${icon('trash')}Delete</button>`:''}${cancel}<button class="button primary" type="submit">${icon('check')}${d.id?'Save changes':'Add deal'}</button>`,'deal-form');
  }
  function logActivityModal(id){
    if(!data.contacts.length){toast('Add a contact to log an activity.');return;}
    modal('Keep the team in the loop','The little details make all the difference.',`<div class="form-grid">${selectField('Contact','contactId',data.contacts.map(c=>[c.id,fullName(c)]),id||state.contactId||data.contacts[0]?.id,true)}${selectField('Activity type','type',[['call','Phone call'],['meeting','Meeting'],['email','Email'],['note','Note']],'call')}${field('Date','date',today,'date',true)}${field('Title','title','','text',true,true,'What did you talk about?')}<label class="field full">Details<textarea name="description" required maxlength="5000" placeholder="Add a little context for your team..."></textarea></label></div>`,`${cancel}<button class="button primary" type="submit">${icon('check')}Save activity</button>`,'activity-form');
  }
  function importModal(){ modal('Bring your people along','Import your contacts from a CSV file.',`<div class="import-box">${icon('upload')}<h3>A fresh start, familiar faces.</h3><p>Choose a CSV with firstName, lastName, and email columns.<br>Company, role, phone, location, status, and owner are optional.</p><input name="file" type="file" accept=".csv,text/csv" required aria-label="Select contacts CSV file"></div><p class="form-help">Existing email addresses are skipped. Up to 1,000 contacts per file.</p><p style="margin-top:14px"><button class="text-link" type="button" data-action="csv-template">Download a sample CSV</button></p>`,`${cancel}<button class="button primary" type="submit">${icon('upload')}Import contacts</button>`,'import-form'); }
  function settingsModal(){ modal('Make yourself at home','A few small things to make Folio yours.',`<div class="form-grid">${field('Workspace name','workspace',data.preferences.workspace,'text',true,true)}<div class="field full"><span>Your profile</span><div class="property-value">${ownerAvatar('Alex Morgan')}Alex Morgan · Workspace owner</div></div></div><div class="local-note">This is your sample workspace. Contacts, deals, and notes are saved in this browser on this device. No account or internet connection is needed.</div>`,`${cancel}<button class="button primary" type="submit">${icon('check')}Save preferences</button>`,'settings-form'); }
  function guideModal(){modal('A little tour of Folio','Less busywork. More meaningful connections.',`<div class="guide-list"><div class="guide-step"><span class="metric-icon">${icon('contacts')}</span><div><h3>Your people, all together</h3><p>Search, filter, and organize your contacts. Open any person to see their details, notes, and conversation history.</p></div></div><div class="guide-step"><span class="metric-icon">${icon('pipeline')}</span><div><h3>Good things are in the pipeline</h3><p>Drag deals between stages, or open a card to update its value, owner, and expected close date.</p></div></div><div class="guide-step"><span class="metric-icon">${icon('note')}</span><div><h3>Remember the little things</h3><p>Add notes, log activities, and set follow-up reminders from a contact’s page. Press ⌘K or Ctrl+K to find anyone.</p></div></div></div><div class="local-note">Everything here is made-up sample data, ready to explore. Your changes stay in this browser. Export contacts anytime from the contacts toolbar.</div>`,`<button class="button primary" data-action="close-modal">Make some connections ${icon('arrow-right')}</button>`);}
  function globalSearch(){modal('Find your next conversation','Search your contacts and companies.',`<label class="search-box">${icon('search')}<input type="search" id="global-search-input" placeholder="Who are you looking for?" aria-label="Search all contacts"></label><div class="search-results" id="global-search-results"></div>`,`<span class="form-help left">Press Esc to close</span><button class="button" data-action="close-modal">Close</button>`);renderGlobalResults('');}
  function renderGlobalResults(query){
    const contacts=data.contacts.filter(c=>`${fullName(c)} ${c.company} ${c.email}`.toLowerCase().includes(query.toLowerCase())).slice(0,8);
    $('#global-search-results').innerHTML=contacts.map(c=>`<button class="search-result" data-action="search-open-contact" data-id="${escape(c.id)}">${avatar(c)}<div><strong>${escape(fullName(c))}</strong><small>${escape(c.company)} · ${escape(c.email)}</small></div>${icon('chevron')}</button>`).join('')||empty('No one found','Try a name, email, or company.','search');
  }
  function downloadFile(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
  function csvCell(value){let s=String(value??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`;}
  function exportContacts(){const list=filteredContacts();const keys=['firstName','lastName','email','company','role','phone','location','status','owner'];downloadFile('folio-contacts.csv',keys.join(',')+'\r\n'+list.map(c=>keys.map(k=>csvCell(c[k])).join(',')).join('\r\n'),'text/csv;charset=utf-8');toast(`${list.length} contacts exported.`);}
  function parseCSV(text){
    const rows=[];let row=[],cell='',quoted=false;
    text=text.replace(/^\uFEFF/,'');
    for(let i=0;i<text.length;i++){const char=text[i];if(char==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(char===','&&!quoted){row.push(cell.trim());cell='';}else if((char==='\n'||char==='\r')&&!quoted){if(char==='\r'&&text[i+1]==='\n')i++;row.push(cell.trim());if(row.some(Boolean))rows.push(row);row=[];cell='';}else cell+=char;}
    if(quoted)throw new Error('A quoted field is missing its closing quote.');
    row.push(cell.trim());if(row.some(Boolean))rows.push(row);
    return rows;
  }
  function deleteContacts(ids){
    const related=data.deals.filter(d=>ids.includes(d.contactId)).length;
    modal(ids.length===1?'Delete this contact?':`Delete ${ids.length} contacts?`,'A little housekeeping.',`<p class="delete-copy">This removes ${ids.length===1?'the contact and their':'these contacts and their'} notes and activities${related?`, along with ${related} linked deal${related>1?'s':''}`:''} from this workspace. This cannot be undone.</p>`,`${cancel}<button class="button danger" data-action="confirm-delete-contacts" data-ids="${escape(ids.join(','))}">Delete ${ids.length===1?'contact':'contacts'}</button>`);
  }
  document.addEventListener('click',event=>{
    const actionEl=event.target.closest('[data-action]');
    if(!event.target.closest('.popover')&&!actionEl)closePopover();
    if(event.target.classList.contains('modal-backdrop')){closeModal();return;}
    if(event.target.closest('input[type="checkbox"]'))return;
    if(actionEl){
      const action=actionEl.dataset.action,id=actionEl.dataset.id,value=actionEl.dataset.value;
      if(!['status-filter','owner-filter','pipeline-owner','contact-menu','notifications'].includes(action))closePopover();
      switch(action){
        case 'nav': if(actionEl.dataset.view==='contacts'){state.segment='all';state.query='';state.status='all';state.owner='all';state.page=1;}navigate(actionEl.dataset.view);break;
        case 'list': state.segment=value;state.query='';state.status='all';state.owner='all';state.page=1;state.selected.clear();navigate('contacts');break;
        case 'segment':state.segment=value;state.page=1;state.selected.clear();sidebar();renderContacts();break;
        case 'add-contact':contactModal();break;
        case 'edit-contact':contactModal(id);break;
        case 'open-contact':navigate('contact',id);break;
        case 'search-open-contact':closeModal();navigate('contact',id);break;
        case 'contact-menu':popover(actionEl,`<div class="popover-title">Contact actions</div><button class="popover-item" data-action="open-contact" data-id="${escape(id)}">${icon('contacts')}View contact</button><button class="popover-item" data-action="edit-contact" data-id="${escape(id)}">${icon('edit')}Edit contact</button><button class="popover-item" data-action="favorite" data-id="${escape(id)}">${icon('star')}${data.contacts.find(c=>c.id===id)?.favorite?'Remove favorite':'Add to favorites'}</button><div class="popover-divider"></div><button class="popover-item danger" data-action="delete-contact" data-id="${escape(id)}">${icon('trash')}Delete contact</button>`);break;
        case 'favorite':{const c=data.contacts.find(c=>c.id===id);c.favorite=!c.favorite;persist();render();toast(c.favorite?'Added to your favorites.':'Removed from favorites.');break;}
        case 'delete-contact':deleteContacts([id]);break;
        case 'delete-selected':deleteContacts([...state.selected]);break;
        case 'confirm-delete-contacts':{const ids=actionEl.dataset.ids.split(',');data.contacts=data.contacts.filter(c=>!ids.includes(c.id));data.deals=data.deals.filter(d=>!ids.includes(d.contactId));data.activities=data.activities.filter(a=>!ids.includes(a.contactId));ids.forEach(id=>state.selected.delete(id));persist();closeModal();if(state.view==='contact')navigate('contacts');else render();toast(`${ids.length===1?'Contact':'Contacts'} deleted.`);break;}
        case 'clear-selection':state.selected.clear();renderContactResults();break;
        case 'contact-layout':state.layout=value;renderContacts();break;
        case 'sort-name':state.sort=state.sort==='name'?'name-desc':'name';renderContactResults();break;
        case 'sort-recent':state.sort='recent';renderContactResults();break;
        case 'page':state.page=Number(actionEl.dataset.page);renderContactResults();break;
        case 'reset-filters':state.query='';state.status='all';state.owner='all';state.segment='all';state.page=1;render();break;
        case 'status-filter':popover(actionEl,`<div class="popover-title">Relationship</div>${['all','Customer','Prospect','Partner'].map(v=>option(v==='all'?'All relationships':v,'set-status',v,state.status===v)).join('')}`);break;
        case 'set-status':state.status=value;state.page=1;state.selected.clear();renderContacts();break;
        case 'owner-filter':case 'pipeline-owner':{const pipeline=action==='pipeline-owner';popover(actionEl,`<div class="popover-title">Contact owner</div>${['all',...owners].map(v=>option(v==='all'?'All owners':v,pipeline?'set-pipeline-owner':'set-owner',v,(pipeline?state.pipelineOwner:state.owner)===v)).join('')}`);break;}
        case 'set-owner':state.owner=value;state.page=1;state.selected.clear();renderContacts();break;
        case 'set-pipeline-owner':state.pipelineOwner=value;renderPipeline();break;
        case 'export':exportContacts();break;
        case 'import':importModal();break;
        case 'csv-template':downloadFile('folio-import-template.csv','firstName,lastName,email,company,role,phone,location,status,owner\r\nTaylor,Reed,taylor@example.com,Acorn,Design Lead,,New York,Prospect,Alex Morgan','text/csv;charset=utf-8');break;
        case 'detail-tab':state.detailTab=value;renderContact();break;
        case 'add-deal':dealModal(null,actionEl.dataset.stage,actionEl.dataset.contact);break;
        case 'edit-deal':dealModal(id);break;
        case 'delete-deal':{const d=data.deals.find(d=>d.id===id);modal('Delete this deal?','Make room for the next opportunity.',`<p class="delete-copy">“${escape(d.title)}” and its ${money(d.value)} value will be removed from your pipeline. This cannot be undone.</p>`,`${cancel}<button class="button danger" data-action="confirm-delete-deal" data-id="${escape(id)}">Delete deal</button>`);break;}
        case 'confirm-delete-deal':data.deals=data.deals.filter(d=>d.id!==id);persist();closeModal();render();toast('Deal deleted.');break;
        case 'pipeline-view':state.pipelineView=value;renderPipeline();break;
        case 'log-activity':logActivityModal(id);break;
        case 'activity-type':state.activityType=value;renderActivity();break;
        case 'follow-up':{const c=data.contacts.find(c=>c.id===id);modal('Keep in touch',`Your next conversation with ${escape(c.firstName)}.`,`<input type="hidden" name="id" value="${escape(id)}"><div class="form-grid">${field('Follow-up date','date',c.nextFollowUp||dateAfterDays(2),'date',true,true)}</div><p class="form-help">Your reminder will appear in the workspace’s follow-up list.</p>`,`${cancel}<button class="button primary" type="submit">${icon('clock')}Save reminder</button>`,'follow-up-form');break;}
        case 'notifications':{const due=data.contacts.filter(c=>c.nextFollowUp).sort((a,b)=>a.nextFollowUp.localeCompare(b.nextFollowUp)).slice(0,5);popover(actionEl,`<div class="popover-title">A little nudge · Follow-ups</div>${due.map(c=>`<button class="notification-item" data-action="open-contact" data-id="${escape(c.id)}"><strong>${escape(fullName(c))}<span class="due-label" style="float:right">${relativeDate(c.nextFollowUp)}</span></strong><span>${escape(c.company)} · ${escape(c.owner)}</span></button>`).join('')||'<div class="popover-note">You’re all caught up. Set a follow-up on any contact.</div>'}`);break;}
        case 'settings':settingsModal();break;
        case 'guide':guideModal();break;
        case 'global-search':globalSearch();break;
        case 'close-modal':closeModal();break;
        case 'toggle-sidebar':$('#sidebar').classList.toggle('open');break;
        case 'close-sidebar':$('#sidebar').classList.remove('open');break;
      }
      return;
    }
    const row=event.target.closest('[data-contact-id]');
    if(row)navigate('contact',row.dataset.contactId);
  });
  document.addEventListener('input',event=>{
    if(event.target.id==='contact-search'){state.query=event.target.value;state.page=1;state.selected.clear();renderContactResults();}
    if(event.target.id==='deal-search'){state.pipelineQuery=event.target.value;renderPipelineResults();}
    if(event.target.id==='global-search-input')renderGlobalResults(event.target.value);
  });
  document.addEventListener('change',event=>{
    if(event.target.matches('[data-select]')){const id=event.target.dataset.select;event.target.checked?state.selected.add(id):state.selected.delete(id);renderContactResults();}
    if(event.target.matches('[data-select-all]')){const visible=filteredContacts().slice((state.page-1)*state.pageSize,state.page*state.pageSize);visible.forEach(c=>event.target.checked?state.selected.add(c.id):state.selected.delete(c.id));renderContactResults();}
  });
  document.addEventListener('submit',async event=>{
    const form=event.target;
    if(!['contact-form','deal-form','note-form','activity-form','import-form','settings-form','follow-up-form'].includes(form.id))return;
    event.preventDefault();
    if(!form.reportValidity())return;
    const values=Object.fromEntries(new FormData(form));
    for(const k of Object.keys(values))if(typeof values[k]==='string')values[k]=values[k].trim();
    if(form.id==='contact-form'){
      if(!values.firstName||!values.lastName){toast('Please add a first and last name.');return;}
      if(data.contacts.some(c=>c.email.toLowerCase()===values.email.toLowerCase()&&c.id!==values.id)){toast('A contact with that email already exists.');return;}
      const existing=data.contacts.find(c=>c.id===values.id);
      const c={...values,id:values.id||uid('c'),tags:values.tags.split(',').map(t=>t.trim()).filter(Boolean),initials:initials(`${values.firstName} ${values.lastName}`)};
      if(existing){Object.assign(existing,c);data.deals.filter(d=>d.contactId===existing.id).forEach(d=>d.company=existing.company);}
      else{data.contacts.unshift({...c,createdAt:today,lastContact:'',notes:[],color:colors[data.contacts.length%colors.length]});state.query='';state.owner='all';state.status='all';state.segment='all';state.page=1;}
      persist();closeModal();if(existing)render();else navigate('contact',c.id);toast(existing?'Contact updated. A little more context.':'A new connection, added.');
    }else if(form.id==='deal-form'){
      if(!values.title){toast('Give your deal a name.');return;}
      const c=data.contacts.find(c=>c.id===values.contactId);
      const existing=data.deals.find(d=>d.id===values.id);
      const d={...values,id:values.id||uid('d'),company:c.company,value:Number(values.value)};
      if(existing)Object.assign(existing,d);else data.deals.unshift(d);
      persist();closeModal();render();toast(existing?'Deal updated. Keep it moving.':'A new opportunity, added.');
    }else if(form.id==='note-form'){
      if(!values.note)return;
      const c=data.contacts.find(c=>c.id===state.contactId);
      const timestamp=new Date().toISOString();
      c.notes.unshift({id:uid('n'),text:values.note,date:timestamp,author:owners[0]});
      data.activities.unshift({id:uid('a'),contactId:c.id,type:'note',title:'Added a note',description:values.note,date:timestamp,author:owners[0]});
      persist();renderContact();$('#note-form textarea')?.focus({preventScroll:true});toast('Note added. The little things, remembered.');
    }else if(form.id==='activity-form'){
      if(!values.title||!values.description){toast('Add a title and a few details.');return;}
      data.activities.unshift({...values,id:uid('a'),date:values.date+'T12:00:00',author:owners[0]});
      const c=data.contacts.find(c=>c.id===values.contactId);
      if(values.type==='note')c.notes.unshift({id:uid('n'),text:values.description,date:values.date,author:owners[0]});
      else if(!c.lastContact||values.date>c.lastContact)c.lastContact=values.date;
      persist();closeModal();render();toast('Activity logged. Your team is in the loop.');
    }else if(form.id==='follow-up-form'){
      const c=data.contacts.find(c=>c.id===values.id);c.nextFollowUp=values.date;
      persist();closeModal();renderContact();toast(`Reminder set for ${dateLabel(values.date)}.`);
    }else if(form.id==='settings-form'){
      if(!values.workspace){toast('Your workspace needs a name.');return;}
      data.preferences.workspace=values.workspace;persist();closeModal();render();toast('Your workspace, a little more you.');
    }else if(form.id==='import-form'){
      const file=values.file;
      if(file.size>2*1024*1024){toast('Please choose a CSV smaller than 2 MB.');return;}
      try{
        const rows=parseCSV(await file.text());
        const headers=rows.shift()?.map(h=>h.toLowerCase().replace(/[ _-]/g,''))||[];
        if(!['firstname','lastname','email'].every(h=>headers.includes(h)))throw new Error('Include firstName, lastName, and email columns.');
        if(rows.length>1000)throw new Error('Please import at most 1,000 contacts at a time.');
        let added=0,skipped=0;
        for(const row of rows){const obj=Object.fromEntries(headers.map((h,i)=>[h,row[i]||'']));if(!obj.firstname||!obj.lastname||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(obj.email)||data.contacts.some(c=>c.email.toLowerCase()===obj.email.toLowerCase())){skipped++;continue;}data.contacts.push({id:uid('c'),firstName:obj.firstname.slice(0,150),lastName:obj.lastname.slice(0,150),email:obj.email.slice(0,254),company:obj.company||'',role:obj.role||'',phone:obj.phone||'',location:obj.location||'',status:['Customer','Prospect','Partner'].includes(obj.status)?obj.status:'Prospect',owner:owners.includes(obj.owner)?obj.owner:owners[0],tags:[],notes:[],createdAt:today,lastContact:'',color:colors[added%colors.length],initials:initials(obj.firstname+' '+obj.lastname)});added++;}
        persist();closeModal();state.segment='all';state.query='';state.owner='all';state.status='all';state.page=1;render();toast(`${added} contacts imported${skipped?`; ${skipped} duplicates or incomplete rows skipped`:''}.`);
      }catch(error){toast(error.message||'That CSV could not be read. Please check the format.');}
    }
  });
  document.addEventListener('keydown',event=>{
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();globalSearch();}
    if(event.key==='Escape'){closeModal();closePopover();$('#sidebar').classList.remove('open');}
    if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)&&event.target.closest('.popover')){event.preventDefault();const items=$$('button',$('.popover'));const current=items.indexOf(document.activeElement);const next=event.key==='Home'?0:event.key==='End'?items.length-1:(current+(event.key==='ArrowDown'?1:-1)+items.length)%items.length;items[next]?.focus();}
    if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-contact-id],[data-deal-id],.detail-deal,.deals-table tr[data-action]')){event.preventDefault();event.target.click();}
    if(event.key==='Tab'&&$('.modal')){
      const focusable=$$('button:not(:disabled),a[href],input:not([type="hidden"]),select,textarea,[tabindex="0"]',$('.modal'));
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  let draggedId=null;
  document.addEventListener('dragstart',event=>{const card=event.target.closest('[data-deal-id]');if(!card)return;draggedId=card.dataset.dealId;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',draggedId);card.classList.add('dragging');});
  document.addEventListener('dragover',event=>{const column=event.target.closest('.board-column');if(column&&draggedId){event.preventDefault();event.dataTransfer.dropEffect='move';$$('.board-column.drag-over').forEach(c=>{if(c!==column)c.classList.remove('drag-over');});column.classList.add('drag-over');}});
  document.addEventListener('dragleave',event=>{const column=event.target.closest('.board-column');if(column&&!column.contains(event.relatedTarget))column.classList.remove('drag-over');});
  document.addEventListener('drop',event=>{const column=event.target.closest('.board-column');if(column&&draggedId){event.preventDefault();const d=data.deals.find(d=>d.id===draggedId);if(d&&d.stage!==column.dataset.stage){d.stage=column.dataset.stage;persist();render();toast(d.stage==='Won'?'A deal worth celebrating. Nicely done!':`Deal moved to ${d.stage}.`);}draggedId=null;$$('.drag-over,.dragging').forEach(el=>el.classList.remove('drag-over','dragging'));}});
  document.addEventListener('dragend',()=>{draggedId=null;$$('.drag-over,.dragging').forEach(el=>el.classList.remove('drag-over','dragging'));});
  window.addEventListener('hashchange',readHash);
  window.addEventListener('popstate',readHash);
  window.addEventListener('resize',closePopover);
  readHash();
  persist();
})();

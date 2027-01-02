(() => {
  'use strict';

  const seed = window.FieldworkSeed;
  const storageKey = 'fieldwork.workspace.v1';
  const currentUser = 'Jamie Ellis';
  const pageSize = 8;
  const icon = window.fieldIcon;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const byId = id => document.getElementById(id);
  const viewLabels = { all:'All contacts', mine:'My contacts', starred:'Starred contacts', customers:'Customers' };
  const sortLabels = { newest:'Recently added', name:'Name A–Z', company:'Company A–Z', last:'Last contacted' };
  let records = { contacts:seed.contacts, deals:seed.deals };
  try {
    const cached = JSON.parse(localStorage.getItem(storageKey));
    if (cached && Array.isArray(cached.contacts) && Array.isArray(cached.deals)) records = cached;
  } catch {}
  const contacts = records.contacts;
  const deals = records.deals;
  const state = { query:'', status:'', owner:'', sort:'newest', tab:'all', page:1, selected:new Set() };
  let toastTimer, menuAnchor, previousFocus;
  let sessionOnlySave = false;
  let path = '';
  let directoryBucket = 'all';

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({contacts,deals}));
      sessionOnlySave = false;
    } catch { sessionOnlySave = true; }
  }
  function notify(message) {
    clearTimeout(toastTimer);
    const toast = byId('toast');
    toast.textContent = sessionOnlySave ? message + '. Changes last for this session.' : message;
    sessionOnlySave = false;
    toast.classList.add('visible');
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2900);
  }
  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/);
    return (parts[0]?.[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '');
  }
  function avatar(contact, size = 36) {
    const dimensions = 'width:'+Number(size)+'px;height:'+Number(size)+'px';
    if (Number.isInteger(contact.avatar) && contact.avatar >= 0 && contact.avatar < 36) {
      return '<img alt="" class="avatar" src="assets/portraits/'+contact.avatar+'.webp" width="'+size+'" height="'+size+'" style="'+dimensions+'">';
    }
    return '<span class="avatar avatar-initials" style="'+dimensions+';font-size:'+Math.round(size / 2.8)+'px">'+esc(initials(contact.name))+'</span>';
  }
  function owner(name) {
    return '<span class="owner-cell"><span aria-hidden="true" class="team-avatar owner-'+seed.team.indexOf(name)+'">'+esc(initials(name))+'</span>'+esc(name)+'</span>';
  }
  function badge(status) {
    const type = seed.statuses.includes(status) ? status.toLowerCase() : '';
    return '<span class="badge badge-'+type+'">'+esc(status)+'</span>';
  }
  const money = amount => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:Number(amount)%1?2:0}).format(Number(amount) || 0);
  const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
  const companyMark = window.companyMark;
  function dateLabel(value) {
    if (!value) return '—';
    const d = new Date(value.length === 10 ? value+'T12:00:00' : value);
    return isNaN(d) ? '—' : d.toLocaleDateString('en-US',{month:'short', day:'numeric'});
  }
  function toggleStar(id) {
    const contact = contacts.find(c => c.id === id);
    if (!contact) return;
    contact.starred = !contact.starred;
    save();
    render();
    notify(contact.starred ? 'Contact starred' : 'Contact removed from starred');
  }
  function go(target) {
    const hash = '#'+String(target).replace(/^#/, '');
    if (location.hash !== hash) location.hash = hash;
    else render();
  }
  function readPath() {
    const raw = location.hash.slice(1);
    try { return decodeURIComponent(raw || 'contacts'); } catch { return 'contacts'; }
  }
  function bucket() {
    const key = path.split('/')[1];
    return path.startsWith('contacts/') && Object.hasOwn(viewLabels,key) ? key : 'all';
  }
  function inBucket(contact, key) {
    if (key === 'mine') return contact.owner === currentUser;
    if (key === 'starred') return contact.starred;
    if (key === 'customers') return contact.status === 'Customer';
    return true;
  }
  function scoped() { return contacts.filter(c => inBucket(c, bucket())); }
  function filtered() {
    const match = state.query.trim().toLowerCase();
    const cutoff = new Date(); cutoff.setHours(0,0,0,0); cutoff.setDate(cutoff.getDate()-6);
    const list = scoped().filter(c => (!state.owner || c.owner === state.owner) && (!state.status || c.status === state.status) &&
      (state.tab !== 'recent' || new Date(c.added+'T12:00:00') >= cutoff) &&
      (!match || [c.name,c.company,c.email,c.role,c.owner,c.status].some(v => (v || '').toLowerCase().includes(match))));
    const field = {name:'name',company:'company',last:'lastContact',newest:'added'}[state.sort];
    const direction = ['last','newest'].includes(state.sort) ? -1 : 1;
    return list.sort((a,b) => direction * String(a[field] || '').localeCompare(String(b[field] || '')));
  }
  function setScope() {
    Object.assign(state,{query:'',status:'',owner:'',tab:'all',page:1});
    state.selected.clear();
  }
  function brandMark() {
    return '<svg class="brand-mark" aria-hidden="true" viewBox="3 3 35 34" fill="currentColor"><path d="M6 23C5 16 9 9 15 5c2 7-2 13-9 18Z"/><path d="M10 29c2-11 11-19 24-22-3 10-13 18-24 22Z"/><path d="M12 32c6-7 15-10 24-9-5 8-15 11-24 9Z"/></svg>';
  }
  function teamSymbol() {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m2 17 6.6-11 4.5 7.4-2.4 3.6H2Z" fill="#607e53"/><path d="m10 18 6.8-11L23 18H10Z" fill="#284f3a"/><circle cx="16.8" cy="4.6" r="1.6" fill="#b69362"/></svg>';
  }
  function renderShell() {
    const isPipeline = path === 'pipeline', isContact = path.startsWith('contact/');
    const activeBucket = bucket();
    const saved = ['mine','starred','customers'].map(key => {
      const active = !isContact && !isPipeline && activeBucket === key;
      return '<a class="nav-link saved-link '+(active?'active':'')+'" href="#contacts/'+key+'" '+(active?'aria-current="page"':'')+'><i class="view-dot '+key+'"></i>'+viewLabels[key]+'</a>';
    }).join('');
    const contactsActive = !isPipeline && activeBucket === 'all';
    byId('sidebar').innerHTML =
      '<a class="brand" href="#contacts" aria-label="Fieldwork contacts">'+brandMark()+'<span class="brand-name">Fieldwork</span></a>'+
      '<button class="workspace-switch" data-action="workspace-info" title="View workspace members"><span class="team-symbol">'+teamSymbol()+'</span><span><strong>Studio North</strong><small>Sales workspace</small></span><span class="last-icon">'+icon('chevrons',14)+'</span></button>'+
      '<nav aria-label="Main navigation"><div class="nav-section"><p class="nav-label">Workspace</p>'+
      '<a class="nav-link '+(contactsActive?'active':'')+'" '+(contactsActive?'aria-current="page"':'')+' href="#contacts">'+icon('address-book',17)+'Contacts<span class="nav-count">'+contacts.length+'</span></a>'+
      '<a class="nav-link '+(isPipeline?'active':'')+'" '+(isPipeline?'aria-current="page"':'')+' href="#pipeline">'+icon('pipeline',17)+'Deals pipeline</a></div>'+
      '<div class="nav-section"><p class="nav-label">Saved views</p>'+saved+'</div></nav>'+
      '<div class="sidebar-foot"><button class="profile" data-action="workspace-info"><span class="team-avatar">JE</span><span><strong>Jamie Ellis</strong><small>Workspace admin</small></span><span class="last-icon">'+icon('chevron-down',15)+'</span></button></div>';
    const current = isContact ? contacts.find(c => c.id === path.slice(8)) : null;
    const title = isPipeline ? 'Deals pipeline' : isContact ? current?.name || 'Contact' : activeBucket !== 'all' ? viewLabels[activeBucket] : 'Contacts';
    const middle = isContact || activeBucket !== 'all' ? '<a href="#contacts">Contacts</a>'+icon('chevron-right',11) : '';
    byId('topbar').innerHTML = '<div class="crumbs"><button class="icon-button" data-action="toggle-sidebar" title="Toggle sidebar" aria-label="Toggle sidebar">'+icon('sidebar',18)+'</button><i class="crumb-div"></i><span>Workspace</span>'+icon('chevron-right',11)+middle+'<span class="crumb-current">'+esc(title)+'</span></div>'+
      '<button class="quick-search" data-action="quick-search" aria-label="Quick search workspace">'+icon('search',15)+'<span>Quick search</span><kbd>⌘ K</kbd></button>';
    document.title = title+' · Fieldwork';
  }
  function metric(label,value,symbol) {
    return '<div class="metric"><span class="metric-label">'+icon(symbol,16)+label+'</span><span class="metric-value">'+value+'</span></div>';
  }
  function directoryPage() {
    const base = scoped(), title = bucket() === 'all' ? 'Contacts' : viewLabels[bucket()];
    return '<header class="page-head"><div><h1 class="page-heading">'+title+'</h1><p class="page-intro">Manage the people and relationships in your pipeline.</p></div>'+
      '<button class="btn btn-primary" data-action="add-contact">'+icon('plus',16)+'Add contact</button></header>'+
      '<section class="stats-banner" aria-label="Contact overview">'+metric('Total contacts',base.length,'users')+metric('Active prospects',base.filter(c => c.status === 'Prospect').length,'sprout')+metric('Customers',base.filter(c => c.status === 'Customer').length,'badge-check')+'</section>'+
      '<section class="directory" aria-label="Contact directory"><div class="directory-tabs">'+
      '<button class="directory-tab '+(state.tab === 'all'?'selected':'')+'" data-action="tab" data-value="all" aria-pressed="'+(state.tab === 'all')+'">'+viewLabels[bucket()]+'<span class="pill-count">'+base.length+'</span></button>'+
      '<button class="directory-tab '+(state.tab === 'recent'?'selected':'')+'" title="Contacts added in the last 7 days" data-action="tab" data-value="recent" aria-pressed="'+(state.tab === 'recent')+'">'+icon('clock',14)+'Recently added</button>'+
      '<button class="tabs-export" data-action="export">'+icon('download',14)+'Export</button></div>'+
      '<div class="directory-tools"><label class="search-field">'+icon('search',15)+'<input aria-label="Search contacts" type="search" id="contact-search" placeholder="Search contacts..." value="'+esc(state.query)+'"></label><div class="tool-actions" id="tool-actions">'+toolActions()+'</div></div>'+
      '<div id="directory-results">'+tableContents()+'</div></section>';
  }
  function toolActions() {
    if (state.selected.size) return '<span class="bulk-actions"><span>'+state.selected.size+' selected</span><button class="btn btn-secondary" data-action="bulk-star">'+icon('star',14)+'Star</button><button class="icon-button" data-action="clear-selection" title="Clear selection" aria-label="Clear selection">'+icon('close',14)+'</button></span>';
    const filters = Number(!!state.status) + Number(!!state.owner);
    return '<button class="btn btn-secondary" aria-haspopup="dialog" data-action="filters">'+icon('filter',14)+'Filter'+(filters?'<span class="filter-count">'+filters+'</span>':'')+'</button>'+
      '<button class="btn btn-secondary" aria-haspopup="true" data-action="sort">'+icon('sort',14)+'Sort</button>';
  }
  function tableContents() {
    const result = filtered(), pages = Math.max(1,Math.ceil(result.length/pageSize));
    state.page = Math.min(pages,Math.max(1,state.page));
    const start = (state.page-1)*pageSize;
    const rows = result.slice(start,start+pageSize).map(c =>
      '<tr data-contact="'+esc(c.id)+'" class="'+(state.selected.has(c.id)?'selected-row':'')+'"><td class="check-cell"><input type="checkbox" class="contact-check" data-select="'+esc(c.id)+'" aria-label="Select '+esc(c.name)+'" '+(state.selected.has(c.id)?'checked':'')+'></td>'+
      '<td><a class="contact-cell" href="#contact/'+encodeURIComponent(c.id)+'">'+avatar(c,35)+'<span><span class="contact-name">'+esc(c.name)+'</span><span class="contact-email">'+esc(c.email)+'</span></span></a></td>'+
      '<td class="company-col"><span class="company-cell">'+(c.company ? companyMark(c.company) : '')+esc(c.company || '—')+'</span></td>'+
      '<td>'+badge(c.status)+'</td><td class="owner-col">'+owner(c.owner)+'</td><td class="last-col last-contact">'+dateLabel(c.lastContact)+'</td>'+
      '<td class="more-cell"><button class="icon-button" data-action="contact-menu" data-id="'+esc(c.id)+'" aria-label="Actions for '+esc(c.name)+'" aria-haspopup="true">'+icon('more',16)+'</button></td></tr>'
    ).join('');
    let pageButtons = '';
    for (let i=1; i<=pages; i++) {
      if (i!==1 && i!==pages && Math.abs(i-state.page)>1 && pages>5) {
        if (i===state.page-2 || i===state.page+2) pageButtons+='<span>…</span>';
        continue;
      }
      pageButtons += '<button aria-label="Page '+i+'" '+(i===state.page?'aria-current="page"':'')+' class="page-btn '+(i===state.page?'current':'')+'" data-action="page" data-value="'+i+'">'+i+'</button>';
    }
    const navButton = (step) => '<button class="page-btn" aria-label="'+(step<0?'Previous':'Next')+' page" data-action="page" data-value="'+(state.page+step)+'" '+(state.page+step<1 || state.page+step>pages?'disabled':'')+'>'+icon(step<0?'chevron-left':'chevron-right',14)+'</button>';
    return '<div class="table-scroll"><table class="contact-table"><thead><tr><th scope="col" class="check-cell"><input type="checkbox" class="contact-check" data-select-all aria-label="Select all contacts on this page"></th>'+
      '<th scope="col">Contact name</th><th scope="col" class="company-col">Company</th><th scope="col">Status</th><th scope="col" class="owner-col">Owner</th><th scope="col" class="last-col">Last contact</th><th scope="col" class="more-cell" aria-label="Actions"></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      (!rows?'<div class="empty-list">'+icon('search',23)+'<strong>No matching contacts</strong><button class="btn btn-secondary" data-action="reset">Show all contacts</button></div>':'')+
      '<footer class="table-footer"><span>Showing '+(result.length?start+1:0)+'–'+Math.min(result.length,start+pageSize)+' of '+result.length+' contacts</span><nav class="pages" aria-label="Contact pages">'+navButton(-1)+pageButtons+navButton(1)+'</nav></footer>';
  }
  function syncSelectAll() {
    const all = document.querySelector('[data-select-all]');
    if (!all) return;
    const items = [...document.querySelectorAll('[data-select]')], checked = items.filter(i => i.checked).length;
    all.checked = !!items.length && items.length === checked;
    all.indeterminate = checked > 0 && checked < items.length;
  }
  function refreshTable() {
    byId('directory-results').innerHTML = tableContents();
    byId('tool-actions').innerHTML = toolActions();
    syncSelectAll();
  }
  function render() {
    const nextPath = readPath();
    if (path !== nextPath) {
      if (nextPath === 'contacts' || nextPath.startsWith('contacts/')) {
        const nextBucket = nextPath.split('/')[1] || 'all';
        if (nextBucket !== directoryBucket) setScope();
        directoryBucket = nextBucket;
      }
      closeMenu();
      closeDialog();
      document.body.classList.remove('sidebar-open');
      window.scrollTo(0,0);
    }
    path = nextPath;
    renderShell();
    const view = byId('view');
    if (path === 'pipeline') view.innerHTML = window.renderPipeline();
    else if (path.startsWith('contact/')) view.innerHTML = window.renderContact(path.slice(8));
    else view.innerHTML = directoryPage();
    syncSelectAll();
    window.initRecordView?.();
  }
  function closeMenu(restoreFocus = false) {
    byId('floating').replaceChildren();
    if (menuAnchor) {
      menuAnchor.setAttribute('aria-expanded','false');
      if (restoreFocus) menuAnchor.focus();
      menuAnchor = null;
    }
  }
  function popover(anchor, html, className = '') {
    const wasOpen = menuAnchor === anchor;
    closeMenu();
    if (wasOpen) return;
    menuAnchor = anchor;
    anchor.setAttribute('aria-expanded','true');
    const pop = document.createElement('div');
    pop.className = 'popover '+className;
    pop.innerHTML = html;
    byId('floating').appendChild(pop);
    const rect = anchor.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(innerWidth-pop.offsetWidth-8, rect.right-pop.offsetWidth))+'px';
    pop.style.top = (rect.bottom+pop.offsetHeight+12 > innerHeight ? Math.max(8,rect.top-pop.offsetHeight-5) : rect.bottom+5)+'px';
    pop.querySelector('select,button')?.focus();
  }
  function showDialog(title, content) {
    closeMenu();
    const dialog = byId('modal');
    if (!dialog.open) previousFocus = document.activeElement;
    dialog.innerHTML = '<div class="modal-head"><h2 id="modal-title">'+esc(title)+'</h2><button type="button" class="icon-button" data-action="close-modal" aria-label="Close dialog">'+icon('close',18)+'</button></div><div class="modal-body">'+content+'</div>';
    dialog.setAttribute('aria-labelledby','modal-title');
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('[autofocus]')?.focus();
  }
  function closeDialog() {
    const dialog = byId('modal');
    if (dialog.open) {
      dialog.close();
      previousFocus?.focus();
    }
  }
  function infoDialog() {
    showDialog('Studio North', '<div class="team-dialog"><p>Sales workspace</p><h3>Workspace members</h3>'+seed.team.map((name,i) => '<div class="team-row"><span class="team-avatar owner-'+i+'">'+esc(initials(name))+'</span><span><b>'+esc(name)+(name === currentUser?' (you)':'')+'</b><small>'+(name === currentUser?'Workspace admin':'Sales team')+'</small></span></div>').join('')+'</div>');
  }
  function quickResults(value) {
    const query = value.trim().toLowerCase();
    const foundContacts = contacts.filter(c => [c.name,c.company,c.email].some(v => (v || '').toLowerCase().includes(query))).slice(0,6);
    const foundDeals = deals.filter(d => d.title.toLowerCase().includes(query)).slice(0,4);
    return (foundContacts.length?'<h3>Contacts</h3>':'')+foundContacts.map(c =>
      '<button class="quick-result" data-action="open-record" data-id="'+esc(c.id)+'">'+avatar(c,32)+'<span><b>'+esc(c.name)+'</b><small>'+esc(c.company || c.email)+'</small></span>'+icon('chevron-right',14)+'</button>').join('')+
      (foundDeals.length?'<h3>Deals</h3>':'')+foundDeals.map(d =>
      '<button class="quick-result" data-action="open-deal" data-id="'+esc(d.id)+'"><span class="quick-deal-icon">'+icon('briefcase',16)+'</span><span><b>'+esc(d.title)+'</b><small>'+esc(d.stage)+' · '+money(d.value)+'</small></span>'+icon('chevron-right',14)+'</button>').join('')+
      (!foundContacts.length && !foundDeals.length?'<div class="empty-list">No matching contacts or deals.</div>':'');
  }
  function quickSearch() {
    showDialog('Quick search','<label class="quick-field">'+icon('search',17)+'<input type="search" autofocus id="quick-input" aria-label="Search contacts and deals" placeholder="Search contacts and deals..."></label><div id="quick-results" class="quick-list">'+quickResults('')+'</div>');
  }
  function filtersMenu(el) {
    const options = (values,active) => values.map(v => '<option value="'+esc(v)+'" '+(active===v?'selected':'')+'>'+esc(v)+'</option>').join('');
    popover(el, '<label class="form-field"><span>Status</span><select id="filter-status"><option value="">All statuses</option>'+options(seed.statuses,state.status)+'</select></label>'+
      '<label class="form-field"><span>Owner</span><select id="filter-owner"><option value="">All owners</option>'+options(seed.team,state.owner)+'</select></label>'+
      '<div class="form-actions"><button class="btn btn-secondary" data-action="reset-filters">Reset</button><button class="btn btn-primary" data-action="apply-filters">Apply</button></div>','pop-filters');
  }
  function sortMenu(el) {
    popover(el,'<h3>Sort contacts by</h3>'+Object.entries(sortLabels).map(([key,label]) =>
      '<button class="pop-item '+(state.sort===key?'selected':'')+'" data-action="set-sort" data-value="'+key+'">'+label+
      (state.sort===key?'<span class="end">'+icon('check',14)+'</span>':'')+'</button>').join(''));
  }
  function contactMenu(el) {
    const c = contacts.find(item => item.id === el.dataset.id);
    if (!c) return;
    const item = (action,symbol,label) => '<button class="pop-item" data-id="'+esc(c.id)+'" data-action="'+action+'">'+icon(symbol,15)+label+'</button>';
    popover(el, item('open-record','user','View contact')+item('edit-contact','pencil','Edit contact')+item('star-contact','star',c.starred?'Remove from starred':'Star contact'));
  }
  function exportList() {
    const selected = state.selected.size > 0;
    const list = filtered().filter(c => !selected || state.selected.has(c.id));
    const fields = ['name','email','company','role','status','owner','phone','location','lastContact'];
    const headings = ['Name','Email','Company','Job title','Status','Owner','Phone','Location','Last contact'];
    const csvCell = v => {
      let value = String(v ?? '');
      if (/^[=+@\-\t\r]/.test(value)) value = "'"+value;
      return '"'+value.replace(/"/g,'""')+'"';
    };
    const csv = [headings,...list.map(c => fields.map(key => c[key]))].map(row => row.map(csvCell).join(',')).join('\r\n');
    const href = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    const anchor = document.createElement('a');
    anchor.href = href; anchor.download = 'fieldwork-contacts.csv';
    document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(href),1000);
    notify('Exported '+list.length+' contact'+(list.length===1?'':'s'));
  }
  function handleAction(action,el,event) {
    if (window.handleRecordAction?.(action,el,event)) return;
    const value = el.dataset.value, id = el.dataset.id;
    switch (action) {
      case 'workspace-info': infoDialog(); break;
      case 'toggle-sidebar':
        if (matchMedia('(max-width:760px)').matches) document.body.classList.toggle('sidebar-open');
        else document.body.classList.toggle('rail-collapsed');
        break;
      case 'close-sidebar': document.body.classList.remove('sidebar-open'); break;
      case 'close-modal': closeDialog(); break;
      case 'quick-search': quickSearch(); break;
      case 'filters': filtersMenu(el); break;
      case 'sort': sortMenu(el); break;
      case 'contact-menu': contactMenu(el); break;
      case 'add-contact': window.openContactForm(); break;
      case 'edit-contact': closeMenu(); window.openContactForm(id); break;
      case 'open-record': closeMenu(); closeDialog(); go('contact/'+encodeURIComponent(id)); break;
      case 'open-deal': window.openDealForm(id); break;
      case 'star-contact': closeMenu(); toggleStar(id); break;
      case 'export': exportList(); break;
      case 'apply-filters':
        state.status = byId('filter-status').value;
        state.owner = byId('filter-owner').value;
        state.page=1; state.selected.clear(); closeMenu(); refreshTable(); break;
      case 'reset-filters':
        state.status=''; state.owner=''; state.page=1; state.selected.clear(); closeMenu(); refreshTable(); break;
      case 'set-sort': state.sort=value; state.page=1; closeMenu(); refreshTable(); break;
      case 'tab': state.tab=value; state.page=1; state.selected.clear(); render(); break;
      case 'page': state.page=Number(value); state.selected.clear(); refreshTable(); break;
      case 'reset': setScope(); if (bucket()!=='all') go('contacts'); else render(); break;
      case 'clear-selection': state.selected.clear(); refreshTable(); break;
      case 'bulk-star': {
        const count = state.selected.size;
        contacts.forEach(c => { if (state.selected.has(c.id)) c.starred=true; });
        state.selected.clear(); save(); render(); notify('Starred '+count+' contact'+(count===1?'':'s')); break;
      }
    }
  }
  document.addEventListener('click',event => {
    const el = event.target;
    if (el.closest('.skip-link')) {
      event.preventDefault();
      byId('view').focus();
      return;
    }
    const actionEl = el.closest('[data-action]');
    if (menuAnchor && !el.closest('.popover') && !menuAnchor.contains(el)) closeMenu();
    if (actionEl) { handleAction(actionEl.dataset.action,actionEl,event); return; }
    if (el === byId('modal')) {
      const rect = el.getBoundingClientRect();
      if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) closeDialog();
      return;
    }
    if (el.closest('#sidebar a')) document.body.classList.remove('sidebar-open');
    const row = el.closest('[data-contact]');
    if (row && !el.closest('a,button,input,label,select,textarea,.check-cell')) go('contact/'+encodeURIComponent(row.dataset.contact));
  });
  document.addEventListener('input',event => {
    if (event.target.id === 'contact-search') {
      state.query=event.target.value;
      state.page=1; state.selected.clear(); refreshTable();
    } else if (event.target.id === 'quick-input') byId('quick-results').innerHTML=quickResults(event.target.value);
  });
  document.addEventListener('change',event => {
    const el = event.target;
    if (el.matches('[data-select]')) {
      if (el.checked) state.selected.add(el.dataset.select); else state.selected.delete(el.dataset.select);
      el.closest('tr').classList.toggle('selected-row',el.checked);
      byId('tool-actions').innerHTML=toolActions(); syncSelectAll();
    } else if (el.matches('[data-select-all]')) {
      document.querySelectorAll('[data-select]').forEach(item => { if (el.checked) state.selected.add(item.dataset.select); else state.selected.delete(item.dataset.select); });
      refreshTable();
    }
  });
  document.addEventListener('keydown',event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (!byId('modal').open || byId('quick-input')) quickSearch();
      return;
    }
    if (event.key === 'Escape') { closeMenu(true); document.body.classList.remove('sidebar-open'); }
    if (event.target.id === 'quick-input' && event.key === 'Enter') byId('quick-results').querySelector('.quick-result')?.click();
  });
  byId('modal').addEventListener('close',() => { if (!byId('modal').open) byId('modal').replaceChildren(); });
  window.addEventListener('resize',() => closeMenu());
  window.addEventListener('scroll',() => { if (menuAnchor) closeMenu(); },true);
  window.addEventListener('hashchange',render);
  window.CRM = { contacts,deals,team:seed.team,stages:seed.stages,statuses:seed.statuses,esc,icon,avatar,badge,owner,money,companyMark,
    save,render,toggleStar,notify,go,uid,showDialog,closeDialog,openContactForm:window.openContactForm,openDealForm:window.openDealForm };
  try { if (!localStorage.getItem(storageKey)) save(); } catch {}
  render();
})();

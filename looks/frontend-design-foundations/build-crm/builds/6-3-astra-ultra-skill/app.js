'use strict';

const $ = selector => document.querySelector(selector);
const main = $('#main');
const popup = $('#popup');
const modal = $('#modal');
const storageKey = 'orbit.sales.v1';
const statuses = ['Lead', 'Prospect', 'Opportunity', 'Customer'];
const stages = ['Discovery', 'Qualified', 'Proposal', 'Negotiation', 'Won'];
const types = {Email: 'mail', Call: 'phone', Meeting: 'calendar-days', Note: 'sticky-note'};
const logos = ['adobe', 'airbnb', 'amplitude', 'asana', 'clickup', 'cloudflare', 'discord', 'docker', 'github', 'google', 'grammarly', 'intercom', 'linear', 'loom', 'microsoft', 'netlify', 'notion', 'retool', 'slack', 'spotify', 'supabase', 'twilio', 'vercel'];
const otherLogos = ['airtable', 'atlassian', 'contentful', 'dropbox', 'figma', 'framer', 'hubspot', 'shopify', 'webflow'];
const records = loadData();
const me = records.team[0];
const pageSize = 10;
const selected = new Set();
const contactsView = {view:'All contacts', mode:'list', sort:'recent', dir:-1, page:1, q:'', owner:'', status:''};
const dealsView = {view:'All deals', mode:'board', q:'', owner:'', stage:''};
const tasksView = {view:'Open', q:'', owner:''};
let route, activeContact, activityView = 'Activity', popupTrigger, modalTrigger, pointer = false;
let editing, dragId = null;
let savedScroll = 0;

// File URLs may have storage disabled. The current session still stays usable.
function loadData() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) return JSON.parse(raw);
  } catch { storageIssue(); }
  return sampleData();
}
function storageIssue() {
  $('#storage-error').textContent = 'Changes will only last for this tab. Allow site data in your browser to save them.';
}
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(records)); }
  catch { storageIssue(); }
}
function announce(text) { $('#announcement').textContent = text; }
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
}
function icon(name, size=18, filled=false) {
  return `<svg class="ui-icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="${filled?'currentColor':'none'}" stroke-linecap="round" stroke-linejoin="round"><use href="#icon-${name}"></use></svg>`;
}
function action(name, title, symbol='', variant='', id='', attrs='') {
  const iconOnly = ['icon','favorite'].includes(variant);
  return `<button type="button" class="ui-button${variant?' ui-button--'+variant:''}" data-action="${name}" data-id="${id}" ${iconOnly?`aria-label="${esc(title)}" title="${esc(title)}"`:''} ${attrs}>${symbol ? icon(symbol,18, variant==='favorite'):''}${iconOnly?'':esc(title)}</button>`;
}
function contact(id) {return records.contacts.find(c=>c.id===Number(id));}
function getRecord(kind,id) {return records[kind+'s'].find(item=>item.id===Number(id));}
function newId() {return Date.now();}
function fullDate(time) {
  return new Date(time).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'});
}
function localDate(offset=0) {
  const d = new Date();
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function shortDate(value) {
  const date = new Date(value+'T12:00:00');
  return date.toLocaleDateString('en-US', {month:'short',day:'numeric',year:date.getFullYear()===new Date().getFullYear()?undefined:'numeric'});
}
function relative(time) {
  const minutes = Math.floor((Date.now()-time)/60000);
  if (minutes<1) return 'Just now';
  if (minutes<60) return `${minutes} min ago`;
  if (minutes<1440) return `${Math.floor(minutes/60)} hr ago`;
  if (minutes<2880) return 'Yesterday';
  return `${Math.floor(minutes/1440)} days ago`;
}
function recent(c) {return c.activity.find(a=>a.type!=='Note');}
function money(n) {
  return n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2});
}
function avatar(p, variant='') {
  const cls = 'ui-avatar'+(variant?' ui-avatar--'+variant:'');
  const initials = p.name.split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
  return p.photo ? `<img class="${cls}" alt="" src="assets/portraits/${esc(p.photo)}.jpg">` : `<span aria-hidden="true" class="${cls}">${esc(initials)}</span>`;
}
function person(p) {
  return `<span class="ui-person">${avatar(p,'team')}<span class="ui-truncate" title="${esc(p.name)}">${esc(p.name)}</span></span>`;
}
function company(name) {
  if (!name) return '—';
  const key = name.toLowerCase();
  const logo = logos.includes(key) ? `${key}-icon` : otherLogos.includes(key) ? key : '';
  return `<span class="ui-company">${logo?`<img alt="" class="ui-company__logo" src="assets/companies/${logo}.svg">`:icon('building-2')}<span class="ui-truncate" title="${esc(name)}">${esc(name)}</span></span>`;
}
function statusPill(status) {
  return `<span class="ui-status ui-status--${esc(status.toLowerCase())}">${esc(status)}</span>`;
}
function tabs(labels,active,group) {
  return `<div class="ui-tabs" role="group" aria-label="${group}">${labels.map(label=>
    `<button type="button" class="ui-tabs__tab${active===label?' is-current':''}" data-action="tab" data-id="${label}" aria-pressed="${active===label}">${label==='Favorites'?icon('star',16):''}${label}</button>`
  ).join('')}</div>`;
}
function segment(view,other='grid') {
  return `<div class="ui-segment" role="group" aria-label="View">${(other==='board'?['board','list']:['list','grid']).map(m=> {
    const label = {list:'List view',grid:'Grid view',board:'Pipeline view'}[m];
    return `<button type="button" data-action="mode" data-id="${m}" class="ui-segment__choice${view.mode===m?' is-active':''}" aria-pressed="${view.mode===m}" title="${label}" aria-label="${label}">${icon({list:'list',grid:'layout-grid',board:'columns-3'}[m])}</button>`;
  }).join('')}</div>`;
}
function search(view,kind) {
  return `<label class="ui-search">${icon('search')}<input type="search" id="search" class="ui-search__input" placeholder="Search${matchMedia('(max-width: 25rem)').matches?'':' '+kind}…" aria-label="Search ${kind}" spellcheck="false" autocomplete="off" value="${esc(view.q)}"></label>`;
}
function filterButton(view) {
  const count = [view.status,view.owner,view.stage].filter(Boolean).length;
  return `<button class="ui-button${count?' is-active':''}" data-action="filter" type="button" aria-pressed="${!!count}" aria-expanded="false" aria-label="${count?count+' active filters':'Filters'}">${icon('list-filter')}<span class="directory__filter-label">Filters</span>${count||''}</button>`;
}
function empty(label,button='Clear filters',command='clear-filters') {
  return `<div class="ui-empty"><p class="ui-empty__message">${esc(label)}</p>${button?action(command,button):''}</div>`;
}
function overdue(t) {return !t.done && t.due < localDate();}
function alerts() {return records.tasks.filter(t=>!t.done&&t.due<=localDate()).sort((a,b)=>a.due.localeCompare(b.due));}
function navbar() {
  const due = alerts().length;
  $('#navbar').innerHTML = `<div class="layout-frame">
    <div class="sales-nav__bar">
      <a class="sales-nav__brand" href="#contacts" aria-label="Orbit home"><span class="sales-nav__mark">${icon('orbit',24)}</span>Orbit</a>
      <nav class="sales-nav__links" aria-label="Sales">
        ${[['Contacts','users-round'],['Deals','columns-3'],['Tasks','circle-check-big']].map(([label,symbol])=>{
          const active = route===label.toLowerCase();
          return `<a class="sales-nav__link${active?' is-current':''}" href="#${label.toLowerCase()}"${active?' aria-current="page"':''}>${icon(symbol)}${label}</a>`;
        }).join('')}
      </nav>
      <div class="sales-nav__tools">
        <button type="button" class="sales-nav__alerts${due?' is-due':''}" data-action="alerts" aria-expanded="false" aria-label="Notifications, ${due} tasks due" title="Notifications">${icon('bell',20)}</button>
        <span class="sales-nav__rule"></span>
        <button class="sales-nav__profile" type="button" data-action="profile" aria-expanded="false" aria-label="Team and account for ${esc(me.name)}">${avatar(me,'self')}<span class="sales-nav__name">${esc(me.name)}</span>${icon('chevron-down',16)}</button>
      </div>
    </div>
  </div>`;
}
function pageHeader(label,count,command,extra='') {
  return `<div class="sales-page__header">
    <div class="sales-page__title"><h1>${label}</h1><span class="ui-count">${count}</span></div>
    <div class="sales-page__actions">${extra}${action('add-'+command,'Add '+command,'plus','primary')}</div>
  </div>`;
}
function matches(c,q) {
  return [c.name,c.title,c.company,c.email,c.phone,c.location].some(text=>text.toLowerCase().includes(q.trim().toLowerCase()));
}
function chosenOwner(c,v) {return v.owner==='' || c.owner===+v.owner;}
function filteredContacts() {
  const v=contactsView;
  const list = records.contacts.filter(c=>
    (v.view!=='My contacts'||c.owner===0) &&
    (v.view!=='Favorites'||c.favorite) &&
    (!v.status || c.status===v.status) && chosenOwner(c,v) && matches(c,v.q));
  return list.sort((a,b)=>{
    if (v.sort==='recent') return v.dir*((recent(a)?.at||0)-(recent(b)?.at||0));
    const key=c=>v.sort==='owner'?records.team[c.owner].name:c[v.sort];
    return v.dir*key(a).localeCompare(key(b));
  });
}
// Main directory and the independently refreshed results region.
function contactPage() {
  const v = contactsView;
  return `${pageHeader('Contacts',records.contacts.length,'contact',`<button type="button" class="ui-button" data-action="export" title="Export CSV" aria-label="Export contacts">${icon('download')}<span class="sales-page__export">Export</span></button>`)}
    <section class="directory" aria-label="Contact directory">
      <div class="directory__tools">
        ${tabs(['All contacts','My contacts','Favorites'],v.view,'Contact groups')}
        <div class="directory__buttons">${search(v,'contacts')}${filterButton(v)}${segment(v)}</div>
      </div>
      <div id="results">${contactResults()}</div>
    </section>`;
}
function currentPage(list) {return list.slice((contactsView.page-1)*pageSize,contactsView.page*pageSize);}
function contactResults() {
  const v=contactsView, list=filteredContacts();
  const visibleIds = new Set(list.map(c=>c.id));
  for(const id of selected) if(!visibleIds.has(id)) selected.delete(id);
  if (!list.length) {
    if (!records.contacts.length) return empty('Add your first contact','Add contact','add-contact');
    if (v.view==='Favorites'&&!v.q&&!v.status&&!v.owner) return empty('Star a contact to see them here','View all contacts');
    return empty('No contacts match this view');
  }
  const pages=Math.ceil(list.length/pageSize);
  v.page=Math.min(v.page,pages);
  const slice=currentPage(list);
  const pagination = `<div class="directory__footer">
    <span>${(v.page-1)*pageSize+1}–${(v.page-1)*pageSize+slice.length} of ${list.length} ${list.length===1?'contact':'contacts'}</span>
    <nav class="layout-cluster layout-cluster--tight" aria-label="Pages">
      ${action('page','Previous page','chevron-left','icon',v.page-1,v.page===1?'disabled':'')}
      ${Array.from({length:pages},(_,i)=>`<button class="ui-button ui-button--compact${i+1===v.page?' is-active':''}" type="button" data-action="page" data-id="${i+1}" ${i+1===v.page?'aria-current="page"':''}>${i+1}</button>`).join('')}
      ${action('page','Next page','chevron-right','icon',v.page+1,v.page===pages?'disabled':'')}
    </nav>
  </div>`;
  return `<div id="bulk">${bulkTools()}</div>${v.mode==='list'?contactTable(slice):contactGrid(slice)}${pagination}`;
}
function bulkTools() {
  return selected.size?`<div class="directory__bulk">
    <span class="directory__total">${selected.size} selected</span>
    ${action('bulk-update','Update','pencil','compact')}${action('export','Export selected','download','compact')}
    ${action('deselect','Clear selection','x','icon')}</div>`:'';
}
function selection(c) {
  return `<label class="contact-table__label"><input class="ui-check" type="checkbox" data-check="${c.id}" aria-label="Select ${esc(c.name)}" ${selected.has(c.id)?'checked':''}></label>`;
}
function more(c) {return action('contact-menu',`Actions for ${c.name}`,'ellipsis','icon',c.id,'aria-expanded="false"');}
function contactTable(slice) {
  const v = contactsView;
  const columns = {name:'Name',company:'Company',status:'Status',email:'Email',recent:'Last contact',owner:'Owner'};
  const headings = Object.entries(columns).map(([key,label])=>{
    const active = v.sort===key;
    return `<th scope="col" class="contact-table__head contact-table__head--${key}"${active?' aria-sort="'+(v.dir>0?'ascending':'descending')+'"':''}>
      <button class="contact-table__sort${active?' is-sorted':''}" type="button" data-action="sort" data-id="${key}">${label}${icon(active?(v.dir>0?'arrow-up':'arrow-down'):'chevrons-up-down',14)}</button>
    </th>`;
  }).join('');
  return `<table class="contact-table" aria-label="Contacts">
    <colgroup>${['check',...Object.keys(columns),'actions'].map(k=>`<col class="contact-table__col contact-table__col--${k}">`).join('')}</colgroup>
    <thead><tr>
      <th scope="col" class="contact-table__head contact-table__head--check"><label class="contact-table__label"><input type="checkbox" class="ui-check" id="select-page" aria-label="Select this page"></label></th>
      ${headings}<th scope="col" class="contact-table__head"><span class="ui-announcer">Actions</span></th>
    </tr></thead>
    <tbody>${slice.map(c=>{
      const last=recent(c);
      return `<tr class="contact-table__row${selected.has(c.id)?' is-selected':''}" data-contact="${c.id}" aria-selected="${selected.has(c.id)}">
      <td class="contact-table__cell contact-table__cell--check">${selection(c)}</td>
      <td class="contact-table__cell"><a class="ui-person ui-person--contact" href="#contact/${c.id}">${avatar(c)}
        <span class="ui-person__copy"><span class="ui-person__name" title="${esc(c.name)}">${esc(c.name)}</span><span class="ui-person__title" title="${esc(c.title)}">${esc(c.title)}</span><span class="ui-person__company">${esc(c.company||c.title)}</span></span>
      </a></td>
      <td class="contact-table__cell contact-table__cell--company">${company(c.company)}</td>
      <td class="contact-table__cell contact-table__cell--status">${statusPill(c.status)}</td>
      <td class="contact-table__cell contact-table__cell--email">${c.email?`<a class="contact-table__email" title="${esc(c.email)}" href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'—'}</td>
      <td class="contact-table__cell contact-table__cell--recent">${last?`<span class="contact-table__recent" title="${last.type} · ${fullDate(last.at)}">${icon(types[last.type],16)}<time class="contact-table__time" datetime="${new Date(last.at).toISOString()}">${relative(last.at)}</time></span>`:'—'}</td>
      <td class="contact-table__cell contact-table__cell--owner">${person(records.team[c.owner])}</td>
      <td class="contact-table__cell contact-table__cell--actions">${more(c)}</td>
    </tr>`;
    }).join('')}</tbody></table>`;
}
function contactGrid(slice) {
  return `<div class="contact-grid">${slice.map(c=>`<article class="contact-grid__item">
    <div class="layout-cluster layout-cluster--spread">${selection(c)}${more(c)}</div>
    <a class="contact-grid__person" href="#contact/${c.id}">${avatar(c,'medium')}<div>
      <div class="contact-grid__name">${esc(c.name)}</div><div class="contact-grid__role">${esc(c.title)}</div>
    </div>${statusPill(c.status)}</a>
    <div class="contact-grid__company">${company(c.company)}${avatar(records.team[c.owner],'team')}</div>
  </article>`).join('')}</div>`;
}
function updateChecks() {
  const boxes=[...document.querySelectorAll('[data-check]')];
  const exportButton=$('.sales-page__actions [data-action="export"]');
  if (exportButton) exportButton.disabled=boxes.length===0;
  const all=$('#select-page');
  for(const box of boxes) {
    box.checked=selected.has(+box.dataset.check);
    const row = box.closest('tr');
    if(row) {
      row.classList.toggle('is-selected',box.checked);
      row.setAttribute('aria-selected',String(box.checked));
    }
  }
  if(all) {
    const count=boxes.filter(b=>b.checked).length;
    all.checked=count===boxes.length;
    all.indeterminate=count>0&&count<boxes.length;
  }
  if($('#bulk')) $('#bulk').innerHTML=bulkTools();
}
// Deals and tasks are linked to a contact ID. Resolve ownership at render time.
function filteredDeals() {
  const v=dealsView;
  return records.deals.filter(d=>{
    const c=contact(d.contact);
    return (v.view!=='My deals'||c.owner===0) && (!v.stage||d.stage===v.stage) && chosenOwner(c,v)
      && (matches(c,v.q)||d.name.toLowerCase().includes(v.q.trim().toLowerCase()));
  });
}
function dealsPage() {
  const v=dealsView;
  return `${pageHeader('Deals',records.deals.length,'deal')}
    <div class="deal-board__tools">
      ${tabs(['All deals','My deals'],v.view,'Deal groups')}
      <div class="directory__buttons">${search(v,'deals')}${filterButton(v)}${segment(v,'board')}</div>
    </div>
    <div id="results">${dealResults()}</div>`;
}
function dealResults() {
  const list=filteredDeals(), v=dealsView;
  if (!records.deals.length) return empty('Start your pipeline','Add deal','add-deal');
  if (!list.length) return empty('No deals match this view');
  const groups=stages.filter(s=>!v.stage||s===v.stage);
  const total=list.reduce((n,d)=>n+d.value,0);
  if (v.mode==='list') return `<section class="directory" aria-label="Deals">
      <div class="deal-board__total">${list.length} ${list.length===1?'deal':'deals'} · ${money(total)}</div>
      ${list.map(d=>{
        const c=contact(d.contact);
        return `<div class="deal-list">
          <button type="button" class="deal-list__name" data-action="edit-deal" data-id="${d.id}">${esc(d.name)}</button>
          <span class="deal-list__company">${company(c.company)}</span>
          <a class="deal-list__contact" href="#contact/${c.id}">${person(c)}</a>
          ${statusPill(d.stage)}
          <strong class="deal-list__value">${money(d.value)}</strong>
          <time class="deal-list__date" datetime="${d.close}">${shortDate(d.close)}</time>
          ${action('edit-deal',`Edit ${d.name}`,'pencil','icon',d.id)}
        </div>`;
      }).join('')}</section>`;
  return `<div class="deal-board${groups.length===1?' deal-board--filtered':''}" aria-label="Deals pipeline" role="region" tabindex="0">
    ${groups.map(s=>{
      const group=list.filter(d=>d.stage===s);
      const total=group.reduce((n,d)=>n+d.value,0);
      return `<section class="deal-board__stage" data-stage="${s}" aria-label="${s}">
        <div class="deal-board__head">
          <h2 class="deal-board__title">${statusPill(s)}<span class="ui-muted">${group.length}</span></h2>
          ${action('add-deal',`Add deal in ${s}`,'plus','icon',s)}
        </div>
        <div class="deal-board__sum">${money(total)}</div>
        <div class="deal-board__stack">${group.map(dealTile).join('')}
          ${!group.length?`<button class="deal-board__new" type="button" data-action="add-deal" data-id="${s}">${icon('plus')} Add deal</button>`:''}
        </div>
      </section>`;
    }).join('')}
  </div>`;
}
function dealTile(d) {
  const c=contact(d.contact);
  return `<article class="ui-surface" data-drag="${d.id}" draggable="true">
    <div class="deal-tile">
      <div class="layout-cluster layout-cluster--spread">
        ${company(c.company)}
        ${action('edit-deal',`Edit ${d.name}`,'ellipsis','icon',d.id)}
      </div>
      <button type="button" class="deal-tile__name" data-action="edit-deal" data-id="${d.id}">${esc(d.name)}</button>
      <strong class="deal-tile__value">${money(d.value)}</strong>
      <a draggable="false" class="deal-tile__contact" href="#contact/${c.id}">${person(c)}</a>
      <div class="deal-tile__footer"><time class="deal-tile__date" datetime="${d.close}">${icon('calendar-days',16)}${shortDate(d.close)}</time><span title="${esc(records.team[c.owner].name)}">${avatar(records.team[c.owner],'team')}</span></div>
    </div>
  </article>`;
}
function dueText(t) {
  return t.due===localDate()?'Today':t.due===localDate(1)?'Tomorrow':`${overdue(t)?'Overdue · ':''}${shortDate(t.due)}`;
}
function taskRow(t,compact=false) {
  const c=contact(t.contact);
  return `<div class="task-list__row${compact?' task-list__row--compact':''}">
    <label class="task-list__check"><input class="ui-check ui-check--task" type="checkbox" data-task="${t.id}" aria-label="${esc(t.name)}" ${t.done?'checked':''}></label>
    <button type="button" class="task-list__name${t.done?' is-done':''}" data-action="edit-task" data-id="${t.id}">
      <span>${esc(t.name)}</span>${compact?taskTime(t):''}
    </button>
    ${compact?'':`<a class="task-list__contact" href="#contact/${c.id}">${person(c)}</a><span class="task-list__company">${company(c.company)}</span>${taskTime(t)}${action('edit-task','Edit task','pencil','icon',t.id)}`}
  </div>`;
}
function taskTime(t) {
  return `<time class="task-list__date${overdue(t)?' is-overdue':''}" datetime="${t.due}">${dueText(t)}</time>`;
}
function tasksPage() {
  const v=tasksView;
  return `${pageHeader('Tasks',records.tasks.filter(t=>!t.done).length,'task')}
    <section class="directory" aria-label="Tasks">
      <div class="directory__tools">
        ${tabs(['Open','Completed','All tasks'],v.view,'Task groups')}
        <div class="directory__buttons">${search(v,'tasks')}${filterButton(v)}</div>
      </div>
      <div id="results">${taskResults()}</div>
    </section>`;
}
function taskResults() {
  const v=tasksView;
  const list=records.tasks.filter(t=>(v.view==='All tasks'||t.done===(v.view==='Completed'))&&chosenOwner(contact(t.contact),v)
    &&(matches(contact(t.contact),v.q)||t.name.toLowerCase().includes(v.q.trim().toLowerCase())))
    .sort((a,b)=>a.done-b.done||a.due.localeCompare(b.due));
  if (list.length) return `<div class="task-list">${list.map(t=>taskRow(t)).join('')}</div>`;
  if (v.q||v.owner) return empty('No matching tasks');
  return empty(v.view==='Completed'?'No completed tasks':'No open tasks','Add task','add-task');
}

// A distinct hash route keeps each profile bookmarkable on disk.
function contactProfile(c) {
  if(!c) return empty('This contact is no longer available','View all contacts','back');
  const contactDeals=records.deals.filter(d=>d.contact===c.id);
  const contactTasks=records.tasks.filter(t=>t.contact===c.id).sort((a,b)=>a.done-b.done||a.due.localeCompare(b.due));
  const info=(label,symbol,value)=>`<div class="contact-profile__field"><dt class="contact-profile__label">${icon(symbol,16)}${label}</dt><dd class="contact-profile__value">${value||'—'}</dd></div>`;
  return `<a class="contact-profile__back" href="#contacts">${icon('arrow-left',16)}Contacts</a>
    <div class="contact-profile__head">
      <div class="contact-profile__identity">
        ${avatar(c,'profile')}
        <div class="contact-profile__intro">
          <div class="layout-cluster layout-cluster--tight">
            <h1>${esc(c.name)}</h1>
            ${action('favorite',c.favorite?'Remove from favorites':'Add to favorites','star',c.favorite?'favorite':'icon',c.id,`aria-pressed="${c.favorite}"`)}
          </div>
          <p class="ui-muted">${[c.title,c.company].filter(Boolean).map(esc).join(' at ')}</p>
        </div>
      </div>
      <div class="sales-page__actions">
        ${action('profile-menu','More actions','ellipsis','icon',c.id,'aria-expanded="false"')}
        ${action('edit-contact','Edit contact','pencil','',c.id)}
        ${c.email?`<a class="ui-button ui-button--primary" href="mailto:${esc(c.email)}">${icon('mail')}Send email</a>`:action('add-activity','Log activity','plus','primary',c.id)}
      </div>
    </div>
    <div class="contact-profile">
      <section class="contact-profile__panel">
        <h2 class="contact-profile__heading">Contact details</h2>
        <dl class="contact-profile__fields">
          ${info('Email','mail',c.email?`<a class="ui-link" href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'')}
          ${info('Phone','phone',c.phone?`<a class="ui-link" href="tel:${esc(c.phone.replace(/[^\d+]/g,''))}">${esc(c.phone)}</a>`:'')}
          ${info('Company','building-2',company(c.company))}
          ${info('Location','map-pin',esc(c.location))}
          ${info('Status','circle-check',statusPill(c.status))}
          ${info('Owner','user-round',person(records.team[c.owner]))}
        </dl>
      </section>
      <section class="directory" aria-label="Activity history">
        <div class="directory__tools">
          ${tabs(['Activity','Notes'],activityView,'Timeline')}
          ${action(activityView==='Notes'?'add-note':'add-activity',activityView==='Notes'?'Add note':'Log activity','plus','quiet',c.id)}
        </div>
        ${activityTimeline(c)}
      </section>
      <div class="layout-stack">
        <section class="contact-profile__panel">
          <div class="layout-cluster layout-cluster--spread">
            <h2 class="contact-profile__heading">Deals <span class="ui-count">${contactDeals.length}</span></h2>
            ${action('add-deal','Add deal','plus','icon',c.id)}
          </div>
          ${contactDeals.length?contactDeals.map(d=>`<button type="button" class="contact-profile__deal" data-action="edit-deal" data-id="${d.id}">
            <span>${esc(d.name)}</span><span class="layout-cluster layout-cluster--spread">${money(d.value)}${statusPill(d.stage)}</span>
          </button>`).join(''):'<p class="ui-muted">No linked deals</p>'}
        </section>
        <section class="contact-profile__panel">
          <div class="layout-cluster layout-cluster--spread">
            <h2 class="contact-profile__heading">Tasks <span class="ui-count">${contactTasks.filter(t=>!t.done).length}</span></h2>
            ${action('add-task','Add task','plus','icon',c.id)}
          </div>
          ${contactTasks.length?contactTasks.map(t=>taskRow(t,true)).join(''):'<p class="ui-muted">No linked tasks</p>'}
        </section>
      </div>
    </div>`;
}
function activityTimeline(c) {
  const entries=c.activity.filter(a=>activityView==='Activity'||a.type==='Note');
  if(!entries.length) return empty(activityView==='Notes'?'No notes yet':'No activity yet', '');
  return `<ol class="sales-activity">${entries.map(a=>`
    <li class="sales-activity__row">
      <span class="sales-activity__icon sales-activity__icon--${a.type.toLowerCase()}">${icon(types[a.type])}</span>
      <div class="sales-activity__entry">
        <div class="layout-cluster layout-cluster--spread">
          <span class="sales-activity__name">${a.type}</span>
          <time class="ui-muted" datetime="${new Date(a.at).toISOString()}" title="${fullDate(a.at)}">${relative(a.at)}</time>
        </div>
        <p class="sales-activity__text">${esc(a.text)}</p>
      </div>
    </li>`).join('')}</ol>`;
}
function currentView() {return route==='contacts'?contactsView:route==='deals'?dealsView:tasksView;}
function render() {
  navbar();
  const c=activeContact?contact(activeContact):null;
  const view=activeContact?contactProfile(c):route==='contacts'?contactPage():route==='deals'?dealsPage():tasksPage();
  main.innerHTML=`<div class="sales-page">${view}</div>`;
  document.title=`${c?.name || $('h1')?.textContent || 'Contacts'} · Orbit`;
  if (route==='contacts'&&!activeContact) updateChecks();
}
function navigate() {
  closePopup();
  if (modal.open) modal.close();
  const [part,identifier]=location.hash.slice(1).split('/');
  route=['deals','tasks'].includes(part)?part:'contacts';
  activeContact=part==='contact'?Number(identifier)||-1:null;
  activityView='Activity';
  selected.clear();
  render();
  window.scrollTo(0,route==='contacts'&&!activeContact?savedScroll:0);
}
function refreshResults() {
  const region=$('#results');
  region.innerHTML=route==='contacts'?contactResults():route==='deals'?dealResults():taskResults();
  if (route==='contacts') updateChecks();
}
// Shared fields for filters and modal editors.
function field(label, name, value='', options={}) {
  const id=(options.filter?'filter-':'field-')+name;
  const attrs=`id="${id}" class="ui-field__input" name="${name}" aria-describedby="${id}-error" ${options.required?'required':''} ${options.extra||''}`;
  let input=`<input type="${options.type||'text'}" ${attrs} value="${esc(value)}">`;
  if (options.choices) input=`<select ${attrs}>${options.choices.map(opt=>{
    const [val, text]=Array.isArray(opt)?opt:[opt,opt];
    return `<option value="${esc(val)}"${String(val)===String(value)?' selected':''}>${esc(text)}</option>`;
  }).join('')}</select>`;
  if (options.textarea) input=`<textarea ${attrs} rows="5">${esc(value)}</textarea>`;
  return `<div class="ui-field${options.wide?' ui-field--full':''}"><label for="${id}">${label}</label>${input}<span class="ui-field__error" id="${id}-error" hidden></span></div>`;
}
const ownerChoices = () => records.team.map((p,i)=>[i,p.name]);
const contactChoices = () => [['','Choose a contact'], ...records.contacts.map(c=>[c.id,c.name+(c.company?` · ${c.company}`:'')])];
function filterContent() {
  const v=currentView();
  const fieldName= route==='contacts'?'status':route==='deals'?'stage':'';
  const list=route==='contacts'?statuses:stages;
  const group=fieldName?field(fieldName==='stage'?'Stage':'Status',fieldName,v[fieldName],{filter:true,choices:[['',fieldName==='stage'?'All stages':'All statuses'],...list]}):'';
  return `<form class="ui-popup__filter" id="filters">
    <h2 class="ui-popup__title">Filters</h2>${group}
    ${field('Contact owner','owner',v.owner,{filter:true,choices:[['','All owners'],...ownerChoices()]})}
    <div class="layout-cluster layout-cluster--spread">${action('reset-filter','Reset','','quiet')}<button type="submit" class="ui-button ui-button--primary">Apply filters</button></div>
  </form>`;
}
function menuItem(key,id,text,symbol) {
  return `<button type="button" class="ui-popup__link${key.startsWith('delete')?' ui-popup__link--danger':''}" data-action="${key}" data-id="${id}">${icon(symbol,17)}${esc(text)}</button>`;
}
function menuContent(type,id) {
  if (type==='filter') return filterContent();
  if (type==='profile') return `<div class="ui-popup__header">${person(me)}<span class="ui-popup__hint">${esc(me.email)}</span></div><hr>${menuItem('my-contacts','','My contacts','users-round')}${menuItem('my-deals','','My deals','columns-3')}<hr>${menuItem('team','','Sales team','contact-round')}`;
  if (type==='alerts') return `<div class="ui-popup__header"><h2 class="ui-popup__title">Tasks due</h2></div>
    ${alerts().map(t=>`<button type="button" data-action="edit-task" data-id="${t.id}" class="ui-popup__link">${icon('circle-check')}<span>${esc(t.name)}<br><span class="ui-popup__hint">${esc(contact(t.contact).name)} · ${dueText(t)}</span></span></button>`).join('')||'<p class="ui-popup__header">No tasks due today</p>'}
    <hr><button type="button" class="ui-popup__link" data-action="all-tasks">${icon('list-checks',17)}All tasks</button>`;
  const c=contact(id);
  const contactLinks=type==='contact-menu'?`<a class="ui-popup__link" href="#contact/${id}">${icon('user-round',17)}View contact</a>
    ${menuItem('edit-contact',id,'Edit contact','pencil')}
    ${menuItem('favorite',id,c.favorite?'Remove from favorites':'Add to favorites','star')}<hr>`:'';
  return `${contactLinks}${menuItem('add-deal',id,'Add deal','columns-3')}${menuItem('add-task',id,'Add task','circle-check-big')}
    ${menuItem('add-note',id,'Add note','sticky-note')}<hr>${menuItem('delete-contact',id,'Delete contact','trash-2')}`;
}
function showPopup(trigger,key,id) {
  if (trigger===popupTrigger&&popup.matches(':popover-open')) return closePopup();
  closePopup();
  popupTrigger=trigger;
  popup.setAttribute('aria-label', trigger.getAttribute('aria-label') || 'Actions');
  popup.innerHTML=`<div class="ui-surface ui-surface--elevation-4"><div class="ui-popup__panel">${menuContent(key,id)}</div></div>`;
  const rect=trigger.getBoundingClientRect();
  trigger.setAttribute('aria-expanded','true');
  popup.showPopover({source:trigger});
  const gap=8, edge=12;
  const {width,height}=popup.getBoundingClientRect();
  const x=Math.max(edge,Math.min(window.innerWidth-width-edge,rect.right-width));
  const above=rect.bottom+height+edge>window.innerHeight && rect.top>height+edge;
  const y=above?rect.top-height-gap:Math.max(edge,Math.min(rect.bottom+gap,window.innerHeight-height-edge));
  popup.style.left=x+'px';
  popup.style.top=y+'px';
  popup.style.transformOrigin=`${Math.max(0,Math.min(width,rect.left+rect.width/2-x))}px ${above?'bottom':'top'}`;
  if (pointer) popup.classList.add('is-opening');
  else popup.querySelector('select, button, a')?.focus({preventScroll:true});
}
function closePopup() {
  if(popup.matches(':popover-open')) popup.hidePopover();
  popupTrigger?.setAttribute('aria-expanded','false');
  popupTrigger=null;
  popup.replaceChildren();
  popup.classList.remove('is-opening');
}
function contactFields(c) {
  return field('Full name','name',c.name,{wide:true,required:true,extra:'autocomplete="name" maxlength="125"'})+
    field('Job title','title',c.title,{extra:'autocomplete="organization-title"'})+
    field('Company','company',c.company,{extra:'autocomplete="organization"'})+
    field('Email','email',c.email,{type:'email',extra:'autocomplete="email"'})+
    field('Phone','phone',c.phone,{type:'tel',extra:'autocomplete="tel"'})+
    field('Location','location',c.location,{wide:true})+
    field('Status','status',c.status||'Lead',{choices:statuses})+
    field('Owner','owner',c.owner??0,{choices:ownerChoices()});
}
function openModal(title,body,danger=false) {
  const source=popupTrigger||document.activeElement;
  if(!modal.open) modalTrigger=source;
  closePopup();
  modal.innerHTML=`<div class="ui-surface ui-surface--elevation-5"><div class="ui-modal__body${danger?' ui-modal__body--danger':''}">
    <div class="ui-modal__head"><h2 id="modal-title">${esc(title)}</h2>${action('cancel','Close dialog','x','icon')}</div>${body}
  </div></div>`;
  if(!modal.open) {
    modal.showModal();
    if(pointer) {
      const sourceRect=source.getBoundingClientRect();
      const box=modal.getBoundingClientRect();
      const x=Math.max(0,Math.min(box.width,sourceRect.left+sourceRect.width/2-box.left));
      const y=Math.max(0,Math.min(box.height,sourceRect.top+sourceRect.height/2-box.top));
      modal.style.transformOrigin=`${x}px ${y}px`;
      modal.classList.add('is-opening');
    }
  }
  if(!danger&&!matchMedia('(pointer:coarse)').matches) modal.querySelector('input,select,textarea')?.focus({preventScroll:true});
  else modal.querySelector('button')?.focus({preventScroll:true});
}
function openEditor(kind,id=0,context='') {
  if (['deal','task'].includes(kind)&&!records.contacts.length) {
    openModal('Add a contact first',`<p>Choose a contact to link this ${kind} to.</p><div class="layout-cluster layout-cluster--end">${action('cancel','Cancel')}${action('add-contact','Add contact','plus','primary')}</div>`);
    return;
  }
  const item=id?getRecord(kind,id):{};
  let fields='', title=`${id?'Edit':'Add'} ${kind}`, submitText=id?'Save changes':title;
  editing={kind,id,context};
  if(kind==='contact') {
    fields=contactFields(id?item:{status:contactsView.status,owner:contactsView.owner||0});
  } else if(kind==='deal'||kind==='task') {
    const initial=Number(context)||'';
    const contactId=item.contact??initial;
    fields=field(kind==='deal'?'Deal name':'Task','name',item.name,{required:true,wide:true,extra:'maxlength="160"'})+
      field('Contact','contact',contactId,{choices:contactChoices(),wide:true,required:true});
    if(kind==='deal') {
      fields+=field('Value (USD)','value',item.value,{required:true,extra:'inputmode="decimal" placeholder="0"'})+
        field('Stage','stage',item.stage||(stages.includes(context)?context:dealsView.stage||stages[0]),{choices:stages})+
        field('Close date','close',item.close||localDate(30),{type:'date',required:true,wide:true});
    } else {
      fields+=field('Due date','due',item.due||localDate(),{required:true,type:'date'})+
        field('Status','done',item.done?'true':'false',{choices:[['false','Open'],['true','Completed']]});
    }
    if(id) fields+=`<a class="ui-link" id="linked-contact" href="#contact/${item.contact}">View contact ${icon('chevron-right',16)}</a>`;
  } else if(kind==='activity'||kind==='note') {
    const c=contact(context);
    title=(kind==='note'?'Add note for ':'Log activity for ')+c.name;
    submitText=kind==='note'?'Save note':'Log activity';
    fields=(kind==='note'?'':field('Activity type','type','Email',{choices:Object.keys(types),wide:true}))+
      field(kind==='note'?'Note':'Details','text','',{required:true,wide:true,textarea:true});
  } else if(kind==='bulk') {
    title=`Update ${selected.size} ${selected.size===1?'contact':'contacts'}`;
    submitText='Save changes';
    fields=field('Contact status','status','',{choices:[['','Keep current'],...statuses]})+
      field('Contact owner','owner','',{choices:[['','Keep current'],...ownerChoices()]});
  }
  const remove=id?`<div class="ui-modal__secondary">${action('delete-'+kind,'Delete','trash-2','remove',id)}</div>`:'';
  openModal(title,`<form class="ui-modal__form" id="editor" novalidate>
    <div class="ui-modal__fields">${fields}</div>
    <div class="ui-modal__footer">${remove}${action('cancel','Cancel')}
      <button class="ui-button ui-button--primary" type="submit">${esc(submitText)}</button>
    </div></form>`);
}
function askRemoval(kind,id) {
  editing={kind,id};
  const item=getRecord(kind,id);
  const caption=kind==='contact'?'This will permanently delete this contact, their activity, and all linked tasks and deals.':'This will permanently delete this '+kind+'.';
  openModal(`Delete ${item.name}?`,`<p>${caption}</p><div class="ui-modal__footer">${action('cancel','Cancel')}${action('remove','Delete '+kind,'trash-2','danger')}</div>`,true);
}
function removeRecord() {
  const {kind,id}=editing;
  records[kind+'s']=records[kind+'s'].filter(item=>item.id!==id);
  if(kind==='contact') {
    selected.delete(id);
    records.tasks=records.tasks.filter(t=>t.contact!==id);
    records.deals=records.deals.filter(d=>d.contact!==id);
  }
  modal.close();
  persist();
  if(kind==='contact'&&activeContact) location.hash='contacts';
  else render();
  announce(`${kind} deleted`);
}
function showError(el,msg) {
  const error=$('#'+el.id+'-error');
  el.classList.toggle('is-error',!!msg);
  el.setAttribute('aria-invalid',String(!!msg));
  error.textContent=msg;
  error.hidden=!msg;
}
function saveEditor(form) {
  const {kind,id,context}=editing;
  const data=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  const item=id?getRecord(kind,id):null;
  for (const el of form.querySelectorAll('input,textarea,select')) {
    let error='';
    if(el.required&&!data[el.name]) error='Fill in this field.';
    else if(el.validity.typeMismatch) error='Enter an email address with a name and domain.';
    else if(el.name==='value'&&!/^\$?(?:\d{1,10}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{1,2})?$/.test(data.value)) error='Use dollars and cents, such as 1250.00.';
    else if(!el.validity.valid) error='Check this value and try again.';
    showError(el,error);
  }
  if(form.querySelector('.is-error')) return form.querySelector('.is-error').focus();
  if(kind==='bulk') {
    for (const cid of selected) {
      const c=contact(cid);
      if(data.owner!=='') c.owner=+data.owner;
      if(data.status) c.status=data.status;
    }
    selected.clear();
  } else if(kind==='activity'||kind==='note') {
    contact(context).activity.unshift({type:data.type||'Note',at:Date.now(),text:data.text});
    if (kind==='activity') activityView='Activity';
  } else {
    if(kind==='contact') {
      data.owner=+data.owner;
      if(!id) Object.assign(data,{photo:'',activity:[],favorite:false,created:Date.now()});
    } else {
      data.contact=+data.contact;
      if(kind==='deal') data.value=Number(data.value.replace(/[$,]/g,''));
      else data.done=data.done==='true';
    }
    if(id) Object.assign(item,data);
    else {
      data.id=newId();
      records[kind+'s'].unshift(data);
      if(route==='deals'&&kind==='deal') {
        Object.assign(dealsView,{q:'',owner:'',stage:'',view:'All deals'});
      } else if(route==='tasks'&&kind==='task') {
        Object.assign(tasksView,{q:'',owner:'',view:data.done?'Completed':'Open'});
      }
    }
  }
  persist();
  modal.close();
  if (kind==='contact'&&!id) location.hash=`contact/${data.id}`;
  else render();
  announce(`${kind} saved`);
}
function exportCSV() {
  const data=selected.size?records.contacts.filter(c=>selected.has(c.id)):filteredContacts();
  const rows=[['Name','Job title','Company','Status','Email','Phone','Location','Last contact','Owner'],
    ...data.map(c=>[c.name,c.title,c.company,c.status,c.email,c.phone,c.location,recent(c)?fullDate(recent(c).at):'',records.team[c.owner].name])];
  const quote=value=>`"${(/^\s*[=+\-@]/.test(value)?"'":"")+value.replace(/"/g,'""')}"`;
  const blob=new Blob(['\ufeff',rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=`orbit-contacts-${localDate()}.csv`;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  announce(`Exported ${data.length} contacts`);
}
function resetView() {
  const v=currentView();
  v.owner='';
  v.q='';
  if(v===contactsView) Object.assign(v,{view:'All contacts',status:'',page:1});
  if(v===dealsView) Object.assign(v,{view:'All deals',stage:''});
  selected.clear();
}
// Delegate across re-rendered tables, cards and dialogs.
function handle(trigger) {
  const key=trigger.dataset.action, id=trigger.dataset.id, v=currentView();
  if(['filter','contact-menu','profile-menu','profile','alerts'].includes(key)) return showPopup(trigger,key,id);
  if (key.startsWith('add-')) return openEditor(key.slice(4),0,id);
  if (key.startsWith('edit-')) return openEditor(key.slice(5),+id);
  if (key.startsWith('delete-')) return askRemoval(key.slice(7),+id);
  if(key==='bulk-update') return openEditor('bulk');
  if(key==='team') return openModal('Sales team',`<div class="layout-stack">${records.team.map(p=>`<div class="layout-cluster layout-cluster--spread">${person(p)}<a class="ui-link" href="mailto:${esc(p.email)}">${esc(p.email)}</a></div>`).join('')}</div>`);
  const returnTo=popupTrigger;
  closePopup();
  switch (key) {
    case 'export': return exportCSV();
    case 'cancel': modal.close(); return;
    case 'remove': return removeRecord();
    case 'back': location.hash='contacts'; return;
    case 'all-tasks':
      Object.assign(tasksView,{view:'All tasks',q:'',owner:''});
      location.hash='tasks';
      break;
    case 'my-contacts':
      Object.assign(contactsView,{view:'My contacts',q:'',owner:'',status:'',page:1});
      savedScroll=0;
      location.hash='contacts';
      break;
    case 'my-deals':
      Object.assign(dealsView,{view:'My deals',q:'',owner:'',stage:''});
      location.hash='deals';
      break;
    case 'favorite': {
      const c=contact(id);
      c.favorite=!c.favorite;
      persist();
      announce(c.favorite?'Added to favorites':'Removed from favorites');
      break;
    }
    case 'tab':
      if(activeContact) activityView=id;
      else {
        selected.clear();
        v.view=id;
        v.owner='';
        if(v===contactsView) v.page=1;
      }
      break;
    case 'mode': v.mode=id; break;
    case 'reset-filter': v.status=''; v.stage=''; v.owner=''; v.page=1; selected.clear(); break;
    case 'clear-filters': resetView(); break;
    case 'deselect': selected.clear(); updateChecks(); return;
    case 'sort':
      v.dir=v.sort===id?-v.dir:id==='recent'?-1:1;
      v.sort=id;
      v.page=1;
      break;
    case 'page':
      v.page=Number(id);
      window.scrollTo(0,0);
      break;
  }
  render();
  const target=returnTo||trigger;
  if(!pointer) {
    const follow=[...document.querySelectorAll('[data-action]')].find(el=>el.dataset.action===target.dataset.action&&el.dataset.id===target.dataset.id&&!el.disabled);
    follow?.focus({preventScroll:true});
  }
}
document.addEventListener('pointerdown',e=>{
  pointer=true;
  if (popupTrigger&&!popup.contains(e.target)&&!popupTrigger.contains(e.target)) closePopup();
},true);
document.addEventListener('focusin',e=>{
  if (!pointer&&popupTrigger&&!popup.contains(e.target)&&!popupTrigger.contains(e.target)) closePopup();
});
document.addEventListener('keydown',e=>{
  pointer=false;
  if (modal.open) {
    if ((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&e.target.tagName==='TEXTAREA') e.target.form.requestSubmit();
    return;
  }
  if (e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,textarea,select')&&$('#search')) {
    e.preventDefault();
    closePopup();
    $('#search').focus();
  }
  if(popup.matches(':popover-open')&&e.key==='Escape') {
    e.preventDefault();
    const anchor=popupTrigger;
    closePopup();
    anchor?.focus();
  }
});
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-action]');
  if(trigger) return handle(trigger);
  if(e.target.closest('a')) {
    if(e.target.closest('[href^="#"]')&&modal.open) modal.close();
    closePopup();
    return;
  }
  if(e.target===modal) {
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
  }
  const row=e.target.closest('[data-contact]');
  if(row&&!e.target.closest('input,label,button')&&!getSelection().toString()) location.hash=`contact/${row.dataset.contact}`;
});
document.addEventListener('input',e=>{
  const input=e.target;
  if(input.id==='search') {
    currentView().q=input.value;
    if(route==='contacts') contactsView.page=1;
    selected.clear();
    refreshResults();
  }
  if(input.classList.contains('is-error')) showError(input,'');
  if(input.name==='contact'&&$('#linked-contact')) {
    $('#linked-contact').hidden=!input.value;
    $('#linked-contact').href=`#contact/${input.value}`;
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if (el.id==='select-page'||el.dataset.check) {
    const ids=el.id==='select-page'?currentPage(filteredContacts()).map(c=>c.id):[Number(el.dataset.check)];
    ids.forEach(id=>el.checked?selected.add(id):selected.delete(id));
    updateChecks();
    announce(`${selected.size} selected`);
  }
  if (el.dataset.task) {
    const t=getRecord('task',el.dataset.task);
    t.done=el.checked;
    persist();
    render();
    announce(`${t.name} ${t.done?'completed':'reopened'}`);
    if(!pointer) (document.querySelector(`[data-task="${t.id}"]`)||document.querySelector('[data-task]')||document.querySelector('[data-action="add-task"]'))?.focus({preventScroll:true});
  }
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.target;
  if(form.id==='filters') {
    const v=currentView();
    Object.assign(v,Object.fromEntries(new FormData(form)));
    if(v===contactsView) v.page=1;
    if(v.owner&&v.owner!=='0'&&v.view.startsWith('My ')) v.view=v===contactsView?'All contacts':'All deals';
    selected.clear();
    closePopup();
    render();
    if(!pointer) $('[data-action="filter"]').focus();
  }
  if(form.id==='editor') saveEditor(form);
});
popup.addEventListener('toggle',e=>{
  if(e.newState==='closed'&&!popup.matches(':popover-open')) closePopup();
});
modal.addEventListener('close',()=>{
  modal.classList.remove('is-opening');
  if (!modal.open) modal.replaceChildren();
  if(!pointer&&!modal.open&&modalTrigger) {
    let target=modalTrigger;
    if(!target.isConnected) target=[...document.querySelectorAll('[data-action]')].find(el=>el.dataset.action===modalTrigger.dataset.action&&el.dataset.id===modalTrigger.dataset.id&&!el.disabled);
    target?.focus({preventScroll:true});
  }
});
main.addEventListener('dragstart',e=>{
  const tile=e.target.closest('[data-drag]');
  if(!tile) return;
  dragId=Number(tile.dataset.drag);
  e.dataTransfer.effectAllowed='move';
  e.dataTransfer.setData('text/plain',tile.dataset.drag);
});
function stopDrag() {
  dragId=null;
  document.querySelector('.deal-board__stage.is-target')?.classList.remove('is-target');
}
main.addEventListener('dragover',e=>{
  if(!dragId) return;
  const stage=e.target.closest('[data-stage]');
  if(!stage) return;
  e.preventDefault();
  e.dataTransfer.dropEffect='move';
  if(!stage.classList.contains('is-target')) {
    document.querySelector('.deal-board__stage.is-target')?.classList.remove('is-target');
    stage.classList.add('is-target');
  }
});
main.addEventListener('drop',e=>{
  const stage=e.target.closest('[data-stage]');
  if(!dragId||!stage) return;
  e.preventDefault();
  const deal=getRecord('deal',dragId);
  deal.stage=stage.dataset.stage;
  stopDrag();
  const left=$('.deal-board').scrollLeft;
  persist();
  refreshResults();
  $('.deal-board').scrollLeft=left;
  announce(`${deal.name} moved to ${deal.stage}`);
});
document.addEventListener('dragend',stopDrag);
window.addEventListener('resize',closePopup);
window.addEventListener('scroll',()=>{
  if(route==='contacts'&&!activeContact) savedScroll=window.scrollY;
  if(popup.matches(':popover-open')) closePopup();
},{passive:true});
history.scrollRestoration='manual';
window.addEventListener('hashchange',navigate);
navigate();

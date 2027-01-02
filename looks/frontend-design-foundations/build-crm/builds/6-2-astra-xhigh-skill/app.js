"use strict";

const ICONS = {
  people:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16-1v-1a4 4 0 0 0-3-3.87"/><circle cx="10" cy="7" r="4"/><path d="M16 3.3a4 4 0 0 1 0 7.4"/>',
  book:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m3-1c.5-3.2 6.5-3.2 7 0"/><circle cx="13.5" cy="9" r="2"/>',
  pipeline:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 5v14m6-14v14"/>',
  person:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
  star:'<path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z"/>',
  grid:'<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.4"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.4"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.4"/>',
  building:'<rect x="4" y="3" width="12" height="18" rx="1.5"/><path d="M16 9h4v12H3m5-14h1m3 0h1m-5 4h1m3 0h1m-5 4h1m3 0h1m-4 6v-3"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',plus:'<path d="M12 5v14M5 12h14"/>',
  filter:'<path d="M3 7h7m4 0h7M3 17h11m4 0h3"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
  sort:'<path d="M7 4v16m-3-3 3 3 3-3m3-11h8m-8 5h6m-6 5h4"/>',order:'<path d="m8 9 4-4 4 4m-8 6 4 4 4-4"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
  chevron:'<path d="m7 10 5 5 5-5"/>',right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  edit:'<path d="m4 16 11-11 4 4L8 20l-5 1zM13 7l4 4"/>',note:'<path d="M4 3h16v12l-6 6H4zM14 21v-6h6M8 7h8m-8 4h6"/>',
  phone:'<path d="M6 3 3.5 5c-1 4 1.8 8 5 11s6.5 5.4 10.2 4.5l2.1-2.4-4.2-3.4-2.3 1.5a12 12 0 0 1-7.2-7.1l1.8-2.3z"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  cash:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M5 12h1m12 0h1"/>'
};
const MARKS = {
  layers:'<path d="m12 2 11 5.5L12 13 1 7.5zm-9 9.2 9 4.4 9-4.4 2 1-11 5.6-11-5.6zm0 5 9 4.4 9-4.4 2 1L12 23 1 17.2z"/>',
  orbit:'<circle cx="12" cy="12" r="5.7"/><ellipse cx="12" cy="12" rx="11" ry="5.9" transform="rotate(-38 12 12)" fill="none" stroke="currentColor" stroke-width="2.7"/>',
  sphere:'<circle cx="12" cy="12" r="9.4" fill="none" stroke="currentColor" stroke-width="2.2"/><g fill="none" stroke="currentColor" stroke-width="1.7" transform="rotate(-38 12 12)"><ellipse cx="12" cy="12" rx="5" ry="9"/><path d="M3 10q9 5 18 0M4 15q8 4 16 0"/></g>',
  leaves:'<path d="M2 6c7 0 11 5 10 13C4 19 1 13 2 6Zm9 7C11 4 16 2 22 2c1 8-3 13-10 14zm4 5c3-2 5-2 8-2-1 4-4 6-9 5z"/>',
  catalog:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 4L7 9l5 3 5-3zm-6 6v3l4.5 2.7v-3zm12 0-4.5 2.7v3L18 15z" fill-rule="evenodd"/>',
  quotient:'<circle cx="10" cy="11" r="7.8" stroke="currentColor" stroke-width="4" fill="none"/><path d="m11 12 4-2 7 10-4.5 2z"/>',
  capsule:'<g transform="rotate(40 12 12)"><rect x="6" y="1" width="12" height="22" rx="6"/><path d="M6 12h12" stroke="#fff" stroke-width="2"/></g>',
  beams:'<g stroke="currentColor" stroke-width="3.5"><path d="M12 1v22M1 12h22M4 4l16 16M4 20 20 4"/></g>',
  outline:'<path d="M3 4h18v16H3zm4 4v8h10V8z" fill-rule="evenodd"/>',peaks:'<path d="m1 21 8-17 8 17zm12-6 4-9 7 15h-8z"/>',
  fable:'<path d="M3 4q6-2 9 2 5-4 10-2v14q-6 0-10 3-4-4-9-3z"/>',forma:'<path d="M2 2h10v10H2zm11 0h9a9 9 0 0 1-9 10zM2 13h10v10A10 10 0 0 1 2 13z"/>'
};
const KEY = "folio-workspace-v1";
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const ico = key => '<svg class="ui-icon" aria-hidden="true" viewBox="0 0 24 24">'+ICONS[key]+'</svg>';
const money = value => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(value);
const dateLabel = iso => iso ? new Date(iso+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "—";
const findContact = id => db.contacts.find(p => p.id === id);
const owner = id => TEAM.find(member => member.id === id) || TEAM[0];
const unique = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)+Math.random().toString(36).slice(2);
const toOptions = (items, selected) => items.map(item => {
  const [value,label] = Array.isArray(item) ? item : [item,item];
  return '<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(label)+'</option>';
}).join("");
let db;
try { const saved = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(saved?.contacts) && Array.isArray(saved?.deals)) db = saved; } catch {}
db ||= makeWorkspace();
let canPersist = true;
function persist() {
  try { localStorage.setItem(KEY,JSON.stringify(db)); }
  catch { canPersist = false; }
}
const ui = { search:"", status:"All statuses", sort:"Last contacted", layout:"List", page:1, dealSearch:"", dealOwner:"All owners" };
const PAGE_SIZE = 8;
const dialog = $("#editor");
let activeRoute, toastTimer, pointerInput = false, restoreFocus = null;
document.addEventListener("pointerdown",()=>{pointerInput = true;});
document.addEventListener("keydown",()=>{pointerInput = false;},true);
function feedback(message) {
  clearTimeout(toastTimer);
  $("#toast").textContent = message + (canPersist ? "" : " · Changes are available for this session.");
  toastTimer = setTimeout(()=>{$("#toast").textContent="";},3500);
}
function avatar(person, size="") {
  const cls = "ui-avatar"+(size?" ui-avatar--"+size:"");
  if (person.photo != null) return '<img alt="" class="'+cls+'" width="38" height="38" src="assets/portrait-'+String(person.photo).padStart(2,"0")+'.webp">';
  return '<span class="'+cls+'" aria-hidden="true">'+esc(person.name.split(/\s+/).slice(0,2).map(s=>s[0]).join(""))+'</span>';
}
function companyMark(name) {
  const company = COMPANIES.find(c=>c[0].toLowerCase()===name.toLowerCase());
  const [,mark,color] = company || ["","outline","#737989"];
  return '<span class="company-name"><svg class="company-name__mark" aria-hidden="true" viewBox="0 0 24 24" style="color:'+color+'">'+MARKS[mark]+'</svg><span class="company-name__label">'+esc(name)+'</span></span>';
}
function chip(value, stage=false) {
  return '<span class="contact-status '+(stage?"deal-stage--":"contact-status--")+value.toLowerCase()+'">'+esc(value)+'</span>';
}
function button(label,icon,action,primary=false,attrs="") {
  return '<button type="button" class="ui-button'+(primary?' ui-button--primary':'')+'" data-action="'+action+'" '+attrs+'>'+(icon?ico(icon):'')+esc(label)+'</button>';
}
function star(p) {
  return '<button type="button" class="ui-icon-button ui-icon-button--'+(p.starred?"starred":"bare")+'" data-action="star" data-id="'+esc(p.id)+'" aria-pressed="'+p.starred+'" aria-label="'+(p.starred?'Unstar ':'Star ')+esc(p.name)+'" title="'+(p.starred?'Unstar':'Star contact')+'">'+ico("star")+'</button>';
}
function getRoute() {
  const [part,sub] = location.hash.slice(1).split("/");
  if(part==="pipeline") return {page:"pipeline",title:"Deals pipeline"};
  if(part==="contact" && findContact(sub)) return {page:"profile",id:sub,title:findContact(sub).name};
  const view = ["mine","starred"].includes(sub) ? sub : "all";
  return {page:"contacts",view,title:({all:"Contacts",mine:"My contacts",starred:"Starred contacts"})[view]};
}
function navLink(hash,label,icon,selected,count) {
  return '<a class="workspace-nav__link'+(selected?' is-current':'')+'" href="#'+hash+'"'+(selected?' aria-current="page"':'')+'>'+ico(icon)+esc(label)+(count!=null?'<span class="workspace-nav__count">'+count+'</span>':'')+'</a>';
}
function shell() {
  const r = activeRoute;
  const contactsView = r.page==="contacts";
  const recent = (db.recent || []).map(findContact).filter(Boolean).slice(0,3);
  $("#workspace-nav").innerHTML = '<a class="workspace-nav__brand" href="#contacts" aria-label="Folio CRM, contacts"><img class="workspace-nav__logo" src="assets/folio.svg" alt=""><span class="workspace-nav__wordmark">Folio</span><span class="workspace-nav__edition">CRM</span></a>'+
    '<nav class="workspace-nav__body" aria-label="Main navigation"><div class="workspace-nav__group"><p class="workspace-nav__caption">Workspace</p>'+
    navLink("contacts","Contacts","book",(contactsView && r.view==="all") || r.page==="profile",db.contacts.length)+navLink("pipeline","Deals pipeline","pipeline",r.page==="pipeline")+
    '</div><div class="workspace-nav__group"><p class="workspace-nav__caption">Quick views</p>'+navLink("contacts/mine","My contacts","person",contactsView && r.view==="mine")+
    navLink("contacts/starred","Starred contacts","star",contactsView && r.view==="starred")+
    '</div><div class="workspace-nav__group"><p class="workspace-nav__caption">Recently viewed</p>'+recent.map(p=>'<a class="workspace-nav__recent" href="#contact/'+esc(p.id)+'">'+avatar(p,"tiny")+esc(p.name)+'</a>').join("")+
    '</div></nav><div class="workspace-nav__footer"><button class="workspace-nav__account" data-action="team" aria-label="Jamie Parker, view sales team">'+avatar(TEAM[0])+
    '<span><span class="workspace-nav__account-name">Jamie Parker</span><br><span class="workspace-nav__account-role">Account executive</span></span><span class="workspace-nav__account-icon">'+ico("chevron")+'</span></button></div>';
  $("#workspace-bar").innerHTML = '<div class="workspace-bar__path"><button class="workspace-bar__toggle" data-action="nav" aria-label="Open navigation" aria-controls="workspace-nav" aria-expanded="false">'+ico("menu")+'</button><span class="workspace-bar__home-icon">'+ico("grid")+'</span><span>Workspace</span><span class="workspace-bar__slash">/</span>'+
    (r.page==="profile"?'<a href="#contacts">Contacts</a><span class="workspace-bar__slash">/</span>':'')+'<span class="workspace-bar__section">'+esc(r.title)+'</span></div>'+
    '<button class="workspace-bar__team" data-action="team" aria-label="View sales team"><span class="workspace-bar__faces">'+TEAM.map(m=>avatar(m,"small")).join("")+'</span><span class="workspace-bar__team-label">Sales team</span>'+ico("chevron")+'</button>';
}
function fact(icon,label) {return '<span class="crm-banner__fact">'+ico(icon)+esc(label)+'</span>';}
function banner(isPipeline) {
  const open = db.deals.filter(d=>d.stage!=="Won");
  const companyCount = new Set(db.contacts.map(c=>c.company.trim().toLowerCase())).size;
  const value = open.reduce((a,d)=>a+d.value,0);
  let art = '<div class="crm-banner__dots" aria-hidden="true"></div><img src="assets/address-cards.webp" class="crm-banner__art" alt="">';
  if(isPipeline) {
    const bars=STAGES.slice(0,-1).map(s=>'<span class="deal-stage--'+s.toLowerCase()+'" style="width:'+(value?open.filter(d=>d.stage===s).reduce((a,d)=>a+d.value,0)/value*100:0)+'%"></span>').join("");
    art='<div class="pipeline-summary"><span class="pipeline-summary__label">Open pipeline value</span><strong class="pipeline-summary__value">'+money(value)+'</strong><div aria-hidden="true" class="pipeline-summary__bar">'+bars+'</div></div>';
  }
  return '<section class="crm-banner'+(isPipeline?' crm-banner--pipeline':'')+'"><div class="crm-banner__copy"><h1 class="crm-banner__title">'+(isPipeline?'Deals pipeline':'Contacts')+'</h1>'+
    '<p class="crm-banner__description">'+(isPipeline?'Track opportunities from first contact to close.':'Your team’s people and relationships, in one place.')+'</p><div class="crm-banner__facts">'+
    (isPipeline?fact("pipeline",open.length+" open deals")+fact("check",db.deals.length-open.length+" won"):fact("people",db.contacts.length+" contacts")+fact("building",companyCount+" companies"))+'</div></div>'+art+'</section>';
}
function popover(id,label,icon,choices,current,action,chosen=false) {
  return '<div class="ui-popover"><button type="button" class="ui-button'+(chosen?' ui-button--chosen':'')+'" id="'+id+'-trigger" data-action="popover" data-panel="'+id+'" aria-controls="'+id+'" aria-expanded="false">'+ico(icon)+esc(label)+'</button><div class="ui-popover__panel ui-surface ui-surface--elevated" role="group" aria-label="'+esc(label)+'" id="'+id+'" hidden>'+
    choices.map(value=>'<button class="ui-popover__option'+(current===value?' is-current':'')+'" data-action="'+action+'" data-value="'+esc(value)+'" aria-pressed="'+(current===value)+'">'+esc(value)+(current===value?ico("check"):"")+'</button>').join("")+'</div></div>';
}
function searchField(deals=false) {
  const label = deals?"Search deals":"Search contacts";
  return '<label class="ui-search">'+ico("search")+'<input class="ui-search__input" type="search" id="directory-search" aria-label="'+label+'" placeholder="'+label+'..." value="'+esc(deals?ui.dealSearch:ui.search)+'"><kbd class="ui-search__key" aria-hidden="true">/</kbd></label>';
}
function viewContacts() {
  return db.contacts.filter(c => activeRoute.view==="mine" ? c.owner===TEAM[0].id : activeRoute.view==="starred" ? c.starred : true);
}
function contactsPage() {
  const title = activeRoute.view==="all"?"All contacts":activeRoute.title;
  $("#main-content").innerHTML = banner(false)+'<section class="directory" aria-label="Contact directory"><div class="directory__heading"><div class="directory__label"><h2 class="directory__title">'+title+'</h2><span class="ui-count">'+viewContacts().length+'</span></div>'+button("Add contact","plus","add-contact",true)+'</div>'+
    '<div class="directory__toolbar">'+searchField()+'<div class="directory__tools">'+popover("status-menu",ui.status==="All statuses"?"Filter":ui.status,"filter",["All statuses",...STATUSES],ui.status,"status",ui.status!=="All statuses")+
    popover("sort-menu","Sort","sort",["Last contacted","Name A–Z","Name Z–A","Recently added"],ui.sort,"sort",ui.sort!=="Last contacted")+
    '<div class="ui-view-switch" role="group" aria-label="Directory layout">'+["List","Grid"].map(v=>'<button class="ui-view-switch__button'+(ui.layout===v?' is-current':'')+'" title="'+v+' view" aria-label="'+v+' view" aria-pressed="'+(ui.layout===v)+'" data-action="layout" data-value="'+v+'">'+ico(v==="List"?"list":"grid")+'</button>').join("")+'</div></div></div><div id="directory-results"></div></section>';
  directoryResults();
}
function matchingContacts() {
  const query = ui.search.trim().toLowerCase();
  return viewContacts().filter(p=>(ui.status==="All statuses" || p.status===ui.status) && [p.name,p.role,p.company,p.email].some(s=>s.toLowerCase().includes(query))).sort((a,b)=>{
    if(ui.sort==="Name A–Z") return a.name.localeCompare(b.name);
    if(ui.sort==="Name Z–A") return b.name.localeCompare(a.name);
    const key = ui.sort==="Recently added"?"created":"lastContact";
    return (b[key]||"").localeCompare(a[key]||"");
  });
}
function personLink(p) {
  return '<a class="directory-table__person" href="#contact/'+p.id+'">'+avatar(p)+'<span class="directory-table__identity"><span class="directory-table__name">'+esc(p.name)+'</span><span class="directory-table__role">'+esc(p.role||"Contact")+'</span></span></a>';
}
function resultDate(p) {
  if(!p.lastContact) return "—";
  return dateLabel(p.lastContact);
}
function directoryResults() {
  const rows = matchingContacts(), total = rows.length, pages = Math.ceil(total/PAGE_SIZE);
  ui.page=Math.max(1,Math.min(ui.page,pages));
  const offset=(ui.page-1)*PAGE_SIZE, slice=rows.slice(offset,offset+PAGE_SIZE);
  if(!total) {
    const filtering = ui.search || ui.status!=="All statuses";
    $("#directory-results").innerHTML='<div class="directory-table"><div class="ui-empty"><p class="ui-empty__title">'+(filtering?'No matching contacts':activeRoute.view==="starred"?'Your starred contacts appear here':'This view has no contacts yet')+'</p><p>'+(filtering?'Try another name, company, or status.':activeRoute.view==="starred"?'Select the star beside a contact to save it here.':'Add a contact to start this directory.')+'</p>'+(filtering?button("Clear filters","","reset"):activeRoute.view==="starred"?'<a class="ui-button" href="#contacts">View all contacts</a>':button("Add contact","plus","add-contact"))+'</div></div>';
    return;
  }
  const tableRows=slice.map(p=>'<tr class="directory-table__row" data-person="'+p.id+'"><td>'+personLink(p)+'</td><td class="directory-table__optional">'+companyMark(p.company)+'</td><td>'+chip(p.status)+'</td><td class="directory-table__optional"><time class="directory-table__date" datetime="'+p.lastContact+'">'+resultDate(p)+'</time></td><td><div class="directory-table__star">'+star(p)+'</div></td></tr>').join("");
  const table='<div class="directory-table__scroll"><table class="directory-table__table" aria-label="Contacts"><colgroup><col class="directory-table__name-col"><col class="directory-table__company-col"><col class="directory-table__status-col"><col class="directory-table__date-col"><col class="directory-table__action-col"></colgroup><thead><tr><th scope="col" aria-sort="'+(ui.sort==="Name A–Z"?"ascending":ui.sort==="Name Z–A"?"descending":"none")+'"><button class="directory-table__heading-btn" data-action="name-sort">Contact name'+ico("order")+'</button></th><th scope="col" class="directory-table__optional">Company</th><th scope="col">Status</th><th scope="col" class="directory-table__optional">Last contacted</th><th scope="col" aria-label="Starred"></th></tr></thead><tbody>'+tableRows+'</tbody></table></div>';
  const grid='<div class="directory-grid">'+slice.map(p=>'<article class="contact-tile" data-person="'+p.id+'"><div class="contact-tile__top">'+avatar(p)+star(p)+'</div><a class="directory-table__identity" href="#contact/'+p.id+'"><span class="directory-table__name">'+esc(p.name)+'</span><span class="directory-table__role">'+esc(p.role)+'</span></a><div class="contact-tile__bottom">'+companyMark(p.company)+chip(p.status)+'</div></article>').join("")+'</div>';
  const pageBtn=(label,number,disabled,current,content)=>'<button class="directory-footer__page'+(current?' is-current':'')+'" data-action="page" data-page="'+number+'" aria-label="'+label+'"'+(disabled?' disabled':'')+(current?' aria-current="page"':'')+'>'+content+'</button>';
  const buttons=Array.from({length:pages},(_,i)=>i+1).filter(n=>n===1||n===pages||Math.abs(n-ui.page)<=1).map(n=>pageBtn("Page "+n,n,false,n===ui.page,n)).join("");
  const footer='<div class="directory-footer"><span>Showing '+(offset+1)+'–'+Math.min(offset+PAGE_SIZE,total)+' of '+total+' contacts</span><nav class="directory-footer__pages" aria-label="Contact pages">'+pageBtn("Previous page",ui.page-1,ui.page===1,false,ico("left"))+buttons+pageBtn("Next page",ui.page+1,ui.page===pages,false,ico("right"))+'</nav></div>';
  $("#directory-results").innerHTML='<div class="directory-table">'+(ui.layout==="List"?table:grid)+footer+'</div>';
}
function pipelinePage() {
  $("#main-content").innerHTML=banner(true)+'<section class="directory"><div class="directory__heading"><div class="directory__label"><h2 class="directory__title">Deal board</h2><span class="ui-count">'+db.deals.length+'</span></div>'+button("Add deal","plus","add-deal",true)+'</div><div class="directory__toolbar">'+searchField(true)+'<div class="directory__tools">'+popover("owner-menu",ui.dealOwner,"person",["All owners",...TEAM.map(t=>t.name)],ui.dealOwner,"deal-owner",ui.dealOwner!=="All owners")+'</div></div><div id="board-results"></div></section>';
  boardResults();
}
function boardResults() {
  const query=ui.dealSearch.trim().toLowerCase();
  const deals=db.deals.filter(d=>{
    const p=findContact(d.contact);
    return p && (ui.dealOwner==="All owners" || owner(p.owner).name===ui.dealOwner) && [d.name,p.name,p.company].some(s=>s.toLowerCase().includes(query));
  });
  if(!deals.length && (query || ui.dealOwner!=="All owners")) {
    $("#board-results").innerHTML='<div class="directory-table"><div class="ui-empty"><p class="ui-empty__title">No matching deals</p><p>Try another deal, company, or owner.</p>'+button("Clear filters","","reset-deals")+'</div></div>';
    return;
  }
  $("#board-results").innerHTML='<div class="deal-board">'+STAGES.map(stage=>{
    const group=deals.filter(d=>d.stage===stage);
    return '<section class="deal-column" aria-label="'+stage+' deals" data-stage="'+stage+'"><div class="deal-column__header">'+chip(stage,true)+'<span class="ui-count">'+group.length+'</span></div><span class="deal-column__amount">'+money(group.reduce((a,d)=>a+d.value,0))+' total</span>'+
      group.map(d=>{
        const p=findContact(d.contact);
        return '<button draggable="true" class="deal-card" data-action="edit-deal" data-id="'+d.id+'" aria-label="Edit '+esc(d.name)+'">'+companyMark(p.company)+'<div class="deal-card__title">'+esc(d.name)+'</div><div class="deal-card__value">'+money(d.value)+'</div><div class="deal-card__footer"><span class="deal-card__date">'+ico("calendar")+dateLabel(d.close)+'</span><span title="'+esc(p.name)+'">'+avatar(p,"tiny")+'</span></div></button>';
      }).join("")+'<button class="deal-column__new" data-action="add-deal" data-stage="'+stage+'">'+ico("plus")+'Add deal</button></section>';
  }).join("")+'</div>';
}
const activityTypes = {Call:["Call logged","phone"],Email:["Email logged","mail"],Meeting:["Meeting logged","calendar"],Note:["Note added","note"],Created:["Contact created","person"]};
function profilePage() {
  const p=findContact(activeRoute.id), deals=db.deals.filter(d=>d.contact===p.id), member=owner(p.owner);
  const fields=[
    ["Company",companyMark(p.company)],["Email",p.email?'<a class="profile-details__link" href="mailto:'+esc(p.email)+'">'+esc(p.email)+'</a>':"—"],
    ["Phone",p.phone?'<a href="tel:'+esc(p.phone.replace(/[^0-9+]/g,""))+'">'+esc(p.phone)+'</a>':"—"],
    ["Location",esc(p.location)||"—"],["Contact owner",avatar(member,"tiny")+esc(member.name)],["Last contacted",resultDate(p)],["Added",dateLabel(p.created)]
  ];
  $("#main-content").innerHTML='<a class="profile-back" href="#contacts">'+ico("back")+'Back to contacts</a><header class="profile-head">'+avatar(p,"large")+'<div class="profile-head__identity"><h1 class="profile-head__title">'+esc(p.name)+'</h1><p class="profile-head__byline">'+(p.role?esc(p.role)+' at ':'')+esc(p.company)+'</p>'+chip(p.status)+'</div><div class="profile-head__actions">'+star(p)+button("Edit contact","edit","edit-contact",true)+'</div></header>'+
    '<div class="profile-body"><section class="profile-details"><h2 class="profile-section__title">Contact details</h2><dl class="profile-details__fields">'+fields.map(([label,value])=>'<dt>'+label+'</dt><dd>'+value+'</dd>').join("")+'</dl></section><div>'+
    '<section class="profile-section"><div class="profile-section__heading"><div class="directory__label"><h2 class="profile-section__title">Related deals</h2><span class="ui-count">'+deals.length+'</span></div>'+button("Add deal","plus","add-deal")+'</div>'+
    (deals.length?deals.map(d=>'<button class="profile-deal" data-action="edit-deal" data-id="'+d.id+'"><span><span class="profile-deal__name">'+esc(d.name)+'</span><span class="profile-deal__value">'+money(d.value)+' · '+dateLabel(d.close)+'</span></span>'+chip(d.stage,true)+'</button>').join(""):'<p class="profile-section__empty">No deals linked to this contact yet.</p>')+'</section>'+
    '<section class="profile-section"><div class="profile-section__heading"><h2 class="profile-section__title">Activity</h2>'+button("Log activity","plus","add-activity")+'</div><ol class="contact-activity">'+p.activity.map(a=>{
      const [label,icon]=activityTypes[a.type]||activityTypes.Note;
      return '<li class="contact-activity__entry"><span class="contact-activity__icon">'+ico(icon)+'</span><div><p class="contact-activity__title">'+label+'</p><p class="contact-activity__text">'+esc(a.text)+'</p><span class="contact-activity__meta">'+esc(a.author)+' · '+dateLabel(a.date)+'</span></div></li>';
    }).join("")+'</ol></section></div></div>';
}
function render() {
  activeRoute=getRoute();
  shell();
  if(activeRoute.page==="contacts") contactsPage();
  else if(activeRoute.page==="pipeline") pipelinePage();
  else profilePage();
  document.title=activeRoute.title+" · Folio CRM";
}
function onRouteChange() {
  if(location.hash==="#main-content"){ $("#main-content").focus(); return; }
  if(dialog.open) dialog.close();
  closeNav();
  const next=getRoute();
  if(next.page==="profile"){
    db.recent=[next.id,...(db.recent||[]).filter(id=>id!==next.id)].slice(0,3);
    persist();
  }
  if(next.page==="contacts" && (activeRoute?.view!==next.view && activeRoute?.page!=="profile")){
    ui.page=1; ui.search=""; ui.status="All statuses";
  }
  render();
  window.scrollTo(0,0);
  $("#main-content").focus({preventScroll:true});
}
function field(label,name,value="",options={}) {
  const full=options.wide?' ui-field--wide':'',required=options.required?' required':'';
  const id="field-"+name, attrs=' class="ui-field__input" id="'+id+'" name="'+name+'"'+required;
  let control;
  if(options.choices) control='<select'+attrs+'>'+toOptions(options.choices,value)+'</select>';
  else if(options.area) control='<textarea'+attrs+' maxlength="3000" rows="4">'+esc(value)+'</textarea>';
  else control='<input'+attrs+' type="'+(options.type||'text')+'" value="'+esc(value)+'"'+(options.type==="number"?' min="0" max="999999999" step="1"':' maxlength="250"')+(options.list?' list="company-list"':'')+'>';
  return '<div class="ui-field'+full+'"><label for="'+id+'">'+label+'</label>'+control+'</div>';
}
function openDialog(title,body,form="",save="",id="") {
  restoreFocus=document.activeElement;
  dialog.innerHTML='<header class="ui-dialog__head"><h2 id="dialog-title">'+esc(title)+'</h2><button type="button" class="ui-icon-button ui-icon-button--bare" aria-label="Close dialog" data-action="close">'+ico("close")+'</button></header>'+
    (form?'<form data-form="'+form+'" data-id="'+esc(id)+'"><div class="ui-dialog__body"><div class="contact-form">'+body+'</div></div><footer class="ui-dialog__footer">'+button("Cancel","","close")+'<button class="ui-button ui-button--primary" type="submit">'+esc(save)+'</button></footer></form>':'<div class="ui-dialog__body">'+body+'</div>');
  dialog.classList.toggle("is-pointer",pointerInput);
  dialog.showModal();
  (dialog.querySelector(".ui-field__input")||dialog.querySelector("button")).focus({preventScroll:true});
}
function contactForm(p) {
  const c=p||{name:"",role:"",company:"",status:"Lead",email:"",phone:"",location:"",owner:"jamie"};
  const companies=[...new Set(db.contacts.map(item=>item.company))].sort();
  const fields=field("Full name","name",c.name,{required:true,wide:true})+field("Job title","role",c.role)+
    field("Company","company",c.company,{required:true,list:true})+field("Email","email",c.email,{type:"email",wide:true})+
    field("Phone","phone",c.phone,{type:"tel"})+field("Location","location",c.location)+field("Status","status",c.status,{choices:STATUSES})+
    field("Contact owner","owner",c.owner,{choices:TEAM.map(m=>[m.id,m.name])})+'<datalist id="company-list">'+toOptions(companies,"")+'</datalist>';
  openDialog(p?"Edit contact":"Add contact",fields,"contact",p?"Save changes":"Add contact",p?.id);
}
function dealForm(d,stage="Discovery") {
  const existing=d||{name:"",contact:activeRoute.id||db.contacts[0].id,value:"",stage,close:dateOffset(30)};
  const fields=field("Deal name","name",existing.name,{required:true,wide:true})+field("Contact","contact",existing.contact,{choices:db.contacts.map(c=>[c.id,c.name+" · "+c.company]),wide:true})+
    field("Deal value (USD)","value",existing.value,{type:"number",required:true})+field("Stage","stage",existing.stage,{choices:STAGES})+field("Close date","close",existing.close,{type:"date",required:true,wide:true})+
    (d?'<a class="profile-details__link" href="#contact/'+d.contact+'" data-action="view-contact">View contact</a>':"");
  openDialog(d?"Edit deal":"Add deal",fields,"deal",d?"Save changes":"Add deal",d?.id);
}
function activityForm() {
  const fields=field("Activity type","type","Note",{choices:["Note","Call","Meeting","Email"]})+field("Date","date",dateOffset(0),{type:"date",required:true})+
    field("Details","text","",{area:true,wide:true,required:true});
  openDialog("Log activity",fields,"activity","Save activity",activeRoute.id);
  $("#field-date").max=dateOffset(0);
}
function teamDialog() {
  openDialog("Sales team",'<ul class="team-list">'+TEAM.map(m=>'<li class="team-list__member">'+avatar(m)+'<span><span class="team-list__name">'+m.name+(m.id==="jamie"?' (you)':'')+'</span><br><span class="team-list__role">'+m.role+'</span></span></li>').join("")+'</ul>');
}
function closeNav() {
  const nav=$("#workspace-nav");
  if(!nav.classList.contains("is-open")) return;
  nav.classList.remove("is-open");
  $("#nav-scrim").hidden=true;
  $(".workspace-shell__page").inert=false;
  const toggle=$(".workspace-bar__toggle");
  toggle?.setAttribute("aria-expanded","false");
  toggle?.focus();
}
function closePopovers(except) {
  document.querySelectorAll(".ui-popover__panel:not([hidden])").forEach(panel=>{
    if(panel===except) return;
    panel.hidden=true;
    document.getElementById(panel.id+"-trigger")?.setAttribute("aria-expanded","false");
  });
}
function backToButton(action,value) {
  const selector='[data-action="'+action+'"]'+(value?'[data-value="'+CSS.escape(value)+'"]':'');
  $(selector)?.focus({preventScroll:true});
}
document.addEventListener("click", event=>{
  const target=event.target.closest("[data-action]");
  if(!event.target.closest(".ui-popover")) closePopovers();
  if(!target) {
    const row=event.target.closest("[data-person]");
    if(row && !event.target.closest("a,button") && !window.getSelection()?.toString()) location.hash="contact/"+row.dataset.person;
    if(event.target.id==="nav-scrim") closeNav();
    if(event.target===dialog){
      const rect=dialog.getBoundingClientRect();
      if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) dialog.close();
    }
    if(event.target.closest(".workspace-nav__link,.workspace-nav__brand,.workspace-nav__recent")) closeNav();
    return;
  }
  const {action,id,value}=target.dataset;
  switch(action) {
    case "popover": {
      const panel=document.getElementById(target.dataset.panel);
      closePopovers(panel); panel.hidden=!panel.hidden; target.setAttribute("aria-expanded",String(!panel.hidden));
      if(!panel.hidden && !pointerInput) panel.querySelector(".is-current")?.focus();
      break;
    }
    case "nav": {
      $("#workspace-nav").classList.add("is-open");
      $("#nav-scrim").hidden=false;
      target.setAttribute("aria-expanded","true");
      $(".workspace-shell__page").inert=true;
      $(".workspace-nav__brand").focus();
      break;
    }
    case "star": {
      const p=findContact(id); p.starred=!p.starred; persist(); render();
      document.querySelector('[data-action="star"][data-id="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
      feedback(p.starred?p.name+" starred":p.name+" removed from starred contacts"); break;
    }
    case "status": ui.status=value; ui.page=1; contactsPage(); $("#status-menu-trigger").focus(); break;
    case "sort": ui.sort=value; ui.page=1; contactsPage(); $("#sort-menu-trigger").focus(); break;
    case "name-sort": ui.sort=ui.sort==="Name A–Z"?"Name Z–A":"Name A–Z"; ui.page=1; contactsPage(); backToButton("name-sort"); break;
    case "layout": ui.layout=value; contactsPage(); backToButton("layout",value); break;
    case "page": ui.page=Number(target.dataset.page); directoryResults(); $(".directory-footer__page.is-current")?.focus({preventScroll:true}); break;
    case "reset": ui.status="All statuses"; ui.search=""; ui.page=1; contactsPage(); $("#directory-search").focus(); break;
    case "deal-owner": ui.dealOwner=value; pipelinePage(); $("#owner-menu-trigger").focus(); break;
    case "reset-deals": ui.dealSearch=""; ui.dealOwner="All owners"; pipelinePage(); $("#directory-search").focus(); break;
    case "team": teamDialog(); break;
    case "add-contact": contactForm(); break;
    case "edit-contact": contactForm(findContact(activeRoute.id)); break;
    case "add-deal": dealForm(null,target.dataset.stage||"Discovery"); break;
    case "edit-deal": dealForm(db.deals.find(d=>d.id===id)); break;
    case "add-activity": activityForm(); break;
    case "view-contact": dialog.close(); break;
    case "close": dialog.close(); break;
  }
});
document.addEventListener("input",e=>{
  if(e.target.id==="directory-search") {
    if(activeRoute.page==="contacts"){ui.search=e.target.value;ui.page=1;directoryResults();}
    else {ui.dealSearch=e.target.value;boardResults();}
  }
  if(e.target.matches(".ui-field__input")) e.target.setCustomValidity("");
});
dialog.addEventListener("submit",e=>{
  e.preventDefault();
  const form=e.target;
  const values=Object.fromEntries(new FormData(form));
  for(const [key,val] of Object.entries(values)) {
    values[key]=val.trim();
    if(form.elements[key].required&&!values[key]){
      form.elements[key].setCustomValidity("Enter a value for this field.");
      form.elements[key].reportValidity(); return;
    }
  }
  const {id,form:kind}=form.dataset;
  let message,goTo;
  if(kind==="contact"){
    if(id) Object.assign(findContact(id),values);
    else {
      const p={...values,id:unique(),photo:null,starred:false,created:dateOffset(0),lastContact:"",activity:[{type:"Created",text:"Added to the contact directory.",date:dateOffset(0),author:TEAM[0].name}]};
      db.contacts.unshift(p); goTo="contact/"+p.id;
    }
    message=id?"Contact updated":"Contact added";
  } else if(kind==="deal"){
    values.value=Number(values.value);
    if(id) Object.assign(db.deals.find(d=>d.id===id),values);
    else db.deals.unshift({...values,id:unique()});
    message=id?"Deal updated":"Deal added";
  } else if(kind==="activity"){
    const p=findContact(id);
    p.activity.unshift({...values,author:TEAM[0].name});
    p.activity.sort((a,b)=>b.date.localeCompare(a.date));
    if(values.type!=="Note" && values.date>p.lastContact) p.lastContact=values.date;
    message="Activity saved";
  }
  persist(); dialog.close();
  if(goTo) location.hash=goTo;
  else {render(); $("#main-content").focus({preventScroll:true});}
  feedback(message);
});
dialog.addEventListener("close",()=>{
  if(restoreFocus?.isConnected) restoreFocus.focus({preventScroll:true});
  restoreFocus=null;
});
let movingDeal=null;
document.addEventListener("dragstart",e=>{
  const card=e.target.closest(".deal-card");
  if(!card) return;
  movingDeal=card.dataset.id;
  e.dataTransfer.setData("text/plain",movingDeal);
  e.dataTransfer.effectAllowed="move";
});
document.addEventListener("dragover",e=>{
  const col=e.target.closest(".deal-column");
  if(!col||!movingDeal) return;
  e.preventDefault(); e.dataTransfer.dropEffect="move";
  document.querySelectorAll(".deal-column").forEach(c=>c.classList.toggle("is-target",c===col));
});
document.addEventListener("drop",e=>{
  const col=e.target.closest(".deal-column");
  if(!col||!movingDeal) return;
  e.preventDefault();
  const d=db.deals.find(deal=>deal.id===movingDeal);
  d.stage=col.dataset.stage; movingDeal=null; persist(); pipelinePage(); feedback("Deal moved to "+d.stage);
});
document.addEventListener("dragend",()=>{ movingDeal=null; document.querySelectorAll(".deal-column.is-target").forEach(c=>c.classList.remove("is-target")); });
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){
    const panel=$(".ui-popover__panel:not([hidden])");
    if(panel){closePopovers(); document.getElementById(panel.id+"-trigger").focus();}
    if(!dialog.open) closeNav();
  }
  if(e.key==="/"&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!dialog.open&&!e.target.matches("input,textarea,select")&&!$("#workspace-nav").classList.contains("is-open")&&$("#directory-search")) {
    e.preventDefault();$("#directory-search").focus();
  }
  const panel=e.target.closest(".ui-popover__panel");
  if(panel&&["ArrowDown","ArrowUp"].includes(e.key)){
    e.preventDefault();
    const options=Array.from(panel.querySelectorAll("button"));
    options[(options.indexOf(document.activeElement)+(e.key==="ArrowDown"?1:-1)+options.length)%options.length].focus();
  }
});
document.addEventListener("focusin",e=>{if(!e.target.closest(".ui-popover"))closePopovers();});
window.matchMedia("(max-width:760px)").addEventListener("change",e=>{if(!e.matches) closeNav();});
window.addEventListener("hashchange",onRouteChange);
document.querySelector(".ui-skip").addEventListener("click",e=>{e.preventDefault();$("#main-content").focus();});
render();

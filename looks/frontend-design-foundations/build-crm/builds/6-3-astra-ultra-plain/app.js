'use strict';
const $ = (selector, scope=document) => scope.querySelector(selector);
const $$ = (selector, scope=document) => [...scope.querySelectorAll(selector)];
const main = $('#main'), popup = $('#popup'), dialog = $('#modal');
const key = 'relay-sales-v1';
let db;
try { db = JSON.parse(localStorage.getItem(key)); } catch {}
if (!db) db = sampleData();
let serial = Date.now();
const nextId = () => ++serial;
const get = (list, id) => db[list].find(x=>x.id===Number(id));
const contact = id => get('contacts',id);
function save(){
  try { localStorage.setItem(key,JSON.stringify(db)); }
  catch { setTimeout(()=>toast('Storage unavailable. Changes will only last for this tab.'),300); }
}
const esc = value => String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const icon = (name, size=17) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||''}</svg>`;
const action = (value,id='')=>`data-action="${value}" data-id="${id}"`;
const iconButton = (name,label,act,id='',size=18,cls='')=>`<button class="icon-button ${cls}" ${action(act,id)} aria-label="${esc(label)}" title="${esc(label)}">${icon(name,size)}</button>`;
const btn = (name,label,act,id='',cls='')=>`<button class="btn ${cls}" aria-label="${esc(label)}" ${action(act,id)}>${name?icon(name):''}<span>${label}</span></button>`;
const selected = new Set();
const initialView = ()=>({q:'',status:'',owner:'',time:'',sort:'touched',dir:-1,page:1,limit:10});
const view = initialView();
const pipeline = {q:'',owner:'',mode:'board',stage:''};
const taskView = {owner:'',tab:'Open'};
let activityTab = 'Activity';
const money = amount=>new Intl.NumberFormat('en-US',{style:'currency', currency:'USD',maximumFractionDigits:0}).format(amount);
const date = value=>new Date(typeof value==='string'?value+'T12:00:00':value);
const shortDate = value=>date(value).toLocaleDateString('en-US',{month:'short',day:'numeric',...(date(value).getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})});
function ago(value){
  if(!value) return 'Never';
  const mins = Math.max(0, Math.floor((Date.now()-value)/60000));
  if(mins<1) return 'Just now';
  if(mins<60) return mins+' min ago';
  if(mins<1440) return Math.floor(mins/60)+' hour'+(mins>=120?'s':'')+' ago';
  if(mins<2880) return 'Yesterday';
  if(mins<10080) return Math.floor(mins/1440)+' days ago';
  return shortDate(value);
}
const dueLabel = value=>value===dateKey()?'Today':value===dateKey(Date.now()+day)?'Tomorrow':shortDate(value);
function avatar(person,size=36){
  const initials = person.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  const style = `style="--size:${size}px"`;
  return person.photo?`<img draggable="false" class="avatar" ${style} src="assets/people/${person.photo}.jpg" alt="">`:`<span class="avatar initials tone${person.id%4}" ${style}>${esc(initials)}</span>`;
}
function companyLogo(name,size=20){
  const logo = companies[Object.keys(companies).find(k=>k.toLowerCase()===name.toLowerCase())];
  const style = `style="--size:${size}px"`;
  if(!logo) return `<span class="logo-placeholder" ${style}>${icon('building-2',size-2)}</span>`;
  return `<img draggable="false" src="assets/logos/${logo}.svg" class="logo ${logo}" ${style} alt="">`;
}
const company = name=>name?`<span class="inline company">${companyLogo(name)}<span class="truncate">${esc(name)}</span></span>`:'—';
const statusTag = status=>`<span class="status ${status.toLowerCase()}"><i></i>${status}</span>`;
const owner = id=>`<span class="inline owner" title="${owners[id].name}">${avatar(owners[id],24)}${owners[id].name}</span>`;
const personLink = c=>`<a draggable="false" class="inline person-link" href="#contact/${c.id}">${avatar(c,26)}<span class="truncate">${esc(c.name)}</span></a>`;
const options = (array,current)=>array.map((v,i)=>{
  const [value,label] = Array.isArray(v)?v:[v,v];
  return `<option value="${esc(value)}" ${String(value)===String(current)?'selected':''}>${esc(label)}</option>`;
}).join('');
const ownerOptions = owners.map((o,i)=>[i,o.name]);
const route = () => location.hash.slice(1).split('/');
function header(active){
  document.title = (active==='contact'?contact(route()[1])?.name:({contacts:'Contacts',pipeline:'Deals pipeline',tasks:'Tasks'})[active])+' · Relay';
  $('#header').innerHTML = `<div class="shell topbar">
    <a href="#contacts" class="brand"><img draggable="false" alt="" src="assets/relay.svg"><span>Relay</span></a>
    <nav aria-label="Main">
      ${[['contacts','users','Contacts'],['pipeline','kanban','Pipeline'],['tasks','square-check-big','Tasks']].map(([page,name,label])=>`<a href="#${page}" ${page===active||page==='contacts'&&active==='contact'?'aria-current="page"':''}>${icon(name,19)}${label}</a>`).join('')}
    </nav>
    <div class="utilities">
      ${iconButton('circle-help','Help','help','',20)}
      ${iconButton('bell','Notifications','notifications','',20,db.seen?'':'unread')}
      <span class="divider"></span>
      <button class="profile" ${action('profile')} aria-label="Account menu">${avatar(owners[0],34)}<span>Alex Morgan</span>${icon('chevron-down',15)}</button>
    </div></div>`;
}
function heading(label,buttons){
  return `<div class="heading"><h1>${label}</h1><div class="inline">${buttons}</div></div>`;
}
function search(placeholder,value){
  return `<label class="search">${icon('search',18)}<input type="search" autocomplete="off" aria-label="${placeholder}" placeholder="${placeholder}…" value="${esc(value)}">${value?'':'<kbd>/</kbd>'}</label>`;
}
const chartData = [
  [13,16,23,21,15,19,32,34,27,26,30,42,48,43,46,58],
  [9,18,20,16,23,30,25,23,30,45,46,38,37,46,47,55],
  [30,36,39,35,24,25,31,41,43,35,28,31,33,24,18,22],
  [9,12,19,18,28,25,21,27,44,45,37,34,40,51,49,57]
];
function sparkline(index, color){
  const points = chartData[index];
  let path = 'M0 '+(62-points[0]);
  for(let i=1;i<points.length;i++){
    const start = (i-1)*9;
    const y = 62-points[i-1], y2 = 62-points[i];
    const slope = (points[i]-points[Math.max(0,i-2)])/6;
    const nextSlope = (points[Math.min(i+1,points.length-1)]-points[i-1])/6;
    path += ` C${start+3} ${y-slope} ${start+6} ${y2+nextSlope} ${start+9} ${y2}`;
  }
  return `<svg viewBox="0 0 135 68" preserveAspectRatio="none" class="spark" aria-hidden="true">
    <defs><linearGradient x1="0" y1="0" x2="0" y2="1" id="spark${index}"><stop stop-color="${color}" stop-opacity=".24"/><stop stop-color="${color}" stop-opacity=".015" offset="1"/></linearGradient></defs>
    <path d="${path} V68 H0Z" fill="url(#spark${index})"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function summary(){
  const stats = [['Total contacts','users','#7356f6',222],['Leads','user-round-plus','#4089fa',82],['Prospects','target','#f59e29',68],['Customers','user-round-check','#12b781',72]];
  return `<section class="summary" aria-label="Contacts by status">${stats.map(([name,symbol,color,last],i)=>{
    const filter = statuses[i-1]||'';
    const n = filter?db.contacts.filter(c=>c.status===filter).length:db.contacts.length;
    const change = Math.abs((n-last)*100/last).toFixed(1);
    return `<button class="box metric ${filter&&view.status===filter?'active':''}" ${action('metric',filter)} style="--color:${color}" title="${name} · ${change}% ${n>=last?'increase':'decrease'} over last month">
      <span class="metric-label">${icon(symbol,18)}${name}</span>
      <span class="metric-data"><strong>${n.toLocaleString('en-US')}</strong><span class="trend ${n<last?'down':''}">${icon(n<last?'arrow-down-right':'arrow-up-right',14)}${change}%</span></span>
      ${sparkline(i,color)}</button>`;
  }).join('')}</section>`;
}
const columnLabels = {name:'Name',company:'Company',email:'Email',status:'Status',touched:'Last contacted',owner:'Owner',phone:'Phone',location:'Location',added:'Date added'};
function filtered(){
  const q = view.q.trim().toLowerCase();
  const list = db.contacts.filter(c=>
    (!view.status||c.status===view.status) && (!view.owner||String(c.owner)===view.owner) &&
    (!view.time || (view.time==='never'?!c.touched:c.touched>=Date.now()-Number(view.time)*day)) &&
    (!q||[c.name,c.company,c.email,c.phone,c.role,c.location].some(v=>v.toLowerCase().includes(q))));
  const val = c=>view.sort==='owner'?owners[c.owner].name:c[view.sort];
  return list.sort((a,b)=>{
    const x=val(a),y=val(b);
    if(view.sort==='touched' && !x && !y) return b.added-a.added;
    return view.dir*(typeof x==='number'?x-y:x.localeCompare(y));
  });
}
function renderContacts(){
  main.innerHTML=heading('Contacts',btn('upload','Import','import')+btn('plus','Add contact','edit-contact','','primary'))+summary()+
  `<section class="box directory">
    <div class="toolbar">
      ${search('Search contacts',view.q)}
      <div class="tools" id="tools"></div>
    </div>
    <div id="rows"></div>
  </section>`;
  drawTable();
}
function drawTools(){
  const count = [view.status,view.owner,view.time].filter(Boolean).length;
  $('#tools').innerHTML = selected.size?`<strong>${selected.size} selected</strong>${btn('download','Export','export')}${iconButton('trash-2','Delete selected','remove-selected')}${iconButton('x','Clear selection','deselect')}`:
  btn('sliders-horizontal','Filter'+(count?' ('+count+')':''),'filter','',count?'active':'')+
  btn('arrow-up-down','Sort','sort','',view.sort!=='touched'||view.dir===1?'active':'')+
  '<span class="divider"></span>'+btn('columns-3','Columns','columns');
}
function cellContent(c,k){
  switch(k){
    case 'name': return `<a class="inline contact-name" href="#contact/${c.id}">${avatar(c,38)}<span><strong class="truncate">${esc(c.name)}</strong>${c.role?`<small class="truncate">${esc(c.role)}</small>`:''}</span></a>`;
    case 'company': return company(c.company);
    case 'email': return c.email?`<a class="email truncate" href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'—';
    case 'status': return statusTag(c.status);
    case 'touched': return `<time title="${c.touched?date(c.touched).toLocaleString():'Never'}">${ago(c.touched)}</time>`;
    case 'owner': return owner(c.owner);
    case 'added': return shortDate(c.added);
    default:return esc(c[k])||'—';
  }
}
function empty(iconName,title,extra=''){
  return `<div class="empty">${icon(iconName,28)}<strong>${title}</strong>${extra}</div>`;
}
let onPage=[];
function drawTable(){
  const list = filtered();
  const pages = Math.ceil(list.length/view.limit);
  view.page = Math.max(1,Math.min(pages,view.page));
  const start = (view.page-1)*view.limit;
  onPage = list.slice(start,start+view.limit);
  const cols = Object.keys(columnLabels).filter(key=>key==='name'||db.columns.includes(key));
  drawTools();
  $('#rows').innerHTML=`<div class="table-scroll"><table><thead><tr>
    <th class="check-cell"><input type="checkbox" aria-label="Select page" data-select="all"></th>
    ${cols.map(k=>`<th class="col-${k}" ${view.sort===k?`aria-sort="${view.dir===1?'ascending':'descending'}"`:''}><button ${action('order',k)}>${columnLabels[k]}${icon(view.sort===k?(view.dir===1?'arrow-up':'arrow-down'):'chevrons-up-down',14)}</button></th>`).join('')}
    <th class="end-cell" aria-label="Actions"></th></tr></thead><tbody>
    ${onPage.map(c=>`<tr data-open="${c.id}" class="${selected.has(c.id)?'picked':''}">
      <td class="check-cell"><input type="checkbox" aria-label="Select ${esc(c.name)}" data-select="${c.id}" ${selected.has(c.id)?'checked':''}></td>
      ${cols.map(k=>`<td class="col-${k}">${cellContent(c,k)}</td>`).join('')}
      <td class="end-cell">${iconButton('ellipsis','Actions for '+c.name,'contact-menu',c.id,20)}</td></tr>`).join('')}
    </tbody></table></div>
    ${!list.length?empty('users','No contacts found',btn('rotate-ccw','Clear search and filters','reset')):pagination(start,list.length,pages)}`;
  updateSelection();
}
function updateSelection(){
  const el = $('[data-select="all"]');
  const n = onPage.filter(c=>selected.has(c.id)).length;
  el.indeterminate = n>0&&n<onPage.length;
  el.checked = n>0&&n===onPage.length;
  el.disabled=!onPage.length;
  drawTools();
}
function pagination(start,total,pages){
  const nums=[];
  for(let i=1;i<=pages;i++){
    if(i===1||i===pages||Math.abs(view.page-i)<2||i<=3&&view.page===1||i>=pages-2&&view.page===pages) nums.push(i);
    else if(nums[nums.length-1]!==0) nums.push(0);
  }
  return `<div class="pagination"><span>${start+1}–${Math.min(start+view.limit,total)} of ${total} contacts</span>
    <div class="inline"><select aria-label="Rows per page" id="limit">${options([10,20,50].map(n=>[n,n+' per page']),view.limit)}</select>
    <button ${action('page',view.page-1)} aria-label="Previous page" ${view.page===1?'disabled':''}>${icon('chevron-left')}</button>
    ${nums.map(n=>n?`<button ${action('page',n)} class="${n===view.page?'current':''}">${n}</button>`:'…').join('')}
    <button ${action('page',view.page+1)} aria-label="Next page" ${view.page===pages?'disabled':''}>${icon('chevron-right')}</button></div></div>`;
}
const stageStyle = stage=>`<span class="stage-label ${stage.toLowerCase()}"><i class="dot"></i>${stage}</span>`;
const linked = (list,id)=>db[list].filter(x=>x.contact===id);
function contactPage(c){
  const deals=linked('deals',c.id);
  const tasks=linked('tasks',c.id).filter(t=>!t.done).sort((a,b)=>a.due.localeCompare(b.due));
  const detail=(glyph,label,val)=>`<div class="detail">${icon(glyph)}<div><small>${label}</small><div>${val||'—'}</div></div></div>`;
  main.innerHTML=`
    <div class="between breadcrumb"><a class="inline" href="#contacts">${icon('arrow-left',18)} All contacts</a>
      <div class="inline">${btn('pencil','Edit contact','edit-contact',c.id)}${iconButton('ellipsis','Contact actions','contact-menu',c.id,20,'btn')}</div>
    </div>
    <div class="contact-grid">
      <div class="box person">
        <div class="person-hero">${avatar(c,84)}<h1>${esc(c.name)}</h1>
          <p>${esc(c.role)}${c.role&&c.company?' at ':''}${esc(c.company)}</p>
          ${statusTag(c.status)}
          <div class="reach">
            ${c.email?`<a class="btn primary" href="mailto:${esc(c.email)}">${icon('mail')}Email</a>`:''}
            ${c.phone?`<a class="btn" href="tel:${esc(c.phone.replace(/[^\d+]/g,''))}">${icon('phone')}Call</a>`:''}
          </div>
        </div>
        <div class="details">
          ${detail('mail','Email',c.email?`<button class="copy" ${action('copy',c.id)} title="Copy email">${esc(c.email)}${icon('copy',14)}</button>`:'')}
          ${detail('phone','Phone',esc(c.phone))}
          ${detail('building-2','Company',company(c.company))}
          ${detail('map-pin','Location',esc(c.location))}
          ${detail('user-round','Contact owner',owner(c.owner))}
        </div>
      </div>
      <div class="box activity">
        <div class="between section-title"><h2>Activity</h2>${btn('plus','Log activity','log',c.id)}</div>
        <form class="composer" data-form="note" data-id="${c.id}">
          <textarea name="text" rows="3" placeholder="Write a note…" aria-label="Note" required></textarea>
          <div class="between">${owner(0)}<button class="btn primary" disabled>Add note</button></div>
        </form>
        <div class="tabs">${['Activity','Notes','Tasks'].map(t=>`<button ${action('activity-tab',t)} class="${t===activityTab?'active':''}">${t==='Activity'?'Timeline':t}</button>`).join('')}</div>
        <div class="feed">${activityFeed(c)}</div>
      </div>
      <div class="related">
        <section class="box">
          <div class="section-title between"><h2>Deals <small>${deals.length}</small></h2>${iconButton('plus','Add deal','new-deal',c.id)}</div>
          ${deals.map(d=>`<button class="related-deal" ${action('deal',d.id)}>
            <span class="inline">${c.company?companyLogo(c.company,21):''}<strong class="truncate">${esc(d.title)}</strong></span>
            <span class="between">${stageStyle(d.stage)}<strong>${money(d.value)}</strong></span>
            <small>${icon('calendar',14)} ${d.stage==='Won'||d.stage==='Lost'?'Closed':'Closes'} ${shortDate(d.close)}</small>
          </button>`).join('')||'<p class="quiet">No linked deals</p>'}
        </section>
        <section class="box">
          <div class="section-title between"><h2>Open tasks <small>${tasks.length}</small></h2>${iconButton('plus','Add task','new-task',c.id)}</div>
          ${tasks.map(miniTask).join('')||'<p class="quiet">No open tasks</p>'}
        </section>
      </div>
    </div>`;
}
function miniTask(t){
  return `<div class="mini-task"><input type="checkbox" ${action('complete',t.id)} ${t.done?'checked':''} aria-label="Complete ${esc(t.title)}">
    <button ${action('task',t.id)}>${esc(t.title)}<small class="${!t.done&&t.due<dateKey()?'red':''}">${icon('calendar',14)} ${dueLabel(t.due)} · ${owners[t.owner].name}</small></button></div>`;
}
function activityFeed(c){
  if(activityTab==='Tasks') return linked('tasks',c.id).map(miniTask).join('')||empty('calendar-check','No tasks yet',btn('plus','Add task','new-task',c.id));
  const events = [...c.activity,{kind:'Created',time:c.added,text:'Contact added to Relay.'}];
  const kinds = {Email:['mail','Email logged'],Call:['phone','Phone call'],Meeting:['video','Meeting'],Note:['sticky-note','Note added'],Task:['square-check-big','Task completed'],Deal:['kanban','Deal update'],Created:['user-round-plus','Contact created']};
  return events.filter(ev=>activityTab==='Activity'||ev.kind==='Note').map(ev=>{
    const [glyph,label] = kinds[ev.kind];
    return `<article class="event"><span class="bubble ${ev.kind}">${icon(glyph,16)}</span>
      <div><div class="between"><strong>${label}</strong><small title="${date(ev.time).toLocaleString()}">${ago(ev.time)}</small></div><p>${esc(ev.text)}</p></div>
    </article>`;
  }).join('')||empty('sticky-note','No notes yet');
}
const memberSelect = current=>`<select class="compact" id="owner-filter" aria-label="Filter by owner">${options([['','All owners'],...ownerOptions],current)}</select>`;
function renderPipeline(){
  main.innerHTML=heading('Deals pipeline',btn('plus','Add deal','new-deal','','primary'))+
  `<section class="pipeline-toolbar between">
    ${search('Search deals',pipeline.q)}
    <div class="inline">${memberSelect(pipeline.owner)}
      <select class="compact" id="stage-filter" aria-label="Filter by stage">${options([['','All stages'],...stages],pipeline.stage)}</select>
      <div class="toggle">${['board','list'].map(mode=>iconButton(mode==='board'?'kanban':'list',mode==='board'?'Board view':'List view','mode',mode,18,pipeline.mode===mode?'current':'')).join('')}</div>
    </div></section>
    <div id="deal-rows"></div>`;
  drawDeals();
}
function drawDeals(){
  const query = pipeline.q.trim().toLowerCase();
  const matches = db.deals.filter(d=>(!pipeline.owner||String(d.owner)===pipeline.owner)&&(!pipeline.stage||pipeline.stage===d.stage)&&[d.title,contact(d.contact).name,contact(d.contact).company].some(x=>x.toLowerCase().includes(query)));
  const shown = stages.filter(s=>pipeline.stage?s===pipeline.stage:s!=='Lost'||matches.some(d=>d.stage==='Lost'));
  const sum = deals=>money(deals.reduce((n,d)=>n+d.value,0));
  const active = matches.filter(d=>!['Won','Lost'].includes(d.stage));
  const totals=`<div class="totals">${matches.length} deal${matches.length===1?'':'s'}<span>·</span><strong>${sum(active)}</strong> open<span>·</span><strong>${sum(matches.filter(d=>d.stage==='Won'))}</strong> won</div>`;
  const board=`<div class="board" style="--cols:${shown.length}">${shown.map(stage=>{
    const items = matches.filter(d=>d.stage===stage);
    return `<section class="lane ${stage.toLowerCase()}" data-stage="${stage}">
      <div class="lane-title"><div class="between"><h2>${stageStyle(stage)} <small>${items.length}</small></h2>${iconButton('plus','Add deal in '+stage,'stage-deal',stage)}</div>
        <span>${sum(items)}</span></div>
      ${items.map(dealCard).join('')}
      <button class="add-dashed" ${action('stage-deal',stage)}>${icon('plus',16)} Add deal</button>
    </section>`;
  }).join('')}</div>`;
  const list=`<div class="box table-scroll"><table class="list-view"><thead><tr>${['Deal','Value','Stage','Contact','Close date','Owner'].map(k=>'<th>'+k+'</th>').join('')}</tr></thead>
    <tbody>${matches.map(d=>`<tr ${action('deal',d.id)}><td><button class="inline">${companyLogo(contact(d.contact).company)}<strong>${esc(d.title)}</strong></button></td>
    <td>${money(d.value)}</td><td>${stageStyle(d.stage)}</td><td>${personLink(contact(d.contact))}</td><td>${shortDate(d.close)}</td><td>${owner(d.owner)}</td></tr>`).join('')}</tbody>
    </table></div>`;
  $('#deal-rows').innerHTML=totals+(matches.length?(pipeline.mode==='board'?board:list):empty('kanban','No deals found',btn('rotate-ccw','Clear filters','reset-pipeline')));
}
function dealCard(d){
  const c = contact(d.contact);
  return `<article class="box deal-card" draggable="true" data-deal="${d.id}" ${action('deal',d.id)}>
    <div class="between">${company(c.company)||'—'}${iconButton('ellipsis','Edit '+d.title,'deal',d.id)}</div>
    <button class="deal-title">${esc(d.title)}</button><strong class="amount">${money(d.value)}</strong>
    ${personLink(c)}
    <footer class="between"><span class="inline">${icon('calendar',14)} ${shortDate(d.close)}</span><span title="${owners[d.owner].name}">${avatar(owners[d.owner],24)}</span></footer>
  </article>`;
}
function renderTasks(){
  const items = db.tasks.filter(t=>(!taskView.owner||String(t.owner)===taskView.owner)&&t.done===(taskView.tab==='Completed')).sort((a,b)=>a.due.localeCompare(b.due));
  main.innerHTML=heading('Tasks',btn('plus','Add task','new-task','','primary'))+
    `<section class="box tasks"><div class="between">
      <div class="tabs">${['Open','Completed'].map(t=>`<button ${action('task-tab',t)} class="${t===taskView.tab?'active':''}">${t}</button>`).join('')}</div>
      ${memberSelect(taskView.owner)}</div>
    ${items.length?`<div class="task-header"><span>Task</span><span>Contact</span><span>Due date</span><span>Owner</span></div>`+items.map(t=>`
      <div class="task-row">
        <div class="inline"><input type="checkbox" ${action('complete',t.id)} aria-label="Complete ${esc(t.title)}" ${t.done?'checked':''}>
          <button class="task-title" ${action('task',t.id)}>${esc(t.title)}</button></div>
        ${personLink(contact(t.contact))}
        <div class="inline deadline ${!t.done&&t.due<dateKey()?'red':''}">${icon('calendar',16)}${dueLabel(t.due)}</div>
        ${owner(t.owner)}
        ${iconButton('pencil','Edit task','task',t.id,16)}
      </div>`).join(''):empty('square-check-big','No '+taskView.tab.toLowerCase()+' tasks',btn('plus','Add task','new-task'))}</section>`;
}
function render(){
  const [page,id] = route();
  if(page==='contact' && contact(id)){ header(page);contactPage(contact(id)); }
  else if(page==='pipeline'){ header(page);renderPipeline(); }
  else if(page==='tasks'){ header(page);renderTasks(); }
  else {header('contacts');renderContacts();}
}
function routeChange(){
  closePopup();
  dialog.close();
  selected.clear();
  activityTab='Activity';
  render();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',routeChange);
let noticeTimer,anchor;
function toast(message){
  clearTimeout(noticeTimer);
  const notice = $('#notice');
  notice.textContent=message;
  notice.classList.add('show');
  noticeTimer=setTimeout(()=>notice.classList.remove('show'),2800);
}
function closePopup(){
  anchor?.classList.remove('open');
  anchor=null;
  popup.hidden=true;
  popup.innerHTML='';
}
function openPopup(el,content,wide=false){
  anchor=el;
  el.classList.add('open');
  popup.innerHTML=content;
  popup.hidden=false;
  popup.className=wide?'wide':'';
  const box=el.getBoundingClientRect(),w=popup.offsetWidth,h=popup.offsetHeight;
  popup.style.left=Math.max(10,Math.min(window.innerWidth-w-10,box.right-w))+'px';
  popup.style.top=Math.max(10,box.bottom+h+14>window.innerHeight?box.top-h-6:box.bottom+6)+'px';
}
const menuItem = (glyph,label,act,id='',cls='')=>`<button class="menu-item ${cls}" ${action(act,id)}>${icon(glyph)}${label}</button>`;
function openDialog(title,html,form='',submit='Save',id='',danger=false,extra=''){
  dialog.innerHTML=`<div class="between dialog-head"><h2 id="modal-title">${title}</h2>${iconButton('x','Close','close')}</div>
    ${form?`<form data-form="${form}" data-id="${id}"><div class="form-body">${html}
    <div class="form-error" role="alert"></div></div>
    <div class="dialog-actions">${extra}<button type="button" class="btn" ${action('close')}>Cancel</button><button class="btn ${danger?'danger':'primary'}">${submit}</button></div>
    </form>`:`<div class="form-body">${html}</div>`}`;
  if(!dialog.open) dialog.showModal();
  const input = $('input:not([type=file]),textarea',dialog);
  if(input) input.focus();
}
const field = (name,label,value='',type='text',required=false,attrs='')=>`<label class="field">${label}
  <input name="${name}" type="${type}" value="${esc(value)}" ${required?'required':''} ${attrs}></label>`;
const selectField = (name,label,values,current)=>`<label class="field">${label}<select name="${name}" required>${options(values,current)}</select></label>`;
const ownerField = current=>selectField('owner','Owner',ownerOptions,current);
const removeBtn = (kind,id)=>`<button type="button" class="remove red" ${action('delete-'+kind,id)}>${icon('trash-2')} Delete</button>`;
function contactForm(id){
  const c = contact(id)||{status:view.status||'Lead',owner:view.owner||0};
  openDialog(id?'Edit contact':'Add contact',`<div class="form-grid">
    ${field('name','Full name',c.name,'text',true,'placeholder="First and last name" maxlength="100"')}
    ${field('role','Job title',c.role)}
    ${field('company','Company',c.company,'text',false,'list="companies"')}<datalist id="companies">${options(Object.keys(companies))}</datalist>
    ${field('email','Email',c.email,'email')}
    ${field('phone','Phone',c.phone,'tel')}
    ${field('location','Location',c.location)}
    ${selectField('status','Status',statuses,c.status)}${ownerField(c.owner)}
    </div>`,'contact',id?'Save changes':'Add contact',id);
}
function itemForm(type,id,personId,stage){
  if(!db.contacts.length) return openDialog('Add a contact first',`<p>Every ${type} belongs to a contact.</p>${btn('plus','Add contact','edit-contact','','primary')}`);
  const deal = type==='deal';
  const item = get(type+'s',id);
  const chosen = contact(item?.contact||personId);
  const people = [...db.contacts].sort((a,b)=>a.name.localeCompare(b.name)).map(c=>[c.id,c.name+(c.company?' · '+c.company:'')]);
  const title = (id?'Edit ':'Add ')+type;
  const defaultOwner = chosen?.owner??((deal?pipeline:taskView).owner||0);
  openDialog(title,`
    ${field('title',deal?'Deal name':'Task',item?.title,'text',true,'maxlength="120"')}
    ${selectField('contact','Contact',[['','Select a contact'],...people],chosen?.id)}
    <div class="form-grid">
      ${deal?field('value','Deal value ($)',item?.value,'number',true,'min="0" max="999999999" step="1"')+selectField('stage','Stage',stages,item?.stage||stage||pipeline.stage||stages[0]):''}
      ${ownerField(item?.owner??defaultOwner)}
      ${deal?field('close','Close date',item?.close||dateKey(Date.now()+14*day),'date',true):field('due','Due date',item?.due||dateKey(),'date',true)}
    </div>${chosen?`<button type="button" class="accent view-contact" ${action('view',chosen.id)}>${icon('user-round')}View ${esc(chosen.name)}</button>`:''}`,type,id?'Save changes':title,id,false,id?removeBtn(type,id):'');
}
function confirmDelete(list,ids){
  let message='This action can’t be undone.';
  if(list==='contacts') message='Linked deals, tasks and activity will also be deleted. '+message;
  const name=ids.length===1?esc(get(list,ids[0]).name||get(list,ids[0]).title):ids.length+' contacts';
  openDialog('Delete '+name+'?',`<p>${message}</p>`,'delete-'+list,'Delete',ids.join(','),true);
}
function importDialog(){
  openDialog('Import contacts',`<p>Choose a CSV file with a Name column. You can also include Job title, Company, Email, Phone, Location, Status and Owner.</p>
    <button class="accent" type="button" ${action('template')}>${icon('download')} Download CSV template</button>
    <label class="field">CSV file<input name="file" type="file" accept=".csv,text/csv" required></label>
    <small>Contacts with a matching email will be skipped. Unrecognized statuses and owners default to Lead and Alex Morgan.</small>`,'import','Import contacts');
}
function createContact(data){
  return {...data,id:nextId(),added:Date.now(),touched:0,activity:[]};
}
async function importFile(file){
  const rows=parseContactCsv(await file.text());
  const emails=new Set(db.contacts.map(c=>c.email.toLowerCase()).filter(Boolean));
  const added=[];
  for(const row of rows){
    if(row.email&&emails.has(row.email.toLowerCase())) continue;
    row.owner=Math.max(0,owners.findIndex(o=>o.name.toLowerCase()===row.owner.toLowerCase()));
    row.status=statuses.find(s=>s.toLowerCase()===row.status.toLowerCase())||'Lead';
    added.push(createContact(row));
    if(row.email) emails.add(row.email.toLowerCase());
  }
  if(!added.length) throw new Error('All emails in this file already belong to contacts.');
  db.contacts=added.concat(db.contacts);
  Object.assign(view,initialView(),{sort:'added'});
  return added.length+' imported'+(rows.length>added.length?', '+(rows.length-added.length)+' duplicates skipped':'');
}
function log(c,kind,text){
  const time=Date.now();
  c.activity.unshift({kind,text,time});
  if(['Email','Meeting','Call'].includes(kind)) c.touched=time;
}
function saveChanges(message){
  dialog.close();
  save();
  render();
  toast(message);
}
document.addEventListener('submit',async event=>{
  event.preventDefault();
  const form=event.target;
  const type=form.dataset.form,id=form.dataset.id;
  const data=Object.fromEntries(new FormData(form));
  for(const k in data) if(typeof data[k]==='string') data[k]=data[k].trim();
  if(type==='filter'){ for(const key in data) if(data[key]==='all') data[key]=''; }
  else if('owner' in data) data.owner=Number(data.owner);
  const missing=$$('input[required],textarea[required]',form).find(input=>!input.value.trim());
  if(missing){missing.focus();missing.value='';missing.reportValidity();return;}
  if(type.startsWith('delete-')){
    const list=type.slice(7),ids=id.split(',').map(Number);
    db[list]=db[list].filter(x=>!ids.includes(x.id));
    if(list==='contacts'){
      for(const k of ['deals','tasks']) db[k]=db[k].filter(x=>!ids.includes(x.contact));
      selected.clear();
      if(route()[0]==='contact') location.hash='contacts';
    }
    saveChanges(ids.length>1?'Contacts deleted':({contacts:'Contact',deals:'Deal',tasks:'Task'})[list]+' deleted');
    return;
  }
  switch(type){
    case 'contact':{
      const c=contact(id);
      if(c) Object.assign(c,data);
      else {
        db.contacts.unshift(createContact(data));
        Object.assign(view,initialView(),{sort:'added'});
        if(route()[0]==='tasks'||route()[0]==='pipeline') location.hash='contacts';
      }
      saveChanges(c?'Contact updated':'Contact added');
      break;
    }
    case 'task':
    case 'deal':{
      const list=type+'s';
      const old=get(list,id);
      data.contact=Number(data.contact);
      const c=contact(data.contact);
      if(type==='deal'){
        data.value=Number(data.value);
        if(!old||old.stage!==data.stage) log(c,'Deal',data.title+' · '+data.stage+' · '+money(data.value));
        if(data.stage==='Won'&&old?.stage!=='Won') c.status='Customer';
        if(!old) Object.assign(pipeline,{q:'',owner:'',stage:''});
      } else if(!old){
        taskView.tab='Open';
        taskView.owner='';
        db.seen=false;
      }
      if(old) Object.assign(old,data);
      else db[list].unshift({...data,id:nextId(),...(type==='task'?{done:false}:{})});
      saveChanges((type==='deal'?'Deal':'Task')+(old?' updated':' added'));
      break;
    }
    case 'note':
    case 'log':
      log(contact(id),data.kind||'Note',data.text);
      activityTab=type==='note'&&activityTab==='Notes'?'Notes':'Activity';
      saveChanges(type==='note'?'Note added':'Activity logged');
      break;
    case 'import':{
      const submit=$('.primary',form);
      submit.disabled=true;
      try{saveChanges(await importFile(data.file));}
      catch(error){$('.form-error',form).textContent=error.message;submit.disabled=false;}
      break;
    }
    case 'filter':
      Object.assign(view,data,{owner:String(data.owner),page:1});
      selected.clear();
      closePopup();
      renderContacts();
      break;
  }
});
function exportRows(rows){
  downloadContactCsv(rows.map(c=>({...c,owner:owners[c.owner].name})));
}
function openFilter(el){
  openPopup(el,`<form data-form="filter" class="filter-menu"><div class="between"><h3>Filter contacts</h3><button type="button" ${action('clear-filter')} class="accent">Reset</button></div>
    ${selectField('status','Status',[['all','All statuses'],...statuses],view.status||'all')}
    ${selectField('owner','Owner',[['all','All owners'],...ownerOptions],view.owner||'all')}
    ${selectField('time','Last contacted',[['all','Any time'],[1,'Last 24 hours'],[7,'Last 7 days'],[30,'Last 30 days'],['never','Never contacted']],view.time||'all')}
    <button class="btn primary">Apply filters</button></form>`,true);
}
async function copyEmail(c){
  try{await navigator.clipboard.writeText(c.email);}
  catch{
    const input=document.createElement('textarea');
    input.value=c.email;
    document.body.append(input);
    input.select();
    const success=document.execCommand('copy');
    input.remove();
    if(!success) return openDialog('Email address',field('email','Select and copy',c.email));
  }
  toast('Email copied');
}
function resetList(overrides={}){
  selected.clear();
  Object.assign(view,initialView(),overrides);
  renderContacts();
}
function setOrder(sort,dir){
  view.dir=dir||(sort===view.sort?-view.dir:['added','touched'].includes(sort)?-1:1);
  view.sort=sort;
  view.page=1;
  drawTable();
}
function goTo(link){
  if(location.hash==='#'+link) routeChange();
  else location.hash=link;
}
function quickMenu(el,id){
  const c=contact(id);
  openPopup(el,`
    ${route()[0]!=='contact'?menuItem('contact','View contact','view',id):''}
    ${menuItem('pencil','Edit contact','edit-contact',id)}
    ${c.email?menuItem('copy','Copy email','copy',id):''}
    <hr>${menuItem('kanban','Add deal','new-deal',id)}
    ${menuItem('square-check-big','Add task','new-task',id)}
    <hr>${menuItem('trash-2','Delete contact','delete-contact',id,'red')}`);
}
function notifications(el){
  const list = db.tasks.filter(t=>!t.done&&t.due<=dateKey()).sort((a,b)=>a.due.localeCompare(b.due));
  db.seen=true;
  el.classList.remove('unread');
  save();
  openPopup(el,`<h3 class="menu-head">Due today and overdue</h3>${list.map(t=>`<button class="menu-item reminder" ${action('task',t.id)}><strong>${esc(t.title)}</strong><small>${esc(contact(t.contact).name)} · ${dueLabel(t.due)}</small></button>`).join('')||'<p class="quiet">You’re all caught up.</p>'}
  <hr>${menuItem('list-checks','View all tasks','all-tasks')}`,true);
}
function runAction(el){
  const {action:act,id}=el.dataset;
  switch(act){
    case 'help':
      openDialog('Using Relay',`<div class="guide">
        <h3>Contacts</h3><p>Choose a summary card to filter by status. Percentages show the change since last month. Press <kbd>/</kbd> to search, click any contact for details, or select rows to export them.</p>
        <h3>Deals pipeline</h3><p>Drag a card between stages, or open a deal and change its stage. Choose Lost in the stage menu to close an unsuccessful deal. Winning a deal marks the contact as a customer.</p>
        <h3>Tasks</h3><p>Check off follow-ups as you finish them. Find completed tasks under Completed and uncheck one to reopen it.</p>
        <hr><small>This demo stores your changes in this browser. Email and phone links open your device’s default apps.</small></div>`);break;
    case 'profile':
      openPopup(el,`<div class="account">${owner(0)}<small>Sales team</small></div><hr>
        ${menuItem('users','My contacts','my-contacts')}${menuItem('square-check-big','My tasks','my-tasks')}
        <hr>${menuItem('download','Export all contacts','export-all')}`);break;
    case 'notifications': notifications(el);break;
    case 'my-contacts': Object.assign(view,initialView(),{owner:'0'});goTo('contacts');break;
    case 'my-tasks':
    case 'all-tasks': Object.assign(taskView,{owner:act==='my-tasks'?'0':'',tab:'Open'});goTo('tasks');break;
    case 'close':dialog.close();break;
    case 'import':importDialog();break;
    case 'template':downloadContactCsv([],'contact-template.csv');break;
    case 'export':exportRows(db.contacts.filter(c=>selected.has(c.id)));break;
    case 'export-all':exportRows(db.contacts);break;
    case 'edit-contact':contactForm(id);break;
    case 'contact-menu':quickMenu(el,id);break;
    case 'copy':copyEmail(contact(id));break;
    case 'view':dialog.close();goTo('contact/'+id);break;
    case 'delete-contact':confirmDelete('contacts',[Number(id)]);break;
    case 'delete-deal':confirmDelete('deals',[Number(id)]);break;
    case 'delete-task':confirmDelete('tasks',[Number(id)]);break;
    case 'remove-selected':confirmDelete('contacts',[...selected]);break;
    case 'deselect':selected.clear();drawTable();break;
    case 'reset':resetList();break;
    case 'metric':resetList({status:view.status===id?'':id});break;
    case 'order':setOrder(id);break;
    case 'page':
      view.page=Number(id);
      drawTable();
      if($('.directory').getBoundingClientRect().top<0) $('.directory').scrollIntoView();
      break;
    case 'filter':openFilter(el);break;
    case 'clear-filter':
      selected.clear();
      Object.assign(view,{status:'',owner:'',time:'',page:1});
      renderContacts();break;
    case 'sort':
      openPopup(el,`<h3 class="menu-head">Sort by</h3>
        ${Object.entries(columnLabels).map(([k,label])=>menuItem(view.sort===k?'check':'',label,'sort-by',k,view.sort===k?'active':'')).join('')}
        <hr>${menuItem('arrow-up','Ascending','dir','1',view.dir===1?'active':'')}${menuItem('arrow-down','Descending','dir','-1',view.dir===-1?'active':'')}`);break;
    case 'sort-by':setOrder(id,id===view.sort?view.dir:null);break;
    case 'dir':setOrder(view.sort,Number(id));break;
    case 'columns':
      openPopup(el,`<h3 class="menu-head">Visible columns</h3>
        ${Object.keys(columnLabels).slice(1).map(k=>`<label class="menu-item">
          <input type="checkbox" data-column="${k}" ${db.columns.includes(k)?'checked':''}>${columnLabels[k]}</label>`).join('')}
        <hr>${menuItem('rotate-ccw','Reset columns','reset-cols')}`);break;
    case 'reset-cols':db.columns=['company','email','status','touched','owner'];save();drawTable();break;
    case 'activity-tab':
      activityTab=id;
      $$('.activity .tabs button').forEach(b=>b.classList.toggle('active',b===el));
      $('.feed').innerHTML=activityFeed(contact(route()[1]));break;
    case 'log':
      openDialog('Log activity',`${selectField('kind','Activity type',['Call','Email','Meeting'],'Call')}
        <label class="field">Summary<textarea name="text" placeholder="What did you discuss?" rows="4" required></textarea></label>`,'log','Log activity',id);break;
    case 'task':itemForm('task',id);break;
    case 'new-task':itemForm('task','',id);break;
    case 'task-tab':taskView.tab=id;renderTasks();break;
    case 'complete':{
      const t=get('tasks',id);
      t.done=el.checked;
      if(t.done) log(contact(t.contact),'Task',t.title);
      saveChanges(t.done?'Task completed':'Task reopened');break;
    }
    case 'mode':pipeline.mode=id;renderPipeline();break;
    case 'reset-pipeline':Object.assign(pipeline,{q:'',owner:'',stage:''});renderPipeline();break;
    case 'new-deal':itemForm('deal','',id);break;
    case 'stage-deal':itemForm('deal','','',id);break;
    case 'deal':itemForm('deal',id);break;
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');
  const same=el===anchor&&el;
  if(!popup.contains(e.target)||el) closePopup();
  if(same) return;
  if(e.target===dialog){
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom) dialog.close();
    return;
  }
  const link=e.target.closest('a');
  if(link){
    if(link.classList.contains('skip')){e.preventDefault();main.focus();return;}
    if(link.hash==='#contacts'&&['contacts',''].includes(route()[0])){e.preventDefault();resetList();}
    return;
  }
  if(el){runAction(el);return;}
  const row=e.target.closest('[data-open]');
  if(row&&!e.target.closest('.check-cell')) goTo('contact/'+row.dataset.open);
});
document.addEventListener('input',e=>{
  if(e.target.type==='search'){
    const value=e.target.value;
    const kbd=$('kbd',e.target.parentElement);
    if(kbd) kbd.style.display=value?'none':'';
    if(route()[0]==='pipeline'){pipeline.q=value;drawDeals();}
    else {view.q=value;view.page=1;selected.clear();drawTable();}
  }
  if(e.target.matches('.composer textarea')) $('.composer button').disabled=!e.target.value.trim();
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.hasAttribute('data-select')){
    const all=el.dataset.select==='all';
    $$('tbody input[data-select]').forEach(input=>{
      if(!all&&input!==el) return;
      input.checked=el.checked;
      if(el.checked) selected.add(Number(input.dataset.select));
      else selected.delete(Number(input.dataset.select));
      input.closest('tr').classList.toggle('picked',el.checked);
    });
    updateSelection();
  }
  if(el.dataset.column){
    db.columns=$$('[data-column]:checked').map(input=>input.dataset.column);
    save();drawTable();
  }
  if(el.id==='limit'){view.limit=Number(el.value);view.page=1;drawTable();}
  if(el.id==='stage-filter'){pipeline.stage=el.value;drawDeals();}
  if(el.id==='owner-filter'){
    if(route()[0]==='pipeline'){pipeline.owner=el.value;drawDeals();}
    else{taskView.owner=el.value;renderTasks();}
  }
  if(el.name==='contact'){
    $('[name=owner]',dialog).value=contact(el.value)?.owner??0;
    const go=$('.view-contact',dialog);
    if(go) go.hidden=true;
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&anchor){anchor.focus();closePopup();}
  if(e.key==='/'&&!dialog.open&&!e.target.matches('input,textarea,select')&&$('.search input')){
    e.preventDefault();closePopup();$('.search input').focus();
  }
});
window.addEventListener('resize',closePopup);
window.addEventListener('scroll',closePopup);
let dragging, pressedCard;
document.addEventListener('pointerdown',e=>{ pressedCard=e.target.closest('[data-deal]'); });
document.addEventListener('pointerup',()=>{ pressedCard=null; });
function endDrag(){
  dragging=pressedCard=null;
  $$('.dragging,.receiving').forEach(x=>x.classList.remove('dragging','receiving'));
}
document.addEventListener('dragstart',e=>{
  const card=pressedCard||e.target.closest('[data-deal]');
  if(!card)return;
  dragging=get('deals',card.dataset.deal);
  e.dataTransfer.effectAllowed='move';
  e.dataTransfer.setData('text/plain',card.dataset.deal);
  card.classList.add('dragging');
});
document.addEventListener('dragover',e=>{
  if(!dragging)return;
  const lane=e.target.closest('[data-stage]');
  $$('.receiving').forEach(el=>el.classList.remove('receiving'));
  if(lane){e.preventDefault();lane.classList.add('receiving');}
});
document.addEventListener('drop',e=>{
  const lane=e.target.closest('[data-stage]');
  if(lane&&dragging){
    e.preventDefault();
    if(dragging.stage!==lane.dataset.stage){
      dragging.stage=lane.dataset.stage;
      const c=contact(dragging.contact);
      if(dragging.stage==='Won') c.status='Customer';
      log(c,'Deal',dragging.title+' · '+dragging.stage+' · '+money(dragging.value));
      save();drawDeals();toast('Deal moved to '+dragging.stage);
    }
  }
  endDrag();
});
document.addEventListener('dragend',endDrag);
render();

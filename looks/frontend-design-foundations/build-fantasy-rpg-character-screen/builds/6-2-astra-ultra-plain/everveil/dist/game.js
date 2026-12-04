'use strict';

const icons = {
  coin:'<path d="m12 2 8.5 5v10L12 22l-8.5-5V7z"/><path d="m12 5.7 5.5 3.2v6.2L12 18.3l-5.5-3.2V8.9z"/><path d="m12 8 2.1 4-2.1 4-2.1-4z"/>',
  settings:'<path d="m9.3 3 .6-1h4.2l.6 2.5 2.1 1.2 2.5-.6 2 3.6-1.8 1.8v2.8l1.8 1.8-2 3.6-2.5-.6-2.1 1.2-.6 2.5H9.9l-.6-2.5-2.1-1.2-2.5.6-2-3.6 1.8-1.8v-2.8L2.7 8.3l2-3.6 2.5.6 2.1-1.2z"/><circle cx="12" cy="11.9" r="3.3"/>',
  compass:'<circle cx="12" cy="12" r="8.2"/><path d="m16.6 7.3-2.9 6.4-6.3 2.9 2.9-6.3zM12 1v3m0 16v3M1 12h3m16 0h3"/>',
  swords:'<path d="m3 2 4.5 1.9L18 14.5l-2.9 2.9L4.4 6.8zM14 18.5l5-5m-2 3 3.7 3.7M19.3 21.5l2.2-2.2M21 2l-4.5 1.9-4.2 4.2m-3.1 3.1L6 14.5l2.9 2.9 3.3-3.3m-7.1-.6 5 5m-3.1-2-3.7 3.7m-.8-.9 2.2 2.2"/>',
  sword:'<path d="m20.5 2-1.8 6.6L8.6 18.5l-3.1-3.1L15.5 5zM4.1 13.8l6.2 6.1M6.8 17.4l-4.4 4.3"/>',
  shield:'<path d="m12 2 8.3 3.7-.6 7c-.4 4-4.4 7.8-7.7 9.3-3.5-1.5-7.4-5.3-7.8-9.4l-.5-6.9z"/><path d="m12 5.3 5 2.2-.4 5c-.2 2.4-2.7 5.4-4.6 6.7z"/>',
  magic:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/><path d="m12 6 1.4 4.6L18 12l-4.6 1.4L12 18z"/>',
  feather:'<path d="M5.3 18.3C4 11 8.8 3.5 20.5 2c-.3 10.8-6.4 17.4-15.2 16.3ZM3.5 22l13-15.6M8 16l5.3-.9m-2.5-2.9 5.2-1.2"/>',
  spirit:'<path d="M12 2c.4 6 6.9 8.1 7.3 13.1.3 3.9-2.6 6.9-7.1 6.9-4.8 0-8-3.4-7.4-7.2.4-2.1 1.9-4.4 3.6-6 .1 2.5 1.2 3.8 2.2 4.3C9.8 9.1 13.4 7.3 12 2Z"/><path d="M12.2 21.7c-2.9-3.9 2.6-5 1.6-8.2 2.8 3.1 3 5.6-1.6 8.2Z"/>',
  luck:'<path d="M12 12C5 12 3.6 7.7 5.6 5.7S12 5 12 12Zm0 0c-.4-7.3 3.6-10.2 6.2-7.7 2.5 2.4.8 6.6-6.2 7.7Zm0 0c7.2-1 10.5 2.8 7.7 6-2.2 2.6-6.8.9-7.7-6ZM12 12c-.3 6.6-4.7 8.9-7.1 6.5C2.5 16 5.2 12.2 12 12Zm0 0c0 3.9-.8 7.1-3 10"/>',
  book:'<path d="M2.2 4.9c3.4-1.6 6.4-1.1 9.8 1.3 3.4-2.4 6.4-2.9 9.8-1.3v13.9c-3.2-1.5-6.4-1.2-9.8 1.1-3.4-2.3-6.6-2.6-9.8-1.1zM12 6.2v13.7"/>',
  arrow:'<path d="m8 4 8 8-8 8"/>',back:'<path d="m16 4-8 8 8 8"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
  diamond:'<path d="m12 2 8 10-8 10-8-10z"/><path d="m12 7 3.7 5-3.7 5-3.7-5z"/>',
  check:'<path d="m4 12.5 5.5 5L20 6"/>',leaf:'<path d="M4 18C1.6 9.6 9.3 5.3 21.5 2.6 20 15.3 14.4 21.3 4 18Zm-1.5 4L17.4 7M9 15l6.7-.9"/>'
};
function icon(name) {
  return '<i data-icon="'+name+'" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+(icons[name]||icons.diamond)+'</svg></i>';
}
document.querySelectorAll('i[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));

const members = [
  {id:'kael',first:'Kael',last:'Ashford',job:'Rune Knight',sigil:'swords',level:32,hp:[2480,2860],mp:[186,240],exp:[18450,24000],stats:[142,118,86,104,92,67],
   origin:'The Northern Marches',bio:'Once a knight of the northern watch, Kael carries the last oath of a vanished order. The runes on his blade first stirred beneath the boughs of the Verdant Reach. He has followed their quiet song ever since.',
   gear:['Oathkeeper','Warden’s Cuirass','Runebound Grips','Verdant Signet'],
   abilities:[['Runic Cleave','swords','Strike','18 MP','Channel an ancient rune through the blade to strike a single foe and break its guard.'],['Aegis Ward','shield','Ward','26 MP','Wrap an ally in a runic ward that softens the next three blows.'],['Verdant Oath','leaf','Support','32 MP','Call on the forest covenant to restore vitality to the entire party.']]},
  {id:'lyra',first:'Lyra',last:'Valenne',job:'Grove Sage',sigil:'leaf',level:31,hp:[1790,1940],mp:[362,420],exp:[14500,22500],stats:[71,83,96,162,147,79],
   origin:'Sylvan Hollow',bio:'Lyra learned the old language by listening to the roots beneath Sylvan Hollow. Now that the eldest trees have fallen silent, she walks beyond the grove to find the voice that called them to sleep.',
   gear:['Briarsteel Blade','Sylvan Mantle','Groveweave Grips','Moonfall Signet'],
   abilities:[['Thornwake','leaf','Spell','20 MP','Wake a tangle of silver thorns beneath a single foe.'],['Moonlit Grace','magic','Healing','30 MP','Gather moonlight to restore one ally’s health.'],['Rootward','shield','Ward','25 MP','Raise a living barrier around the party for two turns.']]},
  {id:'ren',first:'Ren',last:'Corvin',job:'Dusk Ranger',sigil:'feather',level:30,hp:[2030,2250],mp:[161,210],exp:[12080,20800],stats:[119,98,154,73,85,122],
   origin:'The Ashen Coast',bio:'Ren knows every forgotten trail between the Ashen Coast and the emerald wilds. A seal on an old map drew him into the Reach, where the paths shift with the moon and even a ranger must trust his companions.',
   gear:['Nightglass Edge','Duskwatch Jerkin','Wayfarer’s Grips','Starfall Band'],
   abilities:[['Duskcut','sword','Strike','16 MP','Slip behind a foe to land a quick shadow-steeped strike.'],['Windstep','feather','Support','22 MP','Borrow the evening wind to increase the party’s agility.'],['Falcon Sight','compass','Focus','12 MP','Study an enemy to reveal its weaknesses.']]}
];
const slots = [
  {label:'Weapon',art:'sword',stat:0,alt:'Silverthorn',delta:6,description:'A blade balanced for swift, precise cuts.'},
  {label:'Body armor',art:'armor',stat:1,alt:'Sentinel’s Cuirass',delta:8,description:'Layered armor shaped by the smiths of the northern watch.'},
  {label:'Hands',art:'gauntlet',stat:2,alt:'Pathfinder Grips',delta:5,description:'Reinforced gloves with fine stitching at each joint.'},
  {label:'Accessory',art:'ring',stat:4,alt:'Emerald Band',delta:7,description:'A ring set with a stone from the depths of the Verdant Reach.'}
];
const statNames=['Strength','Defense','Agility','Magic','Spirit','Luck'];
const statIcons=['sword','shield','feather','magic','spirit','luck'];
const journal=[
  {name:'Whispers in the Reach',type:'Main quest',text:'Beyond the mossgate, the forest opens around a ruined shrine. The runes carved into its roots match those along Kael’s sword.',objective:'Find the shrine beneath the Elderbough.',region:'The Verdant Reach'},
  {name:'The Keeper’s Offering',type:'Side quest',text:'A grovekeeper at Sylvan Hollow has asked Lyra to bring back a silverleaf sprig. The rare herb grows where moonlight touches running water.',objective:'Gather a silverleaf sprig beside the Moonwell.',region:'Sylvan Hollow'},
  {name:'A Map in Ash',type:'Side quest',text:'An old map marks a watchtower on the Ashen Coast. Ren remembers the tower, but the sigil beside it is unfamiliar.',objective:'Examine the seal at the coastal watchtower.',region:'The Ashen Coast'}
];
const pages=['Character','Abilities','Inventory','Journal'];
let saved={};
try{saved=JSON.parse(localStorage.getItem('everveil-v1'))||{};}catch{}
let memberIndex=0,page='Character',inventoryFilter=-1,questIndex=0,noticeTimer;
const preferences={motion:saved.motion!==false,hints:saved.hints!==false};
const loadouts=members.map((m,i)=>slots.map((s,j)=>saved.equipment?.[i]?.[j]===1?1:0));
const signatures=members.map((m,i)=>[0,1,2].includes(saved.signatures?.[i])?saved.signatures[i]:0);
let trackedQuest=[0,1,2].includes(saved.trackedQuest)?saved.trackedQuest:0;
const main=document.getElementById('main-content'),dialog=document.getElementById('dialog'),modal=document.getElementById('dialog-content');
const member=()=>members[memberIndex], fmt=n=>n.toLocaleString('en-US');
function persist(){try{localStorage.setItem('everveil-v1',JSON.stringify({...preferences,equipment:loadouts,signatures,trackedQuest}));}catch{}}
function applyPreferences(){document.body.classList.toggle('no-motion',!preferences.motion);document.body.classList.toggle('hide-hints',!preferences.hints);}
function gearName(s,v){return v?slots[s].alt:member().gear[s];}
function statValue(i){let value=member().stats[i];slots.forEach((s,j)=>{if(s.stat===i&&loadouts[memberIndex][j])value+=s.delta;});return value;}
function heading(label){return '<h2 class="section-title">'+label+'<span class="rule" aria-hidden="true"></span></h2>';}
function eyebrow(label){return '<div class="eyebrow"><span class="star" aria-hidden="true">✧</span>'+label+'</div>';}
function row(name,value,symbol){return '<div class="stat"><dt>'+icon(symbol)+name+'</dt><dd>'+value+'</dd></div>';}
function bar(values){return '<div class="bar" aria-hidden="true"><b style="width:'+Math.round(values[0]/values[1]*100)+'%"></b></div>';}
function vitals(label,values){return '<div class="vit '+label.toLowerCase()+'"><div class="bar-label"><span class="label">'+label+'</span><span><strong>'+fmt(values[0])+'</strong> / '+fmt(values[1])+'</span></div>'+bar(values)+'</div>';}
function gearImg(s,extra=''){return '<img class="gear-image '+extra+'" src="assets/item-'+slots[s].art+'.webp" alt="">';}
function gearCard(s){const slot=slots[s],name=gearName(s,loadouts[memberIndex][s]);return '<button class="gear-card" data-slot="'+s+'" aria-label="Change '+slot.label.toLowerCase()+', '+name+'">'+gearImg(s)+'<span class="gear-copy"><span class="slot">'+slot.label+'</span><span class="gear-name">'+name+'</span></span><span class="row-arrow">'+icon('arrow')+'</span></button>';}
function party(){return '<div class="party-members">'+members.map((m,i)=>'<button class="party-pick" aria-pressed="'+(i===memberIndex)+'" data-member="'+i+'" aria-label="Select '+m.first+' '+m.last+'"><img src="assets/'+m.id+'-face.webp" alt=""><span>'+m.first+'</span></button>').join('')+'</div>';}
function character(){
 const m=member();
 return '<section class="character-view" aria-label="Character overview"><div class="profile">'+eyebrow('Character overview')+
 '<h1 class="name"><span>'+m.first+'</span><span>'+m.last+'</span></h1><div class="class-line">'+icon(m.sigil)+m.job+'</div>'+
 '<div class="progress-block"><div class="level"><small>LV.</small>'+m.level+'</div><div class="experience"><div class="bar-label"><span class="label">EXP</span><span>'+fmt(m.exp[0])+' / '+fmt(m.exp[1])+'</span></div>'+bar(m.exp)+'</div></div>'+
 '<div class="vitals">'+vitals('HP',m.hp)+vitals('MP',m.mp)+'</div><section class="attributes">'+heading('Attributes')+'<dl>'+statNames.map((n,i)=>row(n,statValue(i),statIcons[i])).join('')+'</dl></section></div>'+
 '<div class="story-wrap"><button class="story-button" data-action="bio">'+icon('book')+'Character story</button></div>'+
 '<aside class="loadout"><section>'+heading('Equipment')+'<div class="equipment-list">'+slots.map((_,i)=>gearCard(i)).join('')+'</div></section><section class="party-block">'+heading('Active party')+party()+'</section></aside></section>';
}
function selector(){return '<div class="member-select"><button class="icon-button" data-cycle="-1" aria-label="Previous character">'+icon('back')+'</button><img src="assets/'+member().id+'-face.webp" alt=""><span>'+member().first+'</span><button class="icon-button" data-cycle="1" aria-label="Next character">'+icon('arrow')+'</button></div>';}
function pageStart(kicker,hasMember=true){return '<section class="secondary-view">'+eyebrow(kicker)+'<div class="page-header"><h1>'+page+'</h1>'+(hasMember?selector():'')+'</div>';}
function inventory(){
 const filter=['All items',...slots.map(s=>s.label)].map((n,i)=>'<button class="tab" data-filter="'+(i-1)+'" aria-pressed="'+(inventoryFilter===i-1)+'">'+n+'</button>').join('');
 const items=slots.map((s,i)=> inventoryFilter!==-1&&inventoryFilter!==i?'':[0,1].map(v=>'<button class="inventory-card" data-item="'+i+'" data-variant="'+v+'">'+gearImg(i)+'<span><span class="slot">'+s.label+'</span><span class="gear-name">'+gearName(i,v)+'</span><span class="item-state">'+(loadouts[memberIndex][i]===v?'Equipped':'Available')+'</span></span><span class="row-arrow">'+icon('arrow')+'</span></button>').join('')).join('');
 return pageStart('Party equipment')+'<div class="tabs" aria-label="Equipment filters">'+filter+'</div><div class="catalog">'+items+'</div></section>';
}
function abilities(){return pageStart(member().job)+'<div class="ability-grid">'+member().abilities.map((a,i)=>'<button class="ability-card" data-ability="'+i+'"><span class="ability-glyph">'+icon(a[1])+'</span><span class="slot">'+a[2]+' · '+a[3]+'</span><h2>'+a[0]+'</h2><p>'+a[4]+'</p><span class="item-state">'+(signatures[memberIndex]===i?'✧ Signature ability':'View ability')+'</span></button>').join('')+'</div></section>';}
function questJournal(){const q=journal[questIndex];return pageStart('Field records',false)+'<div class="journal-layout"><div class="quest-list">'+journal.map((x,i)=>'<button class="journal-tab" aria-pressed="'+(questIndex===i)+'" data-quest="'+i+'"><span class="slot">'+x.type+'</span>'+x.name+'</button>').join('')+'</div><article class="journal-entry"><span class="slot">'+q.region+'</span><h2>'+q.name+'</h2><p>'+q.text+'</p><h3>Current objective</h3><p class="objective">'+icon('diamond')+q.objective+'</p><button class="primary" data-action="track" '+(trackedQuest===questIndex?'disabled':'')+'>'+icon(trackedQuest===questIndex?'check':'compass')+(trackedQuest===questIndex?'Quest tracked':'Track quest')+'</button></article></div></section>';}
function render(){
 const m=member();
 const active=document.activeElement;const focusKey=active?.closest('#main-content')?['member','cycle','filter','quest','slot','ability','item','action'].find(k=>active.dataset?.[k]!==undefined):undefined;
 document.querySelectorAll('[data-page]').forEach(b=>{if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 document.title='Everveil Chronicles · '+page;
 document.querySelector('.scene').classList.toggle('alternate',memberIndex!==0);
 document.getElementById('companion').style.backgroundImage=memberIndex===0?'none':'url(assets/'+m.id+'.webp)';
 main.innerHTML=page==='Character'?character():page==='Inventory'?inventory():page==='Abilities'?abilities():questJournal();
 if(focusKey){let selector='[data-'+focusKey+'="'+active.dataset[focusKey]+'"]';if(active.dataset.variant!==undefined)selector+='[data-variant="'+active.dataset.variant+'"]';main.querySelector(selector)?.focus({preventScroll:true});}
}
function changePage(p){if(!pages.includes(p))return;page=p;render();window.scrollTo(0,0);}
function cycle(n){memberIndex=(memberIndex+n+members.length)%members.length;render();}
function showDialog(content){modal.innerHTML=content;dialog.setAttribute('aria-labelledby','modal-title');if(!dialog.open)dialog.showModal();}
function setNotice(message){const el=document.getElementById('notice');el.textContent=message;el.classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('visible'),2000);}
function gearDialog(s){
 const slot=slots[s],v=loadouts[memberIndex][s];
 showDialog(eyebrow(slot.label)+gearImg(s,'item-detail-image')+'<h2 id="modal-title">'+gearName(s,v)+'</h2><p>'+slot.description+'</p><dl class="modal-stats">'+row(statNames[slot.stat],statValue(slot.stat),statIcons[slot.stat])+'</dl><h3>Choose equipment</h3><div class="choice-list">'+[0,1].map(n=>'<button class="choice" data-equip="'+s+'" data-variant="'+n+'" aria-pressed="'+(v===n)+'">'+gearName(s,n)+'<small>'+(v===n?'Equipped':(n?'+':'−')+slot.delta+' '+statNames[slot.stat])+'</small></button>').join('')+'</div>');
}
function itemDialog(s,v){
 const slot=slots[s],equipped=loadouts[memberIndex][s]===v;
 showDialog(eyebrow(slot.label)+gearImg(s,'item-detail-image')+'<h2 id="modal-title">'+gearName(s,v)+'</h2><p>'+slot.description+'</p><dl class="modal-stats">'+row(statNames[slot.stat],member().stats[slot.stat]+(v?slot.delta:0),statIcons[slot.stat])+'</dl><button class="primary" data-equip="'+s+'" data-variant="'+v+'" '+(equipped?'disabled':'')+'>'+icon(equipped?'check':'swords')+(equipped?'Equipped by '+member().first:'Equip on '+member().first)+'</button>');
}
function bioDialog(){const m=member();showDialog('<img class="portrait-bio" src="assets/'+m.id+'-face.webp" alt="">'+eyebrow('Character story')+'<h2 id="modal-title">'+m.first+' '+m.last+'</h2><p>'+m.bio+'</p><h3>Homeland</h3><p>'+m.origin+'</p>');}
function abilityDialog(i){const a=member().abilities[i],selected=signatures[memberIndex]===i;showDialog('<span class="ability-glyph">'+icon(a[1])+'</span><h2 id="modal-title">'+a[0]+'</h2><span class="slot">'+a[2]+' · '+a[3]+'</span><p>'+a[4]+'</p><button class="primary" data-signature="'+i+'" '+(selected?'disabled':'')+'>'+icon(selected?'check':'magic')+(selected?'Signature ability':'Set signature ability')+'</button>');}
function settingsDialog(){showDialog(eyebrow('Game menu')+'<h2 id="modal-title">Settings</h2>'+[['motion','Ambient animation'],['hints','Keyboard hints']].map(([k,name])=>'<button class="setting" role="switch" aria-checked="'+preferences[k]+'" data-pref="'+k+'">'+name+'<span class="toggle" aria-hidden="true"></span></button>').join(''));}
document.getElementById('navigation').innerHTML=pages.map(p=>'<button class="nav-item" data-page="'+p+'">'+p+'</button>').join('');
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b){if(e.target===dialog)dialog.close();return;}
 const d=b.dataset;
 if(d.page)changePage(d.page);
 else if(d.member!==undefined){memberIndex=Number(d.member);render();}
 else if(d.cycle)cycle(Number(d.cycle));
 else if(d.filter!==undefined){inventoryFilter=Number(d.filter);render();}
 else if(d.quest!==undefined){questIndex=Number(d.quest);render();}
 else if(d.slot!==undefined)gearDialog(Number(d.slot));
 else if(d.item!==undefined)itemDialog(Number(d.item),Number(d.variant));
 else if(d.equip!==undefined){const s=Number(d.equip),v=Number(d.variant);loadouts[memberIndex][s]=v;persist();dialog.close();render();setNotice(gearName(s,v)+' equipped');}
 else if(d.ability!==undefined)abilityDialog(Number(d.ability));
 else if(d.signature!==undefined){signatures[memberIndex]=Number(d.signature);persist();dialog.close();render();setNotice('Signature ability updated');}
 else if(d.action==='bio')bioDialog();
 else if(d.action==='track'){trackedQuest=questIndex;persist();render();setNotice('Quest tracked');}
 else if(b.id==='settings')settingsDialog();
 else if(d.pref){preferences[d.pref]=!preferences[d.pref];persist();applyPreferences();b.setAttribute('aria-checked',String(preferences[d.pref]));}
 else if(b.classList.contains('close'))dialog.close();
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||dialog.open||e.repeat)return;
 const k=e.key.toLowerCase();
 if(k==='q'||k==='e'){if(page!=='Journal')cycle(k==='q'?-1:1);}
 else if(k==='i')changePage('Inventory');
 else if(k==='j')changePage('Journal');
 else if(k==='escape'&&page!=='Character')changePage('Character');
});
document.querySelector('.motes').innerHTML=[[35,19],[37,70],[58,29],[63,54],[61,74],[42,44],[31,78],[70,14],[66,64],[49,75],[26,45]].map(([x,y],i)=>'<b style="left:'+x+'%;top:'+y+'%;animation-delay:-'+i*1.37+'s"></b>').join('');
applyPreferences();
render();

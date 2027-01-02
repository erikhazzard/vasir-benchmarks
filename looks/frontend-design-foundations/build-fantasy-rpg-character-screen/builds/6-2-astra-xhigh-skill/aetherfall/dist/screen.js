const iconPaths = {
  character: '<circle cx="12" cy="7.2" r="3.5"/><path d="M5 21v-2.2c0-3.3 3-5.6 7-5.6s7 2.3 7 5.6V21z"/>',
  bag: '<path d="M5 8.5h14l1.3 12h-17zM8.5 9V6a3.5 3.5 0 0 1 7 0v3M5 13h14M10 12v3h4v-3"/>',
  book: '<path d="M12 6c-3-2-6-2.4-10-1.6V19c4-1 7-.6 10 1.4 3-2 6-2.4 10-1.4V4.4c-4-.8-7-.4-10 1.6zm0 0v14"/>',
  coins: '<ellipse cx="11" cy="7" rx="7" ry="3"/><path d="M4 7v4c0 1.7 3.2 3 7 3 2.1 0 4-.4 5.2-1M4 11v4c0 1.7 3.2 3 7 3M18 7v4M13 16c3.9.7 7.5-.5 8-2.2v3.7c-.3 1.7-3.9 3.1-8 2.5"/>',
  "sound-off": '<path d="M3 9h4l5-4v14l-5-4H3zm14 1 4 4m0-4-4 4"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  "crossed-swords": '<path d="m4 3 4 1 11 13-2 2L5 7zm16 0-4 1-4 5m-3 4-4 4 2 2 4-5M3 15l6 6m6-6 6 6M3 21l3-3m12 0 3 3"/>',
  sword: '<path d="m20.5 3-1 5-11 11-3-3 11-11zM3 14l7 7m-4-4-4 4"/>',
  overview: '<path d="M12 2 22 12 12 22 2 12zM12 6l6 6-6 6-6-6z"/>',
  sparkles: '<path d="M11 3c.8 5 2.5 7.5 7 9-4.5 1.5-6.2 4-7 9-.8-5-2.5-7.5-7-9 4.5-1.5 6.2-4 7-9zM19 2v5m-2.5-2.5h5"/>',
  feather: '<path d="M4 21 17 8M8 17c-2.7-3-1.4-6.6 1.8-10 3.7-4 8.5-4.4 11.1-4.1-.1 6.2-4.6 15.8-12.9 14.1zM10 14h5"/>',
  shield: '<path d="M12 2c3.1 2.4 6.2 3.3 9 3.6-.3 7.5-2.5 11.9-9 16.1-6.5-4.2-8.7-8.6-9-16.1 2.8-.3 6-1.2 9-3.6zM12 6v11"/>',
  spirit:'<path d="M12 2c1 5 7 7.1 7 12a7 7 0 0 1-14 0c0-2.8 1.7-5 3.4-7 .2 3 1.3 4.5 2.4 5.5C13 10 14 7.2 12 2z"/>',
  agility:'<path d="m12 2-8 12h6l-1 8 11-14h-7l2-6z"/>',
  luck:'<path d="M11.8 12c-1.2-7.4-6.3-8.8-7.3-4.6-2.7 3.3 1.2 6 7.3 4.6zm.4 0C13.4 4.6 18.5 3.2 19.5 7.4c2.7 3.3-1.2 6-7.3 4.6zM12 12c-6.7-.2-9.2 4.5-5.5 6.5 2.9 2.5 6.1-1 5.5-6.5zm.1.1 4 9"/>',
  magic:'<path d="m11.5 2 6.4 9.7-6.4 10.1L5 11.7zM11.5 2v19M5 11.7h13"/>',
  star:'<path d="M12 2.5c1.3 6.1 3.5 8.3 9.5 9.5-6 1.2-8.2 3.4-9.5 9.5C10.8 15.4 8.5 13.2 2.5 12c6-1.2 8.3-3.4 9.5-9.5z"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>', arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  compass:'<circle cx="12" cy="12" r="8"/><path d="m16 8-2.3 5.7L8 16l2.3-5.7zM12 1v3m0 16v3M1 12h3m16 0h3"/>',
  pin:'<path d="M19 9c0 4.8-7 12-7 12S5 13.8 5 9a7 7 0 0 1 14 0z"/><circle cx="12" cy="9" r="2.3"/>',
  close:'<path d="m5 5 14 14m0-14L5 19"/>',check:'<path d="m4 12 5 5L20 6"/>',
  moon:'<path d="M18.5 16.5A8.9 8.9 0 0 1 9 4a8.7 8.7 0 1 0 9.5 12.5z"/>'
};
function icon(name) {
  return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[name] || iconPaths.star}</svg>`;
}
document.querySelectorAll("[data-symbol]").forEach(holder => { holder.outerHTML = icon(holder.dataset.symbol); });

const slots = {weapon:"Weapon", armor:"Body armor", cloak:"Mantle", charm:"Accessory"};
const items = [
  {id:"dawnbreaker",slot:"weapon",name:"Dawnbreaker",type:"Runic longsword",art:"weapon",stats:{Attack:38,Magic:8},lore:"A line of pale fire still runs along the blade Caelan carried out of the burning capital."},
  {id:"argent",slot:"armor",name:"Argent Cuirass",type:"Plate armor",art:"armor",stats:{Defense:32,Spirit:5},lore:"Silver plates etched with the names of the twelve gates of the old city."},
  {id:"warden",slot:"cloak",name:"Warden’s Mantle",type:"Knight’s cloak",art:"cloak",stats:{Spirit:14,Agility:4},lore:"The weathered blue of the royal wardens. Its gold thread has outlasted the kingdom it once proclaimed."},
  {id:"compass",slot:"charm",name:"Astral Compass",type:"Starbound relic",art:"charm",stats:{Magic:12,Luck:10},lore:"The needle points toward the nearest ember of the Astral Flame."},
  {id:"thorn",slot:"weapon",name:"Thornsteel Saber",type:"Light saber",art:"alt-weapon",stats:{Attack:30,Agility:14},lore:"A ranger’s slim, leaf-shaped blade, light enough to draw before an arrow leaves the string."},
  {id:"ranger",slot:"armor",name:"Ranger’s Jerkin",type:"Leather armor",art:"alt-armor",stats:{Defense:20,Agility:12},lore:"Supple leather from the forest marches, fitted with quiet bronze buckles."},
  {id:"wayfarer",slot:"cloak",name:"Wayfarer’s Cloak",type:"Travel cloak",art:"alt-cloak",stats:{Agility:13,Luck:5},lore:"A green wool cloak worn smooth by seasons on the north road."},
  {id:"sunstone",slot:"charm",name:"Sunstone Locket",type:"Solar relic",art:"alt-charm",stats:{Spirit:16,Luck:6},lore:"An amber sun caught in a bronze setting. It stays warm even in the shadow of the Keep."}
];
const arts = [
  {id:"severance",name:"Astral Severance",symbol:"crossed-swords",cost:28,type:"Offensive art",description:"Channel starlight through the blade for a sweeping strike that pierces an enemy’s guard."},
  {id:"ward",name:"Moonveil Ward",symbol:"moon",cost:20,type:"Defensive art",description:"Draw a lunar ward around the party, softening incoming magic for three turns."},
  {id:"ember",name:"Ember Reprise",symbol:"spirit",cost:24,type:"Restorative art",description:"Call on an ember of the ancient oath to restore one ally’s health over three turns."}
];
const baseStats = {Attack:88,Defense:66,Magic:64,Spirit:53,Agility:86,Luck:38};
const statIcons = {Attack:"sword",Defense:"shield",Magic:"magic",Spirit:"spirit",Agility:"agility",Luck:"luck"};
const tabs = ["overview","equipment","abilities","biography"];
const byId = id => document.getElementById(id);
const findItem = id => items.find(item => item.id === id);
const saveKey = "aetherfall.dossier.v1";
const defaultGear = {weapon:"dawnbreaker",armor:"argent",cloak:"warden",charm:"compass"};
function loadCharacter() {
  let saved;
  try {saved = JSON.parse(localStorage.getItem(saveKey)) || {};} catch {saved = {};}
  const gear = {...defaultGear};
  for (const slot of Object.keys(slots)) {
    const item = findItem(saved.gear?.[slot]);
    if (item?.slot === slot) gear[slot] = item.id;
  }
  return {gear, art:arts.some(art=>art.id===saved.art) ? saved.art : arts[0].id, sound:saved.sound===true};
}
const state = loadCharacter();
let inventoryFilter = "all";
let currentPage = "character";
let currentTab = "overview";
let dialogSelection;
let returnFocus;
let lastInput = "pointer";
let audioContext;
let noticeTimer;
function persist() {
  try {localStorage.setItem(saveKey,JSON.stringify(state));return true;} catch {return false;}
}
function announce(message) {
  byId("notice").textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(()=>{byId("notice").textContent="";},3000);
}
function playNote(frequency=523.25) {
  if (!state.sound) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    audioContext ||= new Audio();
    if(audioContext.state==="suspended") audioContext.resume().catch(()=>{});
    const oscillator=audioContext.createOscillator(), gain=audioContext.createGain(), now=audioContext.currentTime;
    oscillator.type="sine";oscillator.frequency.value=frequency;
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.18);
    oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(now);oscillator.stop(now+.2);
  } catch {}
}
function updateSound() {
  const button=byId("sound-control");
  const label=(state.sound?"Disable":"Enable")+" menu sounds";
  button.setAttribute("aria-pressed",String(state.sound));
  button.setAttribute("aria-label",label);button.title=label;button.innerHTML=icon(state.sound?"sound":"sound-off");
}
function statsFor(gear) {
  const totals={...baseStats};
  for(const id of Object.values(gear)) {
    for(const [stat,bonus] of Object.entries(findItem(id).stats)) totals[stat]+=bonus;
  }
  return totals;
}
function heading(text) {
  return `<h2 class="section-title">${text}<span class="section-title__line" aria-hidden="true"></span></h2>`;
}
function meter(short,long,current,max) {
  const format=value=>value.toLocaleString("en-US");
  return `<div class="vital-meter"><div class="vital-meter__label"><span class="vital-meter__type"><span class="vital-meter__short">${short}</span><span class="vital-meter__long">${long}</span></span><span class="vital-meter__value">${format(current)} <span class="vital-meter__max">/ ${format(max)}</span></span></div><div class="vital-meter__track" role="meter" aria-label="${long}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${current}"><span class="vital-meter__fill vital-meter__fill--${short.toLowerCase()}" style="width:${current/max*100}%"></span></div></div>`;
}
function gearRow(item) {
  return `<button class="gear-row" data-item="${item.id}" aria-label="Inspect ${item.name}, ${slots[item.slot]}"><img class="gear-row__art" alt="" src="assets/${item.art}.webp" width="44" height="44"><span><span class="gear-row__slot">${slots[item.slot]}</span><span class="gear-row__name">${item.name}</span></span><span class="gear-row__arrow">${icon("chevron")}</span></button>`;
}
function overviewPanel() {
  const totals = statsFor(state.gear);
  const attributes=Object.entries(totals).map(([name,value])=>`<div class="attribute-list__row"><dt class="attribute-list__label">${icon(statIcons[name])}${name}</dt><dd class="attribute-list__value">${value}</dd></div>`).join("");
  return `<div class="character-overview"><section class="overview-section">${heading("Vital statistics")}${meter("HP","Health",2480,2640)}${meter("MP","Mana",186,220)}${meter("EXP","Experience",7420,10000)}<p class="level-progress">${icon("star")}2,580 EXP to level 33</p></section><section class="overview-section">${heading("Attributes")}<dl class="attribute-list">${attributes}</dl></section><section class="overview-section">${heading("Equipped gear")}<div class="gear-list">${Object.values(state.gear).map(id=>gearRow(findItem(id))).join("")}</div></section></div>`;
}
function itemTile(item) {
  const equipped=state.gear[item.slot]===item.id;
  return `<button class="item-tile" data-item="${item.id}"><img class="item-tile__art" src="assets/${item.art}.webp" alt="" width="160" height="128"><span class="item-tile__slot">${slots[item.slot]}</span><span class="item-tile__name">${item.name}</span><span class="item-tile__state">${equipped ? icon("check")+"Equipped" : "Inspect gear "+icon("arrow")}</span></button>`;
}
function equipmentPanel() {
  return `<div class="panel-heading"><h2 class="panel-heading__title">Current loadout</h2><span class="panel-heading__meta">4 slots equipped</span></div><div class="equipment-grid">${Object.values(state.gear).map(id=>itemTile(findItem(id))).join("")}</div>`;
}
function abilitiesPanel() {
  return `<div class="panel-heading"><h2 class="panel-heading__title">Rune arts</h2><span class="panel-heading__meta">1 signature art attuned</span></div><div class="arts-list">${arts.map(art=>{
    const active=state.art===art.id;
    return `<article class="rune-art"><span class="rune-art__mark">${icon(art.symbol)}</span><h3 class="rune-art__name">${art.name}</h3><p class="rune-art__cost">${art.cost} MP · ${art.type}</p><p class="rune-art__text">${art.description}</p><button class="rune-art__action${active?" is-attuned":""}" data-art="${art.id}" aria-pressed="${active}" ${active?"disabled":""}>${active?icon("check")+"Attuned":"Attune art"}</button></article>`;
  }).join("")}</div>`;
}
function biographyPanel() {
  return `<div class="character-story"><article>${heading("An oath in ashes")}<p class="character-story__text">On the night the capital fell, Caelan carried a single ember from the royal sanctuary. The order that trained him scattered. The blue mantle across his shoulders is all that remains of his rank.</p><p class="character-story__text">At Northwatch Keep, an old star chart marks a second sanctuary beyond the pass. For the first time in years, his compass has begun to turn.</p></article><dl class="story-facts"><div class="story-facts__fact"><dt class="story-facts__label">Homeland</dt><dd>Aurel, the fallen capital</dd></div><div class="story-facts__fact"><dt class="story-facts__label">Allegiance</dt><dd>Order of the Veil</dd></div><div class="story-facts__fact"><dt class="story-facts__label">Affinity</dt><dd>Astral flame</dd></div></dl></div>`;
}
function inventoryPage() {
  const filtered=items.filter(item=>inventoryFilter==="all"||item.slot===inventoryFilter);
  return `<p class="dossier-label"><span class="dossier-label__rule"></span>Party supplies</p><h1 class="archive-heading">Inventory</h1><div class="archive-toolbar"><div class="archive-filters" role="group" aria-label="Filter equipment">${Object.entries({all:"All gear",...slots}).map(([slot,name])=>`<button class="archive-filters__button${slot===inventoryFilter?" is-current":""}" data-filter="${slot}" aria-pressed="${slot===inventoryFilter}">${name}</button>`).join("")}</div><span class="archive-count">${filtered.length} items</span></div><div class="equipment-grid">${filtered.map(itemTile).join("")}</div>`;
}
function journalPage() {
  return `<p class="dossier-label"><span class="dossier-label__rule"></span>Journey journal</p><h1 class="archive-heading">The Hollow Crown</h1><details class="journal-entry" open><summary class="journal-entry__title">Chapter IV · Northwatch Keep</summary><p class="journal-entry__copy">The compass stirred as we crossed the northern gate. In the keep’s observatory, a map of the old sanctuaries waits beneath a century of dust.</p><p class="journal-entry__objective">${icon("compass")}Current objective · Find the star chart in the observatory.</p></details><details class="journal-entry"><summary class="journal-entry__title">Chapter III · The Ashen Road</summary><p class="journal-entry__copy">Beyond the blackened orchards, a solitary watchtower still kept its fire. The keeper knew the mark on my mantle and gave me the northern passkey.</p><p class="journal-entry__objective">${icon("check")}Recovered the northern passkey.</p></details><details class="journal-entry"><summary class="journal-entry__title">Chapter II · The Silent Vale</summary><p class="journal-entry__copy">A bell beneath the ruined chapel rang without a hand to stir it. In the crypt, we found the compass exactly where the last warden left it.</p><p class="journal-entry__objective">${icon("check")}Recovered the Astral Compass.</p></details>`;
}
function renderPage() {
  const [route,tab]=location.hash.slice(1).split("/");
  currentPage=["inventory","journal"].includes(route)?route:"character";
  currentTab=tabs.includes(tab)?tab:"overview";
  const character=currentPage==="character";
  byId("character-page").hidden=!character;
  byId("archive-page").hidden=character;
  document.querySelectorAll("[data-page]").forEach(link=>{
    const selected=link.dataset.page===currentPage;
    link.classList.toggle("is-current",selected);
    if(selected)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
  });
  if(character) {
    document.querySelectorAll("[data-tab]").forEach(button=>{
      const active=button.dataset.tab===currentTab;
      button.classList.toggle("is-current",active);button.setAttribute("aria-selected",String(active));button.tabIndex=active?0:-1;
    });
    const panel=byId("dossier-panel");panel.setAttribute("aria-labelledby","tab-"+currentTab);
    panel.innerHTML=({overview:overviewPanel,equipment:equipmentPanel,abilities:abilitiesPanel,biography:biographyPanel})[currentTab]();
  } else {byId("archive-page").innerHTML=currentPage==="inventory"?inventoryPage():journalPage();}
  document.title="Aetherfall · "+({character:"Character Dossier",inventory:"Inventory",journal:"Journey Journal"})[currentPage];
}
function renderDialog() {
  const selected=findItem(dialogSelection), equipped=findItem(state.gear[selected.slot]), unchanged=selected.id===equipped.id;
  const before=statsFor(state.gear),after=statsFor({...state.gear,[selected.slot]:selected.id});
  const keys=Object.keys(baseStats).filter(stat=>(stat in selected.stats)||(stat in equipped.stats));
  const comparison=keys.map(stat=>{
    const delta=after[stat]-before[stat];
    const outcome=delta===0 ? String(before[stat]) : `${before[stat]} ${icon("arrow")} <span class="compare-stats__${delta>0?"gain":"loss"}">${after[stat]} (${delta>0?"+":""}${delta})</span>`;
    return `<div class="compare-stats__row"><span>${stat}</span><span class="compare-stats__change">${outcome}</span></div>`;
  }).join("");
  byId("dialog-body").innerHTML=`<div class="dialog-topline"><span class="dossier-label"><span class="dossier-label__rule"></span>${slots[selected.slot]}</span><button type="button" class="dialog-close" data-close aria-label="Close equipment details">${icon("close")}</button></div><div class="item-detail__hero"><img class="item-detail__image" src="assets/${selected.art}.webp" alt=""><div><h2 class="item-detail__title" id="dialog-title">${selected.name}</h2><p class="item-detail__detail">${selected.type}</p></div></div><p class="item-detail__lore">${selected.lore}</p><fieldset class="item-options"><legend class="item-options__legend">Choose ${slots[selected.slot].toLowerCase()}</legend>${items.filter(item=>item.slot===selected.slot).map(item=>`<label class="item-options__choice"><input class="item-options__radio" type="radio" name="gear-choice" value="${item.id}" ${item.id===selected.id?"checked":""}>${item.name}${item.id===equipped.id?'<span class="item-options__state">Equipped</span>':""}</label>`).join("")}</fieldset><div class="compare-stats" aria-label="Character attributes after equipping">${comparison}</div><button class="primary-action" type="button" data-equip ${unchanged?"disabled":""}>${unchanged?icon("check")+"Currently equipped":"Equip "+selected.name}</button>`;
}
function openItem(trigger) {
  const dialog=byId("item-dialog");
  returnFocus={id:trigger.dataset.item,slot:findItem(trigger.dataset.item).slot};
  dialogSelection=trigger.dataset.item;renderDialog();
  dialog.classList.toggle("is-opening",lastInput==="pointer");dialog.showModal();
  dialog.querySelector("[data-close]").focus({preventScroll:true});playNote(587.33);
}
document.addEventListener("pointerdown",()=>{lastInput="pointer";});
document.addEventListener("keydown",event=>{
  lastInput="keyboard";
  const target=event.target.closest("[data-tab]");
  if(!target||!["ArrowRight","ArrowLeft","Home","End"].includes(event.key))return;
  event.preventDefault();
  const index=tabs.indexOf(target.dataset.tab);
  const next=event.key==="Home"?0:event.key==="End"?tabs.length-1:(index+(event.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;
  byId("tab-"+tabs[next]).focus();location.hash="character/"+tabs[next];
});
document.addEventListener("click",event=>{
  const target=event.target.closest("button, a");
  if(!target)return;
  if(target.dataset.item){openItem(target);return;}
  if(target.dataset.tab){playNote(440);location.hash="character/"+target.dataset.tab;return;}
  if(target.dataset.filter){inventoryFilter=target.dataset.filter;renderPage();document.querySelector(`[data-filter="${inventoryFilter}"]`).focus({preventScroll:true});return;}
  if(target.dataset.art){state.art=target.dataset.art;const saved=persist();playNote(698.46);renderPage();byId("tab-abilities").focus({preventScroll:true});announce(arts.find(art=>art.id===state.art).name+" attuned"+(saved?".":" for this visit."));return;}
  if(target.hasAttribute("data-equip")){
    const item=findItem(dialogSelection);state.gear[item.slot]=item.id;const saved=persist();
    playNote(783.99);renderPage();byId("item-dialog").close();announce(item.name+" equipped"+(saved?".":" for this visit."));return;
  }
  if(target.hasAttribute("data-close")){byId("item-dialog").close();return;}
  if(target===byId("sound-control")){state.sound=!state.sound;persist();updateSound();playNote();return;}
  if(target.dataset.page)playNote(440);
});
byId("item-dialog").addEventListener("change",event=>{
  if(event.target.name!=="gear-choice")return;
  dialogSelection=event.target.value;renderDialog();
  byId("item-dialog").querySelector("input:checked").focus({preventScroll:true});playNote(493.88);
});
byId("item-dialog").addEventListener("click",event=>{
  if(event.target!==byId("item-dialog"))return;
  const rect=event.target.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)event.target.close();
});
byId("item-dialog").addEventListener("close",()=>{
  if(!returnFocus)return;
  const container=currentPage==="character"?byId("dossier-panel"):byId("archive-page");
  const trigger=container.querySelector(`[data-item="${returnFocus.id}"]`)||container.querySelector(`[data-item="${state.gear[returnFocus.slot]}"]`);
  trigger?.focus({preventScroll:true});returnFocus=null;
});
window.addEventListener("hashchange",()=>{if(byId("item-dialog").open)byId("item-dialog").close();renderPage();});
updateSound();renderPage();


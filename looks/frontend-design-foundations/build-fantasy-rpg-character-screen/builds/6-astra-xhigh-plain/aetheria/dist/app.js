const $ = (selector) => document.querySelector(selector);
const icons = {
  crystal:'<path d="m12 2 7 9-7 11-7-11Z"/><path d="m12 2-2 9 2 11 2-11Zm-7 9h14"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5Zm-4-7v2m0 18v2M1 12h2m18 0h2"/>',
  person:'<circle cx="12" cy="7" r="3"/><path d="M6 21v-5a6 6 0 0 1 12 0v5M4 21h16"/>',
  people:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',
  bag:'<path d="M5 7h14l1 14H4ZM8 7V5a4 4 0 0 1 8 0v2m-8 4h8"/>',
  book:'<path d="M3 3h6a4 4 0 0 1 3 2 4 4 0 0 1 3-2h6v16h-6a4 4 0 0 0-3 2 4 4 0 0 0-3-2H3Zm9 2v16M6 7h3m6 0h3M6 11h3m6 0h3"/>',
  settings:'<path d="m9 3 1-2h4l1 2 3 2 3 1v4l-2 2 2 2v4l-3 1-3 2-1 2h-4l-1-2-3-2-3-1v-4l2-2-2-2V6l3-1Z" transform="translate(1 1) scale(.9)"/><circle cx="12" cy="12" r="3"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  swords:'<path d="m3 2 6 3 10 13-2 2L4 7Zm18 0-6 3-2 3m-3 4-5 6 2 2 5-5M3 16l5 5m8-5 5 5M3 22l3-3m12 0 3 3"/>',
  sword:'<path d="m20 2-2 7L9 18l-3-3 9-10Z" fill="currentColor" fill-opacity=".12"/><path d="m20 2-12 14m-4-4 8 8M5 17l-3 3 2 2 3-3m-5-1 4 4"/>',
  shield:'<path d="m12 2 8 3v7c0 5-8 10-8 10S4 17 4 12V5Z" fill="currentColor" fill-opacity=".08"/><path d="m12 5 5 2v5c0 3-5 7-5 7s-5-4-5-7V7Zm0 0v14m-5-8h10"/>',
  helm:'<path d="M5 13V9a7 7 0 0 1 14 0v4l2 5-5 4-4-3-4 3-5-4Zm7-11v17m-7-6 5 2m4 0 5-2M7 7l5-2 5 2" fill="currentColor" fill-opacity=".06"/>',
  armor:'<path d="m7 3 5 3 5-3 5 5-4 4-2-1 2 10H6l2-10-2 1-4-4Zm5 3v15M8 8l4 3 4-3M7 17l5-3 5 3" fill="currentColor" fill-opacity=".08"/>',
  ring:'<ellipse cx="12" cy="15" rx="7" ry="7"/><ellipse cx="12" cy="15" rx="4.5" ry="5"/><path d="m12 1 4 4-4 5-4-5Zm-4 4h8" fill="currentColor" fill-opacity=".15"/>',
  wand:'<path d="m5 22 9-14m-3-7 7 1 3 6-7 2-3-9Zm0 0 5 5 5 2m-5-2-2 4M2 7h4M4 5v4m14 7h4m-2-2v4"/>',
  feather:'<path d="M3 22 18 4m-9 12c-7 1-6-7 1-11 4-2 9-3 11-3-1 5-3 11-6 14-2 2-5 2-6 0Zm3-13v5m0 0 5 0"/>',
  bow:'<path d="M4 3c17-3 20 14 17 17ZM4 3l17 17M3 21 19 5m-5 0h5v5M3 17v4h4"/>',
  spark:'<path d="m12 1 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/><path d="M3 3l3 3m12 12 3 3M3 21l3-3M18 6l3-3"/>',
  heart:'<path d="M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z"/>',
  wind:'<path d="M3 7h11a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 17h9a3 3 0 1 1-3 3"/>',
  luck:'<path d="M12 12C-1 10 6-2 12 5c6-7 13 5 0 7Zm0 0c-2 13-14 6-7 0-7-6 5-13 7 0Zm0 0c13 2 6 14 0 7-6 7-13-5 0-7Zm0 0c2-13 14-6 7 0 7 6-5 13-7 0Z" transform="translate(3 3) scale(.75)"/>',
  flame:'<path d="M13 2c2 7 8 8 7 14-1 8-16 8-16-1 0-3 2-6 5-8-1 5 2 6 3 4 2-3 1-6 1-9Z"/><path d="M12 14c-4 5-3 7 0 8 4-1 5-4 0-8Z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
  left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2"/>',
  check:'<path d="m4 12 5 5L20 6"/>',moon:'<path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z"/>',
};
function icon(name) { return `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.crystal}</svg>`; }
function hydrateIcons(root = document) { root.querySelectorAll('[data-icon]').forEach(el => {el.innerHTML = icon(el.dataset.icon);}); }
const characters = [
  {name:'Caelan Ashford',epithet:'THE OATHKEEPER',job:'Paladin',role:'Vanguard',glyph:'swords',art:'knight',level:32,hp:4280,maxHp:4280,mp:186,maxMp:240,xp:24680,next:36000,stats:[248,186,92,134,112,78],quote:'A sworn blade. An unbroken promise.',origin:'The Kingdom of Valdris',age:'26',affinity:'Light',storyTitle:'The weight of an oath.',story:'Once a knight of the royal guard, Caelan carries the last oath of a kingdom that no longer remembers its own name. Beneath his quiet resolve lies a promise to protect the people the crown abandoned.',story2:'The crystal called to him on the night the sky fell. He has followed its light ever since — not for a throne, but for the hope that someone can still be saved.',weapon:'Dawnbringer',offhand:'Aegis of the Fallen',head:'Silverguard Helm',body:'Valdrian Plate',accessory:'Ring of Resolve',abilities:[['Radiant Slash','sword',18,'Strike one enemy with a blade of light. Deals 180% physical damage.'],['Sacred Aegis','shield',24,'Raise a sacred barrier, reducing party damage taken by 30% for 3 turns.'],['Cleansing Light','spark',32,'Restore 25% of an ally’s maximum HP and remove one negative effect.'],['Heaven’s Judgment','sun',60,'Unleash a pillar of light, dealing 300% damage to all enemies.']]},
  {name:'Lyra Vayne',epithet:'THE STARWEAVER',job:'White Mage',role:'Healer',glyph:'wand',art:'mage',level:31,hp:2640,maxHp:2880,mp:408,maxMp:460,xp:18200,next:34000,stats:[74,102,268,246,138,102],quote:'Even the longest night gives way to dawn.',origin:'The Ivory Spire',age:'24',affinity:'Water',storyTitle:'A light among the ruins.',story:'Born beneath a sky of falling stars, Lyra learned to hear the quiet song that binds all living things. When the Ivory Spire fell silent, she left its gates for the first time, carrying only a staff and an impossible hope.',story2:'Her magic cannot undo the past. But with every life she mends, she finds one more reason to believe the future is still unwritten.',weapon:'Starlight Crook',offhand:'Tome of the Tides',head:'Moonwoven Circlet',body:'Vestments of Grace',accessory:'Ring of Serenity',abilities:[['Benediction','heart',24,'Restore 45% of a chosen ally’s maximum HP.'],['Tidal Ward','shield',28,'Protect the party with a ward that absorbs 800 damage.'],['Starfall','spark',36,'Rain starlight on all enemies for 160% magic damage.'],['Rebirth','sun',80,'Revive all fallen allies with 50% of their maximum HP.']]},
  {name:'Riven Thorne',epithet:'THE NIGHTFALL',job:'Shadowblade',role:'Striker',glyph:'sword',art:'rogue',level:32,hp:3120,maxHp:3360,mp:142,maxMp:180,xp:29400,next:36000,stats:[276,118,96,86,254,156],quote:'Every shadow has a story to tell.',origin:'The Lower City',age:'28',affinity:'Shadow',storyTitle:'A name left in the dark.',story:'In the alleys beneath Valdris, Riven was known only by the doors he could open and the secrets he could keep. He had no cause, no country, and no reason to trust a knight.',story2:'Then the sky shattered. For the first time, running was not enough. Now he walks beside the very people he once avoided, discovering that some things are worth coming back for.',weapon:'Whispersteel',offhand:'Night’s Edge',head:'Veil of the Unseen',body:'Duskbound Leathers',accessory:'Ring of Cunning',abilities:[['Shadowstep','wind',12,'Slip behind an enemy and strike for 150% damage. Always hits.'],['Twin Fang','swords',20,'Deliver two fast strikes. Each has a 25% increased critical chance.'],['Smoke Veil','moon',24,'Increase the party’s evasion by 30% for 3 turns.'],['Midnight Requiem','sword',50,'Strike a single enemy six times, ignoring half of their defense.']]},
  {name:'Seren Elowen',epithet:'THE WILDHEART',job:'Ranger',role:'Striker',glyph:'bow',art:'archer',level:30,hp:2980,maxHp:2980,mp:196,maxMp:220,xp:12380,next:32000,stats:[232,126,118,142,218,138],quote:'The forest remembers what we forget.',origin:'The Emerald Reach',age:'25',affinity:'Wind',storyTitle:'Where the wild things wait.',story:'Seren has never called a stone wall home. Raised among the ancient trees of the Emerald Reach, she knows the world through the paths of birds, the pull of the wind, and the patience of the hunt.',story2:'A sickness spreads beneath the roots of her forest. To find its source, she must venture beyond everything familiar — and learn to trust a different kind of family.',weapon:'Sylvan Oath',offhand:'Quiver of the Gale',head:'Laurel of the Watch',body:'Verdant Leathers',accessory:'Ring of the Wild',abilities:[['Piercing Arrow','bow',14,'Fire an arrow that ignores 40% of enemy defense.'],['Gale Volley','wind',26,'Send a volley of wind-touched arrows at all enemies.'],['Nature’s Favor','feather',22,'Grant one ally regeneration and 20% increased speed for 3 turns.'],['Celestial Hunt','spark',54,'Mark all enemies, then unleash a devastating rain of arrows.']]}
];
const slots = [{key:'weapon',label:'MAIN HAND',icon:'sword',rarity:'epic',stat:'Attack',bonus:36},{key:'offhand',label:'OFF HAND',icon:'shield',rarity:'epic',stat:'Defense',bonus:24},{key:'head',label:'HEAD',icon:'helm',rarity:'rare',stat:'Defense',bonus:12},{key:'body',label:'BODY',icon:'armor',rarity:'rare',stat:'Defense',bonus:28},{key:'accessory',label:'ACCESSORY',icon:'ring',rarity:'legendary',stat:'Spirit',bonus:14}];
const attributeNames = ['Attack','Defense','Magic','Spirit','Speed','Luck'];
const attributeIcons = ['sword','shield','wand','spark','wind','luck'];
let selected = 0, activeTab = 'overview', toastTimer;
let saved = {};
try { saved = JSON.parse(localStorage.getItem('aetheria-save') || '{}'); if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {}; } catch {}
let equipment = saved.equipment && typeof saved.equipment === 'object' ? saved.equipment : {};
let settings = saved.settings && typeof saved.settings === 'object' ? saved.settings : {};
let quickSkills = saved.quickSkills && typeof saved.quickSkills === 'object' ? saved.quickSkills : {};
function persist() { try {localStorage.setItem('aetheria-save',JSON.stringify({equipment,settings,quickSkills}));} catch {} }
function fmt(n) { return n.toLocaleString('en-US'); }
function getTier(slot) {const value = equipment[`${selected}-${slot}`]; return value === 1 || value === 2 ? value : 0;}
function itemName(slot) { const name = characters[selected][slot]; const tier = getTier(slot); return tier === 2 ? `${name} +2` : tier === 1 ? `${name} +1` : name; }
function getStats() {const stats = [...characters[selected].stats]; slots.forEach(s=>{const i=attributeNames.indexOf(s.stat);stats[i]+=getTier(s.key)*Math.round(s.bonus*.25);});return stats;}
function toast(message) {clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3200);}
function openDialog(category,html) {$('#dialog-category').textContent=category;$('#dialog-content').innerHTML=html;hydrateIcons($('#detail-dialog'));if(!$('#detail-dialog').open)$('#detail-dialog').showModal();}
function closeDialog() {$('#detail-dialog').close();}
function renderProfile() {
  const c = characters[selected];
  $('#epithet').textContent=c.epithet;
  $('#character-name').innerHTML=c.name.split(' ').join('<br>');
  $('#job-name').textContent=c.job;$('#job-role').textContent=c.role;$('#job-icon').innerHTML=icon(c.glyph);
  $('#level').textContent=c.level;
  $('#xp-label').innerHTML=`${fmt(c.xp)} <span class="muted">/ ${fmt(c.next)}</span>`;
  $('#xp-fill').style.width=`${c.xp/c.next*100}%`;
  $('#next-level').textContent=`${fmt(c.next-c.xp)} to next level`;
  $('#hp-label').innerHTML=`${fmt(c.hp)} <span>/ ${fmt(c.maxHp)}</span>`;
  $('#mp-label').innerHTML=`${fmt(c.mp)} <span>/ ${fmt(c.maxMp)}</span>`;
  $('#hp-bar').style.width=`${c.hp/c.maxHp*100}%`;$('#mp-bar').style.width=`${c.mp/c.maxMp*100}%`;
  const stats=getStats();$('#attributes').innerHTML=attributeNames.map((n,i)=>`<div class="attribute"><dt>${icon(attributeIcons[i])}${n}</dt><dd>${stats[i]}</dd></div>`).join('');
  $('#stage-index').textContent=`0${selected+1}`;
  $('#character-art').className=`character-art ${c.art}`;
  $('#character-art').innerHTML=selected ? '<div class="party-art-frame"></div>' : '';
  $('#character-art').setAttribute('aria-label',`${c.name}, ${c.job} of ${c.origin}`);
  $('#character-quote').textContent=c.quote;
}
function renderParty() {
  $('#party-roster').innerHTML=characters.map((c,i)=>`<button class="party-card ${selected===i?'active':''}" data-character="${i}" aria-pressed="${selected===i}" aria-label="Select ${c.name}, level ${c.level} ${c.job}"><span class="party-portrait ${c.art}" aria-hidden="true"></span><span class="party-card-info"><span class="party-card-name">${c.name}</span><span class="party-card-class">${icon(c.glyph)}${c.job}</span><span class="mini-hp"><span style="width:${c.hp/c.maxHp*100}%"></span></span></span><span class="party-lv"><small>LV.</small>${c.level}</span>${selected===i?'<span class="active-mark" aria-hidden="true"></span>':''}</button>`).join('');
}
function equipmentHTML() {
  const c=characters[selected];
  return `<div class="equipment-list">${slots.map(s=>{const glyph=s.key==='weapon'?c.glyph==='swords'?'sword':c.glyph:s.icon;return `<button class="equipment-item" data-equipment="${s.key}" aria-label="Inspect ${itemName(s.key)}"><span class="equipment-icon ${s.rarity}">${icon(glyph)}</span><span class="equipment-copy"><span class="slot-label">${s.label}</span><span class="item-name">${itemName(s.key)}</span></span><span class="chevron">${icon('right')}</span><span class="gem-slots" aria-hidden="true"><i></i><i></i><i></i></span></button>`;}).join('')}</div>`;
}
function renderPanel() {
  const c = characters[selected]; const panel=$('#details-panel');
  if (activeTab==='overview' || activeTab==='equipment') {
    panel.innerHTML=`<div class="panel-heading"><h3>${activeTab==='overview'?'EQUIPMENT':'YOUR LOADOUT'}</h3><div class="item-level">${icon('shield')}<span>IL</span><b>${128+slots.reduce((n,s)=>n+getTier(s.key)*2,0)}</b></div></div>${activeTab==='equipment'?'<p class="panel-subtitle">Every edge makes a difference. Select a slot to inspect or change your equipment.</p>':''}${equipmentHTML()}${activeTab==='overview'?`<div class="passives"><h3>ACTIVE PASSIVES</h3><div class="passive-row"><button class="passive" data-passive="0" aria-label="Crystal attunement">${icon('crystal')}</button><button class="passive" data-passive="1" aria-label="Steadfast heart">${icon('shield')}</button><button class="passive" data-passive="2" aria-label="Fortune’s favor">${icon('sun')}</button></div><p class="passives-note">The crystal's light walks with you.</p></div>`:'<div class="equipment-actions"><button class="action-button" id="optimize">OPTIMIZE EQUIPMENT</button></div>'}`;
  } else if(activeTab==='abilities') {
    panel.innerHTML=`<div class="panel-heading"><h3>COMBAT ABILITIES</h3><span class="item-level">${icon('spark')} ${c.job}</span></div><p class="panel-subtitle">A power shaped by your journey. Inspect an ability to assign it to your quick slot.</p>${c.abilities.map((a,i)=>`<button class="ability-item ${i===3?'locked':''}" data-ability="${i}"><span class="ability-glyph">${icon(i===3?'lock':a[1])}</span><span class="ability-info"><span class="ability-title">${a[0]}</span><span class="ability-meta">${i===3?'UNLOCKS AT LEVEL 40':quickSkills[selected]===i?'QUICK SLOT · ASSIGNED':i===0?'OFFENSIVE':'SUPPORT / TACTICAL'}</span></span><span class="ability-cost">${a[2]} MP</span></button>`).join('')}<div class="passives"><h3>LIMIT BREAK</h3><div class="limit-bar"><span></span></div><p class="passives-note">68% charged · Builds as your party takes damage</p></div>`;
  } else {
    panel.innerHTML=`<div class="panel-heading"><h3>CHARACTER STORY</h3><span class="item-level">${icon('book')} Chapter I</span></div><h4 class="story-title">${c.storyTitle}</h4><p class="story-copy">${c.story}</p><p class="story-copy">${c.story2}</p><div class="story-divider">── ◇ ──</div><dl class="story-facts"><div><dt>Homeland</dt><dd>${c.origin}</dd></div><div><dt>Age</dt><dd>${c.age}</dd></div><div><dt>Crystal affinity</dt><dd>${c.affinity}</dd></div></dl>`;
  }
}
function setCharacter(index) {selected=(index+characters.length)%characters.length;renderProfile();renderPanel();renderParty();}
function setTab(tab) {activeTab=tab;document.querySelectorAll('.tab').forEach(b=>{const active=b.dataset.tab===tab;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});renderPanel();}
function inspectEquipment(key) {
  const s=slots.find(x=>x.key===key), c=characters[selected], tier=getTier(key);
  openDialog(`${s.label} · ${s.rarity.toUpperCase()}`,`<span class="equipment-icon ${s.rarity}">${icon(key==='weapon'?c.glyph==='swords'?'sword':c.glyph:s.icon)}</span><h2>${itemName(key)}</h2><p>${key==='weapon'?'A masterwork tempered in the light of the first crystal. Its edge remembers every promise made by those who carried it.':key==='accessory'?'A small relic carrying a quiet, enduring magic. Its warmth grows in the presence of kindred spirits.':'Forged by the artisans of Valdris, this piece bears the subtle marks of a kingdom’s proudest craft.'}</p><div class="dialog-stat"><span>${s.stat}</span><strong>+${s.bonus+tier*Math.round(s.bonus*.25)}</strong></div><div class="dialog-stat"><span>Item level</span><strong>${128+tier*6}</strong></div><div class="dialog-stat"><span>Equipped by</span><strong>${c.name}</strong></div><p class="dialog-note">“What is carried in faith can never truly be lost.”</p><div class="dialog-actions"><button class="action-button" data-change-equipment="${key}">CHANGE EQUIPMENT</button></div>`);
}
function changeEquipment(key) {
  const s=slots.find(x=>x.key===key),c=characters[selected],tier=getTier(key);
  openDialog(`${s.label} · INVENTORY`,`<h2>Choose your equipment.</h2><p>Available upgrades for ${c.name.split(' ')[0]}. Changes are saved on this device.</p><div class="dialog-list">${[0,1,2].map(t=>`<button data-equip="${key}" data-tier="${t}" class="${tier===t?'equipped':''}"><span>${c[key]}${t?' +'+t:''}<small style="display:block;margin-top:5px">${s.stat} +${s.bonus+t*Math.round(s.bonus*.25)}</small></span><small>${tier===t?'EQUIPPED':'EQUIP'}</small></button>`).join('')}</div>`);
}
function inspectAbility(index) {
  const c=characters[selected],a=c.abilities[index];
  openDialog(`${c.job.toUpperCase()} · ABILITY`,`<span class="equipment-icon epic">${icon(a[1])}</span><h2>${a[0]}</h2><p>${a[3]}</p><div class="dialog-stat"><span>MP cost</span><strong>${a[2]}</strong></div><div class="dialog-stat"><span>Availability</span><strong>${index===3?'Unlocks at level 40':'Learned'}</strong></div><div class="dialog-actions"><button class="action-button" ${index===3?'disabled':`data-assign="${index}"`}>${index===3?'REQUIRES LEVEL 40':quickSkills[selected]===index?'ASSIGNED TO QUICK SLOT':'ASSIGN TO QUICK SLOT'}</button></div>`);
}
function inspectPassive(index) {
  const p=[['Crystal attunement','crystal','Your bond with the first crystal increases all six attributes by 5%. This blessing remains active while the party carries the crystal shard.','+5% to all attributes'],['Steadfast heart','shield','When health falls below 25%, incoming physical damage is reduced. A steady heart is a shield no blade can shatter.','20% damage reduction'],['Fortune’s favor','sun','The light of the dawn guides your steps. Rare spoils are more likely to appear after victorious encounters.','+10% rare item discovery']][index];
  openDialog('PASSIVE EFFECT · ACTIVE',`<span class="equipment-icon">${icon(p[1])}</span><h2>${p[0]}</h2><p>${p[2]}</p><div class="dialog-stat"><span>Effect</span><strong>${p[3]}</strong></div><div class="dialog-stat"><span>Duration</span><strong>Always active</strong></div>`);
}
function applySettings() {document.body.classList.toggle('reduced-motion',!!settings.motion);document.body.classList.toggle('compact-hints',!!settings.hints);}
function navigation(section) {
  if(section==='character'){setTab('overview');closeDialog();return;}
  if(section==='world')openDialog('WORLD · VALDRIS',`<h2>A world beyond the horizon.</h2><p>Your party is resting at the Sanctuary of the First Light.</p><div class="map-visual" aria-label="A stylized map showing the sanctuary, Valdris, and the Emerald Reach"><span class="map-point one"><b>◇</b> Sanctuary</span><span class="map-point two"><b>♜</b> Valdris</span><span class="map-point three"><b>♧</b> Emerald Reach</span></div><div class="dialog-stat"><span>Current region</span><strong>Kingdom of Valdris</strong></div><div class="dialog-stat"><span>Next destination</span><strong>The Northern Gate</strong></div>`);
  if(section==='inventory')openDialog('PARTY · INVENTORY',`<h2>Prepared for the journey.</h2><p>Inspect an equipped item to choose from its available upgrades.</p>${equipmentHTML()}<div class="dialog-stat"><span>Party funds</span><strong>24,850 Gil</strong></div>`);
  if(section==='journal')openDialog('QUEST JOURNAL',`<h2>The road ahead.</h2><div class="journal-entry"><h3>Echoes of the First Light</h3><small>MAIN QUEST · CHAPTER II</small><p>Bring the crystal shard to the keeper at the Northern Gate.</p></div><div class="journal-entry"><h3>A Promise Remembered</h3><small>CHARACTER QUEST · CAELAN</small><p>Find the old captain’s insignia in the ruins of the royal barracks.</p></div><div class="journal-entry"><h3>Where the River Sleeps</h3><small>SIDE QUEST · COMPLETED</small><p>The waters of Willowmere flow clear once more. Reward: 1,200 Gil.</p></div>`);
  if(section==='crystals')openDialog('THE FIRST CRYSTAL',`<span class="equipment-icon">${icon('crystal')}</span><h2>A light that remembers.</h2><p>The first shard resonates with your party. Its blessing grants every companion increased attributes, wherever the journey leads.</p><div class="dialog-stat"><span>Attunement</span><strong>Level 3 · Awakened</strong></div><div class="dialog-stat"><span>Resonance</span><strong>1,840 / 3,000</strong></div><div class="dialog-stat"><span>Active blessing</span><strong>All attributes +5%</strong></div>`);
  if(section==='settings')openDialog('PREFERENCES',`<h2>Make yourself at home.</h2><p>Your preferences are saved on this device.</p><label class="setting-row">Reduce motion<input type="checkbox" data-setting="motion" ${settings.motion?'checked':''}></label><label class="setting-row">Hide keyboard hints<input type="checkbox" data-setting="hints" ${settings.hints?'checked':''}></label>`);
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.character!==undefined)setCharacter(Number(button.dataset.character));
  if(button.dataset.tab)setTab(button.dataset.tab);
  if(button.dataset.equipment)inspectEquipment(button.dataset.equipment);
  if(button.dataset.changeEquipment)changeEquipment(button.dataset.changeEquipment);
  if(button.dataset.equip){const key=button.dataset.equip;equipment[`${selected}-${key}`]=Number(button.dataset.tier);persist();renderProfile();renderPanel();closeDialog();toast(`${itemName(key)} equipped`);}
  if(button.dataset.ability!==undefined)inspectAbility(Number(button.dataset.ability));
  if(button.dataset.assign!==undefined){const index=Number(button.dataset.assign);quickSkills[selected]=index;persist();renderPanel();closeDialog();toast(`${characters[selected].abilities[index][0]} assigned to quick slot`);}
  if(button.dataset.passive!==undefined)inspectPassive(Number(button.dataset.passive));
  if(button.dataset.nav)navigation(button.dataset.nav);
  if(button.id==='optimize'){slots.forEach(s=>equipment[`${selected}-${s.key}`]=2);persist();renderProfile();renderPanel();toast(`Best available equipment applied to ${characters[selected].name.split(' ')[0]}`);}
});
$('#previous-character').addEventListener('click',()=>setCharacter(selected-1));
$('#next-character').addEventListener('click',()=>setCharacter(selected+1));
$('#close-dialog').addEventListener('click',closeDialog);
$('#detail-dialog').addEventListener('click',e=>{if(e.target===$('#detail-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}});
$('#attribute-info').addEventListener('click',()=>openDialog('CHARACTER · ATTRIBUTES',`<h2>The measure of a hero.</h2>${['Physical damage dealt.','Resistance to physical attacks.','Potency of offensive spells.','Healing strength and magic resistance.','Turn order and evasion.','Critical hit and rare item chance.'].map((t,i)=>`<div class="dialog-stat"><span>${attributeNames[i]}</span><strong style="font-size:10px;text-align:right;max-width:70%">${t}</strong></div>`).join('')}<p>Displayed values include equipment and the crystal’s blessing.</p>`));
$('#blessing').addEventListener('click',()=>inspectPassive(0));
document.querySelectorAll('.brand,.wordmark').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();setCharacter(0);setTab('overview');window.scrollTo({top:0,behavior:'smooth'});}));
document.addEventListener('change',e=>{if(e.target.dataset.setting){settings[e.target.dataset.setting]=e.target.checked;applySettings();persist();}});
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
  if($('#detail-dialog').open)return;
  if(e.key.toLowerCase()==='q'){e.preventDefault();setCharacter(selected-1);}
  if(e.key.toLowerCase()==='e'){e.preventDefault();setCharacter(selected+1);}
  if(e.key==='Escape'&&activeTab!=='overview')setTab('overview');
});
hydrateIcons();applySettings();setCharacter(0);

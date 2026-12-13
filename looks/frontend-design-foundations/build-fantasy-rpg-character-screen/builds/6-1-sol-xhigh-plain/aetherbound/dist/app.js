const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = (name, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const characters = [
  { id: 'cael', name: 'Cael Aster', short: 'Cael', title: 'The Wandering Knight', role: 'Vanguard', origin: 'Kingdom of Aethoria', level: 42, hp: 3480, maxHp: 3840, mp: 186, maxMp: 240, caption: 'A blade sworn to a brighter dawn.', limit: 'Heavenward Ascension', glyph: '✧', base: [198, 139, 121, 150, 132, 145] },
  { id: 'lyra', name: 'Lyra Vesper', short: 'Lyra', title: 'The Starlit Oracle', role: 'Astromancer', origin: 'The Celestial Isles', level: 40, hp: 2260, maxHp: 2680, mp: 412, maxMp: 460, caption: 'She reads tomorrow in the fading stars.', limit: 'Celestial Requiem', glyph: '☾', base: [103, 101, 237, 196, 146, 184] },
  { id: 'rowan', name: 'Rowan Ash', short: 'Rowan', title: 'The Crimson Wayfarer', role: 'Shadowblade', origin: 'Free City of Elden', level: 41, hp: 2970, maxHp: 3120, mp: 142, maxMp: 185, caption: 'Every shadow hides a little light.', limit: 'Thousandfold Eclipse', glyph: '✦', base: [213, 117, 105, 116, 228, 109] },
  { id: 'sera', name: 'Seraphine Vale', short: 'Sera', title: 'The Verdant Soul', role: 'Lightweaver', origin: 'Sanctuary of Elynd', level: 39, hp: 2520, maxHp: 2940, mp: 352, maxMp: 390, caption: 'Where she walks, the world remembers hope.', limit: 'Bloom of the Eternal', glyph: '❀', base: [104, 115, 196, 218, 136, 243] }
];
const slots = ['weapon', 'offhand', 'head', 'body', 'legs', 'accessory'];
const slotLabels = {weapon:'MAIN HAND', offhand:'OFF HAND', head:'HEAD', body:'BODY', legs:'LEGS', accessory:'ACCESSORY'};
const statNames = ['Physical Attack', 'Physical Defense', 'Magic Attack', 'Magic Defense', 'Speed', 'Spirit'];
const statSymbols = ['⚔', '◇', '✧', '◈', '➶', '❈'];
const statDescriptions = ['The strength of weapon strikes and physical abilities.', 'Reduces incoming physical damage from enemy attacks.', 'The potency of spells and elemental abilities.', 'Reduces damage taken from magic and elemental attacks.', 'Determines turn order and the rate of action recovery.', 'Increases healing potency and resistance to status effects.'];
const gear = {
  weapon: [
    {name:'Dawnbringer', icon:'sword', rarity:4, tier:'epic', stats:[72,0,0,0,0,0], lore:'Forged in the first light of a forgotten kingdom. Its edge has never known the dark.'},
    {name:'Sunbreak', icon:'sword', rarity:5, tier:'legendary', stats:[92,0,8,0,0,0], lore:'A royal blade that holds the last warmth of a fallen sun.'},
    {name:'Iron Longsword', icon:'sword', rarity:2, tier:'common', stats:[42,0,0,0,4,0], lore:'A dependable companion on the road less traveled.'}
  ],
  offhand: [
    {name:'Aegis of the Vale',icon:'shield',rarity:4,tier:'epic',stats:[0,28,0,14,0,0],lore:'The silver leaves upon this shield never wither.'},
    {name:'Oathkeeper',icon:'shield',rarity:5,tier:'legendary',stats:[0,38,0,22,0,0],lore:'A steadfast promise, given form in steel and gold.'},
    {name:'Round Buckler',icon:'shield',rarity:2,tier:'common',stats:[0,18,0,4,6,0],lore:'Light enough to turn aside a blade without slowing your step.'}
  ],
  head: [
    {name:'Silverguard Helm',icon:'helm',rarity:3,tier:'rare',stats:[0,18,0,6,0,0],lore:'The traditional armor of Aethoria’s royal guard.'},
    {name:'Crown of Resolve',icon:'helm',rarity:4,tier:'epic',stats:[0,26,0,13,0,8],lore:'Worn by those who choose to stand when all others fall.'},
    {name:'Traveler’s Hood',icon:'helm',rarity:2,tier:'common',stats:[0,9,5,4,5,0],lore:'Frayed at the seams, yet warm with memories.'}
  ],
  body: [
    {name:'Aetherplate',icon:'armor',rarity:4,tier:'epic',stats:[0,21,0,9,0,0],lore:'Threads of crystallized aether trace constellations across the steel.'},
    {name:'Dawnforged Mail',icon:'armor',rarity:5,tier:'legendary',stats:[0,35,0,20,0,0],lore:'Tempered in sacred fire and cooled beneath the stars.'},
    {name:'Scout’s Leathers',icon:'armor',rarity:2,tier:'common',stats:[0,12,0,6,12,0],lore:'A quiet rustle is all that betrays its wearer.'}
  ],
  legs: [
    {name:'Verdant Greaves',icon:'boots',rarity:3,tier:'rare',stats:[0,0,0,0,24,0],lore:'Every step carries the blessing of the ancient forest.'},
    {name:'Windstrider Boots',icon:'boots',rarity:4,tier:'epic',stats:[0,6,0,0,36,0],lore:'The wind has yet to catch the one who wears these.'},
    {name:'Worn Sabatons',icon:'boots',rarity:2,tier:'common',stats:[0,10,0,0,8,0],lore:'Every scratch a story. Every dent a lesson.'}
  ],
  accessory: [
    {name:'Ring of Solace',icon:'ring',rarity:4,tier:'epic',stats:[0,0,1,0,0,0],lore:'A simple vow, kept close. Restores a measure of peace to the weary.'},
    {name:'Starlight Signet',icon:'ring',rarity:5,tier:'legendary',stats:[6,0,18,12,8,22],lore:'A single star dances within the heart of its emerald.'},
    {name:'Copper Band',icon:'ring',rarity:1,tier:'common',stats:[0,0,0,0,0,6],lore:'Even the smallest treasures can hold great meaning.'}
  ]
};
const weaponNames = {lyra:['Starseeker','Astral Reverie','Apprentice’s Staff'],rowan:['Duskfang','Crimson Whisper','Steel Dirk'],sera:['Evergreen','Hymn of Renewal','Willow Wand']};
const characterAbilities = {
 cael:[['Cross Slash','A swift, twofold strike against a single enemy.',18,'⚔'],['Sentinel’s Oath','Raise the party’s physical defense for three turns.',24,'◇'],['Radiant Edge','Imbue your blade with light and strike an enemy.',32,'✧'],['Resolute Heart','Stand firm. Begin each battle with a protective ward.',0,'❈']],
 lyra:[['Astral Flare','Call down starlight to damage a single enemy.',28,'✧'],['Lunar Veil','Raise the party’s magic defense for three turns.',24,'☾'],['Gravity Well','Bend the stars to slow all enemies.',36,'◈'],['Stellar Insight','Begin each battle with enhanced magic potency.',0,'✦']],
 rowan:[['Twin Fang','Strike twice with blinding speed.',16,'⚔'],['Shadowstep','Evade the next attack and hasten your next turn.',22,'➶'],['Crimson Waltz','Deal physical damage to every enemy.',30,'✦'],['Rogue’s Fortune','Increase the chance to find rare treasure.',0,'◈']],
 sera:[['Mending Light','Restore health to a single ally.',20,'❀'],['Verdant Grace','Heal the entire party over three turns.',36,'❈'],['Purifying Bloom','Remove negative status effects from an ally.',24,'✧'],['Gentle Presence','Increase all healing you provide by 10%.',0,'◇']]
};
let stored = {};
try { stored = JSON.parse(localStorage.getItem('aetherbound-save-v1') || '{}'); } catch {}
if (!stored || typeof stored !== 'object') stored = {};
const state = {
  selected: characters.some(c => c.id === stored.selected) ? stored.selected : 'cael',
  equipment: {}, order: ['cael','lyra','rowan','sera'], learned: {}, ap: {},
  numbers: stored.numbers !== false, transitions: stored.transitions !== false, tab: 'overview'
};
for (const c of characters) {
  state.equipment[c.id] = Object.fromEntries(slots.map(s => [s, [0,1,2].includes(stored.equipment?.[c.id]?.[s]) ? stored.equipment[c.id][s] : 0]));
  state.learned[c.id] = stored.learned?.[c.id] === true;
  state.ap[c.id] = Number.isFinite(stored.ap?.[c.id]) ? Math.max(0, stored.ap[c.id]) : 380;
}
if (Array.isArray(stored.order) && stored.order.length === 4 && new Set(stored.order).size === 4 && stored.order.every(id => characters.some(c => c.id === id))) state.order = stored.order;
const current = () => characters.find(c => c.id === state.selected);
const fmt = n => n.toLocaleString('en-US');
const item = (slot, index, c = current()) => {
  const result = {...gear[slot][index]};
  if (slot === 'weapon' && c.id !== 'cael') result.name = weaponNames[c.id][index];
  return result;
};
function save() {
  try { localStorage.setItem('aetherbound-save-v1', JSON.stringify(state)); } catch {}
}
function notify(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => $('#toast').classList.remove('visible'), 3000);
}
function portrait(c) {
  const n = characters.indexOf(c);
  return n === 0 ? `<span class="party-portrait"><img src="assets/cael-art.jpg" alt=""></span>` : `<span class="party-portrait party-art portrait-${n}" aria-hidden="true"></span>`;
}
function renderParty() {
  $('#party-list').innerHTML = state.order.map(id => {
    const c = characters.find(c => c.id === id);
    return `<button class="party-card ${c.id === state.selected ? 'active' : ''}" data-character="${c.id}" aria-pressed="${c.id === state.selected}" aria-label="${c.name}, level ${c.level} ${c.role}">${portrait(c)}<span class="party-info"><span class="party-name">${c.short}</span><span class="party-level">LV. ${c.level} <span>· ${c.role}</span></span><span class="party-hp" style="--hp:${c.hp/c.maxHp*100}%"></span></span>${c.id === state.selected ? '<span class="active-party-mark">◆</span>' : ''}</button>`;
  }).join('');
  $$('[data-character]').forEach(b => b.addEventListener('click', () => selectCharacter(b.dataset.character)));
}
function stats() {
  const c = current();
  const bonus = c.base.map((_, i) => slots.reduce((sum, s) => sum + item(s, state.equipment[c.id][s]).stats[i], 0));
  return c.base.map((base, i) => ({value:Math.round((base + bonus[i])*1.05), bonus:bonus[i]}));
}
function vitals() {
  const c = current();
  return `<div class="vitals">${[['HP',c.hp,c.maxHp,'hp'],['MP',c.mp,c.maxMp,'mp']].map(([name,val,max,cls]) => `<div class="vital ${cls}"><div class="vital-label"><span>${name}</span><span class="vital-number">${state.numbers ? `${fmt(val)} <small>/ ${fmt(max)}</small>` : `${Math.round(val/max*100)}%`}</span></div><div class="vital-bar" role="meter" aria-label="${name}" aria-valuenow="${val}" aria-valuemin="0" aria-valuemax="${max}"><span style="width:${val/max*100}%"></span></div></div>`).join('')}</div><div class="exp-line"><span>EXP <b>${fmt(18420 + (c.level-39)*1200)}</b></span><span>NEXT LEVEL <b>8,240</b></span></div><div class="exp-track"><span></span></div>`;
}
function equipmentCard(slot, index, attrs='') {
  const it = item(slot,index);
  return `<button class="equipment-card" ${attrs}><span class="item-art">${icon(it.icon)}</span><span class="item-meta"><span class="item-slot">${slotLabels[slot]}</span><span class="item-name">${it.name}</span><span class="item-rarity ${it.tier}" aria-label="${it.rarity} star ${it.tier}">${'✦'.repeat(it.rarity)}</span></span></button>`;
}
function limitPanel() {
  return `<button class="limit-break" id="limit-button">${icon('wing','limit-icon')}<span class="limit-meta"><span class="limit-title">LIMIT BREAK <b>74 / 100</b></span><h4>${current().limit}</h4><span class="limit-track"><span></span></span></span>${icon('chevron')}</button>`;
}
function renderDetail() {
  $$('[data-tab]').forEach(b => {b.classList.toggle('active',b.dataset.tab===state.tab);b.setAttribute('aria-selected',String(b.dataset.tab===state.tab));});
  const c = current(), values = stats();
  if (state.tab === 'overview') {
    $('#detail-content').innerHTML = `${vitals()}<div class="stats-heading"><h3>Attributes</h3><span class="section-note">WITH EQUIPMENT & SYNERGY</span></div><div class="attributes-grid">${[0,1,2,3,4,5].map(i => `<div class="attribute"><span class="attribute-symbol" aria-hidden="true">${statSymbols[i]}</span><span>${statNames[i]}</span><span class="attribute-value">${values[i].value}</span></div>`).join('')}</div><div class="equipment-heading"><h3>Equipment</h3><button class="optimize-button" id="optimize-button">${icon('spark')}Optimize</button></div><div class="equipment-grid">${slots.map(s => equipmentCard(s,state.equipment[c.id][s],`data-equip="${s}" aria-label="Change ${slotLabels[s].toLowerCase()}: ${item(s,state.equipment[c.id][s]).name}"`)).join('')}</div>${limitPanel()}`;
    $$('[data-equip]').forEach(b => b.addEventListener('click',()=>openEquipment(b.dataset.equip)));
    $('#optimize-button').addEventListener('click', () => {
      slots.forEach(s => {state.equipment[c.id][s] = gear[s].map(x => x.stats.reduce((a,b) => a+b,0)).reduce((best,value,index,arr) => value>arr[best] ? index : best,0);});
      save();renderDetail();notify(`${c.short}’s strongest equipment is ready.`);
    });
    $('#limit-button').addEventListener('click',openLimit);
  } else if (state.tab === 'attributes') {
    $('#detail-content').innerHTML = `<h3 class="panel-heading">A strength all your own</h3><p class="panel-intro">Every journey leaves its mark. Equipment and your party’s synergy contribute to these attributes.</p>${values.map((s,i) => `<div class="detailed-stat"><div><span>${statSymbols[i]} &nbsp;${statNames[i]}</span><span>${s.value} <small style="color:#8c9e74;font-size:9px">+${s.bonus} gear</small></span></div><div class="stat-meter"><span style="width:${Math.min(100,s.value/4)}%"></span></div><p>${statDescriptions[i]}</p></div>`).join('')}<p class="panel-intro">✧ Strength in Unity grants +5% to all attributes.</p>`;
  } else {
    $('#detail-content').innerHTML = `<div class="stats-heading" style="margin-top:0"><h3>The art of ${c.role.toLowerCase()}</h3><span class="section-note">${state.ap[c.id]} AP AVAILABLE</span></div><p class="panel-intro">Hone your gifts. Give the next chapter of your story a little more light.</p><div class="ability-list">${characterAbilities[c.id].map((a,i) => `<button class="ability-card" data-ability="${i}"><span class="ability-glyph">${a[3]}</span><span><h4>${a[0]}</h4><p>${i===3 && !state.learned[c.id] ? 'Not yet learned · 200 AP' : a[1]}</p></span><span class="ability-cost">${a[2] ? `${a[2]} MP` : i===3&&!state.learned[c.id]?'◇':'PASSIVE'}</span></button>`).join('')}</div>${limitPanel()}`;
    $$('[data-ability]').forEach(b => b.addEventListener('click',()=>openAbility(Number(b.dataset.ability))));
    $('#limit-button').addEventListener('click',openLimit);
  }
}
function selectCharacter(id) {
  state.selected = id;
  const c = current();
  $('#character-role').textContent = c.title.toUpperCase();
  $('#character-name').textContent = c.name;
  $('#character-class').textContent = c.role;
  $('#character-origin').textContent = c.origin;
  $('#hero-level').textContent = c.level;
  $('#art-caption').textContent = c.caption;
  const art = $('#hero-art');
  const n = characters.indexOf(c);
  art.classList.toggle('party-hero',n>0);
  art.src = n===0?'assets/cael-art.jpg':'assets/party-art.jpg';
  art.style.setProperty('--portrait-offset',`${-(n-1)*100}%`);
  art.style.setProperty('--portrait-position',`${(n-1)*50}%`);
  art.alt = n===0 ? 'Cael Aster in ornate silver armor and a forest-green cape, standing among ancient ruins' : `${c.name}, ${c.title.toLowerCase()}, in a hand-painted fantasy party portrait`;
  $('#character-position').innerHTML = `${String(state.order.indexOf(id)+1).padStart(2,'0')} <span>/ 04</span>`;
  renderParty();renderDetail();save();
}
function switchCharacter(delta) {
  const index = state.order.indexOf(state.selected);
  selectCharacter(state.order[(index+delta+state.order.length)%state.order.length]);
}
function openModal(title,body,eyebrow='AETHERBOUND') {
  $('#modal-title').textContent = title;
  $('#modal-eyebrow').textContent = eyebrow;
  $('#modal-body').innerHTML = body;
  if (!$('#modal').open) $('#modal').showModal();
}
function closeModal() {
  $('#modal').close();
  $$('.main-nav button').forEach(b => {b.classList.toggle('active',b.dataset.nav==='character');if(b.dataset.nav==='character')b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
}
function statSummary(it) {
  return it.stats.map((value,i) => value>0 ? `${['ATK','DEF','MAG','M.DEF','SPD','SPR'][i]} +${value}` : '').filter(Boolean).join(' · ');
}
function openEquipment(slot) {
  const c = current();
  openModal(`Choose ${slotLabels[slot].toLowerCase()}`,`<p class="modal-copy">Equip ${c.short} for the road ahead. Select an item to compare its strengths.</p>${gear[slot].map((_,i) => {
    const it = item(slot,i), equipped = state.equipment[c.id][slot]===i;
    return `<button class="item-option" data-item-index="${i}"><span class="item-art">${icon(it.icon)}</span><span class="item-meta"><span class="item-name">${it.name}</span><span class="item-slot">${statSummary(it)}</span><span class="item-rarity ${it.tier}">${'✦'.repeat(it.rarity)}</span></span>${equipped?'<span class="equipped-tag">EQUIPPED</span>':icon('chevron')}</button>`;
  }).join('')}<p class="item-detail-lore">“${item(slot,state.equipment[c.id][slot]).lore}”</p>`,'ARMORY · '+c.name.toUpperCase());
  $$('[data-item-index]').forEach(b => b.addEventListener('click',()=>{
    const i=Number(b.dataset.itemIndex);
    if(state.equipment[c.id][slot]===i){notify('This item is already equipped.');return;}
    state.equipment[c.id][slot]=i;save();renderDetail();closeModal();notify(`${item(slot,i).name} equipped.`);
  }));
}
function openLimit() {
  const c=current();
  const desc = {cael:'Rise beyond your limits. Cael channels the first light into a sweeping strike, dealing immense holy damage to all enemies and shielding every ally.',lyra:'The heavens answer. Lyra summons a chorus of falling stars, dealing immense astral damage to all enemies and restoring the party’s MP.',rowan:'Become the space between heartbeats. Rowan delivers a thousand shadow strikes, ignoring enemy physical defense.',sera:'Let hope take root. Seraphine restores all allies to full health, revives the fallen, and grants the party a ward of living light.'};
  openModal(c.limit,`<div style="text-align:center;color:#9b88a8">${icon('wing','limit-icon')}</div><p class="ability-description">${desc[c.id]}</p><div class="limit-title" style="margin:23px 0 10px">LIMIT GAUGE <b>74 / 100</b></div><div class="limit-track"><span></span></div><p class="modal-copy">The limit gauge grows as your party faces adversity. This ability becomes available in battle when the gauge reaches 100.</p>`,'LIMIT BREAK · '+c.role.toUpperCase());
}
function openAbility(i) {
  const c=current(), a=characterAbilities[c.id][i], locked=i===3&&!state.learned[c.id];
  openModal(a[0],`<span class="ability-glyph" style="margin:0 auto 20px">${a[3]}</span><p class="ability-description">${a[1]}</p><div class="settings-row"><span>Type</span><span>${a[2]?'Active ability':'Passive ability'}</span></div><div class="settings-row"><span>${locked?'Learning cost':'MP cost'}</span><span>${locked?'200 AP':a[2]||'None'}</span></div>${locked?`<p class="modal-copy">${state.ap[c.id]} ability points available.</p><button class="modal-action" id="learn-ability" ${state.ap[c.id]<200?'disabled':''}>LEARN ABILITY · 200 AP</button>`:`<p class="modal-copy">${a[2]?'Learned and ready to use in battle.':'Learned · This ability is always active.'}</p>`}`,'ABILITIES · '+c.name.toUpperCase());
  $('#learn-ability')?.addEventListener('click',()=>{
    if(state.ap[c.id]<200)return;
    state.ap[c.id]-=200;state.learned[c.id]=true;save();renderDetail();closeModal();notify(`${c.short} learned ${a[0]}.`);
  });
}
function openInventory(filter='all') {
  const allItems=slots.flatMap(s=>gear[s].map((_,i)=>({slot:s,index:i}))).filter(x=>filter==='all'||(filter==='arms'?['weapon','offhand'].includes(x.slot):!['weapon','offhand'].includes(x.slot)));
  openModal('The traveling armory',`<div class="inventory-filter"><button data-filter="all" class="${filter==='all'?'active':''}">All equipment</button><button data-filter="arms" class="${filter==='arms'?'active':''}">Weapons</button><button data-filter="armor" class="${filter==='armor'?'active':''}">Armor & relics</button></div><div class="inventory-grid">${allItems.map(x=>equipmentCard(x.slot,x.index,`data-inventory-slot="${x.slot}" data-inventory-index="${x.index}"`)).join('')}</div><p class="inventory-count">${allItems.length} pieces of equipment · 6 consumables in your travel pack</p>`,'INVENTORY · EQUIPPING '+current().short.toUpperCase());
  $$('[data-filter]').forEach(b=>b.addEventListener('click',()=>openInventory(b.dataset.filter)));
  $$('[data-inventory-slot]').forEach(b=>b.addEventListener('click',()=>{
    const s=b.dataset.inventorySlot,i=Number(b.dataset.inventoryIndex),it=item(s,i);
    openModal(it.name,`<span class="item-art" style="margin:0 auto;width:70px;height:75px">${icon(it.icon)}</span><p class="item-detail-lore">${it.lore}</p><p class="modal-copy">${statSummary(it)}</p><span class="item-rarity ${it.tier}">${'✦'.repeat(it.rarity)} · ${it.tier.toUpperCase()}</span><button class="modal-action" id="inventory-equip">${state.equipment[state.selected][s]===i?'ALREADY EQUIPPED':'EQUIP ON '+current().short.toUpperCase()}</button>`,'ARMORY · '+slotLabels[s]);
    $('#inventory-equip').addEventListener('click',()=>{state.equipment[state.selected][s]=i;save();renderDetail();closeModal();notify(`${it.name} is equipped on ${current().short}.`);});
  }));
}
function openJournal() {
  openModal('Echoes of the Fallen',`<div class="journal-entry"><small>CHAPTER IV · MAIN QUEST</small><h3>A light beneath the ruins</h3><p>The old roads have led you to the Verdant Expanse. Beyond the mist, the broken spires of Aethoria still reach for a sky that has forgotten them. Somewhere within, the first crystal is waiting.</p></div><div class="quest-step done"><span>✓</span><span>Cross the bridge at Willow’s End.</span></div><div class="quest-step done"><span>✓</span><span>Speak with the keeper of the eastern gate.</span></div><div class="quest-step"><span>◇</span><span>Seek the light within the ruins.</span></div><button class="modal-action" id="track-quest">VIEW LOCATION</button>`,'JOURNAL · YOUR STORY SO FAR');
  $('#track-quest').addEventListener('click',openJourney);
}
function openJourney() {
  openModal('The Verdant Expanse',`<div class="map-panel"><div class="map-location">${icon('pin')}<span>The Aethorian Ruins</span><small>YOUR NEXT DESTINATION</small></div></div><p class="modal-copy">Follow the eastern road from Willow’s End. The ruined archway marks the entrance to the old kingdom, where a faint light still shines beneath the stone.</p><div class="settings-row"><span>Region</span><span>Eastern Aethoria</span></div><div class="settings-row"><span>Recommended level</span><span>38–44</span></div><button class="modal-action" id="map-journal">READ QUEST JOURNAL</button>`,'JOURNEY · CHAPTER IV');
  $('#map-journal').addEventListener('click',openJournal);
}
function openFormation() {
  openModal('Strength in Unity',`<p class="modal-copy">Choose the order of your companions. Your bond grants +5% to all attributes, wherever the road may lead.</p><div class="formation-list">${state.order.map((id,i)=>{const c=characters.find(c=>c.id===id);return `<div class="formation-row"><span class="formation-number">0${i+1}</span>${portrait(c)}<span style="flex:1;font-family:var(--serif);font-size:12px">${c.name}</span>${i>0?`<button data-move="${id}" data-delta="-1" aria-label="Move ${c.short} up">↑</button>`:''}${i<3?`<button data-move="${id}" data-delta="1" aria-label="Move ${c.short} down">↓</button>`:''}</div>`;}).join('')}</div>`,'PARTY · FORMATION');
  $$('[data-move]').forEach(b=>b.addEventListener('click',()=>{const i=state.order.indexOf(b.dataset.move),next=i+Number(b.dataset.delta);[state.order[i],state.order[next]]=[state.order[next],state.order[i]];save();renderParty();$('#character-position').innerHTML=`${String(state.order.indexOf(state.selected)+1).padStart(2,'0')} <span>/ 04</span>`;openFormation();}));
}
function openSettings() {
  openModal('A moment of quiet',`<p class="modal-copy">Make the adventure feel a little more like home. Preferences are saved on this device.</p><div class="settings-row"><span>Show numerical HP & MP</span><button class="toggle" role="switch" id="numbers-toggle" aria-label="Show numerical HP and MP" aria-checked="${state.numbers}"></button></div><div class="settings-row"><span>Subtle interface transitions</span><button class="toggle" role="switch" id="transitions-toggle" aria-label="Subtle interface transitions" aria-checked="${state.transitions}"></button></div>`,'SETTINGS');
  for(const [id,key] of [['numbers-toggle','numbers'],['transitions-toggle','transitions']])$('#'+id).addEventListener('click',e=>{state[key]=!state[key];e.currentTarget.setAttribute('aria-checked',state[key]);document.body.classList.toggle('reduced-motion',!state.transitions);save();renderDetail();});
}
$('#close-modal').addEventListener('click',closeModal);
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal')){const r=$('#modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();}});
$('#modal').addEventListener('cancel',()=>setTimeout(closeModal,0));
$('#previous-character').addEventListener('click',()=>switchCharacter(-1));
$('#next-character').addEventListener('click',()=>switchCharacter(1));
$$('[data-tab]').forEach(b=>b.addEventListener('click',()=>{state.tab=b.dataset.tab;renderDetail();}));
$$('[data-nav]').forEach(b=>b.addEventListener('click',()=>{
  const nav=b.dataset.nav;
  if(nav==='character'||nav==='abilities'){state.tab=nav==='abilities'?'abilities':'overview';renderDetail();if(nav==='abilities')$('.detail-panel').scrollIntoView({behavior:state.transitions?'smooth':'instant',block:'nearest'});return;}
  $$('.main-nav button').forEach(x=>{x.classList.toggle('active',x===b);if(x===b)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current');});
  if(nav==='inventory')openInventory();if(nav==='journal')openJournal();if(nav==='journey')openJourney();
}));
$('#objective-button').addEventListener('click',openJournal);
$('#formation-button').addEventListener('click',openFormation);
$('.settings-button').addEventListener('click',openSettings);
document.addEventListener('keydown',e=>{if($('#modal').open||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))return;if(e.key==='ArrowLeft'){e.preventDefault();switchCharacter(-1);}if(e.key==='ArrowRight'){e.preventDefault();switchCharacter(1);}});
document.body.classList.toggle('reduced-motion',!state.transitions);
selectCharacter(state.selected);

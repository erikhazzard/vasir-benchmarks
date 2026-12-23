'use strict';

const ICONS = {
  user: '<circle cx="12" cy="7" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  bag: '<path d="M5 7h14l2 14H3L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
  spark: '<path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z"/><path d="M20 2v4m-2-2h4"/>',
  book: '<path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15"/>',
  coin: '<path d="m12 2 8.7 5v10L12 22l-8.7-5V7L12 2Z"/><path d="M15 8a5 5 0 1 0 1 7v-3h-4"/>',
  settings: '<path d="m10 2-.8 3-2.6 1.5-3-.8-2 3.4L4 11v3l-2.4 1.9 2 3.4 3-.8L9.2 20l.8 3h4l.8-3 2.6-1.5 3 .8 2-3.4L20 14v-3l2.4-1.9-2-3.4-3 .8L14.8 5 14 2h-4Z" transform="translate(1 0) scale(.9)"/><circle cx="12" cy="11.5" r="3"/>',
  swords: '<path d="m4 3 3 1 12 12-3 3L4 7 4 3Zm13 14 4 4m-6-2 4-4M20 3l-3 1-5 5m-3 3-4 4 3 3 4-4m-5 2-4 4m6-2-4-4"/>',
  sword: '<path d="m18 2 4 0v4L9 19l-4-4L18 2ZM4 13l7 7m-4-3-5 5m8-8L20 4"/>',
  shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z"/><path d="M12 6v11m-4-7h8"/>',
  magic: '<path d="m12 2 6 10-6 10-6-10 6-10Zm-6 10h12m-6-10v20M2 5l2 2m16 10 2 2M2 19l2-2M20 7l2-2"/>',
  ward: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z"/><path d="m12 7 3 5-3 5-3-5 3-5Z"/>',
  wind: '<path d="M3 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 16h6a3 3 0 1 1-3 3"/>',
  luck: '<path d="M12 12c-8-1-9-8-4-8 3 0 4 3 4 8Zm0 0c1-8 8-9 8-4 0 3-3 4-8 4Zm0 0c8 1 9 8 4 8-3 0-4-3-4-8Zm0 0c-1 8-8 9-8 4 0-3 3-4 8-4Zm0 0-9 9"/>',
  crown: '<path d="m3 7 5 4 4-7 4 7 5-4-3 13H6L3 7Zm3 10h12"/>',
  coat: '<path d="m8 3-5 4-2 7 4 2 2-5-2 11h14l-2-11 2 5 4-2-2-7-5-4-4 4-4-4Zm4 4v15M8 3l-1 5 5 2 5-2-1-5"/>',
  glove: '<path d="M8 11V4a1.5 1.5 0 0 1 3 0v6-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v7l-4 7H9l-6-9a2 2 0 0 1 3-2l2 2v-2Z"/>',
  boot: '<path d="M7 3h9l-1 11 6 3v5H3v-7l4-3V3Zm0 4h9M3 19h18"/>',
  pendant: '<path d="M5 2c0 7 3 10 7 12 4-2 7-5 7-12M9 12h6l3 5-6 6-6-6 3-5Z"/><path d="m12 14 2 3-2 3-2-3 2-3Z"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  flame: '<path d="M13 2c3 5-4 7 1 10 2-1 3-3 3-5 6 7 5 15-5 15-9 0-10-8-5-13 0 5 4 5 4 2 0-3-1-6 2-9Z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  moon: '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
  location: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  'arrow-right': '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  'arrow-up-right': '<path d="M6 18 18 6M6 6h12v12"/>',
  'chevron-right': '<path d="m9 5 7 7-7 7"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  lock: '<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v3"/>'
};
const icon = (name, size = '') => `<svg class="ui-icon${size ? ` ui-icon--${size}` : ''}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
const $ = (selector) => document.querySelector(selector);
const attributes = [
  {key:'attack',name:'Attack',icon:'sword',base:98}, {key:'defense',name:'Defense',icon:'shield',base:70},
  {key:'magic',name:'Magic',icon:'magic',base:120}, {key:'ward',name:'Magic defense',icon:'ward',base:89},
  {key:'speed',name:'Speed',icon:'wind',base:110}, {key:'luck',name:'Luck',icon:'luck',base:70}
];
const slots = [
  {key:'weapon',name:'Main hand',icon:'sword'}, {key:'head',name:'Head',icon:'crown'},
  {key:'body',name:'Body',icon:'coat'}, {key:'hands',name:'Hands',icon:'glove'},
  {key:'feet',name:'Feet',icon:'boot'}, {key:'accessory',name:'Accessory',icon:'pendant'}
];
const items = [
  {id:'dawnbringer',slot:'weapon',name:'Dawnbringer',rarity:'Relic',level:152,requirement:35,stats:{attack:148,magic:24},description:'A blade tempered in the light of the first crystal. Its edge still remembers the dawn.'},
  {id:'nightfall',slot:'weapon',name:'Nightfall',rarity:'Epic',level:158,requirement:38,stats:{attack:164,magic:8},description:'A darksteel longsword carried by the sentinels of Veyr. Trades magical strength for a sharper physical edge.'},
  {id:'solstice',slot:'weapon',name:'Solstice',rarity:'Relic',level:184,requirement:45,stats:{attack:202,magic:40},description:'The sun-forged blade of a forgotten sovereign. Only a seasoned Aetherblade can awaken it.'},
  {id:'crown-exile',slot:'head',name:'Crown of the Exile',rarity:'Rare',level:136,requirement:30,stats:{defense:14,ward:10},description:'A discreet circlet worn by the last knights of a fallen kingdom. Hidden beneath the hair.'},
  {id:'sentinel-circlet',slot:'head',name:'Sentinel’s Circlet',rarity:'Epic',level:146,requirement:36,stats:{defense:20,ward:18},description:'An engraved silver circlet that steadies the mind against hostile aether.'},
  {id:'pilgrim-hood',slot:'head',name:'Pilgrim’s Hood',rarity:'Rare',level:128,requirement:28,stats:{defense:8,ward:22,magic:8},description:'A soft woven hood favoured by wandering scholars. Its runic lining enhances spellcraft.'},
  {id:'astral-coat',slot:'body',name:'Astral Knight’s Coat',rarity:'Epic',level:148,requirement:35,stats:{defense:62,ward:36},description:'Midnight cloth layered with silver plate. Gold-thread constellations trace the oath of the Astral Knights.'},
  {id:'dawn-plate',slot:'body',name:'Dawnsteel Cuirass',rarity:'Epic',level:154,requirement:38,stats:{defense:76,ward:26,speed:-6},description:'Sun-blessed plate armor. Its greater protection comes at the cost of mobility.'},
  {id:'silk-mantle',slot:'body',name:'Starlit Mantle',rarity:'Rare',level:140,requirement:32,stats:{defense:38,ward:54,magic:12},description:'Moonweave silk that turns aside spells, with little protection against a steel blade.'},
  {id:'runebound',slot:'hands',name:'Runebound Gauntlets',rarity:'Rare',level:132,requirement:30,stats:{defense:16,ward:6},description:'Leather gauntlets inscribed with the protective script of the old kingdom.'},
  {id:'silver-grasp',slot:'hands',name:'Silvergrasp Gloves',rarity:'Epic',level:144,requirement:36,stats:{defense:20,ward:10,attack:6},description:'Articulated silver fingers provide both protection and an unwavering grip.'},
  {id:'wayfarer',slot:'feet',name:'Wayfarer’s Greaves',rarity:'Rare',level:138,requirement:32,stats:{defense:20,ward:10,speed:8},description:'Well-travelled armored boots. The wind seems to follow in their footsteps.'},
  {id:'gale-boots',slot:'feet',name:'Galewalk Boots',rarity:'Epic',level:150,requirement:38,stats:{defense:22,ward:12,speed:16},description:'Boots enchanted with the breath of a wind spirit. Light as a whispered promise.'},
  {id:'moonstone',slot:'accessory',name:'Moonstone Pendant',rarity:'Epic',level:146,requirement:34,stats:{magic:20,speed:10,luck:12},description:'A pale crystal from the lunar ruins. It resonates with the bearer’s own aether.'},
  {id:'lions-heart',slot:'accessory',name:'Lionheart Signet',rarity:'Epic',level:148,requirement:37,stats:{attack:18,defense:10,luck:8},description:'The signet of a fearless royal guard. Courage leaves a mark long after the battle ends.'}
];
const abilities = [
  {id:'astral-slash',name:'Astral Slash',icon:'swords',cost:24,cooldown:8,description:'Unleash a sweeping blade of aether, dealing 240% physical damage to enemies in front of you.'},
  {id:'aegis',name:'Aether Aegis',icon:'ward',cost:32,cooldown:20,description:'Weave a barrier that absorbs damage equal to 25% of maximum HP for 10 seconds.'},
  {id:'gale-step',name:'Gale Step',icon:'wind',cost:16,cooldown:12,description:'Dash through an enemy and gain 20% evasion for 6 seconds.'},
  {id:'ember-edge',name:'Ember Edge',icon:'flame',cost:28,cooldown:10,description:'Imbue your blade with fire. Your next three attacks deal an additional 80% magic damage.'},
  {id:'renewal',name:'Renewal',icon:'heart',cost:40,cooldown:24,description:'Restore 30% of maximum HP and cleanse one negative status effect.'},
  {id:'lunar-strike',name:'Lunar Strike',icon:'moon',cost:36,cooldown:16,description:'Call down a silver arc of moonlight, dealing 300% magic damage to a single enemy.'}
];
const DEFAULT_STATE = { equipment:{weapon:'dawnbringer',head:'crown-exile',body:'astral-coat',hands:'runebound',feet:'wayfarer',accessory:'moonstone'},abilities:['astral-slash','aegis','gale-step'],neutralRarity:false,reduceMotion:false };
const STORAGE_KEY = 'aetherfall-character-v1';
let state = structuredClone(DEFAULT_STATE);
let storageAvailable = true;
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (saved && typeof saved === 'object') {
    slots.forEach(slot => { if(items.some(i => i.id === saved.equipment?.[slot.key] && i.slot === slot.key && i.requirement <= 38)) state.equipment[slot.key] = saved.equipment[slot.key]; });
    if(Array.isArray(saved.abilities) && saved.abilities.length === 3 && new Set(saved.abilities).size === 3 && saved.abilities.every(id => abilities.some(a => a.id === id))) state.abilities = saved.abilities;
    state.neutralRarity = saved.neutralRarity === true;
    state.reduceMotion = saved.reduceMotion === true;
  }
} catch { storageAvailable = false; }
let inputMethod = 'pointer';
let modalOpener = null;
let modalOpenerSelector = null;
let pendingItem = null;
let pendingSlot = null;
let activeAbilitySlot = null;
let undoAction = null;
const modal = $('#detail-modal');

function fillIcons(root = document) { root.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); el.removeAttribute('data-icon'); }); }
function getItem(id) { return items.find(item => item.id === id); }
function getStats(equipment = state.equipment) {
  return Object.fromEntries(attributes.map(a => [a.key, a.base + Object.values(equipment).reduce((total,id) => total + (getItem(id)?.stats[a.key] || 0), 0)]));
}
function getItemLevel() { return Math.round(Object.values(state.equipment).reduce((sum,id) => sum + getItem(id).level, 0) / slots.length); }
function renderAttributes(preview = null) {
  const current = getStats();
  const projected = preview ? getStats(preview) : null;
  $('#attributes').innerHTML = attributes.map(a => {
    const diff = projected ? projected[a.key] - current[a.key] : 0;
    return `<div class="character-attributes__row"><dt class="character-attributes__label"><span class="character-attributes__icon">${icon(a.icon,'small')}</span>${a.name}</dt><dd class="character-attributes__value">${current[a.key]}${diff ? delta(diff) : ''}</dd></div>`;
  }).join('');
}
function delta(value) { return `<span class="character-attributes__delta${value < 0 ? ' character-attributes__delta--negative' : ''}">${value > 0 ? '↑ +' : '↓ '}${value}</span>`; }
function renderEquipment() {
  $('#equipment').innerHTML = slots.map(slot => {
    const item = getItem(state.equipment[slot.key]);
    const rarity = item.rarity.toLowerCase();
    return `<button class="character-equipment__slot" data-equipment="${slot.key}" aria-label="Change ${slot.name.toLowerCase()}: ${item.name}, ${item.rarity}"><span class="character-equipment__icon${rarity !== 'rare' ? ` character-equipment__icon--${rarity}` : ''}">${icon(slot.icon,'large')}</span><span class="character-equipment__info"><span class="character-equipment__category">${slot.name}<span class="character-equipment__rarity${rarity !== 'rare' ? ` character-equipment__rarity--${rarity}` : ''}">${item.rarity}</span></span><span class="character-equipment__name">${item.name}</span></span><span class="character-equipment__arrow">${icon('chevron-right','small')}</span></button>`;
  }).join('');
  $('#item-level').textContent = getItemLevel();
}
function renderAbilities() {
  $('#abilities').innerHTML = state.abilities.map((id,index) => {
    const ability = abilities.find(a => a.id === id);
    return `<button class="character-abilities__slot" data-ability-slot="${index}" aria-label="Change ability ${index+1}: ${ability.name}"><span class="character-abilities__icon">${icon(ability.icon,'large')}</span><span class="character-abilities__name">${ability.name}</span></button>`;
  }).join('');
}
function applyPreferences() {
  document.documentElement.classList.toggle('game-preferences--neutral-rarity',state.neutralRarity);
  document.documentElement.classList.toggle('game-preferences--still',state.reduceMotion);
}
function save() {
  try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); storageAvailable = true; }
  catch { storageAvailable = false; }
  updateSaveStatus();
}
function updateSaveStatus() { $('#save-state').innerHTML = `<span class="game-footer__save-dot"></span>${storageAvailable ? 'Loadout saved locally' : 'Session only · storage unavailable'}`; }
function render() { renderAttributes(); renderEquipment(); renderAbilities(); applyPreferences(); updateSaveStatus(); }

function openModal(title,eyebrow,content,wide = false) {
  if(!modal.open) {
    modalOpener = document.activeElement;
    modalOpenerSelector = null;
    for(const name of ['data-equipment','data-ability-slot','data-action','data-nav']) {
      if(modalOpener?.hasAttribute(name)) { modalOpenerSelector = `[${name}="${modalOpener.getAttribute(name)}"]`; break; }
    }
  }
  $('#modal-title').textContent = title;
  $('#modal-eyebrow').textContent = eyebrow;
  $('#modal-content').innerHTML = content;
  modal.classList.toggle('ui-modal--wide',wide);
  const wasOpen = modal.open;
  if(!wasOpen) {
    modal.showModal();
    document.body.style.overflow = 'hidden';
    if(inputMethod !== 'keyboard' && !state.reduceMotion && !matchMedia('(prefers-reduced-motion: reduce)').matches) modal.animate([{opacity:0},{opacity:1}],{duration:200,easing:'cubic-bezier(.215,.61,.355,1)'});
  }
  if(wasOpen) $('#modal-close').focus({preventScroll:true});
  modal.scrollTop = 0;
}
function closeModal() { modal.close(); }
modal.addEventListener('close',() => {
  pendingItem = null; pendingSlot = null; activeAbilitySlot = null;
  renderAttributes(); document.body.style.overflow = '';
  const opener = modalOpener?.isConnected ? modalOpener : modalOpenerSelector ? $(modalOpenerSelector) : null;
  opener?.focus({preventScroll:true});
});
$('#modal-close').addEventListener('click',closeModal);
modal.addEventListener('click',e => { if(e.target === modal) { const r=modal.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeModal(); } });

function showEquipment(slotKey,itemId = null) {
  const slot = slots.find(s => s.key === slotKey);
  pendingSlot = slotKey; pendingItem = itemId || state.equipment[slotKey];
  const list = items.filter(i => i.slot === slotKey).map(item => {
    const selected = item.id === pendingItem;
    const equipped = state.equipment[slotKey] === item.id;
    const locked = item.requirement > 38;
    return `<button class="equipment-picker__option${selected ? ' is-selected' : ''}" data-pick-item="${item.id}" aria-pressed="${selected}" ${locked ? 'disabled' : ''}><span class="character-equipment__icon${item.rarity !== 'Rare' ? ` character-equipment__icon--${item.rarity.toLowerCase()}` : ''}">${icon(slot.icon,'large')}</span><span><span class="equipment-picker__name">${item.name}</span><span class="equipment-picker__meta">${item.rarity} · Item level ${item.level}</span></span><span class="equipment-picker__state">${locked ? `Requires Lv. ${item.requirement}` : equipped ? 'Equipped' : selected ? 'Selected' : ''}</span></button>`;
  }).join('');
  openModal(`Choose ${slot.name.toLowerCase()}`,'Kael Veyr · Equipment',`<p class="equipment-picker__intro">Compare your gear, then equip the piece that fits your build.</p><div class="equipment-picker__list">${list}</div><div id="item-comparison" aria-live="polite"></div>`);
  renderComparison();
}
function renderComparison() {
  const selected = getItem(pendingItem);
  const currentItem = getItem(state.equipment[pendingSlot]);
  const current = getStats();
  const projection = {...state.equipment,[pendingSlot]:pendingItem};
  const next = getStats(projection);
  const relevant = attributes.filter(a => selected.stats[a.key] || currentItem.stats[a.key]);
  $('#item-comparison').innerHTML = `<p class="equipment-picker__description">${selected.description}</p><dl class="equipment-picker__comparison">${relevant.map(a => `<div class="equipment-picker__comparison-row"><dt>${a.name}</dt><dd class="equipment-picker__comparison-value">${current[a.key]}${current[a.key] !== next[a.key] ? ` → ${next[a.key]}${delta(next[a.key]-current[a.key])}` : ' —'}</dd></div>`).join('')}</dl><div class="equipment-picker__actions"><button class="ui-button ui-button--primary" data-action="equip" ${selected.id === currentItem.id ? 'disabled' : ''}>${selected.id === currentItem.id ? 'Currently equipped' : `Equip ${selected.name}`}</button></div>${selected.id !== currentItem.id ? `<p class="equipment-picker__description">Replaces ${currentItem.name}.</p>` : ''}`;
  renderAttributes(projection);
}
function equipItem() {
  const item = getItem(pendingItem);
  if(!item || item.requirement > 38 || item.slot !== pendingSlot) return;
  const previous = {...state.equipment};
  state.equipment[pendingSlot] = item.id;
  closeModal(); render(); save();
  toast(`${item.name} equipped.`,() => { state.equipment = previous; render(); save(); });
}
function optimizeEquipment() {
  const previous = {...state.equipment};
  const score = item => Object.entries(item.stats).reduce((sum,[key,value]) => sum + value * (key === 'attack' ? 1.5 : key === 'speed' ? 1.2 : 1),0);
  slots.forEach(slot => {
    const best = items.filter(i => i.slot === slot.key && i.requirement <= 38).sort((a,b) => score(b)-score(a))[0];
    state.equipment[slot.key] = best.id;
  });
  const changes = slots.filter(s => previous[s.key] !== state.equipment[s.key]).length;
  if(!changes) { toast('Your best balanced equipment is already equipped.'); return; }
  render(); save();
  toast(`${changes} pieces optimized for a balanced build.`,() => {state.equipment = previous; render(); save();});
}

function showInventory() {
  openModal('Inventory',`${items.length} pieces · Equipment`, `<div class="equipment-picker__filter"><label class="equipment-picker__label" for="inventory-search">Find equipment</label><input class="equipment-picker__search" id="inventory-search" type="search" placeholder="Search by name…"><label class="equipment-picker__label" for="inventory-filter">Slot</label><select class="equipment-picker__select" id="inventory-filter"><option value="all">All equipment</option>${slots.map(s=>`<option value="${s.key}">${s.name}</option>`).join('')}</select><label class="equipment-picker__label" for="inventory-sort">Sort</label><select class="equipment-picker__select" id="inventory-sort"><option value="level">Item level</option><option value="name">Name</option></select></div><div class="equipment-picker__list" id="inventory-results" aria-live="polite"></div>`,true);
  renderInventory();
}
function renderInventory() {
  const search = $('#inventory-search').value.toLowerCase().trim();
  const filter = $('#inventory-filter').value;
  const sort = $('#inventory-sort').value;
  const matches = items.filter(i => (filter === 'all' || i.slot === filter) && i.name.toLowerCase().includes(search)).sort((a,b) => sort === 'name' ? a.name.localeCompare(b.name) : b.level-a.level);
  $('#inventory-results').innerHTML = matches.length ? matches.map(item => {
    const slot = slots.find(s=>s.key === item.slot);
    return `<button class="equipment-picker__option" data-inventory-item="${item.id}" ${item.requirement > 38 ? 'disabled' : ''}><span class="character-equipment__icon${item.rarity !== 'Rare' ? ` character-equipment__icon--${item.rarity.toLowerCase()}` : ''}">${icon(slot.icon,'large')}</span><span><span class="equipment-picker__name">${item.name}</span><span class="equipment-picker__meta">${slot.name} · ${item.rarity} · Item level ${item.level}</span></span><span class="equipment-picker__state">${item.requirement > 38 ? `Requires Lv. ${item.requirement}` : state.equipment[item.slot] === item.id ? 'Equipped' : 'Compare →'}</span></button>`;
  }).join('') : '<p class="equipment-picker__empty">No equipment matches this search. Try a shorter name or choose all equipment.</p>';
}
function showAbilities(slotIndex = null) {
  activeAbilitySlot = slotIndex;
  const description = slotIndex === null ? 'Choose an ability to inspect it or add it to your three battle slots.' : `Choose a replacement for ${abilities.find(a=>a.id === state.abilities[slotIndex]).name} in slot ${slotIndex+1}.`;
  openModal('Battle abilities',slotIndex === null ? 'Aetherblade · 6 abilities learned' : `Battle slot ${slotIndex+1} of 3`,`<p class="ability-picker__intro">${description}</p><div class="ability-picker__list">${abilities.map(a => {
    const isEquipped = state.abilities.includes(a.id);
    return `<button class="ability-picker__option${isEquipped ? ' is-equipped' : ''}" data-pick-ability="${a.id}" aria-pressed="${isEquipped}"><span class="ability-picker__icon">${icon(a.icon,'large')}</span><span><span class="ability-picker__name">${a.name}</span><span class="ability-picker__description">${a.description}</span><span class="ability-picker__cost">${a.cost} MP · ${a.cooldown}s cooldown</span></span><span class="ability-picker__state">${isEquipped ? 'Equipped' : slotIndex === null ? 'Choose →' : 'Equip →'}</span></button>`;
  }).join('')}</div>`,true);
}
function chooseAbility(id) {
  const ability = abilities.find(a=>a.id === id);
  if(!ability) return;
  const existing = state.abilities.indexOf(id);
  if(existing !== -1) {
    openModal(ability.name,`Equipped in slot ${existing+1}`,`<div class="character-lore"><p class="character-lore__paragraph">${ability.description}</p><dl class="character-lore__facts"><div class="character-lore__fact"><dt>Magic cost</dt><dd class="character-lore__value">${ability.cost} MP</dd></div><div class="character-lore__fact"><dt>Cooldown</dt><dd class="character-lore__value">${ability.cooldown} seconds</dd></div></dl></div><div class="equipment-picker__actions"><button class="ui-button ui-button--primary" data-replace-slot="${existing}">Replace this ability</button></div>`);
    return;
  }
  if(activeAbilitySlot !== null) { equipAbility(id,activeAbilitySlot); return; }
  openModal(`Equip ${ability.name}`,'Choose an ability to replace',`<p class="ability-picker__intro">${ability.description}</p><div class="ability-picker__list">${state.abilities.map((current,index)=>{ const a=abilities.find(v=>v.id === current); return `<button class="ability-picker__option" data-equip-ability="${id}" data-target-slot="${index}"><span class="ability-picker__icon">${icon(a.icon)}</span><span><span class="ability-picker__name">${a.name}</span><span class="ability-picker__cost">Battle slot ${index+1}</span></span><span class="ability-picker__state">Replace →</span></button>`; }).join('')}</div>`);
}
function equipAbility(id,slot) {
  if(!Number.isInteger(slot)||slot<0||slot>2||state.abilities.includes(id)||!abilities.some(a=>a.id===id)) return;
  const previous = [...state.abilities];
  state.abilities[slot]=id;
  closeModal(); renderAbilities(); save();
  toast(`${abilities.find(a=>a.id===id).name} equipped in slot ${slot+1}.`,()=>{state.abilities=previous;renderAbilities();save();});
}
function showProfile() {
  openModal('Kael Veyr','The Dawnsworn',`<div class="character-lore"><blockquote class="character-lore__quote">“If the light has forgotten us, then we will carry it ourselves.”</blockquote><p class="character-lore__paragraph">Once a knight of the Astral Order, Kael walks the fractured roads of the Crystalline Reach in search of the dawn that never came.</p><p class="character-lore__paragraph">The crystal at his side is all that remains of his homeland. With every battle, its light grows a little stronger—and the promise he made a little harder to keep.</p><dl class="character-lore__facts"><div class="character-lore__fact"><dt>Homeland</dt><dd class="character-lore__value">Kingdom of Veyr</dd></div><div class="character-lore__fact"><dt>Allegiance</dt><dd class="character-lore__value">The Astral Order</dd></div><div class="character-lore__fact"><dt>Weapon of choice</dt><dd class="character-lore__value">Longsword</dd></div></dl></div>`);
}
function showAttributes() {
  const values=getStats();
  openModal('Character attributes','Kael Veyr · Level 38',`<div class="character-lore"><p class="character-lore__paragraph">Values include your currently equipped gear. Compare an item to preview its effect.</p><dl class="character-lore__facts">${attributes.map(a=>`<div class="character-lore__fact"><dt>${a.name}</dt><dd class="character-lore__value">${values[a.key]}</dd></div>`).join('')}<div class="character-lore__fact"><dt>Critical chance</dt><dd class="character-lore__value">${(5+values.luck*.1).toFixed(1)}%</dd></div><div class="character-lore__fact"><dt>Wind resistance</dt><dd class="character-lore__value">15%</dd></div><div class="character-lore__fact"><dt>Fire / Ice / Lightning resistance</dt><dd class="character-lore__value">0%</dd></div></dl></div>`);
}
function showJournal() {
  openModal('Journal','The Crystalline Reach',`<div class="character-journal"><p class="character-journal__chapter">Chapter IV · Main quest</p><h3 class="character-journal__title">A light in the ruins</h3><p class="character-journal__description">Beyond the shattered spires of Asterveil, a crystal has begun to sing. Follow its call into the old sanctuary and discover what remains of the Astral Order.</p><ul class="character-journal__objectives"><li class="character-journal__objective character-journal__objective--complete">${icon('check')}Reach the Crystalline Pass</li><li class="character-journal__objective character-journal__objective--complete">${icon('check')}Speak with the wandering keeper</li><li class="character-journal__objective">${icon('spark')}Enter the Sanctuary of First Light</li></ul></div>`);
}
function showLimit() {
  openModal('Dawn’s Requiem','Limit break · Rank II',`<div class="character-lore"><p class="character-lore__quote">One oath. A thousand blades of light.</p><p class="character-lore__paragraph">Channel the full radiance of the dawn crystal into a devastating strike. Deals 1,200% physical damage to a single target and restores 20% HP to all party members.</p><dl class="character-lore__facts"><div class="character-lore__fact"><dt>Requirement</dt><dd class="character-lore__value">2 limit segments</dd></div><div class="character-lore__fact"><dt>Target</dt><dd class="character-lore__value">Single enemy</dd></div><div class="character-lore__fact"><dt>Availability</dt><dd class="character-lore__value">During battle</dd></div></dl></div><div class="equipment-picker__actions"><button class="ui-button ui-button--primary" disabled>Available during battle</button></div>`);
}
function showSettings() {
  openModal('Screen preferences','Accessibility',`<label class="game-settings__row"><span>Reduce motion<span class="game-settings__description">Remove press and panel animations.</span></span><input class="game-settings__input" type="checkbox" id="reduce-motion" ${state.reduceMotion?'checked':''}></label><label class="game-settings__row"><span>Neutral rarity colors<span class="game-settings__description">Use ivory for all item rarities. Text labels remain visible.</span></span><input class="game-settings__input" type="checkbox" id="neutral-rarity" ${state.neutralRarity?'checked':''}></label><p class="game-settings__note">Your system’s reduced-motion preference is always respected. Preferences and equipment are saved in this browser.</p>`);
}
function toast(message,undo = null) {
  $('#toast-message').textContent=message; undoAction=undo;
  $('#toast-undo').hidden=!undo;
  $('#toast').style.transitionDuration=inputMethod==='keyboard'?'0ms':'';
  $('#toast').classList.add('is-visible');
}
function hideToast() { $('#toast').classList.remove('is-visible'); undoAction=null; }
$('#toast-close').addEventListener('click',hideToast);
$('#toast-undo').addEventListener('click',()=>{if(undoAction)undoAction();toast('Previous loadout restored.');});

document.addEventListener('pointerdown',()=>{inputMethod='pointer';document.querySelectorAll('.ui-button').forEach(b=>b.style.transitionDuration='');});
document.addEventListener('keydown',e=>{
  inputMethod='keyboard';
  document.querySelectorAll('.ui-button').forEach(b=>b.style.transitionDuration='0ms');
  const editing=e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLTextAreaElement||e.target.isContentEditable;
  if(editing||e.metaKey||e.ctrlKey||e.altKey||modal.open)return;
  if(e.key.toLowerCase()==='i'){e.preventDefault();showInventory();}
  if(e.key.toLowerCase()==='a'){e.preventDefault();showAbilities();}
});
document.addEventListener('click',e=>{
  const button=e.target.closest('button'); if(!button||button.disabled)return;
  if(button.dataset.equipment) return showEquipment(button.dataset.equipment);
  if(button.dataset.pickItem){pendingItem=button.dataset.pickItem;document.querySelectorAll('[data-pick-item]').forEach(b=>{const selected=b.dataset.pickItem===pendingItem;b.classList.toggle('is-selected',selected);b.setAttribute('aria-pressed',String(selected));const item=getItem(b.dataset.pickItem);b.querySelector('.equipment-picker__state').textContent=item.requirement>38?`Requires Lv. ${item.requirement}`:state.equipment[pendingSlot]===item.id?'Equipped':selected?'Selected':'';});return renderComparison();}
  if(button.dataset.inventoryItem){const item=getItem(button.dataset.inventoryItem);return showEquipment(item.slot,item.id);}
  if(button.dataset.abilitySlot!==undefined)return showAbilities(Number(button.dataset.abilitySlot));
  if(button.dataset.pickAbility)return chooseAbility(button.dataset.pickAbility);
  if(button.dataset.replaceSlot!==undefined)return showAbilities(Number(button.dataset.replaceSlot));
  if(button.dataset.equipAbility)return equipAbility(button.dataset.equipAbility,Number(button.dataset.targetSlot));
  if(button.dataset.nav){({character:()=>{if(modal.open)closeModal();},inventory:showInventory,abilities:showAbilities,journal:showJournal})[button.dataset.nav]?.();return;}
  const actions={profile:showProfile,attributes:showAttributes,settings:showSettings,limit:showLimit,optimize:optimizeEquipment,equip:equipItem};
  actions[button.dataset.action]?.();
});
document.addEventListener('input',e=>{if(e.target.id==='inventory-search')renderInventory();});
document.addEventListener('change',e=>{
  if(['inventory-filter','inventory-sort'].includes(e.target.id))renderInventory();
  if(e.target.id==='reduce-motion'){state.reduceMotion=e.target.checked;applyPreferences();save();}
  if(e.target.id==='neutral-rarity'){state.neutralRarity=e.target.checked;applyPreferences();save();}
});
fillIcons(); render();
const characterImage = $('.character-art__image');
function handleArtworkFailure() { $('.character-art').hidden = true; $('.character-screen').classList.add('character-screen--without-art'); }
characterImage.addEventListener('error',handleArtworkFailure);
if(characterImage.complete && characterImage.naturalWidth === 0) handleArtworkFailure();
// Storage can exist but reject writes; verify once so the footer reports the real state.
save();

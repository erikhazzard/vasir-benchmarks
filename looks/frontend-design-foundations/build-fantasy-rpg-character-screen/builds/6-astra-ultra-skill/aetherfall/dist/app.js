const icons = {
  user: '<circle cx="12" cy="7" r="3"/><path d="M5 21v-3a7 7 0 0 1 14 0v3M8 21h8"/>',
  bag: '<path d="M5 7h14l1 14H4L5 7Z M9 8V5a3 3 0 0 1 6 0v3M9 13h6"/>',
  sparkles: '<path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z M20 2v4m-2-2h4"/>',
  book: '<path d="M12 5C8 2 3 3 3 3v16s5-1 9 2c4-3 9-2 9-2V3s-5-1-9 2Z M12 5v16"/>',
  coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v5c0 4 14 4 14 0V6M5 11v5c0 4 14 4 14 0v-5"/>',
  location: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  sword: '<path d="m14 3 7-1-1 7L9 20 4 15 14 3Z M11 13l-8-2m10 2 1 8M4 20l-2 2M5 16l3 3M12 12l5-6"/>',
  swords: '<path d="m3 2 5 1 12 15-3 3L4 7 3 2Zm18 0-5 1-5 6m-3 4-5 5 3 3 5-6M3 14l7 7m4 0 7-7M3 21l2-2m14 0 2 2"/>',
  crown: '<path d="m3 5 4 4 5-6 5 6 4-4-2 13H5L3 5Z M5 21h14M6 14h12"/>',
  armor: '<path d="m8 3-5 3 2 6 3-1-2 10h12l-2-10 3 1 2-6-5-3c-1 4-7 4-8 0Z M12 8v11M8 14h8"/>',
  glove: '<path d="M7 12V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v8c0 4-3 7-6 7h-2c-3 0-4-2-5-4L3 12a2 2 0 0 1 3-2l1 2Z"/>',
  gem: '<path d="m8 3 8 0 5 6-9 13L3 9l5-6Z M3 9h18M8 3l-1 6 5 13 5-13-1-6M7 9h10"/>',
  shield: '<path d="m12 2 9 4v6c0 6-9 10-9 10s-9-4-9-10V6l9-4Z M12 6v12M8 11h8"/>',
  heart: '<path d="M20 4c-3-3-7-1-8 2-1-3-5-5-8-2-6 6 8 17 8 17S26 10 20 4Z"/>',
  feather: '<path d="M3 21 17 7M6 18C-1 8 10 1 20 3c2 10-5 21-14 15ZM9 15h7M12 12h7M9 15V8"/>',
  clover: '<path d="M12 11C3 8 5 2 9 3c2-4 6-2 5 2 5-2 8 3 4 5 5 3 1 8-3 5 1 6-5 7-6 3-5 2-8-3-4-5 0-2 3-3 7-2ZM12 12l7 9"/>',
  flame: '<path d="M12 2c2 6-4 6-2 11 1-2 4-2 5-6 8 9 4 15-3 15S1 14 6 8c0 5 3 4 3 1 0-3 1-5 3-7Z"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>',
  wind: '<path d="M3 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 17h5a2 2 0 1 1-2 2"/>',
  moon: '<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3"/>',
  settings: '<path d="m10 2-1 3-3 1-3 3 2 3-2 3 3 3 3 1 1 3h4l1-3 3-1 3-3-2-3 2-3-3-3-3-1-1-3h-4Z"/><circle cx="12" cy="12" r="3"/>',
  bow: '<path d="M4 2c16 1 17 18 18 18L4 2Zm0 0v18h18M2 22 17 7m-5 0h5v5"/>'
};
const icon = (name) => `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.gem}</svg>`;
const fillIcons = (root = document) => root.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const $ = id => document.getElementById(id);
const format = value => value.toLocaleString('en-US');
const slots = [
  { id: 'weapon', name: 'Main hand', icon: 'sword' }, { id: 'head', name: 'Head', icon: 'crown' },
  { id: 'body', name: 'Body', icon: 'armor' }, { id: 'hands', name: 'Hands', icon: 'glove' },
  { id: 'accessory', name: 'Accessory', icon: 'gem' }
];
const items = [
  { id: 'dawn', name: 'Dawnbringer', slot: 'weapon', rarity: 'Legendary', level: 145, min: 40, job: 0, stats: { attack: 84, magic: 16 }, description: 'Forged in the last light of a fallen sun. Its edge remembers every oath.' },
  { id: 'oath', name: 'The Silver Oath', slot: 'weapon', rarity: 'Rare', level: 130, min: 35, job: 0, stats: { attack: 72, defense: 20 }, description: 'A knight’s steadfast companion. Trades raw power for a stronger guard.' },
  { id: 'starfall', name: 'Starfall Requiem', slot: 'weapon', rarity: 'Legendary', level: 180, min: 50, job: 0, stats: { attack: 120, magic: 28 }, description: 'A blade of meteoric iron, waiting for a worthy hand.' },
  { id: 'tides', name: 'Staff of the Tides', slot: 'weapon', rarity: 'Legendary', level: 142, min: 38, job: 1, stats: { attack: 18, magic: 80 }, description: 'The sea whispers its oldest spells through this crystal.' },
  { id: 'willow', name: 'Whispering Willow', slot: 'weapon', rarity: 'Rare', level: 126, min: 30, job: 1, stats: { attack: 12, magic: 62, spirit: 22 }, description: 'A living branch that steadies the spirit of its bearer.' },
  { id: 'nightwind', name: 'Nightwind', slot: 'weapon', rarity: 'Legendary', level: 140, min: 38, job: 2, stats: { attack: 78, dexterity: 14 }, description: 'An arrow loosed from this bow makes no sound until it finds its mark.' },
  { id: 'longbow', name: 'Sentinel’s Longbow', slot: 'weapon', rarity: 'Rare', level: 125, min: 32, job: 2, stats: { attack: 65, dexterity: 22 }, description: 'Carried by the watchers of the ancient forest.' },
  { id: 'circlet', name: 'Wanderer’s Circlet', slot: 'head', rarity: 'Rare', level: 132, min: 30, stats: { defense: 24, spirit: 12 }, description: 'A silver circlet etched with the paths between distant stars.' },
  { id: 'crown', name: 'Crown of Still Waters', slot: 'head', rarity: 'Epic', level: 140, min: 38, stats: { defense: 18, spirit: 24, magic: 8 }, description: 'A clear mind is the greatest defense against the dark.' },
  { id: 'cuirass', name: 'Nocturne Cuirass', slot: 'body', rarity: 'Epic', level: 140, min: 38, stats: { defense: 76, vitality: 16 }, description: 'Layers of moonsteel turn aside even the sharpest blade.' },
  { id: 'robe', name: 'Veilweaver’s Mantle', slot: 'body', rarity: 'Epic', level: 138, min: 36, stats: { defense: 42, magic: 24, spirit: 16 }, description: 'Cloth woven where the waking world meets the veil.' },
  { id: 'leather', name: 'Duskstalker Leathers', slot: 'body', rarity: 'Rare', level: 135, min: 35, stats: { defense: 55, dexterity: 20 }, description: 'Supple hide that vanishes into the shadows between trees.' },
  { id: 'gauntlets', name: 'Runebound Gauntlets', slot: 'hands', rarity: 'Epic', level: 136, min: 35, stats: { defense: 28, strength: 14 }, description: 'Ancient runes lend the strength of those who came before.' },
  { id: 'gloves', name: 'Astral Silk Gloves', slot: 'hands', rarity: 'Rare', level: 130, min: 32, stats: { defense: 14, magic: 18, dexterity: 8 }, description: 'A delicate thread between intent and incantation.' },
  { id: 'pendant', name: 'Moonstone Pendant', slot: 'accessory', rarity: 'Epic', level: 138, min: 35, stats: { magic: 12, spirit: 16, luck: 8 }, description: 'A fragment of the moon, warm against the heart.' },
  { id: 'ring', name: 'Lionheart Signet', slot: 'accessory', rarity: 'Rare', level: 134, min: 34, stats: { strength: 18, vitality: 12 }, description: 'The seal of a forgotten king. Courage remembers its name.' }
];
const members = [
  { name: 'Caelan Ashford', short: 'Caelan', job: 'Duskblade', role: 'Vanguard · Melee DPS', level: 42, hp: 4280, hpMax: 4680, mp: 186, mpMax: 240, xp: 32450, xpMax: 48000, art: 'caelan', crest: 'swords', base: { strength: 172, vitality: 138, magic: 84, spirit: 100, dexterity: 96, luck: 34, attack: 240, defense: 140 }, gear: ['dawn','circlet','cuirass','gauntlets','pendant'], limit: 'Eclipse Edge', limitText: 'A blade between light and shadow.', limitDescription: 'Gather the last light into your blade, then release a devastating wave of twilight. Deals 2,400 potency to all enemies and grants the party a shield for 12 seconds.', quote: '“Even a fading light can guide the way.”', abilities: [{name:'Veilstrike', icon:'sword', cost:24, type:'Physical', text:'Slip through the veil and strike a single target for 280 potency.'},{name:'Umbral Guard',icon:'shield',cost:32,type:'Defense',text:'Reduce incoming damage by 30% for 8 seconds.'},{name:'Crescent Arc',icon:'moon',cost:38,type:'Area attack',text:'Sweep a crescent of shadow through nearby enemies for 180 potency.'},{name:'Dawn’s Resolve',icon:'sparkles',cost:45,type:'Support',text:'Restore 20% of maximum HP and resist interruption for 6 seconds.'}] },
  { name: 'Lyra Wynthorne', short: 'Lyra', job: 'Tidecaller', role: 'Arcanist · Magic DPS', level: 40, hp: 2860, hpMax: 3200, mp: 384, mpMax: 420, xp: 28100, xpMax: 44000, art:'mage', crest:'sparkles', base:{strength:62,vitality:88,magic:182,spirit:146,dexterity:92,luck:48,attack:76,defense:96}, gear:['tides','crown','robe','gloves','pendant'], limit:'Celestial Tide',limitText:'The heavens answer the deep.',limitDescription:'Call a wave of starlit water across the battlefield. Deals 2,800 magic potency to every enemy and restores 15% of the party’s mana.',quote:'“The sea keeps every story we forget.”',abilities:[{name:'Tidal Lance',icon:'gem',cost:36,type:'Water magic',text:'Pierce a single target with a surge of water for 320 magic potency.'},{name:'Frostveil',icon:'snow',cost:28,type:'Defense',text:'Wrap the party in ice, reducing magic damage by 25% for 10 seconds.'},{name:'Astral Rain',icon:'sparkles',cost:52,type:'Area magic',text:'Rain stars upon all enemies for 220 magic potency.'},{name:'Healing Current',icon:'heart',cost:44,type:'Healing',text:'Restore 35% of an ally’s maximum HP.'}]},
  { name: 'Riven Blackthorn', short:'Riven',job:'Wayfarer',role:'Ranger · Ranged DPS',level:41,hp:3520,hpMax:3880,mp:142,mpMax:180,xp:35600,xpMax:46000,art:'ranger',crest:'bow',base:{strength:126,vitality:110,magic:64,spirit:86,dexterity:174,luck:72,attack:226,defense:110},gear:['nightwind','circlet','leather','gloves','ring'],limit:'Thousand Arrows',limitText:'Silent as the falling night.',limitDescription:'Loose a storm of spectral arrows for 2,600 potency. Each arrow finds its mark, ignoring enemy evasion and defense bonuses.',quote:'“There is always another path.”',abilities:[{name:'Piercing Shot',icon:'bow',cost:20,type:'Physical',text:'Fire a piercing arrow for 300 potency, ignoring 20% of defense.'},{name:'Windstep',icon:'wind',cost:18,type:'Evasion',text:'Gain 35% evasion and increased movement speed for 8 seconds.'},{name:'Arrowstorm',icon:'feather',cost:38,type:'Area attack',text:'Fire a volley at all enemies for 200 potency.'},{name:'Hunter’s Mark',icon:'moon',cost:24,type:'Support',text:'Mark a target, increasing the party’s critical chance against it by 15%.'}]}
];
const lookup = id => items.find(item => item.id === id);
let state = { member: 0, gear: members.map(m => [...m.gear]), skills: [0,0,0], contrast: false };
let storageAvailable = true;
try {
  const saved = JSON.parse(localStorage.getItem('aetherfall-v1'));
  if (saved && Number.isInteger(saved.member) && members[saved.member] && Array.isArray(saved.gear) && saved.gear.length === 3 && saved.gear.every((gear,i) => Array.isArray(gear) && gear.length === 5 && gear.every((id,j) => {const item=lookup(id); return item && item.slot===slots[j].id && (item.job===undefined || item.job===i) && item.min<=members[i].level;}))) {
    state = { ...state, ...saved, skills: Array.isArray(saved.skills) && saved.skills.length===3 && saved.skills.every(s=>Number.isInteger(s)&&s>=0&&s<4) ? saved.skills : [0,0,0] };
  }
} catch { storageAvailable = false; }
let view = 'character';
let modalTrigger;
let toastTimer;
let keyboardInteraction = false;
const member = () => members[state.member];
const equipped = () => state.gear[state.member].map(lookup);
function statsFor(gear = equipped()) { const stats = {...member().base}; gear.forEach(item => Object.entries(item.stats).forEach(([key,value]) => stats[key]=(stats[key]||0)+value)); return stats; }
function persist() {
  try { localStorage.setItem('aetherfall-v1',JSON.stringify(state)); storageAvailable=true; }
  catch { storageAvailable=false; }
  $('save-state').innerHTML = icon(storageAvailable?'check':'lock') + (storageAvailable?'Progress saved locally':'Session only · storage unavailable');
}
function toast(message) { clearTimeout(toastTimer); $('toast').textContent=message; $('toast').classList.add('is-visible'); toastTimer=setTimeout(()=>$('toast').classList.remove('is-visible'),4500); }
function render() {
  const m = member(); const stats=statsFor();
  $('character-name').textContent=m.name; $('job-label').textContent=m.job; $('level').textContent=m.level;
  $('party-index').textContent=`0${state.member+1} / 03`; $('portrait-class').textContent=m.job; $('portrait-role').textContent=m.role;
  $('character-art').className='character-portrait__art'+(m.art==='caelan'?'':` character-portrait__art--${m.art}`);
  $('character-art').setAttribute('aria-label',`${m.name}, ${m.job}, beneath moonlit cathedral ruins`);
  document.querySelector('.character-portrait__crest').innerHTML=icon(m.crest);
  $('vitals').innerHTML=[['HP',m.hp,m.hpMax,''],['MP',m.mp,m.mpMax,'mana'],['EXP',m.xp,m.xpMax,'experience']].map(([label,value,total,tone])=>`<div class="vital-stat"><div class="vital-stat__label"><span>${label}</span><span class="vital-stat__numbers">${format(value)} <span class="vital-stat__total">/ ${format(total)}</span></span></div><div class="vital-stat__track" role="meter" aria-label="${label}" aria-valuenow="${value}" aria-valuemax="${total}" aria-valuemin="0"><div class="vital-stat__fill${tone?' vital-stat__fill--'+tone:''}" style="--fill:${value/total*100}%"></div></div></div>`).join('');
  $('equipment-list').innerHTML=equipped().map((item,i)=>`<button class="equipment-item${i===0?' is-selected':''}" data-slot="${item.slot}" aria-pressed="${i===0}" aria-label="Change ${slots[i].name}: ${item.name}"><span class="equipment-item__icon">${icon(i===0?m.crest:slots[i].icon)}</span><span class="equipment-item__text"><span class="equipment-item__slot">${slots[i].name}</span><span class="equipment-item__name">${item.name}</span></span><span class="equipment-item__arrow">${icon('chevron')}</span></button>`).join('');
  $('item-level').innerHTML=`Item level <strong>${Math.round(equipped().reduce((s,i)=>s+i.level,0)/5)}</strong>`;
  const attrIcons=['swords','heart','sparkles','feather','bow','clover'];
  $('attributes').innerHTML=['strength','vitality','magic','spirit','dexterity','luck'].map((key,i)=>`<div class="character-stats__row"><dt class="character-stats__label">${icon(attrIcons[i])}${key[0].toUpperCase()+key.slice(1)}</dt><dd class="character-stats__value">${stats[key]}</dd></div>`).join('');
  $('combat-stats').innerHTML=[[stats.attack,'Attack'],[stats.defense,'Defense'],[(12+stats.luck*.15).toFixed(1)+'%','Critical rate'],[Math.round(88+stats.dexterity*.25),'Speed']].map(([value,label])=>`<div class="combat-stat"><div class="combat-stat__value">${value}</div><span class="combat-stat__label">${label}</span></div>`).join('');
  $('resistances').innerHTML=[['flame','Fire','fire',15],['snow','Ice','ice',10],['bolt','Lightning','lightning',5],['wind','Wind','wind',10],['moon','Dark','dark',25]].map(([ic,label,tone,value])=>`<div class="element-stat"><span class="element-stat__icon element-stat__icon--${tone}">${icon(ic)}</span><span class="element-stat__name">${label}</span><span>${value+(state.member===1?5:0)}%</span></div>`).join('');
  $('limit-name').textContent=m.limit; $('limit-type').textContent=m.limitText; $('character-quote').textContent=m.quote;
  $('limit-break').setAttribute('aria-label',`Inspect ${m.limit} limit break`);
  $('party-roster').innerHTML=members.map((person,i)=>`<button class="party-roster__member${state.member===i?' is-selected':''}" data-member="${i}" aria-pressed="${state.member===i}" aria-label="Select ${person.name}, level ${person.level} ${person.job}" title="${person.name} · ${person.job}"><img class="party-roster__image${i?' party-roster__image--'+person.art:''}" src="assets/${i?'party':'caelan'}.png" alt=""><span class="party-roster__number">${i+1}</span></button>`).join('');
  renderAbilities();
  document.documentElement.style.setProperty('--color-text-muted',state.contrast?'#b4c1c7':'#7f9199');
  persist();
}
function renderAbilities() {
  $('ability-list').innerHTML=member().abilities.map((a,i)=>`<button class="ability-item${state.skills[state.member]===i?' is-selected':''}" data-ability="${i}" aria-pressed="${state.skills[state.member]===i}"><span class="equipment-item__icon">${icon(a.icon)}</span><span class="ability-item__details"><span class="ability-item__name">${a.name}</span><span class="ability-item__cost">${a.cost} MP · ${a.type}</span></span><span class="ability-item__state">${state.skills[state.member]===i?'Active':icon('chevron')}</span></button>`).join('');
}
function openModal(title,eyebrow,content) {
  modalTrigger=document.activeElement;
  $('modal-title').textContent=title; $('modal-eyebrow').textContent=eyebrow; $('modal-content').innerHTML=content;
  fillIcons($('item-modal'));
  if (!$('item-modal').open) $('item-modal').showModal();
  $('item-modal').classList.add('is-open');
  if (!keyboardInteraction && !matchMedia('(prefers-reduced-motion: reduce)').matches) $('item-modal').animate([{opacity:0},{opacity:1}],{duration:200,easing:'cubic-bezier(.215,.61,.355,1)'});
}
function closeModal() { $('item-modal').close(); }
$('item-modal').addEventListener('close',()=>{ $('item-modal').classList.remove('is-open'); if(modalTrigger?.isConnected) modalTrigger.focus({preventScroll:true}); });
$('close-modal').addEventListener('click',closeModal);
$('item-modal').addEventListener('click',e=>{ if(e.target===$('item-modal')) {const r=$('item-modal').getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeModal();} });
function itemCard(item, showComparison=true) {
  const current=equipped().find(i=>i.slot===item.slot); const isEquipped=item.id===current.id;
  const canUse=(item.job===undefined||item.job===state.member)&&item.min<=member().level;
  const statKeys=[...new Set([...Object.keys(item.stats),...(showComparison?Object.keys(current.stats):[])])];
  const changes=statKeys.map(key=>{const delta=(item.stats[key]||0)-(current.stats[key]||0); return `<span>${key[0].toUpperCase()+key.slice(1)} ${item.stats[key]||0}${showComparison&&!isEquipped&&delta?` <span class="stat-change${delta<0?' stat-change--negative':''}">(${delta>0?'+':''}${delta})</span>`:''}</span>`;}).join('');
  let preview='';
  if(showComparison&&!isEquipped&&canUse){
    const before=statsFor(); const after=statsFor(equipped().map(i=>i.slot===item.slot?item:i));
    before.critical=(12+before.luck*.15).toFixed(1)+'%'; after.critical=(12+after.luck*.15).toFixed(1)+'%';
    before.speed=Math.round(88+before.dexterity*.25); after.speed=Math.round(88+after.dexterity*.25);
    const changed=Object.keys(before).filter(key=>before[key]!==after[key]);
    preview=`<p class="item-option__replacement">Replaces <strong>${current.name}</strong></p><div class="item-option__preview" aria-label="Resulting character stats">${changed.map(key=>`<div class="item-option__preview-row"><span>${key==='critical'?'Critical rate':key[0].toUpperCase()+key.slice(1)}</span><span>${before[key]} → ${after[key]}</span></div>`).join('')}</div>`;
  }
  return `<article class="item-option"><div class="item-option__heading"><span class="equipment-item__icon">${icon(slots.find(s=>s.id===item.slot).icon)}</span><div><h3 class="item-option__name">${item.name}</h3><span class="item-option__rarity">${item.rarity} · Item level ${item.level}</span></div>${isEquipped?`<span class="item-option__badge">${icon('check')}Equipped</span>`:''}</div><p class="item-option__description">${item.description}</p><div class="item-option__stats">${changes}</div>${preview}${!canUse?`<p class="item-option__locked">${icon('lock')}${item.min>member().level?`Requires level ${item.min}`:`Requires ${members[item.job].job}`}</p>`:isEquipped?'<button class="ui-button" disabled>Currently equipped</button>':`<button class="ui-button" data-equip="${item.id}">Equip ${item.name}</button>`}</article>`;
}
function openSlot(slotId) {
  const slot=slots.find(s=>s.id===slotId); const current=equipped().find(i=>i.slot===slotId);
  document.querySelectorAll('.equipment-item').forEach(el=>{const selected=el.dataset.slot===slotId;el.classList.toggle('is-selected',selected);el.setAttribute('aria-pressed',selected);});
  openModal(slot.name,`${member().short}’s equipment`,`<p class="ui-modal__intro">Currently equipped: <strong>${current.name}</strong>. Compare bonuses below before replacing it.</p><div class="item-options">${items.filter(i=>i.slot===slotId&&(i.job===undefined||i.job===state.member)).map(i=>itemCard(i)).join('')}</div>`);
}
function equipItem(id) {
  const item=lookup(id); if(!item||item.min>member().level||(item.job!==undefined&&item.job!==state.member)) return;
  const i=slots.findIndex(s=>s.id===item.slot); state.gear[state.member][i]=id;
  render(); closeModal(); document.querySelector(`[data-slot="${item.slot}"]`)?.focus({preventScroll:true});
  toast(`${item.name} equipped. ${member().short}’s attributes updated.`);
}
function showInventory() {
  openModal('Inventory','The company’s belongings',`<div class="inventory-tools"><div class="inventory-tools__field"><label class="inventory-tools__label" for="item-search">Search equipment</label><input class="inventory-tools__input" id="item-search" type="search" placeholder="Find an item…"></div><div class="inventory-tools__field"><label class="inventory-tools__label" for="item-filter">Equipment slot</label><select class="inventory-tools__input" id="item-filter"><option value="all">All equipment</option>${slots.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select></div></div><div class="item-options" id="inventory-results"></div>`);
  renderInventory(); $('item-search').addEventListener('input',renderInventory); $('item-filter').addEventListener('change',renderInventory);
}
function renderInventory() {
  const query=$('item-search').value.toLowerCase().trim(); const filter=$('item-filter').value;
  const filtered=items.filter(i=>(filter==='all'||i.slot===filter)&&i.name.toLowerCase().includes(query));
  $('inventory-results').innerHTML=filtered.length?filtered.map(i=>itemCard(i)).join(''):'<p class="ui-modal__intro">No equipment matches your search. Try another name or choose all equipment.</p>';
}
function setView(next) {
  if(next==='inventory') {showInventory();return;}
  if(next==='journal') {openModal('Journey journal','Chapter IV',`<p class="ui-modal__intro">Every road leaves an echo. These are yours.</p><article class="journal-entry"><p class="journal-entry__status">Active quest · Main story</p><h3 class="journal-entry__title">A light beyond the veil</h3><p class="journal-entry__description">The Sanctum’s last bell has sounded. Find the keeper beneath the ruined chapel and discover what remains of the First Light.</p></article><article class="journal-entry"><p class="journal-entry__status">Optional · The Ashen Coast</p><h3 class="journal-entry__title">The ferryman’s promise</h3><p class="journal-entry__description">Return the moonstone to the ferryman at Stillwater Crossing. Reward: 1,200 gil and a Memory Shard.</p></article><article class="journal-entry"><p class="journal-entry__status">${icon('check')} Completed</p><h3 class="journal-entry__title">Where the stars fell</h3><p class="journal-entry__description">You recovered Dawnbringer from the crater and renewed the oath of the Duskblades.</p></article>`);return;}
  view=next;
  document.querySelectorAll('[data-nav]').forEach(el=>{const active=el.dataset.nav===view;el.classList.toggle('is-active',active);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
  const abilities=view==='abilities';
  $('equipment-list').hidden=abilities; $('ability-list').hidden=!abilities; $('item-level').hidden=abilities;
  $('loadout-title').textContent=abilities?'Signature abilities':'Equipment';
  $('optimize').innerHTML=abilities?`${icon('swords')}Return to equipment${icon('chevron')}`:`${icon('sparkles')}Optimize equipment${icon('chevron')}`;
  $('loadout-note').textContent=abilities?'Select an ability to inspect and make active.':'Ready for the road ahead.';
  document.querySelector('.screen-heading__title h1').textContent=abilities?'Abilities':'Character';
}
function optimize() {
  if(view==='abilities'){setView('character');return;}
  let changed=0;
  const weights=state.member===0?{attack:3,strength:2,defense:1,vitality:1}:state.member===1?{magic:3,spirit:2,defense:.5}: {attack:2,dexterity:3,luck:2,defense:.6};
  const score=item=>Object.entries(item.stats).reduce((sum,[key,value])=>sum+value*(weights[key]||.1),0);
  slots.forEach((slot,i)=>{const best=items.filter(it=>it.slot===slot.id&&it.min<=member().level&&(it.job===undefined||it.job===state.member)).sort((a,b)=>score(b)-score(a))[0];if(best.id!==state.gear[state.member][i]){state.gear[state.member][i]=best.id;changed++;}});
  render(); toast(changed?`${changed} ${changed===1?'item':'items'} changed for ${member().job.toLowerCase()} combat. Equipment saved.`:'Your strongest available equipment is already equipped.');
}
function openAbility(index) {
  const ability=member().abilities[index]; const selected=state.skills[state.member]===index;
  openModal(ability.name,`${member().job} · ${ability.type}`,`<p class="ui-modal__intro">${ability.text}</p><div class="item-option__stats"><span>Cost: ${ability.cost} MP</span><span>Available MP: ${member().mp}</span></div><button class="ui-button ui-button--primary" data-activate="${index}" ${selected?'disabled':''}>${selected?'Currently active':'Set as signature ability'}</button>`);
}
document.addEventListener('click',e=>{
  const nav=e.target.closest('[data-nav]'); if(nav) setView(nav.dataset.nav);
  const slot=e.target.closest('[data-slot]'); if(slot) openSlot(slot.dataset.slot);
  const equip=e.target.closest('[data-equip]'); if(equip) equipItem(equip.dataset.equip);
  const party=e.target.closest('[data-member]'); if(party){state.member=Number(party.dataset.member);render();document.querySelector(`[data-member="${state.member}"]`).focus({preventScroll:true});toast(`${member().name} selected.`);}
  const ability=e.target.closest('[data-ability]'); if(ability)openAbility(Number(ability.dataset.ability));
  const activate=e.target.closest('[data-activate]'); if(activate){state.skills[state.member]=Number(activate.dataset.activate);renderAbilities();persist();closeModal();document.querySelector(`[data-ability="${state.skills[state.member]}"]`).focus({preventScroll:true});toast(`${member().abilities[state.skills[state.member]].name} is now your signature ability.`);}
});
$('optimize').addEventListener('click',optimize);
$('limit-break').addEventListener('click',()=>openModal(member().limit,'Level 2 · Limit break',`<p class="ui-modal__intro">${member().limitDescription}</p><div class="item-option__stats"><span>Limit gauge: 72 / 100</span><span>Target: All enemies</span></div><p class="ui-modal__intro">Build your limit gauge by dealing and receiving damage in battle. This ability becomes available when the gauge is full.</p><button class="ui-button" disabled>Requires a full limit gauge</button>`));
$('settings').addEventListener('click',()=>{
  openModal('Display settings','Make the journey yours',`<label class="settings-control" for="contrast"><span>Increase secondary text contrast</span><input class="settings-control__input" type="checkbox" id="contrast" ${state.contrast?'checked':''}></label><p class="ui-modal__intro">Motion follows your device’s reduced-motion preference. Equipment and signature abilities are saved in this browser.</p>`);
  $('contrast').addEventListener('change',e=>{state.contrast=e.target.checked;document.documentElement.style.setProperty('--color-text-muted',state.contrast?'#b4c1c7':'#7f9199');persist();});
});
document.addEventListener('keydown',e=>{keyboardInteraction=true;document.body.classList.add('is-keyboard');if(e.key==='Escape')$('toast').classList.remove('is-visible');});
document.addEventListener('pointerdown',()=>{keyboardInteraction=false;document.body.classList.remove('is-keyboard');});
fillIcons();render();

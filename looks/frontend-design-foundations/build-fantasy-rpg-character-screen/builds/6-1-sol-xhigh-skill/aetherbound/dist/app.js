const icons = {
  diamond: '<path d="m12 3 7 9-7 9-7-9 7-9Z"/><path d="M5 12h14M12 3v18"/>',
  sword: '<path d="m15 3 6 0v6L9 21l-6-6L15 3Z"/><path d="m5 13 6 6M3 21l4-4M14 10l5-5"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="M12 7v10m-4-5h8"/>',
  sparkle: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
  book: '<path d="M12 6C9 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2Zm0 0v15"/><path d="M5 8h4M5 12h4m6-4h4m-4 4h4"/>',
  coin: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="5"/><path d="m12 8 2 4-2 4-2-4 2-4Z"/>',
  settings: '<path d="m10 3-.5 3-2 .8L5 5 3 8l2.5 2-.3 2L3 14l2 3 2.6-1 1.9 1 .5 3h4l.5-3 2-1 2.5 1 2-3-2.3-2 .3-2L21 8l-2-3-2.6 1.8-1.9-.8-.5-3h-4Z"/><circle cx="12" cy="11.5" r="3"/>',
  location: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  drop: '<path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
  feather: '<path d="M20 3c-8-3-16 5-13 13 8 3 16-5 13-13ZM3 21 17 7M7 12h5m0 5v-5"/>',
  clover: '<path d="M12 11C2 3 4 17 11 13c-9 7 5 11 2 1 8 8 11-7 1-3 9-8-6-11-2 0Z"/><path d="m12 13 5 8"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  ring: '<circle cx="12" cy="14" r="7"/><path d="m8 5 4-3 4 3-4 4-4-4Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  'arrow-right': '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  bow: '<path d="M5 3c21 0 21 18 0 18l10-9L5 3Zm0 0v18m-2-9h19m-3-3 3 3-3 3"/>',
};

const icon = (name) => `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.diamond}</svg>`;
function renderIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });
}

const gear = {
  dawnbringer: { name: 'Dawnbringer', slot: 'weapon', type: 'Greatsword', rarity: 'Epic', level: 35, stats: { attack: 135, magic: 20 }, description: 'A blade forged in the last light of the old kingdom.' },
  kingsfall: { name: 'Kingsfall', slot: 'weapon', type: 'Greatsword', rarity: 'Epic', level: 40, stats: { attack: 162, defense: -6 }, description: 'A heavy royal blade that trades protection for raw strength.' },
  oathkeeper: { name: 'Oathkeeper', slot: 'weapon', type: 'Longsword', rarity: 'Rare', level: 28, stats: { attack: 108, defense: 18, spirit: 12 }, description: 'A trusted sword carried by the guardians of Stillwater.' },
  eclipse: { name: 'Eclipse Requiem', slot: 'weapon', type: 'Greatsword', rarity: 'Legendary', level: 50, stats: { attack: 220, magic: 40 }, description: 'A relic that answers only to a seasoned crystal bearer.' },
  sovereign: { name: 'Sovereign’s Plate', slot: 'armor', type: 'Heavy armor', rarity: 'Epic', level: 35, stats: { defense: 89, spirit: 38, agility: -4 }, description: 'The ceremonial armor of a kingdom long since fallen.' },
  sentinel: { name: 'Sentinel’s Ward', slot: 'armor', type: 'Heavy armor', rarity: 'Rare', level: 32, stats: { defense: 110, spirit: 20, agility: -10 }, description: 'Layered steel for those who stand between danger and their allies.' },
  wanderer: { name: 'Wanderer’s Mantle', slot: 'armor', type: 'Light armor', rarity: 'Rare', level: 28, stats: { defense: 55, spirit: 15, agility: 24 }, description: 'A weatherproof mantle favored by travelers of the eastern road.' },
  signet: { name: 'Aetherial Signet', slot: 'accessory', type: 'Ring', rarity: 'Epic', level: 30, stats: { spirit: 12, agility: 14, luck: 8 }, description: 'A small crystal set in silver, warm with a familiar presence.' },
  ember: { name: 'Emberheart Charm', slot: 'accessory', type: 'Charm', rarity: 'Rare', level: 24, stats: { attack: 18, luck: 16 }, description: 'A spark from an ancient hearth, captured in amber.' },
  moonstone: { name: 'Moonstone Pendant', slot: 'accessory', type: 'Necklace', rarity: 'Rare', level: 25, stats: { magic: 24, spirit: 20 }, description: 'A pale stone that gathers aether beneath the moon.' },
  verdant: { name: 'Verdant Reverie', slot: 'weapon', type: 'Staff', rarity: 'Epic', level: 35, stats: { magic: 142, spirit: 35 }, description: 'A living staff that flowers in the presence of healing magic.' },
  starlight: { name: 'Starlight Crook', slot: 'weapon', type: 'Staff', rarity: 'Rare', level: 30, stats: { magic: 168, spirit: 12 }, description: 'Its silver branches trace the constellations of a forgotten sky.' },
  ivory: { name: 'Ivory Benediction', slot: 'armor', type: 'Mage robes', rarity: 'Epic', level: 32, stats: { defense: 42, spirit: 85, magic: 16 }, description: 'Hand-stitched robes of the old sanctuary order.' },
  sage: { name: 'Sage’s Vestments', slot: 'armor', type: 'Mage robes', rarity: 'Rare', level: 28, stats: { defense: 35, spirit: 60, magic: 40 }, description: 'Robes woven with aether-conducting golden thread.' },
  whisper: { name: 'Sylvan Whisper', slot: 'weapon', type: 'Longbow', rarity: 'Epic', level: 34, stats: { attack: 128, agility: 25 }, description: 'A bow shaped from a branch freely given by the eldest tree.' },
  wind: { name: 'Windseeker', slot: 'weapon', type: 'Shortbow', rarity: 'Rare', level: 30, stats: { attack: 105, agility: 50, luck: 12 }, description: 'Light as a feather; its arrows find the gaps in any guard.' },
  forest: { name: 'Thornwarden Leathers', slot: 'armor', type: 'Light armor', rarity: 'Epic', level: 32, stats: { defense: 68, agility: 28, spirit: 12 }, description: 'Supple armor made by the keepers of the Verdant Reach.' },
};

const characters = [
  {
    id: 'caelan', name: 'Caelan Veyne', shortName: 'Caelan', epithet: 'THE OATH UNBROKEN', job: 'Vanguard', classIcon: 'sword', level: 42,
    hp: 4280, maxHp: 4280, mp: 186, maxMp: 240, experience: 18640, nextLevel: 24000,
    base: { attack: 152, defense: 125, magic: 76, spirit: 93, agility: 118, luck: 34 },
    equipment: { weapon: 'dawnbringer', armor: 'sovereign', accessory: 'signet' },
    inventory: { weapon: ['dawnbringer', 'kingsfall', 'oathkeeper', 'eclipse'], armor: ['sovereign', 'sentinel', 'wanderer'], accessory: ['signet', 'ember', 'moonstone'] },
    quote: '“An oath is only as strong as the one who keeps it.”', limit: 'Heaven’s Divide', limitIcon: 'sword', limitProgress: 72,
    artAlt: 'Caelan Veyne, a silver-haired knight in ornate dark armor holding a greatsword',
    opening: 'Some promises outlive the kingdoms they were sworn to protect.',
    paragraphs: ['Once a sworn knight of the fallen kingdom of Asteria, Caelan now walks a world that has all but forgotten his order. The crest on his armor is the last remnant of a home he could not save.', 'Beneath a reserved exterior lies an unwavering resolve. Bound to a fractured crystal and the companions he never expected to find, he searches for a future beyond the duty that has defined his life.'],
    origin: 'Asteria', age: '27', affinity: 'Light', allegiance: 'The Dawnwardens', quest: 'Echoes of an oath', questProgress: 'Find the ruined Dawnwarden outpost in the Ashen Highlands.',
    abilities: [
      { id: 'sunder', name: 'Sundering Blade', icon: 'sword', cost: 18, description: 'Deal heavy physical damage to one foe and lower their defense.', level: 1 },
      { id: 'aegis', name: 'Radiant Aegis', icon: 'shield', cost: 24, description: 'Shield all allies from the next attack. Lasts for two turns.', level: 20 },
      { id: 'dawn', name: 'Dawn’s Resolve', icon: 'sun', cost: 30, description: 'Restore a little HP each turn and raise your party’s spirit.', level: 35 },
      { id: 'judgment', name: 'Final Judgment', icon: 'sparkle', cost: 48, description: 'Call down a pillar of light upon all foes.', level: 45 },
    ], prepared: ['sunder', 'aegis'],
  },
  {
    id: 'lyra', name: 'Lyra Ashveil', shortName: 'Lyra', epithet: 'A LIGHT THAT LINGERS', job: 'White Mage', classIcon: 'sparkle', level: 40,
    hp: 2860, maxHp: 3120, mp: 412, maxMp: 480, experience: 12420, nextLevel: 22000,
    base: { attack: 66, defense: 72, magic: 134, spirit: 140, agility: 102, luck: 48 },
    equipment: { weapon: 'verdant', armor: 'ivory', accessory: 'moonstone' },
    inventory: { weapon: ['verdant', 'starlight'], armor: ['ivory', 'sage', 'wanderer'], accessory: ['moonstone', 'signet', 'ember'] },
    quote: '“Even the smallest light can show someone the way home.”', limit: 'Everlasting Grace', limitIcon: 'sun', limitProgress: 48,
    artAlt: 'Lyra Ashveil, a copper-haired white mage in ivory and gold robes holding an emerald staff',
    opening: 'Where the world leaves scars, she finds a place for something new to grow.',
    paragraphs: ['Raised within the secluded halls of Stillwater Sanctuary, Lyra learned to hear the quiet rhythm of the world’s aether. When that rhythm began to fade, she left behind the only home she had ever known.', 'Her kindness is a choice, never a weakness. With an ancient staff and an inconvenient talent for finding trouble, she follows the crystal’s song toward the answers her teachers were afraid to seek.'],
    origin: 'Stillwater', age: '24', affinity: 'Water', allegiance: 'Sanctuary Order', quest: 'The quiet bloom', questProgress: 'Gather three moonpetals in the gardens beneath Stillwater.',
    abilities: [
      { id: 'cure', name: 'Cure', icon: 'heart', cost: 12, description: 'Restore a large amount of HP to one ally.', level: 1 },
      { id: 'protect', name: 'Sanctuary', icon: 'shield', cost: 28, description: 'Raise the defense and spirit of every ally for three turns.', level: 20 },
      { id: 'renew', name: 'Renewal', icon: 'sun', cost: 36, description: 'Revive a fallen ally with half their maximum HP.', level: 35 },
      { id: 'holy', name: 'Holy', icon: 'sparkle', cost: 54, description: 'Unleash pure light, dealing immense magic damage to one foe.', level: 45 },
    ], prepared: ['cure', 'protect'],
  },
  {
    id: 'ren', name: 'Ren Solstice', shortName: 'Ren', epithet: 'THE WANDERING WIND', job: 'Ranger', classIcon: 'bow', level: 41,
    hp: 3460, maxHp: 3680, mp: 152, maxMp: 180, experience: 17180, nextLevel: 23000,
    base: { attack: 142, defense: 96, magic: 65, spirit: 76, agility: 148, luck: 62 },
    equipment: { weapon: 'whisper', armor: 'forest', accessory: 'ember' },
    inventory: { weapon: ['whisper', 'wind'], armor: ['forest', 'wanderer'], accessory: ['ember', 'signet', 'moonstone'] },
    quote: '“The road remembers every footstep. Best make yours count.”', limit: 'Thousandfold Horizon', limitIcon: 'bow', limitProgress: 91,
    artAlt: 'Ren Solstice, a dark-haired elven ranger in forest-green leather armor with an ornate bow',
    opening: 'He has never belonged to a place. Perhaps he could belong to a journey.',
    paragraphs: ['A ranger of the Verdant Reach, Ren has spent more years beyond its borders than within them. Quick with a wry observation and quicker with a bow, he claims he is simply going wherever the wind takes him.', 'The small carved token he keeps beneath his cloak tells another story. There are people he still hopes to find, and a forest he may one day learn to call home again.'],
    origin: 'Verdant Reach', age: '31', affinity: 'Wind', allegiance: 'Free Company', quest: 'Where the wind returns', questProgress: 'Speak with the traveling merchant at the Eastern Crossroads.',
    abilities: [
      { id: 'pierce', name: 'Piercing Arrow', icon: 'bow', cost: 14, description: 'Strike one foe with an arrow that ignores part of their defense.', level: 1 },
      { id: 'volley', name: 'Gale Volley', icon: 'feather', cost: 26, description: 'Rain arrows upon all foes, dealing physical damage.', level: 20 },
      { id: 'focus', name: 'Hunter’s Focus', icon: 'diamond', cost: 20, description: 'Raise your agility and guarantee a critical hit on your next turn.', level: 35 },
      { id: 'storm', name: 'Tempest Arrow', icon: 'sparkle', cost: 42, description: 'Loose a wind-infused arrow with the force of a storm.', level: 45 },
    ], prepared: ['pierce', 'volley'],
  },
];

const statNames = { attack: 'Attack', defense: 'Defense', magic: 'Magic', spirit: 'Spirit', agility: 'Agility', luck: 'Luck' };
const statIcons = { attack: 'sword', defense: 'shield', magic: 'sparkle', spirit: 'sun', agility: 'feather', luck: 'clover' };
const slotNames = { weapon: 'Weapon', armor: 'Armor', accessory: 'Accessory' };
const slotIcons = { weapon: 'sword', armor: 'shield', accessory: 'ring' };
const tabs = ['overview', 'equipment', 'abilities', 'story'];
const state = { character: 0, tab: 'overview', sound: false, contrast: false, loadouts: {}, prepared: {} };
let storageAvailable = true;
try {
  const saved = JSON.parse(localStorage.getItem('aetherbound-save') || 'null');
  if (saved && typeof saved === 'object') {
    state.sound = saved.sound === true; state.contrast = saved.contrast === true;
    state.character = Number.isInteger(saved.character) && characters[saved.character] ? saved.character : 0;
    for (const char of characters) {
      const loadout = saved.loadouts?.[char.id];
      state.loadouts[char.id] = Object.fromEntries(Object.entries(char.equipment).map(([slot, id]) => [slot, loadout && char.inventory[slot].includes(loadout[slot]) && gear[loadout[slot]].level <= char.level ? loadout[slot] : id]));
      const prepared = saved.prepared?.[char.id];
      state.prepared[char.id] = Array.isArray(prepared) ? [...new Set(prepared)].filter(id => char.abilities.some(ability => ability.id === id && ability.level <= char.level)).slice(0, 3) : [...char.prepared];
    }
  }
} catch { storageAvailable = false; }
for (const char of characters) {
  state.loadouts[char.id] ||= { ...char.equipment };
  state.prepared[char.id] ||= [...char.prepared];
}

const $ = selector => document.querySelector(selector);
const currentCharacter = () => characters[state.character];
const format = value => value.toLocaleString('en-US');
let toastTimeout;
function toast(message) {
  $('#toast').classList.toggle('ui-toast--instant', $('.game-shell').classList.contains('game-shell--keyboard'));
  $('#toast').setAttribute('aria-hidden', 'false');
  $('#toast').textContent = message;
  $('#toast').classList.add('is-visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { $('#toast').classList.remove('is-visible');$('#toast').setAttribute('aria-hidden', 'true'); }, 3200);
}
function save() {
  try {
    localStorage.setItem('aetherbound-save', JSON.stringify(state));
    storageAvailable = true;
    $('#save-status').innerHTML = `${icon('diamond')}Progress saved`;
  } catch {
    storageAvailable = false;
    $('#save-status').innerHTML = `${icon('diamond')}Session only · browser storage unavailable`;
    toast('Changes apply for this session. Browser storage is unavailable.');
  }
}
let audioContext;
function chime() {
  if (!state.sound) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = 587.33;
    gain.gain.setValueAtTime(.025, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .11);
    oscillator.connect(gain);gain.connect(audioContext.destination);
    oscillator.start();oscillator.stop(audioContext.currentTime + .12);
  } catch { /* The visible selected state remains the primary feedback. */ }
}
function stats(char, loadout = state.loadouts[char.id]) {
  const result = { ...char.base };
  Object.values(loadout).forEach(id => Object.entries(gear[id].stats).forEach(([key, value]) => result[key] += value));
  return result;
}
function renderParty() {
  $('#party-members').innerHTML = characters.map((char, index) => `<button class="party-roster__member${index === state.character ? ' is-active' : ''}" data-character="${index}" aria-pressed="${index === state.character}" aria-label="${char.name}, level ${char.level} ${char.job}"><span class="party-roster__portrait party-roster__portrait--${char.id}" aria-hidden="true"></span><span class="party-roster__member-name">${char.shortName}</span><span class="party-roster__member-level">Lv. ${char.level}</span></button>`).join('');
}
function renderCharacter() {
  const char = currentCharacter();
  renderParty();
  $('#character-number').textContent = `0${state.character + 1}`;
  $('#character-name').textContent = char.name;
  $('#character-epithet').textContent = char.epithet;
  $('#character-class').textContent = char.job;
  $('#character-level').textContent = char.level;
  $('#class-icon').innerHTML = icon(char.classIcon);
  $('#character-art').setAttribute('aria-label', char.artAlt);
  $('#art-image').className = `character-stage__art-image${char.id === 'caelan' ? '' : ` character-stage__art-image--${char.id}`}`;
  $('#experience-current').textContent = format(char.experience);
  $('#experience-total').textContent = `/ ${format(char.nextLevel)} EXP`;
  $('#experience-meter').setAttribute('aria-valuemax', char.nextLevel);
  $('#experience-meter').setAttribute('aria-valuenow', char.experience);
  $('#experience-fill').style.transform = `scaleX(${char.experience / char.nextLevel})`;
  $('#character-quote').textContent = char.quote;
  renderDetails();
}
function vital(char, type) {
  const hp = type === 'hp';
  const value = hp ? char.hp : char.mp;
  const max = hp ? char.maxHp : char.maxMp;
  return `<div class="vital-stat${hp ? '' : ' vital-stat--magic'}"><div class="vital-stat__heading"><span class="vital-stat__label">${icon(hp ? 'heart' : 'drop')}${hp ? 'HP' : 'MP'}</span><span class="vital-stat__value">${format(value)} <span class="vital-stat__max">/ ${format(max)}</span></span></div><div class="vital-stat__track" role="meter" aria-label="${hp ? 'Health points' : 'Magic points'}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}"><span class="vital-stat__fill" style="--fill:${value / max}"></span></div></div>`;
}
function equipmentList(char, detailed = false) {
  return `<div class="equipment-list">${Object.entries(state.loadouts[char.id]).map(([slot, id]) => {
    const item = gear[id];
    const itemIcon = slot === 'weapon' ? char.classIcon : slotIcons[slot];
    return `<button class="equipment-list__item" data-slot="${slot}" aria-label="Change ${slotNames[slot].toLowerCase()}: ${item.name}"><span class="equipment-list__icon">${icon(itemIcon)}</span><span><span class="equipment-list__label">${slotNames[slot]}${detailed ? ` · ${item.type}` : ''}</span><span class="equipment-list__name">${item.name}</span>${detailed ? `<span class="equipment-list__rarity">◇ ${item.rarity} · Level ${item.level}</span>` : ''}</span><span class="equipment-list__chevron">${icon('chevron')}</span></button>`;
  }).join('')}</div>`;
}
function attributeList(char) {
  const values = stats(char);
  const order = ['attack', 'defense', 'magic', 'spirit', 'agility', 'luck'];
  return `<dl class="attribute-list">${order.map(stat => `<div class="attribute-list__attribute"><dt class="attribute-list__label">${icon(statIcons[stat])}${statNames[stat]}</dt><dd class="attribute-list__value" data-stat="${stat}">${values[stat]}</dd></div>`).join('')}</dl>`;
}
function limitBreak(char) {
  return `<div class="limit-break"><span class="limit-break__icon">${icon(char.limitIcon)}</span><div><span class="limit-break__label">LIMIT BREAK</span><h3 class="limit-break__name">${char.limit}</h3></div><span class="limit-break__progress">${char.limitProgress}%</span><div class="limit-break__track" role="meter" aria-label="Limit break charge" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${char.limitProgress}"><span style="transform:scaleX(${char.limitProgress / 100})"></span></div></div>`;
}
function renderDetails() {
  const char = currentCharacter();
  const panel = $('#character-panel');
  panel.setAttribute('aria-labelledby', `tab-${state.tab}`);
  if (state.tab === 'overview') {
    panel.innerHTML = `<div class="character-details__section-heading"><h3 class="character-details__title">Vital statistics</h3><span class="character-details__status">${icon('check')}Battle ready</span></div>${vital(char, 'hp')}${vital(char, 'mp')}<section class="character-details__section" aria-label="Combat attributes"><div class="character-details__section-heading"><h3 class="character-details__title">Attributes</h3><span class="character-details__meta">Including equipment</span></div>${attributeList(char)}</section><section class="character-details__section" aria-label="Current equipment"><div class="character-details__section-heading"><h3 class="character-details__title">Equipment</h3><button class="character-details__link" data-go-tab="equipment">Manage ${icon('arrow-right')}</button></div>${equipmentList(char)}</section>${limitBreak(char)}`;
  } else if (state.tab === 'equipment') {
    panel.innerHTML = `<div class="character-details__section-heading"><h3 class="character-details__title">Equipment</h3><span class="character-details__meta">LOADOUT 01</span></div><p class="character-details__intro">A little preparation goes a long way. Select a slot to compare and equip your gear.</p>${equipmentList(char, true)}<section class="character-details__section"><div class="character-details__section-heading"><h3 class="character-details__title">Combat attributes</h3><span class="character-details__meta">With current gear</span></div>${attributeList(char)}</section><div class="character-details__action"><button class="ui-button ui-button--primary" id="optimize-gear">${icon('sparkle')}Optimize equipment</button></div><p class="character-details__intro">Favors ${char.job === 'White Mage' ? 'magic and spirit' : char.job === 'Ranger' ? 'attack and agility' : 'attack and defense'} using gear available at your level.</p>`;
  } else if (state.tab === 'abilities') {
    const prepared = state.prepared[char.id];
    panel.innerHTML = `<div class="character-details__section-heading"><h3 class="character-details__title">Prepared abilities</h3><span class="character-details__meta">${prepared.length} / 3 SLOTS</span></div><p class="character-details__intro">Choose up to three abilities to take into battle. Select a prepared ability to remove it.</p><div class="ability-list">${char.abilities.map(ability => {
      const selected = prepared.includes(ability.id);
      const locked = ability.level > char.level;
      return `<button class="ability-list__ability${selected ? ' is-selected' : ''}" data-ability="${ability.id}" aria-pressed="${selected}" ${locked ? 'disabled' : ''}><span class="ability-list__icon">${icon(locked ? 'lock' : ability.icon)}</span><span><span class="ability-list__name">${ability.name}</span><span class="ability-list__description">${ability.description}</span><span class="ability-list__cost">${locked ? `Unlocks at level ${ability.level}` : `${ability.cost} MP · ${selected ? 'Prepared' : 'Not prepared'}`}</span></span><span class="ability-list__check${selected ? ' ability-list__check--prepared' : ''}" aria-hidden="true">${selected ? icon('check') : locked ? icon('lock') : ''}</span></button>`;
    }).join('')}</div>${limitBreak(char)}`;
  } else {
    panel.innerHTML = `<div class="character-details__section-heading"><h3 class="character-details__title">Behind the name</h3><span class="character-details__meta">COMPANION ${state.character + 1}</span></div><article class="character-story"><p class="character-story__opening">${char.opening}</p>${char.paragraphs.map(p => `<p class="character-story__paragraph">${p}</p>`).join('')}<dl class="character-story__facts">${[['Origin', char.origin], ['Age', char.age], ['Affinity', char.affinity], ['Allegiance', char.allegiance]].map(([label, value]) => `<div><dt class="character-story__fact">${label}</dt><dd class="character-story__answer">${value}</dd></div>`).join('')}</dl><div class="character-story__quest"><span class="character-story__quest-label">COMPANION QUEST</span><h3 class="character-story__quest-title">${char.quest}</h3><p class="character-story__quest-progress">${char.questProgress}</p></div></article>`;
  }
}
function changeTab(tab, focus = false) {
  if (!tabs.includes(tab)) return;
  state.tab = tab;
  document.querySelectorAll('[data-tab]').forEach(button => {
    const active = button.dataset.tab === tab;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', active);
    button.tabIndex = active ? 0 : -1;
  });
  renderDetails();
  if (focus) $(`#tab-${tab}`).focus();
  if (window.matchMedia('(max-width: 680px)').matches) $('#character-panel').scrollIntoView({ block: 'start', behavior: 'instant' });
  chime();
}
function changeCharacter(index) {
  if (!characters[index]) return;
  state.character = index;
  renderCharacter();
  save();chime();
}
function animateModal(modal, event) {
  const trigger = event?.target?.closest('button');
  if (trigger) {
    const box = trigger.getBoundingClientRect();
    modal.style.transformOrigin = `${Math.max(0, Math.min(100, ((box.x + box.width / 2) / window.innerWidth) * 100))}% ${box.y > window.innerHeight / 2 ? 'bottom' : 'top'}`;
  }
  modal.showModal();
  if (!$('.game-shell').classList.contains('game-shell--keyboard') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    modal.classList.add('is-entering');
    modal.addEventListener('animationend', () => modal.classList.remove('is-entering'), { once: true });
  }
}

let selectedSlot = 'weapon';
let selectedItem = null;
function openEquipment(slot, event) {
  const char = currentCharacter();
  selectedSlot = slot;selectedItem = state.loadouts[char.id][slot];
  $('#equipment-modal-slot').textContent = `${char.job.toUpperCase()} · ${slotNames[slot].toUpperCase()}`;
  $('#equipment-modal-title').textContent = slot === 'weapon' ? 'Choose your weapon' : `Choose your ${slot}`;
  $('#equipment-modal-description').textContent = `Currently equipped: ${gear[selectedItem].name}. Select a piece to see how your attributes change.`;
  $('#equipment-error').hidden = true;
  renderChoices();renderComparison();
  animateModal($('#equipment-modal'), event);
}
function renderChoices() {
  const char = currentCharacter();
  const equipped = state.loadouts[char.id][selectedSlot];
  $('#equipment-choices').innerHTML = char.inventory[selectedSlot].map(id => {
    const item = gear[id];
    const locked = item.level > char.level;
    const selected = selectedItem === id;
    return `<button class="equipment-modal__choice${selected ? ' is-selected' : ''}" data-item="${id}" aria-pressed="${selected}" ${locked ? 'disabled' : ''}><span class="equipment-modal__choice-icon">${icon(selectedSlot === 'weapon' ? char.classIcon : slotIcons[selectedSlot])}</span><span><span class="equipment-modal__choice-name">${item.name}</span><span class="equipment-modal__choice-meta">◇ ${item.rarity} · ${locked ? `Requires level ${item.level}` : Object.entries(item.stats).map(([key, value]) => `${statNames[key]} ${value >= 0 ? '+' : ''}${value}`).join(' · ')}</span></span><span class="equipment-modal__choice-state">${id === equipped ? `${icon('check')}Equipped` : locked ? icon('lock') : selected ? icon('diamond') : ''}</span></button>`;
  }).join('');
  $('#equip-item').disabled = selectedItem === equipped;
  $('#equip-item').innerHTML = `${selectedItem === equipped ? 'Already equipped' : `Equip ${slotNames[selectedSlot].toLowerCase()}`}${icon('arrow-right')}`;
}
function renderComparison() {
  const char = currentCharacter();
  const before = stats(char);
  const after = stats(char, { ...state.loadouts[char.id], [selectedSlot]: selectedItem });
  const keys = Object.keys(statNames).filter(key => before[key] !== after[key]);
  $('#equipment-comparison').innerHTML = `<span class="equipment-modal__comparison-heading">${selectedItem === state.loadouts[char.id][selectedSlot] ? 'CURRENT EQUIPMENT' : `REPLACES ${gear[state.loadouts[char.id][selectedSlot]].name.toUpperCase()}`}</span>${keys.length ? keys.map(key => {
    const delta = after[key] - before[key];
    return `<div class="equipment-modal__comparison-row"><span>${statNames[key]}</span><span>${before[key]} → <strong>${after[key]}</strong><span class="equipment-modal__delta${delta < 0 ? ' equipment-modal__delta--loss' : ''}">${delta > 0 ? '+' : ''}${delta}</span></span></div>`;
  }).join('') : `<span>${gear[selectedItem].description}</span>`}`;
}
function equipSelected() {
  const char = currentCharacter();
  if (!char.inventory[selectedSlot].includes(selectedItem) || gear[selectedItem].level > char.level) {
    $('#equipment-error').textContent = 'This item is not available at your current level. Choose another piece of gear.';
    $('#equipment-error').hidden = false;return;
  }
  state.loadouts[char.id][selectedSlot] = selectedItem;
  renderDetails();save();chime();
  $('#equipment-modal').close();
  $(`[data-slot="${selectedSlot}"]`)?.focus();
  toast(`${gear[selectedItem].name} equipped to ${char.shortName}.`);
}
function optimize() {
  const char = currentCharacter();
  const weights = char.job === 'White Mage' ? { magic: 1.4, spirit: 1.2, defense: .2 } : char.job === 'Ranger' ? { attack: 1.3, agility: 1, luck: .2, defense: .2 } : { attack: 1.3, defense: 1, spirit: .3 };
  const score = id => Object.entries(gear[id].stats).reduce((total, [key, value]) => total + value * (weights[key] || 0), 0);
  let changes = 0;
  Object.entries(char.inventory).forEach(([slot, ids]) => {
    const available = ids.filter(id => gear[id].level <= char.level);
    const best = available.reduce((a, b) => score(b) > score(a) ? b : a);
    if (state.loadouts[char.id][slot] !== best) changes++;
    state.loadouts[char.id][slot] = best;
  });
  renderDetails();$('#optimize-gear').focus();save();chime();
  toast(changes ? `${char.shortName}’s loadout optimized. ${changes} ${changes === 1 ? 'item' : 'items'} changed.` : `${char.shortName} already has the best gear for this class.`);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.tab) changeTab(button.dataset.tab);
  if (button.dataset.goTab) { changeTab(button.dataset.goTab); $(`#tab-${button.dataset.goTab}`).focus(); }
  if (button.dataset.character !== undefined) { changeCharacter(Number(button.dataset.character)); $(`[data-character="${state.character}"]`).focus(); }
  if (button.dataset.slot) openEquipment(button.dataset.slot, event);
  if (button.dataset.close) document.getElementById(button.dataset.close).close();
  if (button.dataset.item) { selectedItem = button.dataset.item;renderChoices();renderComparison();$(`[data-item="${selectedItem}"]`).focus();chime(); }
  if (button.id === 'equip-item') equipSelected();
  if (button.id === 'optimize-gear') optimize();
  if (button.id === 'open-settings') animateModal($('#settings-modal'), event);
  if (button.dataset.ability) {
    const char = currentCharacter();
    const selected = state.prepared[char.id];
    const id = button.dataset.ability;
    if (selected.includes(id)) selected.splice(selected.indexOf(id), 1);
    else if (selected.length >= 3) { toast('All three slots are filled. Remove an ability to prepare another.');return; }
    else selected.push(id);
    renderDetails();$(`[data-ability="${id}"]`).focus();save();chime();
  }
});
document.querySelectorAll('dialog').forEach(modal => {
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const bounds = modal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
  });
});
document.addEventListener('keydown', event => {
  $('.game-shell').classList.add('game-shell--keyboard');
  if (document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
  const tab = event.target.closest('[role="tab"]');
  if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    event.preventDefault();
    let index = tabs.indexOf(state.tab);
    index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    changeTab(tabs[index], true);return;
  }
  if (event.key.toLowerCase() === 'q' || event.key.toLowerCase() === 'e') {
    event.preventDefault();changeCharacter((state.character + (event.key.toLowerCase() === 'e' ? 1 : -1) + characters.length) % characters.length);return;
  }
  if (/^[1-4]$/.test(event.key)) { event.preventDefault();changeTab(tabs[Number(event.key) - 1], true); }
});
document.addEventListener('pointerdown', () => $('.game-shell').classList.remove('game-shell--keyboard'));
$('#contrast-setting').checked = state.contrast;
$('#sound-setting').checked = state.sound;
$('.game-shell').classList.toggle('game-shell--contrast', state.contrast);
$('#contrast-setting').addEventListener('change', event => { state.contrast = event.target.checked;$('.game-shell').classList.toggle('game-shell--contrast', state.contrast);save(); });
$('#sound-setting').addEventListener('change', event => { state.sound = event.target.checked;save();chime(); });
renderIcons();renderCharacter();
if (!storageAvailable) $('#save-status').innerHTML = `${icon('diamond')}Session only · browser storage unavailable`;

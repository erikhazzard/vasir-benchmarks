const party = [
  {
    id: 'caelum', name: 'Caelum Veyne', role: 'Dark Knight', level: 42,
    alt: 'Caelum Veyne, silver-haired in black plate armor with a greatsword',
    vitals: [[3248, 3840], [212, 280], [18450, 24000]],
    stats: [186, 142, 94, 118, 106, 72],
    gear: [
      { slot: 'Main Hand', icon: 'sword', stat: 0, items: [
        ['Duskbringer', 'Relic', 48, 'Obsidian steel forged during the last eclipse. Its edge never catches daylight.'],
        ['Iron Oath', 'Rare', 32, 'A balanced greatsword carried by the old royal guard.'],
        ['Spirecleaver', 'Epic', 56, 'A black blade cut from a shattered bell at the top of the Spire.']
      ] },
      { slot: 'Armor', icon: 'armor', stat: 1, items: [
        ['Nightward Plate', 'Epic', 38, 'Engraved plate that drinks in the light around its wearer.'],
        ['Sentinel Mail', 'Rare', 24, 'Interlocked steel rings sewn beneath a weathered officer’s coat.']
      ] },
      { slot: 'Accessory', icon: 'ring', stat: 5, items: [
        ['Onyx Signet', 'Rare', 16, 'A seal that once marked the sworn knights of Veyne.'],
        ['Starfallen Band', 'Epic', 24, 'A sliver of star-metal set in pale silver.']
      ] }
    ],
    abilities: [
      ['Umbral Strike', 'sword', '24 MP', 'Deal dark damage to a single enemy. The strike grows stronger as Caelum’s HP falls.'],
      ['Night Aegis', 'shield', '32 MP', 'Shield an ally for two turns. Caelum takes half the damage the shield absorbs.'],
      ['Abyssal Surge', 'flame', '48 MP', 'Send a wave of shadow through all enemies and restore a portion of Caelum’s HP.'],
      ['Vow of Dusk', 'diamond', 'Passive', 'Gain 15% physical defense while HP is below half.']
    ],
    biography: 'Caelum was the last knight to leave the city of Veyne. He still carries its seal, and the oath he swore to the people who never made it out.'
  },
  {
    id: 'lyra', name: 'Lyra Ashveil', role: 'Spellweaver', level: 40,
    alt: 'Lyra Ashveil, a silver-haired elf in embroidered robes with a floating violet crystal',
    vitals: [[2196, 2720], [510, 620], [14600, 21600]],
    stats: [73, 91, 196, 156, 117, 102],
    gear: [
      { slot: 'Main Hand', icon: 'wand', stat: 2, items: [
        ['Astral Scepter', 'Epic', 52, 'The crystal at its crown catches whispers from distant stars.'],
        ['Ashwood Focus', 'Rare', 36, 'A smooth staff carved from the first ash to grow after the Veilbreak.'],
        ['Eventide Prism', 'Relic', 64, 'A focus carved from a fallen fragment of the evening star.']
      ] },
      { slot: 'Armor', icon: 'armor', stat: 3, items: [
        ['Veilwoven Robes', 'Epic', 42, 'Threaded with aether to blunt the force of incoming spells.'],
        ['Twilight Mantle', 'Rare', 32, 'A heavy mantle with protective charms hidden in its seams.']
      ] },
      { slot: 'Accessory', icon: 'ring', stat: 5, items: [
        ['Moonstone Loop', 'Rare', 18, 'A silver loop that warms when its wearer dreams.'],
        ['Witchlight Seal', 'Epic', 26, 'A signet passed down among the spellweavers of Ashveil.']
      ] }
    ],
    abilities: [
      ['Starfall', 'sparkles', '44 MP', 'Call down astral fire on all enemies. Each hit chips away at magical defense.'],
      ['Veil Stitch', 'heart', '28 MP', 'Restore HP to one ally and remove a minor status ailment.'],
      ['Glacial Thread', 'wand', '36 MP', 'Bind one enemy with frost and reduce its speed for two turns.'],
      ['Lunar Attunement', 'diamond', 'Passive', 'Recover a small amount of MP after each spell cast.']
    ],
    biography: 'Lyra learned to read the night sky in the observatories of Ashveil. She followed a star that had slipped out of its constellation to the foot of the Hollow Spire.'
  },
  {
    id: 'rowan', name: 'Rowan Thorne', role: 'Wind Ranger', level: 41,
    alt: 'Rowan Thorne, a brown-haired ranger in weathered leather carrying a longbow',
    vitals: [[2860, 3100], [176, 245], [17200, 22800]],
    stats: [152, 107, 68, 93, 184, 128],
    gear: [
      { slot: 'Main Hand', icon: 'bow', stat: 0, items: [
        ['Galecrest Bow', 'Epic', 46, 'A yew bow that hums when drawn against the wind.'],
        ['Briarwood Bow', 'Rare', 30, 'An unassuming bow favored by scouts of the northern wood.'],
        ['Stormstring', 'Relic', 60, 'Each shot leaves a brief current of air in its wake.']
      ] },
      { slot: 'Armor', icon: 'armor', stat: 1, items: [
        ['Thornhide Leathers', 'Rare', 28, 'Light armor rubbed with wax to move silently through the brush.'],
        ['Wayfarer Coat', 'Epic', 35, 'Layers of supple hide reinforced at the shoulders and ribs.']
      ] },
      { slot: 'Accessory', icon: 'ring', stat: 4, items: [
        ['Gale Feather', 'Rare', 19, 'A green feather on a copper chain. It always points into the wind.'],
        ['Windcaller Charm', 'Epic', 28, 'The charm of a scout who could outrun a summer storm.']
      ] }
    ],
    abilities: [
      ['Gale Shot', 'bow', '18 MP', 'Fire a wind-tipped arrow that bypasses some of the target’s physical defense.'],
      ['Bramble Snare', 'wind', '24 MP', 'Root one enemy in place and slow its next action.'],
      ['Featherstep', 'sparkles', '26 MP', 'Increase the party’s chance to evade attacks for two turns.'],
      ['Keen Instinct', 'eye', 'Passive', 'Rowan acts first when the party ambushes an enemy.']
    ],
    biography: 'Rowan made his living guiding caravans through the northern wood. When the trails began leading back to where they started, he set out to find the source.'
  }
];

const attributes = [
  ['Strength', 'sword'], ['Vitality', 'shield'], ['Magic', 'flame'],
  ['Spirit', 'sparkles'], ['Agility', 'wind'], ['Luck', 'eye']
];

const quests = [
  {
    title: 'The Hollow Spire', type: 'Main Quest', status: 'In Progress',
    description: 'The path to the summit winds through the old observatory. Find a way past the ward that seals its upper stair.',
    tasks: [['Enter the Hollow Spire', true], ['Reach the summit', false]]
  },
  {
    title: 'Echoes in Ashveil', type: 'Side Quest', status: 'Available',
    description: 'A courier from Ashveil left three letters behind when the western road closed. Recover them and bring them back to the observatory.',
    tasks: [['Find the scattered letters', false], ['Return to the observatory', false]]
  }
];

const ui = {
  party: document.querySelector('#party-list'),
  portrait: document.querySelector('#portrait'),
  art: document.querySelector('#portrait-art'),
  name: document.querySelector('#character-name'),
  role: document.querySelector('#character-role'),
  details: document.querySelector('#details'),
  modal: document.querySelector('#modal'),
  modalContent: document.querySelector('#modal-content'),
  announcement: document.querySelector('#announcement')
};

const tabs = Array.from(document.querySelectorAll('[data-tab]'));
const tabIds = tabs.map((tab) => tab.dataset.tab);
const number = new Intl.NumberFormat('en-US');
let activeCharacter = 0;
let activeTab = 'overview';
let activeAbility = 0;
let activeQuest = 0;
let loadout = {};

try {
  loadout = JSON.parse(localStorage.getItem('aetherfall-loadout')) ?? {};
} catch {
  // Equipment remains available for the current visit if browser storage is disabled.
}

const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const format = (value) => number.format(value);
const character = () => party[activeCharacter];
const cycle = (current, delta, count) => (current + delta + count) % count;

function equipmentIndex(member, slot) {
  const index = loadout[member.id]?.[slot];
  return Number.isInteger(index) && member.gear[slot].items[index] ? index : 0;
}

function sectionHeading(title, glyph) {
  return `<div class="section-heading">${icon(glyph)}<h2>${title}</h2><span></span></div>`;
}

function renderParty() {
  ui.party.innerHTML = party.map((member, index) => `
    <button type="button" class="party-member" data-member="${index}" aria-pressed="${index === activeCharacter}">
      <span class="member-image"><img src="assets/${member.id}-thumb.webp" alt="" width="52" height="52"></span>
      <span class="member-copy"><span class="member-name">${member.name}</span><span class="member-role">${member.role}</span></span>
      <span class="member-level"><span>Lv.</span> ${member.level}</span>
    </button>`).join('');
}

function selectCharacter(index) {
  if (index === activeCharacter) return;

  activeCharacter = index;
  activeAbility = 0;
  const member = character();
  ui.party.querySelectorAll('[data-member]').forEach((button, buttonIndex) => {
    button.setAttribute('aria-pressed', String(buttonIndex === index));
  });
  ui.portrait.dataset.character = member.id;
  ui.art.src = `assets/${member.id}.webp`;
  ui.art.alt = member.alt;
  ui.name.textContent = member.name;
  ui.role.textContent = member.role;
  renderDetails();
}

function gauge([value, max], label, fullLabel, style) {
  return `<div class="gauge ${style}">
    <div class="gauge-label"><span>${label}</span><span>${format(value)} <small>/ ${format(max)}</small></span></div>
    <div class="gauge-track" role="progressbar" aria-label="${fullLabel}" aria-valuenow="${value}" aria-valuemax="${max}">
      <span style="--fill: ${(value / max) * 100}%"></span>
    </div>
  </div>`;
}

function overview(member) {
  const scores = [...member.stats];
  member.gear.forEach((gear, index) => {
    scores[gear.stat] += gear.items[equipmentIndex(member, index)][2];
  });
  return `
    <div class="detail-title overview-title"><h2>Character Stats</h2><div class="level-tag"><span>Lv.</span> ${member.level}</div></div>
    <section class="vitals" aria-label="Vitals">
      ${sectionHeading('Vitals', 'heart')}
      ${gauge(member.vitals[0], 'HP', 'Health points', 'hp')}
      ${gauge(member.vitals[1], 'MP', 'Magic points', 'mp')}
      ${gauge(member.vitals[2], 'EXP', 'Experience points', 'xp')}
    </section>
    <section class="attributes" aria-label="Attributes">
      ${sectionHeading('Attributes', 'diamond')}
      <dl>${attributes.map(([label, glyph], index) => `
        <div class="attribute"><dt>${icon(glyph)}${label}</dt><dd>${format(scores[index])}</dd></div>`).join('')}</dl>
    </section>
    <div class="next-level">${icon('sparkles')}<span>To next level</span><strong>${format(member.vitals[2][1] - member.vitals[2][0])} <small>EXP</small></strong></div>`;
}

function renderEquipment(member) {
  return `
    <div class="detail-title"><h2>Equipment</h2></div>
    ${sectionHeading('Equipped Gear', 'sword')}
    <div class="detail-list">
      ${member.gear.map((gear, slot) => {
        const [name, rarity, bonus] = gear.items[equipmentIndex(member, slot)];
        return `<button type="button" class="detail-card" data-gear="${slot}">
          <span class="detail-icon ${rarity.toLowerCase()}">${icon(gear.icon)}</span>
          <span class="detail-card-copy"><span class="eyebrow">${gear.slot}</span><strong>${name}</strong><small>+${bonus} ${attributes[gear.stat][0]}</small></span>
          ${icon('chevron')}
        </button>`;
      }).join('')}
    </div>`;
}

function renderAbilities(member) {
  return `
    <div class="detail-title"><h2>Abilities</h2></div>
    ${sectionHeading(member.role, 'sparkles')}
    <div class="detail-list disclosure-list">
      ${member.abilities.map(([name, glyph, cost, description], index) => `
        <div class="disclosure ${index === activeAbility ? 'expanded' : ''}">
          <button type="button" class="detail-card" data-ability="${index}" aria-expanded="${index === activeAbility}" aria-controls="ability-${index}">
            <span class="detail-icon">${icon(glyph)}</span><span class="detail-card-copy"><strong>${name}</strong><small>${cost}</small></span>${icon('chevron')}
          </button>
          <p class="ability-description" id="ability-${index}" ${index === activeAbility ? '' : 'hidden'}>${description}</p>
        </div>`).join('')}
    </div>`;
}

function renderJournal(member) {
  return `
    <div class="detail-title"><h2>Journal</h2></div>
    ${sectionHeading('Quests', 'quest')}
    <div class="detail-list disclosure-list">
      ${quests.map(({title, type, status, description, tasks}, index) => `
        <div class="disclosure ${index === activeQuest ? 'expanded' : ''}">
          <button type="button" class="detail-card" data-quest="${index}" aria-expanded="${index === activeQuest}" aria-controls="quest-${index}">
            <span class="detail-icon">${icon('quest')}</span><span class="detail-card-copy"><span class="eyebrow">${type}</span><strong>${title}</strong><small>${status}</small></span>${icon('chevron')}
          </button>
          <div id="quest-${index}" class="quest-description" ${index === activeQuest ? '' : 'hidden'}>
            <p>${description}</p>
            <ul>${tasks.map(([text, done]) => `<li>${icon(done ? 'check' : 'diamond')}<span class="sr-only">${done ? 'Complete: ' : 'Open: '}</span>${text}</li>`).join('')}</ul>
          </div>
        </div>`).join('')}
    </div>
    <section class="biography">${sectionHeading('Background', 'book')}<p>${member.biography}</p></section>`;
}

const views = {
  overview,
  equipment: renderEquipment,
  abilities: renderAbilities,
  journal: renderJournal
};

function renderDetails() {
  ui.details.dataset.view = activeTab;
  ui.details.innerHTML = views[activeTab](character());
  ui.details.scrollTop = 0;
}

function selectTab(tabId, focus = false) {
  tabs.forEach((tab) => {
    const selected = tab.dataset.tab === tabId;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected && focus) tab.focus();
  });

  activeTab = tabId;
  ui.details.setAttribute('aria-labelledby', `tab-${tabId}`);
  renderDetails();
}

function showEquipment(slot) {
  const member = character();
  const gear = member.gear[slot];
  const current = equipmentIndex(member, slot);
  ui.modalContent.innerHTML = `
    <div class="eyebrow">Equipment</div>
    <h2 id="modal-title">${gear.slot}</h2>
    <div class="detail-list equipment-options">
      ${gear.items.map(([name, rarity, bonus, description], index) => `
        <button type="button" class="detail-card option ${index === current ? 'equipped' : ''}" data-equip="${index}" data-slot="${slot}" aria-pressed="${index === current}">
          <span class="detail-icon ${rarity.toLowerCase()}">${icon(gear.icon)}</span>
          <span class="detail-card-copy"><span class="eyebrow">${rarity}${index === current ? ' · Equipped' : ''}</span><strong>${name}</strong>
          <small>+${bonus} ${attributes[gear.stat][0]}</small><span class="item-description">${description}</span></span>
          ${icon(index === current ? 'check' : 'chevron')}
        </button>`).join('')}
    </div>`;
  ui.modal.showModal();
}

function equip(slot, index) {
  const member = character();
  loadout = { ...loadout, [member.id]: { ...loadout[member.id], [slot]: index } };
  try {
    localStorage.setItem('aetherfall-loadout', JSON.stringify(loadout));
  } catch {
    // The in-memory selection still updates the character.
  }
  ui.modal.close();
  renderDetails();
  ui.details.querySelector(`[data-gear="${slot}"]`).focus();
  ui.announcement.textContent = `${member.gear[slot].items[index][0]} equipped.`;
}

function showControls() {
  ui.modalContent.innerHTML = `
    <div class="eyebrow">Character Menu</div>
    <h2 id="modal-title">Controls</h2>
    <dl class="control-list">
      <div><dt>Switch character</dt><dd><kbd>←</kbd> <kbd>→</kbd></dd></div>
      <div><dt>Switch tab</dt><dd><kbd>Q</kbd> <kbd>E</kbd></dd></div>
      <div><dt>Confirm selection</dt><dd><kbd>Enter</kbd></dd></div>
      <div><dt>Close dialog / return to overview</dt><dd><kbd>Esc</kbd></dd></div>
    </dl>`;
  ui.modal.showModal();
}

function toggleDisclosure(button, key) {
  const index = Number(button.dataset[key]);
  if (key === 'ability') activeAbility = index === activeAbility ? -1 : index;
  if (key === 'quest') activeQuest = index === activeQuest ? -1 : index;
  const active = key === 'ability' ? activeAbility : activeQuest;

  ui.details.querySelectorAll(`[data-${key}]`).forEach((control) => {
    const expanded = Number(control.dataset[key]) === active;
    control.setAttribute('aria-expanded', String(expanded));
    control.closest('.disclosure').classList.toggle('expanded', expanded);
    document.getElementById(control.getAttribute('aria-controls')).hidden = !expanded;
  });
}

tabs.forEach((tab) => tab.addEventListener('click', () => selectTab(tab.dataset.tab)));
ui.party.addEventListener('click', (event) => {
  const button = event.target.closest('[data-member]');
  if (button) selectCharacter(Number(button.dataset.member));
});
document.querySelectorAll('[data-cycle]').forEach((button) => {
  button.addEventListener('click', () => selectCharacter(cycle(activeCharacter, Number(button.dataset.cycle), party.length)));
});
document.querySelector('#open-journal').addEventListener('click', () => {
  activeQuest = 0;
  selectTab('journal', true);
  if (matchMedia('(max-width: 730px)').matches) ui.details.scrollIntoView({ block: 'start' });
});
document.querySelector('#open-controls').addEventListener('click', showControls);

ui.details.addEventListener('click', (event) => {
  const gear = event.target.closest('[data-gear]');
  const ability = event.target.closest('[data-ability]');
  const quest = event.target.closest('[data-quest]');
  if (gear) showEquipment(Number(gear.dataset.gear));
  if (ability) toggleDisclosure(ability, 'ability');
  if (quest) toggleDisclosure(quest, 'quest');
});

ui.modal.addEventListener('click', (event) => {
  if (event.target === ui.modal || event.target.closest('[data-close]')) ui.modal.close();
  const item = event.target.closest('[data-equip]');
  if (item) equip(Number(item.dataset.slot), Number(item.dataset.equip));
});

window.addEventListener('keydown', (event) => {
  if (ui.modal.open || event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  const inTabs = Boolean(event.target.closest?.('[role="tab"]'));
  if (key === 'arrowleft' || key === 'arrowright') {
    event.preventDefault();
    const step = key === 'arrowleft' ? -1 : 1;
    if (inTabs) selectTab(tabIds[cycle(tabIds.indexOf(activeTab), step, tabs.length)], true);
    else selectCharacter(cycle(activeCharacter, step, party.length));
  } else if (inTabs && (key === 'home' || key === 'end')) {
    event.preventDefault();
    selectTab(key === 'home' ? tabIds[0] : tabIds.at(-1), true);
  } else if (key === 'q' || key === 'e') {
    const step = key === 'q' ? -1 : 1;
    selectTab(tabIds[cycle(tabIds.indexOf(activeTab), step, tabs.length)], inTabs);
  } else if (key === 'escape' && activeTab !== 'overview') {
    selectTab('overview', inTabs);
  }
});

renderParty();
renderDetails();

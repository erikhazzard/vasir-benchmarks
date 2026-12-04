/* Company Ledger — character screen.
   Plain script (no modules) so index.html opens straight from disk.
   Sections: data · rules · small render helpers · region renderers · actions · wiring */
(() => {
  'use strict';

  /* ------------------------------------------------------------------ data */

  const SLOTS = [
    { key: 'weapon', label: 'Weapon', type: 'weapon', shelf: 'Weapons', plural: 'weapons' },
    { key: 'offhand', label: 'Off-hand', type: 'offhand', shelf: 'Off-hand', plural: 'shields or off-hand tools' },
    { key: 'head', label: 'Head', type: 'head', shelf: 'Headgear', plural: 'headgear' },
    { key: 'body', label: 'Body', type: 'body', shelf: 'Armour', plural: 'armour' },
    { key: 'charm1', label: 'Charm I', type: 'charm', shelf: 'Charms', plural: 'charms' },
    { key: 'charm2', label: 'Charm II', type: 'charm', shelf: 'Charms', plural: 'charms' },
  ];

  const ATTRIBUTES = ['str', 'vit', 'agi', 'int', 'spr', 'lck'];
  const COMBAT = ['atk', 'def', 'mag', 'wrd', 'spd', 'eva'];
  const DIFF_ORDER = ['hp', 'mp', ...COMBAT, ...ATTRIBUTES];
  const STAT_LABEL = {
    str: 'Strength', vit: 'Vitality', agi: 'Agility', int: 'Intellect', spr: 'Spirit', lck: 'Luck',
    atk: 'Attack', def: 'Defense', mag: 'Magic', wrd: 'Warding', spd: 'Speed', eva: 'Evasion',
    hp: 'Max HP', mp: 'Max MP',
  };
  const STAT_UNIT = { eva: '%' };
  const HEADLINE = { weapon: ['atk', 'mag'], offhand: ['def', 'wrd'], head: ['def', 'wrd'], body: ['def', 'wrd'], charm: [] };

  const ELEMENTS = [
    { key: 'fire', label: 'Fire', icon: 'flame' },
    { key: 'frost', label: 'Frost', icon: 'snowflake' },
    { key: 'storm', label: 'Storm', icon: 'zap' },
    { key: 'stone', label: 'Stone', icon: 'mountain' },
    { key: 'light', label: 'Light', icon: 'sun' },
    { key: 'shadow', label: 'Shadow', icon: 'moon' },
  ];
  const AFFINITY = {
    weak: { text: 'Weak ×1.5', tone: 'danger' },
    neutral: { text: 'Neutral', tone: 'muted' },
    resists: { text: 'Resists ×0.5', tone: 'gain' },
    immune: { text: 'Immune', tone: 'gain' },
  };
  const RARITY = { 1: 'Common', 2: 'Rare', 3: 'Relic' };
  const KIND_ICON = { Technique: 'swords', Spell: 'sparkles', Passive: 'infinity' };

  // jobs: who may use it (omitted = anyone). mods: what it adds while worn.
  const ITEMS = {
    dawnpiercer: { name: 'Dawnpiercer', type: 'weapon', kind: 'Longsword · One-handed', rarity: 2, jobs: ['Lanternblade', 'Hearthwarden'], mods: { atk: 46, spd: 2 }, lore: 'Forged at first light on the Reach. Its edge keeps a dim, steady glow.' },
    stormglass: { name: 'Stormglass Saber', type: 'weapon', kind: 'Saber · One-handed', rarity: 3, jobs: ['Lanternblade'], mods: { atk: 58, spd: 4, eva: -2 }, lore: 'Fused beach-glass that hums before rain. Its strikes carry Storm.' },
    maul: { name: 'Millwright’s Maul', type: 'weapon', kind: 'Hammer · Two-handed', twoHanded: true, rarity: 1, jobs: ['Lanternblade', 'Hearthwarden'], mods: { atk: 64, spd: -6 }, lore: 'Built to seat millstones. Two hands, no finesse.' },
    mace: { name: 'Bell-Founder’s Mace', type: 'weapon', kind: 'Mace · One-handed', rarity: 2, jobs: ['Hearthwarden'], mods: { atk: 38, wrd: 6 }, lore: 'Cast from a cracked chapel bell. It still rings when it lands.' },
    staff: { name: 'Rainreader’s Staff', type: 'weapon', kind: 'Staff · Two-handed', twoHanded: true, rarity: 2, jobs: ['Stormcaller'], mods: { mag: 52, mp: 40 }, lore: 'Driftwood crowned with a glass float. A small storm lives inside.' },
    wand: { name: 'Wicklight Wand', type: 'weapon', kind: 'Wand · One-handed', rarity: 1, jobs: ['Stormcaller'], mods: { mag: 34, spd: 3 }, lore: 'A candle-snuffer rewired for lightning. Quick, and a little rude.' },
    bow: { name: 'Reedsong Bow', type: 'weapon', kind: 'Bow · Two-handed', twoHanded: true, rarity: 2, jobs: ['Fenstalker'], mods: { atk: 41, spd: 6 }, lore: 'Strung with marsh-reed fibre. It whistles on the draw.' },
    recurve: { name: 'Heronbone Recurve', type: 'weapon', kind: 'Bow · Two-handed', twoHanded: true, rarity: 3, jobs: ['Fenstalker'], mods: { atk: 55, eva: 3 }, lore: 'Carved from the wing of a marsh heron the size of a skiff.' },

    bulwark: { name: 'Kilnward Bulwark', type: 'offhand', kind: 'Shield', rarity: 2, jobs: ['Lanternblade', 'Hearthwarden'], mods: { def: 34, wrd: 10, eva: -3 }, lore: 'Kiln-fired enamel over oak. Warm to the touch in any weather.' },

    circlet: { name: 'Wayfarer’s Circlet', type: 'head', kind: 'Circlet', rarity: 1, mods: { def: 8, wrd: 12 }, lore: 'A plain brass band. Travellers swear it keeps the road straight.' },
    helm: { name: 'Hearthguard Helm', type: 'head', kind: 'Helm · Heavy', rarity: 2, jobs: ['Lanternblade', 'Hearthwarden'], mods: { def: 22, hp: 180 }, lore: 'Lined with wool from the founder’s own flock.' },
    cowl: { name: 'Cowl of Quiet Rain', type: 'head', kind: 'Cowl', rarity: 2, jobs: ['Stormcaller', 'Fenstalker'], mods: { wrd: 18, mp: 30 }, lore: 'Rain falls around it rather than on it.' },
    sallet: { name: 'Gallowglass Sallet', type: 'head', kind: 'Helm · Heavy', rarity: 2, jobs: ['Lanternblade', 'Hearthwarden'], mods: { def: 26, spd: -2 }, lore: 'A mercenary’s helm with the crest filed off.' },
    cap: { name: 'Feathered Cap', type: 'head', kind: 'Cap', rarity: 1, mods: { eva: 3, lck: 2 }, lore: 'One heron feather. Jaunty beyond its station.' },

    brigandine: { name: 'Lamplighter’s Brigandine', type: 'body', kind: 'Coat · Medium', rarity: 2, jobs: ['Lanternblade', 'Fenstalker'], mods: { def: 38, wrd: 14 }, lore: 'Quilted blue cloth over riveted plates. Smells faintly of lamp oil.' },
    plate: { name: 'Founder’s Plate', type: 'body', kind: 'Plate · Heavy', rarity: 2, jobs: ['Hearthwarden'], mods: { def: 56, spd: -4 }, lore: 'Poured in the same moulds as the chapel bells.' },
    mantle: { name: 'Stormcaller’s Mantle', type: 'body', kind: 'Robe · Light', rarity: 2, jobs: ['Stormcaller'], mods: { def: 16, wrd: 34, mag: 8 }, lore: 'It lifts a moment before the wind does.' },
    jerkin: { name: 'Marshcloth Jerkin', type: 'body', kind: 'Jerkin · Light', rarity: 1, mods: { def: 24, eva: 5 }, lore: 'Patched so often that none of the first jerkin is left.' },
    hauberk: { name: 'Tidewoven Hauberk', type: 'body', kind: 'Mail · Medium', rarity: 3, jobs: ['Lanternblade', 'Hearthwarden', 'Fenstalker'], mods: { def: 44, wrd: 22, hp: 200 }, lore: 'Rings of sea-silver that draw tight when danger is near.' },

    signet: { name: 'Ember Signet', type: 'charm', kind: 'Ring', rarity: 1, mods: { str: 3 }, lore: 'A coal that never quite went out, set in iron.' },
    knot: { name: 'Warden’s Knot', type: 'charm', kind: 'Cord', rarity: 2, mods: { hp: 350 }, lore: 'Tied by everyone the wearer has kept alive.' },
    thimble: { name: 'Brass Thimble', type: 'charm', kind: 'Trinket', rarity: 1, mods: { def: 5 }, lore: 'Small armour for small troubles.' },
    brooch: { name: 'Moth-wing Brooch', type: 'charm', kind: 'Brooch', rarity: 2, mods: { mag: 14, mp: 50 }, lore: 'The wings are real. They fold when a spell is near.' },
    mercies: { name: 'Charm of Small Mercies', type: 'charm', kind: 'Token', rarity: 1, mods: { lck: 5 }, lore: 'A bent coin that has come up heads eleven times running.' },
    foxtooth: { name: 'Fox-tooth Charm', type: 'charm', kind: 'Pendant', rarity: 1, mods: { lck: 6, eva: 2 }, lore: 'Given freely by the fox, or so the story goes.' },
    lodestar: { name: 'Lodestar Pendant', type: 'charm', kind: 'Pendant', rarity: 3, mods: { spd: 8, lck: 4 }, lore: 'It leans toward wherever the wearer is needed most.' },
    saltglass: { name: 'Saltglass Ring', type: 'charm', kind: 'Ring', rarity: 2, mods: { mag: 10, wrd: 10 }, lore: 'Cloudy by day, clear when a spell is cast nearby.' },
    ironroot: { name: 'Ironroot Band', type: 'charm', kind: 'Ring', rarity: 1, mods: { vit: 4, hp: 120 }, lore: 'Grown, not forged. It tightens in winter.' },
  };

  const HERO_ORDER = ['maren', 'tobren', 'ysolde', 'corvin'];
  const HEROES = {
    maren: {
      name: 'Maren', surname: 'Ashvale', calling: 'Lanternblade', level: 42, plate: 'Plate I', numeral: 'end',
      epithet: 'Sworn to carry the last lit lantern out of Hollowmere.',
      art: { src: 'assets/art/maren.jpg', w: 748, h: 1503, alt: 'Maren Ashvale: an auburn-haired sword-bearer in a quilted blue coat and red sash, a longsword resting point-down in one hand and a lit brass lantern at her hip.' },
      face: 'assets/art/maren-face.jpg',
      base: { str: 48, vit: 41, agi: 36, int: 29, spr: 33, lck: 22, hp: 4120, mp: 410 },
      hp: 3412, mp: 286, exp: { into: 18240, need: 24000 }, conditions: [],
      affinity: { fire: 'resists', frost: 'neutral', storm: 'neutral', stone: 'neutral', light: 'resists', shadow: 'weak' },
      gear: { weapon: 'dawnpiercer', offhand: null, head: 'circlet', body: 'brigandine', charm1: 'signet', charm2: null },
      abilities: [
        { name: 'Lantern Cut', kind: 'Technique', element: 'light', cost: 8, power: '140', target: 'One foe', text: 'A rising slash that leaves a line of light behind it. A critical hit blinds the target for one turn.' },
        { name: 'Wickflare', kind: 'Spell', element: 'fire', cost: 14, power: '180', target: 'One foe', text: 'Throws the lantern’s flame as a dart. The target burns for three turns.' },
        { name: 'Vigil', kind: 'Technique', cost: 10, target: 'Self', text: 'Step in front of an ally and take the next blow meant for them. Defense rises by half until it lands.' },
        { name: 'Glasswright’s Riposte', kind: 'Technique', cost: 18, power: '210', target: 'One foe', text: 'Answer the next melee strike with a counter that cannot miss.' },
        { name: 'Daybreak', kind: 'Spell', element: 'light', cost: 36, power: '420', target: 'All foes', text: 'Open the lantern’s shutter all the way. Foes weak to Light are also stunned.' },
        { name: 'Second Wind', kind: 'Passive', text: 'Below half health, recover 5% of maximum HP at the start of each turn.' },
        { name: 'Last Light', kind: 'Spell', element: 'light', cost: 60, power: '900', target: 'One foe', level: 45, text: 'Spend the whole flame on a single strike. The lantern stays dark for the rest of the battle.' },
      ],
    },
    tobren: {
      name: 'Tobren', surname: 'Hale', calling: 'Hearthwarden', level: 40, plate: 'Plate II', numeral: 'end',
      epithet: 'Bell-founder, cook and shield of the company, in that order.',
      art: { src: 'assets/art/tobren.jpg', w: 937, h: 1527, alt: 'Tobren Hale: a broad, grey-bearded man in green-enamelled plate and an ochre cloak, a flanged mace on one shoulder and a round shield hung with a bell on the other arm.' },
      face: 'assets/art/tobren-face.jpg',
      base: { str: 44, vit: 58, agi: 21, int: 18, spr: 39, lck: 17, hp: 5110, mp: 260 },
      hp: 1180, mp: 198, exp: { into: 9150, need: 21500 }, conditions: [],
      affinity: { fire: 'resists', frost: 'neutral', storm: 'weak', stone: 'resists', light: 'neutral', shadow: 'neutral' },
      gear: { weapon: 'mace', offhand: 'bulwark', head: 'helm', body: 'plate', charm1: 'knot', charm2: 'thimble' },
      abilities: [
        { name: 'Bank the Coals', kind: 'Spell', element: 'fire', cost: 12, target: 'One ally', text: 'Restore a large amount of HP and warm away any Frost ailment.' },
        { name: 'Hearthwall', kind: 'Technique', cost: 20, target: 'All allies', text: 'Raise a wall of warm air. The company takes 30% less damage for three turns.' },
        { name: 'Bell Toll', kind: 'Technique', element: 'stone', cost: 16, power: '160', target: 'One foe', text: 'Strike so hard the mace rings. Armoured foes are stunned for one turn.' },
        { name: 'Stand Fast', kind: 'Technique', cost: 8, target: 'Self', text: 'Cannot be moved, thrown or staggered until the next turn.' },
        { name: 'Kindle', kind: 'Spell', element: 'light', cost: 40, target: 'One fallen ally', text: 'Call a fallen ally back with a quarter of their HP.' },
        { name: 'Stubborn', kind: 'Passive', text: 'Once per battle, survive a fatal blow with 1 HP.' },
        { name: 'Homefire', kind: 'Spell', element: 'fire', cost: 54, target: 'All allies', level: 44, text: 'Restore the whole company to full HP. Tobren cannot act on the following turn.' },
      ],
    },
    ysolde: {
      name: 'Ysolde', surname: 'Quill', calling: 'Stormcaller', level: 41, plate: 'Plate III', numeral: 'start',
      epithet: 'Reads tomorrow’s weather in a glass float, and is rarely wrong.',
      art: { src: 'assets/art/ysolde.jpg', w: 915, h: 1536, alt: 'Ysolde Quill: a tall woman with long silver braids in layered blue and grey robes that lift in the wind, holding a driftwood staff topped with a glass sphere that contains a small storm cloud.' },
      face: 'assets/art/ysolde-face.jpg',
      base: { str: 14, vit: 24, agi: 33, int: 61, spr: 47, lck: 28, hp: 2480, mp: 640 },
      hp: 2204, mp: 702, exp: { into: 20480, need: 22700 },
      conditions: [{ label: 'Poisoned', icon: 'droplets', tone: 'danger' }],
      affinity: { fire: 'neutral', frost: 'resists', storm: 'immune', stone: 'weak', light: 'neutral', shadow: 'neutral' },
      gear: { weapon: 'staff', offhand: null, head: 'cowl', body: 'mantle', charm1: 'brooch', charm2: 'mercies' },
      abilities: [
        { name: 'Static', kind: 'Spell', element: 'storm', cost: 6, power: '90', target: 'One foe', text: 'A quick snap of charge. It never misses.' },
        { name: 'Rime Lance', kind: 'Spell', element: 'frost', cost: 16, power: '200', target: 'One foe', text: 'A spear of frozen rain. The target is slowed for two turns.' },
        { name: 'Squall Line', kind: 'Spell', element: 'storm', cost: 22, power: '170', target: 'All foes', text: 'A wall of wind and lightning sweeps the field and leaves every foe wet.' },
        { name: 'Read the Sky', kind: 'Technique', cost: 10, target: 'Self', text: 'Study the weather for a turn. The next spell costs nothing and cannot be resisted.' },
        { name: 'Thunderhead', kind: 'Spell', element: 'storm', cost: 48, power: '520', target: 'All foes', text: 'Three strikes fall at random. Wet targets are always hit.' },
        { name: 'Petrichor', kind: 'Passive', text: 'Recover 4% of maximum MP each turn while it rains.' },
        { name: 'Eye of the Storm', kind: 'Spell', element: 'storm', cost: 70, power: '1,100', target: 'All foes', level: 43, text: 'The field goes still, then does not. Ysolde’s next turn is spent catching her breath.' },
      ],
    },
    corvin: {
      name: 'Corvin', surname: 'Thatch', calling: 'Fenstalker', level: 39, plate: 'Plate IV', numeral: 'end',
      epithet: 'Knows every path through the fen, and which of them lie.',
      art: { src: 'assets/art/corvin.jpg', w: 821, h: 1524, alt: 'Corvin Thatch: a lean, dark-haired young archer in a moss-green cloak, patched jerkin and red scarf, a recurve bow held low at his side and a quiver on his back.' },
      face: 'assets/art/corvin-face.jpg',
      base: { str: 35, vit: 30, agi: 57, int: 22, spr: 20, lck: 44, hp: 3010, mp: 190 },
      hp: 2950, mp: 121, exp: { into: 3900, need: 20400 },
      conditions: [{ label: 'Keen', icon: 'sparkles', tone: 'gain' }],
      affinity: { fire: 'neutral', frost: 'weak', storm: 'neutral', stone: 'resists', light: 'neutral', shadow: 'resists' },
      gear: { weapon: 'bow', offhand: null, head: null, body: 'jerkin', charm1: 'foxtooth', charm2: null },
      abilities: [
        { name: 'Pinning Shot', kind: 'Technique', cost: 8, power: '130', target: 'One foe', text: 'Nail a foe’s shadow to the ground. It cannot flee or dodge for two turns.' },
        { name: 'Bogfire Arrow', kind: 'Technique', element: 'fire', cost: 12, power: '160', target: 'One foe', text: 'An arrow wrapped in marsh gas. It bursts on impact and may spread.' },
        { name: 'Vanish in Reeds', kind: 'Technique', cost: 14, target: 'Self', text: 'Slip out of sight. The next attack is a certain critical hit.' },
        { name: 'Pilfer', kind: 'Technique', cost: 6, target: 'One foe', text: 'Lift an item without a fight. The odds are better from behind.' },
        { name: 'Heron’s Volley', kind: 'Technique', cost: 30, power: '110 × 4', target: 'All foes', text: 'Four arrows in one breath, each finding a different mark.' },
        { name: 'Light Sleeper', kind: 'Passive', text: 'The company is never ambushed while Corvin can act.' },
        { name: 'Still Water', kind: 'Technique', element: 'frost', cost: 44, power: '640', target: 'One foe', level: 42, text: 'Loose a single arrow after a full turn of aim. It ignores Defense.' },
      ],
    },
  };

  // Unworn items. An item removed from a hero comes back to the front.
  let pack = ['stormglass', 'maul', 'wand', 'recurve', 'sallet', 'cap', 'hauberk', 'lodestar', 'saltglass', 'ironroot'];

  const state = { heroId: 'maren', tab: 'status', slot: 'weapon', pick: null, ability: 0 };

  /* ----------------------------------------------------------------- rules */

  const hero = () => HEROES[state.heroId];
  const slotOf = (key) => SLOTS.find((slot) => slot.key === key);

  function totals(h, gear = h.gear) {
    const worn = Object.values(gear).filter(Boolean).map((id) => ITEMS[id].mods);
    const sum = (key) => worn.reduce((n, mods) => n + (mods[key] || 0), 0);
    const t = {};
    for (const key of ATTRIBUTES) t[key] = h.base[key] + sum(key);
    t.atk = Math.round(t.str * 2 + sum('atk'));
    t.def = Math.round(t.vit * 1.5 + sum('def'));
    t.mag = Math.round(t.int * 2 + sum('mag'));
    t.wrd = Math.round(t.spr * 1.5 + sum('wrd'));
    t.spd = t.agi + sum('spd');
    t.eva = Math.round(t.agi / 4 + t.lck / 8) + sum('eva');
    t.hp = h.base.hp + sum('hp');
    t.mp = h.base.mp + sum('mp');
    return t;
  }

  const isCritical = (h) => h.hp / totals(h).hp < 0.25;
  const conditionsOf = (h) => (isCritical(h) ? [{ label: 'Critical', icon: 'triangle-alert', tone: 'danger' }, ...h.conditions] : h.conditions);
  const canUse = (h, item) => !item.jobs || item.jobs.includes(h.calling);

  // A two-handed weapon closes the off-hand slot.
  function slotBlocker(h, slot) {
    const weapon = h.gear.weapon && ITEMS[h.gear.weapon];
    return slot.key === 'offhand' && weapon && weapon.twoHanded ? weapon : null;
  }

  function candidates(h, slot) {
    const fits = pack.filter((id) => ITEMS[id].type === slot.type);
    const ordered = [...fits.filter((id) => canUse(h, ITEMS[id])), ...fits.filter((id) => !canUse(h, ITEMS[id]))];
    return h.gear[slot.key] ? [h.gear[slot.key], ...ordered] : ordered;
  }

  function gearWith(h, slotKey, itemId) {
    const next = { ...h.gear, [slotKey]: itemId };
    if (slotKey === 'weapon' && itemId && ITEMS[itemId].twoHanded) next.offhand = null;
    return next;
  }

  /* -------------------------------------------------- small render helpers */

  const fmt = (n) => n.toLocaleString('en-US');
  const signed = (n) => (n < 0 ? '−' : '+') + fmt(Math.abs(n));
  const withUnit = (key, n) => fmt(n) + (STAT_UNIT[key] || '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const region = (name) => document.querySelector(`[data-region="${name}"]`);
  const bind = (name, text) => { document.querySelector(`[data-bind="${name}"]`).textContent = text; };
  const listOf = (words) => (words.length > 1 ? `${words.slice(0, -1).join(', ')} or ${words.at(-1)}` : words[0]);

  // A labelled icon speaks; an unlabelled one is decoration beside its own text.
  const icon = (name, label) =>
    `<svg class="ui-icon" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}><use href="#icon-${name}"></use></svg>`;

  const badge = ({ label, icon: name, tone }) =>
    `<span class="ui-badge${tone ? ` ui-badge--tone-${tone}` : ''}">${icon(name)}${label}</span>`;

  const gauge = (tone, label, now, max, small) =>
    `<span class="ui-gauge ui-gauge--tone-${tone}${small ? ' ui-gauge--size-sm' : ''}" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${now}" style="--gauge-fill: ${(now / max).toFixed(4)}"><span class="ui-gauge__fill"></span></span>`;

  const rarity = (item) => {
    const pips = [1, 2, 3].map((n) => `<span class="ui-rarity__pip${n <= item.rarity ? ' ui-rarity__pip--filled' : ''}"></span>`).join('');
    return `<span class="ui-rarity"><span class="ui-rarity__pips" aria-hidden="true">${pips}</span>${RARITY[item.rarity]}</span>`;
  };

  const statRow = ({ label, value, icon: name, tone, text }) => `
    <div class="stat-list__row">
      <dt class="stat-list__label">${name ? `<span class="stat-list__icon">${icon(name)}</span>` : ''}${label}</dt>
      <dd class="stat-list__value${tone ? ` stat-list__value--tone-${tone}` : text ? ' stat-list__value--text' : ''}">${value}</dd>
    </div>`;
  const statList = (rows) => `<dl class="stat-list">${rows.map(statRow).join('')}</dl>`;

  const statBlock = (title, rows) => `
    <section class="layout-stack" style="--stack-space: var(--space-3)">
      <h3 class="ui-heading">${title}</h3>
      ${statList(rows)}
    </section>`;

  const slip = (inner) => `<div class="ui-surface ui-surface--elevation-2"><article class="ui-slip">${inner}</article></div>`;

  const empty = (name, title, text) => `
    <div class="ui-empty">
      ${icon(name)}
      <p class="ui-empty__title">${title}</p>
      <p class="ui-empty__text">${text}</p>
    </div>`;

  const choice = (group, value, checked, inner) => `
    <div class="ui-choice">
      <input class="ui-choice__input" type="radio" name="${group}" id="${group}-${value}" value="${value}"${checked ? ' checked' : ''}>
      <label class="ui-choice__row" for="${group}-${value}">${inner}</label>
    </div>`;

  const modRows = (item) =>
    DIFF_ORDER.filter((key) => item.mods[key]).map((key) => ({
      label: STAT_LABEL[key],
      value: signed(item.mods[key]) + (STAT_UNIT[key] || ''),
      tone: item.mods[key] < 0 ? 'danger' : undefined,
    }));

  function headline(item) {
    const keys = Object.keys(item.mods);
    const key = HEADLINE[item.type].find((k) => item.mods[k]) || keys.reduce((best, k) => (item.mods[k] > item.mods[best] ? k : best));
    return `${STAT_LABEL[key]} ${signed(item.mods[key])}${STAT_UNIT[key] || ''}`;
  }

  /* ------------------------------------------------------ region renderers */

  function memberHTML(h) {
    const max = totals(h);
    return `
      <img class="party-roster__face" src="${h.face}" width="52" height="52" alt="">
      <span class="party-roster__identity">
        <span class="party-roster__name">${h.name}</span>
        ${conditionsOf(h).map(badge).join('')}
      </span>
      <span class="party-roster__rank"><span class="party-roster__calling">${h.calling}</span><span>Lv ${h.level}</span></span>
      <span class="party-roster__vitals">
        <span class="party-roster__vital">
          <span class="party-roster__vital-label">HP</span>
          ${gauge(isCritical(h) ? 'danger' : 'hp', 'HP', h.hp, max.hp, true)}
          <span class="party-roster__vital-value">${fmt(h.hp)}</span>
        </span>
        <span class="party-roster__vital">
          <span class="party-roster__vital-label">MP</span>
          ${gauge('mp', 'MP', h.mp, max.mp, true)}
          <span class="party-roster__vital-value">${fmt(h.mp)}</span>
        </span>
      </span>`;
  }

  function renderRoster() {
    region('roster').innerHTML = HERO_ORDER.map((id) =>
      choice('hero', id, id === state.heroId, `<span class="party-roster__member" data-member="${id}"></span>`)).join('');
    syncRoster();
  }

  // Refreshes the rows without replacing the radios, so focus stays put.
  function syncRoster() {
    for (const id of HERO_ORDER) document.querySelector(`[data-member="${id}"]`).innerHTML = memberHTML(HEROES[id]);
  }

  function setGauge(name, tone, now, max, valueText) {
    const el = document.querySelector(`[data-gauge="${name}"]`);
    el.className = `ui-gauge ui-gauge--tone-${tone}`;
    el.style.setProperty('--gauge-fill', (now / max).toFixed(4));
    el.setAttribute('aria-valuenow', now);
    el.setAttribute('aria-valuemax', max);
    if (valueText) el.setAttribute('aria-valuetext', valueText);
  }

  function renderHeader() {
    const h = hero();
    const max = totals(h);
    const critical = isCritical(h);
    document.title = `${h.name} ${h.surname} · Company Ledger`;
    bind('name', `${h.name} ${h.surname}`);
    bind('calling', `${h.calling} · Level ${h.level}`);
    bind('hp', fmt(h.hp));
    bind('hp-max', fmt(max.hp));
    bind('mp', fmt(h.mp));
    bind('mp-max', fmt(max.mp));
    bind('exp-label', `To level ${h.level + 1}`);
    bind('exp', fmt(h.exp.need - h.exp.into));
    setGauge('hp', critical ? 'danger' : 'hp', h.hp, max.hp, `${fmt(h.hp)} of ${fmt(max.hp)}${critical ? ', critical' : ''}`);
    setGauge('mp', 'mp', h.mp, max.mp, `${fmt(h.mp)} of ${fmt(max.mp)}`);
    setGauge('exp', 'exp', h.exp.into, h.exp.need, `${fmt(h.exp.need - h.exp.into)} experience to level ${h.level + 1}`);
    region('conditions').innerHTML = conditionsOf(h).map(badge).join('');
  }

  let plateShown = 'maren'; // index.html ships with Maren's plate in place
  let plateRequest = 0;
  function renderPlate() {
    const h = hero();
    bind('plate-level', h.level);
    document.querySelector('[data-bind="plate-level"]').className = `hero-plate__level${h.numeral === 'end' ? ' hero-plate__level--end' : ''}`;
    bind('plate-number', h.plate);
    bind('plate-epithet', h.epithet);
    if (plateShown === state.heroId) return;
    plateShown = state.heroId;
    const request = ++plateRequest;
    const next = new Image(h.art.w, h.art.h);
    next.className = 'hero-plate__figure';
    next.alt = h.art.alt;
    next.src = h.art.src;
    // Swap only once decoded, so the figure never blinks to an empty page.
    const swap = () => { if (request === plateRequest) region('plate').querySelector('.hero-plate__figure').replaceWith(next); };
    next.decode().then(swap, swap);
  }

  function renderStatus() {
    const h = hero();
    const t = totals(h);
    const number = (key) => ({ label: STAT_LABEL[key], value: withUnit(key, t[key]) });
    const worn = SLOTS.map((slot) => {
      const id = h.gear[slot.key];
      if (id) return { label: slot.label, value: ITEMS[id].name, text: true };
      return { label: slot.label, value: slotBlocker(h, slot) ? 'Both hands in use' : 'Empty', tone: 'muted' };
    });
    region('status').innerHTML =
      statBlock('Attributes', ATTRIBUTES.map(number)) +
      statBlock('Combat', COMBAT.map(number)) +
      statBlock('Affinities', ELEMENTS.map((el) => ({ label: el.label, icon: el.icon, value: AFFINITY[h.affinity[el.key]].text, tone: AFFINITY[h.affinity[el.key]].tone }))) +
      statBlock('Worn', worn);
  }

  function renderGearSlots() {
    const h = hero();
    region('gear-slots').innerHTML = SLOTS.map((slot) => {
      const id = h.gear[slot.key];
      const item = slotBlocker(h, slot)
        ? `<span class="gear-slots__item gear-slots__item--vacant">${icon('lock')}Both hands in use</span>`
        : id
          ? `<span class="gear-slots__item">${ITEMS[id].name}</span>`
          : '<span class="gear-slots__item gear-slots__item--vacant">Empty</span>';
      return choice('gear-slot', slot.key, slot.key === state.slot,
        `<span class="gear-slots__slot"><span class="gear-slots__label">${slot.label}</span>${item}</span>`);
    }).join('');
  }

  // Someone else in the company wearing something this hero could use here.
  function lender(h, slot) {
    for (const id of HERO_ORDER) {
      const other = HEROES[id];
      if (other === h) continue;
      const key = SLOTS.find((s) => s.type === slot.type && other.gear[s.key] && canUse(h, ITEMS[other.gear[s.key]]));
      if (key) return { other, item: ITEMS[other.gear[key.key]] };
    }
    return null;
  }

  function renderGearPicker() {
    const h = hero();
    const slot = slotOf(state.slot);
    const blocker = slotBlocker(h, slot);
    const list = blocker ? [] : candidates(h, slot);
    bind('picker-heading', slot.shelf);

    if (!list.includes(state.pick)) {
      state.pick = h.gear[slot.key] || list.find((id) => canUse(h, ITEMS[id])) || list[0] || null;
    }

    if (blocker) {
      region('gear-picker').innerHTML = empty('lock', `${blocker.name} needs both hands`,
        `Equip a one-handed weapon to free ${h.name}’s off-hand.`);
    } else if (!list.length) {
      const from = lender(h, slot);
      region('gear-picker').innerHTML = empty('package-open', `No ${slot.plural} in the pack`,
        from
          ? `${from.other.name} carries the ${from.item.name}. Remove it on ${from.other.name}’s sheet to pass it along.`
          : `Nothing the company owns fits here yet. Shops and chests are the way to fill it.`);
    } else {
      region('gear-picker').innerHTML = `<div class="gear-picker" role="radiogroup" aria-labelledby="gear-picker-heading">${list.map((id) => {
        const item = ITEMS[id];
        const usable = canUse(h, item);
        return choice('gear-pick', id, id === state.pick, `
          <span class="gear-picker__option">
            <span class="gear-picker__title">
              <span class="gear-picker__name${usable ? '' : ' gear-picker__name--locked'}">${item.name}</span>
              ${h.gear[slot.key] === id ? badge({ label: 'Equipped', icon: 'check' }) : ''}
            </span>
            <span class="gear-picker__meta">${usable
              ? `${rarity(item)}<span>${headline(item)}</span>`
              : `<span class="gear-picker__lock">${icon('lock')}${listOf(item.jobs)} only</span>`}</span>
          </span>`);
      }).join('')}</div>`;
    }
    renderGearCompare();
  }

  function diffRows(before, after) {
    return DIFF_ORDER.filter((key) => before[key] !== after[key]).map((key) => {
      const up = after[key] > before[key];
      return `
        <div class="stat-diff__row">
          <dt class="stat-diff__label">${STAT_LABEL[key]}</dt>
          <dd class="stat-diff__change">
            <span class="stat-diff__before">${withUnit(key, before[key])}</span>
            <span class="stat-diff__arrow">${icon('arrow-right', 'becomes')}</span>
            <span class="stat-diff__after">${withUnit(key, after[key])}</span>
            <span class="stat-diff__delta stat-diff__delta--${up ? 'gain' : 'loss'}">${icon(up ? 'arrow-up' : 'arrow-down', up ? 'up' : 'down')}${fmt(Math.abs(after[key] - before[key]))}</span>
          </dd>
        </div>`;
    }).join('');
  }

  function renderGearCompare() {
    const h = hero();
    const slot = slotOf(state.slot);
    const id = state.pick;
    region('gear-compare').hidden = !id;
    if (!id) { region('gear-compare').innerHTML = ''; return; }

    const item = ITEMS[id];
    const wornId = h.gear[slot.key];
    const head = `
      <header class="ui-slip__header">
        <h4 class="ui-slip__title">${item.name}</h4>
        ${rarity(item)}
        <p class="ui-slip__kind">${item.kind}</p>
      </header>
      <p class="ui-slip__text">${item.lore}</p>`;

    let body;
    if (wornId === id) {
      body = `
        ${statList(modRows(item))}
        <p class="ui-slip__note">${icon('check')}<span>${h.name} has this equipped.</span></p>
        <div class="ui-slip__actions"><button class="ui-button ui-button--tone-quiet" type="button" data-action="unequip">Remove ${item.name}</button></div>`;
    } else if (!canUse(h, item)) {
      body = `
        ${statList(modRows(item))}
        <p class="ui-slip__note ui-slip__note--locked">${icon('lock')}<span>Only a ${listOf(item.jobs)} can use this. ${h.name} is a ${h.calling}.</span></p>
        <div class="ui-slip__actions"><button class="ui-button ui-button--tone-primary" type="button" disabled>Equip ${item.name}</button></div>`;
    } else {
      const next = gearWith(h, slot.key, id);
      const rows = diffRows(totals(h), totals(h, next));
      const freed = next.offhand !== h.gear.offhand && h.gear.offhand ? ITEMS[h.gear.offhand].name : null;
      const swap = [
        wornId ? `Replaces ${ITEMS[wornId].name}, which returns to the pack.` : 'Fills an empty slot.',
        freed ? `${freed} comes off too: this weapon needs both hands.` : '',
      ].join(' ');
      body = `
        ${rows ? `<dl class="stat-diff">${rows}</dl>` : `<p class="ui-slip__note">No change to ${h.name}’s numbers.</p>`}
        <p class="ui-slip__note">${swap}</p>
        <div class="ui-slip__actions"><button class="ui-button ui-button--tone-primary" type="button" data-action="equip">Equip ${item.name}</button></div>`;
    }
    region('gear-compare').innerHTML = slip(head + body);
  }

  function renderAbilities() {
    const h = hero();
    region('ability-list').innerHTML = h.abilities.map((art, i) => {
      const locked = art.level > h.level;
      const cost = locked ? `${icon('lock', 'Locked until')}Lv ${art.level}` : art.cost ? `${art.cost} MP` : 'Passive';
      return choice('ability', i, i === state.ability, `
        <span class="ability-list__art">
          <span class="ability-list__kind">${icon(KIND_ICON[art.kind], art.kind)}</span>
          <span class="ability-list__name${locked ? ' ability-list__name--locked' : ''}">${art.name}</span>
          <span class="ability-list__cost">${cost}</span>
        </span>`);
    }).join('');
    renderAbilityDetail();
  }

  function renderAbilityDetail() {
    const h = hero();
    const art = h.abilities[state.ability];
    const element = ELEMENTS.find((el) => el.key === art.element);
    const facts = [
      art.cost && { label: 'Cost', value: `${art.cost} MP` },
      art.power && { label: 'Power', value: art.power },
      art.target && { label: 'Target', value: art.target, text: true },
      element && { label: 'Element', icon: element.icon, value: element.label, text: true },
    ].filter(Boolean);
    const away = art.level - h.level;
    region('ability-detail').innerHTML = slip(`
      <header class="ui-slip__header">
        <h4 class="ui-slip__title">${art.name}</h4>
        <p class="ui-slip__kind">${art.kind}</p>
      </header>
      <p class="ui-slip__text">${art.text}</p>
      ${facts.length ? statList(facts) : ''}
      ${away > 0 ? `<p class="ui-slip__note ui-slip__note--locked">${icon('lock')}<span>${h.name} learns this at level ${art.level}, ${away} ${away === 1 ? 'level' : 'levels'} from now.</span></p>` : ''}`);
  }

  function renderHero() {
    state.pick = null;
    state.ability = 0;
    renderHeader();
    renderPlate();
    renderStatus();
    renderGearSlots();
    renderGearPicker();
    renderAbilities();
  }

  /* --------------------------------------------------------------- actions */

  const announce = (text) => { region('announcer').textContent = text; };

  function applyGear(h, next) {
    // Whatever leaves a slot returns to the front of the pack; what is worn leaves it.
    const leaving = Object.keys(h.gear).map((key) => h.gear[key]).filter((id) => id && !Object.values(next).includes(id));
    const wearing = Object.values(next).filter(Boolean);
    pack = [...leaving, ...pack.filter((id) => !wearing.includes(id))];
    h.gear = next;
    const max = totals(h);
    h.hp = Math.min(h.hp, max.hp);
    h.mp = Math.min(h.mp, max.mp);

    renderHeader();
    syncRoster();
    renderStatus();
    renderGearSlots();
    renderGearPicker();
    // The button that was pressed is gone; put focus on the item it acted on.
    (document.querySelector('input[name="gear-pick"]:checked') || document.querySelector('input[name="gear-slot"]:checked')).focus();
  }

  function equip() {
    const h = hero();
    const item = ITEMS[state.pick];
    applyGear(h, gearWith(h, state.slot, state.pick));
    announce(`${item.name} equipped on ${h.name}.`);
  }

  function unequip() {
    const h = hero();
    const item = ITEMS[h.gear[state.slot]];
    applyGear(h, gearWith(h, state.slot, null));
    announce(`${item.name} removed from ${h.name} and returned to the pack.`);
  }

  /* ---------------------------------------------------------------- wiring */

  const tabs = [...document.querySelectorAll('[data-tab]')];
  const indicator = document.querySelector('.ui-tabs__indicator');

  function placeIndicator() {
    const tab = tabs.find((t) => t.dataset.tab === state.tab);
    indicator.style.setProperty('--indicator-x', `${tab.offsetLeft}px`);
    indicator.style.setProperty('--indicator-width', tab.offsetWidth);
  }

  function selectTab(key, focus) {
    state.tab = key;
    for (const tab of tabs) {
      const selected = tab.dataset.tab === key;
      tab.classList.toggle('is-selected', selected);
      tab.setAttribute('aria-selected', selected);
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
      if (selected && focus) tab.focus();
    }
    placeIndicator();
  }

  // Changes made from the keyboard are instant; pointer changes may move.
  const root = document.documentElement;
  document.addEventListener('keydown', () => root.style.setProperty('--motion', '0'), true);
  document.addEventListener('pointerdown', () => root.style.setProperty('--motion', '1'), true);

  document.addEventListener('change', (event) => {
    const { name, value } = event.target;
    if (name === 'hero') { state.heroId = value; renderHero(); }
    if (name === 'gear-slot') { state.slot = value; state.pick = null; renderGearPicker(); }
    if (name === 'gear-pick') { state.pick = value; renderGearCompare(); }
    if (name === 'ability') { state.ability = Number(value); renderAbilityDetail(); }
  });

  document.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-tab]');
    if (tab) return selectTab(tab.dataset.tab);
    const action = event.target.closest('[data-action]');
    if (action && action.dataset.action === 'equip') equip();
    if (action && action.dataset.action === 'unequip') unequip();
  });

  document.querySelector('.ui-tabs__list').addEventListener('keydown', (event) => {
    const at = tabs.findIndex((t) => t.dataset.tab === state.tab);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    selectTab(tabs[(to + tabs.length) % tabs.length].dataset.tab, true);
  });

  renderRoster();
  renderHero();
  selectTab(state.tab);

  // Tab widths change when the display face arrives or the sheet is resized.
  document.fonts.ready.then(placeIndicator);
  new ResizeObserver(placeIndicator).observe(document.querySelector('.ui-tabs__list'));

  // Warm the other plates so switching heroes never waits on the network.
  for (const id of HERO_ORDER) new Image().src = HEROES[id].art.src;
})();

/* Party, gear and ability data for the character screen.
   Plain data only: all rules (totals, deltas, locks) live in app.js. */
window.CODEX = (function () {
  'use strict';

  const slots = [
    { id: 'weapon',  label: 'Weapon',   plural: 'weapons',   icon: 'slot-weapon', area: 'wpn' },
    { id: 'offhand', label: 'Off-hand', plural: 'off-hand gear', icon: 'slot-shield', area: 'off' },
    { id: 'relic',   label: 'Relic',    plural: 'relics',    icon: 'slot-relic',  area: 'rel' },
    { id: 'head',    label: 'Head',     plural: 'headgear',  icon: 'slot-helm',   area: 'hed' },
    { id: 'body',    label: 'Body',     plural: 'body armor', icon: 'slot-body',  area: 'bod' },
    { id: 'boots',   label: 'Boots',    plural: 'boots',     icon: 'slot-boots',  area: 'bts' }
  ];

  const combatStats = [
    { id: 'atk',   label: 'Attack' },
    { id: 'matk',  label: 'Magic Attack' },
    { id: 'def',   label: 'Defense' },
    { id: 'mdef',  label: 'Magic Defense' },
    { id: 'spd',   label: 'Speed' },
    { id: 'eva',   label: 'Evasion' }
  ];

  const attributes = [
    { id: 'str',  label: 'Strength' },
    { id: 'vit',  label: 'Vitality' },
    { id: 'mag',  label: 'Magic' },
    { id: 'spr',  label: 'Spirit' },
    { id: 'luck', label: 'Luck' }
  ];

  const elements = [
    { id: 'fire', label: 'Fire', icon: 'element-fire' },
    { id: 'ice',  label: 'Ice',  icon: 'element-ice' },
    { id: 'bolt', label: 'Bolt', icon: 'element-bolt' },
    { id: 'holy', label: 'Holy', icon: 'element-holy' },
    { id: 'dark', label: 'Dark', icon: 'element-dark' }
  ];

  /* Rarity is shown by color AND by how many of the four pips are filled AND by its name. */
  const rarities = {
    common: { label: 'Common', pips: 1, color: 'var(--rarity-common)' },
    fine:   { label: 'Fine',   pips: 2, color: 'var(--rarity-fine)' },
    rare:   { label: 'Rare',   pips: 3, color: 'var(--rarity-rare)' },
    relic:  { label: 'Relic',  pips: 4, color: 'var(--rarity-relic)' }
  };

  const jobs = {
    paladin: { label: 'Paladin',    icon: 'job-paladin' },
    white:   { label: 'White Mage', icon: 'job-white' },
    thief:   { label: 'Thief',      icon: 'job-thief' },
    black:   { label: 'Black Mage', icon: 'job-black' }
  };

  /* slot, kind, rarity, req (level), jobs ('all' or list), stats (combat deltas), desc */
  const items = {
    /* ---- Paladin ---- */
    'iron-brand':        { name: 'Iron Brand',          slot: 'weapon',  kind: 'Longsword', rarity: 'common', req: 1,  jobs: ['paladin'], stats: { atk: 52 },
                           desc: 'A soldier’s blade. Honest steel, no tricks, and it never fails to hold an edge.' },
    'aurelian-sword':    { name: 'Aurelian Longsword',  slot: 'weapon',  kind: 'Longsword', rarity: 'fine',   req: 30, jobs: ['paladin'], stats: { atk: 88, def: 4 },
                           desc: 'Gold-inlaid and perfectly balanced. Issued to the captains of the Sunward Order.' },
    'sunbrand':          { name: 'Sunbrand',            slot: 'weapon',  kind: 'Longsword', rarity: 'rare',   req: 40, jobs: ['paladin'], stats: { atk: 112, matk: 14, spd: -2 },
                           desc: 'Holds a sliver of noon in the fuller. Warm to the touch, even in the deep cold.' },
    'dawnbreaker':       { name: 'Dawnbreaker',         slot: 'weapon',  kind: 'Greatsword', rarity: 'relic', req: 44, jobs: ['paladin'], stats: { atk: 146, matk: 22, spd: 2 },
                           desc: 'Said to have split the last night in two. The Order has not drawn it in a century.' },

    'oak-buckler':       { name: 'Oak Buckler',         slot: 'offhand', kind: 'Shield', rarity: 'common', req: 1,  jobs: ['paladin'], stats: { def: 12 },
                           desc: 'Light, quick to raise, and cheap to replace.' },
    'gilded-kite':       { name: 'Gilded Kite Shield',  slot: 'offhand', kind: 'Shield', rarity: 'fine',   req: 32, jobs: ['paladin'], stats: { def: 34, mdef: 10 },
                           desc: 'A tall kite shield rimmed in beaten gold. Wards off arrows and a little sorcery.' },
    'vigil-bulwark':     { name: 'Bulwark of the Vigil', slot: 'offhand', kind: 'Tower shield', rarity: 'rare', req: 41, jobs: ['paladin'], stats: { def: 52, mdef: 24, spd: -4 },
                           desc: 'Carried by the watch that kept the northern gate for forty nights without relief.' },

    'steel-greathelm':   { name: 'Steel Greathelm',     slot: 'head',    kind: 'Helm', rarity: 'common', req: 20, jobs: ['paladin'], stats: { def: 26, mdef: 2, eva: -2 },
                           desc: 'Narrow visor, thick brow. You will hear your own breathing.' },
    'gold-circlet':      { name: 'Gold Circlet',        slot: 'head',    kind: 'Circlet', rarity: 'fine', req: 28, jobs: ['paladin'], stats: { def: 8, mdef: 20 },
                           desc: 'A slim band set with a sea-green stone that quiets hostile magic.' },
    'sentinel-helm':     { name: 'Sentinel’s Helm',     slot: 'head',    kind: 'Helm', rarity: 'rare',   req: 40, jobs: ['paladin'], stats: { def: 38, mdef: 12 },
                           desc: 'Crowned with a plume of white horsehair. Every captain wore one at the Gate.' },

    'chain-hauberk':     { name: 'Chain Hauberk',       slot: 'body',    kind: 'Mail', rarity: 'common', req: 10, jobs: ['paladin'], stats: { def: 38, eva: 2 },
                           desc: 'Riveted rings under a padded gambeson. Heavy, loud, reliable.' },
    'keepguard-plate':   { name: 'Keepguard Plate',     slot: 'body',    kind: 'Plate', rarity: 'fine',  req: 30, jobs: ['paladin'], stats: { def: 64, mdef: 12, spd: -3 },
                           desc: 'Layered plates in silver-blue steel, cut so the sword arm moves freely.' },
    'sunward-cuirass':   { name: 'Sunward Cuirass',     slot: 'body',    kind: 'Plate', rarity: 'rare',  req: 43, jobs: ['paladin'], stats: { def: 92, mdef: 26, spd: -5 },
                           desc: 'The Order’s ceremonial armor, made to be worn into a fight and not out of one.' },

    'ironbound-sabatons':{ name: 'Ironbound Sabatons',  slot: 'boots',   kind: 'Greaves', rarity: 'fine', req: 30, jobs: ['paladin'], stats: { def: 22, spd: -4 },
                           desc: 'Plated from toe to shin. You will not be pushed back.' },

    /* ---- White Mage ---- */
    'birch-staff':       { name: 'Birchwood Staff',     slot: 'weapon',  kind: 'Staff', rarity: 'common', req: 1,  jobs: ['white'], stats: { atk: 10, matk: 30 },
                           desc: 'Pale wood, worn smooth by a dozen novices before you.' },
    'cyprian-staff':     { name: 'Cyprian Staff',       slot: 'weapon',  kind: 'Staff', rarity: 'fine',   req: 30, jobs: ['white'], stats: { atk: 14, matk: 62, mdef: 8 },
                           desc: 'Topped with a pale crystal that glows brighter near the wounded.' },
    'seraph-crook':      { name: 'Seraph’s Crook',      slot: 'weapon',  kind: 'Staff', rarity: 'rare',   req: 42, jobs: ['white'], stats: { atk: 16, matk: 84, mdef: 16 },
                           desc: 'A shepherd’s crook cast in white gold. Healing spells carry further.' },

    'lumen-orb':         { name: 'Lumen Orb',           slot: 'offhand', kind: 'Focus', rarity: 'fine',   req: 30, jobs: ['white'], stats: { matk: 20, mdef: 22 },
                           desc: 'A hand-sized sphere of lantern glass that never needs oil.' },

    'linen-hood':        { name: 'Linen Hood',          slot: 'head',    kind: 'Hood', rarity: 'common',  req: 1,  jobs: ['white'], stats: { def: 4, mdef: 12 },
                           desc: 'Plain, breathable, blessed once a week.' },
    'silver-diadem':     { name: 'Silver Diadem',       slot: 'head',    kind: 'Circlet', rarity: 'fine', req: 28, jobs: ['white'], stats: { def: 6, mdef: 28 },
                           desc: 'Worn by cantors of the Lantern Chapel during the evening vigil.' },
    'halo-veil':         { name: 'Halo Veil',           slot: 'head',    kind: 'Veil', rarity: 'rare',    req: 39, jobs: ['white'], stats: { def: 8, mdef: 40, matk: 10 },
                           desc: 'A veil of spun light. Its edge keeps a faint ring that follows the wearer.' },

    'acolyte-robe':      { name: 'Acolyte’s Robe',      slot: 'body',    kind: 'Robe', rarity: 'common',  req: 1,  jobs: ['white'], stats: { def: 10, mdef: 24 },
                           desc: 'Undyed wool with a gold hem. Every healer starts here.' },
    'grace-vestments':   { name: 'Vestments of Grace',  slot: 'body',    kind: 'Robe', rarity: 'fine',    req: 30, jobs: ['white'], stats: { def: 18, mdef: 48 },
                           desc: 'White silk stitched with prayers in thread of gold.' },
    'dawn-raiment':      { name: 'Raiment of the Dawn', slot: 'body',    kind: 'Robe', rarity: 'rare',    req: 40, jobs: ['white'], stats: { def: 24, mdef: 70, spd: -1 },
                           desc: 'It brightens before sunrise, as if the cloth could tell.' },

    /* ---- Thief ---- */
    'hunters-knife':     { name: 'Hunter’s Knife',      slot: 'weapon',  kind: 'Dagger', rarity: 'common', req: 1,  jobs: ['thief'], stats: { atk: 36, spd: 2 },
                           desc: 'A skinning blade that learned a second trade.' },
    'viper-fang':        { name: 'Viper Fang',          slot: 'weapon',  kind: 'Dagger', rarity: 'fine',   req: 30, jobs: ['thief'], stats: { atk: 70, spd: 6, eva: 2 },
                           desc: 'Curved, green-edged, and quick enough to be gone before the cut stings.' },
    'gale-daggers':      { name: 'Gale Daggers',        slot: 'weapon',  kind: 'Dagger', rarity: 'rare',   req: 38, jobs: ['thief'], stats: { atk: 92, spd: 12 },
                           desc: 'A matched pair that hum faintly when swung. Wind follows the blade.' },

    'parrying-dagger':   { name: 'Parrying Dagger',     slot: 'offhand', kind: 'Dagger', rarity: 'fine',   req: 30, jobs: ['thief'], stats: { atk: 30, def: 6, eva: 4 },
                           desc: 'A broad guard and a hooked quillon. Made for catching blades.' },
    'shadow-knife':      { name: 'Shadow Knife',        slot: 'offhand', kind: 'Dagger', rarity: 'rare',   req: 38, jobs: ['thief'], stats: { atk: 44, eva: 10 },
                           desc: 'Blackened steel that drinks the lamplight. Hard to track mid-swing.' },

    'leather-cowl':      { name: 'Leather Cowl',        slot: 'head',    kind: 'Cowl', rarity: 'common',   req: 1,  jobs: ['thief'], stats: { def: 6, eva: 4 },
                           desc: 'Stitched from one hide, still smelling faintly of the tannery.' },
    'nightshade-hood':   { name: 'Nightshade Hood',     slot: 'head',    kind: 'Hood', rarity: 'fine',     req: 28, jobs: ['thief'], stats: { def: 12, eva: 10 },
                           desc: 'Dark teal, deep-cut. It hides everything but the grin.' },
    'catseye-mask':      { name: 'Cat’s-eye Mask',      slot: 'head',    kind: 'Mask', rarity: 'rare',     req: 38, jobs: ['thief'], stats: { def: 14, eva: 16, mdef: 6 },
                           desc: 'Amber lenses that turn midnight into dusk.' },

    'studded-jerkin':    { name: 'Studded Jerkin',      slot: 'body',    kind: 'Leather', rarity: 'common', req: 1, jobs: ['thief'], stats: { def: 18, spd: 2 },
                           desc: 'Brass studs over boiled leather. Quiet enough, if you step light.' },
    'shadowstitch':      { name: 'Shadowstitch Jerkin', slot: 'body',    kind: 'Leather', rarity: 'fine',   req: 30, jobs: ['thief'], stats: { def: 32, spd: 6, eva: 8 },
                           desc: 'Dark teal leather, gold buckles, and seams that never catch on a ledge.' },
    'nightfall-leathers':{ name: 'Nightfall Leathers',  slot: 'body',    kind: 'Leather', rarity: 'rare',   req: 41, jobs: ['thief'], stats: { def: 44, spd: 8, eva: 12 },
                           desc: 'Cut from the hide of something that hunts after dark.' },

    /* ---- Black Mage ---- */
    'gnarled-rod':       { name: 'Gnarled Rod',         slot: 'weapon',  kind: 'Rod', rarity: 'common',    req: 1,  jobs: ['black'], stats: { atk: 8, matk: 34 },
                           desc: 'A knotted branch with a chip of crystal wedged in the tip.' },
    'emberwood-rod':     { name: 'Emberwood Rod',       slot: 'weapon',  kind: 'Rod', rarity: 'fine',      req: 30, jobs: ['black'], stats: { atk: 10, matk: 70 },
                           desc: 'Cut from a tree struck by lightning three summers running.' },
    'stormcaller-rod':   { name: 'Stormcaller’s Rod',   slot: 'weapon',  kind: 'Rod', rarity: 'rare',      req: 40, jobs: ['black'], stats: { atk: 12, matk: 96, spd: 2 },
                           desc: 'Static crawls along the shaft. Your hair will not lie flat again.' },
    'voidglass-rod':     { name: 'Voidglass Rod',       slot: 'weapon',  kind: 'Rod', rarity: 'relic',     req: 44, jobs: ['black'], stats: { matk: 128, spd: 4, mdef: -12 },
                           desc: 'Immense power for a price. Its crystal pulls at your own magic as much as your foe’s.' },

    'ember-grimoire':    { name: 'Ember Grimoire',      slot: 'offhand', kind: 'Grimoire', rarity: 'fine', req: 30, jobs: ['black'], stats: { matk: 24, mdef: 12 },
                           desc: 'Scorched at the corners. The margins are full of your own notes.' },
    'mirror-focus':      { name: 'Mirror Focus',        slot: 'offhand', kind: 'Focus', rarity: 'rare',    req: 38, jobs: ['black'], stats: { matk: 36, mdef: 20, eva: 4 },
                           desc: 'A disc of black glass that returns spells to their source, slightly improved.' },

    'witchwool-cap':     { name: 'Witchwool Cap',       slot: 'head',    kind: 'Cap', rarity: 'common',    req: 1,  jobs: ['black'], stats: { def: 3, mdef: 12 },
                           desc: 'Soft felt, pointed. Mostly a good idea.' },
    'wide-brim-hat':     { name: 'Wide-brim Hat',       slot: 'head',    kind: 'Hat', rarity: 'fine',      req: 28, jobs: ['black'], stats: { def: 4, mdef: 26, matk: 10 },
                           desc: 'The brim casts a shadow deep enough to hide a spell’s first spark.' },
    'moonlit-hat':       { name: 'Moonlit Hat',         slot: 'head',    kind: 'Hat', rarity: 'rare',      req: 39, jobs: ['black'], stats: { def: 6, mdef: 34, matk: 22 },
                           desc: 'Silver thread traces constellations along the band.' },

    'apprentice-robe':   { name: 'Apprentice Robe',     slot: 'body',    kind: 'Robe', rarity: 'common',   req: 1,  jobs: ['black'], stats: { def: 8, mdef: 20 },
                           desc: 'Frayed cuffs and ink-stained sleeves.' },
    'duskweave-coat':    { name: 'Duskweave Coat',      slot: 'body',    kind: 'Coat', rarity: 'fine',     req: 30, jobs: ['black'], stats: { def: 14, mdef: 44, matk: 8 },
                           desc: 'A long midnight-blue coat with a high collar and gold-thread trim.' },
    'nightbloom-regalia':{ name: 'Nightbloom Regalia',  slot: 'body',    kind: 'Coat', rarity: 'rare',     req: 41, jobs: ['black'], stats: { def: 18, mdef: 58, matk: 16 },
                           desc: 'Petals of black silk unfold across the shoulders when a spell is cast.' },

    /* ---- Shared by everyone ---- */
    'travelers-boots':   { name: 'Traveler’s Boots',    slot: 'boots',   kind: 'Boots', rarity: 'common',  req: 1,  jobs: 'all', stats: { def: 6, spd: 2 },
                           desc: 'Resoled twice and good for another thousand miles.' },
    'windstep-greaves':  { name: 'Windstep Greaves',    slot: 'boots',   kind: 'Boots', rarity: 'fine',    req: 25, jobs: 'all', stats: { def: 10, spd: 10, eva: 4 },
                           desc: 'Light plates on soft leather. They barely touch the ground.' },
    'wyrmhide-boots':    { name: 'Wyrmhide Boots',      slot: 'boots',   kind: 'Boots', rarity: 'rare',    req: 40, jobs: 'all', stats: { def: 18, spd: 12, eva: 8 },
                           desc: 'Scaled and supple, still warm from whatever wore them first.' },

    'vigor-ring':        { name: 'Ring of Vigor',       slot: 'relic',   kind: 'Ring', rarity: 'fine',     req: 10, jobs: 'all', stats: { def: 10 },
                           desc: 'A plain band that makes bruises forget themselves.' },
    'quickstep-charm':   { name: 'Quickstep Charm',     slot: 'relic',   kind: 'Charm', rarity: 'fine',    req: 10, jobs: 'all', stats: { spd: 8, eva: 6 },
                           desc: 'A brass swallow on a cord. Feet feel lighter with it on.' },
    'sage-pendant':      { name: 'Sage’s Pendant',      slot: 'relic',   kind: 'Pendant', rarity: 'rare',  req: 25, jobs: 'all', stats: { matk: 18, mdef: 18 },
                           desc: 'A teardrop of blue glass. It sharpens the mind and softens the blow.' },
    'star-locket':       { name: 'Fallen Star Locket',  slot: 'relic',   kind: 'Locket', rarity: 'relic',  req: 38, jobs: 'all', stats: { atk: 10, matk: 10, mdef: 10, eva: 4 },
                           desc: 'Opens onto a single point of light that nobody has ever managed to look at for long.' }
  };

  /* element: shown instead of the generic magic or skill mark. cost: MP. */
  const abilities = {
    paladin: [
      { name: 'Cover',              kind: 'Skill', cost: 0,  req: 1,  desc: 'Step in and take the next hit meant for an ally.' },
      { name: 'Sentinel’s Oath',    kind: 'Skill', cost: 12, req: 20, desc: 'Raise the whole party’s Defense for three turns.' },
      { name: 'Holy Edge',          kind: 'Magic', element: 'holy', cost: 18, req: 30, desc: 'Strike with light-wreathed steel. Extra damage to the undead.' },
      { name: 'Crusader’s Bulwark', kind: 'Skill', cost: 24, req: 38, desc: 'Draw every attack to yourself and take half damage for two turns.' },
      { name: 'Judgment Blade',     kind: 'Magic', element: 'holy', cost: 40, req: 45, desc: 'Call a column of light down on a single foe.' }
    ],
    white: [
      { name: 'Cure',               kind: 'Magic', cost: 8,  req: 1,  desc: 'Restore a moderate amount of one ally’s HP.' },
      { name: 'Purify',             kind: 'Magic', cost: 12, req: 10, desc: 'Cleanse poison, silence and sleep from one ally.' },
      { name: 'Raise',              kind: 'Magic', cost: 42, req: 25, desc: 'Bring a fallen ally back with a quarter of their HP.' },
      { name: 'Aegis Veil',         kind: 'Magic', element: 'holy', cost: 30, req: 35, desc: 'Shield the party from physical hits for three turns.' },
      { name: 'Benediction',        kind: 'Magic', element: 'holy', cost: 90, req: 45, desc: 'Fully restore the party and clear every ailment.' }
    ],
    thief: [
      { name: 'Steal',              kind: 'Skill', cost: 0,  req: 1,  desc: 'Take an item from a foe. Rare drops are harder to lift.' },
      { name: 'Mug',                kind: 'Skill', cost: 8,  req: 15, desc: 'Strike and steal in the same motion.' },
      { name: 'Smoke Veil',         kind: 'Skill', element: 'dark', cost: 14, req: 28, desc: 'Raise the party’s Evasion for three turns.' },
      { name: 'Haste Step',         kind: 'Skill', cost: 20, req: 36, desc: 'Act before every enemy for three turns.' },
      { name: 'Vanishing Cut',      kind: 'Skill', element: 'dark', cost: 32, req: 44, desc: 'Disappear, then strike from behind for critical damage.' }
    ],
    black: [
      { name: 'Fire III',           kind: 'Magic', element: 'fire', cost: 24, req: 28, desc: 'Engulf one foe in flame.' },
      { name: 'Blizzard III',       kind: 'Magic', element: 'ice',  cost: 24, req: 28, desc: 'Freeze one foe solid. May slow its next move.' },
      { name: 'Thunder III',        kind: 'Magic', element: 'bolt', cost: 24, req: 28, desc: 'Call a bolt from a clear sky.' },
      { name: 'Drain',              kind: 'Magic', element: 'dark', cost: 30, req: 34, desc: 'Siphon HP from a foe and keep it.' },
      { name: 'Meteor',             kind: 'Magic', element: 'fire', cost: 120, req: 45, desc: 'Drop a star on the whole enemy line.' }
    ]
  };

  /* Base stats are the character before any gear. Resistances: positive resists, negative is weakness. */
  const party = [
    {
      id: 'edric', name: 'Edric Valemont', job: 'paladin', level: 42,
      epithet: 'Shield of the Sunward Order',
      exp: [18420, 22000], hp: [2184, 2184], mp: [196, 214],
      attributes: { str: 78, vit: 74, mag: 31, spr: 52, luck: 40 },
      base: { atk: 40, matk: 20, def: 30, mdef: 24, spd: 38, eva: 12 },
      resist: { fire: 10, ice: 0, bolt: -20, holy: 30, dark: -25 },
      equipped: { weapon: 'aurelian-sword', offhand: 'gilded-kite', relic: 'sage-pendant', head: 'gold-circlet', body: 'keepguard-plate', boots: 'ironbound-sabatons' },
      image: 'assets/edric.webp'
    },
    {
      id: 'isolde', name: 'Isolde Merrow', job: 'white', level: 41,
      epithet: 'Cantor of the Lantern Chapel',
      exp: [9810, 21200], hp: [1118, 1540], mp: [402, 430],
      attributes: { str: 22, vit: 40, mag: 66, spr: 84, luck: 52 },
      base: { atk: 12, matk: 58, def: 16, mdef: 70, spd: 40, eva: 18 },
      resist: { fire: 0, ice: 0, bolt: 0, holy: 50, dark: -30 },
      equipped: { weapon: 'cyprian-staff', offhand: 'lumen-orb', relic: 'sage-pendant', head: 'silver-diadem', body: 'grace-vestments', boots: 'windstep-greaves' },
      image: 'assets/isolde.webp'
    },
    {
      id: 'rook', name: 'Rook Ashdown', job: 'thief', level: 40,
      epithet: 'Quiet hands of the Gull Quarter',
      exp: [4150, 20400], hp: [1688, 1688], mp: [96, 110],
      attributes: { str: 58, vit: 46, mag: 18, spr: 28, luck: 90 },
      base: { atk: 36, matk: 10, def: 22, mdef: 20, spd: 70, eva: 44 },
      resist: { fire: 0, ice: -10, bolt: 10, holy: -10, dark: 25 },
      equipped: { weapon: 'viper-fang', offhand: 'parrying-dagger', relic: null, head: 'nightshade-hood', body: 'shadowstitch', boots: 'travelers-boots' },
      image: 'assets/rook.webp'
    },
    {
      id: 'maren', name: 'Maren Duskhollow', job: 'black', level: 41,
      epithet: 'Last student of the Ember Court',
      exp: [12360, 21200], hp: [1204, 1204], mp: [688, 720],
      attributes: { str: 14, vit: 28, mag: 92, spr: 60, luck: 36 },
      base: { atk: 6, matk: 80, def: 12, mdef: 52, spd: 44, eva: 16 },
      resist: { fire: 30, ice: 30, bolt: 30, holy: -40, dark: 20 },
      equipped: { weapon: 'emberwood-rod', offhand: 'ember-grimoire', relic: 'star-locket', head: 'wide-brim-hat', body: 'duskweave-coat', boots: 'travelers-boots' },
      image: 'assets/maren.webp'
    }
  ];

  return {
    gil: 128450,
    playtime: '42:17',
    slots, combatStats, attributes, elements, rarities, jobs, items, abilities, party
  };
})();

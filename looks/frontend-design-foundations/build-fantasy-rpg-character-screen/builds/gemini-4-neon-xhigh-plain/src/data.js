(function (global) {
  'use strict';

  const ELEMENTS = [
    { id: 'fire', name: 'Fire' },
    { id: 'ice', name: 'Ice' },
    { id: 'lightning', name: 'Lightning' },
    { id: 'earth', name: 'Earth' },
    { id: 'wind', name: 'Wind' },
    { id: 'water', name: 'Water' },
    { id: 'holy', name: 'Holy' },
    { id: 'shadow', name: 'Shadow' }
  ];

  const SLOTS = [
    { id: 'weapon', label: 'Weapon' },
    { id: 'offhand', label: 'Off-Hand' },
    { id: 'head', label: 'Head' },
    { id: 'body', label: 'Body' },
    { id: 'relic', label: 'Relic' }
  ];

  const JOBS = {
    spellblade: {
      id: 'spellblade',
      name: 'Rune Knight',
      command: 'Spellblade',
      rank: 5,
      maxRank: 5,
      color: '#5ed4ff',
      desc: 'Infuses steel with crystalline aether, weaving swordplay and elemental sorcery seamlessly.',
      innate: 'Runic Ward — Absorbs 15% of incoming arcane strikes as MP.',
      mods: { hp: 1.05, mp: 1.05, str: 1.12, vit: 1.05, mag: 1.10, spr: 1.04, dex: 1.08, lck: 1.0 },
      abilities: ['a_runeslash', 'a_astralblade', 'a_fira', 'a_blizzara', 'a_protect']
    },
    paladin: {
      id: 'paladin',
      name: 'Paladin',
      command: 'Holy Guard',
      rank: 4,
      maxRank: 5,
      color: '#ffe082',
      desc: 'Sworn vanguard of the Crystal Sanctum. Commands sacred wards and shields wounded allies.',
      innate: 'Cover — Intercepts lethal physical blows aimed at low-HP allies.',
      mods: { hp: 1.22, mp: 0.96, str: 1.10, vit: 1.26, mag: 0.92, spr: 1.22, dex: 0.92, lck: 1.02 },
      abilities: ['a_holyblade', 'a_cura', 'a_protect', 'a_shell', 'a_esuna']
    },
    darkknight: {
      id: 'darkknight',
      name: 'Dark Knight',
      command: 'Darkness',
      rank: 4,
      maxRank: 5,
      color: '#b57cff',
      desc: 'Channels abyssal vitality into devastating sweeping waves of shadow-forged steel.',
      innate: 'Blood Price — Taking damage fills the Limit Resonance gauge 30% faster.',
      mods: { hp: 1.16, mp: 0.88, str: 1.28, vit: 1.06, mag: 1.02, spr: 0.86, dex: 1.02, lck: 0.95 },
      abilities: ['a_souleater', 'a_darkwave', 'a_drainblade', 'a_bio']
    },
    redmage: {
      id: 'redmage',
      name: 'Red Mage',
      command: 'Dualcast',
      rank: 4,
      maxRank: 5,
      color: '#ff7088',
      desc: 'Dashing duelist mastering both White and Black arts with swift finesse.',
      innate: 'Dualcast — Permits chaining two medium-tier spells in a single turn.',
      mods: { hp: 0.98, mp: 1.12, str: 1.0, vit: 0.96, mag: 1.14, spr: 1.10, dex: 1.14, lck: 1.10 },
      abilities: ['a_fira', 'a_thundara', 'a_cura', 'a_esuna', 'a_haste']
    },
    oracle: {
      id: 'oracle',
      name: 'White Oracle',
      command: 'White Magic',
      rank: 5,
      maxRank: 5,
      color: '#8effd0',
      desc: 'Voice of the Lifestream who mends shattered bones, purifies curses, and calls down Holy light.',
      innate: 'Grace of Dawn — Healing spells restore +20% additional HP.',
      mods: { hp: 0.96, mp: 1.26, str: 0.78, vit: 0.96, mag: 1.16, spr: 1.32, dex: 1.02, lck: 1.08 },
      abilities: ['a_curaga', 'a_cura', 'a_esuna', 'a_regen', 'a_holy', 'a_protect', 'a_shell']
    },
    summoner: {
      id: 'summoner',
      name: 'Evoker',
      command: 'Summon',
      rank: 4,
      maxRank: 5,
      color: '#ff8ea6',
      desc: 'Binds ancient Eidolons to crystal resonance, manifesting mythic calamities across the field.',
      innate: 'Eidolon Bond — Summon MP costs reduced by 20% and resonance boosted.',
      mods: { hp: 0.92, mp: 1.34, str: 0.76, vit: 0.90, mag: 1.26, spr: 1.22, dex: 0.98, lck: 1.06 },
      abilities: ['a_cura', 'a_shell', 'a_carbuncle', 'a_holy']
    },
    timemage: {
      id: 'timemage',
      name: 'Chronomancer',
      command: 'Time Magic',
      rank: 3,
      maxRank: 5,
      color: '#72c2ff',
      desc: 'Manipulates temporal currents to accelerate allies and bend gravity against foes.',
      innate: 'Temporal Flow — Begins every battle with 35% ATB pre-charged.',
      mods: { hp: 0.94, mp: 1.20, str: 0.84, vit: 0.94, mag: 1.20, spr: 1.12, dex: 1.24, lck: 1.04 },
      abilities: ['a_haste', 'a_regen', 'a_comet', 'a_gravity', 'a_slowga']
    },
    dragoon: {
      id: 'dragoon',
      name: 'Sky Dragoon',
      command: 'Jump',
      rank: 5,
      maxRank: 5,
      color: '#6ca6ff',
      desc: 'Soars high above the battlefield to descend like a thunderbolt, piercing dragonscales with ease.',
      innate: 'Highwind Dive — Aerial techniques ignore Back Row penalty and halve enemy DEF.',
      mods: { hp: 1.18, mp: 0.86, str: 1.28, vit: 1.14, mag: 0.82, spr: 0.92, dex: 1.18, lck: 1.02 },
      abilities: ['a_highjump', 'a_dragoncrest', 'a_lancet', 'a_skybreaker']
    },
    samurai: {
      id: 'samurai',
      name: 'Blademaster',
      command: 'Iaido',
      rank: 4,
      maxRank: 5,
      color: '#ffb86c',
      desc: 'Unleashes razor-sharp spirit draws that cleave armor and invoke ancestral blade spirits.',
      innate: 'Keen Edge — Raises Critical Hit rate by +10% and unlocks parry counters.',
      mods: { hp: 1.12, mp: 0.94, str: 1.22, vit: 1.06, mag: 0.98, spr: 0.96, dex: 1.22, lck: 1.14 },
      abilities: ['a_iaido', 'a_zeninage', 'a_skybreaker', 'a_runeslash']
    },
    arcanist: {
      id: 'arcanist',
      name: 'Star Arcanist',
      command: 'Black Magic',
      rank: 5,
      maxRank: 5,
      color: '#c98aff',
      desc: 'Wields primordial astral forces to incinerate, freeze, and shatter entire formations.',
      innate: 'Arcane Surge — Elemental spells gain +18% Magic Power when MP exceeds 50%.',
      mods: { hp: 0.88, mp: 1.32, str: 0.70, vit: 0.86, mag: 1.36, spr: 1.12, dex: 1.06, lck: 1.06 },
      abilities: ['a_firaga', 'a_blizzaga', 'a_thundaga', 'a_flare', 'a_comet', 'a_bio']
    }
  };

  const EQUIPMENT = [
    // --- WEAPONS: CAELUM (Swords / Runeblades) ---
    {
      id: 'w_astral_edge',
      name: 'Astral Runeblade',
      slot: 'weapon',
      rarity: 'legendary',
      users: ['caelum'],
      stats: { atk: 128, matk: 94, str: 14, mag: 12, dex: 6, crit: 8 },
      slots: { count: 4, links: [[0, 1], [2, 3]] },
      trait: 'Arcane Edge: Spellblade skills restore 6 MP on hit.',
      desc: 'A silver-cobalt greatsword etched with celestial sigils from the First Spire.'
    },
    {
      id: 'w_save_the_queen',
      name: 'Sovereign Aegisblade',
      slot: 'weapon',
      rarity: 'epic',
      users: ['caelum'],
      stats: { atk: 116, matk: 72, str: 10, vit: 14, spr: 12, def: 14, crit: 4 },
      slots: { count: 3, links: [[0, 1]] },
      affinities: { holy: 'half' },
      trait: 'Royal Vow: Grants Auto-Protect at battle start.',
      desc: 'Ceremonial knightly blade tempered in Dawnlight steel.'
    },
    {
      id: 'w_apocalypse',
      name: 'Eclipse Greatsword',
      slot: 'weapon',
      rarity: 'legendary',
      users: ['caelum'],
      stats: { atk: 144, matk: 58, str: 22, vit: -4, dex: 4, crit: 12 },
      slots: { count: 3, links: [[0, 1]] },
      affinities: { shadow: 'half' },
      trait: 'Triple AP: Crystal AP growth doubled when wielded.',
      desc: 'An obsidian broadsword humming with dark starlight and perilous power.'
    },
    {
      id: 'w_mythril_saber',
      name: 'Mythril Runesaber',
      slot: 'weapon',
      rarity: 'rare',
      users: ['caelum'],
      stats: { atk: 96, matk: 76, str: 8, mag: 8, dex: 10, crit: 6 },
      slots: { count: 2, links: [[0, 1]] },
      trait: 'Featherweight: Raises Turn Speed slightly.',
      desc: 'Balanced mythril alloy forged for swift spellweaving.'
    },

    // --- WEAPONS: SERAPHINA (Staves) ---
    {
      id: 'w_seraph_staff',
      name: 'Seraphim Caduceus',
      slot: 'weapon',
      rarity: 'legendary',
      users: ['seraphina'],
      stats: { atk: 54, matk: 132, mag: 16, spr: 22, mp: 60, crit: 4 },
      slots: { count: 4, links: [[0, 1], [2, 3]] },
      affinities: { holy: 'half' },
      trait: 'Mending Light: White Magic potency +15%.',
      desc: 'Crowned with an ever-blooming emerald crystal gifted by the High Oracle.'
    },
    {
      id: 'w_nirvana_rod',
      name: 'Nirvana Staff',
      slot: 'weapon',
      rarity: 'epic',
      users: ['seraphina'],
      stats: { atk: 48, matk: 118, mag: 12, spr: 18, hp: 240, mp: 90, crit: 2 },
      slots: { count: 3, links: [[0, 1]] },
      trait: 'MP Conservation: Reduces spell MP cost by 15%.',
      desc: 'Carved from white cedar nourished beside the Lifestream spring.'
    },
    {
      id: 'w_chronos_scepter',
      name: 'Chronos Astrolabe',
      slot: 'weapon',
      rarity: 'rare',
      users: ['seraphina'],
      stats: { atk: 50, matk: 110, mag: 14, spr: 12, dex: 16, lck: 8, crit: 5 },
      slots: { count: 3, links: [[0, 1]] },
      trait: 'Time Slip: Accelerates ATB gauge recharge.',
      desc: 'Spinning gilded rings track the motion of unseen moons.'
    },

    // --- WEAPONS: KAELEN (Lances / Spears) ---
    {
      id: 'w_longinus',
      name: 'Highwind Lance',
      slot: 'weapon',
      rarity: 'legendary',
      users: ['kaelen'],
      stats: { atk: 148, matk: 42, str: 20, dex: 14, vit: 6, crit: 12 },
      slots: { count: 4, links: [[0, 1], [2, 3]] },
      affinities: { wind: 'half' },
      trait: 'Sky Piercer: Jump attacks deal +25% damage.',
      desc: 'A legendary azure dragon-bone spear said to cleave thunderclouds in two.'
    },
    {
      id: 'w_dragon_whisker',
      name: 'Wyrmfang Halberd',
      slot: 'weapon',
      rarity: 'epic',
      users: ['kaelen'],
      stats: { atk: 134, matk: 56, str: 15, vit: 12, hp: 320, crit: 9 },
      slots: { count: 3, links: [[0, 1]] },
      affinities: { fire: 'half' },
      trait: 'Draconic Blood: Restores 5% HP on Critical Hits.',
      desc: 'Tempered in wyrmfire with gilded barbs along the haft.'
    },
    {
      id: 'w_masamune_pike',
      name: 'Gale Naginata',
      slot: 'weapon',
      rarity: 'rare',
      users: ['kaelen'],
      stats: { atk: 122, matk: 50, str: 12, dex: 20, lck: 10, crit: 16 },
      slots: { count: 3, links: [[0, 1]] },
      trait: 'Razor Draw: Exceptionally high Critical Hit rate.',
      desc: 'Curved Eastern poleblade balanced for blinding flurry strikes.'
    },

    // --- WEAPONS: NYXIA (Arcane Rods / Staves) ---
    {
      id: 'w_stardust_rod',
      name: 'Stardust Rod',
      slot: 'weapon',
      rarity: 'legendary',
      users: ['nyxia'],
      stats: { atk: 44, matk: 154, mag: 26, spr: 10, mp: 85, crit: 8 },
      slots: { count: 4, links: [[0, 1], [2, 3]] },
      affinities: { shadow: 'half' },
      trait: 'Astral Amplification: Black Magic breaks normal potency caps.',
      desc: 'An ivory-and-amethyst rod orbiting a miniature captive nebula.'
    },
    {
      id: 'w_scepter_of_flames',
      name: 'Ifrit Flamebrand Rod',
      slot: 'weapon',
      rarity: 'epic',
      users: ['nyxia'],
      stats: { atk: 46, matk: 138, mag: 20, dex: 8, mp: 55, crit: 6 },
      slots: { count: 3, links: [[0, 1]] },
      affinities: { fire: 'absorb', ice: 'weak' },
      trait: 'Pyromancy: Fire spells deal +25% bonus damage.',
      desc: 'Crackles with eternal ember runes sealed in basalt glass.'
    },
    {
      id: 'w_lilith_rod',
      name: 'Eclipsed Moon Rod',
      slot: 'weapon',
      rarity: 'rare',
      users: ['nyxia'],
      stats: { atk: 42, matk: 126, mag: 16, spr: 14, lck: 12, mp: 110, crit: 5 },
      slots: { count: 3, links: [[0, 1]] },
      trait: 'Osmose Veil: Regains 8 MP each turn in battle.',
      desc: 'Crescent silver finial that siphons stray ambient aether.'
    },

    // --- OFF-HANDS (Shields / Grimoires / Bracers) ---
    {
      id: 'o_aegis_shield',
      name: 'Aegis Buckler',
      slot: 'offhand',
      rarity: 'legendary',
      users: ['caelum', 'kaelen'],
      stats: { def: 46, mdef: 42, vit: 10, spr: 10, eva: 12 },
      affinities: { lightning: 'half', earth: 'half' },
      trait: 'Spell Ward: 20% chance to deflect single-target magic.',
      desc: 'Mirror-bright shield forged from consecrated star-silver.'
    },
    {
      id: 'o_crystal_grimoire',
      name: 'Codex of the Dawn',
      slot: 'offhand',
      rarity: 'legendary',
      users: ['seraphina', 'nyxia', 'caelum'],
      stats: { matk: 26, mdef: 34, def: 16, mag: 12, spr: 14, mp: 45 },
      affinities: { holy: 'half' },
      trait: 'Illuminated Pages: Increases Buff duration by 2 turns.',
      desc: 'Bound in gilded azure leather; its script shifts with the starlight.'
    },
    {
      id: 'o_dragon_gauntlet',
      name: 'Wyvern Vambrace',
      slot: 'offhand',
      rarity: 'epic',
      users: ['kaelen', 'caelum'],
      stats: { atk: 18, def: 32, mdef: 18, str: 10, dex: 8, crit: 5 },
      affinities: { fire: 'half' },
      trait: 'Fierce Grip: Boosts two-handed & spear strikes.',
      desc: 'Interlocking cobalt dragon-scale gauntlet built for aerial balance.'
    },
    {
      id: 'o_void_orb',
      name: 'Nebula Astrolabe Orb',
      slot: 'offhand',
      rarity: 'epic',
      users: ['nyxia', 'seraphina'],
      stats: { matk: 38, mdef: 26, def: 12, mag: 18, lck: 8, mp: 60 },
      affinities: { ice: 'half', lightning: 'half' },
      trait: 'Astral Focus: Boosts Elemental Magic critical chance.',
      desc: 'A floating crystal sphere housing miniature shifting constellations.'
    },

    // --- HEADGEAR ---
    {
      id: 'h_crystal_circlet',
      name: 'Starlight Circlet',
      slot: 'head',
      rarity: 'epic',
      users: ['caelum', 'seraphina', 'kaelen', 'nyxia'],
      stats: { def: 24, mdef: 34, mag: 8, spr: 10, mp: 35 },
      affinities: { water: 'half' },
      trait: 'Clear Mind: Protects against Confusion & Silence.',
      desc: 'Delicate platinum brow-band inlaid with polished frost-sapphire.'
    },
    {
      id: 'h_dragoon_helm',
      name: 'Azure Wyrmhelm',
      slot: 'head',
      rarity: 'legendary',
      users: ['kaelen', 'caelum'],
      stats: { def: 44, mdef: 24, str: 8, vit: 12, hp: 280 },
      affinities: { wind: 'half', fire: 'half' },
      trait: 'Dragon Sight: Boosts accuracy and counter rate.',
      desc: 'Winged visor helmet of the elite Sky Lancers.'
    },
    {
      id: 'h_oracle_veil',
      name: 'White Saint Hood',
      slot: 'head',
      rarity: 'legendary',
      users: ['seraphina', 'nyxia'],
      stats: { def: 22, mdef: 46, spr: 18, mag: 10, mp: 50 },
      affinities: { holy: 'absorb', shadow: 'weak' },
      trait: 'Sacred Aura: Nullifies Poison and Blind.',
      desc: 'Woven with crimson dawn-thread worn by the Sanctum Oracles.'
    },
    {
      id: 'h_astral_hat',
      name: 'Archmage Starhat',
      slot: 'head',
      rarity: 'legendary',
      users: ['nyxia', 'seraphina'],
      stats: { def: 20, mdef: 42, mag: 18, dex: 6, mp: 65, crit: 5 },
      affinities: { lightning: 'half', shadow: 'half' },
      trait: 'Arcane Crown: Enhances all elemental spell damage +10%.',
      desc: 'Wide-brimmed indigo spire-hat stitched with golden zodiac runes.'
    },

    // --- BODY ARMOR (with Crystal Slots!) ---
    {
      id: 'b_aether_coat',
      name: 'Valiant Aethercoat',
      slot: 'body',
      rarity: 'legendary',
      users: ['caelum', 'kaelen'],
      stats: { def: 78, mdef: 62, vit: 12, str: 8, mag: 8, hp: 420, eva: 6 },
      slots: { count: 4, links: [[0, 1], [2, 3]] },
      affinities: { ice: 'half', lightning: 'half' },
      trait: 'Aether Weave: Balanced physical and arcane protection.',
      desc: 'Tailored royal-blue mantle reinforced with lightweight mythril lamellar.'
    },
    {
      id: 'b_luminous_vestment',
      name: 'Luminous Robe of Dawn',
      slot: 'body',
      rarity: 'legendary',
      users: ['seraphina', 'nyxia'],
      stats: { def: 52, mdef: 92, spr: 16, mag: 12, hp: 260, mp: 75, eva: 8 },
      slots: { count: 4, links: [[0, 1], [2, 3]] },
      affinities: { fire: 'half', ice: 'half', water: 'half' },
      trait: 'Sanctuary Silk: Restores 4% HP at the end of every turn.',
      desc: 'Iridescent pearl-white vestments shimmering with quiet Lifestream warmth.'
    },
    {
      id: 'b_dragon_mail',
      name: 'Grand Dragonmail',
      slot: 'body',
      rarity: 'legendary',
      users: ['kaelen', 'caelum'],
      stats: { def: 96, mdef: 54, str: 12, vit: 18, hp: 580, eva: 4 },
      slots: { count: 3, links: [[0, 1]] },
      affinities: { fire: 'absorb', ice: 'weak' },
      trait: 'Wyrmscale Plate: Absorbs Fire attacks as healing vitality.',
      desc: 'Forged from shed scales of the Elder Skywyrm; gleams midnight blue.'
    },
    {
      id: 'b_starweaver_robe',
      name: 'Starweaver Cloak',
      slot: 'body',
      rarity: 'epic',
      users: ['nyxia', 'seraphina'],
      stats: { def: 48, mdef: 84, mag: 20, spr: 10, dex: 10, mp: 90, eva: 10 },
      slots: { count: 4, links: [[0, 1]] },
      affinities: { shadow: 'absorb', earth: 'weak' },
      trait: 'Astral Mantle: Absorbs Shadow damage and increases Spell Crit.',
      desc: 'Midnight violet fabric stitched with constellations that shift when moving.'
    },
    {
      id: 'b_genji_armor',
      name: 'Genji Cuirass',
      slot: 'body',
      rarity: 'legendary',
      users: ['caelum', 'kaelen'],
      stats: { def: 88, mdef: 70, str: 14, dex: 14, vit: 10, hp: 460, crit: 6 },
      slots: { count: 3, links: [[0, 1]] },
      affinities: { wind: 'half', lightning: 'half' },
      trait: 'Masterwork Lacquer: Raises Evasion and Counter probability.',
      desc: 'Mythic Eastern crimson-and-gold armor prized by swordmasters.'
    },

    // --- RELICS / ACCESSORIES ---
    {
      id: 'r_ribbon',
      name: 'Crystal Ribbon',
      slot: 'relic',
      rarity: 'legendary',
      users: ['caelum', 'seraphina', 'kaelen', 'nyxia'],
      stats: { def: 12, mdef: 24, spr: 10, lck: 16, eva: 8 },
      affinities: { holy: 'half', shadow: 'half' },
      trait: 'Immunity: Shields bearer from all classic status ailments.',
      desc: 'A treasured silken ribbon blessed by the ancient moogles of Mysidia.'
    },
    {
      id: 'r_hermes_sandals',
      name: 'Hermes Boots',
      slot: 'relic',
      rarity: 'epic',
      users: ['caelum', 'seraphina', 'kaelen', 'nyxia'],
      stats: { def: 10, dex: 22, lck: 8, eva: 12, spd: 14 },
      affinities: { wind: 'half' },
      trait: 'Auto-Haste: Accelerates Turn Speed continuously in battle.',
      desc: 'Winged gilded greaves that lighten every stride across stone or air.'
    },
    {
      id: 'r_genji_glove',
      name: 'Genji Glove',
      slot: 'relic',
      rarity: 'legendary',
      users: ['caelum', 'kaelen'],
      stats: { atk: 24, str: 14, dex: 12, crit: 10 },
      trait: 'Relentless Form: Raises physical damage & Critical rate sharply.',
      desc: 'An ornate lacquered gauntlet coveted by warriors across every realm.'
    },
    {
      id: 'r_celestriad',
      name: 'Celestriad Ring',
      slot: 'relic',
      rarity: 'legendary',
      users: ['seraphina', 'nyxia', 'caelum'],
      stats: { matk: 26, mag: 14, spr: 14, mp: 80 },
      trait: 'Economizer: Reduces MP cost of all spells dramatically.',
      desc: 'A ring carved from a single tear of the Mother Crystal.'
    },
    {
      id: 'r_champion_belt',
      name: 'Champion Belt',
      slot: 'relic',
      rarity: 'rare',
      users: ['caelum', 'kaelen'],
      stats: { atk: 18, def: 16, str: 16, vit: 16, hp: 350 },
      trait: 'Vanguard Might: Bolsters Max HP and physical resilience.',
      desc: 'Awarded to undefeated tournament champions of the Gold Saucer arena.'
    },
    {
      id: 'r_flame_ring',
      name: 'Ruby Ember Ring',
      slot: 'relic',
      rarity: 'rare',
      users: ['caelum', 'seraphina', 'kaelen', 'nyxia'],
      stats: { matk: 14, mag: 10, spr: 6 },
      affinities: { fire: 'absorb', water: 'weak' },
      trait: 'Flame Ward: Converts incoming Fire damage into HP.',
      desc: 'Warm to the touch; a captive ember dances inside its ruby heart.'
    }
  ];

  // Crystal (Materia) Catalog — unique collectable crystals the party shares & sockets
  const CRYSTALS = [
    {
      id: 'c_blizzaga',
      name: 'Blizzaga',
      category: 'magic',
      element: 'ice',
      level: 4,
      maxLevel: 5,
      ap: 14200,
      nextAp: 20000,
      stats: { mag: 6, mp: 20, hp: -40 },
      grants: ['a_blizzara', 'a_blizzaga'],
      desc: 'Unleashes jagged glacial spears upon foes. Links powerfully with Elemental.'
    },
    {
      id: 'c_firaga',
      name: 'Firaga',
      category: 'magic',
      element: 'fire',
      level: 5,
      maxLevel: 5,
      ap: 25000,
      nextAp: 25000,
      stats: { mag: 8, mp: 25, hp: -40 },
      grants: ['a_fira', 'a_firaga'],
      desc: 'Mastered pyromancy crystal summoning cataclysmic crimson infernos.'
    },
    {
      id: 'c_thundaga',
      name: 'Thundaga',
      category: 'magic',
      element: 'lightning',
      level: 4,
      maxLevel: 5,
      ap: 16800,
      nextAp: 22000,
      stats: { mag: 7, dex: 4, mp: 20, hp: -35 },
      grants: ['a_thundara', 'a_thundaga'],
      desc: 'Calls down cascading celestial thunderbolts with pinpoint speed.'
    },
    {
      id: 'c_curaga',
      name: 'Restore',
      category: 'magic',
      element: 'holy',
      level: 5,
      maxLevel: 5,
      ap: 24000,
      nextAp: 24000,
      stats: { spr: 10, mp: 30, hp: -25 },
      grants: ['a_cura', 'a_curaga', 'a_regen'],
      desc: 'Channel the warmth of the Lifestream to mend severe wounds.'
    },
    {
      id: 'c_esuna',
      name: 'Purify',
      category: 'magic',
      element: 'holy',
      level: 3,
      maxLevel: 5,
      ap: 8400,
      nextAp: 14000,
      stats: { spr: 6, mp: 18 },
      grants: ['a_esuna', 'a_protect'],
      desc: 'Dispels poison, petrification, and malevolent curses from allies.'
    },
    {
      id: 'c_time',
      name: 'Chronos',
      category: 'magic',
      element: 'wind',
      level: 4,
      maxLevel: 5,
      ap: 13500,
      nextAp: 18000,
      stats: { dex: 8, mag: 5, mp: 24 },
      grants: ['a_haste', 'a_slowga'],
      desc: 'Warps the river of time to hasten allies or snare enemies.'
    },
    {
      id: 'c_flare',
      name: 'Astral Flare',
      category: 'magic',
      element: 'fire',
      level: 3,
      maxLevel: 5,
      ap: 19200,
      nextAp: 35000,
      stats: { mag: 14, matk: 16, mp: 35, hp: -80 },
      grants: ['a_flare', 'a_comet'],
      desc: 'Ancient forbidden crystal containing non-elemental starfire.'
    },
    {
      id: 'c_elemental_1',
      name: 'Elemental',
      category: 'support',
      supportType: 'elemental',
      level: 4,
      maxLevel: 5,
      ap: 18000,
      nextAp: 24000,
      stats: { spr: 4, mag: 4 },
      grants: [],
      desc: 'Link with an Elemental Crystal: Weapon imbues strikes (+20% ATK); Armor grants Absorb affinity!'
    },
    {
      id: 'c_elemental_2',
      name: 'Elemental',
      category: 'support',
      supportType: 'elemental',
      level: 3,
      maxLevel: 5,
      ap: 11200,
      nextAp: 24000,
      stats: { spr: 3, mag: 3 },
      grants: [],
      desc: 'Link with an Elemental Crystal: Weapon imbues strikes (+20% ATK); Armor grants Absorb affinity!'
    },
    {
      id: 'c_magnify_1',
      name: 'Magnify (All)',
      category: 'support',
      supportType: 'magnify',
      level: 5,
      maxLevel: 5,
      ap: 20000,
      nextAp: 20000,
      stats: { mp: 20, spr: 4 },
      grants: [],
      desc: 'Link with Magic (like Restore or Haste) to expand spells across the entire party or enemy group!'
    },
    {
      id: 'c_mpabsorb',
      name: 'MP Absorb',
      category: 'support',
      supportType: 'mpabsorb',
      level: 3,
      maxLevel: 5,
      ap: 9600,
      nextAp: 18000,
      stats: { mp: 30, mag: 4 },
      grants: [],
      desc: 'Link with Attack Magic or Summons to siphon 10% of damage dealt back as MP.'
    },
    {
      id: 'c_bahamut',
      name: 'Bahamut',
      category: 'summon',
      element: 'holy',
      level: 4,
      maxLevel: 5,
      ap: 28000,
      nextAp: 40000,
      stats: { mag: 14, spr: 10, mp: 45, hp: -60 },
      grants: ['a_bahamut'],
      desc: 'Summons the Dragon King to unleash Megaflare, ignoring magical defenses.'
    },
    {
      id: 'c_shiva',
      name: 'Shiva',
      category: 'summon',
      element: 'ice',
      level: 5,
      maxLevel: 5,
      ap: 22000,
      nextAp: 22000,
      stats: { mag: 10, spr: 8, dex: 6, mp: 35, hp: -30 },
      grants: ['a_shiva'],
      desc: 'Calls forth the Empress of Frost to shatter foes with Diamond Dust.'
    },
    {
      id: 'c_ifrit',
      name: 'Ifrit',
      category: 'summon',
      element: 'fire',
      level: 4,
      maxLevel: 5,
      ap: 15400,
      nextAp: 22000,
      stats: { str: 8, mag: 10, mp: 30, hp: -30 },
      grants: ['a_ifrit'],
      desc: 'Invokes the Djinn of Hellfire to scorch the battlefield.'
    },
    {
      id: 'c_counter',
      name: 'Counter Strike',
      category: 'command',
      level: 4,
      maxLevel: 5,
      ap: 14800,
      nextAp: 20000,
      stats: { str: 6, dex: 6, crit: 4 },
      grants: ['a_counterstance'],
      desc: 'Automatically retaliates with a crisp steel slash when struck physically.'
    },
    {
      id: 'c_steal',
      name: 'Mug & Pilfer',
      category: 'command',
      level: 3,
      maxLevel: 5,
      ap: 7600,
      nextAp: 15000,
      stats: { dex: 10, lck: 10, eva: 4 },
      grants: ['a_mug'],
      desc: 'Strike swiftly while relieving foes of rare relics and gil.'
    },
    {
      id: 'c_hpplus',
      name: 'Vitality Up',
      category: 'independent',
      level: 4,
      maxLevel: 5,
      ap: 17000,
      nextAp: 24000,
      stats: { hpPct: 18, vit: 10 },
      grants: [],
      desc: 'Infuses the bearer with primal endurance (+18% Max HP, +10 VIT).'
    },
    {
      id: 'c_mpplus',
      name: 'Aether Up',
      category: 'independent',
      level: 4,
      maxLevel: 5,
      ap: 16200,
      nextAp: 24000,
      stats: { mpPct: 20, mag: 8 },
      grants: [],
      desc: 'Expands the bearer’s crystalline mana reservoir (+20% Max MP, +8 MAG).'
    },
    {
      id: 'c_luckplus',
      name: 'Fortune Star',
      category: 'independent',
      level: 5,
      maxLevel: 5,
      ap: 20000,
      nextAp: 20000,
      stats: { lck: 18, crit: 8, eva: 5 },
      grants: [],
      desc: 'Bends fate toward critical strikes and miraculous evasions (+18 LCK, +8% CRIT).'
    }
  ];

  const ABILITIES = {
    // White Magic (Field Castable!)
    a_cura: {
      id: 'a_cura', name: 'Cura', school: 'white', mp: 18, power: 920,
      element: 'holy', target: 'ally', fieldCast: 'heal',
      desc: 'Restores moderate HP to one ally with shimmering emerald aether.'
    },
    a_curaga: {
      id: 'a_curaga', name: 'Curaga', school: 'white', mp: 36, power: 2150,
      element: 'holy', target: 'ally', fieldCast: 'heal',
      desc: 'Bathes an ally in radiant Lifestream light, mending grievous wounds.'
    },
    a_esuna: {
      id: 'a_esuna', name: 'Esuna', school: 'white', mp: 16, power: 0,
      element: 'holy', target: 'ally', fieldCast: 'cleanse',
      desc: 'Purges Poison and other harmful afflictions from a party member.'
    },
    a_regen: {
      id: 'a_regen', name: 'Regen', school: 'white', mp: 20, power: 420,
      element: 'holy', target: 'ally', fieldCast: 'buff', buff: 'regen',
      desc: 'Grants steady restorative aura (Regen) and immediately recovers minor HP.'
    },
    a_protect: {
      id: 'a_protect', name: 'Protect', school: 'white', mp: 14, power: 0,
      element: 'holy', target: 'ally', fieldCast: 'buff', buff: 'protect',
      desc: 'Erects an azure crystal barrier reducing physical damage taken.'
    },
    a_shell: {
      id: 'a_shell', name: 'Shell', school: 'white', mp: 14, power: 0,
      element: 'holy', target: 'ally', fieldCast: 'buff', buff: 'shell',
      desc: 'Weaves a violet ward dampening hostile magical spells.'
    },
    a_haste: {
      id: 'a_haste', name: 'Haste', school: 'white', mp: 22, power: 0,
      element: 'wind', target: 'ally', fieldCast: 'buff', buff: 'haste',
      desc: 'Accelerates temporal flow around an ally, granting Haste.'
    },
    a_holy: {
      id: 'a_holy', name: 'Holy', school: 'white', mp: 54, power: 340,
      element: 'holy', target: 'foe',
      desc: 'Calls down twin pillars of pure sanctum luminescence upon a single foe.'
    },

    // Black Magic
    a_fira: {
      id: 'a_fira', name: 'Fira', school: 'black', mp: 16, power: 165,
      element: 'fire', target: 'foe',
      desc: 'Engulfs a foe in a whirling vortex of crimson fire.'
    },
    a_firaga: {
      id: 'a_firaga', name: 'Firaga', school: 'black', mp: 38, power: 295,
      element: 'fire', target: 'allFoes',
      desc: 'Detonates a roaring supernova of flame across all enemies.'
    },
    a_blizzara: {
      id: 'a_blizzara', name: 'Blizzara', school: 'black', mp: 16, power: 165,
      element: 'ice', target: 'foe',
      desc: 'Forms razor-edged icicles that impale a target.'
    },
    a_blizzaga: {
      id: 'a_blizzaga', name: 'Blizzaga', school: 'black', mp: 38, power: 295,
      element: 'ice', target: 'allFoes',
      desc: 'Encases the entire enemy formation in crystalline permafrost before shattering it.'
    },
    a_thundara: {
      id: 'a_thundara', name: 'Thundara', school: 'black', mp: 16, power: 165,
      element: 'lightning', target: 'foe',
      desc: 'Strikes a target with forked arcs of sapphire voltage.'
    },
    a_thundaga: {
      id: 'a_thundaga', name: 'Thundaga', school: 'black', mp: 38, power: 295,
      element: 'lightning', target: 'allFoes',
      desc: 'Summons a raging tempest of sky-splitting thunderbolts.'
    },
    a_bio: {
      id: 'a_bio', name: 'Bio', school: 'black', mp: 20, power: 180,
      element: 'shadow', target: 'foe',
      desc: 'Corrodes foes with toxic miasma that inflicts Poison.'
    },
    a_flare: {
      id: 'a_flare', name: 'Flare', school: 'black', mp: 62, power: 410,
      element: 'fire', target: 'foe',
      desc: 'Ignites a miniature stellar core, dealing catastrophic arcane damage.'
    },
    a_comet: {
      id: 'a_comet', name: 'Comet', school: 'black', mp: 42, power: 260,
      element: 'earth', target: 'allFoes',
      desc: 'Rains astral meteorites from the upper firmament.'
    },
    a_gravity: {
      id: 'a_gravity', name: 'Graviga', school: 'black', mp: 32, power: 220,
      element: 'shadow', target: 'allFoes',
      desc: 'Crushes enemies beneath immense spatial pressure, halving remaining HP.'
    },
    a_slowga: {
      id: 'a_slowga', name: 'Slowga', school: 'black', mp: 24, power: 0,
      element: 'earth', target: 'allFoes',
      desc: 'Binds enemy time currents, halving their ATB speed.'
    },

    // Techniques / Swordplay / Job Skills
    a_runeslash: {
      id: 'a_runeslash', name: 'Runic Cleave', school: 'tech', mp: 14, power: 195,
      element: 'ice', target: 'foe',
      desc: 'Arcane sword arc dealing hybrid physical and magical damage.'
    },
    a_astralblade: {
      id: 'a_astralblade', name: 'Astral Ruin', school: 'tech', mp: 28, power: 285,
      element: 'holy', target: 'allFoes',
      desc: 'Caelum’s signature spellblade wave sweeping through an entire rank.'
    },
    a_holyblade: {
      id: 'a_holyblade', name: 'Hallowed Sword', school: 'tech', mp: 26, power: 265,
      element: 'holy', target: 'foe',
      desc: 'Calls down sanctum light along the blade, dealing heavy Holy damage.'
    },
    a_souleater: {
      id: 'a_souleater', name: 'Souleater', school: 'tech', mp: 0, power: 310,
      element: 'shadow', target: 'foe',
      desc: 'Sacrifices 10% HP to deliver a devastating shadow cleave.'
    },
    a_darkwave: {
      id: 'a_darkwave', name: 'Abyssal Wave', school: 'tech', mp: 24, power: 240,
      element: 'shadow', target: 'allFoes',
      desc: 'Unleashes a crescent tide of midnight energy across all foes.'
    },
    a_drainblade: {
      id: 'a_drainblade', name: 'Sanguine Edge', school: 'tech', mp: 18, power: 175,
      element: 'shadow', target: 'foe',
      desc: 'Absorbs enemy vitality to mend the wielder’s own wounds.'
    },
    a_highjump: {
      id: 'a_highjump', name: 'Highwind Jump', school: 'tech', mp: 16, power: 270,
      element: 'wind', target: 'foe',
      desc: 'Leaps beyond reach before plummeting lance-first with piercing force.'
    },
    a_dragoncrest: {
      id: 'a_dragoncrest', name: 'Dragon Crest', school: 'tech', mp: 30, power: 340,
      element: 'fire', target: 'foe',
      desc: 'Channels draconic spirit into an armor-ignoring lance thrust.'
    },
    a_lancet: {
      id: 'a_lancet', name: 'Lancet', school: 'tech', mp: 8, power: 150,
      element: 'wind', target: 'foe',
      desc: 'Drains both HP and MP from an enemy with a precision strike.'
    },
    a_skybreaker: {
      id: 'a_skybreaker', name: 'Skybreaker', school: 'tech', mp: 24, power: 255,
      element: 'lightning', target: 'allFoes',
      desc: 'Sweeps a shockwave of gale and lightning across the battlefield.'
    },
    a_iaido: {
      id: 'a_iaido', name: 'Tsubame-Gaeshi', school: 'tech', mp: 22, power: 290,
      element: 'wind', target: 'foe',
      desc: 'Twin blinding draw-slashes with guaranteed heightened critical strike chance.'
    },
    a_zeninage: {
      id: 'a_zeninage', name: 'Gil Toss', school: 'tech', mp: 0, power: 250,
      element: 'earth', target: 'allFoes',
      desc: 'Hurls shimmering coins with lethal momentum across every opponent.'
    },
    a_counterstance: {
      id: 'a_counterstance', name: 'Parry Stance', school: 'tech', mp: 10, power: 180,
      element: 'wind', target: 'self',
      desc: 'Readies blade to deflect and immediately counter incoming blows.'
    },
    a_mug: {
      id: 'a_mug', name: 'Mug', school: 'tech', mp: 8, power: 140,
      element: 'wind', target: 'foe',
      desc: 'Delivers a nimble strike while snatching items from the target.'
    },

    // Summons
    a_bahamut: {
      id: 'a_bahamut', name: 'Bahamut · Megaflare', school: 'summon', mp: 84, power: 540,
      element: 'holy', target: 'allFoes',
      desc: 'The Dragon King descends from the stratosphere to vaporize foes with pure plasma.'
    },
    a_shiva: {
      id: 'a_shiva', name: 'Shiva · Diamond Dust', school: 'summon', mp: 58, power: 390,
      element: 'ice', target: 'allFoes',
      desc: 'Freezes time and breath alike before snapping fingers to shatter the ice.'
    },
    a_ifrit: {
      id: 'a_ifrit', name: 'Ifrit · Hellfire', school: 'summon', mp: 58, power: 395,
      element: 'fire', target: 'allFoes',
      desc: 'Splits the earth open as the Crimson Djinn hurls a blazing meteor.'
    },
    a_carbuncle: {
      id: 'a_carbuncle', name: 'Carbuncle · Ruby Light', school: 'summon', mp: 46, power: 0,
      element: 'holy', target: 'allAllies', fieldCast: 'partyBuff', buff: 'shell',
      desc: 'Summons the emerald-crowned spirit to cloak all allies in protective Shell.'
    },

    // Limit Breaks (Unique per Hero)
    lim_caelum: {
      id: 'lim_caelum', name: 'Astral Omnislash', school: 'limit', mp: 0, power: 680,
      element: 'holy', target: 'allFoes',
      desc: 'LIMIT BREAK — Fifteen luminous spellblade strikes culminating in a star-splitting finisher.'
    },
    lim_seraphina: {
      id: 'lim_seraphina', name: 'Celestial Benediction', school: 'limit', mp: 0, power: 9999,
      element: 'holy', target: 'allAllies', fieldCast: 'limitHeal',
      desc: 'LIMIT BREAK — Restores full HP, cleanses every ailment, and bestows Regen upon the entire party!'
    },
    lim_kaelen: {
      id: 'lim_kaelen', name: 'Dragonfire Dive', school: 'limit', mp: 0, power: 720,
      element: 'fire', target: 'allFoes',
      desc: 'LIMIT BREAK — Soars into the crimson firmament and crashes down as a blazing wyrm-comet.'
    },
    lim_nyxia: {
      id: 'lim_nyxia', name: 'Supernova', school: 'limit', mp: 0, power: 760,
      element: 'shadow', target: 'allFoes',
      desc: 'LIMIT BREAK — Collapses a distant star into the battlefield, annihilating all opposition.'
    }
  };

  // Classic FFIX / Tactics Passive Support Traits (AP Capacity System)
  const PASSIVE_TRAITS = [
    {
      id: 'p_hp15', name: 'Vitality +15%', cost: 4,
      stats: { hpPct: 15 },
      desc: 'Permanently amplifies Maximum HP by 15%.'
    },
    {
      id: 'p_mp15', name: 'Aether +15%', cost: 3,
      stats: { mpPct: 15 },
      desc: 'Expands Maximum MP pool by 15%.'
    },
    {
      id: 'p_doublehand', name: 'Two-Handed Grip', cost: 5,
      stats: { atk: 24, str: 8 },
      desc: 'Channels full stance leverage into weapon strikes (+24 ATK, +8 STR).'
    },
    {
      id: 'p_magboost', name: 'Arcane Resonance', cost: 5,
      stats: { matk: 26, mag: 10 },
      desc: 'Heightens elemental weave efficiency (+26 MATK, +10 MAG).'
    },
    {
      id: 'p_autohaste', name: 'First Strike', cost: 4,
      stats: { spd: 12, dex: 8 },
      desc: 'Sharpens battlefield reflexes and ATB velocity (+12 SPD, +8 DEX).'
    },
    {
      id: 'p_ironwall', name: 'Bastion Stance', cost: 4,
      stats: { def: 22, mdef: 18, vit: 6 },
      desc: 'Fortifies posture against both steel and sorcery (+22 DEF, +18 MDEF).'
    },
    {
      id: 'p_keeneye', name: 'Precision Sight', cost: 3,
      stats: { crit: 9, eva: 6, lck: 6 },
      desc: 'Identifies structural weak points (+9% CRIT, +6% EVA, +6 LCK).'
    },
    {
      id: 'p_elemguard', name: 'Prismatic Ward', cost: 5,
      stats: { mdef: 16, spr: 10 },
      affinities: { fire: 'half', ice: 'half', lightning: 'half' },
      desc: 'Halves incoming Fire, Ice, and Lightning damage (+16 MDEF, +10 SPR).'
    },
    {
      id: 'p_lifestream', name: 'Lifestream Attunement', cost: 3,
      stats: { spr: 12, mp: 35 },
      desc: 'Deepens spiritual resonance (+12 SPR, +35 MP).'
    }
  ];

  // Initial Party State (cloned on boot so Reset is also clean if needed)
  const INITIAL_PARTY = [
    {
      id: 'caelum',
      name: 'Caelum Vance',
      title: 'Scion of the Fractured Star',
      level: 54,
      exp: 842610,
      expIntoLevel: 38610,
      expForLevel: 53000,
      row: 'front',
      jobId: 'spellblade',
      availableJobs: ['spellblade', 'paladin', 'darkknight', 'redmage'],
      limitId: 'lim_caelum',
      limitPct: 100, // Ready to shimmer!
      baseStats: { hp: 3720, mp: 285, str: 74, vit: 68, mag: 64, spr: 60, dex: 66, lck: 52 },
      hp: 4380,
      mp: 342,
      statuses: ['protect', 'aura'],
      equipment: {
        weapon: 'w_astral_edge',
        offhand: 'o_aegis_shield',
        head: 'h_crystal_circlet',
        body: 'b_aether_coat',
        relic: 'r_hermes_sandals'
      },
      sockets: {
        weapon: ['c_elemental_1', 'c_blizzaga', 'c_counter', null],
        body: ['c_hpplus', 'c_time', null, null]
      },
      apMax: 12,
      passives: ['p_doublehand', 'p_autohaste', 'p_keeneye'],
      bio: 'Former captain of the Valorian Azure Guard who survived the Shattering of the Seventh Crystal. Sworn to mend the sundered firmament alongside his companions, wielding a runeblade attuned to starlight.'
    },
    {
      id: 'seraphina',
      name: 'Seraphina Vale',
      title: 'Cantor of the Dawn Lifestream',
      level: 52,
      exp: 764920,
      expIntoLevel: 24920,
      expForLevel: 49000,
      row: 'back',
      jobId: 'oracle',
      availableJobs: ['oracle', 'summoner', 'timemage', 'redmage'],
      limitId: 'lim_seraphina',
      limitPct: 100,
      baseStats: { hp: 2960, mp: 270, str: 36, vit: 52, mag: 78, spr: 88, dex: 58, lck: 64 },
      hp: 3040,
      mp: 790,
      statuses: ['regen', 'shell'],
      equipment: {
        weapon: 'w_seraph_staff',
        offhand: 'o_crystal_grimoire',
        head: 'h_oracle_veil',
        body: 'b_luminous_vestment',
        relic: 'r_celestriad'
      },
      sockets: {
        weapon: ['c_magnify_1', 'c_curaga', 'c_esuna', null],
        body: ['c_shiva', 'c_mpplus', null, null]
      },
      apMax: 12,
      passives: ['p_magboost', 'p_lifestream', 'p_mp15'],
      bio: 'Raised within the ivory cloisters of Mysidia’s High Sanctum, Seraphina hears whispers carried along the planet’s crystalline veins. Her hymns restore hope even in the deepest abyss.'
    },
    {
      id: 'kaelen',
      name: 'Kaelen Thorne',
      title: 'Seventh Wing of Highwind',
      level: 55,
      exp: 891400,
      expIntoLevel: 41400,
      expForLevel: 55000,
      row: 'front',
      jobId: 'dragoon',
      availableJobs: ['dragoon', 'samurai', 'darkknight', 'paladin'],
      limitId: 'lim_kaelen',
      limitPct: 78,
      baseStats: { hp: 4240, mp: 195, str: 86, vit: 76, mag: 42, spr: 50, dex: 74, lck: 56 },
      hp: 3290, // Intentionally wounded (~60%) + Poisoned so healing/Esuna feels immediately rewarding!
      mp: 174,
      statuses: ['poison', 'haste'],
      equipment: {
        weapon: 'w_longinus',
        offhand: 'o_dragon_gauntlet',
        head: 'h_dragoon_helm',
        body: 'b_dragon_mail',
        relic: 'r_genji_glove'
      },
      sockets: {
        weapon: ['c_ifrit', 'c_steal', null, null],
        body: ['c_luckplus', null, null]
      },
      apMax: 12,
      passives: ['p_doublehand', 'p_hp15', 'p_keeneye'],
      bio: 'Last sworn Sky Lancer of the fallen Aerie of Ishgardia. Bearing both the scars of the Wyrmwar and the crest of the Azure Tempest, he leaps without hesitation into any storm.'
    },
    {
      id: 'nyxia',
      name: 'Nyxia Solis',
      title: 'Keeper of the Eclipsed Choir',
      level: 53,
      exp: 801240,
      expIntoLevel: 31240,
      expForLevel: 51000,
      row: 'back',
      jobId: 'arcanist',
      availableJobs: ['arcanist', 'timemage', 'summoner', 'redmage'],
      limitId: 'lim_nyxia',
      limitPct: 64,
      baseStats: { hp: 2920, mp: 340, str: 30, vit: 46, mag: 94, spr: 72, dex: 64, lck: 62 },
      hp: 2350,
      mp: 785,
      statuses: ['haste'],
      equipment: {
        weapon: 'w_stardust_rod',
        offhand: 'o_void_orb',
        head: 'h_astral_hat',
        body: 'b_starweaver_robe',
        relic: 'r_ribbon'
      },
      sockets: {
        weapon: ['c_mpabsorb', 'c_firaga', 'c_thundaga', null],
        body: ['c_elemental_2', 'c_bahamut', 'c_flare', null]
      },
      apMax: 12,
      passives: ['p_magboost', 'p_elemguard'],
      bio: 'An enigmatic Black Mage prodigy awakened beneath an eclipsed moon. Behind glowing amber eyes lies dry wit, boundless curiosity, and enough condensed starfire to turn dreadnoughts to ash.'
    }
  ];

  const INITIAL_ITEMS = {
    hiPotion: { id: 'hiPotion', name: 'Hi-Potion', qty: 12, desc: 'Restores 1,800 HP to selected hero.' },
    ether: { id: 'ether', name: 'Turbo Ether', qty: 8, desc: 'Restores 160 MP to selected hero.' },
    remedy: { id: 'remedy', name: 'Remedy', qty: 6, desc: 'Cleanses Poison and negative afflictions.' }
  };

  global.AetherUI = global.AetherUI || {};
  global.AetherUI.Data = {
    ELEMENTS,
    SLOTS,
    JOBS,
    EQUIPMENT,
    CRYSTALS,
    ABILITIES,
    PASSIVE_TRAITS,
    INITIAL_PARTY,
    INITIAL_ITEMS
  };
})(window);

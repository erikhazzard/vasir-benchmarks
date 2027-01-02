// Final Fantasy Inspired RPG Character Screen — Complete World & Mechanics Database
(function () {
  const ELEMENTS = [
    { id: 'fire', name: 'Fire' },
    { id: 'ice', name: 'Ice' },
    { id: 'lightning', name: 'Bolt' },
    { id: 'water', name: 'Water' },
    { id: 'wind', name: 'Wind' },
    { id: 'earth', name: 'Earth' },
    { id: 'holy', name: 'Holy' },
    { id: 'dark', name: 'Dark' }
  ];

  const EQUIP_SLOTS = [
    { id: 'rhand', label: 'R. Hand', short: 'WPN', desc: 'Primary weapon determining physical & arcane strike power and Materia sockets.' },
    { id: 'lhand', label: 'L. Hand', short: 'OFF', desc: 'Off-hand shield, buckler, parrying dagger, or arcane aether focus.' },
    { id: 'head', label: 'Head', short: 'HLM', desc: 'Helms, circlets, and plumed hats enhancing defense and mental focus.' },
    { id: 'body', label: 'Body', short: 'ARM', desc: 'Plate mail, summoner vestments, and coats housing defensive Materia links.' },
    { id: 'acc1', label: 'Relic I', short: 'ACC', desc: 'Primary Astral Relic granting specialized stat blessings or status wards.' },
    { id: 'acc2', label: 'Relic II', short: 'ACC', desc: 'Secondary Astral Relic resonating with the bearer’s crystal core.' }
  ];

  // Equipment Armory (Equipped + Available Inventory Gear)
  const EQUIPMENT_DB = {
    // Weapons (rhand)
    wpn_gungnir: {
      id: 'wpn_gungnir', name: 'Gungnir Astral Lance', slot: 'rhand', icon: 'spear', accent: '#38bdf8',
      jobs: ['caelum'], rarity: 'mythic', element: 'lightning',
      stats: { atk: 146, matk: 34, spd: 9, crit: 10 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: null }],
      passive: 'Jump Damage +25%',
      desc: 'Spear forged from a fallen thunder-star. Amplifies Highwind aerial strikes.'
    },
    wpn_wyvern_horn: {
      id: 'wpn_wyvern_horn', name: 'Wyvern Whisker', slot: 'rhand', icon: 'spear', accent: '#6ee7b7',
      jobs: ['caelum'], rarity: 'rare', element: 'wind',
      stats: { atk: 132, matk: 42, spd: 14, eva: 8, crit: 12 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: 3 }, { linkedWith: 2 }],
      passive: 'Wind Thrust & +4 Linked Slots',
      desc: 'Supple gale-forged partisan prized by Highwind Knights for swiftness and four linked crystal slots.'
    },
    wpn_kain_halberd: {
      id: 'wpn_kain_halberd', name: 'Highwind Calamity', slot: 'rhand', icon: 'spear', accent: '#c084fc',
      jobs: ['caelum'], rarity: 'legendary', element: null,
      stats: { atk: 164, vit: 8, spd: 5, crit: 15 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }],
      passive: 'Critical Piercing',
      desc: 'Heavy obsidian dragon-halberd trading crystal capacity for overwhelming raw impact.'
    },

    wpn_nirvana: {
      id: 'wpn_nirvana', name: 'Nirvana Lotus Rod', slot: 'rhand', icon: 'staff', accent: '#fde047',
      jobs: ['seraphina'], rarity: 'mythic', element: 'holy',
      stats: { atk: 54, matk: 148, spr: 22, mp: 90 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: 3 }, { linkedWith: 2 }],
      passive: 'One MP Cost Aura (+15% Heal)',
      desc: 'Sacred summoner staff crowned with an unfading crystal lotus. Harmonizes Eidolon bonds.'
    },
    wpn_seraph_crozier: {
      id: 'wpn_seraph_crozier', name: 'Astral Yew Crozier', slot: 'rhand', icon: 'staff', accent: '#6ee7b7',
      jobs: ['seraphina'], rarity: 'rare', element: null,
      stats: { atk: 46, matk: 132, spr: 30, spd: 6, mp: 120 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: null }],
      passive: 'Prayer Potency +20%',
      desc: 'Carved from a bough of the Lifetree; swells the bearer’s reservoir of spirit and MP.'
    },

    wpn_lionheart: {
      id: 'wpn_lionheart', name: 'Hyperion Gunblade', slot: 'rhand', icon: 'gunblade', accent: '#fb923c',
      jobs: ['vane'], rarity: 'mythic', element: null,
      stats: { atk: 152, dex: 14, spd: 6, crit: 22 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: null }],
      passive: 'Trigger Finisher: Guaranteed Crit',
      desc: 'Custom revolver-broadblade whose chamber detonates aether shells upon impact.'
    },
    wpn_flame_saber: {
      id: 'wpn_flame_saber', name: 'Ifrit’s Revolver', slot: 'rhand', icon: 'gunblade', accent: '#fb7185',
      jobs: ['vane'], rarity: 'legendary', element: 'fire',
      stats: { atk: 162, matk: 45, str: 8, crit: 14 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }],
      passive: 'Searing Shellfire',
      desc: 'Volcanic alloy gunblade vented along the fuller to bathe slashes in liquid flame.'
    },

    wpn_murgleis: {
      id: 'wpn_murgleis', name: 'Murgleis Scarlet Foil', slot: 'rhand', icon: 'rapier', accent: '#e879f9',
      jobs: ['nyx'], rarity: 'mythic', element: null,
      stats: { atk: 108, matk: 142, spd: 12, dex: 11, eva: 7 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: null }],
      passive: 'Dualcast Resonance',
      desc: 'Crystalline duelist foil etched with chronomancy runes for seamless blade-and-spell weaving.'
    },
    wpn_vesper_foil: {
      id: 'wpn_vesper_foil', name: 'Zwill Chrono-Estoc', slot: 'rhand', icon: 'rapier', accent: '#38bdf8',
      jobs: ['nyx'], rarity: 'legendary', element: 'ice',
      stats: { atk: 124, matk: 128, spd: 17, crit: 16 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: 3 }, { linkedWith: 2 }],
      passive: 'ATB Haste +10%',
      desc: 'Needle-thin estoc forged in frozen time; accelerates spell cadence and parrying reflexes.'
    },

    // Left Hand / Off-Hand (lhand)
    off_aegis_targe: {
      id: 'off_aegis_targe', name: 'Aegis Dragon Targe', slot: 'lhand', icon: 'shield', accent: '#38bdf8',
      jobs: ['caelum', 'vane'], rarity: 'legendary',
      stats: { def: 46, mdef: 38, eva: 12, vit: 5 },
      resistElem: { lightning: 'halve' },
      desc: 'Azure-rimmed buckler capable of deflecting both wyvern claws and arcane bolts.'
    },
    off_genji_guard: {
      id: 'off_genji_guard', name: 'Genji Forearm Vambrace', slot: 'lhand', icon: 'shield', accent: '#fb923c',
      jobs: ['caelum', 'vane'], rarity: 'rare',
      stats: { atk: 14, def: 38, mdef: 24, crit: 6 },
      desc: 'Articulated eastern parrying gauntlet favored by offensive front-liners.'
    },
    off_astral_codex: {
      id: 'off_astral_codex', name: 'Eorzean Grimoire', slot: 'lhand', icon: 'focus', accent: '#fde047',
      jobs: ['seraphina', 'nyx'], rarity: 'legendary',
      stats: { matk: 28, mdef: 42, spr: 10, mp: 65 },
      resistElem: { holy: 'halve' },
      desc: 'Illuminated vellum codex suspended in an aether ring; stabilizes high-tier incantations.'
    },
    off_chrono_orb: {
      id: 'off_chrono_orb', name: 'Astrolabe Compass', slot: 'lhand', icon: 'focus', accent: '#e879f9',
      jobs: ['seraphina', 'nyx'], rarity: 'mythic',
      stats: { matk: 36, mdef: 32, spd: 8, eva: 10 },
      resistElem: { dark: 'halve' },
      desc: 'Spinning brass-and-amethyst sphere that predicts enemy trajectories a split-second ahead.'
    },

    // Headgear (head)
    hlm_dragoon_crest: {
      id: 'hlm_dragoon_crest', name: 'Drachen Horned Visor', slot: 'head', icon: 'helm', accent: '#38bdf8',
      jobs: ['caelum', 'vane'], rarity: 'legendary',
      stats: { def: 42, mdef: 28, str: 7, spd: 4 },
      desc: 'Winged visor sculpted after the Elder Wyrm Midgardsormr.'
    },
    hlm_summoner_horn: {
      id: 'hlm_summoner_horn', name: 'Callers Evoker Tiara', slot: 'head', icon: 'circlet', accent: '#fde047',
      jobs: ['seraphina', 'nyx'], rarity: 'mythic',
      stats: { def: 24, mdef: 52, mag: 10, spr: 9, mp: 55 },
      desc: 'Crystalline horn diadem worn by high summoners to commune with Astral Eidolons.'
    },
    hlm_duelist_chapeau: {
      id: 'hlm_duelist_chapeau', name: 'Duelist Plumed Tricorne', slot: 'head', icon: 'hat', accent: '#e11d48',
      jobs: ['nyx', 'vane', 'seraphina'], rarity: 'legendary',
      stats: { def: 31, mdef: 40, mag: 8, spd: 7, eva: 6 },
      desc: 'Dashing crimson cavalier hat adorned with a chocobo-white cockatrice plume.'
    },
    hlm_crystal_helm: {
      id: 'hlm_crystal_helm', name: 'Crystal Grand Sallet', slot: 'head', icon: 'helm', accent: '#a5f3fc',
      jobs: ['caelum', 'vane'], rarity: 'mythic',
      stats: { def: 54, mdef: 36, vit: 8, hp: 180 },
      resistElem: { ice: 'halve' },
      desc: 'Translucent crystal sallet forged in Mysidia; impervious to frost and heavy blows.'
    },

    // Body Armor (body)
    arm_drachen_mail: {
      id: 'arm_drachen_mail', name: 'Drachen Scale Cuirass', slot: 'body', icon: 'armor', accent: '#38bdf8',
      jobs: ['caelum'], rarity: 'mythic',
      stats: { def: 88, mdef: 54, str: 9, vit: 8, hp: 260 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: null }],
      resistElem: { wind: 'absorb', lightning: 'halve' },
      desc: 'Iridescent azure dragonscale plate that drinks in tempest winds to knit wounds.'
    },
    arm_white_vestment: {
      id: 'arm_white_vestment', name: 'Lordly White Robe', slot: 'body', icon: 'robe', accent: '#fef08a',
      jobs: ['seraphina', 'nyx'], rarity: 'mythic',
      stats: { def: 52, mdef: 96, mag: 11, spr: 14, mp: 110 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: null }],
      resistElem: { holy: 'absorb', fire: 'halve', ice: 'halve' },
      desc: 'Crimson-trimmed sacred vestment woven from moon-silk; wards against elemental fury.'
    },
    arm_mercenary_coat: {
      id: 'arm_mercenary_coat', name: 'SeeD Sovereign Coat', slot: 'body', icon: 'coat', accent: '#fb923c',
      jobs: ['vane', 'caelum', 'nyx'], rarity: 'legendary',
      stats: { def: 78, mdef: 66, str: 7, dex: 9, hp: 220 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: null }],
      resistElem: { fire: 'halve' },
      desc: 'Armored ballistic longcoat lined with silver behemoth fur for veteran field operatives.'
    },
    arm_crimson_tabard: {
      id: 'arm_crimson_tabard', name: 'Dalmatica Velvet Surcoat', slot: 'body', icon: 'robe', accent: '#e879f9',
      jobs: ['nyx', 'seraphina'], rarity: 'legendary',
      stats: { def: 62, mdef: 84, mag: 12, spd: 8, eva: 8 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }, { linkedWith: 3 }, { linkedWith: 2 }],
      resistElem: { lightning: 'halve', dark: 'halve' },
      desc: 'Regal crimson Red Mage surcoat stitched with four linked gold-thread crystal conduits.'
    },
    arm_maximilian: {
      id: 'arm_maximilian', name: 'Maximilian Fluted Plate', slot: 'body', icon: 'armor', accent: '#cbd5e1',
      jobs: ['caelum', 'vane'], rarity: 'mythic',
      stats: { def: 104, mdef: 62, vit: 12, hp: 380 },
      sockets: [{ linkedWith: 1 }, { linkedWith: 0 }],
      resistElem: { earth: 'halve' },
      desc: 'Masterwork Ivalician heavy armor granting unmatched physical bulwark.'
    },

    // Accessories (acc1, acc2)
    acc_kain_bangle: {
      id: 'acc_kain_bangle', name: 'Dragoon’s Soul Crest', slot: 'acc', icon: 'amulet', accent: '#38bdf8',
      jobs: ['caelum', 'vane', 'seraphina', 'nyx'], rarity: 'mythic',
      stats: { atk: 18, spd: 6, eva: 8 },
      desc: 'Ancient crest of Baron’s aerial knights. Elevates physical power and evasion.'
    },
    acc_hermes_sandals: {
      id: 'acc_hermes_sandals', name: 'Hermes Winged Boots', slot: 'acc', icon: 'boots', accent: '#6ee7b7',
      jobs: ['caelum', 'vane', 'seraphina', 'nyx'], rarity: 'legendary',
      stats: { spd: 14, eva: 10 },
      grantsBuff: 'Haste',
      desc: 'Enchanted greaves feathered with sylph plumes; bestows perpetual Haste.'
    },
    acc_ribbon: {
      id: 'acc_ribbon', name: 'Astral Silk Ribbon', slot: 'acc', icon: 'ring', accent: '#f472b6',
      jobs: ['caelum', 'vane', 'seraphina', 'nyx'], rarity: 'mythic',
      stats: { def: 10, mdef: 18, spr: 8, lck: 10 },
      statusWard: 'All Ailments Immune',
      desc: 'Beloved hair-ribbon blessed by the Crystals; nullifies Poison, Silence, Blind, Petrify & Slow.'
    },
    acc_mana_earring: {
      id: 'acc_mana_earring', name: 'Feymark Aether Ring', slot: 'acc', icon: 'ring', accent: '#c084fc',
      jobs: ['caelum', 'vane', 'seraphina', 'nyx'], rarity: 'legendary',
      stats: { matk: 24, mag: 8, mp: 85 },
      desc: 'Star-sapphire signet worn by archmages to amplify spell destructive potency.'
    },
    acc_champion_belt: {
      id: 'acc_champion_belt', name: 'Champion’s Bracer', slot: 'acc', icon: 'amulet', accent: '#fb923c',
      jobs: ['caelum', 'vane', 'seraphina', 'nyx'], rarity: 'rare',
      stats: { str: 11, vit: 9, hp: 240, crit: 6 },
      desc: 'Heavy gladiator belt won at the Golden Saucer arena; surges raw brawn and grit.'
    },
    acc_protect_ring: {
      id: 'acc_protect_ring', name: 'Angel’s Solitaire', slot: 'acc', icon: 'ring', accent: '#fde047',
      jobs: ['caelum', 'vane', 'seraphina', 'nyx'], rarity: 'rare',
      stats: { def: 16, mdef: 22, spr: 6, hp: 150 },
      grantsBuff: 'Regen',
      desc: 'Warm golden band that gently knits flesh and fortifies magical barriers.'
    },
    acc_sniper_eye: {
      id: 'acc_sniper_eye', name: 'Marksman’s Monocle', slot: 'acc', icon: 'ring', accent: '#60a5fa',
      jobs: ['caelum', 'vane', 'seraphina', 'nyx'], rarity: 'rare',
      stats: { dex: 12, crit: 12, atk: 10 },
      desc: 'Machinist lens calibrated for weak-point precision and critical strikes.'
    }
  };

  // Materia / Crystallia Orbs
  const MATERIA_DB = {
    mat_elemental_1: {
      id: 'mat_elemental_1', name: 'Elemental', type: 'support', color: '#38bdf8',
      rank: 3, maxRank: 3, ap: 18000, maxAp: 18000,
      stats: { mag: 3, spr: 3 },
      synergyText: 'Imbues Weapon with linked Magic element, or Absorbs/Halves it on Armor.',
      desc: '[Support] Links with Elemental Magic Materia to infuse strikes or ward armor.'
    },
    mat_magnify: {
      id: 'mat_magnify', name: 'Magnify (All)', type: 'support', color: '#38bdf8',
      rank: 2, maxRank: 3, ap: 9400, maxAp: 15000,
      stats: { mag: 5, mp: 30 },
      synergyText: 'Expands linked Magic Materia to strike or heal all targets simultaneously.',
      desc: '[Support] Broadens linked spell weave across the entire battlefield.'
    },
    mat_mp_absorb: {
      id: 'mat_mp_absorb', name: 'Syphon Link', type: 'support', color: '#38bdf8',
      rank: 2, maxRank: 3, ap: 6200, maxAp: 12000,
      stats: { mag: 4, mp: 25 },
      synergyText: 'Drains 2% of linked spell damage dealt back as caster MP.',
      desc: '[Support] Converts resonant magical impact into fresh aether.'
    },
    mat_thundaga: {
      id: 'mat_thundaga', name: 'Lightning', type: 'magic', color: '#22c55e', element: 'lightning',
      rank: 3, maxRank: 3, ap: 15000, maxAp: 15000,
      stats: { mag: 6, mp: 35, vit: -2 },
      grantsSpells: ['Thunder', 'Thundara', 'Thundaga'],
      desc: '[Magic] Grants Thunder, Thundara, and Thundaga. Pairs with Support Materia.'
    },
    mat_firaga: {
      id: 'mat_firaga', name: 'Fire', type: 'magic', color: '#22c55e', element: 'fire',
      rank: 3, maxRank: 3, ap: 15000, maxAp: 15000,
      stats: { mag: 6, mp: 30, vit: -2 },
      grantsSpells: ['Fire', 'Fira', 'Firaga'],
      desc: '[Magic] Grants Fire, Fira, and Firaga. Pairs with Elemental or Magnify.'
    },
    mat_blizzaga: {
      id: 'mat_blizzaga', name: 'Ice', type: 'magic', color: '#22c55e', element: 'ice',
      rank: 2, maxRank: 3, ap: 8900, maxAp: 15000,
      stats: { mag: 5, mp: 30, vit: -1 },
      grantsSpells: ['Blizzard', 'Blizzara'],
      desc: '[Magic] Crystallizes arctic aether to cast Blizzard and Blizzara.'
    },
    mat_curaga: {
      id: 'mat_curaga', name: 'Restore', type: 'magic', color: '#22c55e', element: 'holy',
      rank: 3, maxRank: 3, ap: 16000, maxAp: 16000,
      stats: { spr: 8, mp: 45, str: -2 },
      grantsSpells: ['Cure', 'Cura', 'Curaga', 'Regen'],
      desc: '[Magic] Bestows restorative White Magic: Cure, Cura, Curaga & Regen.'
    },
    mat_aeroja: {
      id: 'mat_aeroja', name: 'Aero', type: 'magic', color: '#22c55e', element: 'wind',
      rank: 2, maxRank: 3, ap: 11200, maxAp: 15000,
      stats: { mag: 4, spd: 4, mp: 25 },
      grantsSpells: ['Aero', 'Aerora'],
      desc: '[Magic] Summons slicing Razor-Gales; lightly boosts bearer agility.'
    },
    mat_time: {
      id: 'mat_time', name: 'Chrono', type: 'magic', color: '#22c55e', element: 'dark',
      rank: 3, maxRank: 3, ap: 18000, maxAp: 18000,
      stats: { mag: 5, spd: 6, mp: 40 },
      grantsSpells: ['Haste', 'Slowga', 'Stop'],
      desc: '[Magic] Bends the flow of ATB time with Haste, Slowga, and Stop.'
    },
    mat_hp_plus: {
      id: 'mat_hp_plus', name: 'Vitality Core', type: 'independent', color: '#c084fc',
      rank: 3, maxRank: 3, ap: 14000, maxAp: 14000,
      stats: { hp: 520, vit: 6 },
      desc: '[Independent] Surges physical life-force (+520 Max HP, +6 VIT).'
    },
    mat_mp_plus: {
      id: 'mat_mp_plus', name: 'Aether Font', type: 'independent', color: '#c084fc',
      rank: 2, maxRank: 3, ap: 8400, maxAp: 14000,
      stats: { mp: 95, spr: 5 },
      desc: '[Independent] Deepens the soul’s mana wellspring (+95 Max MP, +5 SPR).'
    },
    mat_speed_plus: {
      id: 'mat_speed_plus', name: 'Quickstep', type: 'independent', color: '#c084fc',
      rank: 2, maxRank: 3, ap: 7600, maxAp: 12000,
      stats: { spd: 9, eva: 5 },
      desc: '[Independent] Sharpens neuromuscular reflexes (+9 SPD, +5% EVA).'
    },
    mat_double_cut: {
      id: 'mat_double_cut', name: 'Slash-All / 2x-Cut', type: 'command', color: '#facc15',
      rank: 2, maxRank: 2, ap: 20000, maxAp: 20000,
      stats: { atk: 12, dex: 5 },
      desc: '[Command] Unlocks Rapid Double-Cut command and hones weapon dexterity.'
    },
    mat_lancet: {
      id: 'mat_lancet', name: 'Lancet Arts', type: 'command', color: '#facc15',
      rank: 3, maxRank: 3, ap: 12000, maxAp: 12000,
      stats: { atk: 8, matk: 8 },
      desc: '[Command] Drains enemy HP and MP through dragon-fang resonance.'
    },
    mat_bahamut: {
      id: 'mat_bahamut', name: 'Bahamut', type: 'summon', color: '#ef4444', element: 'holy',
      rank: 3, maxRank: 3, ap: 25000, maxAp: 25000,
      stats: { mag: 10, mp: 60, hp: 150 },
      desc: '[Summon] Calls forth the Dreadwyrm King to unleash Megaflare (Non-Elemental).'
    },
    mat_shiva: {
      id: 'mat_shiva', name: 'Shiva', type: 'summon', color: '#ef4444', element: 'ice',
      rank: 2, maxRank: 3, ap: 13200, maxAp: 20000,
      stats: { mag: 7, spr: 6, mp: 40 },
      desc: '[Summon] Calls forth the Empress of Frost to cast Diamond Dust.'
    }
  };

  // Party Roster (4 Classic FF Archetypes)
  const PARTY = [
    {
      id: 'caelum',
      name: 'Caelum Veyr',
      title: 'Azure Dragoon',
      jobCode: 'DRG',
      level: 47,
      exp: 418920,
      nextExp: 445000,
      row: 'front', // 'front' | 'back'
      hp: 3420,
      baseMaxHp: 3640,
      mp: 248,
      baseMaxMp: 285,
      limitGauge: 88,
      limitName: 'Dragonfire Dive',
      limitDesc: 'Leaps into the stratosphere wrapped in astral lightning, crashing down for 8x piercing Wind/Bolt damage.',
      baseStats: { str: 66, vit: 54, mag: 34, spr: 38, spd: 58, dex: 52, lck: 41 },
      innateElem: { wind: 'halve', earth: 'halve' },
      buffs: ['Regen', 'Float'],
      cp: 3,
      unlockedNodes: ['n0', 'n1', 'n2'],
      equipped: {
        rhand: 'wpn_gungnir',
        lhand: 'off_aegis_targe',
        head: 'hlm_dragoon_crest',
        body: 'arm_drachen_mail',
        acc1: 'acc_kain_bangle',
        acc2: 'acc_sniper_eye'
      },
      equippedMateria: {
        rhand: ['mat_elemental_1', 'mat_thundaga', 'mat_lancet'],
        body: ['mat_hp_plus', null, null]
      },
      lore: 'Former Captain of the Spire Lancers of Altissia. Swore an ancient blood-pact with the storm wyrm Tiamat after the Crystal Shattering, trading terrestrial calm for unmatched dominion over the skies.',
      abilities: [
        { id: 'ab_jump', name: 'Highwind Jump', cat: 'art', mp: 18, elem: 'wind', target: 'Single', ap: 240, maxAp: 240, desc: 'Vaults high above the battlefield, evading all strikes before plunging for 2.4x spear damage.' },
        { id: 'ab_lancet', name: 'Dragon Lancet', cat: 'art', mp: 0, elem: null, target: 'Single', ap: 180, maxAp: 180, desc: 'Siphons vital aether from a foe to restore caster HP and MP.' },
        { id: 'ab_tempest', name: 'Gungnir Tempest', cat: 'art', mp: 34, elem: 'lightning', target: 'All Foes', ap: 145, maxAp: 220, desc: 'Hurls an electrified vortex lance that arcs across all enemies.' },
        { id: 'ab_thundaga', name: 'Thundaga', cat: 'magic', mp: 32, elem: 'lightning', target: 'Single', ap: 300, maxAp: 300, desc: 'Calls down a pillar of judgment lightning for heavy Bolt magic damage.' },
        { id: 'ab_skyward', name: 'Skyborn Ward', cat: 'passive', mp: 0, elem: 'wind', target: 'Self', ap: 200, maxAp: 200, desc: 'Reduces aerial cooldowns and negates ground-based tremor traps.' }
      ],
      constellation: [
        { id: 'n0', x: 90, y: 170, label: 'Lancet Core', cost: 0, bonus: { str: 2 }, desc: 'Awakens the Azure Dragoon crystal.' },
        { id: 'n1', x: 180, y: 115, label: 'Strength +5', cost: 1, bonus: { str: 5 }, links: ['n0'], desc: 'Tempers spear-arm sinew (+5 STR).' },
        { id: 'n2', x: 180, y: 225, label: 'Max HP +180', cost: 1, bonus: { hp: 180 }, links: ['n0'], desc: 'Fortifies dragonblood vitality (+180 Max HP).' },
        { id: 'n3', x: 285, y: 80, label: 'Speed +6', cost: 1, bonus: { spd: 6 }, links: ['n1'], desc: 'Wind-borne footwork (+6 SPD).' },
        { id: 'n4', x: 295, y: 170, label: 'Strength +7', cost: 1, bonus: { str: 7, atk: 8 }, links: ['n1', 'n2'], desc: 'Highwind thrust mastery (+7 STR, +8 ATK).' },
        { id: 'n5', x: 285, y: 265, label: 'Vitality +6', cost: 1, bonus: { vit: 6, def: 6 }, links: ['n2'], desc: 'Hardens scale resilience (+6 VIT, +6 DEF).' },
        { id: 'n6', x: 410, y: 110, label: 'Crit Rate +6%', cost: 1, bonus: { crit: 6, dex: 5 }, links: ['n3', 'n4'], desc: 'Pinpoints wyrmscale seams (+6% CRIT, +5 DEX).' },
        { id: 'n7', x: 410, y: 230, label: 'Max MP +55', cost: 1, bonus: { mp: 55, spr: 4 }, links: ['n4', 'n5'], desc: 'Expands storm-aether lung capacity (+55 MP, +4 SPR).' },
        { id: 'n8', x: 525, y: 170, label: 'Skydragon Heart', cost: 2, bonus: { hp: 320, str: 9, spd: 5 }, links: ['n6', 'n7'], keystone: true, desc: '[Keystone] Ultimate Highwind vessel (+320 HP, +9 STR, +5 SPD).' }
      ]
    },

    {
      id: 'seraphina',
      name: 'Seraphina Vale',
      title: 'White Summoner',
      jobCode: 'SMN',
      level: 46,
      exp: 396400,
      nextExp: 425000,
      row: 'back',
      hp: 2590,
      baseMaxHp: 2680,
      mp: 584,
      baseMaxMp: 620,
      limitGauge: 100,
      limitName: 'Astral Grand Summon',
      limitDesc: 'Opens the Celestial Gate to invoke an Eidolon at full Astral Overdrive with zero MP cost and party-wide Reraise.',
      baseStats: { str: 24, vit: 36, mag: 72, spr: 74, spd: 49, dex: 42, lck: 54 },
      innateElem: { holy: 'absorb', dark: 'weak' },
      buffs: ['Shell', 'Aetherflow'],
      cp: 3,
      unlockedNodes: ['n0', 'n1', 'n2'],
      equipped: {
        rhand: 'wpn_nirvana',
        lhand: 'off_astral_codex',
        head: 'hlm_summoner_horn',
        body: 'arm_white_vestment',
        acc1: 'acc_ribbon',
        acc2: 'acc_mana_earring'
      },
      equippedMateria: {
        rhand: ['mat_magnify', 'mat_curaga', 'mat_bahamut', 'mat_shiva'],
        body: ['mat_mp_plus', null, null]
      },
      lore: 'Last High Cantor of the Sunken Cathedral of Lindblum. Bears heterochromic eyes marking one who walks between the waking realm and the Astral Rift where ancient Eidolons slumber.',
      abilities: [
        { id: 'ab_cura', name: 'Cura', cat: 'magic', mp: 24, elem: 'holy', target: 'Party / Single', ap: 250, maxAp: 250, fieldHeal: { hp: 1250, all: false }, desc: 'Weaves warm crystal light to restore ~1,250 HP to an ally (Usable in menu!).' },
        { id: 'ab_curaga', name: 'Curaga (Magnified)', cat: 'magic', mp: 48, elem: 'holy', target: 'All Allies', ap: 300, maxAp: 300, fieldHeal: { hp: 2400, all: true }, desc: 'Bathes the entire party in radiant grace, restoring ~2,400 HP to all allies (Usable in menu!).' },
        { id: 'ab_holy', name: 'Sanctus / Holy', cat: 'magic', mp: 56, elem: 'holy', target: 'Single', ap: 195, maxAp: 260, desc: 'Unleashes pure refractive sacred light upon a single foe.' },
        { id: 'ab_bahamut', name: 'Eidolon: Bahamut', cat: 'eidolon', mp: 88, elem: 'holy', target: 'All Foes', ap: 400, maxAp: 400, desc: 'Summons the King of Dragons to scorch the heavens with Megaflare.' },
        { id: 'ab_shiva', name: 'Eidolon: Shiva', cat: 'eidolon', mp: 54, elem: 'ice', target: 'All Foes', ap: 210, maxAp: 300, desc: 'Summons the Frost Queen to encase foes in Diamond Dust.' },
        { id: 'ab_esuna', name: 'Esuna Grace', cat: 'passive', mp: 0, elem: 'holy', target: 'Party', ap: 180, maxAp: 180, desc: 'Magnifies healing output by +15% when Spirit exceeds 80.' }
      ],
      constellation: [
        { id: 'n0', x: 90, y: 170, label: 'Caller’s Bond', cost: 0, bonus: { mag: 3 }, desc: 'Establishes the Summoner’s Eidolon covenant.' },
        { id: 'n1', x: 185, y: 105, label: 'Magic +6', cost: 1, bonus: { mag: 6 }, links: ['n0'], desc: 'Sharpens astral invocation (+6 MAG).' },
        { id: 'n2', x: 185, y: 235, label: 'Spirit +7', cost: 1, bonus: { spr: 7 }, links: ['n0'], desc: 'Deepens white-magic devotion (+7 SPR).' },
        { id: 'n3', x: 295, y: 75, label: 'Max MP +80', cost: 1, bonus: { mp: 80 }, links: ['n1'], desc: 'Expands celestial mana font (+80 Max MP).' },
        { id: 'n4', x: 300, y: 170, label: 'MATK +14', cost: 1, bonus: { matk: 14, mag: 4 }, links: ['n1', 'n2'], desc: 'Harmonizes Eidolon resonance (+14 MATK, +4 MAG).' },
        { id: 'n5', x: 295, y: 265, label: 'Max HP +200', cost: 1, bonus: { hp: 200, vit: 4 }, links: ['n2'], desc: 'Blesses mortal vessel (+200 HP, +4 VIT).' },
        { id: 'n6', x: 415, y: 115, label: 'Speed +6', cost: 1, bonus: { spd: 6, eva: 4 }, links: ['n3', 'n4'], desc: 'Swift-chanting cadence (+6 SPD, +4% EVA).' },
        { id: 'n7', x: 415, y: 225, label: 'MDEF +14', cost: 1, bonus: { mdef: 14, spr: 5 }, links: ['n4', 'n5'], desc: 'Luminous Aegis veil (+14 MDEF, +5 SPR).' },
        { id: 'n8', x: 530, y: 170, label: 'Voice of Madain', cost: 2, bonus: { mag: 10, spr: 10, mp: 110 }, links: ['n6', 'n7'], keystone: true, desc: '[Keystone] Transcendent Eidolon Cantor (+10 MAG, +10 SPR, +110 MP).' }
      ]
    },

    {
      id: 'vane',
      name: 'Vane Lockhart',
      title: 'Gunblade Specialist',
      jobCode: 'GNB',
      level: 45,
      exp: 372150,
      nextExp: 405000,
      row: 'front',
      hp: 3890,
      baseMaxHp: 4120,
      mp: 196,
      baseMaxMp: 230,
      limitGauge: 64,
      limitName: 'Renzokuken: Lionheart',
      limitDesc: 'Executes a seven-hit explosive gunblade combo culminating in an airborne plasma pillar.',
      baseStats: { str: 64, vit: 62, mag: 31, spr: 40, spd: 51, dex: 63, lck: 48 },
      innateElem: { fire: 'halve' },
      buffs: ['Haste'],
      cp: 3,
      unlockedNodes: ['n0', 'n1', 'n2'],
      equipped: {
        rhand: 'wpn_lionheart',
        lhand: 'off_genji_guard',
        head: 'hlm_crystal_helm',
        body: 'arm_mercenary_coat',
        acc1: 'acc_champion_belt',
        acc2: 'acc_hermes_sandals'
      },
      equippedMateria: {
        rhand: ['mat_double_cut', 'mat_firaga', null],
        body: [null, null, null]
      },
      lore: 'Taciturn vanguard operative trained in Balamb’s Northern Citadel. Wields a temperamental vibro-revolver blade that few soldiers can fire without shattering their own wrist.',
      abilities: [
        { id: 'ab_rough_divide', name: 'Rough Divide', cat: 'art', mp: 16, elem: null, target: 'Single', ap: 220, maxAp: 220, desc: 'Lunges across the arena and detonates a chambered shell for guaranteed critical impact.' },
        { id: 'ab_fated_circle', name: 'Fated Circle', cat: 'art', mp: 28, elem: 'fire', target: 'All Foes', ap: 165, maxAp: 240, desc: 'Spins the Hyperion blade while firing a 360-degree shockwave of explosive aether.' },
        { id: 'ab_double_cut', name: '2x-Cut Trigger', cat: 'art', mp: 0, elem: null, target: 'Single', ap: 200, maxAp: 200, desc: 'Delivers two rapid gunblade slashes in a single ATB turn.' },
        { id: 'ab_firaga', name: 'Firaga Shell', cat: 'magic', mp: 30, elem: 'fire', target: 'Single', ap: 300, maxAp: 300, desc: 'Projects an incandescent sphere of volatile flame.' },
        { id: 'ab_grit', name: 'Mercenary Grit', cat: 'passive', mp: 0, elem: null, target: 'Self', ap: 150, maxAp: 150, desc: 'Survives a fatal blow at 1 HP once per encounter.' }
      ],
      constellation: [
        { id: 'n0', x: 90, y: 170, label: 'Trigger Discipline', cost: 0, bonus: { dex: 3 }, desc: 'Masters synchronized shell-ignition timing.' },
        { id: 'n1', x: 185, y: 110, label: 'Strength +6', cost: 1, bonus: { str: 6 }, links: ['n0'], desc: 'Heavy broadblade leverage (+6 STR).' },
        { id: 'n2', x: 185, y: 230, label: 'Max HP +240', cost: 1, bonus: { hp: 240 }, links: ['n0'], desc: 'Front-line conditioning (+240 Max HP).' },
        { id: 'n3', x: 295, y: 80, label: 'Crit Rate +7%', cost: 1, bonus: { crit: 7, dex: 5 }, links: ['n1'], desc: 'Hair-trigger precision (+7% CRIT, +5 DEX).' },
        { id: 'n4', x: 295, y: 170, label: 'ATK +14', cost: 1, bonus: { atk: 14, str: 4 }, links: ['n1', 'n2'], desc: 'High-caliber powder charges (+14 ATK, +4 STR).' },
        { id: 'n5', x: 295, y: 260, label: 'Defense +12', cost: 1, bonus: { def: 12, vit: 6 }, links: ['n2'], desc: 'Reinforced coat plating (+12 DEF, +6 VIT).' },
        { id: 'n6', x: 415, y: 115, label: 'Speed +6', cost: 1, bonus: { spd: 6 }, links: ['n3', 'n4'], desc: 'Relentless assault tempo (+6 SPD).' },
        { id: 'n7', x: 415, y: 225, label: 'Luck +9', cost: 1, bonus: { lck: 9, crit: 4 }, links: ['n4', 'n5'], desc: 'Gambler’s cartridge roulette (+9 LCK, +4% CRIT).' },
        { id: 'n8', x: 530, y: 170, label: 'Griever’s Pride', cost: 2, bonus: { hp: 380, atk: 18, crit: 8 }, links: ['n6', 'n7'], keystone: true, desc: '[Keystone] Apex Gunblade Sovereign (+380 HP, +18 ATK, +8% CRIT).' }
      ]
    },

    {
      id: 'nyx',
      name: 'Nyx Corvus',
      title: 'Red Chrono-Mage',
      jobCode: 'RDM',
      level: 46,
      exp: 401800,
      nextExp: 425000,
      row: 'back',
      hp: 2810,
      baseMaxHp: 3020,
      mp: 412,
      baseMaxMp: 470,
      limitGauge: 74,
      limitName: 'Grand Cross: Ultima',
      limitDesc: 'Freezes battlefield time with twin eclipse moons and dualcasts Verflare & Ultima.',
      baseStats: { str: 46, vit: 41, mag: 67, spr: 52, spd: 65, dex: 58, lck: 50 },
      innateElem: { dark: 'halve', lightning: 'halve' },
      buffs: ['Reflect'],
      cp: 3,
      unlockedNodes: ['n0', 'n1', 'n2'],
      equipped: {
        rhand: 'wpn_murgleis',
        lhand: 'off_chrono_orb',
        head: 'hlm_duelist_chapeau',
        body: 'arm_crimson_tabard',
        acc1: 'acc_protect_ring',
        acc2: 'acc_kain_bangle'
      },
      equippedMateria: {
        rhand: ['mat_mp_absorb', 'mat_blizzaga', 'mat_time'],
        body: ['mat_speed_plus', 'mat_aeroja', null, null]
      },
      lore: 'Aristocratic duelist-scholar exiled from Vector’s Royal Observatory for unsealing forbidden Chrono-Theorems. Blends rapier ripostes with instantaneous Black and White spellcraft.',
      abilities: [
        { id: 'ab_dualcast', name: 'Chainspell Riposte', cat: 'art', mp: 26, elem: null, target: 'Single', ap: 260, maxAp: 260, desc: 'Lunges in for an enchanted foil thrust, leaps back, and fires an instant follow-up spell.' },
        { id: 'ab_verflare', name: 'Verflare', cat: 'magic', mp: 46, elem: 'fire', target: 'Single', ap: 190, maxAp: 280, desc: 'Compresses crimson and umbral mana into a miniature thermonuclear star.' },
        { id: 'ab_hastega', name: 'Hastega', cat: 'magic', mp: 38, elem: null, target: 'All Allies', ap: 300, maxAp: 300, desc: 'Accelerates the temporal flow of all party members, doubling ATB fill rate.' },
        { id: 'ab_cura_rdm', name: 'Vercure', cat: 'magic', mp: 20, elem: 'holy', target: 'Single', ap: 200, maxAp: 200, fieldHeal: { hp: 980, all: false }, desc: 'Crisp Red-Magic restorative weave healing ~980 HP to an ally (Usable in menu!).' },
        { id: 'ab_slipstream', name: 'Temporal Slipstream', cat: 'passive', mp: 0, elem: 'dark', target: 'Self', ap: 200, maxAp: 200, desc: 'Grants +10% Evasion and reduces spell cast times by 20%.' }
      ],
      constellation: [
        { id: 'n0', x: 90, y: 170, label: 'Crimson Balance', cost: 0, bonus: { mag: 2, str: 2 }, desc: 'Balances Black & White mana gauges.' },
        { id: 'n1', x: 185, y: 110, label: 'Magic +6', cost: 1, bonus: { mag: 6 }, links: ['n0'], desc: 'Refines arcane amplification (+6 MAG).' },
        { id: 'n2', x: 185, y: 230, label: 'Speed +7', cost: 1, bonus: { spd: 7 }, links: ['n0'], desc: 'Chrono-step acceleration (+7 SPD).' },
        { id: 'n3', x: 295, y: 80, label: 'ATK & MATK +10', cost: 1, bonus: { atk: 10, matk: 10 }, links: ['n1'], desc: 'Spellblade foil infusion (+10 ATK, +10 MATK).' },
        { id: 'n4', x: 295, y: 170, label: 'Max MP +70', cost: 1, bonus: { mp: 70, spr: 4 }, links: ['n1', 'n2'], desc: 'Dualcast mana reservoir (+70 MP, +4 SPR).' },
        { id: 'n5', x: 295, y: 260, label: 'Evasion +8%', cost: 1, bonus: { eva: 8, dex: 5 }, links: ['n2'], desc: 'Foresight parry stance (+8% EVA, +5 DEX).' },
        { id: 'n6', x: 415, y: 115, label: 'Magic +8', cost: 1, bonus: { mag: 8, matk: 8 }, links: ['n3', 'n4'], desc: 'Umbral star convergence (+8 MAG, +8 MATK).' },
        { id: 'n7', x: 415, y: 225, label: 'Max HP +220', cost: 1, bonus: { hp: 220, def: 6 }, links: ['n4', 'n5'], desc: 'Velvet temporal ward (+220 HP, +6 DEF).' },
        { id: 'n8', x: 530, y: 170, label: 'Dualcast Master', cost: 2, bonus: { mag: 9, spd: 8, mp: 85 }, links: ['n6', 'n7'], keystone: true, desc: '[Keystone] Sovereign of Scarlet Time (+9 MAG, +8 SPD, +85 MP).' }
      ]
    }
  ];

  // Unassigned Armory Stock (extra gear ready to equip & compare!)
  const ARMORY_STOCK = [
    { id: 'wpn_wyvern_horn', qty: 1 },
    { id: 'wpn_kain_halberd', qty: 1 },
    { id: 'wpn_seraph_crozier', qty: 1 },
    { id: 'wpn_flame_saber', qty: 1 },
    { id: 'wpn_vesper_foil', qty: 1 },
    { id: 'arm_maximilian', qty: 1 },
    { id: 'hlm_duelist_chapeau', qty: 1 },
    { id: 'acc_hermes_sandals', qty: 1 },
    { id: 'acc_champion_belt', qty: 1 },
    { id: 'acc_mana_earring', qty: 1 },
    { id: 'acc_protect_ring', qty: 1 }
  ];

  // Unsocketed Materia Pool in Crystal Vault
  const MATERIA_VAULT = [
    'mat_blizzaga',
    'mat_aeroja',
    'mat_speed_plus'
  ];

  // Wait: notice Nyx has mat_blizzaga, mat_aeroja, mat_speed_plus equipped above—let's create distinct spare Materia IDs so every orb instance is unique!
  MATERIA_DB.mat_ice_spare = {
    id: 'mat_ice_spare', name: 'Ice', type: 'magic', color: '#22c55e', element: 'ice',
    rank: 3, maxRank: 3, ap: 15000, maxAp: 15000,
    stats: { mag: 6, mp: 35, vit: -1 },
    grantsSpells: ['Blizzard', 'Blizzara', 'Blizzaga'],
    desc: '[Magic] Mastered frost crystal granting Blizzaga. Pair with Elemental for Ice-strike!'
  };
  MATERIA_DB.mat_elemental_2 = {
    id: 'mat_elemental_2', name: 'Elemental', type: 'support', color: '#38bdf8',
    rank: 2, maxRank: 3, ap: 10500, maxAp: 18000,
    stats: { mag: 2, spr: 3 },
    synergyText: 'Imbues Weapon with linked Magic element, or Halves it on Armor.',
    desc: '[Support] Links with Magic Materia to imbue elemental power or ward armor.'
  };
  MATERIA_DB.mat_counter = {
    id: 'mat_counter', name: 'Counterstance', type: 'independent', color: '#c084fc',
    rank: 2, maxRank: 3, ap: 9800, maxAp: 15000,
    stats: { atk: 10, vit: 5, crit: 5 },
    desc: '[Independent] Grants 45% chance to counter physical attacks (+10 ATK, +5 VIT, +5% CRIT).'
  };
  MATERIA_DB.mat_phoenix = {
    id: 'mat_phoenix', name: 'Phoenix', type: 'summon', color: '#ef4444', element: 'fire',
    rank: 2, maxRank: 3, ap: 16400, maxAp: 24000,
    stats: { spr: 9, mag: 6, mp: 55 },
    desc: '[Summon] Invokes the Immortal Firebird for Flames of Rebirth (Fire DMG + Party Arise).'
  };
  MATERIA_DB.mat_steal = {
    id: 'mat_steal', name: 'Mug / Steal', type: 'command', color: '#facc15',
    rank: 3, maxRank: 3, ap: 14000, maxAp: 14000,
    stats: { spd: 7, lck: 8, dex: 6 },
    desc: '[Command] Pilfers rare relics while dealing a swift strike (+7 SPD, +8 LCK).'
  };

  const INITIAL_MATERIA_POOL = [
    'mat_elemental_2',
    'mat_ice_spare',
    'mat_counter',
    'mat_phoenix',
    'mat_steal'
  ];

  // Field Consumables & Key Items
  const ITEMS_INVENTORY = [
    { id: 'itm_hipotion', name: 'Hi-Potion', cat: 'consumable', icon: 'potion', accent: '#34d399', qty: 14, effect: { hp: 1000 }, desc: 'Refined alchemical draught restoring 1,000 HP to a party member.' },
    { id: 'itm_xpotion', name: 'X-Potion', cat: 'consumable', icon: 'potion', accent: '#6ee7b7', qty: 4, effect: { hpFull: true }, desc: 'Crystal-distilled panacea that fully restores a single ally’s HP.' },
    { id: 'itm_ether', name: 'Aether Draught (Ether)', cat: 'consumable', icon: 'ether', accent: '#60a5fa', qty: 8, effect: { mp: 180 }, desc: 'Condensed Lifestream dew restoring 180 MP to a party member.' },
    { id: 'itm_turbo_ether', name: 'Turbo Ether', cat: 'consumable', icon: 'ether', accent: '#c084fc', qty: 3, effect: { mp: 450 }, desc: 'High-purity astral distillate restoring 450 MP.' },
    { id: 'itm_elixir', name: 'Megalixir Vial', cat: 'consumable', icon: 'elixir', accent: '#fde047', qty: 2, effect: { hpFull: true, mpFull: true, all: true }, desc: 'Legendary sovereign tonic fully restoring HP and MP to the entire party!' },
    { id: 'itm_hero_drink', name: 'Hero’s Essence', cat: 'consumable', icon: 'phoenix', accent: '#fb923c', qty: 3, effect: { limit: 36, hp: 400 }, desc: 'Ancient valor tonic surging Limit Gauge by +36% and restoring 400 HP.' },
    { id: 'key_airship', name: 'Airship Prima Vista Key', cat: 'key', icon: 'key', accent: '#fbbf24', qty: 1, desc: '[Key Item] Skystone ignition cipher for the Mist-cruiser docked at Lindblum.' },
    { id: 'key_zodiac', name: 'Aquarius Zodiac Auracite', cat: 'key', icon: 'focus', accent: '#38bdf8', qty: 1, desc: '[Key Item] One of twelve resonant stones humming with slumbering Lucavi power.' },
    { id: 'key_sylph_flute', name: 'Whisperweed Ocarina', cat: 'key', icon: 'amulet', accent: '#6ee7b7', qty: 1, desc: '[Key Item] Summons friendly Wind Chocobos across world-map plains.' }
  ];

  const BUFF_DESCRIPTIONS = {
    Regen: 'Gradually restores HP over time as crystal light knits wounds.',
    Float: 'Levitates slightly above ground, nullifying Earth tremors and floor hazards.',
    Shell: 'Halves incoming magical damage with a translucent astral prism.',
    Aetherflow: 'Increases MP regeneration and Eidolon bond resonance.',
    Haste: 'Accelerates ATB gauge charge speed by +35%.',
    Reflect: 'Bounces single-target offensive spells back upon the caster.'
  };

  window.FFData = {
    ELEMENTS,
    EQUIP_SLOTS,
    EQUIPMENT_DB,
    MATERIA_DB,
    PARTY,
    ARMORY_STOCK,
    INITIAL_MATERIA_POOL,
    ITEMS_INVENTORY,
    BUFF_DESCRIPTIONS
  };
})();

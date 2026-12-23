/**
 * FINAL FANTASY: AETHERIA — Core RPG Data, Equipment, Materia & Stat Engine
 */
(function () {
  const ELEMENTS = [
    { id: 'fire', name: 'Fire', color: '#fb7185' },
    { id: 'ice', name: 'Ice', color: '#7dd3fc' },
    { id: 'lightning', name: 'Lightning', color: '#fde047' },
    { id: 'wind', name: 'Wind', color: '#6ee7b7' },
    { id: 'earth', name: 'Earth', color: '#d6a46c' },
    { id: 'water', name: 'Water', color: '#38bdf8' },
    { id: 'holy', name: 'Holy', color: '#fef08a' },
    { id: 'dark', name: 'Dark', color: '#c084fc' }
  ];

  const SLOT_META = [
    { id: 'weapon', label: 'Right Hand', short: 'WPN' },
    { id: 'offhand', label: 'Left Hand', short: 'OFF' },
    { id: 'head', label: 'Head', short: 'HEAD' },
    { id: 'body', label: 'Body', short: 'BODY' },
    { id: 'acc1', label: 'Accessory I', short: 'ACC1' },
    { id: 'acc2', label: 'Accessory II', short: 'ACC2' }
  ];

  const STAT_DESCRIPTIONS = {
    STR: 'Strength — Raises physical attack power and lance/blade damage scaling.',
    VIT: 'Vitality — Increases physical damage mitigation and Max HP resilience.',
    MAG: 'Magic — Governs offensive spell potency, Summon damage, and arcane scaling.',
    SPR: 'Spirit — Boosts Magic Defense, Curaga healing output, and status resistance.',
    AGI: 'Agility — Accelerates ATB gauge fill speed, turn priority, and evasion.',
    LCK: 'Luck — Enhances Critical Hit rate, steal success, and rare loot drops.'
  };

  const EQUIPMENT_CATALOG = {
    // === WEAPONS ===
    wpn_gungnir: {
      id: 'wpn_gungnir',
      name: 'Gungnir Aether',
      slot: 'weapon',
      archetypes: ['dragoon'],
      rarity: 'Mythic',
      stats: { atk: 124, magAtk: 28, str: 14, agi: 8, crit: 10 },
      element: 'wind',
      sockets: [[0, 1], [2, 3], [4]],
      perk: 'Aerial Pierce: Jump & Wind skills ignore 20% target DEF.',
      desc: 'An ancient sky-forged polearm pulsing with gale aether from the Floating Citadel.'
    },
    wpn_kain_lance: {
      id: 'wpn_kain_lance',
      name: 'Dragonwhisker',
      slot: 'weapon',
      archetypes: ['dragoon'],
      rarity: 'Relic',
      stats: { atk: 112, magAtk: 14, str: 10, vit: 8, crit: 6 },
      element: 'lightning',
      sockets: [[0, 1], [2]],
      perk: 'Wyrmsbane: +18% damage vs. Draconic & Armored foes.',
      desc: 'Tempered in storm-drake breath; its barbs crackle with static discharge.'
    },
    wpn_halberd: {
      id: 'wpn_halberd',
      name: 'Valkyrie Halberd',
      slot: 'weapon',
      archetypes: ['dragoon'],
      rarity: 'Aetherforge',
      stats: { atk: 136, magAtk: 18, str: 18, vit: 6, agi: 4, crit: 14 },
      element: null,
      sockets: [[0, 1], [2, 3]],
      perk: 'Valkyrie Strike: Critical hits restore 6% Max MP.',
      desc: 'A heavy silver-gilt halberd prized by the Highwind Guard.'
    },

    wpn_astrolabe: {
      id: 'wpn_astrolabe',
      name: 'Celestial Astrolabe',
      slot: 'weapon',
      archetypes: ['oracle'],
      rarity: 'Mythic',
      stats: { atk: 42, magAtk: 128, mag: 16, spr: 18, maxMp: 95 },
      element: 'holy',
      ranged: true,
      sockets: [[0, 1], [2, 3], [4]],
      perk: 'Starlight Grace: Curative spells cost 15% less MP.',
      desc: 'Concentric gold rings orbit a shard of Dawn Crystal atop this ceremonial rod.'
    },
    wpn_seraph_rod: {
      id: 'wpn_seraph_rod',
      name: 'Nirvana Staff',
      slot: 'weapon',
      archetypes: ['oracle'],
      rarity: 'Aetherforge',
      stats: { atk: 38, magAtk: 142, mag: 22, spr: 12, agi: 6, maxMp: 60 },
      element: 'ice',
      ranged: true,
      sockets: [[0, 1], [2, 3]],
      perk: 'Astral Surge: Offensive spells gain +12% critical magic chance.',
      desc: 'Carved from frozen moonwood; amplifies astral incantations to radiant extremes.'
    },

    wpn_eclipse_gb: {
      id: 'wpn_eclipse_gb',
      name: 'Eclipse Revolver',
      slot: 'weapon',
      archetypes: ['spellblade'],
      rarity: 'Mythic',
      stats: { atk: 128, magAtk: 56, str: 12, agi: 14, lck: 10, crit: 16 },
      element: 'fire',
      sockets: [[0, 1], [2, 3], [4]],
      perk: 'Trigger Resonance: Pulling the aether cylinder boosts skill damage by 15%.',
      desc: 'A masterwork dark-steel gunblade etched with Ignis cartridges.'
    },
    wpn_masamune_edge: {
      id: 'wpn_masamune_edge',
      name: 'Kurogane Murasame',
      slot: 'weapon',
      archetypes: ['spellblade'],
      rarity: 'Aetherforge',
      stats: { atk: 138, magAtk: 40, str: 16, agi: 18, lck: 6, crit: 20 },
      element: 'dark',
      sockets: [[0, 1], [2]],
      perk: 'Moonlit Draw: First strike each turn deals guaranteed critical hit.',
      desc: 'A whisper-thin katana forged under an eclipsed moon; drinks stray aether.'
    },

    wpn_bahamut_tome: {
      id: 'wpn_bahamut_tome',
      name: 'Codex of the Wyrmking',
      slot: 'weapon',
      archetypes: ['summoner'],
      rarity: 'Mythic',
      stats: { atk: 68, magAtk: 134, mag: 18, spr: 12, lck: 8, maxMp: 80 },
      element: null,
      ranged: true,
      sockets: [[0, 1], [2, 3], [4]],
      perk: 'Esper Bond: Summon Materia cast speed +25% and power +18%.',
      desc: 'Gilded pages inscribed in living ink that resonates with primal Astrals.'
    },
    wpn_vermilion_rapier: {
      id: 'wpn_vermilion_rapier',
      name: 'Murgleis Foil',
      slot: 'weapon',
      archetypes: ['summoner'],
      rarity: 'Aetherforge',
      stats: { atk: 104, magAtk: 118, str: 10, mag: 14, agi: 12, crit: 12 },
      element: 'fire',
      sockets: [[0, 1], [2, 3]],
      perk: 'Spellfencer: Melee strikes replenish 12 MP and prime Dualcast.',
      desc: 'Crimson-hilted dueling rapier favored by the Red Magi of Dalmasca.'
    },

    // === OFF-HAND ===
    off_aegis_buckler: {
      id: 'off_aegis_buckler',
      name: 'Aegis Vambrace',
      slot: 'offhand',
      archetypes: ['dragoon', 'spellblade'],
      rarity: 'Relic',
      stats: { def: 38, magDef: 32, vit: 10, eva: 8 },
      affinities: { lightning: 'resist' },
      perk: 'Spell Ward: 20% chance to halve incoming elemental magic.',
      desc: 'Compact mithril arm-shield etched with ancient warding sigils.'
    },
    off_crystal_buckler: {
      id: 'off_crystal_buckler',
      name: 'Crystal Targe',
      slot: 'offhand',
      archetypes: ['dragoon', 'summoner'],
      rarity: 'Mythic',
      stats: { def: 46, magDef: 44, vit: 12, spr: 10, eva: 10 },
      affinities: { holy: 'resist', ice: 'resist' },
      perk: 'Prismatic Guard: Grants Auto-Shell for the first 3 turns.',
      desc: 'Cut from a single slab of resonant prism crystal.'
    },
    off_star_chalice: {
      id: 'off_star_chalice',
      name: 'Starlight Censer',
      slot: 'offhand',
      archetypes: ['oracle', 'summoner'],
      rarity: 'Relic',
      stats: { def: 18, magDef: 48, mag: 10, spr: 14, maxMp: 55 },
      affinities: { dark: 'resist' },
      perk: 'Lumen Mist: Restores 4% Max MP at the start of each turn.',
      desc: 'A silver censer burning crystalline incense from the Sanctum Vault.'
    },
    off_aether_clip: {
      id: 'off_aether_clip',
      name: 'Ignis Chamber',
      slot: 'offhand',
      archetypes: ['spellblade'],
      rarity: 'Mythic',
      stats: { atk: 24, def: 22, agi: 10, crit: 10, eva: 6 },
      affinities: { fire: 'resist' },
      perk: 'Overclocked Cylinder: Increases Limit Break charge rate by 20%.',
      desc: 'Twin-barrel rotary aether magazine worn on the off-hand bracer.'
    },
    off_silver_dirk: {
      id: 'off_silver_dirk',
      name: 'Main Gauche',
      slot: 'offhand',
      archetypes: ['summoner', 'spellblade'],
      rarity: 'Relic',
      stats: { atk: 20, magAtk: 24, def: 24, eva: 16, agi: 8 },
      perk: 'Parry Stance: Raises Evasion by +16% and counters missed attacks.',
      desc: 'An ornate parrying dagger balanced for arcane duelists.'
    },

    // === HEAD ===
    head_dragoon_helm: {
      id: 'head_dragoon_helm',
      name: 'Wyvern Coronet',
      slot: 'head',
      archetypes: ['dragoon'],
      rarity: 'Mythic',
      stats: { def: 34, magDef: 24, str: 8, vit: 8, maxHp: 320 },
      affinities: { wind: 'resist' },
      perk: 'Skyborn Focus: Immune to Blind and Silence.',
      desc: 'Swept silver brow-guard modeled after the wings of Bahamut.'
    },
    head_circlet_dawn: {
      id: 'head_circlet_dawn',
      name: 'Circlet of Dawn',
      slot: 'head',
      archetypes: ['oracle', 'summoner'],
      rarity: 'Mythic',
      stats: { def: 20, magDef: 42, mag: 12, spr: 12, maxMp: 65 },
      affinities: { holy: 'absorb' },
      perk: 'Clarity: Immune to Confuse and Sleep.',
      desc: 'A delicate crescent crown woven from spun gold and starlight quartz.'
    },
    head_shadow_visor: {
      id: 'head_shadow_visor',
      name: 'Nocturne Monocle',
      slot: 'head',
      archetypes: ['spellblade', 'dragoon', 'summoner'],
      rarity: 'Relic',
      stats: { def: 24, magDef: 26, agi: 10, lck: 12, crit: 8 },
      perk: 'Weakpoint Scan: Reveals enemy HP and elemental vulnerabilities.',
      desc: 'Precision optical crystal lens calibrated for machina and spellblades.'
    },
    head_chapeau: {
      id: 'head_chapeau',
      name: 'Crimson Chapeau',
      slot: 'head',
      archetypes: ['summoner', 'oracle'],
      rarity: 'Aetherforge',
      stats: { def: 22, magDef: 36, mag: 14, agi: 8, eva: 6 },
      affinities: { fire: 'resist' },
      perk: 'Quickened Verse: Reduces cast time of Black & White Magic by 15%.',
      desc: 'Plumed velvet tricorn stitched with conductive mythril thread.'
    },
    head_genji_helm: {
      id: 'head_genji_helm',
      name: 'Genji Kabuto',
      slot: 'head',
      archetypes: ['dragoon', 'spellblade'],
      rarity: 'Aetherforge',
      stats: { def: 42, magDef: 30, str: 10, vit: 10, crit: 6 },
      perk: 'Samurai Resolve: Prevents instant-KO effects.',
      desc: 'Eastern lacquered battle helm forged from meteoric iron.'
    },

    // === BODY ===
    body_dragon_mail: {
      id: 'body_dragon_mail',
      name: 'Azure Dragonmail',
      slot: 'body',
      archetypes: ['dragoon'],
      rarity: 'Mythic',
      stats: { def: 86, magDef: 58, vit: 16, str: 6, maxHp: 680 },
      affinities: { wind: 'absorb', lightning: 'resist' },
      sockets: [[0, 1], [2, 3]],
      perk: 'Scaleplate: Reduces critical damage taken by 30%.',
      desc: 'Articulated midnight-cobalt scale armor inlaid with sky-silver filigree.'
    },
    body_seraph_vestment: {
      id: 'body_seraph_vestment',
      name: 'Seraphic Vestment',
      slot: 'body',
      archetypes: ['oracle'],
      rarity: 'Mythic',
      stats: { def: 52, magDef: 94, spr: 18, mag: 10, maxHp: 420, maxMp: 90 },
      affinities: { ice: 'resist', holy: 'resist' },
      sockets: [[0, 1], [2, 3]],
      perk: 'Auto-Regen: Gently restores HP every turn in combat.',
      desc: 'Ivory cathedral silk trimmed in crimson geometry and gold star-thread.'
    },
    body_eclipse_coat: {
      id: 'body_eclipse_coat',
      name: 'Duskrunner Longcoat',
      slot: 'body',
      archetypes: ['spellblade'],
      rarity: 'Mythic',
      stats: { def: 74, magDef: 64, agi: 14, str: 10, eva: 10, maxHp: 520 },
      affinities: { fire: 'resist', dark: 'resist' },
      sockets: [[0, 1], [2]],
      perk: 'Phantom Step: Dodging an attack grants +15% ATB charge.',
      desc: 'Reinforced obsidian leather trench reinforced with alloy plates.'
    },
    body_velvet_doublet: {
      id: 'body_velvet_doublet',
      name: 'Vermilion Doublet',
      slot: 'body',
      archetypes: ['summoner', 'oracle'],
      rarity: 'Mythic',
      stats: { def: 60, magDef: 84, mag: 14, spr: 10, eva: 8, maxHp: 460, maxMp: 70 },
      affinities: { fire: 'resist', lightning: 'resist' },
      sockets: [[0, 1], [2, 3]],
      perk: 'Arcane Weave: Converts 5% of magic damage taken into MP.',
      desc: 'Tailored velvet duelist coat woven with luminous prism filaments.'
    },
    body_crystal_plate: {
      id: 'body_crystal_plate',
      name: 'Crystal Cuirass',
      slot: 'body',
      archetypes: ['dragoon', 'spellblade'],
      rarity: 'Aetherforge',
      stats: { def: 96, magDef: 76, vit: 20, spr: 10, maxHp: 850 },
      affinities: { holy: 'resist' },
      sockets: [[0, 1], [2]],
      perk: 'Sanctuary Guard: Start battle with Protect active.',
      desc: 'Radiant breastplate faceted from pure Aetheric crystal.'
    },

    // === ACCESSORIES ===
    acc_ribbon: {
      id: 'acc_ribbon',
      name: 'Ribbon of Light',
      slot: 'acc',
      archetypes: ['dragoon', 'oracle', 'spellblade', 'summoner'],
      rarity: 'Mythic',
      stats: { def: 12, magDef: 24, spr: 12, lck: 10 },
      perk: 'Divine Immunity: Protects against Poison, Silence, Sleep, Slow, and Petrify.',
      desc: 'A legendary silken ribbon blessed by the Crystal; wards off nearly all ailments.'
    },
    acc_hermes_sandals: {
      id: 'acc_hermes_sandals',
      name: 'Hermes Boots',
      slot: 'acc',
      archetypes: ['dragoon', 'oracle', 'spellblade', 'summoner'],
      rarity: 'Relic',
      stats: { agi: 18, eva: 10, def: 10 },
      perk: 'Auto-Haste: Begins every encounter under Haste.',
      desc: 'Winged greave-clasps humming with compressed wind aether.'
    },
    acc_genji_glove: {
      id: 'acc_genji_glove',
      name: 'Genji Glove',
      slot: 'acc',
      archetypes: ['dragoon', 'spellblade', 'summoner'],
      rarity: 'Mythic',
      stats: { atk: 18, str: 12, crit: 12, lck: 8 },
      perk: 'Break Damage Limit: Allows strikes to surpass 9,999 damage.',
      desc: 'Ornate gold-chased gauntlet sought by legendary warriors across realms.'
    },
    acc_celestriad: {
      id: 'acc_celestriad',
      name: 'Celestriad',
      slot: 'acc',
      archetypes: ['oracle', 'summoner'],
      rarity: 'Mythic',
      stats: { magAtk: 22, mag: 14, maxMp: 110 },
      perk: 'Economizer: Reduces MP cost of all Magic & Summons by 50%.',
      desc: 'A luminous crystal gem containing a miniature swirling galaxy.'
    },
    acc_champion_belt: {
      id: 'acc_champion_belt',
      name: 'Champion Belt',
      slot: 'acc',
      archetypes: ['dragoon', 'spellblade'],
      rarity: 'Relic',
      stats: { str: 16, vit: 14, maxHp: 550, def: 14 },
      perk: 'Guts: Survive a fatal blow with 1 HP once per battle.',
      desc: 'Heavy gilded belt awarded to champions of the Valisthean Arena.'
    },
    acc_pearl_necklace: {
      id: 'acc_pearl_necklace',
      name: 'Astral Tear Pendant',
      slot: 'acc',
      archetypes: ['oracle', 'summoner', 'dragoon', 'spellblade'],
      rarity: 'Relic',
      stats: { mag: 10, spr: 16, maxMp: 80, magDef: 18 },
      affinities: { water: 'absorb', ice: 'resist' },
      perk: 'Tidal Grace: Amplifies healing received by +20%.',
      desc: 'A teardrop of condensed Lifestream suspended on silver filigree.'
    },
    acc_hyper_wrist: {
      id: 'acc_hyper_wrist',
      name: 'Hyper Wrist',
      slot: 'acc',
      archetypes: ['dragoon', 'spellblade'],
      rarity: 'Aetherforge',
      stats: { atk: 24, str: 14, agi: 8, crit: 8 },
      perk: 'Adrenaline Rush: +20% physical ATK while HP is above 75%.',
      desc: 'Machinist-tuned kinetic wrist coil amplifying strike velocity.'
    },
    acc_flame_ring: {
      id: 'acc_flame_ring',
      name: 'Ruby Flame Ring',
      slot: 'acc',
      archetypes: ['dragoon', 'oracle', 'spellblade', 'summoner'],
      rarity: 'Relic',
      stats: { magAtk: 14, def: 10, magDef: 14 },
      affinities: { fire: 'absorb', ice: 'weak' },
      perk: 'Ember Mantle: Absorbs Fire attacks as HP.',
      desc: 'A scorching carnelian signet forged inside Mount Gulg.'
    },
    off_sage_tome: {
      id: 'off_sage_tome',
      name: 'Aegis Grimoire',
      slot: 'offhand',
      archetypes: ['oracle', 'summoner'],
      rarity: 'Aetherforge',
      stats: { def: 26, magDef: 54, mag: 14, spr: 12, maxMp: 75 },
      affinities: { lightning: 'resist', holy: 'resist' },
      perk: 'Arcane Bastion: Grants Auto-Shell and +10% spell potency.',
      desc: 'Luminous silver-bound treatise carried by Grand Oracles.'
    },
    head_tiara_stars: {
      id: 'head_tiara_stars',
      name: 'Astral Diadem',
      slot: 'head',
      archetypes: ['oracle', 'summoner', 'dragoon'],
      rarity: 'Aetherforge',
      stats: { def: 28, magDef: 48, mag: 16, spr: 14, maxMp: 90 },
      affinities: { ice: 'resist', dark: 'resist' },
      perk: 'Starborn Mind: Boosts Max MP and prevents Silence & Confuse.',
      desc: 'Jeweled tiara reflecting the light of the Mothercrystal.'
    },
    body_sage_robe: {
      id: 'body_sage_robe',
      name: 'Luminous Robe of Lords',
      slot: 'body',
      archetypes: ['oracle', 'summoner'],
      rarity: 'Aetherforge',
      stats: { def: 64, magDef: 106, mag: 16, spr: 18, maxHp: 560, maxMp: 110 },
      affinities: { fire: 'resist', ice: 'resist', lightning: 'resist' },
      sockets: [[0, 1], [2, 3]],
      perk: 'Aether Veil: Halves elemental damage from Fire, Ice, and Lightning.',
      desc: 'Woven from shimmering chocobo-down and astral crystal thread.'
    },
    acc_protect_ring: {
      id: 'acc_protect_ring',
      name: 'Angel Ring',
      slot: 'acc',
      archetypes: ['dragoon', 'oracle', 'spellblade', 'summoner'],
      rarity: 'Aetherforge',
      stats: { def: 20, magDef: 22, vit: 10, spr: 12, maxHp: 420 },
      affinities: { holy: 'absorb' },
      perk: 'Auto-Reraise: Revives bearer once per battle with 40% HP.',
      desc: 'A feathered platinum signet blessed by the Sanctum Choir.'
    }
  };

  // === AETHERITE MATERIA CATALOG ===
  const MATERIA_CATALOG = {
    mat_curaga: {
      id: 'mat_curaga',
      name: 'Healing',
      category: 'magic',
      color: '#34d399',
      element: 'holy',
      stars: 4,
      maxStars: 4,
      ap: 'MASTER',
      stats: { maxHpPct: -2, maxMpPct: 6, spr: 6, mag: 4 },
      spells: [
        {
          id: 'sp_curaga',
          name: 'Curaga',
          mp: 24,
          atb: 1,
          element: 'holy',
          power: 2450,
          type: 'heal',
          canMenuCast: true,
          desc: 'Restores a massive amount of HP to a single ally with radiant crystal light.'
        },
        {
          id: 'sp_regen',
          name: 'Regen',
          mp: 16,
          atb: 1,
          element: 'holy',
          type: 'buff',
          statusGrant: 'Regen',
          canMenuCast: true,
          desc: 'Envelops an ally in soothing Lifestream motes, gradually restoring HP.'
        }
      ],
      desc: 'Green Magic Materia infused with Restoration aether. Unlocks Curaga & Regen.'
    },
    mat_thundaga: {
      id: 'mat_thundaga',
      name: 'Lightning',
      category: 'magic',
      color: '#34d399',
      element: 'lightning',
      stars: 3,
      maxStars: 4,
      ap: '4,280 / 6,000',
      stats: { maxHpPct: -2, maxMpPct: 5, mag: 6, agi: 2 },
      spells: [
        {
          id: 'sp_thundaga',
          name: 'Thundaga',
          mp: 28,
          atb: 1,
          element: 'lightning',
          power: 185,
          type: 'offensive',
          desc: 'Calls down twin pillars of stormlight dealing heavy Lightning damage.'
        }
      ],
      desc: 'Green Magic Materia. Link with Elemental in a weapon to imbue Lightning strikes.'
    },
    mat_firaga: {
      id: 'mat_firaga',
      name: 'Fire',
      category: 'magic',
      color: '#34d399',
      element: 'fire',
      stars: 4,
      maxStars: 4,
      ap: 'MASTER',
      stats: { maxHpPct: -2, maxMpPct: 5, mag: 8 },
      spells: [
        {
          id: 'sp_firaga',
          name: 'Firaga',
          mp: 28,
          atb: 1,
          element: 'fire',
          power: 195,
          type: 'offensive',
          desc: 'Unleashes a raging corona of crimson flame that scorches targets.'
        }
      ],
      desc: 'Mastered Fire Materia. Link with Elemental in armor to absorb Fire damage.'
    },
    mat_blizzaga: {
      id: 'mat_blizzaga',
      name: 'Ice',
      category: 'magic',
      color: '#34d399',
      element: 'ice',
      stars: 3,
      maxStars: 4,
      ap: '3,920 / 6,000',
      stats: { maxHpPct: -2, maxMpPct: 5, mag: 6, spr: 3 },
      spells: [
        {
          id: 'sp_blizzaga',
          name: 'Blizzaga',
          mp: 26,
          atb: 1,
          element: 'ice',
          power: 180,
          type: 'offensive',
          desc: 'Encases enemies in a shattering glacier of glacial crystal.'
        }
      ],
      desc: 'Green Magic Materia governing glacial spells. High stagger potency.'
    },
    mat_aeroga: {
      id: 'mat_aeroga',
      name: 'Wind',
      category: 'magic',
      color: '#34d399',
      element: 'wind',
      stars: 3,
      maxStars: 4,
      ap: '4,850 / 6,000',
      stats: { maxHpPct: -2, maxMpPct: 4, mag: 5, agi: 4 },
      spells: [
        {
          id: 'sp_aeroga',
          name: 'Aeroga',
          mp: 26,
          atb: 1,
          element: 'wind',
          power: 175,
          type: 'offensive',
          desc: 'Summons a shearing cyclone that launches light foes airborne.'
        }
      ],
      desc: 'Green Magic Materia. Pairs well with Dragoon Wind synergies.'
    },
    mat_time: {
      id: 'mat_time',
      name: 'Chrono',
      category: 'magic',
      color: '#34d399',
      element: 'holy',
      stars: 3,
      maxStars: 3,
      ap: 'MASTER',
      stats: { maxHpPct: -3, maxMpPct: 8, agi: 6, mag: 4 },
      spells: [
        {
          id: 'sp_haste',
          name: 'Haste',
          mp: 20,
          atb: 1,
          element: 'holy',
          type: 'buff',
          statusGrant: 'Haste',
          canMenuCast: true,
          desc: 'Accelerates an ally’s temporal stream, boosting ATB fill rate by +45%.'
        },
        {
          id: 'sp_stop',
          name: 'Stop',
          mp: 30,
          atb: 2,
          element: 'dark',
          type: 'control',
          desc: 'Freezes an enemy’s timeline in place, halting all actions.'
        }
      ],
      desc: 'Rare Time Magic Materia. Grants Haste and temporal control.'
    },
    mat_holy: {
      id: 'mat_holy',
      name: 'Sanctuary',
      category: 'magic',
      color: '#34d399',
      element: 'holy',
      stars: 4,
      maxStars: 4,
      ap: 'MASTER',
      stats: { maxHpPct: -2, maxMpPct: 8, mag: 10, spr: 8 },
      spells: [
        {
          id: 'sp_holy',
          name: 'Holy',
          mp: 44,
          atb: 2,
          element: 'holy',
          power: 245,
          type: 'offensive',
          desc: 'Calls down twin orbs of pure planetary luminescence dealing massive Holy damage.'
        },
        {
          id: 'sp_esuna',
          name: 'Esuna',
          mp: 14,
          atb: 1,
          element: 'holy',
          type: 'cleanse',
          canMenuCast: true,
          desc: 'Purifies negative status ailments and stabilizes aether flow.'
        }
      ],
      desc: 'Exalted White Magic orb containing Holy and Esuna.'
    },

    // === SUPPORT (BLUE) ===
    mat_elemental: {
      id: 'mat_elemental',
      name: 'Elemental',
      category: 'support',
      color: '#38bdf8',
      supportType: 'elemental',
      stars: 3,
      maxStars: 3,
      ap: 'MASTER',
      stats: { mag: 4, spr: 4 },
      desc: 'Link with Magic Materia: Weapon slot infuses attacks with that element; Armor slot resists/absorbs it.'
    },
    mat_elemental_2: {
      id: 'mat_elemental_2',
      name: 'Elemental II',
      category: 'support',
      color: '#38bdf8',
      supportType: 'elemental',
      stars: 2,
      maxStars: 3,
      ap: '2,900 / 5,000',
      stats: { mag: 3, spr: 3 },
      desc: 'Link with Magic Materia: Weapon slot infuses attacks with that element; Armor slot grants Resistance.'
    },
    mat_magnify: {
      id: 'mat_magnify',
      name: 'Magnify',
      category: 'support',
      color: '#38bdf8',
      supportType: 'magnify',
      stars: 3,
      maxStars: 3,
      ap: 'MASTER',
      stats: { maxMpPct: 6, mag: 3 },
      desc: 'Link with Magic Materia to expand its spells (e.g. Curaga, Haste, Firaga) to ALL allies or foes.'
    },
    mat_mp_turbo: {
      id: 'mat_mp_turbo',
      name: 'MP Turbo',
      category: 'support',
      color: '#38bdf8',
      supportType: 'turbo',
      stars: 3,
      maxStars: 3,
      ap: 'MASTER',
      stats: { magAtk: 18, mag: 6 },
      desc: 'Link with Magic or Summon Materia to boost linked spell power by +25%.'
    },

    // === SUMMON / ESPER (RED) ===
    mat_bahamut: {
      id: 'mat_bahamut',
      name: 'Bahamut Astral',
      category: 'summon',
      color: '#f43f5e',
      element: 'holy',
      stars: 5,
      maxStars: 5,
      ap: 'MASTER',
      stats: { maxHpPct: -4, maxMpPct: 12, str: 8, mag: 14, spr: 8 },
      spells: [
        {
          id: 'sp_megaflare',
          name: 'Megaflare',
          mp: 64,
          atb: 2,
          element: 'holy',
          power: 340,
          type: 'summon',
          desc: 'Manifests the Dragon King to unleash non-elemental starlight annihilation upon all foes.'
        }
      ],
      desc: 'Crimson Esper Crystal containing the Astral King Bahamut.'
    },
    mat_shiva: {
      id: 'mat_shiva',
      name: 'Shiva',
      category: 'summon',
      color: '#f43f5e',
      element: 'ice',
      stars: 4,
      maxStars: 5,
      ap: '6,400 / 8,000',
      stats: { maxHpPct: -3, maxMpPct: 10, mag: 10, spr: 10, agi: 4 },
      spells: [
        {
          id: 'sp_diamond_dust',
          name: 'Diamond Dust',
          mp: 48,
          atb: 2,
          element: 'ice',
          power: 265,
          type: 'summon',
          desc: 'Shiva freezes the battlefield solid before shattering it with a snap of her fingers.'
        }
      ],
      desc: 'Crimson Esper Crystal containing the Empress of Frost.'
    },
    mat_phoenix: {
      id: 'mat_phoenix',
      name: 'Phoenix',
      category: 'summon',
      color: '#f43f5e',
      element: 'fire',
      stars: 4,
      maxStars: 5,
      ap: '7,100 / 8,000',
      stats: { maxHpPct: 4, maxMpPct: 8, mag: 8, spr: 12 },
      spells: [
        {
          id: 'sp_rebirth_flame',
          name: 'Rebirth Flame',
          mp: 58,
          atb: 2,
          element: 'fire',
          power: 2800,
          type: 'heal_all',
          canMenuCast: true,
          desc: 'Engulfs the entire party in restorative golden flame, reviving and healing all allies.'
        }
      ],
      desc: 'Crimson Esper Crystal of Immortal Flame. Grants party-wide Rebirth Flame.'
    },

    // === COMMAND (YELLOW) ===
    mat_dualcast: {
      id: 'mat_dualcast',
      name: 'Dualcast',
      category: 'command',
      color: '#facc15',
      stars: 3,
      maxStars: 3,
      ap: 'MASTER',
      stats: { mag: 6, agi: 4 },
      spells: [
        {
          id: 'sp_dualcast',
          name: 'Dualcast',
          mp: 0,
          atb: 2,
          element: null,
          type: 'command',
          desc: 'Weave two equipped Magic spells back-to-back in a single ATB sequence.'
        }
      ],
      desc: 'Golden Command Materia allowing consecutive spellcasting.'
    },
    mat_steal: {
      id: 'mat_steal',
      name: 'Mug',
      category: 'command',
      color: '#facc15',
      stars: 2,
      maxStars: 3,
      ap: '2,100 / 4,000',
      stats: { agi: 6, lck: 10 },
      spells: [
        {
          id: 'sp_mug',
          name: 'Mug',
          mp: 0,
          atb: 1,
          element: null,
          power: 115,
          type: 'command',
          desc: 'Dash strike that deals damage while pilfering rare items or Gil.'
        }
      ],
      desc: 'Golden Command Materia. Boosts Agility & Luck.'
    },

    // === INDEPENDENT (PURPLE) ===
    mat_hp_plus: {
      id: 'mat_hp_plus',
      name: 'HP Up',
      category: 'independent',
      color: '#c084fc',
      stars: 4,
      maxStars: 5,
      ap: '5,400 / 7,000',
      stats: { maxHpPct: 20, vit: 6 },
      desc: 'Violet Independent Materia. Increases Maximum HP by +20%.'
    },
    mat_mp_plus: {
      id: 'mat_mp_plus',
      name: 'MP Up',
      category: 'independent',
      color: '#c084fc',
      stars: 4,
      maxStars: 5,
      ap: '5,100 / 7,000',
      stats: { maxMpPct: 22, spr: 5 },
      desc: 'Violet Independent Materia. Increases Maximum MP by +22%.'
    },
    mat_first_strike: {
      id: 'mat_first_strike',
      name: 'First Strike',
      category: 'independent',
      color: '#c084fc',
      stars: 3,
      maxStars: 3,
      ap: 'MASTER',
      stats: { agi: 12, crit: 8, lck: 6 },
      desc: 'Violet Independent Materia. Begins battle with a full ATB segment and heightened CRIT.'
    },
    mat_counter: {
      id: 'mat_counter',
      name: 'Counter-Strike',
      category: 'independent',
      color: '#c084fc',
      stars: 3,
      maxStars: 3,
      ap: 'MASTER',
      stats: { str: 8, vit: 6, eva: 6 },
      desc: 'Violet Independent Materia. Automatically retaliates against physical strikes.'
    },
    mat_ifrit: {
      id: 'mat_ifrit',
      name: 'Ifrit',
      category: 'summon',
      color: '#f43f5e',
      element: 'fire',
      stars: 4,
      maxStars: 5,
      ap: '5,800 / 8,000',
      stats: { str: 10, mag: 8, maxMpPct: 6 },
      spells: [
        {
          id: 'sp_hellfire',
          name: 'Hellfire',
          mp: 46,
          atb: 2,
          element: 'fire',
          power: 260,
          type: 'summon',
          desc: 'Calls forth the Lord of Embers to shatter the earth in volcanic fury.'
        }
      ],
      desc: 'Crimson Esper Crystal of Ifrit. Raises STR & Fire potency.'
    },
    mat_leviathan: {
      id: 'mat_leviathan',
      name: 'Leviathan',
      category: 'summon',
      color: '#f43f5e',
      element: 'water',
      stars: 4,
      maxStars: 5,
      ap: '6,200 / 8,000',
      stats: { maxHpPct: 6, maxMpPct: 10, mag: 10, spr: 8 },
      spells: [
        {
          id: 'sp_tidal_wave',
          name: 'Tidal Wave',
          mp: 52,
          atb: 2,
          element: 'water',
          power: 275,
          type: 'summon',
          desc: 'Summons the Abyssal Serpent to engulf all foes in a towering maelstrom.'
        }
      ],
      desc: 'Crimson Esper Crystal of Leviathan. Boosts Max HP, MP & Water mastery.'
    },
    mat_quake: {
      id: 'mat_quake',
      name: 'Quake',
      category: 'magic',
      color: '#34d399',
      element: 'earth',
      stars: 3,
      maxStars: 4,
      ap: '3,600 / 6,000',
      stats: { maxHpPct: -2, maxMpPct: 4, mag: 7, vit: 4 },
      spells: [
        {
          id: 'sp_quakega',
          name: 'Quakega',
          mp: 30,
          atb: 1,
          element: 'earth',
          power: 190,
          type: 'offensive',
          desc: 'Tears tectonic faultlines beneath enemies dealing heavy Earth damage.'
        }
      ],
      desc: 'Green Earth Magic Materia. Link with Elemental in armor for Earth resistance.'
    },
    mat_barrier: {
      id: 'mat_barrier',
      name: 'Barrier',
      category: 'magic',
      color: '#34d399',
      element: 'holy',
      stars: 3,
      maxStars: 3,
      ap: 'MASTER',
      stats: { vit: 5, spr: 8, maxMpPct: 5 },
      spells: [
        {
          id: 'sp_manawall',
          name: 'Manawall',
          mp: 24,
          atb: 1,
          element: 'holy',
          type: 'buff',
          statusGrant: 'Shell',
          canMenuCast: true,
          desc: 'Erects an iridescent aether barrier reducing both Physical and Magic damage.'
        }
      ],
      desc: 'Mastered Defensive Magic Materia granting Manawall & Shell.'
    },
    mat_elemental_3: {
      id: 'mat_elemental_3',
      name: 'Elemental III',
      category: 'support',
      color: '#38bdf8',
      supportType: 'elemental',
      stars: 3,
      maxStars: 3,
      ap: 'MASTER',
      stats: { mag: 5, spr: 5 },
      desc: 'Mastered Support Materia. Link in Armor to ABSORB paired element, or Weapon to infuse attacks.'
    },
    mat_magic_up: {
      id: 'mat_magic_up',
      name: 'Magic Up',
      category: 'independent',
      color: '#c084fc',
      stars: 4,
      maxStars: 5,
      ap: '5,900 / 7,000',
      stats: { mag: 14, magAtk: 20, maxMpPct: 8 },
      desc: 'Violet Independent Materia. Dramatically elevates MAG and Magic Attack.'
    },
    mat_luck_up: {
      id: 'mat_luck_up',
      name: 'Luck Up',
      category: 'independent',
      color: '#c084fc',
      stars: 4,
      maxStars: 5,
      ap: '4,700 / 7,000',
      stats: { lck: 18, crit: 10, eva: 4 },
      desc: 'Violet Independent Materia. Sharply boosts Critical Hit rate & rare item drops.'
    }
  };

  // === INITIAL 4 ICONIC PARTY MEMBERS ===
  function createInitialState() {
    return {
      gil: 148920,
      playSeconds: 48 * 3600 + 27 * 60 + 19,
      selectedCharId: 'caelen',
      activeTab: 'status',
      selectedEquipSlot: 'weapon',
      hoveredEquipId: null,
      selectedMateriaTarget: null, // { container: 'weapon'|'body', index: number }
      hoveredMateriaId: null,
      abilityFilter: 'all',
      characters: [
        {
          id: 'caelen',
          name: 'Caelen Vance',
          title: 'Knight of the Azure Spire',
          job: 'Dragoon Knight',
          subJob: 'Skywarden',
          archetype: 'dragoon',
          jobStars: 5,
          level: 64,
          exp: 412840,
          nextExp: 440000,
          row: 'front',
          hp: 5140,
          mp: 248,
          baseHp: 5250,
          baseMp: 260,
          limit: {
            name: 'Skybreaker Dive',
            tier: 'LIMIT LV. 3',
            gauge: 82,
            desc: 'Ascends above the cloudline and plunges in a spiraling azure comet, shattering enemy defenses.'
          },
          accent: '#38bdf8',
          statuses: ['Protect'],
          baseStats: { STR: 78, VIT: 72, MAG: 38, SPR: 46, AGI: 66, LCK: 52 },
          baseAffinities: {
            fire: 'normal',
            ice: 'weak',
            lightning: 'resist',
            wind: 'resist',
            earth: 'normal',
            water: 'normal',
            holy: 'normal',
            dark: 'normal'
          },
          equipment: {
            weapon: 'wpn_gungnir',
            offhand: 'off_aegis_buckler',
            head: 'head_dragoon_helm',
            body: 'body_dragon_mail',
            acc1: 'acc_champion_belt',
            acc2: 'acc_hermes_sandals'
          },
          materia: {
            weapon: ['mat_elemental', 'mat_thundaga', 'mat_aeroga', null, 'mat_counter'],
            body: ['mat_hp_plus', null, null, null]
          },
          innateAbilities: [
            {
              id: 'ab_highwind_jump',
              name: 'Highwind Jump',
              mp: 0,
              atb: 1,
              element: 'wind',
              power: 210,
              type: 'job',
              desc: 'Leaps beyond enemy reach and crashes down with devastating lance velocity.'
            },
            {
              id: 'ab_lancet',
              name: 'Dragon Lancet',
              mp: 12,
              atb: 1,
              element: null,
              power: 145,
              type: 'job',
              desc: 'Pierces a foe to siphon vitality and aether, restoring both HP and MP.'
            },
            {
              id: 'ab_sky_crest',
              name: 'Azure Dragon Crest',
              mp: 28,
              atb: 2,
              element: 'lightning',
              power: 260,
              type: 'job',
              desc: 'Channels wind and thunder along the spear shaft in a sweeping crescent shockwave.'
            }
          ],
          bio: 'Former commander of the Seventh Skyguard. Sworn to mend the sundered Wind Crystal after the fall of Highwind Bastion.'
        },
        {
          id: 'seraphina',
          name: 'Seraphina Lyra',
          title: 'Oracle of the Dawn Star',
          job: 'Astral Oracle',
          subJob: 'Chronomancer',
          archetype: 'oracle',
          jobStars: 5,
          level: 62,
          exp: 389120,
          nextExp: 410000,
          row: 'back',
          hp: 4280,
          mp: 642,
          baseHp: 4520,
          baseMp: 510,
          limit: {
            name: 'Celestial Benediction',
            tier: 'LIMIT LV. 3',
            gauge: 68,
            desc: 'Calls down an astral choir that fully restores HP/MP, cleanses ailments, and grants Reraise.'
          },
          accent: '#f5d796',
          statuses: ['Regen', 'Shell'],
          baseStats: { STR: 34, VIT: 48, MAG: 82, SPR: 86, AGI: 62, LCK: 64 },
          baseAffinities: {
            fire: 'normal',
            ice: 'resist',
            lightning: 'normal',
            wind: 'normal',
            earth: 'normal',
            water: 'resist',
            holy: 'resist',
            dark: 'weak'
          },
          equipment: {
            weapon: 'wpn_astrolabe',
            offhand: 'off_star_chalice',
            head: 'head_circlet_dawn',
            body: 'body_seraph_vestment',
            acc1: 'acc_ribbon',
            acc2: 'acc_celestriad'
          },
          materia: {
            weapon: ['mat_magnify', 'mat_curaga', 'mat_time', 'mat_holy', 'mat_mp_plus'],
            body: ['mat_shiva', null, null, null]
          },
          innateAbilities: [
            {
              id: 'ab_astral_mend',
              name: 'Astral Benediction',
              mp: 22,
              atb: 1,
              element: 'holy',
              power: 1950,
              type: 'heal_all',
              canMenuCast: true,
              desc: 'Weaves starlight around the entire party, healing wounds and soothing fatigue.'
            },
            {
              id: 'ab_chrono_stasis',
              name: 'Chrono Ward',
              mp: 26,
              atb: 1,
              element: 'holy',
              type: 'buff',
              statusGrant: 'Protect',
              canMenuCast: true,
              desc: 'Envelops an ally in crystallized time, granting Protect and reducing incoming impact.'
            },
            {
              id: 'ab_starlight_ray',
              name: 'Dia Luminance',
              mp: 30,
              atb: 1,
              element: 'holy',
              power: 205,
              type: 'job',
              desc: 'Focuses dawn starlight into a purifying beam that weakens target Magic Defense.'
            }
          ],
          bio: 'Keeper of the Sanctum Astrolabe who hears the fading hymn of the Mothercrystal across the Astral Sea.'
        },
        {
          id: 'ren',
          name: 'Kurogane Ren',
          title: 'Ashen Gunblade Mercenary',
          job: 'Shadow Spellblade',
          subJob: 'Machinist',
          archetype: 'spellblade',
          jobStars: 4,
          level: 65,
          exp: 434900,
          nextExp: 455000,
          row: 'front',
          hp: 3680,
          mp: 284,
          baseHp: 4920,
          baseMp: 310,
          limit: {
            name: 'Eclipse Trigger',
            tier: 'LIMIT LV. 4',
            gauge: 100,
            desc: 'Ignites every aether cartridge in a blinding seven-slash crimson crescendo ending in an astral detonation.'
          },
          accent: '#fb7185',
          statuses: ['Haste'],
          baseStats: { STR: 80, VIT: 60, MAG: 58, SPR: 48, AGI: 84, LCK: 74 },
          baseAffinities: {
            fire: 'resist',
            ice: 'normal',
            lightning: 'normal',
            wind: 'normal',
            earth: 'weak',
            water: 'weak',
            holy: 'normal',
            dark: 'resist'
          },
          equipment: {
            weapon: 'wpn_eclipse_gb',
            offhand: 'off_aether_clip',
            head: 'head_shadow_visor',
            body: 'body_eclipse_coat',
            acc1: 'acc_genji_glove',
            acc2: 'acc_hyper_wrist'
          },
          materia: {
            weapon: ['mat_elemental_2', 'mat_firaga', 'mat_first_strike', null, 'mat_steal'],
            body: ['mat_blizzaga', null, null]
          },
          innateAbilities: [
            {
              id: 'ab_blasting_zone',
              name: 'Blasting Zone',
              mp: 24,
              atb: 2,
              element: 'fire',
              power: 245,
              type: 'job',
              desc: 'Channels an incandescent pillar of focused aether skyward and cleaves straight through the arena.'
            },
            {
              id: 'ab_crimson_trigger',
              name: 'Ignition Slash',
              mp: 10,
              atb: 1,
              element: 'fire',
              power: 165,
              type: 'job',
              desc: 'Rapid three-hit gunblade volley with heightened Critical Hit rate.'
            },
            {
              id: 'ab_smoke_veil',
              name: 'Shadowstep',
              mp: 14,
              atb: 1,
              element: 'dark',
              type: 'job',
              desc: 'Phases through twilight mist, guaranteeing evasion on the next physical strike.'
            }
          ],
          bio: 'A wandering gunblade smith from the Cinder Wastes who forged his blade from shattered Magitek cores.'
        },
        {
          id: 'vespera',
          name: 'Vespera Orlandu',
          title: 'Scion of the Crimson Grimoire',
          job: 'Rune Summoner',
          subJob: 'Red Mage',
          archetype: 'summoner',
          jobStars: 5,
          level: 61,
          exp: 374600,
          nextExp: 398000,
          row: 'back',
          hp: 4190,
          mp: 560,
          baseHp: 4100,
          baseMp: 495,
          limit: {
            name: 'Prismatic Convergence',
            tier: 'LIMIT LV. 3',
            gauge: 91,
            desc: 'Unseals all seven prism sigils at once, calling Bahamut’s choir to rain crystalline spears across the realm.'
          },
          accent: '#c084fc',
          statuses: ['Shell'],
          baseStats: { STR: 54, VIT: 52, MAG: 84, SPR: 72, AGI: 68, LCK: 66 },
          baseAffinities: {
            fire: 'normal',
            ice: 'normal',
            lightning: 'resist',
            wind: 'normal',
            earth: 'normal',
            water: 'normal',
            holy: 'resist',
            dark: 'resist'
          },
          equipment: {
            weapon: 'wpn_bahamut_tome',
            offhand: 'off_silver_dirk',
            head: 'head_chapeau',
            body: 'body_velvet_doublet',
            acc1: 'acc_pearl_necklace',
            acc2: 'acc_flame_ring'
          },
          materia: {
            weapon: ['mat_mp_turbo', 'mat_bahamut', 'mat_dualcast', null, null],
            body: ['mat_phoenix', null, null, null]
          },
          innateAbilities: [
            {
              id: 'ab_verflare',
              name: 'Verflare',
              mp: 34,
              atb: 2,
              element: 'fire',
              power: 235,
              type: 'job',
              desc: 'Blossoms a scarlet arcane rose that detonates in concentrated Black Mana.'
            },
            {
              id: 'ab_vercure',
              name: 'Vercure',
              mp: 18,
              atb: 1,
              element: 'holy',
              power: 1680,
              type: 'heal',
              canMenuCast: true,
              desc: 'Swift crimson-gold mend weaving White Mana through a duelist flourish.'
            },
            {
              id: 'ab_prism_blade',
              name: 'Enchanted Riposte',
              mp: 16,
              atb: 1,
              element: 'holy',
              power: 180,
              type: 'job',
              desc: 'Converts astral mana into a shimmering three-thrust rapier combo.'
            }
          ],
          bio: 'Prodigy of House Orlandu who bridged the forbidden arts of Red Magic and Primal Summoning.'
        }
      ],
      // Unequipped spare equipment in party inventory
      inventory: [
        'wpn_kain_lance',
        'wpn_halberd',
        'wpn_seraph_rod',
        'wpn_masamune_edge',
        'wpn_vermilion_rapier',
        'off_crystal_buckler',
        'off_sage_tome',
        'head_genji_helm',
        'head_tiara_stars',
        'body_crystal_plate',
        'body_sage_robe',
        'acc_protect_ring'
      ],
      // Unequipped spare Materia orbs in party pool
      materiaPool: []
    };
  }

  // Ensure every Materia in catalog not currently socketed is automatically in materiaPool
  function buildInitializedState() {
    const state = createInitialState();
    const equippedMat = new Set();
    state.characters.forEach((c) => {
      ['weapon', 'body'].forEach((k) => {
        (c.materia[k] || []).forEach((id) => {
          if (id) equippedMat.add(id);
        });
      });
    });
    state.materiaPool = Object.keys(MATERIA_CATALOG).filter((id) => !equippedMat.has(id));
    return state;
  }

  // Upgrade affinity rank helper
  const AFFINITY_RANK = { weak: 0, normal: 1, resist: 2, null: 3, absorb: 4 };
  const RANK_TO_AFFINITY = ['weak', 'normal', 'resist', 'null', 'absorb'];

  function upgradeAffinity(current, incoming) {
    if (!incoming) return current;
    // Absorb/Null/Resist override normal; weak only applies if currently normal
    if (incoming === 'weak') {
      return current === 'normal' ? 'weak' : current;
    }
    const curRank = AFFINITY_RANK[current] ?? 1;
    const incRank = AFFINITY_RANK[incoming] ?? 1;
    return RANK_TO_AFFINITY[Math.max(curRank, incRank)];
  }

  /**
   * Analyze linked Materia pairs on a given item (weapon or body)
   */
  function analyzeMateriaLinks(item, socketArray) {
    const synergies = [];
    if (!item || !item.sockets || !socketArray) return synergies;

    item.sockets.forEach((group) => {
      if (group.length !== 2) return;
      const [idxA, idxB] = group;
      const matA = socketArray[idxA] ? MATERIA_CATALOG[socketArray[idxA]] : null;
      const matB = socketArray[idxB] ? MATERIA_CATALOG[socketArray[idxB]] : null;
      if (!matA || !matB) return;

      const pair = [matA, matB];
      const support = pair.find((m) => m.category === 'support');
      const partner = pair.find((m) => m !== support);
      if (!support || !partner) return;

      if (support.supportType === 'elemental' && partner.element) {
        synergies.push({
          type: 'elemental',
          container: item.slot,
          indices: [idxA, idxB],
          element: partner.element,
          level: support.stars,
          label:
            item.slot === 'weapon'
              ? `Weapon Infused: ${partner.element.toUpperCase()}`
              : `Armor ${support.stars >= 3 ? 'Absorbs' : 'Resists'} ${partner.element.toUpperCase()}`
        });
      } else if (support.supportType === 'magnify' && partner.category === 'magic') {
        synergies.push({
          type: 'magnify',
          container: item.slot,
          indices: [idxA, idxB],
          targetMateriaId: partner.id,
          label: `Magnified: ${partner.name} (All Targets)`
        });
      } else if (support.supportType === 'turbo' && (partner.category === 'magic' || partner.category === 'summon')) {
        synergies.push({
          type: 'turbo',
          container: item.slot,
          indices: [idxA, idxB],
          targetMateriaId: partner.id,
          label: `MP Turbo: ${partner.name} (+25% Power)`
        });
      }
    });

    return synergies;
  }

  /**
   * Compute full derived RPG character stats with optional hypothetical overrides
   * overrides: { equipSlot, equipItemId, materiaPatch: { container, index, materiaId }, row }
   */
  function computeCharacterStats(char, overrides = null) {
    const equip = { ...char.equipment };
    const matMap = {
      weapon: [...(char.materia.weapon || [])],
      body: [...(char.materia.body || [])]
    };
    const row = overrides && overrides.row ? overrides.row : char.row;

    if (overrides && overrides.equipSlot) {
      equip[overrides.equipSlot] = overrides.equipItemId;
      // Trim materia preview if new weapon/body has fewer sockets
      if (overrides.equipSlot === 'weapon' || overrides.equipSlot === 'body') {
        const newItem = overrides.equipItemId ? EQUIPMENT_CATALOG[overrides.equipItemId] : null;
        const cap = newItem && newItem.sockets ? newItem.sockets.flat().length : 0;
        matMap[overrides.equipSlot] = matMap[overrides.equipSlot].slice(0, cap);
      }
    }

    if (overrides && overrides.materiaPatch) {
      const { container, index, materiaId } = overrides.materiaPatch;
      while (matMap[container].length <= index) matMap[container].push(null);
      matMap[container][index] = materiaId;
    }

    const attrs = { ...char.baseStats };
    const bonusAttrs = { STR: 0, VIT: 0, MAG: 0, SPR: 0, AGI: 0, LCK: 0 };

    let flatHp = 0;
    let flatMp = 0;
    let pctHp = 0;
    let pctMp = 0;

    let equipAtk = 0;
    let equipDef = 0;
    let equipMagAtk = 0;
    let equipMagDef = 0;
    let equipEva = 0;
    let equipCrit = 0;

    const affinities = { ...char.baseAffinities };
    let weaponElement = null;
    let isRangedWeapon = false;

    // 1. Apply Equipment
    Object.entries(equip).forEach(([slot, itemId]) => {
      if (!itemId) return;
      const item = EQUIPMENT_CATALOG[itemId];
      if (!item) return;

      if (slot === 'weapon') {
        weaponElement = item.element || null;
        isRangedWeapon = Boolean(item.ranged);
      }

      const s = item.stats || {};
      if (s.str) bonusAttrs.STR += s.str;
      if (s.vit) bonusAttrs.VIT += s.vit;
      if (s.mag) bonusAttrs.MAG += s.mag;
      if (s.spr) bonusAttrs.SPR += s.spr;
      if (s.agi) bonusAttrs.AGI += s.agi;
      if (s.lck) bonusAttrs.LCK += s.lck;
      if (s.maxHp) flatHp += s.maxHp;
      if (s.maxMp) flatMp += s.maxMp;
      if (s.atk) equipAtk += s.atk;
      if (s.def) equipDef += s.def;
      if (s.magAtk) equipMagAtk += s.magAtk;
      if (s.magDef) equipMagDef += s.magDef;
      if (s.eva) equipEva += s.eva;
      if (s.crit) equipCrit += s.crit;

      if (item.affinities) {
        Object.entries(item.affinities).forEach(([el, val]) => {
          affinities[el] = upgradeAffinity(affinities[el], val);
        });
      }
    });

    // 2. Apply Materia
    const weaponItem = equip.weapon ? EQUIPMENT_CATALOG[equip.weapon] : null;
    const bodyItem = equip.body ? EQUIPMENT_CATALOG[equip.body] : null;
    const weaponCap = weaponItem && weaponItem.sockets ? weaponItem.sockets.flat().length : 0;
    const bodyCap = bodyItem && bodyItem.sockets ? bodyItem.sockets.flat().length : 0;

    const activeWeaponMat = matMap.weapon.slice(0, weaponCap);
    const activeBodyMat = matMap.body.slice(0, bodyCap);

    const allSlottedMateria = [...activeWeaponMat, ...activeBodyMat]
      .filter(Boolean)
      .map((id) => MATERIA_CATALOG[id])
      .filter(Boolean);

    allSlottedMateria.forEach((m) => {
      const s = m.stats || {};
      if (s.str) bonusAttrs.STR += s.str;
      if (s.vit) bonusAttrs.VIT += s.vit;
      if (s.mag) bonusAttrs.MAG += s.mag;
      if (s.spr) bonusAttrs.SPR += s.spr;
      if (s.agi) bonusAttrs.AGI += s.agi;
      if (s.lck) bonusAttrs.LCK += s.lck;
      if (s.maxHpPct) pctHp += s.maxHpPct;
      if (s.maxMpPct) pctMp += s.maxMpPct;
      if (s.magAtk) equipMagAtk += s.magAtk;
      if (s.eva) equipEva += s.eva;
      if (s.crit) equipCrit += s.crit;
    });

    // 3. Linked Materia Synergies
    const synergies = [
      ...analyzeMateriaLinks(weaponItem, activeWeaponMat),
      ...analyzeMateriaLinks(bodyItem, activeBodyMat)
    ];

    const infusedElements = new Set();
    if (weaponElement) infusedElements.add(weaponElement);

    const magnifiedMateriaIds = new Set();
    const turboMateriaIds = new Set();

    synergies.forEach((syn) => {
      if (syn.type === 'elemental') {
        if (syn.container === 'weapon') {
          infusedElements.add(syn.element);
        } else if (syn.container === 'body') {
          const rank = syn.level >= 3 ? 'absorb' : 'resist';
          affinities[syn.element] = upgradeAffinity(affinities[syn.element], rank);
        }
      } else if (syn.type === 'magnify') {
        magnifiedMateriaIds.add(syn.targetMateriaId);
      } else if (syn.type === 'turbo') {
        turboMateriaIds.add(syn.targetMateriaId);
      }
    });

    // Final attribute totals
    const totalAttrs = {};
    Object.keys(attrs).forEach((k) => {
      totalAttrs[k] = Math.min(255, Math.max(1, attrs[k] + bonusAttrs[k]));
    });

    const maxHp = Math.min(9999, Math.round((char.baseHp + flatHp + bonusAttrs.VIT * 14) * (1 + pctHp / 100)));
    const maxMp = Math.min(999, Math.round((char.baseMp + flatMp + bonusAttrs.SPR * 2) * (1 + pctMp / 100)));

    // Combat ratings + Row modifier
    const rawAtk = Math.round(totalAttrs.STR * 1.9 + equipAtk);
    const atk = row === 'back' && !isRangedWeapon ? Math.round(rawAtk * 0.78) : rawAtk;
    const rawDef = Math.round(totalAttrs.VIT * 1.45 + equipDef);
    const def = row === 'back' ? Math.round(rawDef * 1.25) : rawDef;
    const magAtk = Math.round(totalAttrs.MAG * 1.95 + equipMagAtk);
    const magDef = Math.round(totalAttrs.SPR * 1.65 + equipMagDef);
    const eva = Math.min(75, Math.round(6 + totalAttrs.AGI * 0.22 + equipEva));
    const crit = Math.min(85, Math.round(5 + totalAttrs.LCK * 0.24 + equipCrit));
    const atbSpeed = Math.round(60 + totalAttrs.AGI * 1.1);

    // Collect unlocked spells from Materia
    const materiaSpells = [];
    allSlottedMateria.forEach((m) => {
      if (!m.spells) return;
      const isMagnified = magnifiedMateriaIds.has(m.id);
      const isTurbo = turboMateriaIds.has(m.id);
      m.spells.forEach((sp) => {
        materiaSpells.push({
          ...sp,
          source: m.name,
          sourceCategory: m.category,
          magnified: isMagnified,
          turbo: isTurbo,
          effectivePower: sp.power ? Math.round(sp.power * (isTurbo ? 1.25 : 1)) : null,
          effectiveType: isMagnified && sp.type === 'heal' ? 'heal_all' : sp.type
        });
      });
    });

    return {
      maxHp,
      maxMp,
      baseAttrs: attrs,
      bonusAttrs,
      totalAttrs,
      combat: { atk, def, magAtk, magDef, eva, crit, atbSpeed },
      affinities,
      infusedElements: [...infusedElements],
      synergies,
      materiaSpells,
      weaponSockets: weaponItem && weaponItem.sockets ? weaponItem.sockets : [],
      bodySockets: bodyItem && bodyItem.sockets ? bodyItem.sockets : [],
      isRangedWeapon
    };
  }

  /**
   * Role-weighted gear scorer for the classic Final Fantasy "OPTIMIZE" command
   */
  function scoreEquipmentForChar(item, archetype) {
    if (!item || !item.stats) return 0;
    const s = item.stats;
    const weights = {
      dragoon: { atk: 3.2, str: 4, vit: 2.5, def: 2, agi: 1.5, crit: 3, maxHp: 0.08, magDef: 1 },
      oracle: { magAtk: 3.4, mag: 4, spr: 4, maxMp: 0.8, magDef: 2.4, def: 1.2, agi: 1.2 },
      spellblade: { atk: 3, str: 3.2, agi: 3.2, crit: 4, lck: 2, magAtk: 1.4, def: 1.4, eva: 2 },
      summoner: { magAtk: 3.2, mag: 4, atk: 1.5, spr: 2.4, maxMp: 0.6, agi: 1.8, magDef: 2 }
    }[archetype] || { atk: 2, def: 2, magAtk: 2, magDef: 2 };

    let score = 0;
    Object.entries(weights).forEach(([k, w]) => {
      if (s[k]) score += s[k] * w;
    });
    if (item.sockets) score += item.sockets.flat().length * 14;
    if (item.rarity === 'Mythic') score += 20;
    if (item.rarity === 'Aetherforge') score += 16;
    return score;
  }

  window.FFData = {
    ELEMENTS,
    SLOT_META,
    STAT_DESCRIPTIONS,
    EQUIPMENT_CATALOG,
    MATERIA_CATALOG,
    buildInitializedState,
    computeCharacterStats,
    scoreEquipmentForChar
  };
})();

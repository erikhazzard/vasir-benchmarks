(() => {
  "use strict";

  const SLOTS = [
    { id: "rhand", label: "Right Hand", icon: "icon-slot-rhand" },
    { id: "lhand", label: "Left Hand", icon: "icon-slot-lhand" },
    { id: "head", label: "Head", icon: "icon-slot-head" },
    { id: "body", label: "Body", icon: "icon-slot-body" },
    { id: "hands", label: "Hands", icon: "icon-slot-hands" },
    { id: "acc", label: "Accessory", icon: "icon-slot-acc" }
  ];

  const RARITY_META = {
    common: { label: "Common · I", rank: 1, icon: "icon-tier-1" },
    aetherial: { label: "Aetherial · II", rank: 2, icon: "icon-tier-2" },
    relic: { label: "Relic · III", rank: 3, icon: "icon-tier-3" },
    zodiac: { label: "Zodiac · IV", rank: 4, icon: "icon-tier-4" }
  };

  const CORE_STATS = [
    { key: "str", abbr: "STR", name: "Strength" },
    { key: "vit", abbr: "VIT", name: "Vitality" },
    { key: "dex", abbr: "DEX", name: "Dexterity" },
    { key: "mag", abbr: "MAG", name: "Magic" },
    { key: "mnd", abbr: "MND", name: "Mind" },
    { key: "spd", abbr: "SPD", name: "Speed" },
    { key: "lck", abbr: "LCK", name: "Luck" }
  ];

  const ELEMENTS = [
    { key: "fire", name: "Fire", icon: "icon-elem-fire" },
    { key: "ice", name: "Ice", icon: "icon-elem-ice" },
    { key: "bolt", name: "Lightning", icon: "icon-elem-bolt" },
    { key: "wind", name: "Wind", icon: "icon-elem-wind" },
    { key: "earth", name: "Earth", icon: "icon-elem-earth" },
    { key: "water", name: "Water", icon: "icon-elem-water" }
  ];

  const CHARACTERS = {
    caelum: {
      id: "caelum",
      name: "Caelum Vane",
      jobCode: "DRG",
      jobTitle: "Azure Dragoon · Frontline Vanguard",
      soulCrystal: "Soul of the Wyrm",
      jobIcon: "icon-job-drg",
      level: 64,
      expNext: "14,280",
      currentHpRatio: 0.945,
      currentMpRatio: 1.0,
      limitLabel: "Tier II · 78%",
      limitRatio: 0.78,
      primaryStat: "str",
      baseVitals: { hp: 3920, mp: 520 },
      baseStats: { str: 218, vit: 194, dex: 152, mag: 84, mnd: 106, spd: 164, lck: 128 },
      baseElements: { fire: 15, ice: -10, bolt: 20, wind: 25, earth: 0, water: 0 },
      wards: [
        { name: "Paralysis", status: "Immune", immune: true },
        { name: "Windburn", status: "Immune", immune: true },
        { name: "Poison", status: "Ward 40%", immune: false },
        { name: "Blind", status: "Ward 25%", immune: false }
      ],
      innateTrait: {
        name: "Blood of the First Wyrm",
        source: "Soul Crystal · Dragoon",
        desc: "High Jump and Lancet pierce 20% of target physical defense and restore 10% of damage as HP."
      },
      equipped: {
        rhand: "brionac-plus",
        lhand: "wyrmscale-targe",
        head: "drachen-armet",
        body: "drachen-mail",
        hands: "wyrmclaw-vambraces",
        acc: "valkyrie-earring"
      }
    },
    lyra: {
      id: "lyra",
      name: "Lyra Solis",
      jobCode: "AST",
      jobTitle: "Nocturnal Astromancer · Celestial Weaver",
      soulCrystal: "Starlight Sextant",
      jobIcon: "icon-job-ast",
      level: 63,
      expNext: "8,940",
      currentHpRatio: 0.98,
      currentMpRatio: 0.88,
      limitLabel: "Tier III · 92%",
      limitRatio: 0.92,
      primaryStat: "mag",
      baseVitals: { hp: 2840, mp: 1480 },
      baseStats: { str: 76, vit: 132, dex: 128, mag: 236, mnd: 224, spd: 172, lck: 146 },
      baseElements: { fire: 10, ice: 25, bolt: 10, wind: 15, earth: -5, water: 25 },
      wards: [
        { name: "Silence", status: "Immune", immune: true },
        { name: "Sleep", status: "Immune", immune: true },
        { name: "Doom", status: "Ward 50%", immune: false },
        { name: "Petrify", status: "Ward 30%", immune: false }
      ],
      innateTrait: {
        name: "Divination of the Seventh Heaven",
        source: "Soul Crystal · Astromancer",
        desc: "Drawing Astral cards grants surrounding allies +12% critical potency and hastens spell recast."
      },
      equipped: {
        rhand: "pleiades-rod",
        lhand: "astrolabe-chalice",
        head: "constellation-crown",
        body: "sidereal-chasuble",
        hands: "starweaver-cuffs",
        acc: "aetherflow-ring"
      }
    },
    balthier: {
      id: "balthier",
      name: "Balthier Thorne",
      jobCode: "MCH",
      jobTitle: "Sky-Corsair Machinist · Marksman",
      soulCrystal: "Skyfarer Cogwheel",
      jobIcon: "icon-job-mch",
      level: 64,
      expNext: "19,610",
      currentHpRatio: 0.91,
      currentMpRatio: 0.95,
      limitLabel: "Tier II · 64%",
      limitRatio: 0.64,
      primaryStat: "dex",
      baseVitals: { hp: 3380, mp: 780 },
      baseStats: { str: 134, vit: 158, dex: 232, mag: 118, mnd: 122, spd: 204, lck: 188 },
      baseElements: { fire: 20, ice: 0, bolt: 25, wind: 15, earth: 10, water: -10 },
      wards: [
        { name: "Blind", status: "Immune", immune: true },
        { name: "Slow", status: "Immune", immune: true },
        { name: "Confuse", status: "Ward 45%", immune: false },
        { name: "Oil", status: "Ward 35%", immune: false }
      ],
      innateTrait: {
        name: "Wildfire Overclock",
        source: "Soul Crystal · Machinist",
        desc: "Every fourth firearm round detonates an aether cartridge for guaranteed critical lightning damage."
      },
      equipped: {
        rhand: "vega-carbine",
        lhand: "aether-condenser",
        head: "corsair-tricorne",
        body: "skyfarer-brigandine",
        hands: "quickdraw-gloves",
        acc: "hermes-signet"
      }
    }
  };

  const INITIAL_ITEMS = [
    // Right Hand Weapons
    {
      id: "gae-bolg-atma",
      name: "Gae Bolg Atma",
      slot: "rhand",
      rarity: "zodiac",
      ilv: 280,
      reqLevel: 64,
      jobs: ["DRG"],
      isNew: true,
      locked: true,
      materia: ["crimson", "crimson", "filled"],
      vitals: { hp: 460, mp: 60 },
      combat: { atk: 196, def: 12, matk: 28, mdef: 18, crit: 9 },
      stats: { str: 58, vit: 34, dex: 22, spd: 18, lck: 12 },
      elements: { bolt: 15, wind: 15 },
      trait: "Wyrmfire Dive: Increases Jump critical damage by 25% and grants +15% Lightning & Wind ward.",
      lore: "Spear tempered in the heart of a storm wyrm's crystal core; hums when raised toward thunderhead clouds.",
      shards: 9,
      gilValue: 8400
    },
    {
      id: "brionac-plus",
      name: "Brionac +1",
      slot: "rhand",
      rarity: "relic",
      ilv: 260,
      reqLevel: 60,
      jobs: ["DRG"],
      isNew: false,
      locked: false,
      materia: ["crimson", "filled"],
      vitals: { hp: 340, mp: 40 },
      combat: { atk: 168, def: 8, matk: 20, mdef: 12, crit: 6 },
      stats: { str: 44, vit: 26, dex: 16, spd: 12, lck: 8 },
      elements: { bolt: 10 },
      trait: "Skysplitter: Restores 35 MP upon landing a critical thrust.",
      lore: "Twin-pronged ceremonial lance carried by Ishgardian sky-wardens along the Sea of Clouds.",
      shards: 5,
      gilValue: 4900
    },
    {
      id: "longinus-zeta",
      name: "Longinus Zeta",
      slot: "rhand",
      rarity: "zodiac",
      ilv: 295,
      reqLevel: 68,
      jobs: ["DRG"],
      isNew: false,
      locked: true,
      materia: ["crimson", "crimson", "emerald"],
      vitals: { hp: 540, mp: 80 },
      combat: { atk: 218, def: 16, matk: 34, mdef: 22, crit: 12 },
      stats: { str: 68, vit: 42, dex: 26, spd: 22, lck: 16 },
      elements: { fire: 20, wind: 15 },
      trait: "Astral Severance: Ignores elemental resistance on aerial finishers.",
      lore: "Ancient zodiac halberd sealed until its bearer's aetherial vessel attains the sixty-eighth circle.",
      shards: 12,
      gilValue: 12500
    },
    {
      id: "pleiades-rod",
      name: "Pleiades Orrery",
      slot: "rhand",
      rarity: "relic",
      ilv: 260,
      reqLevel: 60,
      jobs: ["AST"],
      isNew: false,
      locked: false,
      materia: ["filled", "emerald"],
      vitals: { hp: 210, mp: 280 },
      combat: { atk: 62, def: 10, matk: 174, mdef: 36, crit: 6 },
      stats: { mag: 48, mnd: 42, spd: 18, lck: 12 },
      elements: { ice: 10, water: 10 },
      trait: "Seven Sisters' Orbit: Reduces MP cost of barrier aspects by 12%.",
      lore: "Gilded armillary sphere whose seven counterweights revolve silently in zero-gravity harmony.",
      shards: 5,
      gilValue: 5100
    },
    {
      id: "deneb-celestial",
      name: "Deneb Atma",
      slot: "rhand",
      rarity: "zodiac",
      ilv: 280,
      reqLevel: 63,
      jobs: ["AST"],
      isNew: true,
      locked: true,
      materia: ["filled", "filled", "emerald"],
      vitals: { hp: 290, mp: 390 },
      combat: { atk: 74, def: 14, matk: 204, mdef: 48, crit: 9 },
      stats: { mag: 62, mnd: 54, spd: 24, lck: 16 },
      elements: { ice: 15, water: 15, wind: 10 },
      trait: "Luminous Horoscope: Aspect heals weave a 15% max-HP celestial ward.",
      lore: "Carved from a fallen shard of Dalmascan star-glass and bound in electrum meridian rings.",
      shards: 9,
      gilValue: 8600
    },
    {
      id: "vega-carbine",
      name: "Vega Repeater",
      slot: "rhand",
      rarity: "aetherial",
      ilv: 252,
      reqLevel: 60,
      jobs: ["MCH"],
      isNew: false,
      locked: false,
      materia: ["crimson", "emerald"],
      vitals: { hp: 250, mp: 90 },
      combat: { atk: 162, def: 6, matk: 48, mdef: 12, crit: 10 },
      stats: { dex: 44, spd: 24, lck: 20 },
      elements: { bolt: 10 },
      trait: "Twin Cylinder: +8% critical hit rate against airborne foes.",
      lore: "Bespoke Archadian wheel-lock repeater balanced for one-handed skyship boarding.",
      shards: 3,
      gilValue: 3800
    },
    {
      id: "aldebaran-prime",
      name: "Aldebaran Zeta",
      slot: "rhand",
      rarity: "zodiac",
      ilv: 282,
      reqLevel: 64,
      jobs: ["MCH"],
      isNew: true,
      locked: true,
      materia: ["crimson", "crimson", "emerald"],
      vitals: { hp: 360, mp: 140 },
      combat: { atk: 198, def: 10, matk: 66, mdef: 18, crit: 15 },
      stats: { dex: 60, spd: 32, lck: 28, vit: 18 },
      elements: { fire: 15, bolt: 15 },
      trait: "Fomalhaut Flare: Ricochet shots scorch targets and raise Speed by 14.",
      lore: "Legendary ruby-chambered longbarrel forged in Goug's deepest clockwork foundry.",
      shards: 9,
      gilValue: 8800
    },

    // Left Hand Shields & Focuses
    {
      id: "wyrmscale-targe",
      name: "Wyrmscale Targe",
      slot: "lhand",
      rarity: "aetherial",
      ilv: 250,
      reqLevel: 60,
      jobs: ["DRG"],
      isNew: false,
      locked: false,
      materia: ["emerald"],
      vitals: { hp: 240, mp: 20 },
      combat: { atk: 12, def: 58, matk: 0, mdef: 38, crit: 2 },
      stats: { str: 14, vit: 24, dex: 8 },
      elements: { fire: 10 },
      trait: "Scale Deflection: Parries reduce incoming physical burst by 15%.",
      lore: "Light buckler laminated from shed drake-ridge plates so aerial balance stays uncompromised.",
      shards: 3,
      gilValue: 2900
    },
    {
      id: "aegis-of-halone",
      name: "Aegis of Halone",
      slot: "lhand",
      rarity: "relic",
      ilv: 272,
      reqLevel: 63,
      jobs: ["DRG", "MCH"],
      isNew: true,
      locked: false,
      materia: ["emerald", "filled"],
      vitals: { hp: 360, mp: 50 },
      combat: { atk: 20, def: 78, matk: 10, mdef: 56, crit: 4 },
      stats: { str: 22, vit: 36, dex: 16, spd: 8 },
      elements: { ice: 20, bolt: 10 },
      trait: "Glacier Bastion: Converts 10% of mitigated damage into Limit Gauge charge.",
      lore: "Crested ceremonial buckler of the Fury's First Lance, rimed in eternal Coerthas frost.",
      shards: 6,
      gilValue: 5400
    },
    {
      id: "astrolabe-chalice",
      name: "Astrolabe Chalice",
      slot: "lhand",
      rarity: "aetherial",
      ilv: 250,
      reqLevel: 60,
      jobs: ["AST"],
      isNew: false,
      locked: false,
      materia: ["filled"],
      vitals: { hp: 140, mp: 190 },
      combat: { atk: 0, def: 28, matk: 44, mdef: 62, crit: 3 },
      stats: { mag: 22, mnd: 26, lck: 10 },
      elements: { water: 15 },
      trait: "Tidal Reservoir: Regenerates 2% MP at the end of every turn.",
      lore: "Silvered divination vessel filled with luminescent Sharlayan astral dew.",
      shards: 3,
      gilValue: 2800
    },
    {
      id: "aether-condenser",
      name: "Aether Condenser",
      slot: "lhand",
      rarity: "relic",
      ilv: 264,
      reqLevel: 62,
      jobs: ["MCH", "AST"],
      isNew: false,
      locked: false,
      materia: ["crimson", "filled"],
      vitals: { hp: 210, mp: 160 },
      combat: { atk: 28, def: 36, matk: 52, mdef: 48, crit: 7 },
      stats: { dex: 24, mag: 24, spd: 16, lck: 14 },
      elements: { bolt: 15, wind: 10 },
      trait: "Arcane Dynamo: Stores surplus static to boost critical rate by +7.",
      lore: "Pocket-sized brass ley-capacitor worn on the off-hand belt.",
      shards: 5,
      gilValue: 4300
    },

    // Headgear
    {
      id: "drachen-armet",
      name: "Drachen Armet",
      slot: "head",
      rarity: "relic",
      ilv: 260,
      reqLevel: 60,
      jobs: ["DRG"],
      isNew: false,
      locked: false,
      materia: ["crimson", "emerald"],
      vitals: { hp: 280, mp: 40 },
      combat: { atk: 24, def: 64, matk: 8, mdef: 44, crit: 5 },
      stats: { str: 26, vit: 24, dex: 14, spd: 10 },
      elements: { wind: 10 },
      trait: "Lancet Visor: Extends Jump targeting range and raises accuracy.",
      lore: "Swept-horn dragoon visor shaped to slice crosswinds during terminal dives.",
      shards: 4,
      gilValue: 3900
    },
    {
      id: "constellation-crown",
      name: "Crown of Light",
      slot: "head",
      rarity: "relic",
      ilv: 268,
      reqLevel: 62,
      jobs: ["DRG", "AST", "MCH"],
      isNew: false,
      locked: false,
      materia: ["filled", "emerald"],
      vitals: { hp: 310, mp: 140 },
      combat: { atk: 28, def: 68, matk: 36, mdef: 72, crit: 6 },
      stats: { str: 28, vit: 26, dex: 24, mag: 32, mnd: 30, spd: 14 },
      elements: { fire: 10, ice: 10, bolt: 10 },
      trait: "Tri-Elemental Halo: Balances Astral and Umbral wards by +10%.",
      lore: "Circlet of electrum rays worn by envoys of the Crystal Tower.",
      shards: 6,
      gilValue: 5200
    },
    {
      id: "corsair-tricorne",
      name: "Corsair Tricorne",
      slot: "head",
      rarity: "common",
      ilv: 242,
      reqLevel: 58,
      jobs: ["MCH", "DRG"],
      isNew: false,
      locked: false,
      materia: ["emerald"],
      vitals: { hp: 190, mp: 50 },
      combat: { atk: 18, def: 46, matk: 10, mdef: 38, crit: 6 },
      stats: { dex: 22, spd: 16, lck: 16 },
      elements: { wind: 10 },
      trait: "Tailwind Plume: Grants +16 Speed on opening initiative.",
      lore: "Salt-weathered sky-pirate hat pinned with a cloudkin primary feather.",
      shards: 2,
      gilValue: 1850
    },

    // Body Armor
    {
      id: "drachen-mail",
      name: "Drachen Mail",
      slot: "body",
      rarity: "relic",
      ilv: 262,
      reqLevel: 60,
      jobs: ["DRG"],
      isNew: false,
      locked: false,
      materia: ["crimson", "emerald"],
      vitals: { hp: 520, mp: 50 },
      combat: { atk: 34, def: 112, matk: 10, mdef: 74, crit: 5 },
      stats: { str: 38, vit: 42, dex: 16, spd: 12 },
      elements: { fire: 15, bolt: 10 },
      trait: "Wyrmblood Cuirass: Reduces dragon-breath & fire damage by 15%.",
      lore: "Fluted cobalt-steel cuirass articulated at the ribs for high-altitude acrobatics.",
      shards: 5,
      gilValue: 5600
    },
    {
      id: "maximilian-plate",
      name: "Maximilian",
      slot: "body",
      rarity: "zodiac",
      ilv: 284,
      reqLevel: 64,
      jobs: ["DRG", "MCH"],
      isNew: true,
      locked: false,
      materia: ["crimson", "emerald", "filled"],
      vitals: { hp: 660, mp: 90 },
      combat: { atk: 46, def: 136, matk: 18, mdef: 96, crit: 8 },
      stats: { str: 48, vit: 54, dex: 36, spd: 20, lck: 14 },
      elements: { fire: 15, earth: 20, bolt: 15 },
      trait: "Imperial Aegis: Grants unwavering poise and +20% Earth & Fire resistance.",
      lore: "Masterwork Archadian Judge-Magister harness forged from meteoric mythril.",
      shards: 10,
      gilValue: 9600
    },
    {
      id: "sidereal-chasuble",
      name: "Sidereal Chasuble",
      slot: "body",
      rarity: "relic",
      ilv: 264,
      reqLevel: 61,
      jobs: ["AST"],
      isNew: false,
      locked: false,
      materia: ["filled", "filled"],
      vitals: { hp: 360, mp: 260 },
      combat: { atk: 10, def: 74, matk: 52, mdef: 118, crit: 5 },
      stats: { vit: 28, mag: 46, mnd: 44, spd: 16 },
      elements: { ice: 15, water: 15 },
      trait: "Nocturnal Weave: Increases spell haste and elemental ward potency.",
      lore: "Midnight-lapis vestments embroidered with silver zodiacal declinations.",
      shards: 5,
      gilValue: 5400
    },
    {
      id: "skyfarer-brigandine",
      name: "Skyfarer Coat",
      slot: "body",
      rarity: "aetherial",
      ilv: 254,
      reqLevel: 60,
      jobs: ["MCH"],
      isNew: false,
      locked: false,
      materia: ["crimson", "emerald"],
      vitals: { hp: 410, mp: 90 },
      combat: { atk: 30, def: 88, matk: 18, mdef: 76, crit: 8 },
      stats: { vit: 30, dex: 38, spd: 24, lck: 20 },
      elements: { wind: 15 },
      trait: "Slipstream Lining: Evading an attack restores 5% Limit Gauge.",
      lore: "Buff-leather longcoat reinforced with concealed titanium brigandine plates.",
      shards: 3,
      gilValue: 4100
    },

    // Hands
    {
      id: "wyrmclaw-vambraces",
      name: "Wyrmclaw Gauntlets",
      slot: "hands",
      rarity: "aetherial",
      ilv: 252,
      reqLevel: 60,
      jobs: ["DRG"],
      isNew: false,
      locked: false,
      materia: ["crimson"],
      vitals: { hp: 210, mp: 30 },
      combat: { atk: 22, def: 52, matk: 6, mdef: 34, crit: 4 },
      stats: { str: 22, vit: 18, dex: 16 },
      elements: { fire: 5 },
      trait: "Iron Grip: Prevents weapon disarm and knockback.",
      lore: "Taloned gauntlets engineered to anchor spear-shafts during supersonic descent.",
      shards: 3,
      gilValue: 2700
    },
    {
      id: "genji-gloves",
      name: "Genji Gloves",
      slot: "hands",
      rarity: "zodiac",
      ilv: 280,
      reqLevel: 64,
      jobs: ["DRG", "MCH", "AST"],
      isNew: true,
      locked: true,
      materia: ["crimson", "emerald"],
      vitals: { hp: 310, mp: 80 },
      combat: { atk: 36, def: 68, matk: 32, mdef: 58, crit: 11 },
      stats: { str: 32, vit: 24, dex: 34, mag: 28, spd: 22, lck: 18 },
      elements: { bolt: 10, wind: 10 },
      trait: "Master Bladework: Multi-hit techniques gain a 20% chance to strike twice.",
      lore: "Lacquer-and-electrum war gauntlets recovered from an eastern rift-bridge.",
      shards: 9,
      gilValue: 8200
    },
    {
      id: "starweaver-cuffs",
      name: "Starweaver Cuffs",
      slot: "hands",
      rarity: "aetherial",
      ilv: 252,
      reqLevel: 60,
      jobs: ["AST"],
      isNew: false,
      locked: false,
      materia: ["filled"],
      vitals: { hp: 160, mp: 140 },
      combat: { atk: 4, def: 38, matk: 30, mdef: 60, crit: 4 },
      stats: { mag: 26, mnd: 24, spd: 12 },
      elements: { ice: 10 },
      trait: "Sleight of Arcana: Card redraw cooldown shortened by 3 seconds.",
      lore: "Silk wrist-guards threaded with conductive mythril filament.",
      shards: 3,
      gilValue: 2600
    },
    {
      id: "quickdraw-gloves",
      name: "Quickdraw Fingerless",
      slot: "hands",
      rarity: "common",
      ilv: 244,
      reqLevel: 58,
      jobs: ["MCH"],
      isNew: false,
      locked: false,
      materia: ["emerald"],
      vitals: { hp: 170, mp: 40 },
      combat: { atk: 18, def: 40, matk: 8, mdef: 36, crit: 7 },
      stats: { dex: 24, spd: 18, lck: 14 },
      elements: { earth: 5 },
      trait: "Hair Trigger: Reload actions never suffer interruption.",
      lore: "Oiled coeurl-hide shooting gloves worn smooth at the trigger knuckle.",
      shards: 2,
      gilValue: 1700
    },

    // Accessories
    {
      id: "valkyrie-earring",
      name: "Valkyrie Earring",
      slot: "acc",
      rarity: "common",
      ilv: 245,
      reqLevel: 58,
      jobs: ["DRG", "AST", "MCH"],
      isNew: false,
      locked: false,
      materia: ["crimson"],
      vitals: { hp: 140, mp: 40 },
      combat: { atk: 20, def: 10, matk: 16, mdef: 14, crit: 4 },
      stats: { str: 18, dex: 14, spd: 10 },
      elements: { bolt: 10 },
      trait: "Stormward Charm: +10% Lightning ward.",
      lore: "Winged silver ear-cuff blessed by Coerthan sky-sentries.",
      shards: 2,
      gilValue: 1950
    },
    {
      id: "ribbon-of-light",
      name: "Ribbon of Dawn",
      slot: "acc",
      rarity: "zodiac",
      ilv: 285,
      reqLevel: 64,
      jobs: ["DRG", "AST", "MCH"],
      isNew: true,
      locked: true,
      materia: ["filled", "emerald"],
      vitals: { hp: 280, mp: 180 },
      combat: { atk: 28, def: 28, matk: 34, mdef: 44, crit: 8 },
      stats: { str: 24, vit: 26, dex: 24, mag: 28, mnd: 30, spd: 22, lck: 26 },
      elements: { fire: 15, ice: 15, bolt: 15, wind: 15, earth: 15, water: 15 },
      trait: "Sovereign Ward: Grants +15% all-element ward and immunity to Silence & Toad.",
      lore: "Woven from dawn-lit aether silk; a treasured heirloom across every crystal era.",
      shards: 10,
      gilValue: 9900
    },
    {
      id: "aetherflow-ring",
      name: "Aetherflow Band",
      slot: "acc",
      rarity: "aetherial",
      ilv: 256,
      reqLevel: 60,
      jobs: ["AST", "MCH"],
      isNew: false,
      locked: false,
      materia: ["filled"],
      vitals: { hp: 120, mp: 210 },
      combat: { atk: 8, def: 12, matk: 32, mdef: 30, crit: 5 },
      stats: { mag: 26, mnd: 24, lck: 12 },
      elements: { water: 15 },
      trait: "Leyline Conduit: Expands maximum MP by +210.",
      lore: "Lapis signet channelled with steady cerulean ley-currents.",
      shards: 3,
      gilValue: 3100
    },
    {
      id: "hermes-signet",
      name: "Hermes Sandals Charm",
      slot: "acc",
      rarity: "relic",
      ilv: 268,
      reqLevel: 62,
      jobs: ["DRG", "AST", "MCH"],
      isNew: false,
      locked: false,
      materia: ["emerald", "emerald"],
      vitals: { hp: 200, mp: 90 },
      combat: { atk: 24, def: 18, matk: 20, mdef: 22, crit: 9 },
      stats: { str: 16, dex: 24, spd: 34, lck: 20 },
      elements: { wind: 20 },
      trait: "Auto-Haste Pulse: Raises Speed by +34 and turn readiness.",
      lore: "Miniature winged talisman cast in Dalmascan electrum.",
      shards: 6,
      gilValue: 6100
    }
  ];

  // Application State
  const state = {
    activeCharId: "caelum",
    selectedSlot: "all", // Opens on fullest useful view (Game UI rule)
    focusedEquipSlot: "rhand",
    selectedItemId: "gae-bolg-atma",
    hoveredItemId: null,
    searchQuery: "",
    sortBy: "ilv",
    activeStatsTab: "attributes",
    theme: "dark",
    colorblindPalette: false,
    gil: 148920,
    shards: 34,
    items: INITIAL_ITEMS.map((item) => ({ ...item })),
    lastDismantled: null,
    modalMode: null, // "dismantle" | "optimize"
    pendingOptimizeSwaps: []
  };

  // DOM References
  const dom = {
    root: document.documentElement,
    partyTablist: document.getElementById("party-tablist"),
    gilAmount: document.getElementById("gil-amount"),
    shardAmount: document.getElementById("shard-amount"),
    btnPalette: document.getElementById("btn-palette"),
    paletteLabel: document.getElementById("palette-label"),
    btnTheme: document.getElementById("btn-theme"),
    themeLabel: document.getElementById("theme-label"),
    btnOptimize: document.getElementById("btn-optimize"),

    vesselSoul: document.getElementById("vessel-soul"),
    heroJobIcon: document.getElementById("hero-job-icon"),
    heroName: document.getElementById("hero-name"),
    heroJob: document.getElementById("hero-job"),
    heroLevel: document.getElementById("hero-level"),
    heroIlv: document.getElementById("hero-ilv"),
    vitalHpText: document.getElementById("vital-hp-text"),
    vitalHpDelta: document.getElementById("vital-hp-delta"),
    vitalHpBar: document.getElementById("vital-hp-bar"),
    vitalMpText: document.getElementById("vital-mp-text"),
    vitalMpDelta: document.getElementById("vital-mp-delta"),
    vitalMpBar: document.getElementById("vital-mp-bar"),
    vitalLbText: document.getElementById("vital-lb-text"),
    vitalLbBar: document.getElementById("vital-lb-bar"),
    materiaSummary: document.getElementById("materia-summary"),
    equipSlotList: document.getElementById("equip-slot-list"),

    armoryCount: document.getElementById("armory-count"),
    slotFilterTabs: document.getElementById("slot-filter-tabs"),
    armorySearch: document.getElementById("armory-search"),
    armorySearchClear: document.getElementById("armory-search-clear"),
    armorySort: document.getElementById("armory-sort"),
    armoryList: document.getElementById("armory-list"),
    itemInspector: document.getElementById("item-inspector"),

    expNext: document.getElementById("exp-next"),
    previewBanner: document.getElementById("preview-banner"),
    previewBannerText: document.getElementById("preview-banner-text"),
    previewBannerSlot: document.getElementById("preview-banner-slot"),
    statsTablist: document.getElementById("stats-tablist"),
    viewAttributes: document.getElementById("view-attributes"),
    viewAffinities: document.getElementById("view-affinities"),
    viewTraits: document.getElementById("view-traits"),
    combatPillars: document.getElementById("combat-pillars"),
    coreStatRows: document.getElementById("core-stat-rows"),
    affinityGrid: document.getElementById("affinity-grid"),
    wardList: document.getElementById("ward-list"),
    traitList: document.getElementById("trait-list"),

    confirmModal: document.getElementById("confirm-modal"),
    modalTitle: document.getElementById("modal-title"),
    modalDesc: document.getElementById("modal-desc"),
    modalSummary: document.getElementById("modal-summary"),
    modalCancel: document.getElementById("modal-cancel"),
    modalConfirm: document.getElementById("modal-confirm"),

    undoToast: document.getElementById("undo-toast"),
    toastMessage: document.getElementById("toast-message"),
    toastUndo: document.getElementById("toast-undo")
  };

  let toastTimer = null;
  let lastTriggerEl = null;

  // Helpers
  function formatNum(n) {
    return Number(n).toLocaleString("en-US");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getActiveChar() {
    return CHARACTERS[state.activeCharId];
  }

  function getItemById(id) {
    return state.items.find((it) => it.id === id) || null;
  }

  function getSlotMeta(slotId) {
    return SLOTS.find((s) => s.id === slotId) || SLOTS[0];
  }

  function findItemOwner(itemId) {
    for (const char of Object.values(CHARACTERS)) {
      for (const [slotId, eqId] of Object.entries(char.equipped)) {
        if (eqId === itemId) {
          return { char, slotId };
        }
      }
    }
    return null;
  }

  function getCompatibility(item, char) {
    if (!item.jobs.includes(char.jobCode)) {
      const compatibleNames = Object.values(CHARACTERS)
        .filter((c) => item.jobs.includes(c.jobCode))
        .map((c) => `${c.name} (${c.jobCode})`)
        .join(" or ");
      return {
        canEquip: false,
        reason: `Requires ${item.jobs.join("/")} · Equip on ${compatibleNames}`
      };
    }
    if (char.level < item.reqLevel) {
      const diff = item.reqLevel - char.level;
      return {
        canEquip: false,
        reason: `Requires Level ${item.reqLevel} (${diff} more ${diff === 1 ? "level" : "levels"} needed)`
      };
    }
    const owner = findItemOwner(item.id);
    if (owner && owner.char.id !== char.id) {
      return {
        canEquip: true,
        transferNote: `Currently equipped by ${owner.char.name}`
      };
    }
    return { canEquip: true, reason: "" };
  }

  function computeTotalsForLoadout(char, equippedMap) {
    const totals = {
      hp: char.baseVitals.hp,
      mp: char.baseVitals.mp,
      atk: Math.round(char.baseStats.str * 1.35 + char.baseStats.dex * 0.65),
      def: Math.round(char.baseStats.vit * 1.25),
      matk: Math.round(char.baseStats.mag * 1.45 + char.baseStats.mnd * 0.4),
      mdef: Math.round(char.baseStats.mnd * 1.2 + char.baseStats.vit * 0.45),
      crit: Math.round(8 + char.baseStats.lck * 0.08 + char.baseStats.dex * 0.04),
      eva: Math.round(6 + char.baseStats.spd * 0.09 + char.baseStats.lck * 0.04),
      stats: { ...char.baseStats },
      elements: { ...char.baseElements },
      ilvSum: 0,
      materiaCount: 0,
      traits: [char.innateTrait]
    };

    for (const slot of SLOTS) {
      const itemId = equippedMap[slot.id];
      const item = itemId ? getItemById(itemId) : null;
      if (!item) continue;

      totals.ilvSum += item.ilv;
      totals.materiaCount += item.materia.length;
      totals.hp += item.vitals.hp || 0;
      totals.mp += item.vitals.mp || 0;
      totals.atk += item.combat.atk || 0;
      totals.def += item.combat.def || 0;
      totals.matk += item.combat.matk || 0;
      totals.mdef += item.combat.mdef || 0;
      totals.crit += item.combat.crit || 0;

      for (const stat of CORE_STATS) {
        const bonus = item.stats[stat.key] || 0;
        totals.stats[stat.key] += bonus;
      }

      // Secondary stat scaling from gear attributes
      totals.atk += Math.round((item.stats.str || 0) * 0.5 + (item.stats.dex || 0) * 0.35);
      totals.def += Math.round((item.stats.vit || 0) * 0.4);
      totals.matk += Math.round((item.stats.mag || 0) * 0.55);
      totals.mdef += Math.round((item.stats.mnd || 0) * 0.45);
      totals.eva += Math.round((item.stats.spd || 0) * 0.18);

      if (item.elements) {
        for (const el of ELEMENTS) {
          totals.elements[el.key] += item.elements[el.key] || 0;
        }
      }

      if (item.trait) {
        const splitIdx = item.trait.indexOf(":");
        totals.traits.push({
          name: splitIdx > -1 ? item.trait.slice(0, splitIdx) : item.name,
          source: `${slot.label} · ${item.name}`,
          desc: splitIdx > -1 ? item.trait.slice(splitIdx + 1).trim() : item.trait
        });
      }
    }

    totals.avgIlv = Math.round(totals.ilvSum / SLOTS.length);
    return totals;
  }

  function scoreItemForChar(item, char) {
    const primary = char.primaryStat;
    const primaryBonus = (item.stats[primary] || 0) * 3.2;
    const atkWeight = primary === "mag" ? (item.combat.matk || 0) * 1.9 : (item.combat.atk || 0) * 1.9;
    const defWeight = (item.combat.def || 0) * 0.8 + (item.combat.mdef || 0) * 0.8;
    const vitBonus = (item.stats.vit || 0) * 1.1 + (item.stats.spd || 0) * 1.2 + (item.combat.crit || 0) * 2.5;
    return Math.round(item.ilv * 1.5 + primaryBonus + atkWeight + defWeight + vitBonus);
  }

  function getPreviewTargetItem(char) {
    const candidateId = state.hoveredItemId || state.selectedItemId;
    if (!candidateId) return null;
    const item = getItemById(candidateId);
    if (!item) return null;
    if (char.equipped[item.slot] === item.id) return null;
    const compat = getCompatibility(item, char);
    if (!compat.canEquip) return null;
    return item;
  }

  function renderDeltaMarkup(diff, suffix = "") {
    if (!diff || diff === 0) {
      return `<span class="stat-delta stat-delta--even">—</span>`;
    }
    if (diff > 0) {
      return `<span class="stat-delta stat-delta--up">▲ +${formatNum(diff)}${suffix}</span>`;
    }
    return `<span class="stat-delta stat-delta--down">▼ ${formatNum(diff)}${suffix}</span>`;
  }

  function renderMateriaPips(materiaList) {
    if (!materiaList || materiaList.length === 0) return "";
    const dots = materiaList
      .map((type) => {
        const mod =
          type === "crimson"
            ? "materia-pips__dot--crimson"
            : type === "emerald"
              ? "materia-pips__dot--emerald"
              : "materia-pips__dot--filled";
        return `<span class="materia-pips__dot ${mod}"></span>`;
      })
      .join("");
    return `<span class="materia-pips" aria-label="${materiaList.length} linked Materia">${dots}</span>`;
  }

  // Renderers
  function renderTopBar() {
    dom.gilAmount.textContent = formatNum(state.gil);
    dom.shardAmount.textContent = formatNum(state.shards);

    const tabs = dom.partyTablist.querySelectorAll("[role='tab']");
    tabs.forEach((tab) => {
      const isSelected = tab.dataset.charId === state.activeCharId;
      tab.classList.toggle("is-selected", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    dom.btnPalette.classList.toggle("is-active", state.colorblindPalette);
    dom.btnPalette.setAttribute("aria-pressed", String(state.colorblindPalette));
    dom.paletteLabel.textContent = state.colorblindPalette ? "Rarity: Colorblind-Safe" : "Rarity: Standard";

    const isLight = state.theme === "light";
    dom.btnTheme.classList.toggle("is-active", isLight);
    dom.btnTheme.setAttribute("aria-pressed", String(isLight));
    dom.themeLabel.textContent = isLight ? "Lapis Dark" : "Archive Light";
  }

  function renderVesselAndSlots(char, currentTotals, previewTotals) {
    dom.vesselSoul.textContent = char.soulCrystal;
    dom.heroJobIcon.setAttribute("href", `#${char.jobIcon}`);
    dom.heroName.textContent = char.name;
    dom.heroJob.textContent = char.jobTitle;
    dom.heroLevel.textContent = `Lv. ${char.level}`;
    dom.heroIlv.textContent = `Avg iLv ${currentTotals.avgIlv}`;

    const curHp = Math.round(currentTotals.hp * char.currentHpRatio);
    const curMp = Math.round(currentTotals.mp * char.currentMpRatio);
    dom.vitalHpText.textContent = `${formatNum(curHp)} / ${formatNum(currentTotals.hp)}`;
    dom.vitalMpText.textContent = `${formatNum(curMp)} / ${formatNum(currentTotals.mp)}`;
    dom.vitalHpBar.style.setProperty("--meter-scale", String(char.currentHpRatio));
    dom.vitalMpBar.style.setProperty("--meter-scale", String(char.currentMpRatio));
    dom.vitalLbText.textContent = char.limitLabel;
    dom.vitalLbBar.style.setProperty("--meter-scale", String(char.limitRatio));

    const hpDiff = previewTotals ? previewTotals.hp - currentTotals.hp : 0;
    const mpDiff = previewTotals ? previewTotals.mp - currentTotals.mp : 0;
    dom.vitalHpDelta.className =
      hpDiff > 0 ? "stat-delta stat-delta--up" : hpDiff < 0 ? "stat-delta stat-delta--down" : "stat-delta stat-delta--even";
    dom.vitalHpDelta.textContent = hpDiff > 0 ? `▲ +${hpDiff}` : hpDiff < 0 ? `▼ ${hpDiff}` : "";

    dom.vitalMpDelta.className =
      mpDiff > 0 ? "stat-delta stat-delta--up" : mpDiff < 0 ? "stat-delta stat-delta--down" : "stat-delta stat-delta--even";
    dom.vitalMpDelta.textContent = mpDiff > 0 ? `▲ +${mpDiff}` : mpDiff < 0 ? `▼ ${mpDiff}` : "";

    dom.materiaSummary.textContent = `${currentTotals.materiaCount} Materia Resonances`;

    const slotsHtml = SLOTS.map((slot, idx) => {
      const eqId = char.equipped[slot.id];
      const item = eqId ? getItemById(eqId) : null;
      const isSelected =
        state.selectedSlot === slot.id || (state.selectedSlot === "all" && state.focusedEquipSlot === slot.id);
      const rarityMeta = item ? RARITY_META[item.rarity] : null;

      return `
        <button
          class="equip-slot${isSelected ? " is-selected" : ""}"
          type="button"
          role="option"
          aria-selected="${isSelected}"
          tabindex="${isSelected || (idx === 0 && !state.focusedEquipSlot) ? 0 : -1}"
          data-slot-id="${slot.id}"
          data-equipped-id="${item ? item.id : ""}"
        >
          <span class="equip-slot__icon" aria-hidden="true">
            <svg class="ui-icon"><use href="#${slot.icon}"></use></svg>
          </span>
          <span class="equip-slot__body">
            <span class="equip-slot__label">${escapeHtml(slot.label)}</span>
            ${
              item
                ? `<span class="equip-slot__name">${escapeHtml(item.name)}</span>`
                : `<span class="equip-slot__empty">Empty Vessel Slot</span>`
            }
          </span>
          <span class="equip-slot__aside">
            ${
              item
                ? `<span class="ui-badge ui-badge--${item.rarity}">
                     <svg class="ui-icon ui-icon--sm"><use href="#${rarityMeta.icon}"></use></svg>
                     <span>${escapeHtml(rarityMeta.label)}</span>
                   </span>
                   <span class="layout-cluster">
                     ${renderMateriaPips(item.materia)}
                     <span class="equip-slot__ilv">iLv ${item.ilv}</span>
                   </span>`
                : `<span class="equip-slot__ilv">Assign →</span>`
            }
          </span>
        </button>
      `;
    }).join("");

    dom.equipSlotList.innerHTML = slotsHtml;
  }

  function getFilteredItems(char) {
    const query = state.searchQuery.trim().toLowerCase();

    const filtered = state.items.filter((item) => {
      if (state.selectedSlot !== "all" && item.slot !== state.selectedSlot) {
        return false;
      }
      if (!query) return true;
      const slotLabel = getSlotMeta(item.slot).label.toLowerCase();
      const rarityLabel = RARITY_META[item.rarity].label.toLowerCase();
      return (
        item.name.toLowerCase().includes(query) ||
        slotLabel.includes(query) ||
        rarityLabel.includes(query) ||
        (item.trait && item.trait.toLowerCase().includes(query)) ||
        item.jobs.join(" ").toLowerCase().includes(query)
      );
    });

    filtered.sort((a, b) => {
      if (state.sortBy === "rarity") {
        const rDiff = RARITY_META[b.rarity].rank - RARITY_META[a.rarity].rank;
        return rDiff !== 0 ? rDiff : b.ilv - a.ilv;
      }
      if (state.sortBy === "power") {
        return scoreItemForChar(b, char) - scoreItemForChar(a, char);
      }
      if (state.sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      return b.ilv - a.ilv;
    });

    return filtered;
  }

  function renderArmory(char) {
    // Update slot filter tabs with counts
    const filterBtns = dom.slotFilterTabs.querySelectorAll("[role='tab']");
    filterBtns.forEach((btn) => {
      const slotKey = btn.dataset.slot;
      const count =
        slotKey === "all" ? state.items.length : state.items.filter((i) => i.slot === slotKey).length;
      const baseLabel = slotKey === "all" ? "All" : getSlotMeta(slotKey).label;
      btn.textContent = `${baseLabel} (${count})`;
      const isSelected = state.selectedSlot === slotKey;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
      btn.tabIndex = isSelected ? 0 : -1;
    });

    dom.armorySearchClear.classList.toggle("is-hidden", state.searchQuery.length === 0);

    const visibleItems = getFilteredItems(char);
    dom.armoryCount.textContent = `${visibleItems.length} of ${state.items.length} Armaments`;

    // Keep selectedItemId valid within visible items when possible
    if (visibleItems.length > 0 && !visibleItems.some((i) => i.id === state.selectedItemId)) {
      state.selectedItemId = visibleItems[0].id;
    }

    if (visibleItems.length === 0) {
      dom.armoryList.innerHTML = `
        <div class="armory-empty">
          <h3 class="armory-empty__title">No armaments match that filter</h3>
          <p class="armory-empty__copy">
            Clear your search phrase or switch back to All Armaments to compare compatible equipment for ${escapeHtml(char.name)}.
          </p>
          <button class="ui-button" type="button" id="btn-reset-filters">Show All Armaments</button>
        </div>
      `;
      const resetBtn = document.getElementById("btn-reset-filters");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.selectedSlot = "all";
          state.searchQuery = "";
          dom.armorySearch.value = "";
          renderAll();
        });
      }
      renderInspector(char, null);
      return;
    }

    const listHtml = visibleItems
      .map((item, idx) => {
        const slotMeta = getSlotMeta(item.slot);
        const rarityMeta = RARITY_META[item.rarity];
        const compat = getCompatibility(item, char);
        const owner = findItemOwner(item.id);
        const isEquippedHere = char.equipped[item.slot] === item.id;
        const isSelected = state.selectedItemId === item.id;

        // Compute primary quick delta against currently equipped item in that slot
        const currentInSlotId = char.equipped[item.slot];
        const currentInSlot = currentInSlotId ? getItemById(currentInSlotId) : null;
        const metricKey = char.primaryStat === "mag" ? "matk" : "atk";
        const metricLabel = char.primaryStat === "mag" ? " MAG" : " ATK";
        const itemPower = (item.combat[metricKey] || 0) + Math.round((item.stats[char.primaryStat] || 0) * 0.5);
        const curPower = currentInSlot
          ? (currentInSlot.combat[metricKey] || 0) + Math.round((currentInSlot.stats[char.primaryStat] || 0) * 0.5)
          : 0;
        const powerDelta = itemPower - curPower;

        const rowClasses = ["armory-item"];
        if (isSelected) rowClasses.push("is-selected");
        else if (!compat.canEquip) rowClasses.push("is-locked");

        return `
          <button
            class="${rowClasses.join(" ")}"
            type="button"
            role="option"
            aria-selected="${isSelected}"
            tabindex="${isSelected || idx === 0 ? 0 : -1}"
            data-item-id="${item.id}"
          >
            <span class="armory-item__icon armory-item__icon--${item.rarity}" aria-hidden="true">
              <svg class="ui-icon"><use href="#${slotMeta.icon}"></use></svg>
            </span>
            <span class="armory-item__main">
              <span class="armory-item__title-row">
                <span class="armory-item__name">${escapeHtml(item.name)}</span>
                ${isEquippedHere ? `<span class="ui-badge ui-badge--equipped">EQP</span>` : ""}
                ${
                  !isEquippedHere && owner
                    ? `<span class="ui-badge ui-badge--common">${escapeHtml(owner.char.jobCode)}</span>`
                    : ""
                }
                ${item.isNew && !isEquippedHere ? `<span class="ui-badge ui-badge--new">New</span>` : ""}
                ${
                  item.locked
                    ? `<span class="ui-badge ui-badge--common" aria-label="Protected from dismantle">
                         <svg class="ui-icon ui-icon--sm"><use href="#icon-lock"></use></svg>
                         <span>Sealed</span>
                       </span>`
                    : ""
                }
              </span>
              <span class="armory-item__sub">
                <span>${escapeHtml(slotMeta.label)}</span>
                <span>·</span>
                <span class="ui-badge ui-badge--${item.rarity}">
                  <svg class="ui-icon ui-icon--sm"><use href="#${rarityMeta.icon}"></use></svg>
                  <span>${escapeHtml(rarityMeta.label)}</span>
                </span>
                ${renderMateriaPips(item.materia)}
              </span>
              ${
                !compat.canEquip
                  ? `<span class="armory-item__reason">
                       <svg class="ui-icon ui-icon--sm"><use href="#icon-lock"></use></svg>
                       <span>${escapeHtml(compat.reason)}</span>
                     </span>`
                  : compat.transferNote
                    ? `<span class="armory-item__sub">${escapeHtml(compat.transferNote)}</span>`
                    : ""
              }
            </span>
            <span class="armory-item__metrics">
              <span class="armory-item__ilv">iLv ${item.ilv}</span>
              ${
                isEquippedHere
                  ? `<span class="stat-delta stat-delta--even">Equipped</span>`
                  : compat.canEquip
                    ? renderDeltaMarkup(powerDelta, metricLabel)
                    : `<span class="ui-badge ui-badge--locked">Locked</span>`
              }
            </span>
          </button>
        `;
      })
      .join("");

    dom.armoryList.innerHTML = listHtml;

    const inspectedItem = getItemById(state.selectedItemId);
    renderInspector(char, inspectedItem);
  }

  function renderInspector(char, item) {
    if (!item) {
      dom.itemInspector.innerHTML = `
        <div class="item-inspector__header">
          <h3 class="item-inspector__title">Select an Armament</h3>
        </div>
        <p class="item-inspector__lore">Choose any equipment slot or armory row to inspect passive resonances and live stat projections.</p>
      `;
      return;
    }

    const slotMeta = getSlotMeta(item.slot);
    const rarityMeta = RARITY_META[item.rarity];
    const compat = getCompatibility(item, char);
    const owner = findItemOwner(item.id);
    const isEquippedHere = char.equipped[item.slot] === item.id;
    const replacedId = char.equipped[item.slot];
    const replacedItem = replacedId ? getItemById(replacedId) : null;

    // Build delta chips comparing `item` vs `replacedItem`
    const testMap = { ...char.equipped, [item.slot]: item.id };
    const baseTotals = computeTotalsForLoadout(char, char.equipped);
    const nextTotals = computeTotalsForLoadout(char, testMap);

    const keyComparisons = [
      { label: "ATK", diff: nextTotals.atk - baseTotals.atk },
      { label: "DEF", diff: nextTotals.def - baseTotals.def },
      { label: "MAG", diff: nextTotals.matk - baseTotals.matk },
      { label: "MDEF", diff: nextTotals.mdef - baseTotals.mdef },
      { label: "HP", diff: nextTotals.hp - baseTotals.hp },
      { label: "SPD", diff: nextTotals.stats.spd - baseTotals.stats.spd }
    ].filter((entry) => entry.diff !== 0);

    let replaceLine = "";
    if (isEquippedHere) {
      replaceLine = `Equipped in <span class="item-inspector__replace-target">${escapeHtml(slotMeta.label)}</span> on ${escapeHtml(char.name)}`;
    } else if (replacedItem) {
      replaceLine = `Replaces <span class="item-inspector__replace-target">${escapeHtml(replacedItem.name)}</span> in ${escapeHtml(slotMeta.label)}`;
    } else {
      replaceLine = `Equips into empty <span class="item-inspector__replace-target">${escapeHtml(slotMeta.label)}</span>`;
    }

    // Primary button state & copy (always Verb + Object, never generic)
    let primaryBtnHtml = "";
    if (isEquippedHere) {
      const canUnequip = item.slot !== "rhand"; // Main weapon stays armed per FF job crystal rules
      primaryBtnHtml = canUnequip
        ? `<button class="ui-button" type="button" id="btn-equip-action">Unequip ${escapeHtml(item.name)}</button>`
        : `<button class="ui-button is-disabled" type="button" disabled aria-disabled="true">Primary Weapon Armed</button>`;
    } else if (!compat.canEquip) {
      primaryBtnHtml = `
        <button class="ui-button is-disabled" type="button" disabled aria-disabled="true">
          Cannot Equip (${escapeHtml(char.jobCode)} Lv.${char.level})
        </button>
      `;
    } else {
      primaryBtnHtml = `
        <button class="ui-button ui-button--primary" type="button" id="btn-equip-action">
          Equip ${escapeHtml(item.name)}
        </button>
      `;
    }

    const canDismantle = !owner && !item.locked;
    const dismantleTitle = owner
      ? `Unequip from ${owner.char.name} first`
      : item.locked
        ? `Unseal ${item.name} to dismantle`
        : `Dismantle ${item.name}…`;

    dom.itemInspector.innerHTML = `
      <div class="item-inspector__header">
        <div class="layout-stack layout-stack--tight">
          <div class="layout-cluster">
            <h3 class="item-inspector__title">${escapeHtml(item.name)}</h3>
            <span class="ui-badge ui-badge--${item.rarity}">
              <svg class="ui-icon ui-icon--sm"><use href="#${rarityMeta.icon}"></use></svg>
              <span>${escapeHtml(rarityMeta.label)}</span>
            </span>
            <span class="ui-badge ui-badge--common">iLv ${item.ilv}</span>
          </div>
          <p class="item-inspector__replace">${replaceLine}</p>
        </div>
        ${renderMateriaPips(item.materia)}
      </div>

      ${
        !isEquippedHere
          ? `<div class="item-inspector__deltas" aria-label="Stat changes if equipped">
               ${
                 keyComparisons.length > 0
                   ? keyComparisons
                       .map(
                         (c) => `
                           <span class="item-inspector__chip">
                             <span>${c.label}</span>
                             ${renderDeltaMarkup(c.diff)}
                           </span>
                         `
                       )
                       .join("")
                   : `<span class="item-inspector__replace">Identical combat output to current gear</span>`
               }
             </div>`
          : ""
      }

      ${
        !compat.canEquip
          ? `<div class="item-inspector__lock-note">
               <svg class="ui-icon ui-icon--sm"><use href="#icon-lock"></use></svg>
               <span>${escapeHtml(compat.reason)}</span>
             </div>`
          : ""
      }

      <div class="item-inspector__trait">
        <svg class="ui-icon"><use href="#icon-spark"></use></svg>
        <span>${escapeHtml(item.trait)}</span>
      </div>

      <p class="item-inspector__lore">${escapeHtml(item.lore)}</p>

      <div class="item-inspector__actions">
        <div>${primaryBtnHtml}</div>
        <div class="item-inspector__secondary">
          <button
            class="ui-button ui-button--ghost${item.locked ? " is-active" : ""}"
            type="button"
            id="btn-toggle-lock"
            aria-pressed="${item.locked}"
          >
            <svg class="ui-icon ui-icon--sm"><use href="#${item.locked ? "icon-lock" : "icon-unlock"}"></use></svg>
            <span>${item.locked ? "Unseal Item" : "Seal Item"}</span>
          </button>

          <button
            class="ui-button ${canDismantle ? "ui-button--danger" : "is-disabled"}"
            type="button"
            id="btn-dismantle"
            ${canDismantle ? "" : 'disabled aria-disabled="true"'}
          >
            <span>${escapeHtml(dismantleTitle)}</span>
          </button>
        </div>
      </div>
    `;

    const equipBtn = document.getElementById("btn-equip-action");
    if (equipBtn) {
      equipBtn.addEventListener("click", () => {
        handleEquipToggle(char, item);
      });
    }

    const lockBtn = document.getElementById("btn-toggle-lock");
    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        item.locked = !item.locked;
        item.isNew = false;
        renderAll();
      });
    }

    const dismantleBtn = document.getElementById("btn-dismantle");
    if (dismantleBtn && canDismantle) {
      dismantleBtn.addEventListener("click", () => {
        openDismantleModal(item, dismantleBtn);
      });
    }
  }

  function renderStatsPanel(char, currentTotals, previewItem, previewTotals) {
    dom.expNext.textContent = `Next Lv. ${char.expNext} EXP`;

    if (previewItem && previewTotals) {
      const slotLabel = getSlotMeta(previewItem.slot).label;
      dom.previewBanner.classList.add("is-active");
      dom.previewBannerText.textContent = `Previewing ${previewItem.name}`;
      dom.previewBannerSlot.textContent = `→ ${slotLabel}`;
    } else {
      dom.previewBanner.classList.remove("is-active");
      dom.previewBannerText.textContent = `Equipped stats for ${char.name}`;
      dom.previewBannerSlot.textContent = `Active Vessel`;
    }

    // Sub-tabs state
    const tabBtns = dom.statsTablist.querySelectorAll("[role='tab']");
    tabBtns.forEach((btn) => {
      const isSelected = btn.dataset.view === state.activeStatsTab;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
      btn.tabIndex = isSelected ? 0 : -1;
    });

    dom.viewAttributes.classList.toggle("is-hidden", state.activeStatsTab !== "attributes");
    dom.viewAffinities.classList.toggle("is-hidden", state.activeStatsTab !== "affinities");
    dom.viewTraits.classList.toggle("is-hidden", state.activeStatsTab !== "traits");

    // 1. Derived Combat Pillars
    const pillars = [
      { label: "Attack Power", cur: currentTotals.atk, next: previewTotals ? previewTotals.atk : currentTotals.atk, suffix: "" },
      { label: "Defense", cur: currentTotals.def, next: previewTotals ? previewTotals.def : currentTotals.def, suffix: "" },
      { label: "Magic Potency", cur: currentTotals.matk, next: previewTotals ? previewTotals.matk : currentTotals.matk, suffix: "" },
      { label: "Magic Defense", cur: currentTotals.mdef, next: previewTotals ? previewTotals.mdef : currentTotals.mdef, suffix: "" },
      { label: "Critical Rate", cur: currentTotals.crit, next: previewTotals ? previewTotals.crit : currentTotals.crit, suffix: "%" },
      { label: "Evasion", cur: currentTotals.eva, next: previewTotals ? previewTotals.eva : currentTotals.eva, suffix: "%" }
    ];

    dom.combatPillars.innerHTML = pillars
      .map((p) => {
        const diff = p.next - p.cur;
        return `
          <div class="combat-pill">
            <span class="combat-pill__label">${escapeHtml(p.label)}</span>
            <div class="combat-pill__value-row">
              <span class="combat-pill__value">${formatNum(p.next)}${p.suffix}</span>
              ${previewTotals ? renderDeltaMarkup(diff, p.suffix) : ""}
            </div>
          </div>
        `;
      })
      .join("");

    // 2. Core Attributes Table
    dom.coreStatRows.innerHTML = CORE_STATS.map((stat) => {
      const curVal = currentTotals.stats[stat.key];
      const nextVal = previewTotals ? previewTotals.stats[stat.key] : curVal;
      const diff = nextVal - curVal;
      return `
        <div class="stat-table__row" role="row">
          <span class="stat-table__name" role="cell">
            <span class="stat-table__abbr">${stat.abbr}</span>
            <span>${stat.name}</span>
          </span>
          <span class="stat-table__num stat-table__num--muted" role="cell">${formatNum(curVal)}</span>
          <span class="stat-table__num" role="cell">${formatNum(nextVal)}</span>
          <span class="stat-table__num" role="cell">${renderDeltaMarkup(diff)}</span>
        </div>
      `;
    }).join("");

    // 3. Elemental Resistances
    dom.affinityGrid.innerHTML = ELEMENTS.map((el) => {
      const curVal = currentTotals.elements[el.key];
      const nextVal = previewTotals ? previewTotals.elements[el.key] : curVal;
      const diff = nextVal - curVal;
      const formatted = nextVal > 0 ? `+${nextVal}%` : `${nextVal}%`;
      return `
        <div class="affinity-cell">
          <span class="affinity-cell__label">
            <svg class="ui-icon ui-icon--sm"><use href="#${el.icon}"></use></svg>
            <span>${el.name}</span>
          </span>
          <span class="affinity-cell__val">
            <span>${formatted}</span>
            ${previewTotals && diff !== 0 ? renderDeltaMarkup(diff, "%") : ""}
          </span>
        </div>
      `;
    }).join("");

    // Status Wards
    dom.wardList.innerHTML = char.wards
      .map(
        (w) => `
          <span class="ward-chip${w.immune ? " ward-chip--immune" : ""}">
            <span>${escapeHtml(w.name)}</span>
            <span>·</span>
            <span>${escapeHtml(w.status)}</span>
          </span>
        `
      )
      .join("");

    // 4. Traits & Materia Resonance
    const activeTraits = previewTotals ? previewTotals.traits : currentTotals.traits;
    dom.traitList.innerHTML = activeTraits
      .map(
        (t) => `
          <div class="trait-item">
            <div class="trait-item__head">
              <span class="trait-item__name">${escapeHtml(t.name)}</span>
              <span class="trait-item__source">${escapeHtml(t.source)}</span>
            </div>
            <p class="trait-item__desc">${escapeHtml(t.desc)}</p>
          </div>
        `
      )
      .join("");
  }

  function renderAll() {
    const char = getActiveChar();
    const currentTotals = computeTotalsForLoadout(char, char.equipped);
    const previewItem = getPreviewTargetItem(char);
    const previewTotals = previewItem
      ? computeTotalsForLoadout(char, { ...char.equipped, [previewItem.slot]: previewItem.id })
      : null;

    renderTopBar();
    renderVesselAndSlots(char, currentTotals, previewTotals);
    renderArmory(char);
    renderStatsPanel(char, currentTotals, previewItem, previewTotals);
  }

  // Actions
  function handleEquipToggle(char, item) {
    const isEquippedHere = char.equipped[item.slot] === item.id;
    if (isEquippedHere) {
      if (item.slot === "rhand") return;
      char.equipped[item.slot] = null;
      showToast(`Unequipped ${item.name} from ${char.name}.`, false);
    } else {
      const compat = getCompatibility(item, char);
      if (!compat.canEquip) return;

      // If equipped on another party member, transfer cleanly (except rhand)
      const prevOwner = findItemOwner(item.id);
      if (prevOwner && prevOwner.char.id !== char.id) {
        if (prevOwner.slotId === "rhand") {
          // Swap weapons if compatible, otherwise keep armed
          const currentWep = char.equipped.rhand ? getItemById(char.equipped.rhand) : null;
          if (currentWep && getCompatibility(currentWep, prevOwner.char).canEquip) {
            prevOwner.char.equipped.rhand = currentWep.id;
          } else {
            showToast(`${prevOwner.char.name} must keep a primary weapon armed.`, false);
            return;
          }
        } else {
          prevOwner.char.equipped[prevOwner.slotId] = null;
        }
      }

      char.equipped[item.slot] = item.id;
      item.isNew = false;
      state.focusedEquipSlot = item.slot;
      showToast(`Equipped ${item.name} on ${char.name}.`, false);
    }
    renderAll();
  }

  function setModalOriginFromTrigger(triggerEl) {
    if (!triggerEl) {
      dom.confirmModal.style.setProperty("--trigger-origin", "center center");
      return;
    }
    const rect = triggerEl.getBoundingClientRect();
    const cx = Math.round(rect.left + rect.width / 2);
    const cy = Math.round(rect.top + rect.height / 2);
    const vx = Math.round(window.innerWidth / 2);
    const vy = Math.round(window.innerHeight / 2);
    const ox = `calc(50% + ${cx - vx}px)`;
    const oy = `calc(50% + ${cy - vy}px)`;
    dom.confirmModal.style.setProperty("--trigger-origin", `${ox} ${oy}`);
  }

  function openDismantleModal(item, triggerEl) {
    lastTriggerEl = triggerEl;
    state.modalMode = "dismantle";
    setModalOriginFromTrigger(triggerEl);

    dom.modalTitle.textContent = `Dismantle ${item.name}?`;
    dom.modalDesc.textContent =
      "Breaking down this armament extracts its crystallised aether and returns Gil. You can undo immediately after dismantling.";
    dom.modalSummary.innerHTML = `
      <div class="layout-cluster layout-cluster--between">
        <span>Armament</span>
        <strong>${escapeHtml(item.name)} (iLv ${item.ilv})</strong>
      </div>
      <div class="layout-cluster layout-cluster--between">
        <span>Extracted Yield</span>
        <strong class="ui-numeric">+${item.shards} Astral Shards · +${formatNum(item.gilValue)} Gil</strong>
      </div>
    `;
    dom.modalCancel.textContent = `Keep ${item.name}`;
    dom.modalConfirm.textContent = `Dismantle ${item.name}`;
    dom.modalConfirm.className = "ui-button ui-button--danger";

    dom.confirmModal.showModal();
    dom.confirmModal.classList.add("is-open");
    dom.modalCancel.focus();
  }

  function openOptimizeModal(triggerEl) {
    const char = getActiveChar();
    lastTriggerEl = triggerEl;
    state.modalMode = "optimize";
    setModalOriginFromTrigger(triggerEl);

    const proposedMap = { ...char.equipped };
    const swaps = [];

    for (const slot of SLOTS) {
      const currentId = proposedMap[slot.id];
      const currentItem = currentId ? getItemById(currentId) : null;
      const currentScore = currentItem ? scoreItemForChar(currentItem, char) : 0;

      const candidates = state.items.filter((item) => {
        if (item.slot !== slot.id) return false;
        if (!getCompatibility(item, char).canEquip) return false;
        const owner = findItemOwner(item.id);
        if (owner && owner.char.id !== char.id && owner.slotId === "rhand") return false;
        return true;
      });

      let best = currentItem;
      let bestScore = currentScore;
      for (const cand of candidates) {
        const s = scoreItemForChar(cand, char);
        if (s > bestScore) {
          best = cand;
          bestScore = s;
        }
      }

      if (best && (!currentItem || best.id !== currentItem.id)) {
        proposedMap[slot.id] = best.id;
        swaps.push({
          slot,
          from: currentItem ? currentItem.name : "Empty Slot",
          to: best
        });
      }
    }

    state.pendingOptimizeSwaps = swaps;

    if (swaps.length === 0) {
      showToast(`${char.name} already wears the strongest compatible gear.`, false);
      return;
    }

    const curTotals = computeTotalsForLoadout(char, char.equipped);
    const nextTotals = computeTotalsForLoadout(char, proposedMap);

    dom.modalTitle.textContent = `Optimal Loadout for ${char.name}`;
    dom.modalDesc.textContent = `Review ${swaps.length} recommended armament ${swaps.length === 1 ? "upgrade" : "upgrades"} before equipping.`;
    dom.modalSummary.innerHTML = swaps
      .map(
        (sw) => `
          <div class="layout-cluster layout-cluster--between">
            <span>${escapeHtml(sw.slot.label)}: ${escapeHtml(sw.from)}</span>
            <strong>→ ${escapeHtml(sw.to.name)}</strong>
          </div>
        `
      )
      .concat([
        `<div class="layout-cluster layout-cluster--between">
           <span>Projected Avg Item Level</span>
           <strong class="ui-numeric">iLv ${curTotals.avgIlv} → iLv ${nextTotals.avgIlv}</strong>
         </div>`
      ])
      .join("");

    dom.modalCancel.textContent = "Keep Current Gear";
    dom.modalConfirm.textContent = `Equip ${swaps.length} Optimal ${swaps.length === 1 ? "Piece" : "Pieces"}`;
    dom.modalConfirm.className = "ui-button ui-button--primary";

    dom.confirmModal.showModal();
    dom.confirmModal.classList.add("is-open");
    dom.modalConfirm.focus();
  }

  function closeModal() {
    dom.confirmModal.classList.remove("is-open");
    if (dom.confirmModal.open) {
      dom.confirmModal.close();
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function confirmModalAction() {
    if (state.modalMode === "dismantle") {
      const item = getItemById(state.selectedItemId);
      if (item) {
        const idx = state.items.findIndex((i) => i.id === item.id);
        if (idx > -1) {
          state.items.splice(idx, 1);
          state.shards += item.shards;
          state.gil += item.gilValue;
          state.lastDismantled = { item, index: idx };
          state.selectedItemId = state.items[0] ? state.items[0].id : null;
          showToast(
            `Dismantled ${item.name} (+${item.shards} Shards, +${formatNum(item.gilValue)} Gil).`,
            true
          );
        }
      }
      closeModal();
      renderAll();
      return;
    }

    if (state.modalMode === "optimize") {
      const char = getActiveChar();
      for (const sw of state.pendingOptimizeSwaps) {
        const owner = findItemOwner(sw.to.id);
        if (owner && owner.char.id !== char.id) {
          owner.char.equipped[owner.slotId] = null;
        }
        char.equipped[sw.slot.id] = sw.to.id;
        sw.to.isNew = false;
      }
      const count = state.pendingOptimizeSwaps.length;
      state.pendingOptimizeSwaps = [];
      closeModal();
      showToast(`Equipped ${count} optimal ${count === 1 ? "armament" : "armaments"} on ${char.name}.`, false);
      renderAll();
    }
  }

  function showToast(message, allowUndo) {
    if (toastTimer) clearTimeout(toastTimer);
    dom.toastMessage.textContent = message;
    dom.toastUndo.style.display = allowUndo ? "inline-flex" : "none";
    dom.undoToast.classList.add("is-visible");

    toastTimer = setTimeout(() => {
      dom.undoToast.classList.remove("is-visible");
    }, 6500);
  }

  function handleUndoDismantle() {
    if (!state.lastDismantled) return;
    const { item, index } = state.lastDismantled;
    state.items.splice(Math.min(index, state.items.length), 0, item);
    state.shards = Math.max(0, state.shards - item.shards);
    state.gil = Math.max(0, state.gil - item.gilValue);
    state.selectedItemId = item.id;
    state.lastDismantled = null;
    dom.undoToast.classList.remove("is-visible");
    showToast(`Restored ${item.name} to the Astral Armory.`, false);
    renderAll();
  }

  // Event Wiring & Keyboard Accessibility
  function setupRovingTabs(container, onActivate) {
    container.addEventListener("keydown", (e) => {
      const tabs = Array.from(container.querySelectorAll("[role='tab']"));
      const currentIndex = tabs.indexOf(document.activeElement);
      if (currentIndex === -1) return;

      let nextIndex = -1;
      if (e.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
      else if (e.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIndex = 0;
      else if (e.key === "End") nextIndex = tabs.length - 1;

      if (nextIndex !== -1) {
        e.preventDefault();
        tabs[nextIndex].focus();
        onActivate(tabs[nextIndex]);
      }
    });
  }

  function setupListboxArrows(container, onSelect) {
    container.addEventListener("keydown", (e) => {
      const options = Array.from(container.querySelectorAll("[role='option']"));
      const currentIndex = options.indexOf(document.activeElement);
      if (currentIndex === -1 || options.length === 0) return;

      let nextIndex = -1;
      if (e.key === "ArrowDown") nextIndex = (currentIndex + 1) % options.length;
      else if (e.key === "ArrowUp") nextIndex = (currentIndex - 1 + options.length) % options.length;
      else if (e.key === "Home") nextIndex = 0;
      else if (e.key === "End") nextIndex = options.length - 1;

      if (nextIndex !== -1) {
        e.preventDefault();
        onSelect(options[nextIndex]);
      }
    });
  }

  function bindEvents() {
    // Track keyboard vs pointer so keyboard state switches are instant (0ms per Motion rule #7)
    window.addEventListener("keydown", (e) => {
      if (["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", " "].includes(e.key)) {
        dom.root.classList.add("is-keyboard-nav");
      }
    });
    window.addEventListener("pointerdown", () => {
      dom.root.classList.remove("is-keyboard-nav");
    });

    // Party Roster Tabs
    dom.partyTablist.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-char-id]");
      if (!tab) return;
      state.activeCharId = tab.dataset.charId;
      state.hoveredItemId = null;
      const char = getActiveChar();
      const firstEq = char.equipped[state.focusedEquipSlot] || char.equipped.rhand;
      if (firstEq) state.selectedItemId = firstEq;
      renderAll();
    });
    setupRovingTabs(dom.partyTablist, (tab) => {
      tab.click();
      const refreshed = dom.partyTablist.querySelector(`[data-char-id="${tab.dataset.charId}"]`);
      if (refreshed) refreshed.focus();
    });

    // Palette & Theme Toggles
    dom.btnPalette.addEventListener("click", () => {
      state.colorblindPalette = !state.colorblindPalette;
      dom.root.classList.toggle("palette-cb", state.colorblindPalette);
      renderTopBar();
    });

    dom.btnTheme.addEventListener("click", () => {
      dom.root.classList.add("is-switching-theme");
      state.theme = state.theme === "dark" ? "light" : "dark";
      dom.root.classList.toggle("theme-light", state.theme === "light");
      renderTopBar();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          dom.root.classList.remove("is-switching-theme");
        });
      });
    });

    dom.btnOptimize.addEventListener("click", () => {
      openOptimizeModal(dom.btnOptimize);
    });

    // Equipment Loadout Slots
    dom.equipSlotList.addEventListener("click", (e) => {
      const slotBtn = e.target.closest("[data-slot-id]");
      if (!slotBtn) return;
      const slotId = slotBtn.dataset.slotId;
      state.focusedEquipSlot = slotId;
      state.selectedSlot = state.selectedSlot === slotId ? "all" : slotId;
      if (slotBtn.dataset.equippedId) {
        state.selectedItemId = slotBtn.dataset.equippedId;
      }
      renderAll();
    });
    setupListboxArrows(dom.equipSlotList, (opt) => {
      const slotId = opt.dataset.slotId;
      state.focusedEquipSlot = slotId;
      if (opt.dataset.equippedId) state.selectedItemId = opt.dataset.equippedId;
      renderAll();
      const nextEl = dom.equipSlotList.querySelector(`[data-slot-id="${slotId}"]`);
      if (nextEl) nextEl.focus();
    });

    // Armory Filter Tabs
    dom.slotFilterTabs.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-slot]");
      if (!tab) return;
      state.selectedSlot = tab.dataset.slot;
      if (tab.dataset.slot !== "all") {
        state.focusedEquipSlot = tab.dataset.slot;
      }
      renderAll();
    });
    setupRovingTabs(dom.slotFilterTabs, (tab) => {
      const slot = tab.dataset.slot;
      state.selectedSlot = slot;
      renderAll();
      const refreshed = dom.slotFilterTabs.querySelector(`[data-slot="${slot}"]`);
      if (refreshed) refreshed.focus();
    });

    // Armory Search & Sort
    dom.armorySearch.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderAll();
    });
    dom.armorySearchClear.addEventListener("click", () => {
      state.searchQuery = "";
      dom.armorySearch.value = "";
      dom.armorySearch.focus();
      renderAll();
    });
    dom.armorySort.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderAll();
    });

    // Armory List Selection, Double-Click Equip & Pointer Hover Live Delta Preview
    dom.armoryList.addEventListener("click", (e) => {
      const row = e.target.closest("[data-item-id]");
      if (!row) return;
      state.selectedItemId = row.dataset.itemId;
      const item = getItemById(state.selectedItemId);
      if (item) {
        item.isNew = false;
        state.focusedEquipSlot = item.slot;
      }
      renderAll();
      const refreshed = dom.armoryList.querySelector(`[data-item-id="${state.selectedItemId}"]`);
      if (refreshed && dom.root.classList.contains("is-keyboard-nav")) {
        refreshed.focus();
      }
    });

    dom.armoryList.addEventListener("dblclick", (e) => {
      const row = e.target.closest("[data-item-id]");
      if (!row) return;
      const item = getItemById(row.dataset.itemId);
      if (item) handleEquipToggle(getActiveChar(), item);
    });

    dom.armoryList.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const row = e.target.closest("[data-item-id]");
      const hoveredId = row ? row.dataset.itemId : null;
      if (state.hoveredItemId !== hoveredId) {
        state.hoveredItemId = hoveredId;
        const char = getActiveChar();
        const curTotals = computeTotalsForLoadout(char, char.equipped);
        const previewItem = getPreviewTargetItem(char);
        const previewTotals = previewItem
          ? computeTotalsForLoadout(char, { ...char.equipped, [previewItem.slot]: previewItem.id })
          : null;
        renderStatsPanel(char, curTotals, previewItem, previewTotals);
      }
    });

    dom.armoryList.addEventListener("pointerleave", () => {
      if (state.hoveredItemId !== null) {
        state.hoveredItemId = null;
        const char = getActiveChar();
        const curTotals = computeTotalsForLoadout(char, char.equipped);
        const previewItem = getPreviewTargetItem(char);
        const previewTotals = previewItem
          ? computeTotalsForLoadout(char, { ...char.equipped, [previewItem.slot]: previewItem.id })
          : null;
        renderStatsPanel(char, curTotals, previewItem, previewTotals);
      }
    });

    setupListboxArrows(dom.armoryList, (opt) => {
      const id = opt.dataset.itemId;
      state.selectedItemId = id;
      renderAll();
      const refreshed = dom.armoryList.querySelector(`[data-item-id="${id}"]`);
      if (refreshed) refreshed.focus();
    });

    // Stats View Sub-Tabs
    dom.statsTablist.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-view]");
      if (!btn) return;
      state.activeStatsTab = btn.dataset.view;
      renderAll();
    });
    setupRovingTabs(dom.statsTablist, (btn) => {
      const view = btn.dataset.view;
      state.activeStatsTab = view;
      renderAll();
      const refreshed = dom.statsTablist.querySelector(`[data-view="${view}"]`);
      if (refreshed) refreshed.focus();
    });

    // Modal & Undo Toast
    dom.modalCancel.addEventListener("click", closeModal);
    dom.modalConfirm.addEventListener("click", confirmModalAction);
    dom.confirmModal.addEventListener("cancel", (e) => {
      e.preventDefault();
      closeModal();
    });
    dom.confirmModal.addEventListener("click", (e) => {
      if (e.target === dom.confirmModal) closeModal();
    });
    dom.toastUndo.addEventListener("click", handleUndoDismantle);
  }

  bindEvents();
  renderAll();
})();

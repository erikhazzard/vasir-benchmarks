/* Game data. Every name, number and line of flavour text the screen shows lives here. */
window.GameData = (() => {
  const SLOTS = [
    { id: 'weapon', label: 'Weapon', accepts: 'weapon' },
    { id: 'head', label: 'Head', accepts: 'head' },
    { id: 'body', label: 'Body', accepts: 'body' },
    { id: 'arms', label: 'Arms', accepts: 'arms' },
    { id: 'charm1', label: 'Accessory 1', accepts: 'charm' },
    { id: 'charm2', label: 'Accessory 2', accepts: 'charm' },
  ];

  /* Bonuses use: str vit mag spr spd luk (attributes), atk mat def mdf eva (combat). */
  const ITEMS = [
    // Lances
    { id: 'harbor-partisan', slot: 'weapon', kind: 'Lance', name: 'Harbor Partisan', bonus: { atk: 58 }, text: 'Ash and pig iron, issued to every watchman on the coast road.' },
    { id: 'halcyon-lance', slot: 'weapon', kind: 'Lance', name: 'Halcyon Lance', bonus: { atk: 84, spd: 4 }, text: 'Shaped after a kingfisher’s wing. It falls faster than it is thrown.' },
    { id: 'stormglass-pike', slot: 'weapon', kind: 'Lance', name: 'Stormglass Pike', bonus: { atk: 97, mat: 14, spd: -2 }, isNew: true, text: 'Desert sand fused by lightning. Jump attacks deal thunder damage.' },
    { id: 'wyrmtooth', slot: 'weapon', kind: 'Lance', name: 'Wyrmtooth', level: 50, bonus: { atk: 126, str: 5, mdf: -12 }, text: 'One fang from Orrowe, who burned Greyhall. Strikes dragons twice.' },
    // Bells
    { id: 'herders-bell', slot: 'weapon', kind: 'Bell', name: 'Herder’s Bell', bonus: { atk: 18, mat: 40 }, text: 'Goats obey it. So do small landslides.' },
    { id: 'quarry-bell', slot: 'weapon', kind: 'Bell', name: 'Quarry Bell', bonus: { atk: 46, mat: 61, spd: -3 }, text: 'Rung before each blast in the Tallow pits. Raises earth damage.' },
    { id: 'tidebell', slot: 'weapon', kind: 'Bell', name: 'Tidebell', bonus: { atk: 24, mat: 79, spr: 4 }, text: 'Dredged up still ringing. Terrain spells may also flood the field.' },
    { id: 'nine-rivers', slot: 'weapon', kind: 'Bell', name: 'Bell of Nine Rivers', level: 50, bonus: { atk: 30, mat: 108, spr: 9 }, text: 'One note for each river that no longer reaches the sea.' },
    // Staves
    { id: 'ashwood-rod', slot: 'weapon', kind: 'Staff', name: 'Ashwood Rod', bonus: { atk: 14, mat: 44 }, text: 'Cut green, and still putting out leaves in spring.' },
    { id: 'ember-crook', slot: 'weapon', kind: 'Staff', name: 'Ember Crook', bonus: { atk: 20, mat: 72, str: 3 }, text: 'Coral that holds its heat for a week. Raises fire damage.' },
    { id: 'moonwell-staff', slot: 'weapon', kind: 'Staff', name: 'Moonwell Staff', bonus: { atk: 16, mat: 84, spr: 12 }, isNew: true, text: 'Fills with light and empties again every twenty-nine days. Restores MP each turn.' },
    { id: 'plume-of-dawn', slot: 'weapon', kind: 'Staff', name: 'Plume of Dawn', bonus: { atk: 22, mat: 91, spd: 3 }, text: 'Given, not taken. Summons cost one tenth less MP.' },
    // Greatswords
    { id: 'militia-claymore', slot: 'weapon', kind: 'Greatsword', name: 'Militia Claymore', bonus: { atk: 66 }, text: 'Forty of these were made. Most are plow blades now.' },
    { id: 'widowglass', slot: 'weapon', kind: 'Greatsword', name: 'Widowglass', bonus: { atk: 112, eva: 4, def: -10 }, isNew: true, text: 'Chips with every blow and never grows smaller. Raises critical hits.' },
    { id: 'nightfall', slot: 'weapon', kind: 'Greatsword', name: 'Nightfall', bonus: { atk: 104, spr: -4 }, text: 'The red channel fills on its own. Drains HP from the target.' },
    { id: 'oathbreaker', slot: 'weapon', kind: 'Greatsword', name: 'Oathbreaker', level: 52, bonus: { atk: 138, luk: -10 }, text: 'Snapped on its owner’s shield, by its owner. Hits harder at low HP.' },

    // Heavy headgear
    { id: 'iron-sallet', slot: 'head', kind: 'Heavy helm', weight: 'heavy', name: 'Iron Sallet', bonus: { mdf: 14, def: 4 }, text: 'Dented twice in the same place.' },
    { id: 'drake-helm', slot: 'head', kind: 'Heavy helm', weight: 'heavy', name: 'Drake Helm', bonus: { mdf: 22, def: 6, spd: 2 }, text: 'The fins turn a crosswind into a steady one.' },
    { id: 'silver-barbute', slot: 'head', kind: 'Heavy helm', weight: 'heavy', name: 'Silver Barbute', bonus: { mdf: 31, def: 8, eva: -2 }, isNew: true, text: 'Polished so spells see themselves coming. Prevents Silence.' },
    { id: 'eclipse-helm', slot: 'head', kind: 'Heavy helm', weight: 'heavy', name: 'Eclipse Helm', bonus: { mdf: 34, def: 10, luk: -4 }, affinity: { dark: 1 }, text: 'Worn at noon, it casts no shadow. Halves dark damage.' },
    // Light headgear
    { id: 'felt-hood', slot: 'head', kind: 'Light hat', weight: 'light', name: 'Felt Hood', bonus: { mdf: 16, eva: 2 }, text: 'Smells of rain and somebody else’s campfire.' },
    { id: 'reed-hat', slot: 'head', kind: 'Light hat', weight: 'light', name: 'Reed Hat', bonus: { mdf: 24, vit: 3 }, affinity: { water: 1 }, text: 'Wide enough for two in a downpour. Halves water damage.' },
    { id: 'seers-circlet', slot: 'head', kind: 'Light hat', weight: 'light', name: 'Seer’s Circlet', bonus: { mdf: 30, mag: 5 }, text: 'The stone is always a few minutes ahead.' },
    { id: 'feathered-cap', slot: 'head', kind: 'Light hat', weight: 'light', name: 'Feathered Cap', bonus: { mdf: 20, spd: 5, eva: 4 }, isNew: true, text: 'The feather points toward the nearest exit.' },

    // Heavy body
    { id: 'banded-mail', slot: 'body', kind: 'Heavy armor', weight: 'heavy', name: 'Banded Mail', bonus: { def: 38 }, text: 'Every band from a different forge.' },
    { id: 'drake-mail', slot: 'body', kind: 'Heavy armor', weight: 'heavy', name: 'Drake Mail', bonus: { def: 54, mdf: 8 }, affinity: { wind: 1 }, text: 'Shed scales, given freely. Halves wind damage.' },
    { id: 'silver-cuirass', slot: 'body', kind: 'Heavy armor', weight: 'heavy', name: 'Silver Cuirass', bonus: { def: 63, mdf: 12, spd: -3 }, affinity: { holy: 1 }, text: 'Made for a parade and worn to a siege. Halves holy damage.' },
    { id: 'eclipse-plate', slot: 'body', kind: 'Heavy armor', weight: 'heavy', name: 'Eclipse Plate', bonus: { def: 71, mdf: 6, luk: -4 }, affinity: { dark: 1 }, text: 'The gold disc is warm on the inside. Halves dark damage.' },
    // Light body
    { id: 'travelers-coat', slot: 'body', kind: 'Light clothing', weight: 'light', name: 'Traveler’s Coat', bonus: { def: 26, eva: 3 }, text: 'Eleven pockets. Ten of them are known.' },
    { id: 'moss-mantle', slot: 'body', kind: 'Light clothing', weight: 'light', name: 'Moss Mantle', bonus: { def: 40, vit: 4 }, affinity: { earth: 1 }, text: 'Water it on rest days. Halves earth damage.' },
    { id: 'vermilion-robe', slot: 'body', kind: 'Light clothing', weight: 'light', name: 'Vermilion Robe', bonus: { def: 34, mat: 10 }, affinity: { fire: 1 }, text: 'Dyed in a color that will not wash out or burn. Halves fire damage.' },
    { id: 'starwoven-robe', slot: 'body', kind: 'Light clothing', weight: 'light', name: 'Starwoven Robe', level: 50, bonus: { def: 48, mat: 18, mdf: 14 }, text: 'The constellations on it are not ours.' },

    // Heavy arms
    { id: 'iron-gauntlets', slot: 'arms', kind: 'Gauntlets', weight: 'heavy', name: 'Iron Gauntlets', bonus: { def: 12 }, text: 'Stiff in the cold. Honest otherwise.' },
    { id: 'drake-vambraces', slot: 'arms', kind: 'Gauntlets', weight: 'heavy', name: 'Drake Vambraces', bonus: { def: 18, str: 3 }, text: 'The grip tightens when you fall.' },
    { id: 'silver-gauntlets', slot: 'arms', kind: 'Gauntlets', weight: 'heavy', name: 'Silver Gauntlets', bonus: { def: 23, mdf: 6 }, text: 'Hands steady enough to thread a needle, or a visor.' },
    { id: 'eclipse-gauntlets', slot: 'arms', kind: 'Gauntlets', weight: 'heavy', name: 'Eclipse Gauntlets', bonus: { def: 25, str: 5, spr: -3 }, text: 'They remember how to hold a sword even if you do not.' },
    // Light arms
    { id: 'linen-wraps', slot: 'arms', kind: 'Armwear', weight: 'light', name: 'Linen Wraps', bonus: { def: 8, eva: 3 }, text: 'Doubles as a bandage. Usually has.' },
    { id: 'copper-bangles', slot: 'arms', kind: 'Armwear', weight: 'light', name: 'Copper Bangles', bonus: { def: 14, mag: 4 }, text: 'They hum when standing over ore.' },
    { id: 'silk-gloves', slot: 'arms', kind: 'Armwear', weight: 'light', name: 'Silk Gloves', bonus: { def: 11, mag: 7 }, text: 'For handling letters, relics and small birds.' },
    { id: 'runed-cuffs', slot: 'arms', kind: 'Armwear', weight: 'light', name: 'Runed Cuffs', bonus: { def: 16, mag: 9, spd: -2 }, isNew: true, text: 'The runes rewrite themselves nightly. Raises status spell accuracy.' },

    // Accessories
    { id: 'couriers-boots', slot: 'charm', kind: 'Accessory', name: 'Courier’s Boots', short: 'Speed +8', bonus: { spd: 8, eva: 4 }, text: 'Resoled a hundred times. The wings are original.' },
    { id: 'ember-ring', slot: 'charm', kind: 'Accessory', name: 'Ember Ring', short: 'Magic +8', bonus: { mag: 8 }, affinity: { fire: 1, ice: -1 }, text: 'Halves fire damage. Ice will hurt more.' },
    { id: 'frost-brooch', slot: 'charm', kind: 'Accessory', name: 'Frost Brooch', short: 'Ice halved', bonus: { spr: 5 }, affinity: { ice: 1 }, isNew: true, text: 'One flake, never the same twice. Halves ice damage.' },
    { id: 'amber-pendant', slot: 'charm', kind: 'Accessory', name: 'Amber Pendant', short: 'Thunder nullified', bonus: { luk: 3 }, affinity: { thunder: 2 }, text: 'The bolt inside has been striking for nine hundred years. Nullifies thunder.' },
    { id: 'lucky-coin', slot: 'charm', kind: 'Accessory', name: 'Lucky Coin', short: 'Luck +15', bonus: { luk: 15 }, text: 'Stolen eleven times and always returned.' },
    { id: 'champions-belt', slot: 'charm', kind: 'Accessory', name: 'Champion’s Belt', short: 'Strength +10', bonus: { str: 10, vit: 4 }, text: 'Won in Tallow, over three days and one disputed bite.' },
    { id: 'moonstone-earring', slot: 'charm', kind: 'Accessory', name: 'Moonstone Earring', short: 'Spirit +10', bonus: { spr: 10 }, text: 'Restores a little MP after every battle.' },
    { id: 'braided-ribbon', slot: 'charm', kind: 'Accessory', name: 'Braided Ribbon', short: 'Blocks ailments', bonus: { mdf: 6 }, text: 'Tied by a sister. Prevents Poison, Blind and Silence.' },
  ];

  const STATS = [
    { id: 'atk', label: 'Attack', group: 'combat' },
    { id: 'mat', label: 'Magic attack', group: 'combat' },
    { id: 'def', label: 'Defense', group: 'combat' },
    { id: 'mdf', label: 'Magic defense', group: 'combat' },
    { id: 'eva', label: 'Evasion', group: 'combat', unit: '%' },
    { id: 'str', label: 'Strength', group: 'attribute' },
    { id: 'vit', label: 'Vitality', group: 'attribute' },
    { id: 'mag', label: 'Magic', group: 'attribute' },
    { id: 'spr', label: 'Spirit', group: 'attribute' },
    { id: 'spd', label: 'Speed', group: 'attribute' },
    { id: 'luk', label: 'Luck', group: 'attribute' },
  ];

  const ELEMENTS = [
    { id: 'fire', label: 'Fire', icon: 'flame' },
    { id: 'ice', label: 'Ice', icon: 'snowflake' },
    { id: 'thunder', label: 'Thunder', icon: 'zap' },
    { id: 'water', label: 'Water', icon: 'droplet' },
    { id: 'wind', label: 'Wind', icon: 'wind' },
    { id: 'earth', label: 'Earth', icon: 'mountain' },
    { id: 'holy', label: 'Holy', icon: 'sun' },
    { id: 'dark', label: 'Dark', icon: 'moon' },
  ];

  const PARTY = [
    {
      id: 'ysolt', name: 'Ysolt', job: 'Dragoon', level: 47, weight: 'heavy', weapon: 'Lance', role: 'physical',
      hp: 5284, maxHp: 6120, mp: 312, maxMp: 388, exp: 71, toNext: 18240,
      limit: { name: 'Skyfall', charge: 72, text: 'Leaps out of sight and lands on every foe at once.' },
      profile: 'Carried the post over the Orrowe pass for eleven winters, until the dragon that nested there took a liking to her. She still delivers letters when the road allows.',
      base: { str: 58, vit: 49, mag: 31, spr: 36, spd: 47, luk: 24 }, affinity: { wind: 1, earth: -1 },
      worn: { weapon: 'halcyon-lance', head: 'drake-helm', body: 'drake-mail', arms: 'drake-vambraces', charm1: 'couriers-boots', charm2: 'amber-pendant' },
      points: 18, set: ['high-jump', 'featherfall', 'first-strike', 'alert'],
      commands: [
        { name: 'Jump', cost: 0, text: 'Leap clear for a turn, then land hard.' },
        { name: 'Pinion', cost: 12, text: 'Damages and slows one foe.' },
        { name: 'Wingbeat', cost: 24, text: 'Wind damage to all foes.' },
        { name: 'Old Tongue', cost: 40, text: 'Dragons may lay down arms.' },
      ],
      abilities: [
        { id: 'high-jump', name: 'High Jump', cost: 6, text: 'Jump deals 50% more damage.' },
        { id: 'featherfall', name: 'Featherfall', cost: 3, text: 'Immune to earth after a jump.' },
        { id: 'first-strike', name: 'First Strike', cost: 5, text: 'Acts first in most battles.' },
        { id: 'alert', name: 'Alert', cost: 2, text: 'Prevents back attacks.' },
        { id: 'lancer', name: 'Siphon', cost: 4, text: 'Attacks recover some HP.' },
        { id: 'counter-y', name: 'Counter', cost: 7, text: 'Sometimes strikes back.' },
        { id: 'dragon-kin', name: 'Dragon Kin', cost: 5, text: 'Stronger against dragons.' },
        { id: 'long-road', name: 'Long Road', cost: 2, text: 'Recovers HP on the world map.' },
      ],
    },
    {
      id: 'odo', name: 'Odo', shift: 7, job: 'Geomancer', level: 45, weight: 'light', weapon: 'Bell', role: 'magical',
      hp: 6790, maxHp: 6790, mp: 498, maxMp: 540, exp: 34, toNext: 31905,
      limit: { name: 'Landslide', charge: 45, text: 'Brings down whatever the party is standing under.' },
      profile: 'Surveyor to three kings, all of whom he outlived. He taps the ground before sitting on it and thanks it afterwards.',
      base: { str: 39, vit: 61, mag: 52, spr: 55, spd: 26, luk: 33 }, affinity: { earth: 2, wind: -1 },
      worn: { weapon: 'tidebell', head: 'reed-hat', body: 'moss-mantle', arms: 'copper-bangles', charm1: 'moonstone-earring', charm2: null },
      points: 16, set: ['bedrock', 'read-land', 'slow-breath'],
      commands: [
        { name: 'Terrain', cost: 0, text: 'Casts what the ground offers.' },
        { name: 'Sinkhole', cost: 18, text: 'Earth damage to one foe.' },
        { name: 'Spring', cost: 22, text: 'Restores HP to the party.' },
        { name: 'Tremor', cost: 36, text: 'Earth damage to all foes.' },
      ],
      abilities: [
        { id: 'bedrock', name: 'Bedrock', cost: 5, text: 'Immune to Stop and Slow.' },
        { id: 'read-land', name: 'Read the Land', cost: 4, text: 'Reveals traps and hidden paths.' },
        { id: 'slow-breath', name: 'Slow Breath', cost: 3, text: 'Recovers MP when defending.' },
        { id: 'sure-foot', name: 'Sure Foot', cost: 2, text: 'No damage from harmful floors.' },
        { id: 'cover-o', name: 'Cover', cost: 6, text: 'Takes blows for weak allies.' },
        { id: 'lodestone', name: 'Lodestone', cost: 4, text: 'Metal foes act later.' },
        { id: 'forager', name: 'Forager', cost: 2, text: 'More items after battle.' },
        { id: 'echo', name: 'Echo', cost: 8, text: 'Terrain sometimes casts twice.' },
      ],
    },
    {
      id: 'neri', name: 'Neri', job: 'Summoner', level: 46, weight: 'light', weapon: 'Staff', role: 'magical',
      hp: 3412, maxHp: 3980, mp: 744, maxMp: 860, exp: 88, toNext: 6310,
      limit: { name: 'Rekindle', charge: 100, text: 'Revives fallen allies and burns whoever felled them.' },
      profile: 'Raised in a lighthouse with a firebird for a lamp. When the oil ran out she asked it, politely, to stay.',
      base: { str: 22, vit: 28, mag: 68, spr: 59, spd: 41, luk: 46 }, affinity: { fire: 2, water: -1 },
      worn: { weapon: 'plume-of-dawn', head: 'seers-circlet', body: 'vermilion-robe', arms: 'silk-gloves', charm1: 'ember-ring', charm2: 'braided-ribbon' },
      points: 17, set: ['kindred', 'quick-call', 'half-mp'],
      commands: [
        { name: 'Vesper', cost: 48, text: 'The firebird. Fire damage to all foes.' },
        { name: 'Brine', cost: 44, text: 'The heron. Water damage and Slow.' },
        { name: 'Tallow', cost: 60, text: 'The candle king. Holy damage to one foe.' },
        { name: 'Mend', cost: 9, text: 'Restores HP to one ally.' },
      ],
      abilities: [
        { id: 'kindred', name: 'Kindred', cost: 6, text: 'Summons take blows in her place.' },
        { id: 'quick-call', name: 'Quick Call', cost: 5, text: 'Summons arrive in half the time.' },
        { id: 'half-mp', name: 'Thrift', cost: 5, text: 'Spells cost a quarter less MP.' },
        { id: 'auto-mend', name: 'Afterglow', cost: 4, text: 'Mends the party after battle.' },
        { id: 'warm-hands', name: 'Warm Hands', cost: 2, text: 'Immune to Freeze.' },
        { id: 'loud-voice', name: 'Clear Voice', cost: 3, text: 'Immune to Silence.' },
        { id: 'boost', name: 'Boost', cost: 7, text: 'Summons hit harder at full MP.' },
        { id: 'guest', name: 'Good Host', cost: 4, text: 'Summons stay one turn longer.' },
      ],
    },
    {
      id: 'bastien', name: 'Bastien', job: 'Dark Knight', level: 49, weight: 'heavy', weapon: 'Greatsword', role: 'physical',
      hp: 1204, maxHp: 7356, mp: 141, maxMp: 265, exp: 12, toNext: 47720,
      limit: { name: 'Last Muster', charge: 91, text: 'Spends his own HP to strike once for each fallen soldier.' },
      profile: 'Commanded the garrison at Greyhall and was the only one to walk out. He counts the party aloud each morning.',
      base: { str: 66, vit: 57, mag: 34, spr: 27, spd: 33, luk: 15 }, affinity: { dark: 1, holy: -1 },
      worn: { weapon: 'nightfall', head: 'eclipse-helm', body: 'eclipse-plate', arms: 'eclipse-gauntlets', charm1: 'champions-belt', charm2: null },
      points: 20, set: ['last-stand', 'cover-b', 'grim-will'],
      commands: [
        { name: 'Blood Price', cost: 0, text: 'Spends HP for heavy dark damage.' },
        { name: 'Gravemark', cost: 16, text: 'Marked foe takes more damage.' },
        { name: 'Drain', cost: 20, text: 'Steals HP from one foe.' },
        { name: 'Black Sky', cost: 38, text: 'Dark damage to all foes.' },
      ],
      abilities: [
        { id: 'last-stand', name: 'Last Stand', cost: 6, text: 'Attack rises as HP falls.' },
        { id: 'cover-b', name: 'Cover', cost: 6, text: 'Takes blows for weak allies.' },
        { id: 'grim-will', name: 'Grim Will', cost: 4, text: 'Immune to Fear and Doom.' },
        { id: 'counter-b', name: 'Counter', cost: 7, text: 'Sometimes strikes back.' },
        { id: 'heavy-hand', name: 'Heavy Hand', cost: 5, text: 'Attacks break guard.' },
        { id: 'scavenge', name: 'Quartermaster', cost: 2, text: 'More gil after battle.' },
        { id: 'drain-hit', name: 'Red Channel', cost: 8, text: 'Attacks recover HP.' },
        { id: 'vigil', name: 'Vigil', cost: 3, text: 'Immune to Sleep.' },
      ],
    },
  ];

  const JOURNEY = { place: 'Orrowe Pass', time: '31:07', gil: 48220 };

  return { SLOTS, ITEMS, STATS, ELEMENTS, PARTY, JOURNEY };
})();

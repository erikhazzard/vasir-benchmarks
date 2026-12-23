const sections = ["Overview", "Equipment", "Abilities", "Profile"];
const slots = ["Weapon", "Body", "Hands", "Feet", "Accessory"];
const attributes = [
  ["sword", "Strength"], ["shield", "Defense"], ["wand-sparkles", "Magic"],
  ["shield-plus", "Spirit"], ["feather", "Agility"], ["clover", "Luck"]
];
const vitals = ["HP", "MP", "EXP"];
const elements = [["flame", "Fire"], ["snowflake", "Ice"], ["zap", "Lightning"], ["wind", "Wind"]];

// Equipment bonuses in attribute order. Each party member has their own kit.
const items = [
  ["Astral Edge", [28,0,12,0,0,0]],
  ["Celestial Plate", [0,22,0,10,0,0]],
  ["Valor Gauntlets", [12,5,0,0,2,0]],
  ["Knight’s Greaves", [0,10,0,0,8,0]],
  ["Riftbreaker", [40,0,0,0,-4,0]],
  ["Ember Cuirass", [5,30,0,0,-6,0]],
  ["Crimson Grips", [16,4,0,0,-3,0]],
  ["Ironclad Boots", [0,16,0,0,2,0]],
  ["Oracle’s Staff", [3,0,33,7,0,0]],
  ["Astral Vestments", [0,8,8,18,0,0]],
  ["Silken Gloves", [0,4,10,3,0,0]],
  ["Ivory Boots", [0,4,0,5,15,0]],
  ["Azure Pendant", [0,0,6,10,0,5]],
  ["Sunfire Ring", [11,0,0,0,7,0]],
  ["Lunar Earring", [0,0,8,6,0,7]]
].map(([name, bonuses], id) => ({ name, bonuses, id, slot: id < 12 ? id % 4 : 4 }));

const party = [
  {
    id: "hero", name: "Lyra Valen", job: "Spellblade", icon: "swords", level: 42,
    portrait: "Silver-haired knight in blue and gold armor holding a crystal sword beneath a full moon.",
    gauges: [[3248,3680],[142,210],[12450,28000]],
    base: [108,91,98,76,94,71], kit: [0,1,2,3,12], weights: [3,2,2,1,2,1],
    resists: [10,35,20,15], affinity: "Ice", role: "Frontline attacker",
    home: "Lunaris", age: 26, epithet: "Knight of the Eclipse",
    bio: "Lyra was the last sentinel to leave the palace when the stars went dark. She carries a fragment of the broken crown in the guard of her blade.",
    history: [
      ["The Silver Watch", "Swore her oath to protect the heir of Lunaris."],
      ["The night of falling stars", "Led the royal guard across the frozen river as the palace fell."],
      ["A promise kept", "Set out to gather the scattered pieces of the Astral Crown."]
    ],
    skills: [
      ["sword", "Moonlit Slash", 12, "Strike one enemy twice with moonlight. Each hit deals 90% of Strength as ice damage."],
      ["snowflake", "Frost Nova", 24, "Deal ice damage equal to 160% of Magic to all enemies and slow them for two turns."],
      ["shield", "Aether Ward", 18, "Absorb the next spell aimed at an ally and restore 10 MP to Lyra."],
      ["zap", "Stellar Rush", 32, "Blink behind a foe and deal 240% of Strength as lightning damage."],
      ["moon", "Eclipse", 50, "Combine sword and spell to deal ice damage equal to 180% of Strength and Magic to all enemies."]
    ]
  },
  {
    id: "kael", name: "Kael Voss", job: "Vanguard", icon: "shield", level: 44,
    portrait: "Black-haired knight in crimson armor and a fur cloak beneath a full moon.",
    gauges: [[3890,4520],[86,140],[18870,32000]],
    base: [118,118,56,77,80,55], kit: [4,5,6,7,13], weights: [3,3,1,1,1,1],
    resists: [40,5,10,20], affinity: "Fire", role: "Protector",
    home: "Ashfall", age: 28, epithet: "The Red Wolf",
    bio: "Kael earned his name holding a mountain pass against the ash beasts. Since the fall of his clan, he has lent his sword to anyone willing to walk back into the fire.",
    history: [
      ["First blood", "Tracked the beast that burned his village into the northern crags."],
      ["Ember oath", "Took command of the last watch at Ashfall Pass."],
      ["An old debt", "Joined Lyra in search of the crown that once bound the beasts."]
    ],
    skills: [
      ["shield", "Iron Guard", 8, "Take the next physical hit for an ally and reduce its damage by half."],
      ["flame", "Flame Rend", 14, "Strike one enemy for 180% of Strength as fire damage."],
      ["shield-half", "Rally", 16, "Raise the party’s Defense by 25% for three turns."],
      ["mountain", "Earthsplitter", 28, "Deal physical damage to all foes and stagger enemies below half health."],
      ["sun", "Blazing Aegis", 35, "Negate fire damage for the party for three turns and reflect it back at the caster."]
    ]
  },
  {
    id: "mira", name: "Mira Elen", job: "Starweaver", icon: "wand-sparkles", level: 41,
    portrait: "Pink-haired elf in lavender robes holding a glowing amethyst staff beneath a full moon.",
    gauges: [[2110,2620],[288,350],[17100,26000]],
    base: [42,58,130,104,98,88], kit: [8,9,10,11,14], weights: [1,1,3,3,2,2],
    resists: [5,20,35,40], affinity: "Wind", role: "Healer",
    home: "Vesper Vale", age: 26, epithet: "Keeper of the Vale",
    bio: "In Vesper Vale, the stars give a name to every newborn child. Mira hears them still, long after the sky went silent, calling her to the ruins of Lunaris.",
    history: [
      ["The listening pool", "Heard her first prophecy in the waters of the vale."],
      ["A missing star", "Discovered a gap in the constellation of the Crown."],
      ["Over the ridge", "Followed a trail of stardust to Lyra’s camp."]
    ],
    skills: [
      ["heart", "Starlight", 14, "Restore one ally’s HP by 240% of Magic."],
      ["wind", "Gale Song", 24, "Strike all enemies with a blast of wind for 145% of Magic."],
      ["droplet", "Purify", 12, "Remove poison, silence and blindness from one ally."],
      ["star", "Wishing Star", 40, "Revive a fallen ally with half their maximum HP."],
      ["sparkles", "Astral Rain", 54, "Restore the whole party’s HP by 180% of Magic and raise Spirit for two turns."]
    ]
  }
];

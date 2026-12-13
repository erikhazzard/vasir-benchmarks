const attributes = [
  { name: "Attack", icon: "sword" },
  { name: "Defense", icon: "shield" },
  { name: "Magic", icon: "spark" },
  { name: "Resistance", icon: "drop" },
  { name: "Speed", icon: "bolt" },
  { name: "Luck", icon: "eye" },
];

function item(name, rarity, stat, bonus, description) {
  return { name, rarity, stat, bonus, description };
}

function ability(name, type, icon, cost, description) {
  return { name, type, icon, cost, description };
}

const characters = [
  {
    id: "aveline",
    name: "Aveline Voss",
    job: "Warden",
    sigil: "shield",
    level: 32,
    hp: [2480, 2860],
    mp: [164, 220],
    xp: [6420, 9000],
    stats: { Attack: 106, Defense: 85, Magic: 68, Resistance: 103, Speed: 76, Luck: 52 },
    gear: [
      { slot: "Main hand", icon: "sword", items: [
        item("Oathkeeper", "Relic", "Attack", 42, "The wardens of the Vale pass this blade to the knight who takes the first watch."),
        item("Gloamsteel Blade", "Rare", "Attack", 47, "Folded from black steel recovered beneath the fallen watchtower."),
      ] },
      { slot: "Off hand", icon: "shield", items: [
        item("Bastion Shield", "Rare", "Defense", 20, "Its broad face bears the dents of a dozen sieges."),
        item("Silverleaf Buckler", "Uncommon", "Defense", 16, "A nimble shield hammered from the silverwood’s lightest alloy."),
      ] },
      { slot: "Armor", icon: "armor", items: [
        item("Verdigris Plate", "Rare", "Defense", 21, "Bronze fittings fasten a cloak to this weathered steel plate."),
      ] },
      { slot: "Accessory", icon: "ring", items: [
        item("Ring of Resolve", "Uncommon", "Resistance", 10, "An unbroken band inscribed with the first line of the Warden’s oath."),
      ] },
    ],
    abilities: [
      ability("Aegis Strike", "Physical", "sword", "12 MP", "Strike one foe and grant yourself a barrier equal to 20% of your maximum HP."),
      ability("Stand Together", "Support", "shield", "24 MP", "Raise the party’s Defense by 20% for the next three turns."),
      ability("Second Wind", "Recovery", "heart", "18 MP", "Restore 30% of your maximum HP and remove one negative status."),
      ability("Citadel’s Oath", "Limit Break", "spark", "Full gauge", "For one round, intercept all damage aimed at allies and reduce it by half."),
    ],
  },
  {
    id: "rowan",
    name: "Rowan Ash",
    job: "Arcanist",
    sigil: "flame",
    level: 30,
    hp: [1360, 1820],
    mp: [302, 360],
    xp: [4820, 8200],
    stats: { Attack: 58, Defense: 60, Magic: 116, Resistance: 114, Speed: 89, Luck: 61 },
    gear: [
      { slot: "Main hand", icon: "staff", items: [
        item("Emberglass Staff", "Relic", "Magic", 44, "An ember suspended in glass has burned here for three generations."),
        item("Cinder Branch", "Rare", "Magic", 49, "Cut from a yew that survived the long fire in the Ashwood."),
      ] },
      { slot: "Off hand", icon: "spark", items: [
        item("Kindled Focus", "Rare", "Magic", 12, "A polished stone that grows warm in the moments before a spell."),
      ] },
      { slot: "Armor", icon: "armor", items: [
        item("Ashweave Mantle", "Rare", "Defense", 14, "Thick bands of ash-dyed wool conceal a spell of protection."),
      ] },
      { slot: "Accessory", icon: "ring", items: [
        item("Shelter Charm", "Uncommon", "Resistance", 16, "A bronze charm carried by Arcanists who travel beyond the city gates."),
        item("Pilgrim’s Seal", "Uncommon", "Resistance", 11, "The little brass seal of a sanctuary that once sheltered travelers."),
      ] },
    ],
    abilities: [
      ability("Ember Lance", "Fire", "flame", "22 MP", "Cast a tightly focused lance of fire at a single foe and inflict Burn for two turns."),
      ability("Ward of Ash", "Support", "shield", "20 MP", "Grant one ally a ward that absorbs the next hostile spell."),
      ability("Draw Aether", "Recovery", "drop", "0 MP", "Recover 15% of your maximum MP. Can be used once per battle."),
      ability("Falling Sun", "Limit Break", "spark", "Full gauge", "Call down an ember that deals heavy fire damage to every foe."),
    ],
  },
  {
    id: "mira",
    name: "Mira Sable",
    job: "Ranger",
    sigil: "bow",
    level: 31,
    hp: [2010, 2130],
    mp: [128, 180],
    xp: [7180, 8600],
    stats: { Attack: 101, Defense: 64, Magic: 55, Resistance: 87, Speed: 132, Luck: 82 },
    gear: [
      { slot: "Main hand", icon: "bow", items: [
        item("Yew of the Vale", "Relic", "Attack", 36, "This bow is cut from a fallen branch of the forest’s oldest yew."),
        item("Windward Recurve", "Rare", "Attack", 40, "A light recurve made for the ridgelines where the wind never settles."),
      ] },
      { slot: "Off hand", icon: "feather", items: [
        item("Thornflight Quiver", "Rare", "Speed", 15, "Feathered arrows sit within easy reach in this waxed leather quiver."),
      ] },
      { slot: "Armor", icon: "armor", items: [
        item("Gladeguard Leathers", "Rare", "Defense", 18, "Overlapping leather scales turn aside thorns and glancing blows."),
        item("Reedstitch Jerkin", "Uncommon", "Defense", 13, "Soft armor patterned after the river reeds along the southern marsh."),
      ] },
      { slot: "Accessory", icon: "ring", items: [
        item("Hawkeye Band", "Uncommon", "Luck", 10, "A pale piece of amber holds the curve of a hawk’s talon."),
      ] },
    ],
    abilities: [
      ability("Pinning Shot", "Physical", "bow", "10 MP", "Damage one foe and reduce its Speed by 30% for two turns."),
      ability("Hawk’s Sight", "Support", "eye", "14 MP", "Reveal a foe’s weaknesses and raise your own critical hit chance."),
      ability("Gale Step", "Wind", "feather", "20 MP", "Evade the next physical attack and strike back with wind damage."),
      ability("Silver Rain", "Limit Break", "spark", "Full gauge", "Loose a volley of silver arrows that strikes every foe twice."),
    ],
  },
];

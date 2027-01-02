export const attributes = {
  attack: 'Attack',
  defense: 'Defense',
  magic: 'Magic',
  resistance: 'Magic Defense',
  speed: 'Speed',
  luck: 'Luck'
}

export const slots = ['Weapon', 'Head', 'Body', 'Hands', 'Feet', 'Accessory']

export const gear = [
  ['Astral Edge', {attack:60, magic:18, speed:8}],
  ['Valkyrie Circlet', {defense:14, resistance:22, magic:12}],
  ['Celestial Mail', {defense:56, resistance:25}],
  ['Aegis Gauntlets', {attack:12, defense:20}],
  ['Silver Greaves', {defense:20, speed:14}],
  ['Azure Pendant', {resistance:22, magic:16, luck:8}],
  ['Emberfang', {attack:78, speed:6}],
  ['Dawn Helm', {defense:34, attack:6, resistance:10}],
  ['Duskplate', {defense:64, attack:10, speed:-4}],
  ['Falcon Grips', {attack:16, speed:18, luck:4}],
  ['Wayfarer Boots', {speed:28, luck:10}],
  ['Twilight Ring', {magic:12, speed:12, luck:24}],
  ['Astral Scepter', {magic:75, resistance:14}],
  ['Oracle Hat', {magic:32, resistance:16}],
  ['Sylvan Recurve', {attack:45, speed:32, luck:14}],
  ['Forest Hood', {speed:18, luck:20, defense:8}],
].map(([name, bonuses], id) => ({name, bonuses, id}))

export const party = [
  {
    id:'seren', name:'Seren Vale', role:'Lunar Knight', glyph:'knight', level:42,
    vitals:[[3420,4180], [186,240], [12450,18000]],
    base:[176,82,96,89,106,64],
    equipment:[0,1,2,3,4,5],
    weapons:[0,6], helmets:[1,7], priority:'defense',
    origin:'Asterfall', age:25, affinity:'Light', allegiance:'Order of the Moon',
    story:'Seren stood watch at the western gate on the night the moon went dark. By dawn the city was empty, and a strange blue light burned along the edge of her sword.',
    goal:'Find the missing citizens of Asterfall.',
    skills:[
      ['Crescent Slash',12,'attack','Sweep your blade in a silver arc, dealing physical damage to all enemies in front of you.'],
      ['Moonlit Aegis',24,'defense','Raise a barrier that absorbs damage equal to 30% of your maximum HP for three turns.'],
      ['Radiant Thrust',18,'magic','Pierce a single foe with a lance of light. Deals double damage to enemies weak to light.'],
      ['Starlight Veil',32,'resistance','Protect the party from magic damage and remove silence for four turns.'],
      ['Silver Rush',14,'speed','Dash at a distant enemy. The next attack against that enemy is guaranteed to hit.'],
      ['Eclipse',0,'knight','Unleash the full strength of Astral Edge in a flurry of seven strikes against a single enemy.']
    ]
  },
  {
    id:'kael', name:'Kael Voss', role:'Star Magus', glyph:'mage', level:41,
    vitals:[[2160,2540],[358,418],[13920,16200]],
    base:[66,32,142,106,72,54],
    equipment:[12,13,2,3,10,11],
    weapons:[12,0], helmets:[13,1], priority:'magic',
    origin:'Velaris', age:27, affinity:'Shadow', allegiance:'Astral Archive',
    story:'A prodigy of the Astral Archive, Kael lost his title when he opened the forbidden atlas. Its stars have been shifting ever since, drawing a path toward the vanished city.',
    goal:'Read the final page of the moving atlas.',
    skills:[
      ['Shadow Bolt',16,'attack','Fire a bolt of dark energy at one enemy, ignoring half of its magic defense.'],
      ['Void Ward',24,'defense','Draw a circle of starlight that absorbs the next physical attack against an ally.'],
      ['Meteor Shower',40,'magic','Call down five shards of starfire on random enemies.'],
      ['Spell Mirror',22,'resistance','Reflect the next hostile spell back at its caster.'],
      ['Time Shift',18,'speed','Advance one ally to the front of the turn order.'],
      ['Supernova',0,'mage','Collapse a star into a burst of arcane energy, dealing immense magic damage to all enemies.']
    ]
  },
  {
    id:'lyra', name:'Lyra Ashen', role:'Wind Ranger', glyph:'ranger', level:40,
    vitals:[[2860,3070],[125,205],[9570,14500]],
    base:[134,42,64,86,103,76],
    equipment:[14,15,8,9,10,5],
    weapons:[14,6], helmets:[15,7], priority:'speed',
    origin:'Eldergrove', age:26, affinity:'Wind', allegiance:'Verdant Watch',
    story:'Lyra knows every trail beneath the elder trees. When a silver arrow fell from a cloudless sky, she followed its flight back across the mountains and into the company of strangers.',
    goal:'Discover who forged the silver arrow.',
    skills:[
      ['Twin Arrows',10,'attack','Loose two arrows at one enemy. Each hit has a chance to strike a weak point.'],
      ['Briar Snare',18,'defense','Bind an enemy with thorny vines and reduce its damage for three turns.'],
      ['Gale Shot',22,'magic','Send a wind-charged arrow through a line of enemies.'],
      ['Forest Grace',30,'resistance','Cleanse the party of poison and grant immunity to it for three turns.'],
      ['Quickstep',16,'speed','Double your speed and dodge the next attack.'],
      ['Tempest',0,'ranger','Summon a storm of arrows that deals wind damage to all enemies and interrupts spellcasting.']
    ]
  }
]

export function choices(hero) {
  return [hero.weapons, hero.helmets, [2,8], [3,9], [4,10], [5,11]]
}

export function totals(hero, items) {
  return Object.keys(attributes).map((key,i) =>
    items.reduce((sum,id) => sum + (gear[id].bonuses[key] || 0), hero.base[i])
  )
}

const storageKey = 'moonlit-party-v1'
export function restoreGear() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    party.forEach(hero => {
      const items = saved?.[hero.id]
      if (Array.isArray(items) && items.length === slots.length &&
        choices(hero).every((allowed,i) => allowed.includes(items[i]))) {
        hero.equipment = items
      }
    })
  } catch {
    // Storage can be disabled in embedded browsers.
  }
}

export function equip(hero, items) {
  hero.equipment = items
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(
      party.map(member => [member.id, member.equipment])
    )))
  } catch {
    // Changes remain available for this visit.
  }
}

export function optimize(hero, attribute) {
  return choices(hero).map((options,index) => {
    const value = id => gear[id].bonuses[attribute] || 0
    return options.reduce((best,id) => value(id) > value(best) ? id : best, hero.equipment[index])
  })
}

const paths = {
  party:'<path d="M2 20v-1a5 5 0 0 1 5-5h2m6-1a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8-1a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm2 8v-1a6 6 0 0 1 12 0v1Z"/>',
  swords:'<path d="m3 3 4 1 13 14-2 2L4 7ZM4 20l5-5m7-7 4-5 1 4-5 5M2 16l6 6m8-1 6-6"/>',
  sword:'<path d="m4 20 5-5m-4-2 6 6m-3-6L18 3l3-1-1 5L10 17"/>',
  sparkles:'<path d="m12 2 2.4 7.6L21 12l-6.6 2.4L12 22l-2.4-7.6L3 12l6.6-2.4ZM4 2v4M2 4h4m14 13v4m-2-2h4"/>',
  star:'<path d="m12 2 2.6 7.4L21 12l-6.4 2.6L12 22l-2.6-7.4L3 12l6.4-2.6Z"/>',
  coins:'<ellipse cx="10" cy="6" rx="7" ry="3"/><path d="M3 6v4c0 1.7 3.1 3 7 3 2 0 3.9-.3 5.2-1M3 10v4c0 1.7 3.1 3 7 3m0 0c1.4 2.5 8.6 3.1 11 0v-5m-4-6v3"/><ellipse cx="16" cy="12" rx="5" ry="2.5"/>',
  sound:'<path d="m4 9 4 0 5-4v14l-5-4H4Zm12-1a7 7 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>',
  right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',
  crown:'<path d="m2 6 5 4 5-7 5 7 5-4-3 12H5Zm4 15h12"/>',
  shield:'<path d="m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5Zm0 4v12"/>',
  crystal:'<path d="m12 2 7 8-7 12-7-12Zm0 0 2 8-2 12-2-12Zm-7 8h14"/>',
  wind:'<path d="M3 8h11c5 0 5-7 1-6M2 12h15c5 0 6 7 1 7M4 16h5c4 0 4 6 0 5"/>',
  luck:'<path d="M12 11c-7-8-12 0-5 3-5 5 2 10 5 1 6 7 12 0 5-3 6-6-2-11-5-1Zm0 3-2 8"/>',
  spirit:'<path d="M13 2c0 6 6 7 6 12a7 7 0 1 1-14 0c0-3 2-6 4-8 0 4 2 5 3 5 2-3 1-5 1-9Z"/>',
  stats:'<path d="m12 2 9 10-9 10-9-10Zm-5 11 3 3 7-8"/><path d="M1 12h3m16 0h3"/>',
  armor:'<path d="m7 3-5 4 3 5 3-2-1 10 5 2 5-2-1-10 3 2 3-5-5-4c-1 5-9 5-10 0Z"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',book:'<path d="M3 4h5c2 0 3 1 4 2 1-1 2-2 4-2h5v15h-5c-2 0-3 0-4 2-1-2-2-2-4-2H3Zm9 2v15"/>',
  pin:'<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  bow:'<path d="M3 3c10 1 17 8 18 18L3 3Zm0 0 1 16 17 2M3 21 18 6m-5 0h5v5"/>',
  check:'<path d="m4 12 5 5L20 6"/>',close:'<path d="m5 5 14 14m0-14L5 19"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
  moon:'<path d="M20 15A9 9 0 0 1 8 3a9.5 9.5 0 1 0 12 12Z"/>'
};
const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+paths[name]+'</svg>';
const imagePath = key => 'assets/'+key+'.webp';
const number = n => n.toLocaleString('en-US');
const stats = [['Strength','sword'],['Magic','sparkles'],['Vitality','shield'],['Spirit','spirit'],['Agility','wind'],['Luck','luck']];
const slots = ['Weapon','Armor','Accessory'];
// Every attribute total includes the selected equipment bonuses.
const item = (name,art,stat,bonus,detail) => ({name,art,stat,bonus,detail});
const pendant = [
  item('Astral Pendant','charm',3,12,'A sliver of the first sky, set in a circlet of old gold.'),
  item('Fortune Talisman','charm',5,14,'A sea-glass charm worn by travelers crossing the starless passes.')
];
const characters = [
 {id:'kael',first:'Kael',last:'Ashborne',job:'Spellblade',symbol:'swords',lv:32,hp:[2480,2680],mp:[186,220],xp:[18420,25000],base:[72,68,59,49,57,42],epithet:'A wandering knight bound to a forgotten oath.',origin:'Eryndor Highlands',bio:'When the last watchtower of Eryndor fell silent, Kael was the only knight to return. He carries its broken oath in the runes of his blade, each one stirring to life when he draws on the aether. Now he follows the highland roads with two companions, listening for a voice he once swore to protect.',
 gear:[
  [item('Duskfang','sword',0,14,'A silver blade quenched in the fading light of an eclipse.'),item('Runebound Edge','sword',1,16,'Blue runes along its fuller turn a practiced strike into a spell.')],
  [item('Nightward Cuirass','armor',2,12,'Tempered steel from the forges beneath the old northern keep.'),item('Windsteel Plate','armor',4,10,'Thin overlapping plates let their wearer move like a breath of wind.')],pendant],
 skills:[['Rift Slash','sword',24,'Physical · Single target','Split the air with an aether-charged blade, dealing physical damage to one foe.'],['Astral Guard','shield',18,'Support · Self','Weave a ward of starlight that absorbs the next incoming blow.'],['Duskflare','spirit',36,'Magic · All enemies','Release a wave of twilight flame across the battlefield.']]},
 {id:'lyra',first:'Lyra',last:'Vaelis',job:'Starweaver',symbol:'sparkles',lv:31,hp:[1630,1820],mp:[328,360],xp:[14600,23000],base:[32,82,42,76,59,51],epithet:'A keeper of starlight from the moonlit wood.',origin:'The Silverwood',bio:'In the Silverwood, every constellation has a name and every name has a song. Lyra once tended the observatory beneath its oldest tree. When a star vanished from the winter sky, she left the forest with her moonstaff and the only chart that still marked its place.',
 gear:[[item('Lunaris Staff','staff',1,18,'Silver branches cradle a crystal that remembers the moon.'),item('Oracle’s Crook','staff',3,17,'A staff carried by the keepers of the ancient star charts.')],[item('Starseer Mantle','cloak',3,13,'A mantle lined with threads spun under a winter constellation.'),item('Windsong Cloak','cloak',4,12,'Light silk that rustles whenever a hidden path draws near.')],pendant],
 skills:[['Starfall','sparkles',32,'Magic · All enemies','Call down a shower of fallen stars, dealing arcane damage to every enemy.'],['Moonlit Grace','moon',22,'Healing · One ally','Gather the silver light of the moon to restore an ally’s health.'],['Celestial Veil','shield',26,'Support · All allies','Wrap the party in a luminous veil that reduces incoming magic damage.']]},
 {id:'rhys',first:'Rhys',last:'Calder',job:'Wildwarden',symbol:'bow',lv:30,hp:[2140,2290],mp:[142,168],xp:[12950,21200],base:[66,38,63,44,76,61],epithet:'A quiet sentinel of the mountain paths.',origin:'The Grey Marches',bio:'Rhys knows the Grey Marches by the bend of each pine and the shape of every ridge. For years he guided travelers through its shifting passes. When the mountain spirits began to leave their ancient groves, he followed their tracks down into the highlands.',
 gear:[[item('Thornwood Bow','bow',4,16,'A bow grown from a single branch of an ancient guardian tree.'),item('Eagleheart Bow','bow',0,15,'A longbow with a powerful draw, fashioned in the high passes.')],[item('Warden’s Cloak','cloak',2,12,'Weathered green cloth and oiled leather, stitched for a lifetime on the road.'),item('Mistwalker Wrap','cloak',4,11,'A hooded cloak the color of mist above the treeline.')],pendant],
 skills:[['Piercing Gale','bow',18,'Physical · Single target','Loose a wind-guided arrow that pierces the defenses of one foe.'],['Briar Snare','luck',16,'Control · Single target','Entangle an enemy in a thicket of living thorns.'],['Hawk’s Focus','sun',20,'Support · Self','Steady your breathing to increase the critical chance of your next shot.']]}
];
const byId = id => document.getElementById(id);
const dialog = byId('dialog');
let current=0, view='Characters', audioContext, lastTrigger;
function readSave(){try{return JSON.parse(localStorage.getItem('aetherfall-loadout-v1'))||{}}catch{return {}}}
const save=readSave();
function persist(){try{localStorage.setItem('aetherfall-loadout-v1',JSON.stringify(save))}catch{}}
function equipped(c,slot){return save[c.id+'-'+slot]===1?1:0}
function currentSkill(c){const n=save[c.id+'-skill'];return Number.isInteger(n)&&n>=0&&n<3?n:0}
function attributeValues(c){const a=[...c.base];c.gear.forEach((items,s)=>{const g=items[equipped(c,s)];a[g.stat]+=g.bonus});return a}
function chime(){if(!save.sound)return;try{audioContext??=new AudioContext();audioContext.resume();const tone=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;tone.type='sine';tone.frequency.setValueAtTime(698.46,t);tone.frequency.setValueAtTime(1046.5,t+.055);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.038,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+.23);tone.connect(gain).connect(audioContext.destination);tone.start(t);tone.stop(t+.24)}catch{}}
function fillIcons(parent=document){parent.querySelectorAll('i[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))}
function vital(label,[value,max]){return '<div class="vital '+label.toLowerCase()+'"><div class="vital-line"><span class="vital-label">'+label+'</span><span class="vital-nums">'+number(value)+' <small>/ '+number(max)+'</small></span></div><div class="bar"><span style="width:'+value/max*100+'%"></span></div></div>'}
function hero(c){return `
<img class="hero-art" src="${imagePath(c.id)}" alt="${c.first} overlooking ${c.origin}"><div class="hero-shade"></div>
${['tl','tr','bl','br'].map(corner=>'<span class="hero-corner '+corner+'"></span>').join('')}
<div class="hero-content"><span class="leader">${icon(current===0?'crown':'party')}${current===0?'Party leader':'Party member'}</span>
<div class="identity"><h2 class="hero-name"><span>${c.first}</span><span>${c.last}</span></h2><div class="class-line">${icon(c.symbol)}<span class="class-label">${c.job}</span><i class="dot"></i><span class="level">Lv. ${c.lv}</span></div><p class="hero-description">${c.epithet}</p></div>
<div class="vitals">${vital('HP',c.hp)}${vital('MP',c.mp)}</div></div>
<div class="hero-base"><div class="xp"><div class="xp-row"><strong>EXP</strong><span>${number(c.xp[0])} <small>/ ${number(c.xp[1])}</small></span></div><div class="bar"><span style="width:${c.xp[0]/c.xp[1]*100}%"></span></div></div><button class="info-button" data-info>${icon('book')} Character info</button></div>`}
function sectionHead(label,symbol,control=''){return '<div class="panel-head"><i>'+icon(symbol)+'</i><h2>'+label+'</h2>'+control+'</div>'}
function attributePanel(c){const values=attributeValues(c);return '<section class="panel">'+sectionHead('Attributes','stats')+'<div class="attributes">'+stats.map(([name,symbol],i)=>'<div class="attribute">'+icon(symbol)+'<span class="label">'+name+'</span><strong>'+values[i]+'</strong></div>').join('')+'</div></section>'}
function thumb(g){return '<span class="item-thumb"><img src="'+imagePath(g.art)+'" alt=""></span>'}
function gearRows(c){return slots.map((slot,s)=>{const g=c.gear[s][equipped(c,s)];return '<button class="gear-row" data-slot="'+s+'" aria-label="Change '+slot.toLowerCase()+', '+g.name+'">'+thumb(g)+'<span class="item-text"><span class="eyelabel">'+slot+'</span><span class="item-name">'+g.name+'</span></span><span class="row-end">'+icon('right')+'</span></button>'}).join('')}
function gearPanel(c){return '<section class="panel gear-panel">'+sectionHead('Equipment','armor',view==='Characters'?'<button class="corner-link" data-view="Equipment" aria-label="Manage equipment">'+icon('arrow')+'</button>':'')+'<div class="gear-list">'+gearRows(c)+'</div></section>'}
function skillPanel(c){return '<section class="panel skill-panel">'+sectionHead('Learned abilities','sparkles')+'<div>'+c.skills.map(([name,sym,cost,type],i)=>'<button class="gear-row skill-row" data-skill="'+i+'"><span class="ability-icon">'+icon(sym)+'</span><span class="item-text"><span class="eyelabel">'+type+'</span><span class="item-name">'+name+'</span></span><span class="skill-cost">'+cost+' MP</span></button>').join('')+'</div></section>'}
function render(){
 const c=characters[current];
 const title={Characters:'Character overview',Equipment:'Equipment',Abilities:'Abilities'}[view];
 byId('page-title').textContent=title;document.title='Aetherfall Chronicles · '+title;
 document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.view===view);if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 byId('page-count').innerHTML='0'+(current+1)+' <b>/</b> 03';
 byId('hero').innerHTML=hero(c);
 byId('sidebar').innerHTML=view==='Characters'?attributePanel(c)+gearPanel(c):view==='Equipment'?gearPanel(c)+attributePanel(c):skillPanel(c)+'<section class="panel signature">'+sectionHead('Signature ability','star')+'<h3>'+c.skills[currentSkill(c)][0]+'</h3><p>'+c.skills[currentSkill(c)][4]+'</p></section>';
 byId('party').innerHTML=characters.map((p,i)=>'<button data-member="'+i+'" class="party-card '+(i===current?'selected':'')+'" aria-pressed="'+(current===i)+'" aria-label="Select '+p.first+' '+p.last+'"><span class="party-img" style="background-image:url('+imagePath(p.id+'-face')+')"></span><span class="party-text"><span class="party-name">'+p.first+' '+p.last+'</span><span class="party-job">'+p.job+'</span></span><span class="party-level">Lv. '+p.lv+'</span>'+(current===i?'<span class="selection-gem" aria-hidden="true">✦</span>':'')+'</button>').join('');
 byId('sound').innerHTML=icon(save.sound?'sound':'mute');byId('sound').setAttribute('aria-pressed',String(!!save.sound));byId('sound').setAttribute('aria-label',save.sound?'Mute menu sounds':'Enable menu sounds');byId('sound').title=byId('sound').getAttribute('aria-label');
}
function setCharacter(i){current=(i+characters.length)%characters.length;render();byId('announcement').textContent=characters[current].first+' '+characters[current].last+' selected.'}
function openDialog(content,label,trigger){lastTrigger=trigger;byId('dialog-inner').innerHTML='<button class="dialog-close" aria-label="Close dialog" data-close>'+icon('close')+'</button><span class="eyelabel dialog-label">'+label+'</span>'+content;dialog.showModal()}
function showInfo(trigger){const c=characters[current];openDialog('<h2 id="dialog-title">'+c.first+' '+c.last+'</h2><div class="bio-art" style="background-image:url('+imagePath(c.id)+')"></div><div class="bio-meta"><span>'+icon(c.symbol)+c.job+'</span><span>'+icon('pin')+c.origin+'</span></div><p class="bio-copy">'+c.bio+'</p>','Character chronicle',trigger)}
function showSlot(s,trigger){const c=characters[current],items=c.gear[s],e=equipped(c,s);openDialog('<h2 id="dialog-title">'+slots[s]+' selection</h2><p class="dialog-sub">'+c.first+' '+c.last+' · '+c.job+'</p><div class="options">'+items.map((g,i)=>'<button class="option '+(i===e?'equipped':'')+'" data-equip="'+s+'-'+i+'" '+(i===e?'disabled':'')+'>'+thumb(g)+'<span><span class="item-name">'+g.name+'</span><span class="bonus">'+stats[g.stat][0]+' +'+g.bonus+'</span></span><span class="option-state">'+(i===e?icon('check')+' Equipped':'Equip '+icon('right'))+'</span><span class="option-description">'+g.detail+'</span></button>').join('')+'</div>','Equipment',trigger)}
function showSkill(i,trigger){const c=characters[current],[name,sym,cost,type,detail]=c.skills[i];openDialog('<h2 id="dialog-title">'+name+'</h2><div class="skill-detail"><span class="ability-icon">'+icon(sym)+'</span><div><span class="eyelabel">'+type+'</span><span class="bonus">'+cost+' MP</span></div></div><p class="bio-copy">'+detail+'</p><button class="action-button" data-signature="'+i+'" '+(currentSkill(c)===i?'disabled':'')+'>'+(currentSkill(c)===i?'Signature ability equipped':'Set as signature ability')+'</button>',c.job+' ability',trigger)}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='sound'){save.sound=!save.sound;persist();render();chime();return}chime();
 if(b.dataset.view){view=b.dataset.view;render();return}
 if(b.hasAttribute('data-member')){const i=Number(b.dataset.member);setCharacter(i);document.querySelector('[data-member="'+i+'"]').focus({preventScroll:true});return}
 if(b.dataset.step){setCharacter(current+Number(b.dataset.step));return}
 if(b.hasAttribute('data-info')){showInfo(b);return}
 if(b.hasAttribute('data-slot')){showSlot(Number(b.dataset.slot),b);return}
 if(b.hasAttribute('data-skill')){showSkill(Number(b.dataset.skill),b);return}
 if(b.hasAttribute('data-close')){dialog.close();return}
 const c=characters[current];
 if(b.dataset.equip){const [s,i]=b.dataset.equip.split('-').map(Number);save[c.id+'-'+s]=i;persist();dialog.close();render();document.querySelector('[data-slot="'+s+'"]').focus();byId('announcement').textContent=c.gear[s][i].name+' equipped.'}
 if(b.hasAttribute('data-signature')){const i=Number(b.dataset.signature);save[c.id+'-skill']=i;persist();dialog.close();render();document.querySelector('[data-skill="'+i+'"]').focus();byId('announcement').textContent=c.skills[i][0]+' set as signature ability.'}
});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true})});
document.addEventListener('keydown',e=>{if(dialog.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();chime();const focused=document.activeElement?.hasAttribute('data-member');setCharacter(current+(e.key==='ArrowRight'?1:-1));if(focused)document.querySelector('[data-member="'+current+'"]').focus()}if(e.key.toLowerCase()==='i'){e.preventDefault();showInfo(document.querySelector('[data-info]'))}});
fillIcons();render();

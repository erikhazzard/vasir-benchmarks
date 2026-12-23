import './style.css'
import { glyphs } from './glyphs.js'
import { attributes, slots, gear, party, choices, totals, restoreGear, equip, optimize } from './game.js'

const $ = selector => document.querySelector(selector)
const dialog = $('#dialog')
const pages = ['Overview','Abilities','Profile']
const art = id => '/art/' + id + '.webp'
const number = value => value.toLocaleString('en-US')
const keys = Object.keys(attributes)
const arrow = '<svg class="chevron" viewBox="0 0 14 22" aria-hidden="true"><path fill="currentColor" d="M1 1L13 11 1 21 7.2 11Z"/></svg>'
const heading = label => `<h2>${label}<span class="rule"></span></h2>`
const itemIcon = id => `<span class="item-icon" aria-hidden="true"><span style="--x:${id%4*100/3}%;--y:${Math.floor(id/4)*100/3}%"></span></span>`
let hero = party[0]
let page = 0
let ability = 0
let confirmAction
let toastTimer

restoreGear()
$('#art').innerHTML = party.map(member => `<img id="${member.id}" src="${art(member.id)}" alt="" fetchpriority="${member === hero ? 'high' : 'low'}">`).join('')
$('#motes').innerHTML = Array.from({length:54}, (_,i) =>
  `<i style="left:${(i*38.1966)%100}%;top:${(i*61.71)%100}%;--delay:-${(i*5.351)%9}s;--size:${1+i%3*.7}px"></i>`
).join('')

function renderHeader() {
  $('#party').innerHTML = `
    <button aria-label="Previous character" data-action="prev">${arrow}</button>
    ${party.map(({name,id},index) => `
      <button class="portrait" data-action="character" data-index="${index}" aria-pressed="${hero.id===id}" aria-label="${name}" title="${name}">
        <span style="background-image:url('${art(id)}')"></span>
      </button>`).join('')}
    <button aria-label="Next character" data-action="next">${arrow}</button>`
  $('#pages').innerHTML = pages.map((name,index) => `
    <button aria-current="${index===page?'page':'false'}" data-action="page" data-index="${index}">${name}</button>`).join('')
}

function identity() {
  return `<section class="identity">
    <h1>${hero.name}</h1>
    <div class="job">
      ${glyphs[hero.glyph]}${hero.role}
      <span class="rank">Lv. <strong>${hero.level}</strong></span>
    </div>
  </section>`
}

function vitals() {
  return `<div class="vitals">${hero.vitals.map(([current,max],index) => {
    const name = ['HP','MP','EXP'][index]
    return `<div class="vital ${name}">
      <div><b>${name}</b><span>${number(current)}<small>/</small><em>${number(max)}</em></span></div>
      <div class="track"><div style="width:${100*current/max}%"></div></div>
    </div>`
  }).join('')}</div>`
}

function attributeRows(items, compare = false) {
  const stats = totals(hero, items)
  const original = totals(hero, hero.equipment)
  return `<dl class="stats">${keys.map((key,index) => {
    const change = stats[index] - original[index]
    return `<div>
      <dt>${glyphs[key]}${attributes[key]}</dt>
      <dd>${stats[index]}${compare ? `<span class="change ${change>0?'up':change<0?'down':''}">${change ? (change>0?'+':'')+change : '—'}</span>` : ''}</dd>
    </div>`
  }).join('')}</dl>`
}

function equipment() {
  return `<section class="gear column">
    ${heading('Equipment')}
    <div class="items">${hero.equipment.map((id,index) => `
      <button data-action="gear" data-index="${index}" aria-haspopup="dialog">
        ${itemIcon(id)}
        <span><small>${slots[index]}</small>${gear[id].name}</span>${arrow}
      </button>`).join('')}
    </div>
    <button class="ornate" data-action="optimize" aria-haspopup="dialog">${glyphs.magic}Optimize Gear</button>
  </section>`
}

function overview() {
  return `<div class="status column">
    ${identity()}${vitals()}
    <section class="attributes">${heading('Attributes')}${attributeRows(hero.equipment)}</section>
  </div>${equipment()}`
}

function abilities() {
  const [name,cost,icon,description] = hero.skills[ability]
  return `<div class="column skills">
    ${identity()}
    <section>${heading('Abilities')}
      <div class="items">${hero.skills.map(([title,mp,key],index) => `
        <button data-action="skill" data-index="${index}" aria-pressed="${index===ability}">
          <span class="skill-icon">${glyphs[key]}</span><span><small>${mp?mp+' MP':'Limit Break'}</small>${title}</span>${arrow}
        </button>`).join('')}
      </div>
    </section>
  </div>
  <section class="column skill-detail" aria-live="polite">
    ${heading('Ability Details')}
    <div class="skill-emblem">${glyphs[icon]}</div>
    <h3>${name}</h3><small>${cost ? cost+' MP':'Limit Break'}</small>
    <p>${description}</p>
  </section>`
}

function profile() {
  const facts = {Age:hero.age, Origin:hero.origin, Affinity:hero.affinity, Allegiance:hero.allegiance}
  return `<div class="column profile">${identity()}
    <section>${heading('Profile')}
      <dl class="stats">${Object.entries(facts).map(([key,value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
    </section>
  </div>
  <section class="column story">
    ${heading('Biography')}<p>${hero.story}</p>
    ${heading('Personal Quest')}<p>${hero.goal}</p>
  </section>`
}

function render() {
  clearTimeout(toastTimer)
  $("#toast").textContent = ""
  const focus = document.activeElement
  const data = focus.dataset
  document.title = pages[page]+' · '+hero.name
  for (const member of party) $('#'+member.id).classList.toggle('active',member === hero)
  renderHeader()
  $('#main').className = `shell page-${page}`
  $('#main').innerHTML = [overview, abilities, profile][page]()
  if (data.action && !focus.isConnected) {
    const index = data.index === undefined ? '' : `[data-index="${data.index}"]`
    $(`[data-action="${data.action}"]${index}`)?.focus({preventScroll:true})
  }
}

function changeHero(index) {
  if (party[index]===hero) return
  hero = party[index]
  ability = 0
  render()
}

function showDialog(title,body) {
  dialog.innerHTML = `
    <button data-action="close" aria-label="Close" class="close">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" stroke="currentColor" stroke-width="1.5"><path d="M3 3L19 19M3 19L19 3"/></svg>
    </button>
    <h3 id="dialog-title">${title}</h3>${body}`
  dialog.showModal()
}

function showGear(slot) {
  const ids = choices(hero)[slot]
  const current = hero.equipment[slot]
  const other = ids.find(id => current !== id)
  const preview = hero.equipment.with(slot,other)
  showDialog('Change '+slots[slot], `
    <div class="swap">${[current,other].map((id,index)=>`
      <div>${itemIcon(id)}<small>${index?'Available':'Equipped'}</small>${gear[id].name}</div>`).join(arrow)}
    </div>
    ${heading('Attribute Preview')}
    ${attributeRows(preview,true)}
    <button class="ornate" data-action="confirm">Equip ${gear[other].name}</button>`)
  confirmAction = () => apply(preview,gear[other].name+' equipped')
}

function showOptimizer() {
  showDialog('Optimize Gear',`
    <label class="optimization">Maximize
      <select>${keys.map(key => `<option value="${key}" ${hero.priority===key?'selected':''}>${attributes[key]}</option>`).join('')}</select>
    </label>
    <div class="recommendation"></div>
    <button class="ornate" data-action="confirm">Apply Gear</button>`)
  const select = dialog.querySelector('select')
  function preview() {
    const items = optimize(hero, select.value)
    const changed = items.filter((id,i) => hero.equipment[i]!==id)
    $('.recommendation').innerHTML = `
      <div class="changes">${changed.length ? changed.map(id=>`<span>${itemIcon(id)}${gear[id].name}</span>`).join('') :
        `Your current gear already maximizes ${attributes[select.value].toLowerCase()}.`}</div>
      ${heading('Attribute Preview')}${attributeRows(items,true)}`
    dialog.querySelector('[data-action=confirm]').disabled = !changed.length
    confirmAction = () => apply(items,attributes[select.value]+' maximized')
  }
  select.onchange = preview
  preview()
}

function apply(items,message) {
  dialog.close()
  equip(hero,items)
  render()
  clearTimeout(toastTimer)
  $('#toast').textContent = message
  toastTimer = setTimeout(()=> $('#toast').textContent = '',2300)
}

function controls() {
  const shortcuts = [
    ['Switch character','Q','E'],
    ['Change page','1','2','3'],
    ['Hide or show UI','H'],
    ['Controls','?'],
    ['Close window','Esc']
  ]
  showDialog('Controls',`<dl class="stats controls">${shortcuts.map(([label,...keys]) => `
    <div><dt>${label}</dt><dd>${keys.map(key=>`<kbd>${key}</kbd>`).join('')}</dd></div>`).join('')}
  </dl>`)
}

function toggleUI() {
  $("#toast").textContent = ""
  const hidden = document.body.classList.toggle('cinema')
  $('#screen').inert = hidden
  $('#restore').hidden = !hidden
  if (hidden) $('#restore').focus({preventScroll:true})
  else $('[data-action=hide]').focus({preventScroll:true})
}

const actions = {
  character: changeHero,
  prev: () => changeHero((party.indexOf(hero)+party.length-1)%party.length),
  next: () => changeHero((party.indexOf(hero)+1)%party.length),
  page: index => {
    page=index
    render()
    if (window.scrollY) window.scrollTo({top:0})
  },
  skill: index => {
    ability=index
    render()
    if (window.matchMedia('(max-width: 700px)').matches) {
      $('.skill-detail').scrollIntoView({block:'nearest'})
    }
  },
  gear: showGear,
  optimize: showOptimizer,
  confirm: () => confirmAction(),
  close: () => dialog.close(),
  hide: toggleUI,
  controls
}

document.addEventListener('click',event=>{
  const button = event.target.closest('button[data-action]')
  if (button) actions[button.dataset.action](Number(button.dataset.index))
  if (event.target===dialog) {
    const box = dialog.getBoundingClientRect()
    if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close()
  }
})
document.addEventListener('keydown',event=>{
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || dialog.open) return
  const key = event.key.toLowerCase()
  if (key==='h' || (key==='escape' && $('#screen').inert)) toggleUI()
  else if (key==='q') actions.prev()
  else if (key==='e') actions.next()
  else if ($('#screen').inert) return
  else if (['1','2','3'].includes(key)) actions.page(Number(key)-1)
  else if (key==='?') controls()
})
const start = Date.now()
function updateTime() {
  const elapsed = 38*3600+24*60+36+Math.floor((Date.now()-start)/1000)
  $('#timer').textContent = [Math.floor(elapsed/3600),Math.floor(elapsed/60)%60,elapsed%60].map(n=>String(n).padStart(2,'0')).join(':')
}
updateTime()
setInterval(updateTime,1000)
render()

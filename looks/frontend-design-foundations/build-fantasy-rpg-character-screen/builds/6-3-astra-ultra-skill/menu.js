const find = selector => document.querySelector(selector);
const sheet = find(".character-sheet");
const modal = find(".game-modal");
const art = find(".art-view");
const root = document.documentElement;
const tabs = find(".character-tabs");
const nav = find(".party-selector");
const number = new Intl.NumberFormat("en-US");
let current = 0, tab = 0, slot = 0, skill = 0, candidate;
let options = { sound: false, contrast: false, still: false };
let context;
for (const member of party) member.prepared = [0, 1, 2];
try {
  const saved = JSON.parse(localStorage.getItem("astral-party-v1"));
  if (saved) {
    for (const key in options) options[key] = saved.options?.[key] === true;
    party.forEach((member, index) => {
      const {kit, prepared} = saved.members[index];
      if (kit.length === slots.length && kit.every((id, i) => items[id]?.slot === i)) member.kit = kit;
      if (prepared.length <= 3 && prepared.every(id => member.skills[id])) member.prepared = prepared;
    });
  }
} catch { /* Storage is optional on local files. */ }

function save() {
  try {
    const members = party.map(({kit, prepared}) => ({kit, prepared}));
    localStorage.setItem("astral-party-v1", JSON.stringify({ options, members }));
  } catch { announce("Changes will last for this session."); }
}
const player = () => party[current];
const icon = (name, tone = "") => `<svg class="ui-icon${tone ? " ui-icon--" + tone : ""}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
const announce = message => { find(".announcement").textContent = message; };

function play(event) {
  if (!options.sound || !window.AudioContext) return;
  context ??= new AudioContext();
  if (context.state === "suspended") context.resume();
  const tones = {move: [528 + Math.random() * 35], back: [640, 480], equip: [528,792,1056], open:[660,880]};
  tones[event].forEach((hz, i) => {
    const start = context.currentTime + i * 0.065;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.value = hz;
    tone.connect(volume).connect(context.destination);
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(event === "move" ? 0.022 : 0.055, start + 0.009);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
    tone.start(start);
    tone.stop(start + 0.25);
  });
}

function applyOptions() {
  const sound = find("#sound");
  sound.innerHTML = icon(options.sound ? "volume-2" : "volume-x");
  sound.setAttribute("aria-pressed", options.sound);
  sound.title = options.sound ? "Mute menu" : "Enable menu sound";
  root.classList.toggle("is-contrast", options.contrast);
  root.classList.toggle("is-still", options.still);
}

function focusOn(id) {
  document.getElementById(id)?.focus({preventScroll:true});
}
function button(action, label, symbol, extra = "") {
  return `<button id="${action}" data-action="${action}" class="ui-button" ${extra}>${icon(symbol)}${label}</button>`;
}
function title(label, more = false) {
  return `<h2 class="section-title">${label}<span class="section-title__rule"></span>${more ? `<button class="section-title__more" id="details" aria-haspopup="dialog" data-action="details" aria-label="Detailed stats" title="Detailed stats">${icon("info")}</button>` : ""}</h2>`;
}
function identity() {
  const {name, job, level, icon: symbol} = player();
  return `<div class="character-name">
    <h1 class="character-name__title">${name}</h1>
    <div class="character-name__class">${icon(symbol)}${job}<span class="character-name__level">Lv. ${level}</span></div>
  </div>`;
}
function gauges() {
  return `<dl class="vital-gauge">${player().gauges.map(([value,max],i) => `
    <div class="vital-gauge__row vital-gauge__row--${vitals[i].toLowerCase()}">
      <dt>${vitals[i]}</dt>
      <dd class="vital-gauge__amount">${number.format(value)}<span class="vital-gauge__limit">/ &nbsp;${number.format(max)}</span></dd>
      <dd class="vital-gauge__bar" aria-hidden="true"><span class="vital-gauge__fill" style="--fill:${value/max}"></span></dd>
    </div>`).join("")}</dl>`;
}
const totals = (kit = player().kit) => player().base.map((base,i) => kit.reduce((sum, id) => sum + items[id].bonuses[i], base));
const row = (label, value, symbol) => `<div class="stat-list__row">
  <dt class="stat-list__label">${symbol ? icon(symbol,"muted") : ""}${label}</dt><dd class="stat-list__value">${value}</dd></div>`;
function stats(values, labels = attributes) {
  return `<dl class="stat-list__rows">${values.map((value, i) => row(labels[i][1],value,labels[i][0])).join("")}</dl>`;
}
function tile(id) {
  return `<span class="gear-item__tile"><img class="gear-item__art" src="assets/item-${id}.webp" alt=""></span>`;
}
function gearRow(id, choosing = false) {
  const item = items[id];
  const selected = choosing ? candidate === id : tab === 1 && slot === item.slot;
  const equipped = player().kit[item.slot] === id;
  const action = choosing ? "compare" : "slot";
  const value = choosing ? id : item.slot;
  const label = choosing ? (equipped ? "Equipped" : slots[item.slot]) : slots[item.slot];
  return `<li class="slot-list__row">
    <button class="gear-item${tab === 1 ? " gear-item--compact" : ""}${selected ? " is-selected" : ""}" id="${action}-${value}" data-action="${action}" data-id="${value}" ${tab === 1 ? `aria-pressed="${selected}"` : ""}>
      ${tile(id)}<span class="gear-item__label"><span class="gear-item__slot">${label}</span>${item.name}</span>
      ${icon(choosing ? (selected ? "check" : "plus") : "chevron-right", selected ? "gold" : "muted")}
    </button>
  </li>`;
}
function equipment() {
  return `<section class="slot-list">
    ${title("Equipment")}
    <ul class="slot-list__rows">${player().kit.map(id => gearRow(id)).join("")}</ul>
    ${button("optimize", "Optimize Gear", "sparkles", 'aria-haspopup="dialog"')}
  </section>`;
}
function overview() {
  return [identity() + gauges() + `<section class="stat-list">${title("Attributes", true)}${stats(totals())}</section>`, equipment()];
}

function render(refresh = true) {
  const hero = player();
  document.querySelectorAll(".hero-art__image").forEach((el,i) => el.classList.toggle("is-active", current === i));
  [...tabs.children].forEach((el,i) => {
    el.tabIndex = tab === i ? 0 : -1;
    el.classList.toggle("is-selected", tab === i);
    el.setAttribute("aria-selected",tab === i);
  });
  nav.querySelectorAll(".party-selector__portrait").forEach((el,i) => {
    el.classList.toggle("is-selected", i === current);
    el.setAttribute("aria-pressed", i === current);
    el.firstElementChild.classList.toggle("party-selector__face--current", i === current);
  });
  sheet.setAttribute("aria-labelledby","tab-" + tab);
  const [left,right] = [overview, loadout, abilities, profile][tab]();
  sheet.innerHTML = `<div class="character-sheet__left">${left}</div><div class="character-sheet__right" id="secondary">${right}</div>`;
  if (refresh) {
    sheet.classList.remove("is-updated");
    requestAnimationFrame(() => sheet.classList.add("is-updated"));
    announce(hero.name + ", " + sections[tab]);
  }
}

function setup() {
  tabs.innerHTML = sections.map((section, index) => `<button role="tab" aria-controls="sheet" class="character-tabs__tab" data-id="${index}" data-action="tab" id="tab-${index}">${section}</button>`).join("");
  nav.innerHTML = `<button class="ui-control ui-control--arrow" aria-label="Previous character" data-action="previous">${icon("chevron-left")}</button>
    ${party.map((hero, i) => `<button class="party-selector__portrait" aria-label="${hero.name}" title="${hero.name}" data-action="character" data-id="${i}"><img class="party-selector__face" src="assets/${hero.id}-face.webp" alt=""></button>`).join("")}
    <button class="ui-control ui-control--arrow" aria-label="Next character" data-action="next">${icon("chevron-right")}</button>`;
  find("#coins").innerHTML = icon("coins");
  find(".party-controls__expand").innerHTML = icon("expand");
  find("#settings").innerHTML = icon("settings");
  applyOptions();
  render(false);
}
setup();

function changes(kit) {
  const before = totals();
  const after = totals(kit);
  return `<dl class="stat-change">${after.map((value,i) => value === before[i] ? "" :
    `<div class="stat-change__row">
      <dt>${attributes[i][1]}</dt>
      <dd class="stat-change__values">${before[i]} ${icon("arrow-right")}
      <b class="stat-change__value stat-change__value--${value > before[i] ? "improved" : "reduced"}">${value} (${value > before[i] ? "+" : ""}${value-before[i]})</b></dd>
    </div>`).join("")}</dl>`;
}

const replacement = () => player().kit.map((id,i) => i === slot ? candidate : id);
function loadout() {
  const selected = items[candidate];
  const old = items[player().kit[slot]];
  const catalog = items.filter(item => item.slot === slot);
  const currentGear = candidate === old.id;
  const preview = currentGear
    ? `<dl class="stat-change">${selected.bonuses.map((value,i) => value ? row(attributes[i][1],(value > 0 ? "+" : "") + value,attributes[i][0]) : "").join("")}</dl>`
    : changes(replacement());
  return [identity() + equipment(), `<section class="gear-selection">
    ${title("Select " + slots[slot])}
    <ul class="slot-list__rows">${catalog.map(item => gearRow(item.id,true)).join("")}</ul>
    ${title(currentGear ? "Bonuses" : "Attributes")}
    <p class="gear-selection__text">${currentGear ? selected.name : "Replaces " + old.name}</p>
    ${preview}
    ${button("equip", currentGear ? "Equipped" : "Equip " + selected.name, "check", currentGear ? "disabled" : "")}
  </section>`];
}

function optimize() {
  const score = item => item.bonuses.reduce((sum,value,i) => sum + value * player().weights[i], 0);
  return player().kit.map((id,i) => items.filter(item => item.slot === i).reduce(
    (best,item) => score(item) > score(best) ? item : best,items[id]).id);
}
function previewOptimization() {
  const best = optimize();
  const list = best.map((id,i) => id === player().kit[i] ? "" : `<li class="gear-selection__pair">
    ${tile(id)} <span>${items[player().kit[i]].name} → <strong>${items[id].name}</strong></span></li>`).join("");
  showModal("Optimize Gear", list ? `<p>Recommended for ${player().name}’s ${player().job} abilities</p>
    <ul>${list}</ul>${changes(best)}${button("apply","Equip Recommended Gear","check")}` :
    `<p>${player().name} already has the best equipment for the ${player().job} role.</p>${button("close","Return to Character","arrow-left")}`);
}

function abilities() {
  const {skills,prepared,job} = player();
  const [symbol,name,cost,effect] = skills[skill];
  const learned = prepared.includes(skill);
  const full = !learned && prepared.length === 3;
  return [identity() + `<section class="skill-list">
    ${title("Abilities")}
    <ul class="slot-list__rows">${skills.map(([glyph,label,mp],i) => `<li class="slot-list__row">
      <button class="skill-list__button${skill === i ? " is-selected" : ""}" aria-pressed="${skill === i}" id="skill-${i}" data-action="skill" data-id="${i}">
        ${icon(glyph,"gold")} <span class="skill-list__name">${label}</span>
        <span class="skill-list__cost">${mp} MP</span>
        ${prepared.includes(i) ? `<span class="skill-list__mark" aria-label="Prepared">${icon("check","gold")}</span>` : ""}
      </button>
    </li>`).join("")}</ul>
  </section>`, `<section class="skill-detail">
      ${title(name)}
      <div class="skill-detail__type">${icon(symbol)} ${job} · ${cost} MP</div>
      <p>${effect}</p>
      ${title("Prepared " + prepared.length + " / 3")}
      ${full ? "<p>Choose an ability to replace.</p>" : ""}
      <ul>${prepared.map(i => `<li class="stat-list__row">
        ${full ? `<button class="skill-list__button" data-action="replace" data-id="${i}">${icon(skills[i][0])} <span class="skill-list__name">${skills[i][1]}</span>${icon("refresh-cw")}</button>` :
        `<span class="skill-list__prepared">${icon(skills[i][0], "gold")} ${skills[i][1]}</span>`}
      </li>`).join("")}</ul>
      ${!prepared.length ? "<p>Prepare an ability to use it in battle.</p>" : ""}
      ${full ? "" : button("prepare",learned ? "Remove Ability" : "Prepare Ability", learned ? "x" : "plus")}
  </section>`];
}
function profile() {
  const hero = player();
  return [identity() + `<section class="history-log">${title(hero.epithet)}
    <p>${hero.bio}</p><dl>${row("Hometown",hero.home)}${row("Age",hero.age)}${row("Affinity",hero.affinity)}${row("Role",hero.role)}</dl>
  </section>`, `<section class="history-log">${title("Chronicle")}
    ${hero.history.map(([heading,story]) => `<div><h3 class="history-log__heading">${heading}</h3><p>${story}</p></div>`).join("")}
    ${button("art","View Artwork","expand")}
  </section>`];
}

function showModal(heading, content) {
  modal.innerHTML = `<div class="game-modal__body"><div class="game-modal__header">
    <h2 id="modal-title" class="game-modal__title">${heading}</h2>
    <button class="ui-control" data-action="close" aria-label="Close">${icon("x")}</button>
    </div>${content}</div>`;
  if(!modal.open) modal.showModal();
}
function settings() {
  showModal("Settings",`<div class="game-settings">${Object.entries({
    sound:"Menu sound", contrast:"High contrast", still:"Reduce motion"
  }).map(([key,label]) => `<button class="game-settings__toggle" data-action="toggle" id="toggle-${key}" data-key="${key}" aria-pressed="${options[key]}">${label}
    <span class="game-settings__state">${options[key] ? "On" : "Off"}</span></button>`).join("")}</div>`);
}

function showDetails() {
  const [strength,defense,magic,spirit,agility,luck] = totals();
  showModal("Detailed Stats",`${title("Combat")}<dl>
    ${row("Attack", 2 * strength + agility,"sword")}
    ${row("Magic attack", 2 * magic + spirit,"wand-sparkles")}
    ${row("Physical guard", 2 * defense,"shield")}
    ${row("Magic guard", 2 * spirit,"shield-plus")}
    ${row("Critical rate",(luck / 5).toFixed(1) + "%","clover")}
    ${row("Evasion",(agility / 8).toFixed(1) + "%","feather")}
    </dl>${title("Resistances")}${stats(player().resists.map(value => value+"%"),elements)}`);
}
function viewArt() {
  art.innerHTML = `<img class="art-view__image" src="assets/${player().id}.webp" alt="${player().portrait}">
    <button class="art-view__close" data-action="close" aria-label="Close artwork">${icon("x")}</button>`;
  if (!art.open) art.showModal();
}
function dismiss() {
  if (art.open) art.close();
  if (modal.open) modal.close();
}
function switchHero(id) {
  current = (id + party.length) % party.length;
  skill = 0;
  candidate = player().kit[slot];
  render();
  if (art.open) viewArt();
}
function switchTab(id) {
  tab = id;
  candidate = player().kit[slot];
  render();
  focusOn("tab-" + tab);
}
function scrollToPanel() {
  if(matchMedia("(max-width: 45rem)").matches) find("#secondary").scrollIntoView({block:"start"});
}
function action(event) {
  const button = event.target.closest("button");
  if (!button) return;
  const {action, key, id} = button.dataset;
  const index = Number(id);
  const hero = player();
  switch (action) {
    case "tab": switchTab(index); break;
    case "previous": switchHero(current - 1); break;
    case "next": switchHero(current + 1); break;
    case "character": switchHero(index); break;
    case "details": showDetails(); break;
    case "optimize": previewOptimization(); break;
    case "art": viewArt(); break;
    case "close": dismiss(); break;
    case "slot":
      slot = index;
      switchTab(1);
      focusOn("slot-"+index);
      scrollToPanel();
      break;
    case "compare":
      candidate = index;
      render(false);
      focusOn(button.id);
      announce(items[candidate].name + ". " + find(".stat-change").innerText);
      break;
    case "equip":
    case "apply":
      hero.kit = action === "apply" ? optimize() : replacement();
      dismiss();
      candidate = hero.kit[slot];
      render(false);
      focusOn(action === "apply" ? "optimize" : "compare-" + candidate);
      save();
      announce(action === "apply" ? "Optimized gear for " + hero.name : items[candidate].name + " equipped.");
      break;
    case "skill":
      skill = index;
      render(false);
      focusOn(button.id);
      scrollToPanel();
      break;
    case "replace":
    case "prepare": {
      const prepared = hero.prepared;
      if (action === "replace") prepared[prepared.indexOf(index)] = skill;
      else if (prepared.includes(skill)) prepared.splice(prepared.indexOf(skill),1);
      else if (prepared.length < 3) prepared.push(skill);
      render(false);
      focusOn("prepare");
      save();
      announce(hero.skills[skill][1] + (prepared.includes(skill) ? " prepared." : " removed."));
      break;
    }
    case "settings": settings(); break;
    case "toggle":
    case "sound": {
      const option = key || "sound";
      options[option] = !options[option];
      applyOptions();
      save();
      if (modal.open) { settings(); focusOn(button.id); }
      break;
    }
  }
  play(({ close:"back", character:"move", next:"move", previous:"move", tab:"move", compare:"move", skill:"move", equip:"equip", apply:"equip", prepare:"equip", replace:"equip" })[action] || "open");
}
document.addEventListener("pointerdown", () => root.classList.remove("is-keyboard"));
document.addEventListener("click", action);
modal.addEventListener("click", event => { if (event.target === modal) { dismiss(); play("back"); } });
document.addEventListener("keydown", event => {
  root.classList.add("is-keyboard");
  if(event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === "escape") {
    if (modal.open || art.open) { event.preventDefault(); dismiss(); }
    else if (tab !== 0) switchTab(0);
    play("back");
    return;
  }
  if (modal.open) return;
  if (key === "q" || key === "e") {
    switchHero(current + (key === "q" ? -1 : 1));
    play("move");
  }
  if (key === "f") {
    if (art.open) { dismiss(); play("back"); }
    else { viewArt(); play("open"); }
  }
  if (tabs.contains(event.target)) {
    const movement = {arrowright: 1, arrowleft: -1, home: -tab, end: sections.length-1-tab}[key];
    if(movement !== undefined) {
      event.preventDefault();
      switchTab((tab + movement + sections.length) % sections.length);
      play("move");
    }
  }
});

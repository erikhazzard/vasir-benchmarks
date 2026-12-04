const partyList = document.querySelector("#party-list");
const portraitArt = document.querySelector("#portrait-art");
const portraitName = document.querySelector("#character-name");
const portraitClass = document.querySelector("#character-class");
const portraitSigil = document.querySelector("#character-sigil");
const detail = document.querySelector("#character-detail");
const announcer = document.querySelector("#game-announcer");
const tabs = [...document.querySelectorAll(".character-tabs__tab")];
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const number = new Intl.NumberFormat(document.documentElement.lang);
const format = (value) => number.format(value);
const loadouts = characters.map(({ gear }) => gear.map(() => 0));

let characterIndex = 0;
let viewIndex = 0;
let slotIndex = 0;
let abilityIndex = 0;

function icon(name, variant = "") {
  return `<svg class="ui-icon${variant ? ` ui-icon--${variant}` : ""}" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

function flash(element, pointer) {
  element.getAnimations().forEach((animation) => animation.cancel());
  if (!pointer || reducedMotion.matches) return;

  const tokens = getComputedStyle(document.documentElement);
  element.animate([{ opacity: 0.55 }, { opacity: 1 }], {
    duration: parseFloat(tokens.getPropertyValue("--duration-150")),
    easing: tokens.getPropertyValue("--ease-out").trim(),
  });
}

function player() {
  return characters[characterIndex];
}

function equipped(index) {
  return player().gear[index].items[loadouts[characterIndex][index]];
}

function totals() {
  const stats = { ...player().stats };
  player().gear.forEach((_, index) => {
    const { stat, bonus } = equipped(index);
    stats[stat] += bonus;
  });
  return stats;
}

partyList.innerHTML = characters.map(({ id, name, job, level }, index) => `
  <li>
    <button class="party-roster__member" type="button" data-character="${index}" aria-pressed="false">
      <img class="party-roster__avatar" src="assets/${id}-avatar.webp" width="56" height="56" alt="">
      <span class="party-roster__identity">
        <span class="party-roster__name">${name}</span>
        <span class="party-roster__job">${job} <span aria-hidden="true">·</span> Lv. ${level}</span>
      </span>
    </button>
  </li>
`).join("");

const partyButtons = [...partyList.querySelectorAll("button")];
const portraits = [portraitArt.querySelector("img")];

characters.slice(1).forEach(({ id }) => {
  const portrait = new Image(768, 1024);
  portrait.className = "character-portrait__image";
  portrait.alt = "";
  portrait.hidden = true;
  portrait.src = `assets/${id}.webp`;
  portraitArt.append(portrait);
  portraits.push(portrait);
});

function updateCharacter() {
  const { name, job, level, sigil } = player();
  partyButtons.forEach((button, index) => {
    const selected = index === characterIndex;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", selected);
    portraits[index].hidden = !selected;
  });
  portraitName.textContent = name;
  portraitClass.innerHTML = `${job} <span class="character-portrait__diamond" aria-hidden="true"></span> Level ${level}`;
  portraitSigil.innerHTML = icon(sigil, "sigil");
}

function meter(label, values, type, symbol, abbreviation) {
  const [current, max] = values;
  return `
    <div class="character-vitals__meter character-vitals__meter--${type}">
      <div class="character-vitals__readout">
        <span class="character-vitals__label">${icon(symbol)} ${label}</span>
        <span class="character-vitals__value">${format(current)} <span class="character-vitals__max">/ ${format(max)}${abbreviation ? ` ${abbreviation}` : ""}</span></span>
      </div>
      <progress class="character-vitals__track" value="${current}" max="${max}" aria-label="${label}"></progress>
    </div>
  `;
}

function heading(label, symbol) {
  return `<div class="character-detail__heading"><h3 class="character-detail__title">${label}</h3>${icon(symbol)}</div>`;
}

function overviewView() {
  const { hp, mp, xp, level, gear } = player();
  const stats = totals();
  const weapon = equipped(0);
  return `
    <div class="character-vitals">
      ${heading("Vitals", "heart")}
      <div class="character-vitals__meters">
        ${meter("HP", hp, "hp", "heart", "")}
        ${meter("MP", mp, "mp", "drop", "")}
        ${meter(`To level ${level + 1}`, xp, "xp", "overview", "XP")}
      </div>
    </div>
    <div class="character-attributes">
      ${heading("Attributes", "overview")}
      <dl class="character-attributes__list">
        ${attributes.map(({ name, icon: symbol }) => `
          <div class="character-attributes__stat">
            <dt class="character-attributes__label">${icon(symbol)} ${name}</dt>
            <dd class="character-attributes__value">${format(stats[name])}</dd>
          </div>
        `).join("")}
      </dl>
    </div>
    <div class="character-detail__weapon">
      <h3 class="character-detail__eyebrow">Equipped weapon</h3>
      <button class="gear-list__entry gear-list__entry--featured" data-open-weapon type="button" aria-label="View ${weapon.name} in Equipment">
        <span class="gear-list__tile gear-list__tile--${weapon.rarity.toLowerCase()}">${icon(gear[0].icon)}</span>
        <span class="gear-list__text">
          <span class="gear-list__name">${weapon.name}</span>
          <span class="gear-list__meta gear-list__meta--${weapon.rarity.toLowerCase()}">${weapon.rarity}</span>
        </span>
        ${icon("chevron", "trailing")}
      </button>
    </div>
  `;
}

function selectionRow({ name, meta, symbol, index, type, selected, grade = "", cost = "" }) {
  return `
    <li>
      <button class="gear-list__entry${selected ? " is-selected" : ""}" type="button" data-${type}="${index}" aria-pressed="${selected}">
        <span class="gear-list__tile${grade ? ` gear-list__tile--${grade.toLowerCase()}` : ""}">${icon(symbol)}</span>
        <span class="gear-list__text">
          <span class="gear-list__meta">${meta}</span>
          <span class="gear-list__name">${name}</span>
        </span>
        <span class="gear-list__end">${cost}${icon("chevron", "trailing")}</span>
      </button>
    </li>
  `;
}

function equipmentView() {
  const { gear } = player();
  const { items } = gear[slotIndex];
  const current = equipped(slotIndex);
  const otherIndex = items.findIndex((entry) => entry !== current);
  const other = items[otherIndex];
  let alternative = "";

  if (other) {
    const currentTotal = totals()[other.stat];
    const delta = other.bonus - current.bonus;
    const tone = delta > 0 ? "gain" : "loss";
    alternative = `
      <div class="selection-detail__alternative">
        <div>
          <p class="selection-detail__alternative-name">${other.name}</p>
          <p class="selection-detail__comparison">${other.stat} ${currentTotal} <span class="selection-detail__delta selection-detail__delta--${tone}">→ ${currentTotal + delta}</span></p>
        </div>
        <button class="ui-button" type="button" data-equip="${otherIndex}" aria-label="Equip ${other.name}">Equip</button>
      </div>
    `;
  }

  return `
    ${heading("Equipment", "sword")}
    <ul class="gear-list" aria-label="Equipment slots">
      ${gear.map(({ slot, icon: symbol }, index) => {
        const { name, rarity } = equipped(index);
        return selectionRow({ name, meta: slot, symbol, index, type: "slot", grade: rarity, selected: index === slotIndex });
      }).join("")}
    </ul>
    <div class="selection-detail">
      <div class="selection-detail__heading">
        <h4 class="selection-detail__title">${current.name}</h4>
        <span class="selection-detail__status">${icon("check")} Equipped</span>
      </div>
      <p class="selection-detail__description">${current.description}</p>
      <p class="selection-detail__bonus">+${current.bonus} ${current.stat} <span aria-hidden="true">·</span> ${current.rarity}</p>
      ${alternative}
    </div>
  `;
}

function abilitiesView() {
  const { abilities } = player();
  const selected = abilities[abilityIndex];
  return `
    ${heading("Abilities", "spark")}
    <ul class="gear-list" aria-label="Learned abilities">
      ${abilities.map(({ name, type, icon: symbol, cost }, index) => selectionRow({
        name, meta: type, symbol, index, type: "ability", cost,
        grade: type === "Limit Break" ? "Relic" : "",
        selected: index === abilityIndex,
      })).join("")}
    </ul>
    <div class="selection-detail">
      <div class="selection-detail__heading">
        <h4 class="selection-detail__title">${selected.name}</h4>
        <span class="selection-detail__status">${selected.type}</span>
      </div>
      <p class="selection-detail__description">${selected.description}</p>
    </div>
  `;
}

const views = [overviewView, equipmentView, abilitiesView];

function renderPanel() {
  panels[viewIndex].innerHTML = views[viewIndex]();
}

function selectView(index, pointer = false) {
  if (index === viewIndex) return;
  viewIndex = index;
  tabs.forEach((tab, current) => {
    const selected = current === index;
    tab.classList.toggle("is-selected", selected);
    tab.setAttribute("aria-selected", selected);
    tab.tabIndex = selected ? 0 : -1;
    panels[current].hidden = !selected;
  });
  renderPanel();
  flash(panels[index], pointer);
}

function selectCharacter(index, pointer = false) {
  if (characterIndex === index) return;
  characterIndex = index;
  slotIndex = 0;
  abilityIndex = 0;
  updateCharacter();
  renderPanel();
  flash(portraitArt, pointer);
  announcer.textContent = `${player().name}, ${player().job}, level ${player().level}.`;
}

function bindDirectionalNavigation(buttons, previousKey, nextKey, select) {
  buttons.forEach((button, index) => {
    button.addEventListener("click", (event) => select(index, event.detail > 0));
    button.addEventListener("keydown", (event) => {
      const destinations = {
        [nextKey]: (index + 1) % buttons.length,
        [previousKey]: (index - 1 + buttons.length) % buttons.length,
        Home: 0,
        End: buttons.length - 1,
      };
      const next = destinations[event.key];
      if (!Number.isInteger(next) || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      select(next);
      buttons[next].focus();
    });
  });
}

bindDirectionalNavigation(tabs, "ArrowLeft", "ArrowRight", selectView);
bindDirectionalNavigation(partyButtons, "ArrowUp", "ArrowDown", selectCharacter);

detail.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.hasAttribute("data-open-weapon")) {
    slotIndex = 0;
    selectView(1, event.detail > 0);
    panels[1].querySelector('[data-slot="0"]').focus();
    return;
  }

  if (button.dataset.slot !== undefined) {
    slotIndex = Number(button.dataset.slot);
    renderPanel();
    panels[1].querySelector(`[data-slot="${slotIndex}"]`).focus();
  } else if (button.dataset.ability !== undefined) {
    abilityIndex = Number(button.dataset.ability);
    renderPanel();
    panels[2].querySelector(`[data-ability="${abilityIndex}"]`).focus();
  } else if (button.dataset.equip !== undefined) {
    loadouts[characterIndex][slotIndex] = Number(button.dataset.equip);
    renderPanel();
    panels[1].querySelector(`[data-slot="${slotIndex}"]`).focus();
    announcer.textContent = `${equipped(slotIndex).name} equipped by ${player().name}.`;
  }
});

updateCharacter();
renderPanel();

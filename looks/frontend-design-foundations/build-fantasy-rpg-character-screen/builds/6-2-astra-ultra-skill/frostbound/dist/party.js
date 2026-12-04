(() => {
  "use strict";
  const members = [
    {
      id: "kael", first: "Kael", last: "Ashford", job: "Frostblade Knight", icon: "ice",
      level: 42, exp: 18450, nextExp: 24000, hp: 3420, maxHp: 3680, mp: 186, maxMp: 240,
      stats: [286, 248, 156, 174, 132, 98],
      lore: "An oathsworn knight of the northern reaches, bearing a blade forged in eternal winter."
    },
    {
      id: "lyra", first: "Lyra", last: "Vaelis", job: "Astral Mage", icon: "spark",
      level: 41, exp: 12980, nextExp: 22800, hp: 2140, maxHp: 2380, mp: 426, maxMp: 480,
      stats: [98, 126, 312, 287, 148, 162],
      lore: "Once a star-reader of the high observatory, she follows a constellation that vanished from the sky."
    },
    {
      id: "rowan", first: "Rowan", last: "Thorne", job: "Highland Ranger", icon: "bow",
      level: 40, exp: 16320, nextExp: 21800, hp: 2740, maxHp: 2890, mp: 128, maxMp: 175,
      stats: [241, 176, 104, 138, 294, 213],
      lore: "A quiet hunter of the pineward trails, he knows every path the winter has tried to bury."
    }
  ];
  const stats = [["Attack","sword"],["Defense","shield"],["Magic","wand"],["Spirit","star"],["Speed","wind"],["Luck","luck"]];
  const number = new Intl.NumberFormat("en-US");
  const byId = id => document.getElementById(id);
  const icon = window.FrostIcons;
  const dialog = byId("menu-dialog");
  const navButtons = [...document.querySelectorAll(".game-nav__button")];
  let index = 0;
  let activeTrigger;
  let audioContext;
  let soundEnabled = false;
  try {
    const savedId = sessionStorage.getItem("frostbound.party");
    index = Math.max(0, members.findIndex(member => member.id === savedId));
    soundEnabled = localStorage.getItem("frostbound.sound") === "on";
  } catch { /* Browsers with private storage can still use the session. */ }

  function playTone(action = "move") {
    if (!soundEnabled) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audioContext ||= new Audio();
      if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const note = { move: 440, open: 554.37, close: 329.63, equip: 659.25 }[action];
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(.045, now + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, now + .14);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + .15);
    } catch { /* Audio availability does not affect navigation. */ }
  }
  function soundState() {
    const button = byId("sound");
    button.innerHTML = icon(soundEnabled ? "sound" : "muted");
    button.setAttribute("aria-pressed", String(soundEnabled));
    const label = soundEnabled ? "Turn off menu sound" : "Turn on menu sound";
    button.setAttribute("aria-label", label);
    button.title = label;
  }
  function setMeter(label, current, max) {
    const field = byId(label === "exp" ? "experience" : label);
    field.innerHTML = number.format(current) + ' <span class="stat-denominator">/ ' + number.format(max) + '</span>';
    const meter = byId(label + "-track");
    meter.setAttribute("aria-valuenow", current);
    meter.setAttribute("aria-valuemax", max);
    meter.style.setProperty("--fill", (100 * current / max) + "%");
  }
  function renderLoadout() {
    const member = members[index];
    const gear = window.FrostMenus.getGear(member.id);
    byId("equipment-list").innerHTML = gear.map((item, slotIndex) => {
      const art = item.image ? '<img src="' + item.image + '" alt="" width="56" height="56">' : icon(item.icon);
      return '<button class="equipment-entry" type="button" data-view="gear-' + slotIndex + '" aria-label="Inspect ' + item.slot.toLowerCase() + ', ' + item.name + '">' +
        '<span class="equipment-entry__image">' + art + '</span><span><span class="equipment-entry__slot">' + item.slot +
        '</span><span class="equipment-entry__name">' + item.name + '</span></span>' + icon("chevron-right","equipment-entry__arrow") + '</button>';
    }).join("");
    const bonuses = window.FrostMenus.getBonuses(member.id);
    byId("attributes").innerHTML = stats.map(([label, name], i) =>
      '<div class="attribute-stat"><dt class="attribute-stat__label">' + icon(name,"attribute-stat__icon") + label + '</dt>' +
      '<dd class="attribute-stat__value">' + (member.stats[i] + bonuses[i]) + '</dd></div>'
    ).join("");
  }
  function renderMember() {
    const member = members[index];
    byId("character-name").innerHTML = '<span>' + member.first + '</span> <span>' + member.last + '</span>';
    byId("character-job").textContent = member.job;
    byId("job-icon").innerHTML = icon(member.icon);
    byId("character-lore").textContent = member.lore;
    byId("level").textContent = member.level;
    setMeter("exp", member.exp, member.nextExp);
    setMeter("hp", member.hp, member.maxHp);
    setMeter("mp", member.mp, member.maxMp);
    byId("party-index").textContent = String(index + 1).padStart(2, "0");
    const companionArt = byId("companion-art");
    companionArt.hidden = index === 0;
    if (index > 0) companionArt.src = "assets/" + member.id + ".webp";
    document.querySelector(".character-art__landscape").classList.toggle("is-distant",index > 0);
    document.querySelectorAll(".party-member").forEach((button, i) => {
      button.classList.toggle("is-selected", i === index);
      button.setAttribute("aria-pressed", String(i === index));
    });
    renderLoadout();
  }
  function selectMember(next) {
    next = (next + members.length) % members.length;
    if (index === next) return;
    index = next;
    try { sessionStorage.setItem("frostbound.party", members[index].id); } catch { /* Optional. */ }
    renderMember();
    playTone();
    byId("announcement").textContent = members[index].first + " " + members[index].last + ", " + members[index].job + ", level " + members[index].level;
  }
  function navState(current) {
    navButtons.forEach(button => {
      const active = button.dataset.view === current;
      button.classList.toggle("is-current", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }
  function openPanel(type, trigger) {
    if (type === "characters") return;
    activeTrigger = {element: trigger, type: trigger?.dataset.view};
    playTone("open");
    navState(type.startsWith("gear-") ? "characters" : type);
    window.FrostMenus.openView(type, members[index], () => {
      renderLoadout();
      playTone("equip");
    });
  }
  byId("party-members").innerHTML = members.map((member, i) =>
    '<button class="party-member" type="button" data-member="' + i + '" aria-label="Select ' + member.first + ' ' + member.last + '">' +
    '<span class="party-member__image"><img class="party-member__portrait" src="assets/' + member.id + '-portrait.webp" alt="" width="60" height="60"></span>' +
    '<span class="party-member__name">' + member.first + '</span></button>'
  ).join("");
  byId("previous").addEventListener("click", () => selectMember(index - 1));
  byId("next").addEventListener("click", () => selectMember(index + 1));
  byId("sound").addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    try { localStorage.setItem("frostbound.sound", soundEnabled ? "on" : "off"); } catch { /* Optional. */ }
    soundState();
    playTone("open");
  });
  byId("dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    navState("characters");
    playTone("close");
    const previous = activeTrigger?.element;
    const fallback = activeTrigger?.type && document.querySelector('[data-view="' + activeTrigger.type + '"]');
    (previous?.isConnected ? previous : fallback)?.focus({preventScroll: true});
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || dialog.open) return;
    if (button.dataset.member !== undefined) selectMember(Number(button.dataset.member));
    else if (button.dataset.view) openPanel(button.dataset.view, button);
  });
  document.addEventListener("pointerdown", () => document.documentElement.classList.remove("keyboard-input"));
  document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    document.documentElement.classList.add("keyboard-input");
    if (dialog.open || event.repeat || /input|textarea|select/i.test(event.target.tagName)) return;
    const key = event.key.toLowerCase();
    if (key === "q" || key === "e" || (event.target.closest(".party-roster") && ["arrowleft","arrowright"].includes(key))) {
      event.preventDefault();
      selectMember(index + (key === "q" || key === "arrowleft" ? -1 : 1));
      if (key.startsWith("arrow")) byId("party-members").children[index].focus();
    } else if (key === "i") {
      event.preventDefault();
      openPanel("inventory", document.activeElement === document.body ? navButtons[1] : document.activeElement);
    }
  });
  window.addEventListener("storage", event => {
    if (!event.key || event.key.startsWith("frostbound.equipment.")) renderLoadout();
  });
  soundState();
  renderMember();
})();

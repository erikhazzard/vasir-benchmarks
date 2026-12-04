(() => {
  "use strict";

  const attributes = ["Attack", "Defense", "Magic", "Spirit", "Speed", "Luck"];
  const slots = ["Weapon", "Armor", "Hands", "Accessory"];
  const storagePrefix = "frostbound.equipment.v1";
  const sessionEquipment = new Map();

  function item(name, attribute, value, icon, image, rarity, description) {
    return { name, attribute, value, icon, image: image ? `assets/${image}.webp` : null, rarity, description };
  }

  // The first item in each slot is already included in the character's base stats.
  const equipment = {
    kael: [
      [
        item("Rimecleaver", "Attack", 28, "sword", "sword", "Epic", "Frost gathers along the edge of this northern greatsword, even beside a roaring fire."),
        item("Sentinel’s Blade", "Attack", 34, "sword", "sentinel", "Rare", "A broad steel blade with a reinforced tip for piercing heavy plate.")
      ],
      [
        item("Frostguard Cuirass", "Defense", 24, "armor", "armor", "Rare", "Overlapping steel plates carry the crest of the Frostguard."),
        item("Wayfarer’s Mail", "Speed", 12, "armor", null, "Rare", "Short mail rings and a split hem give the wearer room to move.")
      ],
      [
        item("Knight's Grasp", "Attack", 8, "gauntlet", "gauntlet", "Rare", "Articulated steel fingers hold a sword steady through the fiercest parry."),
        item("Warden’s Gauntlets", "Defense", 10, "gauntlet", null, "Rare", "These heavy gauntlets have broad guards for turning aside a blade.")
      ],
      [
        item("Aether Pendant", "Spirit", 12, "gem", "pendant", "Epic", "An aether crystal hums against the silver setting when magic stirs nearby."),
        item("North Star Charm", "Luck", 10, "star", "charm", "Rare", "Travelers wear this little silver star when crossing the northern passes.")
      ]
    ],
    lyra: [
      [
        item("Vesper Staff", "Magic", 32, "wand", "staff", "Epic", "A violet crystal catches the last light of dusk and holds it until morning."),
        item("Oracle’s Wand", "Spirit", 24, "wand", null, "Rare", "An alder wand tuned to the soft resonance of protective magic.")
      ],
      [
        item("Starweave Robes", "Spirit", 18, "star", "robe", "Rare", "Silver constellations stitched into dark silk form a ward around the wearer."),
        item("Twilight Mantle", "Magic", 16, "spark", null, "Rare", "The runes woven into this mantle sharpen the focus of a spell.")
      ],
      [
        item("Moonthread Gloves", "Magic", 8, "gauntlet", "gloves", "Rare", "Threads of pale silver guide each movement of a spellcaster’s hands."),
        item("Aurora Wraps", "Speed", 9, "wind", null, "Rare", "Bands of northern silk are light enough for the quickest gestures.")
      ],
      [
        item("Astral Pendant", "Magic", 10, "gem", "pendant", "Epic", "A shard of star glass refracts a faint constellation onto the wearer’s palm."),
        item("Hearthstone Charm", "Spirit", 12, "gem", null, "Rare", "A river stone etched with the small circle used in a sheltering ward.")
      ]
    ],
    rowan: [
      [
        item("Thornwood Bow", "Attack", 26, "bow", "bow", "Epic", "Dark mountain yew gives this longbow a firm, quiet draw."),
        item("Swiftwind Bow", "Speed", 19, "bow", null, "Rare", "A short recurved bow made for quick shots among close-set trees.")
      ],
      [
        item("Pinewatch Leathers", "Defense", 16, "armor", "leathers", "Rare", "Supple oiled leather and evergreen wool protect against snow and sleet."),
        item("Trailrunner’s Cloak", "Speed", 12, "wind", null, "Rare", "A light, close-cut cloak slips through dense branches.")
      ],
      [
        item("Tracker’s Bracers", "Speed", 8, "gauntlet", "bracers", "Rare", "Worn leather guards keep the bowstring clear of a ranger’s sleeve."),
        item("Ironbark Guards", "Defense", 9, "shield", null, "Rare", "Thin strips of ironbark are bound together to cover the forearms.")
      ],
      [
        item("Foxbone Talisman", "Luck", 10, "luck", "talisman", "Rare", "A hand-carved fox serves as a good-luck token on long hunts."),
        item("Falcon’s Eye", "Attack", 8, "gem", null, "Rare", "An amber stone polished smooth by generations of archers.")
      ]
    ]
  };

  const abilities = {
    kael: [
      { name: "Glacial Cleave", icon: "ice", meta: "18 MP · Frost attack", description: "Sweep a blade of ice across the front line. Deals frost damage to all enemies in reach." },
      { name: "Warden’s Stand", icon: "shield", meta: "12 MP · Guard", description: "Brace against the next assault. Increases the party’s defense for two turns." },
      { name: "Winter’s Resolve", icon: "star", meta: "Passive · Endurance", description: "When health falls below a quarter, incoming physical damage is reduced." }
    ],
    lyra: [
      { name: "Starfall", icon: "spark", meta: "24 MP · Astral attack", description: "Call down a shower of starlight, dealing magic damage to every enemy." },
      { name: "Lunar Ward", icon: "shield", meta: "14 MP · Protection", description: "Wrap one ally in moonlight that absorbs the next magical hit." },
      { name: "Astral Focus", icon: "star", meta: "Passive · Recovery", description: "Recover a small amount of magic after defeating an enemy with a spell." }
    ],
    rowan: [
      { name: "Piercing Shot", icon: "bow", meta: "14 MP · Ranged attack", description: "Fire a heavy arrow that ignores part of a single enemy’s defense." },
      { name: "Gale Step", icon: "wind", meta: "10 MP · Agility", description: "Move into the wind, increasing evasion for two turns." },
      { name: "Hunter’s Instinct", icon: "luck", meta: "Passive · Precision", description: "Attacks against a weakened enemy have a higher chance to strike critically." }
    ]
  };

  const journal = [
    { name: "The Frostveil Watchtower", icon: "journal", meta: "Main quest · In progress", description: "The last signal fire has gone dark. Follow the old mountain road to the watchtower and find out what became of its keepers.", objective: "Reach the watchtower above the pass." },
    { name: "Footprints in the Snow", icon: "wind", meta: "Side quest · In progress", description: "A courier vanished on the high road. Rowan found a broken arrow and a set of tracks heading into the pines.", objective: "Trace the courier’s path through the forest." },
    { name: "The Northern Gate", icon: "check", meta: "Main quest · Completed", description: "The northern gate stands open. The three companions crossed before the snowstorm swallowed the road behind them.", objective: "The party entered the northern highlands." }
  ];

  function equipmentKey(memberId, slotIndex) {
    return `${storagePrefix}.${memberId}.${slotIndex}`;
  }

  function equippedIndex(memberId, slotIndex) {
    const key = equipmentKey(memberId, slotIndex);
    let name;
    // Session memory also supports browser contexts with storage disabled.
    if (sessionEquipment.has(key)) {
      name = sessionEquipment.get(key);
    } else {
      try { name = window.localStorage.getItem(key); } catch { /* Unavailable on some origins. */ }
    }
    const index = equipment[memberId][slotIndex].findIndex(candidate => candidate.name === name);
    return index < 0 ? 0 : index;
  }

  function equip(memberId, slotIndex, selected) {
    const key = equipmentKey(memberId, slotIndex);
    const { name } = equipment[memberId][slotIndex][selected];
    try {
      window.localStorage.setItem(key, name);
      sessionEquipment.delete(key);
    } catch {
      sessionEquipment.set(key, name);
    }
  }

  function getGear(memberId) {
    return equipment[memberId].map((choices, index) => ({
      ...choices[equippedIndex(memberId, index)],
      slot: slots[index]
    }));
  }

  function statChange(previous, next) {
    const change = attributes.map(() => 0);
    change[attributes.indexOf(previous.attribute)] -= previous.value;
    change[attributes.indexOf(next.attribute)] += next.value;
    return change;
  }

  function getBonuses(memberId) {
    const changes = attributes.map(() => 0);
    getGear(memberId).forEach((next, slotIndex) => {
      const change = statChange(equipment[memberId][slotIndex][0], next);
      change.forEach((value, index) => { changes[index] += value; });
    });
    return changes;
  }

  function el(tag, part, text) {
    const node = document.createElement(tag);
    if (part) node.className = `dialog-content__${part}`;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name, part) {
    const holder = document.createElement("span");
    holder.setAttribute("aria-hidden", "true");
    holder.innerHTML = window.FrostIcons(name, part ? `dialog-content__${part}` : "ui-icon");
    return holder.firstElementChild || holder;
  }

  function thumbnail(entry) {
    if (!entry.image) return icon(entry.icon, "icon");
    const img = el("img", "icon");
    img.src = entry.image;
    img.alt = "";
    img.width = 44;
    img.height = 44;
    return img;
  }

  function row(entry, meta, trailingIcon, action) {
    const button = el("button", "row");
    button.type = "button";
    const label = el("span");
    label.append(el("span", "row-title", entry.name), el("span", "row-meta", meta));
    const trailing = icon(trailingIcon);
    trailing.setAttribute("aria-hidden", "true");
    button.append(thumbnail(entry), label, trailing);
    button.addEventListener("click", action);
    return button;
  }

  function actionButton(label, action, primary = false) {
    const button = el("button", "button", label);
    button.type = "button";
    if (primary) button.classList.add("dialog-content__button--primary");
    button.addEventListener("click", action);
    return button;
  }

  function openView(type, member, onEquip) {
    const dialog = document.getElementById("menu-dialog");
    const content = document.getElementById("dialog-content");
    const name = `${member.first} ${member.last}`.trim();

    function heading(title, context) {
      const h2 = el("h2", "title", title);
      h2.id = "dialog-title";
      h2.tabIndex = -1;
      content.replaceChildren(el("p", "eyebrow", context), h2);
      dialog.setAttribute("aria-labelledby", h2.id);
      if (dialog.open) h2.focus({ preventScroll: true });
    }

    function inventory(returnToSlot) {
      heading("Inventory", name);
      const list = el("div", "list");
      getGear(member.id).forEach((entry, slotIndex) => {
        list.append(row(entry, `${entry.slot} · ${entry.rarity} · +${entry.value} ${entry.attribute}`, "chevron-right", () => gear(slotIndex)));
      });
      content.append(list);
      if (Number.isInteger(returnToSlot)) list.children[returnToSlot].focus({ preventScroll: true });
    }

    function gear(slotIndex) {
      const choices = equipment[member.id][slotIndex];
      let current = equippedIndex(member.id, slotIndex);
      let selected = current;
      heading(slots[slotIndex], `${name} · Equipment`);
      const list = el("div", "list");
      list.setAttribute("role", "group");
      list.setAttribute("aria-label", `${slots[slotIndex]} options`);
      const detail = el("section", "choice");
      const actions = el("div", "actions");
      const rows = choices.map((entry, index) => {
        const button = row(entry, "", "chevron-right", () => {
          selected = index;
          update();
        });
        list.append(button);
        return button;
      });

      function update(announce = false) {
        const candidate = choices[selected];
        rows.forEach((button, index) => {
          const entry = choices[index];
          const state = index === current ? "Equipped" : entry.rarity;
          button.setAttribute("aria-pressed", String(index === selected));
          button.classList.toggle("is-selected", index === selected);
          button.querySelector(".dialog-content__row-meta").textContent = `${state} · +${entry.value} ${entry.attribute}`;
        });
        detail.replaceChildren(el("p", "description", candidate.description));
        if (selected !== current) {
          const change = statChange(choices[current], candidate);
          const differences = attributes.flatMap((attribute, index) => {
            const delta = change[index];
            return delta ? [`${attribute} ${delta > 0 ? "+" : "−"}${Math.abs(delta)}`] : [];
          });
          detail.append(el("p", "subtitle", `Replacing ${choices[current].name} · ${differences.join(" · ")}`));
        }
        actions.replaceChildren(actionButton("Back to inventory", () => inventory(slotIndex)));
        if (selected !== current) {
          actions.append(actionButton(`Equip ${candidate.name}`, () => {
            equip(member.id, slotIndex, selected);
            current = selected;
            onEquip?.();
            update(true);
            rows[current].focus({ preventScroll: true });
          }, true));
        }
        if (announce) {
          const status = el("p", "subtitle", `${candidate.name} equipped.`);
          status.setAttribute("role", "status");
          detail.append(status);
        }
      }

      update();
      content.append(list, detail, actions);
    }

    function records(isJournal, returnTo) {
      const title = isJournal ? "Journal" : "Abilities";
      const entries = isJournal ? journal : abilities[member.id];
      heading(title, isJournal ? "Party journal" : name);
      const list = el("div", "list");
      entries.forEach((entry, index) => {
        list.append(row(entry, entry.meta, "chevron-right", () => {
          heading(entry.name, title);
          content.append(el("p", "subtitle", entry.meta), el("p", "description", entry.description));
          if (entry.objective) content.append(el("p", "description", entry.objective));
          const actions = el("div", "actions");
          actions.append(actionButton(`Back to ${title.toLowerCase()}`, () => records(isJournal, index)));
          content.append(actions);
        }));
      });
      content.append(list);
      if (Number.isInteger(returnTo)) list.children[returnTo].focus({ preventScroll: true });
    }

    if (type === "inventory") inventory();
    else if (type === "abilities" || type === "journal") records(type === "journal");
    else if (/^gear-[0-3]$/.test(type)) gear(Number(type.slice(-1)));
    else return;

    if (!dialog.open) dialog.showModal();
  }

  window.FrostMenus = { openView, getGear, getBonuses };
})();

/* ==========================================================================
   Aethelgard Chronicle — Interactive Character Dossier Controller
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.GAME_DATA;

  const state = {
    activeCharId: "seraphine",
    activeTab: "equip",
    selectedSlotFilter: null, // e.g., "mainHand" or null
    categoryFilter: "all", // "all" | "weapon" | "armor" | "accessory"
    searchQuery: "",
    sortBy: "power",
    selectedItemId: "sunbrand-excalibur",
    hoveredItemId: null,
    accessiblePalette: false,
    soundEnabled: false,
    undoStack: [],
    pendingDiscardItemId: null,
    lastFocusBeforeModal: null,
    toastTimer: null,
    attunedCrystalIds: new Set(["crys-shiva", "crys-carbuncle", "crys-ramuh", "crys-synergy-blade", "crys-mp-turbo", "crys-haste", "crys-vital-surge"]),
  };

  /* --- Deep-clone mutable copies so Undo works deterministically --- */
  const characters = structuredClone(DATA.characters);
  let items = structuredClone(DATA.items);

  /* --- Audio Synthesizer (subtle optional FF-inspired cursor/confirm/cancel tones) --- */
  let audioCtx = null;
  function playChime(kind) {
    if (!state.soundEnabled) return;
    try {
      if (!audioCtx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        audioCtx = new AudioCtor();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (kind === "move") {
        /* Quietest sound with slight natural pitch variation (MS-SOUND) */
        const base = 520 + (Math.random() * 28 - 14);
        osc.type = "sine";
        osc.frequency.setValueAtTime(base, now);
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (kind === "confirm") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.045);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (kind === "cancel") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.setValueAtTime(270, now + 0.05);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.12);
      }
    } catch (_) {
      /* Ignore audio autoplay errors */
    }
  }

  /* --- Helpers --- */
  const $ = (id) => document.getElementById(id);

  function getChar(id = state.activeCharId) {
    return characters.find((c) => c.id === id) || characters[0];
  }

  function getItem(id) {
    return items.find((it) => it.id === id) || null;
  }

  function findItemOwner(itemId) {
    for (const c of characters) {
      for (const slot of DATA.slotOrder) {
        if (c.equipped[slot] === itemId) {
          return { char: c, slot };
        }
      }
    }
    return null;
  }

  function getLockReason(item, char) {
    if (!item) return null;
    if (!item.allowedJobs.includes(char.job)) {
      const jobs = item.allowedJobs.join(" / ");
      return `Requires ${jobs}`;
    }
    if (char.level < item.minLevel) {
      return `Requires Lv. ${item.minLevel}`;
    }
    return null;
  }

  function resolveTargetSlot(item, char) {
    if (!item) return null;
    if (item.category !== "accessory") return item.slot;
    /* If accessory is already equipped in acc1 or acc2 on this character, use that slot */
    if (char.equipped.acc1 === item.id) return "acc1";
    if (char.equipped.acc2 === item.id) return "acc2";
    /* If filtering a specific accessory slot, honor it */
    if (state.selectedSlotFilter === "acc1" || state.selectedSlotFilter === "acc2") {
      return state.selectedSlotFilter;
    }
    /* Otherwise prefer an empty accessory slot, or item's default slot */
    if (!char.equipped.acc2) return "acc2";
    if (!char.equipped.acc1) return "acc1";
    return item.slot;
  }

  /* --- Stat Calculation Engine --- */
  function computeCharacterStats(char, previewItem = null) {
    const equippedMap = { ...char.equipped };
    let targetSlot = null;

    if (previewItem && !getLockReason(previewItem, char)) {
      targetSlot = resolveTargetSlot(previewItem, char);
      equippedMap[targetSlot] = previewItem.id;
    }

    const core = { ...char.baseStats };
    const combat = {
      atk: Math.round(char.baseStats.str * 0.9),
      def: Math.round(char.baseStats.vit * 0.75),
      magPow: Math.round(char.baseStats.mag * 1.15),
      spr: Math.round(char.baseStats.mnd * 0.95),
      acc: 88,
      eva: Math.round(char.baseStats.agi * 0.28),
    };
    let maxHp = char.maxHpBase;
    let maxMp = char.maxMpBase;
    const affinities = { ...char.baseAffinities };
    const immunities = new Set(char.baseImmunities);

    /* Add equipped gear bonuses */
    for (const slot of DATA.slotOrder) {
      const it = getItem(equippedMap[slot]);
      if (!it) continue;
      const s = it.stats;
      core.str += s.str || 0;
      core.vit += s.vit || 0;
      core.mag += s.mag || 0;
      core.mnd += s.mnd || 0;
      core.agi += s.agi || 0;
      core.lck += s.lck || 0;

      combat.atk += s.atk || 0;
      combat.def += s.def || 0;
      combat.magPow += s.magPow || 0;
      combat.spr += s.spr || 0;
      combat.acc = Math.min(100, Math.max(combat.acc, s.acc || 0));
      combat.eva += s.eva || 0;

      maxHp += s.maxHp || 0;
      maxMp += s.maxMp || 0;

      for (const [el, val] of Object.entries(it.affinities || {})) {
        affinities[el] = Math.min(100, Math.max(-100, (affinities[el] || 0) + val));
      }
      for (const imm of it.immunities || []) {
        immunities.add(imm);
      }
    }

    /* Add active slotted Magicite crystals */
    for (const pair of char.crystalPairs) {
      let bothAttuned = true;
      for (const cid of pair.slots) {
        if (!state.attunedCrystalIds.has(cid)) {
          bothAttuned = false;
          continue;
        }
        const crys = DATA.crystals[cid];
        if (!crys) continue;
        const s = crys.stats || {};
        core.str += s.str || 0;
        core.vit += s.vit || 0;
        core.mag += s.mag || 0;
        core.mnd += s.mnd || 0;
        core.agi += s.agi || 0;
        combat.atk += s.atk || 0;
        combat.def += s.def || 0;
        combat.magPow += s.magPow || 0;
        combat.spr += s.spr || 0;
        combat.eva += s.eva || 0;
        maxHp += s.maxHp || 0;
        maxMp += s.maxMp || 0;
        for (const [el, val] of Object.entries(crys.affinities || {})) {
          affinities[el] = Math.min(100, Math.max(-100, (affinities[el] || 0) + val));
        }
      }
      if (bothAttuned) {
        /* Linked Resonance synergy bonus */
        combat.magPow += 8;
        combat.spr += 6;
      }
    }

    /* Derived attribute influence */
    combat.atk += Math.round((core.str - char.baseStats.str) * 0.6);
    combat.def += Math.round((core.vit - char.baseStats.vit) * 0.5);
    combat.magPow += Math.round((core.mag - char.baseStats.mag) * 0.8);
    combat.spr += Math.round((core.mnd - char.baseStats.mnd) * 0.7);

    return {
      core,
      combat,
      maxHp,
      maxMp,
      affinities,
      immunities: Array.from(immunities),
      targetSlot,
    };
  }

  function itemPowerScore(item) {
    const s = item.stats;
    return (s.atk || 0) + (s.def || 0) + (s.magPow || 0) + (s.spr || 0) + (s.str || 0) * 2 + (s.mag || 0) * 2 + (s.agi || 0) * 2;
  }

  function formatNumber(n) {
    return n.toLocaleString("en-US");
  }

  function formatDeltaMarkup(diff) {
    if (diff > 0) {
      return `<span class="stat-delta stat-delta--up" aria-label="increases by ${diff}">▲ +${diff}</span>`;
    }
    if (diff < 0) {
      return `<span class="stat-delta stat-delta--down" aria-label="decreases by ${Math.abs(diff)}">▼ ${diff}</span>`;
    }
    return "";
  }

  function svgIcon(id, sizeClass = "ui-icon--sm") {
    return `<svg class="ui-icon ${sizeClass}" aria-hidden="true"><use href="#${id}" /></svg>`;
  }

  /* --- Undo & Toast --- */
  function pushUndo(description) {
    state.undoStack.push({
      description,
      characters: structuredClone(characters),
      items: structuredClone(items),
      attuned: new Set(state.attunedCrystalIds),
    });
    if (state.undoStack.length > 20) state.undoStack.shift();
    updateUndoButton();
  }

  function performUndo() {
    const snap = state.undoStack.pop();
    if (!snap) return;
    characters.splice(0, characters.length, ...snap.characters);
    items = snap.items;
    state.attunedCrystalIds = snap.attuned;
    playChime("cancel");
    updateUndoButton();
    renderAll();
    showToast(`Restored: ${snap.description}`, false);
  }

  function updateUndoButton() {
    const btn = $("btn-undo");
    const hasUndo = state.undoStack.length > 0;
    btn.disabled = !hasUndo;
    btn.setAttribute("aria-disabled", String(!hasUndo));
  }

  function showToast(message, showUndoAction = true) {
    const shell = $("toast-shell");
    const msgEl = $("toast-message");
    const undoBtn = $("toast-undo");

    if (state.toastTimer) clearTimeout(state.toastTimer);
    msgEl.textContent = message;
    const canShowUndo = showUndoAction && state.undoStack.length > 0;
    undoBtn.hidden = !canShowUndo;
    undoBtn.classList.toggle("is-hidden", !canShowUndo);
    shell.hidden = false;
    shell.classList.remove("is-hidden");

    requestAnimationFrame(() => {
      shell.classList.add("is-visible");
    });

    state.toastTimer = setTimeout(() => {
      hideToast();
    }, 5200);
  }

  function hideToast() {
    const shell = $("toast-shell");
    shell.classList.remove("is-visible");
    setTimeout(() => {
      if (!shell.classList.contains("is-visible")) {
        shell.hidden = true;
        shell.classList.add("is-hidden");
      }
    }, 220);
  }

  /* --- Rendering Functions --- */
  function renderPartySwitcher() {
    const host = $("party-switcher");
    host.innerHTML = characters
      .map((c) => {
        const stats = computeCharacterStats(c);
        const active = c.id === state.activeCharId;
        const hpRatio = Math.min(1, c.hp / stats.maxHp).toFixed(3);
        const mpRatio = Math.min(1, c.mp / stats.maxMp).toFixed(3);
        return `
          <button
            type="button"
            role="tab"
            class="party-member${active ? " is-active" : ""}"
            aria-selected="${active}"
            data-char-id="${c.id}"
            tabindex="${active ? "0" : "-1"}"
          >
            <img class="party-member__avatar" src="${c.portrait}" alt="" width="36" height="36" />
            <span class="party-member__info">
              <span class="party-member__top">
                <span class="party-member__name">${c.name.split(" ")[0]}</span>
                <span class="party-member__lv">Lv.${c.level}</span>
              </span>
              <span class="party-member__bars" aria-hidden="true">
                <span class="party-member__bar">
                  <span class="party-member__bar-fill party-member__bar-fill--hp" style="--mini-ratio:${hpRatio}"></span>
                </span>
                <span class="party-member__bar">
                  <span class="party-member__bar-fill party-member__bar-fill--mp" style="--mini-ratio:${mpRatio}"></span>
                </span>
              </span>
            </span>
          </button>
        `;
      })
      .join("");
  }

  function renderHeroMonolith() {
    const char = getChar();
    const stats = computeCharacterStats(char);

    const img = $("hero-portrait");
    if (img.getAttribute("src") !== char.portrait) {
      img.classList.add("is-swapping");
      img.src = char.portrait;
      img.alt = char.portraitAlt;
      requestAnimationFrame(() => img.classList.remove("is-swapping"));
    }

    $("hero-job").textContent = char.job;
    $("hero-name").textContent = char.name;
    $("hero-level").textContent = char.level;

    $("hero-statuses").innerHTML = char.statuses
      .map((st) => `<span class="ui-badge ui-badge--neutral">${st}</span>`)
      .join("");

    const hpCur = Math.min(char.hp, stats.maxHp);
    const mpCur = Math.min(char.mp, stats.maxMp);
    const hpRatio = Math.min(1, hpCur / stats.maxHp).toFixed(3);
    const mpRatio = Math.min(1, mpCur / stats.maxMp).toFixed(3);
    const limitRatio = Math.min(1, char.limit / 100).toFixed(3);
    const expRatio = Math.min(1, char.expCurrent / char.expNext).toFixed(3);
    const expRemain = char.expNext - char.expCurrent;

    $("hero-vitals").innerHTML = `
      <div class="ui-gauge">
        <div class="ui-gauge__row">
          <span class="ui-gauge__label">HP · Vitality</span>
          <span class="ui-gauge__value">${formatNumber(hpCur)} <span class="ui-gauge__max">/ ${formatNumber(stats.maxHp)}</span></span>
        </div>
        <div class="ui-gauge__track ui-gauge__track--hp" role="progressbar" aria-label="Health Points" aria-valuenow="${hpCur}" aria-valuemin="0" aria-valuemax="${stats.maxHp}">
          <span class="ui-gauge__fill ui-gauge__fill--hp" style="--gauge-ratio:${hpRatio}"></span>
        </div>
      </div>

      <div class="ui-gauge">
        <div class="ui-gauge__row">
          <span class="ui-gauge__label">MP · Aether</span>
          <span class="ui-gauge__value">${formatNumber(mpCur)} <span class="ui-gauge__max">/ ${formatNumber(stats.maxMp)}</span></span>
        </div>
        <div class="ui-gauge__track ui-gauge__track--mp" role="progressbar" aria-label="Magic Points" aria-valuenow="${mpCur}" aria-valuemin="0" aria-valuemax="${stats.maxMp}">
          <span class="ui-gauge__fill ui-gauge__fill--mp" style="--gauge-ratio:${mpRatio}"></span>
        </div>
      </div>

      <div class="ui-gauge">
        <div class="ui-gauge__row">
          <span class="ui-gauge__label">Limit · ${char.limitName}</span>
          <span class="ui-gauge__value">${char.limit}%${char.limit >= 100 ? " · Ready" : ""}</span>
        </div>
        <div class="ui-gauge__track ui-gauge__track--limit" role="progressbar" aria-label="Limit Break Gauge" aria-valuenow="${char.limit}" aria-valuemin="0" aria-valuemax="100">
          <span class="ui-gauge__fill ui-gauge__fill--limit" style="--gauge-ratio:${limitRatio}"></span>
        </div>
      </div>

      <div class="ui-gauge">
        <div class="ui-gauge__row">
          <span class="ui-gauge__label">Next Level</span>
          <span class="ui-gauge__value">${formatNumber(expRemain)} <span class="ui-gauge__max">EXP</span></span>
        </div>
        <div class="ui-gauge__track" role="progressbar" aria-label="Experience to Next Level" aria-valuenow="${char.expCurrent}" aria-valuemin="0" aria-valuemax="${char.expNext}">
          <span class="ui-gauge__fill ui-gauge__fill--exp" style="--gauge-ratio:${expRatio}"></span>
        </div>
      </div>
    `;

    $("hero-traits").innerHTML = char.traits
      .map(
        (tr) => `
        <li class="trait-list__item">
          <span class="trait-list__name">${tr.name}</span>
          <span class="trait-list__desc">${tr.desc}</span>
        </li>
      `
      )
      .join("");
  }

  function renderEquipmentGrid() {
    const char = getChar();
    const host = $("equipment-grid");

    host.innerHTML = DATA.slotOrder
      .map((slotKey) => {
        const meta = DATA.slotMeta[slotKey];
        const item = getItem(char.equipped[slotKey]);
        const isSelected = state.selectedSlotFilter === slotKey;
        const rar = item ? DATA.rarityMeta[item.rarity] : null;

        return `
          <button
            type="button"
            role="listitem"
            class="equipment-slot${isSelected ? " is-selected" : ""}"
            aria-pressed="${isSelected}"
            data-slot-key="${slotKey}"
          >
            <span class="equipment-slot__icon">${svgIcon(meta.icon, "ui-icon--md")}</span>
            <span class="equipment-slot__body">
              <span class="equipment-slot__label">${meta.label}</span>
              ${
                item
                  ? `<span class="equipment-slot__item">${item.name}</span>`
                  : `<span class="equipment-slot__item equipment-slot__item--empty">Empty Slot</span>`
              }
            </span>
            <span class="equipment-slot__meta">
              ${
                item
                  ? `<span class="rarity-tag rarity-tag--${item.rarity}">${svgIcon(rar.icon, "ui-icon--xs")} ${rar.label}</span>
                     <span class="equipment-slot__stat">${item.primaryLabel} ${item.primaryValue}</span>`
                  : `<span class="equipment-slot__stat">—</span>`
              }
            </span>
          </button>
        `;
      })
      .join("");
  }

  function renderCategoryFilters() {
    const host = $("category-filters");
    const defs = [
      { key: "all", label: "All Gear" },
      { key: "weapon", label: "Weapons" },
      { key: "armor", label: "Armor & Shields" },
      { key: "accessory", label: "Accessories" },
    ];

    let html = defs
      .map((d) => {
        const active = !state.selectedSlotFilter && state.categoryFilter === d.key;
        return `
          <button
            type="button"
            class="arsenal-filter${active ? " is-active" : ""}"
            aria-pressed="${active}"
            data-category="${d.key}"
          >
            ${d.label}
          </button>
        `;
      })
      .join("");

    if (state.selectedSlotFilter) {
      const slotLabel = DATA.slotMeta[state.selectedSlotFilter].label;
      html += `
        <button type="button" class="arsenal-filter is-active" aria-pressed="true" data-clear-slot="true">
          Slot: ${slotLabel} ×
        </button>
      `;
    }

    host.innerHTML = html;
  }

  function getFilteredItems() {
    const char = getChar();
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (state.selectedSlotFilter) {
        if (state.selectedSlotFilter === "acc1" || state.selectedSlotFilter === "acc2") {
          if (item.category !== "accessory") return false;
        } else if (item.slot !== state.selectedSlotFilter) {
          return false;
        }
      } else if (state.categoryFilter !== "all" && item.category !== state.categoryFilter) {
        return false;
      }

      if (q) {
        const hay = `${item.name} ${item.perk} ${item.lore} ${DATA.rarityMeta[item.rarity].label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      /* Float usable items for active hero before locked items in power sort */
      const lockA = getLockReason(a, char) ? 1 : 0;
      const lockB = getLockReason(b, char) ? 1 : 0;
      if (state.sortBy === "power") {
        if (lockA !== lockB) return lockA - lockB;
        return itemPowerScore(b) - itemPowerScore(a);
      }
      if (state.sortBy === "rarity") {
        const diff = DATA.rarityMeta[b.rarity].rank - DATA.rarityMeta[a.rarity].rank;
        return diff !== 0 ? diff : itemPowerScore(b) - itemPowerScore(a);
      }
      return a.name.localeCompare(b.name);
    });

    return filtered;
  }

  function getActivePreviewItem() {
    if (state.activeTab !== "equip") return null;
    const char = getChar();
    const id = state.hoveredItemId || state.selectedItemId;
    const item = getItem(id);
    if (!item) return null;
    if (getLockReason(item, char)) return null;
    const owner = findItemOwner(item.id);
    if (owner && owner.char.id === char.id) return null;
    return item;
  }

  function renderArsenalList() {
    const char = getChar();
    const list = getFilteredItems();
    const host = $("arsenal-list");
    $("arsenal-count").textContent = `${list.length} ${list.length === 1 ? "item" : "items"}`;

    /* Keep selection valid within filtered list if current selection vanished */
    if (list.length > 0 && !list.some((it) => it.id === state.selectedItemId)) {
      state.selectedItemId = list[0].id;
    }

    if (list.length === 0) {
      host.innerHTML = `
        <div class="arsenal-empty">
          <p class="arsenal-empty__title">No gear matches the current filter</p>
          <p class="arsenal-empty__desc">No items in the party arsenal match “${escapeHtml(state.searchQuery || "this slot")}”. Clear the filter to browse all equipment.</p>
          <button type="button" class="ui-button ui-button--secondary" id="btn-reset-filters">Show All Gear</button>
        </div>
      `;
      const resetBtn = $("btn-reset-filters");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.searchQuery = "";
          state.selectedSlotFilter = null;
          state.categoryFilter = "all";
          $("arsenal-search").value = "";
          playChime("confirm");
          renderAll();
        });
      }
      return;
    }

    const baseCalc = computeCharacterStats(char, null);

    host.innerHTML = list
      .map((item) => {
        const isSelected = item.id === state.selectedItemId;
        const lockReason = getLockReason(item, char);
        const owner = findItemOwner(item.id);
        const isEquippedByActive = owner && owner.char.id === char.id;
        const rar = DATA.rarityMeta[item.rarity];
        const slotMeta = DATA.slotMeta[item.slot];

        /* Quick primary stat delta vs currently equipped item in that slot */
        let deltaHtml = "";
        if (!lockReason && !isEquippedByActive) {
          const previewCalc = computeCharacterStats(char, item);
          const statKey =
            item.primaryLabel === "ATK"
              ? "atk"
              : item.primaryLabel === "DEF"
              ? "def"
              : item.primaryLabel === "MAG"
              ? "magPow"
              : item.primaryLabel === "SPR"
              ? "spr"
              : null;
          if (statKey) {
            const diff = previewCalc.combat[statKey] - baseCalc.combat[statKey];
            deltaHtml = diff === 0
              ? `<span class="stat-delta stat-delta--neutral">±0 ${item.primaryLabel}</span>`
              : formatDeltaMarkup(diff);
          } else {
            const coreKey = item.primaryLabel.toLowerCase();
            if (coreKey in baseCalc.core) {
              const diff = previewCalc.core[coreKey] - baseCalc.core[coreKey];
              deltaHtml = formatDeltaMarkup(diff);
            }
          }
        }

        const badges = [];
        if (isEquippedByActive) {
          badges.push(`<span class="ui-badge ui-badge--equipped">Equipped</span>`);
        } else if (owner) {
          badges.push(`<span class="ui-badge ui-badge--neutral">${owner.char.name.split(" ")[0]}</span>`);
        }
        if (item.isNew) badges.push(`<span class="ui-badge ui-badge--new">New</span>`);
        if (item.isQuest) badges.push(`<span class="ui-badge ui-badge--quest">Quest</span>`);
        if (lockReason) badges.push(`<span class="ui-badge ui-badge--locked">Locked</span>`);

        const rowClass = `arsenal-row${isSelected ? " is-selected" : ""}${lockReason ? " is-locked" : ""}`;
        return `
          <button
            type="button"
            role="option"
            class="${rowClass}"
            aria-selected="${isSelected}"
            aria-disabled="${Boolean(lockReason)}"
            data-item-id="${item.id}"
          >
            <span class="arsenal-row__cursor" aria-hidden="true">${svgIcon("icon-cursor", "ui-icon--sm")}</span>
            <span class="arsenal-row__icon" aria-hidden="true">${svgIcon(slotMeta.icon, "ui-icon--sm")}</span>
            <span class="arsenal-row__main">
              <span class="arsenal-row__title-line">
                <span class="arsenal-row__name${lockReason ? " arsenal-row__name--locked" : ""}">${item.name}</span>
                ${badges.join("")}
              </span>
              <span class="arsenal-row__sub-line">
                <span class="rarity-tag rarity-tag--${item.rarity}">${svgIcon(rar.icon, "ui-icon--xs")} ${rar.label}</span>
                <span>${slotMeta.label}</span>
                ${
                  lockReason
                    ? `<span class="arsenal-row__lock-reason">${svgIcon("icon-lock", "ui-icon--xs")} ${lockReason}</span>`
                    : ""
                }
              </span>
            </span>
            <span class="arsenal-row__stats">
              <span class="arsenal-row__primary-stat">${item.primaryLabel} ${item.primaryValue}</span>
              ${deltaHtml}
            </span>
          </button>
        `;
      })
      .join("");
  }

  function renderItemInspector() {
    const host = $("item-inspector");
    const char = getChar();
    const item = getItem(state.selectedItemId);

    if (!item) {
      host.innerHTML = `<p class="item-inspector__lore">Select any piece of gear from the Party Arsenal to inspect stat changes and equip options.</p>`;
      return;
    }

    const rar = DATA.rarityMeta[item.rarity];
    const lockReason = getLockReason(item, char);
    const owner = findItemOwner(item.id);
    const isEquippedByActive = owner && owner.char.id === char.id;
    const targetSlot = resolveTargetSlot(item, char);
    const replacedItem = targetSlot ? getItem(char.equipped[targetSlot]) : null;
    const slotLabel = targetSlot ? DATA.slotMeta[targetSlot].label : DATA.slotMeta[item.slot].label;

    /* Compute stat delta chips */
    const baseCalc = computeCharacterStats(char, null);
    const previewCalc = !lockReason && !isEquippedByActive ? computeCharacterStats(char, item) : null;
    const deltaChips = [];

    if (previewCalc) {
      const checks = [
        ["ATK", previewCalc.combat.atk - baseCalc.combat.atk],
        ["DEF", previewCalc.combat.def - baseCalc.combat.def],
        ["MAG", previewCalc.combat.magPow - baseCalc.combat.magPow],
        ["SPR", previewCalc.combat.spr - baseCalc.combat.spr],
        ["EVA", previewCalc.combat.eva - baseCalc.combat.eva],
        ["HP", previewCalc.maxHp - baseCalc.maxHp],
        ["MP", previewCalc.maxMp - baseCalc.maxMp],
        ["AGI", previewCalc.core.agi - baseCalc.core.agi],
      ];
      for (const [label, diff] of checks) {
        if (diff > 0) {
          deltaChips.push(`<span class="delta-chip delta-chip--up">${label} ▲ +${diff}</span>`);
        } else if (diff < 0) {
          deltaChips.push(`<span class="delta-chip delta-chip--down">${label} ▼ ${diff}</span>`);
        }
      }
      if (deltaChips.length === 0) {
        deltaChips.push(`<span class="delta-chip delta-chip--flat">No net stat change</span>`);
      }
    }

    let replaceLine = "";
    if (isEquippedByActive) {
      replaceLine = `Currently equipped in <span class="item-inspector__replace-target">${DATA.slotMeta[owner.slot].label}</span> by ${char.name}.`;
    } else if (!lockReason) {
      replaceLine = replacedItem
        ? `Replaces <span class="item-inspector__replace-target">${replacedItem.name}</span> (${slotLabel})`
        : `Equips into empty <span class="item-inspector__replace-target">${slotLabel}</span> slot`;
      if (owner && owner.char.id !== char.id) {
        replaceLine += ` · Transfers from <span class="item-inspector__replace-target">${owner.char.name.split(" ")[0]}</span>`;
      }
    } else {
      replaceLine = `Slot: <span class="item-inspector__replace-target">${slotLabel}</span> · Allowed: ${item.allowedJobs.join(", ")} (Lv. ${item.minLevel}+)`;
    }

    const canDiscard = !item.isQuest && !isEquippedByActive && !owner;
    const discardReason = item.isQuest
      ? "Quest relic cannot be discarded"
      : owner
      ? `Unequip from ${owner.char.name.split(" ")[0]} before discarding`
      : "";

    host.innerHTML = `
      <div class="item-inspector__header">
        <div>
          <h3 class="item-inspector__name">${item.name}</h3>
          <p class="item-inspector__replace">${replaceLine}</p>
        </div>
        <span class="rarity-tag rarity-tag--${item.rarity}">${svgIcon(rar.icon, "ui-icon--sm")} ${rar.label}</span>
      </div>

      ${
        lockReason
          ? `<div class="item-inspector__lock-banner" role="status">${svgIcon("icon-lock", "ui-icon--sm")} Cannot equip on ${char.name.split(" ")[0]} — ${lockReason}</div>`
          : ""
      }

      ${deltaChips.length ? `<div class="item-inspector__deltas" aria-label="Projected stat changes">${deltaChips.join("")}</div>` : ""}

      <div class="item-inspector__perk">
        <span class="item-inspector__perk-label">Enchantment:</span> ${item.perk}
      </div>

      <p class="item-inspector__lore">${item.lore}</p>

      <div class="item-inspector__actions">
        <div class="item-inspector__action-group">
          ${
            isEquippedByActive
              ? `<button type="button" class="ui-button ui-button--secondary" id="btn-unequip">Unequip ${item.name}</button>`
              : `<button type="button" class="ui-button ui-button--primary" id="btn-equip" ${lockReason ? 'disabled aria-disabled="true"' : ""}>Equip ${item.name}</button>`
          }
        </div>
        <div class="item-inspector__action-group">
          <button
            type="button"
            class="ui-button ui-button--danger"
            id="btn-discard"
            ${canDiscard ? "" : 'disabled aria-disabled="true"'}
            title="${discardReason || `Discard ${item.name}`}"
          >
            ${svgIcon("icon-trash", "ui-icon--sm")}
            <span>${item.isQuest ? "Quest Protected" : owner ? "In Use" : "Discard Item"}</span>
          </button>
        </div>
      </div>
    `;

    const equipBtn = $("btn-equip");
    if (equipBtn && !lockReason) {
      equipBtn.addEventListener("click", () => equipItem(item.id));
    }

    const unequipBtn = $("btn-unequip");
    if (unequipBtn) {
      unequipBtn.addEventListener("click", () => unequipSlot(owner.slot));
    }

    const discardBtn = $("btn-discard");
    if (discardBtn && canDiscard) {
      discardBtn.addEventListener("click", () => openDiscardModal(item.id));
    }
  }

  function renderStatLedger() {
    const char = getChar();
    const previewItem = getActivePreviewItem();
    const current = computeCharacterStats(char, null);
    const projected = previewItem ? computeCharacterStats(char, previewItem) : null;

    const banner = $("preview-banner");
    if (previewItem && projected) {
      const slotLabel = DATA.slotMeta[projected.targetSlot].label;
      banner.textContent = `Previewing ${previewItem.name} (${slotLabel})`;
    } else {
      banner.textContent = "Showing equipped totals with Magicite resonance";
    }

    /* Combat Ratings */
    const combatDefs = [
      { key: "atk", label: "Attack" },
      { key: "def", label: "Defense" },
      { key: "magPow", label: "Magic Power" },
      { key: "spr", label: "Spirit" },
      { key: "acc", label: "Accuracy" },
      { key: "eva", label: "Evasion" },
    ];

    $("combat-stats").innerHTML = combatDefs
      .map((d) => {
        const cur = current.combat[d.key];
        const next = projected ? projected.combat[d.key] : cur;
        const diff = next - cur;
        return `
          <div class="combat-stat">
            <dt class="combat-stat__label">${d.label}</dt>
            <dd class="combat-stat__values">
              <span class="combat-stat__num">${diff !== 0 ? `${cur} → ${next}` : cur}</span>
              ${formatDeltaMarkup(diff)}
            </dd>
          </div>
        `;
      })
      .join("");

    /* Core Attributes */
    const coreDefs = [
      { key: "str", label: "Strength" },
      { key: "vit", label: "Vitality" },
      { key: "mag", label: "Magic" },
      { key: "mnd", label: "Mind" },
      { key: "agi", label: "Agility" },
      { key: "lck", label: "Luck" },
    ];

    $("core-stats").innerHTML = coreDefs
      .map((d) => {
        const cur = current.core[d.key];
        const next = projected ? projected.core[d.key] : cur;
        const diff = next - cur;
        const ratio = Math.min(1, next / 140).toFixed(3);
        return `
          <div class="core-stat">
            <dt class="core-stat__label">${d.label}</dt>
            <dd class="core-stat__bar" aria-hidden="true">
              <span class="core-stat__fill" style="--stat-ratio:${ratio}"></span>
            </dd>
            <dd class="core-stat__readout">
              <span class="core-stat__num">${diff !== 0 ? `${cur} → ${next}` : cur}</span>
              ${formatDeltaMarkup(diff)}
            </dd>
          </div>
        `;
      })
      .join("");

    /* Elemental Affinities (icon + word + status text — never color alone) */
    const activeAff = projected ? projected.affinities : current.affinities;
    $("affinity-grid").innerHTML = DATA.elements
      .map((el) => {
        const val = activeAff[el.key] || 0;
        let label = "Normal";
        let mod = "neutral";
        if (val >= 100) {
          label = "Absorb";
          mod = "absorb";
        } else if (val > 0) {
          label = `Resist ${val}%`;
          mod = "resist";
        } else if (val < 0) {
          label = `Weak ${val}%`;
          mod = "weak";
        }
        return `
          <div class="affinity-cell">
            <span class="affinity-cell__element">
              <span class="affinity-cell__icon--${el.key}">${svgIcon(el.icon, "ui-icon--sm")}</span>
              <span>${el.label}</span>
            </span>
            <span class="affinity-cell__rating affinity-cell__rating--${mod}">${label}</span>
          </div>
        `;
      })
      .join("");

    /* Status Immunities */
    const imms = projected ? projected.immunities : current.immunities;
    $("immunity-list").innerHTML =
      imms.length > 0
        ? imms.map((imm) => `<li class="ui-badge ui-badge--neutral">Immune: ${imm}</li>`).join("")
        : `<li class="ui-badge ui-badge--neutral">No Active Immunities</li>`;
  }

  function renderMagiciteTab() {
    const char = getChar();
    const loom = $("crystal-loom");

    const pairHtml = char.crystalPairs
      .map((pair) => {
        const [idA, idB] = pair.slots;
        const cA = DATA.crystals[idA];
        const cB = DATA.crystals[idB];
        const onA = state.attunedCrystalIds.has(idA);
        const onB = state.attunedCrystalIds.has(idB);
        const linked = onA && onB;

        return `
          <div class="crystal-pair">
            <button type="button" class="crystal-slot${onA ? " is-attuned" : ""}" aria-pressed="${onA}" data-crystal-id="${idA}">
              <span class="crystal-slot__orb">${svgIcon("icon-crystal", "ui-icon--sm")}</span>
              <span class="crystal-slot__body">
                <span class="crystal-slot__name">${cA.name}</span>
                <span class="crystal-slot__bonus">${onA ? cA.bonusText : "Dormant — Click to attune"}</span>
              </span>
            </button>

            <div class="crystal-pair__bridge" aria-label="${linked ? "Resonance linked" : "Resonance broken"}">
              ${svgIcon("icon-link", "ui-icon--sm")}
              <span>${linked ? "Linked" : "Unlinked"}</span>
            </div>

            <button type="button" class="crystal-slot${onB ? " is-attuned" : ""}" aria-pressed="${onB}" data-crystal-id="${idB}">
              <span class="crystal-slot__orb">${svgIcon("icon-crystal", "ui-icon--sm")}</span>
              <span class="crystal-slot__body">
                <span class="crystal-slot__name">${cB.name}</span>
                <span class="crystal-slot__bonus">${onB ? cB.bonusText : "Dormant — Click to attune"}</span>
              </span>
            </button>
          </div>
        `;
      })
      .join("");

    const activeLinks = char.crystalPairs.filter((p) => p.slots.every((id) => state.attunedCrystalIds.has(id))).length;

    loom.innerHTML = `
      <div class="section-header">
        <h2 class="section-header__title">Aether Crystal Resonance</h2>
        <p class="section-header__hint">Toggle any crystal to test live stat resonance</p>
      </div>
      ${pairHtml}
      <div class="crystal-synergy">
        <span class="crystal-synergy__label">Active Linked Pairs (${activeLinks}/${char.crystalPairs.length}):</span>
        Each complete pair grants +8 Magic Power and +6 Spirit to ${char.name.split(" ")[0]}.
      </div>
    `;

    $("ability-list").innerHTML = char.abilities
      .map((ab) => {
        const elMeta = DATA.elements.find((e) => e.key === ab.element);
        return `
          <article class="ability-row">
            <div class="ability-row__head">
              <span class="affinity-cell__icon--${ab.element}">${svgIcon(elMeta.icon, "ui-icon--sm")}</span>
              <h3 class="ability-row__name">${ab.name}</h3>
              <span class="ui-badge ui-badge--neutral">${ab.tag}</span>
            </div>
            <span class="ability-row__cost">${ab.mp} MP</span>
            <p class="ability-row__desc">${ab.desc}</p>
          </article>
        `;
      })
      .join("");
  }

  function renderChronicleTab() {
    const char = getChar();
    $("chronicle-entry").innerHTML = `
      <blockquote class="chronicle-entry__quote">${char.chronicle.quote}</blockquote>
      <div class="chronicle-entry__prose">
        ${char.chronicle.bio.map((p) => `<p>${p}</p>`).join("")}
      </div>
      <div class="chronicle-record">
        ${char.chronicle.records
          .map(
            (r) => `
          <div class="chronicle-record__cell">
            <span class="chronicle-record__label">${r.label}</span>
            <span class="chronicle-record__val">${r.value}</span>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  function renderTabs() {
    const tabKeys = ["equip", "crystals", "chronicle"];
    const idx = tabKeys.indexOf(state.activeTab);
    const indicator = $("tab-indicator");
    indicator.style.transform = `translateX(${idx * 100}%)`;

    tabKeys.forEach((key) => {
      const btn = $(`tab-${key}`);
      const panel = $(`panel-${key}`);
      const active = key === state.activeTab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("tabindex", active ? "0" : "-1");

      if (active) {
        panel.hidden = false;
        requestAnimationFrame(() => panel.classList.add("is-active"));
      } else {
        panel.classList.remove("is-active");
        panel.hidden = true;
      }
    });
  }

  function renderAll() {
    $("gil-value").textContent = formatNumber(DATA.gil);
    renderPartySwitcher();
    renderHeroMonolith();
    renderEquipmentGrid();
    renderCategoryFilters();
    renderArsenalList();
    renderItemInspector();
    renderStatLedger();
    renderMagiciteTab();
    renderChronicleTab();
    renderTabs();
  }

  /* --- Interactive Actions --- */
  function equipItem(itemId) {
    const char = getChar();
    const item = getItem(itemId);
    if (!item || getLockReason(item, char)) return;

    const targetSlot = resolveTargetSlot(item, char);
    const existingOwner = findItemOwner(item.id);
    const replacedId = char.equipped[targetSlot];

    pushUndo(`Equip ${item.name}`);

    /* Clear from previous owner if transferring between party members */
    if (existingOwner) {
      existingOwner.char.equipped[existingOwner.slot] = null;
    }

    char.equipped[targetSlot] = item.id;
    item.isNew = false;

    /* Clamp HP/MP nicely if max changed */
    const newStats = computeCharacterStats(char);
    char.hp = Math.min(char.hp, newStats.maxHp);
    char.mp = Math.min(char.mp, newStats.maxMp);

    playChime("confirm");
    state.hoveredItemId = null;
    renderAll();

    const replacedName = replacedId ? getItem(replacedId)?.name : null;
    const msg = replacedName
      ? `Equipped ${item.name} (replaced ${replacedName}).`
      : `Equipped ${item.name} in ${DATA.slotMeta[targetSlot].label}.`;
    showToast(msg, true);
  }

  function unequipSlot(slotKey) {
    const char = getChar();
    const prevId = char.equipped[slotKey];
    if (!prevId) return;
    const item = getItem(prevId);

    pushUndo(`Unequip ${item.name}`);
    char.equipped[slotKey] = null;
    playChime("cancel");
    renderAll();
    showToast(`Unequipped ${item.name} from ${DATA.slotMeta[slotKey].label}.`, true);
  }

  /* --- Destructive Confirmation Modal (XAG 115: Review -> Confirm -> Undo) --- */
  function openDiscardModal(itemId) {
    const item = getItem(itemId);
    if (!item) return;
    state.pendingDiscardItemId = itemId;
    state.lastFocusBeforeModal = document.activeElement;

    $("modal-title").textContent = `Discard ${item.name}?`;
    $("modal-desc").textContent = `Removing ${item.name} (${DATA.rarityMeta[item.rarity].label} ${DATA.slotMeta[item.slot].label}) will remove it from the Party Arsenal. You can immediately restore it with Undo if you change your mind.`;
    $("modal-confirm").textContent = `Discard ${item.name}`;

    const backdrop = $("modal-backdrop");
    const frame = $("modal-frame");
    backdrop.hidden = false;
    backdrop.classList.remove("is-hidden");
    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      frame.classList.add("is-open");
      $("modal-cancel").focus();
    });
  }

  function closeDiscardModal() {
    const backdrop = $("modal-backdrop");
    const frame = $("modal-frame");
    backdrop.classList.remove("is-open");
    frame.classList.remove("is-open");
    state.pendingDiscardItemId = null;

    setTimeout(() => {
      if (!backdrop.classList.contains("is-open")) {
        backdrop.hidden = true;
        backdrop.classList.add("is-hidden");
        if (state.lastFocusBeforeModal && typeof state.lastFocusBeforeModal.focus === "function") {
          state.lastFocusBeforeModal.focus();
        }
      }
    }, 260);
  }

  function confirmDiscard() {
    const item = getItem(state.pendingDiscardItemId);
    if (!item) return;
    pushUndo(`Discard ${item.name}`);
    items = items.filter((it) => it.id !== item.id);
    if (state.selectedItemId === item.id) {
      state.selectedItemId = items[0]?.id || null;
    }
    closeDiscardModal();
    playChime("cancel");
    renderAll();
    showToast(`Discarded ${item.name} from Party Arsenal.`, true);
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  /* --- Event Binding & Keyboard / Pointer Modality Tracking --- */
  function bindEvents() {
    /* Track keyboard vs pointer modality so keyboard transitions stay 0ms (Motion rule #7) */
    window.addEventListener("keydown", (e) => {
      if (["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", " ", "Escape", "[", "]"].includes(e.key)) {
        document.body.classList.add("is-keyboard-nav");
      }

      /* Modal Escape & basic Tab focus trap */
      const backdrop = $("modal-backdrop");
      if (!backdrop.hidden) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeDiscardModal();
          return;
        }
        if (e.key === "Tab") {
          const focusables = backdrop.querySelectorAll("button:not([disabled])");
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }

      /* Quick party cycle with [ and ] when not typing in search */
      if (document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "SELECT") {
        if (e.key === "[" || e.key === "]") {
          const idx = characters.findIndex((c) => c.id === state.activeCharId);
          const nextIdx = (idx + (e.key === "]" ? 1 : -1) + characters.length) % characters.length;
          switchCharacter(characters[nextIdx].id);
        }
      }
    });

    window.addEventListener("pointerdown", () => {
      document.body.classList.remove("is-keyboard-nav");
    });

    /* Party Switcher click + ArrowLeft/ArrowRight */
    $("party-switcher").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-char-id]");
      if (!btn) return;
      switchCharacter(btn.dataset.charId);
    });

    $("party-switcher").addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const idx = characters.findIndex((c) => c.id === state.activeCharId);
      const nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + characters.length) % characters.length;
      switchCharacter(characters[nextIdx].id);
      const nextBtn = $("party-switcher").querySelector(`[data-char-id="${characters[nextIdx].id}"]`);
      if (nextBtn) nextBtn.focus();
    });

    /* Workspace Tabs click + ArrowLeft/ArrowRight */
    $("workspace-tabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab]");
      if (!btn) return;
      state.activeTab = btn.dataset.tab;
      playChime("move");
      renderTabs();
      renderStatLedger();
    });

    $("workspace-tabs").addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const tabs = ["equip", "crystals", "chronicle"];
      const idx = tabs.indexOf(state.activeTab);
      const nextTab = tabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      state.activeTab = nextTab;
      playChime("move");
      renderTabs();
      renderStatLedger();
      $(`tab-${nextTab}`).focus();
    });

    /* Equipment Slot Click -> Toggle Slot Filter */
    $("equipment-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-slot-key]");
      if (!btn) return;
      const key = btn.dataset.slotKey;
      state.selectedSlotFilter = state.selectedSlotFilter === key ? null : key;
      playChime("move");
      renderCategoryFilters();
      renderArsenalList();
      renderItemInspector();
      renderStatLedger();
    });

    /* Category Filters */
    $("category-filters").addEventListener("click", (e) => {
      const clearBtn = e.target.closest("[data-clear-slot]");
      if (clearBtn) {
        state.selectedSlotFilter = null;
        playChime("cancel");
        renderCategoryFilters();
        renderArsenalList();
        renderItemInspector();
        renderStatLedger();
        return;
      }
      const catBtn = e.target.closest("[data-category]");
      if (!catBtn) return;
      state.selectedSlotFilter = null;
      state.categoryFilter = catBtn.dataset.category;
      playChime("move");
      renderCategoryFilters();
      renderArsenalList();
      renderItemInspector();
      renderStatLedger();
    });

    /* Search & Sort */
    $("arsenal-search").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderArsenalList();
      renderItemInspector();
      renderStatLedger();
    });

    $("arsenal-sort").addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      playChime("move");
      renderArsenalList();
    });

    /* Arsenal Row Selection, Fine-Pointer Hover Preview & ArrowUp/ArrowDown */
    const arsenalList = $("arsenal-list");
    arsenalList.addEventListener("click", (e) => {
      const row = e.target.closest("[data-item-id]");
      if (!row) return;
      state.selectedItemId = row.dataset.itemId;
      playChime("move");
      renderArsenalList();
      renderItemInspector();
      renderStatLedger();
    });

    arsenalList.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const row = e.target.closest("[data-item-id]");
      if (!row) return;
      const id = row.dataset.itemId;
      if (state.hoveredItemId !== id) {
        state.hoveredItemId = id;
        renderStatLedger();
      }
    });

    arsenalList.addEventListener("pointerleave", () => {
      if (state.hoveredItemId !== null) {
        state.hoveredItemId = null;
        renderStatLedger();
      }
    });

    arsenalList.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const rows = Array.from(arsenalList.querySelectorAll("[data-item-id]"));
      if (rows.length === 0) return;
      e.preventDefault();
      const idx = rows.findIndex((r) => r.dataset.itemId === state.selectedItemId);
      const nextIdx = (idx + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
      state.selectedItemId = rows[nextIdx].dataset.itemId;
      playChime("move");
      renderArsenalList();
      renderItemInspector();
      renderStatLedger();
      const focused = arsenalList.querySelector(`[data-item-id="${state.selectedItemId}"]`);
      if (focused) focused.focus();
    });

    /* Magicite Crystal Toggle */
    $("crystal-loom").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-crystal-id]");
      if (!btn) return;
      const cid = btn.dataset.crystalId;
      const crys = DATA.crystals[cid];
      pushUndo(`Toggle ${crys.name}`);
      if (state.attunedCrystalIds.has(cid)) {
        state.attunedCrystalIds.delete(cid);
        playChime("cancel");
        showToast(`${crys.name} set to dormant.`, true);
      } else {
        state.attunedCrystalIds.add(cid);
        playChime("confirm");
        showToast(`${crys.name} attuned to Crystal Loom.`, true);
      }
      renderHeroMonolith();
      renderMagiciteTab();
      renderStatLedger();
      renderPartySwitcher();
    });

    /* Header Utilities: Undo, Accessible Palette Toggle, Sound Toggle */
    $("btn-undo").addEventListener("click", performUndo);

    $("btn-palette").addEventListener("click", () => {
      state.accessiblePalette = !state.accessiblePalette;
      document.body.classList.toggle("theme-palette-accessible", state.accessiblePalette);
      const btn = $("btn-palette");
      btn.setAttribute("aria-pressed", String(state.accessiblePalette));
      $("palette-label").textContent = state.accessiblePalette ? "Blue–Orange Palette" : "Standard Palette";
      playChime("confirm");
      showToast(
        state.accessiblePalette
          ? "Switched to colorblind-safe Blue–Orange rarity & stat delta palette."
          : "Switched to Standard Astral rarity & stat delta palette.",
        false
      );
    });

    $("btn-sound").addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      const btn = $("btn-sound");
      btn.setAttribute("aria-pressed", String(state.soundEnabled));
      btn.setAttribute("aria-label", state.soundEnabled ? "Mute menu audio chimes" : "Enable menu audio chimes");
      $("sound-icon-use").setAttribute("href", state.soundEnabled ? "#icon-sound" : "#icon-sound-off");
      if (state.soundEnabled) playChime("confirm");
    });

    /* Modal & Toast Buttons */
    $("modal-close").addEventListener("click", closeDiscardModal);
    $("modal-cancel").addEventListener("click", closeDiscardModal);
    $("modal-confirm").addEventListener("click", confirmDiscard);
    $("modal-backdrop").addEventListener("click", (e) => {
      if (e.target === $("modal-backdrop")) closeDiscardModal();
    });
    $("toast-undo").addEventListener("click", performUndo);
    $("toast-dismiss").addEventListener("click", hideToast);
  }

  function switchCharacter(charId) {
    if (state.activeCharId === charId) return;
    state.activeCharId = charId;
    state.selectedSlotFilter = null;
    state.hoveredItemId = null;

    /* Select an interesting upgradeable item for the newly selected character */
    const char = getChar();
    const bestUpgrade = items.find((it) => !getLockReason(it, char) && !findItemOwner(it.id));
    state.selectedItemId = bestUpgrade ? bestUpgrade.id : items[0]?.id || null;

    playChime("confirm");
    renderAll();
  }

  /* --- Initialize --- */
  bindEvents();
  updateUndoButton();
  renderAll();
})();

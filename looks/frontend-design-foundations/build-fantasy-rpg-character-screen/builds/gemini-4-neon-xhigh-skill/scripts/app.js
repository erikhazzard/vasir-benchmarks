/* ==========================================================================
   APP — Final Fantasy-Inspired Character Screen Controller
   Reactive state, live stat-delta projection, keyboard navigation, undo stack.
   ========================================================================== */

(function initCharacterScreen() {
  const DATA = window.FFCharacterData;
  if (!DATA) return;

  const MINUS = "\u2212"; // Proper Unicode minus sign

  const STAT_LABELS = {
    maxHp: { label: "Max HP", suffix: "", group: "vital" },
    maxMp: { label: "Max MP", suffix: "", group: "vital" },
    str: { label: "Strength", suffix: "", group: "attr", cap: 130 },
    mag: { label: "Magic", suffix: "", group: "attr", cap: 130 },
    vit: { label: "Vitality", suffix: "", group: "attr", cap: 130 },
    agi: { label: "Agility", suffix: "", group: "attr", cap: 130 },
    spr: { label: "Spirit", suffix: "", group: "attr", cap: 130 },
    lck: { label: "Luck", suffix: "", group: "attr", cap: 130 },
    atk: { label: "Attack", suffix: "", group: "combat" },
    def: { label: "Defense", suffix: "", group: "combat" },
    magAtk: { label: "Magic Power", suffix: "", group: "combat" },
    magDef: { label: "Magic Defense", suffix: "", group: "combat" },
    eva: { label: "Evasion", suffix: "%", group: "combat" },
    crit: { label: "Crit Rate", suffix: "%", group: "combat" },
  };

  const ATTR_KEYS = ["str", "mag", "vit", "agi", "spr", "lck"];
  const COMBAT_KEYS = ["atk", "def", "magAtk", "magDef", "eva", "crit"];

  const ARMORY_CATEGORIES = [
    { id: "all", label: "All Gear" },
    { id: "mainHand", label: "Main Hand" },
    { id: "offHand", label: "Off Hand" },
    { id: "head", label: "Head" },
    { id: "body", label: "Body" },
    { id: "accessory", label: "Accessory" },
  ];

  const MAX_CRYSTALS = 3;

  const state = {
    characters: deepClone(DATA.CHARACTERS),
    items: deepClone(DATA.ITEMS),
    selectedCharId: DATA.CHARACTERS[0].id,
    activeStageTab: "equipment",
    selectedSlotId: null,
    armoryCategory: "all",
    searchQuery: "",
    sortBy: "power",
    selectedItemId: "wpn-sunblade", // Opens with an immediate live comparison showcase
    hoveredItemId: null,
    colorblindMode: false,
    undoStack: [],
    modalItemId: null,
    lastFocusedBeforeModal: null,
    toastTimer: null,
  };

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const els = {
    partyList: document.getElementById("party-list"),
    partyCount: document.getElementById("party-count"),
    partyGil: document.getElementById("party-gil"),
    partyLocation: document.getElementById("party-location"),
    heroBanner: document.getElementById("hero-banner"),
    stageTablist: document.getElementById("stage-tablist"),
    panelEquipment: document.getElementById("panel-equipment"),
    panelAbilities: document.getElementById("panel-abilities"),
    panelChronicle: document.getElementById("panel-chronicle"),
    equipSlots: document.getElementById("equip-slots"),
    optimizeBtn: document.getElementById("optimize-btn"),
    armorySummary: document.getElementById("armory-summary"),
    armoryFilterTabs: document.getElementById("armory-filter-tabs"),
    armorySearch: document.getElementById("armory-search"),
    armorySearchClear: document.getElementById("armory-search-clear"),
    armorySort: document.getElementById("armory-sort"),
    armoryList: document.getElementById("armory-list"),
    itemInspector: document.getElementById("item-inspector"),
    abilityDeck: document.getElementById("ability-deck"),
    chroniclePanel: document.getElementById("chronicle-panel"),
    statLedger: document.getElementById("stat-ledger"),
    undoBtn: document.getElementById("undo-btn"),
    undoLabel: document.getElementById("undo-label"),
    paletteBtn: document.getElementById("palette-btn"),
    paletteLabel: document.getElementById("palette-label"),
    discardModal: document.getElementById("discard-modal"),
    discardBackdrop: document.getElementById("discard-modal-backdrop"),
    discardClose: document.getElementById("discard-modal-close"),
    discardCancel: document.getElementById("discard-cancel-btn"),
    discardConfirm: document.getElementById("discard-confirm-btn"),
    discardSummary: document.getElementById("discard-modal-summary"),
    toastShell: document.getElementById("toast-shell"),
    toastItem: document.getElementById("toast-item"),
    toastMessage: document.getElementById("toast-message"),
    toastActions: document.getElementById("toast-actions"),
  };

  /* ------------------------------------------------------------------------
     Helpers & Calculation Engine
     ------------------------------------------------------------------------ */
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function formatNumber(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function formatSigned(delta, suffix) {
    const unit = suffix || "";
    if (delta > 0) return "+" + formatNumber(delta) + unit;
    if (delta < 0) return MINUS + formatNumber(Math.abs(delta)) + unit;
    return "0" + unit;
  }

  function svgIcon(id, sizeClass, filled) {
    const cls = filled ? "ui-icon " + sizeClass + " ui-icon--filled" : "ui-icon " + sizeClass;
    return '<svg class="' + cls + '" aria-hidden="true"><use href="#' + id + '"></use></svg>';
  }

  function getSelectedChar() {
    return state.characters.find((c) => c.id === state.selectedCharId) || state.characters[0];
  }

  function getItemById(id) {
    if (!id) return null;
    return state.items.find((i) => i.id === id) || null;
  }

  function findItemOwner(itemId) {
    for (const char of state.characters) {
      for (const slot of DATA.SLOTS) {
        if (char.equipment[slot.id] === itemId) {
          return { char, slotId: slot.id };
        }
      }
    }
    return null;
  }

  function getSlotMeta(slotId) {
    return DATA.SLOTS.find((s) => s.id === slotId) || DATA.SLOTS[0];
  }

  function getCategoryLabel(category) {
    const found = ARMORY_CATEGORIES.find((c) => c.id === category);
    return found ? found.label : category;
  }

  function getAffinityTier(value) {
    if (value >= 100) return { key: "absorb", label: "Absorb", display: "Absorb" };
    if (value > 0) return { key: "resist", label: "Resist", display: "+" + value + "%" };
    if (value < 0) return { key: "weak", label: "Weak", display: MINUS + Math.abs(value) + "%" };
    return { key: "neutral", label: "Neutral", display: "0%" };
  }

  function computeCharacterMetrics(char, overrideEquip, overrideCrystals) {
    const equip = overrideEquip || char.equipment;
    const crystalIds = overrideCrystals || char.crystals;

    const stats = Object.assign(
      { maxHp: char.baseMaxHp, maxMp: char.baseMaxMp },
      char.baseStats
    );
    const affinities = Object.assign({}, char.baseAffinities);

    for (const slot of DATA.SLOTS) {
      const item = getItemById(equip[slot.id]);
      if (!item) continue;
      for (const [k, v] of Object.entries(item.stats || {})) {
        stats[k] = (stats[k] || 0) + v;
      }
      for (const [el, v] of Object.entries(item.affinities || {})) {
        affinities[el] = (affinities[el] || 0) + v;
      }
    }

    for (const cId of crystalIds) {
      const crys = DATA.AETHERITE_CRYSTALS.find((c) => c.id === cId);
      if (!crys) continue;
      for (const [k, v] of Object.entries(crys.stats || {})) {
        stats[k] = (stats[k] || 0) + v;
      }
      for (const [el, v] of Object.entries(crys.affinities || {})) {
        affinities[el] = (affinities[el] || 0) + v;
      }
    }

    const mainWeapon = getItemById(equip.mainHand);
    const isRanged = Boolean(mainWeapon && mainWeapon.ranged);

    // Back row formation reduces incoming physical damage by 25% and non-ranged melee ATK by 15%
    if (char.formation === "back" && !isRanged) {
      stats.atk = Math.round(stats.atk * 0.85);
    }

    stats.eva = Math.max(0, Math.min(95, stats.eva));
    stats.crit = Math.max(0, Math.min(95, stats.crit));

    const currentHp = Math.min(char.hp, stats.maxHp);
    const currentMp = Math.min(char.mp, stats.maxMp);
    const isCritical = currentHp / stats.maxHp <= 0.25;

    return {
      stats,
      affinities,
      currentHp,
      currentMp,
      isCritical,
      isRanged,
      twoHandedLocked: Boolean(mainWeapon && mainWeapon.twoHanded),
    };
  }

  function getEquipPlan(char, item) {
    if (!item) return null;

    const owner = findItemOwner(item.id);
    const equippedOnThis = owner && owner.char.id === char.id ? owner.slotId : null;
    const equippedOnOther = owner && owner.char.id !== char.id ? owner : null;

    // Compatibility checks (explicit reasons, never just greyed out)
    if (!item.allowedJobs.includes(char.job)) {
      return {
        canEquip: false,
        reason: "Requires " + item.allowedJobs.join(" or ") + " job",
        targetSlotId: null,
        equippedOnThis,
        equippedOnOther,
        replacedItems: [],
        nextEquip: null,
      };
    }

    if (char.level < item.reqLevel) {
      const firstName = char.name.split(" ")[0];
      return {
        canEquip: false,
        reason: "Requires Lv. " + item.reqLevel + " (" + firstName + " is Lv. " + char.level + ")",
        targetSlotId: null,
        equippedOnThis,
        equippedOnOther,
        replacedItems: [],
        nextEquip: null,
      };
    }

    const mainWeapon = getItemById(char.equipment.mainHand);
    if (item.category === "offHand" && mainWeapon && mainWeapon.twoHanded) {
      return {
        canEquip: false,
        reason: "Off Hand locked while " + mainWeapon.name + " (Two-Handed) is equipped",
        targetSlotId: "offHand",
        equippedOnThis,
        equippedOnOther,
        replacedItems: [],
        nextEquip: null,
      };
    }

    // Target slot selection
    let targetSlotId = item.category;
    if (item.category === "accessory") {
      if (equippedOnThis) {
        targetSlotId = equippedOnThis;
      } else if (state.selectedSlotId === "acc1" || state.selectedSlotId === "acc2") {
        targetSlotId = state.selectedSlotId;
      } else if (!char.equipment.acc1) {
        targetSlotId = "acc1";
      } else if (!char.equipment.acc2) {
        targetSlotId = "acc2";
      } else {
        targetSlotId = "acc2";
      }
    }

    const nextEquip = Object.assign({}, char.equipment);
    const replacedItems = [];

    if (equippedOnThis) {
      nextEquip[equippedOnThis] = null;
    } else {
      const existing = getItemById(nextEquip[targetSlotId]);
      if (existing) replacedItems.push(existing);
      nextEquip[targetSlotId] = item.id;

      // Equipping a two-handed mainHand also clears Off Hand
      if (targetSlotId === "mainHand" && item.twoHanded && nextEquip.offHand) {
        const prevOff = getItemById(nextEquip.offHand);
        if (prevOff) replacedItems.push(prevOff);
        nextEquip.offHand = null;
      }
    }

    return {
      canEquip: true,
      reason: null,
      targetSlotId,
      equippedOnThis,
      equippedOnOther,
      replacedItems,
      nextEquip,
    };
  }

  function computePreviewDeltas(char, item) {
    if (!item) return null;
    const plan = getEquipPlan(char, item);
    if (!plan || !plan.canEquip || plan.equippedOnThis) return null;

    const current = computeCharacterMetrics(char);
    const next = computeCharacterMetrics(char, plan.nextEquip);

    const statDeltas = {};
    for (const key of Object.keys(STAT_LABELS)) {
      const diff = (next.stats[key] || 0) - (current.stats[key] || 0);
      if (diff !== 0) {
        statDeltas[key] = {
          before: current.stats[key] || 0,
          after: next.stats[key] || 0,
          diff,
        };
      }
    }

    const affinityDeltas = {};
    for (const el of DATA.ELEMENTS) {
      const diff = (next.affinities[el.id] || 0) - (current.affinities[el.id] || 0);
      if (diff !== 0) {
        affinityDeltas[el.id] = {
          before: current.affinities[el.id] || 0,
          after: next.affinities[el.id] || 0,
          diff,
        };
      }
    }

    return { item, plan, statDeltas, affinityDeltas };
  }

  function getFilteredItems(char) {
    const query = state.searchQuery.trim().toLowerCase();

    const filtered = state.items.filter((item) => {
      if (state.armoryCategory !== "all" && item.category !== state.armoryCategory) {
        return false;
      }
      if (!query) return true;
      const rarityLabel = DATA.RARITY_META[item.rarity].label.toLowerCase();
      const catLabel = getCategoryLabel(item.category).toLowerCase();
      return (
        item.name.toLowerCase().includes(query) ||
        item.trait.toLowerCase().includes(query) ||
        rarityLabel.includes(query) ||
        catLabel.includes(query)
      );
    });

    filtered.sort((a, b) => {
      const aPlan = getEquipPlan(char, a);
      const bPlan = getEquipPlan(char, b);

      if (state.sortBy === "equipped") {
        const aEq = aPlan.equippedOnThis ? 2 : findItemOwner(a.id) ? 1 : 0;
        const bEq = bPlan.equippedOnThis ? 2 : findItemOwner(b.id) ? 1 : 0;
        if (bEq !== aEq) return bEq - aEq;
      }
      if (state.sortBy === "rarity") {
        const rDiff = DATA.RARITY_META[b.rarity].rank - DATA.RARITY_META[a.rarity].rank;
        if (rDiff !== 0) return rDiff;
      }
      if (state.sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      // Default power sort, compatible items gently favored on tie
      if (b.power !== a.power) return b.power - a.power;
      return Number(bPlan.canEquip) - Number(aPlan.canEquip);
    });

    return filtered;
  }

  function getQuickItemStats(item) {
    const parts = [];
    const order = [
      ["atk", "ATK"],
      ["magAtk", "M.ATK"],
      ["def", "DEF"],
      ["magDef", "M.DEF"],
      ["str", "STR"],
      ["mag", "MAG"],
      ["agi", "AGI"],
      ["maxHp", "HP"],
      ["maxMp", "MP"],
    ];
    for (const [k, lbl] of order) {
      if (item.stats && item.stats[k]) {
        parts.push(lbl + " " + formatSigned(item.stats[k]));
      }
      if (parts.length === 3) break;
    }
    return parts.join(" · ");
  }

  /* ------------------------------------------------------------------------
     Undo & Toast Notifications
     ------------------------------------------------------------------------ */
  function pushUndoSnapshot(description) {
    state.undoStack.push({
      description,
      characters: deepClone(state.characters),
      items: deepClone(state.items),
      selectedCharId: state.selectedCharId,
      selectedItemId: state.selectedItemId,
    });
    if (state.undoStack.length > 20) {
      state.undoStack.shift();
    }
    updateUndoControl();
  }

  function performUndo() {
    if (state.undoStack.length === 0) return;
    const prev = state.undoStack.pop();
    state.characters = prev.characters;
    state.items = prev.items;
    state.selectedCharId = prev.selectedCharId;
    state.selectedItemId = prev.selectedItemId;
    state.hoveredItemId = null;
    updateUndoControl();
    renderAll();
    showToast("Undid: " + prev.description, "info", false);
  }

  function updateUndoControl() {
    const count = state.undoStack.length;
    if (count === 0) {
      els.undoBtn.disabled = true;
      els.undoBtn.classList.add("is-disabled");
      els.undoLabel.textContent = "Undo Change";
    } else {
      els.undoBtn.disabled = false;
      els.undoBtn.classList.remove("is-disabled");
      els.undoLabel.textContent = "Undo (" + count + ")";
    }
  }

  function showToast(message, tone, withUndo) {
    if (state.toastTimer) {
      window.clearTimeout(state.toastTimer);
    }

    els.toastMessage.textContent = message;
    els.toastItem.className = "ui-toast__item";
    if (tone === "success") els.toastItem.classList.add("ui-toast__item--success");
    if (tone === "danger") els.toastItem.classList.add("ui-toast__item--danger");

    els.toastActions.innerHTML = "";
    if (withUndo && state.undoStack.length > 0) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ui-button ui-button--secondary ui-button--compact";
      btn.textContent = tone === "danger" ? "Restore Item" : "Undo";
      btn.addEventListener("click", () => {
        hideToast();
        performUndo();
      });
      els.toastActions.appendChild(btn);
    }

    els.toastShell.classList.add("is-visible");
    state.toastTimer = window.setTimeout(hideToast, 5500);
  }

  function hideToast() {
    els.toastShell.classList.remove("is-visible");
    if (state.toastTimer) {
      window.clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }
  }

  /* ------------------------------------------------------------------------
     State Mutations
     ------------------------------------------------------------------------ */
  function selectCharacter(charId) {
    if (state.selectedCharId === charId) return;
    state.selectedCharId = charId;
    state.selectedSlotId = null;
    state.armoryCategory = "all";
    state.hoveredItemId = null;

    const char = getSelectedChar();
    // Pick an interesting compatible unequipped item if available, else first item
    const items = getFilteredItems(char);
    const upgradeCandidate = items.find((item) => {
      const plan = getEquipPlan(char, item);
      return plan.canEquip && !plan.equippedOnThis;
    });
    state.selectedItemId = upgradeCandidate ? upgradeCandidate.id : items[0] ? items[0].id : null;

    renderAll();
  }

  function toggleFormation() {
    const char = getSelectedChar();
    const nextRow = char.formation === "front" ? "back" : "front";
    pushUndoSnapshot("Changed " + char.name + " to " + (nextRow === "front" ? "Front" : "Back") + " Row");
    char.formation = nextRow;
    renderAll();
    showToast(
      char.name + " moved to " + (nextRow === "front" ? "Front Row" : "Back Row"),
      "success",
      true
    );
  }

  function equipOrUnequipItem(itemId) {
    const char = getSelectedChar();
    const item = getItemById(itemId);
    if (!item) return;

    const plan = getEquipPlan(char, item);
    if (!plan || !plan.canEquip) return;

    if (plan.equippedOnThis) {
      pushUndoSnapshot("Unequipped " + item.name);
      char.equipment[plan.equippedOnThis] = null;
      state.hoveredItemId = null;
      renderAll();
      showToast("Unequipped " + item.name + " from " + char.name, "info", true);
      return;
    }

    const actionDesc = "Equipped " + item.name + " on " + char.name;
    pushUndoSnapshot(actionDesc);

    // Transfer off other party member if needed
    if (plan.equippedOnOther) {
      plan.equippedOnOther.char.equipment[plan.equippedOnOther.slotId] = null;
    }

    char.equipment = plan.nextEquip;
    state.hoveredItemId = null;

    // Ensure HP/MP stay within new max bounds
    const metrics = computeCharacterMetrics(char);
    char.hp = Math.min(char.hp, metrics.stats.maxHp);
    char.mp = Math.min(char.mp, metrics.stats.maxMp);

    renderAll();
    const replaceText =
      plan.replacedItems.length > 0
        ? " · Replaced " + plan.replacedItems.map((r) => r.name).join(" & ")
        : "";
    showToast("Equipped " + item.name + replaceText, "success", true);
  }

  function optimizeLoadout() {
    const char = getSelectedChar();
    const beforeSnapshot = deepClone(char.equipment);

    const bestEquip = Object.assign({}, char.equipment);
    const pickBest = (category, excludeIds) => {
      const candidates = state.items.filter((item) => {
        if (item.category !== category) return false;
        if (excludeIds.includes(item.id)) return false;
        if (!item.allowedJobs.includes(char.job)) return false;
        if (char.level < item.reqLevel) return false;
        // Do not steal items equipped by other party members during auto-optimize
        const owner = findItemOwner(item.id);
        if (owner && owner.char.id !== char.id) return false;
        return true;
      });
      candidates.sort((a, b) => b.power - a.power);
      return candidates[0] || null;
    };

    const bestMain = pickBest("mainHand", []);
    bestEquip.mainHand = bestMain ? bestMain.id : null;

    if (bestMain && bestMain.twoHanded) {
      bestEquip.offHand = null;
    } else {
      const bestOff = pickBest("offHand", []);
      bestEquip.offHand = bestOff ? bestOff.id : null;
    }

    const bestHead = pickBest("head", []);
    bestEquip.head = bestHead ? bestHead.id : null;

    const bestBody = pickBest("body", []);
    bestEquip.body = bestBody ? bestBody.id : null;

    const bestAcc1 = pickBest("accessory", []);
    bestEquip.acc1 = bestAcc1 ? bestAcc1.id : null;

    const bestAcc2 = pickBest("accessory", bestAcc1 ? [bestAcc1.id] : []);
    bestEquip.acc2 = bestAcc2 ? bestAcc2.id : null;

    const changed = DATA.SLOTS.some((s) => beforeSnapshot[s.id] !== bestEquip[s.id]);
    if (!changed) {
      showToast(char.name + " already carries the strongest available gear.", "info", false);
      return;
    }

    pushUndoSnapshot("Optimized loadout for " + char.name);
    char.equipment = bestEquip;
    state.hoveredItemId = null;
    renderAll();
    showToast("Optimized gear loadout for " + char.name, "success", true);
  }

  function toggleCrystal(crystalId) {
    const char = getSelectedChar();
    const crys = DATA.AETHERITE_CRYSTALS.find((c) => c.id === crystalId);
    if (!crys) return;

    const idx = char.crystals.indexOf(crystalId);
    if (idx >= 0) {
      pushUndoSnapshot("Removed " + crys.name + " from " + char.name);
      char.crystals.splice(idx, 1);
      renderAll();
      showToast("Unslotted " + crys.name, "info", true);
      return;
    }

    if (char.crystals.length >= MAX_CRYSTALS) {
      showToast("All " + MAX_CRYSTALS + " Aetherite slots are full. Unslot one first.", "info", false);
      return;
    }

    pushUndoSnapshot("Slotted " + crys.name + " on " + char.name);
    char.crystals.push(crystalId);
    renderAll();
    showToast("Slotted " + crys.name + " (" + crys.effect + ")", "success", true);
  }

  function openDiscardModal(itemId, triggerEl) {
    const item = getItemById(itemId);
    if (!item || item.isKeyItem || findItemOwner(item.id)) return;

    state.modalItemId = itemId;
    state.lastFocusedBeforeModal = triggerEl || document.activeElement;

    const rarity = DATA.RARITY_META[item.rarity];
    els.discardSummary.innerHTML =
      '<span class="ui-modal__item-name">' +
      escapeHtml(item.name) +
      "</span>" +
      '<span class="ui-modal__item-meta">' +
      escapeHtml(rarity.label) +
      " · " +
      escapeHtml(getCategoryLabel(item.category)) +
      " · " +
      escapeHtml(getQuickItemStats(item)) +
      "</span>";

    els.discardConfirm.textContent = "Discard " + item.name;
    els.discardModal.classList.add("is-open");
    els.discardModal.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(() => {
      els.discardCancel.focus();
    });
  }

  function closeDiscardModal() {
    els.discardModal.classList.remove("is-open");
    els.discardModal.setAttribute("aria-hidden", "true");
    state.modalItemId = null;
    if (
      state.lastFocusedBeforeModal &&
      typeof state.lastFocusedBeforeModal.focus === "function" &&
      document.contains(state.lastFocusedBeforeModal)
    ) {
      state.lastFocusedBeforeModal.focus();
    }
    state.lastFocusedBeforeModal = null;
  }

  function confirmDiscardModal() {
    const item = getItemById(state.modalItemId);
    if (!item) {
      closeDiscardModal();
      return;
    }

    pushUndoSnapshot("Discarded " + item.name);
    state.items = state.items.filter((i) => i.id !== item.id);
    if (state.selectedItemId === item.id) {
      const remaining = getFilteredItems(getSelectedChar());
      state.selectedItemId = remaining[0] ? remaining[0].id : null;
    }
    if (state.hoveredItemId === item.id) {
      state.hoveredItemId = null;
    }

    closeDiscardModal();
    renderAll();
    showToast("Discarded " + item.name + " from armory", "danger", true);
  }

  /* ------------------------------------------------------------------------
     Renderers
     ------------------------------------------------------------------------ */
  function renderPartyRail() {
    els.partyCount.textContent = state.characters.length + " / 4";
    els.partyGil.textContent = formatNumber(DATA.PARTY_META.gil) + " Gil";
    els.partyLocation.textContent = DATA.PARTY_META.location;

    const html = state.characters
      .map((char) => {
        const metrics = computeCharacterMetrics(char);
        const isSelected = char.id === state.selectedCharId;
        const hpScale = Math.max(0.02, Math.min(1, metrics.currentHp / metrics.stats.maxHp));
        const mpScale = Math.max(0.02, Math.min(1, metrics.currentMp / metrics.stats.maxMp));

        const memberClasses = ["party-rail__member"];
        if (isSelected) memberClasses.push("is-selected");
        if (metrics.isCritical) memberClasses.push("is-critical");

        const hpFillClass = metrics.isCritical
          ? "party-rail__bar-fill party-rail__bar-fill--critical"
          : "party-rail__bar-fill party-rail__bar-fill--hp";

        const statusBadge = metrics.isCritical
          ? '<span class="ui-badge ui-badge--danger">' +
            svgIcon("icon-status-critical", "ui-icon--xs", false) +
            "<span>Critical HP</span></span>"
          : char.statuses.length > 0
          ? '<span class="ui-badge ui-badge--' +
            char.statuses[0].tone +
            '">' +
            svgIcon(char.statuses[0].icon, "ui-icon--xs", false) +
            "<span>" +
            escapeHtml(char.statuses[0].label) +
            "</span></span>"
          : "";

        return (
          '<button type="button" class="' +
          memberClasses.join(" ") +
          '" data-char-id="' +
          char.id +
          '" aria-pressed="' +
          String(isSelected) +
          '">' +
          '<div class="party-rail__top">' +
          '<span class="party-rail__cursor" aria-hidden="true">' +
          svgIcon("icon-cursor-diamond", "ui-icon--xs", true) +
          "</span>" +
          '<span class="party-rail__crest" aria-hidden="true">' +
          svgIcon(char.crestIcon, "ui-icon--sm", false) +
          "</span>" +
          '<div class="party-rail__info">' +
          '<span class="party-rail__name">' +
          escapeHtml(char.name) +
          "</span>" +
          '<span class="party-rail__meta">Lv. ' +
          char.level +
          " · " +
          escapeHtml(char.job) +
          "</span>" +
          "</div>" +
          "</div>" +
          '<div class="party-rail__bars">' +
          '<div class="party-rail__bar-row">' +
          '<span class="party-rail__bar-label">HP</span>' +
          '<div class="party-rail__bar-track"><div class="' +
          hpFillClass +
          '" style="transform: scaleX(' +
          hpScale.toFixed(4) +
          ')"></div></div>' +
          '<span class="party-rail__bar-num">' +
          formatNumber(metrics.currentHp) +
          "</span>" +
          "</div>" +
          '<div class="party-rail__bar-row">' +
          '<span class="party-rail__bar-label">MP</span>' +
          '<div class="party-rail__bar-track"><div class="party-rail__bar-fill party-rail__bar-fill--mp" style="transform: scaleX(' +
          mpScale.toFixed(4) +
          ')"></div></div>' +
          '<span class="party-rail__bar-num">' +
          formatNumber(metrics.currentMp) +
          "</span>" +
          "</div>" +
          "</div>" +
          '<div class="party-rail__status-row">' +
          '<span class="party-rail__row-tag">' +
          (char.formation === "front" ? "Front Row" : "Back Row") +
          "</span>" +
          statusBadge +
          "</div>" +
          "</button>"
        );
      })
      .join("");

    els.partyList.innerHTML = html;
  }

  function renderHeroBanner() {
    const char = getSelectedChar();
    const metrics = computeCharacterMetrics(char);
    const hpScale = Math.max(0.01, Math.min(1, metrics.currentHp / metrics.stats.maxHp));
    const mpScale = Math.max(0.01, Math.min(1, metrics.currentMp / metrics.stats.maxMp));
    const limitScale = Math.max(0.01, Math.min(1, char.limitPct / 100));
    const expScale = Math.max(0.02, Math.min(1, char.exp / char.expNext));
    const expRemaining = Math.max(0, char.expNext - char.exp);

    const statusHtml = char.statuses
      .map(
        (s) =>
          '<span class="ui-badge ui-badge--' +
          s.tone +
          '">' +
          svgIcon(s.icon, "ui-icon--xs", false) +
          "<span>" +
          escapeHtml(s.label) +
          "</span></span>"
      )
      .join("");

    const hpGaugeCls = metrics.isCritical ? "vital-gauge is-critical" : "vital-gauge";
    const hpFillCls = metrics.isCritical
      ? "vital-gauge__fill vital-gauge__fill--critical"
      : "vital-gauge__fill vital-gauge__fill--hp";
    const limitGaugeCls = char.limitPct >= 100 ? "vital-gauge is-ready" : "vital-gauge";

    els.heroBanner.innerHTML =
      '<div class="hero-banner__top">' +
      '<div class="hero-banner__identity">' +
      '<div class="hero-banner__sigil" aria-hidden="true">' +
      svgIcon(char.crestIcon, "ui-icon--lg", false) +
      "</div>" +
      '<div class="hero-banner__titles">' +
      '<div class="hero-banner__name-row">' +
      '<h2 class="hero-banner__name">' +
      escapeHtml(char.name) +
      "</h2>" +
      '<span class="hero-banner__level">Lv. ' +
      char.level +
      "</span>" +
      "</div>" +
      '<p class="hero-banner__subtitle">' +
      escapeHtml(char.job) +
      " — " +
      escapeHtml(char.epithet) +
      "</p>" +
      '<div class="hero-banner__statuses">' +
      statusHtml +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="hero-banner__controls">' +
      '<button type="button" id="formation-toggle-btn" data-action="toggle-formation" class="ui-button ui-button--secondary ui-button--compact" aria-pressed="' +
      String(char.formation === "back") +
      '">' +
      svgIcon("icon-row-formation", "ui-icon--sm", false) +
      "<span>" +
      (char.formation === "front" ? "Formation: Front Row" : "Formation: Back Row") +
      "</span>" +
      "</button>" +
      "</div>" +
      "</div>" +
      '<div class="ui-surface ui-surface--sunken">' +
      '<div class="hero-banner__vitals-well">' +
      '<div class="layout-grid layout-grid--vitals">' +
      // HP Gauge
      '<div class="' +
      hpGaugeCls +
      '">' +
      '<div class="vital-gauge__head">' +
      '<span class="vital-gauge__label">' +
      (metrics.isCritical ? svgIcon("icon-status-critical", "ui-icon--xs", false) : "") +
      "<span>HP" +
      (metrics.isCritical ? " · Critical" : "") +
      "</span></span>" +
      '<span class="vital-gauge__values">' +
      '<span class="vital-gauge__current">' +
      formatNumber(metrics.currentHp) +
      "</span>" +
      '<span class="vital-gauge__max">/ ' +
      formatNumber(metrics.stats.maxHp) +
      "</span>" +
      "</span>" +
      "</div>" +
      '<div class="vital-gauge__track vital-gauge__track--hp">' +
      '<div class="' +
      hpFillCls +
      '" style="transform: scaleX(' +
      hpScale.toFixed(4) +
      ')"></div>' +
      '<div class="vital-gauge__ticks" aria-hidden="true"></div>' +
      "</div>" +
      "</div>" +
      // MP Gauge
      '<div class="vital-gauge">' +
      '<div class="vital-gauge__head">' +
      '<span class="vital-gauge__label"><span>MP</span></span>' +
      '<span class="vital-gauge__values">' +
      '<span class="vital-gauge__current">' +
      formatNumber(metrics.currentMp) +
      "</span>" +
      '<span class="vital-gauge__max">/ ' +
      formatNumber(metrics.stats.maxMp) +
      "</span>" +
      "</span>" +
      "</div>" +
      '<div class="vital-gauge__track vital-gauge__track--mp">' +
      '<div class="vital-gauge__fill vital-gauge__fill--mp" style="transform: scaleX(' +
      mpScale.toFixed(4) +
      ')"></div>' +
      '<div class="vital-gauge__ticks" aria-hidden="true"></div>' +
      "</div>" +
      "</div>" +
      // Limit Gauge
      '<div class="' +
      limitGaugeCls +
      '">' +
      '<div class="vital-gauge__head">' +
      '<span class="vital-gauge__label"><span>Limit' +
      (char.limitPct >= 100 ? " · Ready" : "") +
      "</span></span>" +
      '<span class="vital-gauge__values">' +
      '<span class="vital-gauge__current">' +
      char.limitPct +
      "%</span>" +
      '<span class="vital-gauge__max">/ 100%</span>' +
      "</span>" +
      "</div>" +
      '<div class="vital-gauge__track vital-gauge__track--limit">' +
      '<div class="vital-gauge__fill vital-gauge__fill--limit" style="transform: scaleX(' +
      limitScale.toFixed(4) +
      ')"></div>' +
      '<div class="vital-gauge__ticks" aria-hidden="true"></div>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="hero-banner__exp">' +
      '<div class="hero-banner__exp-head">' +
      "<span>Experience · " +
      formatNumber(char.exp) +
      " / " +
      formatNumber(char.expNext) +
      " EXP</span>" +
      "<span>Next Level in " +
      formatNumber(expRemaining) +
      " EXP</span>" +
      "</div>" +
      '<div class="hero-banner__exp-track">' +
      '<div class="hero-banner__exp-fill" style="transform: scaleX(' +
      expScale.toFixed(4) +
      ')"></div>' +
      "</div>" +
      "</div>";
  }

  function renderEquipSlots() {
    const char = getSelectedChar();
    const mainWeapon = getItemById(char.equipment.mainHand);
    const offHandLocked = Boolean(mainWeapon && mainWeapon.twoHanded);

    const html = DATA.SLOTS.map((slot) => {
      const item = getItemById(char.equipment[slot.id]);
      const isSelected = state.selectedSlotId === slot.id;
      const isLocked = slot.id === "offHand" && offHandLocked;
      const isEmpty = !item && !isLocked;

      const slotClasses = ["equip-loadout__slot"];
      if (isSelected) slotClasses.push("is-selected");
      if (isLocked) slotClasses.push("is-locked");
      if (isEmpty) slotClasses.push("is-empty");

      let bodyHtml = "";
      if (isLocked) {
        bodyHtml =
          '<span class="equip-loadout__item-name equip-loadout__item-name--muted">Locked — Two-Handed Weapon Equipped</span>' +
          '<div class="equip-loadout__item-meta">' +
          '<span class="armory-browser__row-reason">' +
          svgIcon("icon-lock", "ui-icon--xs", false) +
          "<span>Occupied by " +
          escapeHtml(mainWeapon.name) +
          "</span></span>" +
          "</div>";
      } else if (isEmpty) {
        bodyHtml =
          '<span class="equip-loadout__item-name equip-loadout__item-name--muted">Empty Slot</span>' +
          '<div class="equip-loadout__item-meta"><span>Select to browse compatible ' +
          escapeHtml(getCategoryLabel(slot.category).toLowerCase()) +
          " gear</span></div>";
      } else {
        const rarity = DATA.RARITY_META[item.rarity];
        bodyHtml =
          '<span class="equip-loadout__item-name">' +
          escapeHtml(item.name) +
          "</span>" +
          '<div class="equip-loadout__item-meta">' +
          '<span class="ui-badge ' +
          rarity.badgeClass +
          '">' +
          svgIcon(rarity.icon, "ui-icon--xs", false) +
          "<span>" +
          escapeHtml(rarity.label) +
          "</span></span>" +
          "<span>" +
          escapeHtml(getQuickItemStats(item)) +
          "</span>" +
          "</div>";
      }

      return (
        '<button type="button" class="' +
        slotClasses.join(" ") +
        '" data-slot-id="' +
        slot.id +
        '" aria-pressed="' +
        String(isSelected) +
        '"' +
        (isLocked ? ' aria-disabled="true"' : "") +
        ">" +
        '<div class="equip-loadout__slot-head">' +
        '<span class="equip-loadout__slot-label">' +
        svgIcon(slot.icon, "ui-icon--xs", false) +
        "<span>" +
        escapeHtml(slot.label) +
        "</span></span>" +
        '<span class="equip-loadout__cursor" aria-hidden="true">' +
        svgIcon("icon-cursor-diamond", "ui-icon--xs", true) +
        "</span>" +
        "</div>" +
        bodyHtml +
        "</button>"
      );
    }).join("");

    els.equipSlots.innerHTML = html;
  }

  function renderArmoryFilterTabs() {
    const html = ARMORY_CATEGORIES.map((cat) => {
      const isSelected = state.armoryCategory === cat.id;
      const count =
        cat.id === "all"
          ? state.items.length
          : state.items.filter((i) => i.category === cat.id).length;
      const cls = isSelected
        ? "ui-tab__item ui-tab__item--compact is-selected"
        : "ui-tab__item ui-tab__item--compact";

      return (
        '<button type="button" role="tab" class="' +
        cls +
        '" data-armory-cat="' +
        cat.id +
        '" aria-selected="' +
        String(isSelected) +
        '" tabindex="' +
        (isSelected ? "0" : "-1") +
        '">' +
        "<span>" +
        escapeHtml(cat.label) +
        "</span>" +
        '<span class="ui-tab__count">' +
        count +
        "</span>" +
        "</button>"
      );
    }).join("");

    els.armoryFilterTabs.innerHTML = html;
  }

  function renderArmoryList() {
    const char = getSelectedChar();
    const filtered = getFilteredItems(char);

    const catLabel = getCategoryLabel(state.armoryCategory);
    els.armorySummary.textContent =
      "Showing " + filtered.length + " of " + state.items.length + " items · " + catLabel;

    if (state.searchQuery.trim().length > 0) {
      els.armorySearchClear.classList.remove("is-hidden");
    } else {
      els.armorySearchClear.classList.add("is-hidden");
    }

    if (filtered.length === 0) {
      els.armoryList.innerHTML =
        '<div class="armory-browser__empty">' +
        '<h3 class="armory-browser__empty-title">No matching equipment</h3>' +
        '<p class="armory-browser__empty-copy">No pieces match "' +
        escapeHtml(state.searchQuery.trim() || catLabel) +
        '" in this category. Clear filters to view the full party armory.</p>' +
        '<button type="button" id="reset-armory-filters" data-action="reset-filters" class="ui-button ui-button--secondary ui-button--compact">Reset Filters</button>' +
        "</div>";
      return;
    }

    // Ensure selected item stays within visible list if possible
    if (!filtered.some((i) => i.id === state.selectedItemId)) {
      state.selectedItemId = filtered[0].id;
    }

    const html = filtered
      .map((item) => {
        const plan = getEquipPlan(char, item);
        const rarity = DATA.RARITY_META[item.rarity];
        const isSelected = state.selectedItemId === item.id;
        const rowClasses = ["armory-browser__row"];
        if (isSelected) rowClasses.push("is-selected");
        if (!plan.canEquip) rowClasses.push("is-locked");

        let ownerBadge = "";
        if (plan.equippedOnThis) {
          ownerBadge =
            '<span class="ui-badge ui-badge--accent">' +
            svgIcon("icon-check", "ui-icon--xs", false) +
            "<span>Equipped</span></span>";
        } else if (plan.equippedOnOther) {
          const otherFirst = plan.equippedOnOther.char.name.split(" ")[0];
          ownerBadge =
            '<span class="ui-badge"><span>On ' + escapeHtml(otherFirst) + "</span></span>";
        }

        const keyBadge = item.isKeyItem
          ? '<span class="ui-badge ui-badge--info"><span>Key Relic</span></span>'
          : "";

        const lockLine = !plan.canEquip
          ? '<span class="armory-browser__row-reason">' +
            svgIcon("icon-lock", "ui-icon--xs", false) +
            "<span>" +
            escapeHtml(plan.reason) +
            "</span></span>"
          : "";

        const titleCls = plan.canEquip
          ? "armory-browser__row-title"
          : "armory-browser__row-title armory-browser__row-title--locked";

        return (
          '<button type="button" role="option" class="' +
          rowClasses.join(" ") +
          '" data-item-id="' +
          item.id +
          '" aria-selected="' +
          String(isSelected) +
          '"' +
          (!plan.canEquip ? ' aria-disabled="true"' : "") +
          ">" +
          '<span class="armory-browser__cursor" aria-hidden="true">' +
          svgIcon("icon-cursor-diamond", "ui-icon--xs", true) +
          "</span>" +
          '<div class="armory-browser__row-main">' +
          '<div class="armory-browser__row-top">' +
          '<span class="' +
          titleCls +
          '">' +
          escapeHtml(item.name) +
          "</span>" +
          '<div class="layout-cluster layout-cluster--tight">' +
          ownerBadge +
          keyBadge +
          '<span class="ui-badge ' +
          rarity.badgeClass +
          '">' +
          svgIcon(rarity.icon, "ui-icon--xs", false) +
          "<span>" +
          escapeHtml(rarity.label) +
          "</span></span>" +
          "</div>" +
          "</div>" +
          '<div class="armory-browser__row-sub">' +
          "<span>" +
          escapeHtml(getCategoryLabel(item.category)) +
          (item.twoHanded ? " (2H)" : "") +
          "</span>" +
          "<span>" +
          escapeHtml(getQuickItemStats(item)) +
          "</span>" +
          "</div>" +
          lockLine +
          "</div>" +
          "</button>"
        );
      })
      .join("");

    els.armoryList.innerHTML = html;
  }

  function renderItemInspector() {
    const char = getSelectedChar();
    const activeItemId = state.hoveredItemId || state.selectedItemId;
    const item = getItemById(activeItemId);

    if (!item) {
      els.itemInspector.innerHTML =
        '<div class="armory-browser__empty">' +
        '<h3 class="armory-browser__empty-title">Select a piece of gear</h3>' +
        '<p class="armory-browser__empty-copy">Choose any item from the armory to compare its stat deltas and elemental wards against ' +
        escapeHtml(char.name) +
        "'s loadout.</p>" +
        "</div>";
      return;
    }

    const plan = getEquipPlan(char, item);
    const rarity = DATA.RARITY_META[item.rarity];
    const preview = computePreviewDeltas(char, item);
    const owner = findItemOwner(item.id);

    // Explicit replacement banner (game-ui.md: "Say what it replaces.")
    let replaceNoteHtml = "";
    if (plan.equippedOnThis) {
      const slotMeta = getSlotMeta(plan.equippedOnThis);
      replaceNoteHtml =
        '<div class="item-inspector__replace-note">Currently equipped in <span class="item-inspector__replace-target">' +
        escapeHtml(slotMeta.label) +
        "</span> on " +
        escapeHtml(char.name) +
        ".</div>";
    } else if (plan.canEquip) {
      const targetSlot = getSlotMeta(plan.targetSlotId);
      const transferNote = plan.equippedOnOther
        ? " · Transfers from " + escapeHtml(plan.equippedOnOther.char.name)
        : "";

      if (plan.replacedItems.length > 0) {
        const names = plan.replacedItems.map((r) => escapeHtml(r.name)).join(" &amp; ");
        replaceNoteHtml =
          '<div class="item-inspector__replace-note">Replaces <span class="item-inspector__replace-target">' +
          names +
          "</span> in " +
          escapeHtml(targetSlot.label) +
          transferNote +
          ".</div>";
      } else {
        replaceNoteHtml =
          '<div class="item-inspector__replace-note">Fills empty <span class="item-inspector__replace-target">' +
          escapeHtml(targetSlot.label) +
          "</span> slot" +
          transferNote +
          ".</div>";
      }
    }

    // Stat Delta rows (number + arrow + color in inspector AND projected onto stat-ledger)
    let deltasHtml = "";
    if (preview) {
      const rows = [];
      for (const [k, d] of Object.entries(preview.statDeltas)) {
        const meta = STAT_LABELS[k];
        const isUp = d.diff > 0;
        const deltaCls = isUp
          ? "item-inspector__delta-change item-inspector__delta-change--up"
          : "item-inspector__delta-change item-inspector__delta-change--down";
        const arrowId = isUp ? "icon-arrow-up" : "icon-arrow-down";
        rows.push(
          '<div class="item-inspector__delta-row">' +
            '<span class="item-inspector__delta-name">' +
            escapeHtml(meta.label) +
            "</span>" +
            '<span class="item-inspector__delta-values">' +
            formatNumber(d.before) +
            meta.suffix +
            " &rarr; " +
            formatNumber(d.after) +
            meta.suffix +
            "</span>" +
            '<span class="' +
            deltaCls +
            '">' +
            svgIcon(arrowId, "ui-icon--xs", true) +
            "<span>" +
            formatSigned(d.diff, meta.suffix) +
            "</span></span>" +
            "</div>"
        );
      }
      for (const [elId, d] of Object.entries(preview.affinityDeltas)) {
        const elMeta = DATA.ELEMENTS.find((e) => e.id === elId);
        const isUp = d.diff > 0;
        const deltaCls = isUp
          ? "item-inspector__delta-change item-inspector__delta-change--up"
          : "item-inspector__delta-change item-inspector__delta-change--down";
        const arrowId = isUp ? "icon-arrow-up" : "icon-arrow-down";
        rows.push(
          '<div class="item-inspector__delta-row">' +
            '<span class="item-inspector__delta-name">' +
            escapeHtml(elMeta.label) +
            " Ward</span>" +
            '<span class="item-inspector__delta-values">' +
            getAffinityTier(d.before).display +
            " &rarr; " +
            getAffinityTier(d.after).display +
            "</span>" +
            '<span class="' +
            deltaCls +
            '">' +
            svgIcon(arrowId, "ui-icon--xs", true) +
            "<span>" +
            formatSigned(d.diff, "%") +
            "</span></span>" +
            "</div>"
        );
      }
      if (rows.length > 0) {
        deltasHtml = '<div class="item-inspector__deltas">' + rows.join("") + "</div>";
      }
    } else {
      // Static item parameter summary (for equipped or locked items)
      const statEntries = Object.entries(item.stats || {}).map(([k, v]) => {
        const meta = STAT_LABELS[k];
        const cls =
          v > 0
            ? "item-inspector__delta-change item-inspector__delta-change--up"
            : "item-inspector__delta-change item-inspector__delta-change--down";
        return (
          '<div class="item-inspector__delta-row">' +
          '<span class="item-inspector__delta-name">' +
          escapeHtml(meta.label) +
          "</span>" +
          '<span class="item-inspector__delta-values">Item Bonus</span>' +
          '<span class="' +
          cls +
          '">' +
          formatSigned(v, meta.suffix) +
          "</span>" +
          "</div>"
        );
      });
      deltasHtml = '<div class="item-inspector__deltas">' + statEntries.join("") + "</div>";
    }

    const lockAlertHtml = !plan.canEquip
      ? '<div class="item-inspector__lock-alert">' +
        svgIcon("icon-lock", "ui-icon--sm", false) +
        "<span>Cannot equip: " +
        escapeHtml(plan.reason) +
        ".</span></div>"
      : "";

    // Primary object-named button (never "Confirm" or "OK")
    let primaryBtnHtml = "";
    if (!plan.canEquip) {
      primaryBtnHtml =
        '<button type="button" class="ui-button ui-button--secondary is-disabled" disabled>' +
        svgIcon("icon-lock", "ui-icon--sm", false) +
        "<span>Cannot Equip — " +
        escapeHtml(item.reqLevel > char.level ? "Lv. " + item.reqLevel + " Required" : "Job Restricted") +
        "</span></button>";
    } else if (plan.equippedOnThis) {
      primaryBtnHtml =
        '<button type="button" id="equip-action-btn" data-action="equip" data-item-id="' +
        item.id +
        '" class="ui-button ui-button--secondary">' +
        "<span>Unequip " +
        escapeHtml(item.name) +
        "</span></button>";
    } else if (plan.equippedOnOther) {
      primaryBtnHtml =
        '<button type="button" id="equip-action-btn" data-action="equip" data-item-id="' +
        item.id +
        '" class="ui-button ui-button--primary">' +
        "<span>Transfer &amp; Equip " +
        escapeHtml(item.name) +
        "</span></button>";
    } else {
      primaryBtnHtml =
        '<button type="button" id="equip-action-btn" data-action="equip" data-item-id="' +
        item.id +
        '" class="ui-button ui-button--primary">' +
        "<span>Equip " +
        escapeHtml(item.name) +
        "</span></button>";
    }

    // Destructive discard button with explicit protection on equipped & key relics
    let discardBtnHtml = "";
    if (item.isKeyItem) {
      discardBtnHtml =
        '<button type="button" class="ui-button ui-button--compact is-disabled" disabled>' +
        svgIcon("icon-lock", "ui-icon--xs", false) +
        "<span>Key Relic — Cannot Discard</span></button>";
    } else if (owner) {
      discardBtnHtml =
        '<button type="button" class="ui-button ui-button--compact is-disabled" disabled>' +
        "<span>Unequip Before Discarding</span></button>";
    } else {
      discardBtnHtml =
        '<button type="button" id="discard-item-btn" data-action="discard" data-item-id="' +
        item.id +
        '" class="ui-button ui-button--danger ui-button--compact">' +
        svgIcon("icon-trash", "ui-icon--sm", false) +
        "<span>Discard " +
        escapeHtml(item.name) +
        "</span></button>";
    }

    els.itemInspector.innerHTML =
      '<div class="item-inspector__header">' +
      '<div class="layout-cluster layout-cluster--tight">' +
      '<span class="ui-badge ' +
      rarity.badgeClass +
      '">' +
      svgIcon(rarity.icon, "ui-icon--xs", false) +
      "<span>" +
      escapeHtml(rarity.label) +
      "</span></span>" +
      '<span class="ui-badge">' +
      escapeHtml(getCategoryLabel(item.category)) +
      (item.twoHanded ? " · Two-Handed" : "") +
      "</span>" +
      '<span class="ui-badge">Req. Lv. ' +
      item.reqLevel +
      "</span>" +
      "</div>" +
      '<h3 class="item-inspector__title">' +
      escapeHtml(item.name) +
      "</h3>" +
      '<span class="item-inspector__slot-line">Jobs: ' +
      escapeHtml(item.allowedJobs.join(", ")) +
      "</span>" +
      "</div>" +
      replaceNoteHtml +
      lockAlertHtml +
      deltasHtml +
      '<div class="item-inspector__trait">' +
      escapeHtml(item.trait) +
      "</div>" +
      '<p class="item-inspector__flavor">' +
      escapeHtml(item.flavor) +
      "</p>" +
      '<div class="item-inspector__actions">' +
      primaryBtnHtml +
      discardBtnHtml +
      "</div>";
  }

  function renderStatLedger() {
    const char = getSelectedChar();
    const metrics = computeCharacterMetrics(char);
    const activeItemId = state.activeStageTab === "equipment" ? state.hoveredItemId || state.selectedItemId : null;
    const preview = activeItemId ? computePreviewDeltas(char, getItemById(activeItemId)) : null;

    const bannerCls = preview ? "stat-ledger__banner" : "stat-ledger__banner is-hidden";
    const bannerText = preview ? "Previewing: " + preview.item.name : "";

    const renderStatRow = (key, showBar) => {
      const meta = STAT_LABELS[key];
      const baseVal = metrics.stats[key] || 0;
      const d = preview && preview.statDeltas[key];
      const shownVal = d ? d.after : baseVal;

      let deltaHtml = "";
      if (d) {
        const isUp = d.diff > 0;
        const cls = isUp ? "stat-ledger__delta stat-ledger__delta--up" : "stat-ledger__delta stat-ledger__delta--down";
        const arrowId = isUp ? "icon-arrow-up" : "icon-arrow-down";
        deltaHtml =
          '<span class="' +
          cls +
          '">' +
          svgIcon(arrowId, "ui-icon--xs", true) +
          "<span>" +
          formatSigned(d.diff, meta.suffix) +
          "</span></span>";
      }

      let barHtml = "";
      if (showBar) {
        const scale = Math.max(0.05, Math.min(1, shownVal / (meta.cap || 120)));
        const fillCls = d
          ? "stat-ledger__row-fill stat-ledger__row-fill--accent"
          : "stat-ledger__row-fill";
        barHtml =
          '<div class="stat-ledger__row-bar"><div class="' +
          fillCls +
          '" style="transform: scaleX(' +
          scale.toFixed(4) +
          ')"></div></div>';
      }

      return (
        '<div class="stat-ledger__row">' +
        '<div class="stat-ledger__row-line">' +
        '<span class="stat-ledger__label">' +
        escapeHtml(meta.label) +
        "</span>" +
        '<div class="stat-ledger__value-group">' +
        deltaHtml +
        '<span class="stat-ledger__value">' +
        formatNumber(shownVal) +
        meta.suffix +
        "</span>" +
        "</div>" +
        "</div>" +
        barHtml +
        "</div>"
      );
    };

    const formationNote =
      char.formation === "front"
        ? "Front Row: 100% melee Attack · standard physical intake"
        : metrics.isRanged
        ? "Back Row: " + MINUS + "25% incoming physical · 100% ranged Attack"
        : "Back Row: " + MINUS + "25% incoming physical · " + MINUS + "15% melee Attack";

    const affinityCells = DATA.ELEMENTS.map((el) => {
      const val = metrics.affinities[el.id] || 0;
      const d = preview && preview.affinityDeltas[el.id];
      const shownVal = d ? d.after : val;
      const tier = getAffinityTier(shownVal);

      const cellCls =
        tier.key === "neutral"
          ? "affinity-matrix__cell"
          : "affinity-matrix__cell affinity-matrix__cell--" + tier.key;
      const iconCls =
        tier.key === "neutral"
          ? "affinity-matrix__icon"
          : "affinity-matrix__icon affinity-matrix__icon--" + tier.key;
      const tierCls =
        tier.key === "neutral"
          ? "affinity-matrix__tier"
          : "affinity-matrix__tier affinity-matrix__tier--" + tier.key;

      let deltaHtml = "";
      if (d) {
        const isUp = d.diff > 0;
        const dCls = isUp
          ? "affinity-matrix__delta affinity-matrix__delta--up"
          : "affinity-matrix__delta affinity-matrix__delta--down";
        deltaHtml = '<span class="' + dCls + '">' + formatSigned(d.diff, "%") + "</span>";
      }

      return (
        '<div class="' +
        cellCls +
        '">' +
        '<span class="' +
        iconCls +
        '" aria-hidden="true">' +
        svgIcon(el.icon, "ui-icon--sm", false) +
        "</span>" +
        '<span class="affinity-matrix__name">' +
        escapeHtml(el.label) +
        "</span>" +
        '<span class="affinity-matrix__value">' +
        escapeHtml(tier.display) +
        "</span>" +
        '<span class="' +
        tierCls +
        '">' +
        escapeHtml(tier.label) +
        "</span>" +
        deltaHtml +
        "</div>"
      );
    }).join("");

    els.statLedger.innerHTML =
      '<div class="' +
      bannerCls +
      '">' +
      "<span>" +
      escapeHtml(bannerText) +
      "</span>" +
      "</div>" +
      '<div class="stat-ledger__section">' +
      '<div class="stat-ledger__heading-row">' +
      '<h2 class="stat-ledger__heading">Attributes</h2>' +
      '<span class="stat-ledger__subnote">Base + Gear + Aetherite</span>' +
      "</div>" +
      '<div class="stat-ledger__rows">' +
      ATTR_KEYS.map((k) => renderStatRow(k, true)).join("") +
      "</div>" +
      "</div>" +
      '<div class="stat-ledger__section">' +
      '<div class="stat-ledger__heading-row">' +
      '<h2 class="stat-ledger__heading">Combat Parameters</h2>' +
      '<span class="stat-ledger__subnote">' +
      (char.formation === "front" ? "Front Row" : "Back Row") +
      "</span>" +
      "</div>" +
      '<div class="stat-ledger__rows">' +
      COMBAT_KEYS.map((k) => renderStatRow(k, false)).join("") +
      "</div>" +
      '<p class="stat-ledger__formation-note">' +
      escapeHtml(formationNote) +
      "</p>" +
      "</div>" +
      '<div class="stat-ledger__section">' +
      '<div class="stat-ledger__heading-row">' +
      '<h2 class="stat-ledger__heading">Elemental Affinities</h2>' +
      '<span class="stat-ledger__subnote">8 Elements</span>' +
      "</div>" +
      '<div class="layout-grid layout-grid--affinities">' +
      affinityCells +
      "</div>" +
      "</div>";
  }

  function renderAbilityDeck() {
    const char = getSelectedChar();

    const abilityCards = char.abilities
      .map((ab) => {
        const costCls = ab.isLimit ? "ability-deck__cost ability-deck__cost--limit" : "ability-deck__cost";
        const badgeCls = ab.isLimit ? "ui-badge ui-badge--accent" : "ui-badge";
        return (
          '<article class="ability-deck__card">' +
          '<div class="ability-deck__card-head">' +
          '<h3 class="ability-deck__name">' +
          escapeHtml(ab.name) +
          "</h3>" +
          '<span class="' +
          costCls +
          '">' +
          escapeHtml(ab.cost) +
          "</span>" +
          "</div>" +
          '<div class="layout-cluster layout-cluster--tight">' +
          '<span class="' +
          badgeCls +
          '">' +
          escapeHtml(ab.kind) +
          "</span>" +
          "</div>" +
          '<p class="ability-deck__desc">' +
          escapeHtml(ab.desc) +
          "</p>" +
          "</article>"
        );
      })
      .join("");

    const crystalBtns = DATA.AETHERITE_CRYSTALS.map((crys) => {
      const isSlotted = char.crystals.includes(crys.id);
      const isFull = !isSlotted && char.crystals.length >= MAX_CRYSTALS;

      const cls = ["ability-deck__crystal"];
      if (isSlotted) cls.push("is-slotted");
      if (isFull) cls.push("is-disabled");

      const statusBadge = isSlotted
        ? '<span class="ui-badge ui-badge--accent">' +
          svgIcon("icon-check", "ui-icon--xs", false) +
          "<span>Slotted</span></span>"
        : isFull
        ? '<span class="ui-badge"><span>Slots Full</span></span>'
        : '<span class="ui-badge"><span>Assign Crystal</span></span>';

      return (
        '<button type="button" class="' +
        cls.join(" ") +
        '" data-crystal-id="' +
        crys.id +
        '" aria-pressed="' +
        String(isSlotted) +
        '"' +
        (isFull ? ' disabled aria-disabled="true"' : "") +
        ">" +
        '<div class="ability-deck__crystal-info">' +
        '<span class="ability-deck__crystal-icon" aria-hidden="true">' +
        svgIcon("icon-crystal-mark", "ui-icon--sm", false) +
        "</span>" +
        '<div class="ability-deck__crystal-text">' +
        '<span class="ability-deck__crystal-name">' +
        escapeHtml(crys.name) +
        "</span>" +
        '<span class="ability-deck__crystal-effect">' +
        escapeHtml(crys.effect) +
        "</span>" +
        "</div>" +
        "</div>" +
        statusBadge +
        "</button>"
      );
    }).join("");

    els.abilityDeck.innerHTML =
      '<section class="ability-deck__section">' +
      '<div class="ability-deck__heading-row">' +
      '<h2 class="ability-deck__heading">Battle Commands &amp; Techniques</h2>' +
      '<span class="ability-deck__hint">' +
      escapeHtml(char.job) +
      " Arts</span>" +
      "</div>" +
      '<div class="layout-grid layout-grid--abilities">' +
      abilityCards +
      "</div>" +
      "</section>" +
      '<section class="ability-deck__section">' +
      '<div class="ability-deck__heading-row">' +
      '<h2 class="ability-deck__heading">Aetherite Crystal Slots</h2>' +
      '<span class="ability-deck__hint">' +
      char.crystals.length +
      " / " +
      MAX_CRYSTALS +
      " slotted — toggle crystals to adjust live stats</span>" +
      "</div>" +
      '<div class="layout-grid layout-grid--abilities">' +
      crystalBtns +
      "</div>" +
      "</section>";
  }

  function renderChroniclePanel() {
    const char = getSelectedChar();
    const scale = Math.max(0.02, Math.min(1, char.mastery.pct / 100));

    const milestonesHtml = char.mastery.milestones
      .map((m) => {
        const cls = m.unlocked ? "chronicle-panel__milestone is-unlocked" : "chronicle-panel__milestone";
        const badge = m.unlocked
          ? '<span class="ui-badge ui-badge--success">' +
            svgIcon("icon-check", "ui-icon--xs", false) +
            "<span>Mastered</span></span>"
          : '<span class="ui-badge">' +
            svgIcon("icon-lock", "ui-icon--xs", false) +
            "<span>Locked</span></span>";

        return (
          '<div class="' +
          cls +
          '">' +
          "<span>" +
          escapeHtml(m.rank + " · " + m.label) +
          "</span>" +
          badge +
          "</div>"
        );
      })
      .join("");

    const resistsHtml = char.statusResists
      .map(
        (r) =>
          '<div class="chronicle-panel__resist-item">' +
          '<span class="chronicle-panel__resist-label">' +
          escapeHtml(r.label) +
          "</span>" +
          '<span class="chronicle-panel__resist-state--' +
          r.tone +
          '">' +
          escapeHtml(r.state) +
          "</span>" +
          "</div>"
      )
      .join("");

    els.chroniclePanel.innerHTML =
      '<section class="chronicle-panel__section">' +
      '<h2 class="chronicle-panel__heading">Job Mastery</h2>' +
      '<div class="chronicle-panel__mastery">' +
      '<div class="chronicle-panel__mastery-head">' +
      '<span class="chronicle-panel__mastery-rank">' +
      escapeHtml(char.mastery.rank) +
      "</span>" +
      '<span class="chronicle-panel__mastery-pct">' +
      char.mastery.pct +
      "% Mastery</span>" +
      "</div>" +
      '<div class="chronicle-panel__mastery-track">' +
      '<div class="chronicle-panel__mastery-fill" style="transform: scaleX(' +
      scale.toFixed(4) +
      ')"></div>' +
      "</div>" +
      '<div class="chronicle-panel__milestones">' +
      milestonesHtml +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="chronicle-panel__section">' +
      '<h2 class="chronicle-panel__heading">Status Ailment Wards</h2>' +
      '<div class="chronicle-panel__resist-grid">' +
      resistsHtml +
      "</div>" +
      "</section>" +
      '<section class="chronicle-panel__section">' +
      '<h2 class="chronicle-panel__heading">Field Dossier</h2>' +
      '<p class="chronicle-panel__bio">' +
      escapeHtml(char.bio) +
      "</p>" +
      "</section>";
  }

  function switchStageTab(tabName) {
    state.activeStageTab = tabName;
    const tabs = els.stageTablist.querySelectorAll("[data-stage-tab]");
    tabs.forEach((btn) => {
      const active = btn.getAttribute("data-stage-tab") === tabName;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-selected", String(active));
      btn.tabIndex = active ? 0 : -1;
    });

    els.panelEquipment.classList.toggle("is-hidden", tabName !== "equipment");
    els.panelAbilities.classList.toggle("is-hidden", tabName !== "abilities");
    els.panelChronicle.classList.toggle("is-hidden", tabName !== "chronicle");

    renderStatLedger();
  }

  function renderAll() {
    renderPartyRail();
    renderHeroBanner();
    renderEquipSlots();
    renderArmoryFilterTabs();
    renderArmoryList();
    renderItemInspector();
    renderAbilityDeck();
    renderChroniclePanel();
    renderStatLedger();
  }

  /* ------------------------------------------------------------------------
     Event Delegation & Keyboard Accessibility
     ------------------------------------------------------------------------ */
  // Instant transitions for keyboard navigation (Motion rule #7)
  document.addEventListener("keydown", (ev) => {
    if (
      ev.key === "Tab" ||
      ev.key === "ArrowUp" ||
      ev.key === "ArrowDown" ||
      ev.key === "ArrowLeft" ||
      ev.key === "ArrowRight" ||
      ev.key === "Enter" ||
      ev.key === " "
    ) {
      document.body.classList.add("is-keyboard-nav");
    }

    // Modal Escape & focus trap
    if (els.discardModal.classList.contains("is-open")) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeDiscardModal();
        return;
      }
      if (ev.key === "Tab") {
        const focusables = [els.discardClose, els.discardCancel, els.discardConfirm];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      }
      return;
    }

    // Undo shortcut (Cmd+Z / Ctrl+Z outside text inputs)
    if (
      (ev.metaKey || ev.ctrlKey) &&
      ev.key.toLowerCase() === "z" &&
      document.activeElement !== els.armorySearch
    ) {
      if (state.undoStack.length > 0) {
        ev.preventDefault();
        performUndo();
      }
    }
  });

  document.addEventListener("pointerdown", () => {
    document.body.classList.remove("is-keyboard-nav");
  });

  // Party selection + arrow navigation
  els.partyList.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-char-id]");
    if (!btn) return;
    selectCharacter(btn.getAttribute("data-char-id"));
  });

  els.partyList.addEventListener("keydown", (ev) => {
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    const btns = Array.from(els.partyList.querySelectorAll("[data-char-id]"));
    const idx = btns.indexOf(document.activeElement);
    if (idx < 0) return;
    ev.preventDefault();
    const nextIdx = (idx + (ev.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length;
    selectCharacter(btns[nextIdx].getAttribute("data-char-id"));
    const updatedBtns = Array.from(els.partyList.querySelectorAll("[data-char-id]"));
    if (updatedBtns[nextIdx]) updatedBtns[nextIdx].focus();
  });

  // Stage Tabs + Left/Right keyboard arrows
  els.stageTablist.addEventListener("click", (ev) => {
    const tab = ev.target.closest("[data-stage-tab]");
    if (!tab) return;
    switchStageTab(tab.getAttribute("data-stage-tab"));
  });

  els.stageTablist.addEventListener("keydown", (ev) => {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
    const tabs = Array.from(els.stageTablist.querySelectorAll("[data-stage-tab]"));
    const idx = tabs.indexOf(document.activeElement);
    if (idx < 0) return;
    ev.preventDefault();
    const nextIdx = (idx + (ev.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    switchStageTab(tabs[nextIdx].getAttribute("data-stage-tab"));
    tabs[nextIdx].focus();
  });

  // Hero Banner formation toggle (delegated)
  els.heroBanner.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-action='toggle-formation']");
    if (!btn) return;
    toggleFormation();
  });

  // Equipment slot click filters armory to that slot (clicking active slot toggles back to All Gear)
  els.equipSlots.addEventListener("click", (ev) => {
    const slotBtn = ev.target.closest("[data-slot-id]");
    if (!slotBtn) return;
    const slotId = slotBtn.getAttribute("data-slot-id");
    const slotMeta = getSlotMeta(slotId);

    if (state.selectedSlotId === slotId) {
      state.selectedSlotId = null;
      state.armoryCategory = "all";
    } else {
      state.selectedSlotId = slotId;
      state.armoryCategory = slotMeta.category;
    }

    state.hoveredItemId = null;
    renderEquipSlots();
    renderArmoryFilterTabs();
    renderArmoryList();
    renderItemInspector();
    renderStatLedger();
  });

  // Equipment slots 2-column grid arrow navigation (no grid wrap per Game UI convention)
  els.equipSlots.addEventListener("keydown", (ev) => {
    if (
      ev.key !== "ArrowRight" &&
      ev.key !== "ArrowLeft" &&
      ev.key !== "ArrowDown" &&
      ev.key !== "ArrowUp"
    ) {
      return;
    }
    const btns = Array.from(els.equipSlots.querySelectorAll("[data-slot-id]"));
    const idx = btns.indexOf(document.activeElement);
    if (idx < 0) return;

    let nextIdx = idx;
    if (ev.key === "ArrowRight" && idx % 2 === 0 && idx + 1 < btns.length) nextIdx = idx + 1;
    if (ev.key === "ArrowLeft" && idx % 2 === 1) nextIdx = idx - 1;
    if (ev.key === "ArrowDown" && idx + 2 < btns.length) nextIdx = idx + 2;
    if (ev.key === "ArrowUp" && idx - 2 >= 0) nextIdx = idx - 2;

    if (nextIdx !== idx) {
      ev.preventDefault();
      btns[nextIdx].focus();
    }
  });

  // Armory category tabs + Left/Right keyboard arrows
  els.armoryFilterTabs.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-armory-cat]");
    if (!btn) return;
    const cat = btn.getAttribute("data-armory-cat");
    state.armoryCategory = cat;
    if (cat === "all") state.selectedSlotId = null;
    state.hoveredItemId = null;
    renderEquipSlots();
    renderArmoryFilterTabs();
    renderArmoryList();
    renderItemInspector();
    renderStatLedger();
  });

  els.armoryFilterTabs.addEventListener("keydown", (ev) => {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
    const tabs = Array.from(els.armoryFilterTabs.querySelectorAll("[data-armory-cat]"));
    const idx = tabs.indexOf(document.activeElement);
    if (idx < 0) return;
    ev.preventDefault();
    const nextIdx = (idx + (ev.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    const nextCat = tabs[nextIdx].getAttribute("data-armory-cat");
    state.armoryCategory = nextCat;
    if (nextCat === "all") state.selectedSlotId = null;
    renderEquipSlots();
    renderArmoryFilterTabs();
    renderArmoryList();
    renderItemInspector();
    renderStatLedger();
    const updated = Array.from(els.armoryFilterTabs.querySelectorAll("[data-armory-cat]"));
    if (updated[nextIdx]) updated[nextIdx].focus();
  });

  // Armory Search & Sort
  els.armorySearch.addEventListener("input", (ev) => {
    state.searchQuery = ev.target.value;
    state.hoveredItemId = null;
    renderArmoryList();
    renderItemInspector();
    renderStatLedger();
  });

  els.armorySearchClear.addEventListener("click", () => {
    state.searchQuery = "";
    els.armorySearch.value = "";
    els.armorySearch.focus();
    renderArmoryList();
    renderItemInspector();
    renderStatLedger();
  });

  els.armorySort.addEventListener("change", (ev) => {
    state.sortBy = ev.target.value;
    renderArmoryList();
    renderItemInspector();
    renderStatLedger();
  });

  // Armory item selection, empty-state filter reset, live hover comparison, and arrow keys
  els.armoryList.addEventListener("click", (ev) => {
    const resetBtn = ev.target.closest("[data-action='reset-filters']");
    if (resetBtn) {
      state.searchQuery = "";
      state.armoryCategory = "all";
      state.selectedSlotId = null;
      els.armorySearch.value = "";
      renderArmoryFilterTabs();
      renderEquipSlots();
      renderArmoryList();
      renderItemInspector();
      renderStatLedger();
      return;
    }
    const row = ev.target.closest("[data-item-id]");
    if (!row) return;
    state.selectedItemId = row.getAttribute("data-item-id");
    state.hoveredItemId = null;
    renderArmoryList();
    renderItemInspector();
    renderStatLedger();
  });

  // Item Inspector Equip / Unequip / Discard actions (delegated)
  els.itemInspector.addEventListener("click", (ev) => {
    const equipBtn = ev.target.closest("[data-action='equip']");
    if (equipBtn) {
      equipOrUnequipItem(equipBtn.getAttribute("data-item-id"));
      return;
    }
    const discardBtn = ev.target.closest("[data-action='discard']");
    if (discardBtn) {
      openDiscardModal(discardBtn.getAttribute("data-item-id"), discardBtn);
    }
  });

  els.armoryList.addEventListener("pointerover", (ev) => {
    if (ev.pointerType !== "mouse") return;
    const row = ev.target.closest("[data-item-id]");
    if (!row) return;
    const id = row.getAttribute("data-item-id");
    if (state.hoveredItemId !== id) {
      state.hoveredItemId = id;
      renderItemInspector();
      renderStatLedger();
    }
  });

  els.armoryList.addEventListener("pointerleave", (ev) => {
    if (ev.pointerType !== "mouse") return;
    if (state.hoveredItemId !== null) {
      state.hoveredItemId = null;
      renderItemInspector();
      renderStatLedger();
    }
  });

  els.armoryList.addEventListener("keydown", (ev) => {
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
    const rows = Array.from(els.armoryList.querySelectorAll("[data-item-id]"));
    const idx = rows.indexOf(document.activeElement);
    if (idx < 0) return;
    ev.preventDefault();
    const nextIdx = (idx + (ev.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length;
    state.selectedItemId = rows[nextIdx].getAttribute("data-item-id");
    state.hoveredItemId = null;
    renderArmoryList();
    renderItemInspector();
    renderStatLedger();
    const updated = Array.from(els.armoryList.querySelectorAll("[data-item-id]"));
    if (updated[nextIdx]) updated[nextIdx].focus();
  });

  // Aetherite Crystal slotting
  els.abilityDeck.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-crystal-id]");
    if (!btn || btn.disabled) return;
    toggleCrystal(btn.getAttribute("data-crystal-id"));
  });

  // Header Controls
  els.optimizeBtn.addEventListener("click", optimizeLoadout);
  els.undoBtn.addEventListener("click", performUndo);

  els.paletteBtn.addEventListener("click", () => {
    state.colorblindMode = !state.colorblindMode;
    document.documentElement.classList.toggle("theme-colorblind", state.colorblindMode);
    els.paletteBtn.classList.toggle("is-active", state.colorblindMode);
    els.paletteBtn.setAttribute("aria-pressed", String(state.colorblindMode));
    els.paletteLabel.textContent = state.colorblindMode
      ? "Palette: Colorblind-Safe"
      : "Palette: Standard";
    showToast(
      state.colorblindMode
        ? "Enabled Okabe-Ito high-contrast rarity & vital palette"
        : "Restored standard sapphire & emerald palette",
      "info",
      false
    );
  });

  // Modal Controls
  els.discardBackdrop.addEventListener("click", closeDiscardModal);
  els.discardClose.addEventListener("click", closeDiscardModal);
  els.discardCancel.addEventListener("click", closeDiscardModal);
  els.discardConfirm.addEventListener("click", confirmDiscardModal);

  // Initial Paint
  updateUndoControl();
  renderAll();
})();

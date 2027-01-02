// Astral Chronicles — Interactive Final Fantasy Inspired Character Menu Engine
(function () {
  const {
    ELEMENTS,
    EQUIP_SLOTS,
    EQUIPMENT_DB,
    MATERIA_DB,
    PARTY,
    ARMORY_STOCK,
    INITIAL_MATERIA_POOL,
    ITEMS_INVENTORY,
    BUFF_DESCRIPTIONS
  } = window.FFData;

  const {
    getHandCursorSVG,
    getCharacterPortraitSVG,
    getItemIconSVG,
    getElementIconSVG
  } = window.FFArt;

  const Sound = window.FFSound;

  // Deep-clone mutable RPG state so resets & edits stay clean
  const state = {
    theme: 'crystal',
    activeTab: 'equip', // 'equip' | 'status' | 'abilities' | 'crystarium' | 'items'
    selectedCharId: 'caelum',
    party: JSON.parse(JSON.stringify(PARTY)),
    armory: JSON.parse(JSON.stringify(ARMORY_STOCK)), // [{ id, qty }]
    materiaPool: [...INITIAL_MATERIA_POOL],
    items: JSON.parse(JSON.stringify(ITEMS_INVENTORY)),
    gil: 148650,
    playSeconds: 42 * 3600 + 18 * 60 + 9,

    // Sub-view selections
    equipContext: {
      mode: 'gear', // 'gear' | 'materia'
      slotId: 'rhand',
      socketIndex: 0
    },
    abilityFilter: 'all', // 'all' | 'art' | 'magic' | 'eidolon' | 'passive'
    itemFilter: 'all',    // 'all' | 'consumable' | 'key'
    selectedNodeId: 'n3',

    // Interactive Targeting (Field Magic / Potions)
    targetAction: null, // { kind: 'spell' | 'item', sourceCharId, ability, item }

    // Live Hover Stat Preview
    previewOverride: null
  };

  // =========================================================================
  // HELPERS & STAT COMPUTATION ENGINE
  // =========================================================================
  function getChar(charId = state.selectedCharId) {
    return state.party.find((c) => c.id === charId) || state.party[0];
  }

  function formatNum(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  function addArmoryItem(itemId) {
    if (!itemId) return;
    const row = state.armory.find((r) => r.id === itemId);
    if (row) row.qty += 1;
    else state.armory.push({ id: itemId, qty: 1 });
  }

  function takeArmoryItem(itemId) {
    const idx = state.armory.findIndex((r) => r.id === itemId && r.qty > 0);
    if (idx === -1) return false;
    state.armory[idx].qty -= 1;
    if (state.armory[idx].qty <= 0) state.armory.splice(idx, 1);
    return true;
  }

  function upgradeResistance(current, addition) {
    const rank = { weak: 0, neutral: 1, halve: 2, absorb: 3 };
    const curR = rank[current || 'neutral'];
    const addR = rank[addition || 'neutral'];
    const best = Math.max(curR, addR);
    return ['weak', 'neutral', 'halve', 'absorb'][best];
  }

  /**
   * Computes complete character attributes, derived combat stats, materia links,
   * elemental affinities, and row modifiers. Supports hypothetical overrides for hover diffs!
   */
  function computeStats(char, override = null) {
    const equipped = { ...char.equipped, ...(override && override.equipped ? override.equipped : {}) };
    const equippedMateria = {
      rhand: [...(char.equippedMateria.rhand || [])],
      body: [...(char.equippedMateria.body || [])]
    };
    if (override && override.equippedMateria) {
      if (override.equippedMateria.rhand) equippedMateria.rhand = [...override.equippedMateria.rhand];
      if (override.equippedMateria.body) equippedMateria.body = [...override.equippedMateria.body];
    }
    const unlockedNodes = override && override.unlockedNodes ? override.unlockedNodes : char.unlockedNodes;

    const primKeys = ['str', 'vit', 'mag', 'spr', 'spd', 'dex', 'lck'];
    const bonus = {
      hp: 0, mp: 0,
      str: 0, vit: 0, mag: 0, spr: 0, spd: 0, dex: 0, lck: 0,
      atk: 0, def: 0, matk: 0, mdef: 0, crit: 0, eva: 0
    };

    const elemMap = {};
    ELEMENTS.forEach((el) => {
      elemMap[el.id] = char.innateElem[el.id] || 'neutral';
    });

    const activeBuffs = new Set(char.buffs || []);
    let weaponElement = null;

    // 1. Sum Equipment Stats & Resistances
    EQUIP_SLOTS.forEach((s) => {
      const itemId = equipped[s.id];
      const item = itemId ? EQUIPMENT_DB[itemId] : null;
      if (!item) return;

      if (s.id === 'rhand' && item.element) {
        weaponElement = item.element;
      }
      if (item.stats) {
        Object.entries(item.stats).forEach(([k, v]) => {
          if (bonus[k] !== undefined) bonus[k] += v;
        });
      }
      if (item.resistElem) {
        Object.entries(item.resistElem).forEach(([el, val]) => {
          elemMap[el] = upgradeResistance(elemMap[el], val);
        });
      }
      if (item.grantsBuff) {
        activeBuffs.add(item.grantsBuff);
      }
    });

    // 2. Sum Socketed Materia & Evaluate Linked Support Conduits!
    const socketSynergies = { rhand: [], body: [] };

    ['rhand', 'body'].forEach((slotKey) => {
      const gearId = equipped[slotKey];
      const gear = gearId ? EQUIPMENT_DB[gearId] : null;
      if (!gear || !gear.sockets) return;

      const matArr = equippedMateria[slotKey] || [];
      gear.sockets.forEach((sockDef, idx) => {
        const matId = matArr[idx];
        const mat = matId ? MATERIA_DB[matId] : null;
        if (mat && mat.stats) {
          Object.entries(mat.stats).forEach(([k, v]) => {
            if (bonus[k] !== undefined) bonus[k] += v;
          });
        }
      });

      // Evaluate linked pairs (idx < linkedWith)
      gear.sockets.forEach((sockDef, idx) => {
        const partnerIdx = sockDef.linkedWith;
        if (partnerIdx === null || partnerIdx === undefined || idx > partnerIdx) return;

        const mA = matArr[idx] ? MATERIA_DB[matArr[idx]] : null;
        const mB = matArr[partnerIdx] ? MATERIA_DB[matArr[partnerIdx]] : null;
        if (!mA || !mB) return;

        const support = mA.type === 'support' ? mA : (mB.type === 'support' ? mB : null);
        const magic = mA.type === 'magic' ? mA : (mB.type === 'magic' ? mB : null);

        if (support && magic) {
          let label = `${support.name} ══ ${magic.name}`;
          if (support.id.startsWith('mat_elemental') && magic.element) {
            if (slotKey === 'rhand') {
              weaponElement = magic.element;
              bonus.atk += 10;
              bonus.matk += 10;
              label = `Imbued: ${magic.element.toUpperCase()} Strike`;
            } else {
              const cur = elemMap[magic.element];
              elemMap[magic.element] = cur === 'halve' || support.rank >= 3 ? 'absorb' : 'halve';
              label = `Ward: ${magic.element.toUpperCase()} ${elemMap[magic.element] === 'absorb' ? 'Absorb' : 'Halve'}`;
            }
          } else if (support.id === 'mat_magnify') {
            bonus.matk += 8;
            label = `All-Target: ${magic.name}`;
          } else if (support.id === 'mat_mp_absorb') {
            bonus.mp += 20;
            label = `MP Syphon: ${magic.name}`;
          }

          socketSynergies[slotKey].push({
            pair: [idx, partnerIdx],
            label
          });
        }
      });
    });

    // 3. Sum Crystarium Constellation Unlocked Nodes
    (char.constellation || []).forEach((node) => {
      if (unlockedNodes.includes(node.id) && node.bonus) {
        Object.entries(node.bonus).forEach(([k, v]) => {
          if (bonus[k] !== undefined) bonus[k] += v;
        });
      }
    });

    // 4. Assemble Primary & Secondary Totals
    const primary = {};
    primKeys.forEach((k) => {
      const base = char.baseStats[k] || 0;
      const b = bonus[k] || 0;
      primary[k] = { base, bonus: b, total: Math.max(1, base + b) };
    });

    const maxHp = Math.max(100, char.baseMaxHp + bonus.hp + primary.vit.bonus * 12);
    const maxMp = Math.max(20, char.baseMaxMp + bonus.mp + primary.spr.bonus * 4);

    // Row Modifiers (Classic FF Front/Back Row Mechanics!)
    const isBackRow = char.row === 'back';
    const rowAtkMult = isBackRow ? 0.88 : 1.0;
    const rowDefMult = isBackRow ? 1.18 : 1.0;

    const rawAtk = primary.str.total * 1.65 + bonus.atk;
    const rawDef = primary.vit.total * 1.3 + bonus.def;

    const combat = {
      atk: Math.round(rawAtk * rowAtkMult),
      def: Math.round(rawDef * rowDefMult),
      matk: Math.round(primary.mag.total * 1.7 + bonus.matk),
      mdef: Math.round(primary.spr.total * 1.35 + bonus.mdef),
      spd: primary.spd.total + (activeBuffs.has('Haste') ? 8 : 0),
      crit: Math.min(99, Math.round(5 + primary.dex.total * 0.14 + primary.lck.total * 0.11 + bonus.crit)),
      eva: Math.min(95, Math.round(4 + primary.spd.total * 0.14 + bonus.eva))
    };

    return {
      maxHp,
      maxMp,
      primary,
      combat,
      elemMap,
      weaponElement,
      socketSynergies,
      activeBuffs: Array.from(activeBuffs)
    };
  }

  function summarizeItemStats(statsObj) {
    if (!statsObj) return '';
    const labels = {
      atk: 'ATK', def: 'DEF', matk: 'MATK', mdef: 'MDEF',
      str: 'STR', vit: 'VIT', mag: 'MAG', spr: 'SPR',
      spd: 'SPD', dex: 'DEX', lck: 'LCK', crit: 'CRIT%', eva: 'EVA%',
      hp: 'HP', mp: 'MP'
    };
    return Object.entries(statsObj)
      .slice(0, 3)
      .map(([k, v]) => `${labels[k] || k.toUpperCase()} ${v >= 0 ? '+' : ''}${v}`)
      .join(' · ');
  }

  function setHelpText(text) {
    const el = document.getElementById('help-text');
    if (el && text) el.textContent = text;
  }

  // =========================================================================
  // RENDERERS: COMMAND RAIL & PARTY ROSTER
  // =========================================================================
  function renderCommandRail() {
    const char = getChar();
    const buttons = document.querySelectorAll('#command-list .cmd-btn');
    buttons.forEach((btn) => {
      const tab = btn.getAttribute('data-tab');
      const isActive = tab === state.activeTab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      const cursorSlot = btn.querySelector('.cmd-cursor-slot');
      if (cursorSlot) {
        cursorSlot.innerHTML = isActive ? getHandCursorSVG() : '';
      }
    });

    const cpBadge = document.getElementById('nav-cp-badge');
    if (cpBadge) {
      cpBadge.textContent = `${char.cp} CP`;
      cpBadge.classList.toggle('empty', char.cp <= 0);
    }

    const titles = {
      equip: 'EQUIP & MATERIA',
      status: 'STATUS & LORE',
      abilities: 'ABILITIES & MAGIC',
      crystarium: 'CRYSTARIUM',
      items: 'ITEMS & RELICS'
    };
    const crumb = document.getElementById('active-mode-crumb');
    if (crumb) crumb.textContent = titles[state.activeTab] || 'CHARACTER';
  }

  function renderPartyRoster() {
    const container = document.getElementById('party-list');
    const promptPill = document.getElementById('target-prompt-pill');
    const isTargeting = Boolean(state.targetAction);

    if (promptPill) {
      promptPill.classList.toggle('hidden', !isTargeting);
    }

    container.innerHTML = state.party.map((member, idx) => {
      const stats = computeStats(member);
      const curHp = Math.min(member.hp, stats.maxHp);
      const curMp = Math.min(member.mp, stats.maxMp);
      const hpPct = Math.max(0, Math.min(100, (curHp / stats.maxHp) * 100));
      const mpPct = Math.max(0, Math.min(100, (curMp / stats.maxMp) * 100));
      const isSelected = member.id === state.selectedCharId;

      return `
        <button type="button"
          class="party-card ${isSelected ? 'selected' : ''} ${member.row === 'back' ? 'back-row' : ''} ${isTargeting ? 'targetable' : ''}"
          data-party-id="${member.id}"
          data-help="${isTargeting
            ? `Apply ${state.targetAction.label} to ${member.name} (${formatNum(curHp)}/${formatNum(stats.maxHp)} HP).`
            : `[${idx + 1}] Select ${member.name} — Lv.${member.level} ${member.title} (${member.row.toUpperCase()} ROW).`}">
          <div class="party-avatar-wrap">
            ${getCharacterPortraitSVG(member.id, 'mini')}
            <span class="row-pip" title="${member.row === 'front' ? 'Front Row' : 'Back Row'}">${member.row === 'front' ? 'FR' : 'BK'}</span>
          </div>
          <div class="party-info">
            <div class="party-top-row">
              <span class="party-name">${member.name}</span>
              <span class="party-lv">LV ${member.level}</span>
            </div>
            <div class="party-job-line">
              <span>${member.title}</span>
              ${member.limitGauge >= 100 ? '<span class="limit-ready-dot">★ LIMIT</span>' : `<span>LMT ${member.limitGauge}%</span>`}
            </div>
            <div class="micro-bars">
              <div class="micro-gauge">
                <div class="micro-nums"><b>HP</b><span>${formatNum(curHp)}</span></div>
                <div class="gauge-track"><div class="gauge-fill hp" style="width:${hpPct.toFixed(1)}%"></div></div>
              </div>
              <div class="micro-gauge">
                <div class="micro-nums"><b>MP</b><span>${formatNum(curMp)}</span></div>
                <div class="gauge-track"><div class="gauge-fill mp" style="width:${mpPct.toFixed(1)}%"></div></div>
              </div>
            </div>
          </div>
        </button>
      `;
    }).join('');
  }

  // =========================================================================
  // RENDERER: HERO PORTRAIT & LIVE VITALS / STAT DIFF STRIP
  // =========================================================================
  function renderHeroStage() {
    const char = getChar();
    const baseComputed = computeStats(char);
    char.hp = Math.min(char.hp, baseComputed.maxHp);
    char.mp = Math.min(char.mp, baseComputed.maxMp);

    const hpPct = Math.min(100, (char.hp / baseComputed.maxHp) * 100);
    const mpPct = Math.min(100, (char.mp / baseComputed.maxMp) * 100);
    const expPct = Math.min(100, ((char.exp - 340000) / (char.nextExp - 340000)) * 100);

    const mount = document.getElementById('hero-stage-mount');
    mount.innerHTML = `
      <div id="hero-portrait-frame" class="portrait-frame ${char.row === 'back' ? 'is-back-row' : ''}">
        <div class="portrait-top-overlay">
          <span class="job-crest-pill">
            ${baseComputed.weaponElement ? getElementIconSVG(baseComputed.weaponElement) : '✦'}
            <span>${char.jobCode} · ${char.title}</span>
          </span>
          <button type="button" id="toggle-row-btn" class="row-toggle-btn"
            data-help="Toggle Battle Formation Row [R]: Front Row maximizes physical ATK; Back Row boosts physical DEF by +18%.">
            ${char.row === 'front' ? '◄ FRONT ROW' : 'BACK ROW ►'}
          </button>
        </div>

        ${getCharacterPortraitSVG(char.id, 'full')}

        <div class="portrait-bottom-overlay">
          <div class="buff-strip">
            ${baseComputed.activeBuffs.map((b) => `
              <span class="buff-pill" data-help="[Status: ${b}] ${BUFF_DESCRIPTIONS[b] || 'Active crystal blessing.'}">${b}</span>
            `).join('')}
          </div>
          ${char.limitGauge >= 100 ? `
            <button type="button" id="overdrive-preview-btn" class="overdrive-btn"
              data-help="Limit Break Ready! Preview ${char.name}’s Overdrive: ${char.limitName} — ${char.limitDesc}">
              ★ ${char.limitName.toUpperCase()}
            </button>
          ` : ''}
        </div>
      </div>

      <div class="hero-identity-row">
        <h1 class="hero-char-name">${char.name}</h1>
        <div class="hero-lv-cluster">
          <span><span class="ff-italic-tag">LV</span> <span class="hero-lv-num">${char.level}</span></span>
          <span title="Next Level at ${formatNum(char.nextExp)} EXP" style="font-size:11px;color:var(--text-muted)">
            NEXT <b class="gold-text">${formatNum(char.nextExp - char.exp)}</b>
          </span>
        </div>
      </div>

      <div id="hero-vitals-block" class="vitals-block">
        ${buildVitalsHTML(char, baseComputed, null)}
      </div>

      <div id="hero-live-stats" class="live-stats-grid">
        ${buildLiveStatsCellsHTML(baseComputed, null)}
      </div>

      <div class="vital-row" style="margin-top:2px" data-help="Total Experience: ${formatNum(char.exp)} / Next Level: ${formatNum(char.nextExp)} EXP">
        <div class="gauge-track"><div class="gauge-fill exp" style="width:${Math.max(8, expPct).toFixed(1)}%"></div></div>
      </div>
    `;
  }

  function buildVitalsHTML(char, currentStats, previewStats) {
    const curMaxHp = currentStats.maxHp;
    const curMaxMp = currentStats.maxMp;
    const prevMaxHp = previewStats ? previewStats.maxHp : curMaxHp;
    const prevMaxMp = previewStats ? previewStats.maxMp : curMaxMp;

    const hpDiff = prevMaxHp - curMaxHp;
    const mpDiff = prevMaxMp - curMaxMp;

    const hpPct = Math.min(100, (char.hp / curMaxHp) * 100);
    const mpPct = Math.min(100, (char.mp / curMaxMp) * 100);

    return `
      <div class="vital-row">
        <div class="vital-header">
          <span class="ff-italic-tag">HP</span>
          <span class="vital-numbers">
            ${formatNum(char.hp)}<span class="sep">/</span>${formatNum(curMaxHp)}
            ${hpDiff !== 0 ? `<span class="${hpDiff > 0 ? 'diff-up' : 'diff-down'}">(${hpDiff > 0 ? '+' : ''}${hpDiff})</span>` : ''}
          </span>
        </div>
        <div class="gauge-track lg"><div class="gauge-fill hp" style="width:${hpPct.toFixed(1)}%"></div></div>
      </div>

      <div class="vital-row">
        <div class="vital-header">
          <span class="ff-italic-tag">MP</span>
          <span class="vital-numbers">
            ${formatNum(char.mp)}<span class="sep">/</span>${formatNum(curMaxMp)}
            ${mpDiff !== 0 ? `<span class="${mpDiff > 0 ? 'diff-up' : 'diff-down'}">(${mpDiff > 0 ? '+' : ''}${mpDiff})</span>` : ''}
          </span>
        </div>
        <div class="gauge-track lg"><div class="gauge-fill mp" style="width:${mpPct.toFixed(1)}%"></div></div>
      </div>

      <div class="vital-row" data-help="Limit Break: ${char.limitName} — ${char.limitDesc}">
        <div class="vital-header">
          <span class="ff-italic-tag">LIMIT</span>
          <span class="vital-numbers" style="font-size:11.5px;color:${char.limitGauge >= 100 ? '#fde047' : 'var(--text-muted)'}">
            ${char.limitName} · ${char.limitGauge}%
          </span>
        </div>
        <div class="gauge-track"><div class="gauge-fill limit" style="width:${char.limitGauge}%"></div></div>
      </div>
    `;
  }

  function buildLiveStatsCellsHTML(currentStats, previewStats) {
    const fields = [
      { key: 'atk', label: 'ATK', suffix: '' },
      { key: 'def', label: 'DEF', suffix: '' },
      { key: 'matk', label: 'MATK', suffix: '' },
      { key: 'mdef', label: 'MDEF', suffix: '' },
      { key: 'spd', label: 'SPD', suffix: '' },
      { key: 'crit', label: 'CRIT', suffix: '%' }
    ];

    return fields.map((f) => {
      const cur = currentStats.combat[f.key];
      const nxt = previewStats ? previewStats.combat[f.key] : cur;
      const diff = nxt - cur;
      const cls = diff > 0 ? 'stat-changed-up' : (diff < 0 ? 'stat-changed-down' : '');

      return `
        <div class="live-stat-cell ${cls}">
          <span class="stat-abbr">${f.label}</span>
          <div class="stat-val-line">
            <span>${cur}${f.suffix}</span>
            ${diff !== 0 ? `
              <span class="diff-arrow">▸</span>
              <span class="${diff > 0 ? 'diff-up' : 'diff-down'}">${nxt}${f.suffix} ${diff > 0 ? '▲' : '▼'}</span>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  // Updates ONLY the Hero Live Stat & Vitals diff boxes on hover (zero flicker!)
  function updateHoverStatPreview(override) {
    state.previewOverride = override;
    const char = getChar();
    const curStats = computeStats(char);
    const prevStats = override ? computeStats(char, override) : null;

    const vitalsEl = document.getElementById('hero-vitals-block');
    const liveEl = document.getElementById('hero-live-stats');
    if (vitalsEl) vitalsEl.innerHTML = buildVitalsHTML(char, curStats, prevStats);
    if (liveEl) liveEl.innerHTML = buildLiveStatsCellsHTML(curStats, prevStats);
  }

  // =========================================================================
  // WORKSPACE DISPATCHER & 5 INTERACTIVE SUBSCREENS
  // =========================================================================
  function renderWorkspace() {
    updateHoverStatPreview(null);
    switch (state.activeTab) {
      case 'equip':
        renderEquipWorkspace();
        break;
      case 'status':
        renderStatusWorkspace();
        break;
      case 'abilities':
        renderAbilitiesWorkspace();
        break;
      case 'crystarium':
        renderCrystariumWorkspace();
        break;
      case 'items':
        renderItemsWorkspace();
        break;
    }
  }

  // -------------------------------------------------------------------------
  // SUBSCREEN 1: EQUIP & MATERIA
  // -------------------------------------------------------------------------
  function renderEquipWorkspace() {
    const char = getChar();
    const stats = computeStats(char);
    const header = document.getElementById('workspace-header');
    const body = document.getElementById('workspace-body');

    header.innerHTML = `
      <div class="ws-title-group">
        <h2 class="ws-title">Armament &amp; Crystallia</h2>
        <span class="ws-subtitle">Click a gear slot to swap equipment, or click any ○ socket to link Materia orbs</span>
      </div>
      <div class="ws-actions">
        <button type="button" id="btn-optimize-gear" class="ff-action-btn gold"
          data-help="Auto-equip the strongest compatible armament in the party Armory for ${char.name}’s ${char.title} role.">
          ✦ Optimize
        </button>
        <button type="button" id="btn-clear-optional" class="ff-action-btn"
          data-help="Unequip off-hand, headgear, and relics back into the shared Armory.">
          Remove Relics
        </button>
      </div>
    `;

    const slotsHTML = EQUIP_SLOTS.map((slot) => {
      const itemId = char.equipped[slot.id];
      const item = itemId ? EQUIPMENT_DB[itemId] : null;
      const isGearSelected = state.equipContext.mode === 'gear' && state.equipContext.slotId === slot.id;

      let socketsHTML = '';
      if (item && item.sockets && item.sockets.length > 0) {
        const matArr = char.equippedMateria[slot.id] || [];
        const synergies = stats.socketSynergies[slot.id] || [];

        const pieces = [];
        item.sockets.forEach((sDef, sIdx) => {
          const matId = matArr[sIdx];
          const mat = matId ? MATERIA_DB[matId] : null;
          const isSockActive =
            state.equipContext.mode === 'materia' &&
            state.equipContext.slotId === slot.id &&
            state.equipContext.socketIndex === sIdx;

          pieces.push(`
            <button type="button"
              class="materia-socket-btn ${isSockActive ? 'active-socket' : ''}"
              data-socket-slot="${slot.id}"
              data-socket-idx="${sIdx}"
              data-help="${mat
                ? `[Socket ${sIdx + 1}: ${mat.name}] ${mat.desc}`
                : `[Empty Crystal Socket ${sIdx + 1}] Click to infuse a Materia orb from the Vault.`}">
              ${mat ? `<span class="materia-orb" style="--orb-color:${mat.color}"></span>` : ''}
            </button>
          `);

          if (sDef.linkedWith === sIdx + 1) {
            const hasActiveSyn = synergies.some((syn) => syn.pair[0] === sIdx && syn.pair[1] === sIdx + 1);
            pieces.push(`<span class="socket-pair-bridge ${hasActiveSyn ? 'synergy-active' : ''}" aria-hidden="true"></span>`);
          } else if (sIdx < item.sockets.length - 1) {
            pieces.push(`<span class="socket-spacer" aria-hidden="true"></span>`);
          }
        });

        const synLabel = synergies.length > 0 ? synergies.map((s) => s.label).join(' · ') : 'Materia Conduits';
        socketsHTML = `
          <div class="materia-sockets-bar">
            <div class="sockets-cluster">${pieces.join('')}</div>
            <span class="synergy-badge">${synLabel}</span>
          </div>
        `;
      }

      return `
        <div class="equip-slot-card ${isGearSelected ? 'selected-slot' : ''}">
          <button type="button" class="slot-main-btn" data-equip-slot="${slot.id}"
            data-help="${item ? `[${slot.label}] ${item.name} — ${item.desc}` : `[${slot.label}] Empty slot — ${slot.desc}`}">
            <span class="slot-tag">${slot.label}</span>
            <span class="slot-item-icon">
              ${item ? getItemIconSVG(item.icon, item.accent) : '<span style="color:var(--text-dim)">—</span>'}
            </span>
            <div class="slot-item-details">
              <div class="slot-item-name ${item ? '' : 'empty'}">${item ? item.name : 'Empty Slot'}</div>
              <div class="slot-item-sub">${item ? (item.passive || summarizeItemStats(item.stats)) : slot.desc}</div>
            </div>
          </button>
          ${socketsHTML}
        </div>
      `;
    }).join('');

    const drawerHTML = state.equipContext.mode === 'materia'
      ? buildMateriaDrawerHTML(char)
      : buildGearDrawerHTML(char, state.equipContext.slotId);

    body.innerHTML = `
      <div class="equip-layout">
        <div class="equip-slots-grid">${slotsHTML}</div>
        ${drawerHTML}
      </div>
    `;
  }

  function buildGearDrawerHTML(char, slotId) {
    const slotMeta = EQUIP_SLOTS.find((s) => s.id === slotId) || EQUIP_SLOTS[0];
    const currentId = char.equipped[slotId];
    const currentItem = currentId ? EQUIPMENT_DB[currentId] : null;
    const matchSlotKey = slotId.startsWith('acc') ? 'acc' : slotId;

    // Compatible items in armory
    const candidates = [];
    if (currentItem) {
      candidates.push({ item: currentItem, qty: 1, isCurrent: true });
    }
    state.armory.forEach((entry) => {
      const itm = EQUIPMENT_DB[entry.id];
      if (!itm || entry.qty <= 0) return;
      const itmSlot = itm.slot === 'acc' ? 'acc' : itm.slot;
      if (itmSlot === matchSlotKey && itm.jobs.includes(char.id)) {
        candidates.push({ item: itm, qty: entry.qty, isCurrent: false });
      }
    });

    const rowsHTML = candidates.map(({ item, qty, isCurrent }) => {
      const sockCount = item.sockets ? item.sockets.length : 0;
      return `
        <button type="button"
          class="armory-row ${isCurrent ? 'currently-equipped' : ''}"
          data-choose-gear="${item.id}"
          data-gear-slot="${slotId}"
          data-help="${item.name} — ${item.desc}${sockCount ? ` (${sockCount} Materia Sockets)` : ''}">
          <span class="row-cursor">${getHandCursorSVG()}</span>
          <span class="slot-item-icon">${getItemIconSVG(item.icon, item.accent)}</span>
          <div class="armory-name-col">
            <div class="armory-item-title">
              <span>${item.name}</span>
              ${isCurrent ? '<span class="equipped-pill">EQUIPPED</span>' : `<span style="font-size:11px;color:var(--text-muted)">x${qty}</span>`}
            </div>
            <div class="armory-item-meta">${item.passive ? `${item.passive} · ` : ''}${item.desc}</div>
          </div>
          <div class="armory-stat-summary">${summarizeItemStats(item.stats)}</div>
        </button>
      `;
    }).join('');

    const unequipBtn = currentItem && slotId !== 'rhand' ? `
      <button type="button" class="armory-row" data-choose-gear="__UNEQUIP__" data-gear-slot="${slotId}"
        data-help="Remove ${currentItem.name} and place it in the party Armory.">
        <span class="row-cursor">${getHandCursorSVG()}</span>
        <span class="slot-item-icon"><span style="color:var(--down-color)">✕</span></span>
        <div class="armory-name-col">
          <div class="armory-item-title" style="color:var(--text-muted)">Unequip ${slotMeta.label}</div>
          <div class="armory-item-meta">Return ${currentItem.name} to shared Armory stock</div>
        </div>
      </button>
    ` : '';

    return `
      <div class="context-drawer">
        <div class="drawer-header">
          <span class="drawer-title">Armory Selection — ${slotMeta.label}</span>
          <span style="font-size:11px;color:var(--text-muted)">Hover any armament to preview stat changes on ${char.name}</span>
        </div>
        <div class="armory-list">
          ${rowsHTML}
          ${unequipBtn}
        </div>
      </div>
    `;
  }

  function buildMateriaDrawerHTML(char) {
    const { slotId, socketIndex } = state.equipContext;
    const gear = EQUIPMENT_DB[char.equipped[slotId]];
    if (!gear || !gear.sockets) {
      state.equipContext.mode = 'gear';
      return buildGearDrawerHTML(char, slotId);
    }

    const currentMatId = (char.equippedMateria[slotId] || [])[socketIndex];
    const currentMat = currentMatId ? MATERIA_DB[currentMatId] : null;
    const sockDef = gear.sockets[socketIndex] || {};
    const partnerIdx = sockDef.linkedWith;
    const partnerMatId = partnerIdx !== null && partnerIdx !== undefined ? (char.equippedMateria[slotId] || [])[partnerIdx] : null;
    const partnerMat = partnerMatId ? MATERIA_DB[partnerMatId] : null;

    const entries = [];
    if (currentMat) {
      entries.push({ mat: currentMat, isCurrent: true });
    }
    state.materiaPool.forEach((mId) => {
      const m = MATERIA_DB[mId];
      if (m) entries.push({ mat: m, isCurrent: false });
    });

    const rowsHTML = entries.map(({ mat, isCurrent }) => {
      const stars = '★'.repeat(mat.rank) + '☆'.repeat(Math.max(0, mat.maxRank - mat.rank));
      return `
        <button type="button"
          class="armory-row ${isCurrent ? 'currently-equipped' : ''}"
          data-choose-materia="${mat.id}"
          data-help="${mat.name} (${stars}) — ${mat.desc}">
          <span class="row-cursor">${getHandCursorSVG()}</span>
          <span class="slot-item-icon">
            <span class="materia-orb" style="--orb-color:${mat.color}"></span>
          </span>
          <div class="armory-name-col">
            <div class="armory-item-title">
              <span>${mat.name}</span>
              <span style="color:var(--accent-gold);font-size:11px">${stars}</span>
              ${isCurrent ? '<span class="equipped-pill">SOCKETED</span>' : ''}
            </div>
            <div class="armory-item-meta">${mat.desc}</div>
          </div>
          <div class="armory-stat-summary">${summarizeItemStats(mat.stats)}</div>
        </button>
      `;
    }).join('');

    const removeHTML = currentMat ? `
      <button type="button" class="armory-row" data-choose-materia="__REMOVE__"
        data-help="Extract ${currentMat.name} Materia back into the Crystallia Vault.">
        <span class="row-cursor">${getHandCursorSVG()}</span>
        <span class="slot-item-icon"><span style="color:var(--down-color)">✕</span></span>
        <div class="armory-name-col">
          <div class="armory-item-title" style="color:var(--text-muted)">Unsocket ${currentMat.name}</div>
          <div class="armory-item-meta">Return orb to shared Crystallia Vault</div>
        </div>
      </button>
    ` : '';

    return `
      <div class="context-drawer">
        <div class="drawer-header">
          <span class="drawer-title">
            Crystallia Vault — ${gear.name} [Socket ${socketIndex + 1}${partnerIdx !== null && partnerIdx !== undefined ? ` ══ Linked w/ Socket ${partnerIdx + 1}${partnerMat ? ` (${partnerMat.name})` : ''}` : ''}]
          </span>
          <button type="button" id="back-to-gear-btn" class="ff-action-btn" style="padding:2px 8px;font-size:10.5px">◂ Back to Gear</button>
        </div>
        <div class="armory-list">
          ${removeHTML}
          ${rowsHTML}
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // SUBSCREEN 2: STATUS, HEX RADAR CHART, ELEMENTAL AFFINITIES & LORE
  // -------------------------------------------------------------------------
  function renderStatusWorkspace() {
    const char = getChar();
    const stats = computeStats(char);
    const header = document.getElementById('workspace-header');
    const body = document.getElementById('workspace-body');

    header.innerHTML = `
      <div class="ws-title-group">
        <h2 class="ws-title">Character Status &amp; Astral Chronicle</h2>
        <span class="ws-subtitle">${char.name} · Level ${char.level} ${char.title} (${char.row === 'front' ? 'Front Row' : 'Back Row'})</span>
      </div>
      <div class="ws-actions">
        <span style="font-size:11.5px;color:var(--accent-gold)">EXP: ${formatNum(char.exp)} / ${formatNum(char.nextExp)}</span>
      </div>
    `;

    const attrLabels = [
      { key: 'str', name: 'Strength' },
      { key: 'vit', name: 'Vitality' },
      { key: 'mag', name: 'Magic' },
      { key: 'spr', name: 'Spirit' },
      { key: 'spd', name: 'Speed' },
      { key: 'dex', name: 'Dexterity' },
      { key: 'lck', name: 'Luck' }
    ];

    const attrRows = attrLabels.map((a) => {
      const info = stats.primary[a.key];
      const pct = Math.min(100, (info.total / 110) * 100);
      return `
        <div class="attr-line">
          <span class="attr-label">${a.name}</span>
          <div class="attr-bar-track"><div class="attr-bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
          <span class="attr-nums">
            ${info.total}
            ${info.bonus !== 0 ? `<small>(${info.bonus > 0 ? '+' : ''}${info.bonus})</small>` : ''}
          </span>
        </div>
      `;
    }).join('');

    const elemChips = ELEMENTS.map((el) => {
      const stateVal = stats.elemMap[el.id] || 'neutral';
      const stateText = {
        absorb: 'ABSORB',
        halve: '50% HALVE',
        weak: 'WEAK 2x',
        neutral: '100%'
      }[stateVal];
      return `
        <div class="elem-chip" data-help="[${el.name} Affinity: ${stateText}] Determined by innate Job crystals, equipped armor, and linked Elemental Materia.">
          ${getElementIconSVG(el.id)}
          <span>${el.name}</span>
          <span class="elem-state ${stateVal}">${stateText}</span>
        </div>
      `;
    }).join('');

    body.innerHTML = `
      <div class="status-layout">
        <div class="status-box">
          <div class="status-box-title">Primary Attributes &amp; Bonuses</div>
          <div class="attr-table">${attrRows}</div>
          <div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted)">
            <span>Evasion: <b style="color:var(--text-main)">${stats.combat.eva}%</b></span>
            <span>Crit Rate: <b style="color:var(--text-main)">${stats.combat.crit}%</b></span>
            <span>Wpn Elem: <b style="color:var(--accent-primary)">${stats.weaponElement ? stats.weaponElement.toUpperCase() : 'Physical'}</b></span>
          </div>
        </div>

        <div class="status-box">
          <div class="status-box-title">Aptitude Polygon &amp; Elemental Ward</div>
          <div class="radar-wrap">${buildRadarSVG(stats.primary)}</div>
          <div class="elem-grid" style="margin-top:6px">${elemChips}</div>
        </div>

        <div class="status-box lore-box">
          <div class="status-box-title">Compendium Entry — ${char.name}</div>
          <p class="lore-quote">“${char.lore}”</p>
        </div>
      </div>
    `;
  }

  function buildRadarSVG(primary) {
    const axes = [
      { key: 'str', label: 'STR' },
      { key: 'vit', label: 'VIT' },
      { key: 'mag', label: 'MAG' },
      { key: 'spr', label: 'SPR' },
      { key: 'spd', label: 'SPD' },
      { key: 'dex', label: 'DEX' }
    ];
    const cx = 115;
    const cy = 78;
    const maxR = 54;

    function polar(i, radius) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / axes.length;
      return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    }

    const rings = [0.35, 0.68, 1.0].map((scale) => {
      const pts = axes.map((_, i) => polar(i, maxR * scale).map((n) => n.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(202,216,246,0.2)" stroke-width="1"/>`;
    }).join('');

    const spokes = axes.map((ax, i) => {
      const [x, y] = polar(i, maxR);
      const [lx, ly] = polar(i, maxR + 15);
      return `
        <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(202,216,246,0.18)" stroke-width="1"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle" fill="#ebd08d" font-size="9.5" font-weight="700">${ax.label}</text>
      `;
    }).join('');

    const statPts = axes.map((ax, i) => {
      const val = Math.min(105, primary[ax.key].total);
      const r = Math.max(10, (val / 105) * maxR);
      return polar(i, r).map((n) => n.toFixed(1)).join(',');
    }).join(' ');

    return `
      <svg viewBox="0 0 230 156" width="215" height="142" aria-label="Attribute Balance Radar">
        ${rings}
        ${spokes}
        <polygon points="${statPts}" fill="rgba(56, 189, 248, 0.28)" stroke="#67e8f9" stroke-width="1.8"/>
      </svg>
    `;
  }

  // -------------------------------------------------------------------------
  // SUBSCREEN 3: ABILITIES, MAGIC & EIDOLONS (WITH FIELD HEAL CASTING!)
  // -------------------------------------------------------------------------
  function renderAbilitiesWorkspace() {
    const char = getChar();
    const header = document.getElementById('workspace-header');
    const body = document.getElementById('workspace-body');

    // Combine innate abilities + spells granted by socketed Magic/Summon Materia!
    const combinedAbilities = [...char.abilities];
    ['rhand', 'body'].forEach((sKey) => {
      (char.equippedMateria[sKey] || []).forEach((mId) => {
        const m = mId ? MATERIA_DB[mId] : null;
        if (!m) return;
        if (m.grantsSpells) {
          const topSpell = m.grantsSpells[m.grantsSpells.length - 1];
          if (!combinedAbilities.some((a) => a.name.toLowerCase().includes(topSpell.toLowerCase()))) {
            const isRestore = m.id === 'mat_curaga';
            combinedAbilities.push({
              id: `mat_${m.id}`,
              name: `${topSpell} (Materia)`,
              cat: 'magic',
              mp: isRestore ? 26 : 28,
              elem: m.element || null,
              target: isRestore ? 'Party Ally' : 'Single Foe',
              ap: Math.round(m.ap / 100),
              maxAp: Math.round(m.maxAp / 100),
              fieldHeal: isRestore ? { hp: 1350, all: false } : null,
              desc: `Granted by socketed ${m.name} Materia (${m.grantsSpells.join(' / ')}).`
            });
          }
        } else if (m.type === 'summon') {
          if (!combinedAbilities.some((a) => a.name.includes(m.name))) {
            combinedAbilities.push({
              id: `mat_${m.id}`,
              name: `Eidolon: ${m.name}`,
              cat: 'eidolon',
              mp: 72,
              elem: m.element || 'holy',
              target: 'All Foes',
              ap: Math.round(m.ap / 100),
              maxAp: Math.round(m.maxAp / 100),
              desc: m.desc
            });
          }
        }
      });
    });

    const filters = [
      { id: 'all', label: 'All Arts' },
      { id: 'art', label: 'Job Arts' },
      { id: 'magic', label: 'Magic' },
      { id: 'eidolon', label: 'Eidolons' },
      { id: 'passive', label: 'Passives' }
    ];

    header.innerHTML = `
      <div class="ws-title-group">
        <h2 class="ws-title">Job Arts, Spellbook &amp; Eidolons</h2>
        <span class="ws-subtitle">Caster MP: <b style="color:#c084fc">${char.mp} MP</b></span>
      </div>
      <div class="ws-actions">
        ${filters.map((f) => `
          <button type="button" class="ff-action-btn ${state.abilityFilter === f.id ? 'active' : ''}" data-ab-filter="${f.id}">
            ${f.label}
          </button>
        `).join('')}
      </div>
    `;

    const visible = combinedAbilities.filter((ab) => state.abilityFilter === 'all' || ab.cat === state.abilityFilter);

    body.innerHTML = `
      <div class="abilities-grid">
        ${visible.map((ab) => {
          const mastered = ab.ap >= ab.maxAp;
          const apPct = Math.min(100, (ab.ap / ab.maxAp) * 100);
          const canCastField = Boolean(ab.fieldHeal);
          return `
            <div class="ability-card" data-help="[${ab.name}] Target: ${ab.target} — ${ab.desc}">
              <span class="row-cursor">${getHandCursorSVG()}</span>
              <div class="ab-top">
                <div class="ab-title">
                  ${ab.elem ? getElementIconSVG(ab.elem) : '<span style="color:var(--accent-gold)">✦</span>'}
                  <span>${ab.name}</span>
                </div>
                <span class="ab-cost">${ab.mp > 0 ? `${ab.mp} MP` : 'PASSIVE'}</span>
              </div>
              <p class="ab-desc">${ab.desc}</p>
              <div class="ab-footer">
                <div class="ap-wrap">
                  <div class="ap-bar"><div class="ap-fill" style="width:${apPct}%"></div></div>
                  <span class="ap-text">${mastered ? '★ MASTER' : `AP ${ab.ap}/${ab.maxAp}`}</span>
                </div>
                ${canCastField ? `
                  <button type="button" class="cast-field-btn" data-cast-spell="${ab.id}"
                    data-help="Cast ${ab.name} (${ab.mp} MP) on a party member right from the menu!">
                    CAST HEAL
                  </button>
                ` : `<span style="font-size:10px;color:var(--text-dim)">${ab.target}</span>`}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // Cache current combined abilities for quick field-cast lookup
    state._currentAbilitiesList = combinedAbilities;
  }

  // -------------------------------------------------------------------------
  // SUBSCREEN 4: CRYSTARIUM CONSTELLATION (INTERACTIVE SPHERE GRID)
  // -------------------------------------------------------------------------
  function renderCrystariumWorkspace() {
    const char = getChar();
    const nodes = char.constellation || [];
    if (!nodes.some((n) => n.id === state.selectedNodeId)) {
      const firstAvail = nodes.find((n) => !char.unlockedNodes.includes(n.id)) || nodes[0];
      state.selectedNodeId = firstAvail ? firstAvail.id : 'n0';
    }
    const selNode = nodes.find((n) => n.id === state.selectedNodeId) || nodes[0];

    const header = document.getElementById('workspace-header');
    const body = document.getElementById('workspace-body');

    header.innerHTML = `
      <div class="ws-title-group">
        <h2 class="ws-title">Astral Crystarium — ${char.title}</h2>
        <span class="ws-subtitle">Available Crystal Points: <b class="gold-text">${char.cp} CP</b></span>
      </div>
      <div class="ws-actions">
        <button type="button" id="reset-crystarium-btn" class="ff-action-btn"
          data-help="Refund spent Crystal Points on ${char.name} to experiment with alternate constellation paths.">
          ↺ Reset Constellation
        </button>
      </div>
    `;

    function isNodeReachable(node) {
      if (char.unlockedNodes.includes(node.id)) return false;
      if (!node.links || node.links.length === 0) return true;
      return node.links.some((parentId) => char.unlockedNodes.includes(parentId));
    }

    // Build SVG Constellation Edges
    const edgesSVG = [];
    nodes.forEach((node) => {
      (node.links || []).forEach((targetId) => {
        const parent = nodes.find((p) => p.id === targetId);
        if (!parent) return;
        const bothUnlocked = char.unlockedNodes.includes(node.id) && char.unlockedNodes.includes(parent.id);
        const oneUnlocked = char.unlockedNodes.includes(node.id) || char.unlockedNodes.includes(parent.id);
        edgesSVG.push(`
          <line x1="${parent.x}" y1="${parent.y}" x2="${node.x}" y2="${node.y}"
            stroke="${bothUnlocked ? '#f6d379' : (oneUnlocked ? '#38bdf8' : 'rgba(148,163,184,0.25)')}"
            stroke-width="${bothUnlocked ? '3' : '1.8'}"
            ${bothUnlocked ? '' : 'stroke-dasharray="5 4"'} />
        `);
      });
    });

    // Build SVG Star Nodes
    const nodesSVG = nodes.map((node) => {
      const unlocked = char.unlockedNodes.includes(node.id);
      const reachable = isNodeReachable(node);
      const isSelected = node.id === selNode.id;
      const r = node.keystone ? 17 : 13;

      const fill = unlocked ? '#f6d379' : (reachable ? '#38bdf8' : '#1e293b');
      const stroke = isSelected ? '#ffffff' : (unlocked ? '#fef08a' : (reachable ? '#bae6fd' : '#475569'));

      return `
        <g class="cryst-node-group" data-cryst-node="${node.id}"
           data-help="[${node.label}] ${node.desc} (${unlocked ? 'Unlocked' : `Cost: ${node.cost} CP`})">
          ${isSelected ? `<circle cx="${node.x}" cy="${node.y}" r="${r + 7}" fill="none" stroke="#67e8f9" stroke-width="1.6" stroke-dasharray="4 3"/>` : ''}
          ${reachable ? `<circle cx="${node.x}" cy="${node.y}" r="${r + 4}" fill="rgba(56,189,248,0.18)"/>` : ''}
          <circle class="node-core" cx="${node.x}" cy="${node.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
          <text x="${node.x}" y="${node.y + 4}" text-anchor="middle" fill="${unlocked ? '#1e1b18' : '#ffffff'}" font-size="10" font-weight="800">
            ${unlocked ? '✦' : node.cost}
          </text>
          <text x="${node.x}" y="${node.y + r + 15}" text-anchor="middle"
            fill="${unlocked ? '#fde68a' : (reachable ? '#e0f2fe' : '#94a3b8')}"
            font-size="11" font-weight="600">${node.label}</text>
        </g>
      `;
    }).join('');

    const selUnlocked = char.unlockedNodes.includes(selNode.id);
    const selReachable = isNodeReachable(selNode);
    const canAfford = selReachable && char.cp >= selNode.cost;

    let btnLabel = 'UNLOCKED ✦';
    if (!selUnlocked) {
      if (!selReachable) btnLabel = 'LOCKED (UNLOCK ADJACENT)';
      else if (!canAfford) btnLabel = `NEED ${selNode.cost} CP`;
      else btnLabel = `ACTIVATE NODE (${selNode.cost} CP)`;
    }

    body.innerHTML = `
      <div class="crystarium-layout">
        <div class="constellation-stage">
          <svg class="constellation-svg" viewBox="0 0 620 340" role="img" aria-label="${char.name} Crystarium Constellation">
            <circle cx="310" cy="170" r="145" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
            <circle cx="310" cy="170" r="95" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1" stroke-dasharray="4 6"/>
            ${edgesSVG.join('')}
            ${nodesSVG}
          </svg>
        </div>

        <div class="node-inspector">
          <div>
            <div class="node-info-title">${selNode.label} ${selNode.keystone ? '— Astral Keystone' : ''}</div>
            <div class="node-info-desc">${selNode.desc}</div>
          </div>
          <button type="button" id="unlock-cryst-btn" class="unlock-node-btn" ${canAfford ? '' : 'disabled'}>
            ${btnLabel}
          </button>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // SUBSCREEN 5: ITEMS & RELICS INVENTORY
  // -------------------------------------------------------------------------
  function renderItemsWorkspace() {
    const header = document.getElementById('workspace-header');
    const body = document.getElementById('workspace-body');

    const filters = [
      { id: 'all', label: 'All Pouch' },
      { id: 'consumable', label: 'Consumables' },
      { id: 'key', label: 'Key Items' }
    ];

    header.innerHTML = `
      <div class="ws-title-group">
        <h2 class="ws-title">Field Apothecary &amp; Relics</h2>
        <span class="ws-subtitle">Click a restorative tonic to target a party member</span>
      </div>
      <div class="ws-actions">
        ${filters.map((f) => `
          <button type="button" class="ff-action-btn ${state.itemFilter === f.id ? 'active' : ''}" data-itm-filter="${f.id}">
            ${f.label}
          </button>
        `).join('')}
      </div>
    `;

    const visible = state.items.filter((i) => i.qty > 0 && (state.itemFilter === 'all' || i.cat === state.itemFilter));

    body.innerHTML = `
      <div class="items-grid">
        ${visible.map((itm) => `
          <button type="button" class="item-row" data-use-item="${itm.id}"
            data-help="${itm.name} — ${itm.desc}">
            <span class="row-cursor">${getHandCursorSVG()}</span>
            <span class="slot-item-icon">${getItemIconSVG(itm.icon, itm.accent)}</span>
            <div class="armory-name-col">
              <div class="armory-item-title">${itm.name}</div>
              <div class="armory-item-meta">${itm.desc}</div>
            </div>
            <span class="item-qty">${itm.cat === 'key' ? 'KEY' : `x${itm.qty}`}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  // =========================================================================
  // INTERACTIVE ACTIONS (EQUIP, MATERIA, TARGETING, FLOATING HEAL POPUPS)
  // =========================================================================
  function equipGearItem(slotId, newItemId) {
    const char = getChar();
    const oldItemId = char.equipped[slotId];

    if (newItemId === '__UNEQUIP__') {
      if (!oldItemId || slotId === 'rhand') return;
      // Return any socketed materia if body armor unequipped
      if (char.equippedMateria[slotId]) {
        char.equippedMateria[slotId].forEach((mId) => {
          if (mId) state.materiaPool.push(mId);
        });
        char.equippedMateria[slotId] = [];
      }
      addArmoryItem(oldItemId);
      char.equipped[slotId] = null;
      Sound.playCancel();
      refreshAll(`Unequipped ${EQUIPMENT_DB[oldItemId].name}.`);
      return;
    }

    if (newItemId === oldItemId) {
      Sound.playCursor();
      return;
    }

    if (!takeArmoryItem(newItemId)) {
      Sound.playError();
      return;
    }

    if (oldItemId) addArmoryItem(oldItemId);
    char.equipped[slotId] = newItemId;

    // Adjust Materia socket array length if weapon/armor changed
    const newItem = EQUIPMENT_DB[newItemId];
    if (slotId === 'rhand' || slotId === 'body') {
      const maxSocks = newItem.sockets ? newItem.sockets.length : 0;
      const curArr = char.equippedMateria[slotId] || [];
      while (curArr.length > maxSocks) {
        const overflow = curArr.pop();
        if (overflow) state.materiaPool.push(overflow);
      }
      while (curArr.length < maxSocks) {
        curArr.push(null);
      }
      char.equippedMateria[slotId] = curArr;
    }

    Sound.playEquip();
    refreshAll(`Equipped ${newItem.name} on ${char.name}!`);
  }

  function socketMateriaOrb(matId) {
    const char = getChar();
    const { slotId, socketIndex } = state.equipContext;
    const arr = char.equippedMateria[slotId];
    if (!arr) return;

    const currentMatId = arr[socketIndex];

    if (matId === '__REMOVE__') {
      if (!currentMatId) return;
      state.materiaPool.push(currentMatId);
      arr[socketIndex] = null;
      Sound.playCancel();
      refreshAll(`Extracted ${MATERIA_DB[currentMatId].name} Materia to Vault.`);
      return;
    }

    if (matId === currentMatId) {
      Sound.playCursor();
      return;
    }

    const poolIdx = state.materiaPool.indexOf(matId);
    if (poolIdx === -1) return;

    state.materiaPool.splice(poolIdx, 1);
    if (currentMatId) state.materiaPool.push(currentMatId);
    arr[socketIndex] = matId;

    Sound.playEquip();
    refreshAll(`Socketed ${MATERIA_DB[matId].name} Materia into ${EQUIPMENT_DB[char.equipped[slotId]].name}!`);
  }

  function optimizeCharacterGear() {
    const char = getChar();
    const weights = {
      caelum: { atk: 2.2, spd: 1.5, def: 1.1, crit: 1.4, hp: 0.08 },
      seraphina: { matk: 2.4, spr: 2.0, mdef: 1.2, mp: 0.25 },
      vane: { atk: 2.1, crit: 1.8, def: 1.2, dex: 1.5, hp: 0.09 },
      nyx: { matk: 1.9, atk: 1.2, spd: 1.8, mag: 2.0, eva: 1.2 }
    }[char.id] || { atk: 1.5, def: 1.2 };

    function scoreItem(itm) {
      if (!itm || !itm.stats) return 0;
      let score = 0;
      Object.entries(itm.stats).forEach(([k, v]) => {
        score += v * (weights[k] || 0.7);
      });
      if (itm.sockets) score += itm.sockets.length * 6;
      return score;
    }

    EQUIP_SLOTS.forEach((slot) => {
      const slotKey = slot.id.startsWith('acc') ? 'acc' : slot.id;
      const currentId = char.equipped[slot.id];
      let bestId = currentId;
      let bestScore = currentId ? scoreItem(EQUIPMENT_DB[currentId]) : -1;

      state.armory.forEach((entry) => {
        if (entry.qty <= 0) return;
        const cand = EQUIPMENT_DB[entry.id];
        if (!cand || cand.slot !== slotKey || !cand.jobs.includes(char.id)) return;
        const s = scoreItem(cand);
        if (s > bestScore) {
          bestScore = s;
          bestId = cand.id;
        }
      });

      if (bestId && bestId !== currentId) {
        if (takeArmoryItem(bestId)) {
          if (currentId) addArmoryItem(currentId);
          char.equipped[slot.id] = bestId;
          if (slot.id === 'rhand' || slot.id === 'body') {
            const newSocks = EQUIPMENT_DB[bestId].sockets ? EQUIPMENT_DB[bestId].sockets.length : 0;
            const arr = char.equippedMateria[slot.id] || [];
            while (arr.length > newSocks) {
              const rem = arr.pop();
              if (rem) state.materiaPool.push(rem);
            }
            while (arr.length < newSocks) arr.push(null);
            char.equippedMateria[slot.id] = arr;
          }
        }
      }
    });

    Sound.playEquip();
    refreshAll(`Optimized ${char.name}’s armament for peak ${char.title} performance!`);
  }

  function spawnFloatingPopup(anchorEl, text, color = '#4ade80') {
    if (!anchorEl) return;
    const badge = document.createElement('div');
    badge.className = 'float-popup';
    badge.style.color = color;
    badge.textContent = text;
    anchorEl.appendChild(badge);
    setTimeout(() => badge.remove(), 1300);
  }

  function applyTargetAction(targetCharId) {
    const action = state.targetAction;
    if (!action) return;

    if (action.kind === 'spell') {
      const caster = getChar(action.sourceCharId);
      const ab = action.ability;
      if (caster.mp < ab.mp) {
        Sound.playError();
        state.targetAction = null;
        renderPartyRoster();
        setHelpText(`Not enough MP to cast ${ab.name}!`);
        return;
      }

      const targets = ab.fieldHeal.all ? state.party : [getChar(targetCharId)];
      caster.mp = Math.max(0, caster.mp - ab.mp);
      state.targetAction = null;

      targets.forEach((t) => {
        const tStats = computeStats(t);
        const gain = Math.min(tStats.maxHp - t.hp, ab.fieldHeal.hp);
        t.hp = Math.min(tStats.maxHp, t.hp + ab.fieldHeal.hp);
        setTimeout(() => {
          const card = document.querySelector(`.party-card[data-party-id="${t.id}"]`);
          spawnFloatingPopup(card, gain > 0 ? `+${formatNum(gain)} HP` : 'FULL HP', '#4ade80');
          if (t.id === state.selectedCharId) {
            spawnFloatingPopup(document.getElementById('hero-portrait-frame'), gain > 0 ? `+${formatNum(gain)} HP` : 'FULL HP', '#4ade80');
          }
        }, 30);
      });

      Sound.playHeal();
      refreshAll(`${caster.name} cast ${ab.name}!`);
      return;
    }

    if (action.kind === 'item') {
      const itm = state.items.find((i) => i.id === action.itemId);
      if (!itm || itm.qty <= 0) {
        state.targetAction = null;
        renderPartyRoster();
        return;
      }

      const eff = itm.effect || {};
      const targets = eff.all ? state.party : [getChar(targetCharId)];
      itm.qty -= 1;
      state.targetAction = null;

      targets.forEach((t) => {
        const tStats = computeStats(t);
        const parts = [];
        let color = '#4ade80';

        if (eff.hpFull) {
          t.hp = tStats.maxHp;
          parts.push('MAX HP');
        } else if (eff.hp) {
          t.hp = Math.min(tStats.maxHp, t.hp + eff.hp);
          parts.push(`+${eff.hp} HP`);
        }

        if (eff.mpFull) {
          t.mp = tStats.maxMp;
          parts.push('MAX MP');
          color = '#fde047';
        } else if (eff.mp) {
          t.mp = Math.min(tStats.maxMp, t.mp + eff.mp);
          parts.push(`+${eff.mp} MP`);
          color = '#60a5fa';
        }

        if (eff.limit) {
          t.limitGauge = Math.min(100, t.limitGauge + eff.limit);
          parts.push(`+${eff.limit}% LIMIT`);
          color = '#fb923c';
        }

        const label = parts.join(' · ');
        setTimeout(() => {
          const card = document.querySelector(`.party-card[data-party-id="${t.id}"]`);
          spawnFloatingPopup(card, label, color);
          if (t.id === state.selectedCharId) {
            spawnFloatingPopup(document.getElementById('hero-portrait-frame'), label, color);
          }
        }, 30);
      });

      Sound.playHeal();
      refreshAll(`Used ${itm.name}!`);
    }
  }

  function refreshAll(helpMsg = null) {
    renderCommandRail();
    renderPartyRoster();
    renderHeroStage();
    renderWorkspace();
    if (helpMsg) setHelpText(helpMsg);
  }

  // =========================================================================
  // EVENT DELEGATION & KEYBOARD NAVIGATION
  // =========================================================================
  function bindEvents() {
    // Theme Switcher
    document.querySelectorAll('[data-theme-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-theme-select');
        state.theme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        document.querySelectorAll('[data-theme-select]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        Sound.playConfirm();
      });
    });

    // SFX Toggle
    const sfxBtn = document.getElementById('sfx-toggle');
    sfxBtn.addEventListener('click', () => {
      const enabled = Sound.toggle();
      sfxBtn.classList.toggle('muted', !enabled);
      sfxBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      document.getElementById('sfx-label').textContent = enabled ? 'SFX ON' : 'MUTED';
    });

    // Left Command Menu Tabs
    document.getElementById('command-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tab]');
      if (!btn) return;
      const tab = btn.getAttribute('data-tab');
      if (tab === state.activeTab) return;
      state.activeTab = tab;
      state.targetAction = null;
      Sound.playConfirm();
      refreshAll(btn.getAttribute('data-help'));
    });

    // Party Roster Clicks (Switch Character OR Apply Healing Target!)
    document.getElementById('party-list').addEventListener('click', (e) => {
      const card = e.target.closest('[data-party-id]');
      if (!card) return;
      const pid = card.getAttribute('data-party-id');

      if (state.targetAction) {
        applyTargetAction(pid);
        return;
      }

      if (pid !== state.selectedCharId) {
        state.selectedCharId = pid;
        state.equipContext = { mode: 'gear', slotId: 'rhand', socketIndex: 0 };
        Sound.playCursor();
        refreshAll(`Selected ${getChar().name} — Lv.${getChar().level} ${getChar().title}.`);
      }
    });

    // Hero Stage Clicks (Row Toggle & Limit Overdrive Preview)
    document.getElementById('hero-stage-mount').addEventListener('click', (e) => {
      if (e.target.closest('#toggle-row-btn')) {
        const char = getChar();
        char.row = char.row === 'front' ? 'back' : 'front';
        Sound.playConfirm();
        refreshAll(`${char.name} moved to the ${char.row.toUpperCase()} ROW (${char.row === 'back' ? '+18% DEF, -12% Physical ATK' : '100% Physical ATK'}).`);
      } else if (e.target.closest('#overdrive-preview-btn')) {
        const char = getChar();
        const frame = document.getElementById('hero-portrait-frame');
        if (frame) {
          frame.classList.remove('limit-burst');
          void frame.offsetWidth;
          frame.classList.add('limit-burst');
          spawnFloatingPopup(frame, `★ ${char.limitName}!`, '#fde047');
        }
        Sound.playCrystalUnlock();
        setHelpText(`[OVERDRIVE] ${char.name} unleashes ${char.limitName}: ${char.limitDesc}`);
      }
    });

    // Workspace Header & Body Delegation
    const wsPanel = document.querySelector('.workspace-panel');
    wsPanel.addEventListener('click', (e) => {
      // Optimize / Clear Relics
      if (e.target.closest('#btn-optimize-gear')) {
        optimizeCharacterGear();
        return;
      }
      if (e.target.closest('#btn-clear-optional')) {
        const char = getChar();
        ['lhand', 'head', 'acc1', 'acc2'].forEach((s) => {
          if (char.equipped[s]) {
            addArmoryItem(char.equipped[s]);
            char.equipped[s] = null;
          }
        });
        Sound.playCancel();
        refreshAll(`Returned ${char.name}’s optional headgear, off-hand, and relics to the Armory.`);
        return;
      }

      // Materia Socket Clicked
      const sockBtn = e.target.closest('[data-socket-slot]');
      if (sockBtn) {
        e.stopPropagation();
        state.equipContext = {
          mode: 'materia',
          slotId: sockBtn.getAttribute('data-socket-slot'),
          socketIndex: Number(sockBtn.getAttribute('data-socket-idx'))
        };
        Sound.playCursor();
        renderEquipWorkspace();
        return;
      }

      // Equipment Slot Clicked
      const slotBtn = e.target.closest('[data-equip-slot]');
      if (slotBtn) {
        state.equipContext = {
          mode: 'gear',
          slotId: slotBtn.getAttribute('data-equip-slot'),
          socketIndex: 0
        };
        Sound.playCursor();
        renderEquipWorkspace();
        return;
      }

      // Back to Gear Drawer
      if (e.target.closest('#back-to-gear-btn')) {
        state.equipContext.mode = 'gear';
        Sound.playCancel();
        renderEquipWorkspace();
        return;
      }

      // Choose Gear from Armory
      const gearRow = e.target.closest('[data-choose-gear]');
      if (gearRow) {
        const itemId = gearRow.getAttribute('data-choose-gear');
        const slotId = gearRow.getAttribute('data-gear-slot');
        equipGearItem(slotId, itemId);
        return;
      }

      // Choose Materia from Vault
      const matRow = e.target.closest('[data-choose-materia]');
      if (matRow) {
        socketMateriaOrb(matRow.getAttribute('data-choose-materia'));
        return;
      }

      // Ability Filters & Field Cast
      const abFilter = e.target.closest('[data-ab-filter]');
      if (abFilter) {
        state.abilityFilter = abFilter.getAttribute('data-ab-filter');
        Sound.playCursor();
        renderAbilitiesWorkspace();
        return;
      }

      const castBtn = e.target.closest('[data-cast-spell]');
      if (castBtn) {
        const spellId = castBtn.getAttribute('data-cast-spell');
        const ab = (state._currentAbilitiesList || []).find((a) => a.id === spellId);
        const char = getChar();
        if (!ab) return;
        if (char.mp < ab.mp) {
          Sound.playError();
          setHelpText(`Insufficient MP to cast ${ab.name} (${ab.mp} MP required).`);
          return;
        }
        state.targetAction = {
          kind: 'spell',
          sourceCharId: char.id,
          ability: ab,
          label: ab.name
        };
        Sound.playConfirm();
        renderPartyRoster();
        setHelpText(`Select a party member on the left to receive ${ab.name} (Press ESC to cancel).`);
        return;
      }

      // Crystarium Constellation Node Selection & Unlocking
      const nodeGroup = e.target.closest('[data-cryst-node]');
      if (nodeGroup) {
        const nid = nodeGroup.getAttribute('data-cryst-node');
        state.selectedNodeId = nid;
        Sound.playCursor();
        renderCrystariumWorkspace();
        // Preview stat impact if not yet unlocked
        const char = getChar();
        if (!char.unlockedNodes.includes(nid)) {
          updateHoverStatPreview({ unlockedNodes: [...char.unlockedNodes, nid] });
        }
        return;
      }

      if (e.target.closest('#unlock-cryst-btn')) {
        const char = getChar();
        const node = (char.constellation || []).find((n) => n.id === state.selectedNodeId);
        if (!node || char.unlockedNodes.includes(node.id) || char.cp < node.cost) return;
        const prevStats = computeStats(char);
        const wasFullHp = char.hp >= prevStats.maxHp;
        const wasFullMp = char.mp >= prevStats.maxMp;
        char.cp -= node.cost;
        char.unlockedNodes.push(node.id);
        const nextStats = computeStats(char);
        if (wasFullHp) char.hp = nextStats.maxHp;
        if (wasFullMp) char.mp = nextStats.maxMp;
        Sound.playCrystalUnlock();
        refreshAll(`Awakened Astral Node [${node.label}] for ${char.name}!`);
        spawnFloatingPopup(document.getElementById('hero-portrait-frame'), `✦ ${node.label}`, '#fde047');
        return;
      }

      if (e.target.closest('#reset-crystarium-btn')) {
        const char = getChar();
        let refunded = 0;
        char.unlockedNodes.forEach((nid) => {
          const nd = char.constellation.find((n) => n.id === nid);
          if (nd && nd.cost > 0) refunded += nd.cost;
        });
        char.unlockedNodes = ['n0'];
        char.cp += refunded;
        const nextStats = computeStats(char);
        char.hp = Math.min(char.hp, nextStats.maxHp);
        char.mp = Math.min(char.mp, nextStats.maxMp);
        Sound.playCancel();
        refreshAll(`Reset ${char.name}’s Crystarium back to Core (${char.cp} CP available to allocate).`);
        return;
      }

      // Items Filter & Use Item
      const itmFilter = e.target.closest('[data-itm-filter]');
      if (itmFilter) {
        state.itemFilter = itmFilter.getAttribute('data-itm-filter');
        Sound.playCursor();
        renderItemsWorkspace();
        return;
      }

      const itemRow = e.target.closest('[data-use-item]');
      if (itemRow) {
        const itemId = itemRow.getAttribute('data-use-item');
        const itm = state.items.find((i) => i.id === itemId);
        if (!itm) return;
        if (itm.cat === 'key') {
          Sound.playCursor();
          setHelpText(`${itm.name} — ${itm.desc}`);
          return;
        }
        state.targetAction = {
          kind: 'item',
          itemId: itm.id,
          label: itm.name
        };
        Sound.playConfirm();
        renderPartyRoster();
        setHelpText(`Select a party member on the left to use ${itm.name} (Press ESC to cancel).`);
      }
    });

    // Contextual Help & Live Stat Diff Hover Delegation
    document.body.addEventListener('mouseover', (e) => {
      const helpNode = e.target.closest('[data-help]');
      if (helpNode) {
        setHelpText(helpNode.getAttribute('data-help'));
      }

      // Hover Preview on Armory Gear Rows
      const gearRow = e.target.closest('[data-choose-gear]');
      if (gearRow) {
        const itemId = gearRow.getAttribute('data-choose-gear');
        const slotId = gearRow.getAttribute('data-gear-slot');
        const nextEquip = { [slotId]: itemId === '__UNEQUIP__' ? null : itemId };
        updateHoverStatPreview({ equipped: nextEquip });
        return;
      }

      // Hover Preview on Materia Vault Rows
      const matRow = e.target.closest('[data-choose-materia]');
      if (matRow) {
        const matId = matRow.getAttribute('data-choose-materia');
        const char = getChar();
        const { slotId, socketIndex } = state.equipContext;
        const copyArr = [...(char.equippedMateria[slotId] || [])];
        copyArr[socketIndex] = matId === '__REMOVE__' ? null : matId;
        updateHoverStatPreview({ equippedMateria: { [slotId]: copyArr } });
        return;
      }

      // Hover Preview on Crystarium Star Node
      const crystNode = e.target.closest('[data-cryst-node]');
      if (crystNode) {
        const nid = crystNode.getAttribute('data-cryst-node');
        const char = getChar();
        if (!char.unlockedNodes.includes(nid)) {
          updateHoverStatPreview({ unlockedNodes: [...char.unlockedNodes, nid] });
          return;
        }
      }
    });

    wsPanel.addEventListener('mouseleave', () => {
      if (state.previewOverride) {
        updateHoverStatPreview(null);
      }
    });

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.targetAction) {
        state.targetAction = null;
        Sound.playCancel();
        renderPartyRoster();
        setHelpText('Cancelled party targeting.');
        return;
      }

      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const member = state.party[idx];
        if (member) {
          if (state.targetAction) {
            applyTargetAction(member.id);
          } else if (member.id !== state.selectedCharId) {
            state.selectedCharId = member.id;
            state.equipContext = { mode: 'gear', slotId: 'rhand', socketIndex: 0 };
            Sound.playCursor();
            refreshAll(`Switched to ${member.name} — Lv.${member.level} ${member.title}.`);
          }
        }
        return;
      }

      if (e.key.toLowerCase() === 'q' || e.key.toLowerCase() === 'e') {
        const curIdx = state.party.findIndex((p) => p.id === state.selectedCharId);
        const step = e.key.toLowerCase() === 'e' ? 1 : -1;
        const nextMember = state.party[(curIdx + step + state.party.length) % state.party.length];
        if (nextMember) {
          state.selectedCharId = nextMember.id;
          state.equipContext = { mode: 'gear', slotId: 'rhand', socketIndex: 0 };
          Sound.playCursor();
          refreshAll(`Switched to ${nextMember.name} — Lv.${nextMember.level} ${nextMember.title}.`);
        }
        return;
      }

      const tabsOrder = ['equip', 'status', 'abilities', 'crystarium', 'items'];
      if (e.key === ']' || e.key === '[') {
        const curIdx = tabsOrder.indexOf(state.activeTab);
        const nextIdx = (curIdx + (e.key === ']' ? 1 : -1) + tabsOrder.length) % tabsOrder.length;
        state.activeTab = tabsOrder[nextIdx];
        state.targetAction = null;
        Sound.playConfirm();
        refreshAll();
        return;
      }

      if (e.key.toLowerCase() === 'r') {
        const char = getChar();
        char.row = char.row === 'front' ? 'back' : 'front';
        Sound.playConfirm();
        refreshAll(`${char.name} switched to ${char.row.toUpperCase()} ROW.`);
        return;
      }

      if (e.key.toLowerCase() === 'm') {
        document.getElementById('sfx-toggle').click();
      }
    });
  }

  // =========================================================================
  // LIVE PLAYTIME CLOCK & LIFESTREAM AETHER PARTICLE CANVAS
  // =========================================================================
  function startPlaytimeClock() {
    const clockEl = document.getElementById('clock-display');
    setInterval(() => {
      state.playSeconds += 1;
      const hrs = String(Math.floor(state.playSeconds / 3600)).padStart(2, '0');
      const mins = String(Math.floor((state.playSeconds % 3600) / 60)).padStart(2, '0');
      const secs = String(state.playSeconds % 60).padStart(2, '0');
      if (clockEl) clockEl.textContent = `${hrs}:${mins}:${secs}`;
    }, 1000);
  }

  function initAetherCanvas() {
    const canvas = document.getElementById('aether-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const motes = Array.from({ length: 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.9 + 0.6,
      vy: -(Math.random() * 0.28 + 0.08),
      vx: (Math.random() - 0.5) * 0.16,
      alpha: Math.random() * 0.55 + 0.15,
      gold: Math.random() > 0.68
    }));

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      motes.forEach((m) => {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.gold
          ? `rgba(246, 211, 121, ${m.alpha})`
          : `rgba(103, 232, 249, ${m.alpha})`;
        ctx.fill();

        if (!prefersReduced) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -10) {
            m.y = height + 10;
            m.x = Math.random() * width;
          }
          if (m.x < -10) m.x = width + 10;
          if (m.x > width + 10) m.x = -10;
        }
      });

      if (!prefersReduced) {
        requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  function init() {
    bindEvents();
    refreshAll();
    startPlaytimeClock();
    initAetherCanvas();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

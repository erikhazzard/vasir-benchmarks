/**
 * FINAL FANTASY: AETHERIA — Interactive RPG Character Screen Controller
 */
(function () {
  const {
    ELEMENTS,
    SLOT_META,
    STAT_DESCRIPTIONS,
    EQUIPMENT_CATALOG,
    MATERIA_CATALOG,
    buildInitializedState,
    computeCharacterStats,
    scoreEquipmentForChar
  } = window.FFData;

  const { GLOVE_SVG, ELEMENT_ICONS, SLOT_ICONS, renderPortrait } = window.FFPortraits;
  const audio = window.FFAudio;

  // Application State
  const state = buildInitializedState();
  let toastTimer = null;
  let limitTimer = null;
  let activeCastSpell = null;
  const floatingTexts = {}; // charId -> [{ text, isDmg, id }]

  // DOM References
  const dom = {
    tabs: Array.from(document.querySelectorAll('.ff-tab')),
    partyList: document.getElementById('party-list'),
    heroStage: document.getElementById('hero-stage-content'),
    detailStage: document.getElementById('detail-stage-content'),
    helpText: document.getElementById('help-text'),
    clock: document.getElementById('playtime-clock'),
    gil: document.getElementById('gil-amount'),
    sfxToggle: document.getElementById('sfx-toggle'),
    btnRow: document.getElementById('btn-toggle-row'),
    btnRest: document.getElementById('btn-rest-crystal'),
    btnSkirmish: document.getElementById('btn-skirmish'),
    castModal: document.getElementById('cast-modal'),
    castModalTitle: document.getElementById('cast-modal-title'),
    castModalBody: document.getElementById('cast-modal-body'),
    castModalClose: document.getElementById('cast-modal-close'),
    limitBanner: document.getElementById('limit-banner'),
    limitTitle: document.getElementById('limit-banner-title'),
    limitSub: document.getElementById('limit-banner-sub'),
    toast: document.getElementById('ff-toast')
  };

  function getSelectedChar() {
    return state.characters.find((c) => c.id === state.selectedCharId) || state.characters[0];
  }

  function formatNumber(n) {
    return Number(n).toLocaleString('en-US');
  }

  function formatPlaytime(totalSec) {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function setHelp(msg) {
    if (msg) dom.helpText.textContent = msg;
  }

  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2400);
  }

  function spawnFloat(charId, text, isDmg = false) {
    if (!floatingTexts[charId]) floatingTexts[charId] = [];
    const id = `${Date.now()}_${Math.random()}`;
    floatingTexts[charId].push({ id, text, isDmg });
    renderPartyRail();
    setTimeout(() => {
      floatingTexts[charId] = (floatingTexts[charId] || []).filter((x) => x.id !== id);
    }, 1200);
  }

  function computePreviewContext(char) {
    const base = computeCharacterStats(char);
    let preview = null;

    if (state.activeTab === 'equip' && state.hoveredEquipId !== null) {
      preview = computeCharacterStats(char, {
        equipSlot: state.selectedEquipSlot,
        equipItemId: state.hoveredEquipId === '__REMOVE__' ? null : state.hoveredEquipId
      });
    } else if (state.activeTab === 'materia' && state.selectedMateriaTarget && state.hoveredMateriaId !== null) {
      preview = computeCharacterStats(char, {
        materiaPatch: {
          container: state.selectedMateriaTarget.container,
          index: state.selectedMateriaTarget.index,
          materiaId: state.hoveredMateriaId === '__REMOVE__' ? null : state.hoveredMateriaId
        }
      });
    }

    return { base, preview };
  }

  /* ==========================================================================
     RENDER: TOP TABS & PARTY ROSTER
     ========================================================================== */
  function initTabCursors() {
    dom.tabs.forEach((btn) => {
      const cur = btn.querySelector('.tab-cursor');
      if (cur) cur.innerHTML = GLOVE_SVG;
    });
  }

  function renderTabs() {
    dom.tabs.forEach((btn) => {
      const active = btn.dataset.tab === state.activeTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function renderPartyRail() {
    dom.partyList.innerHTML = state.characters
      .map((char) => {
        const stats = computeCharacterStats(char);
        const clampedHp = Math.min(char.hp, stats.maxHp);
        const clampedMp = Math.min(char.mp, stats.maxMp);
        const hpPct = Math.max(0, Math.min(100, (clampedHp / stats.maxHp) * 100));
        const mpPct = Math.max(0, Math.min(100, (clampedMp / stats.maxMp) * 100));
        const hpState = hpPct <= 25 ? 'is-crit' : hpPct <= 50 ? 'is-warn' : '';
        const isSelected = char.id === state.selectedCharId;
        const limitReady = char.limit.gauge >= 100;

        const statusHtml = (char.statuses || [])
          .slice(0, 2)
          .map((st) => {
            const cls = st === 'Haste' ? 'is-haste' : st === 'Regen' ? 'is-regen' : '';
            return `<span class="status-dot ${cls}">${st.slice(0, 3).toUpperCase()}</span>`;
          })
          .join('');

        const floatsHtml = (floatingTexts[char.id] || [])
          .map((f) => `<span class="heal-float ${f.isDmg ? 'is-dmg' : ''}">${f.text}</span>`)
          .join('');

        return `
          <button
            class="party-card ${char.row === 'back' ? 'is-back-row' : 'is-front-row'} ${isSelected ? 'is-selected' : ''}"
            type="button"
            role="option"
            aria-selected="${isSelected}"
            data-char-id="${char.id}"
          >
            <span class="party-card-cursor">${GLOVE_SVG}</span>
            ${floatsHtml}
            <div class="party-avatar">
              ${renderPortrait(char.id, true)}
              <span class="party-row-pill">${char.row === 'front' ? 'FRT' : 'BCK'}</span>
            </div>
            <div class="party-card-info">
              <div class="party-name-row">
                <span class="party-name">${char.name}</span>
                <span class="party-lv tabular">Lv.${char.level}</span>
              </div>
              <div class="party-job-line">
                <span>${char.job}</span>
                <span class="party-statuses">${statusHtml}</span>
              </div>
              <div class="mini-gauge-row">
                <span class="mini-gauge-label">HP</span>
                <div class="gauge-track"><div class="gauge-fill hp ${hpState}" style="width:${hpPct.toFixed(1)}%"></div></div>
                <span class="mini-gauge-val tabular ${hpPct <= 25 ? 'is-crit' : hpPct <= 50 ? 'is-low' : ''}">${formatNumber(clampedHp)}</span>
              </div>
              <div class="mini-gauge-row">
                <span class="mini-gauge-label">MP</span>
                <div class="gauge-track"><div class="gauge-fill mp" style="width:${mpPct.toFixed(1)}%"></div></div>
                <span class="mini-gauge-val tabular">${formatNumber(clampedMp)}</span>
              </div>
              <div class="mini-limit-sliver" title="Limit Break: ${char.limit.gauge}%">
                <div class="gauge-fill limit ${limitReady ? 'is-ready' : ''}" style="width:${char.limit.gauge}%"></div>
              </div>
            </div>
          </button>`;
      })
      .join('');
  }

  /* ==========================================================================
     RENDER: CENTER HERO SHOWCASE & LIVE COMBAT STRIP
     ========================================================================== */
  function renderHeroStage() {
    const char = getSelectedChar();
    const { base, preview } = computePreviewContext(char);
    const active = preview || base;

    const hp = Math.min(char.hp, base.maxHp);
    const mp = Math.min(char.mp, base.maxMp);
    const hpPct = Math.max(0, Math.min(100, (hp / active.maxHp) * 100));
    const mpPct = Math.max(0, Math.min(100, (mp / active.maxMp) * 100));
    const hpState = hpPct <= 25 ? 'is-crit' : hpPct <= 50 ? 'is-warn' : '';

    const expRemaining = Math.max(0, char.nextExp - char.exp);
    const expPct = Math.min(100, Math.round((char.exp / char.nextExp) * 100));
    const limitReady = char.limit.gauge >= 100;

    const hpMaxDelta = preview ? preview.maxHp - base.maxHp : 0;
    const mpMaxDelta = preview ? preview.maxMp - base.maxMp : 0;

    const stars = '★'.repeat(char.jobStars) + '☆'.repeat(5 - char.jobStars);

    const combatItems = [
      { key: 'ATK', val: active.combat.atk, baseVal: base.combat.atk, suffix: '' },
      { key: 'DEF', val: active.combat.def, baseVal: base.combat.def, suffix: '' },
      { key: 'MAG', val: active.combat.magAtk, baseVal: base.combat.magAtk, suffix: '' },
      { key: 'MDF', val: active.combat.magDef, baseVal: base.combat.magDef, suffix: '' },
      { key: 'EVA', val: active.combat.eva, baseVal: base.combat.eva, suffix: '%' },
      { key: 'CRIT', val: active.combat.crit, baseVal: base.combat.crit, suffix: '%' }
    ];

    const combatStripHtml = combatItems
      .map((item) => {
        const diff = preview ? item.val - item.baseVal : 0;
        const cls = diff > 0 ? 'has-up' : diff < 0 ? 'has-down' : '';
        const deltaHtml =
          diff > 0
            ? `<span class="combat-delta delta-up">▲+${diff}${item.suffix}</span>`
            : diff < 0
            ? `<span class="combat-delta delta-down">▼${diff}${item.suffix}</span>`
            : `<span class="combat-delta"></span>`;
        return `
          <div class="combat-cell ${cls}">
            <span class="combat-key">${item.key}</span>
            <span class="combat-val tabular">${item.val}${item.suffix}</span>
            ${deltaHtml}
          </div>`;
      })
      .join('');

    dom.heroStage.innerHTML = `
      <div class="hero-portrait-frame">
        <div class="hero-top-overlay">
          <div class="hero-job-pill">
            <span class="hero-job-main">${char.job.toUpperCase()}</span>
            <span class="hero-job-sub">
              <span>Sub: ${char.subJob}</span>
              <span class="job-stars" title="Job Mastery Rank">${stars}</span>
            </span>
          </div>
          <button
            class="hero-row-badge ${char.row === 'back' ? 'is-back' : ''}"
            type="button"
            data-action="toggle-row"
            title="Click to switch Front / Back Row (R)"
          >
            <span>${char.row === 'front' ? '⚔ FRONT ROW' : '◈ BACK ROW'}</span>
          </button>
        </div>

        ${renderPortrait(char.id, false)}

        <div class="hero-nameplate">
          <div>
            <h2 class="hero-name">${char.name}</h2>
            <div class="hero-title">${char.title}</div>
          </div>
          <div class="hero-level-box">
            <div class="hero-lv-label">LEVEL</div>
            <div class="hero-lv-num tabular">${char.level}</div>
          </div>
        </div>
      </div>

      <div class="hero-vitals">
        <div class="vital-row">
          <div class="vital-head">
            <span class="vital-label">HP</span>
            <span class="vital-numbers tabular">
              <span>${formatNumber(hp)}</span><span class="slash">/</span>
              <span class="max ${hpMaxDelta > 0 ? 'delta-up' : hpMaxDelta < 0 ? 'delta-down' : ''}">
                ${formatNumber(active.maxHp)}${hpMaxDelta !== 0 ? ` (${hpMaxDelta > 0 ? '+' : ''}${hpMaxDelta})` : ''}
              </span>
            </span>
          </div>
          <div class="gauge-track vital-bar-lg">
            <div class="gauge-fill hp ${hpState}" style="width:${hpPct.toFixed(1)}%"></div>
          </div>
        </div>

        <div class="vital-row">
          <div class="vital-head">
            <span class="vital-label">MP</span>
            <span class="vital-numbers tabular">
              <span>${formatNumber(mp)}</span><span class="slash">/</span>
              <span class="max ${mpMaxDelta > 0 ? 'delta-up' : mpMaxDelta < 0 ? 'delta-down' : ''}">
                ${formatNumber(active.maxMp)}${mpMaxDelta !== 0 ? ` (${mpMaxDelta > 0 ? '+' : ''}${mpMaxDelta})` : ''}
              </span>
            </span>
          </div>
          <div class="gauge-track vital-bar-lg">
            <div class="gauge-fill mp" style="width:${mpPct.toFixed(1)}%"></div>
          </div>
        </div>

        <div class="vital-split">
          <div
            class="limit-trigger ${limitReady ? 'is-ready' : ''}"
            data-action="trigger-limit"
            role="button"
            tabindex="0"
            title="${limitReady ? 'Click to unleash Limit Break preview!' : 'Limit charges during combat skirmishes'}"
          >
            <div class="vital-head" style="margin-bottom:4px">
              <span class="vital-label" style="font-size:10.5px">${char.limit.tier}</span>
              <span class="limit-status-tag">${limitReady ? '★ READY!' : `${char.limit.gauge}%`}</span>
            </div>
            <div class="gauge-track">
              <div class="gauge-fill limit ${limitReady ? 'is-ready' : ''}" style="width:${char.limit.gauge}%"></div>
            </div>
          </div>

          <div class="exp-box">
            <div class="vital-head" style="margin-bottom:4px">
              <span class="vital-label" style="font-size:10.5px">NEXT LV</span>
              <span class="mini-gauge-val tabular">${formatNumber(expRemaining)} EXP</span>
            </div>
            <div class="gauge-track">
              <div class="gauge-fill exp" style="width:${expPct}%"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="combat-strip" aria-label="Combat Ratings">
        ${combatStripHtml}
      </div>
    `;
  }

  /* ==========================================================================
     RENDER: RIGHT PANEL — TAB 1: STATUS
     ========================================================================== */
  function renderStatusTab(char) {
    const stats = computeCharacterStats(char);
    const attrOrder = ['STR', 'VIT', 'MAG', 'SPR', 'AGI', 'LCK'];

    const attrsHtml = attrOrder
      .map((k) => {
        const baseVal = stats.baseAttrs[k];
        const bonusVal = stats.bonusAttrs[k];
        const total = stats.totalAttrs[k];
        const basePct = Math.min(100, (baseVal / 150) * 100);
        const bonusPct = Math.min(100 - basePct, (Math.max(0, bonusVal) / 150) * 100);

        return `
          <div class="attr-row" data-help="${STAT_DESCRIPTIONS[k]}">
            <span class="attr-key">${k}</span>
            <div class="attr-bar-track">
              <div class="attr-bar-base" style="width:${basePct.toFixed(1)}%"></div>
              ${bonusPct > 0 ? `<div class="attr-bar-bonus" style="width:${bonusPct.toFixed(1)}%"></div>` : ''}
            </div>
            <span class="attr-val tabular">
              ${total}${bonusVal > 0 ? `<span class="attr-bonus-tag">+${bonusVal}</span>` : ''}
            </span>
          </div>`;
      })
      .join('');

    const affinitiesHtml = ELEMENTS.map((el) => {
      const rank = stats.affinities[el.id] || 'normal';
      const labelMap = { absorb: 'ABSORB', null: 'NULL', resist: 'HALF', normal: '—', weak: 'WEAK' };
      return `
        <div class="affinity-cell" data-help="${el.name} Elemental Affinity: ${labelMap[rank]}">
          <span class="affinity-left">
            <span class="el-icon">${ELEMENT_ICONS[el.id]}</span>
            <span class="el-name">${el.name}</span>
          </span>
          <span class="aff-tag ${rank}">${labelMap[rank]}</span>
        </div>`;
    }).join('');

    const infusedText =
      stats.infusedElements.length > 0
        ? stats.infusedElements.map((e) => e.toUpperCase()).join(' / ')
        : 'Non-Elemental';

    const synergiesHtml =
      stats.synergies.length > 0
        ? stats.synergies
            .map((syn) => `<span class="synergy-pill">✦ ${syn.label}</span>`)
            .join('')
        : `<span class="sub-heading-meta">No active linked Materia pairs — link Support + Magic in the Materia tab.</span>`;

    const activeStatuses = (char.statuses || []).length > 0 ? char.statuses.join(' · ') : 'Healthy';

    const loadoutChipsHtml = SLOT_META.map((s) => {
      const it = char.equipment[s.id] ? EQUIPMENT_CATALOG[char.equipment[s.id]] : null;
      return `
        <button
          class="loadout-chip"
          type="button"
          data-jump-equip="${s.id}"
          data-help="${it ? `${it.name} — ${it.perk} (Click to manage in Equip)` : `Empty ${s.label} slot (Click to equip gear)`}"
        >
          <span class="slot-icon" style="width:22px;height:22px;flex-shrink:0">${SLOT_ICONS[s.id]}</span>
          <div class="loadout-chip-text">
            <div class="loadout-chip-slot">${s.short}</div>
            <div class="loadout-chip-name">${it ? it.name : '— Empty —'}</div>
          </div>
        </button>`;
    }).join('');

    const activePerks = SLOT_META.map((s) => (char.equipment[s.id] ? EQUIPMENT_CATALOG[char.equipment[s.id]] : null))
      .filter((it) => it && it.perk)
      .slice(0, 4)
      .map((it) => {
        const [title, ...rest] = it.perk.split(':');
        return `<div class="perk-item"><strong>${title}:</strong>${rest.join(':')}</div>`;
      })
      .join('');

    return `
      <div class="panel-header">
        <div class="panel-title-group">
          <span class="panel-ornament">◆</span>
          <h2 class="panel-title">CHARACTER STATUS &amp; AFFINITIES</h2>
        </div>
        <span class="panel-badge">ATB SPD ${stats.combat.atbSpeed}</span>
      </div>

      <div class="detail-scroll">
        <div class="status-grid-2">
          <div class="sub-section">
            <div class="sub-heading">
              <span class="sub-heading-title">❖ CORE ATTRIBUTES</span>
              <span class="sub-heading-meta">Base + Gear/Materia</span>
            </div>
            <div class="attr-list">${attrsHtml}</div>
          </div>

          <div class="sub-section">
            <div class="sub-heading">
              <span class="sub-heading-title">❖ BATTLE PROFILE</span>
              <span class="sub-heading-meta">${char.row === 'front' ? 'Front Row' : 'Back Row'}</span>
            </div>
            <div class="profile-kv-list">
              <div class="profile-kv" data-help="Weapon elemental infusion combines innate weapon element with linked Elemental Materia.">
                <span class="profile-kv-label">Weapon Affinity</span>
                <span class="profile-kv-val" style="color:var(--crystal-ice)">${infusedText}</span>
              </div>
              <div class="profile-kv" data-help="Formation position modifies melee physical Attack and physical damage taken.">
                <span class="profile-kv-label">Row Modifier</span>
                <span class="profile-kv-val">${
                  char.row === 'back'
                    ? stats.isRangedWeapon
                      ? 'Ranged 100% / DEF +25%'
                      : 'ATK -22% / DEF +25%'
                    : 'Full Melee 100%'
                }</span>
              </div>
              <div class="profile-kv">
                <span class="profile-kv-label">Active Boons</span>
                <span class="profile-kv-val" style="color:var(--gold-bright)">${activeStatuses}</span>
              </div>
              <div class="profile-kv">
                <span class="profile-kv-label">Total EXP</span>
                <span class="profile-kv-val tabular">${formatNumber(char.exp)}</span>
              </div>
            </div>
            <div class="synergy-chips">${synergiesHtml}</div>
          </div>
        </div>

        <div class="sub-section">
          <div class="sub-heading">
            <span class="sub-heading-title">❖ ELEMENTAL AFFINITIES</span>
            <span class="sub-heading-meta">Modified by Armor, Accessories &amp; Linked Materia</span>
          </div>
          <div class="affinity-grid">${affinitiesHtml}</div>
        </div>

        <div class="sub-section">
          <div class="sub-heading">
            <span class="sub-heading-title">❖ EQUIPPED LOADOUT &amp; PASSIVE TRAITS</span>
            <span class="sub-heading-meta">Click any slot to customize in Equip</span>
          </div>
          <div class="status-loadout-grid">${loadoutChipsHtml}</div>
          <div class="perks-list">${activePerks || '<div class="sub-heading-meta">Equip gear to activate passive traits.</div>'}</div>
        </div>

        <div class="sub-section lore-card">
          <div>
            <div class="sub-heading">
              <span class="sub-heading-title">❖ CHRONICLE BIOGRAPHY</span>
              <span class="sub-heading-meta">${char.job}</span>
            </div>
            <p class="lore-quote">“${char.bio}”</p>
          </div>
          <div class="limit-detail-box">
            <div class="limit-detail-title">
              <span>${char.limit.name}</span>
              <span>${char.limit.gauge}%</span>
            </div>
            <p class="limit-detail-desc">${char.limit.desc}</p>
          </div>
        </div>
      </div>
    `;
  }

  /* ==========================================================================
     RENDER: RIGHT PANEL — TAB 2: EQUIP
     ========================================================================== */
  function renderMiniSockets(sockets) {
    if (!sockets || sockets.length === 0) return '';
    return `<div class="slot-sockets-mini">${sockets
      .map((grp) => {
        if (grp.length === 2) {
          return `<span class="mini-link-pair"><span class="mini-orb"></span><span class="mini-link-bar"></span><span class="mini-orb"></span></span>`;
        }
        return `<span class="mini-orb"></span>`;
      })
      .join('')}</div>`;
  }

  function renderEquipTab(char) {
    const selectedSlot = state.selectedEquipSlot || 'weapon';
    const currentItemId = char.equipment[selectedSlot];
    const currentItem = currentItemId ? EQUIPMENT_CATALOG[currentItemId] : null;
    const isAccSlot = selectedSlot === 'acc1' || selectedSlot === 'acc2';
    const slotKeyForCatalog = isAccSlot ? 'acc' : selectedSlot;

    // Compatible items from unequipped party inventory
    const availableIds = state.inventory.filter((id) => {
      const it = EQUIPMENT_CATALOG[id];
      if (!it || it.slot !== slotKeyForCatalog) return false;
      return it.archetypes.includes(char.archetype);
    });

    const slotsHtml = SLOT_META.map((s) => {
      const eqId = char.equipment[s.id];
      const item = eqId ? EQUIPMENT_CATALOG[eqId] : null;
      const isSelected = s.id === selectedSlot;
      return `
        <button
          class="slot-row ${isSelected ? 'is-selected' : ''}"
          type="button"
          data-equip-slot="${s.id}"
          data-help="${item ? `${item.name} — ${item.perk}` : `Empty ${s.label} slot. Select an item on the right to equip.`}"
        >
          <span class="slot-icon">${SLOT_ICONS[s.id]}</span>
          <div>
            <div class="slot-meta-top">
              <span class="slot-label-tag">${s.label}</span>
              ${item ? `<span class="rarity-pill ${item.rarity}">${item.rarity}</span>` : ''}
            </div>
            ${
              item
                ? `<div class="slot-item-name">${item.name}</div>`
                : `<div class="slot-item-empty">— Unequipped —</div>`
            }
          </div>
          <div>${item ? renderMiniSockets(item.sockets) : ''}</div>
        </button>`;
    }).join('');

    const invRows = [];
    if (currentItem) {
      invRows.push(`
        <button
          class="inv-row is-equipped"
          type="button"
          data-equip-action="remove"
          data-hover-equip="__REMOVE__"
          data-help="Remove ${currentItem.name} and return it to the Party Inventory."
        >
          <span class="slot-icon" style="color:#fb7185">✕</span>
          <div>
            <div class="slot-meta-top">
              <span class="slot-label-tag">CURRENTLY EQUIPPED</span>
            </div>
            <div class="slot-item-name">Remove ${currentItem.name}</div>
          </div>
          <span class="rarity-pill" style="color:#fda4af">UNEQUIP</span>
        </button>`);
    }

    availableIds.forEach((id) => {
      const it = EQUIPMENT_CATALOG[id];
      invRows.push(`
        <button
          class="inv-row"
          type="button"
          data-equip-item="${id}"
          data-hover-equip="${id}"
          data-help="${it.desc} (${it.perk})"
        >
          <span class="slot-icon">${SLOT_ICONS[selectedSlot]}</span>
          <div>
            <div class="slot-meta-top">
              <span class="rarity-pill ${it.rarity}">${it.rarity}</span>
              ${it.element ? `<span class="slot-label-tag" style="color:var(--crystal-ice)">${it.element.toUpperCase()}</span>` : ''}
            </div>
            <div class="slot-item-name">${it.name}</div>
          </div>
          <div>${renderMiniSockets(it.sockets)}</div>
        </button>`);
    });

    if (availableIds.length === 0) {
      invRows.push(
        `<div class="sub-heading-meta" style="padding:12px 8px; text-align:center;">No other ${char.job}-compatible gear in inventory for this slot. Try unequipping gear from another party member or click OPTIMIZE.</div>`
      );
    }

    // Comparison Preview Box
    const { base, preview } = computePreviewContext(char);
    const inspectedItem =
      state.hoveredEquipId && state.hoveredEquipId !== '__REMOVE__'
        ? EQUIPMENT_CATALOG[state.hoveredEquipId]
        : currentItem;

    const deltaKeys = [
      { label: 'HP', cur: base.maxHp, nxt: preview ? preview.maxHp : base.maxHp },
      { label: 'MP', cur: base.maxMp, nxt: preview ? preview.maxMp : base.maxMp },
      { label: 'ATK', cur: base.combat.atk, nxt: preview ? preview.combat.atk : base.combat.atk },
      { label: 'DEF', cur: base.combat.def, nxt: preview ? preview.combat.def : base.combat.def },
      { label: 'MAG', cur: base.combat.magAtk, nxt: preview ? preview.combat.magAtk : base.combat.magAtk },
      { label: 'MDF', cur: base.combat.magDef, nxt: preview ? preview.combat.magDef : base.combat.magDef },
      { label: 'EVA', cur: base.combat.eva, nxt: preview ? preview.combat.eva : base.combat.eva },
      { label: 'CRIT', cur: base.combat.crit, nxt: preview ? preview.combat.crit : base.combat.crit }
    ];

    const deltaChips = preview
      ? deltaKeys
          .filter((d) => d.nxt !== d.cur)
          .map((d) => {
            const diff = d.nxt - d.cur;
            return `<span class="delta-chip ${diff > 0 ? 'up' : 'down'}">${d.label} ${d.cur} → ${d.nxt} (${diff > 0 ? '+' : ''}${diff})</span>`;
          })
          .join('') || `<span class="sub-heading-meta">No net combat stat change.</span>`
      : `<span class="sub-heading-meta">Hover an item in the armory list to preview live stat changes before equipping.</span>`;

    return `
      <div class="panel-header">
        <div class="panel-title-group">
          <span class="panel-ornament">◆</span>
          <h2 class="panel-title">EQUIPMENT &amp; ARMORY</h2>
        </div>
        <div class="equip-toolbar">
          <button class="ff-cmd-btn is-crystal" type="button" data-action="optimize-gear" title="Auto-equip highest-rated gear for ${char.job}">✦ OPTIMIZE</button>
          <button class="ff-cmd-btn is-subtle" type="button" data-action="strip-gear" title="Unequip all gear into Party Inventory">REMOVE ALL</button>
        </div>
      </div>

      <div class="detail-scroll">
        <div class="equip-split">
          <div class="sub-section">
            <div class="sub-heading">
              <span class="sub-heading-title">❖ EQUIPPED SLOTS</span>
              <span class="sub-heading-meta">Click a slot</span>
            </div>
            <div class="slot-list">${slotsHtml}</div>
          </div>

          <div class="sub-section">
            <div class="sub-heading">
              <span class="sub-heading-title">❖ COMPATIBLE ARMORY</span>
              <span class="sub-heading-meta">${SLOT_META.find((x) => x.id === selectedSlot).label}</span>
            </div>
            <div class="inv-list">${invRows.join('')}</div>
          </div>
        </div>

        <div class="equip-compare-box">
          <div class="compare-head">
            <span class="compare-title">${inspectedItem ? inspectedItem.name : 'No Gear Selected'}</span>
            ${inspectedItem ? `<span class="rarity-pill ${inspectedItem.rarity}">${inspectedItem.rarity}</span>` : ''}
          </div>
          ${inspectedItem ? `<div class="compare-perk">✦ ${inspectedItem.perk}</div>` : ''}
          <div class="compare-deltas">${deltaChips}</div>
        </div>
      </div>
    `;
  }

  /* ==========================================================================
     RENDER: RIGHT PANEL — TAB 3: MATERIA (AETHERITE CRYSTALS)
     ========================================================================== */
  function renderSocketContainer(char, containerKey, label, item, synergies) {
    if (!item || !item.sockets || item.sockets.length === 0) {
      return `
        <div class="materia-equipment-card">
          <div class="materia-eq-header">
            <span class="materia-eq-name">${label}: ${item ? item.name : 'None'}</span>
            <span class="sub-heading-meta">No Aetherite Sockets</span>
          </div>
        </div>`;
    }

    const matArr = char.materia[containerKey] || [];
    const activePairKeys = new Set(
      synergies
        .filter((s) => s.container === containerKey)
        .map((s) => s.indices.join('-'))
    );

    const groupsHtml = item.sockets
      .map((grp) => {
        const renderSocketBtn = (idx) => {
          const matId = matArr[idx];
          const mat = matId ? MATERIA_CATALOG[matId] : null;
          const isSel =
            state.selectedMateriaTarget &&
            state.selectedMateriaTarget.container === containerKey &&
            state.selectedMateriaTarget.index === idx;

          return `
            <button
              class="socket-btn ${isSel ? 'is-selected' : ''}"
              type="button"
              data-socket-container="${containerKey}"
              data-socket-index="${idx}"
              data-help="${mat ? `${mat.name} (${mat.category.toUpperCase()}) — ${mat.desc}` : 'Empty Aetherite socket. Click to select, then pick a Materia crystal below.'}"
            >
              <span
                class="materia-orb ${mat ? '' : 'is-empty'}"
                style="${mat ? `--orb-color:${mat.color}; --orb-glow:${mat.color}66;` : ''}"
              ></span>
              <span class="socket-label ${mat ? '' : 'empty'}">${mat ? mat.name : 'Empty'}</span>
            </button>`;
        };

        if (grp.length === 2) {
          const isSyn = activePairKeys.has(grp.join('-'));
          return `
            <div class="socket-pair ${isSyn ? 'is-synergy' : ''}">
              ${renderSocketBtn(grp[0])}
              <span class="socket-link-bridge" title="Linked Slot — Combine Support + Magic for bonus synergies"></span>
              ${renderSocketBtn(grp[1])}
            </div>`;
        }
        return `<div class="socket-pair">${renderSocketBtn(grp[0])}</div>`;
      })
      .join('');

    return `
      <div class="materia-equipment-card">
        <div class="materia-eq-header">
          <span class="materia-eq-name">
            <span class="slot-label-tag">${label}</span>
            <span>${item.name}</span>
          </span>
          <span class="sub-heading-meta">${item.sockets.flat().length} Slots</span>
        </div>
        <div class="socket-row">${groupsHtml}</div>
      </div>`;
  }

  function renderMateriaTab(char) {
    const stats = computeCharacterStats(char);
    const weaponItem = char.equipment.weapon ? EQUIPMENT_CATALOG[char.equipment.weapon] : null;
    const bodyItem = char.equipment.body ? EQUIPMENT_CATALOG[char.equipment.body] : null;

    // Auto-select first weapon socket if none selected
    if (!state.selectedMateriaTarget && weaponItem && weaponItem.sockets && weaponItem.sockets.length > 0) {
      state.selectedMateriaTarget = { container: 'weapon', index: 0 };
    }

    const sel = state.selectedMateriaTarget;
    const currentSocketMatId =
      sel && char.materia[sel.container] ? char.materia[sel.container][sel.index] : null;
    const currentSocketMat = currentSocketMatId ? MATERIA_CATALOG[currentSocketMatId] : null;

    const poolButtons = [];
    if (sel && currentSocketMat) {
      poolButtons.push(`
        <button
          class="materia-pool-item"
          style="border-color:rgba(251,113,133,0.48)"
          type="button"
          data-materia-action="remove"
          data-hover-materia="__REMOVE__"
          data-help="Unslot ${currentSocketMat.name} and return it to the Party Materia Pool."
        >
          <span class="materia-pool-left">
            <span class="materia-orb is-empty"></span>
            <div>
              <div class="materia-name" style="color:#fda4af">Remove ${currentSocketMat.name}</div>
              <div class="materia-cat">Return to Pool</div>
            </div>
          </span>
          <span class="materia-stars" style="color:#fda4af">✕</span>
        </button>`);
    }

    state.materiaPool.forEach((id) => {
      const m = MATERIA_CATALOG[id];
      if (!m) return;
      const starStr = '★'.repeat(m.stars) + '☆'.repeat(m.maxStars - m.stars);
      poolButtons.push(`
        <button
          class="materia-pool-item"
          type="button"
          data-materia-equip="${id}"
          data-hover-materia="${id}"
          data-help="${m.name} [${m.ap}] — ${m.desc}"
        >
          <span class="materia-pool-left">
            <span class="materia-orb" style="--orb-color:${m.color}; --orb-glow:${m.color}66;"></span>
            <div>
              <div class="materia-name">${m.name}</div>
              <div class="materia-cat">${m.category}${m.element ? ` · ${m.element}` : ''}</div>
            </div>
          </span>
          <span class="materia-stars">${starStr}</span>
        </button>`);
    });

    const synergiesBanner =
      stats.synergies.length > 0
        ? stats.synergies.map((s) => `<span class="synergy-pill">✦ ${s.label}</span>`).join('')
        : `<span class="sub-heading-meta">Tip: Link Blue Support Materia (Elemental, Magnify, MP Turbo) beside Green/Red Materia in connected slots (O═O).</span>`;

    return `
      <div class="panel-header">
        <div class="panel-title-group">
          <span class="panel-ornament">◆</span>
          <h2 class="panel-title">AETHERITE MATERIA MATRIX</h2>
        </div>
        <span class="panel-badge">${state.materiaPool.length} AVAILABLE ORBS</span>
      </div>

      <div class="detail-scroll">
        <div class="materia-rack-group">
          ${renderSocketContainer(char, 'weapon', 'WEAPON', weaponItem, stats.synergies)}
          ${renderSocketContainer(char, 'body', 'ARMOR', bodyItem, stats.synergies)}
        </div>

        <div class="sub-section" style="padding:8px 12px;">
          <div class="synergy-chips" style="margin-top:0">${synergiesBanner}</div>
        </div>

        <div class="sub-section" style="flex:1;">
          <div class="sub-heading">
            <span class="sub-heading-title">❖ MATERIA POOL ${
              sel ? `— INSERT INTO ${sel.container.toUpperCase()} SLOT #${sel.index + 1}` : ''
            }</span>
            <span class="sub-heading-meta">Hover to preview stat shifts</span>
          </div>
          <div class="materia-pool-grid">
            ${
              poolButtons.length > 0
                ? poolButtons.join('')
                : `<div class="sub-heading-meta">All Materia crystals are currently equipped across the party.</div>`
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ==========================================================================
     RENDER: RIGHT PANEL — TAB 4: ABILITIES & MENU MAGIC
     ========================================================================== */
  function renderAbilitiesTab(char) {
    const stats = computeCharacterStats(char);
    const allAbilities = [
      ...char.innateAbilities.map((a) => ({ ...a, source: char.job, sourceCategory: 'job' })),
      ...stats.materiaSpells
    ];

    const filter = state.abilityFilter || 'all';
    const filtered = allAbilities.filter((ab) => {
      if (filter === 'all') return true;
      if (filter === 'job') return ab.sourceCategory === 'job' || ab.sourceCategory === 'command';
      if (filter === 'magic') return ab.sourceCategory === 'magic';
      if (filter === 'summon') return ab.sourceCategory === 'summon';
      return true;
    });

    const cardsHtml =
      filtered.length > 0
        ? filtered
            .map((ab) => {
              const isSummon = ab.sourceCategory === 'summon';
              const canAfford = char.mp >= (ab.mp || 0);
              const elBadge = ab.element
                ? `<span class="el-icon" style="width:15px;height:15px" title="${ab.element}">${ELEMENT_ICONS[ab.element]}</span>`
                : '';
              const castLabel = ab.effectiveType === 'heal_all' ? 'CAST ALL' : 'CAST';

              return `
                <div class="ability-card ${isSummon ? 'is-summon' : ''}" data-help="${ab.desc}">
                  <div>
                    <div class="ability-top">
                      ${elBadge}
                      <span class="ability-name">${ab.name}</span>
                      <span class="ability-tag ${isSummon ? 'is-summon' : ''}">${ab.source}</span>
                      ${ab.magnified ? `<span class="ability-tag is-magnify">ALL TARGETS</span>` : ''}
                      ${ab.turbo ? `<span class="ability-tag is-turbo">MP TURBO +25%</span>` : ''}
                    </div>
                    <div class="ability-desc">${ab.desc}</div>
                  </div>
                  <div class="ability-right">
                    <div class="ability-cost tabular">
                      <div class="mp-cost">${ab.mp ? `${ab.mp} MP` : '0 MP'}</div>
                      <div class="atb-cost">${ab.atb || 1} ATB${ab.effectivePower || ab.power ? ` · PWR ${ab.effectivePower || ab.power}` : ''}</div>
                    </div>
                    ${
                      ab.canMenuCast
                        ? `<button
                            class="cast-btn"
                            type="button"
                            data-cast-ability="${ab.id}"
                            ${canAfford ? '' : 'disabled'}
                            title="${canAfford ? `Cast ${ab.name} right now from the menu` : 'Not enough MP'}"
                          >${castLabel}</button>`
                        : ''
                    }
                  </div>
                </div>`;
            })
            .join('')
        : `<div class="sub-heading-meta" style="padding:20px;text-align:center;">No abilities in this category. Socket Magic or Summon Materia in the Materia tab to learn spells!</div>`;

    return `
      <div class="panel-header">
        <div class="panel-title-group">
          <span class="panel-ornament">◆</span>
          <h2 class="panel-title">JOB SKILLS, MAGIC &amp; ESPERS</h2>
        </div>
        <div class="filter-pills">
          <button class="filter-pill ${filter === 'all' ? 'is-active' : ''}" type="button" data-ab-filter="all">ALL (${allAbilities.length})</button>
          <button class="filter-pill ${filter === 'job' ? 'is-active' : ''}" type="button" data-ab-filter="job">JOB</button>
          <button class="filter-pill ${filter === 'magic' ? 'is-active' : ''}" type="button" data-ab-filter="magic">MAGIC</button>
          <button class="filter-pill ${filter === 'summon' ? 'is-active' : ''}" type="button" data-ab-filter="summon">SUMMON</button>
        </div>
      </div>

      <div class="detail-scroll">
        <div class="ability-list">${cardsHtml}</div>
      </div>
    `;
  }

  function renderDetailStage() {
    const char = getSelectedChar();
    if (state.activeTab === 'status') {
      dom.detailStage.innerHTML = renderStatusTab(char);
    } else if (state.activeTab === 'equip') {
      dom.detailStage.innerHTML = renderEquipTab(char);
    } else if (state.activeTab === 'materia') {
      dom.detailStage.innerHTML = renderMateriaTab(char);
    } else {
      dom.detailStage.innerHTML = renderAbilitiesTab(char);
    }
  }

  function renderAll() {
    renderTabs();
    renderPartyRail();
    renderHeroStage();
    renderDetailStage();
    dom.gil.innerHTML = `${formatNumber(state.gil)} <small>G</small>`;
  }

  /* ==========================================================================
     GAMEPLAY ACTIONS
     ========================================================================== */
  function selectCharacter(charId) {
    if (state.selectedCharId === charId) return;
    state.selectedCharId = charId;
    state.hoveredEquipId = null;
    state.hoveredMateriaId = null;
    state.selectedMateriaTarget = null;
    audio.cursor();
    renderAll();
    const char = getSelectedChar();
    setHelp(`Viewing ${char.name} — Lv.${char.level} ${char.job} (${char.row === 'front' ? 'Front' : 'Back'} Row).`);
  }

  function switchTab(tabId) {
    if (state.activeTab === tabId) return;
    state.activeTab = tabId;
    state.hoveredEquipId = null;
    state.hoveredMateriaId = null;
    audio.confirm();
    renderAll();
    const hints = {
      status: 'Inspect core attributes, combat ratings, active Materia synergies, and elemental affinities.',
      equip: 'Select a slot, hover gear in the armory for live stat comparisons, or press OPTIMIZE.',
      materia: 'Click any weapon or armor socket, then choose an Aetherite orb. Link Support + Magic for synergies!',
      abilities: 'Review Job commands, Esper summons, and Materia spells. Restorative spells can be cast directly here!'
    };
    setHelp(hints[tabId]);
  }

  function toggleRow() {
    const char = getSelectedChar();
    char.row = char.row === 'front' ? 'back' : 'front';
    audio.confirm();
    renderAll();
    showToast(`${char.name} moved to ${char.row.toUpperCase()} ROW`);
    setHelp(
      char.row === 'back'
        ? `${char.name} shifted to Back Row: Physical DEF +25%, melee physical ATK -22% (ranged weapons unaffected).`
        : `${char.name} advanced to Front Row: Full 100% melee physical attack potency.`
    );
  }

  function restAtCrystal() {
    state.characters.forEach((c) => {
      const st = computeCharacterStats(c);
      const healed = st.maxHp - c.hp;
      c.hp = st.maxHp;
      c.mp = st.maxMp;
      if (healed > 0) spawnFloat(c.id, `+${formatNumber(healed)}`);
    });
    audio.heal();
    renderAll();
    showToast('✦ Touched Save Crystal — Party HP & MP Fully Restored');
    setHelp('The warm luminescence of the Aether Crystal mends every wound and replenishes MP.');
  }

  function simulateSkirmish() {
    state.characters.forEach((c) => {
      const st = computeCharacterStats(c);
      const dmg = Math.round(st.maxHp * (0.18 + Math.random() * 0.24));
      const mpUsed = Math.round(st.maxMp * (0.1 + Math.random() * 0.14));
      c.hp = Math.max(Math.round(st.maxHp * 0.18), c.hp - dmg);
      c.mp = Math.max(24, c.mp - mpUsed);
      c.limit.gauge = Math.min(100, c.limit.gauge + Math.round(16 + Math.random() * 20));
      spawnFloat(c.id, `-${formatNumber(dmg)}`, true);
    });
    audio.cancel();
    renderAll();
    showToast('⚔ Skirmish Simulated — Test Curaga in Abilities or unleash Limit Break!');
    setHelp('Party sustained encounter damage and gained Limit Break charge. Visit ABILITIES to cast curative magic.');
  }

  function triggerLimitPreview() {
    const char = getSelectedChar();
    if (char.limit.gauge < 100) {
      audio.error();
      showToast(`Limit Gauge at ${char.limit.gauge}% — Click SKIRMISH to charge to 100%`);
      return;
    }
    audio.limit();
    dom.limitTitle.textContent = char.limit.name.toUpperCase();
    dom.limitSub.textContent = `${char.name} · ${char.limit.desc}`;
    dom.limitBanner.hidden = false;
    clearTimeout(limitTimer);
    limitTimer = setTimeout(() => {
      dom.limitBanner.hidden = true;
    }, 2150);
  }

  function equipItem(slotId, itemId) {
    const char = getSelectedChar();
    const prevId = char.equipment[slotId];

    // If replacing weapon or body, return overflow materia to pool
    if (slotId === 'weapon' || slotId === 'body') {
      const newItem = itemId ? EQUIPMENT_CATALOG[itemId] : null;
      const newCap = newItem && newItem.sockets ? newItem.sockets.flat().length : 0;
      const curArr = char.materia[slotId] || [];
      for (let i = newCap; i < curArr.length; i++) {
        if (curArr[i]) state.materiaPool.push(curArr[i]);
      }
      char.materia[slotId] = curArr.slice(0, newCap);
    }

    if (prevId) {
      state.inventory.push(prevId);
    }
    if (itemId) {
      const idx = state.inventory.indexOf(itemId);
      if (idx >= 0) state.inventory.splice(idx, 1);
    }

    char.equipment[slotId] = itemId;
    state.hoveredEquipId = null;

    // Clamp HP/MP if max dropped
    const st = computeCharacterStats(char);
    char.hp = Math.min(char.hp, st.maxHp);
    char.mp = Math.min(char.mp, st.maxMp);

    if (itemId) {
      audio.equip();
      showToast(`Equipped ${EQUIPMENT_CATALOG[itemId].name}`);
    } else {
      audio.cancel();
      showToast(`Removed ${prevId ? EQUIPMENT_CATALOG[prevId].name : 'gear'}`);
    }
    renderAll();
  }

  function optimizeGear() {
    const char = getSelectedChar();
    // Return current gear to pool temporarily to find true optimal loadout
    SLOT_META.forEach((s) => {
      if (char.equipment[s.id]) {
        state.inventory.push(char.equipment[s.id]);
        char.equipment[s.id] = null;
      }
    });

    SLOT_META.forEach((s) => {
      const slotCat = s.id === 'acc1' || s.id === 'acc2' ? 'acc' : s.id;
      const candidates = state.inventory
        .map((id) => EQUIPMENT_CATALOG[id])
        .filter((it) => it && it.slot === slotCat && it.archetypes.includes(char.archetype))
        .sort((a, b) => scoreEquipmentForChar(b, char.archetype) - scoreEquipmentForChar(a, char.archetype));

      if (candidates.length > 0) {
        const best = candidates[0];
        char.equipment[s.id] = best.id;
        const idx = state.inventory.indexOf(best.id);
        if (idx >= 0) state.inventory.splice(idx, 1);
      }
    });

    // Reconcile materia socket counts
    ['weapon', 'body'].forEach((k) => {
      const item = char.equipment[k] ? EQUIPMENT_CATALOG[char.equipment[k]] : null;
      const cap = item && item.sockets ? item.sockets.flat().length : 0;
      const arr = char.materia[k] || [];
      for (let i = cap; i < arr.length; i++) {
        if (arr[i]) state.materiaPool.push(arr[i]);
      }
      char.materia[k] = arr.slice(0, cap);
    });

    const st = computeCharacterStats(char);
    char.hp = Math.min(char.hp, st.maxHp);
    char.mp = Math.min(char.mp, st.maxMp);

    audio.equip();
    renderAll();
    showToast(`✦ Optimized Equipment for ${char.name}`);
  }

  function stripGear() {
    const char = getSelectedChar();
    let count = 0;
    SLOT_META.forEach((s) => {
      if (char.equipment[s.id]) {
        state.inventory.push(char.equipment[s.id]);
        char.equipment[s.id] = null;
        count++;
      }
    });
    ['weapon', 'body'].forEach((k) => {
      (char.materia[k] || []).forEach((m) => {
        if (m) state.materiaPool.push(m);
      });
      char.materia[k] = [];
    });
    const st = computeCharacterStats(char);
    char.hp = Math.min(char.hp, st.maxHp);
    char.mp = Math.min(char.mp, st.maxMp);

    if (count > 0) {
      audio.cancel();
      renderAll();
      showToast(`Removed all gear from ${char.name}`);
    }
  }

  function socketMateria(materiaId) {
    const char = getSelectedChar();
    const sel = state.selectedMateriaTarget;
    if (!sel) {
      audio.error();
      showToast('Select a weapon or armor socket first');
      return;
    }

    const arr = char.materia[sel.container] || [];
    while (arr.length <= sel.index) arr.push(null);

    const prevId = arr[sel.index];
    if (prevId) state.materiaPool.push(prevId);

    if (materiaId) {
      const idx = state.materiaPool.indexOf(materiaId);
      if (idx >= 0) state.materiaPool.splice(idx, 1);
      arr[sel.index] = materiaId;
      audio.materia();
      showToast(`Socketed ${MATERIA_CATALOG[materiaId].name} Materia`);
    } else {
      arr[sel.index] = null;
      audio.cancel();
      showToast(`Removed ${prevId ? MATERIA_CATALOG[prevId].name : ''} Materia`);
    }

    char.materia[sel.container] = arr;
    state.hoveredMateriaId = null;

    const st = computeCharacterStats(char);
    char.hp = Math.min(char.hp, st.maxHp);
    char.mp = Math.min(char.mp, st.maxMp);
    renderAll();
  }

  /* ==========================================================================
     MENU SPELL CASTING (CURAGA, ASTRAL BENEDICTION, REGEN, HASTE, REBIRTH FLAME)
     ========================================================================== */
  function startCastAbility(abilityId) {
    const caster = getSelectedChar();
    const stats = computeCharacterStats(caster);
    const allAb = [...caster.innateAbilities, ...stats.materiaSpells];
    const ab = allAb.find((a) => a.id === abilityId);
    if (!ab || !ab.canMenuCast) return;
    if (caster.mp < (ab.mp || 0)) {
      audio.error();
      showToast('Insufficient MP');
      return;
    }

    // Party-wide heal casts immediately
    if (ab.effectiveType === 'heal_all' || ab.type === 'heal_all') {
      caster.mp -= ab.mp || 0;
      const power = Math.round((ab.effectivePower || ab.power || 1800) * (1 + stats.totalAttrs.SPR / 180));
      state.characters.forEach((ally) => {
        const allySt = computeCharacterStats(ally);
        const before = ally.hp;
        ally.hp = Math.min(allySt.maxHp, ally.hp + power);
        const gain = ally.hp - before;
        spawnFloat(ally.id, gain > 0 ? `+${formatNumber(gain)}` : 'MAX');
      });
      audio.heal();
      renderAll();
      showToast(`✦ ${caster.name} cast ${ab.name} on ALL allies!`);
      return;
    }

    // Single-target spell opens target picker modal
    activeCastSpell = { caster, ability: ab, casterStats: stats };
    dom.castModalTitle.textContent = `CAST ${ab.name.toUpperCase()} (${ab.mp} MP) — SELECT ALLY`;
    dom.castModalBody.innerHTML = state.characters
      .map((ally) => {
        const ast = computeCharacterStats(ally);
        return `
          <button class="cast-target-btn" type="button" data-cast-target="${ally.id}">
            <span>
              <strong>${ally.name}</strong>
              <span style="color:var(--text-secondary);font-size:12px;margin-left:6px">${ally.job}</span>
            </span>
            <span class="tabular" style="font-family:var(--font-mono);font-size:12.5px;color:#6ee7b7">
              HP ${formatNumber(ally.hp)} / ${formatNumber(ast.maxHp)}
            </span>
          </button>`;
      })
      .join('');
    dom.castModal.hidden = false;
    audio.confirm();
  }

  function resolveCastOnTarget(targetId) {
    if (!activeCastSpell) return;
    const { caster, ability, casterStats } = activeCastSpell;
    const target = state.characters.find((c) => c.id === targetId);
    if (!target) return;

    caster.mp = Math.max(0, caster.mp - (ability.mp || 0));
    const targetStats = computeCharacterStats(target);

    if (ability.type === 'heal') {
      const amount = Math.round((ability.effectivePower || ability.power || 2000) * (1 + casterStats.totalAttrs.SPR / 160));
      const before = target.hp;
      target.hp = Math.min(targetStats.maxHp, target.hp + amount);
      const gain = target.hp - before;
      spawnFloat(target.id, gain > 0 ? `+${formatNumber(gain)}` : 'MAX');
      showToast(`✦ ${caster.name} cast ${ability.name} on ${target.name} (+${formatNumber(gain)} HP)`);
    } else if (ability.type === 'buff' && ability.statusGrant) {
      if (!target.statuses.includes(ability.statusGrant)) {
        target.statuses.unshift(ability.statusGrant);
      }
      spawnFloat(target.id, ability.statusGrant.toUpperCase());
      showToast(`✦ ${target.name} gained ${ability.statusGrant}!`);
    } else if (ability.type === 'cleanse') {
      spawnFloat(target.id, 'PURIFIED');
      showToast(`✦ ${caster.name} purified ${target.name} with Esuna`);
    }

    audio.heal();
    dom.castModal.hidden = true;
    activeCastSpell = null;
    renderAll();
  }

  /* ==========================================================================
     EVENT DELEGATION & KEYBOARD NAVIGATION
     ========================================================================== */
  dom.tabs.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    btn.addEventListener('mouseenter', () => audio.cursor());
  });

  dom.partyList.addEventListener('click', (e) => {
    const card = e.target.closest('[data-char-id]');
    if (card) selectCharacter(card.dataset.charId);
  });

  dom.heroStage.addEventListener('click', (e) => {
    const rowBtn = e.target.closest('[data-action="toggle-row"]');
    if (rowBtn) return toggleRow();
    const limitBtn = e.target.closest('[data-action="trigger-limit"]');
    if (limitBtn) return triggerLimitPreview();
  });

  dom.btnRow.addEventListener('click', toggleRow);
  dom.btnRest.addEventListener('click', restAtCrystal);
  dom.btnSkirmish.addEventListener('click', simulateSkirmish);

  dom.sfxToggle.addEventListener('click', () => {
    audio.enabled = !audio.enabled;
    dom.sfxToggle.classList.toggle('is-muted', !audio.enabled);
    dom.sfxToggle.setAttribute('aria-pressed', String(audio.enabled));
    dom.sfxToggle.querySelector('.sfx-text').textContent = audio.enabled ? 'SFX ON' : 'SFX OFF';
    if (audio.enabled) audio.confirm();
  });

  // Detail Panel clicks
  dom.detailStage.addEventListener('click', (e) => {
    const jumpEq = e.target.closest('[data-jump-equip]');
    if (jumpEq) {
      state.selectedEquipSlot = jumpEq.dataset.jumpEquip;
      switchTab('equip');
      return;
    }

    const slotBtn = e.target.closest('[data-equip-slot]');
    if (slotBtn) {
      state.selectedEquipSlot = slotBtn.dataset.equipSlot;
      state.hoveredEquipId = null;
      audio.cursor();
      renderHeroStage();
      renderDetailStage();
      return;
    }

    const eqItemBtn = e.target.closest('[data-equip-item]');
    if (eqItemBtn) {
      equipItem(state.selectedEquipSlot, eqItemBtn.dataset.equipItem);
      return;
    }

    const eqRemoveBtn = e.target.closest('[data-equip-action="remove"]');
    if (eqRemoveBtn) {
      equipItem(state.selectedEquipSlot, null);
      return;
    }

    if (e.target.closest('[data-action="optimize-gear"]')) {
      optimizeGear();
      return;
    }

    if (e.target.closest('[data-action="strip-gear"]')) {
      stripGear();
      return;
    }

    const socketBtn = e.target.closest('[data-socket-container]');
    if (socketBtn) {
      state.selectedMateriaTarget = {
        container: socketBtn.dataset.socketContainer,
        index: Number(socketBtn.dataset.socketIndex)
      };
      state.hoveredMateriaId = null;
      audio.cursor();
      renderHeroStage();
      renderDetailStage();
      return;
    }

    const matEquipBtn = e.target.closest('[data-materia-equip]');
    if (matEquipBtn) {
      socketMateria(matEquipBtn.dataset.materiaEquip);
      return;
    }

    if (e.target.closest('[data-materia-action="remove"]')) {
      socketMateria(null);
      return;
    }

    const filterBtn = e.target.closest('[data-ab-filter]');
    if (filterBtn) {
      state.abilityFilter = filterBtn.dataset.abFilter;
      audio.cursor();
      renderDetailStage();
      return;
    }

    const castBtn = e.target.closest('[data-cast-ability]');
    if (castBtn) {
      startCastAbility(castBtn.dataset.castAbility);
      return;
    }
  });

  // Live Stat Comparison Hover Previews & Helpbar Updates
  dom.detailStage.addEventListener('mouseover', (e) => {
    const helpEl = e.target.closest('[data-help]');
    if (helpEl) setHelp(helpEl.dataset.help);

    const hoverEq = e.target.closest('[data-hover-equip]');
    if (hoverEq) {
      const nextId = hoverEq.dataset.hoverEquip;
      if (state.hoveredEquipId !== nextId) {
        state.hoveredEquipId = nextId;
        audio.cursor();
        renderHeroStage();
        // Update comparison footer smoothly without destroying hovered button
        updateEquipCompareFooterOnly();
      }
      return;
    }

    const hoverMat = e.target.closest('[data-hover-materia]');
    if (hoverMat) {
      const nextId = hoverMat.dataset.hoverMateria;
      if (state.hoveredMateriaId !== nextId) {
        state.hoveredMateriaId = nextId;
        audio.cursor();
        renderHeroStage();
      }
    }
  });

  dom.detailStage.addEventListener('mouseleave', () => {
    if (state.hoveredEquipId !== null || state.hoveredMateriaId !== null) {
      state.hoveredEquipId = null;
      state.hoveredMateriaId = null;
      renderHeroStage();
      if (state.activeTab === 'equip') updateEquipCompareFooterOnly();
    }
  });

  function updateEquipCompareFooterOnly() {
    const box = dom.detailStage.querySelector('.equip-compare-box');
    if (!box) return;
    const char = getSelectedChar();
    const { base, preview } = computePreviewContext(char);
    const currentItemId = char.equipment[state.selectedEquipSlot];
    const inspectedItem =
      state.hoveredEquipId && state.hoveredEquipId !== '__REMOVE__'
        ? EQUIPMENT_CATALOG[state.hoveredEquipId]
        : currentItemId
        ? EQUIPMENT_CATALOG[currentItemId]
        : null;

    const deltaKeys = [
      { label: 'HP', cur: base.maxHp, nxt: preview ? preview.maxHp : base.maxHp },
      { label: 'MP', cur: base.maxMp, nxt: preview ? preview.maxMp : base.maxMp },
      { label: 'ATK', cur: base.combat.atk, nxt: preview ? preview.combat.atk : base.combat.atk },
      { label: 'DEF', cur: base.combat.def, nxt: preview ? preview.combat.def : base.combat.def },
      { label: 'MAG', cur: base.combat.magAtk, nxt: preview ? preview.combat.magAtk : base.combat.magAtk },
      { label: 'MDF', cur: base.combat.magDef, nxt: preview ? preview.combat.magDef : base.combat.magDef },
      { label: 'EVA', cur: base.combat.eva, nxt: preview ? preview.combat.eva : base.combat.eva },
      { label: 'CRIT', cur: base.combat.crit, nxt: preview ? preview.combat.crit : base.combat.crit }
    ];

    const deltaChips = preview
      ? deltaKeys
          .filter((d) => d.nxt !== d.cur)
          .map((d) => {
            const diff = d.nxt - d.cur;
            return `<span class="delta-chip ${diff > 0 ? 'up' : 'down'}">${d.label} ${d.cur} → ${d.nxt} (${diff > 0 ? '+' : ''}${diff})</span>`;
          })
          .join('') || `<span class="sub-heading-meta">No net combat stat change.</span>`
      : `<span class="sub-heading-meta">Hover an item in the armory list to preview live stat changes before equipping.</span>`;

    box.innerHTML = `
      <div class="compare-head">
        <span class="compare-title">${inspectedItem ? inspectedItem.name : 'Unequip Slot'}</span>
        ${inspectedItem ? `<span class="rarity-pill ${inspectedItem.rarity}">${inspectedItem.rarity}</span>` : ''}
      </div>
      ${inspectedItem ? `<div class="compare-perk">✦ ${inspectedItem.perk}</div>` : ''}
      <div class="compare-deltas">${deltaChips}</div>`;
  }

  // Cast Modal listeners
  dom.castModalBody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cast-target]');
    if (btn) resolveCastOnTarget(btn.dataset.castTarget);
  });

  dom.castModalClose.addEventListener('click', () => {
    dom.castModal.hidden = true;
    activeCastSpell = null;
    audio.cancel();
  });

  dom.castModal.addEventListener('click', (e) => {
    if (e.target === dom.castModal) {
      dom.castModal.hidden = true;
      activeCastSpell = null;
      audio.cancel();
    }
  });

  // Full JRPG Keyboard Controls
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'Escape' && !dom.castModal.hidden) {
      dom.castModal.hidden = true;
      activeCastSpell = null;
      audio.cancel();
      return;
    }

    const key = e.key.toLowerCase();
    const charIds = state.characters.map((c) => c.id);
    const curIdx = charIds.indexOf(state.selectedCharId);

    if (key === 'q' || (e.key === 'ArrowUp' && e.altKey)) {
      selectCharacter(charIds[(curIdx - 1 + charIds.length) % charIds.length]);
    } else if (key === 'e' || (e.key === 'ArrowDown' && e.altKey)) {
      selectCharacter(charIds[(curIdx + 1) % charIds.length]);
    } else if (key === '1') {
      switchTab('status');
    } else if (key === '2') {
      switchTab('equip');
    } else if (key === '3') {
      switchTab('materia');
    } else if (key === '4') {
      switchTab('abilities');
    } else if (key === 'r') {
      toggleRow();
    } else if (key === 'l') {
      triggerLimitPreview();
    } else if (key === 'm') {
      dom.sfxToggle.click();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (state.activeTab === 'equip') {
        e.preventDefault();
        const slotIdx = SLOT_META.findIndex((s) => s.id === state.selectedEquipSlot);
        const dir = e.key === 'ArrowDown' ? 1 : -1;
        state.selectedEquipSlot = SLOT_META[(slotIdx + dir + SLOT_META.length) % SLOT_META.length].id;
        state.hoveredEquipId = null;
        audio.cursor();
        renderHeroStage();
        renderDetailStage();
      } else {
        e.preventDefault();
        const dir = e.key === 'ArrowDown' ? 1 : -1;
        selectCharacter(charIds[(curIdx + dir + charIds.length) % charIds.length]);
      }
    }
  });

  /* ==========================================================================
     ATMOSPHERIC AETHER PARTICLE CANVAS & LIVE PLAYTIME CLOCK
     ========================================================================== */
  function startAetherCanvas() {
    const canvas = document.getElementById('aether-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const motes = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.15 - Math.random() * 0.35,
      alpha: 0.16 + Math.random() * 0.45,
      hue: Math.random() > 0.3 ? '110, 224, 255' : '245, 215, 150',
      phase: Math.random() * Math.PI * 2
    }));

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick(t) {
      ctx.clearRect(0, 0, width, height);
      motes.forEach((m) => {
        m.x += m.vx + Math.sin(t * 0.0008 + m.phase) * 0.14;
        m.y += m.vy;
        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
        if (m.x < -12) m.x = width + 12;
        if (m.x > width + 12) m.x = -12;

        const twinkle = 0.65 + 0.35 * Math.sin(t * 0.002 + m.phase);
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.4);
        grad.addColorStop(0, `rgba(${m.hue}, ${(m.alpha * twinkle).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${m.hue}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // Live Playtime Clock
  setInterval(() => {
    state.playSeconds += 1;
    dom.clock.textContent = formatPlaytime(state.playSeconds);
  }, 1000);

  // Initial Boot (supports optional ?char=<id>&tab=<status|equip|materia|abilities>)
  const urlParams = new URLSearchParams(window.location.search);
  const qChar = urlParams.get('char');
  const qTab = urlParams.get('tab');
  if (qChar && state.characters.some((c) => c.id === qChar)) {
    state.selectedCharId = qChar;
  }
  if (qTab && ['status', 'equip', 'materia', 'abilities'].includes(qTab)) {
    state.activeTab = qTab;
  }

  initTabCursors();
  renderAll();
  startAetherCanvas();
})();

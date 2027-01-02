(function (global) {
  'use strict';

  const { Data, Engine, Art, Audio } = global.AetherUI;

  const THEMES = [
    { id: 'sapphire', label: 'SAPPHIRE' },
    { id: 'amethyst', label: 'AMETHYST' },
    { id: 'crimson', label: 'CRIMSON' },
    { id: 'emerald', label: 'EMERALD' }
  ];

  const TABS = [
    { id: 'status', label: 'STATUS', title: 'CHARACTER STATUS', help: 'Inspect vital gauges, core attributes, elemental affinities, and biography.' },
    { id: 'equip', label: 'EQUIP', title: 'EQUIPMENT & ARMORY', help: 'Equip weapons, shields, armor, and relics with live stat comparison.' },
    { id: 'crystals', label: 'CRYSTALS', title: 'CRYSTAL RESONANCE', help: 'Socket Materia Crystals into linked weapon and armor slots to unlock synergies.' },
    { id: 'abilities', label: 'ABILITIES', title: 'GRIMOIRE & SKILLS', help: 'Browse learned magic, techniques, summons, and cast field healing spells.' },
    { id: 'jobs', label: 'JOBS', title: 'JOB CLASS & TRAITS', help: 'Switch Job Classes and allocate AP across passive Support Traits.' }
  ];

  const state = {
    party: JSON.parse(JSON.stringify(Data.INITIAL_PARTY)),
    items: JSON.parse(JSON.stringify(Data.INITIAL_ITEMS)),
    selectedHeroId: 'caelum',
    activeTab: 'status',
    activeEquipSlot: 'weapon',
    hoveredEquipId: undefined,
    selectedSocket: { container: 'weapon', index: 0 },
    crystalFilter: 'all',
    abilityFilter: 'all',
    selectedAbilityId: null,
    castModalAbility: null,
    themeIndex: 0,
    playSeconds: 42 * 3600 + 18 * 60 + 9,
    gil: 48750,
    pendingPopups: [] // { heroId, text, kind }
  };

  function getSelectedHero() {
    return state.party.find((h) => h.id === state.selectedHeroId) || state.party[0];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const host = document.getElementById('toast-host');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'ff-toast';
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => { el.remove(); }, 2550);
  }

  function setHelpText(text) {
    const el = document.getElementById('help-text');
    if (el && text) el.textContent = text;
  }

  function queuePopup(heroId, text, kind = 'heal') {
    state.pendingPopups.push({ heroId, text, kind });
  }

  function flushPopups() {
    if (!state.pendingPopups.length) return;
    const items = state.pendingPopups.splice(0);
    items.forEach(({ heroId, text, kind }) => {
      const card = document.querySelector(`.party-card[data-hero-id="${heroId}"]`);
      if (!card) return;
      const pop = document.createElement('div');
      pop.className = `float-pop ${kind}`;
      pop.textContent = text;
      card.appendChild(pop);
      setTimeout(() => pop.remove(), 1400);
    });
  }

  function renderMiniSockets(equipItem, socketArr) {
    if (!equipItem || !equipItem.slots || !equipItem.slots.count) {
      return `<span class="muted-text" style="font-size:10px">—</span>`;
    }
    const { count, links = [] } = equipItem.slots;
    const isLinkedAfter = (idx) => links.some(([a, b]) => (a === idx && b === idx + 1));
    let html = `<span class="mini-sockets" title="${count} Crystal Slots">`;
    for (let i = 0; i < count; i++) {
      const c = Engine.getCrystal(socketArr ? socketArr[i] : null);
      const cls = c ? c.category : '';
      html += `<span class="ms-orb ${cls}"></span>`;
      if (i < count - 1) {
        html += isLinkedAfter(i) ? `<span class="ms-link"></span>` : `<span class="ms-gap"></span>`;
      }
    }
    html += `</span>`;
    return html;
  }

  function hpStateClass(hp, maxHp) {
    const ratio = maxHp > 0 ? hp / maxHp : 1;
    if (ratio <= 0.25) return 'crit';
    if (ratio <= 0.52) return 'low';
    return '';
  }

  function formatStars(level, maxLevel) {
    let out = '';
    for (let i = 0; i < maxLevel; i++) {
      out += i < level ? '★' : '<span class="empty">★</span>';
    }
    return `<span class="crystal-stars">${out}</span>`;
  }

  function formatItemStatChips(stats) {
    if (!stats) return '';
    const labels = {
      atk: 'ATK', def: 'DEF', matk: 'MATK', mdef: 'MDEF',
      str: 'STR', vit: 'VIT', mag: 'MAG', spr: 'SPR', dex: 'DEX', lck: 'LCK',
      hp: 'HP', mp: 'MP', hpPct: 'HP%', mpPct: 'MP%', eva: 'EVA%', crit: 'CRIT%', spd: 'SPD'
    };
    return Object.keys(stats)
      .filter((k) => stats[k] !== 0 && labels[k])
      .map((k) => {
        const v = stats[k];
        const sign = v > 0 ? '+' : '';
        const suffix = k.endsWith('Pct') ? '%' : '';
        return `<span class="stat-chip ${v < 0 ? 'neg' : ''}">${labels[k].replace('%', '')} ${sign}${v}${suffix}</span>`;
      })
      .join('');
  }

  // ==========================================================================
  // RENDER: HEADER TABS
  // ==========================================================================
  function renderTabs() {
    const nav = document.getElementById('tab-nav');
    const titleEl = document.getElementById('screen-title');
    const hero = getSelectedHero();
    const stats = Engine.computeStats(hero);
    const activeTabObj = TABS.find((t) => t.id === state.activeTab) || TABS[0];
    if (titleEl) titleEl.textContent = activeTabObj.title;

    nav.innerHTML = TABS.map((t) => {
      const isActive = t.id === state.activeTab;
      let badge = '';
      if (t.id === 'crystals' && stats.synergies.length) {
        badge = `<span class="tab-badge">${stats.synergies.length} LINK</span>`;
      } else if (t.id === 'jobs') {
        badge = `<span class="tab-badge">${stats.apUsed}/${hero.apMax}</span>`;
      }
      return `
        <button type="button"
                role="tab"
                aria-selected="${isActive}"
                class="tab-btn ${isActive ? 'active' : ''}"
                data-tab="${t.id}"
                data-help="${escapeHtml(t.help)}">
          <span class="tab-cursor-slot">${Art.glovedCursor()}</span>
          <span>${t.label}</span>
          ${badge}
        </button>
      `;
    }).join('');
  }

  // ==========================================================================
  // RENDER: LEFT PARTY ROSTER SIDEBAR
  // ==========================================================================
  function renderPartySidebar() {
    const list = document.getElementById('party-list');
    list.innerHTML = state.party.map((h) => {
      const stats = Engine.computeStats(h);
      const isSel = h.id === state.selectedHeroId;
      const hpPct = Math.max(0, Math.min(100, (h.hp / stats.maxHp) * 100));
      const mpPct = Math.max(0, Math.min(100, (h.mp / stats.maxMp) * 100));
      const hpCls = hpStateClass(h.hp, stats.maxHp);
      const limReady = h.limitPct >= 100;

      const statusHtml = h.statuses.map((st) => `
        <span class="status-pill-tiny ${st}" title="${st.toUpperCase()}">
          ${Art.statusIcon(st)}
        </span>
      `).join('');

      return `
        <button type="button"
                role="option"
                aria-selected="${isSel}"
                class="party-card ${isSel ? 'selected' : ''} row-${h.row}"
                data-hero-id="${h.id}"
                data-help="${escapeHtml(`${h.name} — LV ${h.level} ${stats.job.name} (${h.row.toUpperCase()} ROW). Click to inspect character sheet.`)}">
          <span class="party-card-cursor">${Art.glovedCursor()}</span>

          <div class="party-avatar-col">
            <div class="party-avatar-frame">
              ${Art.portrait(h.id, 'bust', 'side_' + h.id)}
            </div>
            <span class="row-chip ${h.row}">${h.row.toUpperCase()}</span>
          </div>

          <div class="party-info-col">
            <div>
              <div class="party-name-row">
                <span class="party-name">${escapeHtml(h.name)}</span>
                <span class="party-lv tabular">LV ${h.level}</span>
              </div>
              <div class="party-job-row">
                <span class="party-job">${escapeHtml(stats.job.name)}</span>
                <span class="status-icons-mini">${statusHtml}</span>
              </div>
            </div>

            <div class="mini-gauge-row">
              <span class="gauge-lbl">HP</span>
              <div class="gauge-track"><div class="gauge-fill hp ${hpCls}" style="width:${hpPct.toFixed(1)}%"></div></div>
              <span class="gauge-nums tabular ${hpCls}">${h.hp.toLocaleString()}<span class="slash">/${stats.maxHp.toLocaleString()}</span></span>
            </div>

            <div class="mini-gauge-row">
              <span class="gauge-lbl mp">MP</span>
              <div class="gauge-track"><div class="gauge-fill mp" style="width:${mpPct.toFixed(1)}%"></div></div>
              <span class="gauge-nums tabular">${h.mp.toLocaleString()}<span class="slash">/${stats.maxMp.toLocaleString()}</span></span>
            </div>

            <div class="limit-mini-row">
              <span class="gauge-lbl lim">LIM</span>
              <div class="gauge-track"><div class="gauge-fill limit ${limReady ? 'ready' : ''}" style="width:${h.limitPct}%"></div></div>
              ${limReady ? `<span class="limit-ready-tag">READY</span>` : `<span class="muted-text tabular" style="font-size:9.5px">${h.limitPct}%</span>`}
            </div>
          </div>
        </button>
      `;
    }).join('');
    flushPopups();
  }

  // ==========================================================================
  // RENDER: TAB 1 — STATUS SCREEN
  // ==========================================================================
  function renderStatusTab(hero, stats) {
    const hpPct = Math.max(0, Math.min(100, (hero.hp / stats.maxHp) * 100));
    const mpPct = Math.max(0, Math.min(100, (hero.mp / stats.maxMp) * 100));
    const expPct = Math.max(0, Math.min(100, (hero.expIntoLevel / hero.expForLevel) * 100));
    const hpCls = hpStateClass(hero.hp, stats.maxHp);
    const limReady = hero.limitPct >= 100;
    const limitAb = Data.ABILITIES[hero.limitId];

    const attrMeta = [
      { key: 'str', code: 'STR', label: 'Strength — Governs physical sword & lance attack potency.' },
      { key: 'vit', code: 'VIT', label: 'Vitality — Governs physical defense and battlefield endurance.' },
      { key: 'mag', code: 'MAG', label: 'Magic — Governs Black Magic, Summon, and Spellblade arcane potency.' },
      { key: 'spr', code: 'SPR', label: 'Spirit — Governs Magic Defense and White Magic healing output.' },
      { key: 'dex', code: 'DEX', label: 'Dexterity — Governs Turn Speed (ATB), Evasion, and Critical precision.' },
      { key: 'lck', code: 'LCK', label: 'Luck — Influences Critical Hit rate, Evasion, and rare steals.' }
    ];

    const attrRows = attrMeta.map((m) => {
      const a = stats.primary[m.key];
      const maxScale = 165;
      const baseW = Math.min(100, (a.base / maxScale) * 100);
      const bonusW = a.bonus > 0 ? Math.min(100 - baseW, (a.bonus / maxScale) * 100) : 0;
      const bonusBadge = a.bonus > 0
        ? `<span class="attr-bonus-tag">(+${a.bonus})</span>`
        : a.bonus < 0
          ? `<span class="attr-bonus-tag coral-text">(${a.bonus})</span>`
          : '';
      return `
        <div class="attr-row" data-help="${escapeHtml(m.label)}">
          <span class="attr-code">${m.code}</span>
          <div class="attr-bar-track">
            <div class="attr-bar-base" style="width:${baseW.toFixed(1)}%"></div>
            ${bonusW > 0 ? `<div class="attr-bar-bonus" style="left:${baseW.toFixed(1)}%;width:${bonusW.toFixed(1)}%"></div>` : ''}
          </div>
          <div class="attr-num-wrap tabular">${a.value}${bonusBadge}</div>
        </div>
      `;
    }).join('');

    const affBadgeLabel = { absorb: 'ABSORB', immune: 'NULL', half: 'HALF', weak: 'WEAK', neutral: '—' };
    const affCells = Data.ELEMENTS.map((el) => {
      const st = stats.affinities[el.id] || 'neutral';
      return `
        <div class="affinity-cell ${st}" data-help="${escapeHtml(`${el.name} Affinity: ${affBadgeLabel[st]}`)}">
          ${Art.elementIcon(el.id)}
          <span class="aff-name">${el.name}</span>
          <span class="aff-badge ${st}">${affBadgeLabel[st]}</span>
        </div>
      `;
    }).join('');

    const synergyChips = stats.synergies.length
      ? `<div class="synergy-strip">${stats.synergies.map((s) => `
          <span class="synergy-chip" data-help="${escapeHtml(s.desc)}">✦ ${escapeHtml(s.badge)}</span>
        `).join('')}</div>`
      : '';

    const equipRows = Data.SLOTS.map(({ id: slotId, label }) => {
      const item = Engine.getEquip(hero.equipment[slotId]);
      const sockHtml = (slotId === 'weapon' || slotId === 'body')
        ? renderMiniSockets(item, hero.sockets[slotId])
        : `<span class="muted-text" style="font-size:10px">${item ? (item.rarity || '').toUpperCase() : '—'}</span>`;
      return `
        <button type="button"
                class="equip-snap-row"
                data-jump-equip="${slotId}"
                data-help="${escapeHtml(item ? `${item.name}: ${item.trait}` : `Empty ${label} slot — click to equip gear.`)}">
          <span class="snap-slot-lbl">${Art.slotIcon(slotId)}${label}</span>
          <span class="snap-item-name ${item ? 'rarity-' + item.rarity : 'muted-text'}">${item ? escapeHtml(item.name) : '— Unequipped —'}</span>
          ${sockHtml}
        </button>
      `;
    }).join('');

    const statusBadges = hero.statuses.length
      ? hero.statuses.map((st) => `
          <span class="status-badge-lg ${st}">${Art.statusIcon(st)} ${st.toUpperCase()}</span>
        `).join('')
      : `<span class="muted-text" style="font-size:11.5px">No active status effects</span>`;

    const combatImbueNote = stats.imbuedElement
      ? `Imbued: ${stats.imbuedElement.toUpperCase()} Strike`
      : (hero.row === 'back' ? 'Back Row Guard (+15% DEF)' : 'Front Row Vanguard');

    return `
      <div class="status-grid stage-fade">
        <!-- Left Hero Showcase Window -->
        <section class="ff-window hero-showcase">
          <div class="portrait-stage">
            <div class="portrait-frame ${limReady ? 'limit-ready' : ''}">
              <span class="portrait-corner tl"></span>
              <span class="portrait-corner tr"></span>
              <span class="portrait-corner bl"></span>
              <span class="portrait-corner br"></span>

              <div class="portrait-overlay-top">
                <span class="job-pill-overlay" style="color:${stats.job.color}">
                  ${Art.jobEmblem(stats.job.id)}
                  ${escapeHtml(stats.job.name.toUpperCase())}
                </span>
                <button type="button"
                        class="row-toggle-btn"
                        data-action="toggle-row"
                        data-help="Switch between Front Row (full melee offense) and Back Row (+15% physical Defense). Shortcut: R">
                  ${hero.row.toUpperCase()} ROW ⇄
                </button>
              </div>

              ${Art.portrait(hero.id, 'full', 'main_' + hero.id)}

              <div class="portrait-overlay-bottom">
                <h2 class="hero-name-lg">
                  <span>${escapeHtml(hero.name)}</span>
                  <span class="hero-lv-badge tabular">LV ${hero.level}</span>
                </h2>
                <div class="hero-epithet">${escapeHtml(hero.title)}</div>
              </div>
            </div>
          </div>

          <div class="vitals-section">
            <div class="vital-item">
              <div class="vital-top">
                <span class="vital-label">HIT POINTS</span>
                <span class="vital-value tabular ${hpCls}">${hero.hp.toLocaleString()} <span class="max">/ ${stats.maxHp.toLocaleString()}</span></span>
              </div>
              <div class="gauge-track lg"><div class="gauge-fill hp ${hpCls}" style="width:${hpPct.toFixed(1)}%"></div></div>
            </div>

            <div class="vital-item">
              <div class="vital-top">
                <span class="vital-label">MAGIC POINTS</span>
                <span class="vital-value tabular">${hero.mp.toLocaleString()} <span class="max">/ ${stats.maxMp.toLocaleString()}</span></span>
              </div>
              <div class="gauge-track lg"><div class="gauge-fill mp" style="width:${mpPct.toFixed(1)}%"></div></div>
            </div>

            <div class="vital-item">
              <div class="vital-top">
                <span class="vital-label">LIMIT RESONANCE</span>
                <span class="vital-value tabular ${limReady ? 'gold-text' : ''}">${limReady ? 'MAX · READY' : hero.limitPct + '%'}</span>
              </div>
              <div class="gauge-track lg"><div class="gauge-fill limit ${limReady ? 'ready' : ''}" style="width:${hero.limitPct}%"></div></div>
            </div>

            <div class="vital-item">
              <div class="vital-top">
                <span class="vital-label">EXPERIENCE</span>
                <span class="vital-value tabular" style="font-size:12.5px">${hero.exp.toLocaleString()}</span>
              </div>
              <div class="gauge-track"><div class="gauge-fill exp" style="width:${expPct.toFixed(1)}%"></div></div>
              <div class="exp-sub tabular">
                <span>LV PROGRESS ${Math.round(expPct)}%</span>
                <span>NEXT LV ${(hero.expForLevel - hero.expIntoLevel).toLocaleString()}</span>
              </div>
            </div>

            <!-- Field Consumables Quick Strip -->
            <div class="quick-consumables">
              <div class="quick-label">QUICK FIELD ITEMS</div>
              <div class="consumable-row">
                ${Object.values(state.items).map((it) => `
                  <button type="button"
                          class="item-use-btn"
                          data-use-item="${it.id}"
                          ${it.qty <= 0 ? 'disabled' : ''}
                          data-help="${escapeHtml(`${it.name} (${it.qty} left): ${it.desc}`)}">
                    <span class="item-use-name">${escapeHtml(it.name)}</span>
                    <span class="item-use-qty tabular">×${it.qty}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- Right Status Multi-Panel Column -->
        <div class="status-right-stack">
          <div class="status-top-row">
            <!-- Core Attributes -->
            <section class="ff-window">
              <div class="panel-header">
                <div class="panel-title-wrap">
                  <span class="diamond-mark"></span>
                  <h3 class="panel-title">PRIMARY ATTRIBUTES</h3>
                </div>
                <span class="muted-text" style="font-size:10.5px">BASE + GEAR/CRYSTAL</span>
              </div>
              <div class="attr-body">
                ${attrRows}
              </div>
            </section>

            <!-- Derived Combat Parameters -->
            <section class="ff-window">
              <div class="panel-header">
                <div class="panel-title-wrap">
                  <span class="diamond-mark"></span>
                  <h3 class="panel-title">COMBAT PARAMETERS</h3>
                </div>
                <span class="cyan-text" style="font-size:10.5px;font-weight:700">${escapeHtml(stats.job.command.toUpperCase())}</span>
              </div>
              <div class="combat-grid">
                <div class="combat-tile" data-help="Physical Attack Power derived from STR, Weapon, and Crystal Links.">
                  <span class="combat-k">ATK</span>
                  <span class="combat-v tabular">${stats.combat.atk}</span>
                </div>
                <div class="combat-tile" data-help="Physical Defense derived from VIT, Armor, and Row formation.">
                  <span class="combat-k">DEF</span>
                  <span class="combat-v tabular">${stats.combat.def}</span>
                </div>
                <div class="combat-tile" data-help="Magic Attack Power derived from MAG, Staff/Rod, and Arcane boosts.">
                  <span class="combat-k">MATK</span>
                  <span class="combat-v tabular">${stats.combat.matk}</span>
                </div>
                <div class="combat-tile" data-help="Magic Defense derived from SPR, Vestments, and Wards.">
                  <span class="combat-k">MDEF</span>
                  <span class="combat-v tabular">${stats.combat.mdef}</span>
                </div>
                <div class="combat-tile" data-help="Evasion Rate — Chance to dodge incoming physical strikes.">
                  <span class="combat-k">EVA</span>
                  <span class="combat-v tabular">${stats.combat.eva}%</span>
                </div>
                <div class="combat-tile" data-help="Critical Hit Rate — Chance for strikes to deal 1.75× damage.">
                  <span class="combat-k">CRIT</span>
                  <span class="combat-v tabular gold-text">${stats.combat.crit}%</span>
                </div>
                <div class="combat-tile wide" data-help="ATB Turn Velocity and current battlefield stance/imbue.">
                  <span class="combat-k">SPEED · ${stats.combat.spd} ATB</span>
                  <span class="cyan-text" style="font-size:11px;font-weight:700">${escapeHtml(combatImbueNote)}</span>
                </div>
              </div>
            </section>
          </div>

          <!-- Elemental Affinities & Active Linked Synergies -->
          <section class="ff-window">
            <div class="panel-header">
              <div class="panel-title-wrap">
                <span class="diamond-mark"></span>
                <h3 class="panel-title">ELEMENTAL AFFINITIES</h3>
              </div>
              <span class="muted-text" style="font-size:10.5px">LIVE FROM GEAR &amp; LINKED CRYSTALS</span>
            </div>
            <div class="affinity-body">
              <div class="affinity-grid">${affCells}</div>
              ${synergyChips}
            </div>
          </section>

          <!-- Bottom Row: Equipment Snapshot & Lore/Limit -->
          <div class="status-bottom-row">
            <section class="ff-window">
              <div class="panel-header">
                <div class="panel-title-wrap">
                  <span class="diamond-mark"></span>
                  <h3 class="panel-title">EQUIPPED LOADOUT</h3>
                </div>
                <button type="button" class="ff-micro-btn" data-tab-jump="equip">EDIT GEAR →</button>
              </div>
              <div class="equip-snap-list">
                ${equipRows}
              </div>
            </section>

            <section class="ff-window">
              <div class="panel-header">
                <div class="panel-title-wrap">
                  <span class="diamond-mark"></span>
                  <h3 class="panel-title">CHRONICLE &amp; LIMIT</h3>
                </div>
                <span class="gold-text" style="font-size:10.5px;font-weight:700">AP ${stats.apUsed}/${hero.apMax}</span>
              </div>
              <div class="chronicle-body">
                <div class="status-pills-wrap">${statusBadges}</div>
                <div class="limit-showcase-box">
                  <div class="limit-box-k">SIGNATURE LIMIT BREAK</div>
                  <div class="limit-box-name">${escapeHtml(limitAb ? limitAb.name : '—')}</div>
                  <p class="limit-box-desc">${escapeHtml(limitAb ? limitAb.desc : '')}</p>
                </div>
                <p class="hero-bio">${escapeHtml(hero.bio)}</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // RENDER: TAB 2 — EQUIP & LIVE STAT DIFF
  // ==========================================================================
  function renderEquipDiffHtml(hero, baseStats, previewEquipId) {
    const isPreviewing = previewEquipId !== undefined && previewEquipId !== hero.equipment[state.activeEquipSlot];
    const nextStats = isPreviewing
      ? Engine.computeStats(hero, {
          equipment: { ...hero.equipment, [state.activeEquipSlot]: previewEquipId }
        })
      : baseStats;

    const rows = [
      { k: 'MAX HP', a: baseStats.maxHp, b: nextStats.maxHp },
      { k: 'MAX MP', a: baseStats.maxMp, b: nextStats.maxMp },
      { k: 'ATK', a: baseStats.combat.atk, b: nextStats.combat.atk },
      { k: 'DEF', a: baseStats.combat.def, b: nextStats.combat.def },
      { k: 'MATK', a: baseStats.combat.matk, b: nextStats.combat.matk },
      { k: 'MDEF', a: baseStats.combat.mdef, b: nextStats.combat.mdef },
      { k: 'STR', a: baseStats.primary.str.value, b: nextStats.primary.str.value },
      { k: 'VIT', a: baseStats.primary.vit.value, b: nextStats.primary.vit.value },
      { k: 'MAG', a: baseStats.primary.mag.value, b: nextStats.primary.mag.value },
      { k: 'SPR', a: baseStats.primary.spr.value, b: nextStats.primary.spr.value },
      { k: 'DEX', a: baseStats.primary.dex.value, b: nextStats.primary.dex.value },
      { k: 'CRIT%', a: baseStats.combat.crit, b: nextStats.combat.crit },
      { k: 'SPD', a: baseStats.combat.spd, b: nextStats.combat.spd }
    ];

    const listHtml = rows.map((r) => {
      const d = r.b - r.a;
      const cls = d > 0 ? 'changed-up' : d < 0 ? 'changed-down' : '';
      const deltaHtml = d > 0
        ? `<span class="diff-delta up">▲ +${d}</span>`
        : d < 0
          ? `<span class="diff-delta down">▼ ${d}</span>`
          : '';
      return `
        <div class="diff-row ${cls}">
          <span class="diff-k">${r.k}</span>
          <span class="diff-old tabular">${r.a.toLocaleString()}</span>
          <span class="diff-arrow">→</span>
          <span class="diff-new-wrap tabular">
            <span class="${d > 0 ? 'emerald-text' : d < 0 ? 'coral-text' : ''}">${r.b.toLocaleString()}</span>
            ${deltaHtml}
          </span>
        </div>
      `;
    }).join('');

    // Show elemental affinity differences if any
    const affChanges = Data.ELEMENTS
      .filter((el) => baseStats.affinities[el.id] !== nextStats.affinities[el.id])
      .map((el) => `
        <span class="stat-chip">${el.name}: ${baseStats.affinities[el.id].toUpperCase()} → <strong class="gold-text">${nextStats.affinities[el.id].toUpperCase()}</strong></span>
      `).join('');

    return `
      <div class="diff-list">
        ${listHtml}
        ${affChanges ? `<div style="margin-top:6px"><div class="quick-label" style="margin-bottom:4px">AFFINITY SHIFT</div><div class="stat-chip-row">${affChanges}</div></div>` : ''}
      </div>
    `;
  }

  function renderEquipTab(hero, stats) {
    const slotCards = Data.SLOTS.map(({ id: slotId, label }) => {
      const item = Engine.getEquip(hero.equipment[slotId]);
      const isAct = slotId === state.activeEquipSlot;
      return `
        <button type="button"
                class="equip-slot-card ${isAct ? 'active' : ''}"
                data-select-slot="${slotId}"
                data-help="${escapeHtml(`Inspect compatible ${label} equipment for ${hero.name}.`)}">
          <span class="row-cursor-float">${Art.glovedCursor()}</span>
          <div class="slot-card-top">
            <span class="snap-slot-lbl">${Art.slotIcon(slotId)} ${label}</span>
            ${(slotId === 'weapon' || slotId === 'body') ? renderMiniSockets(item, hero.sockets[slotId]) : ''}
          </div>
          <div class="slot-card-name ${item ? 'rarity-' + item.rarity : 'muted-text'}">
            ${item ? escapeHtml(item.name) : '— Empty Slot —'}
          </div>
          <div class="slot-card-sub">${item ? escapeHtml(item.trait) : 'Select an item from the armory to equip.'}</div>
        </button>
      `;
    }).join('');

    const compatible = Data.EQUIPMENT.filter(
      (it) => it.slot === state.activeEquipSlot && it.users.includes(hero.id)
    );

    const armoryCards = compatible.map((item) => {
      const isSelf = hero.equipment[state.activeEquipSlot] === item.id;
      const otherOwner = Engine.getEquipOwner(state.party, item.id, hero.id);
      const tagHtml = isSelf
        ? `<span class="armory-tag self">EQUIPPED</span>`
        : otherOwner
          ? `<span class="armory-tag other">ON ${escapeHtml(otherOwner.hero.name.split(' ')[0])}</span>`
          : `<span class="muted-text" style="font-size:10px">IN BAG</span>`;

      return `
        <button type="button"
                class="armory-card ${isSelf ? 'equipped-self' : ''}"
                data-equip-item="${item.id}"
                data-help="${escapeHtml(`${item.name} — Click to equip on ${hero.name}. Hover to preview stat deltas.`)}">
          <div class="armory-top">
            <div class="armory-name-wrap">
              <span class="armory-name rarity-${item.rarity}">${escapeHtml(item.name)}</span>
              ${item.slots ? renderMiniSockets(item, null) : ''}
            </div>
            ${tagHtml}
          </div>
          <div class="stat-chip-row">${formatItemStatChips(item.stats)}</div>
          <div class="armory-trait">✦ ${escapeHtml(item.trait)}</div>
          <div class="armory-desc">${escapeHtml(item.desc)}</div>
        </button>
      `;
    }).join('');

    const activeSlotLabel = (Data.SLOTS.find((s) => s.id === state.activeEquipSlot) || Data.SLOTS[0]).label;

    return `
      <div class="equip-grid stage-fade">
        <!-- Column 1: Equipped Slots -->
        <section class="ff-window">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="diamond-mark"></span>
              <h3 class="panel-title">${escapeHtml(hero.name.split(' ')[0].toUpperCase())} · SLOTS</h3>
            </div>
            <span class="gold-text" style="font-size:10.5px;font-weight:700">${escapeHtml(stats.job.name)}</span>
          </div>
          <div class="equip-panel-body">
            ${slotCards}
            <div class="equip-actions-bar">
              <button type="button" class="ff-action-btn gold" data-action="optimize-equip"
                      data-help="Automatically equip the strongest available gear suited for this hero's active Job.">
                OPTIMIZE
              </button>
              <button type="button" class="ff-action-btn subtle" data-action="unequip-slot"
                      data-help="Remove the item currently equipped in the selected slot.">
                UNEQUIP
              </button>
            </div>
          </div>
        </section>

        <!-- Column 2: Live Stat Preview Diff -->
        <section class="ff-window">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="diamond-mark"></span>
              <h3 class="panel-title">PARAMETER PREVIEW</h3>
            </div>
            <span class="cyan-text" style="font-size:10px;font-weight:700">HOVER GEAR</span>
          </div>
          <div id="equip-diff-panel">
            ${renderEquipDiffHtml(hero, stats, undefined)}
          </div>
        </section>

        <!-- Column 3: Compatible Armory -->
        <section class="ff-window">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="diamond-mark"></span>
              <h3 class="panel-title">ARMORY · ${escapeHtml(activeSlotLabel.toUpperCase())}</h3>
            </div>
            <span class="muted-text" style="font-size:10.5px">${compatible.length} COMPATIBLE</span>
          </div>
          <div class="armory-list">
            ${armoryCards}
          </div>
        </section>
      </div>
    `;
  }

  // ==========================================================================
  // RENDER: TAB 3 — CRYSTALS (MATERIA) & LINKED SYNERGIES
  // ==========================================================================
  function renderSocketContainerBlock(hero, container, label, stats) {
    const item = Engine.getEquip(hero.equipment[container]);
    const count = Engine.getActiveSocketCount(item);
    const links = (item && item.slots && item.slots.links) ? item.slots.links : [];
    const arr = hero.sockets[container] || [];

    const hasSynergyOnLink = (idx) => stats.synergies.some(
      (s) => s.container === container && s.pair[0] === idx && s.pair[1] === idx + 1
    );
    const isLinkedAfter = (idx) => links.some(([a, b]) => a === idx && b === idx + 1);

    let nodesHtml = '';
    if (!item || count === 0) {
      nodesHtml = `<div class="muted-text" style="font-size:12px">Equip a ${label.toLowerCase()} with Crystal sockets to channel Materia.</div>`;
    } else {
      for (let i = 0; i < count; i++) {
        const c = Engine.getCrystal(arr[i]);
        const isSel = state.selectedSocket.container === container && state.selectedSocket.index === i;
        nodesHtml += `
          <button type="button"
                  class="socket-node ${isSel ? 'selected' : ''}"
                  data-select-socket="${container}:${i}"
                  data-help="${escapeHtml(c ? `${c.name} (${c.category.toUpperCase()}): ${c.desc}` : `Empty ${label} Socket #${i + 1} — pick a Crystal from the Vault to socket it.`)}">
            <div class="socket-orb-well">
              ${c ? Art.crystalOrb(c.category, 24) : '<span class="muted-text" style="font-size:10px">+</span>'}
            </div>
            <span class="socket-node-name">${c ? escapeHtml(c.name) : 'Empty'}</span>
            <span class="socket-node-sub">${c ? 'LV ' + c.level : 'Slot ' + (i + 1)}</span>
          </button>
        `;
        if (i < count - 1) {
          if (isLinkedAfter(i)) {
            nodesHtml += `<div class="socket-bridge ${hasSynergyOnLink(i) ? 'synergy-lit' : ''}" title="Linked Slot Pair"></div>`;
          } else {
            nodesHtml += `<div class="socket-spacer"></div>`;
          }
        }
      }
    }

    return `
      <div class="socket-gear-block">
        <div class="socket-gear-head">
          <div class="socket-gear-title">
            ${Art.slotIcon(container)}
            <span>${label}: <span class="${item ? 'rarity-' + item.rarity : 'muted-text'}">${item ? escapeHtml(item.name) : 'None'}</span></span>
          </div>
          <span class="muted-text" style="font-size:10.5px">${count} SLOTS · ${links.length} LINKED</span>
        </div>
        <div class="socket-track">${nodesHtml}</div>
      </div>
    `;
  }

  function renderCrystalsTab(hero, stats) {
    // Clamp selected socket safely if current gear has fewer slots
    const curItem = Engine.getEquip(hero.equipment[state.selectedSocket.container]);
    const maxCount = Engine.getActiveSocketCount(curItem);
    if (maxCount === 0 || state.selectedSocket.index >= maxCount) {
      state.selectedSocket = { container: 'weapon', index: 0 };
    }

    const selCrystalId = (hero.sockets[state.selectedSocket.container] || [])[state.selectedSocket.index];
    const selCrystal = Engine.getCrystal(selCrystalId);

    const synergiesHtml = stats.synergies.length
      ? stats.synergies.map((s) => `
          <div class="synergy-card">
            <div class="synergy-card-head">
              <span class="synergy-card-title">✦ ${escapeHtml(s.title)}</span>
              <span class="mini-tag magnify">${escapeHtml(s.badge)}</span>
            </div>
            <div class="synergy-card-desc">${escapeHtml(s.desc)}</div>
          </div>
        `).join('')
      : `<div class="socket-gear-block"><div class="muted-text" style="font-size:12px">No active link synergies yet. Try pairing <strong class="cyan-text">Elemental</strong> or <strong class="cyan-text">Magnify (All)</strong> next to a Magic Crystal across a linked bridge!</div></div>`;

    const filters = [
      { id: 'all', label: 'ALL' },
      { id: 'magic', label: 'MAGIC' },
      { id: 'support', label: 'SUPPORT' },
      { id: 'summon', label: 'SUMMON' },
      { id: 'other', label: 'CMD / IND' }
    ];

    const filteredCrystals = Data.CRYSTALS.filter((c) => {
      if (state.crystalFilter === 'all') return true;
      if (state.crystalFilter === 'other') return c.category === 'command' || c.category === 'independent';
      return c.category === state.crystalFilter;
    });

    const vaultRows = filteredCrystals.map((c) => {
      const owner = Engine.getCrystalOwner(state.party, c.id);
      const isHere = owner && owner.hero.id === hero.id &&
        owner.container === state.selectedSocket.container &&
        owner.index === state.selectedSocket.index;

      let ownerTag = `<span class="muted-text" style="font-size:10px">IN VAULT</span>`;
      if (isHere) {
        ownerTag = `<span class="armory-tag self">IN SLOT</span>`;
      } else if (owner) {
        ownerTag = `<span class="armory-tag other">${escapeHtml(owner.hero.name.split(' ')[0])}</span>`;
      }

      const apPct = Math.min(100, Math.round((c.ap / c.nextAp) * 100));
      const grantNames = (c.grants || []).map((id) => Data.ABILITIES[id] ? Data.ABILITIES[id].name : '').filter(Boolean);

      return `
        <button type="button"
                class="crystal-vault-row"
                data-socket-crystal="${c.id}"
                data-help="${escapeHtml(`Socket ${c.name} into ${hero.name}'s ${state.selectedSocket.container.toUpperCase()} Slot #${state.selectedSocket.index + 1}.`)}">
          <div style="padding-top:2px">${Art.crystalOrb(c.category, 24)}</div>
          <div style="min-width:0">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="armory-name" style="font-size:13.5px">${escapeHtml(c.name)}</span>
              ${formatStars(c.level, c.maxLevel)}
            </div>
            <div class="stat-chip-row" style="margin:4px 0">
              ${formatItemStatChips(c.stats)}
              ${grantNames.length ? `<span class="stat-chip cyan-text">Grants: ${escapeHtml(grantNames.join(', '))}</span>` : ''}
            </div>
            <div class="armory-desc">${escapeHtml(c.desc)}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
            ${ownerTag}
            <div class="ap-bar-mini" title="AP ${c.ap.toLocaleString()} / ${c.nextAp.toLocaleString()}">
              <div class="ap-bar-fill" style="width:${apPct}%"></div>
            </div>
            <span class="muted-text tabular" style="font-size:9.5px">${c.level >= c.maxLevel ? 'MASTER' : apPct + '% AP'}</span>
          </div>
        </button>
      `;
    }).join('');

    return `
      <div class="crystals-grid stage-fade">
        <!-- Left: Socket Matrix & Synergies -->
        <section class="ff-window">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="diamond-mark"></span>
              <h3 class="panel-title">LINKED CRYSTAL MATRIX</h3>
            </div>
            ${selCrystal ? `<button type="button" class="ff-micro-btn warn" data-action="clear-socket">REMOVE SLOT</button>` : `<span class="cyan-text" style="font-size:10.5px;font-weight:700">SELECT SOCKET → PICK VAULT</span>`}
          </div>
          <div class="crystal-rig-body">
            ${renderSocketContainerBlock(hero, 'weapon', 'Weapon', stats)}
            ${renderSocketContainerBlock(hero, 'body', 'Armor', stats)}

            <div>
              <div class="quick-label" style="margin-bottom:7px">ACTIVE LINK SYNERGIES (${stats.synergies.length})</div>
              <div style="display:flex;flex-direction:column;gap:8px">
                ${synergiesHtml}
              </div>
            </div>
          </div>
        </section>

        <!-- Right: Shared Crystal Vault -->
        <section class="ff-window">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="diamond-mark"></span>
              <h3 class="panel-title">PARTY CRYSTAL VAULT</h3>
            </div>
            <span class="gold-text" style="font-size:10.5px;font-weight:700">
              TARGET: ${state.selectedSocket.container.toUpperCase()} #${state.selectedSocket.index + 1}
            </span>
          </div>
          <div class="filter-pills">
            ${filters.map((f) => `
              <button type="button" class="filter-pill ${state.crystalFilter === f.id ? 'active' : ''}" data-crystal-filter="${f.id}">
                ${f.label}
              </button>
            `).join('')}
          </div>
          <div class="vault-list">${vaultRows}</div>
        </section>
      </div>
    `;
  }

  // ==========================================================================
  // RENDER: TAB 4 — ABILITIES & MAGIC (WITH FIELD CASTING)
  // ==========================================================================
  function renderAbilitiesTab(hero, stats) {
    const filters = [
      { id: 'all', label: 'ALL' },
      { id: 'white', label: 'WHITE' },
      { id: 'black', label: 'BLACK' },
      { id: 'tech', label: 'TECHNIQUE' },
      { id: 'summon', label: 'SUMMON' },
      { id: 'limit', label: 'LIMIT' }
    ];

    const list = stats.abilities.filter((a) => state.abilityFilter === 'all' || a.school === state.abilityFilter);
    if (!list.some((a) => a.id === state.selectedAbilityId)) {
      state.selectedAbilityId = list[0] ? list[0].id : null;
    }
    const selectedAb = list.find((a) => a.id === state.selectedAbilityId) || list[0] || null;

    const cardsHtml = list.length ? list.map((ab) => {
      const isSel = selectedAb && ab.id === selectedAb.id;
      const cantAfford = ab.mp > hero.mp;
      const isCastable = Boolean(ab.fieldCast);
      return `
        <button type="button"
                class="ability-card ${isSel ? 'selected' : ''} ${ab.school === 'limit' ? 'limit-card' : ''}"
                data-select-ability="${ab.id}"
                data-help="${escapeHtml(`${ab.name} (${ab.mp} MP) — ${ab.desc}`)}">
          <div class="ability-top">
            <div class="ability-name-group">
              ${Art.elementIcon(ab.element)}
              <span class="ability-name">${escapeHtml(ab.name)}</span>
            </div>
            <span class="ability-mp tabular ${cantAfford ? 'cant-afford' : ''}">
              ${ab.school === 'limit' ? 'LIMIT' : (ab.mp > 0 ? ab.mp + ' MP' : '0 MP')}
            </span>
          </div>
          <div class="ability-meta-row">
            <span class="muted-text">${escapeHtml(ab.source)}</span>
            <span class="ability-badges">
              ${ab.magnified ? `<span class="mini-tag magnify">ALL</span>` : ''}
              ${isCastable ? `<span class="mini-tag castable">FIELD CAST</span>` : ''}
              ${ab.school === 'limit' ? `<span class="mini-tag limit">${hero.limitPct >= 100 ? 'READY' : hero.limitPct + '%'}</span>` : ''}
            </span>
          </div>
        </button>
      `;
    }).join('') : `<div class="muted-text" style="padding:16px">No abilities in this category. Socket Magic or Summon Crystals to learn more!</div>`;

    let inspectorHtml = `<div class="muted-text" style="padding:16px">Select an ability to inspect its details.</div>`;
    if (selectedAb) {
      const targetText = selectedAb.magnified
        ? (selectedAb.target === 'ally' ? 'All Allies (Magnified!)' : 'All Foes (Magnified!)')
        : ({ ally: 'Single Ally', allAllies: 'All Allies', foe: 'Single Foe', allFoes: 'All Foes', self: 'Self' }[selectedAb.target] || 'Single');

      const canFieldCast = Boolean(selectedAb.fieldCast) && (
        selectedAb.school === 'limit' ? hero.limitPct >= 100 : hero.mp >= selectedAb.mp
      );

      let ctaText = 'COMBAT ABILITY ONLY';
      if (selectedAb.fieldCast) {
        if (selectedAb.school === 'limit') {
          ctaText = hero.limitPct >= 100 ? `UNLEASH ${selectedAb.name.toUpperCase()}` : `LIMIT NOT READY (${hero.limitPct}%)`;
        } else if (hero.mp < selectedAb.mp) {
          ctaText = `INSUFFICIENT MP (${hero.mp}/${selectedAb.mp})`;
        } else if (selectedAb.magnified || selectedAb.target === 'allAllies') {
          ctaText = `CAST ${selectedAb.name.toUpperCase()} ON ALL ALLIES`;
        } else {
          ctaText = `CAST ${selectedAb.name.toUpperCase()} → CHOOSE ALLY`;
        }
      }

      inspectorHtml = `
        <div class="inspector-body">
          <div class="inspector-hero-head">
            <div class="inspector-emblem">${Art.elementIcon(selectedAb.element)}</div>
            <div>
              <div class="armory-name" style="font-size:17px">${escapeHtml(selectedAb.name)}</div>
              <div class="muted-text" style="font-size:11.5px">
                ${escapeHtml(selectedAb.school.toUpperCase())} · Learned via <span class="cyan-text">${escapeHtml(selectedAb.source)}</span>
              </div>
            </div>
          </div>

          <div class="inspector-stats-grid">
            <div class="inspector-stat-cell">
              <div class="inspector-stat-k">MP COST</div>
              <div class="inspector-stat-v tabular">${selectedAb.school === 'limit' ? '100% LIMIT' : selectedAb.mp + ' MP'}</div>
            </div>
            <div class="inspector-stat-cell">
              <div class="inspector-stat-k">POTENCY</div>
              <div class="inspector-stat-v tabular">${selectedAb.power > 0 ? selectedAb.power : 'SUPPORT'}</div>
            </div>
            <div class="inspector-stat-cell">
              <div class="inspector-stat-k">ELEMENT</div>
              <div class="inspector-stat-v">${escapeHtml(selectedAb.element.toUpperCase())}</div>
            </div>
            <div class="inspector-stat-cell">
              <div class="inspector-stat-k">SCOPE</div>
              <div class="inspector-stat-v ${selectedAb.magnified ? 'cyan-text' : ''}">${escapeHtml(targetText)}</div>
            </div>
          </div>

          <p class="hero-bio" style="font-size:12.5px">${escapeHtml(selectedAb.desc)}</p>

          ${selectedAb.magnified ? `
            <div class="synergy-card">
              <div class="synergy-card-title">✦ Magnify Link Active</div>
              <div class="synergy-card-desc">Linked with Magnify (All) Crystal — expands this spell to reach every target at once!</div>
            </div>
          ` : ''}

          <div class="cast-cta-wrap">
            <div class="vital-top" style="font-size:11.5px">
              <span class="muted-text">${escapeHtml(hero.name.toUpperCase())} CURRENT MP</span>
              <span class="tabular" style="font-weight:700">${hero.mp.toLocaleString()} / ${stats.maxMp.toLocaleString()}</span>
            </div>
            <button type="button"
                    class="cast-big-btn"
                    data-cast-ability="${selectedAb.id}"
                    ${canFieldCast ? '' : 'disabled'}
                    data-help="${escapeHtml(canFieldCast ? `Cast ${selectedAb.name} immediately outside combat.` : 'This ability can only be invoked during battle or requires more MP.')}">
              ${escapeHtml(ctaText)}
            </button>
          </div>
        </div>
      `;
    }

    return `
      <div class="abilities-grid stage-fade">
        <section class="ff-window">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="diamond-mark"></span>
              <h3 class="panel-title">${escapeHtml(hero.name.split(' ')[0].toUpperCase())} · ABILITIES (${list.length})</h3>
            </div>
            <span class="emerald-text" style="font-size:10.5px;font-weight:700">WHITE MAGIC CASTABLE ON FIELD</span>
          </div>
          <div class="filter-pills">
            ${filters.map((f) => `
              <button type="button" class="filter-pill ${state.abilityFilter === f.id ? 'active' : ''}" data-ability-filter="${f.id}">
                ${f.label}
              </button>
            `).join('')}
          </div>
          <div class="ability-cards-list">${cardsHtml}</div>
        </section>

        <section class="ff-window">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="diamond-mark"></span>
              <h3 class="panel-title">GRIMOIRE DETAILS</h3>
            </div>
          </div>
          ${inspectorHtml}
        </section>
      </div>
    `;
  }

  // ==========================================================================
  // RENDER: TAB 5 — JOBS & PASSIVE SUPPORT TRAITS
  // ==========================================================================
  function renderJobsTab(hero, stats) {
    const jobCards = hero.availableJobs.map((jobId) => {
      const job = Engine.getJob(jobId);
      const isAct = hero.jobId === jobId;
      const modKeys = ['hp', 'mp', 'str', 'vit', 'mag', 'spr', 'dex'];
      const modChips = modKeys.map((k) => {
        const pct = Math.round(job.mods[k] * 100);
        const cls = pct >= 115 ? 'high' : pct <= 90 ? 'low' : '';
        return `<span class="mod-chip ${cls}">${k.toUpperCase()} ${pct}%</span>`;
      }).join('');

      return `
        <button type="button"
                class="job-card ${isAct ? 'active' : ''}"
                data-select-job="${job.id}"
                data-help="${escapeHtml(`Switch ${hero.name}'s active Job Class to ${job.name} (${job.command}).`)}">
          <span class="row-cursor-float">${Art.glovedCursor()}</span>
          <div class="job-card-head">
            <div class="job-id-group">
              <div class="job-crest-circle" style="color:${job.color}">
                ${Art.jobEmblem(job.id)}
              </div>
              <div>
                <div class="job-card-name">${escapeHtml(job.name)}</div>
                <div class="job-cmd-lbl">COMMAND: ${escapeHtml(job.command.toUpperCase())}</div>
              </div>
            </div>
            <div style="text-align:right">
              ${isAct ? `<span class="armory-tag self">ACTIVE JOB</span>` : `<span class="muted-text" style="font-size:10px">CLICK TO SWITCH</span>`}
              <div style="margin-top:3px">${formatStars(job.rank, job.maxRank)}</div>
            </div>
          </div>
          <div class="job-mods-row">${modChips}</div>
          <div class="job-innate">✦ ${escapeHtml(job.innate)}</div>
          <div class="armory-desc">${escapeHtml(job.desc)}</div>
        </button>
      `;
    }).join('');

    const apStones = Array.from({ length: hero.apMax }, (_, i) => `
      <span class="ap-stone ${i < stats.apUsed ? 'filled' : ''}"></span>
    `).join('');

    const passiveCards = Data.PASSIVE_TRAITS.map((p) => {
      const isEq = hero.passives.includes(p.id);
      const canAfford = isEq || (stats.apUsed + p.cost <= hero.apMax);
      return `
        <button type="button"
                class="passive-card ${isEq ? 'equipped' : ''}"
                data-toggle-passive="${p.id}"
                ${canAfford ? '' : 'disabled'}
                data-help="${escapeHtml(`${p.name} (${p.cost} AP): ${p.desc}`)}">
          <span class="passive-check">${isEq ? '✓' : ''}</span>
          <div>
            <div style="font-weight:700;color:var(--text-bright);font-size:13px">${escapeHtml(p.name)}</div>
            <div class="armory-desc" style="margin-top:2px">${escapeHtml(p.desc)}</div>
          </div>
          <span class="passive-cost-badge tabular">${p.cost} AP</span>
        </button>
      `;
    }).join('');

    return `
      <div class="jobs-grid stage-fade">
        <section class="ff-window">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="diamond-mark"></span>
              <h3 class="panel-title">CRYSTAL JOB CLASSES</h3>
            </div>
            <span class="gold-text" style="font-size:10.5px;font-weight:700">INSTANT CLASS CHANGE</span>
          </div>
          <div class="jobs-list">${jobCards}</div>
        </section>

        <section class="ff-window">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="diamond-mark"></span>
              <h3 class="panel-title">SUPPORT TRAITS</h3>
            </div>
            <span class="gold-text tabular" style="font-size:11px;font-weight:800">${stats.apUsed} / ${hero.apMax} AP USED</span>
          </div>
          <div class="ap-meter-bar">
            <span class="quick-label">ABILITY STONES</span>
            <div class="ap-crystals">${apStones}</div>
          </div>
          <div class="passives-list">${passiveCards}</div>
        </section>
      </div>
    `;
  }

  // ==========================================================================
  // RENDER: FIELD SPELL TARGET PICKER MODAL
  // ==========================================================================
  function renderCastModal() {
    const modal = document.getElementById('cast-modal');
    const body = document.getElementById('cast-modal-body');
    const title = document.getElementById('cast-modal-title');
    const ab = state.castModalAbility;

    if (!ab) {
      modal.classList.add('hidden');
      return;
    }

    const caster = getSelectedHero();
    title.textContent = `CAST ${ab.name.toUpperCase()} — SELECT ALLY`;
    body.innerHTML = `
      <div class="cast-summary-banner">
        <span>Caster: <strong class="gold-text">${escapeHtml(caster.name)}</strong></span>
        <span class="tabular">Cost: <strong class="cyan-text">${ab.mp} MP</strong> · Remaining: ${caster.mp} MP</span>
      </div>
      ${state.party.map((ally) => {
        const st = Engine.computeStats(ally);
        const hpPct = Math.round((ally.hp / st.maxHp) * 100);
        const hpCls = hpStateClass(ally.hp, st.maxHp);
        return `
          <button type="button" class="target-row-btn" data-cast-target="${ally.id}">
            <span class="target-cursor">${Art.glovedCursor()}</span>
            <div class="target-mini-ava">${Art.portrait(ally.id, 'bust', 'modal_' + ally.id)}</div>
            <div style="min-width:0">
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px">
                <strong style="font-family:var(--font-display);font-size:14px">${escapeHtml(ally.name)}</strong>
                <span class="status-icons-mini">${ally.statuses.map((s) => `<span class="status-pill-tiny ${s}">${Art.statusIcon(s)}</span>`).join('')}</span>
              </div>
              <div class="gauge-track"><div class="gauge-fill hp ${hpCls}" style="width:${hpPct}%"></div></div>
            </div>
            <div class="tabular ${hpCls}" style="font-weight:700;font-size:12.5px;text-align:right">
              ${ally.hp.toLocaleString()}<span class="muted-text">/${st.maxHp.toLocaleString()}</span>
            </div>
          </button>
        `;
      }).join('')}
    `;
    modal.classList.remove('hidden');
  }

  // ==========================================================================
  // MASTER RENDER
  // ==========================================================================
  function render() {
    const hero = getSelectedHero();
    const stats = Engine.computeStats(hero);
    // Keep current HP/MP cleanly clamped to max
    hero.hp = Math.min(hero.hp, stats.maxHp);
    hero.mp = Math.min(hero.mp, stats.maxMp);

    renderTabs();
    renderPartySidebar();

    const stage = document.getElementById('main-stage');
    switch (state.activeTab) {
      case 'equip':
        stage.innerHTML = renderEquipTab(hero, stats);
        break;
      case 'crystals':
        stage.innerHTML = renderCrystalsTab(hero, stats);
        break;
      case 'abilities':
        stage.innerHTML = renderAbilitiesTab(hero, stats);
        break;
      case 'jobs':
        stage.innerHTML = renderJobsTab(hero, stats);
        break;
      default:
        stage.innerHTML = renderStatusTab(hero, stats);
        break;
    }

    renderCastModal();
  }

  // ==========================================================================
  // ACTIONS & INTERACTIVITY
  // ==========================================================================
  function selectHero(heroId) {
    if (state.selectedHeroId === heroId) return;
    state.selectedHeroId = heroId;
    state.selectedAbilityId = null;
    state.hoveredEquipId = undefined;
    Audio.play('cursor');
    render();
  }

  function selectTab(tabId) {
    if (state.activeTab === tabId) return;
    state.activeTab = tabId;
    state.hoveredEquipId = undefined;
    Audio.play('tab');
    render();
  }

  function toggleRow() {
    const hero = getSelectedHero();
    hero.row = hero.row === 'front' ? 'back' : 'front';
    Audio.play('confirm');
    showToast(`${hero.name} shifted to ${hero.row.toUpperCase()} ROW`);
    render();
  }

  function useQuickItem(itemId) {
    const item = state.items[itemId];
    if (!item || item.qty <= 0) return;
    const hero = getSelectedHero();
    const stats = Engine.computeStats(hero);

    if (itemId === 'hiPotion') {
      if (hero.hp >= stats.maxHp) {
        Audio.play('error');
        showToast(`${hero.name} is already at Full HP!`);
        return;
      }
      item.qty--;
      const before = hero.hp;
      hero.hp = Math.min(stats.maxHp, hero.hp + 1800);
      Audio.play('heal');
      queuePopup(hero.id, `+${(hero.hp - before).toLocaleString()} HP`, 'heal');
      showToast(`Used Hi-Potion on ${hero.name}!`);
    } else if (itemId === 'ether') {
      if (hero.mp >= stats.maxMp) {
        Audio.play('error');
        showToast(`${hero.name} is already at Full MP!`);
        return;
      }
      item.qty--;
      const before = hero.mp;
      hero.mp = Math.min(stats.maxMp, hero.mp + 160);
      Audio.play('crystal');
      queuePopup(hero.id, `+${(hero.mp - before).toLocaleString()} MP`, 'buff');
      showToast(`Used Turbo Ether on ${hero.name}!`);
    } else if (itemId === 'remedy') {
      if (!hero.statuses.includes('poison')) {
        Audio.play('error');
        showToast(`${hero.name} has no negative afflictions to cure.`);
        return;
      }
      item.qty--;
      hero.statuses = hero.statuses.filter((s) => s !== 'poison');
      Audio.play('heal');
      queuePopup(hero.id, 'CLEANSED!', 'buff');
      showToast(`Remedy purified ${hero.name}!`);
    }
    render();
  }

  function equipItem(equipId) {
    const hero = getSelectedHero();
    const item = Engine.getEquip(equipId);
    if (!item) return;

    if (hero.equipment[item.slot] === item.id) {
      Audio.play('cursor');
      return;
    }

    // If equipped on another hero, transfer smoothly
    const prevOwner = Engine.getEquipOwner(state.party, item.id, hero.id);
    if (prevOwner) {
      prevOwner.hero.equipment[prevOwner.slot] = null;
      if (prevOwner.slot === 'weapon' || prevOwner.slot === 'body') {
        prevOwner.hero.sockets[prevOwner.slot] = [null, null, null, null];
      }
    }

    hero.equipment[item.slot] = item.id;

    // Trim any crystals in sockets beyond the new gear's socket capacity
    if (item.slot === 'weapon' || item.slot === 'body') {
      const cap = Engine.getActiveSocketCount(item);
      const arr = hero.sockets[item.slot] || [null, null, null, null];
      for (let i = cap; i < arr.length; i++) arr[i] = null;
      hero.sockets[item.slot] = arr;
    }

    Audio.play('equip');
    const msg = prevOwner
      ? `Transferred ${item.name} from ${prevOwner.hero.name.split(' ')[0]} to ${hero.name.split(' ')[0]}!`
      : `${hero.name.split(' ')[0]} equipped ${item.name}!`;
    showToast(msg);
    render();
  }

  function unequipActiveSlot() {
    const hero = getSelectedHero();
    const slot = state.activeEquipSlot;
    if (!hero.equipment[slot]) {
      Audio.play('error');
      return;
    }
    const oldItem = Engine.getEquip(hero.equipment[slot]);
    hero.equipment[slot] = null;
    if (slot === 'weapon' || slot === 'body') {
      hero.sockets[slot] = [null, null, null, null];
    }
    Audio.play('cancel');
    showToast(`Unequipped ${oldItem ? oldItem.name : slot}.`);
    render();
  }

  function socketCrystal(crystalId) {
    const hero = getSelectedHero();
    const { container, index } = state.selectedSocket;
    const gear = Engine.getEquip(hero.equipment[container]);
    if (!gear || Engine.getActiveSocketCount(gear) <= index) {
      Audio.play('error');
      showToast('Select a valid equipment socket first.');
      return;
    }

    const c = Engine.getCrystal(crystalId);
    if (!c) return;

    // Remove from wherever it currently sits
    const owner = Engine.getCrystalOwner(state.party, crystalId);
    if (owner) {
      owner.hero.sockets[owner.container][owner.index] = null;
      // Clicking the crystal already in the selected slot removes it
      if (owner.hero.id === hero.id && owner.container === container && owner.index === index) {
        Audio.play('cancel');
        showToast(`Removed ${c.name} Crystal to Vault.`);
        render();
        return;
      }
    }

    if (!hero.sockets[container]) hero.sockets[container] = [null, null, null, null];
    hero.sockets[container][index] = crystalId;
    Audio.play('crystal');
    showToast(`Socketed ${c.name} into ${hero.name.split(' ')[0]}'s ${container.toUpperCase()}!`);
    render();
  }

  function clearSelectedSocket() {
    const hero = getSelectedHero();
    const { container, index } = state.selectedSocket;
    const oldId = (hero.sockets[container] || [])[index];
    if (!oldId) return;
    const c = Engine.getCrystal(oldId);
    hero.sockets[container][index] = null;
    Audio.play('cancel');
    showToast(`Returned ${c ? c.name : 'Crystal'} to Party Vault.`);
    render();
  }

  function initiateCastAbility(abilityId) {
    const hero = getSelectedHero();
    const stats = Engine.computeStats(hero);
    const ab = stats.abilities.find((a) => a.id === abilityId);
    if (!ab || !ab.fieldCast) return;

    // Party-wide abilities & Limit heal cast immediately without picking a single target
    if (ab.magnified || ab.target === 'allAllies' || ab.fieldCast === 'limitHeal') {
      const res = Engine.castFieldAbility(state.party, hero, ab, hero);
      if (!res.ok) {
        Audio.play('error');
        showToast(res.message);
        return;
      }
      Audio.play('heal');
      res.results.forEach((r) => queuePopup(r.heroId, r.text, r.kind));
      showToast(res.message);
      render();
      return;
    }

    // Otherwise open target selection dialog
    Audio.play('confirm');
    state.castModalAbility = ab;
    renderCastModal();
  }

  function executeCastOnTarget(targetHeroId) {
    const ab = state.castModalAbility;
    if (!ab) return;
    const caster = getSelectedHero();
    const target = state.party.find((h) => h.id === targetHeroId);
    if (!target) return;

    const res = Engine.castFieldAbility(state.party, caster, ab, target);
    state.castModalAbility = null;
    if (!res.ok) {
      Audio.play('error');
      showToast(res.message);
      render();
      return;
    }
    Audio.play('heal');
    res.results.forEach((r) => queuePopup(r.heroId, r.text, r.kind));
    showToast(res.message);
    render();
  }

  function switchJob(jobId) {
    const hero = getSelectedHero();
    if (hero.jobId === jobId) return;
    hero.jobId = jobId;
    const job = Engine.getJob(jobId);
    Audio.play('job');
    showToast(`${hero.name} changed Job to ${job.name}!`);
    render();
  }

  function togglePassive(passiveId) {
    const hero = getSelectedHero();
    const p = Engine.getPassive(passiveId);
    if (!p) return;
    const idx = hero.passives.indexOf(passiveId);
    if (idx !== -1) {
      hero.passives.splice(idx, 1);
      Audio.play('cancel');
    } else {
      const stats = Engine.computeStats(hero);
      if (stats.apUsed + p.cost > hero.apMax) {
        Audio.play('error');
        showToast(`Not enough AP stones remaining (${hero.apMax - stats.apUsed} free).`);
        return;
      }
      hero.passives.push(passiveId);
      Audio.play('confirm');
    }
    render();
  }

  function crystalRest() {
    state.party.forEach((h) => {
      const st = Engine.computeStats(h);
      const hpDiff = st.maxHp - h.hp;
      h.hp = st.maxHp;
      h.mp = st.maxMp;
      h.statuses = h.statuses.filter((s) => s !== 'poison');
      queuePopup(h.id, hpDiff > 0 ? `+${hpDiff.toLocaleString()} FULL` : 'RESTORED', 'heal');
    });
    Audio.play('heal');
    showToast('Party fully restored at the Save Crystal!');
    render();
  }

  function simulateSparHit() {
    state.party.forEach((h, i) => {
      const st = Engine.computeStats(h);
      const dmg = Math.round(st.maxHp * (0.16 + ((i * 7 + Date.now()) % 15) * 0.01));
      h.hp = Math.max(Math.round(st.maxHp * 0.14), h.hp - dmg);
      h.limitPct = Math.min(100, h.limitPct + 22);
      if (i === 2 && !h.statuses.includes('poison')) h.statuses.push('poison');
      queuePopup(h.id, `-${dmg.toLocaleString()}`, 'damage');
    });
    Audio.play('hit');
    showToast('Training Spar hit! Try casting Curaga, Esuna, or using Hi-Potions!');
    render();
  }

  // ==========================================================================
  // EVENT DELEGATION & KEYBOARD NAVIGATION
  // ==========================================================================
  function bindEvents() {
    // Global click delegation
    document.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) return selectTab(tabBtn.dataset.tab);

      const heroCard = e.target.closest('[data-hero-id]');
      if (heroCard) return selectHero(heroCard.dataset.heroId);

      const jumpEquip = e.target.closest('[data-jump-equip]');
      if (jumpEquip) {
        state.activeEquipSlot = jumpEquip.dataset.jumpEquip;
        return selectTab('equip');
      }

      const jumpTab = e.target.closest('[data-tab-jump]');
      if (jumpTab) return selectTab(jumpTab.dataset.tabJump);

      const useItemBtn = e.target.closest('[data-use-item]');
      if (useItemBtn) return useQuickItem(useItemBtn.dataset.useItem);

      const slotBtn = e.target.closest('[data-select-slot]');
      if (slotBtn) {
        state.activeEquipSlot = slotBtn.dataset.selectSlot;
        state.hoveredEquipId = undefined;
        Audio.play('cursor');
        return render();
      }

      const equipBtn = e.target.closest('[data-equip-item]');
      if (equipBtn) return equipItem(equipBtn.dataset.equipItem);

      const sockSelBtn = e.target.closest('[data-select-socket]');
      if (sockSelBtn) {
        const [container, idxStr] = sockSelBtn.dataset.selectSocket.split(':');
        state.selectedSocket = { container, index: parseInt(idxStr, 10) };
        Audio.play('cursor');
        return render();
      }

      const crysFilterBtn = e.target.closest('[data-crystal-filter]');
      if (crysFilterBtn) {
        state.crystalFilter = crysFilterBtn.dataset.crystalFilter;
        Audio.play('cursor');
        return render();
      }

      const sockCrysBtn = e.target.closest('[data-socket-crystal]');
      if (sockCrysBtn) return socketCrystal(sockCrysBtn.dataset.socketCrystal);

      const abFilterBtn = e.target.closest('[data-ability-filter]');
      if (abFilterBtn) {
        state.abilityFilter = abFilterBtn.dataset.abilityFilter;
        Audio.play('cursor');
        return render();
      }

      const abSelBtn = e.target.closest('[data-select-ability]');
      if (abSelBtn) {
        state.selectedAbilityId = abSelBtn.dataset.selectAbility;
        Audio.play('cursor');
        return render();
      }

      const castBtn = e.target.closest('[data-cast-ability]');
      if (castBtn) return initiateCastAbility(castBtn.dataset.castAbility);

      const targetBtn = e.target.closest('[data-cast-target]');
      if (targetBtn) return executeCastOnTarget(targetBtn.dataset.castTarget);

      const jobBtn = e.target.closest('[data-select-job]');
      if (jobBtn) return switchJob(jobBtn.dataset.selectJob);

      const passiveBtn = e.target.closest('[data-toggle-passive]');
      if (passiveBtn) return togglePassive(passiveBtn.dataset.togglePassive);

      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        const act = actionBtn.dataset.action;
        if (act === 'toggle-row') return toggleRow();
        if (act === 'optimize-equip') {
          const hero = getSelectedHero();
          const changes = Engine.optimizeHeroEquipment(state.party, hero);
          Audio.play('equip');
          showToast(changes.length ? `Optimized ${changes.length} slot(s) for ${hero.name.split(' ')[0]}!` : `${hero.name.split(' ')[0]} already wears optimal gear!`);
          return render();
        }
        if (act === 'unequip-slot') return unequipActiveSlot();
        if (act === 'clear-socket') return clearSelectedSocket();
      }
    });

    // Smooth non-flickering Live Stat Diff preview on Armory hover or keyboard focus
    const stage = document.getElementById('main-stage');
    const updateEquipPreview = (targetEl) => {
      if (state.activeTab !== 'equip') return;
      const card = targetEl.closest('[data-equip-item]');
      const unequipBtn = targetEl.closest('[data-action="unequip-slot"]');
      const nextId = card ? card.dataset.equipItem : (unequipBtn ? null : undefined);
      if (nextId === state.hoveredEquipId) return;
      state.hoveredEquipId = nextId;
      const diffEl = document.getElementById('equip-diff-panel');
      if (!diffEl) return;
      const hero = getSelectedHero();
      const baseStats = Engine.computeStats(hero);
      diffEl.innerHTML = renderEquipDiffHtml(hero, baseStats, nextId);
    };

    stage.addEventListener('mouseover', (e) => updateEquipPreview(e.target));
    stage.addEventListener('focusin', (e) => updateEquipPreview(e.target));

    stage.addEventListener('mouseleave', () => {
      if (state.activeTab !== 'equip' || state.hoveredEquipId === undefined) return;
      state.hoveredEquipId = undefined;
      const diffEl = document.getElementById('equip-diff-panel');
      if (!diffEl) return;
      const hero = getSelectedHero();
      diffEl.innerHTML = renderEquipDiffHtml(hero, Engine.computeStats(hero), undefined);
    });

    // Live Contextual Help Ribbon
    document.addEventListener('mouseover', (e) => {
      const helpNode = e.target.closest('[data-help]');
      if (helpNode) setHelpText(helpNode.dataset.help);
    });
    document.addEventListener('focusin', (e) => {
      const helpNode = e.target.closest('[data-help]');
      if (helpNode) setHelpText(helpNode.dataset.help);
    });

    // Header Controls
    document.getElementById('btn-theme').addEventListener('click', () => {
      state.themeIndex = (state.themeIndex + 1) % THEMES.length;
      const t = THEMES[state.themeIndex];
      document.documentElement.setAttribute('data-theme', t.id);
      document.getElementById('theme-label').textContent = t.label;
      Audio.play('confirm');
      showToast(`Window Palette: ${t.label}`);
    });

    document.getElementById('btn-audio').addEventListener('click', () => {
      Audio.enabled = !Audio.enabled;
      const dot = document.getElementById('audio-icon');
      const lbl = document.getElementById('audio-label');
      dot.classList.toggle('on', Audio.enabled);
      lbl.textContent = Audio.enabled ? 'SFX ON' : 'SFX OFF';
      if (Audio.enabled) Audio.play('confirm');
    });

    document.getElementById('btn-rest').addEventListener('click', crystalRest);
    document.getElementById('btn-spar').addEventListener('click', simulateSparHit);

    document.getElementById('btn-close-modal').addEventListener('click', () => {
      state.castModalAbility = null;
      Audio.play('cancel');
      renderCastModal();
    });

    document.getElementById('cast-modal').addEventListener('click', (e) => {
      if (e.target.id === 'cast-modal') {
        state.castModalAbility = null;
        Audio.play('cancel');
        renderCastModal();
      }
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'Escape' && state.castModalAbility) {
        state.castModalAbility = null;
        Audio.play('cancel');
        renderCastModal();
        return;
      }

      if (state.castModalAbility) return;

      if (e.key === '[' || e.key === ']') {
        const idx = state.party.findIndex((h) => h.id === state.selectedHeroId);
        const dir = e.key === ']' ? 1 : -1;
        const next = state.party[(idx + dir + state.party.length) % state.party.length];
        selectHero(next.id);
      } else if (e.key.toLowerCase() === 'q' || e.key.toLowerCase() === 'e') {
        const idx = TABS.findIndex((t) => t.id === state.activeTab);
        const dir = e.key.toLowerCase() === 'e' ? 1 : -1;
        selectTab(TABS[(idx + dir + TABS.length) % TABS.length].id);
      } else if (e.key >= '1' && e.key <= '5') {
        const t = TABS[parseInt(e.key, 10) - 1];
        if (t) selectTab(t.id);
      } else if (e.key.toLowerCase() === 'r') {
        toggleRow();
      }
    });
  }

  // ==========================================================================
  // LIVE PLAY TIME CLOCK & AMBIENT AETHER PARTICLES
  // ==========================================================================
  function startPlayClock() {
    const el = document.getElementById('play-time');
    function tick() {
      const hrs = Math.floor(state.playSeconds / 3600);
      const mins = Math.floor((state.playSeconds % 3600) / 60);
      const secs = state.playSeconds % 60;
      el.textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      state.playSeconds++;
    }
    tick();
    setInterval(tick, 1000);
  }

  function startAetherCanvas() {
    const canvas = document.getElementById('aether-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0;
    const motes = [];
    const MOTE_COUNT = 46;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < MOTE_COUNT; i++) {
      motes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.4,
        vy: -0.14 - Math.random() * 0.34,
        vx: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2,
        gold: Math.random() > 0.72
      });
    }

    function frame(t) {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.y += m.vy;
        m.x += m.vx + Math.sin(t * 0.0007 + m.phase) * 0.14;
        if (m.y < -12) { m.y = h + 12; m.x = Math.random() * w; }
        if (m.x < -12) m.x = w + 12;
        if (m.x > w + 12) m.x = -12;

        const alpha = 0.22 + 0.34 * (0.5 + 0.5 * Math.sin(t * 0.0018 + m.phase));
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.4);
        if (m.gold) {
          grad.addColorStop(0, `rgba(255, 232, 160, ${alpha})`);
          grad.addColorStop(1, 'rgba(255, 210, 110, 0)');
        } else {
          grad.addColorStop(0, `rgba(128, 226, 255, ${alpha})`);
          grad.addColorStop(1, 'rgba(62, 134, 255, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Boot
  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    render();
    startPlayClock();
    startAetherCanvas();
  });
})(window);

/* Character screen behavior.
   State is one small object; regions are updated in place where motion matters
   (meters, tiles, portraits) and rebuilt where it does not (gear list, abilities). */
(function () {
  'use strict';

  const D = window.CODEX;
  const fmt = new Intl.NumberFormat('en-US');
  const MINUS = '−'; // true minus sign, not a hyphen

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id, size = 'ui-icon--md', extra = '') =>
    `<svg class="ui-icon ${size} ${extra}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;

  const screen = $('#screen');
  const state = { memberId: D.party[0].id, tab: 'equip', slotId: 'weapon', optionId: null, status: '' };

  /* Equipment is mutable per member; everything else is read-only data. */
  const equipment = {};
  D.party.forEach((m) => { equipment[m.id] = Object.assign({}, m.equipped); });

  /* ---------- Rules ---------- */

  const member = () => D.party.find((m) => m.id === state.memberId);
  const slotById = (id) => D.slots.find((s) => s.id === id);
  const itemById = (id) => (id ? D.items[id] : null);
  const firstName = (m) => m.name.split(' ')[0];

  function totals(m, equipped) {
    const t = Object.assign({}, m.base);
    Object.values(equipped).forEach((id) => {
      const it = itemById(id);
      if (!it) return;
      Object.keys(it.stats).forEach((k) => { t[k] = (t[k] || 0) + it.stats[k]; });
    });
    return t;
  }

  function optionsFor(m, slotId) {
    return Object.keys(D.items)
      .filter((id) => {
        const it = D.items[id];
        return it.slot === slotId && (it.jobs === 'all' || it.jobs.indexOf(m.job) !== -1);
      })
      .map((id) => ({ id, it: D.items[id] }));
  }

  /* Totals if the highlighted option were equipped, or null when nothing would change. */
  function previewTotals(m) {
    const current = equipment[m.id][state.slotId];
    if (!state.optionId || state.optionId === current) return null;
    return totals(m, Object.assign({}, equipment[m.id], { [state.slotId]: state.optionId }));
  }

  /* ---------- Small templates ---------- */

  function pips(rarityKey) {
    const n = D.rarities[rarityKey].pips;
    let out = '';
    for (let i = 1; i <= 4; i += 1) out += `<span class="ui-pips__pip${i <= n ? ' is-filled' : ''}"></span>`;
    return `<span class="ui-pips" aria-hidden="true">${out}</span>`;
  }

  function delta(n) {
    if (!n) return '';
    const up = n > 0;
    return `<span class="ui-delta ${up ? 'ui-delta--gain' : 'ui-delta--loss'}">` +
      `<span class="ui-delta__arrow ${up ? 'ui-delta__arrow--up' : 'ui-delta__arrow--down'}" aria-hidden="true"></span>` +
      `<span>${up ? '+' : MINUS}${fmt.format(Math.abs(n))}</span>` +
      `<span class="ui-visually-hidden">${up ? ' increase' : ' decrease'}</span></span>`;
  }

  const heading = (text) =>
    `<h3 class="ui-heading"><span class="ui-heading__mark" aria-hidden="true"></span>${esc(text)}</h3>`;

  /* ---------- Build once ---------- */

  function buildHeader() {
    $('#gil').textContent = fmt.format(D.gil);
    $('#playtime').textContent = D.playtime;
  }

  function buildRoster() {
    $('#roster').innerHTML = D.party.map((m) => {
      const job = D.jobs[m.job];
      return `<button class="party-roster__member" type="button" data-member="${m.id}">` +
        `<span class="party-roster__thumb"><img class="party-roster__image" src="${m.image}" alt="" width="1024" height="1536" decoding="async"></span>` +
        `<span class="party-roster__text">` +
          `<span class="party-roster__name">${esc(m.name)}</span>` +
          `<span class="party-roster__meta">${job.label} · Lv\u00a0${m.level}</span>` +
          `<span class="party-roster__hp ui-meter" aria-hidden="true"><span class="ui-meter__fill" style="--fill:${m.hp[0] / m.hp[1]}"></span></span>` +
          `<span class="ui-visually-hidden">HP ${fmt.format(m.hp[0])} of ${fmt.format(m.hp[1])}</span>` +
        `</span>` +
        `<span class="party-roster__pointer" aria-hidden="true"></span>` +
        `</button>`;
    }).join('');
  }

  function buildStage() {
    const art = $('#hero-art');
    D.party.forEach((m) => {
      const img = new Image();
      img.className = 'hero-stage__portrait';
      img.width = 1024;
      img.height = 1536;
      img.decoding = 'async';
      img.alt = '';
      img.dataset.member = m.id;
      img.addEventListener('load', updateArtState);
      img.addEventListener('error', updateArtState);
      img.src = m.image;
      art.appendChild(img);
    });

    const board = $('.hero-stage__board');
    D.slots.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'gear-slot ui-surface ui-surface--elevation-1';
      b.dataset.slot = s.id;
      b.dataset.key = `slot-${s.id}`;
      b.style.setProperty('--slot-area', s.area);
      board.appendChild(b);
    });

    const meters = [
      { key: 'hp', label: 'HP', mod: 'vital-meter--hp' },
      { key: 'mp', label: 'MP', mod: 'vital-meter--mp' },
      { key: 'exp', label: 'EXP', mod: 'vital-meter--exp' }
    ];
    $('#hero-vitals').innerHTML = meters.map((v) =>
      `<div class="vital-meter ${v.mod}" data-vital="${v.key}">` +
        `<div class="vital-meter__head"><span class="vital-meter__label">${v.label}</span>` +
        `<span class="vital-meter__value"><span data-now></span><span class="vital-meter__max" data-max></span></span></div>` +
        `<span class="ui-meter" aria-hidden="true"><span class="ui-meter__fill" style="--fill:0"></span></span>` +
        (v.key === 'exp' ? `<span class="vital-meter__note" data-note></span>` : '') +
      `</div>`).join('');
  }

  function buildLedger() {
    $('#ledger').innerHTML =
      `<div class="stats-ledger__section">${heading('Attributes')}<ul>` +
        D.attributes.map((a) =>
          `<li class="attribute-row" data-attr="${a.id}"><span>${a.label}</span>` +
          `<span class="ui-meter" aria-hidden="true"><span class="ui-meter__fill" style="--fill:0"></span></span>` +
          `<span class="attribute-row__value"></span></li>`).join('') +
      `</ul></div>` +
      `<div class="stats-ledger__section">${heading('Combat')}` +
        `<p class="stats-ledger__hint" id="ledger-hint"></p>` +
        `<ul class="stats-ledger__combat">` +
        D.combatStats.map((s) =>
          `<li class="combat-stat" data-stat="${s.id}"><span class="combat-stat__label">${s.label}</span>` +
          `<span class="combat-stat__line"><span class="combat-stat__value"></span><span class="combat-stat__delta"></span></span></li>`).join('') +
      `</ul></div>` +
      `<div class="stats-ledger__section">${heading('Resistances')}<ul>` +
        D.elements.map((e) =>
          `<li class="resistance-row" data-element="${e.id}" style="--element-color: var(--element-${e.id})">` +
          icon(e.icon, 'ui-icon--sm', 'resistance-row__icon') +
          `<span>${e.label}</span><span class="resistance-row__word"></span><span class="resistance-row__value"></span></li>`).join('') +
      `</ul></div>`;
  }

  /* ---------- Update in place ---------- */

  function updateRoster() {
    $$('.party-roster__member').forEach((b) => {
      const current = b.dataset.member === state.memberId;
      b.classList.toggle('is-current', current);
      if (current) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }

  function updateArtState() {
    const art = $('#hero-art');
    const img = $(`.hero-stage__portrait[data-member="${state.memberId}"]`);
    if (!img) return;
    const ready = img.complete && img.naturalWidth > 0;
    const failed = img.complete && img.naturalWidth === 0;
    art.classList.toggle('is-loading', !ready && !failed);
    art.classList.toggle('is-broken', failed);
  }

  function updateStage() {
    const m = member();
    const job = D.jobs[m.job];

    const seal = $('#hero-level');
    seal.textContent = m.level;
    seal.setAttribute('role', 'img');
    seal.setAttribute('aria-label', `Level ${m.level}`);

    $('#hero-name').textContent = m.name;
    $('#hero-job').textContent = job.label;
    $('#hero-job-icon').setAttribute('href', `#${job.icon}`);
    $('#hero-epithet').textContent = m.epithet;
    document.title = `${m.name} · Party Status`;

    $$('.hero-stage__portrait').forEach((img) => {
      const current = img.dataset.member === m.id;
      img.classList.toggle('is-current', current);
      img.setAttribute('aria-hidden', String(!current));
      img.alt = current ? `${m.name}, ${job.label}` : '';
    });
    updateArtState();

    setVital('hp', m.hp[0], m.hp[1]);
    setVital('mp', m.mp[0], m.mp[1]);
    setVital('exp', m.exp[0], m.exp[1], `${fmt.format(m.exp[1] - m.exp[0])} to level ${m.level + 1}`);
  }

  function setVital(key, now, max, note) {
    const el = $(`[data-vital="${key}"]`);
    $('[data-now]', el).textContent = fmt.format(now);
    $('[data-max]', el).textContent = ` / ${fmt.format(max)}`;
    $('.ui-meter__fill', el).style.setProperty('--fill', now / max);
    if (note) $('[data-note]', el).textContent = note;
  }

  function updateTiles() {
    const m = member();
    $$('.gear-slot').forEach((b) => {
      const s = slotById(b.dataset.slot);
      const it = itemById(equipment[m.id][s.id]);
      const selected = state.slotId === s.id;
      b.classList.toggle('is-selected', selected);
      if (selected) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');

      if (it) {
        const r = D.rarities[it.rarity];
        b.style.setProperty('--rarity-color', r.color);
        b.innerHTML =
          `<span class="gear-slot__head"><span class="gear-slot__icon">${icon(s.icon)}</span><span class="gear-slot__label">${s.label}</span></span>` +
          `<span class="gear-slot__name">${esc(it.name)}</span>` +
          `<span class="gear-slot__rarity">${pips(it.rarity)}<span>${r.label}</span></span>`;
      } else {
        b.style.removeProperty('--rarity-color');
        b.innerHTML =
          `<span class="gear-slot__head"><span class="gear-slot__icon">${icon(s.icon)}</span><span class="gear-slot__label">${s.label}</span></span>` +
          `<span class="gear-slot__name gear-slot__name--empty">Nothing equipped</span>` +
          `<span class="gear-slot__rarity"><span>Choose gear</span></span>`;
      }
    });
  }

  function updateLedger() {
    const m = member();
    const now = totals(m, equipment[m.id]);
    const next = previewTotals(m);

    D.attributes.forEach((a) => {
      const row = $(`[data-attr="${a.id}"]`);
      const v = m.attributes[a.id];
      $('.attribute-row__value', row).textContent = v;
      $('.ui-meter__fill', row).style.setProperty('--fill', v / 99);
    });

    D.combatStats.forEach((s) => {
      const row = $(`[data-stat="${s.id}"]`);
      $('.combat-stat__value', row).textContent = fmt.format(now[s.id] || 0);
      $('.combat-stat__delta', row).innerHTML = next ? delta((next[s.id] || 0) - (now[s.id] || 0)) : '';
    });

    const it = itemById(state.optionId);
    $('#ledger-hint').textContent = next && it ? `Preview: ${it.name}` : 'Current gear';

    D.elements.forEach((e) => {
      const row = $(`[data-element="${e.id}"]`);
      const v = m.resist[e.id];
      const word = $('.resistance-row__word', row);
      let label = 'Neutral';
      let mod = 'resistance-row__word--neutral';
      if (v >= 100) { label = 'Immune'; mod = 'resistance-row__word--resist'; }
      else if (v > 0) { label = 'Resists'; mod = 'resistance-row__word--resist'; }
      else if (v < 0) { label = 'Weak'; mod = 'resistance-row__word--weak'; }
      word.className = `resistance-row__word ${mod}`;
      word.textContent = label;
      $('.resistance-row__value', row).textContent = v === 0 ? '0%' : `${v > 0 ? '+' : MINUS}${Math.abs(v)}%`;
    });
  }

  /* ---------- Equipment panel ---------- */

  function optionHtml(m, slot, id, it, currentId) {
    const r = D.rarities[it.rarity];
    const selected = id === state.optionId;
    const locked = m.level < it.req;
    const isCurrent = id === currentId;

    let result;
    if (isCurrent) {
      result = `<span class="gear-option__equipped">${icon('ui-check', 'ui-icon--sm')}Equipped</span>`;
    } else if (locked) {
      result = `<span class="gear-option__locked">${icon('ui-lock', 'ui-icon--sm')}Lv\u00a0${it.req}</span>`;
    } else {
      const before = totals(m, equipment[m.id]);
      const after = totals(m, Object.assign({}, equipment[m.id], { [slot.id]: id }));
      let best = null;
      D.combatStats.forEach((s) => {
        const d = (after[s.id] || 0) - (before[s.id] || 0);
        if (d && (!best || Math.abs(d) > Math.abs(best.d))) best = { s, d };
      });
      result = best
        ? `<span class="gear-option__delta">${delta(best.d)}</span><span class="gear-option__stat">${best.s.label}</span>`
        : `<span class="gear-option__same">No change</span>`;
    }

    return `<div class="gear-option${selected ? ' is-selected' : ''}" role="option" aria-selected="${selected}" tabindex="${selected ? 0 : -1}" ` +
      `data-option="${id}" data-key="opt-${id}" style="--rarity-color:${r.color}">` +
      `<span class="gear-option__text">` +
        `<span class="gear-option__name">${esc(it.name)}</span>` +
        `<span class="gear-option__meta">${pips(it.rarity)}<span>${r.label} · ${esc(it.kind)}</span></span>` +
      `</span>` +
      `<span class="gear-option__result">${result}</span>` +
      `</div>`;
  }

  function renderEquip() {
    const panel = $('#panel-equip');
    const hadFocus = panel.contains(document.activeElement);
    const m = member();
    const slot = slotById(state.slotId);
    const opts = optionsFor(m, slot.id);
    const currentId = equipment[m.id][slot.id];
    const current = itemById(currentId);

    if (!opts.some((o) => o.id === state.optionId)) {
      state.optionId = currentId || (opts[0] && opts[0].id) || null;
    }

    const alternatives = opts.filter((o) => o.id !== currentId).length;
    panel.innerHTML =
      `<div class="gear-picker">` +
        heading(slot.label) +
        `<div class="gear-picker__list" role="listbox" id="gear-list" aria-label="${esc(firstName(m))}’s ${slot.plural}">` +
          opts.map((o) => optionHtml(m, slot, o.id, o.it, currentId)).join('') +
        `</div>` +
        (alternatives === 0
          ? `<p class="gear-picker__empty">Nothing else in the pack fits ${esc(firstName(m))}’s ${slot.label.toLowerCase()} slot. Gear found on the road will appear here.</p>`
          : '') +
        `<div class="gear-preview" id="gear-preview"></div>` +
        `<div class="gear-picker__actions">` +
          `<button class="ui-button ui-button--primary" type="button" id="equip-button"></button>` +
          `<p class="gear-picker__reason" id="equip-reason" hidden></p>` +
          `<p class="gear-picker__status" role="status" id="equip-status"></p>` +
        `</div>` +
      `</div>`;

    $('#equip-status').textContent = state.status;
    renderPreview();

    if (hadFocus) {
      const target = $(`[data-key="opt-${state.optionId}"]`, panel);
      if (target) target.focus({ preventScroll: true });
    }
  }

  function renderPreview() {
    const m = member();
    const slot = slotById(state.slotId);
    const it = itemById(state.optionId);
    const currentId = equipment[m.id][slot.id];
    const current = itemById(currentId);
    const preview = $('#gear-preview');
    const button = $('#equip-button');
    const reason = $('#equip-reason');

    if (!it) {
      preview.innerHTML = '';
      button.hidden = true;
      reason.hidden = true;
      updateLedger();
      return;
    }

    const r = D.rarities[it.rarity];
    const isCurrent = state.optionId === currentId;
    const locked = m.level < it.req;
    const before = totals(m, equipment[m.id]);
    const after = totals(m, Object.assign({}, equipment[m.id], { [slot.id]: state.optionId }));

    let rows;
    let subhead;
    if (isCurrent) {
      subhead = 'Currently grants';
      rows = D.combatStats.filter((s) => it.stats[s.id]).map((s) =>
        `<li class="change-row"><span class="change-row__label">${s.label}</span><span></span>` +
        `<span class="change-row__granted">${it.stats[s.id] > 0 ? '+' : MINUS}${Math.abs(it.stats[s.id])}</span></li>`);
    } else {
      subhead = current ? `Replaces ${current.name}` : 'Fills an empty slot';
      rows = D.combatStats.filter((s) => (after[s.id] || 0) !== (before[s.id] || 0)).map((s) => {
        const d = (after[s.id] || 0) - (before[s.id] || 0);
        return `<li class="change-row"><span class="change-row__label">${s.label}</span>` +
          `<span class="change-row__values"><span>${fmt.format(before[s.id] || 0)}</span><span class="change-row__arrow" aria-hidden="true"></span>` +
          `<span class="change-row__to"><span class="ui-visually-hidden">to </span>${fmt.format(after[s.id] || 0)}</span></span>` +
          `<span class="change-row__delta">${delta(d)}</span></li>`;
      });
    }

    preview.style.setProperty('--rarity-color', r.color);
    preview.innerHTML =
      `<div><h4 class="gear-preview__name">${esc(it.name)}</h4>` +
        `<p class="gear-preview__meta">${pips(it.rarity)}<span>${r.label} ${esc(it.kind.toLowerCase())}</span><span aria-hidden="true">·</span><span>Requires Lv ${it.req}</span></p></div>` +
      `<p class="gear-preview__desc">${esc(it.desc)}</p>` +
      `<div><h5 class="gear-preview__subhead">${subhead}</h5>` +
        (rows.length ? `<ul class="change-list">${rows.join('')}</ul>` : `<p class="gear-preview__note">No stat changes.</p>`) +
      `</div>`;

    button.hidden = false;
    button.removeAttribute('aria-describedby');
    if (isCurrent) {
      button.disabled = true;
      button.innerHTML = `${icon('ui-check', 'ui-icon--sm')}Equipped`;
      reason.hidden = true;
    } else if (locked) {
      button.disabled = true;
      button.textContent = `Equip ${it.name}`;
      reason.hidden = false;
      reason.innerHTML = `${icon('ui-lock', 'ui-icon--sm')}<span>Requires level ${it.req}. ${esc(firstName(m))} is level ${m.level}.</span>`;
      button.setAttribute('aria-describedby', 'equip-reason');
    } else {
      button.disabled = false;
      button.textContent = `Equip ${it.name}`;
      reason.hidden = true;
    }

    updateLedger();
  }

  function selectOption(id, focus) {
    state.optionId = id;
    state.status = '';
    $('#equip-status').textContent = '';
    $$('.gear-option').forEach((el) => {
      const sel = el.dataset.option === id;
      el.classList.toggle('is-selected', sel);
      el.setAttribute('aria-selected', String(sel));
      el.tabIndex = sel ? 0 : -1;
      if (sel && focus) el.focus({ preventScroll: false });
    });
    renderPreview();
  }

  function equipSelected() {
    const m = member();
    const slot = slotById(state.slotId);
    const it = itemById(state.optionId);
    if (!it || m.level < it.req || equipment[m.id][slot.id] === state.optionId) return;

    const previous = itemById(equipment[m.id][slot.id]);
    const before = totals(m, equipment[m.id]);
    equipment[m.id][slot.id] = state.optionId;
    const after = totals(m, equipment[m.id]);

    const changes = D.combatStats
      .filter((s) => (after[s.id] || 0) !== (before[s.id] || 0))
      .map((s) => `${s.label} ${fmt.format(before[s.id] || 0)} to ${fmt.format(after[s.id] || 0)}`);
    state.status = `Equipped ${it.name}${previous ? ` in place of ${previous.name}` : ''}.${changes.length ? ` ${changes.join(', ')}.` : ''}`;

    updateTiles();
    renderEquip(); // also refreshes the ledger through renderPreview()
    const target = $(`[data-key="opt-${state.optionId}"]`);
    if (target) target.focus({ preventScroll: true });
  }

  /* ---------- Abilities panel ---------- */

  function renderAbilities() {
    const m = member();
    const list = D.abilities[m.job];
    const learned = list.filter((a) => m.level >= a.req).length;

    $('#panel-abilities').innerHTML =
      `<div class="ability-panel">` +
        `<div class="ability-panel__head">${heading(`${D.jobs[m.job].label} abilities`)}<p class="ability-panel__count">${learned} of ${list.length} learned</p></div>` +
        `<ul class="ability-list">` +
        list.map((a) => {
          const locked = m.level < a.req;
          const glyph = locked ? 'ui-lock' : (a.element ? `element-${a.element}` : (a.kind === 'Magic' ? 'ability-magic' : 'ability-skill'));
          const elementStyle = !locked && a.element ? ` style="--element-color: var(--element-${a.element})"` : '';
          const kind = a.element ? `${a.kind} · ${a.element.charAt(0).toUpperCase()}${a.element.slice(1)}` : a.kind;
          const cost = locked
            ? `${icon('ui-lock', 'ui-icon--sm')}Lv\u00a0${a.req}`
            : (a.cost ? `${a.cost} MP` : 'No MP');
          return `<li class="ability-row${locked ? ' is-locked' : ''}">` +
            `<span class="ability-row__icon"${elementStyle}>${icon(glyph)}</span>` +
            `<span class="ability-row__text"><span class="ability-row__title"><span class="ability-row__name">${esc(a.name)}</span>` +
              `<span class="ability-row__kind">${esc(kind)}</span></span>` +
              `<span class="ability-row__desc">${esc(a.desc)}</span></span>` +
            `<span class="ability-row__cost">${cost}</span></li>`;
        }).join('') +
        `</ul></div>`;
  }

  /* ---------- Actions ---------- */

  function renderAll() {
    updateRoster();
    updateStage();
    updateTiles();
    renderEquip();      // refreshes the ledger
    renderAbilities();
  }

  function selectMember(id) {
    if (id === state.memberId) return;
    state.memberId = id;
    state.optionId = null;
    state.status = '';
    renderAll();
  }

  function stepMember(dir) {
    const i = D.party.findIndex((m) => m.id === state.memberId);
    selectMember(D.party[(i + dir + D.party.length) % D.party.length].id);
  }

  function selectSlot(id, fromKeyboard) {
    state.slotId = id;
    state.optionId = null;
    state.status = '';
    if (state.tab !== 'equip') setTab('equip', false);
    updateTiles();
    renderEquip();
    if (fromKeyboard) {
      const target = $(`[data-key="opt-${state.optionId}"]`);
      if (target) target.focus();
    }
  }

  function setTab(tab, focus) {
    state.tab = tab;
    ['equip', 'abilities'].forEach((t) => {
      const on = t === tab;
      const btn = $(`#tab-${t}`);
      btn.classList.toggle('is-current', on);
      btn.setAttribute('aria-selected', String(on));
      btn.tabIndex = on ? 0 : -1;
      $(`#panel-${t}`).hidden = !on;
      if (on && focus) btn.focus();
    });
  }

  /* ---------- Events ---------- */

  function bind() {
    $('#roster').addEventListener('click', (e) => {
      const b = e.target.closest('.party-roster__member');
      if (b) selectMember(b.dataset.member);
    });

    $('.hero-stage__board').addEventListener('click', (e) => {
      const b = e.target.closest('.gear-slot');
      if (b) selectSlot(b.dataset.slot, e.detail === 0); // detail 0 = activated from the keyboard
    });

    const tabs = ['equip', 'abilities'];
    $('.detail-pane__tablist').addEventListener('click', (e) => {
      const b = e.target.closest('.detail-pane__tab');
      if (b) setTab(b.id.replace('tab-', ''), false);
    });
    $('.detail-pane__tablist').addEventListener('keydown', (e) => {
      const i = tabs.indexOf(state.tab);
      let next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); setTab(next, true); }
    });

    const equipPanel = $('#panel-equip');
    equipPanel.addEventListener('click', (e) => {
      const opt = e.target.closest('.gear-option');
      if (opt) { selectOption(opt.dataset.option, false); return; }
      if (e.target.closest('#equip-button')) equipSelected();
    });
    equipPanel.addEventListener('dblclick', (e) => {
      if (e.target.closest('.gear-option')) equipSelected();
    });
    equipPanel.addEventListener('keydown', (e) => {
      const opt = e.target.closest('.gear-option');
      if (!opt) return;
      const ids = $$('.gear-option', equipPanel).map((el) => el.dataset.option);
      const i = ids.indexOf(opt.dataset.option);
      let next = null;
      if (e.key === 'ArrowDown') next = ids[(i + 1) % ids.length];
      else if (e.key === 'ArrowUp') next = ids[(i - 1 + ids.length) % ids.length];
      else if (e.key === 'Home') next = ids[0];
      else if (e.key === 'End') next = ids[ids.length - 1];
      if (next) { e.preventDefault(); selectOption(next, true); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); equipSelected(); }
    });

    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['Shift', 'Control', 'Alt', 'Meta'].indexOf(e.key) === -1) screen.classList.add('is-keyboard');

      const key = e.key.toLowerCase();
      if (key === 'q') stepMember(-1);
      else if (key === 'e') stepMember(1);
      else if (e.key === 'Escape') {
        const tile = $(`[data-key="slot-${state.slotId}"]`);
        if (tile && document.activeElement !== tile) tile.focus();
      }
    });
    document.addEventListener('pointerdown', () => screen.classList.remove('is-keyboard'));
  }

  /* ---------- Go ---------- */

  buildHeader();
  buildRoster();
  buildStage();
  buildLedger();
  bind();
  renderAll();
})();

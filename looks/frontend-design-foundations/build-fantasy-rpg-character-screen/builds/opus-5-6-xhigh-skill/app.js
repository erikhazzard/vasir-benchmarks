(() => {
  const { SLOTS, ITEMS, STATS, ELEMENTS, PARTY, JOURNEY } = window.GameData;
  const $ = (id) => document.getElementById(id);
  const itemById = new Map(ITEMS.map((item) => [item.id, item]));
  const number = new Intl.NumberFormat('en-US');
  const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const ROLE_STAT = { physical: 'atk', magical: 'mat' };
  const SLOT_STAT = { head: 'mdf', body: 'def', arms: 'def' };
  const LIST_NAMES = {
    Lance: 'Lances', Bell: 'Bells', Staff: 'Staves', Greatsword: 'Greatswords',
    head: 'Headgear', body: 'Armor', arms: 'Armwear', charm: 'Accessories',
  };
  const AFFINITY_WORDS = { '-1': 'Weak', 0: 'Normal', 1: 'Halves', 2: 'Nullifies', 3: 'Absorbs' };
  const WEIGHTS = {
    physical: { atk: 3, str: 3, def: 2, vit: 2, mdf: 1.4, spd: 1.2, eva: 1, spr: 0.4, luk: 0.6, mat: 0.2, mag: 0.2 },
    magical: { mat: 3, mag: 3, spr: 1.6, mdf: 1.6, def: 1.8, vit: 1.8, spd: 1.2, eva: 1, luk: 0.6, atk: 0.2, str: 0.2 },
  };

  const state = {
    member: 'ysolt',
    view: 'equipment',
    slot: 'weapon',
    item: null,
    zone: 'items', // which list the hand is pointing into
    ability: 0,
    seen: new Set(),
    history: [],
    keyboard: false, // the last input was a key, so changes are instant
  };

  /* ---------- Rules ---------- */

  const member = () => PARTY.find((p) => p.id === state.member);
  const slotDef = () => SLOTS.find((s) => s.id === state.slot);
  const wornIn = (p, slotId) => itemById.get(p.worn[slotId]) || null;

  function statsFor(p, worn) {
    const total = { atk: 0, mat: 0, def: 0, mdf: 0, eva: 0, ...p.base };
    for (const id of Object.values(worn)) {
      const item = itemById.get(id);
      if (!item) continue;
      for (const [stat, value] of Object.entries(item.bonus)) total[stat] += value;
    }
    total.atk += total.str;
    total.mat += total.mag;
    total.def += total.vit;
    total.mdf += total.spr;
    total.eva += Math.floor(total.spd / 4);
    for (const key of Object.keys(total)) total[key] = Math.max(0, total[key]);
    return total;
  }

  function affinityFor(p) {
    const total = Object.fromEntries(ELEMENTS.map((e) => [e.id, p.affinity[e.id] || 0]));
    for (const id of Object.values(p.worn)) {
      for (const [element, value] of Object.entries(itemById.get(id)?.affinity || {})) total[element] += value;
    }
    for (const key of Object.keys(total)) total[key] = Math.min(3, Math.max(-1, total[key]));
    return total;
  }

  const fits = (p, item, accepts) =>
    item.slot === accepts && (item.slot !== 'weapon' || item.kind === p.weapon) && (!item.weight || item.weight === p.weight);

  const holderOf = (item) => PARTY.find((p) => Object.values(p.worn).includes(item.id)) || null;

  /* Why this member cannot use the item right now, or null when they can. */
  function blockedReason(p, item) {
    if (item.level && p.level < item.level) return `Needs level ${item.level}`;
    const holder = holderOf(item);
    if (holder && holder !== p) return `Worn by ${holder.name}`;
    return null;
  }

  const isFresh = (item) => Boolean(item.isNew) && !state.seen.has(item.id) && !holderOf(item);

  /* Worn set after putting the item in the slot. Moving an accessory between slots swaps the two. */
  function withItem(p, slotId, itemId) {
    const next = { ...p.worn };
    if (itemId) {
      const other = Object.keys(next).find((key) => key !== slotId && next[key] === itemId);
      if (other) next[other] = next[slotId];
    }
    next[slotId] = itemId;
    return next;
  }

  function bestSet(p) {
    const weights = WEIGHTS[p.role];
    const score = (item) =>
      Object.entries(item.bonus).reduce((sum, [stat, value]) => sum + value * weights[stat], 0) +
      Object.values(item.affinity || {}).reduce((sum, value) => sum + value * 9, 0);
    const taken = new Set();
    const best = {};
    for (const slot of SLOTS) {
      const pick = ITEMS.filter((i) => fits(p, i, slot.accepts) && !blockedReason(p, i) && !taken.has(i.id))
        .sort((a, b) => score(b) - score(a))[0];
      best[slot.id] = pick ? pick.id : null;
      if (pick) taken.add(pick.id);
    }
    // The same two accessories in the other order is not a change.
    if (best.charm1 === p.worn.charm2 || best.charm2 === p.worn.charm1) {
      [best.charm1, best.charm2] = [best.charm2, best.charm1];
    }
    return best;
  }

  const sameSet = (a, b) => SLOTS.every((slot) => (a[slot.id] || null) === (b[slot.id] || null));

  const choices = () => {
    const p = member();
    return ITEMS.filter((item) => fits(p, item, slotDef().accepts));
  };

  /* A slot opens on something new to try, then on what is worn. */
  function openingItem() {
    const p = member();
    const list = choices();
    const fresh = list.find((item) => isFresh(item) && !blockedReason(p, item));
    return (fresh || wornIn(p, state.slot) || list[0]).id;
  }

  /* ---------- Markup helpers ---------- */

  const icon = (name) => `<svg class="ui-icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const art = (item, size) =>
    `<span class="item-art item-art--${size}">${item ? `<img class="item-art__image" src="assets/items/${item.id}.webp" width="224" height="224" alt="">` : ''}</span>`;
  const gauge = (tone, value) =>
    `<span class="ui-gauge ui-gauge--${tone}"><span class="ui-gauge__fill" style="--fill:${Math.min(1, Math.max(0, value))}"></span></span>`;
  const star = (className) =>
    `<svg class="${className}" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 0l1.5 4.5L12 6 7.5 7.5 6 12 4.5 7.5 0 6l4.5-1.5z"/></svg>`;
  const freshMark = `<span class="ui-fresh">${star('ui-fresh__star')}New</span>`;

  function delta(change) {
    if (!change) return '<span class="ui-delta ui-delta--same">Same</span>';
    const up = change > 0;
    return `<span class="ui-delta ui-delta--${up ? 'up' : 'down'}">${up ? '+' : '−'}${Math.abs(change)}${arrow(up)}</span>`;
  }
  const arrow = (up) =>
    `<svg class="ui-delta__arrow" viewBox="0 0 10 10" aria-hidden="true"><path d="${up ? 'M5 1l4.5 8h-9z' : 'M5 9L.5 1h9z'}"/></svg>`;

  /* Rewrites a region and puts focus back where it was. */
  function paint(el, html) {
    const key = el.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    el.innerHTML = html;
    if (key) el.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
  }

  /* ---------- Regions ---------- */

  function paintParty() {
    paint($('party'), PARTY.map((p) => {
      const current = p.id === state.member;
      const critical = p.hp / p.maxHp < 0.25;
      return `
        <button class="party-member${current ? ' is-current' : ''}" type="button" data-key="${p.id}" data-member="${p.id}"${current ? ' aria-current="true"' : ''}>
          <img class="party-member__portrait" src="assets/portraits/${p.id}.webp" width="192" height="192" alt="">
          <span class="party-member__heading">
            <span class="party-member__name">${p.name}</span>
            <span class="party-member__level">Lv ${p.level}</span>
          </span>
          <span class="party-member__vital${critical ? ' is-critical' : ''}">
            <span class="party-member__label">HP${critical ? `<span class="party-member__alert">${icon('alert')}</span><span class="ui-announcer">critical</span>` : ''}</span>
            <span class="party-member__value">${number.format(p.hp)}<span class="party-member__max">/${number.format(p.maxHp)}</span></span>
            ${gauge(critical ? 'critical' : 'hp', p.hp / p.maxHp)}
          </span>
          <span class="party-member__vital">
            <span class="party-member__label">MP</span>
            <span class="party-member__value">${number.format(p.mp)}<span class="party-member__max">/${number.format(p.maxMp)}</span></span>
            ${gauge('mp', p.mp / p.maxMp)}
          </span>
        </button>`;
    }).join(''));
  }

  function paintTitle() {
    const p = member();
    $('title-name').textContent = p.name;
    $('title-role').innerHTML = `<span>${p.job}</span><span>Level ${p.level}</span>`;
    document.title = `${p.name}, ${p.job}`;
    for (const img of $('figure').children) img.classList.toggle('is-current', img.dataset.member === p.id);
  }

  function paintSlots() {
    const p = member();
    paint($('slots'), SLOTS.map((slot) => {
      const item = wornIn(p, slot.id);
      const selected = slot.id === state.slot;
      const fresh = ITEMS.some((i) => fits(p, i, slot.accepts) && isFresh(i) && !blockedReason(p, i));
      return `
        <div class="equipment-slot${selected ? ' is-selected' : ''}" role="option" aria-selected="${selected}" tabindex="${selected ? 0 : -1}" data-key="${slot.id}" data-slot="${slot.id}">
          ${art(item, 'medium')}
          <span class="equipment-slot__label">${slot.label}${fresh ? `${star('equipment-slot__fresh')}<span class="ui-announcer">, new item</span>` : ''}</span>
          <span class="equipment-slot__name${item ? '' : ' equipment-slot__name--empty'}">${item ? item.name : 'Empty'}</span>
        </div>`;
    }).join(''));
  }

  function paintPicker() {
    const p = member();
    const worn = wornIn(p, state.slot);
    const stat = slotDef().accepts === 'weapon' ? ROLE_STAT[p.role] : SLOT_STAT[slotDef().accepts];
    const now = statsFor(p, p.worn);
    const list = choices();
    const roomy = list.length <= 5; // a short list takes taller rows, so the window is not half empty
    const rows = list.map((item) => {
      const selected = item.id === state.item;
      const equipped = item === worn;
      const reason = blockedReason(p, item);
      const elsewhere = !equipped && Object.entries(p.worn).find(([, id]) => id === item.id);
      let note = '';
      if (equipped) note = `<span class="item-option__note">${icon('check')}Equipped</span>`;
      else if (reason) note = `<span class="item-option__note">${icon('lock')}${reason}</span>`;
      else if (elsewhere) note = `<span class="item-option__note">${icon('check')}In ${SLOTS.find((s) => s.id === elsewhere[0]).label.toLowerCase()}</span>`;
      else if (isFresh(item)) note = freshMark;
      const value = stat
        ? (equipped ? `<span class="item-option__value">${now[stat]}</span>` : delta(statsFor(p, withItem(p, state.slot, item.id))[stat] - now[stat]))
        : `<span class="item-option__effect">${item.short}</span>`;
      return `
        <div class="item-option${roomy ? ' item-option--roomy' : ''}${selected ? ' is-selected' : ''}${reason ? ' is-blocked' : ''}" role="option" aria-selected="${selected}"${reason ? ' aria-disabled="true"' : ''} tabindex="${selected ? 0 : -1}" data-key="${item.id}" data-item="${item.id}">
          ${art(item, roomy ? 'medium' : 'small')}
          <span class="item-option__text"><span class="item-option__name">${item.name}</span>${note}</span>
          ${value}
        </div>`;
    }).join('');

    paint($('picker'), `
      <div class="item-picker__heading">
        <h2 class="ui-heading">${LIST_NAMES[slotDef().accepts === 'weapon' ? p.weapon : slotDef().accepts]}</h2>
        ${stat ? `<span class="item-picker__column">${STATS.find((s) => s.id === stat).label}</span>` : ''}
      </div>
      <div class="item-picker__list" role="listbox" aria-label="${slotDef().label} choices">${rows}</div>`);
  }

  function paintDetail() {
    const p = member();
    const worn = wornIn(p, state.slot);
    const item = itemById.get(state.item);
    const reason = blockedReason(p, item);
    let message = worn ? `Replaces ${worn.name}` : `Fills ${slotDef().label.toLowerCase()}`;
    let button = '<button class="ui-button ui-button--primary" type="button" data-key="equip" data-action="equip">Equip</button>';
    if (item === worn) {
      message = 'Equipped now';
      button = state.slot === 'weapon' ? '' : '<button class="ui-button ui-button--quiet" type="button" data-key="equip" data-action="remove">Remove</button>';
    } else if (reason) {
      message = reason;
      button = '<button class="ui-button ui-button--primary" type="button" data-key="equip" disabled>Equip</button>';
    }

    paint($('detail'), `
      ${art(item, 'large')}
      <div class="item-detail__text">
        <h2 class="item-detail__name">${item.name}</h2>
        <p class="item-detail__description">${item.text}</p>
      </div>
      <div class="item-detail__action"><p class="item-detail__message">${message}</p>${button}</div>`);
  }

  function statSheet(now, next) {
    const row = (stat) => {
      const from = now[stat.id];
      const to = next ? next[stat.id] : from;
      const unit = stat.unit || '';
      const change = to - from;
      const after = change
        ? `<span class="stat-sheet__to"><svg class="stat-sheet__then" viewBox="0 0 12 10" role="img" aria-label="becomes"><path d="M1 5h9M7 2l3 3-3 3"/></svg><span class="ui-delta ui-delta--${change > 0 ? 'up' : 'down'}">${to}${unit}${arrow(change > 0)}</span></span>`
        : '<span class="stat-sheet__to"></span>';
      return `<div class="stat-sheet__row"><dt class="stat-sheet__label">${stat.label}</dt><dd class="stat-sheet__value"><span class="stat-sheet__from">${from}${unit}</span>${next ? after : ''}</dd></div>`;
    };
    const group = (name) => `<dl class="stat-sheet__group">${STATS.filter((s) => s.group === name).map(row).join('')}</dl>`;
    return group('combat') + group('attribute');
  }

  function paintStats() {
    const p = member();
    const now = statsFor(p, p.worn);
    $('stats-preview').innerHTML = statSheet(now, statsFor(p, withItem(p, state.slot, state.item)));
    $('stats-full').innerHTML = statSheet(now, null);
  }

  function paintActions() {
    const p = member();
    const undo = $('undo');
    const canUndo = state.history.some((entry) => entry.member === p.id);
    if (!canUndo && document.activeElement === undo) $('optimize').focus();
    undo.hidden = !canUndo;
    const best = sameSet(bestSet(p), p.worn);
    $('optimize').setAttribute('aria-disabled', String(best));
    $('optimize').classList.toggle('is-disabled', best);
    $('equipment-actions').hidden = state.view !== 'equipment';
  }

  const pointsUsed = (p) => p.abilities.filter((a) => p.set.includes(a.id)).reduce((sum, a) => sum + a.cost, 0);

  function paintAbilities() {
    const p = member();
    const used = pointsUsed(p);
    const free = p.points - used;
    paint($('support'), `
      <div class="support-abilities__heading">
        <h2 class="ui-heading" id="support-heading">Support</h2>
        <p class="support-abilities__points">${free} of ${p.points} points free</p>
      </div>
      <div class="support-abilities__beads" aria-hidden="true">${Array.from({ length: p.points }, (_, i) => `<span class="ability-bead${i < used ? ' is-set' : ''}"></span>`).join('')}</div>
      ${p.abilities.map((a, i) => {
        const on = p.set.includes(a.id);
        const short = on ? 0 : Math.max(0, a.cost - free);
        return `
        <button class="support-ability${on ? ' is-set' : ''}${short ? ' is-blocked' : ''}" type="button" role="switch" aria-checked="${on}"${short ? ' aria-disabled="true"' : ''} data-key="${a.id}" data-ability="${i}">
          <span class="ability-bead${on ? ' is-set' : ''}"></span>
          <span class="support-ability__text">
            <span class="support-ability__name">${a.name}</span>
            <span class="support-ability__effect">${a.text}</span>
          </span>
          <span class="support-ability__cost">${a.cost}${short ? `<span class="support-ability__short">${short} ${short === 1 ? 'point' : 'points'} short</span>` : ''}</span>
        </button>`;
      }).join('')}`);

    $('commands').innerHTML = `
      <div class="battle-commands__heading">
        <h2 class="ui-heading" id="commands-heading">Commands</h2>
        <span class="battle-commands__column">MP</span>
      </div>
      <ul class="battle-commands__list">${p.commands.map((c) => `
        <li class="battle-command">
          <span class="battle-command__name">${c.name}</span>
          <span class="battle-command__cost">${c.cost || '0'}</span>
          <span class="battle-command__effect">${c.text}</span>
        </li>`).join('')}
      </ul>`;
  }

  function paintStatus() {
    const p = member();
    const ready = p.limit.charge >= 100;
    $('record').innerHTML = `
      <p class="character-record__profile">${p.profile}</p>
      <div class="character-record__progress">
        <div class="progress-line">
          <span class="progress-line__label">Next level</span>
          <span class="progress-line__value">${number.format(p.toNext)} EXP</span>
          ${gauge('exp', p.exp / 100)}
        </div>
        <div class="progress-line">
          <span class="progress-line__label">Limit: ${p.limit.name}</span>
          <span class="progress-line__value${ready ? ' progress-line__value--ready' : ''}">${ready ? 'Ready' : `${p.limit.charge}%`}</span>
          ${gauge('limit', p.limit.charge / 100)}
          <span class="progress-line__note">${p.limit.text}</span>
        </div>
      </div>`;
    const affinity = affinityFor(p);
    $('elements').innerHTML = `
      <h2 class="ui-heading" id="elements-heading">Elements</h2>
      <dl class="element-table__list">${ELEMENTS.map((e) => {
        const value = affinity[e.id];
        const tone = value > 0 ? 'strong' : value < 0 ? 'weak' : 'plain';
        return `<div class="element-table__row"><dt class="element-table__label">${icon(e.icon)}${e.label}</dt><dd class="element-table__value element-table__value--${tone}">${AFFINITY_WORDS[value]}</dd></div>`;
      }).join('')}</dl>`;
  }

  function paintView() {
    for (const view of ['equipment', 'abilities', 'status']) {
      const current = view === state.view;
      const tab = $(`tab-${view}`);
      tab.classList.toggle('is-current', current);
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
      $(`view-${view}`).hidden = !current;
    }
  }

  function paintEquipment() {
    paintSlots();
    paintPicker();
    paintDetail();
    paintStats();
    paintActions();
  }

  function paintAll() {
    paintParty();
    paintTitle();
    paintView();
    paintEquipment();
    paintAbilities();
    paintStatus();
    place();
  }

  /* ---------- The hand, and the tab marker ---------- */

  function cursorTarget() {
    if (state.zone === 'party') return $('party').querySelector('.is-current');
    if (state.view === 'abilities') return $('support').querySelector(`[data-ability="${state.ability}"]`);
    return state.zone === 'slots' ? $('slots').querySelector('.is-selected') : $('picker').querySelector('.is-selected');
  }

  function place() {
    const cursor = $('cursor');
    const screen = $('screen');
    screen.classList.toggle('is-instant', state.keyboard);
    const tab = $(`tab-${state.view}`);
    $('tab-marker').style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth / 100})`;

    const target = cursorTarget();
    if (!target) return;
    const origin = screen.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    // How far the hand stands off: slots have a neighbor to the left, abilities have a bead it must not cover.
    const reach = cursor.offsetWidth * ({ slots: 0.5, abilities: 0.94 }[state.zone] || 0.66);
    const x = Math.max(0, box.left - origin.left - reach);
    const y = box.top - origin.top + box.height / 2 - cursor.offsetHeight * 0.38;
    cursor.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    cursor.classList.add('is-placed');
  }

  /* ---------- Actions ---------- */

  const announce = (text) => { $('announcer').textContent = text; };

  function markSeen() {
    if (state.item) state.seen.add(state.item);
  }

  function selectMember(id) {
    if (id === state.member) { state.zone = 'party'; place(); return; }
    markSeen();
    state.member = id;
    state.zone = 'party';
    state.ability = 0;
    state.item = openingItem();
    paintAll();
  }

  function selectSlot(id) {
    state.zone = 'slots';
    if (id !== state.slot) {
      markSeen();
      state.slot = id;
      state.item = openingItem();
      paintEquipment();
    }
    place();
  }

  function selectItem(id) {
    state.zone = 'items';
    if (id !== state.item) {
      markSeen();
      state.item = id;
      paintEquipment();
    }
    place();
  }

  function selectView(view) {
    state.view = view;
    state.zone = { equipment: 'slots', abilities: 'abilities', status: 'party' }[view];
    paintView();
    paintActions();
    place();
  }

  function commit(worn, message) {
    const p = member();
    state.history.push({ member: p.id, worn: p.worn });
    p.worn = worn;
    paintEquipment();
    paintStatus();
    place();
    announce(message);
  }

  function pulse(slotIds) {
    if (state.keyboard || calmMotion.matches) return;
    for (const id of slotIds) {
      $('slots').querySelector(`[data-slot="${id}"] .item-art`)?.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }],
        { duration: 200, easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)' },
      );
    }
  }

  function equip() {
    const p = member();
    const item = itemById.get(state.item);
    if (item === wornIn(p, state.slot) || blockedReason(p, item)) return;
    markSeen();
    commit(withItem(p, state.slot, item.id), `${item.name} equipped.`);
    pulse([state.slot]);
    if (document.activeElement === document.body) focusSelected('picker');
  }

  function remove() {
    const item = wornIn(member(), state.slot);
    commit(withItem(member(), state.slot, null), `${item.name} removed.`);
  }

  function optimize() {
    const p = member();
    const best = bestSet(p);
    if (sameSet(best, p.worn)) { announce('Already wearing the best available.'); return; }
    const changed = SLOTS.filter((slot) => best[slot.id] !== p.worn[slot.id]).map((slot) => slot.id);
    state.item = best[state.slot] || state.item;
    commit(best, `${changed.length} ${changed.length === 1 ? 'slot' : 'slots'} changed.`);
    pulse(changed);
  }

  function undo() {
    const index = state.history.findLastIndex((entry) => entry.member === state.member);
    if (index < 0) return;
    const p = member();
    const target = state.history[index].worn;
    // Someone else may have picked the piece up since.
    const free = Object.fromEntries(Object.entries(target).map(([slot, id]) => {
      const holder = id && holderOf(itemById.get(id));
      return [slot, holder && holder !== p ? null : id];
    }));
    state.history.splice(index, 1);
    p.worn = free;
    state.item = p.worn[state.slot] || state.item;
    paintEquipment();
    paintStatus();
    place();
    announce('Change undone.');
  }

  function toggleAbility(index) {
    const p = member();
    const ability = p.abilities[index];
    state.ability = index;
    state.zone = 'abilities';
    if (p.set.includes(ability.id)) p.set = p.set.filter((id) => id !== ability.id);
    else if (ability.cost <= p.points - pointsUsed(p)) p.set = [...p.set, ability.id];
    else announce(`${ability.name} needs ${ability.cost - (p.points - pointsUsed(p))} more points.`);
    paintAbilities();
    place();
  }

  function focusSelected(regionId) {
    $(regionId).querySelector('.is-selected')?.focus({ preventScroll: true });
  }

  /* ---------- Input ---------- */

  document.addEventListener('pointerdown', () => { state.keyboard = false; }, true);
  document.addEventListener('keydown', () => { state.keyboard = true; }, true);

  $('party').addEventListener('click', (event) => {
    const button = event.target.closest('[data-member]');
    if (button) selectMember(button.dataset.member);
  });

  $('party').addEventListener('keydown', (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const buttons = [...$('party').children];
    buttons[(buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length].focus();
  });

  $('tabs').addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) selectView(tab.id.replace('tab-', ''));
  });

  $('tabs').addEventListener('keydown', (event) => {
    const views = ['equipment', 'abilities', 'status'];
    const at = views.indexOf(state.view);
    const to = { ArrowRight: (at + 1) % 3, ArrowLeft: (at + 2) % 3, Home: 0, End: 2 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    selectView(views[to]);
    $(`tab-${views[to]}`).focus();
  });

  $('slots').addEventListener('click', (event) => {
    const slot = event.target.closest('[data-slot]');
    if (!slot) return;
    selectSlot(slot.dataset.slot);
    focusSelected('slots');
  });

  $('slots').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      state.zone = 'items';
      focusSelected('picker');
      place();
      return;
    }
    const tiles = [...$('slots').children];
    const columns = tiles.filter((tile) => tile.offsetTop === tiles[0].offsetTop).length;
    const at = tiles.findIndex((tile) => tile.dataset.slot === state.slot);
    const column = at % columns;
    const to = {
      ArrowRight: column < columns - 1 ? at + 1 : at,
      ArrowLeft: column > 0 ? at - 1 : at,
      ArrowDown: at + columns,
      ArrowUp: at - columns,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (!tiles[to]) return;
    selectSlot(tiles[to].dataset.slot);
    focusSelected('slots');
  });

  $('detail').addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]');
    if (!action) return;
    state.zone = 'items';
    if (action.dataset.action === 'equip') equip();
    else remove();
  });

  $('picker').addEventListener('click', (event) => {
    const option = event.target.closest('[data-item]');
    if (!option) return;
    selectItem(option.dataset.item);
    focusSelected('picker');
  });

  $('picker').addEventListener('dblclick', (event) => {
    if (event.target.closest('[data-item]')) equip();
  });

  $('picker').addEventListener('keydown', (event) => {
    if (!event.target.closest('[data-item]')) return;
    if (event.key === 'Escape' || event.key === 'Backspace') {
      event.preventDefault();
      state.zone = 'slots';
      focusSelected('slots');
      place();
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); equip(); return; }
    const list = choices();
    const at = list.findIndex((item) => item.id === state.item);
    const to = {
      ArrowDown: (at + 1) % list.length,
      ArrowUp: (at - 1 + list.length) % list.length,
      Home: 0,
      End: list.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    selectItem(list[to].id);
    focusSelected('picker');
    $('picker').querySelector('.is-selected').scrollIntoView({ block: 'nearest' });
  });

  $('support').addEventListener('click', (event) => {
    const button = event.target.closest('[data-ability]');
    if (button) toggleAbility(Number(button.dataset.ability));
  });

  $('support').addEventListener('keydown', (event) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const rows = [...$('support').querySelectorAll('[data-ability]')];
    rows[(rows.indexOf(document.activeElement) + step + rows.length) % rows.length].focus();
  });

  $('support').addEventListener('focusin', (event) => {
    const button = event.target.closest('[data-ability]');
    if (!button || !state.keyboard) return;
    state.ability = Number(button.dataset.ability);
    state.zone = 'abilities';
    place();
  });

  $('optimize').addEventListener('click', optimize);
  $('undo').addEventListener('click', undo);

  /* ---------- Start ---------- */

  $('figure').innerHTML = PARTY.map((p) =>
    `<img class="character-figure__painting" data-member="${p.id}" src="assets/figures/${p.id}.webp" width="1200" height="1600" alt="" style="--shift:${p.shift || 0}%"${p.id === state.member ? ' fetchpriority="high"' : ''}>`).join('');
  $('journey').innerHTML = `
    <div class="journey-record__row"><dt class="journey-record__label">Place</dt><dd class="journey-record__value">${JOURNEY.place}</dd></div>
    <div class="journey-record__row"><dt class="journey-record__label">Time</dt><dd class="journey-record__value">${JOURNEY.time}</dd></div>
    <div class="journey-record__row"><dt class="journey-record__label">Gil</dt><dd class="journey-record__value">${number.format(JOURNEY.gil)}</dd></div>`;

  state.item = openingItem();
  state.keyboard = true; // the first placement does not animate
  paintAll();
  new ResizeObserver(() => { const was = state.keyboard; state.keyboard = true; place(); state.keyboard = was; }).observe($('screen'));
  document.fonts.ready.then(place);
})();

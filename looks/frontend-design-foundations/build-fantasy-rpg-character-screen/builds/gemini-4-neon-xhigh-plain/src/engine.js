(function (global) {
  'use strict';

  const Data = global.AetherUI.Data;

  const EQUIP_MAP = {};
  Data.EQUIPMENT.forEach((item) => { EQUIP_MAP[item.id] = item; });

  const CRYSTAL_MAP = {};
  Data.CRYSTALS.forEach((c) => { CRYSTAL_MAP[c.id] = c; });

  const PASSIVE_MAP = {};
  Data.PASSIVE_TRAITS.forEach((p) => { PASSIVE_MAP[p.id] = p; });

  const AFFINITY_RANK = { absorb: 4, immune: 3, half: 2, neutral: 1, weak: 0 };

  function mergeAffinity(current, incoming) {
    if (!incoming || incoming === 'neutral') return current;
    if (current === 'neutral') return incoming;
    // Absorb overrides everything; immune beats half/weak; half + weak cancel to neutral
    if (current === 'absorb' || incoming === 'absorb') return 'absorb';
    if (current === 'immune' || incoming === 'immune') return 'immune';
    if ((current === 'half' && incoming === 'weak') || (current === 'weak' && incoming === 'half')) {
      return 'neutral';
    }
    return AFFINITY_RANK[incoming] > AFFINITY_RANK[current] ? incoming : current;
  }

  function getEquip(id) {
    return id ? EQUIP_MAP[id] || null : null;
  }

  function getCrystal(id) {
    return id ? CRYSTAL_MAP[id] || null : null;
  }

  function getJob(id) {
    return Data.JOBS[id] || Data.JOBS.spellblade;
  }

  function getPassive(id) {
    return PASSIVE_MAP[id] || null;
  }

  function getEquipOwner(party, equipId, excludeHeroId = null) {
    for (const h of party) {
      if (h.id === excludeHeroId) continue;
      for (const slot of Object.keys(h.equipment)) {
        if (h.equipment[slot] === equipId) {
          return { hero: h, slot };
        }
      }
    }
    return null;
  }

  function getCrystalOwner(party, crystalId) {
    for (const h of party) {
      for (const container of ['weapon', 'body']) {
        const list = h.sockets[container] || [];
        const idx = list.indexOf(crystalId);
        if (idx !== -1) {
          return { hero: h, container, index: idx };
        }
      }
    }
    return null;
  }

  function getActiveSocketCount(equipItem) {
    return equipItem && equipItem.slots ? equipItem.slots.count : 0;
  }

  function analyzeSynergies(equipment, sockets) {
    const synergies = [];
    const magnifiedAbilities = new Set();
    const affinityOverrides = {};
    let bonusAtk = 0;
    let bonusMatk = 0;
    let imbuedElement = null;

    ['weapon', 'body'].forEach((container) => {
      const item = getEquip(equipment[container]);
      if (!item || !item.slots || !item.slots.links) return;
      const arr = sockets[container] || [];

      item.slots.links.forEach(([idxA, idxB]) => {
        if (idxA >= item.slots.count || idxB >= item.slots.count) return;
        const cA = getCrystal(arr[idxA]);
        const cB = getCrystal(arr[idxB]);
        if (!cA || !cB) return;

        // Check support + target pairing in either order
        const pair = [cA, cB];
        const support = pair.find((c) => c.category === 'support');
        const partner = pair.find((c) => c !== support);
        if (!support || !partner) return;

        if (support.supportType === 'elemental' && partner.element) {
          const elName = partner.element.charAt(0).toUpperCase() + partner.element.slice(1);
          if (container === 'weapon') {
            bonusAtk += 18;
            imbuedElement = partner.element;
            synergies.push({
              container,
              pair: [idxA, idxB],
              element: partner.element,
              title: `${elName} Strike Link`,
              badge: `WEAPON · ${elName.toUpperCase()} +18 ATK`,
              desc: `${support.name} ═ ${partner.name}: Imbues weapon attacks with ${elName} aether (+18 ATK).`
            });
          } else {
            affinityOverrides[partner.element] = 'absorb';
            synergies.push({
              container,
              pair: [idxA, idxB],
              element: partner.element,
              title: `${elName} Ward Link`,
              badge: `ARMOR · ABSORB ${elName.toUpperCase()}`,
              desc: `${support.name} ═ ${partner.name}: Armor absorbs incoming ${elName} attacks as HP!`
            });
          }
        } else if (support.supportType === 'magnify' && partner.grants && partner.grants.length) {
          partner.grants.forEach((abId) => magnifiedAbilities.add(abId));
          synergies.push({
            container,
            pair: [idxA, idxB],
            element: partner.element || 'holy',
            title: `Magnified ${partner.name}`,
            badge: 'ALL-TARGET LINK',
            desc: `${support.name} ═ ${partner.name}: Expands granted spells to affect the entire party or enemy rank!`
          });
        } else if (support.supportType === 'mpabsorb' && (partner.category === 'magic' || partner.category === 'summon')) {
          bonusMatk += 10;
          synergies.push({
            container,
            pair: [idxA, idxB],
            element: partner.element || 'shadow',
            title: `Siphon ${partner.name}`,
            badge: 'MP DRAIN · +10 MATK',
            desc: `${support.name} ═ ${partner.name}: Recovers 10% of spell damage as MP (+10 MATK).`
          });
        }
      });
    });

    return { synergies, magnifiedAbilities, affinityOverrides, bonusAtk, bonusMatk, imbuedElement };
  }

  function computeStats(hero, overrides = {}) {
    const job = getJob(overrides.jobId || hero.jobId);
    const equipment = overrides.equipment || hero.equipment;
    const sockets = overrides.sockets || hero.sockets;
    const passives = overrides.passives || hero.passives;
    const row = overrides.row || hero.row;

    // Base stats modified by active Job class multipliers
    const jobBase = {
      hp: Math.round(hero.baseStats.hp * job.mods.hp),
      mp: Math.round(hero.baseStats.mp * job.mods.mp),
      str: Math.round(hero.baseStats.str * job.mods.str),
      vit: Math.round(hero.baseStats.vit * job.mods.vit),
      mag: Math.round(hero.baseStats.mag * job.mods.mag),
      spr: Math.round(hero.baseStats.spr * job.mods.spr),
      dex: Math.round(hero.baseStats.dex * job.mods.dex),
      lck: Math.round(hero.baseStats.lck * job.mods.lck)
    };

    const bonus = {
      hp: 0, mp: 0, hpPct: 0, mpPct: 0,
      str: 0, vit: 0, mag: 0, spr: 0, dex: 0, lck: 0,
      atk: 0, def: 0, matk: 0, mdef: 0, eva: 0, crit: 0, spd: 0
    };

    const affinities = {};
    Data.ELEMENTS.forEach((e) => { affinities[e.id] = 'neutral'; });

    function accumulateStats(src) {
      if (!src) return;
      Object.keys(bonus).forEach((k) => {
        if (typeof src[k] === 'number') bonus[k] += src[k];
      });
    }

    function accumulateAffinities(aff) {
      if (!aff) return;
      Object.keys(aff).forEach((el) => {
        if (affinities[el] !== undefined) {
          affinities[el] = mergeAffinity(affinities[el], aff[el]);
        }
      });
    }

    // 1. Equipment stats & affinities
    Object.keys(equipment).forEach((slot) => {
      const item = getEquip(equipment[slot]);
      if (!item) return;
      accumulateStats(item.stats);
      accumulateAffinities(item.affinities);
    });

    // 2. Socketed Crystals (respecting current gear slot count)
    ['weapon', 'body'].forEach((container) => {
      const item = getEquip(equipment[container]);
      const maxSlots = getActiveSocketCount(item);
      const arr = sockets[container] || [];
      for (let i = 0; i < maxSlots; i++) {
        const c = getCrystal(arr[i]);
        if (c) accumulateStats(c.stats);
      }
    });

    // 3. Linked Crystal Synergies
    const syn = analyzeSynergies(equipment, sockets);
    bonus.atk += syn.bonusAtk;
    bonus.matk += syn.bonusMatk;
    accumulateAffinities(syn.affinityOverrides);

    // 4. Passive Support Traits
    let apUsed = 0;
    passives.forEach((pId) => {
      const p = getPassive(pId);
      if (!p) return;
      apUsed += p.cost;
      accumulateStats(p.stats);
      accumulateAffinities(p.affinities);
    });

    // Final Primary Attributes (minimum 1)
    const str = Math.max(1, jobBase.str + bonus.str);
    const vit = Math.max(1, jobBase.vit + bonus.vit);
    const mag = Math.max(1, jobBase.mag + bonus.mag);
    const spr = Math.max(1, jobBase.spr + bonus.spr);
    const dex = Math.max(1, jobBase.dex + bonus.dex);
    const lck = Math.max(1, jobBase.lck + bonus.lck);

    const maxHp = Math.min(9999, Math.max(100, Math.round((jobBase.hp + bonus.hp) * (1 + bonus.hpPct / 100))));
    const maxMp = Math.min(999, Math.max(20, Math.round((jobBase.mp + bonus.mp) * (1 + bonus.mpPct / 100))));

    // Derived Combat Parameters
    const rowDefMult = row === 'back' ? 1.15 : 1.0;
    const atk = Math.round(str * 1.45 + bonus.atk);
    const def = Math.round((vit * 1.35 + bonus.def) * rowDefMult);
    const matk = Math.round(mag * 1.55 + bonus.matk);
    const mdef = Math.round(spr * 1.4 + bonus.mdef);
    const eva = Math.min(85, Math.max(2, Math.round(dex * 0.22 + lck * 0.1 + bonus.eva)));
    const crit = Math.min(85, Math.max(3, Math.round(dex * 0.14 + lck * 0.22 + bonus.crit + (job.id === 'samurai' ? 10 : 0))));
    const spd = Math.round(dex * 0.9 + 24 + bonus.spd + (hero.statuses.includes('haste') ? 16 : 0));

    // Aggregate Abilities (Job + Crystals + Hero Limit Break)
    const abilityMap = new Map();

    // Limit Break always listed
    const lim = Data.ABILITIES[hero.limitId];
    if (lim) {
      abilityMap.set(lim.id, { ...lim, source: 'Limit Break', magnified: false });
    }

    // Job innate abilities
    (job.abilities || []).forEach((abId) => {
      const ab = Data.ABILITIES[abId];
      if (ab && !abilityMap.has(ab.id)) {
        abilityMap.set(ab.id, {
          ...ab,
          source: job.name,
          magnified: syn.magnifiedAbilities.has(ab.id)
        });
      }
    });

    // Crystal granted abilities
    ['weapon', 'body'].forEach((container) => {
      const item = getEquip(equipment[container]);
      const maxSlots = getActiveSocketCount(item);
      const arr = sockets[container] || [];
      for (let i = 0; i < maxSlots; i++) {
        const c = getCrystal(arr[i]);
        if (!c || !c.grants) continue;
        c.grants.forEach((abId) => {
          const ab = Data.ABILITIES[abId];
          if (!ab) return;
          const existing = abilityMap.get(ab.id);
          const isMag = syn.magnifiedAbilities.has(ab.id);
          if (!existing) {
            abilityMap.set(ab.id, { ...ab, source: `${c.name} Crystal`, magnified: isMag });
          } else if (isMag) {
            existing.magnified = true;
          }
        });
      }
    });

    return {
      job,
      maxHp,
      maxMp,
      primary: {
        str: { value: str, base: jobBase.str, bonus: bonus.str },
        vit: { value: vit, base: jobBase.vit, bonus: bonus.vit },
        mag: { value: mag, base: jobBase.mag, bonus: bonus.mag },
        spr: { value: spr, base: jobBase.spr, bonus: bonus.spr },
        dex: { value: dex, base: jobBase.dex, bonus: bonus.dex },
        lck: { value: lck, base: jobBase.lck, bonus: bonus.lck }
      },
      combat: { atk, def, matk, mdef, eva, crit, spd },
      affinities,
      synergies: syn.synergies,
      imbuedElement: syn.imbuedElement,
      apUsed,
      abilities: Array.from(abilityMap.values())
    };
  }

  function scoreGearForHero(item, hero) {
    const job = getJob(hero.jobId);
    const s = item.stats || {};
    const isCaster = job.mods.mag >= 1.15 || job.mods.spr >= 1.2;
    const isTank = job.mods.vit >= 1.2;

    let score = 0;
    score += (s.atk || 0) * (isCaster ? 0.2 : 1.5);
    score += (s.matk || 0) * (isCaster ? 1.6 : 0.45);
    score += (s.str || 0) * (isCaster ? 0.1 : 1.8);
    score += (s.mag || 0) * (isCaster ? 2.0 : 0.6);
    score += (s.spr || 0) * (isCaster ? 1.7 : 0.7);
    score += (s.def || 0) * (isTank ? 1.5 : 0.8);
    score += (s.mdef || 0) * (isTank ? 1.3 : 0.8);
    score += (s.vit || 0) * (isTank ? 1.7 : 0.8);
    score += (s.dex || 0) * 1.0;
    score += (s.lck || 0) * 0.6;
    score += (s.crit || 0) * 2.2;
    score += (s.spd || 0) * 1.8;
    score += (s.hp || 0) * 0.08;
    score += (s.mp || 0) * (isCaster ? 0.5 : 0.15);
    if (item.slots) score += item.slots.count * 12 + (item.slots.links ? item.slots.links.length * 10 : 0);
    return score;
  }

  function optimizeHeroEquipment(party, hero) {
    const changes = [];
    Data.SLOTS.forEach(({ id: slot }) => {
      const candidates = Data.EQUIPMENT.filter((item) => {
        if (item.slot !== slot) return false;
        if (!item.users.includes(hero.id)) return false;
        const owner = getEquipOwner(party, item.id, hero.id);
        return !owner; // Only select unequipped items or already worn by self
      });
      if (!candidates.length) return;
      candidates.sort((a, b) => scoreGearForHero(b, hero) - scoreGearForHero(a, hero));
      const best = candidates[0];
      if (hero.equipment[slot] !== best.id) {
        hero.equipment[slot] = best.id;
        changes.push({ slot, item: best });
      }
    });
    // Clamp current HP/MP cleanly to new maximums
    const stats = computeStats(hero);
    hero.hp = Math.min(hero.hp, stats.maxHp);
    hero.mp = Math.min(hero.mp, stats.maxMp);
    return changes;
  }

  function castFieldAbility(party, caster, ability, targetHero) {
    const casterStats = computeStats(caster);

    if (ability.school === 'limit') {
      if (caster.limitPct < 100) {
        return { ok: false, message: 'Limit Resonance is not yet at 100%.' };
      }
      if (ability.fieldCast === 'limitHeal') {
        caster.limitPct = 0;
        const results = party.map((ally) => {
          const st = computeStats(ally);
          const healed = st.maxHp - ally.hp;
          ally.hp = st.maxHp;
          ally.statuses = ally.statuses.filter((s) => s !== 'poison');
          if (!ally.statuses.includes('regen')) ally.statuses.push('regen');
          return { heroId: ally.id, text: healed > 0 ? `+${healed.toLocaleString()} MAX` : 'REGEN!', kind: 'heal' };
        });
        return { ok: true, results, message: `${caster.name} invoked Celestial Benediction! Entire party restored!` };
      }
      return { ok: false, message: 'Offensive Limit Breaks can only be unleashed in battle.' };
    }

    if (!ability.fieldCast) {
      return { ok: false, message: `${ability.name} is an offensive combat ability.` };
    }

    if (caster.mp < ability.mp) {
      return { ok: false, message: `Insufficient MP! Requires ${ability.mp} MP.` };
    }

    const targets = (ability.magnified || ability.target === 'allAllies') ? party : [targetHero];
    caster.mp = Math.max(0, caster.mp - ability.mp);
    const results = [];

    if (ability.fieldCast === 'heal') {
      const oracleBonus = caster.jobId === 'oracle' ? 1.2 : 1.0;
      const sprFactor = 1 + casterStats.primary.spr.value * 0.008;
      const magnifyScale = ability.magnified ? 0.82 : 1.0;

      targets.forEach((ally) => {
        const allyStats = computeStats(ally);
        const amount = Math.round(ability.power * sprFactor * oracleBonus * magnifyScale);
        const before = ally.hp;
        ally.hp = Math.min(allyStats.maxHp, ally.hp + amount);
        const actual = ally.hp - before;
        results.push({
          heroId: ally.id,
          text: actual > 0 ? `+${actual.toLocaleString()} HP` : 'FULL HP',
          kind: 'heal'
        });
      });

      const targetLabel = targets.length > 1 ? 'the entire party' : targetHero.name;
      return {
        ok: true,
        results,
        message: `${caster.name} cast ${ability.name}${ability.magnified ? ' (All)' : ''} on ${targetLabel}!`
      };
    }

    if (ability.fieldCast === 'cleanse') {
      targets.forEach((ally) => {
        const hadPoison = ally.statuses.includes('poison');
        ally.statuses = ally.statuses.filter((s) => s !== 'poison');
        results.push({
          heroId: ally.id,
          text: hadPoison ? 'CLEANSED!' : 'PURIFIED',
          kind: 'buff'
        });
      });
      return {
        ok: true,
        results,
        message: `${caster.name} cast ${ability.name} — negative afflictions purified!`
      };
    }

    if (ability.fieldCast === 'buff' || ability.fieldCast === 'partyBuff') {
      const buff = ability.buff;
      targets.forEach((ally) => {
        const allyStats = computeStats(ally);
        if (!ally.statuses.includes(buff)) ally.statuses.push(buff);
        if (ability.power > 0) {
          ally.hp = Math.min(allyStats.maxHp, ally.hp + ability.power);
        }
        results.push({
          heroId: ally.id,
          text: buff.toUpperCase() + '!',
          kind: 'buff'
        });
      });
      const targetLabel = targets.length > 1 ? 'the party' : targetHero.name;
      return {
        ok: true,
        results,
        message: `${caster.name} bestowed ${buff.toUpperCase()} upon ${targetLabel}!`
      };
    }

    return { ok: false, message: 'Cannot cast this ability outside combat.' };
  }

  global.AetherUI = global.AetherUI || {};
  global.AetherUI.Engine = {
    getEquip,
    getCrystal,
    getJob,
    getPassive,
    getEquipOwner,
    getCrystalOwner,
    getActiveSocketCount,
    analyzeSynergies,
    computeStats,
    optimizeHeroEquipment,
    castFieldAbility
  };
})(window);

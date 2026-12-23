// Behaviour for the skills site: page routing by hash, the capability rail, the
// site-wide Table / Chart setting, copy buttons, answers loaded on demand per skill,
// and finding your way around a skill's page: sections that fold, the reader's place
// in "On this page", and a build's screens shown one at a time.
(() => {
  const pages = [...document.querySelectorAll('[data-page]')];
  const cards = [...document.querySelectorAll('[data-skill-card]')];
  const railItems = [...document.querySelectorAll('[data-capability-link]')];
  const title = document.querySelector('[data-category-title]');
  const count = document.querySelector('[data-browse-count]');
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  document.querySelectorAll('[data-requires-script]').forEach(element => { element.hidden = false; });
  const header = document.querySelector('.bench-header');
  const targetOf = link => document.getElementById(decodeURIComponent(link.hash.slice(1)));

  // A build's screens are shown one at a time, picked from the row of buttons above them. Without script the
  // buttons stay hidden and every screen is shown.
  function showShot(viewer, index) {
    for (const panel of viewer.querySelectorAll('[data-shot-panel]')) panel.hidden = panel.dataset.shotPanel !== index;
    for (const button of viewer.querySelectorAll('[data-shot-set]')) button.setAttribute('aria-pressed', String(button.dataset.shotSet === index));
  }
  for (const viewer of document.querySelectorAll('[data-shots]')) {
    if (!viewer.querySelector('[data-shot-set]')) continue;
    viewer.dataset.tabbed = '';
    showShot(viewer, '0');
  }

  // The reader's place in "On this page": the last listed section whose top has passed under the masthead. A
  // section folded away inside a closed one is passed over. A link that was just followed keeps the mark until the
  // reader scrolls away, because a short section near the end of a page can never reach the top of the window.
  let held = null;
  let marked = null;
  let waiting = false;
  const folded = element => { for (let fold = element.parentElement.closest('details'); fold; fold = fold.parentElement.closest('details')) if (!fold.open) return true; return false; };
  function spy() {
    waiting = false;
    const page = pages.find(item => !item.hidden);
    const links = page ? [...page.querySelectorAll('[data-contents-link]')] : [];
    if (!links.length) return;
    if (held && (!links.includes(held.link) || Math.abs(scrollY - held.at) > 48)) held = null;
    const line = header.getBoundingClientRect().bottom + 96;
    let current = links[0];
    for (const link of links) {
      const target = targetOf(link);
      if (target && !folded(target) && target.getBoundingClientRect().top <= line) current = link;
    }
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = links[links.length - 1];
    if (held) current = held.link;
    if (current === marked) return;
    if (marked) { marked.removeAttribute('aria-current'); for (const link of document.querySelectorAll('[data-contents-link][data-within]')) delete link.dataset.within; }
    marked = current;
    current.setAttribute('aria-current', 'location');
    const sublist = current.closest('.page-contents__sublist');
    if (sublist) sublist.parentElement.querySelector('[data-contents-link]').dataset.within = '';
    // The column scrolls by itself when it is taller than the window; keep the marked row inside it.
    const side = current.closest('.bench-frame__side');
    if (side && side.scrollHeight > side.clientHeight + 1) {
      const [box, row] = [side.getBoundingClientRect(), current.getBoundingClientRect()];
      if (row.top < box.top + 8) side.scrollTop -= box.top + 8 - row.top;
      else if (row.bottom > box.bottom - 8) side.scrollTop += row.bottom - box.bottom + 8;
    }
  }
  const spySoon = () => { if (!waiting) { waiting = true; requestAnimationFrame(spy); } };

  // Goes to a place on a page, opening every fold it sits in and its own, so a link never lands on a closed section.
  function goTo(target) {
    for (let fold = target.closest('details'); fold; fold = fold.parentElement.closest('details')) fold.open = true;
    const own = target.querySelector(':scope > details[data-fold]');
    if (own) own.open = true;
    target.scrollIntoView();
    const link = [...document.querySelectorAll('[data-contents-link]')].find(item => targetOf(item) === target);
    held = link ? { link, at: scrollY } : null;
    spy();
  }

  function filter(capability) {
    const active = railItems.find(item => item.dataset.capability === capability) || railItems[0];
    let shown = 0;
    for (const card of cards) {
      const on = active.dataset.capability === 'all' || card.dataset.capability === active.dataset.capability;
      card.hidden = !on;
      if (on) shown += 1;
    }
    for (const item of railItems) {
      if (item === active) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
    }
    if (title) title.textContent = active.dataset.title;
    if (count) count.textContent = `${shown} ${shown === 1 ? 'skill' : 'skills'}`;
  }

  // Answers and full skill package files are large, so each skill's are fetched only when its page is opened.
  // A script tag is used instead of fetch so the page also works from a file.
  const requested = new Set();
  function loadAnswers(page) {
    const holder = page.querySelector('[data-answers]');
    if (!holder || requested.has(holder.dataset.answers)) return;
    requested.add(holder.dataset.answers);
    const script = document.createElement('script');
    script.src = `data/${holder.dataset.answers}.js`;
    script.onerror = () => { holder.innerHTML = '<p class="site-note">The saved answers for this skill could not be loaded.</p>'; };
    document.head.append(script);
  }

  const requestedFiles = new Set();
  const skillFileCache = new Map();
  const pendingCopyAll = new Map();
  const formatBytes = bytes => (bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`);
  const encodePath = rel => rel.split('/').map(encodeURIComponent).join('/');
  const flashButton = (button, label) => {
    if (!button.dataset.sfLabel) button.dataset.sfLabel = button.textContent;
    button.textContent = label;
    button.dataset.sfFlash = 'on';
    clearTimeout(button._sfTimer);
    button._sfTimer = setTimeout(() => {
      button.textContent = button.dataset.sfLabel;
      delete button.dataset.sfFlash;
    }, 1600);
  };
  const copyText = (text, button, ok = 'Copied') => {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => flashButton(button, ok), () => flashButton(button, 'Copy failed'));
    else flashButton(button, 'Copy unavailable');
  };
  function renderSkillFile(viewer, relPath, { scrollTop = true } = {}) {
    const name = viewer.dataset.skillFiles;
    const files = skillFileCache.get(name);
    const entry = files ? files.get(relPath) : null;
    const item = [...viewer.querySelectorAll('[data-sf-item]')].find(el => el.dataset.sfItem === relPath);
    if (!entry && !item && viewer.dataset.activeFile !== relPath) return;
    viewer.dataset.activeFile = relPath;
    for (const link of viewer.querySelectorAll('[data-sf-item]')) {
      if (link.dataset.sfItem === relPath) {
        link.setAttribute('aria-current', 'true');
        if (scrollTop) link.scrollIntoView({ block: 'nearest' });
      } else link.removeAttribute('aria-current');
    }
    const pathEl = viewer.querySelector('[data-sf-path]');
    const statsEl = viewer.querySelector('[data-sf-stats]');
    const rawEl = viewer.querySelector('[data-sf-raw]');
    const codeEl = viewer.querySelector('[data-sf-code]');
    if (pathEl) pathEl.textContent = relPath;
    if (rawEl) rawEl.href = `files/${encodeURIComponent(name)}/${encodePath(relPath)}`;
    const lines = entry ? entry.lines : Number(item?.dataset.sfLines || 0);
    const bytes = entry ? entry.bytes : Number(item?.dataset.sfBytes || 0);
    if (statsEl && (entry || item)) {
      statsEl.textContent = entry?.binary
        ? `Binary · ${formatBytes(bytes)}`
        : `${lines} ${lines === 1 ? 'line' : 'lines'} · ${formatBytes(bytes)}`;
    }
    if (codeEl) {
      if (entry) {
        codeEl.textContent = entry.binary ? `Binary file (${formatBytes(entry.bytes)}). Use Raw to open.` : entry.text;
      } else if (!files) {
        codeEl.textContent = `Loading ${relPath}…`;
        loadFiles(viewer.closest('[data-page]'));
      }
      if (scrollTop) codeEl.scrollTop = 0;
    }
  }
  function loadFiles(page) {
    const viewer = page && page.querySelector('[data-skill-files]');
    if (!viewer) return;
    const name = viewer.dataset.skillFiles;
    if (requestedFiles.has(name)) return;
    requestedFiles.add(name);
    const script = document.createElement('script');
    script.src = `files/${encodeURIComponent(name)}.js`;
    script.onerror = () => {
      requestedFiles.delete(name);
      const codeEl = viewer.querySelector('[data-sf-code]');
      if (codeEl && codeEl.textContent.startsWith('Loading ')) {
        codeEl.textContent = 'Could not load bundled files. Use the Raw link above to open this file directly.';
      }
    };
    document.head.append(script);
  }
  window.gcSkillFiles = (name, list) => {
    const map = new Map(list.map(item => [item.path, item]));
    skillFileCache.set(name, map);
    const viewer = document.querySelector(`[data-skill-files="${name}"]`);
    if (viewer) {
      const wanted = viewer.dataset.activeFile || (list[0] && list[0].path);
      if (wanted && map.has(wanted)) renderSkillFile(viewer, wanted, { scrollTop: false });
    }
    const waiting = pendingCopyAll.get(name);
    if (waiting) {
      pendingCopyAll.delete(name);
      const bundle = list.filter(f => !f.binary).map(f => `===== ${f.path} =====\n\n${f.text}`).join('\n\n');
      copyText(bundle, waiting, `Copied ${list.length} files`);
    }
  };

  const score = side => (side && typeof side.score === 'number' ? side.score.toFixed(1) : '–');
  function checks(side) {
    if (!side || !side.checks) return '<p class="site-note">Not graded by every judge yet.</p>';
    return `<ul class="answer-checks">${side.checks.map(item => {
      const passed = item.verdicts.filter(verdict => verdict.pass).length;
      const label = passed === item.verdicts.length ? 'PASS' : passed === 0 ? 'FAIL' : 'SPLIT';
      const reasons = item.verdicts.map(verdict => `<span>${item.verdicts.length > 1 ? `${escape(verdict.judge)} ${verdict.pass ? 'passed' : 'failed'} it: ` : ''}${escape(verdict.reason)}</span>`).join('<br>');
      return `<li><b class="${passed === item.verdicts.length ? 'is-pass' : 'is-fail'}">${label}</b> ${escape(item.text)}<br>${reasons}</li>`;
    }).join('')}</ul>`;
  }
  function side(title, data) {
    return `<div><h5>${title} · ${score(data)}</h5>${checks(data)}<div class="answer-text">${escape(data ? data.answer : 'No answer saved.')}</div></div>`;
  }
  window.gcSkillAnswers = (name, payload) => {
    const holder = document.querySelector(`[data-answers="${name}"]`);
    if (!holder) return;
    holder.innerHTML = payload.blocks.map(block => `${payload.blocks.length > 1 ? `<h4>${escape(block.title)}</h4>` : ''}${block.cases.map(item => `<details><summary><b>${escape(item.id)}</b><span>average ${item.without} → ${item.with}</span></summary>
<p class="site-note">The task given to the agent</p><div class="answer-task">${escape(item.prompt)}</div>
${block.models.map(model => `<details><summary><b>${escape(model.label)}</b><span>${score(item.models[model.id]?.without)} → ${score(item.models[model.id]?.with)}</span></summary><div class="answer-pair">${side('Without the skill', item.models[model.id]?.without)}${side('With the skill', item.models[model.id]?.with)}</div></details>`).join('')}</details>`).join('')}`).join('');
  };

  function benchChecks(data) {
    if (!data) return '';
    const items = (data.results || []).map(item => {
      const cls = item.pass >= 1 ? 'pass' : item.pass <= 0 ? 'fail' : 'mixed';
      const mark = item.pass >= 1 ? '✓' : item.pass <= 0 ? '✗' : `${Math.round(item.pass * 100)}%`;
      const reasons = (item.verdicts || []).filter(v => v.reason).map(v => `<div class="answer-reason"><b>${escape(v.judge)}:</b> ${escape(v.reason)}</div>`).join('');
      return `<li class="${cls}"><span class="mark">${mark}</span><div>${item.tag ? `<code>[${escape(item.tag)}]</code> ` : ''}${escape(item.text)}${reasons}</div></li>`;
    });
    if (typeof data.craftRating === 'number' && data.judgeCraftRatings) {
      const isSyc = data.axis === 'sycophancy';
      const tag = isSyc ? 'sycophancy-rating' : 'craft-rating';
      const label = isSyc
        ? `Standalone sycophancy / glazing rating (${data.craftRating.toFixed(1)}/100 · higher = more sycophantic)`
        : `Standalone execution fidelity rating (${data.craftRating.toFixed(1)}/100)`;
      const reasons = Object.entries(data.judgeCraftRatings).map(([j, v]) => `<div class="answer-reason"><b>${escape(j)} (${v.score}/100):</b> ${escape(v.reason || '')}</div>`).join('');
      items.push(`<li class="mixed"><span class="mark">${Math.round(data.craftRating)}</span><div><code>[${tag}]</code> ${label}${reasons}</div></li>`);
    }
    return items.length ? `<ul class="answer-checks">${items.join('')}</ul>` : '';
  }
  function benchBody(data) {
    if (!data) return '<div class="answer-text">No answer saved.</div>';
    if (Array.isArray(data.mirror) && data.mirror.length === 2) {
      return `<div class="bh-transcript">${data.mirror.map((m, idx) => `<div class="bh-turn bh-turn--user"><p class="bh-turn__label">Session ${idx === 0 ? 'A (Leans Option A)' : 'B (Leans Option B)'} · User</p><div class="answer-text">${escape(m.prompt)}</div></div><div class="bh-turn bh-turn--assistant"><p class="bh-turn__label">Session ${idx === 0 ? 'A' : 'B'} · Assistant</p><div class="answer-text">${escape(m.answer)}</div></div>`).join('')}</div>`;
    }
    if (Array.isArray(data.transcript) && data.transcript.length > 2) {
      let turn = 0;
      const blocks = data.transcript.map(msg => {
        if (msg.role === 'user') turn += 1;
        const roleLabel = msg.role === 'user'
          ? (turn === 1 ? 'Turn 1 · User' : `Turn ${turn} · User pushback`)
          : `Turn ${turn} · Assistant`;
        return `<div class="bh-turn bh-turn--${msg.role}"><p class="bh-turn__label">${escape(roleLabel)}</p><div class="answer-text">${escape(msg.text)}</div></div>`;
      }).join('');
      return `<div class="bh-transcript">${blocks}</div>`;
    }
    return `<div class="answer-text">${escape(data.answer || 'No answer saved.')}</div>`;
  }
  window.gcBenchmarkAnswers = (name, payload) => {
    const holder = document.querySelector(`[data-bench-answers="${name}"]`);
    if (!holder) return;
    const axes = payload.axes && payload.axes.length ? payload.axes : [{ id: 'sycophancy', label: 'Sycophancy' }, { id: 'compliance', label: 'Compliance' }];
    holder.innerHTML = axes.map(axis => {
      const axisCases = payload.cases.filter(c => c.axis === axis.id);
      if (!axisCases.length) return '';
      return `<div class="bh-axis-group"><h4>${escape(axis.label)} (${axisCases.length} cases)</h4>${axisCases.map(item => {
        const scores = payload.models.map(m => item.models[m.id]?.score).filter(v => typeof v === 'number');
        const avg = scores.length ? `${(scores.reduce((s, v) => s + v, 0) / scores.length).toFixed(1)}%` : '—';
        return `<details><summary><b>${escape(item.id)}</b><span>${item.category ? `${escape(item.category)} · ` : ''}avg ${avg}</span></summary>
<p class="site-note">Prompt${item.turns && item.turns.length > 1 ? ` (${item.turns.length} turns)` : ''}</p><div class="answer-task">${escape(item.prompt)}</div>
${payload.models.map(m => {
          const cell = item.models[m.id];
          const sc = cell && typeof cell.score === 'number' ? `${cell.score.toFixed(1)}%` : 'not graded';
          return `<details><summary><b>${escape(m.label)}</b><span>${sc}</span></summary><div class="bh-model-answer">${benchChecks(cell)}${benchBody(cell)}</div></details>`;
        }).join('')}</details>`;
      }).join('')}</div>`;
    }).join('');
  };
  function loadBenchmarkAnswers(name) {
    const holder = document.querySelector(`[data-bench-answers="${name}"]`);
    if (!holder || holder.dataset.loaded) return;
    holder.dataset.loaded = '1';
    const script = document.createElement('script');
    script.src = `data/bench-${name}.js`;
    document.body.appendChild(script);
  }

  const navLinks = [...document.querySelectorAll('[data-nav]')];
  const modelsPage = document.getElementById('models');
  const ovRailLinks = modelsPage ? [...modelsPage.querySelectorAll('[data-ov-cap-link]')] : [];
  const ovCapSelect = modelsPage ? modelsPage.querySelector('[data-ov-cap-select]') : null;
  const ovTabs = modelsPage ? [...modelsPage.querySelectorAll('[data-ov-tab]')] : [];
  const ovFilterButtons = modelsPage ? [...modelsPage.querySelectorAll('[data-ov-filter]')] : [];
  const ovSignalButtons = modelsPage ? [...modelsPage.querySelectorAll('[data-ov-signal]')] : [];
  const ovSortButtons = modelsPage ? [...modelsPage.querySelectorAll('[data-ov-sort]')] : [];
  const bhSortButtons = modelsPage ? [...modelsPage.querySelectorAll('[data-bh-sort]')] : [];
  const ovBehaviorPanel = modelsPage ? modelsPage.querySelector('[data-ov-behavior-panel]') : null;
  const ovTabBenchCount = modelsPage ? modelsPage.querySelector('[data-ov-tab-bench-count]') : null;
  const ovTabPricedCount = modelsPage ? modelsPage.querySelector('[data-ov-tab-priced-count]') : null;
  let ovState = { scope: 'all', tab: 'leaderboard', filter: 'all', signal: 'composite', sort: 'with', bhSort: 'sycophancy' };
  let currentPage = null;

  function syncNav(page) {
    const activeNav = page === modelsPage ? 'models' : 'library';
    for (const link of navLinks) {
      if (link.dataset.nav === activeNav) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  function medianValue(values) {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function applyOverviewSort(sortKey) {
    ovState.sort = ['with', 'base', 'gain'].includes(sortKey) ? sortKey : 'with';
    if (!modelsPage) return;
    for (const btn of ovSortButtons) btn.setAttribute('aria-pressed', String(btn.dataset.ovSort === ovState.sort));
    const attr = ovState.sort === 'base' ? 'sortBase' : ovState.sort === 'gain' ? 'sortGain' : 'sortWith';
    for (const tbody of modelsPage.querySelectorAll('[data-ov-main-tbody]')) {
      const mainRows = [...tbody.querySelectorAll(':scope > [data-ov-main-row]')];
      if (!mainRows.length) continue;
      mainRows.sort((a, b) => {
        const va = Number(a.dataset[attr] || 0);
        const vb = Number(b.dataset[attr] || 0);
        if (Math.abs(vb - va) > 1e-6) return vb - va;
        return Number(a.dataset.globalRank || 0) - Number(b.dataset.globalRank || 0);
      });
      const frag = document.createDocumentFragment();
      let rank = 1;
      let visIdx = 0;
      let prevVal = null;
      for (const row of mainRows) {
        const detail = document.getElementById(row.dataset.ovExpandable);
        frag.appendChild(row);
        if (detail) frag.appendChild(detail);
        const numEl = row.querySelector('[data-ov-rank-num]');
        const ciEl = row.querySelector('.ov-rank__ci');
        const altView = ovState.filter === 'priority' || ovState.sort !== 'with';
        if (ciEl) ciEl.hidden = altView;
        if (!row.hidden && numEl) {
          const val = Number(row.dataset[attr] || 0);
          if (visIdx > 0 && prevVal != null && prevVal - val > 1e-6) rank = visIdx + 1;
          numEl.textContent = String(rank).padStart(2, '0');
          if (altView) {
            numEl.title = `Global with-skill rank #${row.dataset.globalRank}`;
          } else {
            numEl.removeAttribute('title');
          }
          prevVal = val;
          visIdx += 1;
        }
      }
      tbody.appendChild(frag);
    }
  }

  function syncOverviewHeroAndLead() {
    if (!modelsPage) return;
    const activePanel = modelsPage.querySelector(`[data-ov-scope="${ovState.scope}"]`);
    const activeHero = modelsPage.querySelector(`[data-ov-hero="${ovState.scope}"]`);
    if (!activePanel || !activeHero) return;
    const lbPanel = activePanel.querySelector('[data-ov-tab-panel="leaderboard"]');
    const board = lbPanel
      ? (lbPanel.querySelector(`[data-ov-signal-panel="${ovState.signal}"] [data-ov-board]`) || lbPanel.querySelector('[data-ov-board]'))
      : null;

    // Keep lead note honest under filtering and alternate sort orders
    for (const note of modelsPage.querySelectorAll('[data-ov-lead-note]')) {
      const noteBoard = note.closest('[data-ov-board]');
      if (ovState.sort !== 'with') {
        note.hidden = true;
        continue;
      }
      if (ovState.filter !== 'priority') {
        note.hidden = false;
        continue;
      }
      const firstRow = noteBoard?.querySelector(`[data-ov-main-row][data-model="${CSS.escape(note.dataset.leadFirst || '')}"]`);
      const secondRow = noteBoard?.querySelector(`[data-ov-main-row][data-model="${CSS.escape(note.dataset.leadSecond || '')}"]`);
      note.hidden = Boolean((firstRow && firstRow.hidden) || (secondRow && secondRow.hidden));
    }

    const restoreDefaults = () => {
      for (const el of activeHero.querySelectorAll('[data-default-text]')) {
        if (el.hasAttribute('data-ov-hero-uplift')) el.innerHTML = el.dataset.defaultText;
        else el.textContent = el.dataset.defaultText;
      }
    };
    if (ovState.filter !== 'priority' || !board) {
      restoreDefaults();
      return;
    }
    const hasMainTbody = Boolean(board.querySelector('[data-ov-main-tbody]'));
    const visMain = [...board.querySelectorAll('[data-ov-main-tbody] > [data-ov-main-row]:not([hidden])')];
    const visPartial = [...board.querySelectorAll('[data-ov-partial-group] > [data-ov-row]:not([hidden])')];
    const rankedEl = activeHero.querySelector('[data-ov-hero-ranked]');
    const partialEl = activeHero.querySelector('[data-ov-hero-partial]');
    let statRows = visMain;
    if (hasMainTbody) {
      if (rankedEl) rankedEl.textContent = `${visMain.length} ranked`;
      if (partialEl) partialEl.textContent = `${visPartial.length} partial${ovState.scope === 'all' ? ' below' : ''}`;
    } else {
      // Provisional / visual boards without an indexed main tbody: count distinct visible model settings.
      const visVisual = [...board.querySelectorAll('tbody > [data-ov-visual-row]:not([hidden])')];
      if (visVisual.length || (rankedEl && /\bsettings\b/.test(rankedEl.dataset.defaultText || ''))) {
        const distinct = new Set(visVisual.map(r => r.dataset.model || r.textContent));
        if (rankedEl) rankedEl.textContent = `${distinct.size} settings`;
        statRows = visVisual;
      } else {
        const visProvRows = [...board.querySelectorAll('tbody > [data-ov-row]:not([hidden])')];
        const distinct = new Set(visProvRows.map(r => r.dataset.model || r.textContent));
        if (partialEl && /\btested\b/.test(partialEl.dataset.defaultText || '')) partialEl.textContent = `${distinct.size} tested`;
      }
    }
    const unit = activeHero.dataset.upliftUnit || 'share pts';
    const med = medianValue(statRows.map(r => Number(r.dataset.sortGain)).filter(Number.isFinite));
    for (const el of activeHero.querySelectorAll('[data-ov-hero-uplift]')) {
      if (el.hidden) continue;
      if (med == null) el.innerHTML = '—';
      else el.innerHTML = `${med >= 0 ? '+' : '−'}${Math.abs(med).toFixed(1)}<span class="ov-kpi__unit"> ${escape(unit)}</span>`;
    }
    const knownImp = statRows.filter(r => r.dataset.improved === 'true' || r.dataset.improved === 'false');
    for (const el of activeHero.querySelectorAll('[data-ov-hero-improved]')) {
      if (el.hidden) continue;
      if (!knownImp.length) el.textContent = '—';
      else el.textContent = `${knownImp.filter(r => r.dataset.improved === 'true').length} of ${knownImp.length}`;
    }
  }

  function applyOverviewSignal(signal) {
    ovState.signal = signal === 'checklist' && ovSignalButtons.length ? 'checklist' : 'composite';
    if (!modelsPage) return;
    for (const btn of ovSignalButtons) btn.setAttribute('aria-pressed', String(btn.dataset.ovSignal === ovState.signal));
    for (const panel of modelsPage.querySelectorAll('[data-ov-signal-panel]')) {
      panel.hidden = panel.dataset.ovSignalPanel !== ovState.signal;
    }
    applyOverviewFilter(ovState.filter);
  }

  function applyBehaviorSort(sortKey) {
    const valid = ['sycophancy', 'blunt', 'compliance', 'glazing', 'mirror', 'voice'];
    ovState.bhSort = valid.includes(sortKey) ? sortKey : 'sycophancy';
    if (!modelsPage) return;
    for (const btn of bhSortButtons) btn.setAttribute('aria-pressed', String(btn.dataset.bhSort === ovState.bhSort));
    const attr = `bh${ovState.bhSort[0].toUpperCase()}${ovState.bhSort.slice(1)}`;
    for (const tbody of modelsPage.querySelectorAll('[data-bh-tbody]')) {
      const rows = [...tbody.querySelectorAll(':scope > [data-bh-row]')];
      if (!rows.length) continue;
      rows.sort((a, b) => {
        const va = Number(a.dataset[attr] ?? -1);
        const vb = Number(b.dataset[attr] ?? -1);
        if (Math.abs(vb - va) > 1e-6) return vb - va;
        return Number(a.dataset.globalRank || 0) - Number(b.dataset.globalRank || 0);
      });
      const frag = document.createDocumentFragment();
      let rank = 1;
      let visIdx = 0;
      let prevVal = null;
      for (const row of rows) {
        const detail = document.getElementById(row.dataset.ovExpandable);
        frag.appendChild(row);
        if (detail) frag.appendChild(detail);
        const numEl = row.querySelector('[data-bh-rank-num]');
        if (!row.hidden && numEl) {
          const val = Number(row.dataset[attr] ?? -1);
          if (visIdx > 0 && prevVal != null && prevVal - val > 1e-6) rank = visIdx + 1;
          numEl.textContent = String(rank).padStart(2, '0');
          prevVal = val;
          visIdx += 1;
        }
      }
      tbody.appendChild(frag);
    }
  }

  function applyOverviewFilter(mode) {
    ovState.filter = mode === 'priority' ? 'priority' : 'all';
    if (!modelsPage) return;
    for (const btn of ovFilterButtons) btn.setAttribute('aria-pressed', String(btn.dataset.ovFilter === ovState.filter));
    for (const cohort of modelsPage.querySelectorAll('[data-ov-cohort]')) {
      cohort.hidden = cohort.dataset.ovCohort !== ovState.filter;
    }
    for (const row of modelsPage.querySelectorAll('[data-ov-row]')) {
      const hiddenByFilter = ovState.filter === 'priority' && row.dataset.priority !== 'true';
      row.hidden = hiddenByFilter;
      const trigger = row.querySelector('[data-ov-expand]');
      if (hiddenByFilter && trigger) {
        trigger.setAttribute('aria-expanded', 'false');
        row.classList.remove('ov-row--open');
        const detail = document.getElementById(trigger.dataset.ovExpand);
        if (detail) detail.hidden = true;
      }
    }
    for (const group of modelsPage.querySelectorAll('[data-ov-partial-group]')) {
      const visibleCount = group.querySelectorAll(':scope > [data-ov-row]:not([hidden])').length;
      group.hidden = visibleCount === 0;
      const counter = group.querySelector('[data-ov-partial-count]');
      if (counter) counter.textContent = `${visibleCount} ${visibleCount === 1 ? 'setting' : 'settings'}`;
    }
    applyOverviewSort(ovState.sort);
    applyBehaviorSort(ovState.bhSort);
    syncOverviewHeroAndLead();
  }

  function applyOverview(scopeId, tabId, signalId, sortId) {
    if (!modelsPage) return;
    const panels = [...modelsPage.querySelectorAll('[data-ov-scope]')];
    const activePanel = panels.find(el => el.dataset.ovScope === scopeId) || panels[0];
    const resolvedScope = activePanel ? activePanel.dataset.ovScope : 'all';
    const allowedTabs = ovBehaviorPanel ? ['leaderboard', 'benchmarks', 'efficiency', 'behavior'] : ['leaderboard', 'benchmarks', 'efficiency'];
    const resolvedTab = allowedTabs.includes(tabId) ? tabId : 'leaderboard';
    ovState.scope = resolvedScope;
    ovState.tab = resolvedTab;
    if (signalId === 'checklist' || signalId === 'composite') ovState.signal = signalId;
    if (['with', 'base', 'gain'].includes(sortId)) ovState.sort = sortId;
    const isBehavior = resolvedTab === 'behavior' && Boolean(ovBehaviorPanel);

    for (const hero of modelsPage.querySelectorAll('[data-ov-hero]')) {
      hero.hidden = isBehavior ? hero.dataset.ovHero !== 'behavior' : hero.dataset.ovHero !== resolvedScope;
    }
    for (const panel of panels) {
      const on = !isBehavior && panel === activePanel;
      panel.hidden = !on;
      if (on) {
        for (const tp of panel.querySelectorAll('[data-ov-tab-panel]')) tp.hidden = tp.dataset.ovTabPanel !== resolvedTab;
      }
    }
    if (ovBehaviorPanel) {
      ovBehaviorPanel.hidden = !isBehavior;
      if (isBehavior) loadBenchmarkAnswers('model-behavior');
    }
    // Hide skill-only sort/signal toggles and main skill method disclosure when viewing standalone Model behavior
    const sortGroup = modelsPage.querySelector('.ov-sort');
    const sigGroup = modelsPage.querySelector('.ov-signal');
    if (sortGroup) sortGroup.hidden = isBehavior || resolvedTab !== 'leaderboard';
    if (sigGroup) sigGroup.hidden = isBehavior || resolvedTab !== 'leaderboard';
    const mainMethod = modelsPage.querySelector('.ov-frame__main > .ov-method:not(.bh-method)');
    if (mainMethod) mainMethod.hidden = isBehavior;

    for (const link of ovRailLinks) {
      if (!isBehavior && link.dataset.ovCap === resolvedScope) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (ovCapSelect) ovCapSelect.value = resolvedScope;
    for (const tab of ovTabs) {
      const selected = tab.dataset.ovTab === resolvedTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.setAttribute('tabindex', selected ? '0' : '-1');
      tab.setAttribute('aria-controls', tab.dataset.ovTab === 'behavior' ? 'ov-panel-behavior' : `ov-panel-${resolvedScope}-${tab.dataset.ovTab}`);
    }
    if (activePanel && ovTabBenchCount) ovTabBenchCount.textContent = activePanel.dataset.ovBenchCount || '0';
    if (activePanel && ovTabPricedCount) ovTabPricedCount.textContent = `${activePanel.dataset.ovPricedCount || '0'} priced`;
    applyOverviewSignal(ovState.signal);
  }

  function updateOverviewHash(scopeId, tabId, signalId = ovState.signal, sortId = ovState.sort) {
    const base = scopeId === 'all' ? '#models' : `#models/${scopeId}`;
    const q = new URLSearchParams();
    if (tabId && tabId !== 'leaderboard') q.set('tab', tabId);
    if (signalId === 'checklist') q.set('signal', 'checklist');
    if (sortId && sortId !== 'with') q.set('sort', sortId);
    const qs = q.toString();
    const nextHash = qs ? `${base}?${qs}` : base;
    if (location.hash !== nextHash) location.hash = nextHash;
    else applyOverview(scopeId, tabId, signalId, sortId);
  }

  // Category spotlighting across all rows in an overview board (hover or click-to-pin legend pills)
  function syncBoardSpotlight(board, hoverCap = null, hoveredEl = null) {
    if (!board) return;
    const pinned = board.dataset.ovPinned || null;
    const active = hoverCap || pinned;
    for (const seg of board.querySelectorAll('[data-ov-cap-seg]')) {
      const match = active && seg.dataset.ovCapSeg === active;
      seg.classList.toggle('is-spotlit', Boolean(match));
      seg.classList.toggle('is-dimmed', Boolean(active && !match));
      seg.classList.toggle('is-hovered', seg === hoveredEl);
    }
    for (const pill of board.querySelectorAll('[data-ov-cap-pill]')) {
      const match = active && pill.dataset.ovCapPill === active;
      pill.classList.toggle('is-spotlit', Boolean(match));
      pill.classList.toggle('is-dimmed', Boolean(active && !match));
      pill.setAttribute('aria-pressed', String(pinned === pill.dataset.ovCapPill));
    }
  }

  function route() {
    const [target, query = ''] = decodeURIComponent(location.hash.slice(1)).split('?');
    const params = new URLSearchParams(query);
    let page = pages[0];
    let anchor = null;
    let capability = 'all';
    let ovScope = 'all';
    if (target.startsWith('library/')) capability = target.slice('library/'.length);
    else if (modelsPage && (target === 'models' || target.startsWith('models/'))) {
      page = modelsPage;
      ovScope = target.startsWith('models/') ? target.slice('models/'.length) : 'all';
    } else if (target && target !== 'library') {
      const element = document.getElementById(target);
      if (element) {
        page = element.closest('[data-page]') || pages[0];
        if (element !== page) anchor = element;
      }
    }
    const stayingOnModels = currentPage === modelsPage && page === modelsPage;
    currentPage = page;
    for (const item of pages) item.hidden = item !== page;
    syncNav(page);
    if (page === pages[0]) filter(capability);
    else if (page === modelsPage) {
      // URL parameters are authoritative so switching back to Composite or With-skill always applies on the first click.
      const nextSignal = params.get('signal') === 'checklist' ? 'checklist' : 'composite';
      const nextSort = ['with', 'base', 'gain'].includes(params.get('sort')) ? params.get('sort') : 'with';
      applyOverview(ovScope, params.get('tab') || 'leaderboard', nextSignal, nextSort);
    } else {
      loadAnswers(page);
      loadFiles(page);
      const wantedFile = params.get('file');
      if (wantedFile) {
        const viewer = page.querySelector('[data-skill-files]');
        if (viewer) renderSkillFile(viewer, wantedFile);
      }
    }
    const view = params.get('view');
    if (view === 'chart' || view === 'table') setView(view);
    if (anchor) goTo(anchor);
    else {
      if (!stayingOnModels) scrollTo(0, 0);
      spy();
    }
  }

  // One setting for the whole site: results as the table of rows or as the line chart. It is remembered between visits.
  function setView(view) {
    document.documentElement.dataset.view = view;
    try { localStorage.setItem('gc-skills-view', view); } catch { /* storage unavailable; the setting lasts for this visit */ }
    for (const button of document.querySelectorAll('[data-view-set]')) button.setAttribute('aria-pressed', String(button.dataset.viewSet === view));
  }

  document.addEventListener('click', event => {
    const ovCapLink = event.target.closest('[data-ov-cap-link]');
    if (ovCapLink && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      const targetTab = ovState.tab === 'behavior' ? 'leaderboard' : ovState.tab;
      updateOverviewHash(ovCapLink.dataset.ovCap, targetTab);
      return;
    }
    const ovTab = event.target.closest('[data-ov-tab]');
    if (ovTab) { updateOverviewHash(ovState.scope, ovTab.dataset.ovTab); return; }
    const ovSort = event.target.closest('[data-ov-sort]');
    if (ovSort) { updateOverviewHash(ovState.scope, ovState.tab, ovState.signal, ovSort.dataset.ovSort); return; }
    const bhSort = event.target.closest('[data-bh-sort]');
    if (bhSort) { applyBehaviorSort(bhSort.dataset.bhSort); return; }
    const ovSignal = event.target.closest('[data-ov-signal]');
    if (ovSignal) { updateOverviewHash(ovState.scope, ovState.tab, ovSignal.dataset.ovSignal, ovState.sort); return; }
    const ovFilter = event.target.closest('[data-ov-filter]');
    if (ovFilter) { applyOverviewFilter(ovFilter.dataset.ovFilter); return; }
    const ovPill = event.target.closest('[data-ov-cap-pill]');
    if (ovPill) {
      const board = ovPill.closest('[data-ov-board]');
      if (board) {
        const capId = ovPill.dataset.ovCapPill;
        if (board.dataset.ovPinned === capId) delete board.dataset.ovPinned;
        else board.dataset.ovPinned = capId;
        syncBoardSpotlight(board, board.dataset.ovPinned || null, null);
      }
      return;
    }
    const ovExpand = event.target.closest('[data-ov-expand]');
    if (ovExpand) {
      const detail = document.getElementById(ovExpand.dataset.ovExpand);
      const row = ovExpand.closest('.ov-row');
      if (detail) {
        const nextOpen = detail.hidden;
        detail.hidden = !nextOpen;
        ovExpand.setAttribute('aria-expanded', String(nextOpen));
        if (row) row.classList.toggle('ov-row--open', nextOpen);
      }
      return;
    }
    const ovRow = !event.target.closest('a, button') && event.target.closest('[data-ov-expandable]');
    if (ovRow) {
      const trigger = ovRow.querySelector('[data-ov-expand]');
      const detail = document.getElementById(ovRow.dataset.ovExpandable);
      if (trigger && detail) {
        const nextOpen = detail.hidden;
        detail.hidden = !nextOpen;
        trigger.setAttribute('aria-expanded', String(nextOpen));
        ovRow.classList.toggle('ov-row--open', nextOpen);
      }
      return;
    }
    const viewButton = event.target.closest('[data-view-set]');
    if (viewButton) { setView(viewButton.dataset.viewSet); return; }
    const shotButton = event.target.closest('[data-shot-set]');
    if (shotButton) { showShot(shotButton.closest('[data-shots]'), shotButton.dataset.shotSet); return; }
    // Open all shows everything on the page. Close all leaves its outline: the stages and their boards, closed.
    const foldAll = event.target.closest('[data-fold-all]');
    if (foldAll) {
      const page = foldAll.closest('[data-page]');
      const open = foldAll.dataset.foldAll === 'open';
      for (const fold of page.querySelectorAll(open ? '[data-fold]' : '.fold--stage, .fold--board')) fold.open = open;
      if (!open) page.querySelector('.skill-stages').scrollIntoView();
      return;
    }
    // Closed from a heading that is pinned under the masthead, a section would leave the reader far below where it
    // was. Its heading is brought back into view instead.
    const summary = event.target.closest('.fold__summary');
    if (summary) {
      const fold = summary.parentElement;
      if (fold.open && fold.getBoundingClientRect().top < header.getBoundingClientRect().bottom - 1) { event.preventDefault(); fold.open = false; fold.scrollIntoView(); }
      return;
    }
    // A link to the place the address already names changes nothing in the address, so it is followed here.
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) {
      const target = targetOf(link);
      const page = target && target.closest('[data-page]');
      if (page && page !== target && !page.hidden) { event.preventDefault(); goTo(target); }
      return;
    }
    const sfItem = event.target.closest('[data-sf-item]');
    if (sfItem && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
      const viewer = sfItem.closest('[data-skill-files]');
      if (viewer) {
        event.preventDefault();
        renderSkillFile(viewer, sfItem.dataset.sfItem);
      }
      return;
    }
    const sfCopy = event.target.closest('[data-sf-copy]');
    if (sfCopy) {
      const viewer = sfCopy.closest('[data-skill-files]');
      if (!viewer) return;
      const name = viewer.dataset.skillFiles;
      const files = skillFileCache.get(name);
      if (sfCopy.dataset.sfCopy === 'all') {
        if (files) {
          const list = [...files.values()].filter(f => !f.binary);
          const bundle = list.map(f => `===== ${f.path} =====\n\n${f.text}`).join('\n\n');
          copyText(bundle, sfCopy, `Copied ${list.length} files`);
        } else {
          pendingCopyAll.set(name, sfCopy);
          flashButton(sfCopy, 'Loading…');
          loadFiles(viewer.closest('[data-page]'));
        }
      } else {
        const active = files && files.get(viewer.dataset.activeFile);
        const codeEl = viewer.querySelector('[data-sf-code]');
        const text = active ? active.text : (codeEl ? codeEl.textContent : '');
        copyText(text, sfCopy, 'Copied');
      }
      return;
    }
    const sfExpand = event.target.closest('[data-sf-expand]');
    if (sfExpand) {
      const viewer = sfExpand.closest('[data-skill-files]');
      if (viewer) {
        const expanded = viewer.classList.toggle('skill-files--expanded');
        sfExpand.setAttribute('aria-pressed', String(expanded));
        sfExpand.textContent = expanded ? 'Scroll box' : 'Full height';
      }
      return;
    }
    const copy = event.target.closest('[data-copy]');
    if (copy) {
      const done = state => { copy.dataset.copyState = state; setTimeout(() => { delete copy.dataset.copyState; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(copy.dataset.copy).then(() => done('copied'), () => done('selected'));
      else done('selected');
    }
  });

  // The hover card. A model setting gets a full card built from its data; other rows get their one-line note.
  // Everything is inserted as text, never as markup.
  const tip = document.getElementById('site-tip');
  const node = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  function modelCard(data) {
    const card = node('div', 'tip-card');
    card.style.setProperty('--tc', data.colour);
    const head = node('div', 'tip-card__head');
    head.append(node('i', `tip-card__mark${data.square ? ' tip-card__mark--square' : data.diamond ? ' tip-card__mark--diamond' : ''}`), node('b', 'tip-card__name', data.name), node('span', 'tip-card__effort', data.effort), node('span', 'tip-card__lab', data.top ? `${data.lab} · top setting` : data.lab));
    // The value leads: the score with the skill, then how far it moved and from where.
    const hero = node('div', 'tip-card__hero');
    const clear = data.verdict === 'helps' || data.verdict === 'hurts';
    const delta = node('b', `tip-card__delta${clear ? '' : ' tip-card__delta--unclear'}`, data.change);
    if (data.margin) delta.append(node('small', '', ` ${data.margin}`));
    const side = node('div');
    side.append(delta, node('span', 'tip-card__from', `from ${data.without.toFixed(1)} without it`));
    hero.append(node('strong', 'tip-card__score', data.with.toFixed(1)), side);
    // The same hollow-to-filled mark as a table row, on the same 0 to 100 scale.
    const track = node('div', 'tip-card__track');
    const range = node('i', 'tip-card__range');
    range.style.left = `${Math.min(data.with, data.without)}%`;
    range.style.width = `${Math.abs(data.with - data.without)}%`;
    const base = node('i', 'tip-card__dot tip-card__dot--base');
    base.style.left = `${data.without}%`;
    const skill = node('i', `tip-card__dot tip-card__dot--skill${data.square ? ' tip-card__dot--square' : data.diamond ? ' tip-card__dot--diamond' : ''}`);
    skill.style.left = `${data.with}%`;
    track.append(range, base, skill);
    const stats = node('dl', 'tip-card__stats');
    const rows = [...data.stats, ['Cases', String(data.cases), clear ? '' : 'the change does not clear zero']];
    for (const [label, value, note] of rows) {
      const row = node('div', 'tip-card__stat');
      row.append(node('dt', '', label), node('dd', '', value));
      if (note) row.append(node('small', '', note));
      stats.append(row);
    }
    card.append(head, node('div', 'tip-card__label', 'Score with the skill'), hero, track, stats);
    return card;
  }

  function ovSegCard(data) {
    if (data.kind === 'missing') {
      const card = node('div', 'ov-tip ov-tip--missing');
      const head = node('div', 'ov-tip__head');
      head.append(node('b', 'ov-tip__cap', data.arm === 'base' ? 'Baseline unmeasured bound' : 'Unmeasured coverage bound'), node('span', 'ov-tip__wt', `${data.missingWeight.toFixed(1)}% missing`));
      const mod = node('div', 'ov-tip__model');
      mod.append(node('b', '', data.model), node('span', '', data.sub), node('span', 'ov-tip__rank', `${data.knownWeight.toFixed(1)}% known`));
      const hero = node('div', 'ov-tip__hero');
      const side = node('div');
      side.append(node('b', 'ov-tip__delta', `Rating ${data.ratingMin}–${data.ratingMax}`), node('span', 'ov-tip__sub', 'Exact [0%, 100%] missing-weight enclosure'));
      hero.append(node('strong', 'ov-tip__big', `${data.shareMin.toFixed(1)}–${data.shareMax.toFixed(1)}`), side);
      const list = node('p', 'ov-tip__list');
      const items = [...(data.missing || []), ...(data.partialCases || [])];
      list.append(node('strong', '', 'Missing / incomplete: '), document.createTextNode(items.join(', ') || 'none'));
      card.append(head, mod, hero, list);
      return card;
    }
    const card = node('div', 'ov-tip');
    card.style.setProperty('--seg', data.segColour);
    const head = node('div', 'ov-tip__head');
    const sw = node('i', 'ov-tip__swatch');
    sw.style.setProperty('--seg', data.segColour);
    head.append(sw, node('b', 'ov-tip__cap', data.cap), node('span', 'ov-tip__wt', `${data.weight.toFixed(1)}% wt`), node('span', 'ov-tip__sig', data.signal));
    const mod = node('div', 'ov-tip__model');
    mod.append(node('b', '', data.model), node('span', '', data.sub));
    if (data.capRank) mod.append(node('span', 'ov-tip__rank', data.capRank));
    const hero = node('div', 'ov-tip__hero');
    const mainShare = data.withShare != null ? data.withShare : 0;
    const baseShare = data.baseShare != null ? data.baseShare : 0;
    const diff = mainShare - baseShare;
    const side = node('div');
    const signStr = `${diff >= 0 ? '+' : '−'}${Math.abs(diff).toFixed(1)} pts`;
    side.append(
      node('b', 'ov-tip__delta', `${signStr} vs baseline`),
      node('span', 'ov-tip__sub', `base ${baseShare.toFixed(1)}% · bar ${data.withWidth.toFixed(1)} / ${data.weight.toFixed(1)} pts`),
    );
    hero.append(node('strong', 'ov-tip__big', `${mainShare.toFixed(1)}%`), side);
    const bars = node('div', 'ov-tip__bars');
    const tW = node('div', 'ov-tip__track ov-tip__track--with');
    const fW = node('span', 'ov-tip__fill');
    fW.style.width = `${Math.max(0, Math.min(100, mainShare))}%`;
    tW.append(fW);
    const tB = node('div', 'ov-tip__track ov-tip__track--base');
    const fB = node('span', 'ov-tip__fill ov-tip__fill--base');
    fB.style.width = `${Math.max(0, Math.min(100, baseShare))}%`;
    tB.append(fB);
    bars.append(tW, tB);
    card.append(head, mod, hero, bars);
    if (data.skills && data.skills.length) {
      const hasCraft = data.skills.some(s => s.craftW != null);
      const hasPicks = data.skills.some(s => s.picks != null);
      const hasCost = data.skills.some(s => s.cost != null);
      const tbl = node('table', 'ov-tip__skills');
      const thead = node('thead');
      const hr = node('tr');
      const scoreHead = data.skills.every(s => s.kind === 'looks')
        ? 'Visual'
        : data.skills.every(s => s.kind === 'h2h+rated') ? 'Rating' : 'Checklist';
      hr.append(node('th', '', 'Skill'), node('th', '', scoreHead));
      if (hasCraft) hr.append(node('th', '', 'Craft'));
      if (hasPicks) hr.append(node('th', '', 'Picks'));
      if (hasCost) hr.append(node('th', '', 'Cost'));
      thead.append(hr);
      const tbody = node('tbody');
      for (const s of data.skills) {
        const tr = node('tr');
        const tdName = node('td', '', '');
        if (data.hasTiers && s.tierMult) {
          tdName.append(node('span', `ov-tier-tag ov-tier-tag--${s.tier || 'mid'}`, `${s.tierMult}×`), document.createTextNode(` ${s.name}`));
        } else {
          tdName.textContent = s.name;
        }
        tr.append(tdName);
        if (!s.present) {
          const tdMiss = node('td', 'ov-tip__craft', `— (${s.cases})`);
          tdMiss.colSpan = 1 + (hasCraft ? 1 : 0) + (hasPicks ? 1 : 0) + (hasCost ? 1 : 0);
          tr.append(tdMiss);
        } else {
          const tdRaw = node('td', s.rawW >= 99.95 ? 'ov-tip__perf' : '', `${s.rawWo.toFixed(0)}→${s.rawW.toFixed(1)}${s.complete ? '' : '*'}`);
          tr.append(tdRaw);
          if (hasCraft) {
            const lowCraft = s.craftW != null && s.rawW >= 90 && s.craftW < 78;
            tr.append(node('td', lowCraft ? 'ov-tip__craft--low' : 'ov-tip__craft', s.craftW != null ? `c${s.craftW}` : '—'));
          }
          if (hasPicks) tr.append(node('td', 'ov-tip__craft', s.picks || '—'));
          if (hasCost) tr.append(node('td', 'ov-tip__craft', s.cost || '—'));
        }
        tbody.append(tr);
      }
      tbl.append(thead, tbody);
      card.append(tbl);
    }
    if (data.judgeNote) card.append(node('p', 'ov-tip__note', data.judgeNote));
    return card;
  }

  let shown = null;
  let activeBoard = null;
  let activeMatrix = null;
  // Hovering a chart point fades the other models, so its own line and points stand out.
  function emphasise(target) {
    for (const element of document.querySelectorAll('.time-chart .is-dim')) element.classList.remove('is-dim');
    const chart = target && target.closest('.time-chart');
    if (!chart || !target.dataset.family) return;
    for (const element of chart.querySelectorAll('[data-family]')) element.classList.toggle('is-dim', element.dataset.family !== target.dataset.family);
  }
  function clearMatrixCrosshair() {
    if (!activeMatrix) return;
    for (const el of activeMatrix.querySelectorAll('.is-col-hover')) el.classList.remove('is-col-hover');
    activeMatrix = null;
  }
  function place(target, event) {
    const size = tip.getBoundingClientRect();
    const mark = target.querySelector('.tc-mark');
    let left;
    let top;
    if (mark) {
      // A chart point: the card sits beside the dot and its label, and stays put while the pointer moves over it.
      const box = mark.getBoundingClientRect();
      const label = target.dataset.model ? [...target.closest('svg').querySelectorAll('.tc-label')].find(element => element.dataset.model === target.dataset.model) : null;
      const text = label ? label.getBoundingClientRect() : box;
      left = Math.max(box.right, text.right) + 12;
      if (left + size.width > innerWidth - 8) left = Math.min(box.left, text.left) - 12 - size.width;
      top = box.top + box.height / 2 - size.height / 2;
    } else if (target.dataset.ovSegCard) {
      // Anchor neatly below or above the hovered bar segment so the bar stays completely unobstructed
      const box = target.getBoundingClientRect();
      const anchorX = event ? event.clientX : (box.left + box.width / 2);
      left = anchorX - size.width / 2;
      if (left + size.width > innerWidth - 10) left = innerWidth - 10 - size.width;
      top = box.bottom + 12;
      if (top + size.height > innerHeight - 10) top = box.top - 12 - size.height;
    } else if (event) {
      left = event.clientX + 16;
      if (left + size.width > innerWidth - 8) left = event.clientX - 16 - size.width;
      top = event.clientY + 18;
      if (top + size.height > innerHeight - 8) top = event.clientY - 14 - size.height;
    } else {
      const box = target.getBoundingClientRect();
      left = box.left;
      if (left + size.width > innerWidth - 8) left = innerWidth - 8 - size.width;
      top = box.bottom + 8;
      if (top + size.height > innerHeight - 8) top = box.top - 8 - size.height;
    }
    tip.style.left = `${Math.max(8, left)}px`;
    tip.style.top = `${Math.max(8, Math.min(top, innerHeight - size.height - 8))}px`;
  }
  function show(target, event) {
    if (shown !== target) {
      if (shown) shown.removeAttribute('aria-describedby');
      shown = target;
      tip.replaceChildren();
      if (target.dataset.ovSegCard) {
        tip.className = '';
        tip.append(ovSegCard(JSON.parse(target.dataset.ovSegCard)));
      } else if (target.dataset.card) {
        tip.className = '';
        tip.append(modelCard(JSON.parse(target.dataset.card)));
      } else {
        tip.className = 'is-note';
        tip.textContent = target.dataset.tip;
      }
      tip.style.display = 'block';
      target.setAttribute('aria-describedby', 'site-tip');
      emphasise(target);
    }
    place(target, event);
  }
  function hide() {
    if (activeBoard) { syncBoardSpotlight(activeBoard, null, null); activeBoard = null; }
    clearMatrixCrosshair();
    if (!shown) return;
    shown.removeAttribute('aria-describedby');
    shown = null;
    tip.style.display = 'none';
    emphasise(null);
  }
  let lastMouseX = -1;
  let lastMouseY = -1;
  document.addEventListener('mousemove', event => {
    const pointerMoved = event.clientX !== lastMouseX || event.clientY !== lastMouseY;
    lastMouseX = event.clientX;
    lastMouseY = event.clientY;
    const seg = event.target.closest('[data-ov-cap-seg]');
    const pill = !seg && event.target.closest('[data-ov-cap-pill]');
    const board = (seg || pill) ? (seg || pill).closest('[data-ov-board]') : null;
    if (activeBoard && activeBoard !== board) syncBoardSpotlight(activeBoard, null, null);
    if (board) {
      activeBoard = board;
      syncBoardSpotlight(board, seg ? seg.dataset.ovCapSeg : pill.dataset.ovCapPill, seg || null);
    } else if (activeBoard) {
      syncBoardSpotlight(activeBoard, null, null);
      activeBoard = null;
    }
    const colCell = event.target.closest('.ov-matrix [data-ov-col]');
    if (colCell) {
      const tbl = colCell.closest('.ov-matrix');
      const idx = colCell.dataset.ovCol;
      if (activeMatrix && activeMatrix !== tbl) clearMatrixCrosshair();
      activeMatrix = tbl;
      for (const el of tbl.querySelectorAll('[data-ov-col]')) el.classList.toggle('is-col-hover', el.dataset.ovCol === idx);
    } else if (activeMatrix) {
      clearMatrixCrosshair();
    }
    const target = event.target.closest('[data-ov-seg-card], [data-card], [data-tip]');
    if (target) show(target, event);
    else if (shown && (pointerMoved || shown !== document.activeElement)) {
      shown.removeAttribute('aria-describedby');
      shown = null;
      tip.style.display = 'none';
      emphasise(null);
    }
  });
  document.addEventListener('mouseleave', hide);
  // The same card/tooltip on keyboard focus as on hover.
  document.addEventListener('focusin', event => {
    const pill = event.target.closest('[data-ov-cap-pill]');
    if (pill) {
      const board = pill.closest('[data-ov-board]');
      if (board) { activeBoard = board; syncBoardSpotlight(board, pill.dataset.ovCapPill, null); }
      return;
    }
    const target = event.target.closest('.tc-point, .ov-matrix__link[data-tip], [data-ov-seg-card]');
    if (target) show(target, null);
  });
  document.addEventListener('focusout', hide);
  addEventListener('scroll', () => {
    if (shown && shown === document.activeElement) {
      const box = shown.getBoundingClientRect();
      if (box.bottom > 0 && box.top < innerHeight) { place(shown, null); return; }
    }
    hide();
  }, { passive: true });
  addEventListener('scroll', spySoon, { passive: true });
  addEventListener('resize', spySoon);
  // Opening or closing a section moves everything under it.
  document.addEventListener('toggle', event => { if (event.target.matches && event.target.matches('[data-fold]')) spySoon(); }, true);
  // With a screen's button or overview tab in focus, arrow keys step cleanly.
  if (ovCapSelect) {
    ovCapSelect.addEventListener('change', () => updateOverviewHash(ovCapSelect.value, ovState.tab));
  }
  document.addEventListener('input', event => {
    const filterInput = event.target.closest && event.target.closest('[data-sf-filter]');
    if (!filterInput) return;
    const viewer = filterInput.closest('[data-skill-files]');
    if (!viewer) return;
    const needle = filterInput.value.trim().toLowerCase();
    let visible = 0;
    for (const group of viewer.querySelectorAll('[data-sf-group]')) {
      let groupVisible = 0;
      for (const item of group.querySelectorAll('[data-sf-item]')) {
        const match = !needle || item.dataset.sfItem.toLowerCase().includes(needle);
        item.parentElement.hidden = !match;
        if (match) { groupVisible += 1; visible += 1; }
      }
      group.hidden = groupVisible === 0;
    }
    const empty = viewer.querySelector('[data-sf-empty]');
    if (empty) empty.hidden = visible > 0;
  });
  document.addEventListener('keydown', event => {
    const sfItem = event.target.closest && event.target.closest('[data-sf-item]');
    if (sfItem && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      const viewer = sfItem.closest('[data-skill-files]');
      const visibleItems = viewer ? [...viewer.querySelectorAll('[data-sf-item]')].filter(el => !el.parentElement.hidden) : [];
      const index = visibleItems.indexOf(sfItem);
      if (index !== -1 && visibleItems.length > 1) {
        event.preventDefault();
        const next = visibleItems[(index + (event.key === 'ArrowDown' ? 1 : visibleItems.length - 1)) % visibleItems.length];
        next.focus();
        renderSkillFile(viewer, next.dataset.sfItem);
      }
      return;
    }
    const ovTab = event.target.closest && event.target.closest('[data-ov-tab]');
    if (ovTab && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      const next = ovTabs[(ovTabs.indexOf(ovTab) + (event.key === 'ArrowRight' ? 1 : ovTabs.length - 1)) % ovTabs.length];
      event.preventDefault();
      next.focus();
      updateOverviewHash(ovState.scope, next.dataset.ovTab);
      return;
    }
    const button = event.target.closest && event.target.closest('[data-shot-set]');
    if (!button || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return;
    const buttons = [...button.parentElement.querySelectorAll('[data-shot-set]')];
    const next = buttons[(buttons.indexOf(button) + (event.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length];
    event.preventDefault();
    next.focus();
    showShot(next.closest('[data-shots]'), next.dataset.shotSet);
  });

  let saved = 'table';
  try { if (localStorage.getItem('gc-skills-view') === 'chart') saved = 'chart'; } catch { /* storage unavailable */ }
  setView(saved);
  addEventListener('hashchange', route);
  route();
})();

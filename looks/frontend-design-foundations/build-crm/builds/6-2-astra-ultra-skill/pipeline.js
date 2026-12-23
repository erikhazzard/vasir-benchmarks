(() => {
  'use strict';

  let view = 'board';
  let ownerFilter = '';
  let draggedDealId = null;
  const stageIcons = { lead: 'circle-dashed', qualified: 'circle-dot', proposal: 'send', won: 'trophy' };

  function dealOwner(deal) {
    const owner = CRM.owners.find(person => person.id === deal.owner || person.name === deal.owner);
    return owner || { id: deal.owner || '', name: deal.owner || 'Unassigned' };
  }

  function total(deals) {
    return deals.reduce((sum, deal) => sum + (Number(deal.value) || 0), 0);
  }

  function summary(deals) {
    const open = deals.filter(deal => deal.stage !== 'won');
    const won = deals.filter(deal => deal.stage === 'won');
    const metrics = [
      ['Open pipeline value', CRM.money(total(open))],
      ['Active deals', open.length],
      ['Won value', CRM.money(total(won))]
    ];
    return `<section class="pipeline-summary" aria-label="Pipeline overview">
      <div class="pipeline-summary__art" aria-hidden="true"></div>
      <dl class="pipeline-summary__metrics">
        ${metrics.map(([label, value]) => `<div class="pipeline-summary__metric">
          <dt class="pipeline-summary__label">${label}</dt><dd class="pipeline-summary__value">${value}</dd>
        </div>`).join('')}
      </dl>
    </section>`;
  }

  function toolbar(count) {
    const { esc, icon } = CRM;
    const filterOwner = CRM.owners.find(owner => owner.id === ownerFilter);
    const filterText = filterOwner ? filterOwner.name.split(' ')[0] + '’s deals' : 'All deals';
    const views = [['board', 'Board', 'columns-3'], ['list', 'List', 'list']];
    const options = [{ id: '', name: 'Everyone' }, ...CRM.owners];
    return `<div class="pipeline-toolbar">
      <div class="pipeline-toolbar__heading"><h2 class="pipeline-toolbar__title">${esc(filterText)}</h2><span class="pipeline-toolbar__count">${count}</span></div>
      <div class="pipeline-toolbar__controls">
        <div class="pipeline-views" role="group" aria-label="Pipeline view">
          ${views.map(([id, label, glyph]) => `<button type="button" class="pipeline-views__button${view === id ? ' is-current' : ''}" aria-pressed="${view === id}" data-pipeline-view="${id}">${icon(glyph, 15)}${label}</button>`).join('')}
        </div>
        <details class="pipeline-filter">
          <summary class="pipeline-filter__button${ownerFilter ? ' is-filtered' : ''}">${icon('sliders-horizontal', 15)}Filter${ownerFilter ? '<span class="pipeline-filter__indicator">1</span>' : ''}</summary>
          <fieldset class="pipeline-filter__panel">
            <legend class="pipeline-filter__legend">Deal owner</legend>
            ${options.map(owner => `<label class="pipeline-filter__choice"><input class="pipeline-filter__radio" type="radio" name="pipeline-owner" value="${esc(owner.id)}"${owner.id === ownerFilter ? ' checked' : ''}>${esc(owner.name)}</label>`).join('')}
          </fieldset>
        </details>
      </div>
    </div>`;
  }

  function dealCard(deal) {
    const { esc, avatar, companyMark, money, icon, shortDate } = CRM;
    const owner = dealOwner(deal).name;
    const close = deal.closeDate ? 'closes ' + shortDate(deal.closeDate) : 'no close date';
    return `<button type="button" class="deal-card" draggable="true" data-deal-id="${esc(deal.id)}" aria-label="Open ${esc(deal.title)} for ${esc(deal.company)}, ${money(deal.value)}, owned by ${esc(owner)}, ${close}">
      <span class="deal-card__company">${companyMark(deal.company, 25)}<span class="deal-card__company-name">${esc(deal.company)}</span></span>
      <span class="deal-card__title">${esc(deal.title)}</span>
      <span class="deal-card__value">${money(deal.value)}</span>
      <span class="deal-card__footer">
        <span class="deal-card__owner" title="${esc(owner)}">${avatar(owner, 24)}<span class="deal-card__owner-name">${esc(owner.split(' ')[0])}</span></span>
        <span class="deal-card__date" title="Close date">${icon('calendar-days', 13)}${deal.closeDate ? shortDate(deal.closeDate) : 'No date'}</span>
      </span>
    </button>`;
  }

  function stageMark(stage) {
    return `<span class="pipeline-stage__mark pipeline-stage__mark--${CRM.esc(stage.id)}">${CRM.icon(stageIcons[stage.id] || 'circle-dot', 15)}</span>`;
  }

  function board(deals) {
    const { esc, money, icon } = CRM;
    return `<div class="pipeline-board" aria-label="Deals by stage">${CRM.stages.map(stage => {
      const items = deals.filter(deal => deal.stage === stage.id);
      return `<section class="pipeline-stage" data-drop-stage="${esc(stage.id)}" aria-labelledby="stage-${esc(stage.id)}">
        <header class="pipeline-stage__header">
          <div class="pipeline-stage__heading">${stageMark(stage)}<h3 class="pipeline-stage__title" id="stage-${esc(stage.id)}">${esc(stage.name)}</h3><span class="pipeline-stage__count">${items.length}</span></div>
          <p class="pipeline-stage__subtotal">${money(total(items))}</p>
        </header>
        <div class="pipeline-stage__cards">${items.map(dealCard).join('') || '<p class="pipeline-stage__empty">No deals in this stage</p>'}</div>
        <button type="button" class="pipeline-stage__add" data-new-stage="${esc(stage.id)}" aria-label="Add deal to ${esc(stage.name)}">${icon('plus', 14)}Add deal</button>
      </section>`;
    }).join('')}</div>`;
  }

  function list(deals) {
    const { esc, money, shortDate, avatar, companyMark } = CRM;
    if (!deals.length) return '<div class="ui-empty">No deals match this view.</div>';
    return `<div class="pipeline-list"><table class="pipeline-list__table" aria-label="All deals">
      <thead><tr>${['Deal', 'Stage', 'Value', 'Owner', 'Close date'].map(label => `<th scope="col" class="pipeline-list__head">${label}</th>`).join('')}</tr></thead>
      <tbody>${deals.map(deal => {
        const owner = dealOwner(deal).name;
        const stage = CRM.stages.find(stage => stage.id === deal.stage);
        return `<tr class="pipeline-list__row">
          <td class="pipeline-list__cell"><button type="button" class="pipeline-list__deal" data-deal-id="${esc(deal.id)}">${companyMark(deal.company, 30)}<span class="pipeline-list__identity"><strong class="pipeline-list__name">${esc(deal.title)}</strong><span class="pipeline-list__company">${esc(deal.company)}</span></span></button></td>
          <td class="pipeline-list__cell"><span class="pipeline-list__stage">${stage ? stageMark(stage) + esc(stage.name) : 'Unassigned'}</span></td>
          <td class="pipeline-list__cell pipeline-list__cell--amount">${money(deal.value)}</td>
          <td class="pipeline-list__cell"><span class="pipeline-list__owner">${avatar(owner, 24)}${esc(owner)}</span></td>
          <td class="pipeline-list__cell">${deal.closeDate ? shortDate(deal.closeDate) : 'No date'}</td>
        </tr>`;
      }).join('')}</tbody></table></div>`;
  }

  function render() {
    const page = document.getElementById('page');
    const deals = CRM.state.deals;
    const filtered = ownerFilter ? deals.filter(deal => dealOwner(deal).id === ownerFilter) : deals;
    page.innerHTML = `<div class="deals-pipeline">
      <div class="page-heading"><h1 class="page-heading__title">Deals pipeline</h1>
        <button type="button" class="ui-button ui-button--primary" data-new-stage="lead">${CRM.icon('plus', 17)}Add deal</button></div>
      ${summary(deals)}
      ${toolbar(filtered.length)}
      ${view === 'list' ? list(filtered) : board(filtered)}
    </div>`;

    const root = page.querySelector('.deals-pipeline');
    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.dealId) openDeal(button.dataset.dealId);
      if (button.hasAttribute('data-new-stage')) newDeal(button.dataset.newStage);
      if (button.dataset.pipelineView && view !== button.dataset.pipelineView) {
        view = button.dataset.pipelineView;
        render();
        page.querySelector(`[data-pipeline-view="${view}"]`).focus({ preventScroll: true });
      }
    });

    const filter = root.querySelector('.pipeline-filter');
    filter.addEventListener('change', event => {
      if (event.target.name !== 'pipeline-owner') return;
      ownerFilter = event.target.value;
      render();
      page.querySelector('.pipeline-filter__button').focus({ preventScroll: true });
    });
    filter.addEventListener('keydown', event => {
      if (event.key === 'Escape' && filter.open) {
        filter.open = false;
        filter.querySelector('summary').focus();
      }
    });
    filter.addEventListener('focusout', event => {
      if (!filter.contains(event.relatedTarget)) filter.open = false;
    });

    const columns = root.querySelector('.pipeline-board');
    if (columns) bindDrag(columns);
  }

  document.addEventListener('pointerdown', event => {
    const filter = document.querySelector('.pipeline-filter[open]');
    if (filter && !filter.contains(event.target)) filter.open = false;
  });

  function bindDrag(columns) {
    function clearDragState() {
      draggedDealId = null;
      columns.querySelectorAll('.is-dragging, .is-drop-target').forEach(item => item.classList.remove('is-dragging', 'is-drop-target'));
    }
    columns.addEventListener('dragstart', event => {
      const card = event.target.closest('.deal-card');
      if (!card || !event.dataTransfer) return;
      draggedDealId = card.dataset.dealId;
      event.dataTransfer.setData('text/plain', draggedDealId);
      event.dataTransfer.effectAllowed = 'move';
      card.classList.add('is-dragging');
    });
    columns.addEventListener('dragend', clearDragState);
    columns.addEventListener('dragover', event => {
      const column = event.target.closest('[data-drop-stage]');
      if (!column || !draggedDealId) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      if (column.classList.contains('is-drop-target')) return;
      columns.querySelector('.is-drop-target')?.classList.remove('is-drop-target');
      column.classList.add('is-drop-target');
    });
    columns.addEventListener('dragleave', event => {
      if (!columns.contains(event.relatedTarget)) columns.querySelector('.is-drop-target')?.classList.remove('is-drop-target');
    });
    columns.addEventListener('drop', event => {
      const column = event.target.closest('[data-drop-stage]');
      const deal = CRM.state.deals.find(item => item.id === draggedDealId);
      clearDragState();
      if (!column || !deal) return;
      event.preventDefault();
      const stage = CRM.stages.find(stage => stage.id === column.dataset.dropStage);
      if (!stage || stage.id === deal.stage) return;
      deal.stage = stage.id;
      CRM.save();
      render();
      CRM.toast(`Moved to ${stage.name}`);
    });
  }

  function options(items, selected) {
    return items.map(item => `<option value="${CRM.esc(item.id)}"${item.id === selected ? ' selected' : ''}>${CRM.esc(item.name)}</option>`).join('');
  }

  function editDeal(deal, isNew) {
    const { esc, modal, owners, stages } = CRM;
    const contacts = [...CRM.state.contacts].sort((a, b) => a.name.localeCompare(b.name));
    const linkedContact = !isNew && contacts.find(contact => contact.id === deal.contactId);
    const form = `<form class="deal-form">
      <div class="deal-form__fields">
        <label class="ui-field">Deal name<input class="ui-input" name="title" required maxlength="140" placeholder="e.g. Annual partnership" value="${esc(deal.title)}" autofocus></label>
        <label class="ui-field">Company<input class="ui-input" name="company" required maxlength="140" placeholder="Company name" value="${esc(deal.company)}"></label>
        <div class="deal-form__pair">
          <label class="ui-field">Value (USD)<input class="ui-input" type="number" min="0" step="0.01" name="value" placeholder="0" value="${esc(String(deal.value))}" required></label>
          <label class="ui-field">Close date<input class="ui-input" type="date" name="closeDate" value="${esc(deal.closeDate)}"></label>
        </div>
        <div class="deal-form__pair">
          <label class="ui-field">Stage<select class="ui-select" name="stage">${options(stages, deal.stage)}</select></label>
          <label class="ui-field">Owner<select class="ui-select" name="owner">${options(owners, dealOwner(deal).id)}</select></label>
        </div>
        <div class="ui-field">
          <div class="deal-form__contact-heading"><label for="deal-contact">Linked contact</label>
            ${linkedContact ? `<a class="deal-form__profile-link" href="#contact/${encodeURIComponent(linkedContact.id)}" aria-label="View ${esc(linkedContact.name)}’s profile">View profile ${CRM.icon('arrow-up-right', 13)}</a>` : ''}</div>
          <select class="ui-select" id="deal-contact" name="contactId"><option value="">No linked contact</option>${options(contacts, deal.contactId)}</select>
        </div>
      </div>
      <div class="deal-form__actions">
        <button class="ui-button" type="button" data-close-deal>Cancel</button>
        <button class="ui-button ui-button--primary" type="submit">${isNew ? 'Add deal' : 'Save changes'}</button>
      </div>
    </form>`;
    modal(isNew ? 'Add deal' : 'Edit deal', form, dialog => {
      const form = dialog.querySelector('.deal-form');
      const fields = form.elements;
      const profileLink = form.querySelector('.deal-form__profile-link');
      if (profileLink) {
        profileLink.addEventListener('click', () => CRM.closeModal());
        const hideProfileLink = () => { profileLink.hidden = true; };
        form.addEventListener('input', hideProfileLink, { once: true });
        form.addEventListener('change', hideProfileLink, { once: true });
      }
      form.querySelector('[data-close-deal]').addEventListener('click', () => CRM.closeModal());
      fields.contactId.addEventListener('change', () => {
        const contact = contacts.find(contact => contact.id === fields.contactId.value);
        if (!fields.company.value.trim() && contact) fields.company.value = contact.company || '';
      });
      for (const input of [fields.title, fields.company]) {
        input.addEventListener('input', () => input.setCustomValidity(''));
      }
      form.addEventListener('submit', event => {
        event.preventDefault();
        for (const [input, message] of [[fields.title, 'Enter a deal name.'], [fields.company, 'Enter a company name.']]) {
          input.setCustomValidity(input.value.trim() ? '' : message);
        }
        if (!form.reportValidity()) return;
        Object.assign(deal, {
          title: fields.title.value.trim(), company: fields.company.value.trim(),
          value: fields.value.valueAsNumber, closeDate: fields.closeDate.value,
          owner: fields.owner.value, stage: fields.stage.value, contactId: fields.contactId.value
        });
        if (isNew) CRM.state.deals.push(deal);
        CRM.save();
        CRM.closeModal();
        CRM.render();
        const links = document.querySelectorAll('[data-deal-id], [data-deal]');
        const target = [...links].find(link => (link.dataset.dealId || link.dataset.deal) === deal.id) || document.getElementById('page');
        target?.focus({ preventScroll: true });
        CRM.toast(isNew ? 'Deal added' : 'Deal updated');
      });
    });
  }

  function newDeal(stage = 'lead', contactId = '') {
    const contact = CRM.state.contacts.find(person => person.id === contactId);
    editDeal({
      id: CRM.uid(), title: '', company: contact?.company || '', contactId: contact?.id || '',
      value: '', closeDate: '', owner: contact?.owner || ownerFilter || CRM.owners[0]?.id || '',
      stage: CRM.stages.some(item => item.id === stage) ? stage : 'lead'
    }, true);
  }

  function openDeal(id) {
    const deal = CRM.state.deals.find(deal => deal.id === id);
    if (deal) editDeal(deal, false);
  }

  window.Pipeline = { render, newDeal, openDeal };
})();

(() => {
  'use strict';

  const crm = () => window.CRM;
  const esc = value => crm().esc(String(value ?? ''));
  const lookup = (records, id) => records.find(record => String(record.id) === String(id));

  function inputField(label, name, value, options = {}) {
    const { type = 'text', required = false, wide = false, autofocus = false, placeholder = '', attributes = '' } = options;
    return `<label class="form-field${wide ? ' span-2' : ''}">
      <span>${esc(label)}${required ? ' <span aria-hidden="true">*</span>' : ''}</span>
      <input name="${esc(name)}" type="${esc(type)}" value="${esc(value)}" placeholder="${esc(placeholder)}"
        ${required ? 'required' : ''} ${autofocus ? 'autofocus' : ''} ${attributes}>
    </label>`;
  }

  function selectField(label, name, items, selected, wide = false) {
    const options = items.map(item => {
      const [value, text] = Array.isArray(item) ? item : [item, item];
      return `<option value="${esc(value)}" ${String(selected) === String(value) ? 'selected' : ''}>${esc(text)}</option>`;
    }).join('');
    return `<label class="form-field${wide ? ' span-2' : ''}">
      <span>${esc(label)}</span>
      <select name="${esc(name)}" required>${options}</select>
    </label>`;
  }

  function showForm(title, fields, buttonLabel) {
    crm().showDialog(title, `<form class="record-form">
      <div class="form-grid">${fields.join('')}</div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
        <button type="submit" class="btn btn-primary">${esc(buttonLabel)}</button>
      </div>
    </form>`);
    const form = document.querySelector('#modal .record-form');
    // Clearing a custom message on input lets the browser revalidate the corrected field.
    form.addEventListener('input', event => event.target.setCustomValidity?.(''));
    form.addEventListener('change', event => event.target.setCustomValidity?.(''));
    return form;
  }

  function readForm(form) {
    const values = Object.fromEntries(new FormData(form));
    for (const name of Object.keys(values)) {
      values[name] = values[name].trim();
      const field = form.elements.namedItem(name);
      if (field.required && !values[name]) field.setCustomValidity('Please complete this field.');
    }
    return form.reportValidity() ? values : null;
  }

  function localDate() {
    const date = new Date();
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }

  function afterSave(message, route) {
    const app = crm();
    app.save();
    app.closeDialog();
    app.render();
    if (route) app.go(route);
    app.notify(message);
  }

  window.openContactForm = function openContactForm(id) {
    const app = crm();
    const existing = lookup(app.contacts, id);
    if (id != null && !existing) return app.notify('Contact could not be found.');
    const person = existing || { status: app.statuses[0], owner: 'Jamie Ellis' };
    const fields = [
      inputField('Full name', 'name', person.name, { required: true, autofocus: true, placeholder: 'First and last name', attributes: 'autocomplete="name"' }),
      inputField('Email', 'email', person.email, { type: 'email', placeholder: 'name@company.com', attributes: 'autocomplete="email"' }),
      inputField('Company', 'company', person.company, { placeholder: 'Company name', attributes: 'autocomplete="organization"' }),
      inputField('Job title', 'role', person.role, { placeholder: 'Job title', attributes: 'autocomplete="organization-title"' }),
      inputField('Phone', 'phone', person.phone, { type: 'tel', placeholder: 'Phone number', attributes: 'autocomplete="tel"' }),
      inputField('Location', 'location', person.location, { placeholder: 'City, region' }),
      selectField('Status', 'status', app.statuses, person.status),
      selectField('Owner', 'owner', app.team, person.owner)
    ];
    const form = showForm(existing ? 'Edit contact' : 'Add contact', fields, existing ? 'Save changes' : 'Add contact');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = readForm(form);
      if (!values) return;
      const contact = existing || {
        id: app.uid(), avatar: null, starred: false, added: localDate(), lastContact: '', notes: []
      };
      Object.assign(contact, values);
      if (!existing) app.contacts.unshift(contact);
      afterSave(existing ? 'Contact updated' : 'Contact added', existing ? '' : 'contact/' + encodeURIComponent(contact.id));
    });
  };

  window.openDealForm = function openDealForm(id, stage, contactId) {
    const app = crm();
    const existing = lookup(app.deals, id);
    if (id != null && !existing) return app.notify('Deal could not be found.');
    const linked = lookup(app.contacts, existing?.contactId ?? contactId);
    const deal = existing || {
      contactId: linked?.id ?? '', stage: app.stages.includes(stage) ? stage : app.stages[0],
      owner: linked?.owner || 'Jamie Ellis'
    };
    const choices = [...app.contacts].sort((a, b) => a.name.localeCompare(b.name))
      .map(person => [person.id, person.name + (person.company ? ' · ' + person.company : '')]);
    choices.unshift(['', 'Select a contact']);
    const fields = [
      inputField('Deal name', 'title', deal.title, { required: true, wide: true, autofocus: true, placeholder: 'Deal name' }),
      selectField('Contact', 'contactId', choices, deal.contactId, true),
      inputField('Deal value (USD)', 'value', deal.value, { required: true, type: 'number', placeholder: '0.00', attributes: 'min="0" step="0.01" inputmode="decimal"' }),
      inputField('Close date', 'closeDate', deal.closeDate, { type: 'date' }),
      selectField('Stage', 'stage', app.stages, deal.stage),
      selectField('Owner', 'owner', app.team, deal.owner)
    ];
    const form = showForm(existing ? 'Edit deal' : 'Add deal', fields, existing ? 'Save changes' : 'Add deal');
    if (!existing) {
      let ownerChosen = false;
      form.elements.owner.addEventListener('change', () => { ownerChosen = true; });
      form.elements.contactId.addEventListener('change', () => {
        const person = lookup(app.contacts, form.elements.contactId.value);
        if (!ownerChosen && person && app.team.includes(person.owner)) form.elements.owner.value = person.owner;
      });
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = readForm(form);
      if (!values) return;
      const person = lookup(app.contacts, values.contactId);
      if (!person) {
        form.elements.contactId.setCustomValidity('Select a contact for this deal.');
        form.reportValidity();
        return;
      }
      values.contactId = person.id;
      values.value = form.elements.value.valueAsNumber;
      const savedDeal = existing || { id: app.uid() };
      Object.assign(savedDeal, values);
      if (!existing) app.deals.unshift(savedDeal);
      const destination = existing || linked ? '' : 'pipeline';
      afterSave(existing ? 'Deal updated' : 'Deal added', destination);
    });
  };
})();

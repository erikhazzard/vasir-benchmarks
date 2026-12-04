(() => {
  "use strict";

  let searchTerm = "";
  let ownerFilter = "";
  const crm = () => window.CRM;
  const page = () => document.getElementById("page");
  const escape = value => crm().esc(String(value ?? ""));
  const profileHash = contact => "#contact/" + encodeURIComponent(contact.id);
  const ownerName = id => crm().owners.find(owner => owner.id === id)?.name || "Unassigned";
  const plural = (count, noun) => count + " " + noun + (count === 1 ? "" : "s");

  function ownerOptions(selected, defaultLabel) {
    const first = '<option value="">' + defaultLabel + '</option>';
    return first + crm().owners.map(owner =>
      '<option value="' + escape(owner.id) + '"' + (owner.id === selected ? " selected" : "") + ">" + escape(owner.name) + "</option>"
    ).join("");
  }

  function editContact(existing) {
    const { icon, modal, closeModal, state, toast, uid, save } = crm();
    const contact = existing || {};
    const fields = [
      ["name", "Full name", "text", "name"],
      ["role", "Job title", "text", "organization-title"],
      ["company", "Company", "text", "organization"],
      ["email", "Email address", "email", "email"],
      ["phone", "Phone number", "tel", "tel"],
      ["location", "Location", "text", "address-level2"]
    ];
    const inputs = fields.map(([key, label, type, autocomplete]) => `
      <label class="ui-field">
        <span>${label}${key === "name" ? ' <span class="contact-form__required" aria-hidden="true">*</span>' : ""}</span>
        <input class="ui-input" name="${key}" type="${type}" autocomplete="${autocomplete}"
          value="${escape(contact[key])}" ${key === "name" ? "required autofocus" : ""}>
      </label>`).join("");

    modal(existing ? "Edit contact" : "New contact", `
      <form class="contact-form" id="contact-form">
        <div class="contact-form__fields">
          ${inputs}
          <label class="ui-field"><span>Contact owner</span>
            <select class="ui-select" name="owner">${ownerOptions(contact.owner || "", "Unassigned")}</select>
          </label>
        </div>
        <div class="contact-form__actions">
          <button class="ui-button" type="button" id="contact-cancel">Cancel</button>
          <button class="ui-button ui-button--primary" type="submit">${existing ? "" : icon("plus", 16)}${existing ? "Save changes" : "Create contact"}</button>
        </div>
      </form>`, () => {
      const form = document.getElementById("contact-form");
      form.querySelector("#contact-cancel").addEventListener("click", closeModal);
      const nameInput = form.elements.namedItem("name");
      nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));
      form.addEventListener("submit", event => {
        event.preventDefault();
        const values = Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, String(value).trim()]));
        if (!values.name) {
          nameInput.setCustomValidity("Enter a name for this contact.");
          nameInput.reportValidity();
          return;
        }
        const updated = existing || { id: uid(), notes: [] };
        Object.assign(updated, values);
        if (!existing) state.contacts.push(updated);
        save();
        closeModal();
        toast(existing ? "Contact updated" : "Contact created");
        if (location.hash === profileHash(updated)) renderProfile(updated.id);
        else location.hash = profileHash(updated);
      });
    });
  }

  function directoryRow(contact) {
    const { avatar, icon, companyMark } = crm();
    const email = escape(contact.email);
    const role = escape(contact.role);
    const name = escape(contact.name);
    return `<tr class="contact-list__row" data-profile="${escape(profileHash(contact))}">
      <td class="contact-list__cell">
        <a class="contact-list__person" href="${escape(profileHash(contact))}">
          ${avatar(contact.name, 36)}
          <span class="contact-list__identity"><span class="contact-list__name">${name}</span>${role ? '<span class="contact-list__role">' + role + '</span>' : ""}</span>
        </a>
      </td>
      <td class="contact-list__cell"><span class="contact-list__company">${contact.company ? companyMark(contact.company, 25) + "<span>" + escape(contact.company) + "</span>" : "—"}</span></td>
      <td class="contact-list__cell contact-list__cell--email">${email ? '<a class="contact-list__email" href="mailto:' + email + '">' + email + '</a>' : "—"}</td>
      <td class="contact-list__cell contact-list__cell--owner"><span class="contact-list__owner">${contact.owner ? avatar(ownerName(contact.owner), 22) : ""}<span>${escape(ownerName(contact.owner))}</span></span></td>
      <td class="contact-list__arrow" aria-hidden="true">${icon("chevron-right", 16)}</td>
    </tr>`;
  }

  function updateDirectory() {
    const query = searchTerm.trim().toLocaleLowerCase();
    const { state, icon } = crm();
    const matched = state.contacts.filter(contact => {
      const haystack = [contact.name, contact.role, contact.email, contact.company, contact.phone, contact.location].join(" ").toLocaleLowerCase();
      return (!ownerFilter || contact.owner === ownerFilter) && haystack.includes(query);
    }).sort((a, b) => a.name.localeCompare(b.name));
    const directory = page();
    directory.querySelector("#contact-result-count").textContent = matched.length;
    directory.querySelector("#contact-result-status").textContent = plural(matched.length, "contact");
    const resultArea = directory.querySelector("#contact-results");
    if (!matched.length) {
      const filtering = Boolean(query || ownerFilter);
      resultArea.innerHTML = `<div class="contact-list__empty">${icon("search", 25)}
        <h3 class="contact-list__empty-title">${filtering ? "No contacts match your search" : "Your directory is ready"}</h3>
        <p class="contact-list__empty-text">${filtering ? "Try another name, company, or owner." : "Add a contact to start tracking your relationships."}</p>
        <button class="ui-button ui-button--small" id="contact-empty-action" type="button">${filtering ? "Clear filters" : "New contact"}</button>
      </div>`;
      resultArea.querySelector("#contact-empty-action").addEventListener("click", () => {
        if (!filtering) return editContact();
        searchTerm = "";
        ownerFilter = "";
        directory.querySelector("#contact-search").value = "";
        directory.querySelector("#contact-owner-filter").value = "";
        updateDirectory();
        directory.querySelector("#contact-search").focus();
      });
      return;
    }
    resultArea.innerHTML = `<table class="contact-list" aria-label="Contacts">
      <thead><tr>
        <th class="contact-list__heading" scope="col">Name</th>
        <th class="contact-list__heading" scope="col">Company</th>
        <th class="contact-list__heading contact-list__cell--email" scope="col">Email address</th>
        <th class="contact-list__heading contact-list__cell--owner" scope="col">Owner</th>
        <th class="contact-list__arrow" aria-label="View profile" scope="col"></th>
      </tr></thead>
      <tbody>${matched.map(directoryRow).join("")}</tbody>
    </table>`;
  }

  function renderDirectory() {
    const { state, icon } = crm();
    const companies = new Set(state.contacts.map(contact => contact.company?.trim().toLocaleLowerCase()).filter(Boolean));
    const directory = page();
    directory.innerHTML = `
      <div class="page-heading">
        <div><h1 class="page-heading__title">Contacts</h1>
          <p class="page-heading__text">${plural(state.contacts.length, "contact")} across ${companies.size} ${companies.size === 1 ? "company" : "companies"}</p>
        </div>
        <button class="ui-button ui-button--primary" id="contact-create" type="button">${icon("plus", 17)}New contact</button>
      </div>
      <section class="contact-directory" aria-labelledby="contacts-toolbar-title">
        <div class="contact-directory__toolbar">
          <h2 class="contact-directory__title" id="contacts-toolbar-title">All contacts <span class="contact-directory__count" id="contact-result-count" aria-hidden="true"></span></h2>
          <div class="contact-directory__tools">
            <label class="contact-directory__search">
              ${icon("search", 16)}<input class="contact-directory__search-input" id="contact-search" aria-label="Search contacts" type="search" placeholder="Search contacts…" value="${escape(searchTerm)}">
            </label>
            <label class="contact-directory__filter">
              ${icon("user", 15)}
              <select class="contact-directory__select" aria-label="Filter by owner" id="contact-owner-filter">${ownerOptions(ownerFilter, "All owners")}</select>
              ${icon("chevron-down", 14)}
            </label>
          </div>
        </div>
        <span class="contact-directory__sr" role="status" id="contact-result-status"></span>
        <div id="contact-results"></div>
      </section>`;
    directory.querySelector("#contact-create").addEventListener("click", () => editContact());
    directory.querySelector("#contact-search").addEventListener("input", event => {
      searchTerm = event.target.value;
      updateDirectory();
    });
    directory.querySelector("#contact-owner-filter").addEventListener("change", event => {
      ownerFilter = event.target.value;
      updateDirectory();
    });
    directory.querySelector("#contact-results").addEventListener("click", event => {
      const row = event.target.closest("[data-profile]");
      if (row && !event.target.closest("a,button") && !window.getSelection()?.toString()) location.hash = row.dataset.profile;
    });
    updateDirectory();
  }

  function contactDetails(contact) {
    const { avatar, icon } = crm();
    const email = escape(contact.email);
    const phone = escape(contact.phone);
    const details = [
      ["mail", "Email", email ? '<a class="contact-details__link" href="mailto:' + email + '">' + email + '</a>' : "—"],
      ["phone", "Phone", phone ? '<a class="contact-details__link" href="tel:' + escape(contact.phone.replace(/[^+\d*#,;]/g, "")) + '">' + phone + '</a>' : "—"],
      ["building-2", "Company", escape(contact.company) || "—"],
      ["map-pin", "Location", escape(contact.location) || "—"],
      ["user", "Contact owner", '<span class="contact-details__owner">' + (contact.owner ? avatar(ownerName(contact.owner), 22) : "") + escape(ownerName(contact.owner)) + '</span>']
    ];
    return `<section class="contact-details" aria-labelledby="contact-detail-heading">
      <h2 class="contact-profile__section-title" id="contact-detail-heading">Contact details</h2>
      <dl class="contact-details__list">${details.map(([symbol, label, value]) => `<div class="contact-details__item"><dt class="contact-details__label">${icon(symbol, 16)}${label}</dt><dd class="contact-details__value">${value}</dd></div>`).join("")}</dl>
    </section>`;
  }

  function linkedDeals(contact) {
    const { state, stages, icon, companyMark, money, shortDate } = crm();
    const deals = state.deals.filter(deal => deal.contactId === contact.id);
    return `<section class="contact-deals" aria-labelledby="contact-deals-heading">
      <div class="contact-deals__header">
        <h2 class="contact-profile__section-title" id="contact-deals-heading">Linked deals <span class="contact-directory__count">${deals.length}</span></h2>
        <button class="ui-button ui-button--small" id="contact-add-deal" type="button">${icon("plus", 15)}Add deal</button>
      </div>
      ${deals.length ? '<div class="contact-deals__list">' + deals.map(deal => {
        const stage = stages.find(item => item.id === deal.stage)?.name || deal.stage || "";
        const verb = deal.stage === "won" ? "Closed" : "Closes";
        const close = deal.closeDate ? verb + " " + shortDate(deal.closeDate) : "";
        return `<button class="contact-deals__deal" type="button" data-deal="${escape(deal.id)}">
          ${companyMark(deal.company || contact.company || "Deal", 34)}
          <span class="contact-deals__body"><span class="contact-deals__name">${escape(deal.title)}</span>
          <span class="contact-deals__meta">${[stage, close].filter(Boolean).map(escape).join(" · ")}</span></span>
          <span class="contact-deals__value">${escape(money(deal.value))}</span>${icon("chevron-right", 15)}
        </button>`;
      }).join("") + '</div>' : '<p class="contact-profile__empty">Deals linked to this contact will appear here.</p>'}
    </section>`;
  }

  function noteSection(contact) {
    const { icon, shortDate } = crm();
    const notes = [...(contact.notes || [])].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    return `<section class="contact-notes" aria-labelledby="contact-notes-heading">
      <div class="contact-notes__header">
        <h2 class="contact-profile__section-title" id="contact-notes-heading">Notes <span class="contact-directory__count">${notes.length}</span></h2>
        <button class="ui-button ui-button--small" id="contact-add-note" type="button" aria-expanded="false" aria-controls="contact-note-form">${icon("plus", 15)}Add note</button>
      </div>
      <form class="contact-notes__form" id="contact-note-form" hidden>
        <label class="ui-field"><span>New note</span><textarea class="contact-notes__input" name="note" required rows="3" placeholder="Write a note about this contact…"></textarea></label>
        <div class="contact-notes__actions">
          <button class="ui-button ui-button--small" id="contact-note-cancel" type="button">Cancel</button>
          <button class="ui-button ui-button--primary" type="submit">Save note</button>
        </div>
      </form>
      ${notes.length ? '<ol class="contact-notes__list">' + notes.map(note => `
        <li class="contact-notes__item">
          <span class="contact-notes__icon">${icon("sticky-note", 16)}</span>
          <div>${note.date ? '<time class="contact-notes__date" datetime="' + escape(note.date) + '">' + escape(shortDate(note.date.slice(0, 10))) + '</time>' : ""}
          <p class="contact-notes__text">${escape(note.text)}</p></div>
        </li>`).join("") + '</ol>' : '<p class="contact-profile__empty">Add the first note to keep track of your conversations.</p>'}
    </section>`;
  }

  function renderProfile(id) {
    const { state, icon, avatar, openDeal, uid, save, toast } = crm();
    const contact = state.contacts.find(item => item.id === id);
    const profile = page();
    const back = '<a class="contact-profile__back" href="#contacts">' + icon("arrow-left", 16) + "All contacts</a>";
    if (!contact) {
      profile.innerHTML = back + '<div class="ui-empty"><h1>Contact unavailable</h1><p>Open the directory to find another contact.</p></div>';
      return;
    }
    const byline = [contact.role, contact.company].filter(Boolean).map(escape).join(" at ");
    profile.innerHTML = `
      ${back}
      <div class="contact-profile__heading">
        <div class="contact-profile__identity">
          ${avatar(contact.name, 64)}
          <div><h1 class="page-heading__title">${escape(contact.name)}</h1>${byline ? '<p class="page-heading__text">' + byline + '</p>' : ""}</div>
        </div>
        <button class="ui-button" id="contact-edit" type="button">${icon("pencil", 16)}Edit contact</button>
      </div>
      <div class="contact-profile__grid">
        ${contactDetails(contact)}
        <div class="contact-profile__work">${linkedDeals(contact)}${noteSection(contact)}</div>
      </div>`;
    profile.querySelector("#contact-edit").addEventListener("click", () => editContact(contact));
    profile.querySelector("#contact-add-deal").addEventListener("click", () => window.Pipeline.newDeal("lead", contact.id));
    profile.querySelectorAll("[data-deal]").forEach(button => button.addEventListener("click", () => openDeal(button.dataset.deal)));
    const addNote = profile.querySelector("#contact-add-note");
    const form = profile.querySelector("#contact-note-form");
    const input = form.elements.namedItem("note");
    addNote.addEventListener("click", () => {
      form.hidden = false;
      addNote.disabled = true;
      addNote.setAttribute("aria-expanded", "true");
      input.focus();
    });
    profile.querySelector("#contact-note-cancel").addEventListener("click", () => {
      form.reset();
      input.setCustomValidity("");
      form.hidden = true;
      addNote.disabled = false;
      addNote.setAttribute("aria-expanded", "false");
      addNote.focus();
    });
    input.addEventListener("input", () => input.setCustomValidity(""));
    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) {
        input.setCustomValidity("Write a note before saving.");
        input.reportValidity();
        return;
      }
      contact.notes ||= [];
      contact.notes.unshift({ id: uid(), text, date: new Date().toISOString() });
      save();
      renderProfile(contact.id);
      toast("Note added");
      profile.querySelector("#contact-add-note").focus();
    });
  }

  window.Contacts = { renderDirectory, renderProfile };
})();

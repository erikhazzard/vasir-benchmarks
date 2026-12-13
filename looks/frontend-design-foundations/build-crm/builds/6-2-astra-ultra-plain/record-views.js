(() => {
  "use strict";

  let pipelineOwner = "";
  let noteEditor = null;
  let deletingNote = null;
  let focusNote = false;
  let draggingDeal = "";

  const crm = () => window.CRM;
  const esc = value => crm().esc(String(value ?? ""));
  const icon = (name, size) => crm().icon(name, size);
  const contactFor = id => crm().contacts.find(contact => String(contact.id) === String(id));
  const dealFor = id => crm().deals.find(deal => String(deal.id) === String(id));
  const stageIndex = stage => Math.max(0, crm().stages.indexOf(stage));
  const contactLink = id => "#contact/" + encodeURIComponent(id);
  const sumDeals = deals => deals.reduce((sum, deal) => sum + (Number(deal.value) || 0), 0);

  function displayDate(value, year = false) {
    if (!value) return "";
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + "T12:00:00") : new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(year && { year: "numeric" }) });
  }

  function stageDot(stage) {
    return '<i aria-hidden="true" class="record-stage-dot stage-' + stageIndex(stage) + '"></i>';
  }

  function dealCard(deal) {
    const contact = contactFor(deal.contactId);
    const closeDate = displayDate(deal.closeDate);
    const stageOptions = crm().stages.map(stage =>
      `<option value="${esc(stage)}" ${stage === deal.stage ? "selected" : ""}>${esc(stage)}</option>`
    ).join("");

    return `<article class="record-deal-card" draggable="true" data-pipeline-deal="${esc(deal.id)}">
      <div class="record-deal-top">
        <button class="record-deal-title" data-action="record-edit-deal" data-id="${esc(deal.id)}">${esc(deal.title)}</button>
        <label class="record-stage-picker" title="Move deal to a stage">
          <span aria-hidden="true">•••</span>
          <select aria-label="Stage for ${esc(deal.title)}" data-deal-stage="${esc(deal.id)}">${stageOptions}</select>
        </label>
      </div>
      ${contact?.company ? `<div class="record-deal-company">${esc(contact.company)}</div>` : ""}
      <div class="record-deal-value">${esc(crm().money(deal.value))}</div>
      <div class="record-deal-bottom">
        ${contact ? `<a class="record-deal-contact" href="${esc(contactLink(contact.id))}" title="${esc(contact.name)}" aria-label="View ${esc(contact.name)}">${crm().avatar(contact, 24)}<span>${esc(contact.name.split(" ")[0])}</span></a>` : ""}
        ${closeDate ? `<span class="record-close-date" title="Close date ${esc(displayDate(deal.closeDate, true))}">${icon("calendar", 13)} ${esc(closeDate)}</span>` : ""}
      </div>
    </article>`;
  }

  window.renderPipeline = function renderPipeline() {
    const { deals, stages } = crm();
    const owners = [...new Set(deals.map(deal => deal.owner).filter(Boolean))].sort();
    if (!owners.includes(pipelineOwner)) pipelineOwner = "";
    const visibleDeals = pipelineOwner ? deals.filter(deal => deal.owner === pipelineOwner) : deals;
    const open = visibleDeals.filter(deal => deal.stage !== "Won");
    const won = visibleDeals.filter(deal => deal.stage === "Won");
    const options = owners.map(owner =>
      `<option value="${esc(owner)}" ${pipelineOwner === owner ? "selected" : ""}>${esc(owner)}</option>`
    ).join("");

    const columns = stages.map(stage => {
      const stageDeals = visibleDeals.filter(deal => deal.stage === stage);
      return `<section class="record-stage-column" data-stage-column="${esc(stage)}" aria-label="${esc(stage)}">
        <header class="record-stage-heading">
          <h2>${stageDot(stage)}${esc(stage)} <span class="record-stage-count">${stageDeals.length}</span></h2>
          <button class="record-icon-action" data-action="record-new-deal" data-stage="${esc(stage)}" aria-label="Add deal in ${esc(stage)}" title="Add deal">${icon("plus", 16)}</button>
        </header>
        <div class="record-stage-total">${esc(crm().money(sumDeals(stageDeals)))}</div>
        <div class="record-stage-cards">${stageDeals.map(dealCard).join("")}</div>
        ${stageDeals.length ? "" : `<button class="record-empty-stage" data-action="record-new-deal" data-stage="${esc(stage)}">${icon("plus", 15)} Add deal</button>`}
      </section>`;
    }).join("");

    return `<section class="record-page record-pipeline">
      <header class="record-page-head">
        <h1>Deals pipeline</h1>
        <button class="btn btn-primary" data-action="record-new-deal">${icon("plus", 17)} Add deal</button>
      </header>
      <div class="record-metrics" aria-label="Pipeline summary">
        <div><span>Open pipeline value</span><strong>${esc(crm().money(sumDeals(open)))}</strong></div>
        <div><span>Active deals</span><strong>${open.length}</strong></div>
        <div><span>Won value</span><strong>${esc(crm().money(sumDeals(won)))}</strong></div>
      </div>
      <div class="record-board-toolbar">
        <h2>Pipeline by stage</h2>
        <label class="record-owner-filter">${icon("user", 15)}
          <select aria-label="Filter deals by owner" data-pipeline-owner><option value="">All owners</option>${options}</select>${icon("chevron-down", 14)}
        </label>
      </div>
      <div class="record-board-scroll"><div class="record-board" style="--stage-count:${stages.length}">${columns}</div></div>
    </section>`;
  };

  function contactDetail(label, value, symbol, href) {
    if (!value) return "";
    const content = href ? `<a href="${esc(href)}">${esc(value)}</a>` : esc(value);
    return `<div class="record-detail"><dt>${icon(symbol, 15)}${esc(label)}</dt><dd>${content}</dd></div>`;
  }

  function relatedDeals(contact) {
    const deals = crm().deals.filter(deal => String(deal.contactId) === String(contact.id));
    const list = deals.map(deal => `<button class="record-related-deal" data-action="record-edit-deal" data-id="${esc(deal.id)}">
      <span class="record-related-symbol">${icon("briefcase", 18)}</span>
      <span class="record-related-name"><strong>${esc(deal.title)}</strong><small>${stageDot(deal.stage)}${esc(deal.stage)}</small></span>
      <span class="record-related-value">${esc(crm().money(deal.value))}</span>${icon("chevron-right", 16)}
    </button>`).join("");
    return `<section class="record-panel">
      <header class="record-panel-head"><h2>Deals <span>${deals.length}</span></h2>
        <button class="record-text-action" data-action="record-new-deal" data-contact="${esc(contact.id)}">${icon("plus", 15)} Add deal</button>
      </header>
      ${list || '<p class="record-empty-text">No deals linked to this contact.</p>'}
    </section>`;
  }

  function noteComposer() {
    const isNew = noteEditor.index === -1;
    return `<div class="record-note-editor">
      <label for="record-note-input">${isNew ? "New note" : "Edit note"}</label>
      <textarea id="record-note-input" rows="3" placeholder="Write a note…">${esc(noteEditor.draft)}</textarea>
      <div class="record-note-actions"><button class="btn btn-secondary" data-action="record-cancel-note">Cancel</button>
        <button class="btn btn-primary" data-action="record-save-note">Save note</button></div>
    </div>`;
  }

  function contactNotes(contact) {
    const notes = Array.isArray(contact.notes) ? contact.notes : [];
    const active = noteEditor && noteEditor.contactId === String(contact.id);
    const rows = notes.map((note, index) => {
      if (active && noteEditor.index === index) return noteComposer();
      const deleting = deletingNote && deletingNote.contactId === String(contact.id) && deletingNote.index === index;
      return `<article class="record-note">
        <div class="record-note-head"><time datetime="${esc(note.date)}">${esc(displayDate(note.date, true))}</time>
          <div class="record-note-tools">
            <button class="record-icon-action" title="Edit note" aria-label="Edit note" data-action="record-write-note" data-id="${esc(contact.id)}" data-index="${index}">${icon("pencil", 14)}</button>
            <button class="record-icon-action" title="Delete note" aria-label="Delete note" data-action="record-request-delete" data-id="${esc(contact.id)}" data-index="${index}">${icon("trash", 14)}</button>
          </div>
        </div>
        <p>${esc(note.text)}</p>
        ${deleting ? `<div class="record-delete-note"><span>Delete this note?</span><button class="record-text-action" data-action="record-cancel-delete">Cancel</button>
          <button class="record-text-action" data-action="record-delete-note" data-id="${esc(contact.id)}" data-index="${index}">Delete</button></div>` : ""}
      </article>`;
    }).join("");
    return `<section class="record-panel"><header class="record-panel-head"><h2>Notes <span>${notes.length}</span></h2>
      <button class="record-text-action" data-action="record-write-note" data-id="${esc(contact.id)}" data-index="-1">${icon("plus", 15)} Add note</button></header>
      ${active && noteEditor.index === -1 ? noteComposer() : ""}
      ${rows || (active ? "" : '<p class="record-empty-text">No notes yet.</p>')}
    </section>`;
  }

  window.renderContact = function renderContact(id) {
    const contact = contactFor(id);
    const back = `<a class="record-back" href="#contacts">${icon("arrow-left", 16)} All contacts</a>`;
    if (!contact) return `<section class="record-page">${back}<h1>Contact not found</h1></section>`;
    const subtitle = [contact.role, contact.company].filter(Boolean).map(esc).join(" at ");
    return `<section class="record-page record-contact">${back}
      <header class="record-profile-head">
        <div class="record-profile-avatar">${crm().avatar(contact, 68)}</div>
        <div class="record-profile-title"><h1>${esc(contact.name)}</h1>${subtitle ? `<p>${subtitle}</p>` : ""}</div>
        <div class="record-profile-actions">
          <button class="btn btn-secondary record-star ${contact.starred ? "is-starred" : ""}" data-action="record-star" data-id="${esc(contact.id)}" title="${contact.starred ? "Remove from" : "Add to"} starred" aria-label="${contact.starred ? "Remove from" : "Add to"} starred" aria-pressed="${!!contact.starred}">${icon("star", 17)}</button>
          <button class="btn btn-secondary" data-action="record-edit-contact" data-id="${esc(contact.id)}">${icon("pencil", 15)} Edit contact</button>
        </div>
      </header>
      <div class="record-contact-layout">
        <section class="record-panel record-profile-details"><header class="record-panel-head"><h2>Contact details</h2></header>
          <dl>
            ${contact.status ? `<div class="record-detail"><dt>Status</dt><dd>${crm().badge(contact.status)}</dd></div>` : ""}
            ${contactDetail("Email", contact.email, "mail", contact.email && "mailto:" + contact.email)}
            ${contactDetail("Phone", contact.phone, "phone", contact.phone && "tel:" + contact.phone)}
            ${contactDetail("Company", contact.company, "building")}
            ${contactDetail("Job title", contact.role, "briefcase")}
            ${contactDetail("Location", contact.location, "map-pin")}
            ${contact.owner ? `<div class="record-detail"><dt>${icon("user", 15)}Owner</dt><dd>${crm().owner(contact.owner)}</dd></div>` : ""}
            ${contactDetail("Last contacted", displayDate(contact.lastContact, true), "clock")}
            ${contactDetail("Date added", displayDate(contact.added, true), "calendar")}
          </dl>
        </section>
        <div class="record-profile-activity">${relatedDeals(contact)}${contactNotes(contact)}</div>
      </div>
    </section>`;
  };

  function persist(message) {
    crm().save();
    crm().render();
    crm().notify(message);
  }

  function changeDealStage(id, stage) {
    const deal = dealFor(id);
    if (!deal || !crm().stages.includes(stage) || deal.stage === stage) return;
    deal.stage = stage;
    persist("Deal moved to " + stage);
  }

  window.handleRecordAction = function handleRecordAction(action, el) {
    const { id, stage, contact: contactId, index } = el.dataset;
    switch (action) {
      case "record-new-deal":
        crm().openDealForm(undefined, stage || undefined, contactId || undefined);
        return true;
      case "record-edit-deal":
        crm().openDealForm(id);
        return true;
      case "record-edit-contact":
        crm().openContactForm(id);
        return true;
      case "record-star":
        crm().toggleStar(id);
        return true;
      case "record-write-note": {
        const contact = contactFor(id);
        if (!contact) return true;
        const position = Number(index);
        const draft = position < 0 ? "" : contact.notes?.[position]?.text;
        if (draft === undefined) return true;
        deletingNote = null;
        noteEditor = { contactId: String(id), index: position, draft };
        focusNote = true;
        crm().render();
        return true;
      }
      case "record-cancel-note":
        noteEditor = null;
        crm().render();
        return true;
      case "record-save-note": {
        const input = document.getElementById("record-note-input");
        if (!input || !noteEditor) return true;
        const text = input.value.trim();
        if (!text) {
          input.focus();
          return true;
        }
        const contact = contactFor(noteEditor.contactId);
        if (!contact) return true;
        if (!Array.isArray(contact.notes)) contact.notes = [];
        if (noteEditor.index === -1) contact.notes.unshift({ text, date: new Date().toISOString() });
        else if (contact.notes[noteEditor.index]) contact.notes[noteEditor.index].text = text;
        noteEditor = null;
        persist("Note saved");
        return true;
      }
      case "record-request-delete":
        deletingNote = { contactId: String(id), index: Number(index) };
        crm().render();
        return true;
      case "record-cancel-delete":
        deletingNote = null;
        crm().render();
        return true;
      case "record-delete-note": {
        const contact = contactFor(id);
        if (!deletingNote || deletingNote.contactId !== String(id) || deletingNote.index !== Number(index) || !contact?.notes?.[Number(index)]) return true;
        contact.notes.splice(Number(index), 1);
        deletingNote = null;
        noteEditor = null;
        persist("Note deleted");
        return true;
      }
      default:
        return false;
    }
  };

  function clearDrag() {
    draggingDeal = "";
    document.querySelectorAll(".record-dragging, .record-drop-target").forEach(node => {
      node.classList.remove("record-dragging", "record-drop-target");
    });
  }

  document.addEventListener("change", event => {
    const target = event.target;
    if (target.matches("[data-deal-stage]")) changeDealStage(target.dataset.dealStage, target.value);
    if (target.matches("[data-pipeline-owner]")) {
      pipelineOwner = target.value;
      crm().render();
    }
  });

  document.addEventListener("input", event => {
    if (event.target.id === "record-note-input" && noteEditor) noteEditor.draft = event.target.value;
  });

  document.addEventListener("keydown", event => {
    if (event.target.id === "record-note-input" && event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      window.handleRecordAction("record-save-note", event.target);
    }
  });

  document.addEventListener("dragstart", event => {
    const card = event.target.closest("[data-pipeline-deal]");
    if (!card || !event.dataTransfer) return;
    draggingDeal = card.dataset.pipelineDeal;
    event.dataTransfer.setData("text/plain", draggingDeal);
    event.dataTransfer.effectAllowed = "move";
    card.classList.add("record-dragging");
  });

  document.addEventListener("dragover", event => {
    const column = event.target.closest("[data-stage-column]");
    if (!column || !draggingDeal) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
    document.querySelector(".record-drop-target")?.classList.remove("record-drop-target");
    column.classList.add("record-drop-target");
  });

  document.addEventListener("dragleave", event => {
    const column = event.target.closest("[data-stage-column]");
    if (column && !column.contains(event.relatedTarget)) column.classList.remove("record-drop-target");
  });

  document.addEventListener("drop", event => {
    const column = event.target.closest("[data-stage-column]");
    if (!column || !draggingDeal) return;
    event.preventDefault();
    const dealId = draggingDeal;
    clearDrag();
    changeDealStage(dealId, column.dataset.stageColumn);
  });

  document.addEventListener("dragend", clearDrag);

  window.initRecordView = function initRecordView() {
    const input = document.getElementById("record-note-input");
    if (focusNote && input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    focusNote = false;
  };
})();

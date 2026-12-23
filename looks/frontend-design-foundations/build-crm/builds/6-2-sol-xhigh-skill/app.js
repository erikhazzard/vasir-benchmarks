"use strict";

const storageKey = "keel-crm-v1";
const workspace = document.querySelector("#main");
const breadcrumb = document.querySelector("#breadcrumb");
const modal = document.querySelector("#modal");
const modalContent = document.querySelector("#modal-content");
const feedback = document.querySelector("#feedback");
const navigation = document.querySelectorAll("[data-nav]");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const longDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const mac = /Mac|iPhone|iPad/.test(navigator.platform);
const contactFilters = { query: "", status: "", owner: "", sort: 0 };
const activityIcons = { note: "note", email: "mail", deal: "briefcase" };

let data = loadData();
let pipelineOwner = "";
let route;
let feedbackTimer;
let modalTrigger;
let draggedDealId;

document.querySelector("#shortcut").textContent = mac ? "⌘ K" : "Ctrl K";

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved?.contacts) && Array.isArray(saved?.deals) && Array.isArray(saved?.activities)) {
      return saved;
    }
  } catch {
    // The workspace can still run in memory when storage is blocked.
  }
  return createSeed();
}

function commit(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
    announce(message);
  } catch {
    announce(`${message} Browser storage is unavailable. Changes will last until you close or reload this page.`, "alert");
  }
}

function escapeHtml(value = "") {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

function icon(name, small = false) {
  return `<svg class="ui-icon${small ? " ui-icon--small" : ""}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join("").toUpperCase();
}

function avatar(person, size = "", decorative = true) {
  return `<span class="ui-avatar ui-avatar--${escapeHtml(person.tone)}${size ? ` ui-avatar--${size}` : ""}"
    ${decorative ? 'aria-hidden="true"' : `role="img" aria-label="${escapeHtml(person.name)}" title="${escapeHtml(person.name)}"`}>${escapeHtml(initials(person.name))}</span>`;
}

function owner(id) {
  return owners.find(person => person.id === id) || owners[0];
}

function status(value, isStage = false) {
  const label = isStage ? stages.find(stage => stage.id === value)?.name : statuses[value];
  if (!label) return "";
  const tone = isStage && value === "lead" ? "" : ` ui-status--${value}`;
  return `<span class="ui-status${tone}">${value === "won" || value === "customer" ? icon("check", true) : ""}${label}</span>`;
}

function dateText(date, isLong = false) {
  return (isLong ? longDate : shortDate).format(new Date(`${date}T12:00:00`));
}

function today() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function amount(value) {
  return money.format(value).replace(/\.00$/, "");
}

function total(deals) {
  return deals.reduce((sum, deal) => sum + deal.amount, 0);
}

function plural(count, singular, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function getContact(id) {
  return data.contacts.find(person => person.id === id);
}

function getDeal(id) {
  return data.deals.find(deal => deal.id === id);
}

function contactPath(id) {
  return `#contacts/${encodeURIComponent(id)}`;
}

function announce(message, kind = "check") {
  clearTimeout(feedbackTimer);
  feedback.innerHTML = `${icon(kind)}<span>${escapeHtml(message)}</span>`;
  feedbackTimer = kind === "alert" ? undefined : setTimeout(() => { feedback.replaceChildren(); }, 4500);
}

function primaryButton(action, label, iconName = "plus", attributes = "") {
  return `<button type="button" class="ui-button ui-button--primary" data-action="${action}" ${attributes}>${icon(iconName)}${label}</button>`;
}

function pageHeading(title, description, action) {
  return `<div class="crm-page__heading">
    <div>
      <h1 class="crm-page__title" tabindex="-1">${title}</h1>
      <p class="crm-page__description">${description}</p>
    </div>
    <div class="crm-page__actions">${action}</div>
  </div>`;
}

function option(value, label, active) {
  return `<option value="${escapeHtml(value)}"${value === active ? " selected" : ""}>${escapeHtml(label)}</option>`;
}

function ownerOptions(current) {
  return owners.map(person => option(person.id, person.name, current)).join("");
}

function filterControl(name, label, options, iconName = "") {
  return `<label class="ui-filter">
    ${iconName ? `<span class="ui-filter__icon">${icon(iconName)}</span>` : ""}
    <select class="ui-filter__control${iconName ? "" : " ui-filter__control--plain"}" data-filter="${name}" aria-label="${label}">${options}</select>
    <span class="ui-filter__caret">${icon("down", true)}</span>
  </label>`;
}

function searchField(id, label, placeholder, query = "") {
  return `<label class="ui-search" for="${id}">
    ${icon("search")}
    <input class="ui-search__input" id="${id}" type="search" aria-label="${label}" placeholder="${placeholder}" value="${escapeHtml(query)}" autocomplete="off">
  </label>`;
}

function emptyState(title, body) {
  return `<div class="ui-empty"><h3 class="ui-empty__title">${title}</h3><p>${body}</p></div>`;
}

function pipelineView() {
  return `${pageHeading("Deals pipeline", "Track opportunities from first conversation to closed won.", primaryButton("new-deal", "New deal"))}
    <div id="pipeline-summary"></div>
    <section aria-labelledby="board-title">
      <div class="deal-board__header">
        <div class="deal-board__heading">
          <h2 class="deal-board__title" id="board-title">Sales board</h2>
          <p class="deal-board__count" id="board-count" role="status"></p>
        </div>
        ${filterControl("pipeline-owner", "Filter deals by owner", option("", "All owners", pipelineOwner) + ownerOptions(pipelineOwner), "filter")}
      </div>
      <p class="deal-board__hint">Scroll sideways to see more stages.</p>
      <div class="deal-board__scroll" id="board-scroll" tabindex="0" role="region" aria-label="Deal stages">
        <div class="deal-board__lanes" id="board-lanes"></div>
      </div>
    </section>`;
}

function summaryView(deals) {
  const open = deals.filter(deal => deal.stage !== "won");
  const won = deals.filter(deal => deal.stage === "won");
  const weighted = open.reduce((sum, deal) => sum + deal.amount * stages.find(stage => stage.id === deal.stage).probability, 0);
  return `<dl class="pipeline-summary" aria-label="Pipeline totals">
    <svg class="pipeline-summary__mark" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".075">
      <path d="M6 14.5 18.4 6l-.5 5.6L6 19.7Zm0 7.5L25.5 8.6 25 14.2 6 27.2Zm10.5 0 9-6.2-.5 5.6-8.5 5.8Z"/>
      <path d="m5 13.9 14.6-10-.7 8.3L5 21.6Zm0 7.6L26.7 6.5l-.7 8.3L5 29.1Zm10.5 0 11.2-7.8-.7 8.3-10.5 7.1Z"/>
      <path d="m4 13.4 16.8-11.7-.9 11.1L4 23.5Zm0 7.6L27.9 4.5l-.9 10.9L4 31Zm10.5 0 13.4-9.4-.9 11.1-12.5 8.3Z"/>
    </svg>
    <div class="pipeline-summary__metric pipeline-summary__metric--primary">
      <dt class="pipeline-summary__label">Open pipeline</dt>
      <dd class="pipeline-summary__value pipeline-summary__value--primary ui-number">${amount(total(open))}</dd>
      <dd class="pipeline-summary__meta">Across ${plural(open.length, "active deal")}</dd>
    </div>
    <div class="pipeline-summary__metric">
      <dt class="pipeline-summary__label">Weighted forecast</dt>
      <dd class="pipeline-summary__value ui-number">${amount(weighted)}</dd>
      <dd class="pipeline-summary__meta">By stage probability</dd>
    </div>
    <div class="pipeline-summary__metric">
      <dt class="pipeline-summary__label">Closed won</dt>
      <dd class="pipeline-summary__value ui-number">${amount(total(won))}</dd>
      <dd class="pipeline-summary__meta">${plural(won.length, "deal")} won</dd>
    </div>
  </dl>`;
}

function dealCard(deal) {
  const company = getContact(deal.contact)?.company || "Independent";
  const won = deal.stage === "won";
  return `<button class="pipeline-card" type="button" draggable="true" data-action="edit-deal" data-deal="${escapeHtml(deal.id)}">
    <span>
      <span class="pipeline-card__name">${escapeHtml(deal.name)}</span>
      <span class="pipeline-card__company">${escapeHtml(company)}</span>
    </span>
    <span class="pipeline-card__value ui-number">${amount(deal.amount)}</span>
    <span class="pipeline-card__bottom">
      <span class="pipeline-card__date${won ? " pipeline-card__date--won" : ""}">
        ${icon(won ? "check" : "calendar", true)}
        ${deal.date ? `<time datetime="${escapeHtml(deal.date)}">${dateText(deal.date)}</time>` : "No date"}
      </span>
      ${avatar(owner(deal.owner), "small", false)}
    </span>
  </button>`;
}

function refreshBoard() {
  const deals = pipelineOwner ? data.deals.filter(deal => deal.owner === pipelineOwner) : data.deals;
  document.querySelector("#pipeline-summary").innerHTML = summaryView(deals);
  document.querySelector("#board-count").textContent = plural(deals.length, "deal");
  document.querySelector("#board-lanes").innerHTML = stages.map(stage => {
    const cards = deals.filter(deal => deal.stage === stage.id);
    return `<section class="deal-lane deal-lane--${stage.id}" data-lane="${stage.id}" aria-labelledby="lane-${stage.id}">
      <header class="deal-lane__header">
        <div class="deal-lane__heading">
          <span class="deal-lane__dot" aria-hidden="true"></span>
          <h3 class="deal-lane__title" id="lane-${stage.id}">${stage.name}</h3>
          <span class="deal-lane__count" aria-label="${plural(cards.length, "deal")}">${cards.length}</span>
        </div>
        <p class="deal-lane__total ui-number">${amount(total(cards))}</p>
      </header>
      <div class="deal-lane__cards">${cards.length ? cards.map(dealCard).join("") : '<p class="deal-lane__empty">No deals in this stage.</p>'}</div>
      <div class="deal-lane__add">
        <button type="button" class="ui-button ui-button--plain" data-action="new-deal" data-stage="${stage.id}" aria-label="Add deal to ${stage.name}">${icon("plus", true)} Add deal</button>
      </div>
    </section>`;
  }).join("");
}

function directoryView() {
  const statusOptions = Object.entries(statuses).map(([value, label]) => option(value, label, contactFilters.status)).join("");
  return `${pageHeading("Contacts", "Keep track of the people and companies you sell to.", primaryButton("new-contact", "New contact"))}
    <section class="contact-directory" aria-label="Contact directory">
      <div class="contact-directory__tools">
        <div class="contact-directory__search">${searchField("contact-query", "Search contacts", "Search contacts…", contactFilters.query)}</div>
        <div class="contact-directory__filters">
          ${filterControl("contact-status", "Filter contacts by status", option("", "All statuses", contactFilters.status) + statusOptions, "filter")}
          ${filterControl("contact-owner", "Filter contacts by owner", option("", "All owners", contactFilters.owner) + ownerOptions(contactFilters.owner))}
        </div>
      </div>
      <div class="contact-directory__scroll" tabindex="0" role="region" aria-label="Contacts table">
        <table class="contact-directory__table">
          <thead>
            <tr>
              <th class="contact-directory__head contact-directory__head--name" id="contact-name-column" scope="col" aria-sort="none">
                <button class="contact-directory__sort" type="button" data-action="sort-contacts">Name ${icon("down", true)}</button>
              </th>
              <th class="contact-directory__head" scope="col">Company</th>
              <th class="contact-directory__head" scope="col">Status</th>
              <th class="contact-directory__head" scope="col">Owner</th>
              <th class="contact-directory__head" scope="col">Last activity</th>
            </tr>
          </thead>
          <tbody id="contact-rows"></tbody>
        </table>
      </div>
      <p class="contact-directory__footer" id="contact-count" role="status"></p>
    </section>`;
}

function matchesQuery(query, ...fields) {
  return fields.some(field => field.toLocaleLowerCase().includes(query));
}

function refreshDirectory() {
  const { query, owner: ownerId, status: statusId, sort } = contactFilters;
  const normalized = query.trim().toLocaleLowerCase();
  const contacts = data.contacts.filter(person => (!ownerId || person.owner === ownerId) &&
    (!statusId || person.status === statusId) &&
    matchesQuery(normalized, person.name, person.company, person.email, person.role));
  const column = document.querySelector("#contact-name-column");
  const sortButton = column.querySelector("button");
  column.setAttribute("aria-sort", sort === 0 ? "none" : sort === 1 ? "ascending" : "descending");
  sortButton.setAttribute("aria-label", sort === 1 ? "Sort by name, Z to A" : "Sort by name, A to Z");
  sortButton.innerHTML = `Name ${icon(sort === 1 ? "up" : "down", true)}`;
  if (sort) contacts.sort((first, second) => sort * first.name.localeCompare(second.name));
  document.querySelector("#contact-rows").innerHTML = contacts.length ? contacts.map(contactRow).join("") :
    `<tr><td colspan="5">${emptyState("No matching contacts", "Try a different name or clear your filters.")}</td></tr>`;
  document.querySelector("#contact-count").textContent = contacts.length === data.contacts.length ?
    plural(contacts.length, "contact") : `Showing ${contacts.length} of ${plural(data.contacts.length, "contact")}`;
}

function contactRow(person) {
  const assigned = owner(person.owner);
  return `<tr class="contact-directory__row">
    <td class="contact-directory__cell">
      <a class="contact-directory__person" href="${contactPath(person.id)}">
        ${avatar(person)}
        <span><span class="contact-directory__name">${escapeHtml(person.name)}</span>
        <span class="contact-directory__role">${escapeHtml(person.role || person.email)}</span></span>
      </a>
    </td>
    <td class="contact-directory__cell">${escapeHtml(person.company || "—")}</td>
    <td class="contact-directory__cell">${status(person.status)}</td>
    <td class="contact-directory__cell"><span class="contact-directory__owner">${avatar(assigned, "small")}${escapeHtml(assigned.name)}</span></td>
    <td class="contact-directory__cell">
      <time class="contact-directory__date ui-number" datetime="${escapeHtml(person.last)}">${dateText(person.last)}</time>
      <span class="contact-directory__arrow">${icon("chevron", true)}</span>
    </td>
  </tr>`;
}

function fact(label, value, iconName) {
  return `<div class="contact-record__fact">
    <span class="contact-record__fact-icon">${icon(iconName)}</span>
    <dt class="contact-record__term">${label}</dt>
    <dd class="contact-record__datum">${value}</dd>
  </div>`;
}

function linkedFact(value, scheme) {
  if (!value) return "—";
  const href = scheme === "tel" ? value.replace(/[^\d+]/g, "") : encodeURIComponent(value).replace(/%40/g, "@");
  return `<a class="contact-record__link" href="${scheme}:${href}">${escapeHtml(value)}</a>`;
}

function contactView(person) {
  const back = `<div class="crm-page__back"><a class="ui-button ui-button--plain" href="#contacts">${icon("arrow-left")} All contacts</a></div>`;
  if (!person) return `${back}${pageHeading("Contact unavailable", "Choose a contact from the directory.", "")}`;
  const actions = `<button class="ui-button" type="button" data-action="edit-contact">${icon("edit")} Edit contact</button>
    ${primaryButton("add-note", "Add note", "plus")}`;
  const relation = [person.role, person.company].filter(Boolean).map(escapeHtml).join(" · ");
  const associated = data.deals.filter(deal => deal.contact === person.id);
  const history = data.activities.filter(item => item.contact === person.id).sort((a, b) => b.date.localeCompare(a.date));
  return `${back}
    <div class="crm-page__heading">
      <div class="contact-record__identity">
        ${avatar(person, "large")}
        <div class="contact-record__identity-text">
          <h1 class="crm-page__title" tabindex="-1">${escapeHtml(person.name)}</h1>
          ${relation ? `<p class="contact-record__role">${relation}</p>` : ""}
          ${status(person.status)}
        </div>
      </div>
      <div class="crm-page__actions">${actions}</div>
    </div>
    <div class="contact-record__grid">
      <section class="contact-record__panel" aria-labelledby="activity-title">
        <div class="contact-timeline__header"><h2 class="contact-record__heading" id="activity-title">Activity</h2></div>
        ${history.length ? `<ol class="contact-timeline__list">${history.map(activityItem).join("")}</ol>` :
          emptyState("No activity yet", "Add a note to keep a record of your next conversation.")}
      </section>
      <div class="contact-record__side">
        <section class="contact-record__panel" aria-labelledby="facts-title">
          <h2 class="contact-record__heading" id="facts-title">Contact details</h2>
          <dl class="contact-record__facts">
            ${fact("Email", linkedFact(person.email, "mailto"), "mail")}
            ${fact("Phone", linkedFact(person.phone, "tel"), "phone")}
            ${fact("Company", escapeHtml(person.company || "—"), "building")}
            ${fact("Owner", escapeHtml(owner(person.owner).name), "users")}
          </dl>
        </section>
        <section class="contact-record__panel" aria-labelledby="deals-title">
          <h2 class="contact-record__heading" id="deals-title">Related deals</h2>
          <div class="contact-record__deals">
            ${associated.length ? associated.map(deal => `<button class="contact-record__deal" type="button" data-action="edit-deal" data-deal="${escapeHtml(deal.id)}">
              <span><span class="contact-record__deal-name">${escapeHtml(deal.name)}</span>${status(deal.stage, true)}</span>
              <span class="contact-record__deal-value ui-number">${amount(deal.amount)}</span>
            </button>`).join("") : '<p class="contact-record__none">No deals linked yet.</p>'}
            <div><button class="ui-button ui-button--plain" type="button" data-action="new-deal" data-contact="${escapeHtml(person.id)}">${icon("plus", true)} Add deal</button></div>
          </div>
        </section>
      </div>
    </div>`;
}

function activityItem(item) {
  return `<li class="contact-timeline__item">
    <span class="contact-timeline__marker${item.type === "note" ? "" : ` contact-timeline__marker--${item.type}`}">${icon(activityIcons[item.type])}</span>
    <div class="contact-timeline__entry">
      <h3 class="contact-timeline__title">${escapeHtml(item.title)}</h3>
      <p class="contact-timeline__meta">${escapeHtml(owner(item.owner).name)} · <time datetime="${escapeHtml(item.date)}">${dateText(item.date, true)}</time></p>
      ${item.body ? `<p class="contact-timeline__text">${escapeHtml(item.body)}</p>` : ""}
    </div>
  </li>`;
}

function renderRoute(focus = false) {
  const [, contactId] = location.hash.match(/^#contacts\/(.+)$/) || [];
  const section = location.hash === "#contacts" || contactId ? "contacts" : "pipeline";
  const person = contactId ? getContact(decodeRouteId(contactId)) : null;
  route = { section, contactId: person?.id, detail: Boolean(contactId) };

  for (const link of navigation) {
    const active = link.dataset.nav === section;
    link.classList.toggle("is-current", active);
    if (active) link.setAttribute("aria-current", contactId ? "location" : "page");
    else link.removeAttribute("aria-current");
  }

  const label = section === "pipeline" ? "Pipeline" : "Contacts";
  const title = section === "pipeline" ? "Deals pipeline" : person?.name || (contactId ? "Contact unavailable" : "Contacts");
  breadcrumb.innerHTML = `<span>Sales workspace</span>${icon("chevron", true)}${contactId ?
    `<a class="crm-topbar__crumb" href="#contacts">Contacts</a>${icon("chevron", true)}` : ""}
    <span class="crm-topbar__current" aria-current="page">${escapeHtml(contactId ? title : label)}</span>`;
  document.title = `${title} · Keel`;
  workspace.innerHTML = section === "pipeline" ? pipelineView() : contactId ? contactView(person) : directoryView();
  if (section === "pipeline") refreshBoard();
  else if (!contactId) refreshDirectory();

  if (focus) {
    workspace.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function decodeRouteId(id) {
  try {
    return decodeURIComponent(id);
  } catch {
    return "";
  }
}

function field(label, name, value = "", attributes = "") {
  return `<label class="ui-field"><span class="ui-field__label">${label}</span>
    <input class="ui-field__control" name="${name}" value="${escapeHtml(value)}" ${attributes}>
  </label>`;
}

function selectField(label, name, options, required = false) {
  return `<label class="ui-field"><span class="ui-field__label" id="field-${name}-label">${label}</span>
    <select class="ui-field__control" name="${name}" aria-labelledby="field-${name}-label"${required ? " required" : ""}>${options}</select>
  </label>`;
}

function formView(kind, fields, action, id = "") {
  return `<form class="ui-modal__form" data-form="${kind}" data-record="${escapeHtml(id)}">
    ${fields}
    <p class="ui-field__error" id="form-error" role="alert" hidden></p>
    <div class="ui-modal__actions">
      <button class="ui-button" type="button" data-action="close-modal">Cancel</button>
      <button class="ui-button ui-button--primary" type="submit">${action}</button>
    </div>
  </form>`;
}

function showModal(title, body, trigger, useMotion, focusSearch = false) {
  if (!modal.open) modalTrigger = trigger || document.activeElement;
  modalContent.innerHTML = `<header class="ui-modal__header">
    <h2 class="ui-modal__title" id="modal-title">${title}</h2>
    <button class="ui-button ui-button--icon" type="button" data-action="close-modal" aria-label="Close dialog">${icon("x")}</button>
  </header>${body}`;
  if (!modal.open) {
    modal.classList.toggle("is-pointer-open", Boolean(useMotion));
    modal.showModal();
    if (useMotion && trigger) {
      const anchor = trigger.getBoundingClientRect();
      const dialog = modal.getBoundingClientRect();
      const x = Math.max(0, Math.min(dialog.width, anchor.x + anchor.width / 2 - dialog.x));
      const y = Math.max(0, Math.min(dialog.height, anchor.y + anchor.height / 2 - dialog.y));
      modal.style.setProperty("--modal-origin", `${x}px ${y}px`);
    }
  }
  if (focusSearch || !matchMedia("(pointer: coarse)").matches) {
    modalContent.querySelector("input, textarea")?.focus();
  } else {
    modalContent.querySelector("button").focus();
  }
}

function openContact(person, trigger, pointer) {
  const contact = person || {};
  const fields = `
    ${field("Full name", "name", contact.name, 'required maxlength="120" autocomplete="name"')}
    <div class="ui-modal__row">
      ${field("Company", "company", contact.company, 'maxlength="120" autocomplete="organization"')}
      ${field("Job title", "role", contact.role, 'maxlength="120" autocomplete="organization-title"')}
    </div>
    <div class="ui-modal__row">
      ${field("Email", "email", contact.email, 'type="email" maxlength="160" autocomplete="email"')}
      ${field("Phone", "phone", contact.phone, 'type="tel" maxlength="40" autocomplete="tel"')}
    </div>
    <div class="ui-modal__row">
      ${selectField("Status", "status", Object.entries(statuses).map(([id, label]) => option(id, label, contact.status)).join(""))}
      ${selectField("Owner", "owner", ownerOptions(contact.owner))}
    </div>`;
  showModal(person ? "Edit contact" : "New contact",
    formView("contact", fields, person ? "Save contact" : "Create contact", contact.id), trigger, pointer);
}

function openDeal(deal, trigger, pointer) {
  const current = deal || {};
  const linked = current.contact || trigger?.dataset.contact || "";
  const stage = current.stage || trigger?.dataset.stage || "lead";
  const currentOwner = current.owner || (route.section === "pipeline" ? pipelineOwner : getContact(linked)?.owner) || owners[0].id;
  const contactOptions = [option("", "Choose a contact", linked), ...data.contacts.map(person => option(
    person.id, [person.name, person.company].filter(Boolean).join(" · "), linked))].join("");
  const stageOptions = stages.map(item => option(item.id, item.name, stage)).join("");
  const viewContact = current.contact && getContact(current.contact) ? `<div class="ui-modal__actions ui-modal__actions--start">
    <a class="ui-button ui-button--plain" href="${contactPath(current.contact)}" data-action="open-contact">
      View contact ${icon("arrow-up-right", true)}
    </a>
  </div>` : "";
  const fields = `${field("Deal name", "name", current.name, 'required maxlength="120"')}
    ${selectField("Contact", "contact", contactOptions, true)}
    <div class="ui-modal__row">
      ${field("Value (USD)", "amount", current.amount, 'required type="number" min="0" max="9999999999" step="0.01" inputmode="decimal"')}
      ${selectField("Stage", "stage", stageOptions)}
    </div>
    <div class="ui-modal__row">
      ${field("Close date", "date", current.date, 'type="date" min="1900-01-01" max="9999-12-31"')}
      ${selectField("Owner", "owner", ownerOptions(currentOwner))}
    </div>${viewContact}`;
  showModal(deal ? "Edit deal" : "New deal",
    formView("deal", fields, deal ? "Save deal" : "Create deal", current.id), trigger, pointer);
}

function openNote(trigger, pointer) {
  const fields = `${field("Title", "name", "", 'required maxlength="120"')}
    <label class="ui-field"><span class="ui-field__label">Note</span>
      <textarea class="ui-field__control ui-field__control--area" name="note" required maxlength="4000" rows="4"></textarea>
    </label>`;
  showModal("Add activity note", formView("note", fields, "Save note", route.contactId), trigger, pointer);
}

function openSearch(trigger, pointer) {
  showModal("Search workspace", `${searchField("workspace-query", "Search contacts and deals", "Search contacts and deals…")}
    <div class="ui-modal__results" id="search-results"></div>`, trigger, pointer, true);
  refreshSearch("");
}

function refreshSearch(query) {
  const normalized = query.trim().toLocaleLowerCase();
  const matches = data.contacts.filter(person => matchesQuery(normalized, person.name, person.company, person.email)).slice(0, normalized ? 5 : 3);
  const deals = data.deals.filter(deal => matchesQuery(normalized, deal.name, getContact(deal.contact)?.company || "")).slice(0, normalized ? 5 : 3);
  document.querySelector("#search-results").innerHTML = matches.length || deals.length ?
    matches.map(person => `<a class="ui-modal__result" href="${contactPath(person.id)}" data-action="open-contact">
      ${avatar(person)}
      <span><span class="ui-modal__result-name">${escapeHtml(person.name)}</span>
      <span class="ui-modal__result-meta">${escapeHtml(person.company || "Contact")}</span></span>${icon("chevron", true)}
    </a>`).join("") + deals.map(deal => `<button class="ui-modal__result" type="button" data-action="edit-deal" data-deal="${escapeHtml(deal.id)}">
      ${icon("briefcase")}
      <span><span class="ui-modal__result-name">${escapeHtml(deal.name)}</span>
      <span class="ui-modal__result-meta">Deal · ${amount(deal.amount)}</span></span>${icon("chevron", true)}
    </button>`).join("") : emptyState("No matching records", "Try a contact, company, or deal name.");
}

function generateId() {
  return crypto.getRandomValues(new Uint32Array(4)).join("-");
}

function logActivity(contactId, type, title, body, ownerId) {
  const contact = getContact(contactId);
  if (!contact) return;
  const date = today();
  contact.last = date;
  data.activities.unshift({ contact: contactId, type, title, body, owner: ownerId, date });
}

function refreshAfterSave() {
  if (route.section === "pipeline") {
    refreshBoard();
  } else if (!route.detail) {
    refreshDirectory();
  } else {
    renderRoute();
  }
}

function saveContact(values, id) {
  const existing = getContact(id);
  if (existing) {
    Object.assign(existing, values);
    commit("Contact updated.");
    refreshAfterSave();
    return;
  }
  const person = {
    ...values, id: generateId(), last: today(),
    tone: owners[data.contacts.length % owners.length].tone
  };
  data.contacts.unshift(person);
  commit("Contact created.");
  location.hash = contactPath(person.id);
}

function saveDeal(values, id) {
  const existing = getDeal(id);
  const deal = { ...values, amount: Number(values.amount) };
  if (deal.stage === "won" && !deal.date) deal.date = today();
  const stageName = stages.find(stage => stage.id === deal.stage).name;
  if (!existing) {
    data.deals.push({ ...deal, id: generateId() });
    logActivity(deal.contact, "deal", `${deal.name} added to the pipeline`, "", deal.owner);
  } else {
    if (existing.stage !== deal.stage) {
      logActivity(deal.contact, "deal", `${deal.name} moved to ${stageName}`, "", deal.owner);
    } else if (existing.contact !== deal.contact) {
      logActivity(deal.contact, "deal", `${deal.name} linked to this contact`, "", deal.owner);
    }
    Object.assign(existing, deal);
  }
  commit(existing ? "Deal updated." : "Deal created.");
  refreshAfterSave();
}

function moveDeal(id, stageId) {
  const deal = getDeal(id);
  const stage = stages.find(item => item.id === stageId);
  if (!deal || !stage || deal.stage === stage.id) return;
  deal.stage = stage.id;
  if (stage.id === "won" && !deal.date) deal.date = today();
  logActivity(deal.contact, "deal", `${deal.name} moved to ${stage.name}`, "", deal.owner);
  commit(`Deal moved to ${stage.name}.`);
  refreshBoard();
}

document.addEventListener("click", event => {
  const skip = event.target.closest(".crm-shell__skip");
  if (skip) {
    event.preventDefault();
    workspace.focus();
    return;
  }
  const trigger = event.target.closest("[data-action]");
  if (!trigger) return;
  const pointer = event.detail > 0;
  switch (trigger.dataset.action) {
    case "new-contact": openContact(null, trigger, pointer); break;
    case "edit-contact": openContact(getContact(route.contactId), trigger, pointer); break;
    case "new-deal": openDeal(null, trigger, pointer); break;
    case "edit-deal": openDeal(getDeal(trigger.dataset.deal), trigger, pointer); break;
    case "add-note": openNote(trigger, pointer); break;
    case "search": openSearch(trigger, pointer); break;
    case "close-modal": modal.close(); break;
    case "open-contact": modal.close(); break;
    case "sort-contacts":
      contactFilters.sort = contactFilters.sort === 1 ? -1 : 1;
      refreshDirectory();
      break;
  }
});

document.addEventListener("input", event => {
  if (event.target.id === "contact-query") {
    contactFilters.query = event.target.value;
    refreshDirectory();
  } else if (event.target.id === "workspace-query") {
    refreshSearch(event.target.value);
  }
  if (modal.open && event.target.hasAttribute("aria-invalid")) {
    const error = document.querySelector("#form-error");
    event.target.removeAttribute("aria-invalid");
    event.target.removeAttribute("aria-describedby");
    event.target.classList.remove("is-invalid");
    if (error) error.hidden = true;
  }
});

document.addEventListener("change", event => {
  const filter = event.target.dataset.filter;
  if (filter === "pipeline-owner") {
    pipelineOwner = event.target.value;
    refreshBoard();
  } else if (filter === "contact-status" || filter === "contact-owner") {
    contactFilters[filter === "contact-status" ? "status" : "owner"] = event.target.value;
    refreshDirectory();
  }
});

modal.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  const values = Object.fromEntries(Array.from(new FormData(form), ([key, value]) => [key, value.trim()]));
  const kind = form.dataset.form;
  const invalidField = !values.name ? "name" : kind === "note" && !values.note ? "note" : "";
  if (invalidField) {
    const error = document.querySelector("#form-error");
    error.textContent = invalidField === "note" ? "Enter a note before saving." :
      kind === "note" ? "Enter a title for this note." : `Enter a name for this ${kind}.`;
    error.hidden = false;
    const input = form.elements[invalidField];
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "form-error");
    input.classList.add("is-invalid");
    input.focus();
    return;
  }

  const id = form.dataset.record;
  modal.close();
  if (kind === "contact") saveContact(values, id);
  else if (kind === "deal") saveDeal(values, id);
  else {
    logActivity(id, "note", values.name, values.note, owners[0].id);
    commit("Note added.");
    refreshAfterSave();
  }
});

modal.addEventListener("close", () => {
  modal.classList.remove("is-pointer-open");
  modal.style.removeProperty("--modal-origin");
  if (modalTrigger?.isConnected) modalTrigger.focus({ preventScroll: true });
  else {
    const replacement = Array.from(workspace.querySelectorAll("[data-action]")).find(button =>
      button.dataset.action === modalTrigger?.dataset.action &&
      button.dataset.deal === modalTrigger?.dataset.deal &&
      button.dataset.stage === modalTrigger?.dataset.stage);
    (replacement || workspace.querySelector("h1"))?.focus({ preventScroll: true });
  }
  modalTrigger = null;
});

document.addEventListener("keydown", event => {
  if ((mac ? event.metaKey : event.ctrlKey) && event.key.toLowerCase() === "k" && !modal.open) {
    event.preventDefault();
    openSearch(document.querySelector('[data-action="search"]'), false);
  }
});

workspace.addEventListener("dragstart", event => {
  const card = event.target.closest(".pipeline-card");
  if (!card) return;
  draggedDealId = card.dataset.deal;
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", draggedDealId);
  card.classList.add("is-dragging");
  card.setAttribute("aria-description", "Moving deal");
});

workspace.addEventListener("dragover", event => {
  const lane = event.target.closest("[data-lane]");
  if (!lane || !draggedDealId) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  const previous = workspace.querySelector(".is-over");
  if (previous && previous !== lane) clearDropTarget(previous);
  lane.classList.add("is-over");
  lane.setAttribute("aria-description", "Drop to move deal here");
});

workspace.addEventListener("dragleave", event => {
  const lane = event.target.closest("[data-lane]");
  if (lane && !lane.contains(event.relatedTarget)) clearDropTarget(lane);
});

workspace.addEventListener("dragend", clearDrag);
workspace.addEventListener("drop", event => {
  const lane = event.target.closest("[data-lane]");
  if (!lane || !draggedDealId) return;
  event.preventDefault();
  const id = draggedDealId;
  clearDrag();
  moveDeal(id, lane.dataset.lane);
});

function clearDropTarget(lane) {
  lane.classList.remove("is-over");
  lane.removeAttribute("aria-description");
}

function clearDrag() {
  const lane = workspace.querySelector(".is-over");
  if (lane) clearDropTarget(lane);
  const card = workspace.querySelector(".is-dragging");
  if (card) {
    card.classList.remove("is-dragging");
    card.removeAttribute("aria-description");
  }
  draggedDealId = null;
}

window.addEventListener("hashchange", () => {
  if (modal.open) modal.close();
  renderRoute(true);
});

renderRoute();

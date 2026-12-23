"use strict";

const icons = {
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
  briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16M3 12h18"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  back: '<path d="m12 19-7-7 7-7M5 12h14"/>',
  sort: '<path d="m8 9 4-4 4 4m-8 6 4 4 4-4"/>',
  down: '<path d="M12 5v14m-5-5 5 5 5-5"/>',
  up: '<path d="M12 19V5m-5 5 5-5 5 5"/>',
  filter: '<path d="M4 7h16M7 12h10m-7 5h4"/><circle cx="8" cy="7" r="1.5" fill="currentColor" stroke="none"/><circle cx="14" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  more: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  badge: '<path d="m12 2 2.5 2 3.2.2 1.3 3 2.7 1.8-.8 3.1.8 3.1-2.7 1.8-1.3 3-3.2.2-2.5 2-2.5-2-3.2-.2-1.3-3-2.7-1.8.8-3.1-.8-3.1L5 7.2l1.3-3L9.5 4z"/><path d="m8.5 12 2.3 2.3 4.7-5"/>',
  dollar: '<path d="M12 2v20m5-15H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  chart: '<path d="M3 3v18h18M8 15l4-5 4 2 5-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2z"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M10 21v-4h4v4"/>',
  note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-12Zm0 0v6h6M8 13h8m-8 4h6"/>',
  edit: '<path d="m14 5 5 5M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};

const main = document.querySelector("#main");
const nav = document.querySelector("#navigation");
const topbar = document.querySelector("#topbar");
const dialog = document.querySelector("#dialog");
const toast = document.querySelector("#toast");
const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
const pageSize = 6;
const storageKey = "bloom-crm-demo-v1";
const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  trailingZeroDisplay: "stripIfInteger",
});
const fullDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const records = loadRecords();
const directory = {
  search: "",
  status: "",
  sort: "updated",
  direction: "descending",
  page: 1,
  selected: new Set(),
};
let toastTimer;
let draggedDeal = "";

function icon(name) {
  return `<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function dateLabel(value, short = false) {
  const date = new Date(`${value}T00:00:00Z`);
  return value && !Number.isNaN(date.getTime()) ? (short ? shortDate : fullDate).format(date) : "—";
}

function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part) => String(part).padStart(2, "0")).join("-");
}

function newId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && [saved.contacts, saved.deals, saved.activity].every(Array.isArray)) {
      return saved;
    }
  } catch {
    // The demo can still be used when storage is unavailable.
  }
  return { contacts: contactsSeed, deals: dealsSeed, activity: activitySeed };
}

function save(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(records));
  } catch {
    message += " Saved for this session only.";
  }
  toast.innerHTML = `${icon("check")}<span>${escapeHtml(message)}</span>`;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3300);
}

function contactById(id) {
  return records.contacts.find((contact) => contact.id === id);
}

function dealById(id) {
  return records.deals.find((deal) => deal.id === id);
}

function contactHref(id) {
  return `#contact/${encodeURIComponent(id)}`;
}

function avatar(contact) {
  const initials = contact.name.split(/\s+/).slice(0, 2).map((word) => [...word][0]).join("").toUpperCase();
  return `<span class="avatar tone-${contact.tone}" aria-hidden="true">${escapeHtml(initials)}</span>`;
}

function pill(label, tone, dot = true) {
  return `<span class="pill tone-${tone}">${dot ? '<span class="dot"></span>' : ""}${escapeHtml(label)}</span>`;
}

function button(label, name, action, { primary = false, data = "" } = {}) {
  return `<button type="button" class="button${primary ? " button-primary" : ""}" data-action="${action}" ${data}>${name ? icon(name) : ""}${label}</button>`;
}

function iconButton(label, name, action, attributes = "") {
  return `<button type="button" class="icon-button" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" data-action="${action}" ${attributes}>${icon(name)}</button>`;
}

function metric(name, number, nameOfIcon, tone) {
  return `<div class="metric"><span class="metric-icon tone-${tone}">${icon(nameOfIcon)}</span>
    <div><div class="metric-title">${name}</div><div class="metric-value">${number}</div></div></div>`;
}

function currentRoute() {
  const [page, id] = location.hash.slice(1).split("/");
  if (page === "contact" && id) {
    try { return { page, id: decodeURIComponent(id) }; } catch { return { page }; }
  }
  return { page: page === "deals" ? "deals" : "contacts" };
}

function render(focusMain = false) {
  const { page, id } = currentRoute();
  const contact = page === "contact" ? contactById(id) : undefined;
  const section = page === "deals" ? "Deals pipeline" : "Contacts";
  const title = page === "contact" ? contact?.name ?? "Contact not found" : section;

  document.title = `${title} · Bloom CRM`;
  nav.innerHTML = [
    ["contacts", "Contacts", "users", page !== "deals"],
    ["deals", "Deals pipeline", "board", page === "deals"],
  ].map(([href, label, name, active]) => `
    <a class="nav-link" href="#${href}" ${active ? 'aria-current="page"' : ""}>
      ${icon(name)}<span>${label}</span><span class="nav-indicator" aria-hidden="true"></span>
    </a>`).join("");

  topbar.innerHTML = `
    <div class="crumbs" aria-label="Breadcrumb"><span>Workspace</span>${icon("right")}
      ${page === "contact" ? `<a href="#contacts">Contacts</a>${icon("right")}` : ""}
      <span aria-current="page">${escapeHtml(title)}</span>
    </div>
    <button class="top-search" type="button" data-action="global-search">${icon("search")}<span>Search</span><kbd>${shortcut}</kbd></button>`;

  if (page === "deals") {
    renderDeals();
  } else if (page === "contact") {
    renderContact(contact);
  } else {
    renderContacts();
  }

  if (focusMain) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

function renderContacts() {
  const customers = records.contacts.filter(({ status }) => status === "Customer").length;
  const inProgress = records.contacts.filter(({ status }) => status === "In progress").length;
  main.innerHTML = `
    <section class="hero" aria-labelledby="page-title">
      <div class="hero-copy">
        <h1 id="page-title">Contacts</h1>
        <p>Keep track of the people behind your deals.</p>
        ${button("Add contact", "plus", "add-contact", { primary: true })}
      </div>
      <img class="hero-art" src="assets/contacts-art.webp" alt="" width="760" height="385">
    </section>
    <section class="metrics" aria-label="Contact summary">
      ${metric("Total contacts", records.contacts.length, "users", "lavender")}
      ${metric("In progress", inProgress, "clock", "amber")}
      ${metric("Customers", customers, "badge", "green")}
    </section>
    <section class="directory" aria-labelledby="directory-title">
      <div class="section-bar">
        <div class="section-title"><h2 id="directory-title">Contact directory</h2><span class="count" id="directory-count"></span></div>
        <div class="tools">
          <label class="search-field">${icon("search")}<input type="search" aria-label="Search contacts" placeholder="Search contacts…" id="contact-search" value="${escapeHtml(directory.search)}"></label>
          <div id="filter-control">${filterControl()}</div>
        </div>
      </div>
      <div class="table-card" id="table-card"></div>
    </section>`;
  renderTable();
}

function filterControl() {
  const options = ["", ...Object.keys(statuses)];
  return `<details class="popover">
    <summary class="button${directory.status ? " is-filtered" : ""}" aria-label="Filter contacts by status">${icon("filter")}${directory.status || "Filter"}</summary>
    <div class="popover-menu">${options.map((status) => `
      <button type="button" class="menu-item" data-action="filter-status" data-status="${status}" aria-pressed="${status === directory.status}">
        ${status || "All statuses"}${status === directory.status ? icon("check") : ""}
      </button>`).join("")}</div></details>`;
}

function filteredContacts() {
  const search = directory.search.trim().toLowerCase();
  const direction = directory.direction === "ascending" ? 1 : -1;
  return records.contacts.filter(({ name, company, email, role, status }) =>
    (!directory.status || status === directory.status) &&
    [name, company, email, role].some((entry) => entry.toLowerCase().includes(search))
  ).sort((a, b) => direction * a[directory.sort].localeCompare(b[directory.sort]));
}

function sortHeader(label, field, style) {
  const active = directory.sort === field;
  const arrow = active ? (directory.direction === "ascending" ? "up" : "down") : "sort";
  return `<th scope="col" class="${style}" ${active ? `aria-sort="${directory.direction}"` : ""}>
    <button type="button" class="sort-button" data-action="sort" data-field="${field}" data-focus="sort-${field}">${label}${icon(arrow)}</button></th>`;
}

function contactRow(contact) {
  const id = escapeHtml(contact.id);
  const name = escapeHtml(contact.name);
  const href = contactHref(contact.id);
  const selected = directory.selected.has(contact.id);
  return `<tr data-contact-row="${id}"${selected ? ' class="is-selected"' : ""}>
    <td class="check-col"><input type="checkbox" aria-label="Select ${name}" data-select="${id}" data-focus="check-${id}" ${selected ? "checked" : ""}></td>
    <td><a class="person-cell" href="${href}">
      ${avatar(contact)}<span class="person-meta"><strong>${name}</strong>${contact.role ? `<small>${escapeHtml(contact.role)}</small>` : ""}</span></a></td>
    <td class="company-cell"><span class="truncate" title="${escapeHtml(contact.company)}">${escapeHtml(contact.company || "—")}</span></td>
    <td class="email-cell"><span class="truncate" title="${escapeHtml(contact.email)}">${escapeHtml(contact.email || "—")}</span></td>
    <td>${pill(contact.status, statuses[contact.status])}</td>
    <td class="date-cell">${dateLabel(contact.updated)}</td>
    <td class="action-col"><details class="popover">
      <summary class="icon-button" aria-label="Actions for ${name}">${icon("more")}</summary>
      <div class="popover-menu">
        <a class="menu-item" href="${href}">View contact${icon("right")}</a>
        <button class="menu-item" type="button" data-action="edit-contact" data-id="${id}">Edit contact${icon("edit")}</button>
      </div>
    </details></td>
  </tr>`;
}

function renderTable(focusKey) {
  const matching = filteredContacts();
  const pages = Math.max(1, Math.ceil(matching.length / pageSize));
  directory.page = Math.min(directory.page, pages);
  const start = (directory.page - 1) * pageSize;
  const visible = matching.slice(start, start + pageSize);
  const allSelected = Boolean(visible.length && visible.every(({ id }) => directory.selected.has(id)));
  const someSelected = visible.some(({ id }) => directory.selected.has(id));

  document.querySelector("#directory-count").textContent = matching.length;
  const tableCard = document.querySelector("#table-card");
  tableCard.innerHTML = `${directory.selected.size ? selectionBar() : ""}
    <table class="contact-table" aria-labelledby="directory-title">
      <thead><tr>
        <th class="check-col" scope="col"><input type="checkbox" aria-label="Select contacts on this page" id="select-page" data-focus="select-page" ${allSelected ? "checked" : ""} ${visible.length ? "" : "disabled"}></th>
        ${sortHeader("Name", "name", "name-col")}
        <th class="company-col" scope="col">Company</th>
        <th class="email-col" scope="col">Email</th>
        <th class="status-col" scope="col">Status</th>
        ${sortHeader("Last activity", "updated", "date-col")}
        <th scope="col" class="action-col" aria-label="Contact actions"></th>
      </tr></thead>
      <tbody>${visible.length ? visible.map(contactRow).join("") :
        '<tr><td colspan="7" class="empty"><strong>No contacts found</strong>Try a different search or status.</td></tr>'}</tbody>
    </table>
    <div class="table-footer">
      <span aria-live="polite">${matching.length ? `Showing ${start + 1}–${start + visible.length} of ${matching.length} contacts` : "0 contacts"}</span>
      <div class="pagination" aria-label="Contact pages">
        ${iconButton("Previous page", "left", "previous-page", `data-focus="previous-page" ${directory.page <= 1 ? "disabled" : ""}`)}
        <span class="page-number">Page ${directory.page} of ${pages}</span>
        ${iconButton("Next page", "right", "next-page", `data-focus="next-page" ${directory.page >= pages ? "disabled" : ""}`)}
      </div>
    </div>`;
  document.querySelector("#select-page").indeterminate = someSelected && !allSelected;
  if (focusKey) {
    const target = tableCard.querySelector(`[data-focus="${CSS.escape(focusKey)}"]`);
    const fallback = tableCard.querySelector(".pagination button:enabled") ?? document.querySelector("#contact-search");
    (target && !target.disabled ? target : fallback).focus({ preventScroll: true });
  }
}

function selectionBar() {
  return `<div class="selection-bar">
    <strong>${directory.selected.size} selected</strong>
    <details class="popover"><summary class="button">Set status</summary>
      <div class="popover-menu">${Object.keys(statuses).map((status) =>
        `<button class="menu-item" type="button" data-action="bulk-status" data-status="${status}">${status}</button>`).join("")}</div></details>
    ${button("Clear selection", "", "clear-selection")}
  </div>`;
}

function sumDeals(deals) {
  return deals.reduce((total, deal) => total + deal.value, 0);
}

function renderDeals() {
  const open = records.deals.filter(({ stage }) => stage !== "Won");
  const won = records.deals.filter(({ stage }) => stage === "Won");
  main.innerHTML = `
    <section class="page-heading">
      <div><h1>Deals pipeline</h1><p>Open a deal to edit its details or change its stage.</p></div>
      ${button("New deal", "plus", "add-deal", { primary: true })}
    </section>
    <section class="metrics" aria-label="Pipeline summary">
      ${metric("Open deals", open.length, "briefcase", "lavender")}
      ${metric("Open pipeline", currency.format(sumDeals(open)), "chart", "blue")}
      ${metric("Closed won", currency.format(sumDeals(won)), "badge", "green")}
    </section>
    <section class="board" aria-label="Deals by stage">
      ${Object.entries(stages).map(([stage, tone]) => renderLane(stage, tone)).join("")}
    </section>`;
}

function renderLane(stage, tone) {
  const deals = records.deals.filter((deal) => deal.stage === stage);
  return `<section class="lane lane-${tone}" data-stage="${stage}" aria-label="${stage} deals">
    <div class="lane-header">
      <div><div class="lane-name"><h2>${stage}</h2>${pill(deals.length, tone, false)}</div>
      <div class="lane-total">${currency.format(sumDeals(deals))}</div></div>
      ${iconButton(`Add a deal to ${stage}`, "plus", "add-deal", `data-stage="${stage}"`)}
    </div>
    <div class="lane-cards">${deals.length ? deals.map(dealCard).join("") : '<p class="empty">No deals in this stage.</p>'}</div>
  </section>`;
}

function dealCard(deal) {
  const contact = contactById(deal.contactId);
  const company = contact?.company || contact?.name || "No contact";
  return `<button type="button" class="deal-card" draggable="true" data-action="edit-deal" data-deal-id="${escapeHtml(deal.id)}">
    <span class="deal-company"><span class="company-mark tone-${contact?.tone ?? "lavender"}" aria-hidden="true">${escapeHtml([...company][0].toUpperCase())}</span><span class="truncate">${escapeHtml(company)}</span></span>
    <strong class="deal-title">${escapeHtml(deal.title)}</strong>
    <span class="deal-contact">${escapeHtml(contact?.name ?? "Unassigned")}</span>
    <span class="deal-meta"><strong>${currency.format(deal.value)}</strong>
      <span title="${deal.stage === "Won" ? "Closed" : "Expected close"} ${dateLabel(deal.close)}">${icon("calendar")}${dateLabel(deal.close, true)}</span>
    </span>
  </button>`;
}

function renderContact(contact) {
  const back = `<a class="back-link" href="#contacts">${icon("back")}All contacts</a>`;
  if (!contact) {
    main.innerHTML = `${back}<section class="panel empty"><h1>Contact not found</h1></section>`;
    return;
  }
  const id = escapeHtml(contact.id);
  const deals = records.deals.filter(({ contactId }) => contactId === contact.id);
  const activity = records.activity.filter(({ contactId }) => contactId === contact.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  main.innerHTML = `${back}
    <section class="page-heading contact-heading">
      <div class="contact-identity">
        ${avatar(contact)}
        <div>${pill(contact.status, statuses[contact.status])}
          <h1>${escapeHtml(contact.name)}</h1>
          ${contact.role || contact.company ? `<p>${[contact.role, contact.company].filter(Boolean).map(escapeHtml).join(" · ")}</p>` : ""}
        </div>
      </div>
      <div class="heading-actions">
        ${button("Edit contact", "edit", "edit-contact", { data: `data-id="${id}"` })}
        ${button("Log activity", "plus", "log-activity", { primary: true, data: `data-id="${id}"` })}
      </div>
    </section>
    <div class="detail-grid">
      <section class="panel" aria-labelledby="activity-title">
        <div class="panel-header"><h2 id="activity-title">Activity timeline</h2></div>
        ${activity.length ? `<ol class="timeline">${activity.map(activityItem).join("")}</ol>` :
          '<div class="empty"><strong>No activity yet</strong>Log a note, email, call, or meeting.</div>'}
      </section>
      <div class="detail-side">
        <section class="panel" aria-labelledby="detail-title">
          <div class="panel-header"><h2 id="detail-title">Contact details</h2></div>
          <dl class="details-list">
            ${detailItem("Email", contact.email, "mail", "mailto:")}
            ${detailItem("Phone", contact.phone, "phone", "tel:")}
            ${detailItem("Company", contact.company, "building")}
            ${detailItem("Location", contact.location, "pin")}
          </dl>
        </section>
        <section class="panel" aria-labelledby="related-title">
          <div class="panel-header"><h2 id="related-title">Related deals</h2><span class="count">${deals.length}</span></div>
          ${deals.length ? `<div class="related-list">${deals.map(relatedDeal).join("")}</div>` :
            '<p class="empty">No related deals yet.</p>'}
        </section>
      </div>
    </div>`;
}

function detailItem(label, value, name, protocol) {
  const displayValue = value && protocol ?
    `<a href="${protocol}${escapeHtml(encodeURI(value))}">${escapeHtml(value)}</a>` : escapeHtml(value || "—");
  return `<div class="detail-item"><dt>${icon(name)}${label}</dt><dd>${displayValue}</dd></div>`;
}

function activityItem(activity) {
  const [name, tone] = activityTypes[activity.type];
  return `<li class="event"><span class="metric-icon tone-${tone}">${icon(name)}</span>
    <div class="event-body"><div class="event-meta">${activity.type} · <time datetime="${activity.date}">${dateLabel(activity.date)}</time></div>
      <h3>${escapeHtml(activity.title)}</h3>
      ${activity.body ? `<p>${escapeHtml(activity.body)}</p>` : ""}</div></li>`;
}

function relatedDeal(deal) {
  return `<button type="button" class="related-deal" data-action="edit-deal" data-deal-id="${escapeHtml(deal.id)}">
    <span><strong>${escapeHtml(deal.title)}</strong><small>${currency.format(deal.value)}</small></span>
    ${pill(deal.stage, stages[deal.stage])}
  </button>`;
}

function openDialog(title, body) {
  dialog.innerHTML = `
    <div class="dialog-heading"><h2 id="dialog-title">${title}</h2>
      ${iconButton("Close", "close", "close-dialog")}</div>
    ${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector("[autofocus]")?.focus();
}

function formActions(label) {
  return `<div class="dialog-actions">
    ${button("Cancel", "", "close-dialog")}
    <button type="submit" class="button button-primary">${label}</button>
  </div>`;
}

function inputField(label, name, value, { wide = false, type = "text", attributes = "" } = {}) {
  return `<label class="field${wide ? " field-wide" : ""}">${label}
    <input name="${name}" type="${type}" value="${escapeHtml(value)}" ${attributes}>
  </label>`;
}

function selectField(label, name, options, selected, wide = false) {
  return `<div class="field${wide ? " field-wide" : ""}">
    <label for="field-${name}">${label}</label>
    <select id="field-${name}" name="${name}" required>${options.map(([value, text]) =>
      `<option value="${escapeHtml(value)}" ${value === selected ? "selected" : ""}>${escapeHtml(text)}</option>`).join("")}</select>
  </div>`;
}

function choices(list) {
  return Object.keys(list).map((value) => [value, value]);
}

function openContactForm(contact) {
  openDialog(contact ? "Edit contact" : "Add contact", `
    <form class="dialog-form" data-form="contact" data-id="${escapeHtml(contact?.id)}">
      ${inputField("Full name", "name", contact?.name, { wide: true, attributes: "required autofocus maxlength=100" })}
      ${inputField("Company", "company", contact?.company, { attributes: "maxlength=100" })}
      ${inputField("Job title", "role", contact?.role, { attributes: "maxlength=100" })}
      ${inputField("Email", "email", contact?.email, { type: "email", attributes: "maxlength=160" })}
      ${inputField("Phone", "phone", contact?.phone, { type: "tel", attributes: "maxlength=40" })}
      ${inputField("Location", "location", contact?.location, { attributes: "maxlength=100" })}
      ${selectField("Status", "status", choices(statuses), contact?.status ?? "Lead")}
      ${formActions(contact ? "Save changes" : "Add contact")}
    </form>`);
}

function openDealForm(deal, stage) {
  const contacts = [...records.contacts].sort((a, b) => a.name.localeCompare(b.name));
  const contact = deal && contactById(deal.contactId);
  const showContact = contact && currentRoute().id !== contact.id;
  openDialog(deal ? "Edit deal" : "New deal", `
    <form class="dialog-form" data-form="deal" data-id="${escapeHtml(deal?.id)}">
      ${inputField("Deal name", "title", deal?.title, { wide: true, attributes: "required autofocus maxlength=100" })}
      ${selectField("Contact", "contactId", [["", "Choose a contact"], ...contacts.map(({ id, name }) => [id, name])], deal?.contactId ?? "", true)}
      ${selectField("Stage", "stage", choices(stages), deal?.stage ?? stage ?? "Discovery")}
      ${inputField("Value (USD)", "value", deal?.value, { type: "number", attributes: "min=0 max=999999999 step=0.01 required" })}
      ${inputField("Close date", "close", deal?.close, { type: "date" })}
      ${showContact ? `<a class="deal-form-link" href="${contactHref(contact.id)}" data-close-on-click>View ${escapeHtml(contact.name)}${icon("right")}</a>` : ""}
      ${formActions(deal ? "Save changes" : "Add deal")}
    </form>`);
}

function openActivityForm(contact) {
  openDialog("Log activity", `
    <form class="dialog-form" data-form="activity" data-id="${escapeHtml(contact.id)}">
      ${inputField("Title", "title", "", { wide: true, attributes: "required autofocus maxlength=120" })}
      ${selectField("Type", "type", choices(activityTypes), "Note")}
      ${inputField("Date", "date", today(), { type: "date", attributes: "required" })}
      <label class="field field-wide">Details<textarea name="body" maxlength="1800"></textarea></label>
      ${formActions("Save activity")}
    </form>`);
}

function openSearch() {
  openDialog("Search workspace", `
    <div class="global-search">
      <label class="search-field">${icon("search")}<input type="search" id="global-input" aria-label="Search contacts and deals" placeholder="Search contacts and deals…" autofocus></label>
      <div class="search-results" id="search-results" aria-live="polite"></div>
    </div>`);
  renderSearchResults("");
}

function renderSearchResults(value) {
  const query = value.trim().toLowerCase();
  const result = document.querySelector("#search-results");
  if (!query) {
    result.innerHTML = '<p class="empty">Search by name, company, or deal.</p>';
    return;
  }

  const contacts = records.contacts.filter((contact) =>
    [contact.name, contact.company, contact.email].some((entry) => entry.toLowerCase().includes(query))
  ).slice(0, 5);
  const deals = records.deals.filter((deal) => deal.title.toLowerCase().includes(query)).slice(0, 5);

  const contactResults = contacts.map((contact) => `
    <a class="search-result" href="${contactHref(contact.id)}" data-close-on-click>
      ${avatar(contact)}
      <span><strong>${escapeHtml(contact.name)}</strong><small>${escapeHtml(contact.company || "Contact")}</small></span>
      ${icon("right")}
    </a>`).join("");

  const dealResults = deals.map((deal) => `
    <button type="button" class="search-result" data-action="edit-deal" data-deal-id="${escapeHtml(deal.id)}">
      <span class="avatar tone-blue" aria-hidden="true">$</span>
      <span><strong>${escapeHtml(deal.title)}</strong><small>Deal · ${escapeHtml(deal.stage)}</small></span>
      ${icon("right")}
    </button>`).join("");

  result.innerHTML = contactResults + dealResults || '<p class="empty">No matching contacts or deals.</p>';
}

function closePopovers(except) {
  document.querySelectorAll(".popover[open]").forEach((popover) => {
    if (popover !== except) popover.open = false;
  });
}

function applyForm(form) {
  const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
  const labelField = form.elements.name ?? form.elements.title;
  if (!values[labelField.name]) {
    labelField.setCustomValidity("Enter a name or title.");
    labelField.reportValidity();
    return;
  }

  let message;
  let newContact;
  const { id, form: type } = form.dataset;

  if (type === "contact") {
    const contact = contactById(id);
    if (contact) {
      Object.assign(contact, values);
      message = "Contact updated.";
    } else {
      const tones = ["lavender", "peach", "mint", "blue", "pink", "gold"];
      newContact = { ...values, id: newId(), updated: today(), tone: tones[records.contacts.length % tones.length] };
      records.contacts.push(newContact);
      message = "Contact added.";
    }
  } else if (type === "deal") {
    const deal = dealById(id);
    values.value = Number(values.value);
    if (deal) {
      Object.assign(deal, values);
      message = "Deal updated.";
    } else {
      records.deals.push({ ...values, id: newId() });
      message = "Deal added.";
    }
  } else {
    const contact = contactById(id);
    records.activity.unshift({ ...values, contactId: contact.id });
    if (values.date > contact.updated) contact.updated = values.date;
    message = "Activity logged.";
  }

  dialog.close();
  save(message);
  if (newContact) {
    location.hash = contactHref(newContact.id);
  } else {
    render();
    main.focus({ preventScroll: true });
  }
}

function changeFilter(status) {
  directory.status = status;
  directory.page = 1;
  const filter = document.querySelector("#filter-control");
  filter.innerHTML = filterControl();
  filter.querySelector("summary").focus();
  renderTable();
}

function changeSelection(control) {
  const selectedIds = control.id === "select-page" ?
    [...main.querySelectorAll("input[data-select]")].map((input) => input.dataset.select) :
    [control.dataset.select];

  for (const id of selectedIds) {
    if (control.checked) directory.selected.add(id);
    else directory.selected.delete(id);
  }
  renderTable(control.dataset.focus);
}

function bulkStatus(status) {
  for (const contact of records.contacts) {
    if (directory.selected.has(contact.id)) contact.status = status;
  }
  const count = directory.selected.size;
  directory.selected.clear();
  renderContacts();
  document.querySelector("#contact-search").focus({ preventScroll: true });
  save(`${count} ${count === 1 ? "contact" : "contacts"} updated.`);
}

const actions = {
  "add-contact": () => openContactForm(),
  "edit-contact": (target) => openContactForm(contactById(target.dataset.id)),
  "add-deal": (target) => openDealForm(undefined, target.dataset.stage),
  "edit-deal": (target) => openDealForm(dealById(target.dataset.dealId)),
  "log-activity": (target) => openActivityForm(contactById(target.dataset.id)),
  "global-search": openSearch,
  "close-dialog": () => dialog.close(),
  "next-page": () => { directory.page++; renderTable("next-page"); },
  "previous-page": () => { directory.page--; renderTable("previous-page"); },
  "filter-status": (target) => changeFilter(target.dataset.status),
  "bulk-status": (target) => bulkStatus(target.dataset.status),
  "clear-selection": () => { directory.selected.clear(); renderTable("select-page"); },
  sort: (target) => {
    const field = target.dataset.field;
    directory.direction = directory.sort === field && directory.direction === "ascending" ? "descending" : "ascending";
    directory.sort = field;
    directory.page = 1;
    renderTable(target.dataset.focus);
  },
};

document.addEventListener("click", (event) => {
  const target = event.target;
  closePopovers(target.closest(".popover"));
  const command = target.closest("[data-action]");
  if (command) {
    closePopovers();
    actions[command.dataset.action]?.(command);
    return;
  }

  if (target.closest("[data-close-on-click]")) dialog.close();
  if (target.closest(".skip-link")) {
    event.preventDefault();
    main.focus();
  }
  const row = target.closest("[data-contact-row]");
  if (row && !target.closest("a, button, input, details") && !window.getSelection()?.toString()) {
    location.hash = contactHref(row.dataset.contactRow);
  }
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (target.id === "contact-search") {
    directory.search = target.value;
    directory.page = 1;
    renderTable();
  }
  if (target.id === "global-input") renderSearchResults(target.value);
  if (target.form?.dataset.form) target.setCustomValidity("");
});

document.addEventListener("change", (event) => {
  if (event.target.matches("#select-page, [data-select]")) changeSelection(event.target);
});

dialog.addEventListener("submit", (event) => {
  event.preventDefault();
  applyForm(event.target);
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !dialog.open) {
    event.preventDefault();
    openSearch();
  }
  if (event.key === "Escape" && !dialog.open) {
    const active = document.querySelector(".popover[open]");
    if (active) {
      closePopovers();
      active.querySelector("summary").focus();
    }
  }
  if (event.key === "Enter" && event.target.id === "global-input") {
    document.querySelector(".search-result")?.click();
  }
});

main.addEventListener("dragstart", (event) => {
  const card = event.target.closest(".deal-card");
  if (!card) return;
  draggedDeal = card.dataset.dealId;
  event.dataTransfer.setData("text/plain", draggedDeal);
  event.dataTransfer.effectAllowed = "move";
  card.classList.add("is-dragging");
});

main.addEventListener("dragover", (event) => {
  const lane = event.target.closest(".lane");
  if (!lane || !draggedDeal) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  main.querySelectorAll(".lane.is-target").forEach((target) => {
    if (target !== lane) target.classList.remove("is-target");
  });
  lane.classList.add("is-target");
});

main.addEventListener("dragleave", (event) => {
  const lane = event.target.closest(".lane");
  if (lane && !lane.contains(event.relatedTarget)) lane.classList.remove("is-target");
});

function stopDrag() {
  draggedDeal = "";
  main.querySelectorAll(".is-dragging, .is-target").forEach((element) => element.classList.remove("is-dragging", "is-target"));
}

main.addEventListener("dragend", stopDrag);

main.addEventListener("drop", (event) => {
  const lane = event.target.closest(".lane");
  const deal = draggedDeal && dealById(draggedDeal);
  if (!lane || !deal) return;
  event.preventDefault();
  stopDrag();
  if (deal.stage === lane.dataset.stage) return;
  deal.stage = lane.dataset.stage;
  save(`Deal moved to ${deal.stage}.`);
  renderDeals();
});

window.addEventListener("hashchange", () => {
  if (dialog.open) dialog.close();
  render(true);
});

render();

(() => {
  'use strict';

  const { icon, companyMark, avatar, esc } = window.RelayMarks;
  const { owners, stages } = window.RelaySeed;
  const storageKey = 'relay-crm-workspace-v1';
  const byId = id => document.getElementById(id);
  const workspace = document.querySelector('.workspace');
  const rail = byId('workspace-rail');
  const toggle = byId('toggle-nav');
  const scrim = document.querySelector('.mobile-scrim');
  const smallScreen = matchMedia('(max-width: 960px)');
  const dialog = byId('workspace-modal');
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 0 });
  const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
  let desktopNavOpen = true;
  let mobileNavOpen = false;
  let storageUnavailable = false;
  let keyboardInput = false;
  let toastTimer;
  let lastOpener;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && Array.isArray(saved.contacts) && Array.isArray(saved.deals)) {
        saved.pins = Array.isArray(saved.pins) ? saved.pins : [];
        return saved;
      }
    } catch { /* A restricted browser still supports an in-memory workspace. */ }
    return { contacts: window.RelaySeed.contacts, deals: window.RelaySeed.deals, pins: window.RelaySeed.pins };
  }
  const state = load();

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      storageUnavailable = false;
    } catch { storageUnavailable = true; }
    syncNav();
  }

  function shortDate(value) {
    if (!value) return '—';
    const date = new Date(value.length === 10 ? value + 'T12:00:00' : value);
    return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date);
  }
  function go(hash) {
    const destination = hash.startsWith('#') ? hash : '#' + hash;
    if (location.hash === destination) render();
    else location.hash = destination;
  }
  function currentRoute() {
    const parts = location.hash.slice(1).split('/');
    let id = '';
    try { id = decodeURIComponent(parts[1] || ''); } catch { /* Invalid links open the unavailable-contact view. */ }
    const view = ['contact','contacts'].includes(parts[0]) ? parts[0] : 'pipeline';
    return {view, id};
  }

  function updateLayout() {
    const mobile = smallScreen.matches;
    const opened = mobile ? mobileNavOpen : desktopNavOpen;
    rail.hidden = !opened;
    scrim.hidden = !(mobile && opened);
    workspace.classList.toggle('workspace--compact', !mobile && !opened);
    document.querySelector('.workspace__body').inert = mobile && opened;
    document.body.classList.toggle('workspace-lock', (mobile && opened) || dialog.open);
    toggle.setAttribute('aria-expanded', String(opened));
    toggle.setAttribute('aria-label', opened ? 'Close navigation' : 'Open navigation');
  }

  function closeMobileNav(returnFocus = false) {
    if (!mobileNavOpen) return;
    mobileNavOpen = false;
    updateLayout();
    if (returnFocus) toggle.focus();
  }

  function syncNav() {
    const {view, id} = currentRoute();
    const person = state.contacts.find(contact => contact.id === id);
    const contactsSection = view === 'contact' || view === 'contacts';
    document.querySelectorAll('[data-nav]').forEach(link => {
      const active = link.dataset.nav === (contactsSection ? 'contacts' : 'pipeline');
      link.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', view === 'contact' ? 'location' : 'page');
      else link.removeAttribute('aria-current');
    });
    const label = view === 'contact' ? (person?.name || 'Contact') : contactsSection ? 'Contacts' : 'Deals pipeline';
    const slash = '<span class="workspace-crumbs__slash" aria-hidden="true">/</span>';
    byId('breadcrumbs').innerHTML = '<span class="workspace-crumbs__home">Workspace</span>' + slash
      + (view === 'contact' ? '<a class="workspace-crumbs__link" href="#contacts">Contacts</a>' + slash : '')
      + '<span class="workspace-crumbs__current" aria-current="page">' + esc(label) + '</span>';
    document.title = label + ' · Relay';
    byId('pinned-list').innerHTML = state.pins.map(contactId => {
      const contact = state.contacts.find(item => item.id === contactId);
      if (!contact) return '';
      const selected = view === 'contact' && id === contactId;
      return '<a class="pinned-contacts__link' + (selected ? ' is-current' : '') + '" href="#contact/'
        + encodeURIComponent(contactId) + '"' + (selected ? ' aria-current="page"' : '') + '>'
        + avatar(contact.name, 24) + esc(contact.name) + '</a>';
    }).join('') || '<p class="pinned-contacts__empty">Pin a contact for quick access.</p>';
  }

  function render() {
    syncNav();
    const {view, id} = currentRoute();
    if (view === 'contacts') window.Contacts.renderDirectory();
    else if (view === 'contact') window.Contacts.renderProfile(id);
    else window.Pipeline.render();
  }

  function toast(message) {
    clearTimeout(toastTimer);
    const box = byId('workspace-toast');
    box.innerHTML = icon('check', 17) + '<span>' + esc(message)
      + (storageUnavailable ? '. Browser storage is unavailable. Changes last for this session.' : '') + '</span>';
    box.classList.add('is-visible');
    toastTimer = setTimeout(() => box.classList.remove('is-visible'), storageUnavailable ? 6500 : 2600);
  }

  function modal(title, bodyHtml, onOpen) {
    if (!dialog.open) lastOpener = document.activeElement;
    byId('modal-title').textContent = title;
    byId('modal-body').innerHTML = bodyHtml;
    if (matchMedia('(pointer: coarse)').matches) {
      dialog.querySelector('[autofocus]')?.removeAttribute('autofocus');
    }
    dialog.classList.toggle('is-animated', !keyboardInput);
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('workspace-lock');
    onOpen?.(dialog);
  }
  function closeModal() {
    if (!dialog.open) return;
    dialog.close();
    updateLayout();
    if (lastOpener?.isConnected && !lastOpener.closest('[hidden]')) lastOpener.focus({ preventScroll: true });
    lastOpener = null;
  }

  function showTeam() {
    modal('Northstar sales team', '<ul class="team-directory">' + owners.map(person =>
      '<li class="team-directory__member">' + avatar(person.name, 42)
      + '<span class="team-directory__identity"><strong>' + esc(person.name) + '</strong>'
      + '<span class="team-directory__role">' + esc(person.role) + '</span></span></li>'
    ).join('') + '</ul>');
  }

  function showPins() {
    const choices = state.contacts.map(person => '<label class="pin-manager__row">' + avatar(person.name, 26)
      + esc(person.name) + '<input type="checkbox" name="pinned" value="' + esc(person.id) + '"'
      + (state.pins.includes(person.id) ? ' checked' : '') + '></label>').join('');
    modal('Pinned contacts', '<form id="pin-manager"><div class="pin-manager__list">' + choices
      + '</div><div class="pin-manager__actions"><button type="button" class="ui-button" id="pins-cancel">Cancel</button>'
      + '<button type="submit" class="ui-button ui-button--primary">Save pins</button></div></form>', () => {
      byId('pins-cancel').addEventListener('click', closeModal);
      byId('pin-manager').addEventListener('submit', event => {
        event.preventDefault();
        state.pins = new FormData(event.currentTarget).getAll('pinned');
        save();
        closeModal();
        toast('Pinned contacts updated');
      });
    });
  }

  function searchResults(term) {
    const query = term.toLocaleLowerCase().trim();
    const matches = values => values.join(' ').toLocaleLowerCase().includes(query);
    const people = state.contacts.filter(p => matches([p.name, p.company, p.email, p.role]));
    const deals = state.deals.filter(d => matches([d.title, d.company]));
    const limit = query ? Infinity : 3;
    const resultCopy = (title, meta) => '<span class="record-search__copy"><strong>' + esc(title)
      + '</strong><span class="record-search__meta">' + esc(meta) + '</span></span>';
    let result = '';
    if (people.length) result += '<h3 class="record-search__heading">Contacts</h3>' + people.slice(0, limit).map(p =>
      '<a class="record-search__item" href="#contact/' + encodeURIComponent(p.id) + '">' + avatar(p.name, 30)
        + resultCopy(p.name, p.company) + '</a>').join('');
    if (deals.length) result += '<h3 class="record-search__heading">Deals</h3>' + deals.slice(0, limit).map(d =>
      '<button class="record-search__item" type="button" data-search-deal="' + esc(d.id) + '">' + companyMark(d.company, 30)
        + resultCopy(d.title, d.company) + '</button>').join('');
    return result || '<p class="record-search__none" role="status">No matches. Try a contact, company, or deal name.</p>';
  }

  function openSearch() {
    if (mobileNavOpen) closeMobileNav();
    modal('Search workspace', '<label class="record-search__field">' + icon('search', 18)
      + '<input class="record-search__input" id="global-search" type="search" aria-label="Search contacts and deals" placeholder="Search contacts, companies, or deals…" autofocus></label>'
      + '<div class="record-search__results" id="global-results">' + searchResults('') + '</div>', () => {
      const input = byId('global-search');
      const results = byId('global-results');
      input.addEventListener('input', () => { results.innerHTML = searchResults(input.value); });
      input.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') { event.preventDefault(); results.querySelector('a,button')?.focus(); }
        if (event.key === 'Enter') { event.preventDefault(); results.querySelector('a,button')?.click(); }
      });
      results.addEventListener('click', event => {
        const link = event.target.closest('a');
        const deal = event.target.closest('[data-search-deal]');
        if (link) closeModal();
        else if (deal) window.Pipeline.openDeal(deal.dataset.searchDeal);
      });
    });
  }

  window.CRM = {
    state, stages, owners, icon, esc, companyMark, avatar, shortDate,
    money: value => currency.format(Number(value) || 0),
    uid: () => crypto.randomUUID?.() || 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,9),
    save, toast, modal, closeModal, go, render, openDeal: id => window.Pipeline.openDeal(id)
  };
  document.querySelectorAll('[data-icon]').forEach(el => {
    const compact = ['plus', 'chevrons-up-down', 'search'].includes(el.dataset.icon);
    el.innerHTML = icon(el.dataset.icon, compact ? 15 : 18);
  });
  toggle.addEventListener('click', () => {
    if (smallScreen.matches) mobileNavOpen = !mobileNavOpen;
    else desktopNavOpen = !desktopNavOpen;
    updateLayout();
    if (mobileNavOpen) rail.querySelector('a').focus();
  });
  scrim.addEventListener('click', () => closeMobileNav(true));
  byId('close-nav').addEventListener('click', () => closeMobileNav(true));
  rail.addEventListener('click', event => { if (event.target.closest('a')) closeMobileNav(); });
  smallScreen.addEventListener('change', () => { mobileNavOpen = false; updateLayout(); });
  document.querySelectorAll('[data-team]').forEach(button => button.addEventListener('click', showTeam));
  byId('manage-pins').addEventListener('click', showPins);
  byId('open-search').addEventListener('click', openSearch);
  byId('modal-close').addEventListener('click', closeModal);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeModal(); });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeModal();
  });
  document.addEventListener('pointerdown', () => { keyboardInput = false; }, true);
  document.addEventListener('keydown', event => {
    keyboardInput = true;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (!dialog.open) openSearch();
      return;
    }
    if (event.key === 'Escape' && mobileNavOpen && !dialog.open) closeMobileNav(true);
    if (event.key === 'Tab' && mobileNavOpen && !dialog.open) {
      const links = [...rail.querySelectorAll('a,button')].filter(item => item.getClientRects().length);
      if (event.shiftKey && document.activeElement === links[0]) { event.preventDefault(); links.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === links.at(-1)) { event.preventDefault(); links[0].focus(); }
    }
  });
  document.querySelector('.skip-link').addEventListener('click', event => { event.preventDefault(); byId('page').focus(); });
  window.addEventListener('hashchange', () => {
    closeModal();
    closeMobileNav();
    render();
    window.scrollTo(0,0);
    byId('page').focus({preventScroll:true});
  });
  byId('search-shortcut').textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
  updateLayout();
  render();
})();

(() => {
  'use strict';
  const icons = {
    'plus': '<path d="M12 5v14M5 12h14"/>',
    'x': '<path d="m6 6 12 12M18 6 6 18"/>',
    'search': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.7 4.7"/>',
    'panel-left': '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>',
    'aperture': '<circle cx="12" cy="12" r="9"/><path d="m14.4 3.4 4.9 8.5m1.2 5-4.9-8.5M19.2 18H9.4m4.8 3-4.9-8.5M9.5 20.5l-5-8.5m-.7-5.5 9.8.1m-9 9.1 4.8-8.5"/>',
    'chevrons-up-down': '<path d="m8 9 4-4 4 4m-8 6 4 4 4-4"/>',
    'columns-3': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v11m6-11v8"/>',
    'contact-round': '<path d="M5 4h13a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5zM3 8h3M3 13h3M3 18h3"/><circle cx="12.5" cy="10" r="2.2"/><path d="M9 17c0-3.4 7-3.4 7 0"/>',
    'users': '<path d="M2 20v-2c0-4.1 12-4.1 12 0v2m3-6c2.4 0 4 1 4 3v3"/><circle cx="8" cy="8" r="3.3"/><path d="M15 5a3 3 0 0 1 0 6"/>',
    'user': '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20v-2c0-5.8 14-5.8 14 0v2"/>',
    'more-horizontal': '<circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19.5" cy="12" r="1" fill="currentColor"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-right': '<path d="m9 6 6 6-6 6"/>',
    'arrow-left': '<path d="M20 12H4m7-7-7 7 7 7"/>',
    'arrow-up-right': '<path d="M6 18 18 6M6 6h12v12"/>',
    'pencil': '<path d="m14.5 5.5 4 4M4 20l4.7-1 11.8-11.8a2.8 2.8 0 0 0-4-4L4.7 15z"/>',
    'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.8 6.2 8.2 6.2 8.2-6.2"/>',
    'phone': '<path d="M6.4 3.3 3.6 4a2 2 0 0 0-1.1 2C3.3 14.3 9.9 21 18.4 21.5a2 2 0 0 0 1.8-1.1l1-3.3a1 1 0 0 0-.6-1.2l-4-1.8-2 2a16 16 0 0 1-6.6-6.5l2-1.8L8 3.7a1.4 1.4 0 0 0-1.6-.4z"/>',
    'map-pin': '<path d="M19.5 9.6c0 5-7.5 11.4-7.5 11.4S4.5 14.6 4.5 9.6a7.5 7.5 0 1 1 15 0z"/><circle cx="12" cy="9.7" r="2.5"/>',
    'building-2': '<path d="M4 21V4h11v17m0-13h5v13M2 21h20M7 7h1m3 0h1m-5 4h1m3 0h1m-5 4h1m3 0h1"/>',
    'briefcase-business': '<rect x="2.5" y="7" width="19" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12c5 3 13 3 18 0"/>',
    'sticky-note': '<path d="M13 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8zm0 0v-6a2 2 0 0 1 2-2h6"/>',
    'list': '<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
    'sliders-horizontal': '<path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
    'calendar-days': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18M7 14h1m3 0h1m3 0h1"/>',
    'circle-dashed': '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3.5 3"/>',
    'circle-dot': '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.4" fill="currentColor" stroke="none"/>',
    'send': '<path d="m21 3-6 18-4.4-7.6L3 9zM10.6 13.4 21 3"/>',
    'trophy': '<path d="M8 3h8v6a4 4 0 1 1-8 0zM8 5H4v3a4.2 4.2 0 0 0 4 4m8-7h4v3a4.2 4.2 0 0 1-4 4m-4 2v5m-4 2h8m-6-2h4"/>',
    'check': '<path d="m4.5 12 5 5L20 6.5"/>',
    'pin': '<path d="m9 3 10 10-2 2-3-1-4 4-1-4-4-1 4-4-1-4zM3 21l6-6"/>'
  };
  function icon(name, size = 18) {
    return '<svg class="ui-icon" width="' + Number(size) + '" height="' + Number(size) + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + (icons[name] || '') + '</svg>';
  }
  const marks = {
    Layers: ['#eee8fe', '#7652b6', '<path d="m3 10 9-5 9 5-9 5z"/><path d="m3 13 9 5 9-5v2l-9 5-9-5z"/>'],
    'Orbit Studio': ['#dbece7', '#176052', '<circle cx="12" cy="12" r="4.6"/><ellipse cx="12" cy="12" rx="10" ry="4" fill="none" stroke="currentColor" stroke-width="1.5" transform="rotate(-38 12 12)"/>'],
    Capsule: ['#f7e2dc', '#bf5a45', '<g transform="rotate(36 12 12)"><rect x="6" y="2" width="12" height="20" rx="6"/><path d="M7.5 12h9v4a4.5 4.5 0 0 1-9 0z" fill="#f7e2dc"/></g>'],
    Boltshift: ['#f8eabf', '#976111', '<path d="m14 1-12 13h8l-1 9L22 9h-9z"/>'],
    Spherule: ['#e2eafb', '#4666a0', '<circle cx="12" cy="12" r="9"/><path d="M3 11c7 2 13 0 17-5M4 16c6 1 13-1 17-6M7 20c7-1 12-3 14-6" stroke="#e2eafb" stroke-width="1.6" fill="none"/>'],
    Lightbox: ['#efe4f0', '#86528a', '<path d="m12 2 4 6 7 4-7 4-4 6-4-6-7-4 7-4zm0 6-4 4 4 4 4-4z" fill-rule="evenodd"/>'],
    Catalog: ['#dbe8f9', '#3b6399', '<path d="M2 11 11 2v9zm0 2h9v9zm11-11h9l-9 9zm0 11h9l-9 9z"/>'],
    Feather: ['#fae8d7', '#ac603b', '<path d="M3 20C4 10 9 3 21 3c-2 10-7 15-15 15l-2 3z"/><path d="m6 18 11-11" stroke="#fae8d7" stroke-width="1.5"/>'],
    Mintline: ['#d9eee0', '#2a7050', '<path d="M2 9h4v11H2zm6-6h4v17H8zm6 3h4v14h-4zm6 5h3v9h-3z"/>'],
    Quotient: ['#e4e2f5', '#64559d', '<circle cx="11.5" cy="10.5" r="7" fill="none" stroke="currentColor" stroke-width="5"/><path d="m11 13 3-3 8 10-3 2z"/>']
  };
  const palette = [['#f5dfd1','#875039'],['#dedfeb','#51557a'],['#f4dfe2','#955060'],['#dfeadc','#46684c'],['#f0e8c8','#74602e'],['#dce9ee','#446773']];
  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  }
  function initials(name) {
    const words = name.trim().split(/\s+/);
    return ((words[0]?.[0] || '') + (words.length > 1 ? words[words.length-1][0] : '')).toUpperCase();
  }
  function swatch(name) {
    return palette[Array.from(name).reduce((n, ch) => n * 17 % 997 + ch.charCodeAt(0), 0) % palette.length];
  }
  function companyMark(company, size = 32) {
    const [background, color, mark] = Object.hasOwn(marks, company) ? marks[company] : swatch(company);
    const shape = mark ? '<svg width="75%" height="75%" viewBox="0 0 24 24" fill="currentColor">' + mark + '</svg>' : esc(initials(company));
    return '<span class="company-mark" aria-hidden="true" style="--mark-size:' + Number(size) + 'px;--mark-bg:' + background + ';--mark-ink:' + color + '">' + shape + '</span>';
  }
  function avatar(name, size = 28) {
    const owner = window.RelaySeed.owners.find(person => person.name === name || person.id === name);
    if (owner) return '<img class="person-avatar" width="' + Number(size) + '" height="' + Number(size) + '" style="--avatar-size:' + Number(size) + 'px" src="assets/' + owner.id + '.webp" alt="" title="' + esc(owner.name) + '">';
    const [background, color] = swatch(name);
    return '<span class="person-avatar" aria-hidden="true" style="--avatar-size:' + Number(size) + 'px;--avatar-bg:' + background + ';--avatar-ink:' + color + '">' + esc(initials(name)) + '</span>';
  }
  window.RelayMarks = {icon, companyMark, avatar, esc};
})();

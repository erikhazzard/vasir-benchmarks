(() => {
  const loomRays = Array.from({ length: 16 }, (_, index) =>
    '<path d="M12 1.2v7.4" transform="rotate(' + (index * 22.5) + ' 12 12)"/>'
  ).join('');
  const marks = new Map(Object.entries({
    linear: '<g fill="#6665db"><path d="M4.2 4.6a10.7 10.7 0 0 1 15.2 15.2Z"/><path d="M3.2 6 18 20.8c-.6.4-1.2.7-1.9 1L2.2 7.9c.3-.7.6-1.3 1-1.9ZM1.6 10l12.5 12.5c-.9.2-1.8.2-2.7.2L1.4 12.7c0-.9 0-1.8.2-2.7Zm.3 5.7 6.4 6.4a10.7 10.7 0 0 1-6.4-6.4Z"/></g>',
    notion: '<path fill="#fff" stroke="#202022" stroke-linejoin="round" stroke-width="1.45" d="m2 3 13-1.2 6.6 3v15.5l-15.3 1.9L2 17.8Z"/><path fill="none" stroke="#202022" stroke-width="1.4" d="m2.3 3.2 3.8 3.3L21 4.8M6.1 6.5l.2 15.3"/><path fill="#151515" d="m8 9 3.3-.3 5.4 7.1V9.2l-1.3-.1v-.9l4-.4v.9l-1 .4v10l-1.8.3-6.2-8.1v7l1.3.2v.8l-4 .4v-.9l1.2-.4v-8.3l-.9-.3Z"/>',
    figma: '<path fill="#F24E1E" d="M8 1h4v7.4H8a3.7 3.7 0 0 1 0-7.4Z"/><path fill="#FF7262" d="M12 1h4a3.7 3.7 0 0 1 0 7.4h-4Z"/><path fill="#A259FF" d="M8 8.4h4v7.4H8a3.7 3.7 0 0 1 0-7.4Z"/><circle cx="15.7" cy="12.1" r="3.7" fill="#1ABCFE"/><path fill="#0ACF83" d="M8 15.8h4v3.5a3.85 3.85 0 1 1-4-3.5Z"/>',
    vercel: '<path fill="#171719" d="M12 3 23 21H1Z"/>',
    stripe: '<rect x="1" y="1" width="22" height="22" rx="5.4" fill="#635bff"/><path fill="white" d="M17.4 5.7v3.5c-1.2-.7-2.7-1-4-1-1.2 0-1.9.4-1.9 1.1 0 1.9 6.7.9 6.7 6 0 2.9-2.4 4.6-6.3 4.6-2.1 0-4-.5-5.5-1.3v-3.7c1.7 1 3.7 1.7 5.4 1.7 1.3 0 2-.4 2-1.2 0-2-6.7-1.1-6.7-5.8 0-2.8 2.2-4.8 6.1-4.8 1.7 0 3.1.3 4.2.9Z"/>',
    loom: '<g fill="none" stroke="#6659ed" stroke-width="2.2">' + loomRays + '</g><circle cx="12" cy="12" r="4" fill="none" stroke="#6659ed" stroke-width="1.8"/>',
    framer: '<path fill="#17171a" d="M5 1h15v7.5h-7.5l7.5 7.4h-7.5V23L5 15.9V8.5h7.5Z"/>',
    webflow: '<path fill="#146ef5" d="M23.7 4.4 16.2 19.6h-7l3.1-6.3h-.2c-2.5 3.4-6.1 5.6-11.4 6.3v-6.2s3.3-.2 5.2-2H.7V5.1h6.2v5.4h.1l2.7-5.4h5.8l-2.7 5.4h.1l4.1-6.1Z"/>',
    airtable: '<path fill="#ffbf00" d="m11.3 1.8 10.2 4.5c.7.3.7 1 0 1.3l-9.9 4.5-10.4-5c-.5-.3-.5-.7.1-1l9-4.2c.3-.2.7-.2 1-.1Z"/><path fill="#18bfff" d="m12.4 13.4 10.4-4.6v8c0 .4-.2.6-.5.8L13 22.2c-.4.2-.6 0-.6-.4Z"/><path fill="#f82b60" d="m1.2 8.8 9.2 4.5-8.7 5.2c-.5.2-.8 0-.8-.5v-9Z"/>',
    dropbox: '<path fill="#0061ff" d="M6.2 2 12 5.8 6.2 9.5.4 5.8Zm11.6 0 5.8 3.8-5.8 3.7L12 5.8ZM6.2 9.9l5.8 3.8-5.8 3.7-5.8-3.7Zm11.6 0 5.8 3.8-5.8 3.7-5.8-3.7ZM6.3 18.3l5.7-3.6 5.7 3.6L12 22Z"/>',
    arc: '<g fill="none" stroke-width="3.5" stroke-linecap="round"><path stroke="#ec6479" d="M3 20 10.7 4.8c.6-1.2 1.9-1.2 2.5 0l3.2 6.4"/><path stroke="#5f87ed" d="M20.8 20.4 16.4 11"/><path stroke="#9e68d9" d="M3.8 15.8q5.5 3.3 12.2-4.4"/></g>',
    miro: '<rect x="1" y="1" width="22" height="22" rx="4" fill="#ffdc4a"/><path fill="#10152e" d="M6.1 5h2.7l2.7 3.8L9.2 19H6.7L9 8.9 6.1 5Zm4.4 0h2.7l2.8 3.8L13.7 19h-2.6l2.4-10.1Zm4.5 0h2.6l2.9 3.8L18.1 19h-2.5l2.3-10.1Z"/>',
    asana: '<g fill="#f66c74"><circle cx="12" cy="6.6" r="4.3"/><circle cx="5.3" cy="17.4" r="4.3"/><circle cx="18.7" cy="17.4" r="4.3"/></g>',
    zapier: '<path d="M2 13h20" stroke="#ff4f00" stroke-width="5"/>',
    gitlab: '<path fill="#e24329" d="m2.6 3.3 3.3 6.8h12.2l3.3-6.8 2 10.6L12 22.2.6 13.9Z"/><path fill="#fc6d26" d="m.6 13.9 5.3-3.8L12 22.2Zm22.8 0-5.3-3.8L12 22.2Z"/><path fill="#fca326" d="m.6 13.9 2-10.6 3.3 6.8Zm22.8 0-2-10.6-3.3 6.8Z"/>'
  }));
  const brandColors = new Map(Object.entries({
    ramp: '#506122', retool: '#333634', mercury: '#5143a4', canva: '#008b9e', pitch: '#684acc',
    spline: '#89599c', intercom: '#146bdc', brex: '#bf421f', raycast: '#d64b51', squarespace: '#252525',
    calendly: '#146ce2', amplitude: '#285ac3', attio: '#374773', typeform: '#34302c'
  }));

  window.companyMark = (company) => {
    const name = String(company ?? '').trim();
    const key = name.toLowerCase();
    let mark = marks.get(key);
    if (!mark) {
      const color = brandColors.get(key) || '#61705c';
      const initial = Array.from(name)[0]?.toUpperCase() || '·';
      const safeInitial = initial.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      mark = '<rect x="1" y="1" width="22" height="22" rx="5" fill="' + color + '" fill-opacity=".13"/>'
        + '<text x="12" y="16.9" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="' + color + '">' + safeInitial + '</text>';
    }
    return '<span class="company-mark" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" focusable="false">' + mark + '</svg></span>';
  };
})();

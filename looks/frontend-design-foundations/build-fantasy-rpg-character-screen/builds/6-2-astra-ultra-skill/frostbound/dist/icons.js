(() => {
  const paths = {
    party:'<circle cx="10" cy="8" r="3"/><path d="M3 20v-2a6.8 6.8 0 0 1 13.6 0v2M16 5a3 3 0 0 1 0 6m2 3a5.6 5.6 0 0 1 3 5"/>',
    bag:'<path d="M5 8.5h14l1 12H4l1-12Z"/><path d="M8.5 9V6a3.5 3.5 0 0 1 7 0v3m-11 3.2 7.5 2 7.5-2M12 13v3"/>',
    spark:'<path d="m12.8 2 1.4 6.3 5.4 2-5.4 2.1-1.4 6.1-1.5-6.1-5.5-2.1 5.5-2L12.8 2ZM5 14l1.1 2.9L9 18l-2.9 1.1L5 22l-1.1-2.9L1 18l2.9-1.1L5 14Z"/>',
    journal:'<path d="M3 4.5c4-1.1 6.5-.7 9 1 2.6-1.7 5.4-2.1 9-1v15c-3.6-1.1-6.4-.7-9 1-2.5-1.7-5-2.1-9-1Z"/><path d="M12 5.5v15"/>',
    coins:'<ellipse cx="10" cy="6" rx="6" ry="2.5"/><path d="M4 6v4c0 1.4 2.7 2.5 6 2.5M4 10v4c0 1.4 2.7 2.5 6 2.5"/><ellipse cx="15" cy="13" rx="5.6" ry="2.3"/><path d="M9.4 13v4.5c0 1.3 2.5 2.4 5.6 2.4s5.6-1.1 5.6-2.4V13"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3V9Zm12.5-1a6 6 0 0 1 0 8m2.8-10.8a10 10 0 0 1 0 13.6"/>',
    muted:'<path d="M3 9h4l5-4v14l-5-4H3V9Zm13 0 6 6m0-6-6 6"/>',
    ice:'<path d="M12 1v22M2.5 6.5l19 11m-19 0 19-11M8.5 3.5 12 7l3.5-3.5m-7 17L12 17l3.5 3.5M3.5 10.5l5-1.3-1.4-5M16.9 19.8l-1.4-5 5-1.3m-17 0 5 1.3-1.4 5m9.8-15.6-1.4 5 5 1.3"/>',
    heart:'<path d="M12 20.3 3.8 12C-1 6.8 6.4.9 12 7c5.6-6.1 13-.2 8.2 5L12 20.3Z"/>',
    drop:'<path d="M12 2c-2.4 4.2-7.3 9.1-7.3 13.2a7.3 7.3 0 0 0 14.6 0C19.3 11.1 14.4 6.2 12 2Z"/><path d="M8 15.4a4.3 4.3 0 0 0 4 4"/>',
    sword:'<path d="m5 19 3-3m-4-3 7 7M8 13l9-10 4-1-1 4-9.5 10M3 20l1 1"/>',
    swords:'<path d="M5 3 3 2l1 4 12.5 12M19 3l2-1-1 4L7.5 18M4 16l5 5m6-1 5-5M3 21l3.5-3.5M21 21l-3.5-3.5M7 4l10.5 11M17 4l-5.5 5.7"/>',
    attributes:'<path d="M3 18v-4h3v4H3Zm7 0V9h3v9h-3Zm7 0V4h3v14h-3Z"/>',
    shield:'<path d="m12 2 8 3.6v5.3c0 5.4-4.2 9-8 11.1-3.8-2.1-8-5.7-8-11.1V5.6L12 2Z"/><path d="M12 5v13"/>',
    wand:'<path d="m3 21 12-13m-4-2 7 7m0-11 .9 2.4 2.6 1-2.6 1-.9 2.4-1-2.4-2.5-1 2.5-1L18 2Z"/>',
    star:'<path d="m12 2 2.5 6.8L21 12l-6.5 3.1L12 22l-2.5-6.9L3 12l6.5-3.2L12 2Z"/><path d="m12 8 1.4 4-1.4 4-1.5-4L12 8Z"/>',
    wind:'<path d="M2 8h13a3 3 0 1 0-3-3M4 12h15a2.5 2.5 0 1 0 0-5M2 16h10a3 3 0 1 1-3 3"/>',
    luck:'<path d="M12 11c-8-1-6-10-1-7l1 1 1-1c5-3 7 6-1 7Zm0 0c6-6 13 0 8 3-1 1-2 0-2 0s1 2 0 3c-3 4-8 1-6-6Zm0 0c1 8-7 11-8 6v-2s-2 0-2-2c-1-5 8-6 10-2Zm0 1c1 4 1 7 0 10"/>',
    armor:'<path d="m5 4 4-2a3 3 0 0 0 6 0l4 2 3 6-5 2v8H7v-8l-5-2 3-6Z"/>',
    gauntlet:'<path d="m7 20-4-9c-.5-1.7 1.4-2.6 2.4-1.1l2 2.5L6 5c-.2-1.4 1.6-1.7 2-.3l1.5 5.1-1-7c-.2-1.2 1.7-1.6 2-.2l1.3 6.8-.2-6.3c0-1.3 1.8-1.5 2-.1l.7 6.3.7-5c.3-1.3 2-.8 1.9.4l-.7 9.1-2 4.8v3H7v-2.6Z"/>',
    gem:'<path d="m12 2 7 6-7 14L5 8l7-6Z"/><path d="M5 8h14M12 2l-2.6 6L12 22l2.6-14L12 2Z"/>',
    bow:'<path d="M3 21c12.6.2 18.1-6.2 18-18L3 21Zm18-18-1.3.3M3 21l.2-1.3M6 6l11 11m-5.8-1.2h4.6v-5"/>',
    'chevron-right':'<path d="m9 5 7 7-7 7"/>',
    'chevron-left':'<path d="m15 5-7 7 7 7"/>',
    location:'<path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 0 1 14 0Z"/><circle cx="12" cy="9" r="2.4"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    close:'<path d="m5 5 14 14M19 5 5 19"/>'
  };
  window.FrostIcons = (name, className='ui-icon') => '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" class="'+className+'">'+(paths[name] || paths.gem)+'</svg>';
  document.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = window.FrostIcons(element.dataset.icon); });
})();

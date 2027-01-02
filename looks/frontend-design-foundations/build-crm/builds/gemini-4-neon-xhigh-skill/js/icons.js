/* ==========================================================================
   Kestrel CRM — Crisp Uniform SVG Icon Family
   Single 1.5px stroke family (16px/20px) + filled micro-shapes (10px) for status.
   Zero emoji anywhere in the interface.
   ========================================================================== */

(function () {
  "use strict";

  const STROKE_ICONS = {
    brand:
      '<path d="M5 19V5l7 5.5L19 5v14"/><path d="M5 13l7 5 7-5"/>',
    contacts:
      '<path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19"/><circle cx="10" cy="7.5" r="3"/><path d="M20 19v-1.5a3 3 0 0 0-2.2-2.9"/><path d="M15.8 4.7a3 3 0 0 1 0 5.6"/>',
    pipeline:
      '<rect x="3.5" y="4" width="4" height="14" rx="1"/><rect x="10" y="4" width="4" height="10" rx="1"/><rect x="16.5" y="4" width="4" height="16" rx="1"/>',
    dossier:
      '<rect x="4" y="3.5" width="16" height="17" rx="2"/><circle cx="12" cy="9.5" r="2.25"/><path d="M8.5 16c.8-1.5 2-2.25 3.5-2.25s2.7.75 3.5 2.25"/>',
    plus:
      '<path d="M12 5v14"/><path d="M5 12h14"/>',
    search:
      '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    close:
      '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
    chevronLeft:
      '<path d="M14.5 6 8.5 12l6 6"/>',
    chevronRight:
      '<path d="M9.5 6l6 6-6 6"/>',
    more:
      '<circle cx="6" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    move:
      '<path d="M5 9h14"/><path d="m15 5 4 4-4 4"/><path d="M19 15H5"/><path d="m9 11-4 4 4 4"/>',
    note:
      '<path d="M6 4h9l4 4v12H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/><path d="M15 4v4h4"/><path d="M9 12h6"/><path d="M9 15.5h4"/>',
    call:
      '<path d="M6.8 4.5h2.6l1.3 3.5-1.7 1.3a10.5 10.5 0 0 0 5.7 5.7l1.3-1.7 3.5 1.3v2.6a1.5 1.5 0 0 1-1.6 1.5C10.4 18.2 5.8 13.6 5.3 6.1A1.5 1.5 0 0 1 6.8 4.5Z"/>',
    email:
      '<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="m4.5 7 7.5 5.5L19.5 7"/>',
    meeting:
      '<rect x="4" y="5" width="16" height="15" rx="1.5"/><path d="M8 3.5V6.5"/><path d="M16 3.5V6.5"/><path d="M4 9.5h16"/>',
    check:
      '<path d="m5.5 12.5 4.2 4.2L18.5 7.5"/>',
    copy:
      '<rect x="9" y="9" width="10" height="10" rx="1.5"/><path d="M15 9V6.5A1.5 1.5 0 0 0 13.5 5h-7A1.5 1.5 0 0 0 5 6.5v7A1.5 1.5 0 0 0 6.5 15H9"/>',
    clock:
      '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 1.8"/>',
    alert:
      '<path d="M12 4.2 20 18.5H4L12 4.2Z"/><path d="M12 9.5v4"/><circle cx="12" cy="16" r="0.8" fill="currentColor" stroke="none"/>',
    edit:
      '<path d="M14.8 5.2 18.8 9.2 9.2 18.8H5.2v-4l9.6-9.6Z"/><path d="M12.8 7.2 16.8 11.2"/>',
    trash:
      '<path d="M4.5 7h15"/><path d="M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/><path d="M6.5 7l.9 11.6a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/>',
    sun:
      '<circle cx="12" cy="12" r="4"/><path d="M12 3.5v2"/><path d="M12 18.5v2"/><path d="M3.5 12h2"/><path d="M18.5 12h2"/><path d="m6 6 1.4 1.4"/><path d="m16.6 16.6 1.4 1.4"/><path d="m18 6-1.4 1.4"/><path d="m7.4 16.6-1.4 1.4"/>',
    moon:
      '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z"/>',
    menu:
      '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    rotate:
      '<path d="M5 8.5A7.5 7.5 0 1 1 6.2 16.8"/><path d="M5 4.5v4h4"/>',
    arrowRight:
      '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'
  };

  /* Filled 10px optical shapes for tiny status marks (distinct shapes, never color alone) */
  const STATUS_SHAPES = {
    circle: '<circle cx="5" cy="5" r="3.5" fill="currentColor"/>',
    diamond: '<path d="M5 1.2 8.8 5 5 8.8 1.2 5Z" fill="currentColor"/>',
    square: '<rect x="1.8" y="1.8" width="6.4" height="6.4" rx="1.2" fill="currentColor"/>',
    triangle: '<path d="M5 1.4 9 8.4H1L5 1.4Z" fill="currentColor"/>',
    ring: '<circle cx="5" cy="5" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/>'
  };

  function icon(name, size) {
    const px = size || 16;
    const body = STROKE_ICONS[name] || "";
    return (
      '<svg width="' +
      px +
      '" height="' +
      px +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      body +
      "</svg>"
    );
  }

  function statusMark(shape) {
    const body = STATUS_SHAPES[shape] || STATUS_SHAPES.circle;
    return (
      '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">' +
      body +
      "</svg>"
    );
  }

  window.KestrelIcons = {
    icon: icon,
    statusMark: statusMark
  };
})();

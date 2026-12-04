(function () {
  'use strict';

  function svg(paths, size) {
    var s = size || 16;
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      paths +
      '</svg>'
    );
  }

  window.CRMIcons = {
    users: function (s) {
      return svg(
        '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>' +
        '<circle cx="9" cy="7" r="4"></circle>' +
        '<path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>' +
        '<path d="M16 3.13a4 4 0 0 1 0 7.75"></path>',
        s
      );
    },
    kanban: function (s) {
      return svg(
        '<rect x="3" y="4" width="5" height="16" rx="1.2"></rect>' +
        '<rect x="10" y="4" width="5" height="10" rx="1.2"></rect>' +
        '<rect x="17" y="4" width="4" height="13" rx="1.2"></rect>',
        s
      );
    },
    list: function (s) {
      return svg(
        '<line x1="8" y1="6" x2="21" y2="6"></line>' +
        '<line x1="8" y1="12" x2="21" y2="12"></line>' +
        '<line x1="8" y1="18" x2="21" y2="18"></line>' +
        '<line x1="3" y1="6" x2="3.01" y2="6"></line>' +
        '<line x1="3" y1="12" x2="3.01" y2="12"></line>' +
        '<line x1="3" y1="18" x2="3.01" y2="18"></line>',
        s
      );
    },
    plus: function (s) {
      return svg(
        '<line x1="12" y1="5" x2="12" y2="19"></line>' +
        '<line x1="5" y1="12" x2="19" y2="12"></line>',
        s
      );
    },
    search: function (s) {
      return svg(
        '<circle cx="11" cy="11" r="7"></circle>' +
        '<line x1="20" y1="20" x2="16.2" y2="16.2"></line>',
        s
      );
    },
    mail: function (s) {
      return svg(
        '<rect x="2" y="4" width="20" height="16" rx="2"></rect>' +
        '<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>',
        s
      );
    },
    phone: function (s) {
      return svg(
        '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>',
        s
      );
    },
    building: function (s) {
      return svg(
        '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path>' +
        '<path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"></path>' +
        '<path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"></path>' +
        '<path d="M10 6h4"></path><path d="M10 10h4"></path><path d="M10 14h4"></path><path d="M10 18h4"></path>',
        s
      );
    },
    calendar: function (s) {
      return svg(
        '<rect x="3" y="4" width="18" height="18" rx="2"></rect>' +
        '<line x1="16" y1="2" x2="16" y2="6"></line>' +
        '<line x1="8" y1="2" x2="8" y2="6"></line>' +
        '<line x1="3" y1="10" x2="21" y2="10"></line>',
        s
      );
    },
    note: function (s) {
      return svg(
        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
        '<polyline points="14 2 14 8 20 8"></polyline>' +
        '<line x1="8" y1="13" x2="16" y2="13"></line>' +
        '<line x1="8" y1="17" x2="13" y2="17"></line>',
        s
      );
    },
    deal: function (s) {
      return svg(
        '<path d="M12 2v20"></path>' +
        '<path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>',
        s
      );
    },
    check: function (s) {
      return svg('<polyline points="20 6 9 17 4 12"></polyline>', s);
    },
    copy: function (s) {
      return svg(
        '<rect x="9" y="9" width="13" height="13" rx="2"></rect>' +
        '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>',
        s
      );
    },
    arrowLeft: function (s) {
      return svg(
        '<line x1="19" y1="12" x2="5" y2="12"></line>' +
        '<polyline points="12 19 5 12 12 5"></polyline>',
        s
      );
    },
    chevronRight: function (s) {
      return svg('<polyline points="9 18 15 12 9 6"></polyline>', s);
    },
    chevronLeft: function (s) {
      return svg('<polyline points="15 18 9 12 15 6"></polyline>', s);
    },
    edit: function (s) {
      return svg(
        '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>' +
        '<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>',
        s
      );
    },
    trash: function (s) {
      return svg(
        '<polyline points="3 6 5 6 21 6"></polyline>' +
        '<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>',
        s
      );
    },
    x: function (s) {
      return svg(
        '<line x1="18" y1="6" x2="6" y2="18"></line>' +
        '<line x1="6" y1="6" x2="18" y2="18"></line>',
        s
      );
    },
    mapPin: function (s) {
      return svg(
        '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>' +
        '<circle cx="12" cy="10" r="3"></circle>',
        s
      );
    },
    globe: function (s) {
      return svg(
        '<circle cx="12" cy="12" r="10"></circle>' +
        '<line x1="2" y1="12" x2="22" y2="12"></line>' +
        '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>',
        s
      );
    },
    clock: function (s) {
      return svg(
        '<circle cx="12" cy="12" r="10"></circle>' +
        '<polyline points="12 6 12 12 16 14"></polyline>',
        s
      );
    },
    star: function (s) {
      return svg(
        '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>',
        s
      );
    },
    spark: function (s) {
      return svg(
        '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"></path>',
        s
      );
    },
    external: function (s) {
      return svg(
        '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>' +
        '<polyline points="15 3 21 3 21 9"></polyline>' +
        '<line x1="10" y1="14" x2="21" y2="3"></line>',
        s
      );
    },
    grip: function (s) {
      return svg(
        '<circle cx="9" cy="6" r="1"></circle><circle cx="15" cy="6" r="1"></circle>' +
        '<circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle>' +
        '<circle cx="9" cy="18" r="1"></circle><circle cx="15" cy="18" r="1"></circle>',
        s
      );
    }
  };
})();

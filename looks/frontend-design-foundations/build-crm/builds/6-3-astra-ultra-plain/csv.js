const contactCsvFields = {
  name: 'Name', role: 'Job title', company: 'Company', email: 'Email',
  phone: 'Phone', location: 'Location', status: 'Status', owner: 'Owner'
};

function parseContactCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false, closed = false;
  const source = text.replace(/^\uFEFF/, '') + '\n';
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (source[i + 1] === '"') { field += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (ch === ',' || ch === '\n' || ch === '\r') {
      row.push(field.trim());
      field = '';
      closed = false;
      if (ch !== ',') {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else if (ch === '"' && !closed && !field.trim()) {
      quoted = true;
      field = '';
    } else if (ch === '"' || (closed && ch.trim())) {
      throw new Error(`Check the quotation marks in CSV row ${rows.length + 1}.`);
    } else field += ch;
  }
  if (quoted) throw new Error('The CSV has an unclosed quotation mark.');

  const headers = (rows.shift() || []).map(h => h.toLowerCase().replace(/[\s_-]/g, ''));
  const column = (...names) => headers.findIndex(h => names.includes(h));
  const name = column('name', 'fullname', 'contactname');
  const first = column('first', 'firstname', 'givenname');
  const last = column('last', 'lastname', 'surname', 'familyname');
  if (name < 0 && first < 0 && last < 0) {
    throw new Error('Include a Name column or First name and Last name columns.');
  }
  if (!rows.length) throw new Error('Add at least one contact below the header row.');

  const columns = {
    role: column('role', 'jobtitle', 'title', 'position'),
    company: column('company', 'companyname', 'organization'),
    email: column('email', 'emailaddress'),
    phone: column('phone', 'phonenumber', 'mobile'),
    location: column('location', 'city'),
    status: column('status', 'contactstatus'),
    owner: column('owner', 'contactowner', 'assignedto')
  };
  return rows.map((cells, i) => {
    if (cells.length > headers.length) {
      throw new Error(`CSV row ${i + 2} has extra fields. Put values with commas in quotes.`);
    }
    const fullName = cells[name] || [cells[first], cells[last]].filter(Boolean).join(' ');
    if (!fullName) throw new Error(`Enter a name in CSV row ${i + 2}.`);
    const contact = { name: fullName };
    for (const [key, index] of Object.entries(columns)) contact[key] = cells[index] || '';
    return contact;
  });
}

function downloadContactCsv(rows, filename = 'contacts.csv') {
  const escapeCell = value => {
    let text = String(value ?? '');
    // Keep spreadsheet programs from treating contact details as formulas.
    if (/^\s*[=+@-]/.test(text) && !/^\+[\d ().-]+$/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  const keys = Object.keys(contactCsvFields);
  const lines = [contactCsvFields, ...rows].map(row => keys.map(key => escapeCell(row[key])).join(','));
  const blob = new Blob(['\uFEFF', lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

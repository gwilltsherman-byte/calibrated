/* small CSV reader shared by the app and the tests */
(function (root) {
root.parseCSV = (text, sep) => { sep = sep || ",";
  const rows = []; let row = [], f = '', q = false; text = text.replace(/^\ufeff/, '');
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(f); f = ""; } else if (c === "\n" || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = []; } else f += c; }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows;
};
root.readLibrary = text => { const [head, ...rows] = parseCSV(text), sp = s => (s ? s.split(' ') : []); return rows.map(r => { const o = {}; head.forEach((k, i) => { o[k] = r[i] || ''; }); o.needs = sp(o.needs); o.p = sp(o.p); o.s = sp(o.s); o.uni = !!o.uni; o.spine = +o.spine; o.level = +o.level; o.rank = +o.rank; o.aka = o.aka ? o.aka.split('; ') : []; return o; }); };
})(typeof window !== 'undefined' ? window : globalThis);

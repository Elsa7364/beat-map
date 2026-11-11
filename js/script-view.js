/* Step 4: the clean rehearsal script, with the tactic above each beat.
 * Printing tries to fit everything on one page by shrinking the text
 * (never below a readable size) and, if needed, using two columns. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var h = BM.h;

  /** Words start..end as inline nodes, keeping line breaks and speaker names. */
  BM.textRun = function (tok, start, end, opts) {
    opts = opts || {};
    var me = String(opts.me || '').trim().toLowerCase();
    var out = h('span', { class: 'chunk-text' });
    if (opts.slash) out.appendChild(h('span', { class: 'slash', 'aria-hidden': 'true' }, '/'));
    for (var i = start; i < end; i++) {
      var w = tok.words[i], L = tok.lines[w.line];
      var lineStart = i === L.start;
      if (lineStart && i > start) out.appendChild(h('span', { class: 'br' + (L.blankBefore ? ' para' : '') }));
      if (lineStart && L.label) out.appendChild(h('span', { class: 'sp' }, L.label + ' '));
      else if (i > start && !w.glue) out.appendChild(document.createTextNode(' '));
      var partner = me && L.who && L.who.toLowerCase() !== me;
      var cls = (w.dir ? 'dir' : '') + (partner ? ' partner' : '');
      out.appendChild(cls.trim() ? h('span', { class: cls.trim() }, w.text) : document.createTextNode(w.text));
    }
    return out;
  };

  /** The printable sheet for one version. */
  BM.scriptSheet = function (doc, tok, v, opts) {
    var hd = doc.header;
    var segs = BM.segments(tok, v);
    var body = h('div', { class: 'sheet-body' + (opts.cols === 2 ? ' cols-2' : '') });
    segs.forEach(function (s) {
      var b = s.beat, t = BM.typeInfo(b.type);
      if (opts.sections && b.section.trim()) body.appendChild(h('div', { class: 'sec-title' }, b.section.trim()));
      if (s.start >= s.end) return;
      body.appendChild(h('div', { class: 'chunk' },
        h('div', { class: 'chunk-tactic' },
          h('span', null, b.tactic.trim() || '(no tactic yet)'),
          opts.types && t ? h('span', { class: 'type-tag type-' + t.id }, t.label) : null,
          opts.types && b.discovery ? h('span', { class: 'disc' }, '· after a discovery') : null),
        opts.notes && b.note.trim() ? h('div', { class: 'chunk-note' }, b.note.trim()) : null,
        BM.textRun(tok, s.start, s.end, { slash: s.start > 0, me: hd.character })));
    });
    function row(k, val) { return val.trim() ? [h('dt', null, k + ':'), h('dd', null, val)] : null; }
    return h('article', { class: 'script-sheet', 'aria-label': 'Rehearsal script' },
      h('header', { class: 'sheet-header' },
        h('dl', null, row('Scene', hd.scene), row('Character', hd.character), row('Scene Objective', hd.objective)),
        doc.versions.length > 1 ? h('div', { class: 'version-name' }, 'Version: ' + v.name) : null),
      body);
  };

  // ----- one-page fitting -----
  var PAGE_W = 7.5 * 96, PAGE_H = 9.9 * 96; // US Letter / A4 minus half-inch margins, in CSS px
  BM.fitForPrint = function () {
    var sheet = document.querySelector('.script-sheet');
    if (!sheet) return;
    var body = sheet.querySelector('.sheet-body');
    var root = document.documentElement;
    document.body.classList.add('print-mode');
    var fit = BM.store.getPref('fitPage', true), forced2 = BM.store.getPref('cols', 1) === 2;
    function tryLayout(pt, cols) {
      root.style.setProperty('--print-size', pt + 'pt');
      body.classList.toggle('cols-2', cols === 2);
      return sheet.offsetHeight <= PAGE_H;
    }
    if (!fit) { tryLayout(13, forced2 ? 2 : 1); return; }
    var oneCol = forced2 ? [] : [14, 13, 12.5, 12, 11.5, 11];
    var twoCol = [12, 11.5, 11, 10.5, 10];
    for (var i = 0; i < oneCol.length; i++) if (tryLayout(oneCol[i], 1)) return;
    for (var j = 0; j < twoCol.length; j++) if (tryLayout(twoCol[j], 2)) return;
    // Too long for one page: keep it readable and let it run onto more pages.
    tryLayout(forced2 ? 10 : 11, forced2 ? 2 : 1);
  };
  BM.endPrint = function () {
    document.body.classList.remove('print-mode');
    var body = document.querySelector('.sheet-body');
    if (body) body.classList.toggle('cols-2', BM.store.getPref('cols', 1) === 2);
  };
  window.addEventListener('beforeprint', function () { if (BM.app && BM.app.tab === 'script') BM.fitForPrint(); });
  window.addEventListener('afterprint', BM.endPrint);

  BM.renderScript = function (root, app) {
    var tok = app.tok;
    BM.clear(root);
    if (!tok.words.length) {
      root.appendChild(h('div', { class: 'wrap' }, h('div', { class: 'card empty' },
        h('p', null, 'Add your text in Set up first.'),
        h('button', { type: 'button', class: 'btn primary', onclick: function () { app.go('setup'); } }, 'Go to Set up'))));
      return;
    }
    var pref = function (k, d) { return BM.store.getPref(k, d); };
    var opts = { types: pref('showTypes', true), notes: pref('showNotes', false), sections: pref('showSections', true), cols: pref('cols', 1) };
    var holder = h('div');
    function draw() { BM.clear(holder).appendChild(BM.scriptSheet(app.doc, tok, app.version(), opts)); }

    function toggle(id, label, key) {
      var cb = h('input', { type: 'checkbox', id: id, checked: !!opts[key] });
      cb.addEventListener('change', function () { opts[key] = cb.checked; BM.store.setPref(prefKey[key], cb.checked); draw(); });
      return h('label', { class: 'toggle', for: id }, cb, label);
    }
    var prefKey = { types: 'showTypes', notes: 'showNotes', sections: 'showSections' };

    var cols = h('input', { type: 'checkbox', id: 'optCols', checked: opts.cols === 2 });
    cols.addEventListener('change', function () { opts.cols = cols.checked ? 2 : 1; BM.store.setPref('cols', opts.cols); draw(); });
    var fit = h('input', { type: 'checkbox', id: 'optFit', checked: pref('fitPage', true) });
    fit.addEventListener('change', function () { BM.store.setPref('fitPage', fit.checked); });

    var size = h('select', { id: 'optSize', 'aria-label': 'Text size' },
      [['1.05rem', 'Small text'], ['1.25rem', 'Medium text'], ['1.5rem', 'Large text'], ['1.8rem', 'Extra large text']].map(function (o) {
        return h('option', { value: o[0], selected: pref('scriptSize', '1.25rem') === o[0] }, o[1]);
      }));
    size.style.width = 'auto';
    size.addEventListener('change', function () { BM.store.setPref('scriptSize', size.value); BM.applyScriptSize(); });

    root.appendChild(h('div', { class: 'wrap' },
      h('div', { class: 'sheet-tools no-print' },
        h('div', { class: 'panel-head' }, h('h2', null, 'Script'), h('span', { class: 'spacer' }), app.versionBar()),
        h('div', { class: 'row', style: 'margin-bottom:.5rem' },
          toggle('optTypes', 'Beat types', 'types'),
          toggle('optSections', 'Section titles', 'sections'),
          toggle('optNotes', 'Notes', 'notes'),
          h('label', { class: 'toggle', for: 'optCols' }, cols, 'Two columns'),
          size),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn primary', onclick: function () { BM.fitForPrint(); window.print(); } }, 'Print or save as PDF'),
          h('label', { class: 'toggle', for: 'optFit' }, fit, 'Fit to one page when possible'))),
      holder));
    draw();
  };

  BM.applyScriptSize = function () {
    document.documentElement.style.setProperty('--script-size', BM.store.getPref('scriptSize', '1.25rem'));
  };
  BM.applyScriptSize();
})();

/* Step 3: versions. Copy a beat map to try other choices, note what happened
 * when you played it, and compare two versions side by side. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var h = BM.h;

  function fmtDate(iso) {
    try { return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
    catch (e) { return ''; }
  }

  BM.renderVersions = function (root, app) {
    var doc = app.doc, tok = app.tok;
    BM.clear(root);
    var wrap = h('div', { class: 'wrap' });
    root.appendChild(wrap);

    wrap.appendChild(h('div', { class: 'panel-head' },
      h('h2', null, 'Versions'),
      h('span', { class: 'spacer' }),
      h('button', { type: 'button', class: 'btn primary', onclick: function () {
        var v = BM.duplicateVersion(doc, doc.activeVersion, 'Version ' + (doc.versions.length + 1));
        app.touch(); app.render();
        BM.say('Made “' + v.name + '”, a copy of the version you were on.');
        var inp = document.querySelector('[data-vid="' + v.id + '"] input');
        if (inp) { inp.focus(); inp.select(); }
      } }, 'Copy current version')));
    wrap.appendChild(h('p', { class: 'hint' },
      'Try a different choice without losing the first one: copy a version, change some tactics, then play both out loud. ' +
      'Write down what happened, then compare.'));

    // ----- cards -----
    var grid = h('div', { class: 'versions-grid' });
    doc.versions.forEach(function (v) {
      var active = v.id === doc.activeVersion;
      var name = h('input', { type: 'text', value: v.name, 'aria-label': 'Version name' });
      name.addEventListener('input', function () { v.name = name.value || 'Untitled version'; app.touch(); });
      name.addEventListener('change', function () { renderCompare(); });
      var noteId = 'note-' + v.id;
      var note = h('textarea', { id: noteId, rows: '4', placeholder: 'e.g. “Threatening him in beat 4 made the end land harder, but I rushed beat 2.”' });
      note.value = v.note;
      note.addEventListener('input', function () { v.note = note.value; app.touch(); });
      var tipCount = v.beats.filter(function (b) { return BM.checkTactic(b.tactic).length; }).length;
      var empty = v.beats.filter(function (b) { return !b.tactic.trim(); }).length;

      grid.appendChild(h('section', { class: 'card version-card', 'data-vid': v.id, 'aria-label': v.name },
        h('h3', null, name, active ? h('span', { class: 'badge' }, 'Current') : null),
        h('p', { class: 'meta' }, v.beats.length + ' beat' + (v.beats.length === 1 ? '' : 's') +
          (empty ? ' · ' + empty + ' without a tactic' : '') +
          (tipCount ? ' · ' + tipCount + ' with tips' : '') + ' · made ' + fmtDate(v.created)),
        h('label', { for: noteId }, 'What happened when you tried it out loud?'),
        note,
        h('div', { class: 'row', style: 'margin-top:.6rem' },
          active ? null : h('button', { type: 'button', class: 'btn small', onclick: function () {
            doc.activeVersion = v.id; app.touch(); app.render(); BM.say('Now working on “' + v.name + '”.');
          } }, 'Make current'),
          h('button', { type: 'button', class: 'btn small', onclick: function () {
            doc.activeVersion = v.id; app.touch(); app.go('beats');
          } }, 'Edit beats'),
          h('button', { type: 'button', class: 'btn small', onclick: function () {
            var c = BM.duplicateVersion(doc, v.id, v.name + ' (copy)'); app.touch(); app.render(); BM.say('Copied to “' + c.name + '”.');
          } }, 'Copy'),
          doc.versions.length > 1 ? h('button', { type: 'button', class: 'btn small danger', onclick: function () {
            BM.confirm('Delete “' + v.name + '”?', 'Its beats and notes will be removed. Your other versions stay as they are.', 'Delete version', function () {
              BM.deleteVersion(doc, v.id); app.touch(); app.render(); BM.say('Version deleted.');
            });
          } }, 'Delete') : null)));
    });
    wrap.appendChild(grid);

    // ----- compare -----
    var compareBox = h('section', { class: 'card', style: 'margin-top:1.25rem', 'aria-labelledby': 'cmpTitle' });
    wrap.appendChild(compareBox);

    var state = app._cmp || (app._cmp = {});
    function renderCompare() {
      BM.clear(compareBox);
      compareBox.appendChild(h('h3', { id: 'cmpTitle' }, 'Compare side by side'));
      if (doc.versions.length < 2) {
        compareBox.appendChild(h('p', { class: 'hint' }, 'Make a second version (copy one above) to compare them here.'));
        return;
      }
      if (!tok.words.length) { compareBox.appendChild(h('p', { class: 'hint' }, 'Add text in Set up first.')); return; }
      var ids = doc.versions.map(function (v) { return v.id; });
      if (ids.indexOf(state.a) === -1) state.a = doc.activeVersion;
      if (ids.indexOf(state.b) === -1 || state.b === state.a) state.b = ids.filter(function (x) { return x !== state.a; })[0];
      function picker(id, key, label) {
        var s = h('select', { id: id }, doc.versions.map(function (v) { return h('option', { value: v.id, selected: v.id === state[key] }, v.name); }));
        s.style.width = 'auto';
        s.addEventListener('change', function () { state[key] = s.value; renderCompare(); });
        return h('div', null, h('label', { for: id }, label), s);
      }
      var onlyDiff = h('input', { type: 'checkbox', id: 'cmpOnly', checked: !!state.only });
      onlyDiff.addEventListener('change', function () { state.only = onlyDiff.checked; renderCompare(); });

      var vA = BM.getVersion(doc, state.a), vB = BM.getVersion(doc, state.b);
      var rows = BM.compareRows(tok, vA, vB);
      var diffs = rows.filter(function (r) { return r.differs; }).length;

      function cell(side, label) {
        if (!side.starts) return h('td', { class: 'tac', 'data-label': label }, h('span', { class: 'cont' }, '↑ same tactic continues'));
        var t = BM.typeInfo(side.beat.type);
        return h('td', { class: 'tac', 'data-label': label },
          h('div', { class: 'tacname' }, side.beat.tactic.trim() || '(no tactic)'),
          t ? h('span', { class: 'type-tag type-' + t.id }, t.label) : null,
          side.beat.note.trim() ? h('div', { class: 'small muted' }, side.beat.note.trim()) : null);
      }

      var tbody = h('tbody');
      rows.forEach(function (r) {
        if (state.only && !r.differs) return;
        tbody.appendChild(h('tr', { class: r.differs ? 'differs' : null },
          h('td', { class: 'text' }, BM.textRun(tok, r.start, r.end, { me: doc.header.character, slash: r.start > 0 })),
          cell(r.a, vA.name), cell(r.b, vB.name)));
      });

      compareBox.appendChild(h('div', { class: 'row', style: 'align-items:flex-end;margin-bottom:.75rem' },
        picker('cmpA', 'a', 'Left'), picker('cmpB', 'b', 'Right'),
        h('label', { class: 'toggle', for: 'cmpOnly' }, onlyDiff, 'Only show differences')));
      compareBox.appendChild(h('p', { class: 'hint', role: 'status' },
        diffs ? diffs + ' place' + (diffs === 1 ? '' : 's') + ' where the two versions play something different (highlighted).' :
          'These two versions are the same so far.'));
      var notesRow = (vA.note.trim() || vB.note.trim()) ? h('div', { class: 'versions-grid', style: 'margin-bottom:.75rem' },
        [vA, vB].map(function (v) { return h('div', { class: 'small' }, h('strong', null, v.name + ': '), v.note.trim() || h('span', { class: 'muted' }, 'no note yet')); })) : null;
      if (notesRow) compareBox.appendChild(notesRow);
      compareBox.appendChild(h('div', { style: 'overflow-x:auto' }, h('table', { class: 'compare-table' },
        h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Text'), h('th', { scope: 'col' }, vA.name), h('th', { scope: 'col' }, vB.name))),
        tbody)));
    }
    renderCompare();
  };
})();

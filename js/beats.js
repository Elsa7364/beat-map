/* Step 2: mark beats in the text and write a tactic for each one. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var h = BM.h;
  var narrowMQ = window.matchMedia('(max-width: 900px)');

  function excerpt(tok, start, max) {
    var words = tok.words.slice(start, start + (max || 8)).map(function (w) { return w.text; }).join(' ');
    return words + (start + (max || 8) < tok.words.length ? '…' : '');
  }
  function tacticLabel(b) { return b.tactic.trim() || 'No tactic yet'; }

  BM.renderBeats = function (root, app) {
    var tok = app.tok, n = tok.words.length;
    BM.clear(root);
    if (!n) {
      root.appendChild(h('div', { class: 'wrap' }, h('div', { class: 'card empty' },
        h('p', null, 'There is no text yet.'),
        h('button', { type: 'button', class: 'btn primary', onclick: function () { app.go('setup'); } }, 'Paste your text in Set up'))));
      return;
    }
    if (app.cursor == null || app.cursor >= n) app.cursor = 0;

    var mark = h('div', {
      class: 'marktext', role: 'group', id: 'marktext',
      'aria-label': 'Script text. Use the arrow keys to move between words, Enter to add or open a beat, Delete to remove it.',
      'aria-describedby': 'markHint'
    });
    var inspector = h('aside', { class: 'card inspector', 'aria-label': 'Beat details' });
    var listUnder = h('div', { class: 'card list-under', style: 'margin-top:1rem' });
    var layout = h('div', { class: 'beats-layout' },
      h('div', null,
        h('p', { class: 'hint', id: 'markHint', style: 'margin:0 0 .5rem' },
          'Tap between two words to drop a slash. Tap a slash to open it. Keyboard: Tab into the text, ← → to move, Enter to add or open, Delete to remove.'),
        mark, listUnder),
      inspector);

    root.appendChild(h('div', { class: 'wrap' },
      h('div', { class: 'panel-head' }, h('h2', null, 'Mark beats'), h('span', { class: 'spacer' }), app.versionBar()),
      sampleGuide(),
      layout));

    // A short "try this" card on copies of samples. After "Got it" it shrinks to one line.
    function sampleGuide() {
      var rec = BM.sampleCopy(app.doc);
      if (!rec) return null;
      var box = h('div');
      var startOver = function () { return h('button', { type: 'button', class: 'btn small', onclick: BM.startSampleOver }, 'Start over'); };
      function draw() {
        BM.clear(box);
        if (rec.hideGuide) {
          box.appendChild(h('div', { class: 'sample-bar hint' },
            h('span', null, 'This is your copy of a sample.'), startOver(),
            h('button', { type: 'button', class: 'btn small ghost', onclick: function () { rec.hideGuide = false; BM.setSampleGuideHidden(app.doc, false); draw(); } }, 'Show tips')));
          return;
        }
        box.appendChild(h('div', { class: 'card sample-guide', role: 'note' },
          h('p', null, h('strong', null, 'This is your own copy to play with.'), ' Nothing you change here can break the sample.'),
          h('ul', null,
            h('li', null, 'Tap a red slash to see its tactic and write a note.'),
            h('li', null, 'Tap between two words to add a beat of your own.'),
            h('li', null, 'Change anything. You can always start over.')),
          h('div', { class: 'row' },
            h('button', { type: 'button', class: 'btn primary small', onclick: function () { rec.hideGuide = true; BM.setSampleGuideHidden(app.doc, true); draw(); } }, 'Got it'),
            startOver())));
      }
      draw();
      return box;
    }

    // ----- the text -----
    function renderText() {
      var v = app.version(), sel = app.sel;
      var segs = BM.segments(tok, v);
      var selSeg = null;
      if (sel != null) segs.forEach(function (s) { if (s.beat.at === sel) selSeg = s; });
      var me = (app.doc.header.character || '').trim().toLowerCase();
      var frag = document.createDocumentFragment();
      tok.lines.forEach(function (L) {
        var partner = me && L.who && L.who.toLowerCase() !== me;
        var line = h('div', { class: 'line' + (L.blankBefore ? ' gap-before' : '') + (partner ? ' partner' : '') });
        if (L.label) line.appendChild(h('span', { class: 'speaker' }, L.label));
        for (var i = L.start; i < L.end; i++) {
          line.appendChild(gapEl(i, v)); // the gap just before word i
          var w = tok.words[i];
          var inSel = selSeg && i >= selSeg.start && i < selSeg.end;
          line.appendChild(h('span', { class: 'w' + (w.dir ? ' dir' : '') + (inSel ? ' in-sel' : ''), 'data-i': i }, w.text));
        }
        frag.appendChild(line);
      });
      BM.clear(mark).appendChild(frag);
    }

    function gapEl(at, v) {
      var beat = BM.beatAt(v, at) || (at === 0 ? v.beats[0] : null);
      var w = tok.words[at];
      var first = at === tok.lines[w.line].start;
      var cls = 'gap' + (beat ? ' has-beat' : '') + (at === 0 ? ' opening' : '') + (app.sel === at && beat ? ' selected' : '');
      var label;
      if (at === 0) label = 'Opening tactic: ' + tacticLabel(beat) + '. Press Enter to edit.';
      else if (beat) {
        var t = BM.typeInfo(beat.type);
        label = 'Beat ' + BM.beatNumber(v, beat) + (t ? ', ' + t.label : '') + ': ' + tacticLabel(beat) +
          ', before “' + w.text + '”. Press Enter to edit, Delete to remove.';
      } else label = 'Between “' + tok.words[at - 1].text + '” and “' + w.text + '”. Press Enter to add a beat.';
      var el = h('span', { class: cls, 'data-at': at, role: 'button', tabindex: at === app.cursor ? '0' : '-1', 'aria-label': label });
      // The space between words sits outside the gap so it collapses normally at line ends.
      var frag = document.createDocumentFragment();
      if (!first && !w.glue) frag.appendChild(document.createTextNode(' '));
      frag.appendChild(el);
      if (beat) {
        var tips = BM.checkTactic(beat.tactic);
        var t2 = BM.typeInfo(beat.type);
        el.appendChild(h('span', { class: 'beatmark', 'aria-hidden': 'true' },
          at === 0 ? null : h('span', { class: 'slash' }, '/'),
          h('span', { class: 'pill' + (beat.tactic.trim() ? '' : ' empty-tactic') + (tips.length ? ' warn' : ''),
            title: (t2 ? t2.label + ': ' : '') + tacticLabel(beat) },
            h('span', { class: 'num' }, String(BM.beatNumber(v, beat))),
            beat.tactic.trim() ? beat.tactic.trim().replace(/^to\s+/i, '') : (at === 0 ? 'opening tactic' : 'tactic?'))));
        frag.appendChild(document.createTextNode(' '));
      }
      return frag;
    }

    function focusGap(at) {
      app.cursor = at;
      var old = mark.querySelector('.gap[tabindex="0"]');
      if (old) old.setAttribute('tabindex', '-1');
      var el = mark.querySelector('.gap[data-at="' + at + '"]');
      if (el) { el.setAttribute('tabindex', '0'); el.focus(); el.scrollIntoView({ block: 'nearest' }); }
    }

    function select(at, opts) {
      opts = opts || {};
      var v = app.version();
      if (at > 0 && !BM.beatAt(v, at)) {
        BM.toggleBeat(v, at);
        app.touch();
        BM.say('Beat added before “' + tok.words[at].text + '”.');
      }
      app.sel = at;
      app.cursor = at;
      renderText();
      renderInspector(opts.focusTactic);
      if (!opts.focusTactic && opts.keepFocus) focusGap(at);
    }

    function removeBeat(at) {
      var v = app.version();
      if (at <= 0 || !BM.beatAt(v, at)) return;
      BM.toggleBeat(v, at);
      app.touch();
      if (app.sel === at) app.sel = null;
      renderText();
      renderInspector();
      focusGap(at);
      BM.say('Beat removed.');
    }

    mark.addEventListener('click', function (e) {
      var gap = e.target.closest('.gap');
      var at;
      if (gap) at = Number(gap.dataset.at);
      else {
        var w = e.target.closest('.w');
        if (!w) return;
        var i = Number(w.dataset.i), r = w.getBoundingClientRect();
        at = e.clientX < r.left + r.width / 2 ? i : i + 1;
        if (at >= n) return;
        // Clicking the left half of the first word in a line means "before this word".
      }
      select(at);
    });

    mark.addEventListener('keydown', function (e) {
      var gap = e.target.closest('.gap');
      if (!gap) return;
      var at = Number(gap.dataset.at), v = app.version();
      var beats = BM.sortBeats(v).beats.map(function (b) { return b.at; });
      var next = null;
      switch (e.key) {
        case 'ArrowRight': next = Math.min(at + 1, n - 1); break;
        case 'ArrowLeft': next = Math.max(at - 1, 0); break;
        case 'ArrowDown': next = beats.filter(function (b) { return b > at; })[0]; if (next == null) next = n - 1; break;
        case 'ArrowUp': next = beats.filter(function (b) { return b < at; }).pop(); if (next == null) next = 0; break;
        case 'Home': next = 0; break;
        case 'End': next = n - 1; break;
        case 'Enter': case ' ':
          e.preventDefault(); select(at, { focusTactic: true }); return;
        case 'Delete': case 'Backspace':
          e.preventDefault(); removeBeat(at); return;
        default: return;
      }
      e.preventDefault();
      focusGap(next);
    });

    // ----- the inspector -----
    function beatList(v) {
      var ol = h('ol', { class: 'beat-list', 'aria-label': 'All beats' });
      BM.sortBeats(v).beats.forEach(function (b, i) {
        var t = BM.typeInfo(b.type);
        var tips = BM.checkTactic(b.tactic);
        ol.appendChild(h('li', null, h('button', {
          type: 'button', 'aria-current': app.sel === b.at ? 'true' : 'false',
          onclick: function () {
            select(b.at);
            var el = mark.querySelector('.gap[data-at="' + b.at + '"]');
            if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }
        },
          h('span', { class: 'num' }, String(i + 1)),
          h('span', { class: 'type-tag ' + (t ? 'type-' + t.id : 'type-none') }, t ? t.short : (b.at === 0 ? 'OPEN' : '—')),
          h('span', { class: 'tac' }, tacticLabel(b)),
          tips.length ? h('span', { class: 'tip-dot', title: tips.length + ' tip(s)', style: 'color:var(--warn)' }, '●') : null)));
      });
      return ol;
    }

    function renderInspector(focusTactic) {
      var v = app.version();
      var beat = app.sel != null ? (app.sel === 0 ? BM.sortBeats(v).beats[0] : BM.beatAt(v, app.sel)) : null;
      var narrow = narrowMQ.matches;
      BM.clear(inspector);
      BM.clear(listUnder).appendChild(h('div', null, h('h3', null, 'All beats (' + v.beats.length + ')'), beatList(v)));
      inspector.hidden = narrow && !beat;
      layout.classList.toggle('sheet-open', narrow && !!beat);

      if (!beat) {
        inspector.appendChild(h('div', null,
          h('h3', null, 'Beats'),
          h('p', { class: 'hint' }, 'Select a slash, or tap between two words to add one. Beat 1 is your opening tactic: what you do from the first word.'),
          h('div', { class: 'list-in' }, beatList(v))));
        return;
      }

      var num = BM.beatNumber(v, beat);
      var total = v.beats.length;
      var sorted = v.beats;
      function go(delta) {
        var k = sorted.indexOf(beat) + delta;
        if (k >= 0 && k < sorted.length) {
          select(sorted[k].at);
          var el = mark.querySelector('.gap[data-at="' + sorted[k].at + '"]');
          if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      }
      function closeSheet() {
        var at = app.sel;
        app.sel = null; renderText(); renderInspector();
        if (at != null) focusGap(at);
      }

      var tips = BM.tipsBox('tactic');
      var tf = BM.tacticField({
        id: 'beatTactic', value: beat.tactic,
        onInput: function (val) { beat.tactic = val; tips.update(val); app.touch(); renderText(); refreshLists(); }
      });
      tips.update(beat.tactic);

      var typeSet = null;
      if (beat.at > 0) {
        typeSet = h('fieldset', { class: 'type-choices' }, h('legend', null, 'Beat type'),
          BM.BEAT_TYPES.map(function (t) {
            var r = h('input', { type: 'radio', name: 'beatType', value: t.id, checked: beat.type === t.id });
            r.addEventListener('change', function () {
              beat.type = t.id; app.touch(); renderText(); refreshLists();
              if (moreSum) moreSum.textContent = ' · ' + t.label;
            });
            return h('label', { class: 'type-choice type-' + t.id }, r, h('span', null, t.label, h('small', null, t.help)));
          }));
      }
      var disc = null;
      if (beat.at > 0) {
        var cb = h('input', { type: 'checkbox', id: 'beatDisc', checked: beat.discovery });
        cb.addEventListener('change', function () { beat.discovery = cb.checked; app.touch(); });
        disc = h('label', { class: 'check', for: 'beatDisc' }, cb,
          h('span', null, 'Comes after a discovery', h('br'), h('span', { class: 'hint' }, 'You just noticed something your partner said or did.')));
      }
      var section = h('input', { type: 'text', id: 'beatSection', value: beat.section, placeholder: 'e.g. Opening up' });
      section.addEventListener('input', function () { beat.section = section.value; app.touch(); });
      var note = h('textarea', { id: 'beatNote', rows: '2', placeholder: 'e.g. Slow down. Look at her before the question.' });
      note.value = beat.note;
      note.addEventListener('input', function () { beat.note = note.value; app.touch(); });

      // Less-used settings stay folded away so a beat opens with just Tactic and Note.
      var typeNow = BM.typeInfo(beat.type);
      var moreSum = h('span', { class: 'more-sum' }, typeNow ? ' · ' + typeNow.label : '');
      var more = h('details', { class: 'more' },
        h('summary', null, 'More options', moreSum),
        typeSet ? h('div', { class: 'field' }, typeSet) : null,
        disc ? h('div', { class: 'field' }, disc) : null,
        h('div', { class: 'field' }, h('label', { for: 'beatSection' }, 'Section title (optional)'), section,
          h('p', { class: 'hint' }, 'Starts a new section here on the printed script.')),
        beat.at > 0 ? h('button', { type: 'button', class: 'btn danger', onclick: function () { removeBeat(beat.at); } }, 'Remove this beat') : null);
      more.open = !!BM.store.getPref('beatMore', false);
      more.addEventListener('toggle', function () { BM.store.setPref('beatMore', more.open); });

      inspector.appendChild(h('div', null,
        h('div', { class: 'row', style: 'margin-bottom:.5rem' },
          h('h3', { style: 'margin:0' }, beat.at === 0 ? 'Opening tactic' : 'Beat ' + num + ' of ' + total),
          h('span', { class: 'spacer' }),
          h('button', { type: 'button', class: 'btn small', 'aria-label': 'Previous beat', disabled: num <= 1, onclick: function () { go(-1); } }, '←'),
          h('button', { type: 'button', class: 'btn small', 'aria-label': 'Next beat', disabled: num >= total, onclick: function () { go(1); } }, '→'),
          h('button', { type: 'button', class: 'btn small close-sheet', 'aria-label': 'Close beat details', onclick: closeSheet }, 'Done')),
        h('p', { class: 'hint' }, 'Starts at: “' + excerpt(tok, beat.at) + '”'),
        h('div', { class: 'field' },
          h('label', { for: 'beatTactic' }, 'Tactic'),
          tf.el,
          h('div', { class: 'row', style: 'margin-top:.4rem' },
            h('button', { type: 'button', class: 'btn small', onclick: function () { BM.verbBank(tf.setVerb); } }, 'Browse verbs')),
          tips.el),
        h('div', { class: 'field' }, h('label', { for: 'beatNote' }, 'Note'), note),
        more,
        h('hr', { style: 'border:0;border-top:1px solid var(--line);margin:1rem 0' }),
        h('div', { class: 'list-in' }, h('h3', null, 'All beats'), beatList(v))));

      inspector.onkeydown = function (e) {
        if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); closeSheet(); }
      };
      if (focusTactic) tf.input.focus();
    }

    function refreshLists() {
      var v = app.version();
      inspector.querySelectorAll('.list-in').forEach(function (el) {
        var head = el.querySelector('h3');
        BM.clear(el); if (head) el.appendChild(head); el.appendChild(beatList(v));
      });
      BM.clear(listUnder).appendChild(h('div', null, h('h3', null, 'All beats (' + v.beats.length + ')'), beatList(v)));
    }

    renderText();
    renderInspector();
    narrowMQ.onchange = function () { if (app.tab === 'beats') renderInspector(); };
  };
})();

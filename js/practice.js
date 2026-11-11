/* Step 5: practice. Read it, run it from first letters, or drill cue cards. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var h = BM.h;
  var MODES = [
    { id: 'read', label: 'Read' },
    { id: 'letters', label: 'First letters' },
    { id: 'cards', label: 'Cue cards' }
  ];

  function tacticLine(beat) {
    var t = BM.typeInfo(beat.type);
    return h('div', { class: 'chunk-tactic' }, h('span', null, beat.tactic.trim() || '(no tactic yet)'),
      t ? h('span', { class: 'type-tag type-' + t.id }, t.label) : null);
  }

  // Cue card shortcut keys work from anywhere on the page while cards are showing.
  document.addEventListener('keydown', function (e) {
    if (BM.app && BM.app.tab === 'practice' && BM._cardKeys) BM._cardKeys(e);
  });

  BM.renderPractice = function (root, app) {
    BM._cardKeys = null;
    var tok = app.tok, doc = app.doc;
    BM.clear(root);
    if (!tok.words.length) {
      root.appendChild(h('div', { class: 'wrap' }, h('div', { class: 'card empty' },
        h('p', null, 'Add your text in Set up first.'),
        h('button', { type: 'button', class: 'btn primary', onclick: function () { app.go('setup'); } }, 'Go to Set up'))));
      return;
    }
    var mode = BM.store.getPref('practiceMode', 'read');
    var showTactics = BM.store.getPref('practiceTactics', true);
    var stage = h('div');

    var modeButtons = h('div', { class: 'row', role: 'group', 'aria-label': 'Practice mode' }, MODES.map(function (m) {
      return h('button', { type: 'button', class: 'btn', 'aria-pressed': m.id === mode ? 'true' : 'false', onclick: function () {
        mode = m.id; BM.store.setPref('practiceMode', mode);
        Array.prototype.forEach.call(modeButtons.children, function (b, i) { b.setAttribute('aria-pressed', MODES[i].id === mode ? 'true' : 'false'); });
        draw();
      } }, m.label);
    }));
    var tacticsCb = h('input', { type: 'checkbox', id: 'prTactics', checked: showTactics });
    tacticsCb.addEventListener('change', function () { showTactics = tacticsCb.checked; BM.store.setPref('practiceTactics', showTactics); draw(); });

    root.appendChild(h('div', { class: 'wrap' },
      h('div', { class: 'panel-head' }, h('h2', null, 'Practice'), h('span', { class: 'spacer' }), app.versionBar()),
      h('div', { class: 'practice-tools' }, modeButtons, h('span', { class: 'spacer' }),
        h('label', { class: 'toggle', for: 'prTactics' }, tacticsCb, 'Show tactics')),
      stage));

    function draw() {
      BM._cardKeys = null;
      BM.clear(stage);
      if (mode === 'letters') drawLetters();
      else if (mode === 'cards') drawCards();
      else drawRead();
    }

    // ----- Read -----
    function drawRead() {
      var sheet = h('div', { class: 'practice-sheet' });
      BM.segments(tok, app.version()).forEach(function (s) {
        if (s.start >= s.end) return;
        sheet.appendChild(h('div', { class: 'chunk' },
          showTactics ? tacticLine(s.beat) : null,
          BM.textRun(tok, s.start, s.end, { me: doc.header.character, slash: s.start > 0 })));
      });
      stage.appendChild(h('p', { class: 'hint' }, 'Read it out loud. Play each tactic on your partner, and feel where it stops working.'));
      stage.appendChild(sheet);
    }

    // ----- First letters -----
    function drawLetters() {
      var me = String(doc.header.character || '').trim().toLowerCase();
      var hasMe = me && tok.lines.some(function (l) { return (l.who || '').toLowerCase() === me; });
      var revealed = app._revealed || (app._revealed = {});
      var sheet = h('div', { class: 'practice-sheet', role: 'group',
        'aria-label': 'Your lines as first letters. Use the arrow keys to move between words and Enter to reveal one.' });
      var buttons = [];

      function wordBtn(i) {
        var w = tok.words[i];
        var open = !!revealed[i];
        var b = h('button', {
          type: 'button', class: 'fl-word' + (open ? '' : ' hidden-word'), 'data-i': i, tabindex: '-1',
          'aria-label': open ? w.text : 'Hidden word starting with ' + BM.firstLetters(w.text).replace(/[^A-Za-z0-9]/g, '')
        }, open ? w.text : BM.firstLetters(w.text));
        buttons.push(b);
        return b;
      }

      BM.segments(tok, app.version()).forEach(function (s) {
        if (s.start >= s.end) return;
        var chunk = h('div', { class: 'chunk' }, showTactics ? tacticLine(s.beat) : null);
        var text = h('span', { class: 'chunk-text' });
        if (s.start > 0) text.appendChild(h('span', { class: 'slash', 'aria-hidden': 'true' }, '/'));
        for (var i = s.start; i < s.end; i++) {
          var w = tok.words[i], L = tok.lines[w.line];
          var lineStart = i === L.start;
          if (lineStart && i > s.start) text.appendChild(h('span', { class: 'br' + (L.blankBefore ? ' para' : '') }));
          if (lineStart && L.label) text.appendChild(h('span', { class: 'sp' }, L.label + ' '));
          else if (i > s.start && !w.glue) text.appendChild(document.createTextNode(' '));
          var mine = !hasMe || (L.who || '').toLowerCase() === me;
          if (mine && !w.dir) text.appendChild(wordBtn(i));
          else text.appendChild(h('span', { class: w.dir ? 'dir' : 'partner' }, w.text));
        }
        chunk.appendChild(text);
        sheet.appendChild(chunk);
      });
      if (buttons[0]) buttons[0].setAttribute('tabindex', '0');

      function toggle(b) {
        var i = Number(b.dataset.i);
        revealed[i] = !revealed[i];
        b.textContent = revealed[i] ? tok.words[i].text : BM.firstLetters(tok.words[i].text);
        b.classList.toggle('hidden-word', !revealed[i]);
        b.setAttribute('aria-label', revealed[i] ? tok.words[i].text : 'Hidden word starting with ' + BM.firstLetters(tok.words[i].text).replace(/[^A-Za-z0-9]/g, ''));
      }
      function focusAt(k) {
        k = Math.max(0, Math.min(buttons.length - 1, k));
        buttons.forEach(function (b, j) { b.setAttribute('tabindex', j === k ? '0' : '-1'); });
        buttons[k].focus();
      }
      sheet.addEventListener('click', function (e) {
        var b = e.target.closest('.fl-word');
        if (!b) return;
        toggle(b);
        focusAt(buttons.indexOf(b));
      });
      sheet.addEventListener('keydown', function (e) {
        var k = buttons.indexOf(document.activeElement);
        if (k === -1) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); focusAt(k + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); focusAt(k - 1); }
        else if (e.key === 'Home') { e.preventDefault(); focusAt(0); }
        else if (e.key === 'End') { e.preventDefault(); focusAt(buttons.length - 1); }
      });
      function nextHidden() {
        var b = buttons.filter(function (x) { return x.classList.contains('hidden-word'); })[0];
        if (b) { toggle(b); b.scrollIntoView({ block: 'nearest' }); BM.say(tok.words[Number(b.dataset.i)].text); }
        else BM.say('Every word is showing.');
      }
      function setAll(open) {
        buttons.forEach(function (b) { var i = Number(b.dataset.i); if (!!revealed[i] !== open) toggle(b); });
      }

      stage.appendChild(h('p', { class: 'hint' },
        hasMe ? 'Your lines show only the first letter of each word; your partner’s lines stay readable. Tap a word to check it.'
          : 'Only the first letter of each word is showing. Say the full line, then tap a word to check it.'));
      stage.appendChild(h('div', { class: 'row', style: 'margin-bottom:.75rem' },
        h('button', { type: 'button', class: 'btn', onclick: nextHidden }, 'Reveal next word'),
        h('button', { type: 'button', class: 'btn', onclick: function () { setAll(true); } }, 'Show all'),
        h('button', { type: 'button', class: 'btn', onclick: function () { setAll(false); } }, 'Hide all')));
      stage.appendChild(sheet);
    }

    // ----- Cue cards -----
    function drawCards() {
      var cards = BM.cueCards(doc, tok, app.version());
      var st = app._cards || (app._cards = { i: 0, shown: false, order: null, shuffled: false });
      if (!st.order || st.order.length !== cards.length) { st.order = cards.map(function (_, k) { return k; }); st.i = 0; st.shown = false; st.shuffled = false; }
      if (!cards.length) { stage.appendChild(h('p', { class: 'empty' }, 'No lines to practise yet.')); return; }
      st.i = Math.min(st.i, cards.length - 1);

      var card = h('div', { class: 'card cue-card', tabindex: '-1', 'aria-live': 'polite', 'aria-atomic': 'true' });
      function show() {
        var c = cards[st.order[st.i]];
        BM.clear(card);
        card.appendChild(h('p', { class: 'progress' }, 'Card ' + (st.i + 1) + ' of ' + cards.length + (st.shuffled ? ' (shuffled)' : '')));
        if (showTactics) {
          card.appendChild(h('div', { class: 'cue-tactic' }, c.tactics.map(function (b, k) {
            return [k ? h('span', { class: 'muted', style: 'font-weight:400' }, ' then ') : null, b.tactic.trim() || '(no tactic)'];
          })));
        }
        card.appendChild(h('div', { class: 'cue-prev' },
          c.cue ? [h('span', { class: 'small', style: 'font-family:var(--sans);font-weight:700;display:block' }, c.cue.who ? 'Cue: ' + c.cue.who : 'Your previous line ends:'), c.cue.text]
            : h('span', { class: 'small' }, 'This is the top of the piece.')));
        card.appendChild(st.shown
          ? h('div', { class: 'cue-line' }, BM.textRun(tok, c.start, c.end, { me: doc.header.character }))
          : h('div', { class: 'cue-line hidden' }, 'Say your line out loud, then reveal it.'));
        revealBtn.textContent = st.shown ? 'Hide line' : 'Reveal line';
        prevBtn.disabled = st.i === 0;
        nextBtn.disabled = st.i === cards.length - 1;
      }
      function go(d) { st.i = Math.max(0, Math.min(cards.length - 1, st.i + d)); st.shown = false; show(); }
      var revealBtn = h('button', { type: 'button', class: 'btn primary', onclick: function () { st.shown = !st.shown; show(); } }, 'Reveal line');
      var prevBtn = h('button', { type: 'button', class: 'btn', onclick: function () { go(-1); } }, '← Previous');
      var nextBtn = h('button', { type: 'button', class: 'btn', onclick: function () { go(1); } }, 'Next →');
      var shuffleBtn = h('button', { type: 'button', class: 'btn', onclick: function () {
        st.shuffled = !st.shuffled;
        st.order = cards.map(function (_, k) { return k; });
        if (st.shuffled) for (var k = st.order.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)); var t = st.order[k]; st.order[k] = st.order[j]; st.order[j] = t; }
        st.i = 0; st.shown = false; show();
        shuffleBtn.setAttribute('aria-pressed', st.shuffled ? 'true' : 'false');
      }, 'aria-pressed': st.shuffled ? 'true' : 'false' }, 'Shuffle');

      stage.appendChild(h('p', { class: 'hint' }, 'Read the cue and the tactic, say your line, then reveal it to check. Keys: Space reveals, ← → move between cards.'));
      stage.appendChild(card);
      stage.appendChild(h('div', { class: 'row', style: 'justify-content:center;margin-top:1rem' }, prevBtn, revealBtn, nextBtn, shuffleBtn));
      show();

      BM._cardKeys = function (e) {
        if (mode !== 'cards' || !card.isConnected || e.target.closest('input, select, textarea, dialog, .menu')) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
        else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); st.shown = !st.shown; show(); }
      };
    }

    draw();
  };
})();

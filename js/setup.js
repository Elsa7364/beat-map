/* Step 1: header (Scene, Character, Scene Objective) and the script text. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var h = BM.h;

  /** Live tips + test sentence under a tactic/objective box. Returns {el, update(value)}. */
  BM.tipsBox = function (kind) {
    var sentence = h('p', { class: 'test-sentence', 'aria-live': 'polite' });
    var list = h('ul', { class: 'tips' });
    function update(value) {
      var tips = BM.checkTactic(value, { kind: kind });
      sentence.textContent = BM.testSentence(value);
      sentence.className = 'test-sentence' + (value.trim() && !tips.length ? ' good' : '');
      BM.clear(list);
      tips.forEach(function (t) { list.appendChild(h('li', { class: 'tip' }, h('strong', null, t.title), t.text)); });
    }
    return { el: h('div', null, sentence, list), update: update };
  };

  BM.renderSetup = function (root, app) {
    var doc = app.doc, hd = doc.header;
    var tok = app.tok;
    var speakers = [];
    tok.lines.forEach(function (l) { if (l.label && speakers.indexOf(l.label) === -1) speakers.push(l.label); });

    function field(id, label, value, onInput, extra) {
      var input = h('input', { type: 'text', id: id, value: value, autocomplete: 'off' });
      input.addEventListener('input', function () { onInput(input.value); });
      if (extra && extra.list) input.setAttribute('list', extra.list);
      return h('div', { class: 'field' }, h('label', { for: id }, label), input,
        extra && extra.hint ? h('p', { class: 'hint' }, extra.hint) : null);
    }

    var objTips = BM.tipsBox('objective');
    var objField = BM.tacticField({
      id: 'objective', value: hd.objective, placeholder: 'To … him / her / them',
      onInput: function (v) { hd.objective = v; objTips.update(v); app.touch(); }
    });
    objTips.update(hd.objective);

    var stats = h('p', { class: 'hint', 'aria-live': 'polite' });
    function updateStats() {
      var t = app.tok, n = t.words.length;
      var sp = [];
      t.lines.forEach(function (l) { if (l.label && sp.indexOf(l.label) === -1) sp.push(l.label); });
      stats.textContent = n ? n + ' words · ' + t.lines.length + ' lines' +
        (sp.length ? ' · speakers: ' + sp.join(', ') : ' · monologue') : '';
    }

    var text = h('textarea', { id: 'scriptText', spellcheck: 'false', 'aria-describedby': 'textHint' });
    text.value = doc.text;
    function commitText() {
      if (text.value === doc.text) return;
      var r = app.setText(text.value);
      updateStats();
      if (r && r.lost) BM.say(r.lost + ' beat' + (r.lost === 1 ? '' : 's') + ' could not be kept because the words around them were deleted.');
    }
    text.addEventListener('input', BM.debounce(commitText, 500));
    text.addEventListener('change', commitText); // leaving the box saves right away
    updateStats();

    var isEmpty = !doc.text.trim();
    BM.clear(root).appendChild(h('div', { class: 'wrap' },
      h('div', { class: 'panel-head' }, h('h2', null, 'Set up your script')),
      BM.beatPrimer(isEmpty),
      isEmpty ? h('div', { class: 'card', style: 'margin-bottom:1rem' },
        h('p', { style: 'margin:0' }, 'New here? Paste your own monologue below, or ',
          h('button', { type: 'button', class: 'btn small', onclick: BM.chooseSample }, 'open a sample'),
          ' to see a finished beat map.')) : null,
      h('div', { class: 'setup-grid' },
        h('div', { class: 'card' },
          h('h3', null, 'Header'),
          field('scene', 'Scene', hd.scene, function (v) { hd.scene = v; app.touch(true); },
            { hint: 'Play and scene, e.g. "Hamlet, Act 3 Scene 1".' }),
          field('character', 'Character', hd.character, function (v) { hd.character = v; app.touch(true); },
            { list: 'speakerList', hint: speakers.length ? 'In a scene, use the name exactly as it appears in the text so cue cards can find your speeches.' : 'Who you are playing.' }),
          h('datalist', { id: 'speakerList' }, speakers.map(function (s) { return h('option', { value: s }); })),
          h('div', { class: 'field' },
            h('label', { for: 'objective' }, 'Scene Objective'),
            objField.el,
            h('p', { class: 'hint' }, 'What you want from the other person across the whole scene, starting with "To…".'),
            objTips.el)),
        h('div', { class: 'card' },
          h('div', { class: 'field', style: 'margin:0' },
            h('label', { for: 'scriptText' }, 'Text'),
            h('p', { class: 'hint', id: 'textHint', style: 'margin:0 0 .4rem' },
              'Paste your monologue or scene. For a scene, start each speech with the name in capitals, like "NINA:" or "NINA." ' +
              'You can edit the text later; your beats stay attached to their words.'),
            text,
            stats),
          h('div', { class: 'row', style: 'margin-top:.75rem' }, h('span', { class: 'spacer' }),
            h('button', { type: 'button', class: 'btn primary', onclick: function () { app.go('beats'); } }, 'Next: mark beats →'))))));
  };
})();

(function () {
  'use strict';
  var BM = window.BM, t = BM.test;

  function docWith(text) { var d = BM.newDoc(); d.text = text; return d; }

  t.run('new doc has one version with an opening beat', function () {
    var d = BM.newDoc();
    t.eq(d.versions.length, 1);
    t.eq(d.versions[0].beats.map(function (b) { return b.at; }), [0]);
  });

  t.run('toggle adds and removes beats, never the opening one', function () {
    var v = BM.newDoc().versions[0];
    t.ok(BM.toggleBeat(v, 3).added);
    t.ok(BM.toggleBeat(v, 1).added);
    t.eq(v.beats.map(function (b) { return b.at; }), [0, 1, 3]);
    t.ok(BM.toggleBeat(v, 3).removed);
    BM.toggleBeat(v, 0);
    t.eq(v.beats.map(function (b) { return b.at; }), [0, 1]);
  });

  t.run('segments cover every word', function () {
    var d = docWith('one two three four five');
    var v = d.versions[0];
    BM.toggleBeat(v, 2);
    var segs = BM.segments(BM.tokenize(d.text), v);
    t.eq(segs.map(function (s) { return [s.start, s.end]; }), [[0, 2], [2, 5]]);
  });

  t.run('duplicating a version copies beats without sharing them', function () {
    var d = docWith('one two three four');
    var v1 = d.versions[0];
    BM.toggleBeat(v1, 2).added.tactic = 'To threaten him';
    var v2 = BM.duplicateVersion(d, v1.id, 'Amuse');
    BM.beatAt(v2, 2).tactic = 'To amuse him';
    t.eq(BM.beatAt(v1, 2).tactic, 'To threaten him');
    t.eq(d.activeVersion, v2.id);
  });

  t.run('compare finds the row that differs', function () {
    var d = docWith('one two three four five six');
    var v1 = d.versions[0];
    BM.toggleBeat(v1, 3).added.tactic = 'To threaten him';
    var v2 = BM.duplicateVersion(d, v1.id);
    BM.beatAt(v2, 3).tactic = 'To amuse him';
    var rows = BM.compareRows(BM.tokenize(d.text), v1, v2);
    t.eq(rows.map(function (r) { return r.differs; }), [false, true]);
  });

  t.run('editing the text keeps beats before the same words', function () {
    var d = docWith('alpha beta gamma delta');
    BM.toggleBeat(d.versions[0], 2); // before "gamma"
    var r = BM.changeText(d, 'NEW alpha beta gamma delta');
    t.eq(r.lost, 0);
    t.eq(d.versions[0].beats.map(function (b) { return b.at; }), [0, 3]);
  });

  t.run('deleting the word under a beat moves it to the next word', function () {
    var d = docWith('alpha beta gamma delta');
    BM.toggleBeat(d.versions[0], 2); // before "gamma"
    BM.changeText(d, 'alpha beta delta');
    t.eq(d.versions[0].beats.map(function (b) { return b.at; }), [0, 2]);
  });

  t.run('first letters keep punctuation', function () {
    t.eq(BM.firstLetters('Look,'), 'L,');
    t.eq(BM.firstLetters('“Hello!”'), '“H!”');
    t.eq(BM.firstLetters('I’m'), 'I');
    t.eq(BM.firstLetters('—'), '—');
  });

  t.run('cue cards in a monologue: one per beat', function () {
    var d = docWith('one two three four');
    BM.toggleBeat(d.versions[0], 2);
    var cards = BM.cueCards(d, BM.tokenize(d.text), d.versions[0]);
    t.eq(cards.length, 2);
    t.eq(cards[0].cue, null);
    t.eq(cards[1].cue.text, 'one two');
  });

  t.run('cue cards in a scene: one per speech of my character', function () {
    var d = docWith('ANNA: Hi there.\nBOB: Hello.\nANNA: Bye now.');
    d.header.character = 'Anna';
    var cards = BM.cueCards(d, BM.tokenize(d.text), d.versions[0]);
    t.eq(cards.length, 2);
    t.eq(cards[1].cue, { who: 'BOB', text: 'Hello.' });
  });

  t.run('normalizeDoc rejects other files and repairs beat maps', function () {
    var threw = false;
    try { BM.normalizeDoc({ hello: 1 }); } catch (e) { threw = true; }
    t.ok(threw);
    var d = BM.normalizeDoc({ format: 'beat-map', schema: 1, text: 'a b c',
      versions: [{ name: 'x', beats: [{ at: 1, type: 'bogus' }, { at: 1 }, { at: 99 }] }] });
    t.eq(d.versions[0].beats.map(function (b) { return b.at; }), [0, 1]);
    t.eq(d.versions[0].beats[1].type, null);
  });

  t.run('every sample is a valid beat map', function () {
    t.ok(BM.SAMPLES.length >= 2);
    BM.SAMPLES.forEach(function (s) {
      var d = BM.normalizeDoc(s);
      t.ok(d.text.length > 100, s.header.scene + ' has text');
      var n = BM.tokenize(d.text).words.length;
      d.versions.forEach(function (v) {
        v.beats.forEach(function (b) { t.ok(b.at < n, 'beat inside text'); });
      });
    });
  });
})();

(function () {
  'use strict';
  var BM = window.BM, t = BM.test;

  t.run('splits words and keeps lines', function () {
    var tok = BM.tokenize('To be, or not to be:\nthat is the question.');
    t.eq(tok.words.length, 10);
    t.eq(tok.lines.length, 2);
    t.eq(tok.words[6].text, 'that');
    t.eq(tok.words[6].line, 1);
  });

  t.run('capital speaker labels are not words', function () {
    var tok = BM.tokenize('MACBETH: We will proceed no further.\nLADY MACBETH: Was the hope drunk?');
    t.eq(tok.words[0].text, 'We');
    t.eq(tok.lines[0].label, 'MACBETH');
    t.eq(tok.lines[1].label, 'LADY MACBETH');
    t.ok(BM.isScene(tok));
  });

  t.run('one "Look:" in a monologue is not a speaker', function () {
    var tok = BM.tokenize('Look: I know you have not felt well.');
    t.eq(tok.words[0].text, 'Look:');
    t.ok(!BM.isScene(tok));
  });

  t.run('title-case labels count when repeated', function () {
    var tok = BM.tokenize('Nina: Hello.\nTrep: Hello.\nNina: Goodbye.');
    t.eq(tok.lines[2].label, 'Nina');
    t.eq(tok.words.length, 3);
  });

  t.run('a name alone on a line labels the next line', function () {
    var tok = BM.tokenize('HAMLET.\nTo be, or not to be.\nOPHELIA.\nGood my lord.');
    t.eq(tok.lines.length, 2);
    t.eq(tok.lines[0].label, 'HAMLET.'.replace('.', ''));
    t.eq(tok.lines[1].who, 'OPHELIA');
  });

  t.run('"NAME. text" labels (old play texts)', function () {
    var tok = BM.tokenize('LOMOV. Yes, mine.\nNATALYA STEPANOVNA. What are you talking about?\nI. Am. Here.');
    t.eq(tok.lines[0].label, 'LOMOV');
    t.eq(tok.lines[1].label, 'NATALYA STEPANOVNA');
    t.eq(tok.words[0].text, 'Yes,');
    t.eq(tok.lines[2].label, null);
  });

  t.run('words joined by a dash split after the dash', function () {
    var tok = BM.tokenize('perchance to dream—ay, there’s the rub — so');
    t.eq(tok.words.map(function (w) { return w.text; }),
      ['perchance', 'to', 'dream—', 'ay,', 'there’s', 'the', 'rub', '—', 'so']);
    t.ok(tok.words[3].glue && !tok.words[2].glue);
    t.eq(BM.wordsText(tok, 0, tok.words.length), 'perchance to dream—ay, there’s the rub — so');
  });

  t.run('every sample beat phrase was found', function () { t.eq(BM.SAMPLE_PROBLEMS, []); });

  t.run('stage directions are marked', function () {
    var tok = BM.tokenize('Go now. (She turns away.) Go.');
    t.eq(tok.words.map(function (w) { return w.dir; }), [false, false, true, true, true, false]);
  });

  t.run('word mapping survives an insertion', function () {
    var map = BM.mapWords(['a', 'b', 'c', 'd'], ['a', 'x', 'b', 'c', 'd']);
    t.eq(map, [0, 2, 3, 4]);
  });

  t.run('word mapping marks deleted words', function () {
    var map = BM.mapWords(['a', 'b', 'c', 'd'], ['a', 'c', 'd']);
    t.eq(map, [0, -1, 1, 2]);
  });
})();

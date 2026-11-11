(function () {
  'use strict';
  var BM = window.BM, t = BM.test;
  function codes(s, kind) { return BM.checkTactic(s, { kind: kind }).map(function (x) { return x.code; }); }

  t.run('a good tactic has no tips', function () {
    t.eq(codes('To threaten him'), []);
    t.eq(codes('To playfully intimidate her'), []);
    t.eq(codes('I want to charm them'), []);
    t.eq(codes('To hold her accountable'), []);
    t.eq(codes('To calm her down'), []);
  });

  t.run('empty text has no tips', function () { t.eq(codes(''), []); });

  t.run('"to be" is flagged', function () {
    t.ok(codes('To be kind to her').indexOf('to-be') !== -1);
    t.ok(codes('To show him I am strong').indexOf('to-be') !== -1);
  });

  t.run('emotions are flagged', function () {
    t.ok(codes('To make him jealous').indexOf('emotion') !== -1);
  });

  t.run('negatives are flagged', function () {
    t.ok(codes('To not upset her').indexOf('negative') !== -1);
    t.ok(codes("To make sure he doesn't leave").indexOf('negative') !== -1);
  });

  t.run('verbs you cannot do to someone are flagged', function () {
    t.ok(codes('To contemplate').indexOf('inner') !== -1);
    t.ok(codes('To arrive at the truth').indexOf('solo') !== -1);
  });

  t.run('a missing target is flagged', function () {
    t.eq(codes('To threaten'), ['no-target']);
  });

  t.run('missing "To" is flagged', function () {
    t.ok(codes('threaten him').indexOf('start-to') !== -1);
  });

  t.run('test sentence', function () {
    t.eq(BM.testSentence('To threaten him'), 'I want to threaten him.');
    t.eq(BM.testSentence('charm her'), 'I want to charm her.');
  });

  t.run('verb bank is sorted, unique and free of known problems', function () {
    var v = BM.VERBS;
    t.ok(v.length > 900, 'expected 900+ verbs, got ' + v.length);
    for (var i = 1; i < v.length; i++) t.ok(v[i - 1] < v[i], 'not sorted at ' + v[i]);
    ['anew', 'bridal', 'dessert', 'revok', 'kudize', 'rape'].forEach(function (bad) {
      t.ok(v.indexOf(bad) === -1, bad + ' should not be in the bank');
    });
  });
})();

/* Gentle checks for tactics and objectives.
 * They teach, they never block: each check returns a short tip.
 * The test sentence is: "I want to [active verb] him / her / them." */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});

  function words(s) {
    return String(s || '').toLowerCase().replace(/[‘’]/g, "'")
      .split(/[^a-z']+/).filter(Boolean);
  }

  /**
   * Split a tactic into its parts.
   * "To playfully intimidate her" -> {hasTo: true, verb: 'intimidate', rest: ['her'], adverb: 'playfully'}
   */
  BM.parseTactic = function (text) {
    var w = words(text);
    if (w[0] === 'i' && w[1] === 'want') w = w.slice(2);
    var hasTo = w[0] === 'to';
    if (hasTo) w = w.slice(1);
    var adverb = null;
    if (w.length > 1 && /ly$/.test(w[0]) && w[0] !== 'bully' && w[0] !== 'rally' && w[0] !== 'sully') {
      adverb = w[0]; w = w.slice(1);
    }
    return { hasTo: hasTo, verb: w[0] || '', rest: w.slice(1), adverb: adverb, all: w };
  };

  /** The sentence shown under the tactic box so you can hear whether it works. */
  BM.testSentence = function (text) {
    var t = String(text || '').trim().replace(/[.!]+$/, '');
    if (!t) return '';
    t = t.replace(/^i want\s+/i, '');
    if (!/^to\s/i.test(t)) t = 'to ' + t;
    return 'I want ' + t.charAt(0).toLowerCase() + t.slice(1) + '.';
  };

  /**
   * checkTactic(text, {kind: 'tactic' | 'objective'}) -> [{code, title, text}]
   * An empty list means the tactic passes every check.
   */
  BM.checkTactic = function (text, opts) {
    opts = opts || {};
    var W = BM.CHECK_WORDS, tips = [];
    var raw = String(text || '').trim();
    if (!raw) return tips;
    var p = BM.parseTactic(raw), all = words(raw);
    var label = opts.kind === 'objective' ? 'objective' : 'tactic';
    function has(list, w) { return list.indexOf(w) !== -1; }

    if (!p.hasTo) {
      tips.push({ code: 'start-to', title: 'Start with "To…"',
        text: 'Write every ' + label + ' as an action: "To ' + (p.verb || 'charm') + ' him", not a description.' });
    }

    var be = all.filter(function (w) { return has(W.be, w); })[0];
    if (be) {
      tips.push({ code: 'to-be', title: '"' + be + '" is a form of "to be"',
        text: 'Being something isn\'t playable: you can\'t do "being" to another person. ' +
              'Ask what you would DO to them instead, e.g. "To reassure her" rather than "To be kind to her".' });
    }

    var neg = all.filter(function (w) { return has(W.negative, w); })[0];
    if (neg) {
      tips.push({ code: 'negative', title: 'Phrased as a negative',
        text: 'This says what you won\'t do. Turn it around into what you will do: ' +
              '"To not upset her" could become "To soothe her". Characters chase things; they don\'t chase not-things.' });
    }

    var emo = p.all.slice(p.verb ? 1 : 0).filter(function (w) { return has(W.emotion, w); })[0];
    if (emo) {
      tips.push({ code: 'emotion', title: '"' + emo + '" is a feeling',
        text: 'Feelings show up by themselves when you fight for what you want, so let them. ' +
              'Name the action instead: what does someone who feels ' + emo + ' do to the other person?' });
    }

    if (p.verb && !be) {
      if (has(W.inner, p.verb)) {
        tips.push({ code: 'inner', title: '"To ' + p.verb + '" happens inside you',
          text: 'Your partner can\'t see you ' + p.verb + '. Pick a verb that lands on them: ' +
                'while you ' + p.verb + ', what are you doing to them?' });
      } else if (has(W.solo, p.verb)) {
        tips.push({ code: 'solo', title: 'You can\'t "' + p.verb + '" someone',
          text: 'Try the test sentence: "I want to ' + p.verb + ' him." If it sounds wrong, choose a verb ' +
                'that does something TO the other person.' });
      }
    }

    if (p.verb && !p.rest.length && !be && !neg) {
      tips.push({ code: 'no-target', title: 'Who is it aimed at?',
        text: 'Finish the sentence: "I want to ' + p.verb + ' him / her / them." Naming the person keeps the ' +
              label + ' pointed at your partner.' });
    }
    return tips;
  };
})();

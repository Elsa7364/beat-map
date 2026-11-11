/* Help text, written for this project. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var h = BM.h;

  /** A short "what is a beat" box (collapsible). */
  BM.beatPrimer = function (open) {
    return h('details', { class: 'help', open: !!open },
      h('summary', null, 'Quick guide: beats and tactics'),
      h('p', { style: 'margin-top:.5rem' },
        'A beat is a moment where something changes, inside your character or around them. ' +
        'Beats also come right after a discovery: you notice something your partner said or did, and it lands. ' +
        'Mark each one with a slash ( / ) where the change happens.'),
      h('dl', null,
        BM.BEAT_TYPES.map(function (t) {
          return [h('dt', { class: 'type-' + t.id }, t.label), h('dd', null, t.help)];
        })),
      h('p', { style: 'margin-top:.75rem' },
        'Between two slashes you play one tactic: an action you do to your partner, written "To [active verb] him / her / them". ' +
        'The whole scene has one objective at the top, also starting with "To…".'),
      h('p', null,
        'Good tactics are things you can do to someone. Skip "to be", feelings, and "to not…": they give you nothing to play. ' +
        'Say it out loud as "I want to ___ her." If it sounds odd, try another verb.'));
  };

  BM.showHelp = function () {
    var body = h('div', null,
      h('p', null, 'Beat Map helps you break a monologue or scene into beats, give each beat a tactic, try different choices, and rehearse.'),
      h('ol', null,
        h('li', null, h('strong', null, 'Set up: '), 'paste your text and fill in Scene, Character and Scene Objective.'),
        h('li', null, h('strong', null, 'Beats: '), 'tap between two words (or click the left or right half of a word) to drop a slash. ' +
          'Pick the beat type and write the tactic. With a keyboard: Tab into the text, use ← → to move, Enter to add or open a beat, Delete to remove it.'),
        h('li', null, h('strong', null, 'Versions: '), 'copy a version to try a different choice, write down what happened when you tried it out loud, and compare two versions side by side.'),
        h('li', null, h('strong', null, 'Script: '), 'a clean script with each tactic above its beat. Print it or save it as a PDF.'),
        h('li', null, h('strong', null, 'Practice: '), 'read it through, run it from first letters only, or quiz yourself with cue cards.')),
      h('h3', null, 'Your work stays on your device'),
      h('p', null, 'Everything saves in this browser automatically. Nothing is uploaded. ' +
        'Use File → Export to keep a backup or send a script to your monologue partner, and File → Import to open one.' +
        (BM.store.persistent ? '' : ' Note: this browser is blocking storage right now (maybe a private window), so export before you close the tab.')),
      BM.beatPrimer(false));
    BM.openDialog('How Beat Map works', body);
  };
})();

/* Sample beat maps. Every text here is in the public domain.
 * Never add copyrighted plays or monologues to this folder.
 *
 * Beats are written as "before this phrase" so they're easy to read and edit;
 * they're turned into word positions when the app loads. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var T = BM.SAMPLE_TEXTS || {};

  var HAMLET = [
    'To be, or not to be, that is the question:',
    'Whether ’tis nobler in the mind to suffer',
    'The slings and arrows of outrageous fortune,',
    'Or to take arms against a sea of troubles',
    'And by opposing end them. To die—to sleep,',
    'No more; and by a sleep to say we end',
    'The heart-ache and the thousand natural shocks',
    'That flesh is heir to: ’tis a consummation',
    'Devoutly to be wish’d. To die, to sleep;',
    'To sleep, perchance to dream—ay, there’s the rub:',
    'For in that sleep of death what dreams may come,',
    'When we have shuffled off this mortal coil,',
    'Must give us pause—there’s the respect',
    'That makes calamity of so long life.',
    'For who would bear the whips and scorns of time,',
    'Th’oppressor’s wrong, the proud man’s contumely,',
    'The pangs of dispriz’d love, the law’s delay,',
    'The insolence of office, and the spurns',
    'That patient merit of th’unworthy takes,',
    'When he himself might his quietus make',
    'With a bare bodkin? Who would fardels bear,',
    'To grunt and sweat under a weary life,',
    'But that the dread of something after death,',
    'The undiscover’d country, from whose bourn',
    'No traveller returns, puzzles the will,',
    'And makes us rather bear those ills we have',
    'Than fly to others that we know not of?',
    'Thus conscience does make cowards of us all,',
    'And thus the native hue of resolution',
    'Is sicklied o’er with the pale cast of thought,',
    'And enterprises of great pitch and moment',
    'With this regard their currents turn awry',
    'And lose the name of action.'
  ].join('\n');

  var specs = [
    {
      source: 'William Shakespeare, Hamlet (c. 1600), Act 3, Scene 1. Public domain.',
      header: { scene: 'Hamlet, Act 3 Scene 1', character: 'Hamlet',
                objective: 'To pull them into the question with me' },
      text: HAMLET,
      versions: [{
        name: 'Talking to the audience',
        note: 'Sample. Treats the audience as the partner: every tactic is something done to them.',
        beats: [
          { before: null, tactic: 'To challenge them', section: 'The question' },
          { before: 'Whether', type: 'tactical', tactic: 'To test them' },
          { before: 'To die—', type: 'tonal', tactic: 'To soothe them', section: 'The easy answer' },
          { before: 'To sleep, perchance', type: 'tactical', tactic: 'To tempt them' },
          { before: 'ay, there’s the rub:', type: 'tonal', discovery: true, tactic: 'To alarm them',
            note: 'He catches the flaw in his own idea.' },
          { before: 'For who would bear', type: 'tactical', tactic: 'To provoke them', section: 'Why we put up with it' },
          { before: 'Who would fardels bear,', type: 'tactical', tactic: 'To needle them' },
          { before: 'But that the dread', type: 'topical', tactic: 'To warn them' },
          { before: 'Thus conscience does', type: 'tonal', tactic: 'To confront them', section: 'The verdict' }
        ]
      }]
    },
    {
      source: 'Anton Chekhov, The Proposal (1890), translated by Julius West (1916). Public domain.',
      header: { scene: 'The Proposal: Lomov alone', character: 'Lomov',
                objective: 'To talk them into backing my proposal' },
      text: T.lomovAlone,
      versions: [{
        name: 'Version 1',
        note: 'Sample. Lomov is alone, so the audience is the partner.',
        beats: [
          { before: null, tactic: 'To alarm them' },
          { before: 'The great thing is,', type: 'tactical', tactic: 'To rally them' },
          { before: 'Brr!...', type: 'physical', tactic: 'To shake them up' },
          { before: 'Natalya Stepanovna is', type: 'topical', tactic: 'To sell them on her' },
          { before: 'But I’m getting a noise', type: 'physical', discovery: true, tactic: 'To warn them' },
          { before: 'And it’s impossible', type: 'tactical', tactic: 'To convince them' },
          { before: 'But the very worst', type: 'tonal', tactic: 'To shock them' }
        ]
      }]
    },
    {
      source: 'Anton Chekhov, The Proposal (1890), translated by Julius West (1916). Public domain.',
      header: { scene: 'The Proposal: Oxen Meadows', character: 'Lomov',
                objective: 'To win her hand' },
      text: T.oxenMeadows,
      versions: [
        {
          name: 'Patient neighbour',
          note: 'Sample. Stayed polite the whole way. The argument never caught fire: too safe?',
          beats: [
            { before: null, tactic: 'To flatter her', section: 'The speech' },
            { before: 'And, as you know, my land', type: 'topical', tactic: 'To impress her' },
            { before: 'Yes, mine.', type: 'tactical', discovery: true, tactic: 'To correct her', section: 'The fight' },
            { before: 'No, mine, honoured', type: 'tactical', tactic: 'To soothe her' },
            { before: 'How? I’m speaking', type: 'tactical', tactic: 'To educate her' },
            { before: 'But you can see from the documents,', type: 'tactical', tactic: 'To lecture her' },
            { before: 'I’ll show you the documents,', type: 'tonal', tactic: 'To challenge her' },
            { before: 'Hear me out,', type: 'tactical', tactic: 'To implore her' },
            { before: 'Mine.', type: 'tonal', tactic: 'To defy her' }
          ]
        },
        {
          name: 'Steamroller',
          note: 'Sample. Pushed hard from the first "mine". Funnier, and the stakes went up faster.',
          beats: [
            { before: null, tactic: 'To flatter her', section: 'The speech' },
            { before: 'And, as you know, my land', type: 'topical', tactic: 'To impress her' },
            { before: 'Yes, mine.', type: 'tactical', discovery: true, tactic: 'To correct her', section: 'The fight' },
            { before: 'No, mine, honoured', type: 'tactical', tactic: 'To steamroll her' },
            { before: 'How? I’m speaking', type: 'tactical', tactic: 'To belittle her' },
            { before: 'But you can see from the documents,', type: 'tactical', tactic: 'To bury her in facts' },
            { before: 'I’ll show you the documents,', type: 'tonal', tactic: 'To threaten her' },
            { before: 'Hear me out,', type: 'tactical', tactic: 'To corner her' },
            { before: 'Mine.', type: 'tonal', tactic: 'To defy her' }
          ]
        }
      ]
    }
  ];

  /** Find the word index where `phrase` starts. */
  function findPhrase(tok, phrase) {
    var target = phrase.split(/\s+/);
    for (var i = 0; i <= tok.words.length - target.length; i++) {
      var ok = true;
      for (var j = 0; j < target.length && ok; j++) ok = tok.words[i + j].text === target[j];
      if (ok) return i;
    }
    return -1;
  }

  BM.SAMPLE_PROBLEMS = [];
  BM.SAMPLES = specs.filter(function (s) { return s.text; }).map(function (s, si) {
    var tok = BM.tokenize(s.text);
    var doc = {
      format: 'beat-map', schema: 1, id: 'sample-' + (si + 1), source: s.source,
      header: s.header, text: s.text,
      versions: s.versions.map(function (v, vi) {
        return {
          id: 'sample-' + (si + 1) + '-v' + (vi + 1), name: v.name, note: v.note,
          beats: v.beats.map(function (b) {
            var at = b.before ? findPhrase(tok, b.before) : 0;
            if (at < 0) BM.SAMPLE_PROBLEMS.push(s.header.scene + ': can’t find "' + b.before + '"');
            return { at: at, type: b.type || null, discovery: !!b.discovery, tactic: b.tactic,
                     note: b.note || '', section: b.section || '' };
          }).filter(function (b) { return b.at >= 0; })
        };
      })
    };
    doc.activeVersion = doc.versions[0].id;
    return doc;
  });
})();

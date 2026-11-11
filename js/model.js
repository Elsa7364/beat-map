/* The beat map itself: how a script, its versions and its beats are stored,
 * and the pure functions that work on them (no screen code in here).
 *
 * A beat sits just before a word: {at: 14} means the slash goes before
 * word 14. The beat's tactic covers everything up to the next beat.
 * Every version always has an "opening" beat at word 0 holding the
 * first tactic; it has no type because nothing changed yet. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});

  BM.FORMAT = 'beat-map';
  BM.SCHEMA = 1;

  BM.BEAT_TYPES = [
    { id: 'physical', label: 'Physical', short: 'PHY',
      help: 'Something changes in the space or in bodies: someone comes in or leaves, an object appears, the weather turns.' },
    { id: 'tonal', label: 'Tonal', short: 'TON',
      help: 'The temperature changes: tension climbs or drops, a mask slips, the mood flips.' },
    { id: 'topical', label: 'Topical', short: 'TOP',
      help: 'The subject changes: someone steers somewhere new, or fresh information pulls the focus.' },
    { id: 'tactical', label: 'Tactical', short: 'TAC',
      help: 'You switch strategy, because what you were doing stopped working (or worked).' }
  ];
  BM.typeInfo = function (id) {
    return BM.BEAT_TYPES.filter(function (t) { return t.id === id; })[0] || null;
  };

  BM.newBeat = function (at) {
    return { at: at, type: null, discovery: false, tactic: '', note: '', section: '' };
  };
  BM.newVersion = function (name, beats) {
    return { id: BM.uid('v'), name: name || 'Version 1', note: '', created: new Date().toISOString(),
             beats: beats || [BM.newBeat(0)] };
  };
  BM.newDoc = function () {
    var v = BM.newVersion('Version 1');
    return { format: BM.FORMAT, schema: BM.SCHEMA, id: BM.uid('d'), created: new Date().toISOString(),
             updated: new Date().toISOString(), header: { scene: '', character: '', objective: '' },
             text: '', activeVersion: v.id, versions: [v] };
  };

  BM.docTitle = function (doc) {
    var h = doc.header || {};
    if (h.scene && h.character) return h.scene + ' (' + h.character + ')';
    if (h.scene) return h.scene;
    var first = String(doc.text || '').trim().split(/\s+/).slice(0, 6).join(' ');
    return first ? first + '…' : 'Untitled script';
  };

  BM.getVersion = function (doc, id) {
    return doc.versions.filter(function (v) { return v.id === id; })[0] || doc.versions[0];
  };
  BM.activeVersion = function (doc) { return BM.getVersion(doc, doc.activeVersion); };

  BM.sortBeats = function (v) { v.beats.sort(function (a, b) { return a.at - b.at; }); return v; };
  BM.beatAt = function (v, at) { return v.beats.filter(function (b) { return b.at === at; })[0] || null; };

  /** Add a beat before word `at`, or remove it if one is there. Returns {added} or {removed}. */
  BM.toggleBeat = function (v, at) {
    if (at <= 0) return { added: null, removed: null };
    var existing = BM.beatAt(v, at);
    if (existing) {
      v.beats = v.beats.filter(function (b) { return b !== existing; });
      return { removed: existing };
    }
    var b = BM.newBeat(at);
    v.beats.push(b);
    BM.sortBeats(v);
    return { added: b };
  };

  /** Beat chunks: [{beat, start, end, index}] covering every word in order. */
  BM.segments = function (tok, v) {
    var n = tok.words.length;
    var beats = v.beats.filter(function (b) { return b.at < n || b.at === 0; })
      .sort(function (a, b) { return a.at - b.at; });
    if (!beats.length || beats[0].at !== 0) beats.unshift(BM.newBeat(0));
    return beats.map(function (b, i) {
      return { beat: b, start: b.at, end: i + 1 < beats.length ? beats[i + 1].at : n, index: i };
    });
  };

  /** Number shown next to a beat: the opening tactic is 1. */
  BM.beatNumber = function (v, beat) {
    BM.sortBeats(v);
    return v.beats.indexOf(beat) + 1;
  };

  BM.duplicateVersion = function (doc, id, name) {
    var src = BM.getVersion(doc, id);
    var copy = BM.newVersion(name || src.name + ' (copy)', BM.clone(src.beats));
    copy.note = '';
    var at = doc.versions.indexOf(src);
    doc.versions.splice(at + 1, 0, copy);
    doc.activeVersion = copy.id;
    return copy;
  };

  BM.deleteVersion = function (doc, id) {
    if (doc.versions.length <= 1) return false;
    doc.versions = doc.versions.filter(function (v) { return v.id !== id; });
    if (doc.activeVersion === id) doc.activeVersion = doc.versions[0].id;
    return true;
  };

  /**
   * Compare two versions. Rows split the text wherever either version has
   * a beat. Each row says which tactic each version is playing there.
   * -> [{start, end, a: {beat, starts}, b: {beat, starts}, differs}]
   */
  BM.compareRows = function (tok, vA, vB) {
    var n = tok.words.length;
    var cuts = {};
    [vA, vB].forEach(function (v) { v.beats.forEach(function (b) { if (b.at < n) cuts[b.at] = true; }); });
    cuts[0] = true;
    var points = Object.keys(cuts).map(Number).sort(function (x, y) { return x - y; });
    function inEffect(v, at) {
      var cur = null;
      BM.sortBeats(v).beats.forEach(function (b) { if (b.at <= at) cur = b; });
      return cur || BM.newBeat(0);
    }
    return points.map(function (p, i) {
      var a = inEffect(vA, p), b = inEffect(vB, p);
      var aStarts = a.at === p, bStarts = b.at === p;
      var norm = function (s) { return String(s || '').trim().toLowerCase(); };
      return {
        start: p, end: i + 1 < points.length ? points[i + 1] : n,
        a: { beat: a, starts: aStarts }, b: { beat: b, starts: bStarts },
        differs: norm(a.tactic) !== norm(b.tactic) || aStarts !== bStarts || (aStarts && a.type !== b.type)
      };
    });
  };

  /** Join words start..end back into text, keeping line breaks. */
  BM.wordsText = function (tok, start, end) {
    var out = '', prevLine = null;
    for (var i = start; i < end; i++) {
      var w = tok.words[i];
      if (prevLine !== null) out += w.line !== prevLine ? '\n' : (w.glue ? '' : ' ');
      out += w.text;
      prevLine = w.line;
    }
    return out;
  };

  /** "the first letter" version of a word, keeping punctuation: “Look, -> “L, */
  BM.firstLetters = function (word) {
    var m = /^([^A-Za-z0-9À-ɏ]*)([A-Za-z0-9À-ɏ])(.*?)([^A-Za-z0-9À-ɏ]*)$/.exec(word);
    if (!m) return word;
    return m[1] + m[2] + m[4];
  };

  /**
   * Cue cards.
   * Monologue: one card per beat. Scene with your character named in the
   * header: one card per speech of yours. Each card has the tactic, the cue
   * (what comes just before) and the line(s) to say.
   * -> [{tactics: [beat], cue: {who, text} | null, start, end, who}]
   */
  BM.cueCards = function (doc, tok, v) {
    var segs = BM.segments(tok, v);
    var me = String((doc.header || {}).character || '').trim().toLowerCase();
    var lines = tok.lines;
    var useSpeeches = BM.isScene(tok) && me && lines.some(function (l) { return (l.who || '').toLowerCase() === me; });
    function beatAtWord(i) {
      var cur = segs[0];
      segs.forEach(function (s) { if (s.start <= i) cur = s; });
      return cur.beat;
    }
    function tail(text, max) {
      var w = text.split(/\s+/);
      return w.length > max ? '… ' + w.slice(-max).join(' ') : text;
    }
    var cards = [];
    if (useSpeeches) {
      var speeches = [];
      lines.forEach(function (l) {
        var last = speeches[speeches.length - 1];
        if (last && last.speech === l.speech) last.end = l.end;
        else speeches.push({ speech: l.speech, who: l.who, start: l.start, end: l.end });
      });
      speeches.forEach(function (sp, i) {
        if ((sp.who || '').toLowerCase() !== me) return;
        var tactics = [beatAtWord(sp.start)];
        segs.forEach(function (s) { if (s.start > sp.start && s.start < sp.end) tactics.push(s.beat); });
        var prev = speeches[i - 1];
        cards.push({
          tactics: tactics, start: sp.start, end: sp.end, who: sp.who,
          cue: prev ? { who: prev.who, text: tail(BM.wordsText(tok, prev.start, prev.end), 30) } : null
        });
      });
    } else {
      segs.forEach(function (s, i) {
        if (s.start >= s.end) return;
        var prev = segs[i - 1];
        cards.push({
          tactics: [s.beat], start: s.start, end: s.end, who: tok.words[s.start] && lines[tok.words[s.start].line].who,
          cue: prev && prev.end > prev.start ? { who: null, text: tail(BM.wordsText(tok, prev.start, prev.end), 25) } : null
        });
      });
    }
    return cards;
  };

  /**
   * The text changed: move every beat so it stays before the same word.
   * Returns how many beats couldn't be placed (their word was deleted and
   * no later word survived, or two beats landed on the same word).
   */
  BM.changeText = function (doc, newText) {
    var oldTok = BM.tokenize(doc.text), newTok = BM.tokenize(newText);
    var map = BM.mapWords(oldTok.words.map(function (w) { return w.text; }),
                          newTok.words.map(function (w) { return w.text; }));
    var lost = 0;
    doc.versions.forEach(function (v) {
      var used = { 0: true }, kept = [];
      BM.sortBeats(v).beats.forEach(function (b) {
        if (b.at === 0) { kept.push(b); return; }
        var to = -1;
        for (var i = b.at; i < map.length && to === -1; i++) to = map[i];
        if (to <= 0 || used[to]) { lost++; return; }
        used[to] = true;
        b.at = to;
        kept.push(b);
      });
      if (!kept.length || kept[0].at !== 0) kept.unshift(BM.newBeat(0));
      v.beats = kept;
    });
    doc.text = newText;
    return { lost: lost };
  };

  /** Check a loaded file and fill in anything missing. Throws a friendly Error if it isn't a beat map. */
  BM.normalizeDoc = function (obj) {
    if (!obj || typeof obj !== 'object' || obj.format !== BM.FORMAT || !Array.isArray(obj.versions)) {
      throw new Error('This file is not a Beat Map script.');
    }
    if (obj.schema > BM.SCHEMA) throw new Error('This file was made by a newer version of Beat Map. Please update the app.');
    var doc = BM.newDoc();
    doc.id = String(obj.id || doc.id);
    doc.created = obj.created || doc.created;
    doc.updated = obj.updated || doc.updated;
    var h = obj.header || {};
    doc.header = { scene: String(h.scene || ''), character: String(h.character || ''), objective: String(h.objective || '') };
    doc.text = String(obj.text || '');
    var n = BM.tokenize(doc.text).words.length;
    doc.versions = obj.versions.map(function (v, i) {
      var beats = (Array.isArray(v.beats) ? v.beats : []).map(function (b) {
        var nb = BM.newBeat(Math.max(0, Math.floor(Number(b.at) || 0)));
        nb.type = BM.typeInfo(b.type) ? b.type : null;
        nb.discovery = !!b.discovery;
        nb.tactic = String(b.tactic || '');
        nb.note = String(b.note || '');
        nb.section = String(b.section || '');
        return nb;
      }).filter(function (b) { return b.at === 0 || b.at < n; });
      var nv = BM.newVersion(String(v.name || 'Version ' + (i + 1)), beats);
      nv.id = String(v.id || nv.id);
      nv.note = String(v.note || '');
      nv.created = v.created || nv.created;
      BM.sortBeats(nv);
      var seen = {};
      nv.beats = nv.beats.filter(function (b) { if (seen[b.at]) return false; seen[b.at] = true; return true; });
      if (!nv.beats.length || nv.beats[0].at !== 0) nv.beats.unshift(BM.newBeat(0));
      return nv;
    });
    if (!doc.versions.length) doc.versions = [BM.newVersion('Version 1')];
    doc.activeVersion = BM.getVersion(doc, obj.activeVersion).id;
    return doc;
  };
})();

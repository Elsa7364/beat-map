/* Splits a pasted script into words and lines.
 *
 * Beats are stored as word positions ("the slash sits just before word 14"),
 * so this file decides what counts as a word. Speaker labels such as
 * "LADY MACBETH:" are not words: you can't put a beat inside a name.
 */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});

  // "NAME: text" at the start of a line (1 to 4 words before the colon).
  var LABEL_RE = /^\s*([A-Za-z][A-Za-z.'’\-]*(?:\s+[A-Za-z][A-Za-z.'’\-]*){0,3})\s*:\s+(?=\S)|^\s*([A-Za-z][A-Za-z.'’\-]*(?:\s+[A-Za-z][A-Za-z.'’\-]*){0,3})\s*:\s*$/;
  // A line that is only a name in capitals, like "HAMLET." (common in old play texts).
  var NAME_LINE_RE = /^\s*([A-Z][A-Z.'’\-]*(?:\s+[A-Z][A-Z.'’\-]*){0,3})\.\s*$/;
  // "LOMOV. I shall try to be brief." (name in capitals, then a full stop).
  var NAME_DOT_RE = /^\s*([A-Z][A-Z'’\-]+(?:\s+[A-Z][A-Z'’\-]+){0,3})\.\s+(?=\S)/;

  function isCaps(s) { return s === s.toUpperCase() && /[A-Z]/.test(s); }

  /**
   * tokenize(text) -> {
   *   words: [{text, line, dir, glue}]  dir = inside (stage directions) or [brackets]
   *                                     glue = no space before this word (it follows a dash)
   *   lines: [{start, end, label, who, speech, blankBefore}]
   *          start/end = word indexes (end is exclusive)
   *          label = speaker name printed on this line (first line of a speech)
   *          who   = speaker this line belongs to (carried down from the label)
   * }
   */
  BM.tokenize = function (text) {
    var raw = String(text || '').replace(/\r\n?/g, '\n').split('\n');

    // Title-case labels ("Nina:") only count if the name appears on 2+ lines,
    // or the neighbouring line is also a speaker line. That way a monologue
    // line like "Look: I know" isn't mistaken for a name.
    var counts = {};
    raw.forEach(function (ln) {
      var m = LABEL_RE.exec(ln);
      if (m) { var n = (m[1] || m[2]).trim(); counts[n] = (counts[n] || 0) + 1; }
    });
    function strongLabel(ln) {
      var m = ln && LABEL_RE.exec(ln);
      if (!m) return false;
      var name = (m[1] || m[2]).trim();
      return isCaps(name) || counts[name] >= 2;
    }
    var nonBlank = raw.filter(function (ln) { return ln.trim(); });
    function labelOf(ln) {
      var m = LABEL_RE.exec(ln);
      if (m) {
        var name = (m[1] || m[2]).trim();
        var k = nonBlank.indexOf(ln);
        if (isCaps(name) || counts[name] >= 2 || strongLabel(nonBlank[k - 1]) || strongLabel(nonBlank[k + 1])) {
          return { name: name, rest: ln.slice(m[0].length) };
        }
      }
      m = NAME_LINE_RE.exec(ln);
      if (m && m[1].replace(/[^A-Z]/g, '').length >= 2) return { name: m[1].trim(), rest: '' };
      m = NAME_DOT_RE.exec(ln);
      if (m && m[1].replace(/[^A-Z]/g, '').length >= 2) return { name: m[1].trim(), rest: ln.slice(m[0].length) };
      return null;
    }

    var words = [], lines = [];
    var who = null, speech = -1, depth = 0, blank = false;
    raw.forEach(function (ln) {
      if (!ln.trim()) { blank = lines.length > 0; return; }
      var lab = labelOf(ln), label = null, body = ln;
      if (lab) { who = lab.name; label = lab.name; speech++; body = lab.rest; }
      else if (speech < 0) speech = 0;
      // Split on spaces, and also just after a dash joining two words
      // ("dream—ay,") so a beat can sit right after the dash.
      var parts = [];
      body.split(/\s+/).filter(Boolean).forEach(function (chunk) {
        var re = /[—–](?=[^\s—–.,;:!?])/g, last = 0, m2;
        while ((m2 = re.exec(chunk))) {
          if (m2.index === 0) continue;
          parts.push({ t: chunk.slice(last, m2.index + 1), glue: last > 0 });
          last = m2.index + 1;
        }
        parts.push({ t: chunk.slice(last), glue: last > 0 });
      });
      if (!parts.length) {
        // Name on its own line: it labels the next line with words.
        lines.push({ start: words.length, end: words.length, label: label, who: who, speech: speech, blankBefore: blank });
        blank = false;
        return;
      }
      var start = words.length;
      parts.forEach(function (part) {
        var p = part.t;
        var opens = (p.match(/[(\[]/g) || []).length, closes = (p.match(/[)\]]/g) || []).length;
        var dir = depth > 0 || opens > 0;
        depth = Math.max(0, depth + opens - closes);
        words.push({ text: p, line: lines.length, dir: dir, glue: part.glue });
      });
      lines.push({ start: start, end: words.length, label: label, who: who, speech: speech, blankBefore: blank });
      blank = false;
    });

    // Merge name-only lines into the line that follows them.
    var merged = [];
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i];
      if (L.start === L.end && L.label && lines[i + 1] && !lines[i + 1].label) {
        lines[i + 1].label = L.label;
        lines[i + 1].blankBefore = lines[i + 1].blankBefore || L.blankBefore;
        continue;
      }
      if (L.start === L.end) continue;
      merged.push(L);
    }
    merged.forEach(function (L, idx) {
      for (var w = L.start; w < L.end; w++) words[w].line = idx;
    });
    return { words: words, lines: merged };
  };

  /** Does this script have speaker labels (a scene rather than a monologue)? */
  BM.isScene = function (tok) {
    return tok.lines.some(function (l) { return l.label; });
  };

  /**
   * Map word positions from an old text to a new text after an edit.
   * Uses the longest common run of matching words, so a beat stays before
   * the same word even if lines were added or removed elsewhere.
   * Returns an array: oldIndex -> newIndex, or -1 if that word was deleted.
   */
  BM.mapWords = function (oldWords, newWords) {
    var a = oldWords, b = newWords, map = new Array(a.length).fill(-1);
    var pre = 0;
    while (pre < a.length && pre < b.length && a[pre] === b[pre]) { map[pre] = pre; pre++; }
    var suf = 0;
    while (suf < a.length - pre && suf < b.length - pre &&
           a[a.length - 1 - suf] === b[b.length - 1 - suf]) {
      map[a.length - 1 - suf] = b.length - 1 - suf; suf++;
    }
    var A = a.slice(pre, a.length - suf), B = b.slice(pre, b.length - suf);
    var n = A.length, m = B.length;
    if (n && m) {
      if (n * m > 4e6) return map; // too big to compare: keep only the matching ends
      var dp = new Uint32Array((n + 1) * (m + 1)), W = m + 1;
      for (var i = n - 1; i >= 0; i--) {
        for (var j = m - 1; j >= 0; j--) {
          dp[i * W + j] = A[i] === B[j] ? dp[(i + 1) * W + j + 1] + 1
            : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
        }
      }
      i = 0; j = 0;
      while (i < n && j < m) {
        if (A[i] === B[j]) { map[pre + i] = pre + j; i++; j++; }
        else if (dp[(i + 1) * W + j] >= dp[i * W + j + 1]) i++;
        else j++;
      }
    }
    return map;
  };
})();

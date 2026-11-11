/* Saving in the browser (localStorage).
 * Nothing ever leaves your device. If storage is blocked (some private
 * windows), the app still works but keeps things in memory only. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var PREFIX = 'beatmap.';
  var memory = {};
  var ok = (function () {
    try { localStorage.setItem(PREFIX + 'probe', '1'); localStorage.removeItem(PREFIX + 'probe'); return true; }
    catch (e) { return false; }
  })();

  function get(key, fallback) {
    try {
      var raw = ok ? localStorage.getItem(PREFIX + key) : memory[key];
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function set(key, value) {
    var raw = JSON.stringify(value);
    try { if (ok) localStorage.setItem(PREFIX + key, raw); else memory[key] = raw; return true; }
    catch (e) { memory[key] = raw; return false; } // storage full: keep in memory
  }
  function del(key) {
    try { if (ok) localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ }
    delete memory[key];
  }

  BM.store = {
    persistent: ok,
    /** [{id, title, updated}] newest first */
    list: function () {
      return get('index', []).slice().sort(function (a, b) { return (b.updated || '').localeCompare(a.updated || ''); });
    },
    load: function (id) { return get('doc.' + id, null); },
    save: function (doc) {
      doc.updated = new Date().toISOString();
      var saved = set('doc.' + doc.id, doc);
      var idx = get('index', []).filter(function (e) { return e.id !== doc.id; });
      idx.push({ id: doc.id, title: BM.docTitle(doc), updated: doc.updated });
      set('index', idx);
      return saved;
    },
    remove: function (id) {
      del('doc.' + id);
      set('index', get('index', []).filter(function (e) { return e.id !== id; }));
    },
    getPref: function (k, d) { var p = get('prefs', {}); return k in p ? p[k] : d; },
    setPref: function (k, v) { var p = get('prefs', {}); p[k] = v; set('prefs', p); },
    customVerbs: function () { return get('customVerbs', []); },
    addCustomVerb: function (v) {
      v = String(v || '').trim().toLowerCase().replace(/^to\s+/, '');
      if (!v) return;
      var list = get('customVerbs', []);
      if (list.indexOf(v) === -1 && BM.VERBS.indexOf(v) === -1) { list.push(v); list.sort(); set('customVerbs', list); }
    },
    removeCustomVerb: function (v) { set('customVerbs', get('customVerbs', []).filter(function (x) { return x !== v; })); }
  };
})();

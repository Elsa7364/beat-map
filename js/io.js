/* Export / import / backups / samples. Files are plain JSON you can open in any text editor. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var h = BM.h;

  function today() { return new Date().toISOString().slice(0, 10); }

  BM.exportDoc = function (doc) {
    var out = BM.clone(doc);
    out.customVerbs = BM.store.customVerbs();
    BM.download(BM.slug(BM.docTitle(doc)) + '.beatmap.json', JSON.stringify(out, null, 2));
    BM.say('Exported “' + BM.docTitle(doc) + '”. Check your downloads folder.');
  };

  BM.backupAll = function () {
    var docs = BM.store.list().map(function (e) { return BM.store.load(e.id); }).filter(Boolean);
    var out = { format: 'beat-map-backup', schema: BM.SCHEMA, exported: new Date().toISOString(),
                customVerbs: BM.store.customVerbs(), docs: docs };
    BM.download('beat-map-backup-' + today() + '.json', JSON.stringify(out, null, 2));
    BM.say('Backed up ' + docs.length + ' script' + (docs.length === 1 ? '' : 's') + '.');
  };

  /** Read a chosen file and add its script(s). Returns a Promise of the last imported doc. */
  BM.importFile = function (file) {
    return new Promise(function (resolve, reject) {
      if (file.size > 5 * 1024 * 1024) { reject(new Error('That file is too big to be a Beat Map script.')); return; }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read that file.')); };
      reader.onload = function () {
        var data;
        try { data = JSON.parse(reader.result); } catch (e) { reject(new Error('That file is not a Beat Map script (it isn’t valid JSON).')); return; }
        try {
          var list = data && data.format === 'beat-map-backup' && Array.isArray(data.docs) ? data.docs : [data];
          var docs = list.map(BM.normalizeDoc);
          (data.customVerbs || []).forEach(function (v) { if (typeof v === 'string') BM.store.addCustomVerb(v); });
          var existing = {};
          BM.store.list().forEach(function (e) { existing[e.id] = true; });
          docs.forEach(function (d) {
            if (existing[d.id]) {
              // Never overwrite: an imported copy sits next to yours.
              d.id = BM.uid('d');
              d.header.scene = (d.header.scene || BM.docTitle(d)) + ' (imported)';
            }
            BM.store.save(d);
          });
          BM.say('Imported ' + docs.length + ' script' + (docs.length === 1 ? '' : 's') + '.');
          resolve(docs[docs.length - 1]);
        } catch (e) { reject(e); }
      };
      reader.readAsText(file);
    });
  };

  BM.chooseSample = function () {
    var close;
    var list = h('ul', { class: 'sample-list' }, BM.SAMPLES.map(function (s) {
      return h('li', null, h('button', { type: 'button', class: 'btn', onclick: function () {
        close();
        var d = BM.normalizeDoc(BM.clone(s));
        d.id = BM.uid('d');
        BM.store.save(d);
        var copies = BM.store.getPref('sampleCopies', {});
        copies[d.id] = { scene: s.header.scene, hideGuide: false };
        BM.store.setPref('sampleCopies', copies);
        BM.app.open(d);
        BM.app.go('beats');
        BM.say('Opened your own copy of the sample.');
      } }, h('span', null, h('strong', null, s.header.scene), h('br'), h('span', { class: 'small muted' }, s.source))));
    }));
    close = BM.openDialog('Open a sample', h('div', null,
      h('p', { class: 'hint' }, 'These samples use public domain plays. Opening one makes your own copy to play with.'), list));
  };

  /** If this script is a copy of a sample, its {scene, hideGuide} record; otherwise null. */
  BM.sampleCopy = function (doc) {
    var rec = BM.store.getPref('sampleCopies', {})[doc.id];
    if (!rec) return null;
    var found = BM.SAMPLES.some(function (s) { return s.header.scene === rec.scene; });
    return found ? rec : null;
  };
  BM.setSampleGuideHidden = function (doc, hidden) {
    var copies = BM.store.getPref('sampleCopies', {});
    if (copies[doc.id]) { copies[doc.id].hideGuide = hidden; BM.store.setPref('sampleCopies', copies); }
  };

  /** Put a sample copy back the way the sample started, keeping it in the same place in the list. */
  BM.startSampleOver = function () {
    var app = BM.app, rec = BM.sampleCopy(app.doc);
    if (!rec) return;
    BM.confirm('Start this sample over?', 'Your beats, tactics and notes in this copy will be replaced with the original sample.', 'Start over', function () {
      var s = BM.SAMPLES.filter(function (x) { return x.header.scene === rec.scene; })[0];
      var d = BM.normalizeDoc(BM.clone(s));
      d.id = app.doc.id;
      app.doc = null; // nothing to save from the old copy
      app.open(d);
      app.saveNow();
      app.go('beats');
      BM.say('The sample is back to how it started.');
    });
  };
})();

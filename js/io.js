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
        BM.app.open(d);
        BM.app.go('script');
        BM.say('Opened a copy of the sample. Changes you make are yours.');
      } }, h('span', null, h('strong', null, s.header.scene), h('br'), h('span', { class: 'small muted' }, s.source))));
    }));
    close = BM.openDialog('Open a sample', h('div', null,
      h('p', { class: 'hint' }, 'These samples use public domain plays. Opening one makes your own copy to play with.'), list));
  };
})();

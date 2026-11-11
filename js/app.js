/* The app shell: which script is open, which tab is showing, saving, menus. */
(function () {
  'use strict';
  var BM = window.BM, h = BM.h;
  var TABS = ['setup', 'beats', 'versions', 'script', 'practice'];
  var panel = document.getElementById('panel');
  var docSelect = document.getElementById('docSelect');

  var renderers = {
    setup: function (root, app) { BM.renderSetup(root, app); },
    beats: function (root, app) { BM.renderBeats(root, app); },
    versions: function (root, app) { BM.renderVersions(root, app); },
    script: function (root, app) { BM.renderScript(root, app); },
    practice: function (root, app) { BM.renderPractice(root, app); }
  };

  var saveSoon = BM.debounce(function () { app.saveNow(); }, 400);
  var refreshTitleSoon = BM.debounce(function () { refreshDocSelect(); }, 600);

  var app = BM.app = {
    doc: null,
    tok: { words: [], lines: [] },
    tab: 'setup',
    sel: null,     // word position of the selected beat (Beats tab)
    cursor: 0,     // keyboard position in the text (Beats tab)

    version: function () { return BM.activeVersion(app.doc); },

    /** Something changed: save soon. */
    touch: function (titleChanged) {
      saveSoon();
      if (titleChanged) refreshTitleSoon();
    },
    saveNow: function () {
      if (!app.doc) return;
      if (!BM.store.save(app.doc) && !app._warned) {
        app._warned = true;
        BM.say('Your browser storage is full or blocked. Use File → Export to keep a copy.');
      }
    },

    setText: function (text) {
      var r = BM.changeText(app.doc, text);
      app.tok = BM.tokenize(text);
      app._revealed = null; app._cards = null;
      app.sel = null;
      app.cursor = 0;
      app.touch(true);
      return r;
    },

    open: function (doc) {
      app.saveNow();
      app.doc = doc;
      app.tok = BM.tokenize(doc.text);
      app.sel = null;
      app.cursor = 0;
      app._revealed = null; app._cards = null; app._cmp = null; // practice/compare state belongs to one script
      BM.store.setPref('lastDoc', doc.id);
      refreshDocSelect();
      app.render();
    },

    go: function (tab, opts) {
      if (TABS.indexOf(tab) === -1) tab = 'setup';
      app.tab = tab;
      BM.store.setPref('tab', tab);
      app.render();
      if (!opts || opts.focus !== false) document.getElementById('main').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    },

    render: function () {
      TABS.forEach(function (t) {
        var b = document.getElementById('tab-' + t);
        var on = t === app.tab;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.setAttribute('tabindex', on ? '0' : '-1');
      });
      panel.setAttribute('aria-labelledby', 'tab-' + app.tab);
      panel.onkeydown = null; // a tab may add its own shortcut keys
      renderers[app.tab](panel, app);
    },

    /** Version selector shown at the top of Beats, Script and Practice. */
    versionBar: function () {
      var doc = app.doc;
      var sel = h('select', { id: 'versionSelect' }, doc.versions.map(function (v) {
        return h('option', { value: v.id, selected: v.id === doc.activeVersion }, v.name);
      }));
      sel.addEventListener('change', function () {
        doc.activeVersion = sel.value; app.sel = null; app.touch(); app.render();
        BM.say('Showing ' + app.version().name + '.');
      });
      return h('div', { class: 'version-bar' },
        h('label', { for: 'versionSelect' }, 'Version'), sel,
        h('button', { type: 'button', class: 'btn small', onclick: function () {
          var v = BM.duplicateVersion(doc, doc.activeVersion, 'Version ' + (doc.versions.length + 1));
          app.touch(); app.render();
          BM.say('Copied to “' + v.name + '”. Change it freely; the original is untouched.');
        } }, 'Copy version'));
    }
  };

  function refreshDocSelect() {
    var list = BM.store.list();
    BM.clear(docSelect);
    list.forEach(function (e) {
      var title = e.id === (app.doc && app.doc.id) ? BM.docTitle(app.doc) : e.title;
      docSelect.appendChild(h('option', { value: e.id, selected: app.doc && e.id === app.doc.id }, title));
    });
  }
  docSelect.addEventListener('change', function () {
    var d = BM.store.load(docSelect.value);
    if (d) { app.open(BM.normalizeDoc(d)); BM.say('Opened “' + BM.docTitle(d) + '”.'); }
  });

  function newDoc() {
    var d = BM.newDoc();
    BM.store.save(d);
    app.open(d);
    app.go('setup');
    var t = document.getElementById('scene');
    if (t) t.focus();
  }
  document.getElementById('btnNew').addEventListener('click', newDoc);

  // ----- tabs (arrow keys move between tabs, as in the ARIA tabs pattern) -----
  document.querySelector('.tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]');
    if (b) app.go(b.dataset.tab, { focus: false });
  });
  document.querySelector('.tabs').addEventListener('keydown', function (e) {
    var i = TABS.indexOf(app.tab), next = null;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next === null) return;
    e.preventDefault();
    app.go(TABS[next], { focus: false });
    document.getElementById('tab-' + TABS[next]).focus();
  });

  // ----- File menu -----
  var menuBtn = document.getElementById('btnMenu'), menu = document.getElementById('fileMenu');
  var fileInput = document.getElementById('fileInput');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) menu.querySelector('button').focus();
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  document.addEventListener('click', function (e) {
    if (!menu.hidden && !e.target.closest('.menu')) setMenu(false);
  });
  menu.addEventListener('keydown', function (e) {
    var items = Array.prototype.slice.call(menu.querySelectorAll('button'));
    var i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === 'Escape') { setMenu(false); menuBtn.focus(); }
    else if (e.key === 'Tab') setMenu(false);
  });
  menu.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    setMenu(false);
    var act = b.dataset.act;
    if (act === 'export') { app.saveNow(); BM.exportDoc(app.doc); }
    else if (act === 'import') fileInput.click();
    else if (act === 'backup') { app.saveNow(); BM.backupAll(); }
    else if (act === 'samples') BM.chooseSample();
    else if (act === 'help') BM.showHelp();
    else if (act === 'theme') toggleTheme();
    else if (act === 'duplicate') {
      var d = BM.clone(app.doc);
      d.id = BM.uid('d');
      d.header.scene = BM.docTitle(app.doc).replace(/\s*\(.*\)$/, '') + ' (copy)';
      BM.store.save(d); app.open(d); BM.say('Made a copy of this script.');
    } else if (act === 'delete') {
      BM.confirm('Delete this script?', '“' + BM.docTitle(app.doc) + '” and all its versions will be removed from this browser. ' +
        'This can’t be undone. (Export it first if you might want it back.)', 'Delete', function () {
        BM.store.remove(app.doc.id);
        app.doc = null;
        var rest = BM.store.list();
        if (rest.length) app.open(BM.normalizeDoc(BM.store.load(rest[0].id)));
        else newDoc();
        BM.say('Script deleted.');
      });
    }
  });
  fileInput.addEventListener('change', function () {
    var f = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!f) return;
    BM.importFile(f).then(function (d) { app.open(d); app.go('script'); })
      .catch(function (err) { BM.openDialog('Couldn’t import', h('p', null, err.message)); });
  });

  // ----- theme -----
  function applyTheme(t) {
    if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
    else delete document.documentElement.dataset.theme;
  }
  function toggleTheme() {
    var dark = getComputedStyle(document.documentElement).colorScheme === 'dark';
    var t = dark ? 'light' : 'dark';
    BM.store.setPref('theme', t); applyTheme(t);
  }
  applyTheme(BM.store.getPref('theme', 'auto'));

  // Keep sticky offsets right when the top bar wraps on small screens.
  function measure() {
    var tb = document.querySelector('.topbar');
    document.documentElement.style.setProperty('--topbar-h', tb.offsetHeight + 'px');
  }
  window.addEventListener('resize', BM.debounce(measure, 100));
  measure();

  // Save when leaving or hiding the page.
  window.addEventListener('pagehide', function () { app.saveNow(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) app.saveNow(); });

  // ----- start -----
  var list = BM.store.list();
  var last = BM.store.getPref('lastDoc', null);
  var start = (last && BM.store.load(last)) || (list[0] && BM.store.load(list[0].id));
  app.tab = BM.store.getPref('tab', 'setup');
  if (start) {
    try { app.open(BM.normalizeDoc(start)); } catch (e) { newDoc(); }
  } else {
    var d = BM.newDoc(); BM.store.save(d); app.tab = 'setup'; app.open(d);
  }

  // Offline support (only works when served over http/https, e.g. GitHub Pages).
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !/[?&]nosw\b/.test(location.search)) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline mode just won’t be available */ });
  }
})();

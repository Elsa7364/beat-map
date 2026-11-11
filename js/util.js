/* Small helpers shared by every part of the app.
 * The app uses plain <script> files (not modules) so it also runs when you
 * double-click index.html. Everything hangs off one global: window.BM. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});

  /** Create an element: h('button', {class: 'x', onclick: fn}, 'Label') */
  BM.h = function (tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'dataset') Object.keys(v).forEach(function (d) { el.dataset[d] = v[d]; });
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, String(v));
      });
    }
    for (var i = 2; i < arguments.length; i++) BM.append(el, arguments[i]);
    return el;
  };

  BM.append = function (el, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { BM.append(el, c); }); return; }
    el.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
  };

  BM.clear = function (el) { while (el.firstChild) el.removeChild(el.firstChild); return el; };

  BM.uid = function (prefix) {
    return (prefix || '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };

  BM.debounce = function (fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  };

  BM.clone = function (obj) { return JSON.parse(JSON.stringify(obj)); };

  /** Save text as a file in the browser's downloads. */
  BM.download = function (filename, text) {
    var blob = new Blob([text], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = BM.h('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 0);
  };

  /** Turn a title into a safe file name. */
  BM.slug = function (s) {
    return (s || 'beat-map').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'beat-map';
  };

  /**
   * Show a modal dialog. body is a Node. Returns a function that closes it.
   * Focus returns to whatever had it before.
   */
  BM.openDialog = function (title, body, opts) {
    opts = opts || {};
    var dlg = document.getElementById('dialog');
    var before = document.activeElement;
    BM.clear(dlg);
    var close = function () { if (dlg.open) dlg.close(); };
    dlg.appendChild(BM.h('div', { class: 'dialog-head' },
      BM.h('h2', { id: 'dialogTitle', text: title }),
      BM.h('button', { type: 'button', class: 'btn ghost', 'aria-label': 'Close', onclick: close }, '✕')));
    dlg.appendChild(BM.h('div', { class: 'dialog-body' }, body));
    dlg.onclose = function () {
      if (opts.onClose) opts.onClose(dlg.returnValue);
      if (before && before.focus) before.focus();
    };
    dlg.onclick = function (e) { if (e.target === dlg) close(); }; // click on backdrop
    dlg.showModal();
    var first = dlg.querySelector(opts.focus || '.dialog-body input, .dialog-body button, .dialog-body textarea');
    if (first) first.focus();
    return close;
  };

  /** Ask a yes/no question in a dialog. */
  BM.confirm = function (title, message, yesLabel, onYes) {
    var close;
    var body = BM.h('div', null,
      BM.h('p', { text: message }),
      BM.h('div', { class: 'row' },
        BM.h('button', { type: 'button', class: 'btn primary', onclick: function () { close(); onYes(); } }, yesLabel),
        BM.h('button', { type: 'button', class: 'btn', onclick: function () { close(); } }, 'Cancel')));
    close = BM.openDialog(title, body, { focus: '.dialog-body .btn:not(.primary)' });
  };

  /** Announce a short message to screen readers and show it as a toast. */
  BM.say = function (msg) {
    var live = document.getElementById('toast');
    if (!live) return;
    live.textContent = msg;
    live.classList.add('show');
    clearTimeout(BM.say._t);
    BM.say._t = setTimeout(function () { live.classList.remove('show'); }, 3200);
  };
})();

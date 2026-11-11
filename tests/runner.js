/* A tiny test runner: no installs needed, just open tests.html. */
(function () {
  'use strict';
  var BM = window.BM;
  var passed = 0, failed = 0;
  var out = document.getElementById('out');

  function report(ok, name, err) {
    var li = document.createElement('li');
    li.className = ok ? 'pass' : 'fail';
    li.textContent = (ok ? '✓ ' : '✗ ') + name;
    if (err) {
      var pre = document.createElement('pre');
      pre.textContent = String(err && err.message || err);
      li.appendChild(pre);
    }
    out.appendChild(li);
  }

  function eq(actual, expected, msg) {
    var a = JSON.stringify(actual), e = JSON.stringify(expected);
    if (a !== e) throw new Error((msg ? msg + ': ' : '') + 'expected ' + e + ' but got ' + a);
  }
  function ok(value, msg) { if (!value) throw new Error(msg || 'expected a true value'); }

  BM.test = {
    eq: eq, ok: ok,
    run: function (name, fn) {
      try { fn(); passed++; report(true, name); }
      catch (e) { failed++; report(false, name, e); }
    },
    finish: function () {
      var s = document.getElementById('summary');
      s.textContent = passed + ' passed, ' + failed + ' failed';
      s.className = failed ? 'fail' : 'pass';
      document.title = (failed ? 'FAIL ' : 'PASS ') + passed + '/' + (passed + failed);
    }
  };
})();

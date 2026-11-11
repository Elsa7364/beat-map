/* Tactic picker: type-ahead over the verb bank, plus a browsable bank.
 * Follows the ARIA combobox pattern so it works with a keyboard and screen readers. */
(function () {
  'use strict';
  var BM = (window.BM = window.BM || {});
  var h = BM.h;
  var counter = 0;

  BM.allVerbs = function () {
    var mine = BM.store.customVerbs();
    var seen = {}, out = [];
    BM.VERBS.concat(mine).forEach(function (v) { if (!seen[v]) { seen[v] = true; out.push(v); } });
    return out.sort();
  };

  // Text before the caret while the verb is being typed:
  // [prefix: "I want to playfully "] [query: "int"]
  var VERB_RE = /^(\s*(?:i\s+want\s+)?(?:to\s+)?(?:[a-z]+ly\s+)?)([a-z][a-z'\-]*)$/i;

  function suggestions(q) {
    q = q.toLowerCase();
    var all = BM.allVerbs(), mine = BM.store.customVerbs();
    var starts = all.filter(function (v) { return v.indexOf(q) === 0; });
    var contains = all.filter(function (v) { return v.indexOf(q) > 0; });
    return starts.concat(contains).slice(0, 8).map(function (v) { return { verb: v, mine: mine.indexOf(v) !== -1 }; });
  }

  /** Put verb into the tactic, keeping whatever came after it ("him", "her"...). */
  function applyVerb(input, verb, prefix, query) {
    var caret = input.selectionStart == null ? input.value.length : input.selectionStart;
    var after = input.value.slice(caret).replace(/^[a-z'\-]*/i, '');
    var pre = prefix.replace(/^\s+/, '');
    if (!/(^|\s)to\s/i.test(pre)) pre = 'To ' + pre;      // "thr" -> "To threaten"
    if (/^to\s/.test(pre)) pre = 'T' + pre.slice(1);       // capital T
    var rest = after.replace(/^\s+/, '');
    var value = pre + verb + ' ' + rest;
    input.value = value.replace(/\s+$/, ' ');
    var pos = (pre + verb + ' ').length;
    input.setSelectionRange(pos, pos);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /**
   * Make a tactic box. Returns {el, input}.
   * opts: {id, value, label, placeholder, onInput(value)}
   */
  BM.tacticField = function (opts) {
    var id = opts.id || 'tactic' + (++counter);
    var listId = id + '-list';
    var input = h('input', {
      type: 'text', id: id, value: opts.value || '', autocomplete: 'off', spellcheck: 'true',
      placeholder: opts.placeholder || 'To … him / her / them',
      role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': listId
    });
    var list = h('ul', { id: listId, class: 'combo-list', role: 'listbox', 'aria-label': 'Verb suggestions', hidden: true });
    var wrap = h('div', { class: 'combo' }, input, list);
    var items = [], active = -1, ctx = null;

    function close() {
      list.hidden = true; input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant'); active = -1;
    }
    function setActive(i) {
      active = i;
      Array.prototype.forEach.call(list.children, function (li, k) { li.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      if (i >= 0 && list.children[i]) {
        input.setAttribute('aria-activedescendant', list.children[i].id);
        list.children[i].scrollIntoView({ block: 'nearest' });
      } else input.removeAttribute('aria-activedescendant');
    }
    function choose(i) {
      var it = items[i];
      if (!it || !ctx) return;
      if (it.add) { BM.store.addCustomVerb(it.verb); BM.say('Added “' + it.verb + '” to your verbs.'); }
      applyVerb(input, it.verb, ctx.prefix, ctx.query);
      close();
    }
    function update() {
      var caret = input.selectionStart == null ? input.value.length : input.selectionStart;
      var m = VERB_RE.exec(input.value.slice(0, caret));
      if (!m || document.activeElement !== input) { close(); return; }
      ctx = { prefix: m[1], query: m[2] };
      items = suggestions(m[2]);
      var exact = items.some(function (it) { return it.verb === m[2].toLowerCase(); });
      if (!exact && m[2].length >= 3) items.push({ verb: m[2].toLowerCase(), add: true });
      if (!items.length) { close(); return; }
      BM.clear(list);
      items.forEach(function (it, i) {
        list.appendChild(h('li', {
          id: listId + '-' + i, role: 'option', 'aria-selected': 'false', class: it.add ? 'add' : null,
          onmousedown: function (e) { e.preventDefault(); choose(i); }
        }, it.add ? ['Add “', it.verb, '” to my verbs'] : [h('span', { class: 'to' }, 'to '), it.verb, it.mine ? ' (yours)' : '']));
      });
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
      setActive(-1);
    }

    input.addEventListener('input', function (e) {
      if (opts.onInput) opts.onInput(input.value);
      if (e.isTrusted !== false) update();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        if (list.hidden) update();
        if (!list.hidden) { e.preventDefault(); setActive(Math.min(active + 1, items.length - 1)); }
      } else if (e.key === 'ArrowUp') {
        if (!list.hidden) { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
      } else if (e.key === 'Enter') {
        if (!list.hidden && active >= 0) { e.preventDefault(); choose(active); }
      } else if (e.key === 'Escape') {
        if (!list.hidden) { e.preventDefault(); e.stopPropagation(); close(); }
      } else if (e.key === 'Tab') close();
    });
    input.addEventListener('blur', function () { setTimeout(close, 120); });
    input.addEventListener('click', update);

    return {
      el: wrap, input: input,
      /** Replace the verb with one picked from the bank. */
      setVerb: function (verb) {
        var p = BM.parseTactic(input.value);
        var target = p.rest.length ? p.rest.join(' ') : '';
        var raw = input.value.trim();
        // keep the original casing of the words after the verb if we can
        var m = /^\s*(?:i\s+want\s+)?(?:to\s+)?(?:([a-z]+ly)\s+)?[a-z][a-z'\-]*(?:\s+(up|out|off|on|onto|in|down|over|with|back))?\s*(.*)$/i.exec(raw);
        var tail = m ? m[3] : target;
        var adverb = m && m[1] ? m[1] + ' ' : '';
        input.value = 'To ' + adverb + verb + ' ' + (tail || '');
        input.focus();
        var pos = input.value.length;
        input.setSelectionRange(pos, pos);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    };
  };

  /** The full verb bank as a searchable dialog. onPick(verb) is called with the chosen verb. */
  BM.verbBank = function (onPick) {
    var search = h('input', { type: 'search', placeholder: 'Search verbs', 'aria-label': 'Search verbs', autocomplete: 'off' });
    var grid = h('div', { class: 'verb-grid', role: 'list' });
    var count = h('p', { class: 'hint', role: 'status' });
    var close;
    function render() {
      var q = search.value.trim().toLowerCase().replace(/^to\s+/, '');
      var mine = BM.store.customVerbs();
      var list = BM.allVerbs().filter(function (v) { return !q || v.indexOf(q) !== -1; });
      BM.clear(grid);
      var letter = '';
      list.forEach(function (v) {
        var L = v.charAt(0).toUpperCase();
        if (!q && L !== letter) { letter = L; grid.appendChild(h('div', { class: 'letter-head', role: 'presentation' }, L)); }
        grid.appendChild(h('div', { role: 'listitem' },
          h('button', { type: 'button', class: mine.indexOf(v) !== -1 ? 'mine' : null,
            onclick: function () { close(); onPick(v); } }, 'to ' + v)));
      });
      count.textContent = list.length + ' verb' + (list.length === 1 ? '' : 's') +
        (q && !list.length ? '. Not here? Type it in the tactic box and choose “Add to my verbs”.' : '');
    }
    search.addEventListener('input', render);
    render();
    close = BM.openDialog('Verb bank', h('div', null,
      h('p', { class: 'hint' }, 'Pick a verb you can do to your partner. Your own verbs are shown in blue.'),
      search, count, grid), { focus: 'input[type="search"]' });
  };
})();

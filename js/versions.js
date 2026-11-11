/* Placeholder: built in a later step. */
(function () {
  'use strict';
  var BM = window.BM;
  BM.renderVersions = function (root) {
    BM.clear(root).appendChild(BM.h('div', { class: 'wrap' }, BM.h('p', { class: 'empty' }, 'Coming soon.')));
  };
})();

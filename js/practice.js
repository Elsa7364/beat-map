/* Placeholder: built in a later step. */
(function () {
  'use strict';
  var BM = window.BM;
  BM.renderPractice = function (root) {
    BM.clear(root).appendChild(BM.h('div', { class: 'wrap' }, BM.h('p', { class: 'empty' }, 'Coming soon.')));
  };
})();

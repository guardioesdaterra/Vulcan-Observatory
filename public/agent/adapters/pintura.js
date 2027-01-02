/* pintura.js — image editor (miniPaint fork). The canvas is #canvas_minipaint
 * and the app opens a dropped image through its own drop handler. */
(function () {
  'use strict';
  function canvas() { return document.querySelector('#canvas_minipaint'); }
  function dropBlob(blob, name, type) {
    var c = document.querySelector('#canvas_minipaint_overlay') || canvas();
    var dt = new DataTransfer();
    dt.items.add(new File([blob], name, { type: type || blob.type }));
    ['dragenter', 'dragover', 'drop'].forEach(function (ev) {
      c.dispatchEvent(new DragEvent(ev, { bubbles: true, cancelable: true, dataTransfer: dt }));
    });
  }
  vulcaoAgent.register({
    id: 'pintura', title: 'Editor de imagem (miniPaint)', appUrl: 'https://vulcao.org/ferramentas/minipaint/app/',
    commands: {
      'image.size': { scope: 'pintura:edit', summary: 'read the canvas size',
        run: function () { var c = canvas(); if (!c) { var e = new Error('canvas not found'); e.code = 'not_ready'; throw e; } return { width: c.width, height: c.height }; } },
      'image.open': {
        scope: 'pintura:edit', summary: 'open a same-origin image in the editor',
        run: function (a, ctx) {
          if (!a.url && !a.base64) { var e = new Error('url or base64 required'); e.code = 'bad_args'; throw e; }
          var before = canvas() ? canvas().width + 'x' + canvas().height : '';
          return ctx.blobFrom(a).then(function (blob) {
            dropBlob(blob, String(a.name || 'imagem'), blob.type);
            return ctx.waitFor(function () {
              var c = canvas();
              if (!c) return false;
              var now = c.width + 'x' + c.height;
              return now !== before ? { width: c.width, height: c.height } : false;
            }, 15000);
          });
        }
      },
      'image.export_png': {
        scope: 'pintura:edit', summary: 'export the canvas as PNG (base64, downscaled on request)',
        run: function (a, ctx) {
          var c = canvas();
          if (!c) { var e = new Error('canvas not found'); e.code = 'not_ready'; throw e; }
          var out = c;
          if (a.maxWidth && c.width > a.maxWidth) {
            out = document.createElement('canvas');
            out.width = a.maxWidth;
            out.height = Math.round(a.maxWidth * c.height / c.width);
            out.getContext('2d').drawImage(c, 0, 0, out.width, out.height);
          }
          return new Promise(function (resolve) {
            out.toBlob(function (blob) {
              ctx.toBase64(blob).then(function (r) {
                resolve({ bytes: r.bytes, type: r.type, width: out.width, height: out.height, base64: r.base64 });
              });
            }, 'image/png');
          });
        }
      }
    }
  });
})();

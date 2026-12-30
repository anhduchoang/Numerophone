/* Tiny ZIP helpers: read entries of a .mxl (compressed MusicXML) file and write a
   stored (uncompressed) zip. Part of the Numerophone © Albus D Hoang. */
var MMV = window.MMV || (window.MMV = {});

MMV.zip = (function () {
  'use strict';

  function u16(b, p) { return b[p] | (b[p + 1] << 8); }
  function u32(b, p) { return (b[p] | (b[p + 1] << 8) | (b[p + 2] << 16)) + b[p + 3] * 16777216; }

  /* Returns [{name, method, size, read: async () => Uint8Array}] */
  function entries(buf) {
    var b = new Uint8Array(buf);
    var eocd = -1;
    for (var i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) {
      if (b[i] === 0x50 && b[i + 1] === 0x4b && b[i + 2] === 0x05 && b[i + 3] === 0x06) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('This file is not a valid zip (.mxl) archive.');
    var count = u16(b, eocd + 10);
    var p = u32(b, eocd + 16);
    var list = [];
    var dec = new TextDecoder();
    for (var k = 0; k < count; k++) {
      if (u32(b, p) !== 0x02014b50) break;
      var method = u16(b, p + 10);
      var csize = u32(b, p + 20);
      var usize = u32(b, p + 24);
      var nlen = u16(b, p + 28), xlen = u16(b, p + 30), clen = u16(b, p + 32);
      var off = u32(b, p + 42);
      var name = dec.decode(b.subarray(p + 46, p + 46 + nlen));
      p += 46 + nlen + xlen + clen;
      (function (method, csize, usize, off, name) {
        list.push({
          name: name, method: method, size: usize,
          read: function () {
            var ln = u16(b, off + 26), lx = u16(b, off + 28);
            var start = off + 30 + ln + lx;
            var data = b.subarray(start, start + csize);
            if (method === 0) return Promise.resolve(data);
            if (method !== 8) return Promise.reject(new Error('Unsupported compression in ' + name));
            if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('This browser cannot open .mxl files. Export the score as uncompressed MusicXML (.musicxml) instead.'));
            var ds = new DecompressionStream('deflate-raw');
            var stream = new Blob([data]).stream().pipeThrough(ds);
            return new Response(stream).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
          }
        });
      })(method, csize, usize, off, name);
    }
    return list;
  }

  var table = null;
  function crc32(data) {
    if (!table) {
      table = new Uint32Array(256);
      for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
    }
    var crc = 0xffffffff;
    for (var i = 0; i < data.length; i++) crc = table[(crc ^ data[i]) & 255] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  /* files: [{name, data: Uint8Array}] -> Uint8Array (stored zip) */
  function store(files) {
    var enc = new TextEncoder();
    var parts = [], central = [], offset = 0;
    function le(n, bytes) { var a = []; for (var i = 0; i < bytes; i++) { a.push(n & 255); n = Math.floor(n / 256); } return a; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      var local = [0x50, 0x4b, 0x03, 0x04].concat(le(20, 2), le(0x0800, 2), le(0, 2), le(0, 2), le(0x21, 2), le(crc, 4), le(size, 4), le(size, 4), le(name.length, 2), le(0, 2));
      parts.push(new Uint8Array(local), name, f.data);
      central.push(new Uint8Array([0x50, 0x4b, 0x01, 0x02].concat(le(20, 2), le(20, 2), le(0x0800, 2), le(0, 2), le(0, 2), le(0x21, 2), le(crc, 4), le(size, 4), le(size, 4), le(name.length, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(offset, 4))), name);
      offset += local.length + name.length + size;
    });
    var csize = central.reduce(function (s, c) { return s + c.length; }, 0);
    var end = new Uint8Array([0x50, 0x4b, 0x05, 0x06].concat(le(0, 2), le(0, 2), le(files.length, 2), le(files.length, 2), le(csize, 4), le(offset, 4), le(0, 2)));
    var all = parts.concat(central, [end]);
    var total = all.reduce(function (s, c) { return s + c.length; }, 0);
    var out = new Uint8Array(total), p = 0;
    all.forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }

  return { entries: entries, store: store, crc32: crc32 };
})();

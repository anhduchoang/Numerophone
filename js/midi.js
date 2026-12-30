/* Standard MIDI File reader and writer.
   Part of the Numerophone © Albus D Hoang.
   A "song" is { name, bpm, duration, tracks:[{name, channel, program, isDrum}],
   notes:[{t, d, midi, vel, track, ch}] } with times in seconds. */
var MMV = window.MMV || (window.MMV = {});

MMV.midi = (function () {
  'use strict';

  function Reader(bytes) { this.b = bytes; this.p = 0; }
  Reader.prototype = {
    u8: function () { return this.b[this.p++]; },
    u16: function () { var v = (this.b[this.p] << 8) | this.b[this.p + 1]; this.p += 2; return v; },
    u32: function () { var v = this.b[this.p] * 16777216 + ((this.b[this.p + 1] << 16) | (this.b[this.p + 2] << 8) | this.b[this.p + 3]); this.p += 4; return v; },
    str: function (n) { var s = ''; for (var i = 0; i < n; i++) s += String.fromCharCode(this.b[this.p + i]); this.p += n; return s; },
    vlq: function () { var v = 0, c; do { c = this.b[this.p++]; v = (v * 128) + (c & 0x7f); } while (c & 0x80 && this.p < this.b.length); return v; }
  };

  function textOf(bytes) {
    try { return new TextDecoder('utf-8', { fatal: false }).decode(bytes); }
    catch (e) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return s; }
  }

  /* Parse an ArrayBuffer / Uint8Array holding a .mid file. */
  function parse(buf, fileName) {
    var bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    var r = new Reader(bytes);
    // Some files carry a RIFF (RMID) wrapper.
    if (r.str(4) === 'RIFF') {
      var idx = -1;
      for (var k = 0; k < bytes.length - 4; k++) {
        if (bytes[k] === 0x4d && bytes[k + 1] === 0x54 && bytes[k + 2] === 0x68 && bytes[k + 3] === 0x64) { idx = k; break; }
      }
      if (idx < 0) throw new Error('No MIDI data found in this RIFF file.');
      r.p = idx + 4;
    } else {
      r.p = 0;
      if (r.str(4) !== 'MThd') throw new Error('This is not a Standard MIDI File (missing MThd header).');
    }
    var hlen = r.u32();
    var hstart = r.p;
    var format = r.u16();
    var ntrks = r.u16();
    var division = r.u16();
    r.p = hstart + hlen;
    var smpte = (division & 0x8000) !== 0;
    var ppq = division;
    var ticksPerSec = 0;
    if (smpte) {
      var fps = 256 - (division >> 8);
      var tpf = division & 0xff;
      ticksPerSec = (fps === 29 ? 29.97 : fps) * tpf;
    }

    var rawTracks = [];
    var tempos = []; // {tick, uspq}
    var timeSig = null;
    for (var ti = 0; ti < ntrks && r.p < bytes.length - 8; ti++) {
      var id = r.str(4);
      var len = r.u32();
      var end = Math.min(r.p + len, bytes.length);
      if (id !== 'MTrk') { r.p = end; ti--; continue; }
      var tick = 0, status = 0;
      var events = [];
      var name = '';
      while (r.p < end) {
        tick += r.vlq();
        var b = r.b[r.p];
        if (b & 0x80) { status = b; r.p++; }
        else if (!status) { r.p++; continue; } // garbage; skip
        if (status === 0xff) {
          var type = r.u8();
          var mlen = r.vlq();
          var data = bytes.subarray(r.p, r.p + mlen);
          r.p += mlen;
          if (type === 0x51 && mlen >= 3) tempos.push({ tick: tick, uspq: (data[0] << 16) | (data[1] << 8) | data[2] });
          else if (type === 0x03 && !name) name = textOf(data).trim();
          else if (type === 0x58 && !timeSig && mlen >= 2) timeSig = [data[0], Math.pow(2, data[1])];
          else if (type === 0x2f) break;
          status = 0; // meta events cancel running status
        } else if (status === 0xf0 || status === 0xf7) {
          r.p += r.vlq();
          status = 0;
        } else {
          var hi = status & 0xf0, ch = status & 0x0f;
          var d1 = r.u8();
          var d2 = (hi === 0xc0 || hi === 0xd0) ? 0 : r.u8();
          if (hi === 0x90 || hi === 0x80 || hi === 0xc0) events.push({ tick: tick, type: hi, ch: ch, a: d1, b: d2 });
        }
      }
      r.p = end;
      rawTracks.push({ name: name, events: events });
    }

    // Tempo map: tick -> seconds
    tempos.sort(function (x, y) { return x.tick - y.tick; });
    if (!tempos.length || tempos[0].tick > 0) tempos.unshift({ tick: 0, uspq: 500000 });
    var segs = [];
    var acc = 0;
    for (var i = 0; i < tempos.length; i++) {
      if (i > 0) acc += (tempos[i].tick - tempos[i - 1].tick) * tempos[i - 1].uspq / 1e6 / ppq;
      segs.push({ tick: tempos[i].tick, sec: acc, uspq: tempos[i].uspq });
    }
    function toSec(t) {
      if (smpte) return t / ticksPerSec;
      var lo = 0, hi = segs.length - 1;
      while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (segs[mid].tick <= t) lo = mid; else hi = mid - 1; }
      var s = segs[lo];
      return s.sec + (t - s.tick) * s.uspq / 1e6 / ppq;
    }

    // Build notes. A "track" in the song is a (file track, channel) pair that has notes.
    var song = { name: (fileName || 'MIDI file').replace(/\.(mid|midi|rmi|kar)$/i, ''), bpm: Math.round(60e6 / tempos[0].uspq), timeSig: timeSig || [4, 4], tracks: [], notes: [], source: 'midi', format: format };
    var keyToTrack = {};
    rawTracks.forEach(function (tr, tIndex) {
      var program = {};
      var open = {}; // ch*128+note -> stack of {tick, vel, track}
      tr.events.forEach(function (ev) {
        if (ev.type === 0xc0) { program[ev.ch] = ev.a; return; }
        var key = ev.ch * 128 + ev.a;
        var isOn = ev.type === 0x90 && ev.b > 0;
        if (isOn) {
          var tk = tIndex + ':' + ev.ch;
          if (!(tk in keyToTrack)) {
            keyToTrack[tk] = song.tracks.length;
            var nm = tr.name || ('Track ' + (tIndex + 1));
            song.tracks.push({ name: nm + (ev.ch === 9 ? ' (drums)' : ''), channel: ev.ch, program: program[ev.ch] || 0, isDrum: ev.ch === 9 });
          }
          (open[key] || (open[key] = [])).push({ tick: ev.tick, vel: ev.b, track: keyToTrack[tk] });
        } else {
          var st = open[key];
          if (st && st.length) {
            var on = st.shift();
            var t0 = toSec(on.tick), t1 = toSec(ev.tick);
            song.notes.push({ t: t0, d: Math.max(0.02, t1 - t0), midi: ev.a, vel: on.vel / 127, track: on.track, ch: ev.ch });
          }
        }
      });
      // Close any hanging notes with a short length.
      Object.keys(open).forEach(function (k) {
        open[k].forEach(function (on) {
          var t0 = toSec(on.tick);
          song.notes.push({ t: t0, d: 0.5, midi: k % 128, vel: on.vel / 127, track: on.track, ch: Math.floor(k / 128) });
        });
      });
    });
    finish(song);
    if (!song.notes.length) throw new Error('No notes were found in this MIDI file.');
    return song;
  }

  function finish(song) {
    song.notes.sort(function (a, b) { return a.t - b.t || a.midi - b.midi; });
    var end = 0, maxD = 0;
    song.notes.forEach(function (n) { end = Math.max(end, n.t + n.d); maxD = Math.max(maxD, n.d); });
    song.duration = end;
    song.maxNoteLen = maxD;
    var lo = 127, hi = 0;
    song.notes.forEach(function (n) { if (n.ch !== 9) { lo = Math.min(lo, n.midi); hi = Math.max(hi, n.midi); } });
    if (lo > hi) { lo = 36; hi = 96; }
    song.lowest = lo; song.highest = hi;
    return song;
  }

  /* ---------- writer ---------- */
  function vlqBytes(v) {
    v = Math.max(0, Math.round(v));
    var out = [v & 0x7f];
    v = Math.floor(v / 128);
    while (v > 0) { out.unshift((v & 0x7f) | 0x80); v = Math.floor(v / 128); }
    return out;
  }
  function strBytes(s) {
    var u = new TextEncoder().encode(s);
    return Array.prototype.slice.call(u);
  }
  function push(arr, items) { for (var i = 0; i < items.length; i++) arr.push(items[i]); }
  function u32(v) { return [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]; }

  /* Write a song as a format-1 MIDI file. Times are kept exact by using the song's tempo. */
  function write(song) {
    var ppq = 480;
    var bpm = song.bpm || 120;
    var ticksPerSec = bpm / 60 * ppq;
    var uspq = Math.round(60e6 / bpm);
    var chunks = [];
    // Conductor track
    var ts = song.timeSig || [4, 4];
    var t0 = [0, 0xff, 0x03].concat(vlqBytes(strBytes(song.name || 'Untitled').length), strBytes(song.name || 'Untitled'));
    t0 = t0.concat([0, 0xff, 0x51, 3, (uspq >> 16) & 255, (uspq >> 8) & 255, uspq & 255]);
    t0 = t0.concat([0, 0xff, 0x58, 4, ts[0], Math.round(Math.log2(ts[1] || 4)), 24, 8]);
    t0 = t0.concat([0, 0xff, 0x2f, 0]);
    chunks.push(t0);

    song.tracks.forEach(function (tr, ti) {
      var ch = tr.isDrum ? 9 : (tr.channel != null ? tr.channel : (ti >= 9 ? ti + 1 : ti)) & 15;
      var evs = [];
      song.notes.forEach(function (n) {
        if (n.track !== ti) return;
        var on = Math.round(n.t * ticksPerSec), off = Math.round((n.t + n.d) * ticksPerSec);
        if (off <= on) off = on + 1;
        var vel = Math.max(1, Math.min(127, Math.round((n.vel == null ? 0.8 : n.vel) * 127)));
        var mm = Math.max(0, Math.min(127, Math.round(n.midi)));
        evs.push({ tick: on, order: 1, bytes: [0x90 | ch, mm, vel] });
        evs.push({ tick: off, order: 0, bytes: [0x80 | ch, mm, 0] });
      });
      evs.sort(function (a, b) { return a.tick - b.tick || a.order - b.order; });
      var name = strBytes(tr.name || ('Track ' + (ti + 1)));
      var data = [0, 0xff, 0x03].concat(vlqBytes(name.length), name);
      if (!tr.isDrum) data = data.concat([0, 0xc0 | ch, (tr.program || 0) & 127]);
      var last = 0;
      evs.forEach(function (e) { push(data, vlqBytes(e.tick - last)); push(data, e.bytes); last = e.tick; });
      push(data, [0, 0xff, 0x2f, 0]);
      chunks.push(data);
    });

    var out = [0x4d, 0x54, 0x68, 0x64].concat(u32(6), [0, 1, (chunks.length >> 8) & 255, chunks.length & 255, (ppq >> 8) & 255, ppq & 255]);
    chunks.forEach(function (c) { push(out, [0x4d, 0x54, 0x72, 0x6b]); push(out, u32(c.length)); push(out, c); });
    return new Uint8Array(out);
  }

  var NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  function noteName(m) { m = Math.round(m); return NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); }
  function freq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  return { parse: parse, write: write, finish: finish, noteName: noteName, freq: freq, NAMES: NAMES };
})();

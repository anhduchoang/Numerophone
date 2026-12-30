/* Listen to audio (an audio file, the microphone, or a shared browser tab) and turn what is
   heard into notes, so every visual mode can draw it. Part of the Numerophone
   © Albus D Hoang. The note detection is a rough guide (strongest pitches in the spectrum),
   not an exact transcription. */
var MMV = window.MMV || (window.MMV = {});

MMV.Live = (function () {
  'use strict';

  function Live(player) {
    this.player = player;
    this.active = false;
    this.kind = null;
    this.song = null;
    this.onend = null;
    this.onupdate = null;
  }

  Live.prototype.makeSong = function (name) {
    return { name: name, bpm: 120, timeSig: [4, 4], tracks: [{ name: 'What it hears', channel: 0, program: 0, isDrum: false }], notes: [], source: 'live', live: true,
      duration: 0, maxNoteLen: 0.1, lowest: 48, highest: 84 };
  };

  Live.prototype.setup = function (sourceNode, toSpeakers, name, kind, stream, keep) {
    var ctx = this.player.ctx;
    var old = keep ? this.song : null, oldT0 = this.t0;
    this.finish(true);
    var an = this.analyser = ctx.createAnalyser();
    an.fftSize = 8192;
    an.smoothingTimeConstant = 0.55;
    sourceNode.connect(an);
    if (toSpeakers) sourceNode.connect(this.player.master);
    this.source = sourceNode;
    this.stream = stream || null;
    this.kind = kind;
    this.spec = new Float32Array(an.frequencyBinCount);
    this.t0 = old ? oldT0 : ctx.currentTime;
    this.open = {};
    this.song = old || this.makeSong(name);
    this.active = true;
    return this.song;
  };

  Live.prototype.time = function () { return this.active ? this.player.ctx.currentTime - this.t0 : (this.song ? this.song.duration : 0); };

  /* Play an audio file the person chose (MP3, WAV, M4A, OGG, FLAC...). */
  Live.prototype.fromFile = function (file) {
    var self = this, player = this.player;
    player.unlock();
    var ctx = player.ctx;
    return file.arrayBuffer().then(function (buf) {
      return new Promise(function (res, rej) {
        var p = ctx.decodeAudioData(buf, res, function () { rej(new Error('This audio file could not be read. Try an MP3, WAV or M4A file.')); });
        if (p && p.then) p.then(res, function () { rej(new Error('This audio file could not be read. Try an MP3, WAV or M4A file.')); });
      });
    }).then(function (audio) {
      self.buffer = audio;
      self.loopsLeft = player.loops || Infinity;
      var name = (file.name || 'Audio').replace(/\.[a-z0-9]+$/i, '');
      self.startBuffer(name, false);
      return self.song;
    });
  };

  Live.prototype.startBuffer = function (name, keep) {
    var self = this, ctx = this.player.ctx;
    var src = ctx.createBufferSource();
    src.buffer = this.buffer;
    var song = this.setup(src, true, name, 'file', null, keep);
    song.fileDuration = this.buffer.duration;
    src.onended = function () {
      if (self.source !== src) return;
      self.loopsLeft--;
      if (self.loopsLeft > 0) {
        self.pending = setTimeout(function () { self.pending = null; if (self.buffer) self.startBuffer(name, true); }, (self.player.gap || 0) * 1000);
      } else { self.finish(); self.active = false; if (self.onend) self.onend(); }
    };
    src.start();
  };

  Live.prototype.fromMic = function () {
    var self = this;
    this.player.unlock();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('This browser cannot use the microphone here.'));
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
      var src = self.player.ctx.createMediaStreamSource(stream);
      return self.setup(src, false, 'Microphone', 'mic', stream);
    }, function (err) {
      throw new Error(err && err.name === 'NotAllowedError' ? 'The microphone is not available here (permission was not given).' : 'No microphone was found.');
    });
  };

  /* Desktop Chrome and Edge can share a browser tab's sound (for example a YouTube tab). */
  Live.prototype.fromTab = function () {
    var self = this;
    this.player.unlock();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) return Promise.reject(new Error('This browser cannot share a tab’s sound. Use desktop Chrome or Edge, or the microphone.'));
    var here = !!document.querySelector('#ytBox iframe');
    return navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: here, selfBrowserSurface: here ? 'include' : 'exclude', systemAudio: 'include' }).then(function (stream) {
      var tracks = stream.getAudioTracks();
      stream.getVideoTracks().forEach(function (t) { t.stop(); });
      if (!tracks.length) throw new Error('No sound was shared. Choose a Chrome tab and tick “Also share tab audio”.');
      var src = self.player.ctx.createMediaStreamSource(new MediaStream(tracks));
      tracks[0].addEventListener('ended', function () { if (self.stream === stream) { self.finish(); if (self.onend) self.onend(); } });
      return self.setup(src, false, 'Shared tab', 'tab', stream);
    }, function (err) {
      throw new Error(err && err.name === 'NotAllowedError' ? 'Sharing was cancelled or is not allowed here.' : 'This browser cannot share a tab’s sound here.');
    });
  };

  /* Read the spectrum once per frame and update the note list. */
  Live.prototype.update = function () {
    if (!this.active) return;
    var an = this.analyser, spec = this.spec, ctx = this.player.ctx;
    an.getFloatFrequencyData(spec);
    var t = ctx.currentTime - this.t0;
    var binHz = ctx.sampleRate / an.fftSize;
    var lo = Math.floor(55 / binHz), hi = Math.min(spec.length - 2, Math.ceil(2100 / binHz));
    var max = -Infinity;
    for (var i = lo; i <= hi; i++) if (spec[i] > max) max = spec[i];
    var found = [];
    if (max > -72) {
      var floor = Math.max(max - 24, -80);
      for (var j = lo + 1; j < hi; j++) {
        var v = spec[j];
        if (v > floor && v >= spec[j - 1] && v > spec[j + 1]) {
          var a = spec[j - 1], c = spec[j + 1];
          var off = 0.5 * (a - c) / (a - 2 * v + c || 1);
          var f = (j + off) * binHz;
          found.push({ f: f, db: v });
        }
      }
      found.sort(function (x, y) { return y.db - x.db; });
      // keep the strongest few, dropping overtones of stronger lower notes
      var keep = [];
      for (var q = 0; q < found.length && keep.length < 4; q++) {
        var cand = found[q], harmonic = false;
        for (var r = 0; r < keep.length; r++) {
          var ratio = cand.f / keep[r].f;
          if (ratio > 1.5 && Math.abs(ratio - Math.round(ratio)) < 0.04 * Math.round(ratio)) { harmonic = true; break; }
        }
        var m = Math.round(69 + 12 * Math.log2(cand.f / 440));
        if (!harmonic && !keep.some(function (x) { return x.m === m; })) { cand.m = m; keep.push(cand); }
      }
      found = keep;
    } else found = [];
    var song = this.song, open = this.open, seen = {};
    var self = this;
    found.forEach(function (p) {
      var vel = Math.max(0.15, Math.min(1, (p.db + 85) / 55));
      seen[p.m] = 1;
      var n = open[p.m];
      if (n) { n.d = t - n.t + 0.05; n.vel = Math.max(n.vel, vel); }
      else {
        n = { t: t, d: 0.06, midi: p.m, vel: vel, track: 0, ch: 0 };
        song.notes.push(n);
        open[p.m] = n;
        if (p.m < song.lowest) song.lowest = p.m;
        if (p.m > song.highest) song.highest = p.m;
      }
      if (n.d > song.maxNoteLen) song.maxNoteLen = n.d;
    });
    Object.keys(open).forEach(function (m) { if (!seen[m]) delete open[m]; });
    song.duration = t;
    if (song.notes.length > 30000) song.notes.splice(0, 5000);
    if (self.onupdate) self.onupdate(t);
  };

  Live.prototype.finish = function (keepGoing) {
    if (!this.active) return;
    this.active = false;
    if (this.song && !keepGoing) {
      this.song.duration = this.player.ctx.currentTime - this.t0;
      // drop blips shorter than 70 ms so the saved MIDI is cleaner
      this.song.notes = this.song.notes.filter(function (n) { return n.d >= 0.07; });
    }
    try { if (this.source) { this.source.onended = null; if (this.source.stop) this.source.stop(); this.source.disconnect(); } } catch (e) { /* ignore */ }
    if (this.stream) this.stream.getTracks().forEach(function (t) { t.stop(); });
    this.source = null; this.stream = null;
  };

  Live.prototype.stop = function () {
    if (this.pending) { clearTimeout(this.pending); this.pending = null; this.active = true; }
    this.buffer = this.kind === 'file' ? this.buffer : null;
    this.finish();
  };

  /* Audio tracks to record with the video. */
  Live.prototype.recordTracks = function () {
    if (this.kind === 'file') { var s = this.player.recordStream(); return s ? s.getAudioTracks() : []; }
    return this.stream ? this.stream.getAudioTracks() : [];
  };

  return Live;
})();

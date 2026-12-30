/* Web Audio synth and transport (play, pause, seek, repeat count, speed).
   Part of the Numerophone © Albus D Hoang. */
var MMV = window.MMV || (window.MMV = {});

MMV.Player = (function () {
  'use strict';

  var INSTRUMENTS = {
    soft: 'Soft keys', piano: 'Bright piano', sine: 'Pure sine', organ: 'Organ', pluck: 'Pluck', bell: 'Bell'
  };

  function Player() {
    this.ctx = null;
    this.song = null;
    this.playing = false;
    this.offset = 0;      // absolute position (s, song time, across loops) at startCtx
    this.startCtx = 0;
    this.speed = 1;
    this.loops = 1;       // 0 = forever
    this.gap = 0.6;       // seconds of silence between repeats
    this.instrument = 'soft';
    this.volume = 0.8;
    this.muted = {};      // track index -> true
    this.voices = [];
    this.timer = null;
    this.onend = null;
    this.cursor = { loop: 0, idx: 0 };
  }

  Player.INSTRUMENTS = INSTRUMENTS;

  Player.prototype.ensure = function () {
    if (this.ctx) return this.ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx = this.ctx = new AC({ latencyHint: 'interactive' });
    this.master = ctx.createGain();
    this.master.gain.value = this.volume;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -14; this.comp.ratio.value = 4;
    this.master.connect(this.comp);
    this.comp.connect(ctx.destination);
    // Noise buffer for drums
    var len = ctx.sampleRate;
    var nb = ctx.createBuffer(1, len, ctx.sampleRate), d = nb.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = nb;
    var organ = [0, 1, 0.6, 0.35, 0.25, 0.12, 0.08, 0.05];
    this.organWave = ctx.createPeriodicWave(new Float32Array(organ.length), new Float32Array(organ));
    var bell = [0, 1, 0, 0.4, 0, 0.25, 0, 0.12];
    this.bellWave = ctx.createPeriodicWave(new Float32Array(bell.length), new Float32Array(bell));
    return ctx;
  };

  /* A short silent WAV, used to move iPhone/iPad audio onto the "playback" session
     so that sound plays even when the ring/silent switch is set to silent. */
  function silentWavUrl() {
    var n = 4000, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    var w = function (o, str) { for (var i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }

  /* Call directly from a click/tap handler (not after an await). */
  Player.prototype.unlock = function () {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
    var ctx = this.ensure();
    if (ctx.state !== 'running') { try { ctx.resume(); } catch (e) { /* ignore */ } }
    try { // play one silent sample inside the gesture (needed by older iOS)
      var b = ctx.createBuffer(1, 1, ctx.sampleRate), src = ctx.createBufferSource();
      src.buffer = b; src.connect(ctx.destination); src.start(0);
    } catch (e) { /* ignore */ }
    try {
      if (!this.keepAlive) {
        var a = this.keepAlive = document.createElement('audio');
        a.src = silentWavUrl(); a.loop = true; a.preload = 'auto';
        a.setAttribute('playsinline', ''); a.setAttribute('webkit-playsinline', '');
        a.setAttribute('x-webkit-airplay', 'deny');
      }
      var pr = this.keepAlive.play();
      if (pr && pr.catch) pr.catch(function () { /* blocked; Web Audio may still work */ });
    } catch (e) { /* ignore */ }
  };

  /* Audio stream for video recording, made only when needed (keeps phone playback simple). */
  Player.prototype.recordStream = function () {
    var ctx = this.ensure();
    if (!this.recDest && ctx.createMediaStreamDestination) {
      this.recDest = ctx.createMediaStreamDestination();
      this.comp.connect(this.recDest);
    }
    return this.recDest ? this.recDest.stream : null;
  };

  Player.prototype.setSong = function (song) {
    // a new song always starts from the top, even when one was playing
    if (this.playing) { this.playing = false; clearInterval(this.timer); }
    this.stopAll();
    this.song = song;
    this.offset = 0;
    this.muted = {};
  };

  Player.prototype.loopLen = function () { return this.song ? this.song.duration + this.gap : 0; };
  Player.prototype.totalLen = function () { return this.loops ? this.loopLen() * this.loops - this.gap : Infinity; };

  /* Absolute position across repeats */
  Player.prototype.position = function () {
    if (!this.playing || !this.ctx) return this.offset;
    return this.offset + (this.ctx.currentTime - this.startCtx) * this.speed;
  };
  /* {t: time in song, loop: repeat number starting at 0} */
  Player.prototype.songTime = function () {
    var p = Math.max(0, this.position()), L = this.loopLen();
    if (!L) return { t: 0, loop: 0 };
    var loop = Math.floor(p / L);
    return { t: p - loop * L, loop: loop };
  };

  Player.prototype.play = function () {
    if (!this.song) return Promise.resolve();
    this.unlock();
    var ctx = this.ctx;
    var self = this;
    var resumed = ctx.state === 'running' ? Promise.resolve() : Promise.race([
      ctx.resume().catch(function () {}),
      new Promise(function (r) { setTimeout(r, 800); })
    ]);
    return resumed.then(function () {
      if (self.playing) return;
      if (self.offset >= self.totalLen()) self.offset = 0;
      self.playing = true;
      self.startCtx = ctx.currentTime + 0.06;
      self.offset -= 0.06 * self.speed; // keep visuals and sound aligned at start
      self.seekCursor(Math.max(0, self.offset));
      self.tick();
      self.timer = setInterval(function () { self.tick(); }, 30);
    });
  };

  Player.prototype.pause = function () {
    if (!this.playing) return;
    this.offset = Math.max(0, this.position());
    this.playing = false;
    clearInterval(this.timer);
    this.stopAll();
    if (this.keepAlive && !this.recording) { try { this.keepAlive.pause(); } catch (e) { /* ignore */ } }
  };

  Player.prototype.stop = function () {
    this.pause();
    this.offset = 0;
  };

  Player.prototype.seek = function (absPos) {
    var was = this.playing;
    this.pause();
    this.offset = Math.max(0, absPos);
    if (was) this.play();
  };

  Player.prototype.setSpeed = function (s) {
    var was = this.playing;
    if (was) this.pause();
    this.speed = s;
    if (was) this.play();
  };

  Player.prototype.setVolume = function (v) {
    this.volume = v;
    if (this.master) this.master.gain.value = v;
  };

  Player.prototype.seekCursor = function (absPos) {
    var L = this.loopLen();
    var loop = Math.floor(absPos / L);
    var t = absPos - loop * L;
    var notes = this.song.notes;
    var lo = 0, hi = notes.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (notes[mid].t < t - 0.001) lo = mid + 1; else hi = mid; }
    this.cursor = { loop: loop, idx: lo };
  };

  Player.prototype.tick = function () {
    if (!this.playing) return;
    var ctx = this.ctx, notes = this.song.notes, L = this.loopLen();
    var pos = this.position();
    var horizon = pos + 0.25 * this.speed;
    var total = this.totalLen();
    var c = this.cursor;
    var guard = 0;
    while (guard++ < 4000) {
      if (this.loops && c.loop >= this.loops) break;
      if (c.idx >= notes.length) { c.loop++; c.idx = 0; continue; }
      var n = notes[c.idx];
      var abs = c.loop * L + n.t;
      if (abs > horizon) break;
      if (abs >= pos - 0.05 && !this.muted[n.track]) {
        var when = this.startCtx + (abs - this.offset) / this.speed;
        this.voice(n, Math.max(ctx.currentTime, when), n.d / this.speed);
      }
      c.idx++;
    }
    // prune finished voices
    var now = ctx.currentTime;
    this.voices = this.voices.filter(function (v) { return v.end > now; });
    if (pos >= total) {
      this.playing = false;
      clearInterval(this.timer);
      this.offset = total;
      if (this.keepAlive) { try { this.keepAlive.pause(); } catch (e) { /* ignore */ } }
      if (this.onend) this.onend();
    }
  };

  Player.prototype.voice = function (n, when, dur) {
    var ctx = this.ctx;
    var vel = (n.vel == null ? 0.8 : n.vel);
    var out = ctx.createGain();
    out.gain.value = 0;
    out.connect(this.master);
    var nodes = [];
    var end;
    if (n.ch === 9) {
      end = this.drum(n.midi, when, vel, out, nodes);
    } else {
      var f = MMV.midi.freq(n.midi);
      var inst = this.instrument;
      var peak = 0.22 * vel, a = 0.008, rel = 0.18;
      var g = out.gain;
      var mk = function (type, freq, gain, wave) {
        var o = ctx.createOscillator();
        if (wave) o.setPeriodicWave(wave); else o.type = type;
        o.frequency.value = freq;
        var gg = ctx.createGain(); gg.gain.value = gain;
        o.connect(gg); nodes.push(o);
        return gg;
      };
      if (inst === 'sine') {
        mk('sine', f, 1).connect(out); a = 0.02;
      } else if (inst === 'organ') {
        mk(null, f, 0.7, this.organWave).connect(out); a = 0.03; rel = 0.08; peak *= 0.8;
      } else if (inst === 'bell') {
        mk(null, f, 0.8, this.bellWave).connect(out); mk('sine', f * 2.76, 0.18).connect(out); rel = 0.9;
      } else if (inst === 'pluck' || inst === 'piano') {
        var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = inst === 'pluck' ? 4 : 0.8;
        var top = Math.min(16000, f * (inst === 'pluck' ? 10 : 8));
        lp.frequency.setValueAtTime(top, when);
        lp.frequency.exponentialRampToValueAtTime(Math.max(f * 1.5, 200), when + (inst === 'pluck' ? 0.25 : 1.2));
        mk(inst === 'pluck' ? 'sawtooth' : 'triangle', f, 1).connect(lp);
        if (inst === 'piano') { mk('square', f, 0.12).connect(lp); mk('sine', f * 2, 0.15).connect(lp); }
        lp.connect(out);
        rel = inst === 'pluck' ? 0.12 : 0.3;
      } else { // soft
        mk('triangle', f, 0.8).connect(out); mk('sine', f / 2, 0.25).connect(out); mk('sine', f * 2, 0.08).connect(out);
        a = 0.012; rel = 0.25;
      }
      if (n.glide != null && n.glide !== n.midi) {
        var f2 = MMV.midi.freq(n.glide);
        nodes.forEach(function (o) {
          if (!o.frequency) return;
          var ratio = o.frequency.value / f;
          o.frequency.setValueAtTime(f * ratio, when);
          o.frequency.linearRampToValueAtTime(f2 * ratio, when + dur);
        });
      }
      var sustain = (inst === 'organ' || inst === 'sine') ? 1 : (inst === 'pluck' ? 0.15 : (inst === 'bell' ? 0.3 : 0.4));
      var decayTC = inst === 'pluck' ? 0.12 : (inst === 'bell' ? 0.6 : 0.35);
      var relStart = when + Math.max(a, dur);
      g.setValueAtTime(0, when);
      g.linearRampToValueAtTime(peak, when + a);
      g.setTargetAtTime(peak * sustain, when + a, decayTC);
      g.setTargetAtTime(0, relStart, rel / 4);
      end = relStart + rel * 1.6;
      nodes.forEach(function (o) { o.start(when); o.stop(end); });
    }
    this.voices.push({ out: out, nodes: nodes, end: end });
  };

  Player.prototype.drum = function (m, when, vel, out, nodes) {
    var ctx = this.ctx;
    var g = out.gain;
    if (m === 35 || m === 36) { // kick
      var o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(140, when); o.frequency.exponentialRampToValueAtTime(45, when + 0.15);
      o.connect(out); nodes.push(o);
      g.setValueAtTime(0.9 * vel, when); g.exponentialRampToValueAtTime(0.001, when + 0.3);
      o.start(when); o.stop(when + 0.32);
      return when + 0.32;
    }
    var src = ctx.createBufferSource(); src.buffer = this.noise;
    var f = ctx.createBiquadFilter();
    var len = 0.12;
    if (m === 42 || m === 44 || m === 46 || m === 51 || m === 59) { f.type = 'highpass'; f.frequency.value = 7000; len = m === 46 ? 0.3 : 0.06; }
    else if (m === 49 || m === 57 || m === 52 || m === 55) { f.type = 'highpass'; f.frequency.value = 5000; len = 0.9; }
    else if (m === 38 || m === 40 || m === 37 || m === 39) { f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.7; len = 0.18; }
    else { f.type = 'bandpass'; f.frequency.value = 200 + (m - 41) * 40; f.Q.value = 2; len = 0.25; }
    src.connect(f); f.connect(out); nodes.push(src);
    g.setValueAtTime(0.5 * vel, when); g.exponentialRampToValueAtTime(0.001, when + len);
    src.start(when); src.stop(when + len + 0.02);
    return when + len + 0.02;
  };

  Player.prototype.stopAll = function () {
    if (!this.ctx) return;
    var now = this.ctx.currentTime;
    this.voices.forEach(function (v) {
      try {
        v.out.gain.cancelScheduledValues(now);
        v.out.gain.setValueAtTime(v.out.gain.value, now);
        v.out.gain.linearRampToValueAtTime(0, now + 0.04);
        v.nodes.forEach(function (o) { try { o.stop(now + 0.05); } catch (e) { /* not started */ } });
      } catch (e) { /* ignore */ }
    });
    this.voices = [];
  };

  return Player;
})();

/* Number sequences -> melodies. Part of the Numerophone © Albus D Hoang. */
var MMV = window.MMV || (window.MMV = {});

MMV.numbers = (function () {
  'use strict';

  var SCALES = {
    major: { name: 'Major', steps: [0, 2, 4, 5, 7, 9, 11] },
    minor: { name: 'Natural minor', steps: [0, 2, 3, 5, 7, 8, 10] },
    harmonic: { name: 'Harmonic minor', steps: [0, 2, 3, 5, 7, 8, 11] },
    dorian: { name: 'Dorian', steps: [0, 2, 3, 5, 7, 9, 10] },
    pentaMajor: { name: 'Major pentatonic', steps: [0, 2, 4, 7, 9] },
    pentaMinor: { name: 'Minor pentatonic', steps: [0, 3, 5, 7, 10] },
    blues: { name: 'Blues', steps: [0, 3, 5, 6, 7, 10] },
    wholeTone: { name: 'Whole tone', steps: [0, 2, 4, 6, 8, 10] },
    hirajoshi: { name: 'Hirajōshi', steps: [0, 2, 3, 7, 8] },
    chromatic: { name: 'Chromatic', steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }
  };

  /* ---- exact digits with BigInt ---- */
  function arctanInv(x, unity) { // arctan(1/x) * unity
    var sum = 0n, xx = BigInt(x), x2 = xx * xx, term = unity / xx, n = 1n, sign = 1n;
    while (term !== 0n) { sum += sign * term / n; term /= x2; n += 2n; sign = -sign; }
    return sum;
  }
  function isqrt(n) { if (n < 2n) return n; var x = n, y = (x + 1n) / 2n; while (y < x) { x = y; y = (x + n / x) / 2n; } return x; }
  function digitsOf(big, count) { return big.toString().slice(0, count).split('').map(Number); }
  var CONST = {
    pi: function (n) { var u = 10n ** BigInt(n + 10); return digitsOf(4n * (4n * arctanInv(5, u) - arctanInv(239, u)) / 10n ** 10n, n); },
    e: function (n) { var u = 10n ** BigInt(n + 10), s = 0n, t = u, k = 1n; while (t) { s += t; t /= k; k++; } return digitsOf(s / 10n ** 10n, n); },
    sqrt2: function (n) { return digitsOf(isqrt(2n * 10n ** BigInt(2 * n)), n); },
    phi: function (n) { var u = 10n ** BigInt(n + 2); return digitsOf((u + isqrt(5n * u * u)) / 2n, n); }
  };

  var PRESETS = {
    pi: { label: 'Digits of π', make: function (n) { return CONST.pi(n); } },
    e: { label: 'Digits of e', make: function (n) { return CONST.e(n); } },
    sqrt2: { label: 'Digits of √2', make: function (n) { return CONST.sqrt2(n); } },
    phi: { label: 'Digits of the golden ratio φ', make: function (n) { return CONST.phi(n); } },
    fibonacci: { label: 'Fibonacci numbers', make: function (n) { var a = [1, 1]; while (a.length < n) a.push(a[a.length - 1] + a[a.length - 2]); return a.slice(0, n); } },
    primes: { label: 'Prime numbers', make: function (n) { var p = [], x = 2; while (p.length < n) { var ok = true; for (var i = 0; p[i] * p[i] <= x; i++) if (x % p[i] === 0) { ok = false; break; } if (ok) p.push(x); x++; } return p; } },
    collatz: { label: 'Collatz path from 27', make: function (n) { var a = [27]; while (a.length < n && a[a.length - 1] !== 1) { var v = a[a.length - 1]; a.push(v % 2 ? 3 * v + 1 : v / 2); } return a; } },
    triangular: { label: 'Triangular numbers', make: function (n) { var a = []; for (var i = 1; i <= n; i++) a.push(i * (i + 1) / 2); return a; } },
    squares: { label: 'Square numbers', make: function (n) { var a = []; for (var i = 1; i <= n; i++) a.push(i * i); return a; } },
    recaman: { label: 'Recamán sequence', make: function (n) { var a = [0], seen = { 0: 1 }; for (var i = 1; i < n; i++) { var b = a[i - 1] - i; if (b < 0 || seen[b]) b = a[i - 1] + i; a.push(b); seen[b] = 1; } return a; } }
  };

  function parse(text, digitsOnly) {
    if (digitsOnly) return (text.match(/\d/g) || []).map(Number);
    return (text.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  }

  var MATH_NAMES = Object.getOwnPropertyNames(Math);
  /* Compile a formula in one variable (n or x). Only that variable, pi, e and Math functions are allowed. */
  function compile(expr, v) {
    expr = String(expr || '').trim();
    if (!expr) throw new Error('Please type a formula.');
    if (!/^[\w\s+\-*/%().,^<>=?:!&|]*$/.test(expr)) throw new Error('The formula can use ' + v + ', numbers, + − × ÷ % ^, pi, e and functions such as sin, cos, sqrt, abs, exp, log.');
    (expr.match(/[A-Za-z_]\w*/g) || []).forEach(function (id) {
      if (id !== v && id !== 'pi' && id !== 'e' && MATH_NAMES.indexOf(id) < 0) throw new Error('Unknown name in the formula: ' + id + '. Use ' + v + ', pi, e and functions such as sin, cos, sqrt, abs, exp, log.');
    });
    return new Function(v, 'var ' + MATH_NAMES.map(function (k) { return k + '=Math.' + k; }).join(',') + ',pi=Math.PI,e=Math.E;return (' + expr.replace(/\^/g, '**') + ');');
  }
  function fromFunction(expr, count) {
    var f = compile(expr, 'n');
    var out = [];
    for (var n = 1; n <= count; n++) {
      var v = Number(f(n));
      if (!isFinite(v)) throw new Error('The formula gave a value that is not a number at n = ' + n + '.');
      out.push(Math.round(v * 1000) / 1000);
    }
    return out;
  }

  /* Map a sequence to scale degrees. Returns array of degree numbers (can be null for rests). */
  function toDegrees(seq, o) {
    var len = SCALES[o.scale].steps.length;
    var span = len * o.octaves;
    var ints = seq.map(function (v) { return Math.floor(v); });
    var min = Math.min.apply(null, ints), max = Math.max.apply(null, ints);
    var deg = 0;
    return seq.map(function (v, i) {
      var x = ints[i];
      if (o.zeroRest && v === 0) return null;
      if (o.mapping === 'mod') return ((x % span) + span) % span;
      if (o.mapping === 'range') return max === min ? 0 : Math.round((x - min) / (max - min) * (span - 1));
      if (o.mapping === 'steps') {
        var step = (((x % 7) + 7) % 7) - 3;
        deg += step;
        if (deg < 0) deg = -deg;
        if (deg > span - 1) deg = 2 * (span - 1) - deg;
        deg = Math.max(0, Math.min(span - 1, deg));
        return deg;
      }
      // direct: the number is the scale degree (shifted up if the sequence has negatives), folded into the range
      var y = x - Math.min(0, min);
      return y >= span ? y % span : y;
    });
  }

  function degreeToMidi(d, o) {
    var st = SCALES[o.scale].steps, len = st.length;
    var oct = Math.floor(d / len), idx = ((d % len) + len) % len;
    return 12 * (o.octave + 1) + o.key + 12 * oct + st[idx];
  }

  /* Build a song from a sequence using options o. */
  function makeSong(seq, o) {
    seq = seq.slice(0, o.maxNotes);
    if (!seq.length) throw new Error('Please enter some numbers first.');
    var beat = 60 / o.bpm;
    var unit = beat * 4 * o.noteValue; // seconds per note value (noteValue: 1/8 -> 0.125)
    var degrees = toDegrees(seq, o);
    var pattern = (o.pattern || '1').split(/[\s,]+/).map(Number).filter(function (x) { return x > 0; });
    if (!pattern.length) pattern = [1];
    var notes = [], t = 0;
    var barLen = beat * o.beatsPerBar;
    var bars = {};
    degrees.forEach(function (d, i) {
      var mult = 1;
      if (o.rhythm === 'parity') mult = Math.floor(seq[i]) % 2 ? 2 : 1;
      else if (o.rhythm === 'pattern') mult = pattern[i % pattern.length];
      var len = unit * mult;
      if (d != null) {
        var m = degreeToMidi(d, o);
        var accent = (Math.abs(t / barLen - Math.round(t / barLen)) < 1e-6) ? 0.95 : 0.72;
        notes.push({ t: t, d: len * 0.92, midi: m, vel: accent, track: 0, ch: 0 });
        var b = Math.floor(t / barLen + 1e-9);
        if (!(b in bars)) bars[b] = d;
      }
      t += len;
    });
    var total = Math.ceil(t / barLen - 1e-9) * barLen;
    var tracks = [{ name: 'Melody', channel: 0, program: o.program || 0, isDrum: false }];
    if (o.harmony !== 'none') {
      tracks.push({ name: o.harmony === 'chords' ? 'Chords' : (o.harmony === 'bass' ? 'Bass' : 'Drone'), channel: 1, program: o.harmony === 'bass' ? 32 : 48, isDrum: false });
      var nb = Math.round(total / barLen);
      var len = SCALES[o.scale].steps.length;
      for (var b = 0; b < nb; b++) {
        var bt = b * barLen;
        if (o.harmony === 'drone') {
          notes.push({ t: bt, d: barLen * 0.98, midi: 12 * o.octave + o.key, vel: 0.5, track: 1, ch: 1 });
          notes.push({ t: bt, d: barLen * 0.98, midi: 12 * o.octave + o.key + 7, vel: 0.45, track: 1, ch: 1 });
        } else {
          var root = b in bars ? ((bars[b] % len) + len) % len : 0;
          var lowO = Object.assign({}, o, { octave: o.octave - 1 });
          if (o.harmony === 'bass') {
            notes.push({ t: bt, d: barLen * 0.5, midi: degreeToMidi(root, lowO) - 12, vel: 0.75, track: 1, ch: 1 });
            notes.push({ t: bt + barLen * 0.5, d: barLen * 0.45, midi: degreeToMidi(root + 4, lowO) - 12, vel: 0.6, track: 1, ch: 1 });
          } else {
            [0, 2, 4].forEach(function (s) { notes.push({ t: bt, d: barLen * 0.96, midi: degreeToMidi(root + s, lowO), vel: 0.45, track: 1, ch: 1 }); });
          }
        }
      }
    }
    var song = { name: o.name || 'Number melody', bpm: o.bpm, timeSig: [o.beatsPerBar, 4], tracks: tracks, notes: notes, source: 'numbers', sequence: seq };
    MMV.midi.finish(song);
    song.duration = Math.max(song.duration, total);
    return song;
  }

  /* Sample y = f(x) over [from, to] and play it: low y = low note, high y = high note. */
  function makeFunctionSong(expr, from, to, count, pitchMode, o) {
    var f = compile(expr, 'x');
    var a = Number(compile(String(from), 'x')(0)), b = Number(compile(String(to), 'x')(0));
    if (!isFinite(a) || !isFinite(b) || a === b) throw new Error('Please give two different numbers for the x range, for example 0 and 4*pi.');
    count = Math.max(4, Math.min(1000, Math.round(count) || 48));
    var xs = [], ys = [];
    for (var i = 0; i < count; i++) {
      var x = a + (b - a) * i / (count - 1);
      var y = Number(f(x));
      xs.push(x); ys.push(isFinite(y) && Math.abs(y) < 1e9 ? y : null);
    }
    var good = ys.filter(function (y) { return y != null; });
    if (!good.length) throw new Error('The formula has no real values on this range.');
    var ymin = Math.min.apply(null, good), ymax = Math.max.apply(null, good);
    if (ymax - ymin < 1e-9) { ymin -= 1; ymax += 1; }
    var low = 12 * (o.octave + 1) + o.key, high = low + 12 * o.octaves;
    var steps = SCALES[o.scale].steps;
    var scaleNotes = [];
    for (var m = low; m <= high; m++) if (steps.indexOf(((m - o.key) % 12 + 12) % 12) >= 0) scaleNotes.push(m);
    var beat = 60 / o.bpm, unit = beat * 4 * o.noteValue;
    var notes = [];
    ys.forEach(function (y, i) {
      if (y == null) return;
      var p = low + (y - ymin) / (ymax - ymin) * (high - low);
      if (pitchMode !== 'exact') p = scaleNotes.reduce(function (best, mm) { return Math.abs(mm - p) < Math.abs(best - p) ? mm : best; }, scaleNotes[0]);
      else p = Math.round(p * 100) / 100;
      notes.push({ t: i * unit, d: unit * (pitchMode === 'exact' ? 1.0 : 0.9), midi: p, vel: 0.8, track: 0, ch: 0 });
    });
    if (pitchMode === 'exact') notes.forEach(function (n, i) { var nx = notes[i + 1]; if (nx && Math.abs(nx.t - n.t - unit) < 1e-6) n.glide = nx.midi; });
    var total = count * unit;
    var tracks = [{ name: 'y = ' + expr, channel: 0, program: 0, isDrum: false }];
    if (o.harmony && o.harmony !== 'none') {
      tracks.push({ name: 'Drone', channel: 1, program: 48, isDrum: false });
      var bar = beat * 4;
      for (var t = 0; t < total - 1e-6; t += bar) {
        notes.push({ t: t, d: Math.min(bar, total - t) * 0.98, midi: low - 12, vel: 0.45, track: 1, ch: 1 });
        notes.push({ t: t, d: Math.min(bar, total - t) * 0.98, midi: low - 5, vel: 0.4, track: 1, ch: 1 });
      }
    }
    var song = { name: 'y = ' + expr, bpm: o.bpm, timeSig: [4, 4], tracks: tracks, notes: notes, source: 'function',
      func: { expr: expr, f: f, a: a, b: b, xs: xs, ys: ys, ymin: ymin, ymax: ymax, unit: unit, count: count, low: low, high: high } };
    MMV.midi.finish(song);
    song.duration = Math.max(song.duration, total);
    return song;
  }

  /* Look at a sequence and propose three settings with a reason for each. */
  function suggest(seq) {
    var n = seq.length;
    var ints = seq.every(function (v) { return Math.floor(v) === v; });
    var digits = ints && seq.every(function (v) { return v >= 0 && v <= 9; });
    var min = Math.min.apply(null, seq), max = Math.max.apply(null, seq);
    var increasing = seq.every(function (v, i) { return i === 0 || v >= seq[i - 1]; });
    var fast = increasing && max > 50 * Math.max(1, Math.abs(min));
    var distinct = new Set(seq).size;
    var map, why;
    if (digits) { map = 'direct'; why = 'Each digit 0–9 becomes a step of the scale, so repeated digits become repeated notes.'; }
    else if (fast) { map = 'mod'; why = 'The numbers grow fast, so each one is taken mod the scale size. Patterns in the remainders (like the Pisano period of Fibonacci numbers) become repeating motifs.'; }
    else if (max - min > 30) { map = 'range'; why = 'The values spread widely, so the smallest becomes the lowest note and the largest the highest, keeping the shape of the sequence.'; }
    else { map = 'direct'; why = 'The values are small, so each number is used as a scale step directly.'; }
    var tempo = n > 120 ? 140 : (n > 40 ? 112 : 92);
    var base = { mapping: map, key: 0, octave: 4, octaves: 2, maxNotes: 400, beatsPerBar: 4, zeroRest: false, pattern: '1' };
    return [
      Object.assign({}, base, { title: 'Calm', scale: 'pentaMajor', bpm: Math.round(tempo * 0.8), noteValue: 0.25, rhythm: 'even', harmony: 'drone', instrument: 'bell',
        why: why + ' The major pentatonic scale has no clashing half steps, so any order of numbers sounds gentle.' }),
      Object.assign({}, base, { title: 'Bright', scale: 'major', bpm: tempo, noteValue: 0.125, rhythm: ints ? 'parity' : 'even', harmony: 'chords', instrument: 'piano',
        why: why + (ints ? ' Odd numbers last twice as long as even ones, which gives the melody a rhythm of its own.' : '') + ' Each bar gets a chord built on its first note.' }),
      Object.assign({}, base, { title: 'Mysterious', scale: distinct > 6 ? 'harmonic' : 'dorian', bpm: Math.round(tempo * 0.75), noteValue: 0.125, rhythm: 'pattern', pattern: '2 1 1', harmony: 'bass', instrument: 'pluck', mapping: map === 'direct' && !digits ? 'steps' : map,
        why: (map === 'direct' && !digits ? 'Each number sets the step up or down from the previous note (n mod 7 − 3), so the tune moves smoothly. ' : why + ' ') + 'A long–short–short rhythm and a walking bass give it a darker colour.' })
    ];
  }

  return { SCALES: SCALES, PRESETS: PRESETS, parse: parse, fromFunction: fromFunction, compile: compile, makeFunctionSong: makeFunctionSong, makeSong: makeSong, suggest: suggest, toDegrees: toDegrees };
})();

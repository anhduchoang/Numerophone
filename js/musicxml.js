/* MusicXML reader (score-partwise, .musicxml / .xml / compressed .mxl).
   Part of the Numerophone © Albus D Hoang.
   Handles pitches, rests, chords, ties, voices (backup/forward), transposing
   instruments and tempo marks. Repeats and grace notes are not expanded. */
var MMV = window.MMV || (window.MMV = {});

MMV.musicxml = (function () {
  'use strict';
  var STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function kid(el, name) {
    if (!el) return null;
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (c.localName === name) return c;
    return null;
  }
  function kids(el, name) {
    var out = [];
    if (!el) return out;
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (!name || c.localName === name) out.push(c);
    return out;
  }
  function num(el, name, def) {
    var k = name ? kid(el, name) : el;
    if (!k) return def;
    var v = parseFloat(k.textContent);
    return isNaN(v) ? def : v;
  }
  function txt(el, name) { var k = kid(el, name); return k ? k.textContent.trim() : ''; }

  function parseText(text, fileName) {
    var doc = new DOMParser().parseFromString(text, 'application/xml');
    var err = doc.getElementsByTagName('parsererror')[0];
    if (err) throw new Error('This MusicXML file could not be read (XML error).');
    var root = doc.documentElement;
    if (root.localName === 'score-timewise') throw new Error('Timewise MusicXML is not supported yet. Please export as partwise MusicXML (the usual default).');
    if (root.localName !== 'score-partwise') throw new Error('This file is not MusicXML (expected <score-partwise>).');

    var title = '';
    var work = kid(root, 'work');
    if (work) title = txt(work, 'work-title');
    if (!title) title = txt(root, 'movement-title');
    if (!title) title = (fileName || 'Score').replace(/\.(musicxml|xml|mxl)$/i, '');

    // Part list
    var partInfo = {};
    var plist = kid(root, 'part-list');
    kids(plist, 'score-part').forEach(function (sp) {
      var id = sp.getAttribute('id');
      var info = { name: txt(sp, 'part-name') || id, program: 0, channel: null, unpitched: {} };
      kids(sp, 'midi-instrument').forEach(function (mi) {
        var prog = num(mi, 'midi-program', 0);
        if (prog) info.program = prog - 1;
        var ch = num(mi, 'midi-channel', 0);
        if (ch) info.channel = ch - 1;
        var up = num(mi, 'midi-unpitched', 0);
        if (up) info.unpitched[mi.getAttribute('id')] = up - 1;
      });
      partInfo[id] = info;
    });

    var song = { name: title, bpm: 120, timeSig: null, tracks: [], notes: [], source: 'musicxml', skipped: { grace: 0, repeats: 0 } };
    var tempoMarks = []; // {q, bpm}
    var raw = []; // {q, dq, midi, vel, track, drum}

    kids(root, 'part').forEach(function (part) {
      var pid = part.getAttribute('id');
      var info = partInfo[pid] || { name: pid || ('Part ' + (song.tracks.length + 1)), program: 0, channel: null, unpitched: {} };
      var trackIndex = song.tracks.length;
      var isDrum = info.channel === 9;
      song.tracks.push({ name: info.name, channel: info.channel, program: info.program, isDrum: isDrum });
      var divisions = 1, transpose = 0;
      var measureStart = 0; // in quarter notes
      var vel = 0.75;
      var openTies = {}; // midi+voice -> raw note

      kids(part, 'measure').forEach(function (measure) {
        var cursor = 0, maxCursor = 0, lastStart = 0;
        kids(measure).forEach(function (el) {
          var name = el.localName;
          if (name === 'attributes') {
            divisions = num(el, 'divisions', divisions) || divisions;
            var tr = kid(el, 'transpose');
            if (tr) transpose = num(tr, 'chromatic', 0) + 12 * num(tr, 'octave-change', 0);
            var time = kid(el, 'time');
            if (time && !song.timeSig) {
              var beats = parseInt(txt(time, 'beats'), 10), bt = parseInt(txt(time, 'beat-type'), 10);
              if (beats && bt) song.timeSig = [beats, bt];
            }
          } else if (name === 'barline') {
            if (kid(el, 'repeat')) song.skipped.repeats++;
          } else if (name === 'backup') {
            cursor -= num(el, 'duration', 0) / divisions;
            if (cursor < 0) cursor = 0;
          } else if (name === 'forward') {
            cursor += num(el, 'duration', 0) / divisions;
            maxCursor = Math.max(maxCursor, cursor);
          } else if (name === 'direction' || name === 'sound') {
            var snd = name === 'sound' ? el : kid(el, 'sound');
            var bpm = snd ? parseFloat(snd.getAttribute('tempo')) : NaN;
            if (snd && snd.getAttribute('dynamics')) vel = Math.max(0.15, Math.min(1, parseFloat(snd.getAttribute('dynamics')) / 100 * 0.85));
            if (isNaN(bpm) && name === 'direction') {
              var met = el.getElementsByTagName('metronome')[0];
              if (met) {
                var unit = txt(met, 'beat-unit'), pm = num(met, 'per-minute', NaN);
                var mult = { whole: 4, half: 2, quarter: 1, eighth: 0.5, '16th': 0.25 }[unit] || 1;
                if (kid(met, 'beat-unit-dot')) mult *= 1.5;
                if (!isNaN(pm)) bpm = pm * mult;
              }
            }
            if (!isNaN(bpm) && bpm > 0) {
              var off = kid(el, 'offset');
              tempoMarks.push({ q: measureStart + cursor + (off ? num(off, null, 0) / divisions : 0), bpm: bpm });
            }
          } else if (name === 'note') {
            if (kid(el, 'grace')) { song.skipped.grace++; return; }
            var dur = num(el, 'duration', 0) / divisions;
            var isChord = !!kid(el, 'chord');
            var start = isChord ? lastStart : cursor;
            if (!isChord) lastStart = cursor;
            var voice = txt(el, 'voice') || '1';
            var midi = null, drum = false;
            var pitch = kid(el, 'pitch');
            if (pitch) {
              midi = (num(pitch, 'octave', 4) + 1) * 12 + STEP[txt(pitch, 'step').toUpperCase()] + Math.round(num(pitch, 'alter', 0)) + transpose;
            } else if (kid(el, 'unpitched')) {
              var inst = kid(el, 'instrument');
              var id = inst ? inst.getAttribute('id') : null;
              midi = id && info.unpitched[id] != null ? info.unpitched[id] : 38;
              drum = true;
            }
            var nv = el.getAttribute('dynamics') ? Math.max(0.15, Math.min(1, parseFloat(el.getAttribute('dynamics')) / 100 * 0.85)) : vel;
            if (midi != null && !kid(el, 'rest') && dur > 0) {
              var ties = kids(el, 'tie').map(function (t) { return t.getAttribute('type'); });
              var key = midi + '|' + voice;
              var q = measureStart + start;
              var prev = openTies[key];
              if (ties.indexOf('stop') >= 0 && prev && Math.abs(prev.q + prev.dq - q) < 1e-6) {
                prev.dq += dur;
                if (ties.indexOf('start') < 0) delete openTies[key];
              } else {
                var rn = { q: q, dq: dur, midi: midi, vel: nv, track: trackIndex, drum: drum };
                raw.push(rn);
                if (ties.indexOf('start') >= 0) openTies[key] = rn;
              }
            }
            if (!isChord) cursor += dur;
            maxCursor = Math.max(maxCursor, cursor);
          }
        });
        measureStart += maxCursor;
      });
      if (raw.some(function (n) { return n.track === trackIndex && n.drum; })) song.tracks[trackIndex].isDrum = true;
    });

    // Tempo map in quarter notes -> seconds
    tempoMarks.sort(function (a, b) { return a.q - b.q; });
    var marks = [];
    tempoMarks.forEach(function (m) { if (!marks.length || Math.abs(marks[marks.length - 1].q - m.q) > 1e-6) marks.push(m); else marks[marks.length - 1] = m; });
    if (!marks.length || marks[0].q > 0) marks.unshift({ q: 0, bpm: marks.length ? marks[0].bpm : 120 });
    var acc = 0;
    marks.forEach(function (m, i) { if (i) acc += (m.q - marks[i - 1].q) * 60 / marks[i - 1].bpm; m.sec = acc; });
    function toSec(q) {
      var m = marks[0];
      for (var i = 1; i < marks.length && marks[i].q <= q + 1e-9; i++) m = marks[i];
      return m.sec + (q - m.q) * 60 / m.bpm;
    }
    song.bpm = Math.round(marks[0].bpm);
    if (!song.timeSig) song.timeSig = [4, 4];
    raw.forEach(function (n) {
      var t0 = toSec(n.q), t1 = toSec(n.q + n.dq);
      var tr = song.tracks[n.track];
      song.notes.push({ t: t0, d: Math.max(0.03, (t1 - t0) * 0.97), midi: n.midi, vel: n.vel, track: n.track, ch: n.drum || tr.isDrum ? 9 : (tr.channel != null ? tr.channel : n.track % 16) });
    });
    song.tracks.forEach(function (t, i) { if (t.channel == null) t.channel = t.isDrum ? 9 : (i >= 9 ? i + 1 : i) % 16; });
    MMV.midi.finish(song);
    if (!song.notes.length) throw new Error('No notes were found in this score.');
    return song;
  }

  function parseMxl(buf, fileName) {
    var list = MMV.zip.entries(buf);
    var byName = {};
    list.forEach(function (e) { byName[e.name] = e; });
    var dec = new TextDecoder();
    var pick = Promise.resolve(null);
    if (byName['META-INF/container.xml']) {
      pick = byName['META-INF/container.xml'].read().then(function (b) {
        var d = new DOMParser().parseFromString(dec.decode(b), 'application/xml');
        var rf = d.getElementsByTagName('rootfile')[0];
        return rf ? rf.getAttribute('full-path') : null;
      });
    }
    return pick.then(function (path) {
      var entry = path && byName[path];
      if (!entry) entry = list.filter(function (e) { return /\.(xml|musicxml)$/i.test(e.name) && e.name.indexOf('META-INF') !== 0; })[0];
      if (!entry) throw new Error('No score was found inside this .mxl file.');
      return entry.read();
    }).then(function (b) { return parseText(dec.decode(b), fileName); });
  }

  return { parseText: parseText, parseMxl: parseMxl };
})();

/* Page wiring for the Numerophone · © Albus D Hoang. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var player = new MMV.Player();
  var vis = new MMV.Visuals();
  var live = new MMV.Live(player);
  var canvas = $('canvas'), ctx = canvas.getContext('2d');
  var song = null;
  var STORE = 'mmv-style-v2';
  var inClaude = typeof window.claude !== 'undefined' && typeof window.claude.use === 'function';

  /* ---------- messages ---------- */
  var msgTimer = null;
  function say(text, isErr) {
    var m = $('msg');
    m.textContent = text || '';
    m.className = 'msg' + (isErr ? ' err' : '');
    clearTimeout(msgTimer);
    if (text && !isErr) msgTimer = setTimeout(function () { m.textContent = ''; }, 7000);
  }

  /* ---------- style options ---------- */
  var DEFAULTS = {
    mode: 'graph', colorMode: 'classic', hue: 0, color1: '#ff4a1c', color2: '#2ec5ff', bg: '#ebebea', labelColor: '#111111',
    width: 2.5, glow: 0, trail: 0, length: 4, scale: 1, spin: 1, detail: 600,
    labels: true, components: true, fifths: false, showTitle: true
  };
  var MODE_LEN = { graph: 4, fplot: 4, wave: 3, lissajous: 6, rose: 8, epicycles: 6, roll: 8, spiral: 4 };
  var GRAPH_LOOK = { bg: '#ebebea', labelColor: '#111111', colorMode: 'classic', glow: 0, trail: 0, width: 2.5 };
  var STYLE_PRESETS = [
    { name: 'Graph paper', set: GRAPH_LOOK },
    { name: 'Night', set: { bg: '#0b0b0f', labelColor: '#f2f2f2', colorMode: 'pitch', glow: 8, trail: 0.6 } },
    { name: 'Ink on paper', set: { bg: '#ffffff', labelColor: '#111111', colorMode: 'single', color1: '#111111', glow: 0, trail: 0 } },
    { name: 'Chalkboard', set: { bg: '#1f3b2e', labelColor: '#f4f1e6', colorMode: 'single', color1: '#f4f1e6', glow: 4, trail: 0.4 } },
    { name: 'Sunset', set: { bg: '#170a14', labelColor: '#ffe8d6', colorMode: 'gradient', color1: '#ff4a1c', color2: '#ffd23f', glow: 14, trail: 0.75 } },
    { name: 'Ocean', set: { bg: '#03131f', labelColor: '#d8f3ff', colorMode: 'gradient', color1: '#2ec5ff', color2: '#a0ffe6', glow: 12, trail: 0.7 } }
  ];
  var opts = Object.assign({}, DEFAULTS, { hidden: {} });
  try { var saved = JSON.parse(localStorage.getItem(STORE) || 'null'); if (saved) Object.keys(DEFAULTS).forEach(function (k) { if (k in saved) opts[k] = saved[k]; }); } catch (e) { /* storage unavailable */ }
  function persist() { try { var o = {}; Object.keys(DEFAULTS).forEach(function (k) { o[k] = opts[k]; }); localStorage.setItem(STORE, JSON.stringify(o)); } catch (e) { /* ignore */ } }

  var NUM_KEYS = ['hue', 'width', 'glow', 'trail', 'length', 'scale', 'spin', 'detail'];
  var BOOL_KEYS = ['labels', 'components', 'fifths', 'showTitle'];
  var TEXT_KEYS = ['mode', 'colorMode', 'color1', 'color2', 'bg', 'labelColor'];

  $('mode').innerHTML = Object.keys(MMV.Visuals.MODES).map(function (k) { return '<option value="' + k + '">' + MMV.Visuals.MODES[k] + '</option>'; }).join('');
  $('stylePresets').innerHTML = STYLE_PRESETS.map(function (p, i) { return '<button type="button" data-i="' + i + '">' + p.name + '</button>'; }).join('');
  var MODE_HINT = {
    fplot: 'Shows the function you typed under “Math → music”. The dot moves along the curve as each note plays; higher y is a higher note.',
    graph: 'Each instrument is a piecewise function on the graph: height is the note (semitones), and the shape shows how it sounds: a sharp decay for plucked notes and drums, a fast wobble for held notes. The formulas below show the values for this page.',
    wave: 'Each note is a sine wave; the bold line is their sum, the function you actually hear. Higher notes have more waves.',
    lissajous: 'Notes take turns driving x and y. Simple ratios like 3:2 (a fifth) give closed, calm figures.',
    rose: 'Each note draws r = cos(kθ), where k is its interval to the lowest note as a fraction p/q.',
    epicycles: 'Every note is a turning circle stacked on the one before, like a Fourier series. The last point draws the path.',
    roll: 'Time runs left to right and height is pitch, so each melody is the graph of a function p(t).',
    spiral: 'Angle shows the note name, distance shows the octave. Notes that sound together are joined into a polygon.'
  };

  function syncControls() {
    NUM_KEYS.concat(TEXT_KEYS).forEach(function (k) { $(k).value = opts[k]; });
    BOOL_KEYS.forEach(function (k) { $(k).checked = !!opts[k]; });
    NUM_KEYS.forEach(function (k) { var out = $(k + 'Out'); if (out) out.textContent = opts[k]; });
    $('modeHint').textContent = MODE_HINT[opts.mode];
    $('lengthHint').textContent = 'Length: ' + MMV.Visuals.LENGTH_HINT[opts.mode] + '.';
  }
  NUM_KEYS.forEach(function (k) {
    $(k).addEventListener('input', function () { opts[k] = parseFloat(this.value); var out = $(k + 'Out'); if (out) out.textContent = this.value; persist(); });
  });
  TEXT_KEYS.forEach(function (k) {
    $(k).addEventListener('input', function () {
      opts[k] = this.value;
      if (k === 'mode') {
        vis.reset(); opts.length = MODE_LEN[opts.mode];
        if (opts.mode === 'graph' || opts.mode === 'fplot') Object.assign(opts, GRAPH_LOOK);
        else if (opts.bg === GRAPH_LOOK.bg && opts.colorMode === 'classic') Object.assign(opts, STYLE_PRESETS[1].set, { width: 4 });
        syncControls();
      }
      persist();
    });
  });
  BOOL_KEYS.forEach(function (k) { $(k).addEventListener('change', function () { opts[k] = this.checked; persist(); }); });
  $('stylePresets').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    Object.assign(opts, STYLE_PRESETS[+b.dataset.i].set); syncControls(); persist();
  });
  $('resetStyle').addEventListener('click', function () { Object.assign(opts, DEFAULTS); vis.reset(); syncControls(); persist(); });
  syncControls();

  /* ---------- title on screen ---------- */
  var customTitle = '';
  function setTitleInputs(v) { $('titleText').value = v; $('titleQuick').value = v; }
  ['titleText', 'titleQuick'].forEach(function (id) {
    $(id).addEventListener('input', function () { customTitle = this.value; setTitleInputs(this.value); });
  });
  function screenTitle(s) { return customTitle.trim() ? customTitle.trim() : (s ? s.name : ''); }

  /* ---------- tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role=tab]'));
  function showTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showTab(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); showTab(n);
      }
    });
  });

  /* ---------- canvas size ---------- */
  function sizeCanvas() {
    var res = +$('res').value, asp = $('aspect').value.split(':').map(Number);
    var w, h;
    if (asp[0] >= asp[1]) { h = res; w = Math.round(res * asp[0] / asp[1]); } else { w = res; h = Math.round(res * asp[1] / asp[0]); }
    w -= w % 2; h -= h % 2;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; vis.reset(); }
    canvas.style.aspectRatio = w + ' / ' + h;
  }
  $('res').addEventListener('change', sizeCanvas);
  $('aspect').addEventListener('change', sizeCanvas);
  sizeCanvas();

  /* ---------- loading music ---------- */
  function fmt(s) { if (!isFinite(s)) return '∞'; s = Math.max(0, s); var m = Math.floor(s / 60), x = Math.floor(s % 60); return m + ':' + (x < 10 ? '0' : '') + x; }

  function setSong(s, info) {
    song = s;
    customTitle = ''; setTitleInputs('');
    $('titleText').placeholder = $('titleQuick').placeholder = s.name;
    player.setSong(s);
    opts.hidden = {};
    vis.reset();
    renderTracks();
    var parts = [s.notes.length + ' notes', s.tracks.length + (s.tracks.length === 1 ? ' track' : ' tracks'), fmt(s.duration), 'about ' + s.bpm + ' BPM'];
    $('songInfo').textContent = '“' + s.name + '”: ' + parts.join(' · ') + (info ? '. ' + info : '.');
    $('playBtn').disabled = false;
  }

  function renderTracks() {
    var box = $('tracks');
    if (!song) { box.innerHTML = '<p class="hint">No tracks yet.</p>'; return; }
    box.innerHTML = '';
    song.tracks.forEach(function (tr, i) {
      var count = song.notes.filter(function (n) { return n.track === i; }).length;
      var row = document.createElement('div');
      row.className = 'track';
      var dot = document.createElement('span'); dot.className = 'dot';
      dot.style.background = 'hsl(' + ([8, 200, 48, 280, 150, 330, 100, 230, 20, 180, 260, 60][i % 12] + opts.hue) + ',80%,60%)';
      var nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = tr.name + ' (' + count + ')'; nm.title = tr.name;
      var l1 = document.createElement('label'), c1 = document.createElement('input'); c1.type = 'checkbox'; c1.checked = true; c1.id = 'show-' + i;
      l1.append(c1, 'show');
      var l2 = document.createElement('label'), c2 = document.createElement('input'); c2.type = 'checkbox'; c2.checked = true; c2.id = 'hear-' + i;
      l2.append(c2, 'hear');
      c1.addEventListener('change', function () { opts.hidden[i] = !c1.checked; });
      c2.addEventListener('change', function () { player.muted[i] = !c2.checked; });
      row.append(dot, nm, l1, l2);
      box.appendChild(row);
    });
  }

  var AUDIO_EXT = /\.(mp3|wav|m4a|aac|ogg|oga|flac|opus|weba|caf|aif|aiff)$/i;
  function loadFile(file) {
    if (!file) return;
    var name = file.name || 'file';
    var lower = name.toLowerCase();
    if (AUDIO_EXT.test(lower) || (/^audio\//.test(file.type || '') && !/midi/.test(file.type))) { startLive('file', file); return; }
    say('Reading ' + name + '…');
    file.arrayBuffer().then(function (buf) {
      var head = new Uint8Array(buf.slice(0, 4));
      var isZip = head[0] === 0x50 && head[1] === 0x4b;
      var isMidi = (head[0] === 0x4d && head[1] === 0x54) || (head[0] === 0x52 && head[1] === 0x49); // MThd / RIFF
      if (isMidi || /\.(mid|midi|kar|rmi)$/.test(lower)) return { song: MMV.midi.parse(buf, name) };
      if (isZip || /\.mxl$/.test(lower)) return MMV.musicxml.parseMxl(buf, name).then(function (s) { return { song: s }; });
      return { song: MMV.musicxml.parseText(new TextDecoder().decode(buf), name) };
    }).then(function (r) {
      var s = r.song, notes = [];
      if (s.skipped && (s.skipped.repeats || s.skipped.grace)) {
        if (s.skipped.repeats) notes.push('repeat signs are played once');
        if (s.skipped.grace) notes.push(s.skipped.grace + ' grace notes skipped');
      }
      setSong(s, notes.length ? notes.join(', ').replace(/^./, function (c) { return c.toUpperCase(); }) : '');
      say('Loaded ' + name + '. Press Play.');
    }).catch(function (err) {
      say((err && err.message) || 'This file could not be read.', true);
    });
  }
  $('file').addEventListener('change', function () { loadFile(this.files[0]); this.value = ''; });

  var stage = $('stage'), drop = $('drop');
  ['dragenter', 'dragover'].forEach(function (ev) { stage.addEventListener(ev, function (e) { e.preventDefault(); drop.hidden = false; }); });
  ['dragleave', 'drop'].forEach(function (ev) { stage.addEventListener(ev, function (e) { e.preventDefault(); if (ev === 'drop' || e.target === drop) drop.hidden = true; }); });
  stage.addEventListener('drop', function (e) { var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) loadFile(f); });


  /* ---------- listening to audio ---------- */
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var isMobile = isIOS || /Android/i.test(ua);
  function liveUI(on) {
    $('liveBadge').hidden = !on;
    $('stopLive').hidden = !on;
    $('liveBadge').textContent = live.kind === 'file' ? 'Listening to the file' : (live.kind === 'tab' ? 'Listening to the tab' : 'Listening');
  }
  function startLive(kind, file) {
    if (recorder) { say('Finish the recording first.', true); return; }
    player.stop();
    var p = kind === 'file' ? live.fromFile(file) : (kind === 'mic' ? live.fromMic() : live.fromTab());
    p.then(function (s) {
      song = s; opts.hidden = {}; vis.reset(); renderTracks(); liveUI(true);
      $('songInfo').textContent = '“' + s.name + '”: listening. The notes it finds are drawn as they come, and you can save them as MIDI or record a video.';
      say(kind === 'mic' ? 'Listening with the microphone. Play some music near the phone or computer.' : (kind === 'tab' ? 'Listening to the shared tab. Start the video there.' : 'Playing and listening to ' + s.name + '.'));
    }).catch(function (e) {
      say(e.message + (kind === 'mic' && inClaude ? ' The microphone works when the app runs on its own website, not inside the Claude app.' : ''), true);
    });
  }
  function endLive() {
    if (!live.song) return;
    live.stop(); liveUI(false);
    var s = live.song;
    s.live = false; delete s._roles; delete s._classic;
    if (!s.notes.length) { say('No clear notes were heard.', true); return; }
    MMV.midi.finish(s);
    setSong(s, 'Notes found by listening, a rough guide. Press Play to hear them with the synth, or save them as MIDI');
    live.song = null;
  }
  live.onend = function () { if (recorder) finishRecording(); endLive(); };
  $('audioFile').addEventListener('change', function () { var f = this.files[0]; this.value = ''; if (f) startLive('file', f); });
  $('micBtn').addEventListener('click', function () { startLive('mic'); });
  $('tabBtn').addEventListener('click', function () { startLive('tab'); });
  $('stopLive').addEventListener('click', function () { if (recorder) { finishRecording(); } endLive(); });
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || isMobile || inClaude) $('tabBtn').hidden = true;

  /* ---------- YouTube ---------- */
  function ytId(url) {
    var m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(url || '');
    return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test((url || '').trim()) ? url.trim() : null);
  }
  function ytHelp(embedded) {
    if (isIOS) return 'On iPhone and iPad a web page cannot capture another app’s sound. Play the video on another device or a speaker, then tap “Listen with microphone”' + (inClaude ? ' (open the app’s own website in Safari for the microphone; it is not available inside the Claude app).' : '.');
    if (isMobile) return 'Play the video on another device or a speaker, then tap “Listen with microphone”.';
    if (inClaude) return 'In this preview the video opens on YouTube. Play it there with your speakers on, then press “Listen with microphone”. On the app’s own website you can also share the tab’s sound directly.';
    return (embedded ? 'Press play on the video, then press “Share a tab’s sound”, choose this tab and turn on “Also share tab audio”.' : 'Press “Share a tab’s sound” and pick the YouTube tab, with “Also share tab audio” turned on.') + ' This needs desktop Chrome or Edge. In other browsers, use “Listen with microphone”.';
  }
  $('ytHint').textContent = 'The app does not download music from YouTube (YouTube does not allow it). Instead it listens while the video plays. ' + ytHelp(false);
  $('ytBtn').addEventListener('click', function () {
    var id = ytId($('ytUrl').value);
    var box = $('ytBox');
    if (!id) { say('That does not look like a YouTube link.', true); return; }
    box.innerHTML = '';
    box.hidden = false;
    if (inClaude || location.protocol === 'file:') {
      box.className = 'yt link';
      var a = document.createElement('a');
      a.href = 'https://www.youtube.com/watch?v=' + id; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Open the video on YouTube';
      var p = document.createElement('p'); p.className = 'hint'; p.textContent = ytHelp(false);
      box.append(a, p);
    } else {
      box.className = 'yt';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1&rel=0';
      f.title = 'YouTube video'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      box.appendChild(f);
      $('ytHint').textContent = ytHelp(true);
    }
    if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
  });

  /* ---------- built-in samples ---------- */
  function noteNum(nm) {
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(nm);
    return 12 * (+m[3] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function build(name, bpm, voices) {
    var beat = 60 / bpm, notes = [], tracks = [];
    voices.forEach(function (v, ti) {
      tracks.push({ name: v.name, channel: ti, program: v.program || 0, isDrum: false });
      var t = 0;
      v.seq.trim().split(/\s+/).forEach(function (tok) {
        var p = tok.split(':'), len = parseFloat(p[1] || '1') * beat;
        if (p[0] !== 'r') p[0].split('+').forEach(function (nm) { notes.push({ t: t, d: len * 0.92, midi: noteNum(nm), vel: v.vel || 0.8, track: ti, ch: ti }); });
        t += len;
      });
    });
    var s = { name: name, bpm: bpm, timeSig: [4, 4], tracks: tracks, notes: notes, source: 'sample' };
    return MMV.midi.finish(s);
  }
  var SAMPLES = [
    { name: 'Ode to Joy (Beethoven)', make: function () {
      var a = 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2 ';
      var b = 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2 ';
      var c = 'D4 D4 E4 C4 D4 E4:0.5 F4:0.5 E4 C4 D4 E4:0.5 F4:0.5 E4 D4 C4 D4 G3:2 ';
      var bass = 'C3+G3:2 C3+G3:2 G2+D3:2 G2+D3:2 C3+G3:2 C3+G3:2 G2+D3:2 G2+D3:2 ';
      var bass2 = 'C3+G3:2 C3+G3:2 G2+D3:2 G2+D3:2 C3+G3:2 C3+G3:2 G2+D3:2 C3+G3:2 ';
      var bass3 = 'G2+D3:2 C3+G3:2 G2+D3:2 C3+E3:2 G2+D3:2 C3+E3:2 C3+E3:2 G2+D3:2 ';
      return build('Ode to Joy', 116, [{ name: 'Melody', seq: a + b + c + b, vel: 0.85 }, { name: 'Harmony', seq: bass + bass2 + bass3 + bass2, vel: 0.5 }]);
    } },
    { name: 'Intervals one by one', make: function () {
      var seq = ['C4+C4', 'C4+D4', 'C4+E4', 'C4+F4', 'C4+G4', 'C4+A4', 'C4+C5', 'C4+E4+G4', 'A3+C4+E4', 'F3+A3+C4+E4'];
      return build('Intervals and chords', 40, [{ name: 'Chords', seq: seq.map(function (x) { return x + ':1'; }).join(' '), vel: 0.75 }]);
    } },
    { name: 'Arpeggio in A minor', make: function () {
      var bar = function (a, b, c, d) { return [a, b, c, d, c, b, a, b].map(function (x) { return x + ':0.5'; }).join(' ') + ' '; };
      var mel = bar('A3', 'C4', 'E4', 'A4') + bar('F3', 'A3', 'C4', 'F4') + bar('C3', 'E3', 'G3', 'C4') + bar('G3', 'B3', 'D4', 'G4');
      return build('Arpeggio in A minor', 96, [{ name: 'Arpeggio', seq: mel + mel, vel: 0.75 }, { name: 'Bass', seq: 'A2:4 F2:4 C3:4 G2:4 A2:4 F2:4 C3:4 G2:4', vel: 0.55 }]);
    } }
  ];
  $('samples').innerHTML = SAMPLES.map(function (s, i) { return '<button type="button" data-i="' + i + '">' + s.name + '</button>'; }).join('');
  $('samples').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    setSong(SAMPLES[+b.dataset.i].make()); start();
  });
  $('sampleBtn').addEventListener('click', function () { setSong(SAMPLES[0].make()); start(); });

  /* ---------- song library ---------- */
  var LIB = (MMV.LIBRARY || []).map(function (e) { return { kind: 'b', e: e, title: e.title, by: e.by, group: e.group }; });
  // national anthems from openly licensed score files (js/anthems.js), placed after the written-out anthems
  (function () {
    var ANTHEM_GROUP = 'National anthems', at = 0;
    LIB.forEach(function (x, i) { if (x.group === ANTHEM_GROUP) at = i + 1; });
    var add = (MMV.ANTHEMS || []).map(function (r, i) { return { kind: 'a', i: i, title: r.title, by: r.by, group: ANTHEM_GROUP }; });
    var anth = LIB.filter(function (x) { return x.group === ANTHEM_GROUP; }).concat(add).sort(function (a, b) { return a.title.localeCompare(b.title); });
    var rest = LIB.filter(function (x) { return x.group !== ANTHEM_GROUP; });
    var first = LIB.findIndex(function (x) { return x.group === ANTHEM_GROUP; });
    if (first < 0) first = rest.length;
    LIB = rest.slice(0, first).concat(anth, rest.slice(first));
  })();
  var LIEDER_GROUP = 'Art songs, 19th century (OpenScore Lieder)';
  var lieder = null, liederState = 'idle', packs = {};
  var groups = [];
  LIB.forEach(function (x) { if (groups.indexOf(x.group) < 0) groups.push(x.group); });
  function groupOptions() {
    var sel = $('libGroup'), keep = sel.value;
    sel.innerHTML = '<option value="">All groups (' + allItems().length.toLocaleString('en') + ')</option>';
    groups.concat(lieder ? [LIEDER_GROUP] : []).forEach(function (gname) {
      var op = document.createElement('option'); op.value = gname;
      op.textContent = gname + ' (' + allItems().filter(function (x) { return x.group === gname; }).length.toLocaleString('en') + ')';
      sel.appendChild(op);
    });
    sel.value = keep;
  }
  function allItems() { return lieder ? LIB.concat(lieder) : LIB; }
  function loadLieder() {
    if (liederState !== 'idle') return;
    liederState = 'loading';
    fetch('songs/lieder-index.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      lieder = d.songs.map(function (r, i) {
        return { kind: 'l', i: i, title: r[0], by: r[2] + (r[3] ? ' (' + r[3] + ')' : '') + (r[1] ? ' · ' + r[1] : ''), group: LIEDER_GROUP, pack: r[5], item: r[6], secs: r[4], composer: r[2] };
      });
      liederState = 'ready'; groupOptions(); renderLib();
    }).catch(function () { liederState = 'failed'; renderLib(); });
  }
  function fold(x) { return (x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  var shown = 150;
  function renderLib(more) {
    shown = more ? shown + 150 : 150;
    var q = fold($('libSearch').value.trim()), gsel = $('libGroup').value;
    var words = q.split(/\s+/).filter(Boolean);
    var list = allItems().filter(function (x) {
      if (gsel && x.group !== gsel) return false;
      if (!words.length) return true;
      var hay = fold(x.title + ' ' + x.by);
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
    var box = $('libList');
    box.innerHTML = '';
    var c = document.createElement('div'); c.className = 'count';
    var total = allItems().length;
    c.textContent = (list.length === total ? total.toLocaleString('en') + ' songs' : list.length.toLocaleString('en') + ' of ' + total.toLocaleString('en') + ' songs') +
      (liederState === 'loading' ? ' · loading 1,461 art songs…' : liederState === 'failed' ? ' · the art song collection could not be loaded here' : '');
    box.appendChild(c);
    list.slice(0, shown).forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'listitem');
      b.dataset.k = x.kind; b.dataset.i = x.kind === 'b' ? x.e.id : x.i;
      var t = document.createElement('span'); t.textContent = x.title;
      var sm = document.createElement('small'); sm.textContent = x.by;
      b.append(t, sm);
      box.appendChild(b);
    });
    if (list.length > shown) {
      var m = document.createElement('button'); m.type = 'button'; m.className = 'more'; m.textContent = 'Show more (' + (list.length - shown).toLocaleString('en') + ' left)';
      m.addEventListener('click', function (ev) { ev.stopPropagation(); renderLib(true); });
      box.appendChild(m);
    }
  }
  function decodeLied(rec, x) {
    var notes = [];
    rec.n.forEach(function (e, ti) {
      var t = 0;
      for (var k = 0; k < e.length; k += 3) { t += e[k]; notes.push({ t: t / 100, d: e[k + 1] / 100, midi: e[k + 2], vel: ti === 0 ? 0.82 : 0.55, track: ti, ch: ti % 16 === 9 ? 10 : ti % 16 }); }
    });
    return MMV.midi.finish({ name: x.title, bpm: rec.b, timeSig: rec.ts, source: 'openscore',
      tracks: rec.tr.map(function (n, i) { return { name: n, channel: i % 16 === 9 ? 10 : i % 16, program: 0, isDrum: false }; }), notes: notes });
  }
  function loadPack(n) {
    if (!packs[n]) packs[n] = fetch('songs/lieder-' + (n < 10 ? '0' : '') + n + '.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).catch(function (e) { delete packs[n]; throw e; });
    return packs[n];
  }
  $('libSearch').addEventListener('input', function () { renderLib(); });
  $('libGroup').addEventListener('change', function () { renderLib(); });
  $('libList').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.classList.contains('more')) return;
    if (live.active) endLive();
    if (b.dataset.k === 'b') {
      var e = MMV.LIBRARY[+b.dataset.i];
      try { setSong(MMV.librarySong(e, $('libAcc').checked), e.by); start(); }
      catch (err) { say('This song could not be loaded: ' + err.message, true); }
      return;
    }
    if (b.dataset.k === 'a') {
      var r = MMV.ANTHEMS[+b.dataset.i];
      try { setSong(decodeLied(r, r), r.by + '. ' + r.credit); start(); }
      catch (err) { say('This song could not be loaded: ' + err.message, true); }
      return;
    }
    var x = lieder[+b.dataset.i];
    try { player.unlock(); } catch (e) { /* no audio here */ } // keep sound allowed while the pack downloads (needed on iPhone)
    say('Loading “' + x.title + '”…');
    loadPack(x.pack).then(function (pack) {
      setSong(decodeLied(pack[x.item], x), x.by + '. Score from the OpenScore Lieder Corpus (CC0)');
      return start();
    }).catch(function (err) { say('This song could not be loaded (' + err.message + ').', true); });
  });
  $('libBtn').addEventListener('click', function () {
    showTab($('tab-music'));
    loadLieder();
    var box = $('libSearch');
    if (box.scrollIntoView) box.scrollIntoView({ block: 'center' });
    box.focus();
  });
  $('tab-music').addEventListener('click', loadLieder);
  groupOptions();
  renderLib();
  setTimeout(loadLieder, 1500);

  /* ---------- instruments & transport ---------- */
  $('instrument').innerHTML = Object.keys(MMV.Player.INSTRUMENTS).map(function (k) { return '<option value="' + k + '">' + MMV.Player.INSTRUMENTS[k] + '</option>'; }).join('');
  $('instrument').addEventListener('change', function () { player.instrument = this.value; });
  $('volume').addEventListener('input', function () { player.setVolume(+this.value); });
  $('loops').addEventListener('change', function () {
    player.loops = +this.value;
    $('loopsEcho').textContent = this.options[this.selectedIndex].text;
  });
  $('gap').addEventListener('change', function () { var p = player.position(), was = player.playing; player.pause(); player.gap = +this.value; player.offset = Math.min(p, player.totalLen()); if (was) player.play(); });
  $('speed').addEventListener('change', function () { player.setSpeed(+this.value); });

  function start() {
    if (!song) { say('Open a file or play a sample first.', true); return Promise.resolve(); }
    return player.play().then(function () {
      setTimeout(function () {
        if (player.playing && player.ctx && player.ctx.state !== 'running') say('Sound is still blocked by the browser. Tap Pause, then Play again, and check the volume.', true);
      }, 1200);
    }).catch(function () { say('The browser blocked sound. Tap Play again.', true); });
  }
  $('playBtn').addEventListener('click', function () {
    if (live.active) { endLive(); start(); return; }
    if (player.playing) player.pause(); else start();
  });
  $('stopBtn').addEventListener('click', function () { if (live.active) { if (recorder) finishRecording(); endLive(); } player.stop(); vis.reset(); });
  var seeking = false;
  $('seek').addEventListener('input', function () {
    if (!song) return;
    seeking = true;
    var total = player.loops ? player.totalLen() : player.loopLen();
    var cur = player.songTime();
    var base = player.loops ? 0 : cur.loop * player.loopLen();
    player.seek(base + total * (+this.value / 1000));
    vis.reset();
  });
  $('seek').addEventListener('change', function () { seeking = false; });
  $('fullBtn').addEventListener('click', function () {
    var el = stage;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (req) Promise.resolve(req.call(el)).catch(function () { say('Full screen is not allowed here.', true); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest('input,textarea,select,button')) return;
    if (e.code === 'Space') { e.preventDefault(); $('playBtn').click(); }
  });

  /* ---------- render loop ---------- */
  function frame() {
    sizeCanvas();
    if (live.active) {
      live.update();
      var lt = live.time();
      vis.draw(ctx, canvas.width, canvas.height, { song: live.song, t: lt, opts: opts, title: screenTitle(live.song), custom: !!customTitle.trim() });
      $('time').textContent = 'Listening ' + fmt(lt) + (live.song.fileDuration ? ' / ' + fmt(live.song.fileDuration) : '') + ' · ' + live.song.notes.length + ' notes heard';
      if (recorder) $('recBar').style.width = live.song.fileDuration ? Math.min(100, lt / (live.song.fileDuration * (player.loops || 1)) * 100) + '%' : '100%';
      if ($('playBtn').textContent !== 'Play') $('playBtn').textContent = 'Play';
      requestAnimationFrame(frame);
      return;
    }
    var st = player.songTime();
    var t = song ? Math.min(st.t, song.duration + 5) : 0;
    vis.draw(ctx, canvas.width, canvas.height, { song: song, t: t, opts: opts, title: screenTitle(song), custom: !!customTitle.trim() });
    if (song) {
      var total = player.totalLen();
      var cur = player.loops ? player.position() : st.t;
      var span = player.loops ? total : song.duration;
      if (!seeking) $('seek').value = Math.round(Math.min(1, cur / Math.max(0.001, span)) * 1000);
      var rep = player.loops === 1 ? '' : ' · repeat ' + Math.min(st.loop + 1, player.loops || Infinity) + (player.loops ? ' of ' + player.loops : '');
      $('time').textContent = fmt(Math.min(st.t, song.duration)) + ' / ' + fmt(song.duration) + rep;
      if (recorder) $('recBar').style.width = Math.min(100, player.position() / Math.max(0.01, total) * 100) + '%';
    }
    var label = player.playing ? 'Pause' : 'Play';
    if ($('playBtn').textContent !== label) { $('playBtn').textContent = label; $('playBtn').setAttribute('aria-label', label); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  player.onend = function () { if (recorder) finishRecording(); };

  /* ---------- saving files ---------- */
  var downloadsCap = inClaude ? window.claude.use('downloads').catch(function () { return null; }) : Promise.resolve(null);
  function anchorSave(name, blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  function saveFile(name, blob) {
    if (!inClaude) { anchorSave(name, blob); return Promise.resolve(true); }
    var timeout = new Promise(function (r) { setTimeout(function () { r(null); }, 4000); });
    return Promise.race([downloadsCap, timeout]).then(function (dl) {
      if (!dl) { anchorSave(name, blob); say('If nothing downloaded, this preview may not allow saving files. It works when the app runs on its own site.', true); return false; }
      return dl.save({ filename: name, data: blob }).then(function () { return true; }, function (err) {
        if (err && err.code === 'rejected_extension' && /\.mid$/i.test(name)) {
          return blob.arrayBuffer().then(function (ab) {
            var z = MMV.zip.store([{ name: name, data: new Uint8Array(ab) }]);
            return dl.save({ filename: name.replace(/\.mid$/i, '') + '-midi.zip', data: new Blob([z]) }).then(function () { say('This preview can only save .mid inside a .zip, so the MIDI file is in a zip.'); return true; });
          });
        }
        if (err && err.code === 'declined') { say('Saving was cancelled.'); return false; }
        say('The file could not be saved here (' + ((err && err.code) || 'error') + ').', true);
        return false;
      });
    });
  }
  function safeName(s) { return (s || 'music').replace(/[^\w\-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'music'; }

  $('midBtn').addEventListener('click', function () {
    if (!song) { say('Nothing to save yet.', true); return; }
    saveFile(safeName(song.name) + '.mid', new Blob([MMV.midi.write(song)], { type: 'audio/midi' }));
  });
  $('pngBtn').addEventListener('click', function () {
    canvas.toBlob(function (b) { if (b) saveFile(safeName(song && song.name) + '-frame.png', b); }, 'image/png');
  });

  /* ---------- video recording ---------- */
  var FORMATS = [
    { label: 'MP4 (H.264)', mime: 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', ext: 'mp4' },
    { label: 'MP4', mime: 'video/mp4', ext: 'mp4' },
    { label: 'WebM (VP9)', mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { label: 'WebM (VP8)', mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { label: 'WebM', mime: 'video/webm', ext: 'webm' }
  ];
  var supported = FORMATS.filter(function (f) { return window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(f.mime); });
  var seenExt = {};
  supported = supported.filter(function (f) { if (seenExt[f.label.split(' ')[0]]) return false; seenExt[f.label.split(' ')[0]] = 1; return true; });
  $('vformat').innerHTML = supported.length ? supported.map(function (f, i) { return '<option value="' + i + '">' + f.label + '</option>'; }).join('') : '<option>Not available in this browser</option>';
  if (!supported.length || !canvas.captureStream) { $('recBtn').disabled = true; $('exportNote').textContent = 'This browser cannot record video. Try a recent Chrome, Edge, Firefox or Safari.'; }

  var recorder = null, chunks = [], recFormat = null, prevLoops = null;
  $('recBtn').addEventListener('click', function () {
    if (!song) { say('Load some music first.', true); return; }
    if (recorder) return;
    if (!player.loops && !live.active) { say('Choose a number of repeats (not Forever) before recording.', true); return; }
    recFormat = supported[+$('vformat').value] || supported[0];
    player.unlock();
    var fps = +$('fps').value;
    var stream = canvas.captureStream(fps);
    var restartFile = live.active && live.kind === 'file' && live.buffer;
    if (restartFile) { live.stop(); live.loopsLeft = player.loops || 1; live.startBuffer(live.song ? live.song.name : 'Audio', false); song = live.song; vis.reset(); live.song.notes = []; }
    if ($('withAudio').checked) {
      var tracks = live.active ? live.recordTracks() : (player.recordStream() ? player.recordStream().getAudioTracks() : []);
      tracks.forEach(function (t) { stream.addTrack(t); });
    }
    var bits = canvas.width * canvas.height * fps * 0.12;
    try { recorder = new MediaRecorder(stream, { mimeType: recFormat.mime, videoBitsPerSecond: Math.round(bits), audioBitsPerSecond: 192000 }); }
    catch (e) { say('Recording could not start: ' + e.message, true); recorder = null; return; }
    chunks = [];
    recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = function () {
      var blob = new Blob(chunks, { type: recFormat.mime.split(';')[0] });
      recorder = null; player.recording = false;
      $('recBadge').hidden = true; $('cancelRec').hidden = true; $('recProgress').hidden = true; $('recBtn').disabled = false;
      say('Video ready (' + (blob.size / 1048576).toFixed(1) + ' MB). Saving…');
      saveFile(safeName(song.name) + '.' + recFormat.ext, blob).then(function (ok) { if (ok) say('Video saved.'); });
    };
    if (!live.active) { player.stop(); vis.reset(); }
    player.recording = true;
    $('recBadge').hidden = false; $('cancelRec').hidden = false; $('recProgress').hidden = false; $('recBtn').disabled = true;
    // draw one clean frame before recording starts
    ctx.globalAlpha = 1; ctx.fillStyle = opts.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
    recorder.start(1000);
    if (!live.active) setTimeout(function () { start(); }, 250);
    else if (!live.song.fileDuration) say('Recording what it hears. Press “Stop and save” when you are done.');
  });
  function finishRecording() {
    if (!recorder) return;
    setTimeout(function () { if (recorder && recorder.state !== 'inactive') recorder.stop(); }, 600);
  }
  $('cancelRec').addEventListener('click', function () { player.pause(); finishRecording(); if (live.active) endLive(); });

  /* ---------- reel view and tap to play ---------- */
  function setReel(on) {
    document.body.classList.toggle('reel', on);
    $('reelExit').hidden = !on;
    if (on) say('Tap the picture to play or pause.');
  }
  $('reelBtn').addEventListener('click', function () { setReel(true); });
  $('reelExit').addEventListener('click', function () { setReel(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('reel')) setReel(false); });
  canvas.addEventListener('click', function () { if (!song && !live.active) { setSong(SAMPLES[0].make()); start(); return; } $('playBtn').click(); });

  /* ---------- function → music ---------- */
  var F_PRESETS = [
    ['sin x', 'sin(x)', '0', '4*pi'], ['sin x + sin 3x / 3', 'sin(x) + sin(3*x)/3', '0', '4*pi'], ['x² − 4', 'x^2 - 4', '-3', '3'],
    ['sin(x²)', 'sin(x^2)', '0', '6'], ['e^(−x/4)·sin 4x', 'exp(-x/4)*sin(4*x)', '0', '4*pi'], ['|sin x|·x', 'abs(sin(x))*x', '0', '4*pi'], ['x³ − 3x', 'x^3 - 3*x', '-2.2', '2.2']
  ];
  $('fPresets').innerHTML = F_PRESETS.map(function (p, i) { return '<button type="button" data-i="' + i + '">' + p[0] + '</button>'; }).join('');
  $('fPresets').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var p = F_PRESETS[+b.dataset.i];
    $('fExpr').value = p[1]; $('fFrom').value = p[2]; $('fTo').value = p[3];
  });
  function functionSong() {
    var o = readSettings();
    return MMV.numbers.makeFunctionSong($('fExpr').value, $('fFrom').value, $('fTo').value, +$('fCount').value, $('fPitch').value, o);
  }
  $('fPlay').addEventListener('click', function () {
    try {
      var s = functionSong();
      if (live.active) endLive();
      opts.mode = 'fplot'; Object.assign(opts, GRAPH_LOOK); opts.length = MODE_LEN.fplot; syncControls(); persist();
      setSong(s, 'Made from the function y = ' + s.func.expr);
      start();
    } catch (e) { say(e.message, true); }
  });
  $('fSave').addEventListener('click', function () {
    try { var s = functionSong(); saveFile('function-' + safeName(s.func.expr) + '.mid', new Blob([MMV.midi.write(s)], { type: 'audio/midi' })); } catch (e) { say(e.message, true); }
  });

  /* ---------- numbers → music ---------- */
  var P = MMV.numbers.PRESETS;
  $('numSource').innerHTML += Object.keys(P).map(function (k) { return '<option value="' + k + '">' + P[k].label + '</option>'; }).join('') + '<option value="formula">A formula f(n)</option>';
  $('nScale').innerHTML = Object.keys(MMV.numbers.SCALES).map(function (k) { return '<option value="' + k + '">' + MMV.numbers.SCALES[k].name + '</option>'; }).join('');
  $('nScale').value = 'major';

  function fillSource() {
    var src = $('numSource').value, n = Math.max(4, Math.min(1000, +$('numCount').value || 64));
    $('numFormulaRow').hidden = src !== 'formula';
    $('numCountRow').hidden = src === 'custom';
    try {
      if (src === 'formula') $('numText').value = MMV.numbers.fromFunction($('numFormula').value, n).join(' ');
      else if (src !== 'custom') $('numText').value = P[src].make(n).join(' ');
      $('digitsOnly').checked = /^(pi|e|sqrt2|phi)$/.test(src) ? false : $('digitsOnly').checked;
    } catch (e) { say(e.message, true); }
  }
  $('numSource').addEventListener('change', fillSource);
  $('numCount').addEventListener('change', fillSource);
  $('numFormula').addEventListener('change', fillSource);

  function currentSeq() {
    var seq = MMV.numbers.parse($('numText').value, $('digitsOnly').checked);
    if (!seq.length) throw new Error('Type some numbers, for example 1 1 2 3 5 8, or pick a sequence above.');
    return seq;
  }
  function seqName() {
    var src = $('numSource').value;
    return src === 'custom' ? 'My numbers' : (src === 'formula' ? 'f(n) = ' + $('numFormula').value : P[src].label);
  }
  function readSettings() {
    return {
      scale: $('nScale').value, key: +$('nKey').value, mapping: $('nMapping').value, rhythm: $('nRhythm').value, pattern: $('nPattern').value,
      noteValue: +$('nValue').value, bpm: Math.max(30, Math.min(260, +$('nBpm').value || 110)), octave: Math.max(1, Math.min(6, +$('nOctave').value || 4)),
      octaves: Math.max(1, Math.min(4, +$('nOctaves').value || 2)), harmony: $('nHarmony').value, maxNotes: Math.max(4, Math.min(2000, +$('nMax').value || 400)),
      zeroRest: $('nZeroRest').checked, beatsPerBar: 4
    };
  }
  function writeSettings(o) {
    $('nScale').value = o.scale; $('nKey').value = o.key; $('nMapping').value = o.mapping; $('nRhythm').value = o.rhythm; $('nPattern').value = o.pattern || '1';
    $('nValue').value = o.noteValue; $('nBpm').value = o.bpm; $('nOctave').value = o.octave; $('nOctaves').value = o.octaves; $('nHarmony').value = o.harmony;
    $('nMax').value = o.maxNotes; $('nZeroRest').checked = !!o.zeroRest;
  }
  var lastSuggestions = [];
  function useSong(s, inst) {
    if (inst) { player.instrument = inst; $('instrument').value = inst; }
    setSong(s, 'Made from ' + s.sequence.length + ' numbers');
    start();
  }
  $('makeBtn').addEventListener('click', function () {
    try {
      var o = readSettings(); o.name = seqName();
      useSong(MMV.numbers.makeSong(currentSeq(), o));
    } catch (e) { say(e.message, true); }
  });
  $('suggestBtn').addEventListener('click', function () {
    var box = $('suggestions');
    try {
      var seq = currentSeq();
      lastSuggestions = MMV.numbers.suggest(seq);
      box.innerHTML = '';
      lastSuggestions.forEach(function (s, i) {
        var card = document.createElement('div'); card.className = 'sugg';
        var h = document.createElement('h4'); h.textContent = (i + 1) + '. ' + s.title;
        var p = document.createElement('p'); p.textContent = s.why;
        var meta = document.createElement('p'); meta.className = 'meta';
        meta.textContent = MMV.numbers.SCALES[s.scale].name + ' · ' + s.bpm + ' BPM · ' + { even: 'even rhythm', parity: 'odd long, even short', pattern: 'pattern ' + s.pattern }[s.rhythm] + ' · ' + { none: 'melody only', drone: 'drone', chords: 'chords', bass: 'bass line' }[s.harmony];
        var row = document.createElement('div'); row.className = 'row';
        var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'btn primary small'; b1.textContent = 'Play and watch';
        var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'btn small'; b2.textContent = 'Save MIDI';
        var b3 = document.createElement('button'); b3.type = 'button'; b3.className = 'btn small'; b3.textContent = 'Edit these settings';
        b1.addEventListener('click', function () { try { useSong(MMV.numbers.makeSong(seq, Object.assign({ name: seqName() + ' (' + s.title + ')' }, s)), s.instrument); } catch (e) { say(e.message, true); } });
        b2.addEventListener('click', function () { try { var sg = MMV.numbers.makeSong(seq, Object.assign({ name: seqName() + ' ' + s.title }, s)); saveFile(safeName(sg.name) + '.mid', new Blob([MMV.midi.write(sg)], { type: 'audio/midi' })); } catch (e) { say(e.message, true); } });
        b3.addEventListener('click', function () { writeSettings(s); $('numDetails').open = true; $('numDetails').scrollIntoView({ block: 'nearest' }); });
        row.append(b1, b2, b3);
        card.append(h, p, meta, row);
        box.appendChild(card);
      });
    } catch (e) { say(e.message, true); }
  });

  $('playBtn').disabled = false;
  window.MMVApp = { player: player, vis: vis, get song() { return song; }, setSong: setSong, opts: opts };
})();

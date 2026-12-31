/* Canvas renderers that draw music as mathematical curves.
   Part of the Numerophone © Albus D Hoang. */
var MMV = window.MMV || (window.MMV = {});

MMV.Visuals = (function () {
  'use strict';
  // The credit line is always drawn, in a colour that contrasts with the background; it has no setting.
  var CREDIT = 'Math & Music © Albus D Hoang';
  // A small watermark at the end of the x axis, also always drawn and with no setting.
  var WATERMARK = 'Albus D Hoang';
  var TAU = Math.PI * 2;
  var C4 = 261.6256;
  var RELEASE = 0.35;

  // Just-intonation ratios for each interval inside an octave, with names.
  var JUST = [[1, 1, 'unison'], [16, 15, 'minor second'], [9, 8, 'major second'], [6, 5, 'minor third'], [5, 4, 'major third'], [4, 3, 'perfect fourth'],
    [45, 32, 'tritone'], [3, 2, 'perfect fifth'], [8, 5, 'minor sixth'], [5, 3, 'major sixth'], [9, 5, 'minor seventh'], [15, 8, 'major seventh']];

  function gcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
  function justRatio(semis) {
    var oct = Math.floor(semis / 12), r = JUST[((semis % 12) + 12) % 12];
    var p = r[0] * Math.pow(2, Math.max(0, oct)), q = r[1];
    var g = gcd(p, q);
    var name = r[2];
    if (oct === 1 && semis % 12 === 0) name = 'octave';
    else if (oct >= 1) name = (semis % 12 === 0 ? oct + ' octaves' : name + ' + ' + oct + ' oct');
    return { p: p / g, q: q / g, name: name };
  }

  function hexToRgb(h) {
    h = (h || '#ffffff').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, k) { return [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * k); }); }
  function rgb(c, al) { return al == null ? 'rgb(' + c.join(',') + ')' : 'rgba(' + c.join(',') + ',' + al + ')'; }
  function hsl(h, s, l) { // -> rgb array
    s /= 100; l /= 100;
    var k = function (n) { return (n + h / 30) % 12; };
    var a = s * Math.min(l, 1 - l);
    var f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
  }
  var TRACK_HUES = [8, 200, 48, 280, 150, 330, 100, 230, 20, 180, 260, 60];

  function Visuals() {
    this.trail = [];
    this.lastT = 0;
  }

  Visuals.MODES = {
    graph: 'Function graph (each note is a formula)',
    fplot: 'Your function y = f(x) (for typed functions)',
    wave: 'Sum of sines f(x)',
    lissajous: 'Lissajous curves',
    rose: 'Polar roses (interval ratios)',
    epicycles: 'Fourier epicycles',
    roll: 'Pitch as a function p(t)',
    spiral: 'Pitch spiral and chord polygons'
  };
  Visuals.LENGTH_HINT = {
    graph: 'seconds on each page of the graph',
    fplot: 'thickness of the played part',
    wave: 'cycles shown across the screen',
    lissajous: 'loops traced per frame',
    rose: 'how much of each rose is drawn',
    epicycles: 'length of the traced path',
    roll: 'seconds shown on screen',
    spiral: 'seconds a note stays visible'
  };
  Visuals.justRatio = justRatio;

  Visuals.prototype.reset = function () { this.trail = []; };

  Visuals.prototype.colorFor = function (n, o) {
    var c;
    if (o.colorMode === 'single') c = hexToRgb(o.color1);
    else if (o.colorMode === 'gradient') {
      var s = this.song, span = Math.max(1, s.highest - s.lowest);
      c = mix(hexToRgb(o.color1), hexToRgb(o.color2), Math.max(0, Math.min(1, (n.midi - s.lowest) / span)));
    } else if (o.colorMode === 'classic') c = this.classic(n.track);
    else if (o.colorMode === 'track') c = hsl(TRACK_HUES[n.track % TRACK_HUES.length] + o.hue, 80, 60);
    else c = hsl((((n.midi % 12) * 30) + o.hue) % 360, 85, 62);
    return c;
  };

  var CLASSIC = ['#c8372d', '#2c6fbb', '#2f8f3a', '#7b3fa0', '#d9822b', '#138a8a', '#b5397a', '#6b6b1e'];
  Visuals.prototype.classic = function (track) {
    var s = this.song;
    if (!s._classic) {
      s._classic = {}; var k = 0;
      s.tracks.forEach(function (tr, i) { s._classic[i] = tr.isDrum ? [25, 25, 25] : hexToRgb(CLASSIC[k++ % CLASSIC.length]); });
    }
    return s._classic[track] || [25, 25, 25];
  };

  /* Notes sounding at time t (with a short release tail), with amplitude a in [0, 1]. */
  Visuals.prototype.active = function (t, o) {
    var s = this.song, notes = s.notes, out = [];
    var lo = 0, hi = notes.length;
    while (lo < hi) { var m = (lo + hi) >> 1; if (notes[m].t <= t) lo = m + 1; else hi = m; }
    var minStart = t - s.maxNoteLen - RELEASE;
    for (var i = lo - 1; i >= 0 && notes[i].t >= minStart; i--) {
      var n = notes[i];
      if (o.hidden[n.track]) continue;
      var end = n.t + n.d;
      if (end + RELEASE < t) continue;
      var age = t - n.t;
      var a = Math.min(1, age / 0.03) * (t > end ? 1 - (t - end) / RELEASE : 1) * (0.35 + 0.65 * (n.vel == null ? 0.8 : n.vel));
      if (a <= 0.01) continue;
      out.push({ n: n, a: a, f: MMV.midi.freq(n.midi), drum: n.ch === 9 });
    }
    var best = {};
    out.forEach(function (x) { var k = x.n.midi + (x.drum ? 1000 : 0); if (!best[k] || best[k].a < x.a) best[k] = x; });
    out = Object.keys(best).map(function (k) { return best[k]; });
    out.sort(function (x, y) { return x.n.midi - y.n.midi; });
    return out;
  };

  function stroke(ctx, pts, color, width, glow, closed) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    if (closed) ctx.closePath();
    if (glow > 0) {
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = width + glow * 2;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = width + glow * 0.8;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  /* Main entry: draw one frame. st = {t, opts, title} */
  Visuals.prototype.draw = function (ctx, W, H, st) {
    var o = st.opts;
    this.song = st.song;
    var k = H / 1080; // unit scale so settings look the same at any resolution
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.globalAlpha = o.mode === 'roll' ? 1 : 1 - o.trail;
    ctx.fillStyle = o.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    if (!this.song) { ctx.restore(); return; }
    if (Math.abs(st.t - this.lastT) > 0.5) this.trail = [];
    this.lastT = st.t;
    var act = this.active(st.t, o);
    var pitched = act.filter(function (x) { return !x.drum; });
    var fn = this[o.mode] || this.wave;
    this.title = st.title; this.customTitle = !!st.custom;
    this.xAxisEnd = null; // views with an x axis set this to the axis's right end
    fn.call(this, ctx, W, H, k, st.t, o, pitched, act);
    this.overlay(ctx, W, H, k, st, o);
    ctx.restore();
  };

  Visuals.prototype.font = function (k, size, weight) {
    return (weight || 500) + ' ' + Math.round(size * k) + 'px "Instrument Sans", "Segoe UI", system-ui, sans-serif';
  };

  Visuals.prototype.text = function (ctx, lines, x, y, k, o, align) {
    if (!o.labels || !lines.length) return;
    // formula blocks near the bottom move up so the centred credit line stays clear
    if (y > ctx.canvas.height * 0.6) y -= Math.max(0, y + lines.length * 36 * k - (ctx.canvas.height - 58 * k));
    ctx.font = this.font(k, 26);
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'top';
    var fg = hexToRgb(o.labelColor);
    lines.forEach(function (ln, i) {
      ctx.fillStyle = rgb(fg, i === 0 ? 0.95 : 0.72);
      ctx.fillText(ln, x, y + i * 36 * k);
    });
  };

  Visuals.prototype.overlay = function (ctx, W, H, k, st, o) {
    var fg = hexToRgb(o.labelColor);
    if (o.showTitle && st.title && o.mode !== 'graph' && o.mode !== 'fplot') {
      ctx.font = this.font(k, 40, 700);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillStyle = rgb(fg, 0.95);
      ctx.fillText(st.title, 48 * k, 40 * k);
    }
    var bgc = hexToRgb(o.bg || '#000000');
    var lum = (0.2126 * bgc[0] + 0.7152 * bgc[1] + 0.0722 * bgc[2]) / 255;
    ctx.font = this.font(k, 22, 500);
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = lum > 0.5 ? 'rgba(17,17,17,0.72)' : 'rgba(245,245,245,0.78)';
    ctx.fillText(CREDIT, W / 2, H - 28 * k);
    // watermark: under the end of the x axis, or in the bottom-right corner in views without one
    ctx.font = this.font(k, 17, 500);
    ctx.fillStyle = lum > 0.5 ? 'rgba(17,17,17,0.5)' : 'rgba(245,245,245,0.55)';
    ctx.textAlign = 'right';
    if (this.xAxisEnd) { ctx.textBaseline = 'top'; ctx.fillText(WATERMARK, Math.min(W - 10 * k, this.xAxisEnd.x), this.xAxisEnd.y + 46 * k); }
    else { ctx.textBaseline = 'bottom'; ctx.fillText(WATERMARK, W - 24 * k, H - 28 * k); }
  };


  /* ---- tiny maths typesetting: "y = n_c + 3e^{-16(x - a_c)}" ---- */
  function mathTokens(str) {
    var out = [], i = 0, buf = '';
    function flush() { if (buf) { out.push({ t: buf, k: 0 }); buf = ''; } }
    while (i < str.length) {
      var ch = str[i];
      if ((ch === '^' || ch === '_') && i + 1 < str.length) {
        flush();
        var kind = ch === '^' ? 1 : -1, txt;
        if (str[i + 1] === '{') { var j = str.indexOf('}', i + 2); txt = str.slice(i + 2, j); i = j + 1; }
        else { txt = str[i + 1]; i += 2; }
        out.push({ t: txt, k: kind });
      } else { buf += ch; i++; }
    }
    flush();
    return out;
  }
  Visuals.prototype.math = function (ctx, str, x, y, size, k, color, align) {
    var ops = [];
    (function lay(text, sz, dy) {
      mathTokens(text).forEach(function (tk) {
        if (tk.k === 0) ops.push({ t: tk.t, sz: sz, dy: dy });
        else lay(tk.t, sz * 0.68, dy + (tk.k === 1 ? -sz * 0.42 : sz * 0.22));
      });
    })(str.replace(/-/g, '−'), size, 0);
    var font = function (sz) { return 'italic ' + Math.max(8, Math.round(sz * k)) + 'px "STIX Two Text", "Times New Roman", Georgia, serif'; };
    var w = 0;
    ops.forEach(function (op) { ctx.font = font(op.sz); op.w = ctx.measureText(op.t).width; w += op.w; });
    var cx = align === 'center' ? x - w / 2 : x;
    ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ops.forEach(function (op) { ctx.font = font(op.sz); ctx.fillText(op.t, cx, y + op.dy * k); cx += op.w; });
    return w;
  };
  function shortNum(v) {
    var s = (Math.round(v * 100) / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    return s.replace(/^(-?)0\./, '$1.');
  }

  /* Track roles: drums, bass, sustained (hum, drawn with vibrato) or plucked */
  Visuals.prototype.roles = function () {
    var s = this.song;
    if (s.live) { s._ref = Math.round((s.lowest + s.highest) / 2); s._order = [0]; return (s._roles = { 0: 'pluck' }); }
    if (s._roles) return s._roles;
    var info = s.tracks.map(function (tr, i) {
      var ns = s.notes.filter(function (n) { return n.track === i; });
      var d = ns.map(function (n) { return n.d; }).sort(function (a, b) { return a - b; });
      var p = ns.map(function (n) { return n.midi; }).sort(function (a, b) { return a - b; });
      return { i: i, count: ns.length, drum: tr.isDrum || (ns.length > 0 && ns.every(function (n) { return n.ch === 9; })), medD: d[d.length >> 1] || 0.3, medP: p[p.length >> 1] || 60 };
    });
    var pitched = info.filter(function (x) { return !x.drum && x.count; });
    var bass = pitched.length > 1 ? pitched.reduce(function (a, b) { return b.medP < a.medP ? b : a; }) : null;
    var roles = {};
    info.forEach(function (x) {
      if (x.drum) roles[x.i] = 'drums';
      else if (bass && x.i === bass.i && x.medP < 55) roles[x.i] = 'bass';
      else roles[x.i] = x.medD >= 0.8 ? 'hum' : 'pluck';
    });
    var all = s.notes.filter(function (n) { return n.ch !== 9; }).map(function (n) { return n.midi; }).sort(function (a, b) { return a - b; });
    s._ref = all.length ? all[Math.floor(all.length * 0.6)] : 64;
    s._roles = roles;
    s._order = info.filter(function (x) { return x.count; }).sort(function (a, b) { return b.count - a.count; }).map(function (x) { return x.i; });
    return roles;
  };
  var ROLE = {
    pluck: { f: function (x, a, n) { return n + 3 * Math.exp(-16 * (x - a)); }, tex: 'y = n_c + 3e^{-16(x - a_c)}', cond: '0 ≤ x - a_c < d_c', p: ['n', 'a'] },
    bass: { f: function (x, a, n) { return n + 5 * Math.exp(-10 * (x - a)); }, tex: 'y = m_c + 5e^{-10(x - d_c)}', cond: '0 ≤ x - d_c < u_c', p: ['m', 'd'] },
    hum: { f: function (x, a, n) { return n + 1.2 * Math.sin(40 * Math.PI * (x - a)); }, tex: 'y = m_c + 1.2 sin 40π(x - b_c)', cond: '', p: ['m', 'b'] },
    drums: { f: function (x, a, n) { return n + 5 * Math.exp(-12 * (x - a)); }, tex: 'y = Y + 5e^{-12(x - h_j)}', cond: '', p: [null, 'h'] }
  };

  /* 0. Function graph: every note is a piece of a piecewise function, drawn page by page.
     Height = semitones from a reference note; the shape of each piece shows how the note sounds. */
  Visuals.prototype.graph = function (ctx, W, H, k, t, o) {
    var s = this.song, self = this;
    var roles = this.roles(), ref = s._ref;
    var portrait = H > W * 1.1;
    var fg = hexToRgb(o.labelColor);
    var L = Math.max(1, o.length);
    var page = Math.floor(Math.max(0, t) / L), p0 = page * L, pages = Math.max(1, Math.ceil(s.duration / L - 1e-6));
    var hiP = s.highest - ref, loP = s.lowest - ref;
    var hasDrums = s.tracks.some(function (tr, i) { return roles[i] === 'drums'; });
    var drumY = Math.ceil(hiP + 6);
    var yMax = (hasDrums ? drumY + 6 : hiP + 4), yMin = Math.min(-2, loP - 3);
    var top = H * (portrait ? 0.2 : 0.23);
    var bot = top + (H * (portrait ? 0.62 : 0.66) - top) * Math.max(0.4, Math.min(1.25, o.scale));
    var left = W * 0.08, right = W * 0.92;
    var X = function (x) { return left + (x + L / 2) / L * (right - left); };
    var Y = function (y) { return bot - (y - yMin) / (yMax - yMin) * (bot - top); };
    if (o.showTitle) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = rgb(fg);
      ctx.font = 'italic 700 ' + Math.round(46 * k) + 'px "STIX Two Text", "Times New Roman", Georgia, serif';
      ctx.fillText(this.title || s.name || 'Untitled', W / 2, H * (portrait ? 0.085 : 0.075));
      ctx.font = '700 ' + Math.round(34 * k) + 'px "Instrument Sans", system-ui, sans-serif';
      ctx.fillText((page + 1) + '/' + (s.live ? '…' : pages), W / 2, H * (portrait ? 0.135 : 0.13));
    }
    // axes
    ctx.strokeStyle = rgb(fg, 0.55); ctx.fillStyle = rgb(fg, 0.55); ctx.lineWidth = 1.6 * k;
    var y0 = Y(0), x0 = X(0);
    ctx.beginPath(); ctx.moveTo(left - 10 * k, y0); ctx.lineTo(right + 18 * k, y0); ctx.moveTo(x0, bot + 14 * k); ctx.lineTo(x0, top - 22 * k); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(right + 26 * k, y0); ctx.lineTo(right + 12 * k, y0 - 6 * k); ctx.lineTo(right + 12 * k, y0 + 6 * k); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0, top - 30 * k); ctx.lineTo(x0 - 6 * k, top - 16 * k); ctx.lineTo(x0 + 6 * k, top - 16 * k); ctx.fill();
    ctx.fillStyle = rgb(fg, 0.8);
    ctx.font = 'italic ' + Math.round(26 * k) + 'px "Times New Roman", Georgia, serif';
    ctx.textAlign = 'center'; ctx.fillText('x', right + 22 * k, y0 + 30 * k); ctx.fillText('y', x0, top - 38 * k);
    this.xAxisEnd = { x: right + 26 * k, y: y0 };
    // collect this page's notes, top voice per track
    var notes = s.notes;
    var tEnd = Math.min(t, p0 + L);
    var a = 0, b = notes.length, from = p0 - s.maxNoteLen;
    while (a < b) { var mid = (a + b) >> 1; if (notes[mid].t < from) a = mid + 1; else b = mid; }
    var byTrack = {};
    for (var i = a; i < notes.length && notes[i].t <= tEnd; i++) {
      var n = notes[i];
      if (o.hidden[n.track] || n.t + n.d < p0) continue;
      var list = byTrack[n.track] || (byTrack[n.track] = []);
      var last = list[list.length - 1];
      if (last && Math.abs(last.t - n.t) < 0.02) { if (n.midi > last.n.midi) last.n = n; continue; }
      list.push({ t: n.t, n: n });
    }
    var tracers = [], params = {};
    Object.keys(byTrack).forEach(function (key) {
      var role = roles[key] || 'pluck', R = ROLE[role];
      var seq = byTrack[key];
      var col = rgb(self.colorFor(seq[0].n, o));
      var pts = [], segs = [], lastEnd = -1e9, curY = null, prm = [], prmT = [];
      seq.forEach(function (q, j) {
        var n = q.n;
        var next = seq[j + 1];
        var end = role === 'drums' ? Math.min(next ? next.t : n.t + 0.6, n.t + 0.6) : (next ? Math.min(n.t + n.d, next.t) : n.t + n.d);
        var lvl = role === 'drums' ? drumY : n.midi - ref;
        var s0 = Math.max(n.t, p0), s1 = Math.min(end, tEnd);
        if (s1 <= s0) return;
        if (s0 - lastEnd > 0.12 && pts.length) { segs.push(pts); pts = []; }
        var steps = Math.max(4, Math.ceil((s1 - s0) * (role === 'hum' ? 240 : 90) * Math.min(2, o.detail / 600)));
        for (var u = 0; u <= steps; u++) {
          var tt = s0 + (s1 - s0) * u / steps;
          var yv = R.f(tt - p0 - L / 2, n.t - p0 - L / 2, lvl);
          pts.push(X(tt - p0 - L / 2), Y(yv));
          curY = yv;
        }
        lastEnd = s1;
        if (n.t >= p0 - 1e-6) { prm.push(lvl); prmT.push(n.t - p0); }
      });
      if (pts.length) segs.push(pts);
      segs.forEach(function (sp) { stroke(ctx, sp, col, o.width * k, o.glow * k); });
      if (curY != null && lastEnd >= tEnd - 0.15 && t < p0 + L) tracers.push({ x: X(lastEnd - p0 - L / 2), y: Y(curY), c: col });
      if (prm.length) params[key] = { role: role, lvl: prm, at: prmT, col: col };
    });
    tracers.forEach(function (tr) {
      ctx.beginPath(); ctx.arc(tr.x, tr.y, 15 * k, 0, TAU); ctx.fillStyle = rgb(fg, 0.16); ctx.fill();
      ctx.beginPath(); ctx.arc(tr.x, tr.y, 7 * k, 0, TAU); ctx.fillStyle = tr.c; ctx.fill();
    });
    if (!o.labels) return;
    // the formulas, with this page's values
    var rows = s._order.filter(function (i) { return params[i] && !o.hidden[i]; }).slice(0, portrait ? 4 : 3);
    var size = portrait ? 32 : 30;
    var yy = bot + (portrait ? 72 : 62) * k;
    rows.forEach(function (i) {
      var P = params[i], R = ROLE[P.role];
      var tex = R.tex.replace('Y', String(drumY));
      var shift = R.cond ? 110 * k : 0;
      var w = self.math(ctx, tex, W / 2 - shift, yy, size, k, rgb(fg), 'center');
      ctx.beginPath(); ctx.arc(Math.max(16 * k, W / 2 - shift - w / 2 - 34 * k), yy - 9 * k, 7 * k, 0, TAU); ctx.fillStyle = P.col; ctx.fill();
      if (R.cond) self.math(ctx, R.cond, W / 2 - shift + w / 2 + 36 * k, yy, size * 0.9, k, rgb(fg), 'left');
      var lv = P.lvl.slice(-6).map(shortNum), at = P.at.slice(-4).map(shortNum);
      var line = (R.p[0] ? R.p[0] + ' = (' + lv.join(', ') + ', …),   ' : '') + R.p[1] + ' = (' + at.join(', ') + ', …)';
      self.math(ctx, line, W / 2, yy + size * 1.1 * k, size * 0.68, k, rgb(fg, 0.75), 'center');
      yy += size * 2.3 * k;
    });
  };


  /* Plot of a typed function y = f(x): the part already played is drawn, with a dot at the current x. */
  Visuals.prototype.fplot = function (ctx, W, H, k, t, o) {
    var s = this.song, F = s.func;
    if (!F) return this.graph.apply(this, arguments);
    var fg = hexToRgb(o.labelColor);
    var portrait = H > W * 1.1;
    var left = W * 0.1, right = W * 0.9, top = H * (portrait ? 0.24 : 0.22), bot = H * (portrait ? 0.7 : 0.74);
    var pad = (F.ymax - F.ymin) * 0.12;
    var y0v = F.ymin - pad, y1v = F.ymax + pad;
    var X = function (x) { return left + (x - F.a) / (F.b - F.a) * (right - left); };
    var Y = function (y) { return bot - (y - y0v) / (y1v - y0v) * (bot - top); };
    // title
    if (o.showTitle) {
      ctx.textAlign = 'center';
      if (this.customTitle) {
        ctx.font = 'italic 700 ' + Math.round(46 * k) + 'px "STIX Two Text", "Times New Roman", Georgia, serif';
        ctx.fillStyle = rgb(fg); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(this.title, W / 2, H * 0.1);
      } else this.math(ctx, 'y = ' + F.expr.replace(/\*\*/g, '^').replace(/\*/g, '·'), W / 2, H * (portrait ? 0.1 : 0.1), 46, k, rgb(fg), 'center');
      ctx.font = '600 ' + Math.round(26 * k) + 'px "Instrument Sans", system-ui, sans-serif';
      ctx.fillStyle = rgb(fg, 0.6); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(this.customTitle ? 'y = ' + F.expr : 'a function you can hear', W / 2, H * (portrait ? 0.145 : 0.155));
    }
    // axes (through 0 when 0 is in view, otherwise along the edge)
    ctx.strokeStyle = rgb(fg, 0.5); ctx.fillStyle = rgb(fg, 0.5); ctx.lineWidth = 1.6 * k;
    var ax = (0 >= F.a && 0 <= F.b) ? X(0) : left, ay = (0 >= y0v && 0 <= y1v) ? Y(0) : bot;
    ctx.beginPath(); ctx.moveTo(left - 12 * k, ay); ctx.lineTo(right + 16 * k, ay); ctx.moveTo(ax, bot + 12 * k); ctx.lineTo(ax, top - 20 * k); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(right + 26 * k, ay); ctx.lineTo(right + 12 * k, ay - 6 * k); ctx.lineTo(right + 12 * k, ay + 6 * k); ctx.fill();
    ctx.beginPath(); ctx.moveTo(ax, top - 30 * k); ctx.lineTo(ax - 6 * k, top - 16 * k); ctx.lineTo(ax + 6 * k, top - 16 * k); ctx.fill();
    ctx.font = 'italic ' + Math.round(26 * k) + 'px "Times New Roman", Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = rgb(fg, 0.8);
    ctx.fillText('x', right + 22 * k, ay + 30 * k); ctx.fillText('y', ax, top - 38 * k);
    this.xAxisEnd = { x: right + 26 * k, y: ay };
    // the whole curve, faint
    var N = Math.max(300, Math.round(o.detail));
    var full = [], segs = [];
    for (var i = 0; i <= N; i++) {
      var x = F.a + (F.b - F.a) * i / N, y = Number(F.f(x));
      if (!isFinite(y) || y < y0v - (y1v - y0v) || y > y1v + (y1v - y0v)) { if (full.length) segs.push(full); full = []; continue; }
      full.push(X(x), Y(Math.max(y0v - pad, Math.min(y1v + pad, y))));
    }
    if (full.length) segs.push(full);
    ctx.globalAlpha = 0.22;
    segs.forEach(function (sp) { stroke(ctx, sp, rgb(fg), Math.max(1.5, o.width * 0.6) * k, 0); });
    ctx.globalAlpha = 1;
    // the played part
    var total = F.count * F.unit;
    var frac = Math.max(0, Math.min(1, t / Math.max(1e-6, total - F.unit)));
    var xNow = F.a + (F.b - F.a) * frac;
    var col = o.colorMode === 'single' || o.colorMode === 'gradient' ? hexToRgb(o.color1) : hexToRgb('#c8372d');
    var played = [], psegs = [];
    var M = Math.max(2, Math.round(N * frac));
    for (var j = 0; j <= M; j++) {
      var xx = F.a + (xNow - F.a) * j / M, yy = Number(F.f(xx));
      if (!isFinite(yy) || yy < y0v - pad || yy > y1v + pad) { if (played.length) psegs.push(played); played = []; continue; }
      played.push(X(xx), Y(yy));
    }
    if (played.length) psegs.push(played);
    psegs.forEach(function (sp) { stroke(ctx, sp, rgb(col), (o.width + o.length * 0.3) * k, o.glow * k); });
    // sample points (the notes)
    var idx = Math.min(F.count - 1, Math.floor(t / F.unit + 1e-6));
    for (var q = 0; q <= idx && q < F.count; q++) {
      if (F.ys[q] == null) continue;
      ctx.beginPath(); ctx.arc(X(F.xs[q]), Y(F.ys[q]), (2.5 + o.width * 0.4) * k, 0, TAU); ctx.fillStyle = rgb(col, 0.55); ctx.fill();
    }
    var yNow = Number(F.f(xNow));
    if (isFinite(yNow) && yNow >= y0v - pad && yNow <= y1v + pad && t <= total + 0.3) {
      ctx.beginPath(); ctx.arc(X(xNow), Y(yNow), 16 * k, 0, TAU); ctx.fillStyle = rgb(fg, 0.16); ctx.fill();
      ctx.beginPath(); ctx.arc(X(xNow), Y(yNow), 8 * k, 0, TAU); ctx.fillStyle = rgb(col); ctx.fill();
    }
    if (o.labels) {
      var cur = s.notes.filter(function (n) { return n.track === 0 && n.t <= t + 1e-6 && t < n.t + F.unit; })[0];
      var size = portrait ? 32 : 28, yy0 = bot + (portrait ? 80 : 64) * k;
      this.math(ctx, 'x = ' + shortNum(xNow) + ',   y = ' + (isFinite(yNow) ? shortNum(yNow) : '—') + (cur ? '   →   ' + MMV.midi.noteName(cur.midi) : ''), W / 2, yy0, size, k, rgb(fg), 'center');
      this.math(ctx, 'low y = ' + shortNum(F.ymin) + ' → ' + MMV.midi.noteName(F.low) + ',   high y = ' + shortNum(F.ymax) + ' → ' + MMV.midi.noteName(F.high), W / 2, yy0 + size * 1.25 * k, size * 0.68, k, rgb(fg, 0.7), 'center');
    }
  };

  /* 1. Sum of sines: the sound wave as a function f(x) */
  Visuals.prototype.wave = function (ctx, W, H, k, t, o, act) {
    var cy = H / 2, amp = H * 0.32 * o.scale;
    var N = Math.max(200, Math.round(o.detail * 2));
    var total = act.reduce(function (s, x) { return s + x.a; }, 0);
    var norm = Math.max(1, total);
    var self = this;
    var cycles = o.length;
    var comps = act.map(function (x, i) {
      return { r: x.f / C4, a: x.a, ph: TAU * (x.f / C4) * 0.6 * o.spin * t + i * 0.7, c: self.colorFor(x.n, o), n: x.n };
    });
    // axis
    ctx.strokeStyle = rgb(hexToRgb(o.labelColor), 0.15); ctx.lineWidth = 1.5 * k;
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
    this.xAxisEnd = { x: W - 20 * k, y: cy };
    if (!comps.length) { this.text(ctx, ['f(x) = 0', 'silence'], 48 * k, H - 140 * k, k, o); return; }
    if (o.components) {
      comps.forEach(function (c) {
        var pts = [];
        for (var i = 0; i <= N; i++) {
          var x = i / N;
          pts.push(x * W, cy - (c.a / norm) * amp * Math.sin(TAU * c.r * cycles * x - c.ph));
        }
        ctx.globalAlpha = 0.45;
        stroke(ctx, pts, rgb(c.c), Math.max(1, o.width * 0.45) * k, 0);
        ctx.globalAlpha = 1;
      });
    }
    var pts = [];
    for (var i = 0; i <= N; i++) {
      var x = i / N, y = 0;
      for (var j = 0; j < comps.length; j++) y += comps[j].a * Math.sin(TAU * comps[j].r * cycles * x - comps[j].ph);
      pts.push(x * W, cy - (y / norm) * amp);
    }
    var grad = ctx.createLinearGradient(0, 0, W, 0);
    comps.forEach(function (c, i) { grad.addColorStop(comps.length === 1 ? 0 : i / (comps.length - 1), rgb(c.c)); });
    if (comps.length === 1) grad.addColorStop(1, rgb(comps[0].c));
    stroke(ctx, pts, grad, o.width * k, o.glow * k);
    var lines = ['f(x) = Σ aᵢ · sin(2π fᵢ x)'];
    comps.slice(-5).reverse().forEach(function (c) {
      lines.push(c.a.toFixed(2) + ' · sin(2π · ' + (c.r * C4).toFixed(1) + ' x)   ' + MMV.midi.noteName(c.n.midi));
    });
    if (comps.length > 5) lines.push('+ ' + (comps.length - 5) + ' more');
    this.text(ctx, lines, 48 * k, H - (lines.length * 36 + 40) * k, k, o);
  };

  /* 2. Lissajous: x and y each driven by alternating notes of the chord */
  Visuals.prototype.lissajous = function (ctx, W, H, k, t, o, act) {
    var cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.38 * o.scale;
    var self = this;
    if (!act.length) { this.text(ctx, ['x = sin(t), y = sin(t)', 'silence'], 48 * k, H - 140 * k, k, o); return; }
    if (act.length > 3) act = [act[0], act[act.length - 2], act[act.length - 1]];
    var f0 = act[0].f;
    var xs = [], ys = [];
    act.forEach(function (x, i) {
      var comp = { r: x.f / f0, a: x.a, ph: o.spin * t * (0.6 + 0.25 * i) + i };
      (i % 2 === 0 ? xs : ys).push(comp);
    });
    if (!ys.length) ys.push({ r: xs[0].r, a: xs[0].a, ph: xs[0].ph + Math.PI / 2 + 0.4 * Math.sin(o.spin * t * 0.5) });
    var nx = xs.reduce(function (s, c) { return s + c.a; }, 0), ny = ys.reduce(function (s, c) { return s + c.a; }, 0);
    var N = Math.round(o.detail * Math.max(1, o.length / 2)), S = TAU * o.length;
    var pts = [];
    for (var i = 0; i <= N; i++) {
      var s = (i / N) * S, x = 0, y = 0, j;
      for (j = 0; j < xs.length; j++) x += xs[j].a * Math.sin(xs[j].r * s + xs[j].ph);
      for (j = 0; j < ys.length; j++) y += ys[j].a * Math.sin(ys[j].r * s + ys[j].ph);
      pts.push(cx + R * x / nx, cy - R * y / ny);
    }
    var c0 = this.colorFor(act[act.length - 1].n, o), c1 = this.colorFor(act[0].n, o);
    var grad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    grad.addColorStop(0, rgb(c1)); grad.addColorStop(1, rgb(c0));
    stroke(ctx, pts, grad, o.width * k, o.glow * k);
    var lines = ['x(s) = Σ aᵢ sin(rᵢ s + φᵢ),  y(s) = Σ bᵢ sin(rᵢ s + ψᵢ)'];
    if (act.length >= 2) {
      var jr = justRatio(act[1].n.midi - act[0].n.midi);
      lines.push(MMV.midi.noteName(act[1].n.midi) + ' : ' + MMV.midi.noteName(act[0].n.midi) + ' ≈ ' + jr.p + ':' + jr.q + '  (' + jr.name + ')');
    } else lines.push(MMV.midi.noteName(act[0].n.midi) + ' alone draws an ellipse');
    this.text(ctx, lines, 48 * k, H - 112 * k, k, o);
  };

  /* 3. Polar roses: r = cos(kθ) with k = p/q from the interval to the lowest note */
  Visuals.prototype.rose = function (ctx, W, H, k, t, o, act) {
    var cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.4 * o.scale;
    var self = this;
    if (!act.length) { this.text(ctx, ['r(θ) = cos(kθ)', 'silence'], 48 * k, H - 140 * k, k, o); return; }
    var base = act[0];
    var lines = ['r(θ) = cos(k θ),  k = p/q of the interval'];
    var frac = Math.min(1, o.length / 8);
    // lowest note: circle
    var circ = [], N0 = 160;
    for (var i = 0; i <= N0; i++) { var th = i / N0 * TAU; circ.push(cx + R * 0.25 * base.a * Math.cos(th), cy + R * 0.25 * base.a * Math.sin(th)); }
    stroke(ctx, circ, rgb(this.colorFor(base.n, o)), o.width * k, o.glow * k, true);
    var shown = 0;
    act.slice(1).slice(-4).forEach(function (x, idx) {
      var jr = justRatio(x.n.midi - base.n.midi);
      var kk = jr.p / jr.q;
      var period = TAU * jr.q * frac;
      var N = Math.round(o.detail * Math.min(6, jr.q));
      var rot = o.spin * t * 0.15 * (idx % 2 ? -1 : 1) + idx * 0.4;
      var rr = R * (0.55 + 0.45 * x.a);
      var pts = [];
      for (var i = 0; i <= N; i++) {
        var th = (i / N) * period;
        var r = rr * Math.cos(kk * th);
        pts.push(cx + r * Math.cos(th + rot), cy + r * Math.sin(th + rot));
      }
      stroke(ctx, pts, rgb(self.colorFor(x.n, o)), o.width * k, o.glow * k, frac >= 1);
      if (shown++ < 4) lines.push(MMV.midi.noteName(x.n.midi) + ' / ' + MMV.midi.noteName(base.n.midi) + ' = ' + jr.p + ':' + jr.q + '  →  k = ' + jr.p + '/' + jr.q + '  (' + jr.name + ')');
    });
    if (act.length === 1) lines.push(MMV.midi.noteName(base.n.midi) + ' alone: a circle');
    this.text(ctx, lines, 48 * k, H - (lines.length * 36 + 40) * k, k, o);
  };

  /* 4. Fourier epicycles: each note is a rotating circle; the tip draws the path */
  Visuals.prototype.epicycles = function (ctx, W, H, k, t, o, act) {
    var cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.36 * o.scale;
    var self = this;
    var weights = act.map(function (x, i) { return x.a / (1 + 0.5 * i); });
    var sum = weights.reduce(function (s, w) { return s + w; }, 0) || 1;
    var x = cx, y = cy;
    var fg = hexToRgb(o.labelColor);
    act.forEach(function (n, i) {
      var r = R * weights[i] / sum;
      var ang = TAU * (n.f / C4) * 0.35 * o.spin * t + i * 1.3;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      ctx.strokeStyle = rgb(self.colorFor(n.n, o), 0.35); ctx.lineWidth = Math.max(1, 1.5 * k); ctx.stroke();
      var nx = x + r * Math.cos(ang), ny = y + r * Math.sin(ang);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny);
      ctx.strokeStyle = rgb(fg, 0.6); ctx.lineWidth = Math.max(1, 2 * k); ctx.stroke();
      x = nx; y = ny;
    });
    var tipColor = act.length ? this.colorFor(act[act.length - 1].n, o) : hexToRgb(o.color1);
    this.trail.push({ x: x, y: y, c: tipColor });
    var max = Math.round(o.length * 40);
    if (this.trail.length > max) this.trail.splice(0, this.trail.length - max);
    var tr = this.trail, chunks = 10, per = Math.ceil(tr.length / chunks);
    for (var c = 0; c < chunks; c++) {
      var seg = tr.slice(c * per, Math.min(tr.length, (c + 1) * per + 1));
      if (seg.length < 2) continue;
      var pts = [];
      seg.forEach(function (p) { pts.push(p.x, p.y); });
      ctx.globalAlpha = (c + 1) / chunks;
      stroke(ctx, pts, rgb(seg[seg.length - 1].c), o.width * k, c === chunks - 1 ? o.glow * k : 0);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(x, y, (o.width * 1.6 + 2) * k, 0, TAU); ctx.fillStyle = rgb(tipColor); ctx.fill();
    this.text(ctx, ['z(t) = Σ rᵢ · e^(i ωᵢ t)', act.length + (act.length === 1 ? ' circle (note)' : ' circles (notes)') + '; each turns at a speed set by its pitch'], 48 * k, H - 112 * k, k, o);
  };

  /* 5. Pitch as a function of time: a scrolling graph p(t) */
  Visuals.prototype.roll = function (ctx, W, H, k, t, o) {
    var s = this.song, self = this;
    var win = Math.max(1, o.length), t0 = t - win * 0.3, t1 = t + win * 0.7;
    var lo = s.lowest - 2, hi = s.highest + 2;
    var top = H * 0.12, bot = H * 0.86;
    var X = function (tt) { return (tt - t0) / win * W; };
    var Y = function (m) { return bot - (m - lo) / Math.max(1, hi - lo) * (bot - top); };
    var nh = Math.max(3 * k, Math.min(22 * k, (bot - top) / Math.max(12, hi - lo) * 0.8)) * o.scale;
    var fg = hexToRgb(o.labelColor);
    // octave grid
    ctx.font = this.font(k, 20); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (var m = Math.ceil(lo / 12) * 12; m <= hi; m += 12) {
      ctx.strokeStyle = rgb(fg, 0.12); ctx.lineWidth = 1 * k;
      ctx.beginPath(); ctx.moveTo(0, Y(m)); ctx.lineTo(W, Y(m)); ctx.stroke();
      if (o.labels) { ctx.fillStyle = rgb(fg, 0.5); ctx.fillText(MMV.midi.noteName(m), 16 * k, Y(m) - 14 * k); }
    }
    var notes = s.notes, start = 0, a = 0, b = notes.length;
    var from = t0 - s.maxNoteLen;
    while (a < b) { var mid = (a + b) >> 1; if (notes[mid].t < from) a = mid + 1; else b = mid; }
    start = a;
    var byTrack = {};
    for (var i = start; i < notes.length && notes[i].t <= t1; i++) {
      var n = notes[i];
      if (o.hidden[n.track] || n.t + n.d < t0) continue;
      var on = n.t <= t && t < n.t + n.d;
      var c = this.colorFor(n, o);
      if (n.ch === 9) {
        ctx.fillStyle = rgb(c, on ? 0.9 : 0.4);
        ctx.fillRect(X(n.t), bot + 18 * k, Math.max(3 * k, (n.d) / win * W), 10 * k);
        continue;
      }
      var x0 = X(n.t), w = Math.max(2 * k, n.d / win * W);
      ctx.fillStyle = rgb(c, on ? 0.85 : 0.28);
      ctx.fillRect(x0, Y(n.midi) - nh / 2, w, nh);
      if (on && o.glow > 0) { ctx.fillStyle = rgb(c, 0.25); ctx.fillRect(x0 - o.glow * k, Y(n.midi) - nh / 2 - o.glow * k, w + 2 * o.glow * k, nh + 2 * o.glow * k); }
      var tr = byTrack[n.track] || (byTrack[n.track] = []);
      var last = tr[tr.length - 1];
      if (last && Math.abs(last.t - n.t) < 0.03) { if (n.midi > last.m) { last.m = n.midi; last.d = n.d; last.n = n; } }
      else tr.push({ t: n.t, d: n.d, m: n.midi, n: n });
    }
    // smooth curve through the top voice of each track
    Object.keys(byTrack).forEach(function (key) {
      var seq = byTrack[key];
      var P = [];
      seq.forEach(function (q, j) {
        var nx = seq[j + 1], end = q.t + Math.max(0.05, q.d * 0.85);
        if (nx && end > nx.t - 0.01) end = Math.max(q.t + 0.01, nx.t - 0.01);
        P.push([X(q.t), Y(q.m)], [X(end), Y(q.m)]);
      });
      if (P.length < 2) return;
      var pts = [];
      for (var j = 0; j < P.length - 1; j++) {
        var p0 = P[Math.max(0, j - 1)], p1 = P[j], p2 = P[j + 1], p3 = P[Math.min(P.length - 1, j + 2)];
        for (var u = 0; u < 8; u++) {
          var tt = u / 8, t2 = tt * tt, t3 = t2 * tt;
          pts.push(
            0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * tt + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
            0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * tt + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3));
        }
      }
      pts.push(P[P.length - 1][0], P[P.length - 1][1]);
      var col = o.colorMode === 'pitch' ? hsl(TRACK_HUES[seq[0].n.track % TRACK_HUES.length] + o.hue, 85, 62) : self.colorFor(seq[0].n, o);
      stroke(ctx, pts, rgb(col), o.width * k, o.glow * k);
    });
    // playhead
    ctx.strokeStyle = rgb(fg, 0.7); ctx.lineWidth = 2 * k;
    ctx.beginPath(); ctx.moveTo(X(t), top - 20 * k); ctx.lineTo(X(t), bot + 34 * k); ctx.stroke();
    if (o.labels) {
      ctx.font = this.font(k, 26); ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillStyle = rgb(fg, 0.85);
      ctx.fillText('p(t): pitch as a function of time,  t = ' + t.toFixed(2) + ' s', W - 40 * k, 44 * k);
    }
  };

  /* 6. Pitch spiral: angle = pitch class, radius = octave; chords become polygons */
  Visuals.prototype.spiral = function (ctx, W, H, k, t, o, act) {
    var s = this.song, self = this;
    var cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.42 * o.scale, R0 = R * 0.18;
    var lo = Math.floor(s.lowest / 12) * 12, hi = Math.ceil((s.highest + 1) / 12) * 12;
    var oct = Math.max(1, (hi - lo) / 12);
    var fg = hexToRgb(o.labelColor);
    function pos(m) {
      var pc = ((m % 12) + 12) % 12;
      var idx = o.fifths ? (pc * 7) % 12 : pc;
      var ang = -Math.PI / 2 + TAU * idx / 12;
      var r = R0 + (R - R0) * ((m - lo) / 12) / oct;
      return [cx + r * Math.cos(ang), cy + r * Math.sin(ang), ang];
    }
    // spiral guide
    var guide = [];
    if (!o.fifths) {
      for (var m = lo * 4; m <= hi * 4; m++) { var ang = -Math.PI / 2 + TAU * ((m / 4) % 12) / 12; var r = R0 + (R - R0) * ((m / 4 - lo) / 12) / oct; guide.push(cx + r * Math.cos(ang), cy + r * Math.sin(ang)); }
      ctx.globalAlpha = 0.25; stroke(ctx, guide, rgb(fg), 1.5 * k, 0); ctx.globalAlpha = 1;
    } else {
      for (var ring = 0; ring <= oct; ring++) { ctx.beginPath(); ctx.arc(cx, cy, R0 + (R - R0) * ring / oct, 0, TAU); ctx.strokeStyle = rgb(fg, 0.12); ctx.lineWidth = 1.2 * k; ctx.stroke(); }
    }
    if (o.labels) {
      ctx.font = this.font(k, 24, 600); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (var pc = 0; pc < 12; pc++) {
        var idx = o.fifths ? (pc * 7) % 12 : pc;
        var an = -Math.PI / 2 + TAU * idx / 12;
        ctx.fillStyle = rgb(fg, 0.6);
        ctx.fillText(MMV.midi.NAMES[pc], cx + (R + 40 * k) * Math.cos(an), cy + (R + 40 * k) * Math.sin(an));
      }
    }
    // recent notes fade out over `length` seconds
    var notes = s.notes, mem = o.length;
    var a = 0, b = notes.length;
    while (a < b) { var mid = (a + b) >> 1; if (notes[mid].t < t - mem - s.maxNoteLen) a = mid + 1; else b = mid; }
    for (var i = a; i < notes.length && notes[i].t <= t; i++) {
      var n = notes[i];
      if (n.ch === 9 || o.hidden[n.track]) continue;
      var ago = t - (n.t + n.d);
      if (ago > mem) continue;
      var fade = ago <= 0 ? 0.5 : 0.5 * (1 - ago / mem);
      var q = pos(n.midi);
      ctx.beginPath(); ctx.arc(q[0], q[1], (6 + o.width) * k * o.scale, 0, TAU);
      ctx.fillStyle = rgb(this.colorFor(n, o), fade); ctx.fill();
    }
    if (act.length >= 2) {
      var poly = act.map(function (x) { return { p: pos(x.n.midi), c: self.colorFor(x.n, o) }; });
      poly.sort(function (u, v) { return Math.atan2(u.p[1] - cy, u.p[0] - cx) - Math.atan2(v.p[1] - cy, v.p[0] - cx); });
      var pts = [];
      poly.forEach(function (q) { pts.push(q.p[0], q.p[1]); });
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
      for (var j = 2; j < pts.length; j += 2) ctx.lineTo(pts[j], pts[j + 1]);
      ctx.closePath();
      ctx.fillStyle = rgb(poly[0].c, 0.14); ctx.fill();
      stroke(ctx, pts, rgb(poly[poly.length - 1].c), o.width * k, o.glow * k, true);
    }
    act.forEach(function (x) {
      var q = pos(x.n.midi), c = self.colorFor(x.n, o);
      var rr = (10 + o.width * 1.5) * k * o.scale * (0.6 + 0.4 * x.a);
      if (o.glow > 0) { ctx.beginPath(); ctx.arc(q[0], q[1], rr + o.glow * k, 0, TAU); ctx.fillStyle = rgb(c, 0.22); ctx.fill(); }
      ctx.beginPath(); ctx.arc(q[0], q[1], rr, 0, TAU); ctx.fillStyle = rgb(c); ctx.fill();
    });
    var names = act.map(function (x) { return MMV.midi.noteName(x.n.midi); });
    this.text(ctx, [o.fifths ? 'Circle of fifths: angle = 7·(pitch class) mod 12' : 'Chromatic spiral: angle = pitch class, radius = octave', names.length ? names.join('  ') : '·'], 48 * k, H - 112 * k, k, o);
  };

  return Visuals;
})();

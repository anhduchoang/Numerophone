# Numerophone

Math ↔ Music: see a melody as a function, hear a function as a melody.

A static web app that shows music as mathematics and turns mathematics into music.
It runs entirely in the browser, so it can be hosted on GitHub Pages with no server and no build step.

**© Albus D Hoang**

## What it does

**Music → math**
- Open a MIDI file (`.mid`, `.midi`, `.kar`, `.rmi`) or sheet music as MusicXML (`.musicxml`, `.xml`, or compressed `.mxl`, as exported by MuseScore, Finale, Sibelius, Dorico or Noteflight). Drag and drop works too.
- Seven ways to draw the music:
  0. **Function graph** (the default): each instrument is a piecewise function on a graph, as in "math functions you can hear" videos. Height is the note in semitones, plucked notes and drums are drawn as y = n + A·e^(−k(x − a)), held notes as y = m + 1.2·sin 40π(x − b), and the formulas with this page's values are shown underneath.
  1. **Sum of sines f(x)**: each sounding note is a sine wave; the bold curve is their sum, with the formula on screen.
  2. **Lissajous curves**: notes drive x and y; simple interval ratios give closed figures.
  3. **Polar roses**: each interval to the lowest note becomes r = cos(kθ) with k = p/q (just-intonation ratio).
  4. **Fourier epicycles**: every note is a rotating circle; the tip traces the path.
  5. **Pitch as a function p(t)**: a scrolling graph of pitch over time, one smooth curve per track.
  6. **Pitch spiral**: angle = note name, radius = octave, chords drawn as polygons (optional circle of fifths).
- A title of your own at the top of the screen (it is also in the video). The credit line “Math & Music © Albus D Hoang” is always shown, centred at the bottom of the picture and in every video; it has no setting. A small watermark “Albus D Hoang” sits at the end of the x axis (or in the bottom-right corner in views without an x axis), also always shown.
- Style controls: colour by pitch, track, gradient or one colour; background and text colour; line width, glow, trail, length, size, motion and detail; formula labels and title; five quick presets.
- Playback with repeat count (1 to 10 times or forever), gap between repeats, speed and volume; per-track show and mute.

**Listening to audio (including YouTube)**
- Open an audio file you have (MP3, WAV, M4A, OGG, FLAC): it plays and the app draws the pitches it hears.
- Listen with the microphone, or (desktop Chrome and Edge) share a browser tab's sound.
- Paste a YouTube link to show the video on the page, then listen to it through tab sharing or the microphone. The app does not download audio from YouTube, because YouTube's terms do not allow it.
- On iPhone and iPad a web page cannot capture another app's sound, so play the video on another device or a speaker and use the microphone (in Safari).
- The notes it finds are a rough guide (the strongest pitches in the spectrum), and can be saved as MIDI.

**Reel view**
- "Reel view" shows only the picture, as large as the screen allows; tap it to play or pause. Good for screen-recording on a phone or presenting.

**Song library**
- 1,564 songs in eight groups. Search by title, composer or song set (accents optional).
- 103 short songs: children's songs, holiday and celebration, folk songs of the world, hymns and patriotic songs, national anthems, classical themes, and marches, dances and ragtime. The national anthems and their copyright basis are listed in `songs/ANTHEMS-SOURCES.md`.
- 1,461 art songs of the 19th and early 20th century (voice and piano, full scores) by 143 composers, from Schubert, Schumann, Brahms and Fanny Hensel to Fauré and Mahler. They come from the [OpenScore Lieder Corpus](https://musescore.com/openscore-lieder-corpus), released under CC0 1.0 (`songs/LICENSE-OpenScore-Lieder-CC0.txt`). The notes are included; the lyrics are not. All composers died in 1955 or earlier. Where a score has no metronome mark, it plays at 120 BPM.
- The art songs sit in `songs/` as a small index plus 35 packs of about 40 songs, so a pack downloads only when you pick a song from it.
- Every song is public domain: traditional, or composed before 1929. They are written out note by note in `js/library.js` (melodies and well-known openings, not full scores). An optional simple accompaniment picks one chord per bar to fit the melody.

**Export**
- Records the animation as a video (MP4 where the browser supports it, otherwise WebM), with sound, in phone 3:4 (the default) or 4:3, 9:16, 4:5, 1:1 or 16:9 at 720p, 1080p or 1440p, 30 or 60 fps. Recording runs in real time and includes every repeat.
- Saves the current frame as PNG and the current music as a MIDI file (so it also converts MusicXML to MIDI).

**A function you can hear**
- Type any function y = f(x) and a range for x (for example `sin(x) + sin(3*x)/3` from 0 to `4*pi`). The app samples it into notes, where higher y means a higher note, either snapped to a scale or at exact pitch with smooth slides.
- The "Your function y = f(x)" view draws the curve with a dot that moves along it as each note plays. Play it, record it as video or save it as MIDI.

**Numbers → music**
- Type any list of numbers, or pick a sequence: digits of π, e, √2 and φ (computed exactly), Fibonacci, primes, a Collatz path, triangular and square numbers, the Recamán sequence, or your own formula f(n).
- **Suggest music** looks at the sequence (digits, fast-growing, widely spread) and offers three versions (Calm, Bright, Mysterious), each with a short explanation of the mapping. Play and watch any of them, or save it as `.mid`.
- Fine-tune: scale (10 scales), key, number-to-note mapping (scale step, remainder mod scale, stretch min…max, up/down steps), rhythm (even, odd = long, a repeating pattern), note length, tempo, octave range, harmony (drone, chords, bass line), and 0 = rest.

## Put it on GitHub Pages

1. Create a repository and upload every file in this folder (keep the `css`, `js`, `samples` and `songs` folders).
2. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. After a minute the app is live at `https://<user>.github.io/<repository>/`.

To try it on your own computer, run a small local server in this folder (for example `python3 -m http.server`) and open `http://localhost:8000`.

## Files

- `index.html`, `css/style.css`: the page.
- `js/midi.js`: MIDI reader and writer. `js/musicxml.js` and `js/zip.js`: MusicXML and `.mxl` reader.
- `js/audio.js`: Web Audio synthesizer and transport. `js/visuals.js`: the six drawing modes.
- `js/library.js`: the 100 short songs and their accompaniment maker.
- `songs/`: the OpenScore Lieder index (`lieder-index.json`), its 35 song packs and the CC0 licence.
- `js/numbers.js`: number sequences, mappings and suggestions. `js/live.js`: listening to audio files, the microphone or a shared tab. `js/app.js`: page wiring.
- `samples/`: Ode to Joy (Beethoven, public domain) as MusicXML and MIDI for testing.

## Notes and limits

- MusicXML repeats are played once (not expanded) and grace notes are skipped.
- Video recording uses the browser's MediaRecorder: Chrome, Edge and Safari can save MP4; Firefox saves WebM. Keep the tab in front while recording.
- No files are uploaded anywhere; everything stays in the browser.

## Credits and licence

© Albus D Hoang. The app's code is under the MIT licence (see `LICENSE`).

Live site: https://anhduchoang.github.io/Numerophone/

Art-song scores: OpenScore Lieder Corpus, https://musescore.com/openscore-lieder-corpus (CC0 1.0). Thanks to OpenScore and its volunteers.

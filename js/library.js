/* Song library: public-domain melodies (traditional tunes and works composed before 1929),
   written out note by note for the Numerophone · © Albus D Hoang.
   Notation: NOTE:beats (beats in quarter notes, default 1), r = rest, chords with +, e.g. C4+E4:2.
   Fields: title, composer or origin, group, tempo (quarter notes per minute), time signature,
   key (for the automatic accompaniment), pickup beats, melody, optional bass line. */
var MMV = window.MMV || (window.MMV = {});

MMV.LIBRARY = (function () {
  'use strict';
  var KIDS = 'Children’s songs', HOLI = 'Holiday and celebration', FOLK = 'Folk songs of the world', HYMN = 'Hymns and patriotic songs', CLAS = 'Classical themes', DANCE = 'Marches, dances and ragtime', ANTH = 'National anthems';
  function rep(s, n) { var o = []; for (var i = 0; i < n; i++) o.push(s); return o.join(' '); }
  function arp(notes, times, dur) { return rep(notes.split(' ').map(function (n) { return n + ':' + dur; }).join(' '), times); }

  var L = [
    // ---------- Children's songs ----------
    ['Twinkle, Twinkle, Little Star', 'Traditional (France)', KIDS, 100, '4/4', 'C', 0,
      'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2 G4 G4 F4 F4 E4 E4 D4:2 C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2'],
    ['Mary Had a Little Lamb', 'Traditional (USA)', KIDS, 110, '4/4', 'C', 0,
      'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2 E4 G4 G4:2 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4'],
    ['Row, Row, Row Your Boat', 'Traditional', KIDS, 96, '6/8', 'C', 0,
      'C4:1.5 C4:1.5 C4:1 D4:0.5 E4:1.5 E4:1 D4:0.5 E4:1 F4:0.5 G4:3 C5:0.5 C5:0.5 C5:0.5 G4:0.5 G4:0.5 G4:0.5 E4:0.5 E4:0.5 E4:0.5 C4:0.5 C4:0.5 C4:0.5 G4:1 F4:0.5 E4:1 D4:0.5 C4:3'],
    ['Frère Jacques (Are You Sleeping?)', 'Traditional (France)', KIDS, 110, '4/4', 'C', 0,
      'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 C4 G3 C4:2 C4 G3 C4:2'],
    ['London Bridge Is Falling Down', 'Traditional (England)', KIDS, 112, '4/4', 'C', 0,
      'G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2 D4 E4 F4:2 E4 F4 G4:2 G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2 D4:2 G4:2 E4 C4:3'],
    ['Old MacDonald Had a Farm', 'Traditional', KIDS, 120, '4/4', 'G', 0,
      'G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:3 D4 G4 G4 G4 D4 E4 E4 D4:2 B4 B4 A4 A4 G4:4'],
    ['Hot Cross Buns', 'Traditional (England)', KIDS, 110, '4/4', 'C', 0,
      'E4 D4 C4:2 E4 D4 C4:2 C4:0.5 C4:0.5 C4:0.5 C4:0.5 D4:0.5 D4:0.5 D4:0.5 D4:0.5 E4 D4 C4:2'],
    ['Yankee Doodle', 'Traditional (USA)', KIDS, 120, '4/4', 'G', 0,
      'G4:0.5 G4:0.5 A4:0.5 B4:0.5 G4:0.5 B4:0.5 A4:0.5 D4:0.5 G4:0.5 G4:0.5 A4:0.5 B4:0.5 G4 F#4 G4:0.5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 B4:0.5 A4:0.5 G4:0.5 F#4:0.5 D4:0.5 E4:0.5 F#4:0.5 G4 G4'],
    ['Pop! Goes the Weasel', 'Traditional (England)', KIDS, 100, '6/8', 'C', 0,
      'C4:1 C4:0.5 D4:1 D4:0.5 E4:0.5 G4:0.5 E4:0.5 C4:1.5 C4:1 C4:0.5 D4:1 D4:0.5 E4:1.5 C4:1.5 C4:1 C4:0.5 D4:1 D4:0.5 E4:0.5 G4:0.5 E4:0.5 C4:1.5 A4:1.5 D4:1 F4:0.5 E4:1.5 C4:1.5'],
    ['Three Blind Mice', 'Traditional (England)', KIDS, 100, '6/8', 'C', 0,
      'E4:1.5 D4:1.5 C4:3 E4:1.5 D4:1.5 C4:3 G4:1.5 F4:1 F4:0.5 E4:3 G4:1.5 F4:1 F4:0.5 E4:3'],
    ['This Old Man', 'Traditional (England)', KIDS, 116, '4/4', 'C', 0,
      'G4 E4 G4:2 G4 E4 G4:2 A4 G4 F4 E4 D4 E4 F4:2 E4 F4 G4 C4 C4:0.5 C4:0.5 C4 C4:0.5 D4:0.5 E4:0.5 F4:0.5 G4:2 G4 D4 D4 F4 E4 D4 C4:2'],
    ['Skip to My Lou', 'Traditional (USA)', KIDS, 112, '4/4', 'C', 0,
      'E4:0.5 E4:0.5 C4:0.5 C4:0.5 E4:0.5 E4:0.5 G4 D4:0.5 D4:0.5 B3:0.5 B3:0.5 D4:0.5 D4:0.5 F4 E4:0.5 E4:0.5 C4:0.5 C4:0.5 E4:0.5 E4:0.5 G4 D4:0.5 E4:0.5 F4:0.5 E4:0.5 D4 C4'],
    ['Au clair de la lune', 'Traditional (France)', KIDS, 100, '4/4', 'C', 0,
      'C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4 D4 D4 D4 D4 A3:2 A3:2 D4 C4 B3 A3 G3:4 C4 C4 C4 D4 E4:2 D4:2 C4 E4 D4 D4 C4:4'],
    ['Hänschen klein (Lightly Row)', 'Traditional (Germany)', KIDS, 110, '4/4', 'C', 0,
      'G4 E4 E4:2 F4 D4 D4:2 C4 D4 E4 F4 G4 G4 G4:2 G4 E4 E4:2 F4 D4 D4:2 C4 E4 G4 G4 C4:4'],
    ['Alle meine Entchen', 'Traditional (Germany)', KIDS, 112, '4/4', 'C', 0,
      'C4 D4 E4 F4 G4:2 G4:2 A4 A4 A4 A4 G4:4 A4 A4 A4 A4 G4:4 F4 F4 F4 F4 E4:2 E4:2 D4 D4 D4 D4 C4:4'],
    ['Ach, du lieber Augustin', 'Traditional (Austria)', KIDS, 132, '3/4', 'C', 0,
      'G4:1.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 C4 D4 G3 G3 E4 C4 C4 G4:1.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 C4 D4 G3 B3 C4:3'],
    ['Chopsticks', 'Euphemia Allen (1877)', KIDS, 160, '3/4', 'C', 0,
      rep('F4+G4', 6) + ' ' + rep('E4+G4', 6) + ' ' + rep('D4+B4', 6) + ' C4+C5 C4+C5 C4+C5 D4+B4 C4+C5:2'],
    ['For He’s a Jolly Good Fellow', 'Traditional (France and England)', KIDS, 100, '6/8', 'C', 0.5,
      'C4:0.5 E4:1 E4:0.5 E4:0.5 D4:0.5 E4:0.5 F4:1.5 E4:1 E4:0.5 D4:1 D4:0.5 D4:0.5 C4:0.5 D4:0.5 E4:1.5 C4:1 C4:0.5 E4:1 E4:0.5 E4:0.5 D4:0.5 E4:0.5 F4:1.5 A4:1 A4:0.5 G4:1 G4:0.5 F4:0.5 E4:0.5 D4:0.5 C4:2.5'],

    ['Rain, Rain, Go Away', 'Traditional (England)', KIDS, 108, '4/4', 'C', 0,
      'G4 E4 G4:0.5 G4:0.5 E4 G4:0.5 G4:0.5 E4:0.5 A4:0.5 G4:0.5 G4:0.5 E4 G4:0.5 G4:0.5 E4:0.5 E4:0.5 G4:0.5 G4:0.5 E4 G4 E4 G4:0.5 G4:0.5 E4'],
    ['The Itsy Bitsy Spider', 'Traditional (USA)', KIDS, 100, '6/8', 'C', 0.5,
      'G4:0.5 C5:1 C5:0.5 C5:1 D5:0.5 E5:1.5 E5:1 E5:0.5 D5:1 C5:0.5 D5:1 E5:0.5 C5:3 E5:1.5 E5:1 F5:0.5 G5:1.5 G5:1.5 F5:1 E5:0.5 F5:1 G5:0.5 E5:3 C5:1.5 C5:1 D5:0.5 E5:1.5 E5:1.5 D5:1 C5:0.5 D5:1 E5:0.5 C5:2.5'],
    ['Good Morning to All (Happy Birthday melody)', 'Mildred J. Hill and Patty Hill (1893)', KIDS, 100, '3/4', 'C', 1,
      'G4:0.75 G4:0.25 A4 G4 C5 B4:2 G4:0.75 G4:0.25 A4 G4 D5 C5:2 G4:0.75 G4:0.25 G5 E5 C5 B4 A4 F5:0.75 F5:0.25 E5 C5 D5 C5:2'],

    // ---------- Holiday and celebration ----------
    ['Jingle Bells', 'James Lord Pierpont (1857)', HOLI, 120, '4/4', 'G', 0,
      'B4 B4 B4:2 B4 B4 B4:2 B4 D5 G4:1.5 A4:0.5 B4:4 C5 C5 C5:1.5 C5:0.5 C5 B4 B4 B4:0.5 B4:0.5 B4 A4 A4 B4 A4:2 D5:2 B4 B4 B4:2 B4 B4 B4:2 B4 D5 G4:1.5 A4:0.5 B4:4 C5 C5 C5:1.5 C5:0.5 C5 B4 B4 B4:0.5 B4:0.5 D5 D5 C5 A4 G4:4'],
    ['We Wish You a Merry Christmas', 'Traditional (England)', HOLI, 132, '3/4', 'G', 1,
      'D4 G4 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4 C4 E4 A4 A4:0.5 B4:0.5 A4:0.5 G4:0.5 F#4 D4 D4 B4 B4:0.5 C5:0.5 B4:0.5 A4:0.5 G4 E4 D4:0.5 D4:0.5 E4 A4 F#4 G4:2'],
    ['Silent Night', 'Franz Xaver Gruber (1818)', HOLI, 66, '6/8', 'C', 0,
      'G4:1.5 A4:0.5 G4:1 E4:3 G4:1.5 A4:0.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:0.5 A4:1 G4:1.5 A4:0.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:0.5 A4:1 G4:1.5 A4:0.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:0.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:0.5 D4:1 C4:3'],
    ['Deck the Halls', 'Traditional (Wales)', HOLI, 120, '4/4', 'C', 0,
      'G4:1.5 F4:0.5 E4 D4 C4 D4 E4 C4 D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 C4 B3 C4:2 r:2 G4:1.5 F4:0.5 E4 D4 C4 D4 E4 C4 D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 C4 B3 C4:2 r:2 D4:1.5 E4:0.5 F4 D4 E4:1.5 F4:0.5 G4 D4 E4:0.5 F#4:0.5 G4 A4:0.5 B4:0.5 C5 B4 A4 G4:2 r:2 G4:1.5 F4:0.5 E4 D4 C4 D4 E4 C4 A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:1.5 F4:0.5 E4 D4 C4:2'],
    ['Joy to the World', 'Lowell Mason, after Handel (1839)', HOLI, 100, '4/4', 'D', 0,
      'D5:2 C#5:1.5 B4:0.5 A4:3 G4 F#4:2 E4:2 D4:3 A4 B4:3 B4 C#5:3 C#5 D5:4'],
    ['O Christmas Tree (O Tannenbaum)', 'Traditional (Germany)', HOLI, 96, '3/4', 'G', 1,
      'D4 G4:0.75 G4:0.25 G4:1.5 A4:0.5 B4:0.75 B4:0.25 B4:1.5 B4:0.5 A4:0.5 B4:0.5 C5 F#4 A4 G4 D4 G4:0.75 G4:0.25 G4:1.5 A4:0.5 B4:0.75 B4:0.25 B4:1.5 B4:0.5 A4:0.5 B4:0.5 C5 F#4 A4 G4:2'],
    ['Good King Wenceslas', 'Traditional (Piae Cantiones, 1582)', HOLI, 112, '4/4', 'G', 0,
      'G4 G4 G4 A4 G4 G4 D4:2 E4 D4 E4 F#4 G4:2 G4:2 G4 G4 G4 A4 G4 G4 D4:2 E4 D4 E4 F#4 G4:2 G4:2 D5 C5 B4 A4 B4 A4 G4:2 E4 D4 E4 F#4 G4:2 G4:2 D4 D4 E4 F#4 G4 G4 A4:2 D5 C5 B4 A4 G4:2 C5:2 G4:4'],
    ['Hark! The Herald Angels Sing', 'Felix Mendelssohn (1840)', HOLI, 108, '4/4', 'G', 0,
      'D4 G4 G4:1.5 F#4:0.5 G4 B4 B4 A4 D5 D5 D5:1.5 C5:0.5 B4 A4 B4:2 D4 G4 G4:1.5 F#4:0.5 G4 B4 B4 A4 D5 A4 A4:1.5 F#4:0.5 F#4 E4 D4:2'],
    ['Away in a Manger', 'William J. Kirkpatrick (1895)', HOLI, 96, '3/4', 'F', 1,
      'C4 F4 F4 G4:0.5 A4:0.5 F4 F4 A4:0.5 Bb4:0.5 C5 C5 D5 Bb4:2 G4:0.5 A4:0.5 Bb4 Bb4 C5 A4 A4 F4:0.5 A4:0.5 G4 D4 F4 E4:2'],
    ['The First Noel', 'Traditional (England)', HOLI, 108, '3/4', 'D', 1,
      'F#4:0.5 E4:0.5 D4:1.5 E4:0.5 F#4:0.5 G4:0.5 A4:2 B4:0.5 C#5:0.5 D5 C#5 B4 A4:2 B4:0.5 C#5:0.5 D5 C#5 B4 A4 B4 C#5 D5 A4 G4 F#4:2'],
    ['God Rest Ye Merry, Gentlemen', 'Traditional (England)', HOLI, 120, '4/4', 'Em', 1,
      'E4 E4 B4 B4 A4 G4 F#4 E4 D4 E4 F#4 G4 A4 B4:3 E4 E4 B4 B4 A4 G4 F#4 E4 D4 E4 F#4 G4 A4 B4:3 B4 C5 A4 B4 C5 D5 E5 B4 A4 G4 E4 F#4 G4 A4:2 G4 A4 B4:2 C5 B4 B4 A4 G4 F#4 E4:4'],
    ['Auld Lang Syne', 'Traditional (Scotland)', HOLI, 96, '4/4', 'F', 1,
      'C4 F4:1.5 F4:0.5 F4 A4 G4:1.5 F4:0.5 G4 A4:0.5 G4:0.5 F4:1.5 F4:0.5 A4 C5 D5:3 D5 C5:1.5 A4:0.5 A4 F4 G4:1.5 F4:0.5 G4 A4:0.5 G4:0.5 F4:1.5 D4:0.5 D4 C4 F4:3'],
    ['O Come, All Ye Faithful', 'John Francis Wade (18th century)', HOLI, 100, '4/4', 'G', 1,
      'G4 G4:2 D4 G4 A4:2 D4:2 B4 A4 B4 C5 B4:2 A4 G4 G4:2 F#4 E4 F#4 G4 A4 B4 F#4:2 E4:1.5 D4:0.5 D4:4'],
    ['We Three Kings', 'John Henry Hopkins Jr. (1857)', HOLI, 120, '3/4', 'Em', 0,
      'B4:2 A4 G4:2 E4 F#4 G4 F#4 E4:3 B4:2 A4 G4:2 E4 F#4 G4 F#4 E4:3 G4:2 G4 A4:2 A4 B4:2 B4 D5 C5 B4 A4 B4 A4 G4:2 F#4 E4:3'],
    ['Angels We Have Heard on High', 'Traditional (France)', HOLI, 112, '4/4', 'G', 0,
      'B4 B4 B4 D5 D5:1.5 C5:0.5 B4:2 B4 A4 B4 D5 B4:1.5 A4:0.5 G4:2 B4 B4 B4 D5 D5:1.5 C5:0.5 B4:2 B4 A4 B4 D5 B4:1.5 A4:0.5 G4:2 D5 E5:0.5 D5:0.5 C5:0.5 B4:0.5 C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 A4:1.5 D4:0.5 G4 A4 B4 C5 B4:2 A4:2'],

    // ---------- Folk songs of the world ----------
    ['Oh! Susanna', 'Stephen Foster (1848)', FOLK, 120, '4/4', 'C', 1,
      'C4:0.5 D4:0.5 E4 G4 G4:1.5 A4:0.5 G4 E4 C4:1.5 D4:0.5 E4 E4 D4 C4 D4:3 C4:0.5 D4:0.5 E4 G4 G4:1.5 A4:0.5 G4 E4 C4:1.5 D4:0.5 E4 E4 D4 D4 C4:3'],
    ['Camptown Races', 'Stephen Foster (1850)', FOLK, 120, '4/4', 'C', 0,
      'G4:0.5 G4:0.5 E4:0.5 G4:0.5 A4:0.5 G4:0.5 E4 E4:0.5 D4:1.5 E4:0.5 D4:1.5 G4:0.5 G4:0.5 E4:0.5 G4:0.5 A4:0.5 G4:0.5 E4 D4:0.5 E4:0.5 D4 C4:2'],
    ['When the Saints Go Marching In', 'Traditional (USA)', FOLK, 132, '4/4', 'C', 3,
      'C4 E4 F4 G4:4 r C4 E4 F4 G4:4 r C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:4 r E4 E4 D4 C4:3 C4 E4:2 G4:2 G4 F4:3 r E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4'],
    ['Oh My Darling, Clementine', 'Traditional (USA, 1880s)', FOLK, 120, '3/4', 'F', 1,
      'F4:0.5 F4:0.5 F4 C4 A4:0.5 A4:0.5 A4 F4 F4:0.5 A4:0.5 C5:1.5 C5:0.5 Bb4 A4 G4:2 G4:0.5 A4:0.5 Bb4 Bb4 A4 G4 A4 F4:0.5 F4:0.5 A4 G4:1.5 C4:0.5 E4 G4 F4:2'],
    ['My Bonnie Lies over the Ocean', 'Traditional (Scotland)', FOLK, 132, '3/4', 'C', 1,
      'G4 E5 D5 C5 D5 C5 A4 G4 E4:2 r:2 G4 E5 D5 C5 C5 B4 C5 D5:3 r:2 G4 E5 D5 C5 D5 C5 A4 G4 E4:2 r:2 G4 A4 D5 C5 B4 A4 B4 C5:3'],
    ['What Shall We Do with the Drunken Sailor', 'Traditional (sea shanty)', FOLK, 132, '4/4', 'Dm', 0,
      'A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4 D4 F4 A4 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4:0.5 G4 C4 E4 G4 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4:0.5 A4 B4 C5 D5 C5 A4 G4 E4 D4:2 D4:2'],
    ['Aura Lee', 'George R. Poulton (1861)', FOLK, 92, '4/4', 'G', 0,
      'D4 G4 F#4 G4 A4 E4 A4:2 G4 F#4 E4 F#4 G4:4 D4 G4 F#4 G4 A4 E4 A4:2 G4 F#4 E4 F#4 G4:4 B4 B4 B4:2 B4 B4 B4:2 B4 A4 G4 A4 B4:4 B4 B4 C5 B4 A4 E4 A4:2 G4 F#4 B4:1.5 A4:0.5 G4:4'],
    ['Greensleeves', 'Traditional (England, 16th century)', FOLK, 100, '6/8', 'Am', 0.5,
      'A4:0.5 C5:1 D5:0.5 E5:0.75 F5:0.25 E5:0.5 D5:1 B4:0.5 G4:0.75 A4:0.25 B4:0.5 C5:1 A4:0.5 A4:0.75 G#4:0.25 A4:0.5 B4:1 G#4:0.5 E4:1 A4:0.5 C5:1 D5:0.5 E5:0.75 F5:0.25 E5:0.5 D5:1 B4:0.5 G4:0.75 A4:0.25 B4:0.5 C5:0.75 B4:0.25 A4:0.5 G#4:0.75 F#4:0.25 G#4:0.5 A4:2.5'],
    ['Scarborough Fair', 'Traditional (England)', FOLK, 108, '3/4', 'Dm', 0,
      'D4:2 D4 A4:2 A4 E4:1.5 F4:0.5 E4 D4:3 r A4 C5 D5:2 C5 A4 B4 G4 A4:3 r:2 D5 D5:2 D5 C5:2 A4 A4 G4 F4 E4 C4:2 D4:2 A4 G4:2 F4 E4 D4 C4 D4:3'],
    ['Sakura Sakura', 'Traditional (Japan)', FOLK, 80, '4/4', 'Am', 0,
      'A4 A4 B4:2 A4 A4 B4:2 A4 B4 C5 B4 A4 B4:0.5 A4:0.5 F4:2 E4 C4 E4 F4 E4 E4:0.5 C4:0.5 B3:2 A4 B4 C5 A4 B4:0.5 A4:0.5 F4:2 E4 C4 E4 F4 E4 E4:0.5 C4:0.5 B3:2 A4 A4 B4:2 A4 A4 B4:2 E4 F4 B4:0.5 A4:0.5 F4 E4:4'],
    ['Mo Li Hua (Jasmine Flower)', 'Traditional (China)', FOLK, 76, '4/4', 'C', 0,
      'E4 E4:0.5 G4:0.5 A4:0.5 C5:0.5 C5:0.5 A4:0.5 G4 G4:0.5 A4:0.5 G4:2 E4 E4:0.5 G4:0.5 A4:0.5 C5:0.5 C5:0.5 A4:0.5 G4 G4:0.5 A4:0.5 G4:2 G4 G4 G4 E4:0.5 G4:0.5 A4 A4 G4:2 E4 D4:0.5 E4:0.5 G4 E4:0.5 D4:0.5 C4 C4:0.5 D4:0.5 C4:2'],
    ['Korobeiniki (The Peddlers)', 'Traditional (Russia, 1861)', FOLK, 144, '4/4', 'Am', 0,
      'E5 B4:0.5 C5:0.5 D5 C5:0.5 B4:0.5 A4 A4:0.5 C5:0.5 E5 D5:0.5 C5:0.5 B4:1.5 C5:0.5 D5 E5 C5 A4 A4:2 D5:1.5 F5:0.5 A5 G5:0.5 F5:0.5 E5:1.5 C5:0.5 E5 D5:0.5 C5:0.5 B4 B4:0.5 C5:0.5 D5 E5 C5 A4 A4:2'],
    ['Irish Washerwoman', 'Traditional (Ireland)', FOLK, 120, '6/8', 'G', 0,
      'B4:0.5 G4:0.5 G4:0.5 D4:0.5 G4:0.5 G4:0.5 B4:0.5 G4:0.5 B4:0.5 D5:0.5 C5:0.5 B4:0.5 C5:0.5 A4:0.5 A4:0.5 E4:0.5 A4:0.5 A4:0.5 C5:0.5 A4:0.5 C5:0.5 E5:0.5 D5:0.5 C5:0.5 B4:0.5 G4:0.5 G4:0.5 D4:0.5 G4:0.5 G4:0.5 B4:0.5 G4:0.5 B4:0.5 D5:0.5 C5:0.5 B4:0.5 C5:0.5 B4:0.5 C5:0.5 A4:0.5 D5:0.5 C5:0.5 B4:1.5 G4:1.5'],
    ['Romance (Spanish Romance)', 'Anonymous (Spain, 19th century)', FOLK, 72, '3/4', 'Em', 0,
      'B4 B4 B4 B4 A4 G4 G4 F#4 E4 E4 G4 B4 E5 E5 E5 E5 D5 C5 C5 B4 A4 A4 B4 C5 B4 C5 B4 B4 C5 B4 D5 C5 B4 B4 A4 G4 F#4 G4 A4 B4 C5 B4 B4 A4 G4 F#4 G4 A4 E4:3',
      'E3:3 E3:3 E3:3 E3:3 A3:3 A3:3 E3:3 E3:3 B2:3 B2:3 E3:3 E3:3 B2:3 B2:3 B2:3 E3:3'],

    // ---------- Hymns and anthems ----------
    ['Amazing Grace', 'Traditional (New Britain, 1829)', HYMN, 84, '3/4', 'G', 1,
      'D4 G4:2 B4:0.5 G4:0.5 B4:2 A4 G4:2 E4 D4:2 D4 G4:2 B4:0.5 G4:0.5 B4:2 A4 D5:3 r:2 B4 D5:2 B4:0.5 G4:0.5 B4:2 A4 G4:2 E4 D4:2 D4 G4:2 B4:0.5 G4:0.5 B4:2 A4 G4:3'],
    ['Old Hundredth (Doxology)', 'Louis Bourgeois (Genevan Psalter, 1551)', HYMN, 88, '4/4', 'G', 0,
      'G4:2 G4 F#4 E4 D4 G4 A4 B4:2 B4 B4 B4 A4 G4 C5 B4 A4:2 G4 A4 B4 A4 G4 E4 F#4 G4:2 D5 B4 G4 A4 C5 B4 A4 G4:2'],
    ['Germany: Das Lied der Deutschen (Emperor’s Hymn, Gott erhalte)', 'Joseph Haydn (1797)', ANTH, 80, '4/4', 'G', 0,
      'G4:1.5 A4:0.5 B4 A4 C5 B4 A4:0.5 F#4:0.5 G4 E5 D5 C5 B4 A4 B4:0.5 G4:0.5 D5:2 G4:1.5 A4:0.5 B4 A4 C5 B4 A4:0.5 F#4:0.5 G4 E5 D5 C5 B4 A4 B4:0.5 G4:0.5 D5:2'],
    ['America the Beautiful', 'Samuel A. Ward (1882)', HYMN, 100, '4/4', 'C', 1,
      'G4 G4:1.5 E4:0.5 E4 G4 G4:1.5 D4:0.5 D4 E4 F4 G4 A4 B4 G4:3 G4 G4:1.5 E4:0.5 E4 G4 G4:1.5 D4:0.5 D4 D5 C#5 D5 E5 A4 D5:3 G4 E5:1.5 E5:0.5 D5 C5 C5:1.5 B4:0.5 B4 C5 D5 B4 A4 G4 C5:3 C5 C5:1.5 A4:0.5 A4 C5 C5:1.5 G4:0.5 G4 G4 A4 C5 G4 D5 C5:3'],
    ['United Kingdom: God Save the King', 'Traditional (England, published 1745)', ANTH, 84, '3/4', 'G', 0,
      'G4 G4 A4 F#4:1.5 G4:0.5 A4 B4 B4 C5 B4:1.5 A4:0.5 G4 A4 G4 F#4 G4:3 D5 D5 D5 D5:1.5 C5:0.5 B4 C5 C5 C5 C5:1.5 B4:0.5 A4 B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 B4:1.5 C5:0.5 D5 E5:0.5 C5:0.5 B4 A4 G4:3'],
    ['France: La Marseillaise', 'Claude-Joseph Rouget de Lisle (1792)', ANTH, 100, '4/4', 'G', 1,
      'D4:0.75 D4:0.25 G4 G4 A4 A4 D5:1.5 B4:0.5 G4:0.75 G4:0.25 B4:0.75 G4:0.25 E4 C5:2 A4:0.75 F#4:0.25 G4:2 r:2'],
    ['United States: The Star-Spangled Banner', 'John Stafford Smith (c. 1773)', ANTH, 90, '3/4', 'C', 1,
      'G4:0.75 E4:0.25 C4 E4 G4 C5:2 E5:0.75 D5:0.25 C5 E4 F#4 G4:2 G4:0.5 G4:0.5 E5:1.5 D5:0.5 C5 B4:2 A4:0.5 B4:0.5 C5 C5 G4 E4 C4'],
    ['Canada: O Canada', 'Calixa Lavallée (1880)', ANTH, 84, '4/4', 'C', 0,
      'E4:2 G4:1.5 G4:0.5 C4:3 D4 E4 F4 G4 A4 D4:3 r E4:1.5 F#4:0.5 G4 A4 B4 C5 D5:3'],

    // ---------- Classical themes ----------
    ['Für Elise', 'Ludwig van Beethoven (1810)', CLAS, 70, '3/8', 'Am', 0.5,
      'E5:0.25 D#5:0.25 E5:0.25 D#5:0.25 E5:0.25 B4:0.25 D5:0.25 C5:0.25 A4:0.5 r:0.25 C4:0.25 E4:0.25 A4:0.25 B4:0.5 r:0.25 E4:0.25 G#4:0.25 B4:0.25 C5:0.5 r:0.25 E4:0.25 E5:0.25 D#5:0.25 E5:0.25 D#5:0.25 E5:0.25 B4:0.25 D5:0.25 C5:0.25 A4:0.5 r:0.25 C4:0.25 E4:0.25 A4:0.25 B4:0.5 r:0.25 E4:0.25 C5:0.25 B4:0.25 A4:1',
      'r:0.5 A2:0.25 E3:0.25 A3:0.25 r:0.75 E2:0.25 E3:0.25 G#3:0.25 r:0.75 A2:0.25 E3:0.25 A3:0.25 r:1.25 A2:0.25 E3:0.25 A3:0.25 r:0.75 E2:0.25 E3:0.25 G#3:0.25 r:0.75 A2:0.25 E3:0.25 A3:0.25'],
    ['Eine kleine Nachtmusik', 'Wolfgang Amadeus Mozart (1787)', CLAS, 132, '4/4', 'G', 0,
      'G4 r:0.5 D4:0.5 G4 r:0.5 D4:0.5 G4:0.5 D4:0.5 G4:0.5 B4:0.5 D5:2 C5 r:0.5 A4:0.5 C5 r:0.5 A4:0.5 C5:0.5 A4:0.5 F#4:0.5 A4:0.5 D4:2'],
    ['Rondo alla Turca', 'Wolfgang Amadeus Mozart (1783)', CLAS, 120, '2/4', 'Am', 1,
      'B4:0.25 A4:0.25 G#4:0.25 A4:0.25 C5:0.5 r:0.5 D5:0.25 C5:0.25 B4:0.25 C5:0.25 E5:0.5 r:0.5 F5:0.25 E5:0.25 D#5:0.25 E5:0.25 B5:0.25 A5:0.25 G#5:0.25 A5:0.25 B5:0.25 A5:0.25 G#5:0.25 A5:0.25 C6:1 A5:0.5 C6:0.5'],
    ['Symphony No. 40 (first movement)', 'Wolfgang Amadeus Mozart (1788)', CLAS, 112, '4/4', 'Gm', 1,
      'Eb5:0.5 D5:0.5 D5 Eb5:0.5 D5:0.5 D5 Eb5:0.5 D5:0.5 D5 Bb5:2 Bb5:0.5 A5:0.5 G5 G5:0.5 F5:0.5 Eb5 Eb5:0.5 D5:0.5 C5 C5:2 D5:0.5 C5:0.5 C5 D5:0.5 C5:0.5 C5 D5:0.5 C5:0.5 C5 A5:2 A5:0.5 G5:0.5 F#5 F#5:0.5 Eb5:0.5 D5 D5:0.5 C5:0.5 Bb4 Bb4:2'],
    ['Symphony No. 5 (opening)', 'Ludwig van Beethoven (1808)', CLAS, 108, '2/4', 'Cm', 0,
      'r:0.5 G4:0.5 G4:0.5 G4:0.5 Eb4:4 r:0.5 F4:0.5 F4:0.5 F4:0.5 D4:4', 'r:0.5 G2:0.5 G2:0.5 G2:0.5 Eb2:4 r:0.5 F2:0.5 F2:0.5 F2:0.5 D2:4'],
    ['Symphony No. 7 (Allegretto)', 'Ludwig van Beethoven (1812)', CLAS, 76, '2/4', 'Am', 0,
      'E4:1 E4:0.5 E4:0.5 E4:1 E4:1 E4:1 E4:0.5 E4:0.5 F4:1 F4:1 F4:1 F4:0.5 F4:0.5 E4:1 E4:1 E4:1 E4:0.5 E4:0.5 E4:1 E4:1'],
    ['Minuet in G', 'Christian Petzold (c. 1725, Anna Magdalena Notebook)', CLAS, 120, '3/4', 'G', 0,
      'D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 D5 G4 G4 E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 G5 G4 G4 C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 F#4 G4:0.5 A4:0.5 B4:0.5 G4:0.5 A4:3 D5 G4:0.5 A4:0.5 B4:0.5 C5:0.5 D5 G4 G4 E5 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 G5 G4 G4 C5 D5:0.5 C5:0.5 B4:0.5 A4:0.5 B4 C5:0.5 B4:0.5 A4:0.5 G4:0.5 A4 B4:0.5 A4:0.5 G4:0.5 F#4:0.5 G4:3',
      'G3:2 A3 B3:3 C4:3 B3:3 A3:3 G3:3 D4 B3 G3 D4 D3 C4 B3:2 A3 B3 G3 B3 C4:3 B3 C4:0.5 B3:0.5 A3:0.5 G3:0.5 A3:2 F#3 G3:2 B3 C4 D4 D3 G3:2 G2'],
    ['Prelude in C (Well-Tempered Clavier I)', 'Johann Sebastian Bach (1722)', CLAS, 72, '4/4', null, 0,
      arp('C4 E4 G4 C5 E5 G4 C5 E5', 2, 0.25) + ' ' + arp('C4 D4 A4 D5 F5 A4 D5 F5', 2, 0.25) + ' ' + arp('B3 D4 G4 D5 F5 G4 D5 F5', 2, 0.25) + ' ' + arp('C4 E4 G4 C5 E5 G4 C5 E5', 2, 0.25) + ' ' +
      arp('C4 E4 A4 E5 A5 A4 E5 A5', 2, 0.25) + ' ' + arp('C4 D4 F#4 A4 D5 F#4 A4 D5', 2, 0.25) + ' ' + arp('B3 D4 G4 D5 G5 G4 D5 G5', 2, 0.25) + ' ' + arp('B3 C4 E4 G4 C5 E4 G4 C5', 2, 0.25)],
    ['Invention No. 1 in C', 'Johann Sebastian Bach (1723)', CLAS, 80, '4/4', null, 0,
      'r:0.25 C4:0.25 D4:0.25 E4:0.25 F4:0.25 D4:0.25 E4:0.25 C4:0.25 G4:0.5 C5:0.5 B4:0.5 C5:0.5 D5:0.25 G4:0.25 A4:0.25 B4:0.25 C5:0.25 A4:0.25 B4:0.25 G4:0.25 D5:0.5 G5:0.5 F5:0.5 G5:0.5',
      'r:2 r:0.25 C3:0.25 D3:0.25 E3:0.25 F3:0.25 D3:0.25 E3:0.25 C3:0.25 G3:1 G2:1 r:2'],
    ['Cello Suite No. 1 (Prelude)', 'Johann Sebastian Bach (c. 1720)', CLAS, 72, '4/4', null, 0,
      arp('G2 D3 B3 A3 B3 D3 B3 D3', 2, 0.25) + ' ' + arp('G2 E3 C4 B3 C4 E3 C4 E3', 2, 0.25) + ' ' + arp('G2 F#3 C4 B3 C4 F#3 C4 F#3', 2, 0.25) + ' ' + arp('G2 G3 B3 A3 B3 G3 B3 G3', 1, 0.25) + ' ' + arp('G2 G3 B3 A3 B3 G3 B3 F#3', 1, 0.25)],
    ['Toccata and Fugue in D minor (opening)', 'Johann Sebastian Bach (attributed)', CLAS, 60, '4/4', null, 0,
      'A5:0.25 G5:0.25 A5:1.5 r:0.5 G5:0.25 F5:0.25 E5:0.25 D5:0.25 C#5:1 D5:2 r:1 A4:0.25 G4:0.25 A4:1.5 r:0.5 E4:0.25 F4:0.25 C#4:1 D4:2 r:1',
      'A3:0.25 G3:0.25 A3:1.5 r:0.5 G3:0.25 F3:0.25 E3:0.25 D3:0.25 C#3:1 D3:2 r:1 A2:0.25 G2:0.25 A2:1.5 r:0.5 E2:0.25 F2:0.25 C#2:1 D2:2 r:1'],
    ['Jesu, Joy of Man’s Desiring', 'Johann Sebastian Bach (1723)', CLAS, 72, '3/4', 'G', 0,
      ['G4 A4 B4 D5 C5 C5 E5 D5 D5', 'G5 F#5 G5 D5 B4 G4 A4 B4 C5', 'D5 E5 D5 C5 B4 A4 B4 G4 F#4', 'G4 A4 D4 F#4 A4 C5 B4 A4 B4'].join(' ').split(' ').map(function (n) { return n + ':1/3'; }).join(' ') + ' G4:3'],
    ['Canon in D', 'Johann Pachelbel (c. 1690)', CLAS, 66, '4/4', null, 0,
      'r:8 F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:2 C#5:2 B4:2 A4:2 G4:2 F#4:2 G4:2 E4:2',
      rep('D3:2 A2:2 B2:2 F#2:2 G2:2 D2:2 G2:2 A2:2', 3)],
    ['Spring (The Four Seasons)', 'Antonio Vivaldi (1725)', CLAS, 104, '4/4', 'E', 1,
      'E4 G#4 G#4 G#4 F#4:0.5 E4:0.5 B4:2 B4:0.5 A4:0.5 G#4 G#4 G#4 F#4:0.5 E4:0.5 B4:2 B4:0.5 A4:0.5 G#4 A4:0.5 B4:0.5 A4 G#4 F#4:2'],
    ['In the Hall of the Mountain King', 'Edvard Grieg (1875)', CLAS, 120, '4/4', 'Bm', 0,
      'B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4 F4:0.5 C#4:0.5 F4 E4:0.5 C4:0.5 E4 B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:0.5 B4:0.5 A4:0.5 F#4:0.5 D4:0.5 F#4:0.5 A4:2'],
    ['Morning Mood (Peer Gynt)', 'Edvard Grieg (1875)', CLAS, 80, '6/8', 'E', 0,
      'B4:0.5 G#4:0.5 F#4:0.5 E4:0.5 F#4:0.5 G#4:0.5 B4:0.5 G#4:0.5 F#4:0.5 E4:0.5 F#4:0.25 G#4:0.25 F#4:0.25 G#4:0.25 B4:0.5 G#4:0.5 B4:0.5 C#5:0.5 G#4:0.5 C#5:0.5 B4:0.5 G#4:0.5 F#4:0.5 E4:1.5'],
    ['Swan Lake (Scene)', 'Pyotr Ilyich Tchaikovsky (1876)', CLAS, 80, '4/4', 'Bm', 0,
      'F#5:3 B4:0.5 C#5:0.5 D5:0.5 E5:0.5 F#5:1.5 D5:0.5 F#5:1.5 D5:0.5 F#5:1.5 B4:0.5 D5:0.5 B4:0.5 G4:0.5 D5:0.5 B4:4'],
    ['Largo (New World Symphony)', 'Antonín Dvořák (1893)', CLAS, 60, '4/4', 'C', 0,
      'E4:1.5 G4:0.5 G4:2 E4:1.5 D4:0.5 C4:2 D4 E4 G4 E4 D4:4 E4:1.5 G4:0.5 G4:2 E4:1.5 D4:0.5 C4:2 D4 E4 D4 C4 C4:4'],
    ['Humoresque No. 7', 'Antonín Dvořák (1894)', CLAS, 84, '4/4', 'G', 0,
      'G4:0.75 A4:0.25 G4:0.75 A4:0.25 B4:0.75 D5:0.25 E5:0.75 D5:0.25 G5:0.75 F#5:0.25 A5:0.75 G5:0.25 F#5:0.75 A5:0.25 G5:0.75 E5:0.25 D5:0.75 D5:0.25 E5:0.75 D5:0.25 G5:0.75 E5:0.25 D5:0.75 B4:0.25 A4:0.75 B4:0.25 A4:0.75 G4:0.25 A4:2'],
    ['William Tell Overture (finale)', 'Gioachino Rossini (1829)', CLAS, 144, '4/4', 'A', 0,
      'E4:0.25 E4:0.25 E4:0.5 E4:0.25 E4:0.25 E4:0.5 E4:0.25 E4:0.25 A4:0.5 B4:0.5 C#5:0.5 E4:0.25 E4:0.25 E4:0.5 E4:0.25 E4:0.25 A4:0.5 C#5:0.25 C#5:0.25 B4:0.5 G#4:0.5 E4:0.5 E4:0.25 E4:0.25 E4:0.5 E4:0.25 E4:0.25 E4:0.5 E4:0.25 E4:0.25 A4:0.5 B4:0.5 C#5:0.5 A4:0.25 C#5:0.25 E5:1.5 C#5:0.5 A4:1'],
    ['Habanera (Carmen)', 'Georges Bizet (1875)', CLAS, 72, '2/4', 'Dm', 0,
      'D5:0.75 C#5:0.25 C5:0.5 C5:0.5 B4:0.75 Bb4:0.25 A4:0.5 A4:0.5 Ab4:0.75 G4:0.25 F4:0.5 F4:0.25 E4:0.25 F4:1 r:1',
      rep('D3:0.75 A3:0.25 F3:0.5 A3:0.5', 4)],
    ['Toreador Song (Carmen)', 'Georges Bizet (1875)', CLAS, 92, '4/4', 'F', 0,
      'C5:0.75 D5:0.25 C5:0.5 A4:0.5 A4:0.5 A4:0.5 G4:0.5 A4:0.5 Bb4:0.5 A4:1.5 r:2'],
    ['The Blue Danube', 'Johann Strauss II (1866)', CLAS, 160, '3/4', 'D', 1,
      'D4 D4 F#4 A4 A4:3 r A5 A5 r F#5 F#5 D4 D4 F#4 A4 A4:3 r A5 A5 r G5 G5 C#4 C#4 E4 B4 B4:3 r B5 B5 r G5 G5 C#4 C#4 E4 B4 B4:3 r B5 B5 r F#5 F#5 D4 D4 F#4 A4 D5:3'],
    ['Bridal Chorus (Lohengrin)', 'Richard Wagner (1850)', CLAS, 72, '4/4', 'C', 0,
      'G4 C5:0.75 C5:0.25 C5:2 G4 D5:0.75 B4:0.25 C5:2 G4 C5:0.75 F5:0.25 F5:1.5 E5:0.5 D5:0.75 C5:0.25 B4:0.75 C5:0.25 D5:2'],
    ['Gymnopédie No. 1', 'Erik Satie (1888)', CLAS, 70, '3/4', null, 0,
      'r:3 r:3 r:3 r:3 r F#5 A5 G5 F#5 C#5 B4 C#5 D5 A4:3 F#4:3 F#4:3 F#4:3 r F#5 A5 G5 F#5 C#5 B4 C#5 D5 A4:3 C#5:3 F#5:3',
      rep('G2:1 B3+D4+F#4:2 D2:1 A3+C#4+F#4:2', 9)],
    ['Funeral March (Sonata No. 2)', 'Frédéric Chopin (1839)', CLAS, 54, '4/4', 'Bbm', 0,
      'Bb3 Bb3:0.75 Bb3:0.25 Bb3:2 Db4:0.75 C4:0.25 C4:0.75 Bb3:0.25 Bb3:0.75 A3:0.25 Bb3:2',
      'Bb1+F2 Db2+F2 Bb1+F2 Db2+F2 Bb1+F2 Db2+F2 Bb1+F2 Db2+F2'],
    ['Moonlight Sonata (first movement)', 'Ludwig van Beethoven (1801)', CLAS, 56, '4/4', null, 0,
      arp('G#3 C#4 E4', 4, '1/3') + ' ' + arp('G#3 C#4 E4', 4, '1/3') + ' ' + arp('A3 C#4 E4', 2, '1/3') + ' ' + arp('A3 D4 F#4', 2, '1/3') + ' ' + arp('G#3 B#3 F#4', 1, '1/3') + ' ' + arp('G#3 C#4 E4', 1, '1/3') + ' ' + arp('G#3 C#4 D#4', 1, '1/3') + ' ' + arp('F#3 B#3 D#4', 1, '1/3'),
      'C#3+C#2:4 B2+B1:4 A2+A1:2 F#2+F#1:2 G#2+G#1:4'],
    ['Flight of the Bumblebee (opening)', 'Nikolai Rimsky-Korsakov (1900)', CLAS, 132, '4/4', null, 0,
      'E5 D#5 D5 C#5 D5 C#5 C5 B4 C5 B4 Bb4 A4 G#4 G4 F#4 F4 E4 D#4 D4 C#4 C4 C#4 D4 D#4 E4 D#4 D4 C#4 D4 C#4 C4 B3'.split(' ').map(function (n) { return n + ':0.25'; }).join(' ')],
    ['Surprise Symphony (No. 94)', 'Joseph Haydn (1791)', CLAS, 92, '2/4', 'C', 0,
      'C4:0.5 C4:0.5 E4:0.5 E4:0.5 G4:0.5 G4:0.5 E4:1 F4:0.5 F4:0.5 D4:0.5 D4:0.5 B3:0.5 B3:0.5 G3:1 C4:0.5 C4:0.5 E4:0.5 E4:0.5 G4:0.5 G4:0.5 C5:1 r:1 C4+E4+G4+C5:1'],
    ['Promenade (Pictures at an Exhibition)', 'Modest Mussorgsky (1874)', CLAS, 100, '11/4', 'Bb', 0,
      'G4 F4 Bb4 C5:0.5 F5:0.5 D5 C5:0.5 F5:0.5 D5 Bb4 C5 G4 F4'],
    ['Lullaby (Wiegenlied)', 'Johannes Brahms (1868)', CLAS, 84, '3/4', 'F', 1,
      'A4:0.5 A4:0.5 C5:2 A4:0.5 A4:0.5 C5:2 A4:0.5 C5:0.5 F5 E5:1.5 D5:0.5 D5 C5 G4:0.5 A4:0.5 Bb4 G4 G4:0.5 A4:0.5 Bb4:2 G4:0.5 Bb4:0.5 E5:0.5 D5:0.5 C5 E5 F5:3'],
    ['Piano Sonata No. 16 (K. 545)', 'Wolfgang Amadeus Mozart (1788)', CLAS, 120, '4/4', 'C', 0,
      'C5:2 E5 G5 B4:1.5 C5:0.25 D5:0.25 C5:2 A5:2 G5 C6 G5 F5:0.5 E5:0.5 F5 E5:2',
      'C3:0.5 G3:0.5 E3:0.5 G3:0.5 C3:0.5 G3:0.5 E3:0.5 G3:0.5 D3:0.5 G3:0.5 F3:0.5 G3:0.5 C3:0.5 G3:0.5 E3:0.5 G3:0.5 C3:0.5 A3:0.5 F3:0.5 A3:0.5 C3:0.5 G3:0.5 E3:0.5 G3:0.5 B2:0.5 G3:0.5 D3:0.5 G3:0.5 C3:0.5 G3:0.5 E3:0.5 G3:0.5'],
    ['Badinerie (Orchestral Suite No. 2)', 'Johann Sebastian Bach (c. 1738)', CLAS, 96, '2/4', 'Bm', 0,
      'B4:0.5 D5:0.25 B4:0.25 F#4:0.5 B4:0.25 F#4:0.25 D4:0.5 F#4:0.25 D4:0.25 B3:1'],

    ['Nocturne in E-flat (Op. 9 No. 2)', 'Frédéric Chopin (1832)', CLAS, 60, '12/8', 'Eb', 0.5,
      'Bb4:0.5 G5:2 F5:0.5 G5:0.5 F5:1 Eb5:1.5 Bb4:0.5 G5:1 C5:0.5 C6:1 G5:0.5 Bb5:1.5 Ab5:1 G5:0.5 F5:1.5 G5:1 D5:0.5 Eb5:1.5 C5:3'],
    ['Ride of the Valkyries', 'Richard Wagner (1856)', CLAS, 120, '9/8', 'Bm', 0.5,
      'F#4:0.5 B4:0.75 F#4:0.25 B4:0.5 D5:1.5 B4:1.5 D5:0.75 B4:0.25 D5:0.5 F#5:1.5 D5:1.5 F#5:0.75 D5:0.25 F#5:0.5 A5:1.5 A4:1.5 D5:0.75 A4:0.25 D5:0.5 F#5:3'],
    ['Also sprach Zarathustra (sunrise)', 'Richard Strauss (1896)', CLAS, 60, '4/4', null, 0,
      'C4:4 G4:4 C5:4 E5:0.5 Eb5:3.5', 'C2:4 C2:4 C2+G2:4 C2:0.5 G1:0.5 C2:0.5 G1:0.5 C2:0.5 G1:0.5 C2:0.5 G1:0.5'],
    ['The Moldau (Vltava)', 'Bedřich Smetana (1874)', CLAS, 72, '6/8', 'Em', 0.5,
      'E4:0.5 F#4:0.5 G4:0.5 A4:0.5 B4:1.5 B4:1.5 C5:1 C5:0.5 B4:3 A4:1 A4:0.5 G4:1.5 G4:1.5 F#4:1 F#4:0.5 E4:3'],
    ['Gran Vals', 'Francisco Tárrega (1902)', CLAS, 120, '3/4', 'A', 0,
      'E5:0.5 D5:0.5 F#4 G#4 C#5:0.5 B4:0.5 D4 E4 B4:0.5 A4:0.5 C#4 E4 A4:3'],

    // ---------- Marches, dances and ragtime ----------
    ['The Entertainer', 'Scott Joplin (1902)', DANCE, 80, '2/4', 'C', 0.75,
      'D4:0.25 D#4:0.25 E4:0.25 C5:0.5 E4:0.25 C5:0.5 E4:0.25 C5:1.25 C5:0.25 D5:0.25 D#5:0.25 E5:0.25 C5:0.25 D5:0.25 E5:0.5 B4:0.25 D5:0.5 C5:1.5'],
    ['Can-Can (Orpheus in the Underworld)', 'Jacques Offenbach (1858)', DANCE, 120, '2/4', 'C', 0,
      'C4:2 D4:0.25 F4:0.25 E4:0.25 D4:0.25 G4:0.5 G4:0.5 G4:0.25 A4:0.25 E4:0.25 F4:0.25 D4:0.5 D4:0.5 D4:0.25 F4:0.25 E4:0.25 D4:0.25 C4:0.25 C5:0.25 B4:0.25 A4:0.25 G4:0.25 F4:0.25 E4:0.25 D4:0.25 C4:1'],
    // ---------- National anthems (music in the public domain; see songs/ANTHEMS-SOURCES.md) ----------
    ['Japan: Kimigayo', 'Hayashi Hiromori and Oku Yoshiisa, harmonised by Franz Eckert (1880)', ANTH, 100, '4/4', null, 0,
      'D4:2 C4:2 D4:2 E4:2 G4:2 E4:2 D4:4 E4:2 G4:2 A4 G4 A4:2 D5:2 B4:2 A4:2 G4:2 E4:2 G4:2 A4:4 D5:2 C5:2 D5:4 E4:2 G4:2 A4:2 G4:2 E4 G4:3 D4:4 A4:2 C5:2 D5:4 C5:2 D5:2 A4 G4 A4:2 G4:2 A4 G4 E4:2 D4:4'],
    ['Israel: Hatikvah (first section)', 'Samuel Cohen, after a folk melody (1888)', ANTH, 76, '4/4', 'Dm', 0,
      'D4 E4 F4 G4 A4:2 A4:2 Bb4 A4 Bb4 D5 A4:4 G4:2 G4 G4 F4:2 F4:2 E4 D4 E4 F4 D4:4 D4 E4 F4 G4 A4:2 A4:2 Bb4 A4 Bb4 D5 A4:4 G4:2 G4 G4 F4:2 F4:2 E4 D4 E4 F4 D4:4'],
    ['European Union: Anthem of Europe (Ode to Joy)', 'Ludwig van Beethoven (1824)', ANTH, 108, '4/4', 'D', 0,
      'F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 F#4:1.5 E4:0.5 E4:2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:0.5 D4:2 E4 E4 F#4 D4 E4 F#4:0.5 G4:0.5 F#4 D4 E4 F#4:0.5 G4:0.5 F#4 E4 D4 E4 A3:2 F#4 F#4 G4 A4 A4 G4 F#4 E4 D4 D4 E4 F#4 E4:1.5 D4:0.5 D4:2'],
    ['Taps', 'Daniel Butterfield (1862)', DANCE, 60, '4/4', 'C', 1,
      'G4:0.75 G4:0.25 C5:3 G4:0.75 C5:0.25 E5:3 G4:0.5 C5:0.5 E5 G4:0.5 C5:0.5 E5 G4:0.5 C5:0.5 E5:3 C5:0.75 E5:0.25 G5:3 E5 C5 G4:2 G4:0.75 G4:0.25 C5:4'],
    ['Westminster Quarters (clock chimes)', 'Traditional (Cambridge, 1793)', DANCE, 72, '4/4', null, 0,
      'G#4 F#4 E4 B3:2 r:3 E4 G#4 F#4 B3:2 r:3 E4 F#4 G#4 E4:2 r:3 G#4 E4 F#4 B3:2 r:3 B3 F#4 G#4 E4:2 r:3 E3:2 r:2 E3:2 r:2 E3:4']
  ];

  return L.map(function (r, i) {
    return { id: i, title: r[0], by: r[1], group: r[2], bpm: r[3], ts: r[4].split('/').map(Number), key: r[5], up: r[6] || 0, mel: r[7], bass: r[8] || null };
  });
})();

/* Build a playable song from a library entry, with an optional simple accompaniment
   (one chord per bar chosen from the key's main chords to fit the melody). */
MMV.librarySong = (function () {
  'use strict';
  var STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function noteNum(nm) {
    var m = /^([A-G])(#|b)?(-?\d)$/.exec(nm);
    if (!m) throw new Error('Bad note ' + nm);
    return 12 * (+m[3] + 1) + STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function dur(x) {
    if (x == null || x === '') return 1;
    if (x.indexOf('/') > 0) { var p = x.split('/'); return +p[0] / +p[1]; }
    return parseFloat(x);
  }
  function parse(str, beat, track, ch, vel) {
    var t = 0, out = [];
    str.trim().split(/\s+/).forEach(function (tok) {
      var p = tok.split(':'), len = dur(p[1]);
      if (p[0] !== 'r') p[0].split('+').forEach(function (nm) { out.push({ q: t, dq: len, midi: noteNum(nm), vel: vel, track: track, ch: ch }); });
      t += len;
    });
    return { notes: out, total: t };
  }
  var MAJ = [[0, [0, 4, 7], 0.15], [5, [5, 9, 0], 0.05], [7, [7, 11, 2], 0.1], [9, [9, 0, 4], 0], [2, [2, 5, 9], -0.05]];
  var MIN = [[0, [0, 3, 7], 0.15], [5, [5, 8, 0], 0.05], [7, [7, 11, 2], 0.1], [8, [8, 0, 3], 0], [3, [3, 7, 10], -0.05]];

  return function (e, withAcc) {
    var beat = 60 / e.bpm;
    var bar = e.ts[0] * 4 / e.ts[1];
    var mel = parse(e.mel, beat, 0, 0, 0.85);
    // complete the last bar
    var over = ((mel.total - e.up) % bar + bar) % bar;
    if (over > 1e-6 && mel.notes.length) { var lastQ = Math.max.apply(null, mel.notes.map(function (n) { return n.q; })); mel.notes.forEach(function (n) { if (n.q === lastQ) n.dq += bar - over; }); mel.total += bar - over; }
    var notes = mel.notes.slice();
    var tracks = [{ name: 'Melody', channel: 0, program: 0, isDrum: false }];
    if (e.bass) {
      var b = parse(e.bass, beat, 1, 1, 0.55);
      notes = notes.concat(b.notes);
      tracks.push({ name: 'Bass', channel: 1, program: 32, isDrum: false });
    } else if (withAcc && e.key) {
      var km = /^([A-G])(#|b)?(m?)$/.exec(e.key);
      var root = STEP[km[1]] + (km[2] === '#' ? 1 : km[2] === 'b' ? -1 : 0), minor = km[3] === 'm';
      var CH = minor ? MIN : MAJ;
      tracks.push({ name: 'Accompaniment', channel: 1, program: 0, isDrum: false });
      var nBars = Math.round((mel.total - e.up) / bar);
      for (var i = 0; i < nBars; i++) {
        var b0 = e.up + i * bar, b1 = b0 + bar, w = {};
        mel.notes.forEach(function (n) {
          var o = Math.min(b1, n.q + n.dq) - Math.max(b0, n.q);
          if (o > 0) { var pc = ((n.midi - root) % 12 + 12) % 12; w[pc] = (w[pc] || 0) + o * (n.q >= b0 - 1e-6 && Math.abs(n.q - b0) < 1e-6 ? 1.5 : 1); }
        });
        var best = CH[0], bestS = -1e9;
        CH.forEach(function (c) { var sc = c[2] + c[1].reduce(function (s, pc) { return s + (w[pc] || 0); }, 0); if (sc > bestS) { bestS = sc; best = c; } });
        if (i === nBars - 1) best = CH[0];
        var r = 40 + ((root + best[0] - 4) % 12 + 12) % 12; // E2..Eb3
        var fifth = r + (best[1][2] - best[1][0] + 12) % 12;
        var third = r + (best[1][1] - best[1][0] + 12) % 12;
        var add = function (q, dq, m, v) { notes.push({ q: q, dq: dq, midi: m, vel: v, track: 1, ch: 1 }); };
        if (e.ts[0] === 3 && e.ts[1] === 4) { add(b0, 1, r, 0.55); [1, 2].forEach(function (k) { add(b0 + k, 0.9, third + 12, 0.38); add(b0 + k, 0.9, fifth + 12, 0.38); }); }
        else if (Math.abs(bar - 4) < 1e-6) { add(b0, 2, r, 0.55); add(b0, 2, third + 12, 0.35); add(b0 + 2, 2, fifth, 0.5); add(b0 + 2, 2, third + 12, 0.35); }
        else if (Math.abs(bar - 3) < 1e-6) { add(b0, 1.5, r, 0.55); add(b0 + 1.5, 1.5, fifth, 0.5); }
        else if (Math.abs(bar - 2) < 1e-6) { add(b0, 1, r, 0.55); add(b0 + 1, 1, fifth, 0.5); }
        else add(b0, bar, r, 0.55);
      }
    }
    var song = { name: e.title, bpm: e.bpm, timeSig: e.ts, tracks: tracks, source: 'library', by: e.by,
      notes: notes.map(function (n) { return { t: n.q * beat, d: Math.max(0.05, n.dq * beat * (n.track === 0 ? 0.92 : 0.96)), midi: n.midi, vel: n.vel, track: n.track, ch: n.ch }; }) };
    return MMV.midi.finish(song);
  };
})();

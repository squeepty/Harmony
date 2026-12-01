// Harmony Premium 1.2 model. Catalog order and displayed spellings follow musicModel.m.
export class Chord {
  constructor(
    readonly name: string,
    readonly description: string,
    readonly notes: string[],
  ) {}
}
export class Scale {
  constructor(
    readonly name: string,
    readonly description: string,
    readonly notes: string[],
  ) {}
}
export class Tuning {
  constructor(
    readonly name: string,
    readonly description: string,
    readonly notes: string[],
  ) {}
}
export class Key {
  constructor(readonly name: string) {}
}
// Offsets run from the lowest string to the highest. The base identifies the string that carries the root.
export class Position {
  constructor(
    readonly name: string,
    readonly offsets: string[] | null,
    readonly base: string | null,
  ) {}
}
export class MusicModel {
  readonly majorPositions = [
    new Position("-- no position selected --", null, null),
    new Position("A like moveable", ["0", "0", "2", "2", "2", "0"], "1"),
    new Position("E like moveable", ["0", "2", "2", "1", "0", "0"], "0"),
  ];
  readonly minorPositions = [
    new Position("-- no position selected --", null, null),
    new Position("A like moveable", ["0", "0", "2", "2", "1", "0"], "1"),
    new Position("E like moveable", ["0", "2", "2", "0", "0", "0"], "0"),
  ];
  readonly chords = [
    new Chord("Major", "(1 3 5)", ["1", "3", "5"]),
    new Chord("Major 6", "(1 3 5 6)", ["1", "3", "5", "6"]),
    new Chord("Major 7", "(1 3 5 7)", ["1", "3", "5", "7"]),
    new Chord("Minor", "(1 3b 5)", ["1", "3b", "5"]),
    new Chord("Minor 7", "(1 3b 5 7b)", ["1", "3b", "5", "7b"]),
    new Chord("Minor 7 flat 5", "(1 3b 4# 7b)", ["1", "3b", "4#", "7b"]),
    new Chord("Minor 6", "(1 3b 5 6)", ["1", "3b", "5", "6"]),
    new Chord("Minor/Major 7", "(1 3b 5 7)", ["1", "3b", "5", "7"]),
    new Chord("Suspended 2", "(1 2 5)", ["1", "2", "5"]),
    new Chord("Suspended 4", "(1 4 5)", ["1", "4", "5"]),
    new Chord("Diminished", "(1 3b 4#)", ["1", "3b", "4#"]),
    new Chord("Diminished 7", "(1 3b 4# 7bb)", ["1", "3b", "4#", "6"]),
    new Chord("Augmented", "(1 3 5#)", ["1", "3", "5#"]),
    new Chord("Augmented 7", "(1 3 5# 7b)", ["1", "3", "5#", "7b"]),
    new Chord("Dominant 7", "(1 3 5 7b)", ["1", "3", "5", "7b"]),
    new Chord("Dominant 7 flat 5", "(1 3 4# 7b)", ["1", "3", "4#", "7b"]),
    new Chord("Dominant 7 Suspended 4", "(1 4 5 7b)", ["1", "4", "5", "7b"]),
    new Chord("5th", "(1 5)", ["1", "5"]),
  ];
  readonly scales = [
    new Scale("Major", "(1 2 3 4 5 6 7)", ["1", "2", "3", "4", "5", "6", "7"]),
    new Scale("Minor", "(1 2 3b 4 5 5# 7b)", ["1", "2", "3b", "4", "5", "5#", "7b"]),
    new Scale("Major Pentatonic", "(1 2 3 5 6)", ["1", "2", "3", "5", "6"]),
    new Scale("Minor Pentatonic", "(1 3b 4 5 7b)", ["1", "3b", "4", "5", "7b"]),
    new Scale("Harmonic Minor", "(1 2 3b 4 5 5# 7)", ["1", "2", "3b", "4", "5", "5#", "7"]),
    new Scale("Melodic Minor ", "(1 2 3b 4 5 6 7)", ["1", "2", "3b", "4", "5", "6", "7"]),
    new Scale("Blues", "(1 3b 4 4# 5 7b)", ["1", "3b", "4", "4#", "5", "7b"]),
    new Scale("Dorian", "(1 2 3b 4 5 6 7b)", ["1", "2", "3b", "4", "5", "6", "7b"]),
    new Scale("Phrygian", "(1 1# 3b 4 5 5# 7b)", ["1", "1#", "3b", "4", "5", "5#", "7b"]),
    new Scale("Lydian", "(1 2 3 4# 5 6 7)", ["1", "2", "3", "4#", "5", "6", "7"]),
    new Scale("Mixolydian", "(1 2 3 4 5 6 7b)", ["1", "2", "3", "4", "5", "6", "7b"]),
    new Scale("Aeolian", "(1 2 3b 4 5 5# 7b)", ["1", "2", "3b", "4", "5", "5#", "7b"]),
    new Scale("Locrian", "(1 1# 3b 4 4# 5# 7b)", ["1", "1#", "3b", "4", "4#", "5#", "7b"]),
    new Scale("Whole Tone", "(1 2 3 4# 5# 7b)", ["1", "2", "3", "4#", "5#", "7b"]),
    new Scale("Whole-Half Diminished", "(1 2 3b 4 4# 5# 6 7)", [
      "1",
      "2",
      "3b",
      "4",
      "4#",
      "5#",
      "6",
      "7",
    ]),
    new Scale("Half-Whole Diminished", "(1 1# 3b 3 4# 5 6 7b)", [
      "1",
      "1#",
      "3b",
      "3",
      "4#",
      "5",
      "6",
      "7b",
    ]),
  ];
  readonly tunings = [
    new Tuning("Standard", "E A D G B E", ["E", "A", "D", "G", "B", "E"]),
    new Tuning("Drop D", "D A D G B E", ["D", "A", "D", "G", "B", "E"]),
    new Tuning("D Modal", "D A D G A D", ["D", "A", "D", "G", "A", "D"]),
    new Tuning("Open G", "D G D G B D", ["D", "G", "D", "G", "B", "D"]),
    new Tuning("Open Gm", "D G D G Bb D", ["D", "G", "D", "G", "Bb", "D"]),
    new Tuning("E Modal", "E A D E A E", ["E", "A", "D", "E", "A", "E"]),
    new Tuning("Open G (C bass)", "C G D G B D", ["C", "G", "D", "G", "B", "D"]),
    new Tuning("Open D", "D A D F# A D", ["D", "A", "D", "F#", "A", "D"]),
    new Tuning("Open Dm", "D A D F A D", ["D", "A", "D", "F", "A", "D"]),
    new Tuning("Open Dm (C bass)", "C A D F A D", ["C", "A", "D", "F", "A", "D"]),
    new Tuning("Open E", "E B E G# B E", ["E", "B", "E", "G#", "B", "E"]),
    new Tuning("Open A", "E A E A C# E", ["E", "A", "E", "A", "C#", "E"]),
    new Tuning("Lute", "E A D F# B E", ["E", "A", "D", "F#", "B", "E"]),
    new Tuning("Blues", "E A D G C F", ["E", "A", "D", "G", "C", "F"]),
  ];
  readonly keys = [
    new Key("C"),
    new Key("C#"),
    new Key("D"),
    new Key("Eb"),
    new Key("E"),
    new Key("F"),
    new Key("F#"),
    new Key("G"),
    new Key("G#"),
    new Key("A"),
    new Key("Bb"),
    new Key("B"),
  ];
  readonly capos = ["none", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];
  // Pitch arithmetic counts from A, while the keyboard display orders pitch classes from C.
  readonly internalToSymbol = ["A", "Bb", "B", "C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#"];
  readonly orderedSymbol = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
  readonly addNote = [
    "___R___",
    "-9",
    "add9",
    "add3",
    "___3___",
    "sus4",
    "flat5",
    "___5___",
    "aug5",
    "6",
    "maj7",
    "dom7",
  ];
  readonly views = ["Notes", "Intervals", "Plain"];
  readonly halftoneToPosition = ["1", "1#", "2", "3b", "3", "4", "4#", "5", "5#", "6", "7b", "7"];
  readonly symbolToInternal: Record<string, number> = {
    A: 0,
    Bb: 1,
    B: 2,
    C: 3,
    "C#": 4,
    D: 5,
    Eb: 6,
    E: 7,
    F: 8,
    "F#": 9,
    G: 10,
    "G#": 11,
  };
  readonly symbolToOrder: Record<string, number> = {
    A: 12,
    Bb: 13,
    B: 14,
    C: 3,
    "C#": 4,
    D: 5,
    Eb: 6,
    E: 7,
    F: 8,
    "F#": 9,
    G: 10,
    "G#": 11,
  };
  readonly symbolToMidi: Record<string, number> = {
    A: 57,
    Bb: 58,
    B: 59,
    C: 48,
    "C#": 49,
    D: 50,
    Eb: 51,
    E: 52,
    F: 53,
    "F#": 54,
    G: 55,
    "G#": 56,
  };
  // Interval labels are scale degrees relative to the root. Their values count frets above it.
  readonly positionToHalftone: Record<string, number> = {
    "1": 0,
    "1#": 1,
    "2": 2,
    "3b": 3,
    "3": 4,
    "4": 5,
    "4#": 6,
    "5": 7,
    "5#": 8,
    "6": 9,
    "7b": 10,
    "7": 11,
  };
}

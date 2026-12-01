import type { Chord, MusicModel, Position } from "./musicModel.js";

export function noteOnString(music: MusicModel, tuning: number, string: number, fret: number) {
  const open = music.tunings[tuning].notes[string];
  return music.internalToSymbol[(music.symbolToInternal[open] + fret) % 12];
}
export function chordPositions(music: MusicModel, kind: string, chord: Chord) {
  if (kind !== "chord") return [];
  if (chord.name === "Major") return music.majorPositions;
  if (chord.name === "Minor") return music.minorPositions;
  return [];
}
export function positionFrets(
  music: MusicModel,
  tuning: number,
  keyName: string,
  entry: Chord,
  capo: number,
  position?: Position,
) {
  if (!position?.offsets || position.base === null) return;
  const bass = Number(position.base);
  const key = music.symbolToInternal[keyName];
  const open = music.symbolToInternal[noteOnString(music, tuning, bass, 0)];
  // Choose the first occurrence of the root on the base string at or above the capo.
  const root = capo + ((key - open - capo + 24) % 12);
  const frets = position.offsets.map((offset, string) =>
    string < bass ? -1 : root + Number(offset),
  );
  if (frets.some((fret) => fret >= 12)) return;
  // An alternate tuning can change the pitches under the same shape. Check the full set before offering it.
  const pitches = new Set(
    frets.flatMap((fret, string) => (fret < 0 ? [] : [noteOnString(music, tuning, string, fret)])),
  );
  const chord = entry.notes.map(
    (interval) => music.internalToSymbol[(key + music.positionToHalftone[interval]) % 12],
  );
  if (pitches.size === chord.length && chord.every((note) => pitches.has(note))) return frets;
}

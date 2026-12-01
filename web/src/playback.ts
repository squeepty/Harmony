import { Chord, MusicModel } from "./musicModel.js";

export interface Playback {
  play(samples: readonly string[]): Promise<void>;
  stop(): void;
}

// Strum.m selects the higher sample bank after the first octave crossing.
export function strumSamples(music: MusicModel, chord: Chord, key: string): string[] {
  let highest = -1;
  let upper = false;
  return chord.notes.map((interval) => {
    const pitch = (music.symbolToInternal[key] + music.positionToHalftone[interval]) % 12;
    const symbol = music.internalToSymbol[pitch];
    const order = music.symbolToOrder[symbol];
    // Once the ascending phrase wraps past B, use the “+” recordings for the remaining tones.
    if (order < highest) upper = true;
    highest = Math.max(highest, order);
    return symbol + (upper ? "+" : "");
  });
}

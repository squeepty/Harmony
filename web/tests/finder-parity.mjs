import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { MusicModel } from "../dist/js/musicModel.js";
import { ChordFinder } from "../dist/js/chordFinder.js";

const music = new MusicModel();
const finder = new ChordFinder(music);
const hash = createHash("sha256");
// Reference digest from running Premium 1.2 chordFinder.m over the same inputs.
// Includes every root, name, interval string, and the original whitespace.
for (let mask = 1; mask < 4096; mask++) {
  const notes = music.orderedSymbol.filter((_, i) => mask & (1 << i));
  hash.update(JSON.stringify(finder.findChords(notes)) + "\n");
}
assert.equal(hash.digest("hex"), "43215dea42612f916a09d9b1273217f696823d8aa9465f812522654f0ef7d4d4");
console.log("Finder matches the Objective-C reference for all 4,095 pitch-class subsets.");

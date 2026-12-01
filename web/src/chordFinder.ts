import { MusicModel } from "./musicModel.js";

// Keep the original parallel result arrays and visit candidate roots in input order.
export class ChordFinder {
  constructor(readonly music: MusicModel) {}

  findChords(inChord: string[]): [string[], string[], string[]] {
    const roots: string[] = [],
      names: string[] = [],
      intervals: string[] = [];
    for (const [rootIndex, root] of inChord.entries()) {
      // Each root gets its own copy. Marking a tone "done" consumes that occurrence for this reading.
      const workingChordCopy = [...inChord];
      const currentKeyReference = this.music.symbolToInternal[root];
      const find = (position: string) =>
        workingChordCopy.indexOf(
          this.music.internalToSymbol[
            (currentKeyReference + this.music.positionToHalftone[position]) % 12
          ],
        );
      workingChordCopy[rootIndex] = "done";
      let chordFoundInterval = "1 ",
        chordFoundPrefix = "",
        chordFoundSuffix = "";
      let pos: number;
      // Try the major third first, then the minor third. Without either, look for a suspension or an open fifth.
      if ((pos = find("3")) !== -1) {
        workingChordCopy[pos] = "done";
        chordFoundInterval += "3 ";
        if ((pos = find("5")) !== -1) {
          workingChordCopy[pos] = "done";
          chordFoundInterval += "5 ";
        } else {
          if (find("4#") === -1 && find("5#") === -1) {
            chordFoundSuffix += "(no5) ";
          }
        }
        if ((pos = find("6")) !== -1) {
          workingChordCopy[pos] = "done";
          chordFoundInterval += "6 ";
          if ((pos = find("7b")) !== -1) {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "13 ";
            chordFoundPrefix = "13";
          } else {
            chordFoundPrefix = "6";
          }
        } else {
          if ((pos = find("7")) !== -1) {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "7 ";
            chordFoundPrefix = "M7";
          } else if ((pos = find("7b")) !== -1) {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "7b ";
            chordFoundPrefix = "7";
          } else if ((pos = find("5#")) !== -1) {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "5# ";
            chordFoundPrefix = "aug";
          }
        }
      } else if ((pos = find("3b")) !== -1) {
        workingChordCopy[pos] = "done";
        chordFoundInterval += "3b ";
        chordFoundPrefix = "m";
        if ((pos = find("5")) !== -1) {
          workingChordCopy[pos] = "done";
          chordFoundInterval += "5 ";
          if ((pos = find("6")) !== -1) {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "6 ";
            chordFoundPrefix = "min6";
          } else if ((pos = find("7b")) !== -1) {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "7b ";
            chordFoundPrefix = "min7";
          }
        } else {
          if ((pos = find("4#")) !== -1) {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "4# ";
            if ((pos = find("6")) !== -1) {
              workingChordCopy[pos] = "done";
              chordFoundInterval += "6 ";
              chordFoundPrefix = "dim7";
            } else {
              chordFoundPrefix = "dim";
            }
          } else {
            if (find("4#") === -1 && find("5#") === -1) {
              chordFoundSuffix += "(no5) ";
            }
          }
        }
      } else {
        if ((pos = find("4")) !== -1) {
          workingChordCopy[pos] = "done";
          chordFoundInterval += "4 ";
          chordFoundPrefix = "sus4";
          if ((pos = find("5")) === -1) {
            if (find("4#") === -1 && find("5#") === -1) {
              chordFoundSuffix += "(no5) ";
            }
          } else {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "5 ";
          }
        } else if ((pos = find("2")) !== -1) {
          workingChordCopy[pos] = "done";
          chordFoundInterval += "2 ";
          chordFoundPrefix = "sus2";
          if ((pos = find("5")) === -1) {
            if (find("4#") === -1 && find("5#") === -1) {
              chordFoundSuffix += "(no5) ";
            }
          } else {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "5 ";
          }
        } else {
          if ((pos = find("5")) !== -1) {
            workingChordCopy[pos] = "done";
            chordFoundInterval += "5 ";
            chordFoundPrefix = "5th";
          } else {
            if (find("4#") === -1 && find("5#") === -1) {
              chordFoundSuffix += "(no3) (no5) ";
            } else {
              chordFoundSuffix += "(no3) ";
            }
          }
        }
      }
      // Any tones left after the main quality decision contribute both a name modifier and an interval label.
      let middleNotes = "";
      for (const note of workingChordCopy) {
        if (note === "done") continue;
        const p = (this.music.symbolToInternal[note] - currentKeyReference + 12) % 12;
        middleNotes += this.music.addNote[p] + " ";
        chordFoundInterval += this.music.halftoneToPosition[p] + " ";
      }
      roots.push(root);
      names.push(chordFoundPrefix + " " + middleNotes + chordFoundSuffix);
      intervals.push(chordFoundInterval);
    }
    return [roots, names, intervals];
  }
}

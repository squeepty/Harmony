# Four notes, two names

Play C, E and G together, then add an A on top. You can hear the A as a little extra color in a C major chord. Keep those four notes ringing and hum a low A underneath. Now the C sounds like the minor third of an A chord. Both names fit under the same fingers: **C6** and **A minor 7**.

That ambiguity is a good way into Harmony’s chord finder. Its original Objective-C logic survives in the TypeScript version, right down to a little word it leaves behind whenever it recognizes a note. [Read the chord finder](web/src/chordFinder.ts).

## Give each note a turn

For the input `["C", "E", "G", "A"]`, the finder first asks what the notes would mean if C were the root. It then gives E, G and A the same hearing, in the order they arrived. Each candidate gets a fresh copy of the notes. The loop begins like this.

```ts
for (const [rootIndex, root] of inChord.entries()) {
  const workingChordCopy = [...inChord];
  const currentKeyReference = this.music.symbolToInternal[root];
```

A root gives the other notes their jobs. To find the third above C, the code takes C’s internal number, 3, and adds the four semitones of a major third. The resulting 7 is E in Harmony’s numbering. Here’s the whole lookup, including the search for that E among the notes actually played.

```ts
const find = (position: string) => workingChordCopy.indexOf(
  this.music.internalToSymbol[(currentKeyReference + this.music.positionToHalftone[position]) % 12]
);
```

The two numbers called “third” are easy to mix up here. The argument `"3"` means the third *degree* of the scale. The model’s `positionToHalftone` table translates that into a distance of four semitones. The remainder operation, `% 12`, lets the count wrap around the twelve note names. Finally, `indexOf` tells the finder where it found the note, or returns `-1` if it’s missing. [See the interval and note tables](web/src/musicModel.ts).

## Follow the C through the chord

The finder marks C as the root by writing `"done"` over its place in the working copy. It then looks for a major third. Here’s what happens when it finds E.

```ts
if ((pos = find("3")) !== -1) {
  workingChordCopy[pos] = "done";
  chordFoundInterval += "3 ";
```

At that moment the copy reads `["done", "done", "G", "A"]`. The interval record reads `1 3`. Next the finder recognizes G as the fifth and A as the sixth. All four notes are accounted for. A plain major triad needs no quality label in Harmony, so adding that A gives the name its single character, `6`.

The order of those questions matters. A major third gets first say, even in a handful of notes containing both kinds of third. If the major third is missing, the finder tries the minor third. With C, E-flat and G, that route produces `m`. With no third of either kind, it tries a fourth, then a second, then a fifth. That’s how C–F–G earns `sus4`, while the bare C–G earns `5th`. Each answer determines which question comes next.

## What to do with one more note

Try C–E–G again, this time adding D. The major branch recognizes the triad and leaves D sitting in the working copy. After the main decisions, a final pass visits everything still there.

```ts
const p = (this.music.symbolToInternal[note] - currentKeyReference + 12) % 12;
middleNotes += this.music.addNote[p] + " ";
chordFoundInterval += this.music.halftoneToPosition[p] + " ";
```

D lies two semitones above C. At that distance the name table supplies `add9`, while the interval table supplies `2`. The result is **C add9**, with the interval line `1 3 5 2`. A ninth is a second carried up an octave. The finder receives note names without octave numbers, so this label works whether you tucked D next to C or played it high on the first string.

A missing note can leave a mark, too. Give the finder just C and E. With C as root it hears the major third, checks for a perfect or altered fifth, and appends `(no5)`. You can read the result and see exactly how much of the chord you supplied.

## Come back to A

On the last pass through our opening chord, the fresh copy still contains C, E, G and A. This time A is home. C is three semitones above it, so the finder follows the minor branch. E supplies the fifth. G supplies the lowered seventh. Here are the two readings we heard at the start, using the finder’s own labels.

| Root tried | Name beside the root | Intervals found |
| --- | --- | --- |
| C | `6` | `1 3 5 6` |
| A | `min7` | `1 3b 5 7b` |

The function returns three arrays side by side. At any given index you can read the root it tried, the name it assembled and the intervals that led there. E and G get rows of their own as well. The finder gives every candidate a hearing and preserves their input order. Which name belongs on the chord chart? Play the bar before it, sing the bass line, and listen again.

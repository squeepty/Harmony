# How far is it from C to G?

Pluck a string. Now imagine a little bridge you can slide under it. Set the bridge halfway along and pluck the half that can still ring. With the tension held steady, the shorter length vibrates twice as fast. Sing along with each note and you’ll hear the tune leap an octave. If the first note was C, the second is C again.

Move the bridge so that two thirds of the original length can ring. This time the string makes three vibrations in the time it used to make two. Starting on C, you’ve arrived at G. Count the letter names on the way up — C, D, E, F, G — and you have the musician’s name for that distance, a *fifth*.

Here is that pair of notes in Harmony’s music model, in a line carried over from the original Objective-C design. [Read the TypeScript model](web/src/musicModel.ts).

```ts
new Chord("5th", "(1 5)", ["1", "5"])
```

The `1` gives us a place to stand, called the root. The `5` names the note a fifth above it. Choose C as the root and the two notes are C and G. Choose G and they become G and D. That second pair suggests a little experiment. What happens if we keep going?

## A scale made of fifths

Pythagorean tuning builds pitches by repeating the pure fifth, whose frequency ratio is 3/2. Go up a fifth from C to G, then another from G to D. That high D vibrates at 3/2 × 3/2, or 9/4, times the frequency of the original C. Bring D down an octave by halving its frequency and it lands just above C, at 9/8. Two wide leaps have given us the first small step of a melody. [John Baez, *The Mathematics of Tuning Systems*](https://math.ucr.edu/home/baez/tuning_book/).

Take one fifth below C to get F, and five above C to reach B. In the order we discovered them along the chain, the notes read **F → C → G → D → A → E → B**. Bring them into the octave beginning on C and arrange them from low to high. Now sing **C D E F G A B**, then the high C. There’s the major scale.

```ts
new Scale("Major", "(1 2 3 4 5 6 7)", ["1", "2", "3", "4", "5", "6", "7"])
```

The model keeps the order you sing. Its description is for the reader, and its array gives the program the same seven scale degrees. Each degree is a number you can carry into another key. In C, degree 3 is E. Start the scale on G and degree 3 becomes B.

## The note in the middle

A scale gives us a collection of notes from which we can build melodies. It also gives us material for building chords. Take the first, third and fifth degrees of the major scale — C, E and G — and play them together. You have a major triad. Lower its third by one semitone and you have a minor triad.

Play C and G together and let them ring. Slip an E between them. Then lower just that middle note to E-flat and play the three again. Your ear can follow the change of character while the two outside notes hold still. In the catalog, the whole gesture fits in one character.

```ts
new Chord("Major", "(1 3 5)", ["1", "3", "5"])
new Chord("Minor", "(1 3b 5)", ["1", "3b", "5"])
```

Harmony spells a lowered third `3b`. To find it on a guitar, the model needs a distance in frets. Read this array from index zero, moving one place for every fret above the root.

```ts
readonly halftoneToPosition = ["1", "1#", "2", "3b", "3", "4", "4#", "5", "5#", "6", "7b", "7"];
```

The major third sits four frets up, the minor third three, and the fifth seven. The companion lookup, `positionToHalftone`, runs the other way. Given a candidate root, the chord finder can ask “is its third here?” by adding four to the root’s note number and wrapping around after twelve. [Read the chord finder](web/src/chordFinder.ts).

That wraparound marks the point where the string experiment and the software part company. Climb twelve pure fifths and you land a little higher than you would by climbing seven octaves. The tiny gap is called the *Pythagorean comma*. A guitar built for twelve-tone equal temperament divides the octave into twelve equal semitones, making each fifth just narrow enough for the circle to close. Harmony stores positions in that twelve-note circle. The exact frequency of a vibrating string never enters its chord calculation. [John Baez, *The Mathematics of Tuning Systems*](https://math.ucr.edu/home/baez/tuning_book/).

## Six strings, three notes

Two entries in the model let us hear the same major-to-minor change across a whole guitar.

```ts
new Tuning("Open G", "D G D G B D", ["D", "G", "D", "G", "B", "D"])
new Tuning("Open Gm", "D G D G Bb D", ["D", "G", "D", "G", "Bb", "D"])
```

Here *tuning* means the names of the six open strings, from lowest to highest. Strum the first row and you hear G, B and D, with G and D ringing in more than one octave. The lowest string happens to be D. Listen for G as the root and D takes the same role it had on our second leap from G: the fifth.

Now lower the B string one semitone and strum again. Five strings are still ringing at their old pitches. That one moving voice is enough to turn G major into G minor. It’s a small thing to see on the page, a single `b` in an array of six names. On the guitar you can hear it all the way through the chord.

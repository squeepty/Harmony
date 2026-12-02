# A note about Harmony

Open Harmony [classic](https://squeepty.github.io/Harmony/) | [studio](https://squeepty.github.io/Harmony/studio/)

Around 2009, I wanted to learn Objective-C, so I wrote a little iPhone app for finding chords. That little app became Harmony.

I eventually put two versions on the App Store. One was free with ads. The other cost 99 cents. Between them, they paid for my developer license a couple of years running, as best I remember.

For years I thought I’d lost the source code. It turned up again, long after the old project had stopped building in Xcode.

Fun fact for anyone poking around the source code. As corny as they may look, the chord-finding algorithm in [chordFinder.ts](web/src/chordFinder.ts) and the music data model in [musicModel.ts](web/src/musicModel.ts) are literal translations of the Objective-C code I wrote back then, just as I originally designed them. I rebuilt the rest of the web app around those two pieces.

I’m happy to share the original iPhone code, a web replica of the app as it was then, and the modern version you’re using now. Thanks for giving my little chord finder another play.

## Inside Harmony

- [How far is it from C to G?](INTRO.md) starts with a plucked string and follows the notes into Harmony’s model of scales and chords.
- [Four notes, two names](CHORD.md) walks through how the chord finder hears C, E, G and A as both C6 and A minor 7.

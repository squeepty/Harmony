import { MusicModel } from "./musicModel.js";
import { noteOnString, chordPositions, positionFrets } from "./fretboard.js";
import { ChordFinder } from "./chordFinder.js";
import { strumSamples, type Playback } from "./playback.js";
import { WebAudioPlayback } from "./webAudio.js";

function byId(id: string) {
  return document.getElementById(id)!;
}
const music = new MusicModel();
const finder = new ChordFinder(music);
const playback: Playback = new WebAudioPlayback();
// The replica places sprites in the original 568-pixel scene. Fret spacing varies with the photographed perspective.
const fretX = [7, 50, 109, 165, 215, 263, 308, 353, 395, 434, 468, 503].map((x) => x + 5);
const perspective = [0, 0, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4];
const staffStep = [0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0];
const staffDot = [
  "dotstroke",
  "#dotstroke",
  "dot",
  "bdot",
  "dot",
  "dot",
  "#dot",
  "dot",
  "#dot",
  "dot",
  "bdot",
  "dot",
  "dot",
  "#dot",
  "dot",
  "bdot",
  "dot",
  "dot",
  "#dot",
  "dot",
  "#dot",
  "dotstroke",
  "bdot",
  "dot",
];
const whiteKeys = [0, 2, 4, 5, 7, 9, 11];
const state = {
  key: 0,
  chord: 0,
  scale: 0,
  tuning: 0,
  mode: 0,
  capo: 0,
  pattern: 0,
  kind: "chord",
  finding: false,
};
const selectedFrets: (number | null)[] = Array(6).fill(null);
const picker = byId("picker") as HTMLDialogElement;
const sprites = byId("sprites");
let playId = 0;
let playing = false;

function sprite(name: string, x: number, y: number, layer = sprites) {
  const image = new Image();
  image.className = "sprite";
  image.alt = "";
  image.src = "assets/" + encodeURIComponent(name) + ".png";
  image.style.left = x + "px";
  image.style.top = y + "px";
  layer.append(image);
}
function fretY(string: number, fret: number) {
  return 19 + (15 + perspective[fret]) * (5 - string);
}
function noteAt(string: number, fret: number) {
  return noteOnString(music, state.tuning, string, fret);
}
function activeEntry() {
  return state.kind === "chord" ? music.chords[state.chord] : music.scales[state.scale];
}
function positions() {
  return chordPositions(music, state.kind, activeEntry());
}
function fingering(position = positions()[state.pattern]) {
  return positionFrets(
    music,
    state.tuning,
    music.keys[state.key].name,
    activeEntry(),
    state.capo,
    position,
  );
}
function line(tag: string, value: string, parent: HTMLElement) {
  const el = document.createElement(tag);
  el.textContent = value;
  parent.append(el);
  return el;
}

function drawMain() {
  const key = music.keys[state.key].name;
  const entry = activeEntry();
  const steps = entry.notes.map((interval) => music.positionToHalftone[interval]);
  const notes = steps.map(
    (step) => music.internalToSymbol[(music.symbolToInternal[key] + step) % 12],
  );
  const position = positions()[state.pattern];
  const frets = fingering(position);
  if (state.capo) {
    // The wide jaw starts 96 px down the 269 px sprite. Set it just above the top string.
    const jawTop = fretY(5, state.capo) - 7;
    sprite("capo", fretX[state.capo], jawTop + 269 / 2 - 96, byId("neck"));
  }
  for (let string = 5; string >= 0; string--) {
    for (let fret = state.capo; fret < 12; fret++) {
      if (frets && frets[string] !== fret) continue;
      const name = noteAt(string, fret);
      const index = notes.indexOf(name);
      if (index < 0) continue;
      const marker = [name, entry.notes[index], "dotPlainYellow"][state.mode];
      sprite(marker, fretX[fret], fretY(string, fret));
    }
  }
  const marked = steps.map((step) => state.key + step);
  let whiteX = 35,
    blackX = 42,
    staffX = 60,
    staffY = 237;
  for (let pitch = 0; pitch < 24; pitch++) {
    if (whiteKeys.includes(pitch % 12)) {
      sprite(marked.includes(pitch) ? "keyBigBlue" : "keyBigWhite", whiteX, 150);
      whiteX += 14;
    }
  }
  for (let pitch = 0; pitch < 24; pitch++) {
    if (!whiteKeys.includes(pitch % 12)) {
      sprite(marked.includes(pitch) ? "keySmallBlue" : "keySmallBlack", blackX, 145);
      blackX += [3, 10, 15].includes(pitch) ? 28 : 14;
    }
    if (marked.includes(pitch)) {
      sprite(staffDot[pitch], staffX, staffY);
      staffX += 20;
    }
    staffY -= staffStep[pitch] * 4;
  }
  const details = byId("details");
  details.replaceChildren();
  line("strong", entry.name + (state.kind === "scale" ? " scale" : " chord"), details);
  line("small", "Key of " + key + (frets ? " · " + position.name : ""), details);
  line("span", notes.join("  "), details);
  line("small", entry.description, details);
}

function drawFinder() {
  const frets = byId("frets"),
    results = byId("results");
  const notes: string[] = [];
  for (let string = 0; string < 6; string++) {
    const fret = selectedFrets[string];
    if (fret !== null) {
      const symbol = noteAt(string, fret);
      sprite(symbol, fretX[fret], fretY(string, fret));
      // A pitch doubled on two strings counts once. Keep its first occurrence for the finder’s root order.
      if (!notes.includes(symbol)) notes.push(symbol);
    }
    for (let f = 0; f < 12; f++) {
      const target = document.createElement("button");
      target.className = "fret";
      const left = f ? (fretX[f - 1] + fretX[f]) / 2 : 0;
      const right = f === 11 ? 532 : (fretX[f + 1] + fretX[f]) / 2;
      const height = 15 + perspective[f];
      Object.assign(target.style, {
        left: left + "px",
        width: right - left + "px",
        top: fretY(string, f) - height / 2 + "px",
        height: height + "px",
      });
      target.setAttribute("aria-label", `String ${6 - string}, fret ${f}, ${noteAt(string, f)}`);
      target.setAttribute("aria-pressed", String(fret === f));
      target.onclick = () => {
        selectedFrets[string] = selectedFrets[string] === f ? null : f;
        render();
        (frets.children[string * 12 + f] as HTMLElement).focus({ preventScroll: true });
      };
      frets.append(target);
    }
  }
  if (!notes.length) {
    line("p", "Tap the strings to find a chord.", results);
    return;
  }
  const [roots, names, intervals] = finder.findChords(notes);
  roots.forEach((root, i) => {
    const row = line("p", root + " " + names[i].trim(), results);
    line("small", intervals[i].trim(), row).className = "intervals";
  });
}

function choose(
  title: string,
  options: string[],
  selected: number,
  apply: (index: number) => void,
  disabled: boolean[] = [],
) {
  picker.querySelector("h2")!.textContent = title;
  const choices = byId("choices");
  choices.replaceChildren();
  options.forEach((name, i) => {
    const button = line("button", name, choices) as HTMLButtonElement;
    button.disabled = disabled[i] ?? false;
    button.setAttribute("aria-pressed", String(i === selected));
    button.onclick = () => {
      picker.close();
      stopPlayback();
      apply(i);
      render();
      document.querySelector<HTMLButtonElement>(`.tool[title="${title}"]`)?.focus();
    };
  });
  picker.showModal();
  (choices.children[Math.max(0, selected)] as HTMLElement).focus();
}
function tool(title: string, icon: string, action: () => void, navigation = false) {
  const button = document.createElement("button");
  button.title = title;
  button.className = navigation ? "tool nav" : "tool";
  const image = new Image();
  image.alt = "";
  image.src = "assets/ico_" + icon + ".png";
  button.append(image, document.createTextNode(title));
  button.onclick = action;
  byId("tools").append(button);
}
function stopPlayback() {
  playId++;
  playing = false;
  playback.stop();
}
async function play() {
  if (playing) {
    stopPlayback();
    renderTools();
    return;
  }
  const id = ++playId;
  playing = true;
  byId("error").textContent = "";
  renderTools();
  try {
    await playback.play(strumSamples(music, activeEntry(), music.keys[state.key].name));
  } catch {
    if (id === playId) byId("error").textContent = "Playback unavailable. Tap Play to try again.";
  } finally {
    if (id === playId) {
      playing = false;
      renderTools();
    }
  }
}
function renderTools() {
  byId("tools").replaceChildren();
  if (!state.finding) {
    tool("Key", "key", () =>
      choose(
        "Key",
        music.keys.map((k) => k.name),
        state.key,
        (i) => (state.key = i),
      ),
    );
    tool("Chord", "chord", () =>
      choose(
        "Chord",
        music.chords.map((c) => c.name),
        state.kind === "chord" ? state.chord : -1,
        (i) => {
          state.chord = i;
          state.kind = "chord";
        },
      ),
    );
    const shapes = positions();
    if (shapes.length)
      tool("Pattern", "chord", () => {
        const unavailable = shapes.map((shape, i) => i > 0 && !fingering(shape));
        const labels = shapes.map((shape, i) => {
          if (i === 0) return "All chord tones";
          return shape.name + (unavailable[i] ? " · unavailable in this setup" : "");
        });
        choose("Pattern", labels, state.pattern, (i) => (state.pattern = i), unavailable);
      });
    tool("Scale", "scale", () =>
      choose(
        "Scale",
        music.scales.map((s) => s.name),
        state.kind === "scale" ? state.scale : -1,
        (i) => {
          state.scale = i;
          state.kind = "scale";
        },
      ),
    );
  }
  tool("Tuning", "tuning", () =>
    choose(
      "Tuning",
      music.tunings.map((t) => t.name + " · " + t.description),
      state.tuning,
      (i) => (state.tuning = i),
    ),
  );
  if (!state.finding) {
    tool("Mode", "mode", () => choose("Mode", music.views, state.mode, (i) => (state.mode = i)));
    tool("Capo", "capo", () => choose("Capo", music.capos, state.capo, (i) => (state.capo = i)));
    tool(playing ? "Stop" : "Play", "play", play);
  }
  tool(
    state.finding ? "Back" : "Finder",
    "find",
    () => {
      stopPlayback();
      state.finding = !state.finding;
      render();
      document.querySelector<HTMLButtonElement>(".nav")!.focus();
    },
    true,
  );
}
function render() {
  if (state.pattern && !fingering(positions()[state.pattern])) state.pattern = 0;
  byId("instrument").classList.toggle("finding", state.finding);
  byId("page").textContent = state.finding ? "Chord finder" : "Chords & scales";
  byId("tuning").textContent =
    music.tunings[state.tuning].name + " · " + music.tunings[state.tuning].description;
  for (const layer of [byId("neck"), sprites, byId("results"), byId("frets")])
    layer.replaceChildren();
  if (state.finding) drawFinder();
  else drawMain();
  renderTools();
}
byId("close").onclick = () => picker.close();
picker.onclick = (event) => {
  if (event.target === picker) picker.close();
};
new ResizeObserver(([entry]) => {
  byId("art").style.transform = `scale(${entry.contentRect.width / 568})`;
}).observe(byId("scene"));
render();

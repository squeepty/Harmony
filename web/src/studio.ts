import { MusicModel } from "./musicModel.js";
import { ChordFinder } from "./chordFinder.js";
import { noteOnString, chordPositions, positionFrets } from "./fretboard.js";
import { strumSamples, type Playback } from "./playback.js";
import { WebAudioPlayback } from "./webAudio.js";
import { neckPhotos } from "./neckPhotos.js";

const el = (id: string) => document.getElementById(id)!;
const select = (id: string) => el(id) as HTMLSelectElement;
const model = new MusicModel();
const finder = new ChordFinder(model);
const audio: Playback = new WebAudioPlayback();
const state = {
  finding: false,
  neck: "Electric" as keyof typeof neckPhotos,
  key: 0,
  kind: "chord",
  chord: 0,
  scale: 0,
  tuning: 0,
  capo: 0,
  mode: 0,
  pattern: 0,
};
const fretting: (number | null)[] = Array(6).fill(null);
let playbackId = 0,
  playing = false;
const keyName = () => model.keys[state.key].name;
const entry = () =>
  state.kind === "chord" ? model.chords[state.chord] : model.scales[state.scale];
const shapes = () => chordPositions(model, state.kind, entry());
const shape = (i: number) =>
  positionFrets(model, state.tuning, keyName(), entry(), state.capo, shapes()[i]);
const note = (s: number, f: number) => noteOnString(model, state.tuning, s, f);
const pitches = () =>
  entry().notes.map(
    (n) =>
      model.internalToSymbol[
        (model.symbolToInternal[keyName()] + model.positionToHalftone[n]) % 12
      ],
  );
function buttonState(button: HTMLElement, active: boolean) {
  button.setAttribute("aria-pressed", String(active));
}
function options(id: string, names: string[], index: number) {
  select(id).replaceChildren(
    ...names.map((name, i) => new Option(name, String(i), false, i === index)),
  );
}
function stop() {
  playbackId++;
  playing = false;
  audio.stop();
  el("play").textContent = "▶  Play";
}
el("play").onclick = async () => {
  if (playing) {
    stop();
    return;
  }
  const id = ++playbackId;
  playing = true;
  el("play").textContent = "■  Stop";
  el("error").textContent = "";
  try {
    await audio.play(strumSamples(model, entry(), keyName()));
  } catch {
    if (id === playbackId) el("error").textContent = "Playback unavailable. Tap Play to try again.";
  } finally {
    if (id === playbackId) stop();
  }
};
function renderBoard() {
  const photo = neckPhotos[state.neck],
    board = el("board"),
    numbers = el("fretNumbers"),
    strings = el("strings");
  for (const layer of [board, numbers, strings]) layer.replaceChildren();
  // Inline CSS URLs are relative to the document base.
  board.style.backgroundImage = `url("${new URL("assets/" + photo.image, document.baseURI)}")`;
  const tones = pitches(),
    fingering = shape(state.pattern);
  const percentX = (x: number) => (100 * x) / photo.width + "%";
  const percentY = (y: number) => (100 * y) / photo.height + "%";
  // Interpolate the two outside strings along the photo, then place the four inner strings between them.
  function stringY(s: number, x: number) {
    const t = x / photo.width;
    const high = photo.high[0] + t * (photo.high[1] - photo.high[0]);
    const low = photo.low[0] + t * (photo.low[1] - photo.low[0]);
    return low + ((high - low) * s) / 5;
  }
  for (let s = 0; s < 6; s++) {
    const label = document.createElement("span");
    label.textContent = note(s, 0);
    label.style.top = percentY(stringY(s, 0));
    strings.append(label);
  }
  photo.wires.forEach((right, f) => {
    const left = f === 0 ? 0 : photo.wires[f - 1],
      x = (left + right) / 2;
    const label = document.createElement("span");
    label.textContent = String(f);
    label.style.left = percentX(x);
    numbers.append(label);
    if (!state.finding && state.capo && state.capo === f) {
      const capo = new Image();
      capo.alt = "Capo, fret " + f;
      capo.src = "assets/capo.png";
      capo.className = "capo";
      capo.style.left = percentX(x);
      capo.style.top = percentY(stringY(5, x) - 3);
      board.append(capo);
    }
    for (let s = 0; s < 6; s++) {
      const y = stringY(s, x),
        symbol = note(s, f),
        index = tones.indexOf(symbol);
      const marked = state.finding
        ? fretting[s] === f
        : f >= state.capo && index >= 0 && (!fingering || fingering[s] === f);
      if (marked) {
        const dot = document.createElement("span");
        dot.className = "dot" + (!state.finding && index === 0 ? " root" : "");
        dot.textContent =
          state.finding || state.mode === 0 ? symbol : state.mode === 1 ? entry().notes[index] : "";
        dot.title = `String ${6 - s}, fret ${f}, ${symbol}`;
        dot.style.left = percentX(x);
        dot.style.top = percentY(y);
        board.append(dot);
      }
      const hit = document.createElement(state.finding ? "button" : "span");
      const spacing = (stringY(0, x) - stringY(5, x)) / 5;
      hit.className = "hit";
      const preview = document.createElement("span");
      preview.className = "dot hover-note";
      preview.textContent = symbol;
      preview.setAttribute("aria-hidden", "true");
      hit.append(preview);
      Object.assign(hit.style, {
        left: percentX(left),
        top: percentY(y - spacing / 2),
        width: percentX(right - left),
        height: percentY(spacing),
      });
      if (state.finding) {
        hit.dataset.cell = s + "-" + f;
        hit.setAttribute("aria-label", `String ${6 - s}, fret ${f}, ${symbol}`);
        buttonState(hit, marked);
        hit.onclick = () => {
          fretting[s] = fretting[s] === f ? null : f;
          render();
          board
            .querySelector<HTMLElement>(`[data-cell="${s}-${f}"]`)
            ?.focus({ preventScroll: true });
        };
      }
      board.append(hit);
    }
  });
}
function drawReadout() {
  const marked = entry().notes.map((n) => state.key + model.positionToHalftone[n]);
  const keyboard = el("keyboard");
  keyboard.replaceChildren();
  keyboard.setAttribute("aria-label", "Keyboard: " + pitches().join(", "));
  const white = [0, 2, 4, 5, 7, 9, 11];
  let whites = 0;
  for (let p = 0; p < 24; p++) {
    const key = document.createElement("span"),
      black = !white.includes(p % 12);
    const selected = marked.includes(p);
    key.className = "key" + (black ? " black" : "") + (selected ? " on" : "");
    if (p === marked[0]) key.classList.add("root");
    if (selected) key.textContent = model.internalToSymbol[(model.symbolToInternal.C + p) % 12];
    if (black) key.style.left = (whites / 14) * 100 + "%";
    else whites++;
    keyboard.append(key);
  }
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Treble staff: " + pitches().join(", "));
  el("staff").replaceChildren(canvas);
  const w = canvas.clientWidth,
    h = 100,
    dpr = window.devicePixelRatio || 1;
  if (!w) return;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);
  const line = (x: number, y: number, to: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(to, y);
    ctx.stroke();
  };
  ctx.strokeStyle = "#a19685";
  for (let i = 0; i < 5; i++) line(2, 24 + i * 10, w - 2);
  ctx.fillStyle = "#40392f";
  ctx.font = '54px "Apple Symbols","Noto Music",serif';
  ctx.fillText("𝄞", 4, 62);
  const symbols = pitches();
  marked.forEach((p, i) => {
    // Staff height follows the letter and octave. Accidentals share the staff position of their natural note.
    const name = symbols[i],
      degree = "CDEFGAB".indexOf(name[0]) + Math.floor(p / 12) * 7;
    const x = 48 + i * Math.min(47, (w - 68) / Math.max(1, marked.length - 1)),
      y = 74 - 5 * degree;
    ctx.strokeStyle = "#574b40";
    if (y >= 74) line(x - 10, 74, x + 10);
    for (let ly = 14; ly >= y; ly -= 10) line(x - 10, ly, x + 10);
    ctx.fillStyle = i === 0 ? "#a5462c" : "#386975";
    ctx.beginPath();
    ctx.ellipse(x, y, 6, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    if (name.length > 1) {
      ctx.font = "17px Georgia,serif";
      ctx.fillText(name[1] === "#" ? "♯" : "♭", x - 18, y + 4);
    }
    ctx.fillStyle = "#71695f";
    ctx.font = "11px Helvetica,sans-serif";
    ctx.fillText(name, x - 4, 94);
  });
}
function render() {
  const finding = state.finding;
  if (state.pattern && !shape(state.pattern)) state.pattern = 0;
  const finger = shape(state.pattern);
  for (const id of ["capoControl", "markerControl", "readout"]) el(id).hidden = finding;
  el("explorePanel").inert = finding;
  el("finderPanel").inert = !finding;
  el("matches").hidden = !finding;
  el("context").textContent = state.kind === "chord" ? "Chord library" : "Scale library";
  const tab = (values: readonly (number | null)[]) =>
    values.map((f) => (f === null || f < 0 ? "×" : f)).join("  ");
  el("frets").replaceChildren(
    ...fretting.map((fret, string) => {
      const column = document.createElement("span");
      column.textContent = fret === null ? "×" : String(fret);
      const pitch = document.createElement("small");
      pitch.textContent = fret === null ? "" : note(string, fret);
      column.append(pitch);
      return column;
    }),
  );
  el("title").textContent = keyName() + " " + entry().name.trim().toLowerCase();
  el("tones").textContent =
    pitches().join("  ·  ") + " " + (finger ? tab(finger) : entry().description);
  options(
    "key",
    model.keys.map((k) => k.name),
    state.key,
  );
  select("kind").value = state.kind;
  el("entryLabel").firstElementChild!.textContent = state.kind === "chord" ? "Chord" : "Scale";
  options(
    "entry",
    (state.kind === "chord" ? model.chords : model.scales).map((c) => c.name),
    state.kind === "chord" ? state.chord : state.scale,
  );
  options(
    "tuning",
    model.tunings.map((t) => t.name + " · " + t.notes.join(" ")),
    state.tuning,
  );
  options(
    "capo",
    model.capos.map((n, i) => (i ? "Fret " + n : "None")),
    state.capo,
  );
  options("mode", model.views, state.mode);
  document
    .querySelectorAll<HTMLElement>("[data-neck]")
    .forEach((b) => buttonState(b, b.dataset.neck === state.neck));
  const pattern = el("pattern");
  pattern.replaceChildren();
  pattern.hidden = finding || !shapes().length;
  if (!pattern.hidden) {
    const label = document.createElement("span");
    label.className = "label";
    label.textContent = "Fingering";
    const group = document.createElement("div");
    group.className = "group";
    pattern.append(label, group);
    shapes().forEach((position, i) => {
      const b = document.createElement("button");
      b.textContent = ["All tones", "A shape", "E shape"][i];
      b.disabled = i > 0 && !shape(i);
      b.title = b.disabled ? "Unavailable with this key, tuning and capo" : position.name;
      buttonState(b, i === state.pattern);
      b.onclick = () => {
        state.pattern = i;
        render();
        groupFocus(i);
      };
      group.append(b);
    });
  }
  renderBoard();
  if (finding) {
    const notes = [...new Set(fretting.flatMap((f, s) => (f === null ? [] : [note(s, f)])))];
    const [roots, names, intervals] = finder.findChords(notes);
    const list = el("matchList");
    list.replaceChildren();
    if (!roots.length) list.textContent = "Choose notes on the neck to see matching chords.";
    const matches = roots.map((root, i) => {
      // The finder separates the base quality from added, altered, and omitted tones with a space.
      const [quality, ...modifiers] = names[i].trimEnd().split(/\s+/);
      const baseRank = ["", "m", "5th"].includes(quality)
        ? 0
        : ["sus2", "sus4", "dim", "aug"].includes(quality)
          ? 1
          : quality === "13"
            ? 3
            : 2;
      return {
        root,
        name: names[i].trim(),
        intervals: intervals[i].trim(),
        modifiers: modifiers.length,
        baseRank,
      };
    });
    // Show the readings with the fewest modifiers first. Base quality breaks ties.
    matches.sort((a, b) => a.modifiers - b.modifiers || a.baseRank - b.baseRank);
    matches.forEach((match, index) => {
      const row = document.createElement("p");
      const name = document.createElement(index === 0 ? "strong" : "span");
      const formula = document.createElement("small");
      name.textContent = (match.root + " " + match.name).trim();
      formula.textContent = match.intervals;
      row.append(name, formula);
      list.append(row);
    });
  } else drawReadout();
}
function groupFocus(index: number) {
  el("pattern").querySelectorAll("button")[index]?.focus({ preventScroll: true });
}
for (const id of ["key", "entry", "kind", "tuning", "capo", "mode"]) {
  select(id).onchange = () => {
    stop();
    const i = select(id).selectedIndex;
    if (id === "kind") state.kind = select(id).value;
    else if (id === "entry") {
      if (state.kind === "chord") state.chord = i;
      else state.scale = i;
    } else if (id === "key" || id === "tuning" || id === "capo" || id === "mode") state[id] = i;
    render();
  };
}
let wordIndex = 0;
for (const paragraph of document.querySelectorAll("#credits p")) {
  const words = paragraph.textContent.trim().split(/\s+/);
  paragraph.replaceChildren();
  for (const word of words) {
    const ink = document.createElement("span");
    ink.textContent = word;
    ink.style.setProperty("--ink-delay", wordIndex++ * 28 + "ms");
    paragraph.append(ink, " ");
  }
}
const pages = ["explore", "find", "info"];
for (const id of pages)
  el(id).onclick = () => {
    stop();
    for (const page of pages) buttonState(el(page), page === id);
    el("workspace").hidden = id === "info";
    el("credits").hidden = id !== "info";
    if (id === "info") return;
    state.finding = id === "find";
    render();
  };
el("clear").onclick = () => {
  fretting.fill(null);
  render();
};
document.querySelectorAll<HTMLButtonElement>("[data-neck]").forEach(
  (b) =>
    (b.onclick = () => {
      state.neck = b.dataset.neck as keyof typeof neckPhotos;
      render();
    }),
);
render();
new ResizeObserver(() => {
  if (!state.finding) drawReadout();
}).observe(el("readout"));

import type { Playback } from "./playback.js";

export class WebAudioPlayback implements Playback {
  private context?: AudioContext;
  private buffers = new Map<string, AudioBuffer>();
  private sources = new Set<AudioBufferSourceNode>();
  private generation = 0;

  stop() {
    this.generation++;
    for (const source of this.sources) source.stop();
    this.sources.clear();
  }

  async play(samples: readonly string[]) {
    this.stop();
    const generation = this.generation;
    const context = (this.context ??= new AudioContext());
    await context.resume();
    const buffers = await Promise.all(
      samples.map(async (sample) => {
        const cached = this.buffers.get(sample);
        if (cached) return cached;
        const response = await fetch("assets/audio/" + encodeURIComponent(sample) + ".wav");
        if (!response.ok) throw new Error("Sample unavailable");
        const buffer = await context.decodeAudioData(await response.arrayBuffer());
        this.buffers.set(sample, buffer);
        return buffer;
      }),
    );
    // A stop or a newer play request can arrive while the samples are decoding.
    if (generation !== this.generation) return;
    const start = context.currentTime + 0.03;
    const gain = context.createGain();
    gain.gain.value = 1 / Math.sqrt(buffers.length);
    gain.connect(context.destination);
    const schedule = (buffer: AudioBuffer, delay: number) =>
      new Promise<void>((resolve) => {
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(gain);
        this.sources.add(source);
        source.onended = () => {
          source.disconnect();
          this.sources.delete(source);
          resolve();
        };
        source.start(start + delay);
      });
    // Play the notes individually, then start a second copy of every note together as a chord.
    const noteIntervalSeconds = 0.85;
    await Promise.all(
      buffers.flatMap((buffer, index) => [
        schedule(buffer, index * noteIntervalSeconds),
        schedule(buffer, buffers.length * noteIntervalSeconds),
      ]),
    );
    gain.disconnect();
  }
}

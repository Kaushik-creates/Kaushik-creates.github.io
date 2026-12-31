/**
 * Multi-track built-in Web Audio API music engine for the portfolio.
 * Provides 4 relaxing, musical, portfolio-ready tracks with zero CORS errors
 * or broken external streams, plus optional external MP3 override.
 */

export type TrackId = 'sunset-groove' | 'calm-piano' | 'coffeehouse-bossa' | 'midnight-focus';

export interface AudioTrack {
  id: TrackId;
  title: string;
  mood: string;
  bpm: number;
}

export const PORTFOLIO_TRACKS: AudioTrack[] = [
  { id: 'sunset-groove', title: 'Sunset Groove', mood: 'Chill & Fun Lo-Fi', bpm: 92 },
  { id: 'calm-piano', title: 'Calm Piano', mood: 'Soft & Peaceful', bpm: 74 },
  { id: 'coffeehouse-bossa', title: 'Coffeehouse Bossa', mood: 'Warm & Breezy', bpm: 104 },
  { id: 'midnight-focus', title: 'Midnight Focus', mood: 'Dreamy Ambient', bpm: 64 },
];

interface NoteEvent {
  midi: number;
  time: number;
  duration: number;
  velocity: number;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private shortNoiseBuffer: AudioBuffer | null = null;
  private timer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private playing = false;
  private volume = 0.36;
  private trackId: TrackId = 'sunset-groove';
  private stepIndex = 0;

  // --- Track 1: Sunset Groove (92 BPM upbeat chill lo-fi / neo-soul) ---
  private readonly grooveChords: number[][] = [
    [53, 57, 60, 64, 67], // Fmaj9
    [52, 55, 59, 62, 67], // Em7(add11)
    [50, 53, 57, 60, 64], // Dm9
    [48, 52, 55, 59, 62], // Cmaj9
  ];
  private readonly grooveBass: number[][] = [
    [41, 41, 45, 48], // F2 -> A2 -> C3
    [40, 40, 43, 47], // E2 -> G2 -> B2
    [38, 38, 41, 45], // D2 -> F2 -> A2
    [36, 36, 40, 43], // C2 -> E2 -> G2
  ];
  private readonly grooveMelody: Array<Array<{ beat: number; midi: number; dur: number }>> = [
    [
      { beat: 0.5, midi: 72, dur: 0.7 },
      { beat: 1.5, midi: 74, dur: 0.45 },
      { beat: 2.0, midi: 76, dur: 0.9 },
      { beat: 3.25, midi: 72, dur: 0.55 },
    ],
    [
      { beat: 0.5, midi: 71, dur: 0.8 },
      { beat: 1.75, midi: 69, dur: 0.5 },
      { beat: 2.5, midi: 67, dur: 0.9 },
    ],
    [
      { beat: 0.25, midi: 69, dur: 0.6 },
      { beat: 1.25, midi: 72, dur: 0.7 },
      { beat: 2.25, midi: 74, dur: 0.85 },
      { beat: 3.5, midi: 72, dur: 0.45 },
    ],
    [
      { beat: 0.5, midi: 67, dur: 0.7 },
      { beat: 1.5, midi: 71, dur: 0.6 },
      { beat: 2.5, midi: 72, dur: 1.2 },
    ],
  ];

  // --- Track 2: Calm Piano (74 BPM felt acoustic piano in F major) ---
  private readonly pianoPhrases: NoteEvent[][] = [
    [
      { midi: 53, time: 0.0, duration: 5.8, velocity: 0.62 },
      { midi: 60, time: 0.68, duration: 4.8, velocity: 0.44 },
      { midi: 64, time: 1.38, duration: 4.4, velocity: 0.48 },
      { midi: 67, time: 2.1, duration: 4.2, velocity: 0.56 },
      { midi: 69, time: 3.15, duration: 3.8, velocity: 0.64 },
      { midi: 67, time: 4.45, duration: 3.0, velocity: 0.46 },
      { midi: 64, time: 5.35, duration: 2.6, velocity: 0.4 },
    ],
    [
      { midi: 50, time: 0.0, duration: 5.8, velocity: 0.6 },
      { midi: 57, time: 0.72, duration: 4.8, velocity: 0.42 },
      { midi: 60, time: 1.44, duration: 4.4, velocity: 0.46 },
      { midi: 64, time: 2.2, duration: 4.2, velocity: 0.55 },
      { midi: 65, time: 3.25, duration: 3.8, velocity: 0.6 },
      { midi: 64, time: 4.5, duration: 2.9, velocity: 0.44 },
      { midi: 60, time: 5.42, duration: 2.5, velocity: 0.38 },
    ],
    [
      { midi: 46, time: 0.0, duration: 5.8, velocity: 0.58 },
      { midi: 53, time: 0.7, duration: 4.8, velocity: 0.42 },
      { midi: 58, time: 1.4, duration: 4.4, velocity: 0.44 },
      { midi: 62, time: 2.15, duration: 4.2, velocity: 0.52 },
      { midi: 69, time: 3.05, duration: 4.0, velocity: 0.62 },
      { midi: 65, time: 4.35, duration: 3.2, velocity: 0.48 },
      { midi: 62, time: 5.3, duration: 2.7, velocity: 0.4 },
    ],
    [
      { midi: 48, time: 0.0, duration: 5.9, velocity: 0.6 },
      { midi: 55, time: 0.74, duration: 4.8, velocity: 0.42 },
      { midi: 62, time: 1.5, duration: 4.2, velocity: 0.46 },
      { midi: 64, time: 2.35, duration: 4.0, velocity: 0.56 },
      { midi: 67, time: 3.6, duration: 3.8, velocity: 0.54 },
      { midi: 64, time: 5.15, duration: 2.8, velocity: 0.38 },
    ],
  ];

  // --- Track 3: Coffeehouse Bossa (104 BPM warm syncopated bossa) ---
  private readonly bossaChords: number[][] = [
    [55, 59, 62, 66], // Gmaj7
    [52, 55, 59, 62], // Em7
    [57, 60, 64, 67], // Am7
    [50, 54, 60, 64], // D9
  ];
  private readonly bossaBass: Array<[number, number]> = [
    [43, 38], // G2 -> D2
    [40, 47], // E2 -> B2
    [45, 40], // A2 -> E2
    [38, 45], // D2 -> A2
  ];

  // --- Track 4: Midnight Focus (Dreamy ambient pad & crystalline plucks) ---
  private readonly ambientChords: number[][] = [
    [48, 55, 59, 62, 64], // Cmaj9
    [45, 52, 55, 59, 60], // Am9
    [53, 57, 60, 64, 67], // Fmaj9
    [50, 55, 59, 62, 64], // G6/D
  ];

  private createRoomImpulse(ctx: AudioContext, duration = 2.6, decay = 2.4): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const envelope = Math.pow(1 - t, decay) * Math.min(1, i / (sampleRate * 0.012));
        channelData[i] = (Math.random() * 2 - 1) * envelope * 0.42;
      }
    }
    return impulse;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number, power: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, power);
    }
    return buffer;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.78;

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.42;

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createRoomImpulse(this.ctx, 2.7, 2.5);

      const masterFilter = this.ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.value = 3800;
      masterFilter.Q.value = 0.5;

      this.dryGain.connect(masterFilter);
      this.reverbNode.connect(this.wetGain);
      this.wetGain.connect(masterFilter);
      masterFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 0.09, 2.2);
      this.shortNoiseBuffer = this.createNoiseBuffer(this.ctx, 0.045, 2.6);
    }
    return this.ctx;
  }

  private playWarmRhodes(midi: number, when: number, duration: number, velocity = 0.5) {
    const ctx = this.ctx;
    const dry = this.dryGain;
    const reverb = this.reverbNode;
    if (!ctx || !dry || !reverb) return;

    const freq = midiToFreq(midi);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2800, freq * 3.8), when);
    filter.frequency.exponentialRampToValueAtTime(Math.max(300, freq * 1.4), when + duration);

    const env = ctx.createGain();
    const peak = 0.16 * velocity;
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + 0.018);
    env.gain.exponentialRampToValueAtTime(peak * 0.48, when + 0.25);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    filter.connect(env);
    env.connect(dry);
    env.connect(reverb);

    // Classic electric-piano tine + warm body
    const body = ctx.createOscillator();
    body.type = 'sine';
    body.frequency.setValueAtTime(freq, when);
    const bodyGain = ctx.createGain();
    bodyGain.gain.value = 0.78;
    body.connect(bodyGain);
    bodyGain.connect(filter);

    const tine = ctx.createOscillator();
    tine.type = 'triangle';
    tine.frequency.setValueAtTime(freq * 2, when);
    const tineGain = ctx.createGain();
    tineGain.gain.setValueAtTime(0.18 * velocity, when);
    tineGain.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(0.42, duration));
    tine.connect(tineGain);
    tineGain.connect(filter);

    body.start(when);
    tine.start(when);
    body.stop(when + duration + 0.08);
    tine.stop(when + duration + 0.08);
  }

  private playFeltPianoKey(midi: number, when: number, duration: number, velocity: number) {
    const ctx = this.ctx;
    const dry = this.dryGain;
    const reverb = this.reverbNode;
    if (!ctx || !dry || !reverb) return;

    const freq = midiToFreq(midi);
    const vel = Math.max(0.1, Math.min(1, velocity));

    const keyFilter = ctx.createBiquadFilter();
    keyFilter.type = 'lowpass';
    keyFilter.frequency.setValueAtTime(Math.min(3200, freq * (2.6 + vel * 2.2)), when);
    keyFilter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.45), when + 0.55);
    keyFilter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.05), when + duration);
    keyFilter.Q.value = 0.6;

    const env = ctx.createGain();
    const peak = 0.22 * vel;
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + 0.016);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, when + 0.36);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    keyFilter.connect(env);
    env.connect(dry);
    env.connect(reverb);

    const partials: Array<{ ratio: number; detune: number; type: OscillatorType; amp: number }> = [
      { ratio: 1, detune: -1.4, type: 'sine', amp: 0.68 },
      { ratio: 1, detune: 1.4, type: 'triangle', amp: 0.34 },
      { ratio: 2, detune: 0.8, type: 'sine', amp: 0.16 * vel },
      { ratio: 3, detune: 2.2, type: 'sine', amp: 0.055 * vel },
    ];
    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.ratio, when);
      osc.detune.setValueAtTime(p.detune, when);
      g.gain.value = p.amp;
      osc.connect(g);
      g.connect(keyFilter);
      osc.start(when);
      osc.stop(when + duration + 0.1);
    });

    if (this.shortNoiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.shortNoiseBuffer;
      const nf = ctx.createBiquadFilter();
      nf.type = 'bandpass';
      nf.frequency.value = Math.min(1100, Math.max(280, freq * 1.6));
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.03 * vel, when);
      ng.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
      noise.connect(nf);
      nf.connect(ng);
      ng.connect(env);
      noise.start(when);
      noise.stop(when + 0.05);
    }
  }

  private playBass(midi: number, when: number, duration: number, velocity = 0.55) {
    const ctx = this.ctx;
    const dry = this.dryGain;
    if (!ctx || !dry) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(midiToFreq(midi), when);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.24 * velocity, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    osc.connect(g);
    g.connect(dry);
    osc.start(when);
    osc.stop(when + duration + 0.05);
  }

  private playSoftKick(when: number, level = 0.22) {
    const ctx = this.ctx;
    const dry = this.dryGain;
    if (!ctx || !dry) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, when);
    osc.frequency.exponentialRampToValueAtTime(46, when + 0.14);

    const g = ctx.createGain();
    g.gain.setValueAtTime(level, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);

    osc.connect(g);
    g.connect(dry);
    osc.start(when);
    osc.stop(when + 0.2);
  }

  private playBrushHat(when: number, level = 0.055) {
    const ctx = this.ctx;
    const dry = this.dryGain;
    if (!ctx || !dry || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5200;

    const g = ctx.createGain();
    g.gain.setValueAtTime(level, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);

    src.connect(hp);
    hp.connect(g);
    g.connect(dry);
    src.start(when);
    src.stop(when + 0.07);
  }

  private playSoftRim(when: number, level = 0.05) {
    const ctx = this.ctx;
    const dry = this.dryGain;
    const reverb = this.reverbNode;
    if (!ctx || !dry || !reverb || !this.shortNoiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.shortNoiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 1.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(level, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);

    src.connect(bp);
    bp.connect(g);
    g.connect(dry);
    g.connect(reverb);
    src.start(when);
    src.stop(when + 0.05);
  }

  private playSunsetGrooveBar(barIdx: number, baseTime: number): number {
    const beat = 60 / 92; // ~0.652s
    const chord = this.grooveChords[barIdx % this.grooveChords.length];
    const bass = this.grooveBass[barIdx % this.grooveBass.length];
    const melody = this.grooveMelody[barIdx % this.grooveMelody.length];

    // Warm bouncy Rhodes chords on beats 1 and syncopated 2.5
    chord.forEach((m, i) => {
      this.playWarmRhodes(m, baseTime + i * 0.018, beat * 2.2, 0.34);
      this.playWarmRhodes(m, baseTime + beat * 2.5 + i * 0.016, beat * 1.6, 0.25);
    });

    // Soft groovy bassline
    this.playBass(bass[0], baseTime, beat * 1.15, 0.65);
    this.playBass(bass[1], baseTime + beat * 1.5, beat * 0.85, 0.5);
    this.playBass(bass[2], baseTime + beat * 2.5, beat * 0.8, 0.54);
    this.playBass(bass[3], baseTime + beat * 3.5, beat * 0.55, 0.44);

    // Light lo-fi drum groove (kick + soft rim + swung hats)
    this.playSoftKick(baseTime, 0.24);
    this.playSoftKick(baseTime + beat * 2.5, 0.17);
    this.playSoftRim(baseTime + beat * 1.0, 0.055);
    this.playSoftRim(baseTime + beat * 3.0, 0.055);
    [0, 0.55, 1, 1.55, 2, 2.55, 3, 3.55].forEach((b, idx) => {
      this.playBrushHat(baseTime + beat * b, idx % 2 === 0 ? 0.055 : 0.036);
    });

    // Catchy, playful sunny top melody
    melody.forEach((n) => {
      this.playWarmRhodes(n.midi, baseTime + beat * n.beat, beat * n.dur, 0.52);
    });

    return beat * 4;
  }

  private playCalmPianoBar(barIdx: number, baseTime: number): number {
    const events = this.pianoPhrases[barIdx % this.pianoPhrases.length];
    events.forEach((ev) => {
      const jitter = (Math.random() - 0.5) * 0.03;
      this.playFeltPianoKey(ev.midi, Math.max(baseTime, baseTime + ev.time + jitter), ev.duration, ev.velocity);
    });
    return 6.4;
  }

  private playCoffeehouseBossaBar(barIdx: number, baseTime: number): number {
    const beat = 60 / 104; // ~0.577s
    const chord = this.bossaChords[barIdx % this.bossaChords.length];
    const [b1, b2] = this.bossaBass[barIdx % this.bossaBass.length];

    // Classic bossa syncopated chord comping
    [0, 1.5, 2.5, 3.5].forEach((pos, idx) => {
      chord.forEach((m, i) => {
        this.playFeltPianoKey(m, baseTime + beat * pos + i * 0.012, beat * 0.95, idx === 0 ? 0.42 : 0.3);
      });
    });

    // Dotted-quarter bossa bass feel
    this.playBass(b1, baseTime, beat * 1.4, 0.62);
    this.playBass(b2, baseTime + beat * 2.0, beat * 1.4, 0.56);

    // Gentle shaker & light rim
    [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((b) => {
      this.playBrushHat(baseTime + beat * b, b % 1 === 0 ? 0.042 : 0.03);
    });
    [0, 1.5, 3.0].forEach((b) => {
      this.playSoftRim(baseTime + beat * b, 0.04);
    });

    // Breezy playful reply note
    const sparkle = chord[chord.length - 1] + 12;
    this.playWarmRhodes(sparkle, baseTime + beat * 1.0, beat * 0.8, 0.36);
    this.playWarmRhodes(sparkle - 2, baseTime + beat * 2.5, beat * 1.1, 0.32);

    return beat * 4;
  }

  private playMidnightFocusBar(barIdx: number, baseTime: number): number {
    const chord = this.ambientChords[barIdx % this.ambientChords.length];
    const ctx = this.ctx;
    const reverb = this.reverbNode;
    if (!ctx || !reverb) return 5.2;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(860, baseTime);
    filter.frequency.exponentialRampToValueAtTime(360, baseTime + 5.6);
    filter.connect(reverb);

    chord.forEach((m, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const start = baseTime + i * 0.16;
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(m), start);
      const peak = i === 0 ? 0.16 : 0.075;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(peak, start + 0.85);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 5.4);
      osc.connect(g);
      g.connect(filter);
      osc.start(start);
      osc.stop(start + 5.6);
    });

    // Soft floating chime
    this.playWarmRhodes(chord[chord.length - 1] + 12, baseTime + 2.3, 2.6, 0.28);
    return 5.0;
  }

  private scheduleNextBar() {
    const ctx = this.ctx;
    if (!ctx || !this.playing) return;

    const now = ctx.currentTime + 0.04;
    let barDurationSec = 2.6;

    if (this.trackId === 'sunset-groove') {
      barDurationSec = this.playSunsetGrooveBar(this.stepIndex, now);
    } else if (this.trackId === 'calm-piano') {
      barDurationSec = this.playCalmPianoBar(this.stepIndex, now);
    } else if (this.trackId === 'coffeehouse-bossa') {
      barDurationSec = this.playCoffeehouseBossaBar(this.stepIndex, now);
    } else {
      barDurationSec = this.playMidnightFocusBar(this.stepIndex, now);
    }

    this.stepIndex += 1;
    if (this.timer) window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      if (this.playing) this.scheduleNextBar();
    }, Math.max(400, barDurationSec * 1000 - 30));
  }

  getTrackId(): TrackId {
    return this.trackId;
  }

  setTrack(nextTrack: TrackId) {
    if (this.trackId === nextTrack) return;
    this.trackId = nextTrack;
    this.stepIndex = 0;
    if (this.playing) {
      if (this.timer) {
        window.clearTimeout(this.timer);
        this.timer = null;
      }
      this.scheduleNextBar();
    }
  }

  async start(externalUrl = '', track?: TrackId): Promise<boolean> {
    if (track) this.trackId = track;

    if (externalUrl) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio(externalUrl);
          this.audioEl.loop = true;
          this.audioEl.crossOrigin = 'anonymous';
        }
        this.audioEl.volume = 0;
        await this.audioEl.play();
        this.playing = true;
        const target = this.volume;
        let current = 0;
        const step = window.setInterval(() => {
          if (!this.audioEl || !this.playing) {
            window.clearInterval(step);
            return;
          }
          current = Math.min(target, current + target / 15);
          this.audioEl.volume = current;
          if (current >= target) window.clearInterval(step);
        }, 80);
        return true;
      } catch {
        // Fallback seamlessly to built-in multi-track engine
      }
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    this.playing = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.55);

    this.stepIndex = 0;
    this.scheduleNextBar();
    return true;
  }

  stop() {
    this.playing = false;
    if (this.timer) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.audioEl) {
      this.audioEl.volume = this.volume;
    }
    if (this.ctx && this.masterGain && this.playing) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, this.volume), now + 0.15);
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();

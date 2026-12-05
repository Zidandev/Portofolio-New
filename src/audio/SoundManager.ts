// Zidane Favorite Playlist Audio Engine + Local IndexedDB Caching + Demonic Glitch Horror DSP + SFX
export type SoundMode = 'normal' | 'horror';

export interface PlaylistTrack {
  id: string;
  src: string;
  title: string;
  artist: string;
  normalNote: string;
  horrorTitle: string;
  horrorRoast: string;
}

export const FAVORITE_PLAYLIST: PlaylistTrack[] = [
  {
    id: 'maybe',
    src: '/assets/aistudio/Brian_the_Sun_-_Maybe_67057a1c.m4a',
    title: 'Maybe',
    artist: 'Brian the Sun',
    normalNote: 'Auralys Favorit #01',
    horrorTitle: 'Playlist Setan #01 — Maybe (Kerasukan)',
    horrorRoast: 'Katanya programmer sangar, kok soundtrack-nya lagu galau anime',
  },
  {
    id: 'floria',
    src: '/assets/aistudio/Tomohisa_Sako_-_______-_Floria_4c661a58.m4a',
    title: 'Floria (フローリア)',
    artist: 'Tomohisa Sako',
    normalNote: 'Auralys Favorit #02',
    horrorTitle: 'Playlist Setan #02 — Floria (Suara Iblis)',
    horrorRoast: 'Ngetik kode sambil dengerin lagu manis? Pantes bug-nya betah',
  },
  {
    id: 'bokutachi-no-uta',
    src: '/assets/aistudio/Tomohisa_Sako_-_______-_Bokutachi_No_Uta_75c73a0c.m4a',
    title: 'Bokutachi No Uta (僕たちの歌)',
    artist: 'Tomohisa Sako',
    normalNote: 'Auralys Favorit #03',
    horrorTitle: 'Playlist Setan #03 — Ritual Jam 2 Pagi',
    horrorRoast: 'Lagu pemanggil penyesalan gara-gara begadang debug Java',
  },
  {
    id: 'tiny-light',
    src: '/assets/aistudio/Akari_Kito_-_Tiny_Light_b263310e.m4a',
    title: 'Tiny Light',
    artist: 'Akari Kito',
    normalNote: 'Auralys Favorit #04',
    horrorTitle: 'Playlist Setan #04 — Tiny Light (Jurang Neraka)',
    horrorRoast: 'Cahaya kecil apanya, seluruh web ini sudah penuh darah sama retakan',
  },
];

export interface SoundState {
  isPlaying: boolean;
  isMuted: boolean;
  mode: SoundMode;
  currentTimeSec: number;
  totalDurationSec: number;
  trackIndex: number;
  currentTrack: PlaylistTrack;
  playlist: PlaylistTrack[];
  currentSection: string;
  cachedTrackIds: string[];
  isCachingAll: boolean;
}

const AUDIO_DB_NAME = 'zidane-audio-cache-db';
const AUDIO_STORE_NAME = 'tracks';

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(null), 1500);
    try {
      const req = indexedDB.open(AUDIO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
          db.createObjectStore(AUDIO_STORE_NAME, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => {
        window.clearTimeout(timer);
        resolve(req.result);
      };
      req.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
    } catch {
      window.clearTimeout(timer);
      resolve(null);
    }
  });
}

async function getAudioBlobFromDb(key: string): Promise<Blob | null> {
  const db = await openAudioDb();
  if (!db) return null;
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(null), 1500);
    try {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).get(key);
      req.onsuccess = () => {
        window.clearTimeout(timer);
        const rec = req.result as
          | { key: string; bytes: ArrayBuffer; mimeType?: string }
          | undefined;
        if (rec && rec.bytes instanceof ArrayBuffer && rec.bytes.byteLength > 1000) {
          resolve(new Blob([rec.bytes], { type: rec.mimeType || 'audio/mp4' }));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
    } catch {
      window.clearTimeout(timer);
      resolve(null);
    }
  });
}

async function saveAudioBufferToDb(key: string, bytes: ArrayBuffer, mimeType: string): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    const timer = window.setTimeout(() => resolve(), 2500);
    try {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).put({
        key,
        bytes,
        mimeType,
        size: bytes.byteLength,
        savedAt: Date.now(),
      });
      tx.oncomplete = () => {
        window.clearTimeout(timer);
        resolve();
      };
      tx.onerror = () => {
        window.clearTimeout(timer);
        resolve();
      };
    } catch {
      window.clearTimeout(timer);
      resolve();
    }
  });
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Asymmetric demonic overdrive curve for WaveShaperNode
function createDemonicDistortionCurve(amount = 36): Float32Array<ArrayBuffer> {
  const samples = 2048;
  const buffer = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buffer);
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    // Slight asymmetry gives an eerie monster vocal growl harmonic
    const bias = x > 0 ? 1.08 : 0.92;
    curve[i] =
      (((3 + amount) * x * bias * 20 * deg) / (Math.PI + amount * Math.abs(x))) * 0.9;
  }
  return curve;
}

class PlaylistSoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private horrorConvolver: ConvolverNode | null = null;

  // MediaElement DSP graph nodes
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private cleanBypassGain: GainNode | null = null;
  private horrorBusGain: GainNode | null = null;
  private horrorLowShelf: BiquadFilterNode | null = null;
  private horrorLowPass: BiquadFilterNode | null = null;
  private horrorDistortion: WaveShaperNode | null = null;
  private horrorRingModGain: GainNode | null = null;
  private horrorRingOsc: OscillatorNode | null = null;
  private horrorDelay: DelayNode | null = null;
  private horrorDelayFeedback: GainNode | null = null;
  private horrorReverbWetGain: GainNode | null = null;
  private horrorDryMixGain: GainNode | null = null;
  private horrorFilterLfo: OscillatorNode | null = null;
  private dspAttached = false;

  // Random glitch & demonic tape-warp interval
  private horrorChaosTimer: number | null = null;
  private isGlitchingNow = false;

  private audioEl: HTMLAudioElement | null = null;
  private trackIndex = 0;
  private isPlaying = false;
  private isMuted = false;
  private mode: SoundMode = 'normal';
  private currentTimeSec = 0;
  private totalDurationSec = 0;
  private listeners: Set<(state: SoundState) => void> = new Set();

  // In-memory Blob URLs backed by IndexedDB so cached songs never re-download
  private blobUrls: Map<string, string> = new Map();
  private inFlightCache: Map<string, Promise<string | null>> = new Map();
  private cachedTrackIds: Set<string> = new Set();
  private isCachingAll = false;

  constructor() {
    if (typeof window !== 'undefined') {
      void this.hydrateCachedTracks();
    }
  }

  private async hydrateCachedTracks(): Promise<void> {
    let anyLoaded = false;
    for (const track of FAVORITE_PLAYLIST) {
      if (this.blobUrls.has(track.id)) continue;
      const blob = await getAudioBlobFromDb(track.src);
      if (blob) {
        const objectUrl = URL.createObjectURL(blob);
        this.blobUrls.set(track.id, objectUrl);
        this.cachedTrackIds.add(track.id);
        anyLoaded = true;
      }
    }
    if (anyLoaded) {
      const current = FAVORITE_PLAYLIST[this.trackIndex];
      const localUrl = this.blobUrls.get(current.id);
      if (this.audioEl && localUrl && !this.isPlaying && this.audioEl.src !== localUrl) {
        this.audioEl.src = localUrl;
      }
      this.emitState();
    }
  }

  private async cacheTrack(track: PlaylistTrack): Promise<string | null> {
    const existingUrl = this.blobUrls.get(track.id);
    if (existingUrl) {
      this.cachedTrackIds.add(track.id);
      return existingUrl;
    }

    const pending = this.inFlightCache.get(track.id);
    if (pending) return pending;

    const task = (async () => {
      try {
        const dbBlob = await getAudioBlobFromDb(track.src);
        if (dbBlob) {
          const url = URL.createObjectURL(dbBlob);
          this.blobUrls.set(track.id, url);
          this.cachedTrackIds.add(track.id);
          this.emitState();
          return url;
        }

        const res = await fetch(track.src, { cache: 'force-cache' });
        if (!res.ok) return null;
        const mimeType = res.headers.get('content-type') || 'audio/mp4';
        const bytes = await res.arrayBuffer();
        if (bytes.byteLength < 1000) return null;

        await saveAudioBufferToDb(track.src, bytes, mimeType);
        const blob = new Blob([bytes], { type: mimeType });
        const url = URL.createObjectURL(blob);
        this.blobUrls.set(track.id, url);
        this.cachedTrackIds.add(track.id);
        this.emitState();
        return url;
      } catch {
        return null;
      } finally {
        this.inFlightCache.delete(track.id);
      }
    })();

    this.inFlightCache.set(track.id, task);
    return task;
  }

  public async precacheAllTracks(): Promise<void> {
    if (this.isCachingAll) return;
    this.isCachingAll = true;
    this.emitState();
    try {
      for (const track of FAVORITE_PLAYLIST) {
        if (!this.blobUrls.has(track.id)) {
          await this.cacheTrack(track);
        }
      }
    } finally {
      this.isCachingAll = false;
      this.emitState();
    }
  }

  private resolvePlaybackSrc(track: PlaylistTrack): string {
    return this.blobUrls.get(track.id) ?? track.src;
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
      this.masterGain.gain.value = this.isMuted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      // Massive 5.5s abyssal haunted hall reverb impulse
      this.horrorConvolver = this.ctx.createConvolver();
      this.horrorConvolver.buffer = this.createImpulseResponse(5.5, 1.35);
      this.horrorConvolver.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private attachMediaDspGraph(): void {
    if (this.dspAttached || !this.audioEl) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.horrorConvolver) return;

    try {
      this.mediaSource = ctx.createMediaElementSource(this.audioEl);

      // Clean bypass branch (100% transparent in Normal mode)
      this.cleanBypassGain = ctx.createGain();
      this.cleanBypassGain.gain.value = this.mode === 'normal' ? 1 : 0;
      this.mediaSource.connect(this.cleanBypassGain);
      this.cleanBypassGain.connect(this.masterGain);

      // Demonic Horror Processing Branch
      this.horrorBusGain = ctx.createGain();
      this.horrorBusGain.gain.value = this.mode === 'horror' ? 1 : 0;

      // 1. Sub-bass monster rumble boost
      this.horrorLowShelf = ctx.createBiquadFilter();
      this.horrorLowShelf.type = 'lowshelf';
      this.horrorLowShelf.frequency.value = 145;
      this.horrorLowShelf.gain.value = 7.5;

      // 2. Haunting sweeping low-pass filter (muffled demonic abyss)
      this.horrorLowPass = ctx.createBiquadFilter();
      this.horrorLowPass.type = 'lowpass';
      this.horrorLowPass.frequency.value = 1650;
      this.horrorLowPass.Q.value = 2.4;

      this.horrorFilterLfo = ctx.createOscillator();
      this.horrorFilterLfo.type = 'sine';
      this.horrorFilterLfo.frequency.value = 0.23;
      const filterLfoDepth = ctx.createGain();
      filterLfoDepth.gain.value = 750;
      this.horrorFilterLfo.connect(filterLfoDepth);
      filterLfoDepth.connect(this.horrorLowPass.frequency);
      this.horrorFilterLfo.start();

      // 3. Asymmetric overdrive wave-shaper for raspy monster vocals
      this.horrorDistortion = ctx.createWaveShaper();
      this.horrorDistortion.curve = createDemonicDistortionCurve(34);
      this.horrorDistortion.oversample = '2x';

      // 4. Ring modulator growl parallel layer (~46Hz demonic vocal shudder)
      this.horrorRingModGain = ctx.createGain();
      this.horrorRingModGain.gain.value = 0.25;
      this.horrorRingOsc = ctx.createOscillator();
      this.horrorRingOsc.type = 'sawtooth';
      this.horrorRingOsc.frequency.value = 46;
      const ringOscDepth = ctx.createGain();
      ringOscDepth.gain.value = 0.45;
      this.horrorRingOsc.connect(ringOscDepth);
      ringOscDepth.connect(this.horrorRingModGain.gain);
      this.horrorRingOsc.start();

      // 5. Haunting feedback slap delay
      this.horrorDelay = ctx.createDelay(2.0);
      this.horrorDelay.delayTime.value = 0.29;
      this.horrorDelayFeedback = ctx.createGain();
      this.horrorDelayFeedback.gain.value = 0.44;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1100;
      this.horrorDelay.connect(delayFilter);
      delayFilter.connect(this.horrorDelayFeedback);
      this.horrorDelayFeedback.connect(this.horrorDelay);

      // 6. Mix dry processed + delay + massive abyss reverb
      this.horrorDryMixGain = ctx.createGain();
      this.horrorDryMixGain.gain.value = 0.52;
      this.horrorReverbWetGain = ctx.createGain();
      this.horrorReverbWetGain.gain.value = 0.92;

      // Wire chain: mediaSource -> horrorBusGain -> lowShelf -> lowPass -> distortion
      this.mediaSource.connect(this.horrorBusGain);
      this.horrorBusGain.connect(this.horrorLowShelf);
      this.horrorLowShelf.connect(this.horrorLowPass);
      this.horrorLowPass.connect(this.horrorDistortion);

      // Main distorted path + ring-mod growl path -> dry/delay/reverb
      this.horrorDistortion.connect(this.horrorDryMixGain);
      this.horrorDistortion.connect(this.horrorRingModGain);
      this.horrorRingModGain.connect(this.horrorDryMixGain);

      this.horrorDryMixGain.connect(this.masterGain);
      this.horrorDryMixGain.connect(this.horrorDelay);
      this.horrorDelay.connect(this.horrorReverbWetGain);
      this.horrorDryMixGain.connect(this.horrorReverbWetGain);
      this.horrorReverbWetGain.connect(this.horrorConvolver);

      this.dspAttached = true;
    } catch {
      // Fallback safely: native HTMLAudioElement continues playing if WebAudio attach fails
      this.dspAttached = false;
    }
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.crossOrigin = 'anonymous';
      audio.volume = 0.88;
      audio.src = this.resolvePlaybackSrc(FAVORITE_PLAYLIST[this.trackIndex]);

      audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(audio.duration)) {
          this.totalDurationSec = audio.duration;
          this.emitState();
        }
      });

      audio.addEventListener('timeupdate', () => {
        this.currentTimeSec = audio.currentTime || 0;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          this.totalDurationSec = audio.duration;
        }
        this.emitState();
      });

      audio.addEventListener('ended', () => {
        this.nextTrack(true);
      });

      audio.addEventListener('play', () => {
        this.isPlaying = true;
        this.syncChaosLoop();
        this.emitState();
      });

      audio.addEventListener('pause', () => {
        this.isPlaying = false;
        this.syncChaosLoop();
        this.emitState();
      });

      this.audioEl = audio;
      this.applyPlaybackEffect();
    }
    return this.audioEl;
  }

  private applyPlaybackEffect(): void {
    const audio = this.audioEl;
    if (audio) {
      audio.muted = this.isMuted;

      // Demonic deep monster pitch-drop in Horror Mode
      const baseRate = this.mode === 'horror' ? 0.68 : 1.0;
      try {
        audio.playbackRate = baseRate;
        const extended = audio as HTMLAudioElement & {
          preservesPitch?: boolean;
          mozPreservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
        };
        extended.preservesPitch = this.mode !== 'horror';
        extended.mozPreservesPitch = this.mode !== 'horror';
        extended.webkitPreservesPitch = this.mode !== 'horror';
      } catch {
        // ignore unsupported pitch flags
      }
    }

    if (this.ctx && this.dspAttached && this.cleanBypassGain && this.horrorBusGain) {
      const now = this.ctx.currentTime;
      if (this.mode === 'horror') {
        this.cleanBypassGain.gain.setTargetAtTime(0, now, 0.08);
        this.horrorBusGain.gain.setTargetAtTime(1, now, 0.08);
      } else {
        this.cleanBypassGain.gain.setTargetAtTime(1, now, 0.08);
        this.horrorBusGain.gain.setTargetAtTime(0, now, 0.08);
      }
    }

    this.syncChaosLoop();
  }

  // Random demonic tape-warp, glitch stutters, ring-mod shifts, and haunted bursts
  private syncChaosLoop(): void {
    if (this.horrorChaosTimer !== null) {
      window.clearInterval(this.horrorChaosTimer);
      this.horrorChaosTimer = null;
    }

    if (this.mode !== 'horror' || !this.isPlaying) return;

    this.horrorChaosTimer = window.setInterval(() => {
      const audio = this.audioEl;
      if (!audio || audio.paused || this.mode !== 'horror' || this.isGlitchingNow) return;

      // 1. Random demonic pitch/speed instability (slow monster -> possessed wobble)
      const wobbleRate = 0.6 + Math.random() * 0.22; // 0.60x to 0.82x monster pitch
      try {
        audio.playbackRate = wobbleRate;
      } catch {
        // ignore
      }

      // 2. Randomize monster ring-modulator frequency & delay time slightly for eerie detune
      if (this.ctx && this.dspAttached && this.horrorRingOsc && this.horrorDelay) {
        const now = this.ctx.currentTime;
        const monsterHz = 34 + Math.random() * 34; // 34Hz - 68Hz deep demon throat growl
        this.horrorRingOsc.frequency.setTargetAtTime(monsterHz, now, 0.08);
        const randomDelay = 0.21 + Math.random() * 0.17;
        this.horrorDelay.delayTime.setTargetAtTime(randomDelay, now, 0.12);
      }

      const roll = Math.random();

      // 3. Random tape stutter / rewind glitch (~24% chance every cycle)
      if (roll < 0.24 && audio.currentTime > 1.2) {
        this.triggerGlitchStutter(audio);
      } else if (roll > 0.84) {
        // 4. Random haunted static scrape or demonic deep growl spike (~16% chance)
        this.playRandomDemonicAnomaly();
      }
    }, 650);
  }

  private triggerGlitchStutter(audio: HTMLAudioElement): void {
    this.isGlitchingNow = true;
    const savedTime = audio.currentTime;
    const stutterBack = 0.12 + Math.random() * 0.24;

    // Brief demonic rapid-skip stutter (2-3 jagged jumps + static pop)
    this.playGlitchBurstSfx();
    try {
      audio.playbackRate = 0.54;
      audio.currentTime = Math.max(0, savedTime - stutterBack);
    } catch {
      // ignore seek errors
    }

    window.setTimeout(() => {
      if (this.mode !== 'horror' || audio.paused) {
        this.isGlitchingNow = false;
        return;
      }
      try {
        audio.currentTime = Math.max(0, savedTime - stutterBack * 0.55);
        audio.playbackRate = 0.88; // sudden pitch spike glitch!
      } catch {
        // ignore
      }
    }, 140);

    window.setTimeout(() => {
      if (this.mode === 'horror' && !audio.paused) {
        try {
          audio.playbackRate = 0.67;
        } catch {
          // ignore
        }
      }
      this.isGlitchingNow = false;
    }, 310);
  }

  private playGlitchBurstSfx(): void {
    if (this.isMuted) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.horrorConvolver) return;

    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.09);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      // Bit-crushed jagged glitch noise
      const sample = i % 6 === 0 ? Math.random() * 2 - 1 : ch[Math.max(0, i - 1)];
      ch[i] = sample * Math.pow(1 - i / len, 1.4);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900 + Math.random() * 1900, now);
    bp.Q.value = 3.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    g.connect(this.horrorConvolver);
    src.start(now);
  }

  private playRandomDemonicAnomaly(): void {
    if (this.isMuted) return;
    const ctx = this.ctx;
    if (!ctx || !this.masterGain || !this.horrorConvolver) return;

    const now = ctx.currentTime;
    // Deep monster growl chord + eerie descending shriek in reverb
    const baseMidi = 24 + Math.floor(Math.random() * 7);
    [baseMidi, baseMidi + 1, baseMidi + 6].forEach((m, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'sawtooth' : 'triangle';
      const startF = midiToFreq(m);
      osc.frequency.setValueAtTime(startF, now);
      osc.frequency.exponentialRampToValueAtTime(startF * 0.72, now + 1.4);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(650, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.masterGain!);
      g.connect(this.horrorConvolver!);
      osc.start(now);
      osc.stop(now + 1.6);
    });
  }

  private createImpulseResponse(durationSec: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        const white = Math.random() * 2 - 1;
        // Dark cavernous hall damping
        lp = lp + 0.065 * (white - lp);
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  public start(): void {
    this.ensureContext();
    const audio = this.ensureAudioElement();
    if (!audio) return;
    this.attachMediaDspGraph();

    if (this.isPlaying && !audio.paused) {
      this.applyPlaybackEffect();
      return;
    }

    const currentTrack = FAVORITE_PLAYLIST[this.trackIndex];
    const cachedUrl = this.blobUrls.get(currentTrack.id);
    if (cachedUrl && audio.src !== cachedUrl) {
      const resumeAt = audio.currentTime || 0;
      audio.src = cachedUrl;
      audio.currentTime = resumeAt;
    }

    this.applyPlaybackEffect();
    void audio.play().catch(() => {
      this.isPlaying = false;
      this.emitState();
    });

    void this.precacheAllTracks();
  }

  public pause(): void {
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.isPlaying = false;
    this.syncChaosLoop();
    this.emitState();
  }

  public togglePlay(): void {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.start();
    }
  }

  public selectTrack(index: number, autoplay = true): void {
    const normalized =
      ((index % FAVORITE_PLAYLIST.length) + FAVORITE_PLAYLIST.length) % FAVORITE_PLAYLIST.length;
    this.trackIndex = normalized;
    this.currentTimeSec = 0;
    this.totalDurationSec = 0;

    const track = FAVORITE_PLAYLIST[normalized];
    this.ensureContext();
    const audio = this.ensureAudioElement();
    this.attachMediaDspGraph();

    if (audio) {
      const wasPlaying = this.isPlaying;
      audio.src = this.resolvePlaybackSrc(track);
      audio.currentTime = 0;
      this.applyPlaybackEffect();
      if (autoplay || wasPlaying) {
        void audio.play().catch(() => {
          this.isPlaying = false;
          this.emitState();
        });
      }
    }

    if (!this.blobUrls.has(track.id)) {
      void this.cacheTrack(track);
    }
    this.emitState();
  }

  public nextTrack(autoplay = true): void {
    this.selectTrack(this.trackIndex + 1, autoplay);
  }

  public prevTrack(autoplay = true): void {
    this.selectTrack(this.trackIndex - 1, autoplay);
  }

  public toggleMute(): void {
    this.isMuted = !this.isMuted;
    if (this.audioEl) {
      this.audioEl.muted = this.isMuted;
    }
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.85, ctx.currentTime, 0.04);
    }
    this.emitState();
  }

  public setMode(nextMode: SoundMode): void {
    if (this.mode === nextMode) return;
    this.mode = nextMode;
    this.ensureContext();
    this.ensureAudioElement();
    this.attachMediaDspGraph();
    this.applyPlaybackEffect();

    if (nextMode === 'horror') {
      this.playHorrorStinger();
      if (!this.isPlaying) {
        this.start();
      }
    }
    this.emitState();
  }

  // Retro VN text blip SFX
  public playTextBlip(pitchMultiplier = 1): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = this.mode === 'horror' ? 'sawtooth' : 'square';
    const baseFreq = this.mode === 'horror' ? 120 + Math.random() * 45 : 580;
    osc.frequency.setValueAtTime(baseFreq * pitchMultiplier, now);

    g.gain.setValueAtTime(0.035, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Page navigation glass chime
  public playPageChime(): void {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = this.mode === 'horror' ? [45, 46] : [72, 79];
    notes.forEach((m, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = this.mode === 'horror' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(midiToFreq(m), now + idx * 0.05);
      g.gain.setValueAtTime(0.05, now + idx * 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.35);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.38);
    });
  }

  // Startling "DUAR!" untuned piano chord slam when clicking "Mempelajari Bahasa Asing"
  public playUntunedPianoSlam(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.horrorConvolver) return;
    if (this.isMuted) return;
    const now = ctx.currentTime;

    const noiseLen = Math.floor(ctx.sampleRate * 0.14);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / noiseLen, 2.5);
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(620, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.42, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noiseGain.connect(this.horrorConvolver);
    noiseSrc.start(now);

    const slamNotes = [29, 30, 41, 42, 47, 54, 65, 66, 78];
    slamNotes.forEach((midi) => {
      const freq = midiToFreq(midi);
      [-46, 39].forEach((detuneCents, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detuneCents + (Math.random() * 18 - 9), now);
        osc.detune.linearRampToValueAtTime(detuneCents - 35, now + 2.4);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3600, now);
        filter.frequency.exponentialRampToValueAtTime(280, now + 2.3);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

        osc.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain!);
        g.connect(this.horrorConvolver!);
        osc.start(now);
        osc.stop(now + 2.7);
      });
    });
  }

  // Disturbing 4th-wall horror breach stinger
  public playHorrorStinger(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.horrorConvolver) return;
    const now = ctx.currentTime;

    [24, 25, 36, 37, 42, 61, 73].forEach((m) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(midiToFreq(m), now);
      osc.detune.setValueAtTime(Math.random() * 40 - 20, now);
      osc.frequency.exponentialRampToValueAtTime(midiToFreq(m) * 0.84, now + 2.6);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      osc.connect(g);
      g.connect(this.masterGain!);
      g.connect(this.horrorConvolver!);
      osc.start(now);
      osc.stop(now + 2.9);
    });
  }

  public getState(): SoundState {
    const currentTrack = FAVORITE_PLAYLIST[this.trackIndex];
    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      mode: this.mode,
      currentTimeSec: this.currentTimeSec,
      totalDurationSec: this.totalDurationSec,
      trackIndex: this.trackIndex,
      currentTrack,
      playlist: FAVORITE_PLAYLIST,
      currentSection:
        this.mode === 'horror'
          ? currentTrack.horrorTitle
          : `${currentTrack.title} — ${currentTrack.artist}`,
      cachedTrackIds: Array.from(this.cachedTrackIds),
      isCachingAll: this.isCachingAll,
    };
  }

  public subscribe(listener: (state: SoundState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitState(): void {
    const snapshot = this.getState();
    this.listeners.forEach((cb) => cb(snapshot));
  }
}

export const soundManager = new PlaylistSoundManager();

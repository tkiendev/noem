// Trình phát hộp nhạc Giáng Sinh tổng hợp mượt mà bằng Web Audio API (không cần file âm thanh ngoài)

interface MusicNote {
  freq: number;
  duration: number; // tính theo phách
}

// Giai điệu hộp nhạc êm dịu "We Wish You a Merry Christmas"
const MELODY: MusicNote[] = [
  { freq: 293.66, duration: 1 },
  { freq: 392.0, duration: 1 },
  { freq: 392.0, duration: 0.5 },
  { freq: 440.0, duration: 0.5 },
  { freq: 392.0, duration: 0.5 },
  { freq: 369.99, duration: 0.5 },
  { freq: 329.63, duration: 1 },
  { freq: 329.63, duration: 1 },

  { freq: 329.63, duration: 1 },
  { freq: 440.0, duration: 1 },
  { freq: 440.0, duration: 0.5 },
  { freq: 493.88, duration: 0.5 },
  { freq: 440.0, duration: 0.5 },
  { freq: 392.0, duration: 0.5 },
  { freq: 369.99, duration: 1 },
  { freq: 293.66, duration: 1 },

  { freq: 293.66, duration: 1 },
  { freq: 493.88, duration: 1 },
  { freq: 493.88, duration: 0.5 },
  { freq: 523.25, duration: 0.5 },
  { freq: 493.88, duration: 0.5 },
  { freq: 440.0, duration: 0.5 },
  { freq: 392.0, duration: 1 },
  { freq: 329.63, duration: 1 },

  { freq: 293.66, duration: 0.5 },
  { freq: 293.66, duration: 0.5 },
  { freq: 329.63, duration: 1 },
  { freq: 440.0, duration: 1 },
  { freq: 369.99, duration: 1 },
  { freq: 392.0, duration: 2 },
  { freq: 0, duration: 1 },
];

class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private noteIndex = 0;
  private unlockBound = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.22;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private bindUnlockOnGesture(): void {
    if (this.unlockBound) return;
    this.unlockBound = true;

    const unlock = () => {
      if (!this.ctx) return;
      void this.ctx.resume().then(() => {
        if (this.ctx?.state === 'running') {
          cleanup();
        }
      });
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
      this.unlockBound = false;
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  private playBellNote(freq: number, durationSec: number): void {
    if (!this.ctx || !this.masterGain || freq <= 0) return;
    // Tránh dồn nốt khi trình duyệt đang tạm khóa AudioContext
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.14, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.42, now + 0.018);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(durationSec * 1.4, 0.9));

    osc1.connect(noteGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    const stopTime = now + Math.max(durationSec * 1.5, 1.0);
    osc1.stop(stopTime);
    osc2.stop(stopTime);
  }

  public playChimeSparkle(): void {
    if (!this.isPlaying) return;
    const ctx = this.ensureContext();
    if (ctx.state !== 'running') return;
    const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    freqs.forEach((f, idx) => {
      window.setTimeout(() => {
        if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
        this.playBellNote(f, 0.8);
      }, idx * 85);
    });
  }

  public playCatMeow(): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    const now = ctx.currentTime;
    const voice = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const envelope = ctx.createGain();

    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(620, now);
    voice.frequency.exponentialRampToValueAtTime(880, now + 0.13);
    voice.frequency.exponentialRampToValueAtTime(430, now + 0.68);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(1240, now);
    overtone.frequency.exponentialRampToValueAtTime(1760, now + 0.13);
    overtone.frequency.exponentialRampToValueAtTime(860, now + 0.68);
    overtoneGain.gain.setValueAtTime(0.16, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1500, now);
    filter.frequency.linearRampToValueAtTime(2050, now + 0.14);
    filter.frequency.linearRampToValueAtTime(950, now + 0.68);

    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.linearRampToValueAtTime(0.58, now + 0.04);
    envelope.gain.setValueAtTime(0.42, now + 0.24);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.76);

    voice.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(envelope);
    envelope.connect(this.masterGain);

    voice.start(now);
    overtone.start(now);
    voice.stop(now + 0.8);
    overtone.stop(now + 0.8);
  }

  private scheduleNextNote(): void {
    if (!this.isPlaying) return;

    // Nếu trình duyệt đang tạm giữ suspended, chờ mở khóa mà không làm trôi giai điệu
    if (!this.ctx || this.ctx.state !== 'running') {
      this.timerId = window.setTimeout(() => {
        this.scheduleNextNote();
      }, 150);
      return;
    }

    const note = MELODY[this.noteIndex % MELODY.length];
    const beatMs = 440;
    const durationMs = note.duration * beatMs;

    if (note.freq > 0) {
      this.playBellNote(note.freq, durationMs / 1000);
    }

    this.noteIndex = (this.noteIndex + 1) % MELODY.length;
    this.timerId = window.setTimeout(() => {
      this.scheduleNextNote();
    }, durationMs);
  }

  public start(): boolean {
    try {
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') {
        this.bindUnlockOnGesture();
      }
      if (this.isPlaying) return true;
      this.isPlaying = true;
      this.scheduleNextNote();
      return true;
    } catch {
      return false;
    }
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}

export const audioEngine = new ChristmasAudioEngine();

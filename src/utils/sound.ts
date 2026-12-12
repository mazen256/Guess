// Zero-dependency Web Audio API cartoon sound effects engine

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.16,
    delay = 0,
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playPop() {
    this.playTone(360, 620, 0.09, 'sine', 0.14);
  }

  public playCardFlip(eliminated: boolean) {
    if (eliminated) {
      this.playTone(480, 220, 0.11, 'triangle', 0.14);
    } else {
      this.playTone(260, 520, 0.11, 'triangle', 0.13);
    }
  }

  public playQuestion() {
    this.playTone(440, 520, 0.1, 'sine', 0.12, 0);
    this.playTone(554, 680, 0.14, 'sine', 0.13, 0.09);
  }

  public playAnswer(isYes: boolean) {
    if (isYes) {
      this.playTone(523.25, 659.25, 0.12, 'triangle', 0.16, 0);
      this.playTone(659.25, 783.99, 0.18, 'triangle', 0.16, 0.1);
    } else {
      this.playTone(330, 260, 0.14, 'sawtooth', 0.08, 0);
      this.playTone(260, 210, 0.18, 'triangle', 0.12, 0.11);
    }
  }

  public playWrongGuess() {
    this.playTone(220, 175, 0.16, 'sawtooth', 0.09, 0);
    this.playTone(175, 130, 0.24, 'sawtooth', 0.09, 0.14);
  }

  public playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.02, 0.22, 'triangle', 0.16, idx * 0.1);
    });
  }

  public playLose() {
    const notes = [440, 392, 349.23, 293.66];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 0.96, 0.22, 'triangle', 0.13, idx * 0.12);
    });
  }
}

export const soundEngine = new SoundEngine();

// Web Audio API Synthesizer for RakshakAI Cyber Sounds & Musical Alert Themes

class CyberAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // Play musical alert theme based on verdict
  public playVerdictMusic(verdict: 'PHISHING' | 'FRAUD' | 'SPAM' | 'AUTHENTIC' | 'SUSPICIOUS') {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    if (verdict === 'FRAUD' || verdict === 'PHISHING' || verdict === 'SUSPICIOUS') {
      // DANGER / THREAT THEME: Dark synth alarm motif & minor triad sequence
      this.playThreatSequence(now);
      this.speakVerdict(`Security Alert! ${verdict} detected! Take caution.`);
    } else if (verdict === 'SPAM') {
      // SPAM THEME: Double-pulse warning tone
      this.playSpamSequence(now);
      this.speakVerdict(`Spam message detected.`);
    } else {
      // SAFE / AUTHENTIC THEME: Harmonic ascending major chord chime with echo
      this.playSafeSequence(now);
      this.speakVerdict(`Verified Safe and Authentic.`);
    }
  }

  // 1. Threat Alarm Music (Minor Chord Stabs + Siren Synth)
  private playThreatSequence(startTime: number) {
    if (!this.ctx) return;

    // Frequencies for a dark minor triad (e.g. A3, C4, E4, A4) with low sub-bass
    const freqs = [220, 261.63, 329.63, 440];

    freqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime + idx * 0.1);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, startTime + idx * 0.1 + 0.3);

      gain.gain.setValueAtTime(0, startTime + idx * 0.1);
      gain.gain.linearRampToValueAtTime(0.18, startTime + idx * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + idx * 0.1 + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(startTime + idx * 0.1);
      osc.stop(startTime + idx * 0.1 + 0.45);
    });

    // Sub-bass rumble pulse
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, startTime);
    sub.frequency.linearRampToValueAtTime(55, startTime + 0.6);

    subGain.gain.setValueAtTime(0.25, startTime);
    subGain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.6);

    sub.connect(subGain);
    subGain.connect(this.ctx.destination);

    sub.start(startTime);
    sub.stop(startTime + 0.65);
  }

  // 2. Safe & Authentic Music (Ascending Major Chime / Shimmer)
  private playSafeSequence(startTime: number) {
    if (!this.ctx) return;

    // Frequencies for C major arpeggio (C4, E4, G4, C5, E5)
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25];

    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime + idx * 0.08);

      // Soft metallic bell envelope
      gain.gain.setValueAtTime(0, startTime + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.18, startTime + idx * 0.08 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + idx * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(startTime + idx * 0.08);
      osc.stop(startTime + idx * 0.08 + 0.65);
    });
  }

  // 3. Spam Warning Pulse
  private playSpamSequence(startTime: number) {
    if (!this.ctx) return;

    [400, 300].forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime + idx * 0.15);

      gain.gain.setValueAtTime(0.15, startTime + idx * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + idx * 0.15 + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(startTime + idx * 0.15);
      osc.stop(startTime + idx * 0.15 + 0.22);
    });
  }

  // Voice Speech Synthesizer
  public speakVerdict(text: string) {
    if (this.isMuted || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  }

  // Force unlock browser audio context on click
  public unlockAudio() {
    this.initContext();
  }
}

export const cyberAudio = new CyberAudioEngine();

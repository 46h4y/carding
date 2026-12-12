/**
 * Lush synthesized coastal romantic soundtrack using Web Audio API:
 * warm fingerpicked acoustic guitar arpeggio + expressive bansuri flute lead
 * routed through a soft stereo convolution reverb.
 */

const PROGRESSION = [
  // [bass, arp1, arp2, arp3, melody] in Hz (D major / B minor coastal folk mood)
  [146.83, 220.0, 293.66, 369.99, 587.33], // D
  [146.83, 220.0, 293.66, 440.0, 554.37],  // Dmaj7
  [123.47, 220.0, 293.66, 369.99, 493.88], // Bm7
  [123.47, 220.0, 293.66, 369.99, 440.0],  // Bm7
  [98.0, 196.0, 246.94, 329.63, 392.0],    // G6
  [110.0, 220.0, 277.18, 329.63, 440.0],   // A
  [146.83, 220.0, 293.66, 369.99, 587.33], // D
  [110.0, 220.0, 293.66, 329.63, 493.88]   // Asus4 -> A
];

export class AmbientMelody {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverb = null;
    this.isPlaying = false;
    this.timerId = null;
    this.bar = 0;
    this.subStep = 0;
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  start() {
    if (this.isPlaying) return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.001;

      this.reverb = this.createReverb(2.4, 2.8);
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.38;

      this.master.connect(this.ctx.destination);
      this.master.connect(this.reverb);
      this.reverb.connect(wetGain);
      wetGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.001, this.master.gain.value), now);
    this.master.gain.exponentialRampToValueAtTime(0.24, now + 1.0);

    this.isPlaying = true;
    this.playBeat();
    this.timerId = setInterval(() => {
      if (this.isPlaying) this.playBeat();
    }, 520);
  }

  stop() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    clearInterval(this.timerId);
    this.timerId = null;

    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.001, this.master.gain.value), now);
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    }
  }

  createReverb(seconds, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const convolver = this.ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  playBeat() {
    if (!this.ctx || !this.master) return;
    const chord = PROGRESSION[this.bar % PROGRESSION.length];
    const now = this.ctx.currentTime;

    // Warm nylon-string guitar arpeggio note on each step
    const noteIndex = this.subStep % 4;
    this.playGuitarPluck(chord[noteIndex], now, noteIndex === 0 ? 0.24 : 0.16);

    // Expressive bansuri flute melody on beat 0 and subtle echo on beat 2
    if (this.subStep === 0) {
      this.playBansuriNote(chord[4], now + 0.08, 1.9, 0.14);
    } else if (this.subStep === 2 && this.bar % 2 === 1) {
      this.playBansuriNote(chord[3], now + 0.04, 1.2, 0.09);
    }

    this.subStep += 1;
    if (this.subStep >= 4) {
      this.subStep = 0;
      this.bar += 1;
    }
  }

  playGuitarPluck(freq, startTime, volume) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + 1.4);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + 1.6);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    osc.start(startTime);
    osc.stop(startTime + 1.65);
  }

  playBansuriNote(freq, startTime, duration, volume) {
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.985, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.16);

    // Gentle breath vibrato
    lfo.frequency.value = 4.6;
    lfoGain.gain.value = 2.4;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(gain);
    gain.connect(this.master);

    osc.start(startTime);
    lfo.start(startTime);
    osc.stop(startTime + duration + 0.05);
    lfo.stop(startTime + duration + 0.05);
  }
}

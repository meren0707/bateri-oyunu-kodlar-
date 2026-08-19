// Lightweight drum synthesizer built on the Web Audio API.
// All sounds are generated procedurally, so the game ships with zero audio assets.

export type DrumId =
  | 'kick'
  | 'snare'
  | 'hihat'
  | 'openhat'
  | 'clap'
  | 'tom'
  | 'rim'
  | 'crash';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function getContext(): AudioContext {
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  return ctx;
}

// Browsers suspend audio until a user gesture; call this on first interaction.
export async function unlockAudio(): Promise<void> {
  const audio = getContext();
  if (audio.state === 'suspended') {
    await audio.resume();
  }
}

function noiseBuffer(audio: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(audio.sampleRate * seconds);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function envGain(audio: AudioContext, peak: number, decay: number): GainNode {
  const gain = audio.createGain();
  const now = audio.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
  return gain;
}

function playKick(audio: AudioContext, out: AudioNode) {
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = envGain(audio, 1.0, 0.5);
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(45, now + 0.4);
  osc.connect(gain).connect(out);
  osc.start(now);
  osc.stop(now + 0.5);
}

function playSnare(audio: AudioContext, out: AudioNode) {
  const now = audio.currentTime;
  const noise = audio.createBufferSource();
  noise.buffer = noiseBuffer(audio, 0.2);
  const noiseFilter = audio.createBiquadFilter();
  noiseFilter.type = 'highpass';
  noiseFilter.frequency.value = 1200;
  const noiseGain = envGain(audio, 0.7, 0.2);
  noise.connect(noiseFilter).connect(noiseGain).connect(out);

  const osc = audio.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(180, now);
  const oscGain = envGain(audio, 0.4, 0.12);
  osc.connect(oscGain).connect(out);

  noise.start(now);
  noise.stop(now + 0.2);
  osc.start(now);
  osc.stop(now + 0.12);
}

function playHat(audio: AudioContext, out: AudioNode, decay: number) {
  const now = audio.currentTime;
  const noise = audio.createBufferSource();
  noise.buffer = noiseBuffer(audio, decay + 0.05);
  const filter = audio.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 7000;
  const gain = envGain(audio, 0.5, decay);
  noise.connect(filter).connect(gain).connect(out);
  noise.start(now);
  noise.stop(now + decay + 0.05);
}

function playClap(audio: AudioContext, out: AudioNode) {
  const now = audio.currentTime;
  for (let i = 0; i < 3; i += 1) {
    const noise = audio.createBufferSource();
    noise.buffer = noiseBuffer(audio, 0.1);
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1500;
    const gain = audio.createGain();
    const start = now + i * 0.02;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.6, start + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
    noise.connect(filter).connect(gain).connect(out);
    noise.start(start);
    noise.stop(start + 0.12);
  }
}

function playTom(audio: AudioContext, out: AudioNode) {
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(90, now + 0.35);
  const gain = envGain(audio, 0.8, 0.4);
  osc.connect(gain).connect(out);
  osc.start(now);
  osc.stop(now + 0.4);
}

function playRim(audio: AudioContext, out: AudioNode) {
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  osc.type = 'square';
  osc.frequency.setValueAtTime(400, now);
  const gain = envGain(audio, 0.35, 0.06);
  osc.connect(gain).connect(out);
  osc.start(now);
  osc.stop(now + 0.06);
}

function playCrash(audio: AudioContext, out: AudioNode) {
  const now = audio.currentTime;
  const noise = audio.createBufferSource();
  noise.buffer = noiseBuffer(audio, 1.2);
  const filter = audio.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 5000;
  const gain = envGain(audio, 0.5, 1.1);
  noise.connect(filter).connect(gain).connect(out);
  noise.start(now);
  noise.stop(now + 1.2);
}

export function playDrum(id: DrumId): void {
  const audio = getContext();
  if (!master) return;
  switch (id) {
    case 'kick':
      playKick(audio, master);
      break;
    case 'snare':
      playSnare(audio, master);
      break;
    case 'hihat':
      playHat(audio, master, 0.08);
      break;
    case 'openhat':
      playHat(audio, master, 0.35);
      break;
    case 'clap':
      playClap(audio, master);
      break;
    case 'tom':
      playTom(audio, master);
      break;
    case 'rim':
      playRim(audio, master);
      break;
    case 'crash':
      playCrash(audio, master);
      break;
  }
}

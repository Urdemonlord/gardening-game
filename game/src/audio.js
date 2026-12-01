// Tiny WebAudio synth: planting, watering, harvest, coins and errors, no audio
// files. Created lazily on the first pointer interaction (browsers require it).
let context = null;

function audioContext() {
  if (context) return context;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    context = AC ? new AC() : null;
  } catch {
    context = null;
  }
  return context;
}

export function unlockAudio() {
  const ac = audioContext();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

function blip(freq, seconds, type = 'sine', gain = 0.08, when = 0) {
  const ac = audioContext();
  if (!ac) return;
  const start = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function playPlant() {
  blip(320, 0.12, 'triangle', 0.07);
  blip(480, 0.14, 'triangle', 0.06, 0.07);
}

export function playWater() {
  blip(900, 0.1, 'sine', 0.05);
  blip(620, 0.12, 'sine', 0.05, 0.08);
  blip(420, 0.16, 'sine', 0.05, 0.16);
}

export function playHarvest() {
  blip(523, 0.1, 'triangle', 0.08);
  blip(659, 0.1, 'triangle', 0.08, 0.08);
  blip(784, 0.16, 'triangle', 0.08, 0.16);
}

export function playCoin() {
  blip(1046, 0.09, 'sine', 0.06);
  blip(1318, 0.14, 'sine', 0.05, 0.07);
}

export function playError() {
  blip(160, 0.16, 'square', 0.04);
}

export function playShoo() {
  blip(700, 0.07, 'square', 0.04);
  blip(500, 0.09, 'square', 0.04, 0.06);
}

export function playDay() {
  blip(392, 0.14, 'triangle', 0.06);
  blip(523, 0.2, 'triangle', 0.06, 0.12);
}

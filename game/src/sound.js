// Tiny synthesized sounds: no audio files, no network. Every sound is a
// short WebAudio oscillator blip, played only after the player has pressed
// a key or clicked, so browsers allow it. `muted` silences them all.
let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, seconds, type = 'sine', volume = 0.05, when = 0) {
  if (muted) return;
  try {
    context ??= new (window.AudioContext ?? window.webkitAudioContext)();
    if (context.state === 'suspended') void context.resume();
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, context.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + when + seconds);
    osc.connect(gain).connect(context.destination);
    osc.start(context.currentTime + when);
    osc.stop(context.currentTime + when + seconds);
  } catch {
    // Sound is garnish: a browser without WebAudio still plays fine.
  }
}

/** A soft click for a typed letter or a pressed key. */
export function playKey() {
  tone(620, 0.05, 'triangle', 0.03);
}

/** A bright two-note chime for a hit letter, three notes for a forge. */
export function playHit() {
  tone(523, 0.09, 'sine', 0.05);
  tone(784, 0.12, 'sine', 0.05, 0.08);
}

/** A warm rising arpeggio when a word is forged. */
export function playForge() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.16, 'sine', 0.05, i * 0.09));
}

/** A low, short buzz when a commission is lost. */
export function playFail() {
  tone(180, 0.25, 'sawtooth', 0.04);
  tone(140, 0.3, 'sawtooth', 0.04, 0.12);
}

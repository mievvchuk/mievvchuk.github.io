/**
 * Усі звуки синтезує Web Audio, тому файлів і чужих записів немає.
 * Контекст створюється лише після того, як користувач сам увімкнув звук.
 */
let context: AudioContext | null = null;
let output: GainNode | null = null;
let hum: { stop: () => void } | null = null;
let enabled = false;

function tone(frequency: number, at: number, duration: number, volume: number, type: OscillatorType = 'sine') {
  if (!enabled || !context || !output) return;
  const start = context.currentTime + at;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.03, duration / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(output);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

/** Шум вентилятора: рожевий шум крізь низькочастотний фільтр. */
function startHum() {
  if (!context || !output || hum) return;
  const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = last * 0.98 + (Math.random() * 2 - 1) * 0.02;
    data[i] = last * 4;
  }
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = 340;
  gain.gain.value = 0.09;
  source.connect(filter).connect(gain).connect(output);
  source.start();
  hum = { stop: () => source.stop() };
}

const stopHum = () => {
  hum?.stop();
  hum = null;
};

export const sound = {
  async setEnabled(value: boolean) {
    enabled = value;
    if (!value) {
      stopHum();
      await context?.suspend();
      return;
    }
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = 0.5;
      output.connect(context.destination);
    }
    await context.resume();
  },
  /** Вмикання комп'ютера: короткий сигнал POST і вентилятор. */
  power() {
    tone(988, 0, 0.16, 0.12, 'square');
    if (enabled) startHum();
  },
  quiet: stopHum,
  tick: () => tone(2400 + Math.random() * 500, 0, 0.012, 0.015, 'square'),
  click: () => tone(1500, 0, 0.03, 0.05, 'triangle'),
  error() {
    tone(392, 0, 0.22, 0.14, 'triangle');
    tone(311, 0.09, 0.3, 0.12, 'triangle');
  },
  /** Власна мелодія запуску. */
  startup() {
    [262, 392, 523, 659, 784].forEach((note, i) => tone(note, i * 0.17, 1.9 - i * 0.15, 0.085));
    tone(131, 0, 2.4, 0.09);
  },
  shutdown() {
    [659, 523, 392, 262].forEach((note, i) => tone(note, i * 0.2, 1.1, 0.085));
  },
};

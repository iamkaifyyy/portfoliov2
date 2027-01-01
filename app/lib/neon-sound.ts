export function playElectricitySound(ctx: AudioContext, volume = 1) {
  if (ctx.state !== "running") return;

  const now = ctx.currentTime;
  const duration = 0.44;

  // Low-frequency electrical transformer buzz (60Hz / 120Hz hum)
  const hum = ctx.createOscillator();
  const humFilter = ctx.createBiquadFilter();
  const humGain = ctx.createGain();
  hum.type = "sawtooth";
  hum.frequency.setValueAtTime(120, now);
  hum.frequency.setValueAtTime(112, now + 0.14);
  hum.frequency.setValueAtTime(126, now + 0.24);
  humFilter.type = "bandpass";
  humFilter.frequency.setValueAtTime(340, now);
  humFilter.Q.setValueAtTime(2.5, now);

  humGain.gain.setValueAtTime(0.0001, now);
  humGain.gain.linearRampToValueAtTime(0.06 * volume, now + 0.02);
  humGain.gain.setValueAtTime(0.005 * volume, now + 0.08);
  humGain.gain.linearRampToValueAtTime(0.055 * volume, now + 0.15);
  humGain.gain.setValueAtTime(0.004 * volume, now + 0.22);
  humGain.gain.linearRampToValueAtTime(0.04 * volume, now + 0.29);
  humGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  hum.connect(humFilter);
  humFilter.connect(humGain);
  humGain.connect(ctx.destination);
  hum.start(now);
  hum.stop(now + duration);

  // High-frequency electric arc crackle bursts synced with the flicker dips
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  const windows: Array<[number, number, number]> = [
    [0.04, 0.09, 0.9],
    [0.14, 0.19, 1.0],
    [0.25, 0.3, 0.75],
    [0.34, 0.37, 0.45],
  ];

  for (let i = 0; i < sampleCount; i++) {
    const t = i / ctx.sampleRate;
    let env = 0;
    for (const [start, end, amp] of windows) {
      if (t >= start && t <= end) {
        env = amp * (Math.random() > 0.35 ? 1 : 0.15);
        break;
      }
    }
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(3200, now);
  bandpass.Q.setValueAtTime(1.4, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.14 * volume, now);

  noise.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
}

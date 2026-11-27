// Original ambient chords. New visitors stay silent; an explicit choice persists.
{
  const control = $('.audio-control');
  const toggle = $('.audio-toggle');
  const status = $('.audio-status');
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let context = null, master = null, chordTimer = null, revision = 0;
  const preferenceKey = 'hanukkah-music-enabled';
  const fixedVolume = 0.10;
  let enabled = false, startedContext = null;
  try { enabled = localStorage.getItem(preferenceKey) === 'on'; } catch {}
  const chords = [
    [146.83, 220, 293.66, 369.99],
    [123.47, 185, 246.94, 293.66],
    [130.81, 196, 261.63, 329.63],
    [110, 164.81, 220, 293.66]
  ];
  function reflectAudio() {
    toggle.setAttribute('aria-pressed', String(enabled));
    const label = enabled ? toggle.dataset.labelOff : toggle.dataset.labelOn;
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    $('.audio-icon-off').hidden = enabled;
    $('.audio-icon-on').hidden = !enabled;
  }
  function stopEngine() {
    revision++;
    clearTimeout(chordTimer);
    chordTimer = null;
    startedContext = null;
    const oldContext = context;
    if (master && oldContext) {
      master.gain.cancelScheduledValues(oldContext.currentTime);
      master.gain.setValueAtTime(0, oldContext.currentTime);
    }
    context = master = null;
    if (oldContext && oldContext.state !== 'closed') oldContext.close().catch(() => {});
  }
  function scheduleChord(index, engine, output) {
    if (!enabled || engine !== context) return;
    const now = engine.currentTime;
    chords[index % chords.length].forEach((frequency, voice) => {
      const oscillator = engine.createOscillator();
      const envelope = engine.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      oscillator.detune.value = voice % 2 ? 2 : -2;
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime(0.12, now + 4);
      envelope.gain.linearRampToValueAtTime(0.08, now + 10);
      envelope.gain.linearRampToValueAtTime(0, now + 16);
      oscillator.connect(envelope);
      envelope.connect(output);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
      oscillator.start(now);
      oscillator.stop(now + 16);
    });
    chordTimer = setTimeout(() => scheduleChord(index + 1, engine, output), 12000);
  }
  async function resumeAudio() {
    const engine = context, output = master, request = revision;
    if (!enabled || !engine || document.hidden) return;
    try {
      await engine.resume();
      if (request !== revision || document.hidden || !enabled || engine.state !== 'running') return;
      if (startedContext === engine) return;
      startedContext = engine;
      output.gain.setTargetAtTime(fixedVolume * 0.4, engine.currentTime, 0.8);
      scheduleChord(0, engine, output);
    } catch (error) {
      if (request !== revision) return;
      // Some browsers require another gesture after a full-page language change.
      // Keep the saved choice and retry silently at the next intentional gesture.
      if (error.name === 'NotAllowedError') return;
      stopEngine();
      status.textContent = toggle.dataset.error;
    }
  }
  function startAudio() {
    if (!enabled || !AudioEngine || document.hidden) return;
    status.textContent = '';
    if (!context) {
      try {
        context = new AudioEngine();
        master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
      } catch {
        stopEngine();
        status.textContent = toggle.dataset.error;
        return;
      }
    }
    resumeAudio();
  }
  if (!AudioEngine) control.hidden = true;
  reflectAudio();
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch {}
    reflectAudio();
    if (enabled) startAudio(); else stopEngine();
  });
  function retrySavedChoice() {
    if (enabled && (!context || context.state === 'suspended')) startAudio();
  }
  document.addEventListener('pointerdown', retrySavedChoice, { passive: true });
  document.addEventListener('keydown', retrySavedChoice);
  // Pause hidden pages without changing the preference carried to other languages.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopEngine(); else if (enabled) startAudio();
  });
  window.addEventListener('pagehide', stopEngine);
  window.addEventListener('pageshow', retrySavedChoice);
  if (enabled) startAudio();
}

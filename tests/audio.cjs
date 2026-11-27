// Silent engine tests: never connect to the machine's audio hardware.
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = readFileSync('src/scripts/audio.js', 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
const key = 'hanukkah-music-enabled';
function element(extra = {}) {
  return { hidden: false, attrs: {}, events: {},
    dataset: { labelOn: 'On', labelOff: 'Off', error: 'Unavailable' },
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(k, fn) { this.events[k] = fn; }, ...extra };
}
function page(storage = new Map(), options = {}) {
  const nodes = Object.fromEntries(['audio-control', 'audio-toggle', 'audio-status', 'audio-icon-off', 'audio-icon-on'].map(k => ['.' + k, element()]));
  const engines = [], timers = new Map(), releases = [];
  let timerId = 0;
  const param = () => ({ value: 0, setValueAtTime(v) { this.value = v; }, setTargetAtTime(v) { this.value = v; }, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  class FakeAudio {
    constructor() { this.currentTime = 0; this.state = 'suspended'; this.oscillators = 0; this.gains = []; engines.push(this); }
    createGain() { const node = { gain: param(), connect() {}, disconnect() {} }; this.gains.push(node); return node; }
    createOscillator() { this.oscillators++; return { frequency: param(), detune: param(), connect() {}, disconnect() {}, start() {}, stop() {} }; }
    resume() {
      if (options.blocked) return Promise.reject(Object.assign(new Error('Gesture required'), { name: 'NotAllowedError' }));
      if (options.delayed) return new Promise(resolve => releases.push(() => { if (this.state !== 'closed') this.state = 'running'; resolve(); }));
      this.state = 'running'; return Promise.resolve();
    }
    close() { this.state = 'closed'; return Promise.resolve(); }
  }
  const doc = element(), win = element({ AudioContext: FakeAudio });
  vm.runInNewContext(source, {
    $: selector => nodes[selector], window: win, document: doc,
    localStorage: {
      getItem: k => { if (options.storageDenied) throw Error('Storage unavailable'); return storage.get(k) ?? null; },
      setItem: (k, v) => { if (options.storageDenied) throw Error('Storage unavailable'); storage.set(k, v); }
    },
    setTimeout: fn => { timers.set(++timerId, fn); return timerId; },
    clearTimeout: id => timers.delete(id)
  });
  return { button: nodes['.audio-toggle'], nodes, doc, win, engines, timers, releases };
}
(async () => {
  const storage = new Map();
  const ru = page(storage);
  assert.equal(ru.engines.length, 0, 'New visitors must stay silent');
  assert.equal(ru.button.attrs['aria-pressed'], 'false');
  ru.button.events.click(); await tick();
  assert.equal(storage.get(key), 'on');
  assert.equal(ru.engines[0].oscillators, 4);
  assert.ok(Math.abs(ru.engines[0].gains[0].gain.value - 0.04) < 1e-12, 'Fixed volume must be 10% of the synth master level');
  ru.win.events.pagehide();
  assert.equal(ru.engines[0].state, 'closed');
  assert.equal(storage.get(key), 'on', 'Navigation must preserve the choice');
  const en = page(storage); await tick();
  assert.equal(en.button.attrs['aria-pressed'], 'true');
  assert.equal(en.engines[0].oscillators, 4, 'Next language restores playback');
  en.doc.hidden = true; en.doc.events.visibilitychange();
  assert.equal(en.engines[0].state, 'closed');
  assert.equal(storage.get(key), 'on');
  en.doc.hidden = false; en.doc.events.visibilitychange(); await tick();
  assert.equal(en.engines[1].oscillators, 4);
  en.button.events.click();
  assert.equal(en.button.attrs['aria-pressed'], 'false');
  assert.equal(storage.get(key), 'off');
  assert.equal(en.timers.size, 0);
  const he = page(storage); await tick();
  assert.equal(he.engines.length, 0, 'Muted preference survives language changes');
  const blockedOptions = { blocked: true };
  const blocked = page(new Map([[key, 'on']]), blockedOptions); await tick();
  assert.equal(blocked.engines[0].oscillators, 0);
  assert.equal(blocked.button.attrs['aria-pressed'], 'true');
  blockedOptions.blocked = false; blocked.doc.events.pointerdown(); await tick();
  assert.equal(blocked.engines[0].oscillators, 4, 'Saved choice resumes after browser-required gesture');
  blocked.win.events.pagehide();
  const race = page(new Map(), { delayed: true });
  race.button.events.click(); race.button.events.click(); race.releases.forEach(release => release()); await tick();
  assert.equal(race.engines[0].state, 'closed');
  assert.equal(race.engines[0].oscillators, 0, 'Cancelled startup must stay silent');
  const privatePage = page(new Map(), { storageDenied: true });
  assert.equal(privatePage.engines.length, 0);
  privatePage.button.events.click(); await tick();
  assert.equal(privatePage.engines[0].oscillators, 4, 'Unavailable storage must not break the toggle');
  privatePage.button.events.click();
  console.log('Silent audio tests passed: default off, fixed 10%, persisted on/off across pages, visibility, autoplay restrictions and startup cancellation.');
})().catch(error => { console.error(error); process.exitCode = 1; });

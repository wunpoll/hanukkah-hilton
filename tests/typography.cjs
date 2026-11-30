const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('src/scripts/typography.js', 'utf8');
const lifecycle = source.slice(source.indexOf('  let typographyReady = false;'));
function setup({timedOut = false, fonts = true} = {}) {
  const handlers = {}, events = [], classes = new Set(['typography-pending']);
  let resolve, reject, fits = 0;
  const ready = new Promise((yes, no) => { resolve = yes; reject = no; });
  const document = {
    documentElement: {classList: {remove: name => classes.delete(name)}},
    addEventListener: (name, fn) => { handlers[name] = fn; },
    dispatchEvent: event => events.push(event.type),
    fonts: fonts ? {ready, addEventListener: () => {}} : null
  };
  vm.runInNewContext(lifecycle, {
    document, window: {typographyTimedOut: timedOut}, clearTimeout() {},
    cancelAnimationFrame() {}, fitFrame: 0, fitTextPairs() { fits++; },
    scheduleTextFit() {}, Event: class { constructor(type) { this.type = type; } }
  });
  return {resolve, reject, handlers, events, classes, fits: () => fits};
}
test('late fonts remeasure after timeout without replaying invitation readiness', async () => {
  const s = setup();
  s.handlers.typographytimeout();
  assert.equal(s.classes.has('typography-pending'), false);
  assert.equal(s.fits(), 1);
  s.resolve();
  await Promise.resolve();
  assert.equal(s.fits(), 2);
  assert.deepEqual(s.events, ['typographyready']);
});
test('JavaScript arriving after deadline still observes font completion', async () => {
  const s = setup({timedOut: true});
  assert.equal(s.fits(), 1);
  s.resolve();
  await Promise.resolve();
  assert.equal(s.fits(), 2);
  assert.deepEqual(s.events, ['typographyready']);
});
test('unavailable fonts release text and do not block the page', async () => {
  const s = setup();
  s.reject(new Error('font unavailable'));
  await Promise.resolve();
  assert.equal(s.classes.has('typography-pending'), false);
  assert.deepEqual(s.events, ['typographyready']);
  assert.deepEqual(setup({fonts: false}).events, ['typographyready']);
});

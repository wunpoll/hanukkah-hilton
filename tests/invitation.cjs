const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function setup({ brokenStyles = false, reduced = false } = {}) {
  let now = 0, sequence = 0;
  const timers = new Map(), storage = new Map(), elements = new Map(), created = [], animations = [];
  const make = () => {
    const classes = new Set(), listeners = new Map(), attrs = new Map();
    return {
      hidden: true, inert: false, disabled: false, tabIndex: 0, textContent: 'ХАНУКА',
      classList: { add: (...v) => v.forEach(x => classes.add(x)), remove: (...v) => v.forEach(x => classes.delete(x)), contains: v => classes.has(v) },
      addEventListener(t, fn) { if (!listeners.has(t)) listeners.set(t, new Set()); listeners.get(t).add(fn); },
      removeEventListener(t, fn) { listeners.get(t)?.delete(fn); },
      fire(t, event = {}) { for (const fn of [...(listeners.get(t) || [])]) fn({ target: this, preventDefault() {}, ...event }); },
      setAttribute: (k, v) => attrs.set(k, v), getAttribute: k => attrs.get(k), removeAttribute: k => attrs.delete(k),
      focus() {}, append() {}, remove() { this.removed = true; }, closest() { return this; },
      animate(frames, options) { const animation = { frames, options, cancelled: false, cancel() { this.cancelled = true; } }; animations.push(animation); return animation; },
      getBoundingClientRect: () => ({ left: 10, top: 10, width: 100, height: 32 }),
      getClientRects: () => [1]
    };
  };
  const $ = key => { if (!elements.has(key)) elements.set(key, make()); return elements.get(key); };
  const body = make(), document = make(), window = make();
  document.body = body; document.documentElement = make(); document.createElement = () => { const element = make(); created.push(element); return element; };
  window.innerWidth = 390; window.innerHeight = 844;
  window.scrollTo = () => {}; window.matchMedia = () => ({ ...make(), matches: false });
  const context = {
    $, $$: selector => selector === '.desktop-nav a, #mobile-nav a' ? [$('#test-nav')] : selector === '.language-menu a' ? [$('#test-language')] : [],
    document, window, location: { hash: '' }, reduced: { ...make(), matches: reduced },
    sessionStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    setTimeout: (fn, delay) => { const id = ++sequence; timers.set(id, { fn, at: now + delay }); return id; },
    clearTimeout: id => timers.delete(id), requestAnimationFrame: fn => context.setTimeout(fn, 16), cancelAnimationFrame: id => timers.delete(id),
    scheduleTextFit() {}, fitTextPairs() {}, observeReveals() {},
    releaseRuntimeStyle() {}, runtimeStyle() { if (brokenStyles) throw Error('Unavailable stylesheet'); return {}; },
    getComputedStyle: () => ({fontFamily: 'serif', fontWeight: '400', fontSize: '24px', lineHeight: '26px', letterSpacing: 'normal', color: '#283445'}),
    URL, AbortController, console
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('src/scripts/invitation.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('src/scripts/navigation.js', 'utf8'), context);
  const advance = ms => {
    const end = now + ms;
    while (true) {
      const next = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      now = next[1].at; timers.delete(next[0]); next[1].fn();
    }
    now = end;
  };
  return { $, body, storage, advance, context, created, animations };
}
function assertFinished(app) {
  assert.equal(app.$('#invitation').hidden, true);
  assert.equal(app.$('#main').inert, false);
  assert.equal(app.body.classList.contains('intro-active'), false);
  assert.equal(app.body.classList.contains('title-flight-active'), false);
  assert.equal(app.storage.get('hanukkah-invitation-opened'), 'yes');
}
{
  const app = setup(); const envelope = app.$('#open-invitation');
  app.$('.letter .place-type').textContent = 'Hilton Tel Aviv';
  envelope.fire('pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 50, clientY: 50 });
  envelope.fire('pointerup', { pointerType: 'touch', pointerId: 1, clientX: 50, clientY: 50 });
  assert.equal(app.$('#invitation').classList.contains('opening'), true, 'First touch opens the envelope');
  app.advance(1200);
  assert.equal(app.created.length, 0, 'No replacement sheet before the flap opens and pocket dissolves');
  app.advance(46);
  assert.equal(app.created.filter(e => e.className === 'invitation-title-flight').length, 5, 'Title, year, date, time and hotel travel together');
  assert.ok(app.created.some(e => e.className === 'invitation-title-flight' && e.textContent === 'Hilton Tel Aviv'), 'Hotel text travels from the letter');
  assert.equal(app.animations.length, 7, 'Paper, tagline and five labels share one opening sequence');
  for (const flight of app.animations.slice(2)) {
    assert.equal(flight.options.duration, 1600);
    assert.ok(flight.frames.every(frame => !('fontSize' in frame) && !('left' in frame) && !('top' in frame)), 'Text movement never animates layout properties');
    assert.ok(flight.frames.at(-1).transform.endsWith('scale(1)'), 'Labels land at their native final size');
  }
  const tagline = app.animations[1];
  assert.equal(tagline.frames[0].opacity, 0, 'Tagline begins invisible');
  assert.equal(tagline.frames.at(-1).opacity, 1, 'Tagline finishes fully visible');
  assert.equal(tagline.frames.at(-1).transform, 'translateY(0) scale(1)', 'Tagline lands without a second transform');
  assert.equal(tagline.options.duration, app.animations[0].options.duration, 'Tagline finishes with the paper');
  const transformFrames = app.animations[0].frames.filter(frame => frame.transform);
  assert.equal(transformFrames.length, 2, 'Paper has no intermediate stop or hold');
  assert.equal(transformFrames.at(-1).offset, 1, 'Paper keeps moving until the text transition ends');
  const end = transformFrames.at(-1).transform;
  const [,x,y,scale] = end.match(/translate\(([-.\d]+)px,([-.\d]+)px\) scale\(([-.\d]+)\)/).map(Number);
  assert.ok(scale > 1, 'Paper grows with one uniform scale');
  assert.ok(100*scale > 390, 'Paper expands wider than the screen');
  assert.ok(x <= 10 && x+100*scale >= 110 && y <= 10 && y+32*scale >= 42, 'Paper contains every text destination');
  assert.ok(y + 32*scale < 844, 'Paper does not reach the portrait screen bottom');
  assert.equal(app.animations[0].frames.at(-1).opacity, 0, 'Paper dissolves');
  app.advance(1800); assertFinished(app); // No transitionend events are dispatched.
  assert.ok(app.created.every(e => e.removed), 'Temporary layers are removed');
  assert.ok(app.$('.hero-word').classList.contains('invitation-landed'), 'Heading keeps its reveal exemption after the flight is cleaned up');
  assert.ok(app.animations.every(animation => animation.cancelled), 'All opening animations are cleaned up');
}
{
  const app = setup({ brokenStyles: true });
  app.$('#open-invitation').fire('click'); app.advance(4300); assertFinished(app);
}
{
  const app = setup();
  app.$('#open-invitation').fire('click'); app.advance(1000);
  app.$('#test-nav').fire('click'); assertFinished(app);
  app.advance(5000); assertFinished(app);
}
{
  const app = setup({ reduced: true });
  app.$('#open-invitation').fire('click'); assertFinished(app);
}
{
  const app = setup(); const envelope = app.$('#open-invitation');
  envelope.fire('pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 10, clientY: 10 });
  envelope.fire('pointercancel'); envelope.fire('pointerup', { pointerId: 2, clientX: 10, clientY: 10 });
  assert.equal(app.$('#invitation').classList.contains('opening'), false);
}
{
  const app = setup();
  app.context.requestAnimationFrame = () => 0;
  app.$('#open-invitation').fire('click'); app.advance(3700); assertFinished(app);
}
console.log('Invitation: touch, missing transitions, animation failure, menu bypass, reduced motion and cancelled touch passed.');

{
  const app = setup();
  app.$('#open-invitation').fire('click'); app.advance(1000);
  app.context.window.fire('pagehide'); assertFinished(app);
  app.context.window.fire('pageshow', { persisted: true }); assertFinished(app);
  assert.ok(app.created.every(element => element.removed), 'Restoration keeps no text flight layers');
}

{
  const app = setup();
  app.context.location.hash = '#dress-code';
  app.context.location.pathname = '/en/';
  const link = app.$('#test-language');
  link.href = 'https://example.com/ru/#dress-code';
  link.fire('click');
  assert.equal(link.href, 'https://example.com/ru/', 'Language switches discard the old section');
}

(async () => {
  const app = setup();
  let finishExtraction;
  const extraction = { playState: 'running', finished: new Promise(resolve => { finishExtraction = resolve; }) };
  app.$('.letter').getAnimations = () => extraction.playState === 'running' ? [extraction] : [];
  app.$('#open-invitation').fire('click');
  app.advance(1500);
  assert.equal(app.created.length, 0, 'A slow CSS extraction must finish before the replacement sheet is measured');
  extraction.playState = 'finished';
  finishExtraction();
  await new Promise(resolve => setImmediate(resolve));
  app.advance(16);
  assert.equal(app.created.filter(e => e.className === 'invitation-title-flight').length, 5);
  app.advance(1800);
  assertFinished(app);
  console.log('Invitation: delayed CSS extraction keeps the paper handoff synchronized.');
})().catch(error => { console.error(error); process.exitCode = 1; });

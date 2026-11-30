const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('src/scripts/cursor-glow.js', 'utf8');
for (const options of [
  { name: 'Edge', userAgent: 'Mozilla/5.0 Chrome/142.0 Safari/537.36 Edg/142.0' },
  { name: 'Edge Android', userAgent: 'Mozilla/5.0 EdgA/142.0' },
  { name: 'Edge iOS', userAgent: 'Mozilla/5.0 EdgiOS/142.0' },
  { name: 'legacy Edge', userAgent: 'Mozilla/5.0 Edge/18.0' },
  { name: 'touch', hover: false },
  { name: 'reduced motion', reduced: true },
  { name: 'data saving', saveData: true },
  { name: 'unsupported clipping', css: false },
  { name: 'missing visibility observer', observer: false }
]) {
  let work = 0;
  const context = {
    navigator: { userAgent: options.userAgent || 'Mozilla/5.0 Chrome/142.0', connection: { saveData: !!options.saveData } },
    CSS: { supports: () => options.css !== false },
    reduced: { matches: !!options.reduced },
    window: {
      matchMedia: () => ({ matches: options.hover !== false }),
      requestAnimationFrame: () => { work++; },
      ...(options.observer === false ? {} : { IntersectionObserver: class {} })
    },
    $$: () => { work++; throw Error('Disabled glow must not scan or wrap text'); },
    runtimeRule: () => { work++; throw Error('Disabled glow must not add styles'); }
  };
  vm.runInNewContext(source, context);
  assert.equal(work, 0, `${options.name} must skip glow initialization completely`);
}
console.log('Cursor glow: Edge, touch, reduced motion, data saving and unsupported clients skip all enhancement work.');

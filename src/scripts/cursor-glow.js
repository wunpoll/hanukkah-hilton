// One 600px spotlight across the page, clipped to live, selectable text.
// Neutral inline elements avoid changing existing span-based layout rules.
const glowPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
// Edge is deliberately excluded. Treat the glow as an optional enhancement:
// unsupported, touch, reduced-motion and data-saving clients keep plain text.
const edgeBrowser = /(?:Edg(?:A|iOS)?|Edge)\//.test(navigator.userAgent);
const glowSupported = typeof CSS !== 'undefined' &&
  (CSS.supports('background-clip', 'text') || CSS.supports('-webkit-background-clip', 'text')) &&
  CSS.supports('-webkit-text-fill-color', 'transparent') &&
  'IntersectionObserver' in window && typeof window.requestAnimationFrame === 'function';
if (!edgeBrowser && glowSupported && glowPointer.matches && !reduced.matches &&
    !navigator.connection?.saveData) {
const glowRadius = 300;
const glowLabels = [];
const glowRoots = $$('main, .site-header, .intro-skip, .text-button');
glowRoots.forEach(root => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      // Keep native link text and its underline in the same paint layer.
      // Clipped transparent text can make decorations flicker near the spotlight.
      // This applies to every link, including future sections and nested labels.
      return node.textContent.trim() && !node.parentElement.closest('a[href],svg,script,style,[aria-hidden="true"],.cursor-ink')
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const label = document.createElement('text-ink');
    label.className = 'cursor-ink';
    node.replaceWith(label);
    label.append(node);
    glowLabels.push(label);
  });
});
const glowStyle = runtimeRule('.cursor-ink');
const lightPanelGlowStyle = runtimeRule('.dress-section .cursor-ink');
const visibleGlowLabels = new Set();
const activeGlowLabels = new Set();
let glowFrame = 0;
let glowX = 0;
let glowY = 0;
let glowTracking = false;
let glowTargetX = 0;
let glowTargetY = 0;
let glowVelocityX = 0;
let glowVelocityY = 0;
let glowLastTime = 0;
let glowStrength = 0;
// Critically damped motion: weighted, frame-rate independent, without bounce.
const glowWeight = 4.8;
function glideGlowAxis(position, velocity, target, seconds) {
  const distance = position - target;
  const spring = velocity + glowWeight * distance;
  const decay = Math.exp(-glowWeight * seconds);
  return [target + (distance + spring * seconds) * decay,
    (velocity - glowWeight * spring * seconds) * decay];
}
function hasTextSelection() {
  const selection = window.getSelection();
  return Boolean(selection && selection.rangeCount && !selection.isCollapsed);
}
function clearTextGlow() {
  glowTracking = false;
  glowVelocityX = glowVelocityY = 0;
  glowLastTime = glowStrength = 0;
  cancelAnimationFrame(glowFrame);
  glowFrame = 0;
  activeGlowLabels.forEach(label => label.classList.remove('cursor-glow-active'));
  activeGlowLabels.clear();
}
function paintTextGlow(now) {
  glowFrame = 0;
  if (hasTextSelection()) {
    clearTextGlow();
    return;
  }
  if (!glowTracking) return;
  const seconds = Math.min((now - glowLastTime) / 1000, 0.064);
  glowLastTime = now;
  [glowX, glowVelocityX] = glideGlowAxis(glowX, glowVelocityX, glowTargetX, seconds);
  [glowY, glowVelocityY] = glideGlowAxis(glowY, glowVelocityY, glowTargetY, seconds);
  glowStrength = 1 - (1 - glowStrength) * Math.exp(-seconds / 0.25);
  const moving = Math.hypot(glowTargetX - glowX, glowTargetY - glowY) > 0.25 ||
    Math.hypot(glowVelocityX, glowVelocityY) > 0.5;
  if (!moving) {
    glowX = glowTargetX;
    glowY = glowTargetY;
    glowVelocityX = glowVelocityY = 0;
  }
  if (glowStrength > 0.999) glowStrength = 1;
  // Read only visible text, then apply styles together to avoid layout thrashing.
  const nearby = new Set([...visibleGlowLabels].filter(label =>
    [...label.getClientRects()].some(rect =>
      rect.width && rect.height && glowX >= rect.left - glowRadius && glowX <= rect.right + glowRadius &&
      glowY >= rect.top - glowRadius && glowY <= rect.bottom + glowRadius)
  ));
  activeGlowLabels.forEach(label => {
    if (!nearby.has(label)) {
      label.classList.remove('cursor-glow-active');
      activeGlowLabels.delete(label);
    }
  });
  glowStyle.setProperty('--glow-x', `${glowX}px`);
  glowStyle.setProperty('--glow-y', `${glowY}px`);
  glowStyle.setProperty('--glow-strength', glowStrength);
  lightPanelGlowStyle.setProperty('--glow-strength', glowStrength * 0.45);
  nearby.forEach(label => {
    label.classList.add('cursor-glow-active');
    activeGlowLabels.add(label);
  });
  if (moving || glowStrength < 1) scheduleTextGlow();
}
function scheduleTextGlow() {
  if (glowTracking && !glowFrame) glowFrame = requestAnimationFrame(paintTextGlow);
}
if ('IntersectionObserver' in window) {
  const glowObserver = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visibleGlowLabels.add(target);
      else visibleGlowLabels.delete(target);
    });
    scheduleTextGlow();
  }, { rootMargin: `${glowRadius}px` });
  glowLabels.forEach(label => glowObserver.observe(label));
} else {
  glowLabels.forEach(label => visibleGlowLabels.add(label));
}
document.addEventListener('pointermove', event => {
  if (!glowPointer.matches || reduced.matches || event.pointerType === 'touch' || hasTextSelection()) {
    clearTextGlow();
    return;
  }
  glowTargetX = event.clientX;
  glowTargetY = event.clientY;
  if (!glowTracking) {
    // Enter at the pointer and fade in, rather than flying in from a corner.
    glowX = glowTargetX;
    glowY = glowTargetY;
    glowLastTime = performance.now();
    glowTracking = true;
  }
  scheduleTextGlow();
}, { passive: true });
// Clear immediately for mouse, keyboard and programmatic selections. Pointer
// and animation-frame guards also cover Safari's deferred selectionchange event.
document.addEventListener('selectionchange', () => {
  if (hasTextSelection()) clearTextGlow();
});
window.addEventListener('scroll', scheduleTextGlow, { passive: true });
window.addEventListener('resize', scheduleTextGlow, { passive: true });
document.documentElement.addEventListener('pointerleave', clearTextGlow);
document.addEventListener('pointercancel', clearTextGlow);
window.addEventListener('blur', clearTextGlow);
glowPointer.addEventListener('change', clearTextGlow);
reduced.addEventListener('change', clearTextGlow);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTextGlow();
});

}

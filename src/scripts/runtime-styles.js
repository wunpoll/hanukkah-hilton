// Calculated layout lives in CSS rules, never in HTML style attributes.
let runtimeSheet = document.getElementById('runtime-styles')?.sheet;
if (!runtimeSheet) {
  const style = document.createElement('style');
  document.head.append(style);
  runtimeSheet = style.sheet;
}
const runtimeRules = new WeakMap();
let runtimeSequence = 0;
function runtimeRule(selector) {
  const index = runtimeSheet.insertRule(`${selector} {}`, runtimeSheet.cssRules.length);
  return runtimeSheet.cssRules[index].style;
}
function runtimeStyle(element) {
  if (!runtimeRules.has(element)) {
    const name = `runtime-${++runtimeSequence}`;
    element.classList.add(name);
    runtimeRules.set(element, { name, style: runtimeRule(`.${name}`) });
  }
  return runtimeRules.get(element).style;
}
function releaseRuntimeStyle(element) {
  const entry = runtimeRules.get(element);
  if (!entry) return;
  const rules = [...runtimeSheet.cssRules];
  const index = rules.findIndex(rule => rule.selectorText === `.${entry.name}`);
  if (index !== -1) runtimeSheet.deleteRule(index);
  element.classList.remove(entry.name);
  runtimeRules.delete(element);
}

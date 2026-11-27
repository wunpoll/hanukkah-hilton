// Keep shared URLs aligned with the section actually being read.
// Replacing history does not scroll the page or add Back-button entries.
const locationSections = $$('main > section[id]');
let sectionLocationTimer;
function syncSectionLocation() {
  if (!intro.hidden || !locationSections.length) return;
  const readingLine = ($('.site-header')?.getBoundingClientRect().height || 80) + 24;
  let id = '';
  if (window.scrollY > 80) {
    for (const section of locationSections) {
      if (section.getBoundingClientRect().top <= readingLine) id = section.id;
      else break;
    }
  }
  const hash = id && id !== 'top' ? '#' + id : '';
  if (location.hash === hash) return;
  try {
    history.replaceState(history.state, '', location.pathname + location.search + hash);
  } catch {
    // A restricted history API must never interrupt navigation or page rendering.
  }
}
function scheduleSectionLocation() {
  clearTimeout(sectionLocationTimer);
  sectionLocationTimer = setTimeout(syncSectionLocation, 180);
}
window.addEventListener('scroll', scheduleSectionLocation, {passive:true});
window.addEventListener('pagehide', () => clearTimeout(sectionLocationTimer));
// Do not rewrite an incoming deep link before the browser has scrolled to it.

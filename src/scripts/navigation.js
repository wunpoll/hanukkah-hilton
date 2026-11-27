// Navigation and accessible disclosure controls.
  const menu = $('.menu-toggle');
  const mobile = $('#mobile-nav');
  const language = $('.language');
  function closeMobileMenu(restoreFocus = false) {
    const wasOpen = menu.getAttribute('aria-expanded') === 'true';
    mobile.hidden = true;
    menu.setAttribute('aria-expanded', 'false');
    if (wasOpen && restoreFocus) menu.focus();
  }
  menu.addEventListener('click', () => {
    const expanded = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(expanded));
    mobile.hidden = !expanded;
  });
  $$('.desktop-nav a, #mobile-nav a').forEach(link => link.addEventListener('click', () => {
    // Unlock the destination before native hash navigation and remember the visit.
    if (!intro.hidden) finishIntro();
    closeMobileMenu();
  }));
  document.addEventListener('click', event => {
    if (!event.target.closest('.language')) language.open = false;
    if (!event.target.closest('.site-header')) closeMobileMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (language.open) {
      language.open = false;
      $('summary', language).focus();
    }
    closeMobileMenu(true);
  });
  window.matchMedia('(min-width: 801px)').addEventListener('change', event => {
    if (event.matches) closeMobileMenu();
  });
  $$('.language-menu a').forEach(link => link.addEventListener('click', event => {
    const destination = new URL(link.href);
    destination.hash = '';
    link.href = destination.href;
    // Selecting the current language should also return to the top.
    if (destination.pathname === location.pathname && !event.ctrlKey &&
        !event.metaKey && !event.shiftKey && !event.altKey && !event.button) {
      event.preventDefault();
      history.replaceState(history.state, '', destination.pathname + destination.search);
      window.scrollTo({top:0,behavior:'instant'});
      language.open = false;
    }
  }));

  // Dismiss the one-time navigation hint without shifting the event details.
  const scrollCue = $('.scroll-cue');
  if (scrollCue) {
    const cueListeners = new AbortController();
    const dismissScrollCue = () => {
      if (!intro.hidden) return;
      scrollCue.classList.add('is-dismissed');
      scrollCue.tabIndex = -1;
      scrollCue.setAttribute('aria-hidden', 'true');
      cueListeners.abort();
    };
    const cueOptions = { passive: true, capture: true, signal: cueListeners.signal };
    document.addEventListener('scroll', dismissScrollCue, cueOptions);
    document.addEventListener('wheel', dismissScrollCue, cueOptions);
    document.addEventListener('touchmove', dismissScrollCue, cueOptions);
    scrollCue.addEventListener('click', event => {
      event.preventDefault();
      const destination = scrollCue.getAttribute('href');
      dismissScrollCue();
      // Complete navigation even while the clicked link fades out.
      location.hash = destination;
    }, { signal: cueListeners.signal });
    if (window.scrollX || window.scrollY) dismissScrollCue();
  }

  document.documentElement.classList.add('js');

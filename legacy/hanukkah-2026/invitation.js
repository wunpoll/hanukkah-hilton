(() => {
  const root = document.getElementById("hj26");
  if (!root) return;
  const intro = root.querySelector(".hj-intro");
  const main = root.querySelector(".hj-main");
  const openButton = root.querySelector(".hj-hit");
  if (!main) return;

  // Content remains readable even if the invitation cannot initialize.
  main.hidden = false;
  if (!intro || !openButton) return;
  intro.hidden = true;
  intro.classList.remove("hj-opening", "hj-leaving", "hj-soft-opening");
  openButton.removeAttribute("aria-disabled");
  openButton.setAttribute("aria-expanded", "false");
  let opening = false;

  function reveal() {
    main.hidden = false;
    intro.hidden = true;
    intro.classList.remove("hj-opening", "hj-leaving", "hj-soft-opening");
    openButton.setAttribute("aria-expanded", "true");
    const heading = main.querySelector("h2");
    if (heading) heading.focus({ preventScroll: true });
    main.scrollIntoView({ block: "start", behavior: "auto" });
  }

  openButton.addEventListener("click", () => {
    if (opening) return;
    opening = true;
    // Schedule completion before starting visual effects.
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(reveal, reduced ? 240 : 2800);
    openButton.setAttribute("aria-disabled", "true");
    if (reduced) {
      intro.classList.add("hj-soft-opening");
    } else {
      intro.classList.add("hj-opening");
      window.setTimeout(() => intro.classList.add("hj-leaving"), 2320);
    }
  });

  // Existing HTML images already have valid local paths. Do not duplicate them.
  intro.hidden = false;
})();

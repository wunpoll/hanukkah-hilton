// Reveal behaviour.
  // Reveal complete text blocks once, preserving word pairs and inline links.
  let revealObserver;
  const textTargets=$$('.hero-description,main .section .eyebrow,main .section h2,.about-copy p,.program-intro > p,.program-date,.program-chapter-heading,.program-guests > .eyebrow,.program-guests > h4,.dress-copy > p,.dress-copy h2,.dress-details > div,.story .section-heading > p,.venue-details > div,.contact-content > .eyebrow,.contact-content > h2,.contact-content > p');
  textTargets.forEach(el=>{
    el.classList.add('text-reveal');
    const siblings=[...el.parentElement.children].filter(child=>textTargets.includes(child));
    el.classList.add('reveal-delay-'+Math.min(siblings.indexOf(el),3));
  });
  $$('.reveal').forEach(el=>{
    if(el.matches('.text-reveal') || el.querySelector('.text-reveal'))el.classList.remove('reveal');
  });
  function observeReveals(){
    if(!revealObserver)return;
    $$('.text-reveal:not(.visible),.reveal:not(.visible)').forEach(el=>{
      if(intro.hidden || !el.closest('.hero'))revealObserver.observe(el);
    });
  }
  if('IntersectionObserver' in window && !reduced.matches && window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    document.documentElement.classList.add('js-reveal');
    revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}
    }),{threshold:0.08,rootMargin:'0px 0px -36px 0px'});
    observeReveals();
  }
  reduced.addEventListener('change',event=>{
    if(event.matches){
      if(revealObserver)revealObserver.disconnect();
      document.documentElement.classList.remove('js-reveal');
      $$('.text-reveal,.reveal').forEach(el=>el.classList.add('visible'));
    }
  });
  document.addEventListener('focusin',event=>{
    const target=event.target.closest('.text-reveal,.reveal');
    if(target)target.classList.add('visible');
  });

  // Safari can restore a page from its back/forward cache between animation frames.
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      if (revealObserver) revealObserver.disconnect();
      document.documentElement.classList.remove('js-reveal');
    }
  });

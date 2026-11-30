// One continuous invitation sequence. Navigation always has a completion deadline.
  const intro = $('#invitation');
  const main = $('#main');
  const openButton = $('#open-invitation');
  let introRunning = false;
  let titleFlights = [], openingTimer, flightTimer, flightFrame, completionTimer;
  let paperFlight = null, paperAnimation = null;
  let taglineFlight = null, taglineAnimation = null;
  let titleFlightStarted = false;
  let extractionWaiting = false;
  const getSeen = () => { try { return sessionStorage.getItem('hanukkah-invitation-opened') === 'yes'; } catch { return false; } };
  const setSeen = () => { try { sessionStorage.setItem('hanukkah-invitation-opened','yes'); } catch {} };
  function clearTitleFlight(){
    clearTimeout(openingTimer);clearTimeout(flightTimer);cancelAnimationFrame(flightFrame);
    if (paperAnimation) paperAnimation.cancel();
    paperAnimation = null;
    if (taglineAnimation) taglineAnimation.cancel();
    taglineAnimation = null;
    if (taglineFlight) {
      try { releaseRuntimeStyle(taglineFlight); } catch {}
      taglineFlight.remove();
    }
    taglineFlight = null;
    if (paperFlight) {
      try { releaseRuntimeStyle(paperFlight); } catch {}
      paperFlight.remove();
    }
    paperFlight = null;
    titleFlights.forEach(({element,animation})=>{
      if (animation) animation.cancel();
      try { releaseRuntimeStyle(element); } catch {}
      element.remove();
    });
    titleFlights = [];
    document.body.classList.remove('title-flight-active');
  }
  function showIntro() {
    clearTimeout(completionTimer);
    clearTitleFlight();
    titleFlightStarted = false;
    extractionWaiting = false;
    window.scrollTo({top:0,behavior:'instant'});
    intro.hidden = false;
    intro.classList.remove('opening','leaving','paper-expanding');
    document.body.classList.add('intro-active');
    main.inert = true;
    $('.skip').inert = true;
    $('.brand').tabIndex = -1;
    openButton.disabled = false;
    introRunning = false;
    scheduleTextFit();
  }
  function finishIntro() {
    clearTimeout(completionTimer);
    clearTitleFlight();
    intro.hidden = true;
    main.inert = false;
    $('.skip').inert = false;
    $('.brand').removeAttribute('tabindex');
    document.body.classList.remove('intro-active');
    main.focus({preventScroll:true});
    setSeen();
    observeReveals();
    introRunning = false;
    scheduleTextFit();
  }
  function flyInvitationTitle(){
    if (!introRunning || titleFlightStarted || extractionWaiting || intro.hidden) return;
    // CSS animation clocks can lag timers during rendering work. Wait for the
    // actual extraction and pocket fade before measuring the handoff rectangle.
    const pending = [$('.letter'),$('.envelope-front'),$('.envelope-flap-back')]
      .flatMap(element => element.getAnimations?.() || [])
      .filter(animation => animation.playState === 'running' || animation.playState === 'pending');
    if (pending.length) {
      extractionWaiting = true;
      Promise.allSettled(pending.map(animation => animation.finished)).then(() => {
        extractionWaiting = false;
        flyInvitationTitle();
      });
      return;
    }
    titleFlightStarted = true;
    clearTimeout(completionTimer);
    completionTimer = setTimeout(finishIntro, 2000);
    try {
      const pairs = [
        {source:$('.letter-title'),target:$('.hero-word')},
        {source:$('.letter-year'),target:$('.hero-year')},
        {source:$('.letter-date'),target:$('.hero-date > .date-type')},
        {source:$('.letter-time'),target:$('.hero-time')},
        {source:$('.letter .place-type'),target:$('.hero-location .hotel-mention')}
      ];
      // Keep the destination still before measuring and after the flight ends.
      // Removing title-flight-active must not restart the scroll reveal animation.
      pairs[0].target.closest('h1').classList.add('invitation-landed', 'visible');
      const paperRect = $('.letter').getBoundingClientRect();
      // Measure once, before creating layers. Final-size glyphs move with a
      // transform instead of relaying out left/top/font-size on every frame.
      const textStyle = element => {
        const computed = getComputedStyle(element);
        return Object.fromEntries(['fontFamily','fontWeight','fontStyle','fontVariantNumeric',
          'fontSize','lineHeight','letterSpacing','color','direction'].map(key=>[key,computed[key]]));
      };
      const measurements = pairs.map(({source,target}) => ({
        source, to: target.getBoundingClientRect(), from: source.getBoundingClientRect(),
        sourceStyle: textStyle(source), targetStyle: textStyle(target)
      }));
      for (const {source,from,to,sourceStyle,targetStyle} of measurements) {
        const element=document.createElement('span');
        element.className='invitation-title-flight';
        element.textContent=source.textContent.trim();
        element.setAttribute('aria-hidden','true');
        const scale = parseFloat(sourceStyle.fontSize) / parseFloat(targetStyle.fontSize);
        const dx = from.left + from.width/2 - to.left - to.width/2;
        const dy = from.top + from.height/2 - to.top - to.height/2;
        const fromTransform = `translate(-50%,-50%) translate3d(${dx}px,${dy}px,0) scale(${scale})`;
        const toTransform = 'translate(-50%,-50%) translate3d(0,0,0) scale(1)';
        titleFlights.push({element,to,fromTransform,toTransform,
          fromColor:sourceStyle.color,toColor:targetStyle.color,animation:null});
        Object.assign(runtimeStyle(element),{
          left:(to.left+to.width/2)+'px',top:(to.top+to.height/2)+'px',
          fontFamily:targetStyle.fontFamily,fontWeight:targetStyle.fontWeight,
          fontStyle:targetStyle.fontStyle,fontVariantNumeric:targetStyle.fontVariantNumeric,
          fontSize:targetStyle.fontSize,lineHeight:targetStyle.lineHeight,
          letterSpacing:targetStyle.letterSpacing==='normal'?'0px':targetStyle.letterSpacing,
          color:sourceStyle.color,direction:targetStyle.direction,transform:fromTransform
        });
        document.body.append(element);
      }
      // The tagline is not printed on the letter. Reveal a temporary copy with
      // a uniform scale and vertical drift, keeping its final line breaks intact.
      const tagline = $('.hero-content > h2');
      const taglineRect = tagline.getBoundingClientRect();
      const taglineStyle = getComputedStyle(tagline);
      taglineFlight = document.createElement('span');
      taglineFlight.className = 'invitation-tagline-flight';
      taglineFlight.textContent = tagline.textContent;
      taglineFlight.setAttribute('aria-hidden','true');
      Object.assign(runtimeStyle(taglineFlight), {
        left: taglineRect.left+'px', top: taglineRect.top+'px',
        width: taglineRect.width+'px',
        fontFamily: taglineStyle.fontFamily, fontWeight: taglineStyle.fontWeight,
        fontStyle: taglineStyle.fontStyle, fontSize: taglineStyle.fontSize,
        lineHeight: taglineStyle.lineHeight, letterSpacing: taglineStyle.letterSpacing,
        textAlign: taglineStyle.textAlign, direction: taglineStyle.direction,
        color: taglineStyle.color
      });
      document.body.append(taglineFlight);
      const taglineScale = Math.min(.9, Math.max(.65, paperRect.width / Math.max(1,taglineRect.width)));
      // A separate paper surface grows using only transform and opacity.
      // Its contents travel independently, so the lettering is never stretched.
      paperFlight=document.createElement('div');
      paperFlight.className='invitation-paper-flight';
      paperFlight.setAttribute('aria-hidden','true');
      document.body.append(paperFlight);
      Object.assign(runtimeStyle(paperFlight),{
        width:paperRect.width+'px',height:paperRect.height+'px'
      });
      // Fit the final sheet around all text destinations. Using the same
      // interpolation for both keeps the travelling text within its paper edges.
      const destinations=titleFlights.map(({to})=>to);
      const left=Math.min(...destinations.map(r=>r.left))-24;
      const top=Math.min(...destinations.map(r=>r.top))-24;
      const right=Math.max(...destinations.map(r=>r.left+r.width))+24;
      const bottom=Math.max(...destinations.map(r=>r.top+r.height))+24;
      const scale=Math.max(1.01,window.innerWidth*1.4/paperRect.width,
        (right-left)/paperRect.width,(bottom-top)/paperRect.height);
      const endWidth=paperRect.width*scale,endHeight=paperRect.height*scale;
      const endX=(left+right-endWidth)/2;
      const endY=(top+bottom-endHeight)/2;
      const start=`translate(${paperRect.left}px,${paperRect.top}px) scale(1)`;
      const end=`translate(${endX}px,${endY}px) scale(${scale})`;
      // On a portrait phone, dissolve before the sheet reaches the screen bottom.
      // The transform still continues throughout the entire text transition.
      const startBottom=paperRect.top+paperRect.height;
      const endBottom=endY+endHeight;
      const bottomLimit=window.innerHeight*.85;
      const fadeEnd=window.innerHeight>window.innerWidth && endBottom>bottomLimit
        ? Math.max(.05,Math.min(1,(bottomLimit-startBottom)/(endBottom-startBottom))) : 1;
      Object.assign(runtimeStyle(paperFlight),{transform:start});
      document.body.classList.add('title-flight-active');
      intro.classList.add('paper-expanding','leaving');
      flightFrame=requestAnimationFrame(()=>{
        if(!titleFlights.length)return;
        // Start the deadline with the actual motion, not before layout measurements.
        flightTimer=setTimeout(finishIntro,1680);
        try {
          // Only the endpoints carry transforms: no intermediate stop or hold.
          paperAnimation=paperFlight.animate([
            {transform:start,opacity:1,offset:0},
            {opacity:1,offset:fadeEnd*.2},
            {opacity:0,offset:fadeEnd},
            {transform:end,opacity:0,offset:1}
          ],{duration:1600,easing:'cubic-bezier(.25,.35,.55,1)',fill:'both'});
          taglineAnimation = taglineFlight.animate([
            {transform:`translateY(32px) scale(${taglineScale})`,opacity:0},
            {transform:'translateY(0) scale(1)',opacity:1}
          ],{duration:1600,easing:'cubic-bezier(.25,.35,.55,1)',fill:'both'});
          titleFlights.forEach(flight=>{
            flight.animation = flight.element.animate([
              {transform:flight.fromTransform},
              {transform:flight.toTransform}
            ],{duration:1600,easing:'cubic-bezier(.25,.35,.55,1)',fill:'both'});
            runtimeStyle(flight.element).color = flight.toColor;
          });
        } catch { finishIntro(); }
      });
    } catch { finishIntro(); }
  }
  function openIntro(skip=false) {
    if (intro.hidden) return;
    if(skip || reduced.matches)return finishIntro();
    if(introRunning)return;
    introRunning=true;
    titleFlightStarted=false;
    openButton.disabled=true;
    completionTimer=setTimeout(finishIntro,3600);
    intro.classList.add('opening');
    // Match the end of extraction (.68s delay + .55s movement). The pocket
    // has dissolved before the sheet changes to viewport coordinates.
    openingTimer=setTimeout(flyInvitationTitle,1230);
  }
  window.addEventListener('resize',()=>{if(titleFlights.length)finishIntro();},{passive:true});
  reduced.addEventListener('change',event=>{if(event.matches && introRunning)finishIntro();});
  // A late script must not cover a page the visitor has already started reading.
  const freshLoad=!window.siteStartedAt || Date.now()-window.siteStartedAt<4000;
  if(freshLoad && !getSeen() && !location.hash) showIntro();
  document.addEventListener('typographyready', () => { if (!introRunning) openButton.disabled = false; }, { once: true });
  // Touch activates on release, without Safari's first-tap hover behaviour.
  let envelopeTouch = null;
  openButton.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && event.isPrimary !== false) {
      envelopeTouch = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  });
  openButton.addEventListener('pointercancel', () => { envelopeTouch = null; });
  openButton.addEventListener('pointerup', event => {
    const start = envelopeTouch;
    envelopeTouch = null;
    if (!start || start.id !== event.pointerId ||
        Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) return;
    event.preventDefault();
    openIntro();
  });
  openButton.addEventListener('click',()=>openIntro());
  $('.intro-skip').addEventListener('click',()=>openIntro());
  document.addEventListener('keydown',e=> { if(e.key==='Escape' && !intro.hidden && !$('.language').open) openIntro(true); });

  // Keep keyboard focus within the invitation and its language controls.
  document.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || intro.hidden) return;
    const controls = $$('.site-header a, .site-header button, .language summary, #invitation button, #invitation a')
      .filter(element => !element.disabled && element.tabIndex >= 0 && element.getClientRects().length);
    if (!controls.length) return;
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });

  // Never store a half-open envelope or invisible flight labels in Safari's cache.
  window.addEventListener('pagehide', () => { if (introRunning) finishIntro(); });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      if (introRunning) finishIntro();
      clearTitleFlight();
    }
  });

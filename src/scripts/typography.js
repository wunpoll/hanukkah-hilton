// Typography behaviour.
  // Native line layout keeps the opening and closing word pairs of each sentence together.
  // Text nodes are edited in place, preserving links and other inline markup.
  const proseSelector='p,h1,h2,h3,h4,h5,h6,figcaption,summary,blockquote,address,.dress-details li';
  const sentenceSegmenter=typeof Intl.Segmenter==='function'
    ? new Intl.Segmenter(document.documentElement.lang || 'ru',{granularity:'sentence'}) : null;
  function sentencePairs(text){
    const sentences=sentenceSegmenter ? [...sentenceSegmenter.segment(text)]
      : [...text.matchAll(/[^.!?…\n]+(?:[.!?…]+["»”]*)?/gu)].map(m=>({segment:m[0],index:m.index}));
    const gaps=[];
    for(const sentence of sentences){
      // Explicit line breaks remain boundaries, including headings with <br>.
      let offset=sentence.index;
      for(const line of sentence.segment.split('\n')){
        const words=[...line.matchAll(/\S+/gu)].filter(m=>/[\p{L}\p{N}]/u.test(m[0]));
        if(words.length>1){
          const start=offset+words[0].index+words[0][0].length;
          const end=offset+words[1].index;
          if(/^[ \t\u00a0]+$/u.test(text.slice(start,end)))gaps.push([start,end]);
          const lastStart=offset+words.at(-2).index+words.at(-2)[0].length;
          const lastEnd=offset+words.at(-1).index;
          if(/^[ \t\u00a0]+$/u.test(text.slice(lastStart,lastEnd)))gaps.push([lastStart,lastEnd]);
        }
        offset+=line.length+1;
      }
    }
    return gaps;
  }
  function protectSentencePairs(){
    $$(proseSelector).forEach(block=>{
      if(block.closest('pre,code,script,style,svg,[contenteditable]'))return;
      const nodes=[], walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
      let text='',node;
      while((node=walker.nextNode())){
        if(node.nodeType===1){if(node.tagName==='BR')text+='\n';continue;}
        if(node.parentElement.closest(proseSelector)!==block || node.parentElement.closest('svg,script,style,code,[contenteditable]'))continue;
        nodes.push({node,start:text.length,end:text.length+node.data.length});text+=node.data;
      }
      // Programme titles share one size. Allow natural wrapping instead of
      // joining all three words (first and last pairs) into one unbreakable run.
      if (block.matches('.program-list h3,#school-title,#president-title')) {
        nodes.forEach(({node}) => {
          const value = node.data.replace(/\u00a0/g, ' ');
          if (value !== node.data) node.data = value;
        });
        return;
      }
      const gaps=sentencePairs(text);
      for(const item of nodes){
        let value=item.node.data;
        for(const [start,end] of gaps){
          const from=Math.max(start,item.start)-item.start,to=Math.min(end,item.end)-item.start;
          if(to>from)value=value.slice(0,from)+value.slice(from,to).replace(/[ \t]/g,'\u00a0')+value.slice(to);
        }
        if(value!==item.node.data)item.node.data=value;
      }
    });
  }
  protectSentencePairs();
  let typographyFrame;
  const typographyObserver=new MutationObserver(()=>{
    cancelAnimationFrame(typographyFrame);
    typographyFrame=requestAnimationFrame(()=>{
      typographyObserver.disconnect();
      protectSentencePairs();
      typographyObserver.observe(document.body,{subtree:true,childList:true,characterData:true});
      scheduleTextFit();
    });
  });
  typographyObserver.observe(document.body,{subtree:true,childList:true,characterData:true});

  // Non-breaking final word pairs stay intact; adapt oversized headings to fit.
  const measureCanvas=document.createElement('canvas');
  const measureContext=measureCanvas.getContext('2d');
  function textForMeasurement(node) {
    if (node.nodeType === Node.TEXT_NODE) return node.data;
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script,style,svg')) return '';
    if (node.tagName === 'BR') return '\n';
    const display = getComputedStyle(node).display;
    if (display === 'none') return '';
    const value = [...node.childNodes].map(textForMeasurement).join('');
    return display.startsWith('inline') ? value : '\n' + value + '\n';
  }
  function fitTextPairs(){
    // Keep destination metrics fixed while the invitation's text is travelling.
    if (document.body.classList.contains('title-flight-active')) return;
    const elements=$$('h1,h2,h3,h4,p,figcaption,summary,address,.dress-details li,.program-day,.letter-title,.hero-meta strong');
    elements.forEach(el=>{if(el.dataset.pairFit)runtimeStyle(el).removeProperty('font-size');});
    if(!measureContext)return;
    elements.forEach(el=>{
      if(el.matches('.program-list h3,.date-type,.program-day,#school-title,#president-title') || !el.getClientRects().length)return;
      const words=textForMeasurement(el).trim().split(/[ \t\r\n]+/).filter(Boolean);
      if(!words.length)return;
      const style=getComputedStyle(el);
      const available=el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
      if(available<=0)return;
      measureContext.font=style.font;
      let widest=0;
      words.forEach(word=>{widest=Math.max(widest,measureContext.measureText(word).width);});
      if(widest>available){
        const base=parseFloat(style.fontSize);
        const next=Math.max(14,Math.floor((base*available/(widest*1.04))/2)*2);
        runtimeStyle(el).setProperty('font-size',next+'px','important');el.dataset.pairFit='true';
      }
    });
  }
  let fitFrame;
  function scheduleTextFit(){cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(fitTextPairs);}
  window.addEventListener('resize',scheduleTextFit,{passive:true});
  let typographyReady = false;
  function revealFittedText() {
    clearTimeout(window.typographyDeadline);
    cancelAnimationFrame(fitFrame);
    // Fonts may arrive after the safety deadline. Always remeasure, including
    // restoring sizes previously reduced to fit wider fallback glyphs.
    try { fitTextPairs(); }
    finally {
      document.documentElement.classList.remove('typography-pending');
      if (!typographyReady) {
        typographyReady = true;
        document.dispatchEvent(new Event('typographyready'));
      }
    }
  }
  // The deadline releases enhancements, never changes the chosen font family.
  document.addEventListener('typographytimeout', revealFittedText, { once: true });
  if (window.typographyTimedOut) revealFittedText();
  if (document.fonts) {
    document.fonts.ready.then(revealFittedText, revealFittedText);
    document.fonts.addEventListener('loadingdone', scheduleTextFit);
  } else {
    revealFittedText();
  }

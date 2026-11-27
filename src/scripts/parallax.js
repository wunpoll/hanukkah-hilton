// Parallax behaviour.
  // A full-size photograph travels faster than the page through a fixed-height window.
  const venuePhoto=$('.venue-photo'),venueImage=$('.venue-photo>img');
  let parallaxFrame,venueVisible=true,venueTravel=0;
  function sizeVenueImage(){
    if(!venuePhoto || !venueImage)return;
    const frameWidth=venuePhoto.clientWidth,frameHeight=venuePhoto.clientHeight;
    const ratio=(venueImage.naturalWidth || 1448)/(venueImage.naturalHeight || 1086);
    const imageHeight=Math.ceil(Math.max(frameWidth/ratio,frameHeight+120)/2)*2;
    const imageWidth=Math.ceil(imageHeight*ratio/2)*2;
    venueTravel=imageHeight-frameHeight;
    runtimeStyle(venueImage).setProperty('width',imageWidth+'px','important');
    runtimeStyle(venueImage).setProperty('height',imageHeight+'px','important');
    runtimeStyle(venueImage).setProperty('left',(-(imageWidth-frameWidth)/2)+'px','important');
    scheduleVenueParallax();
  }
  function updateVenueParallax(){
    parallaxFrame=null;
    if(!venuePhoto)return;
    if(reduced.matches){runtimeStyle(venuePhoto).setProperty('--venue-offset','0px');return;}
    if(!venueVisible)return;
    const rect=venuePhoto.getBoundingClientRect();
    // Start when the roof reaches 25% of the viewport from the bottom.
    // Reveal the lower facade until the photo window leaves the viewport.
    const startLine=innerHeight*0.75;
    const progress=Math.max(0,Math.min(1,(startLine-rect.top)/(startLine+rect.height)));
    runtimeStyle(venuePhoto).setProperty('--venue-offset',(-Math.round(progress*venueTravel/2)*2)+'px');
  }
  function scheduleVenueParallax(){if(!parallaxFrame)parallaxFrame=requestAnimationFrame(updateVenueParallax);}
  if(venuePhoto){
    if('IntersectionObserver' in window){
      const venueObserver=new IntersectionObserver(entries=>{
        venueVisible=entries[0].isIntersecting;
        venuePhoto.classList.toggle('parallax-active',venueVisible&&!reduced.matches);
        if(venueVisible)scheduleVenueParallax();
      },{rootMargin:'100px'});
      venueObserver.observe(venuePhoto);
    }
    window.addEventListener('scroll',scheduleVenueParallax,{passive:true});
    window.addEventListener('resize',sizeVenueImage,{passive:true});
    venueImage.addEventListener('load',sizeVenueImage,{once:true});
    reduced.addEventListener('change',scheduleVenueParallax);
    sizeVenueImage();
  }

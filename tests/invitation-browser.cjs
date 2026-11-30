// Requires Playwright with Chromium and WebKit installed, plus a running site.
// TEST_ORIGIN optionally selects a server other than the local domain.
const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
for(const engine of ['webkit','chromium']){
 const browser=await (engine==='webkit'?webkit.launch():chromium.launch(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE} : {}));
 for(const mobile of [false,true])for(const lang of ['en','ru','he']){
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:2});
 await context.addInitScript(()=>{localStorage.setItem('hanukkah-music-enabled','off');window.AudioContext=window.webkitAudioContext=undefined;});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.TEST_ORIGIN || 'http://hanukkahhilton2026.local')+'/'+lang+'/',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
 await page.evaluate(()=>{
 const letter=document.querySelector('.letter');window.foldErrors=[];window.handoff=null;
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
 const material=e=>{const c=getComputedStyle(e);return Object.fromEntries(['backgroundImage','backgroundSize','backgroundBlendMode','borderTopWidth','borderTopColor','borderRadius','boxShadow'].map(k=>[k,c[k]]))};
 window.initialVisibility=getComputedStyle(letter).visibility;
 new MutationObserver(()=>{const flight=document.querySelector('.invitation-paper-flight');if(flight&&!window.handoff){window.handoff={source:rect(letter),flight:rect(flight),sourceMaterial:material(letter),flightMaterial:material(flight),pocketOpacity:getComputedStyle(document.querySelector('.envelope-front')).opacity};}}).observe(document.body,{childList:true});
 function sample(){
 const c=getComputedStyle(letter);const flap=new DOMMatrix(getComputedStyle(document.querySelector('.envelope-flap-back')).transform);
 if(c.visibility==='visible'&&document.querySelector('#invitation').classList.contains('opening')&&flap.m22>-.999)foldErrors.push(flap.m22);
 if(!document.querySelector('#invitation').hidden)requestAnimationFrame(sample);
 }requestAnimationFrame(sample);
 });
 if(mobile)await page.locator('#open-invitation').tap();else await page.locator('#open-invitation').click();
 await page.waitForFunction(()=>document.querySelector('#invitation').hidden,{},{timeout:5000});
 const r=await page.evaluate(()=>({initialVisibility,foldErrors,handoff,remaining:document.querySelectorAll('.invitation-paper-flight,.invitation-title-flight,.invitation-tagline-flight').length,inert:document.querySelector('#main').inert}));
 assert.equal(r.initialVisibility,'hidden');assert.deepEqual(r.foldErrors,[]);assert.ok(r.handoff);assert.deepEqual(r.handoff.sourceMaterial,r.handoff.flightMaterial);assert.equal(Number(r.handoff.pocketOpacity),0);for(const k of Object.keys(r.handoff.source))assert.ok(Math.abs(r.handoff.source[k]-r.handoff.flight[k])<.5,`${k} jump: ${JSON.stringify(r.handoff)}`);assert.equal(r.remaining,0);assert.equal(r.inert,false);assert.deepEqual(errors,[]);
 console.log(engine,mobile?'phone':'desktop',lang,'PASS: flap clear, pocket transparent, identical paper material and bounds');await context.close();
 }await browser.close();
}
})().catch(e=>{console.error(e);process.exit(1)});

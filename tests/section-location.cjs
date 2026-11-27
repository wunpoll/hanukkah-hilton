const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const listeners = {}, writes = [], timers = new Map();
let scrollY = 0, next = 0;
const sections = ['top','evening','programme','dress-code','story','venue','contact'].map((id,i)=>({id,getBoundingClientRect:()=>({top:i*1000-scrollY})}));
const location = {pathname:'/ru/',search:'?preview=1',hash:'#dress-code'};
const intro = {hidden:true};
const context = {intro, location,
  $$:()=>sections, $:()=>({getBoundingClientRect:()=>({height:80,bottom:80-scrollY})}),
  window:{get scrollY(){return scrollY;},addEventListener:(name,fn)=>listeners[name]=fn},
  history:{state:{retained:true},replaceState:(state,unused,url)=>{writes.push({state,url});location.hash=new URL(url,'https://example.com').hash;}},
  setTimeout:fn=>{timers.set(++next,fn);return next;},clearTimeout:id=>timers.delete(id)
};
vm.runInNewContext(fs.readFileSync('src/scripts/section-location.js','utf8'),context);
const settle=()=>{const pending=[...timers.values()];timers.clear();pending.forEach(fn=>fn());};
assert.equal(writes.length,0,'Incoming deep links remain intact before scrolling');
scrollY=2900;listeners.scroll();settle();assert.equal(location.hash,'#dress-code','Scrolled-away header must not move the reading line');
scrollY=3050;listeners.scroll();settle();assert.equal(writes.length,0,'No redundant history write');
scrollY=4100;listeners.scroll();settle();assert.equal(location.hash,'#story');
assert.equal(writes.at(-1).url,'/ru/?preview=1#story');
assert.deepEqual(writes.at(-1).state,{retained:true});
scrollY=0;listeners.scroll();settle();assert.equal(location.hash,'');
intro.hidden=false;scrollY=5100;listeners.scroll();settle();assert.equal(location.hash,'','Envelope movement must not change the URL');
intro.hidden=true;listeners.scroll();listeners.pagehide();assert.equal(timers.size,0);
console.log('Section URL: deep links, scroll settling, top cleanup, history state and invitation guard passed.');

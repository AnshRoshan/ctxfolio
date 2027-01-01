// Dependency-free local CDP proof. Launch a disposable Chromium with WebGL
// and --remote-debugging-port=9228 against the actual locked-built website.
// CTX_REQUIRE_WEBGL=1 fails if the native renderer cannot be exercised.
import assert from 'node:assert/strict';
const site = process.argv[2] ?? 'http://127.0.0.1:4173';
const port = process.argv[3] ?? '9228';
const requireNative = process.env.CTX_REQUIRE_WEBGL === '1';
const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const target = pages.find(p=>p.type==='page');
assert(target, 'Launch a local Chromium CDP page first');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
let id=0;
const pending=new Map(),errors=[],external=[];
ws.addEventListener('message',({data})=>{
  const msg=JSON.parse(data);
  if(msg.method==='Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.text);
  if(msg.method==='Network.requestWillBeSent'){
    const url=msg.params.request.url;
    if(/^https?:/.test(url)&&new URL(url).origin!==new URL(site).origin) external.push(url);
  }
  if(msg.id&&pending.has(msg.id)){
    const p=pending.get(msg.id);pending.delete(msg.id);clearTimeout(p.timer);
    if(msg.error)p.reject(new Error(msg.error.message));else p.resolve(msg.result);
  }
});
function send(method,params={}){
  return new Promise((resolve,reject)=>{
    const next=++id;
    const timer=setTimeout(()=>{pending.delete(next);reject(new Error('CDP timeout: '+method));},15000);
    pending.set(next,{resolve,reject,timer});ws.send(JSON.stringify({id:next,method,params}));
  });
}
async function evaluate(expression){
  const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);
  return r.result.value;
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(fn,ms=10000){
  const start=Date.now();
  while(Date.now()-start<ms){if(await fn())return true;await wait(150);}
  return false;
}
const media=(reduce)=>send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]});
const frame = () => evaluate(`document.querySelector('[data-studio="hero"] canvas').toDataURL("image/png")`);
const heroState=()=>evaluate(`(() => {
 const h=document.querySelector('[data-studio="hero"]'), c=h.querySelector('canvas'), p=h.querySelector('img'), b=h.querySelector('[data-turn]');
 return {live:h.dataset.live,poster:getComputedStyle(p).opacity,canvas:getComputedStyle(c).opacity,
   paused:b.getAttribute('aria-pressed'),hidden:b.hidden,buttonVisible:getComputedStyle(b).display!=='none',
   width:c.width,height:c.height,border:getComputedStyle(h).borderTopWidth,background:getComputedStyle(h).backgroundColor};
})()`);
try{
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1100,height:820,deviceScaleFactor:0.8,mobile:false});
  await media(true);
  await send('Page.navigate',{url:site.replace(/\/$/,'')+'/?studio-check'});
  assert(await until(()=>evaluate('document.readyState==="complete" && Boolean(document.querySelector("[data-studio]"))')));
  assert.equal(await evaluate('getComputedStyle(document.body).backgroundColor'),'rgb(0, 0, 0)');
  const stills=await evaluate(`[...document.querySelectorAll('[data-studio]')].map(h=>({
    loaded:h.querySelector('img').complete&&h.querySelector('img').naturalWidth===900,
    live:h.dataset.live, border:getComputedStyle(h).borderTopWidth, bg:getComputedStyle(h).backgroundColor,
    canvas:getComputedStyle(h.querySelector('canvas')).opacity
  }))`);
  assert.equal(stills.length,3);
  assert(stills.every(s=>s.loaded&&s.live!=='true'&&s.border==='0px'&&s.bg==='rgba(0, 0, 0, 0)'&&s.canvas==='0'));
  await media(false);
  const live=await until(async()=> (await heroState()).live==='true',15000);
  let native={available:false,reason:'WebGL unavailable or software renderer did not initialize; still retained'};
  if(live){
    const state=await heroState();
    assert(state.canvas==='1' && state.poster==='0' && !state.hidden);
    const pixels=await evaluate(`(() => {
      const c=document.querySelector('[data-studio="hero"] canvas'), gl=c.getContext('webgl');
      const data=new Uint8Array(c.width*c.height*4);gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
      let nonzero=0;for(let i=3;i<data.length;i+=64)if(data[i]>0)nonzero++;
      return nonzero;
    })()`);
    assert(pixels>20,'Native canvas has no visible pixels');
    const first=await frame();assert(first.length>1000);
    assert(await until(async()=> (await frame())!==first,10000),'Actual native canvas frames did not change');
    await evaluate('document.querySelector(\'[data-studio="hero"] [data-turn]\').click()');
    await wait(600);
    assert.equal((await heroState()).paused,'true');
    const one=await frame();await wait(500);const two=await frame();assert.equal(one,two,'Paused native frame changed');
    await media(true);
    assert(await until(async()=>{const s=await heroState();return s.live!=='true'&&s.poster==='1'&&s.canvas==='0'&&!s.buttonVisible;}),'Live reduced-motion change did not restore still');
    native={available:true,visibleAlphaSamples:pixels,frameChanged:true,pauseStable:true,reducedFallback:true,size:[state.width,state.height]};
  }else{
    const state=await heroState();
    assert.equal(state.poster,'1');assert.equal(state.canvas,'0');
    assert(!requireNative,'Native WebGL proof explicitly required but unavailable');
  }
  assert.equal(errors.length,0,errors.join('; '));assert.equal(external.length,0,external.join('; '));
  console.log(JSON.stringify({ok:true,stills,native,errors,external},null,2));
}finally{ws.close();}

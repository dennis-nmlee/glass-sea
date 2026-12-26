// The Glass Sea | All sound is local. Each excerpt has a natural end.
(()=>{
'use strict';
const themes=['roof','market','harbour','street','rain','pond','rehearsal','walk'];
const excerpts={"shutter":[0.2,0.24],"paper":[0.64,0.409],"dial":[1.249,0.185],"glass":[1.634,0.216],"water":[2.05,0.365],"bell":[2.615,2.13],"cloth":[4.945,0.652],"step":[5.797,0.448],"tap":[6.445,0.282],"wing":[6.927,0.946],"crate":[8.073,0.454],"lift":[8.727,0.532],"tape":[9.459,0.592],"peel":[10.251,0.527],"fold":[10.978,0.548],"cup":[11.726,0.561],"drip":[12.487,0.814],"birds":[13.501,11.86],"cafe":[25.561,11.9],"pier":[37.661,15.1],"shower":[52.961,16.73]};
const names={roof:'Above the roofs',market:'Eggs and tea',harbour:'Across the water',street:'Six in line',rain:'Behind the rain',pond:'In the reeds',rehearsal:'Paper wings',walk:'The Sunday walk',home:'After the crowds',sun:'Two ways home',focus:'A closer look',wind:'Wind on the roof'};
const levels={shutter:.72,dial:.48,glass:.37,paper:.57,bell:.42,step:.57,wing:.58,cloth:.61,water:.64,crate:.72,lift:.67,tap:.55,tape:.53,peel:.52,fold:.61,cup:.6,drip:.54,birds:.52,cafe:.65,pier:.67,shower:.76};
const round=x=>Math.max(0,Math.min(100,Number(x)||0));
// Apply the boost once, before the peak limiter. Keep saved slider values intact.
const musicGain=1.25;
let ctx,musicBus,fxBus,master,meter,started=false,hidden=!!document.hidden,unavailable=false;
let musicVolume=60,effectsVolume=75,chapter=0,page='home',mission=0,ending=-1,preview=false;
let desired='',song=null,tail=null,loading='',gap=0,verse=0,token=0,paused=null,finished=false;
let effectsBuffer=null,effectsLoad=null,fxRetry=0,alternate="",musicRetry=0,abort=null,modal=false;
const voices=new Set(),cooldown=new Map();
let lastEffect='',played=0,themeStarts=0,background=null,queuedPlace='',placeFor=-1;
const active=()=>started&&ctx&&!hidden&&ctx.state==='running';
function status(){
 const sample=new Float32Array(256);
 if(meter&&active())meter.getFloatTimeDomainData(sample);
 return {state:unavailable?'unavailable':ctx?.state||'idle',chapter,page,music:song?.key||'',title:names[song?.key]||'',
  effects:voices.size,lastEffect,played,themeStarts,loading,ready:!!effectsBuffer,
  issue:(musicRetry&&musicVolume)||(fxRetry&&effectsVolume)?'load':'',
  peak:sample.reduce((p,v)=>Math.max(p,Math.abs(v)),0)};
}
function ramp(g,v,seconds){
 const t=ctx.currentTime,now=g.value;
 g.cancelScheduledValues(t);g.setValueAtTime(now,t);
 g.linearRampToValueAtTime(v,t+seconds);
}
function balance(fast=false){
 if(!ctx||!musicBus||unavailable)return;
 const weight=modal ? .46 : ({play:.61,film:.96,end:.93,review:.69}[page]||.81);
 ramp(musicBus.gain,musicVolume*.01*weight*musicGain,fast ? .06 : .45);
 ramp(fxBus.gain,effectsVolume*.01*(modal ? .77 : 1),.04);
}
function unlock(){
 started=true;
 if(unavailable||hidden||(!effectsVolume&&!musicVolume))return;
 if(!ctx||ctx.state!=='running'){
  try{
   const session=navigator.audioSession;
   if(session&&session.type!=='playback')session.type='playback';
  }catch{} // Optional on mobile browsers.
 }
 try{
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio){unavailable=true;return}
   try{ctx=new Audio({latencyHint:'interactive'})}catch{ctx=new Audio()}
   musicBus=ctx.createGain();fxBus=ctx.createGain();master=ctx.createGain();
   const guard=ctx.createDynamicsCompressor();guard.threshold.value=-8;guard.knee.value=5;
   guard.ratio.value=7;guard.attack.value=.004;guard.release.value=.21;
   meter=ctx.createAnalyser();meter.fftSize=256;
   musicBus.connect(guard);fxBus.connect(guard);guard.connect(master);master.connect(meter);meter.connect(ctx.destination);
   musicBus.gain.value=fxBus.gain.value=0;balance(true);
   ctx.onstatechange=()=>{if(active())startReady()};
  }
  if(ctx.state!=='running')ctx.resume().then(startReady).catch(()=>{});
  else startReady();
 }catch{unavailable=true}
}
function restart(music=musicVolume,effects=effectsVolume){
 // Recreate a stuck audio session in the button's user gesture, without
 // discarding the game, current chapter, or player settings.
 cancelLoad();paused=null;finished=false;musicRetry=fxRetry=0;unavailable=false;
 musicVolume=round(music);effectsVolume=round(effects);effectsLoad=null;
 if(ctx){
  ctx.onstatechange=null;
  if(master)master.gain.value=0;
  silenceEffects(0);retire(0);tail=null;
  try{ctx.close().catch(()=>{})}catch{}
  ctx=musicBus=fxBus=master=meter=null;
 }
 cooldown.clear();voices.clear();
 if(page==='home')preview=true;
 unlock();
}
function startReady(){
 if(!active())return;
 choose();ensureEffects();if(queuedPlace&&effectsBuffer)place(queuedPlace);
}
async function fetchBuffer(key,signal){
 const res=await fetch((window.artPath||'')+key+'.mp3',{signal});
 if(!res.ok)throw Error('Missing audio');
 const data=await res.arrayBuffer();
 return ctx.decodeAudioData(data);
}
function ensureEffects(){
 if(!active()||!effectsVolume||effectsBuffer||effectsLoad||Date.now()<fxRetry)return;
 const owner=ctx;
 effectsLoad=fetchBuffer('foley').then(b=>{
  if(owner!==ctx)return;
  effectsBuffer=b;fxRetry=0;
  if(queuedPlace&&active()&&effectsVolume)place(queuedPlace);
 }).catch(()=>{if(owner===ctx)fxRetry=Date.now()+8000}).finally(()=>{if(owner===ctx)effectsLoad=null});
}
function release(voice){
 voice.source.disconnect();voice.gain.disconnect();
}
function stop(voice,seconds){
 if(!voice)return;
 ramp(voice.gain.gain,0,seconds);
 try{voice.source.stop(ctx.currentTime+seconds+.01)}catch{}
}
function chooseTheme(){
 if(page==='home')return preview?'roof':'';
 if(page==='end')return ending%2===1?'sun':'home';
 if(!(verse%2))return themes[chapter];
 if(!alternate)alternate=(page==='play'||chapter===3||chapter===4)?'focus':'wind';
 return alternate;
}
function cancelLoad(){
 token++;abort?.abort();abort=null;loading='';
 clearTimeout(gap);gap=0;
}
function retire(seconds){
 if(tail){stop(tail,.03);tail=null}
 if(song){tail=song;song=null;stop(tail,seconds)}
}
function nextPiece(){
 if(page==='home'||page==='end'||!musicVolume)return;
 clearTimeout(gap);gap=0;alternate='';verse++;choose();
}
function choose(){
 const key=chooseTheme();
 if(key!==desired){
  desired=key;cancelLoad();finished=false;paused=null;musicRetry=0;
  if(!key)retire(.48);
 }
 if(!active()||!musicVolume||!key||loading||gap||finished||song?.key===key||Date.now()<musicRetry)return;
 const id=++token;loading=key;
 abort=new AbortController();
 const resume=paused?.key===key?paused:null;
 const request=resume?Promise.resolve(resume.buffer):fetchBuffer(key,abort.signal);
 request.then(buffer=>{
  if(id!==token||!active()||!musicVolume)return;
  musicRetry=0;paused=null;
  const offset=resume&&resume.offset<buffer.duration-.35?resume.offset:0;
  const time=ctx.currentTime,fade=song?1.65:(offset ? .45 : .24);
  retire(fade);
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;source.connect(gain);gain.connect(musicBus);
  gain.gain.value=0;ramp(gain.gain,1,fade);
  const playing={source,gain,key,offset,time};song=playing;themeStarts++;
  source.onended=()=>{
   release(playing);if(tail===playing)tail=null;
   if(song!==playing)return;
   song=null;
   if(playing.key!==desired){choose();return}
   if(page==='end'||page==='home'){finished=true;return}
   gap=setTimeout(nextPiece,verse%2?3600:2200);
  };
  source.start(time,offset);
 }).catch(()=>{
  if(id===token){musicRetry=Date.now()+8000;retire(.35)}
 }).finally(()=>{if(id===token){abort=null;loading=''}});
}
function set(music,effects){
 const wasOff=!musicVolume;musicVolume=round(music);effectsVolume=round(effects);
 if(!musicVolume){cancelLoad();retire(.06);paused=null}
 if(!effectsVolume){queuedPlace='';silenceEffects(.04)}
 if(wasOff&&musicVolume)finished=false;
 balance(true);
 if(started&&!hidden)unlock();
}
function silenceEffects(seconds){
 for(const v of voices)stop(v,seconds);
 background=null;
}
function cue(name,strength=1,speed=1){
 const clip=excerpts[name];
 if(!clip||!effectsVolume||!active())return;
 if(!effectsBuffer){ensureEffects();return}
 const now=ctx.currentTime,bed=clip[1]>3;
 const delay=bed?2:name==='bell'?12:name==='wing' ? .65 : name==='step' ? .15 : ['tape','peel','paper','cloth','fold','crate'].includes(name) ? .19 : .09;
 if(now-(cooldown.get(name)??-50)<delay)return;
 if(!bed&&voices.size>=6)return;
 if(bed&&background)stop(background,.38);
 cooldown.set(name,now);
 const source=ctx.createBufferSource(),gain=ctx.createGain();
 source.buffer=effectsBuffer;source.playbackRate.value=speed;
 gain.gain.value=levels[name]*strength;
 source.connect(gain);gain.connect(fxBus);
 const voice={source,gain,name};voices.add(voice);if(bed)background=voice;
 source.onended=()=>{voices.delete(voice);release(voice);if(background===voice)background=null};
 source.start(now,clip[0],clip[1]);lastEffect=name;played++;
}
function place(name){
 queuedPlace='';
 if(!name||!started||!effectsVolume||hidden)return;
 if(!active()||!effectsBuffer){queuedPlace=name;ensureEffects();return}
 cue(name);
}
function scene(next,n=0,index=-1){
 const oldPage=page,oldMission=mission,oldChapter=chapter;
 if(next==='end'&&page==='end'&&ending!==index)finished=false;
 page=next;mission=n;chapter=n>>2;ending=index;preview=false;modal=false;
 const change=oldChapter!==chapter||page==='home'||oldPage==='home'||(oldPage==='end')!==(page==='end');
 if(change){
  verse=0;alternate='';placeFor=-1;queuedPlace='';finished=false;
  if(background){stop(background,.45);background=null}
 }
 if(change||oldMission!==mission||oldPage!==page)balance();
 choose();
 if(page==='home'){silenceEffects(.12);return}
 if(placeFor!==chapter&&started&&page!=='end'){
  placeFor=chapter;const arrival=['birds','cafe','pier','bell','shower','birds','pier','cafe'][chapter];
  const atStop={2:'birds',3:'cafe',6:'cloth',7:'cafe',10:'cafe',11:'pier',13:'cafe',14:'shutter',15:'cloth',17:'shower',18:'shower',19:'drip',20:'fold',21:'paper',22:'birds',25:'paper',26:'fold',27:'birds',28:'pier',29:'paper',30:'birds',31:'birds'};
  place(page==='team'||page==='intro'?arrival:atStop[n]||arrival);
 }
 if(page==='mission'&&(oldMission!==mission||oldPage!==page)){
  const fx={0:'shutter',2:'cloth',4:'cup',6:'tape',9:'drip',10:'cup',11:'shutter',14:'shutter',17:'shower',18:'step',19:'drip',20:'fold',21:'paper',23:'birds',25:'paper',26:'fold',28:'pier',30:'tape',31:'shutter'}[n];
  if(fx&&background?.name!==fx)cue(fx,.75);
  if(n===19&&background?.name==='shower')stop(background,.42);
 }
 if(page==='end'&&oldPage!=='end')cue(['cloth','cup','step','paper','cup','birds'][index],.85);
}
function sleep(){
 if(hidden)return;hidden=true;
 if(!ctx)return;
 cancelLoad();silenceEffects(0);cooldown.clear();queuedPlace='';
 if(song)paused={key:song.key,buffer:song.source.buffer,offset:song.offset+ctx.currentTime-song.time};
 retire(0);master.gain.value=0;ctx.suspend().catch(()=>{});
}
function wake(){
 if(!hidden||document.hidden)return;
 hidden=false;
 if(master)master.gain.value=1;
 if(started)unlock();
}
document.addEventListener('visibilitychange',()=>document.hidden?sleep():wake());
window.addEventListener('pagehide',sleep);
window.addEventListener('pageshow',wake);
window.addEventListener('online',()=>{fxRetry=musicRetry=0;startReady()});
window.seaSound={unlock,set,scene,cue,status,nextPiece,restart,
 soften(on){modal=!!on;balance()},
 preview(){if(page==='home'){preview=true;finished=false}unlock();choose()},
 library:{themes:[...themes,'wind','focus','home','sun'],names,excerpts}};
})();

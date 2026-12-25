(()=> {
'use strict';
const el=id=>document.getElementById(id), host=el('game'), sheet=el('sheet');
const practice=new URLSearchParams(location.search).get('practice')==='1', KEY='glassSea_v1', prefsKey=KEY+'prefs', levels=jobs.map((j,i)=>jobs.slice(0,i).filter(k=>k[1]===j[1]).length);
let persist=true,damaged=false;
function read(k,def){
 if(practice)return def;
 let raw;
 try{raw=localStorage.getItem(k)}catch{persist=false;return def}
 if(raw==null)return def;
 try{return JSON.parse(raw)}catch{if(k===KEY)damaged=true;return def}
}
function write(k,v){if(practice)return;try{localStorage.setItem(k,JSON.stringify(v))}catch{persist=false}}
const fresh=()=>({stage:'intro',n:0,team:[0,2],teams:[],forks:[],wins:[],seen:[],answers:[],plan:-1});
const index=(i,n)=>Number.isInteger(i)&&i>=0&&i<n;
const indices=(a,n)=>Array.isArray(a)&&a.every(i=>index(i,n));
const unique=a=>[...new Set(a)];
const crew=a=>indices(a,4)&&a.length<=2&&a.length===unique(a).length;
function valid(x){
 if(!x||!index(x.n,jobs.length))return false;
 const {stage:t,n}=x;
 const scenes=['intro','film','team','mission','play','result','fork','response','review','reviewDone','plan','end'];
 if(!scenes.includes(t)||!crew(x.team)||!Array.isArray(x.teams)||!x.teams.every(crew)||
   !indices(x.forks,2)||!indices(x.seen,n+1)||!Array.isArray(x.wins)||!x.wins.every(w=>w==='you'||w==='crew')||
   !Array.isArray(x.answers)||!x.answers.every(a=>a===true))return false;
 if(t==='intro'&&n!==0||t==='film'&&![0,1,15,23].includes(n)||t==='team'&&n%4!==0)return false;
 if((t==='plan'||t==='end')&&n!==31||t==='end'&&!index(x.plan,plans.length))return false;
 if((t==='fork'||t==='response')&&(!(n%2)||n===31))return false;
 if((t==='review'||t==='reviewDone')&&n%4!==3)return false;
 const solved=['result','fork','response','review','reviewDone','plan','end'].includes(t)||t==='film'&&n!==0;
 const decided=['response','review','reviewDone','plan','end'].includes(t)||t==='film'&&n>1;
 return x.wins.length===n+Number(solved)&&x.forks.length===Math.min(15,Math.floor(n/2)+Number(decided));
}
let s=read(KEY,null);
if(s!==null&&!valid(s)){s=null;damaged=true}
const prefs=read(prefsKey,{})||{};
const earned=a=>Array.isArray(a)?a.filter(i=>index(i,endings.length)):[];
const pref={reduce:typeof prefs.reduce==='boolean'?prefs.reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,big:prefs.big===true,ends:unique(earned(prefs.ends))};
function mergeEndings(){pref.ends=unique([...pref.ends,...earned(read(prefsKey,null)?.ends)])}
function savePrefs(){mergeEndings();write(prefsKey,pref)}
const saveNotice=()=>practice?'Practice game. Progress stays in this tab.':!persist?'Saving is blocked. Keep this tab open to keep playing.':damaged?'This browser’s saved game is damaged. Begin a new story to replace it.':'';
let current=null,cleanup=()=>{},page='home',replaying=false;
const save=()=>write(KEY,s),apply=()=>{document.body.classList.toggle('big',pref.big);document.body.classList.toggle('reduce',pref.reduce)};
apply();savePrefs();
const asset=name=>window.artPath+name+'.webp';
const num=n=>String(n).padStart(2,'0'), chapter=()=>Math.floor(s.n/4),people=i=>chapters[i][5]||[0,1,2,3];
const name=i=>cast[i][0].split(' ')[0], done=()=>s?.wins.length||0, totals=()=>[s.forks.filter(v=>v===0).length,s.forks.filter(v=>v===1).length];
const endIndex=i=>2*i+(totals().every((v,k)=>v>=plans[i][k+2])?1:0);
const arrow='<svg viewBox="0 0 30 20" fill="none" aria-hidden="true"><path d="M0 10h27M18 1l9 9-9 9" stroke="currentColor" stroke-width="2.1"/></svg>';
const mark='<svg class="symbol" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#e44626"/><g fill="#fff9ed">'+[0,90,180,270].map(a=>'<path d="M24 24 L15 7 Q36 10 24 24Z" transform="rotate('+a+' 24 24)"/>').join('')+'<circle cx="24" cy="24" r="2"/></g></svg>';
const nav=(home=false)=>'<nav><div class="bar brand">'+mark+(home?'玻璃海':'CH '+num(chapter()+1)+' / 08')+'</div><button class="bar navbtn" data-a="book"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 2H21V22H5Z M9 2V22 M2 7H6 M2 12H6 M2 17H6 M12 7H18"/></svg>'+(home?'About':'Notebook')+'</button></nav>';
const btn=(a,label,cl='primary')=>'<button class="'+cl+'" data-a="'+a+'">'+label+(cl==='primary'?arrow:'')+'</button>';
const next=(a,text,extra='')=>'<div class="act">'+btn(a,text)+extra+'</div>';
const para=t=>'<p class="copy">'+t+'</p>',small=t=>'<p class="small">'+t+'</p>';
const choose=(a,title,detail='',more='')=>btn(a,'<span>'+title+(detail?'<span class="small">'+detail+'</span>':'')+'</span>'+arrow,'choice '+more);
const pips=()=>'<span class="pips">'+[0,1,2,3].map(k=>'<i class="'+(k<s.n%4?'full':k===s.n%4?'now':'')+'"></i>').join('')+'</span>';
const head=(a,t,m=false)=>'<div class="kicker">'+a+(m?pips():'')+'</div><h1>'+t+'</h1>';
const face=(i)=>'<span class="face" aria-hidden="true"><span class="art" style="background-image:url('+asset(i<4?'faces':'cast')+');background-position:'+(i%2?99:1)+'% '+(i%4>=2?99:1)+'%"></span></span>';
const talk=(i,q)=>'<div class="speak row">'+face(i)+'<div><b class="who">'+cast[i][0]+' · '+cast[i][1]+'</b>'+para('“'+q+'”')+'</div></div>';
const files={
 a:['Tomatoes on the Kowloon rooftops','Amber dragonfly dipping on the skylight','Kit’s round camera filter','Blue awnings and red parasols on Pei Ho Street'],
 b:['Milk tea and a pineapple bun','Cloth rolls in Bo’s shop','The queue under a blue awning','White tape going onto the glass'],
 c:['The clock tower by the ferry pier','Crates at the cargo pier','The café under the white arcade','A red dragonfly on the stone rail'],
 d:['The tram through Sheung Wan','The egg waffle stall next door','A visitor takes a picture','The row of blue awnings from above'],
 e:['Rain approaching Kowloon','The wet market under red lamps','A lost pinwheel in the drain','Fai’s drained swimming pool'],
 f:['Fai’s brother making pinwheels','An old photograph from before the pool closed','The steps beyond the arcade','The pond behind the wall'],
 g:['Rani bringing fabric across the harbour','Guests at the wedding fair pavilion','Folding a striped pinwheel','Crowds under the open awnings'],
 h:['Walkers collecting pinwheels','Parasols on the festival route','The gardens by the footbridge','Sunset at the pond'],
 i:['Kit finds yellow specks on the tissue','An amber dragonfly in a stack of prints','Bo laying white tape on an awning','An empty skin clinging to a reed'],
 j:['The last checked cover beside bare awnings','Lunch under a street of checked covers','Walkers heading up through the gate','Fai teaches floating on mats in the dry pool'],
 k:['Both groups at Benny’s waffle stall','Two groups following separate streets','Fai refunding the fishmonger in the rain','Fai’s route map, key and old pool photograph'],
 l:['Bo sewing a checked cover','Rani and Sol at the route table','The queue outside the shuttered tap shop','Benny’s lunchtime photo of his regulars'],
 m:['The caretaker covering a skylight','The neighbour photographs the specks','Bo introduces Sam to the fruit seller','Kit records the queue'],
 n:['Bo teaching Rani to sew','Sol waving to the ferry','Kit trying out the guide uniform','The second test outside the tap shop'],
 o:['The market’s new grid','The fishmonger volunteers','A checked shelter at the bus stop','The club’s old photograph of the entrance'],
 p:['Photo locations on Benny’s map','The swimmer with a lane flag','The birdwatcher by the steps','A wedding guest at the waffle table'],
 q:['Benny serves tea under the checked cover','A regular adjusts the parasol','White checks across the footbridge','A guide at the pinwheel poster'],
 r:['Dark panes above the arcade','The walking club at the steps','Blue awnings over an empty pavement','The glass footbridge before the tape']
};
// Separate photographs for each stage. The album keeps the original scene.
const shotsFor={
 team:'a0 b0 c0 d0 e0 f0 g1 l1'.split(' '),
 result:'i0 a2 d3 b2 d1 p0 l0 g3 n1 c2 r0 c3 d2 l2 p0 i2 k2 e1 k3 e3 i1 f2 i3 f3 g0 g1 g3 l3 h0 l1 q2 i1'.split(' '),
 decision:'a1 b1 p0 b1 c1 c2 l2 d0 e1 k3 o3 f3 p3 l3 f2'.split(' '),
 outcome:['m0 m1','l0 m2','b1 m3','l0 n0','c1 n1','c2 n2','n3 l2','i2 q3','o0 o1','o2 f0','o3 p1','i2 p2','b1 p3','q0 q1','b3 g2'].map(s=>s.split(' ')),
 review:'a1 b2 r0 d3 e3 i3 r2 i1'.split(' '),
 recap:'a2 b2 r0 g3 k3 f3 l3 f3'.split(' ')
};
const photoPlace={
 a3:['Pei Ho Street','北河街'],b2:['Pei Ho Street','北河街'],c0:['Tsim Sha Tsui','尖沙咀'],c2:['Central','中環'],c3:['Central','中環'],r0:['Central','中環'],
 f1:['From Fai’s album','舊相簿'],o3:['Swimming club archive','舊相簿'],k3:['Fai’s map','街道圖'],
 l3:['Benny’s lunch photo','午市'],r2:['After rehearsal','綵排後'],h0:['Hong Kong Island','香港島'],h1:['Kowloon','九龍'],f3:['The hillside pond','山上水池'],
 p0:['Benny’s photo map','相片地圖'],i1:['Photo comparison','相片'],n2:['Tsim Sha Tsui','尖沙咀'],n1:['Victoria Harbour','維多利亞港'],c1:['Tsim Sha Tsui','尖沙咀'],g0:['Victoria Harbour','維多利亞港'],o2:['Kowloon City','九龍城'],
 b1:['Pei Ho Street','北河街'],e3:['The old pool','舊泳池'],j3:['The old pool','舊泳池'],j2:['The hillside gate','山門']
};
// The last three dots on the original map, enlarged from the same illustration.
const insetMap=()=>'<g fill="none" stroke="#063b51" stroke-width="5"><path d="M317 279L356 302M317 342L354 349" stroke="#fffdf0" stroke-width="8"/><path d="M317 279L356 302M317 342L354 349" stroke-width="3"/><rect x="356" y="303" width="28" height="44" rx="12" stroke-width="3"/><rect x="137" y="201" width="186" height="186" rx="5" fill="#fffdf0"/><svg x="146" y="210" width="168" height="168" viewBox="348 305 42 42" overflow="hidden"><image href="'+asset('p')+'" width="1536" height="1024"/></svg></g>';
function picture(k){
 const near=k==='p0'&&s?.n===14;
 const f=k[0],j=Number(k[1]),x=(j%2)*768+9,y=(j>1?512:0)+9;
 return '<span class="illustration" data-picture="'+k+'"><svg role="img" aria-label="'+(near?'The three newest red dots enlarged on Benny’s map':files[f][j])+'" viewBox="'+x+' '+y+' 750 494" preserveAspectRatio="xMidYMid slice"><image href="'+asset(f)+'" width="1536" height="1024" preserveAspectRatio="none"/>'+(near?insetMap():'')+'</svg></span>';
}
function art(k,detail=false,place=null){
 let c=chapters[chapter()],loc=place||photoPlace[k]||[c[1],c[2]];
 const wide=['k0','k1','j0','j1','j2','j3','l1','l2','r1','n3','p0','m2','n0','k2','l3','q1','p3'].includes(k);
 const surround=wide?' style="--print:url('+asset(k[0])+');--crop:'+(+k[1]%2?99:1)+'% '+(+k[1]>1?99:1)+'%"':'';
 return '<div class="visual'+(wide?' panorama':'')+'" data-scene="'+k+'"'+surround+'>'+picture(k)+'<button class="photo-open" aria-label="See full picture" data-a="zoom:'+k+'"></button><div class="location"><b>'+loc[1]+'</b><small>'+loc[0]+'</small></div>'+(detail?btn('detail','<b>+</b> '+(s.seen.includes(s.n)?'Read again':'Look closer'),'more row'):'')+'</div>';
}
const count=(n,word)=>n+' '+word+(n===1?'':'s');
const targets='The market needs 9 extra covers. The uphill walk needs 9 guides. Two shorter walks need 6 of each.';
function badges(up=-1){const t=totals();return '<div class="badges">'+[t[0]===1?'extra cover':'extra covers',t[1]===1?'Sunday guide':'Sunday guides'].map((x,i)=>'<span class="'+(i===up?'up':'')+'"><b>'+t[i]+'</b> '+x+'</span>').join('')+'</div>'}
const tipKinds={strips:'lays the first strip',shade:'sets the first parasol',ferry:'loads the first crate',route:'finds two extra moves',film:'puts a clip in place',track:'logs each dip',polar:'works out the differences',loupe:'marks the wing details'};
function ally(type){return s.team.find(i=>cast[i].slice(3).includes(type))}
function shut(){if(sheet.open)sheet.close()}
function modal(title,body){
 sheet.setAttribute('aria-labelledby','sheet-title');
 sheet.innerHTML='<div class="sheethead"><h2 id="sheet-title">'+title+'</h2>'+btn('close','×','close')+'</div><div class="inside">'+body+'</div>';
 sheet.querySelector('.close').setAttribute('aria-label','Close');if(!sheet.open)sheet.showModal();else sheet.querySelector('.close').focus({preventScroll:true});sheet.scrollTop=0
}
function go(to){s.stage=to;save();paint()}
function layout(visual,html,cl=''){
 host.innerHTML='<div class="wrap '+cl+'">'+nav()+visual+'<article class="panel">'+(!persist?small(saveNotice()):'')+html+'</article></div>';
}
function home(){
 page='home';
 host.innerHTML='<section class="poster">'+nav(true)+'<div class="cover"></div><div class="intro"><div class="kicker">Hong Kong &nbsp; 2034</div><h1>The Glass <i>Sea</i></h1>'+
 next(s?'resume':'new',s?(s.stage==='end'?'View your ending':'Continue · Chapter '+(chapter()+1)):'Begin the story',small(saveNotice()||(s?(s.stage==='end'?'Your route is saved on this device.':chapters[chapter()][0]+' · '+done()+' of 32 missions'):'A rooftop mystery &nbsp; / &nbsp; About an hour')))+'</div></section>';
}
const intro=()=>layout(art('a0'),head('Hong Kong · June 2034','Breakfast on the roof')+
 para('You’re Sam. You grow vegetables on six rooftops in Kowloon. The café downstairs pays you for the tomatoes in cash and egg sandwiches.')+
 para('You promised to help plan Sunday’s Pinwheel Walk, a fundraiser for swimming lessons. Today’s first job is breakfast. Then Kit calls from the next roof.')+talk(0,'Sam, did you put a pond up here? You’d better come and see this.')+
 next('opening','Cross to Kit’s roof'),'intro-scene');
function film(i){
 const shot=shots[i];
 layout('<div class="visual"><canvas id="short" role="img" aria-label="'+shot[2]+'"></canvas></div>',head('Short film &nbsp; / &nbsp; '+num(i+1),shot[1])+para(shot[2])+
 (pref.reduce?small('Motion is reduced. Tap Play to see the animation.'):'')+next('afterFilm',i===0?'Meet your team':i===3?'Head back to town':'Continue',btn('replay',pref.reduce?'Play the film':'Watch again','alt')),'movie');
 cleanup=window.flight(el('short'),shot[0],pref.reduce);
}
function chapterPage(){
 let c=chapter(),[title,,,time,goal]=chapters[c],crew=people(c),same=crew.length===2;
 const kinds=jobs.slice(c*4,c*4+4).map(j=>j[1]);
 const rows=crew.map(i=>{
  const on=s.team.includes(i),helps=cast[i].slice(3).filter(k=>kinds.includes(k));
  return '<button class="choice crew '+(on?'selected':'')+'" data-a="pick:'+i+'" aria-pressed="'+on+'">'+face(i)+'<span>'+cast[i][0]+'<span class="small">'+cast[i][1]+'</span><span class="match">'+(helps.map(k=>activities[k]).join(' · ')||'No puzzle bonus this chapter')+'</span></span><b class="check">'+(on?'✓':'+')+'</b></button>'
 }).join('');
 layout(art(shotsFor.team[c]),head(time,title)+para(goal)+
 small(same?'Kit has a camera. Rani knows dragonflies. Tap both names to get their help with the puzzles.':'Everyone stays involved. Pick two people to help with puzzles this chapter. Their names show which tasks they can help with.')+
 '<div class="crew-list">'+rows+'</div><div class="act"><button class="primary" data-a="depart" '+(s.team.length!==2?'disabled':'')+'>'+(s.team.length===2?'Start chapter '+(c+1):'Choose '+(2-s.team.length)+' more')+arrow+'</button></div>','brief');
}
function mission(){
 const [k,id,who,title,setup,dialogue]=jobs[s.n];
 layout(art(k,true),head('Mission '+num(s.n+1)+' / 32',title,true)+para(setup)+talk(who,dialogue)+next('play',activities[id]));
}
function board(){
 const [k,id]=jobs[s.n],partner=ally(id),n=s.n;let won=false;
 layout(art(k),'<div class="turn"><h1>'+activities[id]+'</h1><span class="level">Mission '+(n+1)+'/32</span></div>'+
 (partner!==undefined?'<div class="quest">'+face(partner)+'<span>'+name(partner)+' '+tipKinds[id]+'.</span></div>':'')+
 '<div id="board"></div><div class="tools">'+btn('hint','Hint','alt')+btn('retry','Restart','alt')+btn('help','Let crew solve','alt')+'</div>'+btn('briefing','Read the task again','alt'),'playing');
 function record(){
   if(won||page!=='play'||n!==s.n)return;
   won=true;s.wins[n]=replaying?'crew':'you';s.stage='result';save();
 }
 function finish(){record();if(won&&page==='play'&&n===s.n)paint()}
 finish.record=record;
 current=window.trials[id](el('board'),levels[n],finish,partner!==undefined);
}
function echo(i){
 let effect=returns[i];
 if(!effect)return '';
 const pick=s.forks[effect[0]];
 if(pick===undefined)return '';
 return '<aside class="scrap"><b>Earlier choice · '+forks[effect[0]][1+pick*2]+'</b>'+effect[1+pick]+'</aside>'
}
function result(){
 const [k,id,,, , ,text]=jobs[s.n];
 layout(art(shotsFor.result[s.n],true),head(s.wins[s.n]==='crew'?'Solved by the crew':'Mission complete',activities[id],true)+para(text)+echo(s.n)+next('afterResult',s.n===31?'Compare notes':s.n%2?'Make a choice':'Continue'),'result');
}
function fork(){
 let idx=Math.floor(s.n/2),[q,a,,b]=forks[idx];
 layout(art(shotsFor.decision[idx]),head('Your call · '+(idx+1)+' of 15',idx===0?'Sunday’s walk':idx===14?'Your last choice':'What will you do?')+
 (idx===0?para('Sol, who runs the walk, calls while you’re still on the roof. “You know these streets, Sam. Will you help me pick the last stretch? I can send people to guide the walkers or get some extra glass covered.”')+small('You get 15 choices. Each extra stop you cover frees up a roll of cloth for the last stretch. Each volunteer you recruit frees up a guide. The repairs in your missions are already in the plan.'): '')+
 para(q)+badges()+small(targets)+
 '<div class="act">'+choose('decision:0',a,'Cover one more Sunday stop')+choose('decision:1',b,'One more Sunday guide')+'</div>');
}
function response(){
 let i=s.n>>1,a=s.forks[i],choice=forks[i];
 layout(art(shotsFor.outcome[i][a]),head(a?'Sunday guide recruited':'Sunday stop covered',choice[1+a*2])+badges(a)+para(choice[2+a*2])+next('move',s.n%4===3?'Compare notes':'Continue'));
}
function review(){
 const [q,a]=reviews[chapter()];
 layout(art(shotsFor.review[chapter()]),head('Chapter '+(chapter()+1)+' · Compare notes',q)+small('Pick the explanation that fits what you saw. You can try again.')+
 '<div class="act">'+a.map((t,i)=>choose('answer:'+i,t)).join('')+'</div><div role="status" id="reason"></div>');
}
function reviewDone(){
 let c=chapter();
 layout(art(shotsFor.recap[c]),head('Chapter '+(c+1)+' complete',chapters[c][0])+para(reviews[c][3])+'<aside class="scrap"><b>In the field</b>'+notes[c]+'</aside>'+badges()+next('continue',c===7?'Choose the route':(c===3||c===5?'Watch the film':'Next chapter'),c===3?btn('model','Try the awning experiment','alt'):''));
}
function plan(){
 layout(art('l1'),head('Pinwheel Sunday','Choose the last stretch')+badges()+small('You can try any route. If you’re short of help, you’ll see what went wrong. Try another route afterwards.')+
 '<div class="card-list">'+plans.map(([title,desc,x,y],i)=>choose('plan:'+i,title,desc+' '+[x?x+' extra covers':'',y?y+' guides':''].filter(Boolean).join(' + ')+'. '+(endIndex(i)%2?'Ready.':'Short of help.'))).join('')+'</div>','plan');
}
const summary=()=>done()+' missions · '+s.wins.filter(v=>v==='you').length+' solved by you · '+count(s.seen.length,'street detail')+' discovered';
function account(i){
 const [covers,guides]=totals();
 const short=(n,unit)=>count(n,unit)+' short';
 if(i===0)return 'The market needed 9 extra covers. You were '+short(9-covers,'cover')+'.';
 if(i===2)return 'You had '+count(guides,'guide')+' for 9 turns. '+(guides?'That left '+count(9-guides,'turn')+' without a guide.':'Sol tried to lead everyone herself.');
 if(i===4)return covers<6?'You had '+count(covers,'extra cover')+' for 6 stops. Without shade at every stop, the market group waited outside Benny’s.':'You had '+count(guides,'guide')+' for 6 turns. The market group missed a turn and walked straight into the other line.';
 return ['','You covered all nine extra stops.','','All nine turns had a guide.','','Each loop had three guides and three covered stops.'][i];
}
function final(){
 let i=endIndex(s.plan),[title,k,text,after]=endings[i];
 layout(art(k,false,photoPlace[k]||['Kowloon','九龍']),head('Ending '+(i+1)+' of 6',title)+small(account(i))+para(text)+para(after)+'<p class="small" id="final-count">'+summary()+'</p>'+
 next('endings','See your endings',btn('chooseAgain','Try another final route','alt')+btn('home','Title screen','alt')),'explain');
}
function past(){
 mergeEndings();
 modal('Endings',small('Each of the three routes has two outcomes. Your choices on the street decide how much help you have.')+
 '<div class="gallery">'+endings.map(([name,k],i)=>pref.ends.includes(i)?btn('memory:'+i,'<span class="photo">'+picture(k)+'</span>'+name,'print'):'<button class="locked" disabled>Ending '+(i+1)+'<br>'+plans[i>>1][0]+'</button>').join('')+'</div>'+(page==='end'?btn('chooseAgain','Try a different route')+btn('restart','Start a new story','alt'):btn('tab:album','Back to album','little')));
}
const filmNow=()=>s.n===0?0:s.n===1?1:s.n===15?2:3;
function paint(){
 shut();cleanup();cleanup=()=>{};current?.destroy();current=null;replaying=false;page=s.stage;
 const views={intro,film:()=>film(filmNow()),team:chapterPage,mission,play:board,result,fork,response,review,reviewDone,plan,end:final};
 views[page]();resetFocus();
}
function resetFocus(){window.scrollTo(0,0);host.focus({preventScroll:true})}
function teamScreen(){
 s.team=[];go('team')
}
function move(){
 if(s.n%4===3)go('review');else{s.n++;go('mission')}
}
function storyNext(){if(s.n===31)go('plan');else{s.n++;teamScreen()}}
function askRestart(){modal('Begin again?',para('This replaces your current journey. Endings you’ve seen will stay in your collection.')+btn('new','Begin again')+btn('close','Keep playing','alt'))}
const tabs=()=>page==='home'?[['guide','About'],['prefs','Settings']]:[['notes','Story'],['people','Team'],['album','Album'],['prefs','Settings']];
function book(which){
 let title=page==='home'?'The Glass Sea':'Notebook';
 let html='<div class="tabs">'+tabs().map(([k,t])=>btn('tab:'+k,t,which===k?'on':'off')).join('')+'</div>';
 if(which==='guide'){
   html+=para('Hong Kong, 2034. Your neighbour has found something odd on the roof. Put down the tomatoes, pick up a camera and follow a dragonfly across town.')+small('Eight chapters · 32 field missions · Six endings')+small('Play with taps or clicks. There’s no timer. Choose two partners for each chapter and use Hint or Let crew solve at any time.')+
   small(saveNotice()||'The game saves each scene on this device. An unfinished puzzle restarts when you reload.')+
   '<h3>About the story</h3>'+small('The characters, Pinwheel Walk and specific events are fictional. The insect behaviour is based on real research. The notebook explains the science as you go.')+sources();
 }
 if(which==='notes'){
  html+=headlines()+badges()+small('Sunday’s Pinwheel Walk pays for children’s swimming lessons. You plan the last stretch in Kowloon. '+targets)+small(s.forks.length+' of 15 choices made. The last is after mission 30. Only extra covers and guides count here.')+
  (page==='play'?btn('briefing','Read this task again','little'):'')+
  '<div class="card-list">'+Array.from({length:chapter()+1},(_,i)=>btn('chapter:'+i,'<b>'+num(i+1)+'</b><span>'+chapters[i][0]+'</span>'+arrow,'tile')).reverse().join('')+'</div>'+
  (s.n>=15&&done()>15?btn('model','Try the awning experiment','little'):'')+sources();
 }
 if(which==='people'){
  let known=[7,...people(chapter())];if(s.n>=4)known.push(4);if(s.n>=8)known.push(5);if(s.n>=17)known.push(6);
  html+=known.map(i=>'<div class="row note">'+face(i)+'<div><h3>'+cast[i][0]+'</h3>'+small(cast[i][1]+(s.team.includes(i)?' · Puzzle partner':''))+small(cast[i][2])+(i<4?small(cast[i].slice(3).map(t=>activities[t]).join(' & ')+' · '+count(s.teams.filter(x=>x.includes(i)).length,'chapter')+' together'):'')+'</div></div>').join('');
 }
 if(which==='album'){
  const countVisible=s.n+(page==='team'||page==='intro'||(page==='film'&&s.n===0)?0:1);
  mergeEndings();
  if(pref.ends.length)html+=btn('endings','Your endings','little');
  html+=small(s.seen.length+' of 32 details read. Tap any picture to read the story behind it.')+'<div class="gallery">'+jobs.slice(0,countVisible).map(([k,,,title],i)=>btn('album:'+i,'<span class="photo">'+picture(k)+'</span>'+(s.seen.includes(i)?'✓ ':'')+title,'print')).reverse().join('')+'</div>';
  if(!countVisible)html+=small('Pictures appear here as you visit each place.');
 }
 if(which==='prefs'){
  html+='<div class="switch">Larger text'+btn('big',pref.big?'On':'Off','little')+'</div><div class="switch">Reduce motion'+btn('reduce',pref.reduce?'On':'Off','little')+'</div>'+
  small(saveNotice()||'This browser saves your progress between scenes. Reloading or returning to the title restarts any unfinished puzzle.')+
  (page==='home'?'':btn('home','Return to title','little'))+(s?btn('restart','Start a new story','alt'):'');
 }
 modal(title,html);
}
function sources(){return '<div class="links"><b>Field references</b><a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/19699746/">How insects detect reflected light ↗</a><a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/20455911/">Testing white grids on panels ↗</a><a target="_blank" rel="noopener" href="https://www.afcd.gov.hk/english/conservation/hkbiodiversity/speciesgroup/speciesgroup_dragonflies.html">Dragonflies of Hong Kong ↗</a></div>'}
function headlines(){let c=chapter();return '<h3>'+chapters[c][0]+'</h3>'+small(chapters[c][4])+small(count(done(),'mission')+' finished · '+s.wins.filter(w=>w==='you').length+' solved by you')}
function chapterNotes(i){
 let n=Math.min(done(),4*i+4);
 let items=jobs.slice(i*4,n).map((j,k)=>{
   let idx=i*4+k,choice=s.forks[idx>>1];
   return '<h3>'+j[3]+'</h3>'+small(j[6])+(k%2&&choice!==undefined?'<aside class="scrap">'+forks[idx>>1][1+choice*2]+'</aside>':'');
 }).join('');
 modal(chapters[i][0],small(chapters[i][3]+' · '+chapters[i][1])+para(chapters[i][4])+items+(s.answers[i]?'<aside class="scrap"><b>Field note</b>'+notes[i]+'</aside>':'')+btn('tab:notes','Back to notebook','little'))
}
function inspect(i,album=false){
 let j=jobs[i];if(!s.seen.includes(i)){s.seen.push(i);save();if(page==='end')el('final-count').textContent=summary();if(i===s.n&&host.querySelector('.more'))host.querySelector('.more').innerHTML='<b>+</b> Read again'}
 modal(files[j[0][0]][j[0][1]],'<div class="photo">'+picture(j[0])+'</div>'+para(j[7])+btn(album?'tab:album':'close',album?'Back to album':'Back to the street','little'))
}
function model(n=5,grid=false){
 let open=n>=6,shine=open&&!grid;
 let svg='<svg class="map" aria-label="Model street with '+n+' people and '+(open?'an open':'a closed')+' awning" viewBox="0 0 350 178"><rect width="350" height="178" fill="#b5e1e7"/><circle cx="310" cy="30" r="20" fill="#fff4b5"/><path d="M0 30H225V150H0" fill="#fff7de"/><path d="M0 50 H201 V130 H0" fill="#216376"/><path d="M70 45V133M136 45V133" stroke="#fff7de" stroke-width="7"/><path d="M0 141H350V178H0" fill="#bccaca"/><path d="M0 50H220" stroke="#0c3751" stroke-width="12"/>'+
 (open?'<path d="M0 50H220L250 84H0" fill="#0c4863"/><path d="M0 50H220L250 84H0" fill="#80bec9" opacity=".4"/><path d="M0 84H250" stroke="#bd3820" stroke-width="7"/>':'')+
 (grid&&open?'<path d="M0 65H230M20 49l16 35M60 49l18 35M100 49l18 35M140 49l18 35M180 49l18 35M216 49l23 35" stroke="white" stroke-width="5"/>':'')+
 Array.from({length:n},(_,i)=>'<g transform="translate('+(i*28+18)+' '+(111+i%2*10)+')"><circle r="7" fill="#643e38"/><path d="M-5 19V40M5 19V40" stroke="#1c3541" stroke-width="6"/><path d="M0 9V29" stroke="'+['#e84d2e','#f9f2cf','#008588'][i%3]+'" stroke-width="17"/></g>').join('')+
 '<path d="'+(shine?'M335 70 Q285 4 140 59':'M335 70 Q296 0 100 16')+'" stroke="#d44229" stroke-dasharray="4 5" stroke-width="2" fill="none"/><g transform="translate('+(shine?'140 59':'100 16')+')"><path d="M0 0L15 -14L-3 -4L-15 -12L-5 0L-15 12L-3 4L15 14Z" fill="white" stroke="#457989"/><path d="M-10 0H16" stroke="#d33b19" stroke-width="4"/></g></svg>';
 modal('Try the awning',small('A model of Bo’s shop. Add people, then change the fabric. See where the dragonfly goes in this example.')+svg+'<div class="turn">'+btn('model:'+Math.max(0,n-1)+','+(+grid),'− One','little')+'<b>'+n+' waiting</b>'+btn('model:'+Math.min(9,n+1)+','+(+grid),'+ One','little')+'</div>'+btn('model:'+n+','+(+!grid),grid?'Remove the stripes':'Add white stripes','little')+small(!open?'Fewer than six people. The awning stays shut.':shine?'The cloth rolls out. Its reflection draws a dragonfly.':'The awning is open. The white stripes break up the reflection.'))
}
function action(e){
 const target=e.target.closest('button[data-a]');if(!target||target.disabled)return;
 if(page==='play'&&s.stage==='result'){paint();return}
 const [a,v]=target.dataset.a.split(':'),i=Number(v);
 switch(a){
 case 'home':shut();cleanup();cleanup=()=>{};current?.destroy();current=null;home();resetFocus();break;
 case 'resume':paint();break;
 case 'new':damaged=false;s=fresh();go('intro');break;
 case 'restart':askRestart();break;
 case 'opening':go('film');break;
 case 'afterFilm':if(s.n===0)teamScreen();else if(s.n===1)go('fork');else storyNext();break;
 case 'replay':cleanup();cleanup=window.flight(el('short'),shots[filmNow()][0],false,pref.reduce);break;
 case 'pick':{
   if(s.team.includes(i))s.team=s.team.filter(k=>k!==i);else{if(s.team.length===2)s.team.shift();s.team.push(i)}
   save();chapterPage();host.querySelector('[data-a="pick:'+i+'"]').focus({preventScroll:true});break}
 case 'depart':if(s.team.length===2){s.teams[chapter()]=[...s.team];go('mission')} break;
 case 'briefing':{
   const [,,who,title,setup,line]=jobs[s.n];
   modal(title,para(setup)+talk(who,line)+btn('close','Back to the puzzle','little'));break}
 case 'play':case 'retry':go('play');break;
 case 'hint':current?.hint();break;
 case 'help':modal('Hand it over?',para('Your team will finish this puzzle. You keep the same story choices and endings.')+btn('solve','Let the crew finish')+btn('close','Keep trying','alt'));break;
 case 'solve':shut();if(current){replaying=true;current.solve()}break;
 case 'afterResult':if(s.n===1)go('film');else if(s.n%2===1&&s.n<31)go('fork');else move();break;
 case 'decision':s.forks[s.n>>1]=i;go('response');break;
 case 'move':move();break;
 case 'answer':if(i===reviews[chapter()][2]){s.answers[chapter()]=true;go('reviewDone')}else{
   target.disabled=true;el('reason').className='scrap';el('reason').textContent=reviews[chapter()][3]+' Try again.';el('reason').scrollIntoView?.({block:'nearest'})}
 break;
 case 'continue':if(s.n===15||s.n===23)go('film');else storyNext();break;
 case 'plan':s.plan=i;if(!pref.ends.includes(endIndex(i))){pref.ends.push(endIndex(i));savePrefs()}go('end');break;
 case 'endings':past();break;
 case 'memory':modal(endings[i][0],'<div class="photo">'+picture(endings[i][1])+'</div>'+para(endings[i][2])+para(endings[i][3])+btn('endings','All endings','little'));break;
 case 'chooseAgain':go('plan');break;
 case 'book':book(page==='home'?'guide':'notes');break;
 case 'tab':book(v);break;
 case 'chapter':chapterNotes(i);break;
 case 'zoom':modal(v==='p0'&&s?.n===14?'Three new sightings':files[v[0]][v[1]],'<div class="photo">'+picture(v)+'</div>'+btn('close','Back','little'));break;
 case 'detail':inspect(s.n);break;
 case 'album':inspect(i,true);break;
 case 'close':shut();break;
 case 'model':if(v){let [x,b]=v.split(',').map(Number);model(x,!!b)}else model();break;
 case 'big':case 'reduce':pref[a]=!pref[a];apply();savePrefs();if(a==='reduce'&&page==='film'){cleanup();film(filmNow())}book('prefs');break;
 }
}
host.addEventListener('click',action);sheet.addEventListener('click',action);
sheet.addEventListener('cancel',e=>{
 const back=sheet.querySelector('.inside > [data-a="tab:album"]');
 if(back){e.preventDefault();book('album')}
});
sheet.addEventListener('click',e=>{if(e.target===sheet){let b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)shut()}});
home();
})();

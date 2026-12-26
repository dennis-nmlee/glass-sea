/* The Glass Sea | Four short field tests. The player controls the pace. */
(() => {
  'use strict';
  const ink = '#0a3043', paper = '#fffdf4', sea = '#006c72', red = '#cb3817';
  const many = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  const box = (x,y,w,h,c,attr='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${attr}/>`;
  const dot = (x,y,r,c,attr='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attr}/>`;
  const path = (d,c,attr='') => `<path d="${d}" fill="${c}" ${attr}/>`;
  const line = (d,c,w=1,attrs='') => path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${attrs}`);
  const group = (x,y,html,transform='') => `<g transform="translate(${x} ${y}) ${transform}">${html}</g>`;
  const label = (x,y,t,c=ink,size=14) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const svg = (h,title,s) => `<svg viewBox="0 0 344 ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}">${s}</svg>`;
  const tag = (x,y,text,w=107,c=ink) => group(x,y,box(-w/2,0,w,24,c,'rx="3"')+label(0,17,text,paper));
  const dragon = (x,y,angle=0,col=red,size=1) => group(x,y,
    path('M0 -2 Q-25 -18 -26 -7 Q-25 -3 -2 0 Q-30 2 -19 8 Q-17 10 0 3 Q22 13 22 5 Q21 2 2 0 Q33 -3 25 -10 Q20 -13 0 -2Z','#fffbec','stroke="#367280" stroke-width=".85"')+
    line('M-19 -7L0 -1L19 -7 M-13 5L0 1L13 5','#7ba491',.65)+
    line('M0 -3V19',col,3)+box(-2.5,-4,5,9,col,'rx="2"')+dot(0,-6,3,ink),`rotate(${angle}) scale(${size})`);
  const checks=(x,y,w,h,n,m) => group(x,y,
    many(n-1,i=>box((i+1)*w/n-2,0,4,h,paper))+many(m-1,i=>box(0,(i+1)*h/m-2,w,4,paper)));
  const person = (x,y,i,k=1) => {
    const shirt=['#ee5034','#ffdb70','#0f7d7c','#f9f1d2','#e38050','#77bad5'][i%6];
    const skin=['#915333','#e9a97d','#b26949','#f3bc88'][i%4];
    return group(x,y,
      line('M-3 -12L-4 0M3 -12L4 0',ink,4)+line('M-7 -21L-9 -12M7 -21L9 -12',skin,3)+
      box(-7,-25,14,16,shirt,'rx="4"')+dot(0,-29,5.8,skin)+
      path('M-6 -29Q-6 -36 0 -36Q8 -36 6 -27L4 -30L-2 -32L-5 -28Z',ink)+
      (i%4===2?dot(-5,-34,3.5,ink):i%4===1?path('M-9 -31H9L5 -37H-4Z',paper):''),`scale(${k})`);
  };
  const trace = (pts,colour) => {
    // A dotted track and numbered taps stay in the still picture too.
    const curve=pts.slice(1).map(([x,y],i)=>`Q${(x+pts[i][0])/2} ${Math.min(pts[i][1],y)-31} ${x} ${y}`).join(' ');
    return line('M'+pts[0].join(' ')+curve,paper,2.2,'stroke-dasharray="4 4" class="ob-trace"')+
      pts.map(([x,y],i)=>group(x,y,`<g class="ob-tap" style="animation-delay:${i*.27}s">`+
        dot(0,0,10,colour,'stroke="#fffef5" stroke-width="1.5"')+
        label(0,4.5,i+1,paper,13)+'</g>')).join('');
  };
  const glass = reverse => {
    const x=reverse?174:8, other=reverse?8:174;
    const count=reverse?4:5;
    let s=box(0,0,344,166,ink)+
      many(2,i=>group(8+i*166,7,
        box(0,0,162,152,'#7bcad9')+dot(120,48,25,'#fff1c8')+
        path('M0 81L26 47L58 75L87 52L102 65L127 60L162 89V152H0Z','#458998')+
        many(10,j=>{
          const h=20+((j*17+i*9)%41);
          return box(j*16,152-h,16,h,j%2?'#296779':'#1a4b61')+
          many(Math.floor(h/9),k=>box(5+j*16,146-k*9,7,3,'#65a6aa'));
        })+path('M0 0H80L0 108Z M26 152L154 0H162L34 152Z','#edfaff','opacity=".28"')))+
      group(other,7,'<g class="ob-fold">'+checks(0,0,162,152,5,4)+'</g>')+
      tag(x+81,13,'Bare glass')+tag(other+81,13,'Tape',79)+
      group(x,0,
        trace([[29,100],[75,78],[121,93]],red)+dragon(127,61,39)+
        dot(34,56,6,sea,'stroke="#fff" stroke-width="2"')+
        (reverse?'':dot(97,111,6,sea,'stroke="#fff" stroke-width="2"'))+
        tag(81,128,count+' dips',89))+
      dot(other+81,74,6,sea,'stroke="#fff" stroke-width="2"')+tag(other+81,128,'1 dip',89);
    return svg(166,`Bare glass on the ${reverse?'right':'left'}, ${count} dips. Three were by one dragonfly. Taped half, one dip.`,s);
  };
  const awning = reverse => {
    const glossy = reverse?1:0;
    let s=box(0,0,344,177,'#c2d8cf')+box(0,0,344,132,'#fff4da')+
      box(12,72,320,67,'#649197')+
      many(5,i=>box(17,87+i*11,310,4,'#416976'))+
      line('M8 29H336',ink,6)+
      many(2,i=>group(12+i*160,32,
        box(0,0,160,73,'#206787')+
        (i===glossy?
          path('M0 45L52 0H125L40 73H0Z M82 73L154 0H160V8L100 73Z','#a8effe','opacity=".85"')+
          line('M0 22L23 0M115 73L160 32','#fff8d7',3):
          many(15,j=>line(`M${j*10+5} 1l-3 70`,'#5f99b4',1,'opacity=".32"')))+
        box(0,73,160,8,ink)+box(0,73,160,2,paper)))+
      line('M172 32V106',paper,2)+
      box(0,140,344,37,'#eddec7')+line('M0 160H344',paper,1.8)+
      many(6,i=>person(82+i*36,163,i,1.24))+
      group(glossy*160+12,0,tag(80,4,'Shiny blue',124)+
        dragon(76,56,-62,red,1.04)+tag(80,74,reverse?'2 dips':'3 dips',78))+
      group((1-glossy)*160+12,0,tag(80,4,'Dull blue',124)+tag(80,74,'0 dips',78));
    return svg(177,`Six people in the same queue. Shiny blue on the ${reverse?'right, two':'left, three'} dips. Dull blue, no dips.`,s);
  };
  const pin=(x,y)=>group(x,y,path('M0 0C-4 -7 -14 -14 -14 -23A14 14 0 1 1 14 -23C14 -14 4 -7 0 0',red,'stroke="#fffdf4" stroke-width="2"')+dot(0,-23,6,paper));
  const city = () => box(0,0,160,133,'#fcf7e9')+
    group(0,18,many(4,r=>many(5,c=>group(3+c*32,2+r*27,box(0,0,26,19,(c+r)%3?'#c6dfd6':'#9dcdc6')+line('M6 5H20V13H5Z','#e4eeec',2))))+
      path('M0 0H90Q61 22 0 36Z M120 81L160 58V114H85Z','#62a98e')+
      line('M-4 95L93 40H165 M20 99L116 -5','#e9bc69',6)+
      line('M-4 95L93 40H165 M20 99L116 -5','#fff4c5',2));
  const maps = broad => {
    const side = (x,live) => group(x,0,city()+
      (live&&broad?
        '<g class="ob-halo">'+dot(82,78,48,'#006c72','stroke="#006c72" stroke-width="2" fill-opacity=".18" stroke-dasharray="5 4"')+'</g>'+
        tag(80,66,'Kowloon City',127,sea):
        pin(92,61)+tag(91,72,'Gate lane',92))+
      box(0,0,160,22,live?sea:ink)+label(80,16,live?'Live map':'Friday’s screenshot',paper,14));
    return svg(157,broad?'The live map marks a whole district. A family’s Friday screenshot still shows a pin at Gate lane.':'Both the live map and the Friday screenshot show a precise pin at Gate lane.',
      box(0,0,344,157,'#d2e6e1')+group(8,6,side(0,true)+side(168,false))+
      many(2,i=>group(8+i*168,0,box(0,132,160,21,i?ink:sea)+label(80,147,i?'Saved copy':broad?'District only':'Exact location',paper,13))));
  };
  const streetPhoto = (gate,sat) => {
    const people=gate?(sat?11:3):(sat?4:12), dips=gate?(sat?7:1):(sat?2:8);
    const checked=!gate&&sat;
    const shutter=gate&&!sat;
    return box(0,0,163,93,'#8ccfe6')+dot(132,13,10,'#fffac2')+
      (gate?path('M0 46L35 19L54 28L89 5L114 22L136 10L163 34L163 71H0Z','#77b89e')+
        path('M0 32H145V78H118V55A14 14 0 0 0 90 55V78H0Z','#fff3d0')+
        box(90,62,28,15,ink)+many(3,i=>box(89,65+i*5,30,3,'#abcacb')):
        many(6,i=>{
          const h=10+(13*i)%20;
          return box(i*27,35-h,25,h,'#f5f0db')+box(2+i*27,38-h,20,5,'#218090');
        })+box(0,35,163,40,'#fff8de'))+
      box(0,72,163,21,'#dacfb5')+box(2,48,83,24,'#265365')+
      (shutter?box(0,29,86,5,'#1c6691')+box(7,36,71,15,'#28718c')+path('M9 51L29 36H56L38 51Z','#a8e5fa')+line('M42 36V51',paper,1.5):
        box(0,29,86,24,'#1c6691')+path('M0 51L32 29H60L22 53Z','#84cadd'))+
      (checked?checks(0,29,86,24,6,2):'')+
      many(people,i=>person(10+i*12.1,84-i%2*3,i,.60))+
      dragon(dips>2?57:30,18,dips>2?24:-72,red,.64)+
      box(0,93,163,26,ink)+label(81.5,111,`${dips} dip${dips===1?'':'s'} · ${people} people`,paper,14);
  };
  const cameras = twinned => {
    const row = (gate,y) => group(0,y,
      label(172,14,gate?'Gate lane':'Market',sea,15)+line('M0 9H116M228 9H344','#9dbab4')+
      group(4,20,streetPhoto(gate,false))+group(177,20,streetPhoto(gate,true)));
    return svg(twinned?316:171,twinned?
      'Friday and Saturday from 9 to 9.10 am. The market goes from 8 dips and 12 people to 2 dips and 4 people. Gate lane goes from 1 dip and 3 people to 7 dips and 11 people.':
      'Market from 9 to 9.10 am. Friday 8 dips and 12 people. Saturday 2 dips and 4 people.',
      label(84,17,'Friday',ink,16)+label(259,17,'Saturday',ink,16)+row(false,26)+
      (twinned?'<g class="ob-reveal">'+row(true,172)+'</g>':''));
  };
  const tests={
    7:{
      title:'The other half', scene:glass, cue:'tape',
      intro:'Bo leaves half the glass bare. Try moving the tape to the other half for ten more minutes.',
      action:'Move the tape to the left', toggle:['First 10 min','Next 10 min'],
      caption:'Kit tracked one orange dragonfly. All three numbered dips came from that one insect.',
      question:'What can Rani put in her notes?',
      answers:['The left side got more dips both times.','The bare half got more dips both times.'], correct:1,
      retry:'Look at the numbered dips again. They switched sides with the bare glass.',
      result:'Five dips on bare glass, then four. Just one on the tape each time. A good start. Now Bo wants to try cloth.'
    },
    14:{
      title:'Two shades of blue', scene:awning, cue:'cloth',
      intro:'Sol steers the man in the red cap to one side. Six helpers stay put. Bo clips two blue panels to the open awning.',
      action:'Switch the two pieces', toggle:['First 10 min','Next 10 min'],
      caption:'Kit starts each ten-minute recording once both pieces of cloth are still.',
      question:'Bo wants to try a new cover. Which cloth got fewer dips on both sides?',
      answers:['Dull blue','Shiny blue'], correct:0,
      retry:'The shiny piece drew three dips on the left and two on the right. Look at the other piece.',
      result:'No dips on the dull cloth this time. The shine seems to matter. “Good,” says Bo. “I’ve got a whole roll of the dull stuff.”'
    },
    24:{
      title:'The old photo map', scene:maps, cue:'dial',
      intro:'A family saved a picture of Benny’s map on Friday. Help him hide the exact places on his live map, even for older photos.',
      action:'Show only the district', toggle:['Old setting','District only'],
      caption:'The family kept the picture on their phone.',
      question:'Someone is still coming up the lane. Which map could have led them here?',
      answers:['The updated map','Friday’s screenshot'], correct:1,
      retry:'The live map now shows a whole district. Check the picture on the right for a pin.',
      result:'The pin is still on their phone. “I can change the map,” Benny says. “I can’t change a picture someone saved yesterday.”'
    },
    28:{
      title:'One street over', scene:cameras, cue:'shutter',
      intro:'Kit sends two morning recordings. The market has new covers. Fewer people. Fewer dips. Sol starts to pack up.',
      action:'Open the gate camera too', toggle:['Market only','Both streets'],
      caption:'9:00–9:10 am both days. Kit counted every dip, including repeat visits.',
      question:'Add the dips on both streets. What should Sam tell Sol?',
      answers:['“Nine each morning. Check the lane.”','“The total fell. The covers worked.”'], correct:0,
      retry:'Friday had 8 plus 1. Saturday had 2 plus 7. Include both streets in your count.',
      result:'Nine dips each morning. Were people looking for one last photo? “Hang on,” says Sol, putting her bag down. “Show me that lane.”'
    }
  };
  const arrow='<svg aria-hidden="true" viewBox="0 0 30 20" fill="none"><path d="M0 10h27M18 1l9 9-9 9" stroke="currentColor" stroke-width="2.1"/></svg>';
  const button=(code,title,cl,attr='')=>`<button type="button" data-ob="${code}" class="${cl}" ${attr}>${title}</button>`;
  window.observations = n => [7,14,24,28].includes(n);
  window.mountObservation=(root,n,finish)=>{
    const test=tests[n];
    let touched=false,correct=false,firstCorrect=true,closed=false;
    const get=k=>root.querySelector('.ob-'+k);
    function show(second){
      const step=test.toggle[second?1:0];
      get('view').innerHTML=test.scene(second);
      get('view').setAttribute('aria-label',step);
      if(touched){
        for(const btn of get('switch').children)btn.setAttribute('aria-pressed',String(btn.dataset.ob===String(second?'after':'before')));
        get('answers').hidden=!second||correct;
        get('question').hidden=!second||correct;
        get('outcome').hidden=!second;
        get('evidence').hidden=second;
        get('evidence').textContent='Tap “'+test.toggle[1]+'” to return to the comparison.';
      }
    }
    function focusHere(el){
      el.focus({preventScroll:true});
      el.scrollIntoView({block:'nearest'});
    }
    function click(e){
      const key=e.target.closest('button[data-ob]');
      if(!key||key.disabled||closed)return;
      const id=key.dataset.ob;
      if(e.isTrusted && window.seaSound){
        window.seaSound.unlock();
        window.seaSound.cue(id==='try'?test.cue:id===String(test.correct)?'fold':'tap',.73);
      }
      if(id==='try'&&!touched){
        touched=true;
        get('intro').hidden=true;
        get('controls').innerHTML='<div class="ob-switch">'+test.toggle.map((t,i)=>button(i?'after':'before',t,'ob-view-btn')).join('')+'</div>';
        show(true);
        focusHere(get('question'));
        if(get('answers').getBoundingClientRect().bottom-get('view').getBoundingClientRect().top<innerHeight-4)
          get('answers').scrollIntoView({block:'nearest'});
        else get('view').scrollIntoView({block:'start'});
      }else if(id==='before'||id==='after'){
        show(id==='after');
      }else if((id==='0'||id==='1')&&!correct){
        if(Number(id)!==test.correct){
          firstCorrect=false;
          key.disabled=true;
          get('note').textContent=test.retry;
          get('note').classList.add('ob-incorrect');
          focusHere(root.querySelector('.ob-answer:not(:disabled)'));
          get('note').scrollIntoView({block:'nearest'});
          return;
        }
        correct=true;
        get('question').hidden=true;
        get('answers').hidden=true;
        get('note').textContent=test.result;
        get('note').classList.remove('ob-incorrect');
        get('next').hidden=false;
        focusHere(get('next'));
      }else if(id==='done'&&correct){
        closed=true;
        finish(firstCorrect);
      }
    }
    root.innerHTML=`<div class="ob">
      <div class="kicker">Field test · 0${Object.keys(tests).indexOf(String(n))+1} / 04</div>
      <h1>${test.title}</h1>
      <p class="ob-intro">${test.intro}</p>
      <div class="ob-view" role="group" aria-live="polite" aria-atomic="true"></div>
      <p class="small">${test.caption}</p>
      <div class="ob-controls">${button('try',test.action+arrow,'ob-action primary')}</div>
      <p class="ob-evidence" hidden></p>
      <p class="ob-question" tabindex="-1" hidden>${test.question}</p>
      <div class="ob-answers" hidden>${test.answers.map((a,i)=>button(i,a,'ob-answer choice')).join('')}</div>
      <div class="ob-outcome"><p class="ob-note" role="status"></p>${button('done','Continue'+arrow,'ob-next primary','hidden')}</div>
    </div>`;
    show(false);
    root.addEventListener('click',click);
    return ()=>{closed=true;root.removeEventListener('click',click)};
  };
})();

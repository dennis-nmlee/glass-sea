/* The Glass Sea | field camera. Everything is drawn locally in SVG. */
(() => {
  'use strict';
  const ink = '#102f42', teal = '#007b80', red = '#d83d22', snow = '#fffef5';
  const letter = i => 'ABCDEF'[i];
  const charRange = n => Array.from({length:n}, (_,i)=>i);
  const svg = (w,h,content,opts='') => '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 '+w+' '+h+'" '+opts+'>'+content+'</svg>';
  const txt = (x,y,s,fill=ink,size=14) => '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+fill+'" font-size="'+size+'" font-weight="700">'+s+'</text>';
  const path = (d,fill='none',stroke='none',width=1,extras='') => '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" '+extras+'/>';
  const dot = (x,y,r,fill,stroke='none',w=1) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const rect = (x,y,w,h,color,extra='') => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'" '+extra+'/>';
  const button = (name,content,cl='',attrs='') => '<button type="button" class="gs-btn '+cl+'" data-gs="'+name+'" '+attrs+'>'+content+'</button>';
  const range = (label,max,before,after) => '<div class="gs-slider">'+before+'<input type="range" aria-label="'+label+'" min="0" value="0" max="'+max+'" step="1">'+after+'</div>';
  const lens = (root,win,type,tip,html,initial) => {
    root.innerHTML = '<div class="gs-optics gs-'+type+'"><div class="gs-tip">'+tip+'</div>'+html+'<div class="gs-feedback" role="status"></div></div>';
    let done = false;
    const q = selector => root.querySelector(selector);
    const control = name => q('[data-gs="'+name+'"]');
    const say = (msg,error=false) => {
      if(done) return;
      q('.gs-feedback').classList.toggle('is-wrong',error);
      q('.gs-feedback').textContent = msg;
    };
    say(initial);
    const finish = () => {
      if(done) return;
      done = true;
      win();
    };
    function bind(hint,cleanup=()=>{}) {
      const stop = ()=>{if(!done){cleanup();finish();}};
      return {
        hint(){if(!done)hint();},
        solve:stop,
        destroy(){cleanup();done=true;}
      };
    }
    return {q,control,say,finish,bind};
  };

  // The two readings H and V are relative light intensities, not percentages.
  // Filter transmission follows H cos² θ + V sin² θ for these simulated samples.
  const panes = [
    [[60,41],[86,11],[51,77]],
    [[36,61],[72,18],[91,58],[64,17]],
    [[74,16],[91,82],[79,75],[88,17]],
    [[68,22],[32,59],[89,15],[95,64],[84,25]]
  ];
  // Crop away the edges of the surfaces in the fish market. Reveal them
  // with the same lamp reflections after the player has taken a reading.
  const lamp = (x,y,k=1) => '<g transform="translate('+x+' '+y+') scale('+k+')">'+
    path('M0 -30V-12','none',ink,1.6)+rect(-4,-11,8,5,'#84241a')+
    path('M-17 4Q-15 -8 0 -8T17 4Z','#ef4321')+
    path('M-11 -1Q-9 -5 -3 -6','none','#ffaa69',2)+
    '<ellipse cy="4" rx="17" ry="3.4" fill="#ffa15f"/>'+dot(0,5,4,'#fffad6')+'</g>';
  function reflection(x,y,i){
    return '<g transform="translate('+x+' '+y+')">'+
      '<g transform="scale(1 -1)">'+lamp(10-i*5,-1,.45)+lamp(55-i*5,-1,.43)+'</g>'+
      charRange(11).map(k=>rect((31*k+i*7)%64,-12+(9*k)%27,6+k,.85,k%3?'#def9ff':'#ffb374','opacity=".7"')).join('')+
      path('M-20 12L15 -14H32L-3 12M40 12L75 -14H81L46 12','#ffffff33')+'</g>';
  }
  function patch(n,level,index) {
    const W = 340/n, o = W*index, d = (level+index*3)%7;
    const city = charRange(6).map(i=>{
      const h = 14 + (16*i+d*7+i*i*3)%42, x = Math.round(W*i/6);
      return '<g opacity=".55">'+rect(x,40,Math.ceil(W/6)-1,h,'#1c4866')+
        charRange(Math.floor(h/4)).map(j=>rect(x+2,42+4*j,W/6*.34,1,'#82d8ee')).join('')+'</g>';
    }).join('');
    const glints = charRange(7).map(j=>rect((j*13+d*7)%(W-20),110-(7*j+d)%45,8+j*2,1.3,'white','opacity=".6"')).join('');
    return '<g transform="translate('+o+' 0)"><clipPath id="gs-p'+index+'">'+rect(1,0,W-2,120,'white')+'</clipPath><g clip-path="url(#gs-p'+index+')">'+
      rect(0,0,W,120,'#0d2f43')+'<g data-bright="'+index+'">'+rect(0,0,W,120,'url(#gs-sky)')+
      (level===2?rect(0,0,W,120,'#347d8a')+'<g transform="translate(-6 51) scale(1.6 2.4)">'+reflection(0,0,index)+'</g>'+glints:
        path('M0 40 L0 0 H'+W+' V45 L'+W*.64+' 61 L'+W*.5+' 56 L'+W*.32+' 65 Z','#3f7991')+city+
        path('M0 115L'+W+' 30V58L0 127Z','#fff9','none',0,'opacity=".46"')+glints)+'</g>'+
      rect(0,0,W,35,ink,'opacity=".84"')+txt(W/2,24,letter(index),'white',18)+
      '<g transform="translate('+W/2+' 88)">'+dot(0,0,18,ink,snow,1.5)+
      '<text x="0" y="6" data-read="'+index+'" text-anchor="middle" fill="white" font-size="17" font-weight="700"></text></g></g></g>';
  }
  window.trials.polar = (root,level,win,boost) => {
    const samples=panes[level], n=samples.length, indices=charRange(n), howMany=[1,2,2,3][level];
    const drop = i=>samples[i][0]-samples[i][1];
    const order = [...indices].sort((a,b)=>drop(b)-drop(a)).slice(0,howMany);
    let reached=false,chosen=[],assisted=boost,firstHint=true;
    const instructions = [
      'Turn the filter to 90°. Which number drops the most? Tap its letter.',
      'Turn the filter to 90°. Tap the two letters where the number drops by 40 or more.',
      'Turn the filter to 90°. Tap the letters for the two biggest drops. Pick the biggest first.',
      'Turn the filter to 90°. Tap the letters for the three biggest drops. Pick the biggest first.'
    ][level];
    const {q,control,say,finish,bind} = lens(root,win,'polar',instructions,
      svg(340,120,'<defs><linearGradient id="gs-sky" x2="0" y2="1"><stop stop-color="#65b5cb"/><stop offset="1" stop-color="#fffbd6"/></linearGradient></defs>'+
        indices.map(i=>patch(n,level,i)).join(''))+
      range('Filter angle',90,button('start','0°'),button('end','90°'))+
      '<div class="gs-angle"><i></i><span>0°</span></div>'+
      '<div class="gs-stack">'+indices.map(i=>button(i,'<b>'+letter(i)+'</b><span></span><small></small>','gs-patch')).join('')+'</div>',
      'Tap 90° or drag the slider to the right. Watch the numbers change.');
    const dial=q('input');
    function refresh() {
      const angle=Number(dial.value);
      const fraction=Math.cos(angle*Math.PI/180)**2;
      q('.gs-angle i').style.transform='rotate('+angle+'deg)';
      q('.gs-angle span').textContent=angle+'°';
      if(angle===90&&!reached){
        reached=true;
        say(howMany===1?'Each letter shows the light at 0° and at 90°.':'Compare the numbers on each side of the arrow.');
      }
      for(const i of indices){
        const [h,v]=samples[i], reading=Math.round(h*fraction+v*(1-fraction));
        q('[data-bright="'+i+'"]').setAttribute('opacity',Math.sqrt(reading/100).toFixed(3));
        q('[data-read="'+i+'"]').textContent=reading;
        const b=control(i), place=chosen.indexOf(i);
        b.setAttribute('aria-pressed',String(place>=0));
        b.querySelector('b').textContent=place>=0?(level<2?'✓':(place+1)+'. ')+letter(i):letter(i);
        b.querySelector('span').textContent=h+'→'+(reached?v:'?');
        b.querySelector('small').textContent=assisted&&reached?(drop(i)>0?'↓ '+drop(i):'↑ '+(-drop(i))):'';
        b.setAttribute('aria-label',letter(i)+', at zero degrees, '+h+(reached?', at ninety degrees, '+v:''));
      }
    }
    function keepMatches(){
      if(level===1){chosen=chosen.filter(i=>order.includes(i));return;}
      const mismatch=chosen.findIndex((i,j)=>order[j]!==i);
      if(mismatch>=0)chosen.length=mismatch;
    }
    function select(i) {
      if(!reached){say('Tap 90° first or drag the slider all the way to the right.');return;}
      if(chosen.includes(i)) {
        chosen=chosen.filter(x=>x!==i);
        say('Tap a letter again to undo your choice.');refresh();return;
      }
      chosen.push(i); refresh();
      if(chosen.length<howMany){say('You picked '+chosen.map(letter).join(', ')+'. Tap the same letter to undo.');return;}
      if(chosen.every((x,j)=>level===1?order.includes(x):order[j]===x)){finish();return;}
      const bad=chosen.find((x,j)=>level===1?!order.includes(x):order[j]!==x);
      const result=drop(bad)>0?'dropped by '+drop(bad):'rose by '+(-drop(bad));
      keepMatches();
      say(letter(bad)+' '+result+'. '+(chosen.length?'Kept '+chosen.map(letter).join(', ')+'. ':'')+
        (level===1?'Find a drop of 40 or more.':chosen.length?'Tap the next biggest drop.':'Try the biggest drop first.'),true);
      assisted=true;
      refresh();
    }
    dial.oninput=refresh;
    control('start').onclick=()=>{dial.value=0;refresh();};
    control('end').onclick=()=>{dial.value=90;refresh();};
    indices.forEach(i=>control(i).onclick=()=>select(i));
    refresh();
    return bind(()=>{
      assisted=true;dial.value=90;keepMatches();refresh();
      if(firstHint&&!chosen.length){
        firstHint=false;
        say('Look for ↓. The number beside it shows the drop. Tap Hint again for a letter.');
        return;
      }
      const next=order.find(i=>!chosen.includes(i));
      say((chosen.length?'Kept '+chosen.map(letter).join(', ')+'. Next, tap ':'↓ means a drop. Tap ')+letter(next)+', down '+drop(next)+' points.');
    });
  };

  const wings = (color,size=1) => '<g transform="scale('+size+')">'+
    '<g stroke="#23485f" stroke-width=".7" fill="#f6ffff">'+
    path('M-3 0Q-16 -13 -11 -15Q-5 -17 0 -2Q1 -21 6 -16Q10 -11 1 0Z','#e8fdff',ink,.8)+
    path('M-3 0Q-16 13 -11 15Q-5 17 0 2Q1 21 6 16Q10 11 1 0Z','#e8fdff',ink,.8)+'</g>'+
    path('M-19 0L1 -2L4 0L1 2Z',color,ink,1)+dot(0,0,3.3,color,ink,1)+dot(5,0,2.6,color,ink,1)+'</g>';
  function pondEdge(){
    const reeds=charRange(15).map(i=>{
      const x=i*3-1,h=22+(i*27)%41,bend=(i*13)%19-9;
      return path('M'+x+' 160q'+bend+' -13 '+bend+' -'+h,'none',i%2?'#42855f':'#708f48',1.2)+
        (i%3===0?rect(x+bend-1.8,151-h,3.6,12,'#a56931','rx="1.8"'):'')+
        path('M'+x+' 161l-5 -'+h*.56+'l9 23Z',i%2?'#75a759':'#4f9072');
    }).join('');
    return charRange(25).map(i=>dot(i*14,133-((i*13)%16),24-i%8,i%2?'#64a68e':'#7db08d')).join('')+
      path('M0 104Q72 124 158 121T340 109V162H0Z','#46887c')+
      rect(0,129,340,33,'#5aabb0')+
      path('M65 129L72 143L97 133L125 142L144 129ZM240 129L256 140L269 138L277 142L303 129Z','#41908b')+
      charRange(34).map(j=>rect((j*47)%330,131+(7*j)%30,12+j%8,1,'#c2f4f0','opacity=".7"')).join('')+
      reeds+'<g transform="translate(340 5) scale(-.93 .97)">'+reeds+'</g>';
  }
  function harbour(level) {
    const skyline=charRange(26).map(i=>{
      const x=i*14-4, h=12+(13*i+11*level+3*i*i)%31;
      return rect(x,149-h,12,h,i%2?'#75b3c5':'#a3dae1')+rect(x,149-h,4,h,'#f1ffff')+
        charRange(Math.floor(h/4)).map(j=>rect(x+5,151-h+4*j,6,1,'#548fa4')).join('');
    }).join('');
    return '<defs><linearGradient id="gs-day" x2="0" y2="1"><stop stop-color="#8ed6ee"/><stop offset=".9" stop-color="#fffad9"/></linearGradient></defs>'+
      rect(0,0,340,185,'url(#gs-day)')+dot(270-level*48,37,21,'#fffcd9')+
      path('M0 115L53 77L75 95L84 91L113 111L145 97L184 122L209 94L220 99L262 64L277 80L292 77L340 116V156H0Z','#9dccd9')+
      (level===3?pondEdge():
        skyline+rect(0,148,340,2,snow)+rect(0,150,340,12,level?'#196488':'#7cbac6')+
        charRange(10).map(j=>path('M'+(j*38)+' 149l-8 14','none',snow,2)).join(''))+
      rect(0,162,340,23,'#16485e')+txt(85,178,'LEFT','white',12)+txt(255,178,'RIGHT','white',12)+
      path('M170 0V183','none',ink,1,'opacity=".35" stroke-dasharray="4 4"');
  }
  // Each event is [letter index, screen side]. No two dips happen together.
  const tapes = [
    [[0,0],[1,1],[2,0],[0,1]],
    [[1,1],[2,0],[0,0],[1,0],[2,1],[0,0]],
    [[2,1],[1,0],[0,1],[3,0],[1,0],[2,0],[0,1],[1,0],[3,1],[2,1]],
    [[3,1],[0,0],[2,1],[1,1],[2,1],[1,0],[3,0],[0,1],[1,0],[3,1],[0,0],[2,0]]
  ];
  const flightInk=['#b83a16','#005777','#674994','#26640d'];
  window.trials.track=(root,level,win,boost)=>{
    const events=tapes[level], indices=charRange(level<2?3:4), duration=(events.length+1)*1.55;
    const prompt=['dips twice','dips left, then right','dips three times on the same side','dips right, left, then right'][level];
    const code=indices.map(i=>events.filter(x=>x[0]===i).map(x=>x[1]?'R':'L').join(''));
    const answer=code.findIndex(s=>[s.length===2,s==='LR',s==='LLL'||s==='RRR',s==='RLR'][level]);
    const {q,control,say,finish,bind}=lens(root,win,'track',
      'Which dragonfly '+prompt+'? Tap Play or drag the slider. Tap a letter to follow one.',
      svg(340,185,harbour(level)+(level===0?'<g data-eggs opacity="0">'+charRange(6).map(i=>dot(216+3*i,152,1.5,'#ffdf63',ink,.4)).join('')+'</g>':'')+
        '<g data-splash="rings"></g>'+indices.map(i=>'<g data-fly="'+i+'"></g>').join(''))+
      range('Video position',1000,button('play','Play'),'<span class="gs-clock"></span>')+
      '<div class="gs-stack">'+indices.map(i=>button(i,'<b>'+letter(i)+'</b><small></small>','gs-shot','style="--flight:'+flightInk[i]+'"')).join('')+'</div>'+
      button('mark','Choose a letter','gs-confirm','disabled'),
      boost?'Kit marks each dip. L means left. R means right.':'A letter lights up when that dragonfly dips. You can replay the clip.');
    let t=0, playing=false, last=0, request, selected=-1, assisted=boost, watched=0;
    const scrub=q('input');
    const eggs=q('[data-eggs]');
    const flies=indices.map(i=>{
      const group=q('[data-fly="'+i+'"]');
      group.innerHTML='<g class="gs-body">'+wings(level===0&&i===0?'#f58225':flightInk[i],.84)+'</g>'+
        dot(-12,-6,11,flightInk[i],snow,1.5)+txt(-12,-1.5,letter(i),'white',13);
      return {group,body:group.querySelector('.gs-body'),label:control(i)};
    });
    function draw(){
      const now=t*(events.length+1);
      watched=Math.max(watched,Math.floor(now+.03));
      let splash='';
      indices.forEach(i=>{
        const {group,body,label:b}=flies[i];
        const phase=now*.87+i*1.87, x0=170+125*Math.sin(phase), y0=23+i*(indices.length===4?30:39);
        let dipping=false,x=x0,y=y0,dx=125*.87*Math.cos(phase),tilt=0;
        events.forEach(([id,right],j)=>{
          const dt=Math.abs(now-j-1);
          if(id!==i||dt>.94)return;
          const aim=(right?246:87)+(j%3-1)*22;
          const approach=(1+Math.cos(Math.PI*dt/.94))*.5;
          x=x0+(aim-x0)*approach;
          dx=dx*(1-approach)-(aim-x0)*Math.sin(Math.PI*(now-j-1)/.94)*Math.PI/1.88;
          tilt=dt<.5?-11*Math.cos(Math.PI*dt)**2-22*Math.sin(2*Math.PI*(now-j-1)):0;
          y=y0+(146-y0)*Math.max(0,Math.cos(Math.PI*Math.min(.5,dt*.97)))**2;
          if(dt<.19&&(selected<0||i===selected)){
            dipping=true;
            const scale=1.4-dt*3;
            splash=level!==3?'<g transform="translate('+aim+' 147)">'+path( 'M-18 -6v15h12M18 -6v15H6','none',snow,5)+path('M-18 -6v15h12M18 -6v15H6','none',flightInk[i],2)+'</g>':'<g transform="translate('+aim+' 151) scale('+scale+' .34)">'+dot(0,0,17,'none',snow,4)+dot(0,0,11,'none',flightInk[i],3)+'</g>';
          }
        });
        b.classList.toggle('is-dipping',dipping);
        if(dipping&&group.nextSibling)group.parentNode.appendChild(group);
        group.setAttribute('opacity',selected<0||i===selected?1:.14);
        group.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')');
        const face=dx<0?-1:1, flap=.77+.23*Math.cos(now*42+i*2);
        body.setAttribute('transform','translate(7 1) scale('+face+' 1) rotate('+tilt.toFixed(1)+') scale(1 '+flap.toFixed(2)+')');
        b.setAttribute('aria-pressed',String(selected===i));
        const seen=events.filter(([id],j)=>id===i&&j+1<=now+.03).map(([,r])=>r?'R':'L').join(' ');
        b.querySelector('small').textContent=assisted?(seen||'·'):'';
        b.setAttribute('aria-label',letter(i)+(seen?', dips so far '+seen:''));
      });
      q('[data-splash]').innerHTML=splash;
      if(eggs)eggs.setAttribute('opacity',now>=events.length?'1':'0');
      scrub.value=Math.round(t*1000);
      q('.gs-clock').textContent=(t*duration).toFixed(1)+'s';
    }
    function pause(){
      playing=false;
      if(request!=null)cancelAnimationFrame(request);
      control('play').textContent=t===1?'Replay':'Play';
    }
    function frame(time) {
      if(!playing)return;
      t=Math.min(1,t+Math.min(time-last,100)/(1000*duration));last=time;draw();
      if(t>=1){pause();return;}
      request=requestAnimationFrame(frame);
    }
    control('play').onclick=()=>{
      if(playing){pause();return;}
      if(t>=1)t=0;
      last=performance.now(); playing=true;control('play').textContent='Pause'; request=requestAnimationFrame(frame);
    };
    scrub.oninput=()=>{t=Number(scrub.value)/1000;pause();draw();};
    indices.forEach(i=>control(i).onclick=()=>{
      selected=selected===i?-1:i;
      control('mark').disabled=selected<0;
      control('mark').textContent=selected<0?'Choose a letter':'Pick '+letter(selected);
      if(selected>=0)control('mark').scrollIntoView?.({block:'nearest'});
      draw();
      say(selected<0?'You can see them all now.':'Tap '+letter(selected)+' again to see them all.');
    });
    control('mark').onclick=()=>{
      if(selected<0)return;
      if(watched<events.length){say('Watch all the dips first. Tap Play or drag the slider to the end.');return;}
      pause();
      if(selected===answer){finish();return;}
      assisted=true;
      say(letter(selected)+' dipped '+code[selected].split('').map(s=>s==='L'?'left':'right').join(', ')+'. Try another letter.',true);
      draw();
    };
    draw();
    return bind(()=>{
      assisted=true; draw();
      say('L means left. R means right. Drag the slider to the end or press the End key to see all the dips.');
    },pause);
  };

  // Positions form a continuous itinerary. Each clip ends where the next begins.
  const filmData=[
    [[0,2,3,1,5],[0,2,3,1]],
    [[2,3,0,5,4],[0,3,1,2]],
    [[0,1,2,4,3,6,5],[0,3,5,1,2,4]],
    [[5,2,3,6,4,1,0],[0,5,4,2,3,1]]
  ];
  const sites=[[33,18,'top left'],[82,18,'top middle'],[126,18,'top right'],[23,60,'bottom left'],[77,60,'bottom middle'],[127,60,'bottom right'],[53,40,'centre left']];
  // The cameras are fixed. Street activity belongs to the source footage,
  // so it moves with the clip when the player cuts the film.
  function arches(x,y,n){
    const bay=path('M0 29V0H22V29H19V17A8 8 0 0 0 3 17V29Z','#fff8de')+
      path('M1 29V16A10 10 0 0 1 21 16V29M0 4H22','none','#d5c291',1.2);
    return '<g transform="translate('+x+' '+y+')">'+rect(0,0,n*22,29,'#619499')+
      charRange(n).map(k=>'<g transform="translate('+k*22+' 0)">'+bay+'</g>').join('')+'</g>';
  }
  function pool(day){
    return rect(0,0,150,77,day?'#b5dbde':'#b1d2e5')+
      rect(0,14,150,30,day?'#ffe7bf':'#f3e4cf')+dot(day?74:58,17,11,'#fff8ce')+
      path('M0 30L41 15L72 29L114 10L150 24V77H0Z','#94b4b1')+
      path('M0 43Q37 21 68 34Q103 23 150 21V70H0Z','#649b89')+
      rect(0,34,150,25,'#ecdfc7')+rect(0,32,150,3,snow)+
      charRange(11).map(i=>rect(15*i,36,14,6,'#7fbcb8')).join('')+
      // The broken terra-cotta tile just below the flight is visible on both days.
      path('M105 36H119V42H113L111 39L108 42H105Z','#db5935')+
      path('M110 41L108 46L111 51','none','#aa8772',1.1)+
      path('M6 26Q8 11 23 11T40 26Z','#4e9892')+
      path('M23 4V12M14 26Q14 11 23 11T32 26','none','#f1e1ae',1.5)+arches(-9,25,3)+
      rect(0,54,150,23,snow)+path('M10 58H138L150 77H0Z','#90bbc0')+
      path('M10 58H138L142 65H6Z','#5b979f')+
      path('M12 59H137M8 63H141M42 59L36 77M96 59L100 77M12 69H138','none','#c8ecdf',.9)+
      path('M18 62V52a3 3 0 0 1 6 0M27 62V52a3 3 0 0 1 6 0M18 56H27M18 60H27','none',ink,1.2);
  }
  function people(x,n){
    return charRange(n).map(i=>{
      const y=53+i%2*3;
      return '<g transform="translate('+(x+i*10)+' '+y+')">'+
        path('M-2 9V17M2 9V17','none','#375770',2.5)+rect(-3.5,3,7,9,['#d6552f','#f8d88a','#fcf9e6','#529d95'][i%4])+
        dot(0,0,3.2,'#65493d')+'</g>';
    }).join('');
  }
  function street(level,clip){
    if(level===2)return pool(false);
    const roof=level===0,tram=level===1;
    let scene=rect(0,0,150,77,roof?'#c6eff4':'#dae9ef')+dot(113,22,14,'#fffad3')+
      path('M0 41L39 17L69 33L86 24L96 27L144 8L150 30V77H0Z','#99bfbe')+
      charRange(6).map(i=>{
        const x=i*25, y=6+(i*7)%21;
        return rect(x,y,23,54-y,i%2?'#edf0de':'#b8d5d3')+
          charRange(3).map(j=>rect(x+3+j*6,y+4,4,6,'#81a9a9')+rect(x+3+j*6,y+13,4,5,'#85abab')).join('');
      }).join('')+rect(0,49,150,28,'#d9d7c7');
    if(roof)scene+=path('M0 27H58L105 76H0Z','#fffbe4')+
      path('M4 37H43L56 57H3Z','#fbf9ed','#b3cebe',2)+path('M4 36L13 45L22 39M24 55L35 43L47 48','none','#d7e3d4',2)+
      charRange(4).map(i=>rect(11*i+6,65,8,7,'#c08063')+dot(11*i+9,62,5,'#70a574')+dot(11*i+8,64,1.8,'#f05b37')).join('');
    if(tram)scene+=path('M0 72H150M0 75H150M0 13L150 2','none','#427671',1)+
      '<g transform="translate(4 23)">'+rect(0,0,27,45,'#357d6e','rx="3"')+
      rect(2,5,23,12,'#f6eec8')+rect(2,23,23,11,'#d1eada')+path('M13 5V17M13 23V34M13 0L17 -11','none','#418070',2)+dot(7,41,2,'#fef9bd')+dot(20,41,2,'#fef9bd')+'</g>';
    if(!tram&&!roof)scene+=arches(104,23,3);
    const count=roof?2:tram?1:3;
    for(let i=0;i<count;i++){
      const x=roof?80+i*34:tram?44:1+i*34, open=roof?clip>=2:tram?clip>=2:clip>=i+1&&i<2;
      const w=tram?69:32;
      scene+=rect(x+3,35,w-5,21,'#adc2bd')+rect(x,32,w,4,'#375f70');
      if(open)scene+=path('M'+x+' 34h'+w+'l4 12h-'+(w+8)+'Z','#288aaa')+
        rect(x-3,46,w+6,3,'#11658b')+path('M'+(x+4)+' 35l-3 10M'+(x+w-4)+' 35l3 10','none','#b1eaf1',1.2);
    }
    if(roof&&clip===3)scene+='<g transform="translate(95 31) rotate(128)">'+wings(teal,.52)+'</g>';
    if(tram)scene+=people(47,clip?6:1)+(clip===3?'<g transform="translate(101 29) rotate(125)">'+wings(red,.42)+'</g>':'');
    if(!tram&&!roof){
      const x=[3,11,24,44,65,85][clip];
      const dy=[0,0,0,0,-5,-10][clip];
      scene+='<g transform="translate(0 '+dy+')">'+people(x,6)+path('M'+(x+50)+' 58V43','none',ink,1.5)+
        '<g transform="translate('+(x+50)+' 41)">'+charRange(4).map(i=>path('M0 0L-2 -8L7 -6Z',i%2?snow:red,'#ad4933',.5,'transform="rotate('+i*90+')"')).join('')+dot(0,0,1.8,'#efa62b')+'</g></g>';
    }
    return scene;
  }
  function clipFrame(from,to,i,activeSites,locked,level,clip) {
    const [x,y]=sites[from],[u,v]=sites[to];
    const bend=((from+to)%2===0?1:-1)*Math.min(15,Math.hypot(x-u,y-v)*.2);
    const mx=(x+u)/2+(v-y)*bend/Math.hypot(x-u,y-v), my=(y+v)/2-(u-x)*bend/Math.hypot(x-u,y-v);
    const d='M'+x+' '+y+'Q'+mx+' '+my+' '+u+' '+v;
    const mid=path(d,'none',snow,4.8)+path(d,'none',ink,2.4,'class="gs-dashes" stroke-dasharray="4 4"');
    return svg(150,77,
      street(level,clip)+rect(0,0,150,77,snow,'opacity=".14"')+
      activeSites.map(s=>dot(sites[s][0],sites[s][1],2.8,'#4b7c89',snow,.8)).join('')+
      mid+dot(x,y,8.5,snow,red,3.6)+
      '<g transform="translate('+u+' '+v+') rotate('+Math.atan2(v-y,u-x)*180/Math.PI+')">'+wings(level===0?'#ef831a':teal,.83)+'</g>'+
      rect(0,0,18,18,locked?teal:ink)+txt(9,14,locked?'✓':i+1,snow,13));
  }
  window.trials.film=(root,level,win,boost)=>{
    const [route,plan]=filmData[level], order=plan.slice(), n=order.length, indices=charRange(n);
    let locked=1,pick=-1;
    function place(i,j){[order[i],order[j]]=[order[j],order[i]];}
    if(boost){place(1,order.indexOf(1));locked=2;}
    const {control,say,finish,bind}=lens(root,win,'film',
      'Tap two clips to swap them. Match each stop to the next red ring. '+
        ['Look down at the stalls.','Watch the queue below.','What does it cross at the chipped red tile?','Follow the striped pinwheel too.'][level],
      '<div class="gs-reel">'+indices.map(i=>button(i,'','gs-clip')).join('')+'</div>'+
      button('check','Check order','gs-confirm'), 'Read each row from left to right. The first '+(boost?'two clips are':'clip is')+' in place.');
    function redraw(){
      for(const i of indices){
        const clip=order[i], b=control(i);
        const from=route[clip],to=route[clip+1];
        b.innerHTML=clipFrame(from,to,i,route,i<locked,level,clip);
        b.disabled=i<locked;
        b.setAttribute('aria-pressed',String(pick===i));
        const detail=[
          ['By the rooftop garden.','Over the stalls.','Blue awnings open.','Down to the street.'],
          ['One person waiting.','Six people waiting.','The awning opens.','A second dragonfly approaches.'],
          ['Above the dome.','Over the hill.','Over the tiled wall into the pool yard.','Towards the ladder.','Past the arch.','Over the empty pool.'],
          ['The guide sets off.','The first awning opens.','Two awnings open.','The guide turns.','The third stays shut.','The group reaches the arches.']
        ][level][clip];
        b.setAttribute('aria-label','Clip '+(i+1)+', starts '+sites[from][2]+', ends '+sites[to][2]+'. '+detail);
      }
    }
    function check(){
      pick=-1;
      while(locked<n&&order[locked]===locked)locked++;
      redraw();
      if(locked===n){finish();return;}
      say('Clip '+(locked+1)+' needs a red ring at the '+sites[route[locked]][2]+'. Ticks show which clips are in place.',true);
    }
    indices.forEach(i=>control(i).onclick=()=>{
      if(i<locked)return;
      if(pick<0){
        pick=i;
        say('Tap another clip to swap it with clip '+(i+1)+'.');
      }else{
        place(i,pick);
        say(i===pick?'Pick any two clips to swap.':'Tap Check order when the clips line up.');
        pick=-1;
      }
      redraw();
    });
    control('check').onclick=check;
    redraw();
    return bind(()=>{
      pick=-1;
      redraw();
      let next=locked;
      while(next<n&&order[next]===next)next++;
      if(next===n){say('The clips line up. Tap Check order.');return;}
      const id=order.indexOf(next);
      say('Swap clip '+(id+1)+' with '+(next+1)+'. Look for the red ring at the '+sites[route[next]][2]+'.');
    });
  };

  // Macro photos compare the same margin and markings from two observations.
  // Traits are [spot pattern, nick positions, bar length, small tip spot].
  const frames=[
    [[5,1,1,1],[[1,0,1,1],[2,1,1,1],[5,1,1,1],[4,0,1,1]]],
    [[3,2,1,0],[[3,2,1,0],[3,1,1,0],[2,2,1,0],[3,0,1,0],[4,2,1,0]]],
    [[5,1,1,1],[[5,2,1,1],[2,1,1,1],[5,1,2,1],[5,1,1,1],[4,1,1,1],[5,3,1,1]]],
    [[5,1,1,1],[[5,1,2,1],[5,1,1,0],[5,0,1,1],[3,1,1,1],[5,1,1,1],[5,2,1,1]]]
  ];
  const spots=[[],[[55,40]],[[55,40],[67,56]],[[55,40],[67,56],[79,37]],[[55,40],[67,56],[79,37],[91,57]],[[55,40],[70,39],[80,54]]];
  const cuts=[[],[118],[169],[118,169]];
  const zoomBoxes=['0 0 300 93','6 25 145 45','72 54 132 41','187 5 117 36','22 19 132 76'];
  function macro(code,id,zoom,assist,variant){
    const [pattern,tear,bar,tip]=code;
    const lower=x=>84-((x-120)**2)*.0016;
    let rim='M7 39Q50 26 140 18C220 11 270 3 290 24Q303 54 250 57';
    for(let x=249;x>28;x--){
      const notch=cuts[tear].reduce((m,c)=>Math.max(m,Math.max(0,12-Math.abs(x-c)*1.6)),0);
      rim+='L'+x+' '+(lower(x)-notch).toFixed(1);
    }
    rim+='Q12 62 7 55Z';
    const veins=charRange(36).map(i=>{
      const x=15+7.7*i;
      return path('M'+x+' 6l'+(i%2?3:7)+' 25l-4 12l9 12l-6 12l9 10l-6 12','none','#386379',.52);
    }).join('')+
      [0,1,2,3,4,5,6].map(k=>path('M5 40Q106 '+(17+k*13)+' 296 '+(12+k*7),'none','#214d5e',k%2?.7:1.1)).join('')+
      path('M4 44Q38 29 125 25T302 13M6 49Q60 40 102 68L188 79M8 48Q61 43 172 40T294 32','none','#16334c',1.2);
    const spotsDrawn=spots[pattern].map(([x,y])=>dot(x,y,5.7,ink,'#ffe487',1.4)).join('');
    const barSize=bar===1?23:43;
    const shifts=[0,8,-19,24,-33,12,-6];
    const marks=assist?'<g fill="none" stroke="'+red+'" stroke-width="1.5" stroke-dasharray="4 3">'+
      '<rect x="43" y="29" width="57" height="36"/><rect x="104" y="68" width="80" height="20"/><rect x="201" y="7" width="75" height="31"/></g>':'';
    return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="'+zoomBoxes[zoom]+'">'+
      '<defs><linearGradient id="gs-wrap-'+id+'" x2="0.6" y2="1"><stop stop-color="#fffbdc"/><stop offset=".42" stop-color="#cbf4ed"/><stop offset=".7" stop-color="#effdf7"/><stop offset="1" stop-color="#f5cb73"/></linearGradient>'+
      '<clipPath id="gs-cut-'+id+'">'+path(rim,ink)+'</clipPath></defs>'+
      rect(0,0,300,100,'#72b0bb')+dot(46+shifts[variant],6,38,'#8acbbc')+dot(220-shifts[variant],98,51,'#5a9d96')+
      charRange(12).map(j=>dot((j*23+shifts[variant]+300)%300,(j*37)%95,7+j*1.6,'#ffffff29')).join('')+
      '<g transform="rotate('+(zoom===4?(variant-3)*3:0)+' 83 56)">'+path(rim,'url(#gs-wrap-'+id+')',ink,2.2)+
      '<g clip-path="url(#gs-cut-'+id+')">'+veins+spotsDrawn+
      path('M'+(249-barSize)+' 13 L249 10L252 20L'+(253-barSize)+' 23Z','#e86514',ink,1.5)+
      (tip?dot(265,29,4.7,ink,'#ffde78',1.1):'')+
      '</g></g>'+path('M0 14Q33 46 2 92H0Z',ink)+path('M0 26Q23 46 0 69Z',teal)+marks+'</svg>';
  }
  function describe(code){
    const [pattern,tear,bar,tip]=code;
    return ['','one spot','two spots','three spots in a V','four spots','two spots at the top and one at the lower right'][pattern]+', '+
      ['a smooth edge','a small cut on the left','a small cut on the right','two small cuts'][tear]+', a '+(bar===1?'short':'long')+' orange bar and '+(tip?'a dot':'no dot')+' at the tip';
  }
  // The contact sheet is part of the result, so a saved game and the
  // crew-assisted path show exactly the same observations.
  const proof = (label,items) => '<figure class="gc-sheet"><figcaption>'+label+'</figcaption><div>'+
    items.map(([image,caption,alt])=>'<div class="gc-frame"><div role="img" aria-label="'+alt+'">'+image+
      '</div><b>'+caption+'</b></div>').join('')+'</div></figure>';

  function marketResult(i){
    const lid=i===3;
    const stall=rect(0,0,150,96,'#82a3a9')+rect(0,0,150,46,'#20506a')+
      path('M0 28H150V43H0M18 39V9H63V39ZM95 6H135V44H95Z','#55828b')+
      path('M8 96L48 45M134 96L108 45M0 58H150M0 82H150','none','#4d7078',1.2)+
      lamp(128,21,.77)+lamp(71,12,.48)+lamp(32,21,1);
    const lot=lid?
      path('M11 36H137L149 67V89H2L1 67Z','#b73524',ink,2)+
      path('M7 75H144M7 80H144M7 85H144','none','#de7150',2)+
      path('M44 79L55 72V76C65 70 87 70 95 79C87 88 65 88 55 83V86Z','#fff7e8')+
      dot(86,78,1.4,ink)+
      path('M12 36H136L149 65H1Z','#347d8a','#efffec',3)+path('M0 68H150','none',ink,3):
      path('M8 74Q-2 65 32 56T88 54Q149 46 143 62L131 69Q170 84 91 83C56 95 24 91 33 82Z','#347d8a','#c7e6ed',1.4)+
      '<g stroke="#c7e6ed" fill="none"><ellipse cx="35" cy="71" rx="17" ry="5"/><ellipse cx="35" cy="71" rx="8" ry="2"/></g>'+
      path('M14 20L9 37M52 29L46 52M38 56L34 69M84 37L80 49M125 27L120 46','none','#dcfcff',1.1);
    return svg(150,96,stall+lot+reflection(41,lid?52:69,i));
  }
  function dawn(day){
    const d=day?'M132 13Q110 56 70 60':'M126 18Q93 33 77 60';
    return svg(150,77,pool(day)+path(d,'none',snow,4)+
      path(d,'none',ink,2,'stroke-dasharray="4 3" class="gc-trace"')+
      dot(day?132:126,day?13:18,4,snow,red,2.5)+
      '<g transform="translate('+(day?70:77)+' 60) rotate('+(day?160:125)+')">'+wings(day?'#ce4927':teal,.93)+'</g>');
  }
  function rooftop(i){
    const glass=rect(0,0,120,76,'#a8d9ea')+dot(25,3,11,'#fffcd5')+
      path('M0 39L13 22L27 34L46 28L55 37H120V70H0Z','#6eafb1')+
      path('M0 46L120 38V76H0Z','#337487')+
      path('M0 46L120 38M4 78L28 45M107 39L82 78','none','#e2fff4',2)+
      path('M6 74L42 44H58L19 74M78 67L114 39H121L82 67Z','#a3dbe0','none',0,'opacity=".55"')+
      path('M0 70L120 61','none',snow,3);
    const fly='<g transform="translate('+[47,68,96][i]+' '+[7,23,4][i]+') rotate(-45) scale(2.3)">'+wings('#fc8423',1)+
      path('M-16 -1L-16 1M-12 -1L-12 1M-8 -1L-8 1','none',ink,.7)+'</g>';
    const eggs=charRange([0,2,6][i]).map(k=>dot(35+6*k,55-.5*k,2.75,'#ffdf63','#563b08',1)).join('');
    return svg(120,76,glass+fly+eggs);
  }
  window.trialEvidence = n => {
    if(n===1)return proof('Kit’s replay · Last dip',[0,1,2].map(i=>[
      rooftop(i),['Before','Touch','After'][i],
      ['A clean patch of glass.','The orange tail touches down.','A line of yellow dots remains.'][i]
    ]));
    if(n===6){
      const wing=frames[0][1][2];
      return proof('Benny’s photos · Set C',[2,3,4].map(t=>[
        macro(wing,'setC'+t,4,false,t),
        '09:16:0'+t,describe(wing)
      ]));
    }
    if(n===18)return proof('Kit steps back',[3,0].map(i=>{
      const label=i===3?'Dry lid':'Puddle', readings=panes[2][i];
      return [marketResult(i),letter(i)+' · '+label+'<span>'+readings.join(' → ')+'</span>',
        i===3?'A red lamp reflected in the dry lid of a fish box.':'Rain makes rings in a puddle under the same lamps.'];
    }));
    if(n===20)return proof('Fai’s camera · First flights',[0,1].map(day=>[
      dawn(day),day?'Fri · 6:28 am':'Thu · 6:24 am',
      'A dragonfly flies over the back wall into the empty pool yard beside a chipped red tile.'
    ]));
    return '';
  };
  window.trials.loupe=(root,level,win,boost)=>{
    const [photo,pool]=frames[level], indices=charRange(pool.length);
    const prompts=['Count the dark spots.','Check the spots and small cuts.','Check the spots, cuts and orange bar.','Check the spots, cuts, orange bar and dot at the tip.'];
    const names=['Whole','Spots','Edge','Tip'];
    let index=level===1?2:0,zoom=0,assisted=boost;
    const {control,q,say,finish,bind}=lens(root,win,'loupe',
      level===0?'Which set matches Kit’s photo? Check the spots and the cut.':'Which wing matches the top photo? '+prompts[level],
      '<div class="gs-stack gs-zooms">'+names.map((s,i)=>button('z'+i,s)).join('')+'</div>'+
      '<div class="gs-macro"><div role="img" data-photo="old"></div><b>Top photo</b></div>'+
      '<div class="gs-macro"><div role="img" data-photo="new"></div><b class="gs-photo-label"></b></div>'+
      '<div class="gs-stack">'+indices.map(i=>button(i,letter(i))).join('')+'</div>'+
      button('confirm','','gs-confirm'),'Tap a letter to see a photo. Tap Spots, Edge or Tip to zoom in.');
    function draw(){
      const original=q('[data-photo="old"]'), latest=q('[data-photo="new"]');
      original.innerHTML=macro(photo,'one',zoom,assisted,0);
      original.setAttribute('aria-label','Top photo, '+describe(photo));
      latest.innerHTML=macro(pool[index],'two',zoom,assisted,index+1);
      latest.setAttribute('aria-label',letter(index)+', '+describe(pool[index]));
      q('.gs-photo-label').textContent=(level===0?'Set ':'')+letter(index);
      for(const i of indices)control(i).setAttribute('aria-pressed',String(i===index));
      names.forEach((_,i)=>control('z'+i).setAttribute('aria-pressed',String(i===zoom)));
      control('confirm').textContent=(level===0?'Choose set ':'Choose photo ')+letter(index);
    }
    names.forEach((_,i)=>control('z'+i).onclick=()=>{zoom=i;draw();});
    indices.forEach(i=>control(i).onclick=()=>{
      index=i;draw();
      say('Compare '+letter(i)+' with the top photo. '+prompts[level]);
    });
    control('confirm').onclick=()=>{
      const bad=photo.findIndex((x,i)=>x!==pool[index][i]);
      if(bad<0){finish();return;}
      zoom=[1,2,3,3][bad];draw();
      say('Look again at '+['the dark spots.','the small cuts along the edge.','how long the orange bar is.','the dot near the tip.'][bad],true);
    };
    draw();
    return bind(()=>{
      assisted=true;draw();
      say('The wing in the top photo has '+describe(photo)+'.');
    });
  };
})();

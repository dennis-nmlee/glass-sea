/* The Glass Sea · Field work. Boards are deterministic so you can replay a route
   or compare solutions without different starting conditions. */
(() => {
  'use strict';
  const games = window.trials;
  const list = (n, fn) => Array.from({ length:n }, (_,i) => fn(i)).join('');
  const svg = (w,h,content,cls='') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${content}</svg>`;
  const button = (id,label,html,cls='',attr='') => `<button type="button" class="gf-btn ${cls}" data-gf="${id}" aria-label="${label}" ${attr}>${html}</button>`;
  const remaining = (n,label) => `<b>${n}</b> ${label}${n===1?'':'s'} left`;
  const meter = (a,b) => `<div class="gf-meter"><span>${a}</span><span>${b}</span></div>`;
  const star = svg(32,32,'<path d="M15 3 Q16 15 27 16 Q16 17 15 29 Q14 17 3 16 Q14 15 15 3 M26 0 Q26 6 32 6 Q26 7 26 13 Q25 7 19 6 Q25 6 26 0" fill="currentColor"/>','gf-star');
  const tick = svg(24,24,'<path d="M4 12l6 6 10-12" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" fill="none"/>','gf-tick');
  function mount(root,name,copy,win,setup) {
    root.innerHTML = `<section class="gf-field gf-${name}"><p class="gf-copy">${copy}</p><div class="gf-space"></div><p class="gf-note" aria-live="polite" aria-atomic="true"></p></section>`;
    const field = root.firstElementChild;
    const space = field.querySelector('.gf-space');
    const note = field.querySelector('.gf-note');
    let finished=false, timeout;
    function message(text,id) {
      note.textContent = text;
      field.querySelector('.gf-cue')?.classList.remove('gf-cue');
      if(id!==undefined) field.querySelector(`[data-gf="${id}"]`)?.classList.add('gf-cue');
    }
    function draw(html,text,done=false) {
      const focus = document.activeElement;
      const key = space.contains(focus) && focus.matches(':focus-visible') ? focus.dataset.gf : undefined;
      space.innerHTML = html;
      if(key!==undefined) {
        const slot=focus.dataset.slot;
        const next=space.querySelector(`[data-gf="${key}"]`) || (slot && space.querySelector(`[data-slot="${slot}"]`));
        (next?.disabled || next?.tabIndex===-1 ? space.querySelector('.gf-step') : next)?.focus({preventScroll:true});
      }
      message(text);
      if(done && !finished) {
        finished=true;
        field.classList.add('gf-done');
        win.record?.();
        timeout=setTimeout(win,550);
      }
    }
    const game=setup(draw,message);
    space.onclick = e => {
      const target=e.target.closest('[data-gf]');
      if(!finished && target) game.act(target.dataset.gf);
    };
    return {
      hint(){ if(!finished) game.hint(); },
      solve(){ if(!finished) game.solve(); },
      destroy(){ clearTimeout(timeout); finished=true; space.onclick=null; }
    };
  }

  // One strip continues straight across all the panes in a row or column.
  const strips = [
    [['.#.#','.#..','...#','####'], [3,5,7]],
    [['.#..#','#.###','####.','.#..#','.#...'], [1,2,6,9]],
    [['...##.','.#.#.#','..####','#...#.','....#.','#..##.'], [1,2,6,9,10]],
    [['...#.#','.#.#.#','###.#.','.#...#','##..##','.#....'], [2,4,7,9,11]]
  ];
  games.strips = (root,level,win,boost) => mount(root,'strips',
    'Run white tape across every dark pane. Tap an arrow to lay a strip. Tap it again to take it back.',win,(draw,message) => {
      const [panes,key] = strips[level], n=panes.length;
      const tape = new Set(boost ? key.slice(0,1) : []);
      const label = i => i<n ? 'row '+(i+1) : 'column '+String.fromCharCode(65+i-n);
      const arrow = i => button(i,(tape.has(i)?'Remove tape from ':'Tape ')+label(i),
        `<span>${i<n ? i+1 : String.fromCharCode(65+i-n)}</span>${tape.has(i) ? tick : svg(16,16,'<path d="M1 8h13m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2" fill="none"/>')}`,
        `gf-arrow ${i<n?'':'gf-down'} ${tape.has(i)?'gf-on':''}`,`aria-pressed="${tape.has(i)}"`);
      function render(fresh,text) {
        let left=0;
        const tiles = list(n,y=>arrow(y)+list(n,x=>{
          const hit=tape.has(y)||tape.has(n+x);
          const gloss=panes[y][x]==='#';
          if(gloss&&!hit) left++;
          const detail=gloss?`role="img" aria-label="Pane ${String.fromCharCode(65+x)}${y+1}, ${hit?'taped':'dark'}"`:'';
          return `<span ${detail} class="gf-tile ${gloss?(hit?'gf-treated':'gf-glass'):''}">${gloss&&!hit?star:''}</span>`;
        }));
        const runs = [...tape].map(i=>`<i aria-hidden="true" class="gf-tape ${i>=n?'gf-vertical':''} ${i===fresh?'gf-new':''}" style="${i<n?
          'grid-column:2 / -1;grid-row:'+(i+2):
          'grid-row:2 / -1;grid-column:'+(i-n+2)}"></i>`).join('');
        const picture = `<div class="gf-board gf-window" style="--n:${n+1}">
          <div class="gf-cells"><span class="gf-corner">▦</span>${list(n,i=>arrow(i+n))}${tiles}</div><div class="gf-cells gf-top">${runs}</div></div>`;
        draw(meter(remaining(key.length-tape.size,'strip'),remaining(left,'dark pane'))+picture,
          !left?'Every dark pane has a stripe.':text||(tape.size===key.length?'Out of tape. Tap a tick to free a strip.':'A single strip can cover several panes.'),!left);
      }
      render(null,boost?'Your crew has laid the first strip.':'');
      return {
        act(id){
          const i=Number(id);
          if(tape.has(i)) tape.delete(i);
          else if(tape.size<key.length) tape.add(i);
          else return message('Tap a tick to take a strip back first.');
          render(i);
        },
        hint(){
          const extra=[...tape].find(i=>!key.includes(i));
          const i=extra??key.find(i=>!tape.has(i));
          message((extra!==undefined?'Take the tape off ':'Lay a strip along ')+label(i)+'.',i);
        },
        solve(){tape.clear(); key.forEach(i=>tape.add(i));render();}
      };
    });

  // Distances are crossings, not real Hong Kong travel times.
  // width, courier, finish, delivery stops, road closures, allowed moves.
  const streets = [
    [4,12,14,[10,0,2],[[5,6],[8,9],[9,10]],8],
    [4,12,1,[0,8,13,4],[[4,8],[5,9],[9,13]],10],
    [5,14,0,[19,8,1,17,4],[],12],
    [5,19,16,[12,2,15,6,17,0],[[6,11],[8,9],[13,14],[13,18],[15,16]],15]
  ];
  const parcel = svg(24,24,'<path d="M2 6l10-5 10 5v12l-10 5-10-5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 6l10 5 10-5M12 11v12M7 3l10 5v6" fill="none" stroke="currentColor" stroke-width="1.7"/>');
  const flag = svg(24,24,'<path fill="currentColor" d="M4 1h2v2c5-4 9 3 16-1v12c-7 4-11-3-16 1v8H4z"/>');
  const rider = svg(24,24,'<path fill="currentColor" d="M12 1L23 22l-11-5-11 5z"/>');
  games.route = (root,level,win,boost) => mount(root,'route',
    `Follow the lines. Tap a circle to move. Visit every box ${parcel}, then the flag ${flag}. You can revisit a stop.`,win,(draw,message)=>{
      const [w,start,end,stops,cuts,base]=streets[level];
      const budget=base+(boost?2:0), N=w*4, nodes=Array.from({length:N},(_,i)=>i);
      const links=nodes.flatMap(a=>[a+1,a+w].filter(b=>b<N && (b===a+w || b%w) && !cuts.some(([i,j])=>a===i&&b===j)).map(b=>[a,b]));
      const adj=nodes.map(i=>links.flatMap(([a,b])=>i===a?[b]:i===b?[a]:[]));
      const x=i=> (i%w+.5)*100/w, y=i=>(Math.floor(i/w)+.5)*25;
      const label=i=>'row '+(Math.floor(i/w)+1)+', column '+(i%w+1);
      let path=[start];
      // Shortest continuation from the player's position, retaining completed deliveries.
      function finishFrom(prefix) {
        const todo=stops.filter(s=>!prefix.includes(s));
        const queue=[{trail:prefix,remaining:todo}], seen=new Set();
        for(let p=0;p<queue.length;p++) {
          const {trail,remaining}=queue[p], here=trail.at(-1);
          const state=[here,...remaining].join(',');
          if(seen.has(state)) continue;
          seen.add(state);
          if(here===end&&!remaining.length) return trail;
          if(trail.length<=budget) for(const i of adj[here])
            queue.push({trail:[...trail,i],remaining:remaining.filter(s=>s!==i)});
        }
      }
      // A schematic shore with piers, roof blocks and a channel.
      const city = `<path fill="#f8f2dd" d="M0 0H100V41H85V45H61V39H47V44H28V41H0Z M0 59H17V54H38V61H68V56H92V60H100V85H0Z"/>
        ${list(10,i=>list(10,j=>`<rect x="${j*10+1}" y="${i*3.6+(i<5?1:46)}" width="${j%3?8:5}" height="2.6" rx=".5" fill="${(i*j+1)%4?'#dbdfd2':'#b5dac3'}"/>`))}
        <g stroke="#fff" stroke-width=".6" fill="none" opacity=".7"><path d="M0 40H29V35H44V40H60V37H100 M0 46H22V43H59V47H80V42H100" stroke-dasharray="7 1 1 1"/></g>`;
      const line=(a,b)=>`M${x(a)} ${y(a)*.8}L${x(b)} ${y(b)*.8}`;
      const roads=links.map(([a,b])=>line(a,b)).join(' ');
      const drawMap=()=>svg(100,80,city+`<path d="${roads}" stroke="#fff" stroke-width="3.6"/><path d="${roads}" stroke="#537585" stroke-width="1.5"/><path d="${path.slice(1).map((b,j)=>line(path[j],b)).join(' ')}" stroke="#e64e30" stroke-width="2.3" fill="none" stroke-linecap="round"/>`,'gf-atlas');
      function render(lead,from) {
        const cur=path.at(-1), delivery=stops.filter(s=>path.includes(s)).length;
        const left=budget+1-path.length, won=cur===end&&delivery===stops.length;
        const dots = nodes.map(i=>{
          const type = i===cur?'here':i===end?'end':stops.includes(i)?path.includes(i)?'hit':'stop':'cross';
          const clickable=adj[cur].includes(i)&&left;
          const title={here:'Courier',end:'Finish',stop:'Kit delivery',cross:'Junction',hit:'Delivered'}[type];
          const moving=i===cur&&from!==undefined;
          const offset=moving?`--gf-x:${(x(from)-x(cur))*5-50}%;--gf-y:${(y(from)-y(cur))*4-50}%`:'';
          return button(i,title+' at '+label(i),`<span>${({here:rider,end:flag,stop:parcel,hit:tick,cross:''})[type]}</span>`,
            `gf-dot gf-${type}${moving?' gf-moving':''}${clickable?' gf-step':''}`,`style="left:${x(i)}%;top:${y(i)}%;${offset}" ${clickable?'':'aria-disabled="true" tabindex="-1"'}`);
        }).join('');
        const trip = `<div class="gf-chart">${drawMap()}${dots}</div>`;
        const undo=button('undo','Undo one step','↶ &nbsp; Undo','gf-undo',path.length===1?'disabled':'');
        const help = won?'All kits delivered.':!left?'No moves left. Undo a few steps to try a shorter route.':
          !finishFrom(path)?'Too few moves left to finish. Undo a step or tap Hint.':
          cur===end?'You reached the flag early. Deliver the other kits and return here.':
          delivery===stops.length?'All kits delivered. Head to the flag.':'Orange rings show your next moves. The red line is your trail.';
        draw(meter(`<b>${left}</b> ${left===1?"move":"moves"}`,`<b>${delivery}/${stops.length}</b> kits ${undo}`)+trip,lead||help,won);
      }
      render(boost?'Your crew arranged a lift. You get two extra moves.':'');
      return {
        act(id){
          const from=path.at(-1);
          if(id==='undo'&&path.length>1)path.pop();
          else if(path.length>budget)return message('Undo a step to get a move back.','undo');
          else if(adj[path.at(-1)].includes(Number(id)))path.push(Number(id));
          else return message('Choose the circle at the other end of a single line.');
          render(null,from);
        },
        hint(){
          const best=finishFrom(path);
          if(!best)return message('That detour costs too many moves. Undo one step.','undo');
          const i=best[path.length],diff=i-path.at(-1);
          const direction=diff===1?'right':diff===-1?'left':diff>0?'down':'up';
          message(`Move ${direction} one step.`,i);
        },
        solve(){path=finishFrom(path)||finishFrom([start]);render();}
      };
    });
  // Each numbered post holds one side-mounted, rectangular parasol.
  // The direction index starts at north and advances clockwise.
  const markets = [
    [[[2,2],[3,1],[1,1]], ['####','..#.','..xx','xxx.'], [0,0,0], [2,3,1]],
    [[[1,3],[4,4],[2,1],[3,3]], ['.....','xxxx.','...xx','##.#.','...##'], [2,2,0,2], [0,3,1,3]],
    [[[1,3],[3,1],[4,3],[1,1],[3,4]], ['.##..','.##..','.#...','.xxxx','xx.#.'], [0,3,0,1,2], [3,0,2,2,0]],
    [[[5,1],[4,2],[1,3],[3,5],[5,4],[3,1]], ['..#...','..####','...#..','xxxx..','..#xxx','..#...'], [2,3,0,3,0,3], [3,1,1,0,2,0]]
  ];
  games.shade = (root,level,win,boost) => mount(root,'shade',
    'Tap a number to turn its parasol. Cover all the stars and keep the striped path clear.',win,(draw,message)=>{
      const [posts,tiles,answer,initial]=markets[level],n=tiles.length;
      let face=initial.slice();
      if(boost)face[0]=answer[0];
      const cloths=['#138e96','#1784b5','#30886a','#476fd0','#ca6b18','#746abd'];
      const cap=(i,d)=> {
        const [x,y]=posts[i];
        const around=[y*n-n+x-1,y*n-n+x,y*n+x,y*n+x-1];
        return [around[d],around[(d+1)%4]];
      };
      const canopy=(i,d,moved)=>{
        const [a,b]=posts[i];
        return `<g transform="translate(${a*100} ${b*100}) rotate(${90*d})"><g class="${moved?'gf-turn':''}">
        <rect x="-98" y="-97" width="196" height="94" rx="8" fill="${cloths[i]}" stroke="#fff" stroke-width="3"/>
        <path fill="#fff" opacity=".26" d="M-95-95H95L0-51Z M-95-4H95L0-51Z"/>
        <path d="M-93-10H93 M0-93V0 M-94-94L94-6 M-94-6L94-94" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
        <path d="M-96-16H96" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-dasharray="14 8"/>
        </g></g>`;
      };
      function render(moved,lead) {
        const cover=new Set(face.flatMap((d,i)=>cap(i,d)));
        let open=0,blocked=0;
        const art=svg(100*n,100*n,face.map((d,i)=>canopy(i,d,i===moved)).join(''),'gf-cloth');
        const marks=list(n*n,i=>{
          const t=tiles[Math.floor(i/n)][i%n],hit=cover.has(i),road=t==='x';
          if(t==='#'&&!hit)open++;
          if(road&&hit)blocked++;
          const kind=road?(hit?'gf-obstruct':'gf-alley'):t==='#'?(hit?'gf-cool':'gf-hot'):'';
          const detail=t==='.'?'':`role="img" aria-label="Row ${Math.floor(i/n)+1}, column ${i%n+1}, ${road?(hit?'blocked path':'clear path'):(hit?'shaded star':'exposed star')}"`;
          return `<span ${detail} class="gf-slab ${kind}">${road?(hit?'<i>×</i>':''):t==='#'?(hit?tick:star):''}</span>`;
        });
        const pivots=face.map((d,i)=>{
          const [x,y]=posts[i];
          const arrow = svg(20,20,'<path d="M3 16L10 7L17 16Z" fill="currentColor"/>');
          return button(i,`Turn parasol ${i+1}, below row ${y} and right of column ${x}, facing ${['up','right','down','left'][d]}`,
            `<span>${i+1}<i style="transform:rotate(${90*d}deg)">${arrow}</i></span>`,'gf-pivot',
            `style="left:${100*x/n}%;top:${100*y/n}%"`);
        }).join('');
        const won=!open&&!blocked;
        draw(meter(remaining(open,'star'),blocked?`<strong>${blocked} on path</strong>`:'Path clear')+
          `<div class="gf-board gf-plaza" style="--n:${n}">${art}<div class="gf-stones">${marks}</div>${pivots}</div>`,
          won?'Every star is shaded. The lane is open.':lead||(blocked?'Red crosses show where a parasol blocks the path.':'Each tap turns a parasol a quarter turn clockwise.'),won);
      }
      render(null,boost?'Your crew has set up parasol 1. Leave it where it is.':'');
      return {
        act(id){const i=Number(id);face[i]=(face[i]+1)%4;render(i);},
        hint(){
          const i=face.findIndex((d,j)=>d!==answer[j]);
          const times=(answer[i]-face[i]+4)%4;
          message(`Tap parasol ${i+1} ${['','once','twice','three times'][times]} so it points ${['up','right','down','left'][answer[i]]}.`,i);
        },
        solve(){face=answer.slice();render();}
      };
    });

  // Every boat has three slots. Weights are distinct in each manifest.
  const manifests = [
    [[6,1,9,7,5,8], [[9,1,7],[6,8,5]]],
    [[10,12,9,4,7,13], [[13,10,4],[7,12,9]]],
    [[11,7,12,10,4,8,6,5,9], [[9,11,12],[4,5,7],[10,6,8]]],
    [[12,10,14,9,3,17,15,11,6], [[12,17,10],[11,3,14],[9,15,6]]]
  ];
  const sum=arr=>arr.reduce((a,b)=>a+b,0);
  games.ferry = (root,level,win,boost) => mount(root,'ferry',
    'Tap a crate, then a +. Load three crates per boat to reach its target weight in kilos. Tap a loaded crate to take it off.',win,(draw,message)=>{
      const [cargo,solution]=manifests[level], target=solution.map(sum);
      const name=i=>'ABC'[i];
      let bins=solution.map(()=>[0,0,0]),selected=null;
      if(boost) bins[0][0]=solution[0][0];
      const harbour=svg(300,200,`
        <g fill="#fff" opacity=".75">${list(45,i=>`<path d="M${i*47%297} ${i*127%198} h${8+i%9}v1.5h-6v2h-4v-2h-2Z"/>`)}</g>
        <g stroke="#61b9c7" stroke-width="1.4">${list(60,i=>`<path d="M${i*31%300} ${i*23%200}h${2+i%7}"/>`)}</g>`,'gf-ripples');
      function render(lead) {
        const loaded=bins.flat().filter(Boolean),won=loaded.length===cargo.length&&bins.every((bin,i)=>sum(bin)===target[i]);
        const dock=cargo.map(w=>loaded.includes(w)?'<span class="gf-empty"></span>':
          button('c'+w,`Choose ${w} kilo crate`,w,'gf-box'+(w===selected?' gf-active':''),`aria-pressed="${w===selected}"`)).join('');
        const boats=bins.map((bin,i)=>{
          const weight=sum(bin),ok=weight===target[i]&&!bin.includes(0);
          const slots=list(3,j=>bin[j]?
            button('r'+bin[j],`Unload ${bin[j]} kilos from boat ${name(i)}`,bin[j],'gf-box gf-loaded',`data-slot="${i}-${j}"`):
            button('b'+i+'_'+j,`Load boat ${name(i)}, slot ${j+1}`,'+','gf-slot',`data-slot="${i}-${j}"`));
          return `<div class="gf-boat ${ok?'gf-ready':''}"><div class="gf-cabin"><b>${name(i)}</b><span>${weight}/${target[i]}</span></div>${slots}</div>`;
        }).join('');
        draw(`<div class="gf-pier" style="--b:${bins.length}"><div class="gf-dock ${bins.length===2?'gf-short':''}">${dock}</div><div class="gf-water">${harbour}${boats}</div></div>`,
          won?'All boats can sail.':lead||(selected?`Selected ${selected} kg. Tap a + to load it.`:'The number after the slash is the target weight.'),won);
      }
      render(boost?'Your crew has put one crate on boat A.':'');
      return {
        act(id){
          const w=Number(id.slice(1)),i=Number(id[1]);
          if(id[0]==='c')selected=w===selected?null:w;
          if(id[0]==='r'){
            bins=bins.map(bin=>bin.map(c=>c===w?0:c));
            selected=null;
          }
          if(id[0]==='b'){
            if(!selected)return message('Pick a crate on the dock first.');
            const left=target[i]-sum(bins[i]);
            if(selected>left){
              const available=cargo.filter(kg=>!bins.flat().includes(kg)).sort((a,b)=>a-b);
              const empty=bins[i].filter(w=>!w).length;
              if(sum(available.slice(0,empty))>left){
                const wrong=bins[i].find(kg=>kg&&!solution[i].includes(kg));
                return message(`Boat ${name(i)} needs three crates. Tap a loaded crate to take it off.`,wrong?'r'+wrong:undefined);
              }
              return message(`Boat ${name(i)} only has room for ${left} kg more. Try a different crate.`);
            }
            bins[i][Number(id.at(-1))]=selected;selected=null;
            if(bins[i].includes(0)&&sum(bins[i])===target[i])
              return render(`Boat ${name(i)} needs three crates in total. Unload a heavy one.`);
            if(!bins[i].includes(0)&&sum(bins[i])!==target[i])
              return render(`Boat ${name(i)} is ${target[i]-sum(bins[i])} kg short. Tap a crate to unload it.`);
          }
          render();
        },
        hint(){
          for(let i=0;i<bins.length;i++){
            const bad=bins[i].find(w=>w&&!solution[i].includes(w));
            if(bad) return message(`Take the ${bad} kg crate off boat ${name(i)}.`,'r'+bad);
          }
          const w=selected||solution.flat().find(v=>!bins.flat().includes(v));
          const i=solution.findIndex(bin=>bin.includes(w));
          message(`Put the ${w} kg crate on boat ${name(i)}.`,selected?'b'+i+'_'+bins[i].indexOf(0):'c'+w);
        },
        solve(){bins=solution.map(bin=>bin.slice());selected=null;render();}
      };
    });
})();

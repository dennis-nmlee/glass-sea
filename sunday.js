/* Sunday in Kowloon. Slots are physical stops, in the same order as the 15 decisions.
   The guide or cover at each one stays there regardless of the route. */
const Sunday=(()=>{
 'use strict';
 const stops=['Clock tower','Noodle stall','Waffle counter','Café stall','Ferry shelter','Ticket window','Water stand','Map table','Fish stall','Bus stop','Pool entrance','School steps','Fruit stalls','Tea tables','Side lane'];
 const districts=[
  {name:'Market',places:[1,2,3,8,12],example:'The market needs shade over long lunch queues.'},
  {name:'Hillside',places:[5,9,10,11,14],example:'The hill needs people who can steer walkers past the gate.'},
  {name:'Ferry walk',places:[0,4,6,7,13],example:'Both groups use the ferry walk. Mix shade with people to keep them apart.'}
 ];
 function local(s,i){
  const area=districts[i],covers=area.places.filter(j=>s.forks[j]===0),guides=area.places.filter(j=>s.forks[j]===1);
  const c=covers.length,g=guides.length;
  return {...area,c,g,covers,guides,buffer:[c>=3,g>=3,Math.min(c,g)>=2][i]};
 }
 function roster(s){
  return '<div class="ss-roster">'+districts.map((d,i)=>{
    let {name,c,g,places,example}=local(s,i);
    return '<details><summary><b>'+name+'</b><span>'+c+' covered · '+g+' guided</span></summary><p class="small">'+example+'</p>'+
    places.map(j=>'<div class="ss-stop"><strong>'+stops[j]+'</strong><span>'+(s.forks[j]===0?'Cover':s.forks[j]===1?'Guide':'To come')+'</span></div>').join('')+'</details>';
  }).join('')+'</div>';
 }
 const clues=[
  [7,'The glass test','After we swapped sides, the bare half still got more dips. One insect made three of them. Count contacts and check the eggs separately.'],
  [14,'The cloth test','Two still blue covers, the same six people. More dips on the shiny cloth both times. A dull blue cover can give shade too.'],
  [24,'Benny’s map','The live map hides the pin. Friday’s screenshot still shows the gate. Families who saved it need a person or a sign before the turn.'],
  [28,'Two street cameras','Benny keeps his tea tables shaded until sunset, even when they’re empty. Market dips fell from eight to two. In the lane they went from one to seven. Check the street next door even when your own looks quiet.']
 ];
 function fieldBook(s,only=0){
  const other={16:'At the sixth customer the awning opens. At the next shop the same six can start it all over again.',27:'At the fair a fixed stand drew both groups to one spot. When the guide carried a wheel past the crowd, people followed.',29:'The boats arrive thirty minutes apart. A crowd needs twenty minutes to pass the corner. There’s shade along the ferry walk.'};
  if(other[only])return '<details class="ss-book"><summary>Check your field note</summary><p class="small">'+other[only]+'</p></details>';
  const items=clues.filter(([n])=>(!only||n===only)&&(s.tests?.[n]!==undefined||s.n>=n||s.n===31));
  if(!items.length)return '';
  return '<details class="ss-book"><summary>'+ (only?'Check your field note':'Field tests · '+items.length+' of 4')+'</summary>'+items.map(([n,title,text])=>'<h3>'+title+'</h3><p class="small">'+text+'</p>').join('')+'</details>';
 }
 // Each route has two independent, visible risks. Preparation can absorb a single incident.
 const calls=[[
  {title:'A place for lunch',art:'b2',note:16,
   line:'The stalls have promised to pay for lessons out of their lunch takings. The local families are here. The noodle seller has one till. The fruit stalls have a spare.',
   options:[['Take all orders at the noodles','One till keeps the money together.'],['Take orders at both ends','Send the fruit sellers half the meal tickets.']],
   best:1,yes:'Two short lines form. There’s room for a delivery trolley between them.',
   no:'The queue reaches the corner. A sixth person steps under the blue awning next door. It opens.'},
  {title:'The roof behind you',art:'r0',note:14,
   line:'At the market, Kit counts a single dip. In the lane by the gate, a second pane beyond the skylight flashes in the sun. Bo can send one last sheet of dull cloth.',
   options:[['Shade the glass in the side street','Use the view from the second camera.'],['Add another layer over the counter','Keep the cloth where Kit saw the dip.']],
   best:0,yes:'The patch of sky disappears from the glass. The next dragonfly flies straight over.',
   no:'The counter goes dark. On the other camera a tail touches the glass in the side street.'}
 ],[
  {title:'A picture from Friday',art:'p0',note:24,
   line:'Benny’s map now says “Kowloon City”. A boy shows you the gate on his father’s phone, right down to the chip in the paint. The picture says “Friday”. His father looks up the hill.',
   options:[['Walk ahead with a striped wheel','Turn towards the arches before the steps.'],['Text directions to the arches','Benny can add a note to the district map.']],
   best:0,yes:'The boy runs ahead to keep the paper wheel spinning. His father follows him under the arches.',
   no:'The father has already put his phone away. He follows the path in the picture up the hill.'},
  {title:'The empty tables',art:'r2',note:28,
   line:'The tables below the hill are empty, but their blue shade is still out. Kit can see a dragonfly circling. Mrs Chan will be back for tea. Bo has one piece of dull cloth.',
   options:[['Wait for the shade to roll in','Save the cloth for the next long queue.'],['Clip the cloth over the shade','Keep Mrs Chan’s seat cool all afternoon.']],
   best:1,yes:'The shine fades. Mrs Chan comes round the corner with a flask and two cups.',
   no:'Benny’s tea awning stays out until sunset. A dragonfly dips and three people stop for a photo by the steps.'}
 ],[
  {title:'Half an hour apart',art:'c0',note:29,
   line:'The first ferry reaches Kowloon at 12:10. The second is due at 12:40. It takes twenty minutes to reach Benny’s corner and twenty more to get everyone past it. Both groups want a photo together.',
   options:[['Hold the first group for a photo','Start both routes when the second boat arrives.'],['Send the first group ahead','Take two photos. Kit can join them later.']],
   best:1,yes:'The first group reaches the fork at 12:30, ten minutes before the next boat. Kit takes the first half of the picture.',
   no:'At 12:40 the second boat arrives. Everyone squeezes in for the photo. Now both groups want to leave at once.'},
  {title:'Which wheel to follow?',art:'g2',note:27,
   line:'A child waves a striped pinwheel. Two families put their maps away to follow it. The fork is right outside Benny’s stall. Sol has to show them which way to turn. She has two wheels.',
   options:[['Carry the wheels down different streets','Fai leads one group to the arches. Sol leads the other to lunch.'],['Make a photo spot at the fork','Tie both wheels above a sign with two arrows.']],
   best:0,yes:'The wheels head in opposite directions. The first families peel away from the queue.',
   no:'The wheels make a fine photo. The queue forms right under the sign and stays there long enough for both groups to join it.'}
 ]];
 function phase(s,k){
  let call=calls[s.plan][k];
  return {...call,good:s.moves[k]===call.best};
 }
 function ending(s){
  let i=s.plan;
  const backup=local(s,i).buffer;
  return 2*i+Number(Number(backup)+Number(phase(s,0).good)+Number(phase(s,1).good)>=2);
 }
 function position(s,i){
  const {c,g}=local(s,i);
  const noun=(n,a)=>n+' '+a+(n===1?'':'s');
  return [noun(c,'extra market cover')+'. Three shaded stalls can hold a queue while Bo deals with a problem.',
  noun(g,'guide')+' on the hill. Three can watch the turns while Fai deals with a crowd.',
  noun(c,'covered stop')+' and '+noun(g,'guide')+' on the ferry walk. With two of each, one group can wait in the shade while the other passes.'][i];
 }
 function support(s){
  const i=s.plan,zone=local(s,i),a=phase(s,0).good,b=phase(s,1).good;
  const site=j=>stops[j]?.toLowerCase();
  const c=site(zone.covers[0]),g=site(zone.guides[0]);
  if(a&&b)return [
   'Using two tills and shading the side street keeps the queue moving. Bo puts up her trial canopies again for lunch.',
   'The moving wheel leads families to the pool. The dull cloth keeps a second crowd from forming at the steps.',
   'The half-hour gap gives both groups room. The moving wheels keep them on separate streets.'][i];
  if(zone.buffer){
   if(!a&&!b)return [
    'The covered stalls take the first queue. While Bo is busy there, a second crowd gathers at the glass.',
    'The hill guides turn the first family back. While they are busy, the crowd at the tea tables spots an open gate.',
    'The guides find seats for one group. The photo queue blocks the way to the second stop.'][i];
   return [
    'The '+c+' takes in the waiting families. With three or more stalls under cover, Bo has time to '+(a?'pull a blind over the glass.':'open a second till.'),
    'The guide at the '+g+' calls the others. With three turns watched, Fai is free to '+(a?'close the tea awning and put up a parasol.':'walk the family back down.'),
    'The guide at the '+g+' finds space by the '+c+'. A second guide walks ahead while Sol '+(a?'moves the wheels apart.':'holds the second group for twenty minutes.')][i];
  }
  return [
   'There are too few covered stalls to hold the extra queue '+(a?'by the shiny glass.':'at the noodles.'),
   'There’s shade at the '+c+' but nobody to turn people back '+(a?'when visitors stop for photos.':'as families follow the old map.'),
   (zone.c<2?'There aren’t two shaded waiting areas.':'There aren’t enough guides for two waiting areas.')+' Sol can’t separate the groups '+(a?'at the photo stop.':'after they leave the landing together.')][i];
 }
 function survey(s){
  const i=s.plan,a=phase(s,0).good,b=phase(s,1).good,ok=ending(s)%2;
  // Fictional counts on two marked patches, each wiped clear before the timed watch.
  const after=ok?[[0,1],[1,0],[0,0]][i].slice():[[3,2],[1,3],[2,2]][i].slice();
  if(!b)after[1]++;if(!a)after[i===1?1:0]++;
  return after;
 }
 return {districts,stops,local,roster,fieldBook,phase,ending,position,support,survey};
})();

// A schematic of the last few streets, from the two fixed cameras.
function walkMap(s){
 const plan=s.plan, n=s.moves.length,split=plan===2;
 const count=(m,fn)=>Array.from({length:m},(_,i)=>fn(i)).join('');
 const start='M165 165L165 124', left='L89 124L89 76L35 76',right='L253 124L253 69L305 69';
 const first=plan===1?'L253 124L253 69L205 69':left;
 let chosen=n?Sunday.phase(s,n-1).good:true;
 const lane='L253 124L253 89L300 89L300 36';
 const lines=split?(n===1?[start+'L148 124']:[start+left,start+right]):[start+first];
 if(!chosen&&plan===0)lines.push(n===1?'M89 76L89 43L145 43':'M89 76L89 43L221 43L221 90L288 90');
 if(!chosen&&plan===1)lines.push(start+lane);
 if(!chosen&&plan===2)lines.splice(0,2,start+'L145 124',start+'L184 124');
 const people=(d,i)=>{
  const c=i?'#047875':'#d24324';
  return '<path d="'+d+'" fill="none" stroke="#fffef5" stroke-width="8" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="5 5" class="walk-path"/>'+
   count(4,k=>'<circle class="walker" style="offset-path:path(\''+d+'\');offset-distance:'+(97-k*9)+'%;animation-delay:'+(k*.24+i*.5)+'s;--to:'+(97-k*9)+'%" r="4.4" stroke="#fff" stroke-width="1.4" fill="'+c+'"/>');
 };
 return '<svg class="ss-map" viewBox="0 0 340 192" role="img" aria-label="'+plans[plan][0]+'. '+(chosen?'Walkers follow the route.':'A crowd gathers by '+['the side street','the gate','the fork'][plan]+'.')+'">'+
 '<rect fill="#e2efdc" width="340" height="192"/><path d="M0 0H340V51L289 32L257 58L223 47L199 21L157 42L113 20L68 36Z" fill="#91c5ae"/>'+
 '<path d="M0 161Q89 143 169 160T340 159V192H0Z" fill="#78c6d3"/>'+
 count(7,i=>'<path d="M'+i*56+' 182h28m-22-6h11" stroke="#def4f0" stroke-width="2"/>')+
 '<g fill="none" stroke="#fffcf1" stroke-width="15" stroke-linejoin="round"><path d="'+start+left+'M165 124'+right+'M89 76V43H221V90H300V38M133 43V122M197 90V161"/></g>'+
 '<g fill="#d3aa83" stroke="#f9e5ce">'+count(5,i=>'<path d="M'+(9+24*i)+' 88h17v22h-17Z" fill="'+(i===3?'#d3aa83':'#f8c091')+'"/>')+'</g>'+
 '<g transform="translate(198 54)"><path fill="#fffaf1" d="M0 24V5L24 -4L48 5V24Z"/>'+count(4,i=>'<path fill="#34828b" d="M'+(3+i*11)+' 24v-9a4 4 0 0 1 8 0v9Z"/>')+'<path stroke="#d2ac70" stroke-width="3" d="M-2 5H50"/></g>'+
 '<path d="M289 48H311M293 46V60M307 46V60" stroke="#063949" stroke-width="4"/>'+
 '<g fill="#006c72" stroke="#f9faf3" stroke-width="1.2">'+count(6,i=>'<circle cx="'+(274+(i%3)*23)+'" cy="'+(114+Math.floor(i/3)*21)+'" r="8"/>')+'</g>'+
 lines.map(people).join('')+
 '<g font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#0a3043"><rect x="6" y="46" width="69" height="23" fill="#fffdf3"/><text x="14" y="62">Market</text><rect x="268" y="14" width="60" height="23" fill="#fffdf3"/><text x="282" y="30">Gate</text><text x="185" y="110">Arches</text><rect x="116" y="161" width="98" height="24" fill="#0a3043"/><text x="128" y="178" fill="#fffdf3">Ferry walk</text><text x="14" y="144">Kowloon</text></g></svg>';
}
function eggSurvey(s){
 const after=Sunday.survey(s);
 return '<section class="ss-survey"><h3>Rani’s two cameras</h3><p class="small">New clusters of eggs on the same two dry roofs. Ten minutes each time. Fewer is better.</p>'+
 '<table><thead><tr><th>Sunday</th><th>11:40 am</th><th>1:40 pm</th></tr></thead><tbody>'+
 ['Market','Gate lane'].map((v,i)=>'<tr><th scope="row">'+v+'</th>'+[i?4:2,after[i]].map(x=>'<td><span>'+x+'</span><i aria-hidden="true">'+('●'.repeat(x))+'</i></td>').join('')+'</tr>').join('')+
 '</tbody></table><p class="small">'+(after[0]+after[1]===0?'Neither roof caught a fresh egg in the second watch.':after[0]+after[1]<6?'Fewer clusters across both roofs. There’s still work to do.':after[0]+after[1]===6?'Six clusters both times. A quiet corner can hide a busy one.':'More eggs landed on dry roofs this time.')+' Rani books the cameras for another week. “It’s only one Sunday.”</p></section>';
}

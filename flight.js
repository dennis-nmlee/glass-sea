// The Glass Sea • four small films. Coordinates are in a 930 × 600 viewfinder.
(() => {
  'use strict';
  const tau = 2 * Math.PI, {sin, cos, max, min, abs} = Math;
  const sat = x => min(1, max(0, x));
  const mix = (a, b, x) => a + x * (b - a);
  const ease = (x, a, b) => {
    const r = sat((x - a) / (b - a));
    return r * r * (3 - 2 * r);
  };
  const ink = '#102f42', teal = '#007b80', red = '#ef4728', milk = '#fffdf2',
    sun = '#ffe486', foam = '#e2faf7';
  const paths = new Map();
  function path(s) {
    if (!paths.has(s)) paths.set(s, new Path2D(s));
    return paths.get(s);
  }

  window.flight = function (canvas, scene, reduce = false, once = false, sound = null) {
    let c = canvas.getContext('2d', {alpha: false});
    if (!c) return () => {};
    const box = (x,y,w,h,v) => { c.fillStyle=v; c.fillRect(x,y,w,h); };
    const save = (x=0,y=0,a=0,w=1,h=w) => {
      c.save(); c.translate(x,y); if(a) c.rotate(a); if(w!==1||h!==1)c.scale(w,h);
    };
    const pop = () => c.restore();
    const grad = (x,y,u,v,...colors) => {
      const g=c.createLinearGradient(x,y,u,v);
      colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));
      return g;
    };
    function draw(p,f,s,w=1) {
      if(f) { c.fillStyle=f; c.fill(p); }
      if(s) { c.strokeStyle=s; c.lineWidth=w; c.stroke(p); }
    }
    const curve=(d,...style)=>draw(path(d),...style);
    function dot(x,y,rx,ry,f,s,w,r=0) {
      const p = new Path2D(); p.ellipse(x,y,rx,ry,r,0,tau); draw(p,f,s,w);
    }
    function poly(a,f,s,w) {
      const p=new Path2D(); p.moveTo(a[0],a[1]);
      for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);
      if(f) p.closePath(); draw(p,f,s,w);
    }
    const line=(a,s,w=1)=>poly(a,null,s,w);
    const localAlpha=a=>c.globalAlpha*=sat(a);
    let seed=1;
    const rnd=()=> (seed = (seed*16807)%2147483647)/2147483647;

    // Keep the architecture at device resolution but paint it only once.
    // A just-in-time layer is released when the scene exits or resizes.
    const layers = new Map();
    function still(name,fn) {
      if (!canvas.ownerDocument || reduce) return fn();
      let layer = layers.get(name);
      if (!layer) {
        const dest = c;
        layer = canvas.ownerDocument.createElement('canvas');
        layer.width = canvas.width;
        layer.height = canvas.height;
        c = layer.getContext('2d');
        if (!c) { c = dest; return fn(); }
        c.setTransform(dest.getTransform());
        c.lineCap = c.lineJoin = 'round';
        try { fn(); } finally { c = dest; }
        layers.set(name,layer);
      }
      c.save(); c.resetTransform(); c.drawImage(layer,0,0); c.restore();
    }
    function disposeLayers() {
      for (const layer of layers.values()) layer.width = layer.height = 1;
      layers.clear();
    }

    function flash(x,y,k) {
      if(k<.01) return;
      save(x,y,.1,k);curve('M-34 0Q-3 -2 0 -49Q2 -2 34 0Q2 2 0 49Q-3 2 -34 0',milk);
      pop();
    }

    // Each pair has a narrower forewing and a broader hindwing, with a
    // separate downstroke, coloured pterostigma and translucent radial veins.
    const fore='M0 0C10 -28 9 -68 12 -115C14 -184 18 -288 53 -292C81 -294 84 -203 61 -122C42 -57 15 -24 8 0Z';
    const hind='M-4 0C-25 -11 -53 -15 -79 -44C-131 -103 -170 -238 -137 -250C-105 -261 -67 -165 -40 -107C-15 -54 -8 -20 0 -6Z';
    function wing(back,k,detail) {
      save(0,0,0,1,k);
      const outline = back?hind:fore;
      const wash=grad(0,0,0,-255,'#ffa931df','#fff2a878','#c0f6f67c','#ffffffbc');
      curve(outline,wash,'#553930',detail?1.8:3);
      if(detail) {
        save(); c.clip(path(outline)); c.transform(1,0,back?.55:-.2,1,0,0);
        for(let i=0;i<21;i++){
          const y=-i*14; line([-76,y+22,-14,y,11,y-2,37,y-25,63,y-38],'#4e48459c',1);
        }
        for(let j=-4;j<=4;j++){
          let x=j*10;
          line([x*.4,0,x*1.2,-100,x,-165,x*.8,-242,x*.4,-281],'#6741378a',1.1);
        }
        pop();
      }
      if(back){
        curve('M-2 -8Q-69 -103 -133 -246M-9 -5Q-90 -52 -132 -241',null,'#78502c',1.6);
        curve('M-114 -233L-106 -219L-110 -216L-119 -231Z',ink);
        curve('M-6 -4L-48 -33L-70 -101L-39 -63Z','#fe9c118a');
      } else {
        curve('M4 0Q29 -114 28 -171T49 -289M6 0Q48 -100 64 -274',null,'#915129',1.6);
        curve('M29 -261L25 -243L30 -242L36 -261Z',ink);
        curve('M4 -12L28 -84L14 -65Z','#ffc43bbb');
      }
      pop();
    }
    // Anchor a local frame to the thorax. The abdomen tip lies at (-350,0).
    function darter(t,x,y,k,a,rest=0,phase=0,lite=false) {
      save(x,y,a,k);
      const beat=t*45+phase, detail=k>.36&&!lite;
      const down=mix(.25,.72,rest);
      if (!lite) {
        save(0,0,-.055);
        wing(true, mix(.65+.33*sin(beat+.95),.81,rest),detail);
        wing(false,mix(.64+.34*sin(beat),.82,rest),detail);
        pop();
        save(0,2,.08);
        wing(true,-(down+.29*(1-rest)*sin(beat+1.15)),detail);
        wing(false,-(down+.31*(1-rest)*sin(beat+.21)),detail); pop();
      } else {
        const q=.65+.25*sin(beat);
        dot(-70,-116*q,38,158*q,'#f7fcf7d9',ink,3,-.52);
        dot(23,-141*q,28,155*q,'#f7fcf7d9',ink,3,.15);
        dot(-64,60*q,33,126*q,'#ffffffa8',ink,3,.64);
        dot(35,68*q,28,115*q,'#ffffffb7',ink,3,-.32);
      }
      const shell=scene==='glare'?grad(0,-18,0,18,'#ffe49d','#fbb63f','#da861a','#865110'):grad(0,-18,0,18,'#ffcf50','#ff6223','#df2d13','#92222b');
      curve('M-26 -12Q-63 -16 -113 -11C-171 -10 -214 -17 -267 -14Q-313 -14 -343 -6L-343 6C-298 12 -268 17 -218 13L-101 11Q-46 16 -25 12Z',shell,'#7d2023',2.25);
      curve('M-333 -5Q-292 -13 -246 -11L-58 -7',null,'#ffd074',3);
      for(let dx=-56;dx>-340;dx-=38){
        line([dx-5,-11,dx,-6,dx,7,dx-4,11],'#a32418',3);
        box(dx+4,-8,11,3,'#fff399');
      }
      poly([-330,-8,-346,-5,-351,1,-344,6,-333,8],'#8f2421');
      if(!lite) {
        for(let j=0;j<3;j++){
          save((j-1)*19,6,mix(.34,-.06,rest));
          const bend=mix(27,57,rest);
          line([0,0,22-j*18,23,4-j*4,bend,12-j*4,bend+1],ink,3.5);
          pop();
        }
      }
      dot(-5,0,42,26,'#89291a',ink,1.8);
      dot(-3,-6,37,22,shell);
      curve('M-34 0Q-26 -25 -8 -19M-18 9Q-10 -11 4 -16M4 10Q6 -4 21 -11',null,'#ffb830',4);
      dot(40,0,24,30,'#7d2227',ink,2);
      dot(54,3,15,19,'#ffd46b');
      dot(45,-10,21,17,grad(44,-26,44,7,'#fa811b','#c72c11','#432635'),ink,2);
      dot(39,-19,8,4,'#fff9be'); dot(51,-16,4,3,'#fff');
      dot(45,15,18,11,'#c63317','#6f2b22',2);
      pop();
    }

    function cloud(x,y,k) {
      save(x,y,0,k);
      curve('M-177 0Q-163 -15 -128 -15Q-109 -50 -76 -39Q-58 -91 -6 -82Q28 -87 47 -46Q93 -66 110 -21Q148 -20 162 -5L207 0Z','#fffef4');
      curve('M-127 -8L-74 -15Q-41 -64 -3 -50Q25 -43 33 -24Q69 -39 82 -13L144 -7L63 -6L17 -10L-2 -1Z','#d6f4f5');
      box(-118,11,65,3,milk);box(38,6,99,3,milk);pop();
    }
    function sky(t) {
      box(-90,-150,1130,800,grad(0,-30,0,385,'#75cfec','#bbf5f7','#fffbcb'));
      dot(168,98,85,85,'#fffbe143'); dot(168,98,69,69,'#fffdeb');
      dot(168,98,64,64,'#ffed8e');
      cloud(2+42*sin(t*.2),180,1.08); cloud(808+68*sin(t*.095),135,1.6);
      cloud(487+60*sin(t*.17),115,.42);
      cloud(367+30*sin(t*.19),217,.8);
      poly([-100,365,-100,191,12,219,113,165,155,199,220,185,293,219,378,150,415,172,466,152,480,141,566,224,620,210,683,215,709,187,739,179,769,152,829,139,1030,212,1030,406], '#8eced1');
      poly([-70,354,-75,246,0,237,49,214,75,218,123,193,185,241,218,219,243,245,283,255,377,215,452,228,532,177,590,204,661,230,714,217,737,226,816,192,852,184,894,156,935,158,1020,174,1020,439], '#67b9b3');
      poly([397,266,532,177,487,219,464,215,440,253,414,247,302,345,186,353], '#4aa5a0');
      poly([-50,258,121,193,77,226,65,242,47,242,24,266,-45,291], '#a0d6b7');
      poly([757,282,893,156,847,220,833,214,770,296], '#a0d6b7');
    }
    function bird(x,y,w,t) {
      save(x,y,0,w);
      const h=13*sin(t*4);
      line([-24,h,-8,h*.4,0,4,9,h*.25,22,h+1],ink,2.8);
      pop();
    }

    function skyline() {
      seed=85;
      for(let j=0;j<2;j++) for(let x=-70;x<1020;){
        let w=12+rnd()*35,h=73+rnd()*(j?112:146),y=448-h;
        const panel=j?(rnd()<.5?'#f1f5db':'#d2eee8'):'#b5dbda';
        const shadow=j?'#4c9fac':'#81bfc1';
        box(x,y,w,h,panel);box(x+w*.57,y,w*.43,h,shadow);
        box(x+w*.14,y-7,w*.56,7,panel);
        for(let r=0;r<h-10;r+=9)box(x+2,y+6+r,w*.5,5,shadow);
        x+=w+6*rnd();
      }
      // The stepped, tapering crown of Two IFC.
      save(287,448);
      curve('M-41 0L-37 -294L-29 -332L-22 -342L-18 -339L-10 -346L-4 -342L4 -347L14 -341L20 -343L28 -334L32 -302L39 0Z',milk);
      curve('M-8 -336L11 -341L25 -333L31 -289L38 0H-39L-36 -295L-28 -329Z','#4297a9');
      curve('M-8 -336L11 -341L25 -333L31 -289L38 0H-8Z','#246f88');
      for(let j=-3;j<=3;j++) line([j*9,-1,j*8,-296,j*6.4,-341+abs(j)*2],'#d8fcf0',2.2);
      for(let j=0;j<11;j++) box(-34,-j*28-8,66,2,'#c2f3eec2'); pop();
      // Bank of China Tower with its triangular bracing.
      save(640,448);
      box(-27,-347,2,92,ink);box(-17,-347,2,92,ink);
      curve('M-42 0L-42 -288L-5 -254L-5 -201L33 -171L33 -117L63 -82V0Z','#247798',foam,4);
      curve('M-42 -288L-5 -254L-5 -201L-42 -168Z','#98d7dd');
      curve('M-5 -201L33 -171L33 -117L-5 -87Z','#82c4cf');
      curve('M-42 -168L-5 -87L-42 -49Z','#328da2');
      curve('M-42 -283L-5 -202L-42 -168L-5 -87L-42 -49M-5 -254V0M-5 -203L33 -117L-5 -87L33 -47M33 -119V0M33 -117L63 -82L33 -50',null,milk,4.5);
      pop();
      save(458,448);
      box(-25,-229,55,225,'#317e8d');
      poly([-24,-229,-6,-257,9,-257,28,-229],'#aee1e8');
      line([2,-280,2,-235],ink,2);
      for(let j=-220;j<0;j+=8) box(-27,j,57,3,foam); pop();
      for(let x=-80;x<1040;){
        const w=22+rnd()*55,h=37+rnd()*65,y=448-h;
        box(x,y,w,h,milk);box(x+w*.62,y,w*.38,h,'#5698a3');
        for(let j=0;j<h-10;j+=9)box(x+3,y+5+j,w*.55,5,'#337889');
        box(x-4,y-4,w+7,5,rnd()<.2?red:milk);
        x+=w+3;
      }
      box(-100,442,1140,7,ink);
    }
    function ripples(t,y,warm=false) {
      seed=24;
      for(let j=0;j<122;j++) {
        const u=rnd()*1050-75,v=rnd()*(620-y)+y,vel=rnd()*1.2+.8,
          d=(.5+.48*sin(u+t*vel))*rnd()*65;
        box(u+sin(t*vel+v)*11,v,d+6,1+rnd()*3,j%4===0?
          (warm?'#08596440':'#06526c40'):(warm?'#f2ffbe75':'#ffffff99'));
      }
    }
    function harbor(t) {
      box(-70,449,1130,220,grad(0,449,0,660,'#84e1dc','#2fb7c3','#007c93'));
      ripples(t,451);
      save(509+106*sin(.117*t)-20*cos(.13*t),513+1.9*sin(t*2),.016*cos(t*2));
      poly([-188,11,34,17,101,9],milk);
      curve('M-96 -8H88L73 10H-76Z','#135c54',ink,2);
      curve('M-86 -28H79L88 -8H-94ZM-74 -30L-62 -46H57L71 -30Z',milk,ink,1.6);
      for(let j=-73;j<77;j+=15) box(j,-25,10,10,ink);
      for(let j=-52;j<60;j+=15) box(j,-43,10,9,ink);
      box(-3,-67,2,20,ink);box(-3,-67,19,10,red);box(-79,-31,158,4,'#16684f');
      pop();
      for(let j=0;j<5;j++)flash(150+j*37,462+(j*31)%120,.45*sin(t*2.35+j*2));
    }
    function reed(x,y,k,a) {
      save(x,y,a,k);
      curve('M1 -3Q-6 50 5 109Q36 234 -24 340L-9 356Q54 225 14 107Q0 45 5 -3Z','#197c63');
      curve('M17 223Q-48 114 -172 101Q-95 132 17 223Z','#11775f');
      curve('M17 221Q-36 123 -172 101Q-71 130 17 221Z','#9cc95a');
      curve('M16 184Q43 63 166 51Q64 106 16 184Z','#3ba475');
      curve('M16 184Q43 63 166 51Q70 82 16 184Z','#c8da6e');
      curve('M1 -4Q-29 14 -8 91Q13 109 16 83Q17 49 1 -4Z','#b44d2a');
      curve('M1 -4Q-23 15 -7 93L-4 31L8 74Z','#eba236');
      line([1,-4,-4,9,-1,29],'#efe36e',3);
      pop();
    }
    function firstFlight(t) {
      const leave=ease(t,1.7,2.55), travel=ease(t,2.5,4.6), far=ease(t,4.85,7.85);
      const zoom=1+.25*(1-far), blend=ease(t,1.6,6.3);
      save(465,300,0,zoom);c.translate(-465,-300+42*(1-blend));
      sky(t);skyline();harbor(t);
      bird(296+74*sin(t*.17),147+12*cos(t),.72,t);
      bird(334+74*sin(t*.17),126+8*cos(t),.51,t+.21);
      pop();
      box(0,0,930,600,'rgba(233,253,241,'+(.54*(1-blend))+')');
      const rx=529+7*sin(t*1.1)-536*blend,ry=345+198*blend;
      reed(rx-391,ry+112,1.6,-.22+.03*sin(t));
      reed(rx+331,ry+72,1.1,.34+.01*sin(t));
      reed(rx,ry,1.27,-.085+.047*sin(t));
      const k=1-.32*leave-.35*travel-.132*far;
      const x=rx+524*blend+40*leave-83*travel+212*far+far*(45*sin(t*1.33)+14*cos(t*2.2));
      const y=ry-62-153*leave-166*travel+42*far+leave*(12*cos(t*2.6)+7*sin(t*4));
      const a=.07-.25*leave+.24*travel-.09*far+sin(t*3)*(.025+.05*leave);
      darter(t,x,y,k,a,1-ease(t,1.28,1.89));
    }

    function vents(x,y,k) {
      save(x,y,0,k);
      poly([0,0,164,0,109,43,-55,43],'#71929a73');
      box(0,-98,118,100,'#fbf7d9');box(118,-98,52,100,'#6ca7aa');
      poly([0,-98,35,-130,207,-130,170,-98],milk);
      poly([170,-98,207,-130,207,-24,170,2],'#578c99');
      for(let j=0;j<10;j++)box(125,-87+j*8,38,4,ink);
      dot(60,-48,44,44,'#5d97a7',milk,4); dot(60,-48,30,30,'#1e6575');
      for(let j=0;j<5;j++) dot(60,-48,39,6,'#cbfaf0',null,0,j*.65);
      dot(60,-48,9,9,ink);box(8,-93,26,7,red);pop();
    }
    function roof(t) {
      save(0,-242);sky(t);skyline();pop();
      box(0,189,930,411,grad(0,191,0,590,'#fdf4dd','#d7e6dd'));
      for(let j=-4;j<6;j++)line([465+j*123,189,465+j*228,600],'#96bdc2',2);
      for(let j of [228,289,376,482,591]) box(0,j,930,2,'#adc9c6');
      box(0,165,930,39,'#8cc0c1');box(0,159,930,9,milk);
      line([0,209,210,209,292,139,486,139,518,194,739,194,763,196],'#6998a1',15);
      line([0,205,210,205,292,135,486,135,518,190,739,190,763,192],foam,8);
      vents(729,233,.85);vents(858,237,.83);vents(-20,222,.7);
      const black='M157 247L728 247L838 487H54Z';
      poly([60,470,840,487,786,548,-16,548],'#72a4a8');
      for(const x of [76,781]) {box(x,491,38,35,ink);box(x+9,492,28,29,'#327d88');}
      poly([53,482,836,482,837,513,54,513],ink);
      save();c.clip(path(black));
      box(46,243,810,246,grad(0,222,0,487,'#123449','#126285','#3687a3'));
      save(23,546,.006,1,-.63);localAlpha(.55);
      cloud(195+31*sin(t*.13),259,1.28);cloud(659+64*sin(t*.25),361,1.19);pop();
      dot(653,414,32,17,'#ffeca9');dot(653,414,48,26,'#fffeb332');
      poly([98,497,287,247,351,247,167,497],'#ecfaff16');
      poly([178,497,355,247,387,247,207,497],'#ecfaff22');
      poly([528,497,657,247,750,247,649,497],'#ecfaff12');
      pop();
      curve(black,null,ink,8);
      curve('M153 247L50 489H841L732 247Z',null,'#e7ece7',5);
      line([293,248,267,485],ink,6);line([297,248,271,485],foam,1.3);
      line([609,248,636,485],ink,6);line([613,248,640,485],foam,1.3);
      box(386,494,138,12,'#ffaf31');
      for(let j=0;j<8;j++)line([393+j*17,504,401+j*17,496],ink,5);
      flash(653,412,.28+.13*cos(t*2.8));
      flash(728,245,.54+.21*cos(t*3));
      flash(271,486,.53+.46*cos(t*1.9));
    }

    const lowered=(t,initial,second) => {
      const dip=q=>ease(q,0,.6)-ease(q,.76,1.42);
      return dip(t-initial)+dip(t-second);
    };
    // Maintain geometric contact with the pane throughout the dip.
    function glareScene(t) {
      const u=ease(t,3.5,7.7), k=mix(2.9,1,u), touch=lowered(t,.62,2.19);
      save(465,300,0,k); c.translate(-457-8*u,-315+15*u);
      roof(t);
      const scale=.382-.045*u,a=-.166-.365*touch+.05*(1-touch)*sin(t*2);
      const x=486+9*sin(t*3)+u*(124+45*sin(1.9*t)),
        y=363+350*scale*sin(a)-(1-touch)*(49+5*sin(t*3)+68*u);
      save(); c.clip(path('M157 247L728 247L838 487H54Z'));
      save(0,726,0,1,-1);localAlpha(.48);darter(t,x,y,scale,a);pop();
      pop();
      darter(t,x,y,scale,a);pop();
    }
    function lotus(x,y,k,a=0,bloom=false) {
      save(x,y,a,k);
      dot(0,5,57,20,'#00594c7c');
      curve('M-56 0C-48 -32 53 -26 59 -2Q58 10 31 15L2 2L18 18Q-52 25 -56 0Z',grad(0,-15,0,18,'#c9d969','#6fb956','#47924c'),'#256d56',1.8);
      curve('M0 0L40 -6M-2 1L-32 -11M-3 3L-21 12M0 -2L4 -15',null,'#ebed90',1.7);
      dot(-21,-7,5,2,milk);dot(-12,-9,2,1,milk);
      if(bloom){
        for(let j=0;j<9;j++){
          save(0,-3,(j%2?-1:1)*j*.164,j<5?1:.91);
          curve('M0 0Q-25 -19 0 -47Q24 -16 0 0Z',j<3?'#f67b62':'#fffce8','#f3ab79',1.3);
          pop();
        }
        dot(0,-10,12,5,'#ffc42a');
      }
      pop();
    }
    function koi(x,y,k,t) {
      save(x,y,0,k,k*.76);
      save(-47,0,.35*sin(t*4));curve('M0 0Q-22 -29 -53 -10L-34 -3L-55 10Q-25 23 0 0Z','#feeb97');pop();
      curve('M-61 0Q-10 -22 34 -14Q68 0 34 15Q-10 21 -61 0Z',milk);
      dot(20,-6,13,11,red);dot(-18,4,15,8,red);
      dot(36,-10,3,3,ink);dot(36,10,3,3,ink);pop();
    }
    function embankment() {
      save(0,-253);sky(0);skyline();pop();
      poly([0,158,90,106,148,122,207,126,276,149,416,118,502,82,585,73,712,127,854,89,930,80,930,219,0,219],'#269080');
      seed=217;
      for(let j=0;j<90;j++){
        const x=rnd()*930,y=146+59*rnd(),k=17+26*rnd();
        dot(x,y,k,k,j%3===0?'#66b96a':j%3===1?'#2a975b':'#13775e');
      }
      // Small footbridge and the far bank.
      save(647,208);
      curve('M-232 0Q-25 -199 205 0H166Q-16 -135 -192 0Z','#fff2c7');
      curve('M-232 0Q-25 -199 205 0',null,red,9);
      curve('M-232 -22Q-25 -221 205 -22',null,red,6);
      for(let j=0;j<=10;j++) {
        const x=-232+j*43.7,y=-398*(j/10)*(1-j/10);
        box(x-3,y-31,6,39,'#b03721');dot(x,y-33,5,5,sun);
      }
      pop();
      for(let j=0;j<32;j++){
        const x=rnd()<.5?rnd()*434:838+rnd()*100;
        dot(x,197,47,13,j%3===0?'#36605a':'#33744f');
      }
      box(0,207,930,412,grad(0,208,0,618,'#2c947e','#84d9b7','#268f89','#145d67'));
      save(647,206,0,1,-.73);localAlpha(.54);
      curve('M-232 0Q-25 -199 205 0H166Q-16 -135 -192 0Z','#e6ebad');
      curve('M-232 0Q-25 -199 205 0',null,'#947044',12);pop();
    }
    function pondScene(t) {
      still('bank',embankment);
      save();localAlpha(.51);
      koi(113+82*t%1270-165,464+32*sin(t*1.03),1.22,t);
      koi(966-((t*46)%1250),375-37*sin(t*1.39),-.96,t*.97);
      pop(); ripples(t,209,true);
      seed=342;
      for(let j=0;j<32;j++){
        let x=rnd()*1015-54,y=236+rnd()*97;
        if(x>290&&x<627&&y>260)continue;
        lotus(x,y,.35+.4*rnd(),.02*sin(j+t),j%4===1);
      }
      for(let j=0;j<6;j++) flash(540+j*61,321+(j*29)%80,.36*sin(3*j+2*t));
      const touch=lowered(t,2.5,4.6),u=ease(t,0,2.4),v=ease(t,5.92,8.7);
      const k=.53-.095*u-.103*v, a=-.12-.389*touch+.05*(1-touch)*cos(t*3);
      const x=-55+603*u+163*v+23*v*cos(t*1.4),
        y=398+350*k*sin(a)-(1-touch)*(163-66*u+83*v+16*cos(t*2.6));
      const cx=548-350*.435*cos(-.509);
      for(const start of [3.1,5.2]){
        const q=t-start;
        if(q<0||q>3.5) continue;
        for(let j=0;j<3;j++){
          const w=q*.36-j*.12;
          if(w<=0||w>=1)continue;
          save();localAlpha(1-w);
          dot(cx,398,153*w,51*w,null,'#12695e',5);
          dot(cx,396,153*w,51*w,null,milk,3);pop();
        }
      }
      const dx=220+134*sin(t*.72),dy=145+32*cos(t*1.42);
      const ox=895-73*sin(t*.97),oy=158+46*cos(t*1.22);
      darter(t,dx,dy,.182,-.14,0,.53,true);
      save(ox,oy,0,-1,1);darter(t,0,0,.15,.13,0,1.7,true);pop();
      save();localAlpha(.19);dot(x-55,399,95,15,ink);pop();
      darter(t,x,y,k,a);
      lotus(216,434,1.04,.053*cos(t),true);lotus(127,460,.9);lotus(112,398,.76);
      lotus(778,475,1.7,.05*sin(t*.6),true);lotus(917,491,1.7);lotus(650,517,1.15);
      lotus(465,577,1.32,.02*sin(t*.54));lotus(697,591,1.64,0);lotus(906,558,1.22);
      reed(22,211,1.48,-.072+.028*cos(t*.83));reed(129,343,.97,.11+.04*sin(t));
      reed(880,339,1.34,-.118+.019*sin(t));reed(928,222,.95,.2+.03*cos(t));
      lotus(254,589,1.62,.043*cos(t),true);lotus(116,584,1.55,0);
    }

    // Parallel projection of the district, with u across the street,
    // v along it, and z above the paving. Draw roofs in street order.
    const pt=(u,v,z=0)=>[465+.825*(u-v),300+.54*(u+v)-z];
    const edge=(u,v,z,q,w,h,col,b=1)=>line([...pt(u,v,z),...pt(q,w,h)],col,b);
    function plane(u,v,z,w,d,color,outline,weight) {
      poly([...pt(u,v,z),...pt(u+w,v,z),...pt(u+w,v+d,z),...pt(u,v+d,z)],color,outline,weight);
    }
    function block(u,v,z,w,d,h,a,b,top) {
      poly([...pt(u+w,v,z),...pt(u+w,v+d,z),...pt(u+w,v+d,z+h),...pt(u+w,v,z+h)],a);
      poly([...pt(u,v+d,z),...pt(u+w,v+d,z),...pt(u+w,v+d,z+h),...pt(u,v+d,z+h)],b);
      plane(u,v,z+h,w,d,top);
    }
    function apartment(u,v,w,d,h,i) {
      const wall=['#f6db9d','#b3cfc5','#fdf8d6','#e9906b','#f6f0de'][i%5];
      block(u,v,0,w,d,h,'#48828e',wall,milk);
      for(let z=22;z<h-19;z+=27) {
        for(let y=12;y<d-9;y+=28) {
          edge(u+w,v+y,z,u+w,v+y+16,z,ink,10);
          edge(u+w,v+y,z+7,u+w,v+y+16,z+7,foam,1.6);
          if((z+y+i)%5===2) block(u+w,v+y,z-10,6,12,7,'#54919c','#bfd7da',milk);
        }
        for(let x=10;x<w-15;x+=30) {
          edge(u+x,v+d,z,u+x+19,v+d,z,'#19617c',11);
          edge(u+x,v+d,z-6,u+x+19,v+d,z-6,milk,1.7);
        }
      }
      block(u-2,v-2,h,w+4,d+4,6,'#2e697b','#f0e6b4',milk);
      plane(u+9,v+9,h+6,w-18,d-18,'#cedbcd');
      if(i%3===0) {
        plane(u+20,v+24,h+7,w-41,41,'#5cabb6');
        plane(u+24,v+28,h+7,w-49,32,'#8edee5');
        plane(u+41,v+31,h+7,29,4,milk);
      } else {
        block(u+15,v+17,h+6,51,42,28,'#4b8593','#fff3c6',milk);
        for(let j=0;j<3;j++) {
          const y=v+21+16*j;
          block(u+w-42,y,h+6,22,14,12,'#4d93a2','#c6d8d4',milk);
          dot(...pt(u+w-30,y+7,h+19),6,3.5,ink);
        }
      }
      edge(u+17,v+d-15,h+6,u+17,v+d-15,h+54,ink,2.2);
      edge(u+4,v+d-15,h+49,u+30,v+d-15,h+49,ink,2);
      if(i%2===0) {
        for(let j=0;j<4;j++) {
          const [x,y]=pt(u+w-15,v+d-15-j*14,h+15);
          dot(x,y,11,10,'#207e61');dot(x-2,y-3,9,7,'#9abc5c');
        }
      }
    }
    function street() {
      box(0,0,930,600,'#75b3b4');
      plane(-700,-980,0,1400,1960,'#c3d2bf');
      plane(-137,-990,0,283,1980,'#fff9e3');
      plane(92,-960,0,64,1920,'#659298');
      for(let i=-15;i<16;i++)plane(122,i*45,0,2,23,milk);
      for(let y=-640;y<660;y+=128) {
        plane(-108,y,0,185,2,'#b8cebf');
        for(let x=-76;x<70;x+=36)plane(x,y,0,2,128,'#d0dbca');
      }
      for(let i=0;i<7;i++)plane(94+i*9,96,0,4,39,sun);
      for(let i=0;i<8;i++) {
        if(i!==4)apartment(-340,-326+i*170,203,157,131+(i*51)%119,i);
      }
      edge(-86,-719,63,-86,725,63,ink,5);
      for(let j=-5;j<=5;j++){
        const v=120*j;
        edge(-86,v,0,-86,v,65,ink,4.5);
        edge(-90,v,0,-90,v,65,milk,2);
      }
    }
    function foreground() {
      for(let j=0;j<10;j++){
        const y=-812+j*163;
        if(j%4!==1)apartment(185,y,203,154,68+(j*37)%85,j+4);
      }
    }
    function chainScene(t) {
      still('street',street);
      // The people carry no cues. Their shadows show the shade spreading.
      seed=7;
      for(let j=0;j<106;j++){
        const u=-114+rnd()*195,v=((1200+rnd()*1024+((j%2)*2-1)*t*14)%1024+1024)%1024-512;
        const [x,y]=pt(u,v);
        dot(x-4,y,7,3,'#4d65774f');line([x,y-4,x,y-12],j%4===0?red:j%3===0?teal:'#d5a13d',7);
        dot(x,y-16,4,4,ink);
      }
      for(let j=0;j<4;j++) {
        const v=((j*327+62*t)%1310)-659, u=130;
        block(u,v,0,21,46,12,'#ae3934',red,red);block(u+2,v+9,12,17,29,9,ink,ink,milk);
      }
      for(let j=0;j<10;j++){
        const v=480-j*120,s=ease(t,.18+j*.645,1.27+j*.645),u=-86,w=4+155*s;
        plane(u-28,v+26,1,w,117,'#17415567');
        plane(u,v,66,w,117,j%2?'#0a405b':'#0a354e',ink,1.5);
        plane(u+w*.04,v+2,66,w*.4,112,'#11536a');
        if(s>.03) {
          plane(u+w*.04,v+2,66,w*.09,111,'#1a7586');
          plane(u+w*.1,v+24,66,w*.89,7,'#74d7ec56');
          plane(u+w*.1,v+35,66,w*.89,3,'#74d7ec45');
        }
        edge(u+w,v,66,u+w,v+117,66,'#a1f9ff',3);
        edge(u,v+119,66,u+w,v+119,66,milk,2.6);
        if(s>0&&s<1)flash(...pt(u+w,v+59,67),sin(Math.PI*s)*.78);
      }
      still('foreground',foreground);
      // Larger foreground fliers pick up the shape made by the canopies.
      for(let i=0;i<13;i++) {
        if(t<1.4+1.16*i)continue;
        const u=-9+52*sin(t*2.1+i*4.7),v=640-((t-1.4-1.16*i)*149)%2247;
        const [x,y]=pt(u,v,82+6*sin(t*4.3+i*1.14));
        if(x<-40||x>1040||y<-85||y>639)continue;
        darter(t,x,y,.19+.04*(i%3),-.55+.28*sin(i*3.2+t*2.1),0,i*3.1,true);
      }
    }

    // End scenes
    const films = {wing:firstFlight,glare:glareScene,chain:chainScene,pond:pondScene};
    const paint = films[scene] || firstFlight;
    let raf=0,prev=-Infinity,elapsed=0,stopped=false;
    // Use the animation clock so a skipped film cannot leave sounds behind.
    const cues=({wing:[[1.44,'wing',.71],[3.6,'wing',.39]],
     glare:[[1.22,'glass',.81],[2.79,'glass',.61]],
     chain:[[.42,'cloth',.8],[2.34,'cloth',.55],[4.97,'cloth',.42],[6.65,'wing',.52]],
     pond:[[.58,'wing',.42],[3.1,'water',.87],[5.2,'water',.73]]})[scene]||[];
    let nextSound=0;
    function render(t) {
      const {width:w,height:h}=canvas;
      const m=max(w/930,h/600);
      c.setTransform(m,0,0,m,(w-930*m)/2,(h-600*m)/2);
      c.lineCap=c.lineJoin='round';
      paint(t);
    }
    function resize() {
      const ratio=min(window.devicePixelRatio||1,3,1440/max(1,canvas.clientWidth));
      const w=max(1,Math.round(canvas.clientWidth*ratio));
      const h=max(1,Math.round(canvas.clientHeight*ratio));
      if(canvas.width!==w || canvas.height!==h)disposeLayers();
      if(canvas.width!==w)canvas.width=w;
      if(canvas.height!==h)canvas.height=h;
      if(!stopped)render(elapsed);
    }
    function frame(ms) {
      if(stopped)return;
      const dt=ms-prev;
      if(dt>=1000/32) {
        if(Number.isFinite(dt))elapsed+=min(dt,120)*.001;
        prev=ms;render(elapsed);
        while(nextSound<cues.length&&elapsed>=cues[nextSound][0]){
          const [,name,level]=cues[nextSound++];
          if(sound)sound(name,level,nextSound%2===0 ? .93 : 1);
        }
        if(once&&elapsed>=10)return;
      }
      raf=requestAnimationFrame(frame);
    }
    if(reduce) elapsed=({wing:0,glare:6.19,chain:7.2,pond:3.64})[scene]||0;
    resize();
    const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(resize);
    if(observer)observer.observe(canvas);
    else window.addEventListener('resize',resize);
    if(!reduce)raf=requestAnimationFrame(frame);
    return () => {
      stopped=true;
      disposeLayers();
      if(observer)observer.disconnect();else window.removeEventListener('resize',resize);
      cancelAnimationFrame(raf);
    };
  };
})();

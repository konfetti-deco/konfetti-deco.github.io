/* ===== xmas.js — New Year and Christmas decor: greenery arches, ceiling canopy, swag garland, wreaths, LED wreath.
   One element type 'xmas' with kinds. Every part is a switch with its own colour: greenery, poinsettias, glowing lights,
   baubles, bows and ribbons, pinecones, icicles. The same plan (E.xmasPlan) gives the counts that are drawn and the
   counts that go into the estimate, so the picture and the list of materials cannot disagree. ===== */

D.XKIND = {arch:'Арка из зелени',canopy:'Навес под потолком',swag:'Гирлянда-провис',wreath:'Венок',led:'Светодиодный венок',ball:'Ёлочный шар',balls:'Набор ёлочных шаров',bow:'Бант',beads:'Бусы'};
D.XORN = {ball:1,balls:1,bow:1,beads:1};   // ornaments: placed by themselves, on a garland, an arch or a wreath
D.XGR = {pine:'Хвоя',mix:'Хвоя и эвкалипт',frost:'Заснеженная',none:'Без зелени'};
D.XGR_C = {pine:'#2F5A3E',mix:'#2F5A3E',frost:'#8FA39C',none:'#2F5A3E'};          // greenery colour when none is chosen
D.XLIGHT = {warm:['Тёплый белый','#FFD27A'],cold:['Холодный белый','#EAF4FF'],multi:['Разноцветная',''],gold:['Золотая','#FFB547'],red:['Красная','#FF4A4A'],blue:['Синяя','#5AA8FF']};
D.XMULTI = ['#FF5A5A','#FFD24A','#5AD06A','#5AA8FF','#FF8AD8'];
D.XLD = {1:'Редко',2:'Обычно',3:'Густо'};
D.XBS = {40:'4 см',60:'6 см',80:'8 см',100:'10 см',120:'12 см',150:'15 см',200:'20 см'};
D.XBSN = function(d){var b=80,bd=1e9;Object.keys(D.XBS).forEach(function(k){var v=Math.abs(+k-d);if(v<bd){bd=v;b=+k}});return b};   // nearest size on sale, for the price
D.XFIN = {gloss:'Глянцевый',matte:'Матовый',mirror:'Зеркальный',glitter:'С блёстками'};
D.XRT = {satin:'Атлас',velvet:'Бархат'};                     // ribbon of a bow
D.XTL = {.6:'Короткие',1:'Обычные',1.6:'Длинные'};           // tails of a bow, × the usual length
D.XBD = {8:'8 мм',10:'10 мм',14:'14 мм',20:'20 мм',30:'30 мм'}; // bead diameter
E.xFree = function(el){return !(el.kind==='wreath'||el.kind==='led'||el.kind==='ball'||el.kind==='bow')};   // width and height set apart
E.xBowS = function(el){return el.w/1.2};                      // the bow's own scale: loops span 1.2 of it
/* beads: swags between hanging points, several strands one under another; each swag sampled, its bead count from its length */
E.xBeadArcs = function(el){var ns=el.ns||1,nl=el.nl||1,bd=el.bd||10,w=el.w,h=el.h,top=bd/2+2,out=[];
  for(var j=0;j<ns;j++){var sag=Math.max(bd,(h-bd-4)*(ns===1?1:.55+.45*(j+1)/ns));
    for(var k=0;k<nl;k++){var x0=bd/2+(w-bd)*k/nl,x1=bd/2+(w-bd)*(k+1)/nl,P=[],L=0;
      for(var i=0;i<=48;i++){var u=i/48,x=x0+(x1-x0)*u,y=top+sag*4*u*(1-u);if(i)L+=Math.hypot(x-P[i-1][0],y-P[i-1][1]);P.push([x,y])}
      out.push({pts:P,len:L,n:Math.floor(L/(bd*1.05))+1})}}
  return out};
D.XBALLC = [['#B3122E','Красный'],['#7A1022','Бордо'],['#D4AF37','Золото'],['#C4C8CF','Серебро'],['#E8D3A9','Шампань'],['#F4F4F2','Белый'],['#1E3F2E','Изумруд'],['#1E2B63','Синий'],['#E7A1B6','Розовый'],['#1B1F1D','Чёрный']];
D.XHEX = /^#[0-9a-fA-F]{6}$/;

/* ---------- geometry: the centre line of the greenery band, sampled every ~20 mm, in the element's own box (y down) ---------- */
E.xT = function(el){   // band thickness, mm
  if(el.kind==='wreath')return Math.round(el.w*(el.tp||26)/100);
  if(el.kind==='led')return Math.round(el.w*.2);
  return el.t||350};
E.xSegs = function(el){return Math.max(1,Math.round(el.w/1300))};   // canopy and swag: spans between hanging points
E.xSag = function(el){var t=E.xT(el);return el.kind==='swag'?Math.max(0,el.h-t):Math.min(220,el.w/E.xSegs(el)*.12)};
E.xPath = function(el){
  var w=el.w,h=el.h,t=E.xT(el),P=[],i,n;
  if(el.kind==='wreath'||el.kind==='led'){var R=w/2-t/2;n=Math.max(48,Math.round(Math.PI*2*R/20));for(i=0;i<=n;i++){var a=i/n*Math.PI*2-Math.PI/2;P.push([w/2+Math.cos(a)*R,h/2+Math.sin(a)*R])}return {pts:P,closed:true}}
  if(el.kind==='arch'){var x0=t/2,x1=w-t/2,top=t/2,rx=(x1-x0)/2,ry;
    if(el.shape==='rect'){var cr=Math.min(t*.6,rx);ry=cr;
      var hb2=h-t*.3;for(i=0;i<=20;i++)P.push([x0,hb2-(hb2-top-cr)*i/20]);
      for(i=1;i<=8;i++){var a2=Math.PI-i/8*Math.PI/2;P.push([x0+cr+Math.cos(a2)*cr,top+cr-Math.sin(a2)*cr])}
      n=Math.max(2,Math.round((x1-x0-2*cr)/20));for(i=1;i<=n;i++)P.push([x0+cr+(x1-x0-2*cr)*i/n,top]);
      for(i=1;i<=8;i++){var a3=Math.PI/2-i/8*Math.PI/2;P.push([x1-cr+Math.cos(a3)*cr,top+cr-Math.sin(a3)*cr])}
      for(i=1;i<=20;i++)P.push([x1,top+cr+(hb2-top-cr)*i/20])}
    else{ry=Math.min(rx,Math.max(40,h-top-10));var yc=top+ry,hb=h-t*.3;   // the legs stop short of the floor by the round end of the band
      n=Math.max(2,Math.round((hb-yc)/20));for(i=0;i<=n;i++)P.push([x0,hb-(hb-yc)*i/n]);
      n=Math.max(24,Math.round(Math.PI*(rx+ry)/2/20));for(i=1;i<n;i++){var a4=Math.PI-i/n*Math.PI;P.push([w/2+Math.cos(a4)*rx,yc-Math.sin(a4)*ry])}
      n=Math.max(2,Math.round((hb-yc)/20));for(i=0;i<=n;i++)P.push([x1,yc+(hb-yc)*i/n])}
    return {pts:P,closed:false}}
  // canopy and swag: a festoon hung at k+1 points along the top
  var k=E.xSegs(el),sag=E.xSag(el),xa=t*.3,xb=w-t*.3,yt=t/2;
  n=Math.max(8,Math.round((xb-xa)/20));for(i=0;i<=n;i++){var u=i/n*k,f=u-Math.floor(u);if(i===n)f=0;P.push([xa+(xb-xa)*i/n,yt+sag*4*f*(1-f)])}
  return {pts:P,closed:false};
};
E.xLen = function(P){var L=0;for(var i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L};
/* hanging points of a canopy or swag, x in the box */
E.xHangs = function(el){var k=E.xSegs(el),t=E.xT(el),xa=t*.3,xb=el.w-t*.3,o=[];for(var i=0;i<=k;i++)o.push(xa+(xb-xa)*i/k);return o};

/* ---------- what an element is made of: one plan for the picture and the estimate ---------- */
E.xmasPlan = function(el){
  var bf=D.XFIN[el.bf]?el.bf:'gloss',bc=D.XHEX.test(el.bc||'')?el.bc.toUpperCase():'#B3122E',bc2=D.XHEX.test(el.bc2||'')?el.bc2.toUpperCase():bc;
  var orn=function(o){['flowers','cones','icicles','ribbons','bows','garl','ledLen','euca','hooks','strands'].forEach(function(k){if(o[k]===undefined)o[k]=0});o.orn=true;return o};
  if(el.kind==='bow')return orn({orn:true,set:[],balls:0,len:0,dots:0,lights:false,bows:1});
  if(el.kind==='beads'){var arcs=E.xBeadArcs(el);return orn({orn:true,set:[],balls:0,dots:0,lights:false,arcs:arcs,beadN:arcs.reduce(function(a,c){return a+c.n},0),len:arcs.reduce(function(a,c){return a+c.len},0)/1000})}
  if(el.kind==='ball')return orn({set:[{d:el.w,c:bc,f:bf}],balls:1,len:0,dots:0,lights:false});
  if(el.kind==='balls'){var n=Math.max(2,Math.min(30,Math.round(+el.bn||7))),big=+el.bs||100,set=[];
    for(var i=0;i<n;i++)set.push({d:Math.round(big*[1,.8,.6,.8,.6,1,.6][i%7]),c:i%2?bc2:bc,f:bf});   // a few large, more medium and small
    return orn({set:set,balls:n,len:0,dots:0,lights:false})}
  var g=E.xPath(el),Lmm=E.xLen(g.pts),L=Lmm/1000,t=E.xT(el),k=el.kind,gr=k==='led'?'none':(D.XGR[el.gr]?el.gr:'pine'),q={len:L,t:t,gr:gr};
  q.rf=Math.max(45,Math.min(125,t*.4));                                   // poinsettia head radius, mm
  q.rows=k==='wreath'||t<380?1:2;
  q.flowers=el.fl&&gr!=='none'?(+el.fn>0?Math.min(400,Math.round(+el.fn)):Math.max(1,Math.round(Lmm/(q.rf*2.6)*q.rows))):0;
  q.br=(D.XBS[el.bs]&&+el.bs<=150?+el.bs:80)/2;
  q.strands=k==='canopy'?Math.max(3,Math.round(el.w/230)):0;              // things hanging down from a canopy
  q.ribbons=k==='canopy'&&el.bw?Math.round(q.strands/3):0;
  var autoB=k==='canopy'?q.strands-q.ribbons:k==='wreath'?Math.max(3,Math.round(L*9)):k==='led'?0:Math.max(2,Math.round(L*5*(t/350)));
  q.balls=el.bl&&k!=='led'?(+el.bn>0?Math.min(400,Math.round(+el.bn)):autoB):0;
  if(k==='canopy'&&el.bl&&+el.bn>0)q.strands=q.balls+q.ribbons;
  q.bows=!el.bw||k==='led'?0:k==='wreath'?1:k==='arch'?3:k==='swag'?E.xSegs(el)+1:0;
  q.cones=el.cn&&gr!=='none'?Math.max(2,Math.round(L*(k==='wreath'?6:4))):0;
  q.icicles=el.ic?Math.max(3,Math.round(L*(k==='wreath'?7:5))):0;
  var lf=[1,1.6,2.4][(D.XLD[el.ltd]?+el.ltd:2)-1];
  q.lights=!!(el.lt||k==='led');
  q.ledLen=k==='led'||!q.lights?0:Math.round(L*lf*Math.max(1,t/300)*10)/10;     // running metres of LED string wound through the greenery
  q.dots=!q.lights?0:k==='led'?Math.round(Math.PI*el.w/1000*[60,100,150][(D.XLD[el.ltd]?+el.ltd:2)-1]):Math.round(q.ledLen*10);   // one bulb every 10 cm of string
  q.garl=k==='wreath'||k==='led'||gr==='none'?0:Math.ceil(L*Math.max(1,Math.round(t/300))/1.8-1e-9);   // 1.8 m garlands, one layer per 30 cm of thickness
  q.euca=gr==='mix'?Math.max(2,Math.round(L*(k==='wreath'?4:3))):0;
  q.hooks=k==='canopy'||k==='swag'?E.xSegs(el)+1:k==='wreath'||k==='led'?1:0;
  q.set=[];for(var bi=0;bi<q.balls;bi++)q.set.push({d:q.br*2,c:bi%2?bc2:bc,f:bf});
  return q;
};

/* ---------- picture ---------- */
SC.xPt = function(P,cum,s){var L=cum[cum.length-1];s=Math.max(0,Math.min(L,s));var a=0,b=cum.length-1;while(b-a>1){var m=(a+b)>>1;if(cum[m]<s)a=m;else b=m}
  var t=(s-cum[a])/((cum[b]-cum[a])||1),p=P[a],r=P[b],dx=r[0]-p[0],dy=r[1]-p[1],ln=Math.hypot(dx,dy)||1;return {x:p[0]+dx*t,y:p[1]+dy*t,tx:dx/ln,ty:dy/ln,nx:-dy/ln,ny:dx/ln}};
SC.xCum = function(P){var c=[0];for(var i=1;i<P.length;i++)c.push(c[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return c};
/* the greenery: a dark core along the band, then fir sprigs in three shades; cached, it depends only on shape and colour */
SC.xGreens = function(el,q,R0){
  var key='xg'+el.id+'|'+el.kind+'|'+el.shape+'|'+el.w+'|'+el.h+'|'+q.t+'|'+q.gr+'|'+(el.gc||'');if(SC._cache[key])return SC._cache[key];
  var g=E.xPath(el),P=g.pts,cum=SC.xCum(P),L=cum[cum.length-1],t=q.t,R=SC.rng(SC.hash(el.id)+21),gc=D.XHEX.test(el.gc||'')?el.gc:D.XGR_C[q.gr],frost=q.gr==='frost';
  var sh=[SC.dark(gc,.4),SC.dark(gc,.16),gc,SC.lite(gc,frost?.35:.2)],buck=['','','',''],tips='',euca='',stems='',r1=function(v){return Math.round(v)};
  var cd='M'+P.map(function(p){return r1(p[0])+','+r1(p[1])}).join(' L')+(g.closed?' Z':''),cc=frost?SC.mix(gc,'#DDE5E2',.25):SC.dark(gc,.5);
  var core='<path d="'+cd+'" fill="none" stroke="'+cc+'" stroke-width="'+r1(t*.5)+'" stroke-linecap="'+(g.closed?'round':'butt')+'" stroke-linejoin="round"/>';
  var ls0=Math.max(50,Math.min(170,t*.42)),N=Math.min(2000,Math.max(60,Math.round(L*t/(ls0*ls0*.22))));
  for(var i=0;i<N;i++){
    var p=SC.xPt(P,cum,R()*L),off=(R()+R()-1)*t*.42,x=p.x+p.nx*off,y=p.y+p.ny*off;
    var dir=(R()<.5?-1:1),ang=Math.atan2(p.ty,p.tx)+(dir<0?Math.PI:0)+(R()-.5)*2.2+(off/t)*.9,ca=Math.cos(ang),sa=Math.sin(ang),ls=ls0*(.6+R()*.6),b=Math.min(3,Math.floor(i/N*2.2+R()*1.9));   // later sprigs lie on top and are lighter
    stems+='M'+r1(x)+','+r1(y)+' l'+r1(ca*ls)+','+r1(sa*ls);
    var nn=7,nd='';
    for(var j=1;j<=nn;j++){var f=j/(nn+1),sx=x+ca*ls*f,sy=y+sa*ls*f,nl=ls*.3*(1-f*.55);
      for(var sd=-1;sd<=1;sd+=2){var a=ang+sd*.95,ex=sx+Math.cos(a)*nl,ey=sy+Math.sin(a)*nl;nd+='M'+r1(sx)+','+r1(sy)+' L'+r1(ex)+','+r1(ey);if(frost&&R()<.55)tips+='M'+r1(sx+(ex-sx)*.55)+','+r1(sy+(ey-sy)*.55)+' L'+r1(ex)+','+r1(ey)}}
    buck[b]+=nd;
    if(q.gr==='mix'&&i%5===0){var ea=ang+(R()-.5),el2=ls*.9;euca+='<path d="M'+r1(x)+','+r1(y)+' l'+r1(Math.cos(ea)*el2)+','+r1(Math.sin(ea)*el2)+'" stroke="#6F8A7C" stroke-width="5" fill="none"/>';
      for(var e=1;e<=4;e++){var ef=e/4.6,ex2=x+Math.cos(ea)*el2*ef+Math.cos(ea+(e%2?1.4:-1.4))*ls*.12,ey2=y+Math.sin(ea)*el2*ef+Math.sin(ea+(e%2?1.4:-1.4))*ls*.12;euca+='<circle cx="'+r1(ex2)+'" cy="'+r1(ey2)+'" r="'+r1(ls*.14)+'" fill="'+(e%2?'#93AC9E':'#A7BEB1')+'"/>'}}
  }
  var nw=Math.max(4,Math.min(10,ls0*.065));
  var s=core+'<path d="'+stems+'" stroke="'+SC.dark(gc,.55)+'" stroke-width="'+r1(nw*.9)+'" fill="none"/>'+sh.map(function(c,k){return '<path d="'+buck[k]+'" stroke="'+c+'" stroke-width="'+r1(nw)+'" stroke-linecap="round" fill="none"/>'}).join('')+euca+
    (tips?'<path d="'+tips+'" stroke="#F4F7F6" stroke-opacity=".9" stroke-width="'+r1(nw*1.15)+'" stroke-linecap="round" fill="none"/>':'');
  return SC._cache[key]=s;
};
SC.xBow = function(x,y,S,c,flip,tl,velvet){
  var d=SC.dark(c,velvet?.38:.28),l=SC.lite(c,velvet?.08:.25),f=function(v){return Math.round(v*S*10)/10},T='translate('+Math.round(x)+' '+Math.round(y)+')'+(flip?' scale(1,-1)':'');
  var loop=function(m){return 'M0,0 C'+f(m*.12)+','+f(-.5)+' '+f(m*.6)+','+f(-.5)+' '+f(m*.56)+','+f(-.1)+' C'+f(m*.53)+','+f(.22)+' '+f(m*.18)+','+f(.16)+' 0,0 Z'};
  var tail=function(m){return 'M'+f(m*.03)+','+f(.04)+' C'+f(m*.12)+','+f(.3)+' '+f(m*.2)+','+f(.55)+' '+f(m*.34)+','+f(.86)+' L'+f(m*.22)+','+f(.78)+' L'+f(m*.17)+','+f(.9)+' C'+f(m*.07)+','+f(.6)+' '+f(m*.0)+','+f(.32)+' '+f(-m*.04)+','+f(.06)+' Z'};
  return '<g transform="'+T+'"><g'+(tl&&tl!==1?' transform="scale(1,'+tl+')"':'')+'><path d="'+tail(-1)+'" fill="'+d+'"/><path d="'+tail(1)+'" fill="'+c+'"/></g><path d="'+loop(-1)+'" fill="'+c+'"/><path d="'+loop(1)+'" fill="'+c+'"/>'+
    '<path d="M0,0 C'+f(-.2)+','+f(-.22)+' '+f(-.42)+','+f(-.2)+' '+f(-.44)+','+f(-.04)+'" fill="none" stroke="'+d+'" stroke-width="'+f(.05)+'"/><path d="M0,0 C'+f(.2)+','+f(-.22)+' '+f(.42)+','+f(-.2)+' '+f(.44)+','+f(-.04)+'" fill="none" stroke="'+d+'" stroke-width="'+f(.05)+'"/>'+
    '<path d="M'+f(-.5)+','+f(-.1)+' C'+f(-.46)+','+f(-.3)+' '+f(-.25)+','+f(-.34)+' '+f(-.12)+','+f(-.24)+'" fill="none" stroke="'+l+'" stroke-opacity=".7" stroke-width="'+f(.03)+'"/>'+
    '<rect x="'+f(-.09)+'" y="'+f(-.1)+'" width="'+f(.18)+'" height="'+f(.2)+'" rx="'+f(.05)+'" fill="'+d+'"/><rect x="'+f(-.06)+'" y="'+f(-.08)+'" width="'+f(.1)+'" height="'+f(.08)+'" rx="'+f(.03)+'" fill="'+l+'" opacity=".5"/></g>'};
SC.xFlower = function(x,y,r,c,rot){
  var d=SC.dark(c,.25),l=SC.lite(c,.18),o='<g transform="translate('+Math.round(x)+' '+Math.round(y)+') rotate('+Math.round(rot)+')">',pet=function(len,wd,a,col){
    return '<path d="M0,0 C'+Math.round(len*.3)+','+Math.round(-wd)+' '+Math.round(len*.75)+','+Math.round(-wd*.7)+' '+Math.round(len)+',0 C'+Math.round(len*.75)+','+Math.round(wd*.7)+' '+Math.round(len*.3)+','+Math.round(wd)+' 0,0 Z" fill="'+col+'" stroke="'+SC.dark(col,.3)+'" stroke-width="'+Math.max(1,Math.round(r*.015))+'" transform="rotate('+Math.round(a)+')"/>'};
  for(var i=0;i<6;i++)o+=pet(r,r*.27,i*60,d);
  for(i=0;i<6;i++)o+=pet(r*.92,r*.27,i*60+30,c);
  for(i=0;i<5;i++)o+=pet(r*.58,r*.2,i*72+12,l);
  for(i=0;i<7;i++){var a=i/7*Math.PI*2;o+='<circle cx="'+Math.round(Math.cos(a)*r*.11)+'" cy="'+Math.round(Math.sin(a)*r*.11)+'" r="'+Math.max(3,Math.round(r*.06))+'" fill="'+(i%2?'#C9B53A':'#7E9A33')+'"/>'}
  return o+'</g>'};
SC.xCone = function(x,y,r,a,frost){var r1=Math.round;
  var o='<g transform="translate('+r1(x)+' '+r1(y)+') rotate('+r1(a)+')"><ellipse cx="0" cy="0" rx="'+r1(r*.58)+'" ry="'+r1(r)+'" fill="#4A2F1A"/>',sw=Math.max(1,r1(r*.035));
  for(var row=0;row<6;row++){var yy=-r*.82+row*r*.32,half=r*.58*Math.sqrt(Math.max(.08,1-Math.pow(yy/r,2))),n=row%2?3:2,sc=half*2/(n+.4);   // overlapping scales, staggered row by row
    for(var j=0;j<n;j++){var cx=-half+sc*(j+.7)-(row%2?sc*.2:0);o+='<path d="M'+r1(cx-sc*.5)+','+r1(yy)+' Q'+r1(cx)+','+r1(yy+r*.34)+' '+r1(cx+sc*.5)+','+r1(yy)+' Z" fill="'+(row%2?'#8C6239':'#7A5331')+'" stroke="#3A2312" stroke-width="'+sw+'"/>'+
      (frost?'<ellipse cx="'+r1(cx)+'" cy="'+r1(yy+r*.12)+'" rx="'+r1(sc*.22)+'" ry="'+r1(r*.06)+'" fill="#F6F8F8"/>':'')}}
  return o+'</g>'};
SC.xIcicle = function(x,y,len,wd){var r1=Math.round;
  return '<path d="M'+r1(x-wd/2)+','+r1(y)+' Q'+r1(x-wd*.3)+','+r1(y+len*.5)+' '+r1(x)+','+r1(y+len)+' Q'+r1(x+wd*.3)+','+r1(y+len*.5)+' '+r1(x+wd/2)+','+r1(y)+' Z" fill="#E8F3F8" fill-opacity=".88" stroke="#A9C6D6" stroke-width="2"/>'+
    '<path d="M'+r1(x-wd*.12)+','+r1(y+len*.08)+' L'+r1(x-wd*.04)+','+r1(y+len*.7)+'" stroke="#fff" stroke-width="'+Math.max(2,r1(wd*.14))+'" stroke-linecap="round" opacity=".9"/>'};
/* a bauble: c colour, f finish. ctx.bgrad gives the glossy fill (and the chrome one), ctx.def a gradient of our own */
SC.xBall = function(x,y,r,c,f,ctx,seed){var r1=Math.round,o='',fill,hl=.55;
  if(f==='mirror'){fill=ctx.bgrad(c,'chrome');hl=.95}
  else if(f==='matte'||f==='glitter'){fill=ctx.def?ctx.def('xm'+c.replace('#',''),function(id){return '<radialGradient id="'+id+'" cx=".4" cy=".36" r=".75"><stop offset="0" stop-color="'+SC.lite(c,.16)+'"/><stop offset=".6" stop-color="'+c+'"/><stop offset="1" stop-color="'+SC.dark(c,.25)+'"/></radialGradient>'}):c;hl=f==='matte'?.16:0}
  else fill=ctx.bgrad(c);
  o+='<circle cx="'+r1(x)+'" cy="'+r1(y)+'" r="'+r1(r)+'" fill="'+fill+'"/>';
  if(f==='glitter'){var R=SC.rng((seed|0)+r1(x*7+y*13)),n=Math.max(14,Math.min(70,r1(r/2.2))),sp='',sp2='';
    for(var i=0;i<n;i++){var a=R()*6.283,d=Math.sqrt(R())*r*.92,px=r1(x+Math.cos(a)*d),py=r1(y+Math.sin(a)*d),pr=Math.max(1,r1(r*(.025+R()*.03)));if(i%3)sp+='<circle cx="'+px+'" cy="'+py+'" r="'+pr+'"/>';else sp2+='<circle cx="'+px+'" cy="'+py+'" r="'+pr+'"/>'}
    o+='<g fill="'+SC.lite(c,.55)+'" opacity=".85">'+sp+'</g><g fill="#fff">'+sp2+'</g>'}
  if(f==='mirror')o+='<path d="M'+r1(x-r*.62)+','+r1(y+r*.1)+' A'+r1(r*.66)+','+r1(r*.66)+' 0 0 1 '+r1(x-r*.05)+','+r1(y-r*.62)+'" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="'+Math.max(2,r1(r*.07))+'" stroke-linecap="round"/>';
  var cap=SC.lum(c)>.7?'#A9AEB6':'#B89A4E';
  o+='<rect x="'+r1(x-r*.2)+'" y="'+r1(y-r*1.16)+'" width="'+r1(r*.4)+'" height="'+r1(r*.26)+'" rx="'+Math.max(1,r1(r*.05))+'" fill="'+cap+'"/>';
  if(hl)o+='<ellipse cx="'+r1(x-r*.34)+'" cy="'+r1(y-r*.36)+'" rx="'+r1(r*.22)+'" ry="'+r1(r*.13)+'" fill="#fff" opacity="'+hl+'" transform="rotate(-35 '+r1(x-r*.34)+' '+r1(y-r*.36)+')"/>';
  return o};
/* a ribbon hanging from (x,y): a twisting band with a swallow-tail end */
SC.xRibbon = function(x,y,len,wd,c,ph){
  var n=Math.max(6,Math.round(len/60)),L=[],Rr=[],r1=Math.round;
  for(var i=0;i<=n;i++){var u=i/n,cx=x+Math.sin(u*5+ph)*wd*.6,yy=y+u*len,hw=wd/2*(.3+.7*Math.abs(Math.cos(u*4+ph)));L.push(r1(cx-hw)+','+r1(yy));Rr.unshift(r1(cx+hw)+','+r1(yy))}
  var ex=x+Math.sin(5+ph)*wd*.6,ey=y+len;
  return '<path d="M'+L.join(' L')+' L'+r1(ex-wd*.45)+','+r1(ey+wd*.7)+' L'+r1(ex)+','+r1(ey+wd*.25)+' L'+r1(ex+wd*.45)+','+r1(ey+wd*.7)+' L'+Rr.join(' L')+' Z" fill="'+c+'" stroke="'+SC.dark(c,.3)+'" stroke-width="3"/>'};

/* the element. ctx: bgrad(colour) for glossy balls, uid for the shared glow filter */
SC.xmas = function(el,ctx){
  if(D.XORN[el.kind])return SC.xOrn(el,ctx);
  var q=E.xmasPlan(el),k=el.kind,g=E.xPath(el),P=g.pts,cum=SC.xCum(P),L=cum[cum.length-1],t=q.t,R=SC.rng(SC.hash(el.id)+5),r1=Math.round;
  var gc=D.XHEX.test(el.gc||'')?el.gc:D.XGR_C[q.gr],bc=D.XHEX.test(el.bc||'')?el.bc:'#B3122E',bc2=D.XHEX.test(el.bc2||'')?el.bc2:bc,rib=D.XHEX.test(el.rib||'')?el.rib:'#B3122E',flc=D.XHEX.test(el.flc||'')?el.flc:'#B3122E';
  var back='',s='',front='',lights='';
  // canopy: what hangs down goes behind the greenery
  if(k==='canopy'&&q.strands){var hs=E.xHangs(el),sag=E.xSag(el),bi=0,ri=0,rset={};
    for(var j=0;j<q.ribbons;j++)rset[Math.min(q.strands-1,Math.round((j+.5)*q.strands/q.ribbons-.5))]=1;   // distinct while ribbons ≤ strands
    for(var i=0;i<q.strands;i++){var xs=t*.4+(el.w-t*.8)*(i+.5)/q.strands+(R()-.5)*60,uu=(xs-hs[0])/((hs[hs.length-1]-hs[0])||1)*E.xSegs(el),ff=uu-Math.floor(uu),ys=t/2+sag*4*ff*(1-ff),isR=!!rset[i];
      var len=Math.max(t*.4,(el.h-ys-q.br*2-20)*(.35+.65*R()));
      if(isR){back+=SC.xRibbon(xs,ys,Math.max(t*.5,el.h-ys-60)*(.55+.45*R()),Math.max(40,Math.min(80,el.w/60)),rib,R()*6);ri++;q.ribM+=(el.h-ys)/1000}
      else{back+='<path d="M'+r1(xs)+','+r1(ys)+' L'+r1(xs)+','+r1(ys+len)+'" stroke="#8C7A55" stroke-width="3"/>'+SC.xBall(xs,ys+len+q.br,q.br,q.set[bi].c,q.set[bi].f,ctx,bi);bi++}}}
  if(q.gr!=='none')s+=SC.xGreens(el,q);
  if(k==='led'){   // wire rings wound with lights
    var Rm=el.w/2-t/2;for(var wi=0;wi<4;wi++){var rr=Rm-t*.38+wi*t*.25;s+='<circle cx="'+r1(el.w/2)+'" cy="'+r1(el.h/2)+'" r="'+r1(rr)+'" fill="none" stroke="#7A5A30" stroke-width="'+Math.max(3,r1(el.w/220))+'"/>'}
    var sp='';for(var si=0;si<=240;si++){var aa=si/240*Math.PI*2,rw=Rm+Math.sin(si*.9)*t*.4;sp+=(si?' L':'M')+r1(el.w/2+Math.cos(aa)*rw)+','+r1(el.h/2+Math.sin(aa)*rw)}
    s+='<path d="'+sp+'" fill="none" stroke="#8C6A3A" stroke-width="'+Math.max(2,r1(el.w/300))+'"/>'}
  // pinecones and poinsettias on the band
  for(var ci=0;ci<q.cones;ci++){var pc=SC.xPt(P,cum,(ci+.5+(R()-.5)*.6)/q.cones*L),co=(R()-.5)*t*.5;s+=SC.xCone(pc.x+pc.nx*co,pc.y+pc.ny*co,Math.max(22,Math.min(45,t*.16)),R()*360,q.gr==='frost')}
  var fl=[];for(var fi=0;fi<q.flowers;fi++){var row=q.rows>1?fi%q.rows:0,pf=SC.xPt(P,cum,(fi+.5)/q.flowers*L+(R()-.5)*q.rf*.4),fo=q.rows>1?(row?1:-1)*t*.2:(R()-.5)*t*.15;fl.push({x:pf.x+pf.nx*fo,y:pf.y+pf.ny*fo,r:q.rf*(.85+R()*.3),a:R()*60})}
  fl.sort(function(a,b){return a.r-b.r}).forEach(function(f){s+=SC.xFlower(f.x,f.y,f.r,flc,f.a)});
  if(k!=='canopy'&&q.balls){for(var b=0;b<q.balls;b++){var pb=SC.xPt(P,cum,(b+.5)/q.balls*L+(R()-.5)*L/q.balls*.5),bo=(R()-.5)*t*.55;s+=SC.xBall(pb.x+pb.nx*bo,pb.y+pb.ny*bo,q.br,q.set[b].c,q.set[b].f,ctx,b)}}
  // icicles hang from the lower edge of the band, where it runs roughly level
  if(q.icicles){var cand=[],all=[];for(var ii=0;ii<240;ii++){var pi=SC.xPt(P,cum,(ii+.5)/240*L),sd=pi.ny>=0?1:-1;pi.sd=sd;all.push(pi);
      if(pi.ny*sd>=.55&&!((k==='wreath'||k==='led')&&pi.y<el.h/2))cand.push(pi)}
    if(!cand.length)cand=all;
    for(var ij=0;ij<q.icicles;ij++){var pc2=cand[Math.min(cand.length-1,Math.floor((ij+.5)/q.icicles*cand.length))],ix=pc2.x+pc2.nx*pc2.sd*t*.32,iy=pc2.y+pc2.ny*pc2.sd*t*.32;
      front+=SC.xIcicle(ix,iy,Math.max(50,t*.45)*(.6+R()*.6),Math.max(14,t*.07))}}
  // bows
  if(q.bows){var bsz=k==='wreath'?el.w*.34:Math.max(220,Math.min(520,t*1.15));
    if(k==='wreath'){var by=el.bpos==='top'?t*.35:el.h-t*.45;front+=SC.xBow(el.w/2,by,bsz,rib)}
    else if(k==='arch'){var top=SC.xPt(P,cum,L/2);front+=SC.xBow(top.x,top.y,bsz,rib);var yc2=el.shape==='rect'?t:Math.min(el.h*.45,t/2+(el.w-t)/2);
      front+=SC.xBow(t/2,yc2+bsz*.1,bsz*.8,rib)+SC.xBow(el.w-t/2,yc2+bsz*.1,bsz*.8,rib)}
    else E.xHangs(el).forEach(function(hx){front+=SC.xBow(hx,t*.45,bsz*.85,rib)})}
  // lights: soft glow under a bright bulb
  if(q.dots){var lc=D.XLIGHT[el.ltc]?el.ltc:'warm',glow='',core='',lr=k==='led'?Math.max(5,el.w/140):9;
    for(var di=0;di<q.dots;di++){var pd=SC.xPt(P,cum,(di+R())/q.dots*L),dof=(R()+R()-1)*t*(k==='led'?.48:.42),dx=pd.x+pd.nx*dof,dy=pd.y+pd.ny*dof,c=lc==='multi'?D.XMULTI[di%5]:D.XLIGHT[lc][1];
      glow+='<circle cx="'+r1(dx)+'" cy="'+r1(dy)+'" r="'+r1(lr*3.2)+'" fill="'+c+'"/>';core+='<circle cx="'+r1(dx)+'" cy="'+r1(dy)+'" r="'+r1(lr)+'" fill="'+SC.lite(c,.7)+'"/>'}
    lights='<g filter="url(#'+ctx.uid+'-xglow)" opacity=".75">'+glow+'</g>'+core}
  return back+'<g filter="url(#'+ctx.uid+'-sh2)">'+s+'</g>'+lights+front;
};

/* a single bauble (on a thread when ln > 0) or a heap of them */
SC.xOrn = function(el,ctx){var q=E.xmasPlan(el),r1=Math.round,o='';
  if(el.kind==='bow'){var S=E.xBowS(el);return '<g filter="url(#'+ctx.uid+'-sh2)">'+SC.xBow(el.w/2,S*.52,S,D.XHEX.test(el.rib||'')?el.rib:'#B3122E',false,+el.tl||1,el.rt==='velvet')+'</g>'}
  if(el.kind==='beads'){var bc=D.XHEX.test(el.bc||'')?el.bc:'#D4AF37',bf=D.XFIN[el.bf]?el.bf:'mirror',br=(el.bd||10)/2,fill=bf==='mirror'?ctx.bgrad(bc,'chrome'):bf==='gloss'?ctx.bgrad(bc):(ctx.def?ctx.def('xm'+bc.replace('#',''),function(id){return '<radialGradient id="'+id+'" cx=".4" cy=".36" r=".75"><stop offset="0" stop-color="'+SC.lite(bc,.16)+'"/><stop offset=".6" stop-color="'+bc+'"/><stop offset="1" stop-color="'+SC.dark(bc,.25)+'"/></radialGradient>'}):bc),dots='';
    q.arcs.forEach(function(a){var cum=SC.xCum(a.pts),step=a.len/Math.max(1,a.n-1);for(var i=0;i<a.n;i++){var p=SC.xPt(a.pts,cum,i*step);dots+='<circle cx="'+r1(p.x)+'" cy="'+r1(p.y)+'" r="'+Math.max(1,Math.round(br*10)/10)+'"/>'}});
    return '<g filter="url(#'+ctx.uid+'-sh2)"><g fill="'+fill+'" data-beads="'+q.beadN+'">'+dots+'</g></g>'}
  if(el.kind==='ball'){var d=el.w,r=d/2,ln=+el.ln||0,cy=ln+d*.12+r,b=q.set[0];
    o+='<path d="M'+r1(r)+',0 L'+r1(r)+','+r1(ln+d*.03)+'" stroke="#C9A857" stroke-width="'+Math.max(2,r1(d*.02))+'" fill="none"/><ellipse cx="'+r1(r)+'" cy="'+r1(ln+d*.03)+'" rx="'+r1(d*.04)+'" ry="'+r1(d*.035)+'" fill="none" stroke="#B89A4E" stroke-width="'+Math.max(1,r1(d*.015))+'"/>';
    return '<g filter="url(#'+ctx.uid+'-sh2)">'+o+SC.xBall(r,cy,r*.97,b.c,b.f,ctx,1)+'</g>'}
  var air=el.y>0,key='xo'+el.id+'|'+el.w+'|'+el.h+'|'+(air?1:0)+'|'+q.set.map(function(b){return b.d}).join(','),lay=SC._cache[key];
  if(!lay){var R=SC.rng(SC.hash(el.id)+9),w=el.w,h=el.h,pl=[];   // tight bunch: round its middle in the air, a heap with a flat bottom on the floor
    q.set.map(function(b,i){return {i:i,r:b.d/2*.97}}).sort(function(a,b){return b.r-a.r}).forEach(function(it){var r=it.r,best=null,bs=-1e9;
      for(var t=0;t<60;t++){var x=r+R()*Math.max(1,w-2*r),y=r+R()*Math.max(1,h-2*r),ov=0;
        for(var k=0;k<pl.length;k++){var dd=(r+pl[k].r)*.9-Math.hypot(x-pl[k].x,y-pl[k].y);if(dd>0)ov+=dd}
        var ax=w/2,ay=air?h/2:h-r,sc=-ov*8-Math.hypot((x-ax)*(air?1:.8),(y-ay)*(air?1.3:1));if(sc>bs){bs=sc;best={x:x,y:y,r:r,i:it.i}}}
      pl.push(best)});
    lay=SC._cache[key]=pl.sort(function(a,b){return a.y-b.y})}
  lay.forEach(function(p){var b=q.set[p.i];o+=SC.xBall(p.x,p.y,p.r,b.c,b.f,ctx,p.i)});
  return '<g filter="url(#'+ctx.uid+'-sh2)">'+o+'</g>'};
/* an ornament lies on what it overlaps: an arch, a garland or a wreath in front of the wall comes behind it */
M.ornZ = function(S,el){if(el.type!=='xmas'||!D.XORN[el.kind])return;var Z=E.zMap(S),z=isFinite(el.z)&&el.z!==null?+el.z:(Z[el.id]||0),top=-1;
  S.els.forEach(function(e){if(e===el||E.isBg(e)||e.hide||(e.type==='xmas'&&D.XORN[e.kind])||!(e.type==='xmas'||e.type==='garland'||e.type==='flora'||e.type==='cluster'||e.type==='drape'||e.type==='pic'||e.type==='sym'||e.type==='text'))return;
    if(Math.min(el.x+el.w,e.x+e.w)>Math.max(el.x,e.x)&&Math.min(el.y+el.h,e.y+e.h)>Math.max(el.y,e.y))top=Math.max(top,Z[e.id]||0)});
  if(top>=z)el.z=Math.min(E.ZMAX,top+1)};

/* ---------- model ---------- */
M.xmasFit = function(el){
  if(!D.XKIND[el.kind])el.kind='wreath';var k=el.kind;
  if(D.XORN[k]){['t','tp','shape','gr','gc','lt','ltc','ltd','fl','flc','fn','bw','bpos','cn','ic'].concat(k==='bow'?[]:['rib','rt','tl']).forEach(function(f){delete el[f]});
    if(!D.XFIN[el.bf])el.bf=k==='beads'?'mirror':'gloss';if(el.bc!==undefined&&!D.XHEX.test(el.bc))delete el.bc;if(el.bc2!==undefined&&!D.XHEX.test(el.bc2))delete el.bc2;
    if(k==='bow'){['bf','bc','bc2','bs','bn','ln','ns','nl','bd'].forEach(function(f){delete el[f]});el.rib=D.XHEX.test(el.rib||'')?el.rib:'#B3122E';if(!D.XRT[el.rt])el.rt='satin';el.tl=D.XTL[el.tl]?+el.tl:1;
      el.w=Math.max(80,Math.min(1500,Math.round(+el.w||300)));el.h=Math.round(el.w/1.2*(.52+.92*el.tl));return el}
    if(k==='beads'){['bc2','bs','bn','ln'].forEach(function(f){delete el[f]});el.bd=D.XBD[el.bd]?+el.bd:10;el.ns=Math.max(1,Math.min(3,Math.round(+el.ns||1)));el.nl=Math.max(1,Math.min(6,Math.round(+el.nl||1)));
      if(!el.bf||!D.XFIN[el.bf])el.bf='mirror';el.w=Math.max(150,Math.min(6000,Math.round(+el.w||1200)));el.h=Math.max(el.bd*2,Math.min(2000,Math.round(+el.h||250)));return el}
    if(k==='ball'){el.w=Math.max(30,Math.min(300,Math.round(+el.w||100)));el.ln=Math.max(0,Math.min(1500,Math.round(+el.ln||0)));if(!el.ln)delete el.ln;el.h=Math.round(el.w*1.12)+(el.ln||0);delete el.bs;delete el.bn;delete el.bc2}
    else{el.bs=D.XBS[el.bs]?+el.bs:100;el.bn=Math.max(2,Math.min(30,Math.round(+el.bn||7)));el.w=Math.max(Math.round(el.bs*1.2),Math.round(+el.w||350));el.h=Math.max(Math.round(el.bs*1.1),Math.round(+el.h||250));delete el.ln}
    return el}
  if(k==='wreath'||k==='led'){el.w=Math.max(k==='led'?200:250,Math.min(2000,Math.round(el.w)));el.h=el.w;if(k==='wreath')el.tp=Math.max(12,Math.min(40,Math.round(+el.tp||26)));else delete el.tp;delete el.t}
  else{el.w=Math.max(k==='swag'?600:k==='canopy'?800:600,Math.round(el.w));el.t=Math.max(120,Math.min(k==='arch'?Math.round(el.w/3):600,Math.round(+el.t||350)));
    el.h=Math.max(k==='swag'?el.t+40:k==='canopy'?el.t+200:Math.max(600,el.t*2),Math.round(el.h||el.w));delete el.tp}
  if(k==='arch'&&el.shape!=='rect')el.shape='round';if(k!=='arch')delete el.shape;
  if(!D.XGR[el.gr])el.gr=k==='led'?'none':'pine';if(k==='led')el.gr='none';
  if(!D.XBS[el.bs]||+el.bs>150)el.bs=80;el.bs=+el.bs;if(!D.XFIN[el.bf])el.bf='gloss';delete el.ln;if(!D.XLD[el.ltd])el.ltd=2;el.ltd=+el.ltd;if(!D.XLIGHT[el.ltc])el.ltc='warm';if(el.bpos!=='top')delete el.bpos;
  ['lt','bl','bw','fl','cn','ic'].forEach(function(f){if(el[f])el[f]=true;else delete el[f]});if(k==='led')delete el.lt;
  ['bn','fn'].forEach(function(f){if(el[f]!==undefined){var v=Math.round(+el[f]);if(v>0)el[f]=Math.min(400,v);else delete el[f]}});
  ['gc','bc','bc2','rib','flc'].forEach(function(f){if(el[f]!==undefined&&!D.XHEX.test(el[f]))delete el[f]});
  return el};
M.xmasY = function(S,el,main){
  if(el.kind==='arch')return 0;
  if(el.kind==='canopy')return Math.max(0,S.room.h-el.h);
  if(el.kind==='swag')return main?Math.max(0,Math.min(S.room.h-el.h,main.y+main.h-el.h+Math.round(el.t*.4))):Math.max(0,S.room.h-el.h-300);
  return main?Math.round(main.y+main.h*0.6-el.h/2):Math.round(S.room.h*0.5)};

/* ---------- estimate: rows for the materials list, built from the same plans ---------- */
E.xmasRows = function(S,rw){
  var L=S.els.filter(function(e){return e.type==='xmas'});if(!L.length)return [];
  var obow={},beads={},garl={},wr={},ledw={},led={},balls={},fl={},bows={},rib={},cones=0,ic=0,euca=0,psu=0,hooks=0,base=0,add=function(o,k,v){o[k]=(o[k]||0)+v};
  L.forEach(function(e){var q=E.xmasPlan(e),gn=D.XGR[q.gr]||'',gc=String(e.gc||D.XGR_C[q.gr]).toUpperCase();
    if(q.garl)add(garl,gn.toLowerCase()+', '+gc,q.garl);
    if(e.kind==='wreath'&&q.gr!=='none'){var dcm=Math.round(e.w/10);add(wr,(dcm<=45?'s':dcm<=65?'m':'l')+'|'+dcm+'|'+gn.toLowerCase()+', '+gc,1)}
    if(e.kind==='led')add(ledw,Math.round(e.w/10)+'|'+D.XLIGHT[e.ltc||'warm'][0].toLowerCase(),1);
    if(q.ledLen)add(led,D.XLIGHT[e.ltc||'warm'][0].toLowerCase(),q.ledLen);
    if(q.lights)psu++;
    (q.set||[]).forEach(function(b){add(balls,('00'+D.XBSN(b.d)).slice(-3)+'|'+b.c+'|'+b.f,1)});
    if(e.kind==='bow'){var bcm=Math.round(e.w/10);add(obow,(e.w>300?'L':'S')+'|'+bcm+'|'+String(e.rib||'#B3122E').toUpperCase()+'|'+(D.XRT[e.rt]?e.rt:'satin'),1)}
    if(e.kind==='beads')add(beads,('0'+(e.bd||10)).slice(-2)+'|'+String(e.bc||'#D4AF37').toUpperCase()+'|'+(D.XFIN[e.bf]?e.bf:'mirror'),q.len);
    if(q.orn)return;
    if(q.flowers)add(fl,String(e.flc||'#B3122E').toUpperCase(),q.flowers);
    if(q.bows)add(bows,String(e.rib||'#B3122E').toUpperCase(),q.bows);
    if(e.kind==='canopy'&&q.ribbons){var sag=E.xSag(e);add(rib,String(e.rib||'#B3122E').toUpperCase(),Math.ceil(q.ribbons*(e.h-E.xT(e)/2-sag/2)/1000*1.1*10)/10)}
    cones+=q.cones;ic+=q.icicles;euca+=q.euca;hooks+=q.hooks;if(e.kind==='arch')base+=q.len});
  var rows=[],ks=function(o){return Object.keys(o).sort()};
  ks(garl).forEach(function(k){rows.push(rw('x_garl','Гирлянда хвойная искусственная, 180 см','зелень '+k+'; слоёв по толщине — 1 на каждые 30 см',garl[k],'шт'))});
  ks(wr).forEach(function(k){var p=k.split('|');rows.push(rw('x_wreath_'+p[0],'Венок-основа хвойный Ø '+p[1]+' см',p[2],wr[k],'шт'))});
  if(euca)rows.push(rw('greens','Эвкалипт искусственный, ветка 60 см','в зелень «хвоя и эвкалипт»',euca,'шт'));
  if(base)rows.push(rw('x_base','Основа арки: каркас или сетка по форме','длина по линии арки',Math.ceil(base*10-1e-9)/10,'м'));
  ks(ledw).forEach(function(k){var p=k.split('|');rows.push(rw('x_ledw','LED-венок проволочный Ø '+p[0]+' см',p[1],ledw[k],'шт'))});
  ks(led).forEach(function(k){rows.push(rw('x_led','LED-гирлянда «нить» 10 м, 100 ламп',k+'; '+String(Math.round(led[k]*10)/10).replace('.',',')+' м намотки, кратно 10 м',Math.ceil(led[k]/10-1e-9),'шт'))});
  if(psu)rows.push(rw('x_psu','Питание гирлянды: адаптер или батарейный блок','по одному на элемент со светом',psu,'шт'));
  ks(balls).forEach(function(k){var p=k.split('|');rows.push(rw('x_ball'+(+p[0]),'Шар ёлочный Ø '+(+p[0]/10)+' см · '+D.XFIN[p[2]].toLowerCase(),'цвет '+p[1],balls[k],'шт'))});
  ks(fl).forEach(function(k){rows.push(rw('x_poins','Пуансеттия искусственная, головка 20–25 см','цвет '+k,fl[k],'шт'))});
  ks(bows).forEach(function(k){rows.push(rw('x_bow','Бант из ленты 4–6 см','цвет '+k,bows[k],'шт'))});
  ks(rib).forEach(function(k){rows.push(rw('x_ribbon','Лента атласная или бархатная 4–6 см','свисающие ленты навеса, цвет '+k+'; +10 % на узлы',rib[k],'м'))});
  ks(obow).forEach(function(k){var p=k.split('|');rows.push(rw(p[0]==='L'?'x_bowL':'x_bow',(p[0]==='L'?'Бант большой':'Бант')+' ≈ '+p[1]+' см · '+D.XRT[p[3]].toLowerCase(),'готовый, цвет '+p[2],obow[k],'шт'))});
  ks(beads).forEach(function(k){var p=k.split('|');rows.push(rw('x_beads','Бусы на нити Ø '+(+p[0])+' мм · '+D.XFIN[p[2]].toLowerCase(),'цвет '+p[1]+'; '+String(Math.round(beads[k]*100)/100).replace('.',',')+' м по рисунку + 10 %, кратно 0,5 м',Math.ceil(beads[k]*1.1*2-1e-9)/2,'м'))});
  if(cones)rows.push(rw('x_cone','Шишка 6–8 см','натуральная или искусственная',cones,'шт'));
  if(ic)rows.push(rw('x_icicle','Сосулька акриловая 10–15 см','',ic,'шт'));
  if(hooks)rows.push(rw('x_hook','Подвес: крюк, леска или стяжка','по одному на точку подвеса',hooks,'шт'));
  return rows;
};

/* ---------- side panel ---------- */
V.xmasName = function(el){var n=D.XKIND[el.kind]||'Новогодний декор';if(el.kind==='bow')return n+' '+Math.round(el.w/10)+' см';if(el.kind==='beads')return n+' '+(el.bd||10)+' мм';if(el.kind==='ball')return n+' '+Math.round(el.w/10)+' см';if(el.kind==='arch'&&el.shape==='rect')n+=' · П-образная';if(el.kind==='wreath'&&el.gr==='frost')n='Морозный венок';return n};
V.xmasInsp = function(el,G,xy){
  if(D.XORN[el.kind])return V.xornInsp(el,G,xy);
  var q=E.xmasPlan(el),k=el.kind,ring=k==='wreath'||k==='led',col=function(bind,label,hex,list){return V.color(bind,label,hex,V.plain(bind,(el[bind.slice(2)]||'').toUpperCase(),list))};
  var f='';
  if(k==='arch')f+=U.segf('Форма',U.seg('e.shape',el.shape||'round',[['round','Арка'],['rect','П-образная']]),'full');
  if(ring)f+=U.num('e.w','Диаметр, мм',el.w,{step:50,min:200})+(k==='wreath'?U.num('e.tp','Толщина, %',el.tp||26,{step:2,min:12,max:40}):'');
  else f+=U.num('e.w','Ширина, мм',el.w,{step:50})+U.num('e.h',k==='canopy'?'Высота со свисающим, мм':k==='swag'?'Высота с провисом, мм':'Высота, мм',el.h,{step:50})+U.num('e.t','Толщина зелени, мм',el.t,{step:25,min:120});
  f+=xy;
  if(k==='canopy')f+='<p class="muted small full">Верх навеса — у потолка. Ширина задаёт, сколько точек подвеса и свисающих нитей, высота — как низко они опускаются.</p>';
  if(k==='arch')f+='<p class="muted small full">Арку ставят вокруг двери или фона: ширина и высота — по внешнему краю зелени.</p>';
  G.push(['Форма и размер',f]);
  if(k!=='led'){var gr=D.XGR[el.gr]?el.gr:'pine';
    G.push(['Зелень',U.segf('Вид',U.seg('e.gr',gr,Object.keys(D.XGR).map(function(g){return [g,D.XGR[g]]}),{scroll:true}),'full')+
      (gr==='none'?'':col('e.gc','Цвет зелени',el.gc||D.XGR_C[gr],[['',D.XGR_C[gr],'Обычный для вида'],['#1F3F2B','#1F3F2B','Тёмная хвоя'],['#3F6E4A','#3F6E4A','Светлая хвоя'],['#4E7472','#4E7472','Голубая ель'],['#8FA39C','#8FA39C','Серебристая'],['#E9EEEC','#E9EEEC','Белая'],['#C9A857','#C9A857','Золотая']])+
        '<div class="fld full">'+U.tog('e.cn',!!el.cn,'Шишки')+'</div>')+
      '<div class="fld full">'+U.tog('e.ic',!!el.ic,'Сосульки')+'</div>']);
    if(gr!=='none')G.push(['Цветы',(function(){var h='<div class="fld full">'+U.tog('e.fl',!!el.fl,'Пуансеттии')+'</div>';
      if(el.fl)h+=col('e.flc','Цвет цветов',el.flc||'#B3122E',[['#B3122E','#B3122E','Красные'],['#7A1022','#7A1022','Бордо'],['#F2EEE6','#F2EEE6','Белые'],['#E7A1B6','#E7A1B6','Розовые'],['#D4AF37','#D4AF37','Золотые']])+
        U.num('e.fn','Цветов',q.flowers,{step:1,min:1,max:400})+(+el.fn>0?'<div class="fld"><span class="fl">Задано вручную</span><button type="button" class="btn" data-set="e.fn" data-val="0" data-n="1">Считать само</button></div>':'<div class="fld"><span class="fl">Сейчас считается само</span><span class="muted small autohint">по длине и толщине зелени</span></div>');
      return h})()])}
  G.push(['Светящаяся гирлянда',(k==='led'?'':'<div class="fld full">'+U.tog('e.lt',!!el.lt,'С лампами')+'</div>')+
    (q.lights?U.segf('Цвет света','<div class="chips">'+Object.keys(D.XLIGHT).map(function(c){var on=(el.ltc||'warm')===c;return '<button type="button" class="chip" data-set="e.ltc" data-val="'+c+'" aria-pressed="'+on+'"><i class="dot'+(c==='multi'?' cham':'')+'" style="background:'+(D.XLIGHT[c][1]||'#FF5A5A')+';margin:0"></i>'+D.XLIGHT[c][0]+'</button>'}).join('')+'</div>','full')+
      U.segf('Густота',U.seg('e.ltd',el.ltd||2,[[1,'Редко'],[2,'Обычно'],[3,'Густо']]),'full'):'')]);
  if(k!=='led'){
    G.push(['Шары',(function(){var h='<div class="fld full">'+U.tog('e.bl',!!el.bl,k==='canopy'?'Шары на нитях':'Ёлочные шары')+'</div>';
      if(el.bl)h+=col('e.bc','Цвет шаров',el.bc||'#B3122E',[['#B3122E','#B3122E','Красный'],['#D4AF37','#D4AF37','Золото'],['#C4C8CF','#C4C8CF','Серебро'],['#F4F4F2','#F4F4F2','Белый'],['#1E3F2E','#1E3F2E','Изумруд'],['#1E2B63','#1E2B63','Синий'],['#E7A1B6','#E7A1B6','Розовый']])+
        V.color('e.bc2','Второй цвет — через один',el.bc2||el.bc||'#B3122E',[['e.bc2','',el.bc||'#B3122E','Без второго цвета',!el.bc2],['e.bc2','#D4AF37','#D4AF37','Золото',(el.bc2||'').toUpperCase()==='#D4AF37'],['e.bc2','#C4C8CF','#C4C8CF','Серебро',(el.bc2||'').toUpperCase()==='#C4C8CF'],['e.bc2','#F4F4F2','#F4F4F2','Белый',(el.bc2||'').toUpperCase()==='#F4F4F2'],['e.bc2','#B3122E','#B3122E','Красный',(el.bc2||'').toUpperCase()==='#B3122E']])+
        U.segf('Размер',U.seg('e.bs',el.bs||80,[40,60,80,100,120,150].map(function(z){return [z,D.XBS[z]]}),{scroll:true}),'full')+
        U.segf('Покрытие',U.seg('e.bf',el.bf||'gloss',Object.keys(D.XFIN).map(function(f){return [f,D.XFIN[f]]}),{scroll:true}),'full')+
        U.num('e.bn','Шаров',q.balls,{step:1,min:1,max:400})+(+el.bn>0?'<div class="fld"><span class="fl">Задано вручную</span><button type="button" class="btn" data-set="e.bn" data-val="0" data-n="1">Считать само</button></div>':'<div class="fld"><span class="fl">Сейчас считается само</span><span class="muted small autohint">'+(k==='canopy'?'по ширине навеса':'по длине зелени')+'</span></div>');
      return h})()]);
    G.push([k==='canopy'?'Ленты':'Банты','<div class="fld full">'+U.tog('e.bw',!!el.bw,k==='canopy'?'Свисающие ленты':k==='wreath'?'Бант':k==='arch'?'Банты: наверху и по бокам':'Банты в точках подвеса')+'</div>'+
      (el.bw?col('e.rib','Цвет ленты',el.rib||'#B3122E',[['#B3122E','#B3122E','Красная'],['#1F3B2C','#1F3B2C','Тёмно-зелёный бархат'],['#D4AF37','#D4AF37','Золото'],['#C4C8CF','#C4C8CF','Серебро'],['#F4F4F2','#F4F4F2','Белая'],['#1E2B63','#1E2B63','Синяя']])+
        (k==='wreath'?U.segf('Где бант',U.seg('e.bpos',el.bpos||'bottom',[['bottom','Снизу'],['top','Сверху']]),'full'):''):'')]);
  }
  return '<div class="grid stats">'+(q.garl?U.stat(q.garl+' шт','гирлянд хвои 1,8 м'):'')+(ring?'':U.stat(U.n(q.len,2)+' м','длина по зелени'))+(q.ledLen?U.stat(U.n(q.ledLen,1)+' м','LED-нити'):'')+(q.dots&&k==='led'?U.stat('≈ '+q.dots,'ламп на рисунке'):'')+(q.balls?U.stat(q.balls+' шт','шаров'):'')+(q.flowers?U.stat(q.flowers+' шт','пуансеттий'):'')+(q.cones?U.stat(q.cones+' шт','шишек'):'')+'</div>';
};

/* a bauble or a set of them: size, thread, colour, finish */
V.xornInsp = function(el,G,xy){
  if(el.kind==='bow'){
    G.push(['Бант',U.segf('Размер',U.seg('e.w',el.w,[[150,'15 см'],[250,'25 см'],[400,'40 см'],[600,'60 см'],[900,'90 см']],{scroll:true}),'full')+U.num('e.w','Ширина банта, мм',el.w,{step:10,min:80,max:1500})+
      U.segf('Хвосты',U.seg('e.tl',+el.tl||1,[[.6,'Короткие'],[1,'Обычные'],[1.6,'Длинные']]),'full')+U.segf('Лента',U.seg('e.rt',el.rt||'satin',[['satin','Атлас'],['velvet','Бархат']]),'full')+xy+
      '<p class="muted small full">Бант кладётся поверх того, на что его поставили: фото, арки, венка, гирлянды.</p>']);
    G.push(['Цвет',V.color('e.rib','Цвет ленты',el.rib||'#B3122E',[['#B3122E','Красный'],['#7A1022','Бордо'],['#1F3B2C','Тёмно-зелёный'],['#D4AF37','Золото'],['#C4C8CF','Серебро'],['#F4F4F2','Белый'],['#E8D3A9','Шампань'],['#1E2B63','Синий']].map(function(c){return ['e.rib',c[0],c[0],c[1],(el.rib||'').toUpperCase()===c[0]]}))]);
    return '<div class="grid stats">'+U.stat('≈ '+Math.round(el.w/10)+' см','ширина банта')+'</div>'}
  if(el.kind==='beads'){var qb=E.xmasPlan(el);
    G.push(['Бусы',U.num('e.w','Ширина, мм',el.w,{step:50})+U.num('e.h','Провис, мм',el.h,{step:25})+U.num('e.nl','Провисов в ряд',el.nl||1,{step:1,min:1,max:6})+U.num('e.ns','Ниток одна под другой',el.ns||1,{step:1,min:1,max:3})+
      U.segf('Бусины',U.seg('e.bd',el.bd||10,Object.keys(D.XBD).map(function(z){return [+z,D.XBD[z]]}),{scroll:true}),'full')+xy+
      '<p class="muted small full">Ширина — от одной точки подвеса до последней, провис — насколько опускается нижняя нитка. Несколько провисов идут волной, как на гирлянде.</p>']);
    G.push(['Цвет и покрытие',V.color('e.bc','Цвет бусин',el.bc||'#D4AF37',D.XBALLC.map(function(c){return ['e.bc',c[0],c[0],c[1],(el.bc||'').toUpperCase()===c[0]]}))+U.segf('Покрытие',U.seg('e.bf',el.bf||'mirror',[['mirror','Зеркальный'],['gloss','Глянцевый'],['matte','Матовый (жемчуг)']],{scroll:true}),'full')]);
    return '<div class="grid stats">'+U.stat(U.n(qb.len,2)+' м','нити по рисунку')+U.stat(qb.beadN+' шт','бусин на рисунке')+'</div>'}
  var one=el.kind==='ball',sw=function(bind,cur){return D.XBALLC.map(function(c){return [bind,c[0],c[0],c[1],(cur||'').toUpperCase()===c[0]]})},bc=el.bc||'#B3122E';
  if(one)G.push(['Размер',U.segf('Диаметр',U.seg('e.w',el.w,Object.keys(D.XBS).map(function(z){return [+z,D.XBS[z]]}),{scroll:true}),'full')+U.num('e.w','Диаметр, мм',el.w,{step:10,min:30,max:300})+
    U.num('e.ln','Нить, мм',el.ln||0,{step:50,min:0,max:1500})+xy+'<p class="muted small full">Шар можно положить на гирлянду, арку или венок: перетащите его туда, и он ляжет поверх зелени. С нитью он висит, как на навесе.</p>']);
  else G.push(['Набор',U.num('e.bn','Шаров в наборе',el.bn||7,{step:1,min:2,max:30})+U.segf('Самые крупные',U.seg('e.bs',el.bs||100,Object.keys(D.XBS).map(function(z){return [+z,D.XBS[z]]}),{scroll:true}),'full')+
    U.num('e.w','Ширина, мм',el.w,{step:50})+U.num('e.h','Высота, мм',el.h,{step:50})+xy+'<p class="muted small full">В наборе шары трёх размеров: крупные, на 20 % и на 40 % меньше. Цвета чередуются через один.</p>']);
  G.push(['Цвет и покрытие',V.color('e.bc',one?'Цвет шара':'Первый цвет',bc,sw('e.bc',el.bc||'#B3122E'))+
    (one?'':V.color('e.bc2','Второй цвет',el.bc2||bc,[['e.bc2','',bc,'Без второго цвета',!el.bc2]].concat(sw('e.bc2',el.bc2))))+
    U.segf('Покрытие',U.seg('e.bf',el.bf||'gloss',Object.keys(D.XFIN).map(function(f){return [f,D.XFIN[f]]}),{scroll:true}),'full')+
    '<p class="muted small full">Золото и серебро: выберите цвет «Золото» или «Серебро» и покрытие «Зеркальный» — шар будет блестеть, как металл.</p>']);
  var q=E.xmasPlan(el),by={};q.set.forEach(function(b){var k=D.XBS[D.XBSN(b.d)];by[k]=(by[k]||0)+1});
  return '<div class="grid stats">'+Object.keys(by).map(function(k){return U.stat(by[k]+' шт','Ø '+k)}).join('')+'</div>'};

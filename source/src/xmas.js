/* ===== xmas.js — New Year and Christmas decor: greenery arches, ceiling canopy, swag garland, wreaths, LED wreath.
   One element type 'xmas' with kinds. Every part is a switch with its own colour: greenery, poinsettias, glowing lights,
   baubles, bows and ribbons, pinecones, icicles. The same plan (E.xmasPlan) gives the counts that are drawn and the
   counts that go into the estimate, so the picture and the list of materials cannot disagree. ===== */

D.XKIND = {arch:'Арка из зелени',canopy:'Навес под потолком',swag:'Гирлянда-провис',wreath:'Венок',led:'Светодиодный венок'};
D.XGR = {pine:'Хвоя',mix:'Хвоя и эвкалипт',frost:'Заснеженная',none:'Без зелени'};
D.XGR_C = {pine:'#2F5A3E',mix:'#2F5A3E',frost:'#8FA39C',none:'#2F5A3E'};          // greenery colour when none is chosen
D.XLIGHT = {warm:['Тёплый белый','#FFD27A'],cold:['Холодный белый','#EAF4FF'],multi:['Разноцветная',''],gold:['Золотая','#FFB547'],red:['Красная','#FF4A4A'],blue:['Синяя','#5AA8FF']};
D.XMULTI = ['#FF5A5A','#FFD24A','#5AD06A','#5AA8FF','#FF8AD8'];
D.XLD = {1:'Редко',2:'Обычно',3:'Густо'};
D.XBS = {60:'6 см',80:'8 см',100:'10 см'};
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
  var g=E.xPath(el),Lmm=E.xLen(g.pts),L=Lmm/1000,t=E.xT(el),k=el.kind,gr=k==='led'?'none':(D.XGR[el.gr]?el.gr:'pine'),q={len:L,t:t,gr:gr};
  q.rf=Math.max(45,Math.min(125,t*.4));                                   // poinsettia head radius, mm
  q.rows=k==='wreath'||t<380?1:2;
  q.flowers=el.fl&&gr!=='none'?(+el.fn>0?Math.min(400,Math.round(+el.fn)):Math.max(1,Math.round(Lmm/(q.rf*2.6)*q.rows))):0;
  q.br=(D.XBS[el.bs]?+el.bs:80)/2;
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
  q.ribM=0;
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
SC.xBow = function(x,y,S,c,flip){
  var d=SC.dark(c,.28),l=SC.lite(c,.25),f=function(v){return Math.round(v*S*10)/10},T='translate('+Math.round(x)+' '+Math.round(y)+')'+(flip?' scale(1,-1)':'');
  var loop=function(m){return 'M0,0 C'+f(m*.12)+','+f(-.5)+' '+f(m*.6)+','+f(-.5)+' '+f(m*.56)+','+f(-.1)+' C'+f(m*.53)+','+f(.22)+' '+f(m*.18)+','+f(.16)+' 0,0 Z'};
  var tail=function(m){return 'M'+f(m*.03)+','+f(.04)+' C'+f(m*.12)+','+f(.3)+' '+f(m*.2)+','+f(.55)+' '+f(m*.34)+','+f(.86)+' L'+f(m*.22)+','+f(.78)+' L'+f(m*.17)+','+f(.9)+' C'+f(m*.07)+','+f(.6)+' '+f(m*.0)+','+f(.32)+' '+f(-m*.04)+','+f(.06)+' Z'};
  return '<g transform="'+T+'"><path d="'+tail(-1)+'" fill="'+d+'"/><path d="'+tail(1)+'" fill="'+c+'"/><path d="'+loop(-1)+'" fill="'+c+'"/><path d="'+loop(1)+'" fill="'+c+'"/>'+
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
SC.xBall = function(x,y,r,fill,c){var r1=Math.round;
  return '<circle cx="'+r1(x)+'" cy="'+r1(y)+'" r="'+r1(r)+'" fill="'+fill+'"/><rect x="'+r1(x-r*.2)+'" y="'+r1(y-r*1.16)+'" width="'+r1(r*.4)+'" height="'+r1(r*.26)+'" rx="'+Math.max(1,r1(r*.05))+'" fill="#B89A4E"/>'+
    '<ellipse cx="'+r1(x-r*.34)+'" cy="'+r1(y-r*.36)+'" rx="'+r1(r*.22)+'" ry="'+r1(r*.13)+'" fill="#fff" opacity=".55" transform="rotate(-35 '+r1(x-r*.34)+' '+r1(y-r*.36)+')"/>'};
/* a ribbon hanging from (x,y): a twisting band with a swallow-tail end */
SC.xRibbon = function(x,y,len,wd,c,ph){
  var n=Math.max(6,Math.round(len/60)),L=[],Rr=[],r1=Math.round;
  for(var i=0;i<=n;i++){var u=i/n,cx=x+Math.sin(u*5+ph)*wd*.6,yy=y+u*len,hw=wd/2*(.3+.7*Math.abs(Math.cos(u*4+ph)));L.push(r1(cx-hw)+','+r1(yy));Rr.unshift(r1(cx+hw)+','+r1(yy))}
  var ex=x+Math.sin(5+ph)*wd*.6,ey=y+len;
  return '<path d="M'+L.join(' L')+' L'+r1(ex-wd*.45)+','+r1(ey+wd*.7)+' L'+r1(ex)+','+r1(ey+wd*.25)+' L'+r1(ex+wd*.45)+','+r1(ey+wd*.7)+' L'+Rr.join(' L')+' Z" fill="'+c+'" stroke="'+SC.dark(c,.3)+'" stroke-width="3"/>'};

/* the element. ctx: bgrad(colour) for glossy balls, uid for the shared glow filter */
SC.xmas = function(el,ctx){
  var q=E.xmasPlan(el),k=el.kind,g=E.xPath(el),P=g.pts,cum=SC.xCum(P),L=cum[cum.length-1],t=q.t,R=SC.rng(SC.hash(el.id)+5),r1=Math.round;
  var gc=D.XHEX.test(el.gc||'')?el.gc:D.XGR_C[q.gr],bc=D.XHEX.test(el.bc||'')?el.bc:'#B3122E',bc2=D.XHEX.test(el.bc2||'')?el.bc2:bc,rib=D.XHEX.test(el.rib||'')?el.rib:'#B3122E',flc=D.XHEX.test(el.flc||'')?el.flc:'#B3122E';
  var back='',s='',front='',lights='';
  // canopy: what hangs down goes behind the greenery
  if(k==='canopy'&&q.strands){var hs=E.xHangs(el),sag=E.xSag(el),bi=0,ri=0,rset={};
    for(var j=0;j<q.ribbons;j++)rset[Math.min(q.strands-1,Math.round((j+.5)*q.strands/q.ribbons-.5))]=1;   // distinct while ribbons ≤ strands
    for(var i=0;i<q.strands;i++){var xs=t*.4+(el.w-t*.8)*(i+.5)/q.strands+(R()-.5)*60,uu=(xs-hs[0])/((hs[hs.length-1]-hs[0])||1)*E.xSegs(el),ff=uu-Math.floor(uu),ys=t/2+sag*4*ff*(1-ff),isR=!!rset[i];
      var len=Math.max(t*.4,(el.h-ys-q.br*2-20)*(.35+.65*R()));
      if(isR){back+=SC.xRibbon(xs,ys,Math.max(t*.5,el.h-ys-60)*(.55+.45*R()),Math.max(40,Math.min(80,el.w/60)),rib,R()*6);ri++;q.ribM+=(el.h-ys)/1000}
      else{back+='<path d="M'+r1(xs)+','+r1(ys)+' L'+r1(xs)+','+r1(ys+len)+'" stroke="#8C7A55" stroke-width="3"/>'+SC.xBall(xs,ys+len+q.br,q.br,ctx.bgrad(bi%2?bc2:bc),bi%2?bc2:bc);bi++}}}
  if(q.gr!=='none')s+=SC.xGreens(el,q);
  if(k==='led'){   // wire rings wound with lights
    var Rm=el.w/2-t/2;for(var wi=0;wi<4;wi++){var rr=Rm-t*.38+wi*t*.25;s+='<circle cx="'+r1(el.w/2)+'" cy="'+r1(el.h/2)+'" r="'+r1(rr)+'" fill="none" stroke="#7A5A30" stroke-width="'+Math.max(3,r1(el.w/220))+'"/>'}
    var sp='';for(var si=0;si<=240;si++){var aa=si/240*Math.PI*2,rw=Rm+Math.sin(si*.9)*t*.4;sp+=(si?' L':'M')+r1(el.w/2+Math.cos(aa)*rw)+','+r1(el.h/2+Math.sin(aa)*rw)}
    s+='<path d="'+sp+'" fill="none" stroke="#8C6A3A" stroke-width="'+Math.max(2,r1(el.w/300))+'"/>'}
  // pinecones and poinsettias on the band
  for(var ci=0;ci<q.cones;ci++){var pc=SC.xPt(P,cum,(ci+.5+(R()-.5)*.6)/q.cones*L),co=(R()-.5)*t*.5;s+=SC.xCone(pc.x+pc.nx*co,pc.y+pc.ny*co,Math.max(22,Math.min(45,t*.16)),R()*360,q.gr==='frost')}
  var fl=[];for(var fi=0;fi<q.flowers;fi++){var row=q.rows>1?fi%q.rows:0,pf=SC.xPt(P,cum,(fi+.5)/q.flowers*L+(R()-.5)*q.rf*.4),fo=q.rows>1?(row?1:-1)*t*.2:(R()-.5)*t*.15;fl.push({x:pf.x+pf.nx*fo,y:pf.y+pf.ny*fo,r:q.rf*(.85+R()*.3),a:R()*60})}
  fl.sort(function(a,b){return a.r-b.r}).forEach(function(f){s+=SC.xFlower(f.x,f.y,f.r,flc,f.a)});
  if(k!=='canopy'&&q.balls){for(var b=0;b<q.balls;b++){var pb=SC.xPt(P,cum,(b+.5)/q.balls*L+(R()-.5)*L/q.balls*.5),bo=(R()-.5)*t*.55,col=b%2?bc2:bc;s+=SC.xBall(pb.x+pb.nx*bo,pb.y+pb.ny*bo,q.br,ctx.bgrad(col),col)}}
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

/* ---------- model ---------- */
M.xmasFit = function(el){
  if(!D.XKIND[el.kind])el.kind='wreath';var k=el.kind;
  if(k==='wreath'||k==='led'){el.w=Math.max(k==='led'?200:250,Math.min(2000,Math.round(el.w)));el.h=el.w;if(k==='wreath')el.tp=Math.max(12,Math.min(40,Math.round(+el.tp||26)));else delete el.tp;delete el.t}
  else{el.w=Math.max(k==='swag'?600:k==='canopy'?800:600,Math.round(el.w));el.t=Math.max(120,Math.min(k==='arch'?Math.round(el.w/3):600,Math.round(+el.t||350)));
    el.h=Math.max(k==='swag'?el.t+40:k==='canopy'?el.t+200:Math.max(600,el.t*2),Math.round(el.h||el.w));delete el.tp}
  if(k==='arch'&&el.shape!=='rect')el.shape='round';if(k!=='arch')delete el.shape;
  if(!D.XGR[el.gr])el.gr=k==='led'?'none':'pine';if(k==='led')el.gr='none';
  if(!D.XBS[el.bs])el.bs=80;el.bs=+el.bs;if(!D.XLD[el.ltd])el.ltd=2;el.ltd=+el.ltd;if(!D.XLIGHT[el.ltc])el.ltc='warm';if(el.bpos!=='top')delete el.bpos;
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
  var garl={},wr={},ledw={},led={},balls={},fl={},bows={},rib={},cones=0,ic=0,euca=0,psu=0,hooks=0,base=0,add=function(o,k,v){o[k]=(o[k]||0)+v};
  L.forEach(function(e){var q=E.xmasPlan(e),gn=D.XGR[q.gr]||'',gc=String(e.gc||D.XGR_C[q.gr]).toUpperCase();
    if(q.garl)add(garl,gn.toLowerCase()+', '+gc,q.garl);
    if(e.kind==='wreath'&&q.gr!=='none'){var dcm=Math.round(e.w/10);add(wr,(dcm<=45?'s':dcm<=65?'m':'l')+'|'+dcm+'|'+gn.toLowerCase()+', '+gc,1)}
    if(e.kind==='led')add(ledw,Math.round(e.w/10)+'|'+D.XLIGHT[e.ltc||'warm'][0].toLowerCase(),1);
    if(q.ledLen)add(led,D.XLIGHT[e.ltc||'warm'][0].toLowerCase(),q.ledLen);
    if(q.lights)psu++;
    if(q.balls){var c1=String(e.bc||'#B3122E').toUpperCase(),c2=String(e.bc2||e.bc||'#B3122E').toUpperCase(),n2=Math.floor(q.balls/2);add(balls,q.br*2+'|'+c1,q.balls-n2);if(n2)add(balls,q.br*2+'|'+c2,n2)}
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
  ks(balls).forEach(function(k){var p=k.split('|');rows.push(rw('x_ball'+p[0],'Шар ёлочный Ø '+(+p[0]/10)+' см','цвет '+p[1],balls[k],'шт'))});
  ks(fl).forEach(function(k){rows.push(rw('x_poins','Пуансеттия искусственная, головка 20–25 см','цвет '+k,fl[k],'шт'))});
  ks(bows).forEach(function(k){rows.push(rw('x_bow','Бант из ленты 4–6 см','цвет '+k,bows[k],'шт'))});
  ks(rib).forEach(function(k){rows.push(rw('x_ribbon','Лента атласная или бархатная 4–6 см','свисающие ленты навеса, цвет '+k+'; +10 % на узлы',rib[k],'м'))});
  if(cones)rows.push(rw('x_cone','Шишка 6–8 см','натуральная или искусственная',cones,'шт'));
  if(ic)rows.push(rw('x_icicle','Сосулька акриловая 10–15 см','',ic,'шт'));
  if(hooks)rows.push(rw('x_hook','Подвес: крюк, леска или стяжка','по одному на точку подвеса',hooks,'шт'));
  return rows;
};

/* ---------- side panel ---------- */
V.xmasName = function(el){var n=D.XKIND[el.kind]||'Новогодний декор';if(el.kind==='arch'&&el.shape==='rect')n+=' · П-образная';if(el.kind==='wreath'&&el.gr==='frost')n='Морозный венок';return n};
V.xmasInsp = function(el,G,xy){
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
        U.segf('Размер',U.seg('e.bs',el.bs||80,[[60,'6 см'],[80,'8 см'],[100,'10 см']]),'full')+
        U.num('e.bn','Шаров',q.balls,{step:1,min:1,max:400})+(+el.bn>0?'<div class="fld"><span class="fl">Задано вручную</span><button type="button" class="btn" data-set="e.bn" data-val="0" data-n="1">Считать само</button></div>':'<div class="fld"><span class="fl">Сейчас считается само</span><span class="muted small autohint">'+(k==='canopy'?'по ширине навеса':'по длине зелени')+'</span></div>');
      return h})()]);
    G.push([k==='canopy'?'Ленты':'Банты','<div class="fld full">'+U.tog('e.bw',!!el.bw,k==='canopy'?'Свисающие ленты':k==='wreath'?'Бант':k==='arch'?'Банты: наверху и по бокам':'Банты в точках подвеса')+'</div>'+
      (el.bw?col('e.rib','Цвет ленты',el.rib||'#B3122E',[['#B3122E','#B3122E','Красная'],['#1F3B2C','#1F3B2C','Тёмно-зелёный бархат'],['#D4AF37','#D4AF37','Золото'],['#C4C8CF','#C4C8CF','Серебро'],['#F4F4F2','#F4F4F2','Белая'],['#1E2B63','#1E2B63','Синяя']])+
        (k==='wreath'?U.segf('Где бант',U.seg('e.bpos',el.bpos||'bottom',[['bottom','Снизу'],['top','Сверху']]),'full'):''):'')]);
  }
  return '<div class="grid stats">'+(q.garl?U.stat(q.garl+' шт','гирлянд хвои 1,8 м'):'')+(ring?'':U.stat(U.n(q.len,2)+' м','длина по зелени'))+(q.ledLen?U.stat(U.n(q.ledLen,1)+' м','LED-нити'):'')+(q.dots&&k==='led'?U.stat('≈ '+q.dots,'ламп на рисунке'):'')+(q.balls?U.stat(q.balls+' шт','шаров'):'')+(q.flowers?U.stat(q.flowers+' шт','пуансеттий'):'')+(q.cones?U.stat(q.cones+' шт','шишек'):'')+'</div>';
};

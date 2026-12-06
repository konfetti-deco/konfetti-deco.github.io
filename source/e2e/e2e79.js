// v68: ornaments to put anywhere, also over a photo: baubles (size, colour, gold/silver mirror, matte, glitter, on a thread),
// sets of baubles, bows (size, tails, satin/velvet), beads (swags, strands, bead size); each counted in the estimate as drawn
const {chromium}=require('playwright');const path=require('path');
let fails=0,pass=0;const ok=(c,m)=>{if(c)pass++;else{fails++;console.log('  FAIL: '+m)}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve('dist/konstruktor-fotozon.html'));await p.waitForSelector('#canvas');await p.waitForTimeout(300);
 const ev=(f,a)=>p.evaluate(f,a);
 const pick=(b,v)=>ev(([b,v])=>{const n=document.querySelector('#dock [data-pick="'+b+'"]');if(n){n.value=String(v);n.dispatchEvent(new Event('change',{bubbles:true}))}else document.querySelector('#dock [data-set="'+b+'"][data-val="'+v+'"]').click()},[b,v]);
 const rows=()=>ev(()=>{const g=R.bom.find(g=>g.id==='xmas');return g?g.rows.map(r=>({k:r.key,n:r.name,s:r.spec,q:r.qty})):[]});
 const add=async(name)=>{await p.click('.tools button[title="Новый год"]');await p.waitForTimeout(150);const i=await ev(n=>D.GROUPS.find(g=>g.id==='xmas').items.findIndex(it=>it.name===n),name);await p.click('#fly [data-act="add"][data-i="'+i+'"]');await p.waitForTimeout(200);return i};
 // a photo on the stage, as in the user's scene: a picture element in front of everything
 await ev(()=>{S.els=[];const c=document.createElement('canvas');c.width=30;c.height=40;const x=c.getContext('2d');x.fillStyle='#5a3b22';x.fillRect(0,0,30,40);IMG.tph={src:c.toDataURL(),w:30,h:40};syncImgDefs&&syncImgDefs();
   const pc=M.make(S,'pic',{im:'tph',ar:4/3,w:2400,mount:'floor'});pc.z=1500;S.els.push(pc);commit()});
 // the catalog
 const names=await ev(()=>D.GROUPS.find(g=>g.id==='xmas').items.map(i=>i.name).join('|'));
 ok(/Ёлочный шар · золото/.test(names)&&/Ёлочный шар · серебро/.test(names)&&/Набор шаров/.test(names)&&/Бант · бархат/.test(names)&&/Бусы · жемчуг/.test(names),'baubles, sets, bows and beads in «Новый год»');
 // a gold bauble lies over the photo
 await add('Ёлочный шар · золото');
 ok(await ev(()=>{const e=V.sel(),pc=S.els.find(x=>x.type==='pic');return e.kind==='ball'&&e.bf==='mirror'&&e.bc==='#D4AF37'&&e.z>pc.z}),'gold mirror bauble, drawn over the photo');
 ok(await ev(()=>{const o=SC.order(S),i=S.els.findIndex(x=>x.type==='pic'),j=S.els.indexOf(V.sel());return o.indexOf(j)>o.indexOf(i)}),'drawn after the photo');
 // size, thread, colour, finish
 await pick('e.w',150);ok(await ev(()=>V.sel().w===150&&V.sel().h===168),'15 cm');
 await p.fill('#dock [data-bind="e.ln"]','400');await p.press('#dock [data-bind="e.ln"]','Enter');await p.waitForTimeout(120);ok(await ev(()=>V.sel().ln===400&&V.sel().h===568),'on a 40 cm thread');
 await p.click('#dock [data-set="e.bc"][data-val="#C4C8CF"]');await p.waitForTimeout(100);ok(await ev(()=>V.sel().bc==='#C4C8CF'),'silver');
 for(const f of ['matte','glitter','gloss','mirror']){await pick('e.bf',f);ok(await ev(f=>V.sel().bf===f,f),'finish '+f)}
 let r=await rows();ok(r.some(x=>x.k==='x_ball150'&&/зеркальный/.test(x.n)&&x.s==='цвет #C4C8CF'&&x.q===1),'estimate: one 15 cm silver mirror bauble — '+JSON.stringify(r));
 // drag it around: still over the photo
 await ev(()=>{const e=V.sel();e.z=10;commit()});
 const bx=await ev(()=>{const n=document.querySelector('#scn .el[data-id="'+UI.sel+'"]').getBoundingClientRect();return [n.x+n.width/2,n.y+n.height*.8]});
 await p.mouse.move(bx[0],bx[1]);await p.mouse.down();await p.mouse.move(bx[0]+40,bx[1]+10,{steps:5});await p.mouse.up();await p.waitForTimeout(150);
 ok(await ev(()=>V.sel().z>S.els.find(x=>x.type==='pic').z),'after a drag it comes back over the photo');
 // a set
 await add('Набор шаров · красный и золото');
 ok(await ev(()=>{const e=V.sel(),q=E.xmasPlan(e);return e.kind==='balls'&&q.set.length===7}),'set of 7');
 await p.fill('#dock [data-bind="e.bn"]','9');await p.press('#dock [data-bind="e.bn"]','Enter');await p.waitForTimeout(120);
 ok(await ev(()=>{const e=V.sel(),svg=SC.xmas(e,{uid:'u',bgrad:c=>c,def:(k)=>'url(#'+k+')'});return e.bn===9&&(svg.match(/fill="#(B89A4E|A9AEB6)"/g)||[]).length===9}),'9 baubles drawn');
 await pick('e.bs',120);r=await rows();
 ok(await ev(()=>{const g=R.bom.find(g=>g.id==='xmas');let n=0;g.rows.forEach(x=>{if(/^x_ball/.test(x.key))n+=x.qty});return n===10}),'estimate: 9 + 1 baubles in all');
 ok(r.some(x=>x.k==='x_ball120')&&r.some(x=>x.k==='x_ball100')&&r.some(x=>x.k==='x_ball80'),'set sizes: 12, 10 (×0,8 → nearest) and 8 cm rows');
 // a bow
 await add('Бант · бархат');
 ok(await ev(()=>{const e=V.sel();return e.kind==='bow'&&e.rt==='velvet'&&e.z>S.els.find(x=>x.type==='pic').z}),'velvet bow over the photo');
 await pick('e.tl',1.6);ok(await ev(()=>V.sel().tl===1.6&&V.sel().h===Math.round(V.sel().w/1.2*(.52+.92*1.6))),'long tails make it taller');
 await pick('e.w',600);ok(await ev(()=>V.sel().w===600),'60 cm bow');
 await p.click('#dock [data-set="e.rib"][data-val="#D4AF37"]');await p.waitForTimeout(100);
 r=await rows();ok(r.some(x=>x.k==='x_bowL'&&/60 см/.test(x.n)&&/#D4AF37/.test(x.s)&&x.q===1),'estimate: large gold bow');
 // beads
 await add('Бусы · золото');
 ok(await ev(()=>{const e=V.sel(),q=E.xmasPlan(e),svg=SC.xmas(e,{uid:'u',bgrad:c=>c,def:(k)=>'url(#'+k+')'});return e.kind==='beads'&&(svg.match(/<circle /g)||[]).length===q.beadN&&q.beadN>100}),'beads drawn = beads counted');
 const l1=await ev(()=>E.xmasPlan(V.sel()).len);
 await p.fill('#dock [data-bind="e.nl"]','3');await p.press('#dock [data-bind="e.nl"]','Enter');await p.waitForTimeout(100);
 await p.fill('#dock [data-bind="e.ns"]','3');await p.press('#dock [data-bind="e.ns"]','Enter');await p.waitForTimeout(100);
 ok(await ev(l1=>V.sel().nl===3&&V.sel().ns===3&&E.xmasPlan(V.sel()).len>l1,l1),'three swags, three strands: longer thread');
 await pick('e.bd',20);ok(await ev(()=>V.sel().bd===20),'20 mm beads');
 r=await rows();ok(await ev(()=>{const e=V.sel(),q=E.xmasPlan(e),g=R.bom.find(g=>g.id==='xmas'),x=g.rows.find(x=>x.key==='x_beads');return x&&x.qty===Math.ceil(q.len*1.1*2-1e-9)/2&&/20 мм/.test(x.name)}),'estimate: beads in metres +10 %, by half metres');
 ok(await ev(()=>Math.abs(R.cost.all-R.bom.reduce((a,g)=>a+g.sum,0))<.005),'estimate total reconciles');
 // handles: bow and bauble keep their shape, beads stretch both ways
 ok(await ev(()=>{const b=S.els.find(e=>e.kind==='beads'),w=S.els.find(e=>e.kind==='bow');return E.xFree(b)&&!E.xFree(w)}),'beads stretch freely, bows keep proportions');
 // save / load, bad values
 ok(await ev(()=>{const a=S.els.filter(e=>e.type==='xmas'),n=M.normalize(JSON.parse(JSON.stringify(S))).els.filter(e=>e.type==='xmas');return a.length===4&&n.every((e,i)=>JSON.stringify(e)===JSON.stringify(a[i]))}),'all survive save/load');
 ok(await ev(()=>{const n=M.normalize({els:[{type:'xmas',kind:'bow',x:0,y:0,w:5,tl:9,rt:'x',rib:'red'},{type:'xmas',kind:'beads',x:0,y:0,w:300,bd:3,ns:9,bf:'z'},{type:'xmas',kind:'ball',x:0,y:0,w:900,bf:'q',ln:-5}]}).els;
   return n[0].w===80&&n[0].tl===1&&n[0].rt==='satin'&&n[0].rib==='#B3122E'&&n[1].bd===10&&n[1].ns===3&&n[1].bf==='mirror'&&n[2].w===300&&n[2].bf==='gloss'&&n[2].ln===undefined}),'bad saved values repaired');
 // no stray text in the pictures of all 21 items
 ok(await ev(()=>D.GROUPS.find(g=>g.id==='xmas').items.every((it,ii)=>{const el={id:'q'+ii,type:'xmas',x:0,y:0};for(const k in it.d)el[k]=it.d[k];M.fit(el);return !/undefined|NaN/.test(SC.xmas(el,{uid:'u',bgrad:c=>c,def:k=>'url(#'+k+')'}))})),'no undefined/NaN in any picture');
 ok(!errs.length,'no page errors: '+errs.join(' | '));
 console.log(pass+' checks passed, '+fails+' failed');await b.close();process.exit(fails?1:0)})();

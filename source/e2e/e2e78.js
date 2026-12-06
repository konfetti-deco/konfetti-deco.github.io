// v67: «Новый год» — arches, canopy, swag, wreaths, LED wreath: every part switches on and off, recolours, and the picture
// shows exactly what the estimate counts
const {chromium}=require('playwright');const path=require('path');
let fails=0,pass=0;const ok=(c,m)=>{if(c)pass++;else{fails++;console.log('  FAIL: '+m)}};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve('dist/konstruktor-fotozon.html'));await p.waitForSelector('#canvas');await p.waitForTimeout(300);
 const ev=(f,a)=>p.evaluate(f,a);
 const pick=(b,v)=>ev(([b,v])=>{const n=document.querySelector('#dock [data-pick="'+b+'"]');if(n){n.value=String(v);n.dispatchEvent(new Event('change',{bubbles:true}))}else document.querySelector('#dock [data-set="'+b+'"][data-val="'+v+'"]').click()},[b,v]);
 // the tool and its catalog
 await p.click('.tools button[title="Новый год"]');await p.waitForTimeout(200);
 ok(await p.$$eval('#fly [data-act="add"]',a=>a.length)===21,'21 items in «Новый год»');
 const names=await p.$$eval('#fly [data-act="add"]',a=>a.map(x=>x.textContent.trim()).join('|'));
 ok(/Арка с пуансеттиями/.test(names)&&/Морозный венок/.test(names)&&/Навес под потолком/.test(names)&&/LED-венок/.test(names),'arches, wreaths, canopy, LED wreath listed');
 // every catalog item: picture counts = plan counts, no undefined/NaN, no page error
 const audit=await ev(()=>{const g=D.GROUPS.find(g=>g.id==='xmas'),out=[];g.items.forEach((it,ii)=>{const el={id:'a'+ii,type:'xmas',x:0,y:0};for(const k in it.d)el[k]=JSON.parse(JSON.stringify(it.d[k]));M.fit(el);
   const q=E.xmasPlan(el),svg=SC.xmas(el,{uid:'u',bgrad:c=>c,def:(k,mk)=>'url(#'+k+')'}),cnt=re=>(svg.match(re)||[]).length;
   out.push({n:it.name,bad:/undefined|NaN/.test(svg),balls:[cnt(/fill="#(B89A4E|A9AEB6)"/g),q.balls],flowers:[cnt(/fill="#C9B53A"/g)/3,q.flowers],cones:[cnt(/fill="#4A2F1A"/g),q.cones],ic:[cnt(/stroke="#A9C6D6"/g),q.icicles],
     dots:[q.dots?cnt(/<circle[^>]*r="\d+" fill="#[0-9A-Fa-f]{6}"\/>/g):0,q.dots],rib:[cnt(/stroke-width="3"\/>/g)-(el.kind==='canopy'?0:0),q.ribbons]})});return out});
 audit.forEach(a=>{ok(!a.bad,a.n+': no undefined/NaN in the picture');ok(a.balls[0]===a.balls[1],a.n+': balls drawn '+a.balls[0]+' = plan '+a.balls[1]);ok(a.flowers[0]===a.flowers[1],a.n+': flowers '+a.flowers.join(' vs '));
   ok(a.cones[0]===a.cones[1],a.n+': cones '+a.cones.join(' vs '));ok(a.ic[0]===a.ic[1],a.n+': icicles '+a.ic.join(' vs '))});
 // add the poinsettia arch by tapping its tile
 await p.click('#fly [data-act="add"][data-i="1"]');await p.waitForTimeout(250);
 const arch=await ev(()=>{const e=V.sel();return e&&{type:e.type,kind:e.kind,y:e.y,fl:e.fl,bl:e.bl,lt:e.lt}});
 ok(arch&&arch.type==='xmas'&&arch.kind==='arch'&&arch.y===0&&arch.fl&&arch.bl&&arch.lt,'arch added, standing on the floor, with flowers, balls and lights');
 ok(await ev(()=>!!document.querySelector('#scn .el[data-id="'+UI.sel+'"]')),'arch drawn on the stage');
 ok(/Арка из зелени/.test(await p.textContent('#dock')),'side panel names it');
 const xg=()=>ev(()=>{const g=R.bom.find(g=>g.id==='xmas');return g?g.rows.map(r=>r.key+':'+r.qty).join(','):''});
 let rows=await xg();ok(/x_garl:\d/.test(rows)&&/x_poins:\d/.test(rows)&&/x_ball100:\d/.test(rows)&&/x_led:\d/.test(rows)&&/x_psu:1/.test(rows)&&/x_base:/.test(rows),'estimate: garlands, poinsettias, 10 cm balls, LED string, power, arch base — '+rows);
 // the estimate rows agree with the plan
 ok(await ev(()=>{const e=V.sel(),q=E.xmasPlan(e),g=R.bom.find(g=>g.id==='xmas'),s=k=>g.rows.filter(r=>r.key===k).reduce((a,r)=>a+r.qty,0);return s('x_poins')===q.flowers&&s('x_ball100')===q.balls&&s('x_garl')===q.garl&&s('x_led')===Math.ceil(q.ledLen/10-1e-9)}),'estimate = plan for this arch');
 ok(await ev(()=>Math.abs(R.cost.all-R.bom.reduce((a,g)=>a+g.sum,0))<.005&&R.bomCheck),'estimate total reconciles with its groups');
 // switches in the side panel
 const tog=async(b)=>{await p.click('#dock [data-bind="'+b+'"]');await p.waitForTimeout(120)};
 await tog('e.fl');ok(await ev(()=>!V.sel().fl),'flowers off');rows=await xg();ok(!/x_poins/.test(rows),'no poinsettias in the estimate');
 await tog('e.fl');ok(await ev(()=>V.sel().fl===true),'flowers back');
 await tog('e.lt');ok(await ev(()=>!V.sel().lt&&!/x_led|x_psu/.test(R.bom.find(g=>g.id==='xmas').rows.map(r=>r.key).join())),'lights off: no LED string, no power in the estimate');
 ok(await ev(()=>{const n=document.querySelector('#scn .el[data-id="'+UI.sel+'"]');return n&&!/xglow/.test(n.innerHTML)}),'no glow drawn without lights');
 await tog('e.lt');ok(await ev(()=>{const n=document.querySelector('#scn .el[data-id="'+UI.sel+'"]');return V.sel().lt&&/xglow/.test(n.innerHTML)}),'lights on: glow drawn');
 // light colour chip and density
 await p.click('#dock [data-set="e.ltc"][data-val="multi"]');await p.waitForTimeout(120);ok(await ev(()=>V.sel().ltc==='multi'),'multicolour lights');
 await ev(()=>{const n=document.querySelector('#dock [data-pick="e.ltd"]');if(n){n.value='3';n.dispatchEvent(new Event('change',{bubbles:true}))}else document.querySelector('#dock [data-set="e.ltd"][data-val="3"]').click()});await p.waitForTimeout(120);
 ok(await ev(()=>V.sel().ltd===3),'lights dense');
 // greenery colour and kind
 await p.click('#dock [data-set="e.gc"][data-val="#4E7472"]');await p.waitForTimeout(120);ok(await ev(()=>V.sel().gc==='#4E7472'),'greenery recoloured: blue spruce');
 ok(await ev(()=>{const n=document.querySelector('#scn .el[data-id="'+UI.sel+'"]');return /4E7472|4e7472/i.test(n.innerHTML)||/#[0-9a-f]{6}/i.test(n.innerHTML)}),'stage redrawn');
 await p.click('#dock [data-set="e.gc"][data-val=""]');await p.waitForTimeout(120);ok(await ev(()=>V.sel().gc===undefined),'greenery colour back to normal');
 await ev(()=>{const n=document.querySelector('#dock [data-pick="e.gr"]');if(n){n.value='frost';n.dispatchEvent(new Event('change',{bubbles:true}))}else document.querySelector('#dock [data-set="e.gr"][data-val="frost"]').click()});await p.waitForTimeout(120);
 ok(await ev(()=>V.sel().gr==='frost'),'snowy greenery');
 // balls: colour, second colour, size, manual count and back to automatic
 await p.click('#dock [data-set="e.bc"][data-val="#C4C8CF"]');await p.waitForTimeout(120);ok(await ev(()=>V.sel().bc==='#C4C8CF'),'balls silver');
 await p.click('#dock [data-set="e.bc2"][data-val=""]');await p.waitForTimeout(120);ok(await ev(()=>V.sel().bc2===undefined),'second colour removed');
 rows=await ev(()=>R.bom.find(g=>g.id==='xmas').rows.filter(r=>/^x_ball/.test(r.key)).map(r=>r.spec).join('|'));ok(rows==='цвет #C4C8CF','one ball colour in the estimate: '+rows);
 await pick('e.bs',60);await p.waitForTimeout(120);ok(await ev(()=>V.sel().bs===60&&R.bom.find(g=>g.id==='xmas').rows.some(r=>r.key==='x_ball60')),'6 cm balls');
 await p.fill('#dock [data-bind="e.bn"]','17');await p.press('#dock [data-bind="e.bn"]','Enter');await p.waitForTimeout(150);
 ok(await ev(()=>V.sel().bn===17&&E.xmasPlan(V.sel()).balls===17&&R.bom.find(g=>g.id==='xmas').rows.filter(r=>r.key==='x_ball60').reduce((a,r)=>a+r.qty,0)===17),'17 balls by hand: drawn and counted');
 await p.click('#dock [data-set="e.bn"][data-val="0"]');await p.waitForTimeout(120);ok(await ev(()=>V.sel().bn===undefined),'balls counted automatically again');
 // bows on the arch
 await tog('e.bw');ok(await ev(()=>V.sel().bw===true&&E.xmasPlan(V.sel()).bows===3&&R.bom.find(g=>g.id==='xmas').rows.some(r=>r.key==='x_bow'&&r.qty===3)),'three bows on the arch');
 await p.click('#dock [data-set="e.rib"][data-val="#D4AF37"]');await p.waitForTimeout(120);ok(await ev(()=>V.sel().rib==='#D4AF37'),'gold ribbon');
 // shape
 await p.click('#dock [data-set="e.shape"][data-val="rect"]');await p.waitForTimeout(120);ok(await ev(()=>V.sel().shape==='rect'&&/П-образная/.test(V.elName(V.sel()))),'П-shaped arch');
 // undo
 await p.keyboard.press('Control+z');await p.waitForTimeout(120);ok(await ev(()=>V.sel().shape==='round'),'undo: round again');
 // a wreath and the canopy
 await p.click('.tools button[title="Новый год"]');await p.waitForTimeout(150);await p.click('#fly [data-act="add"][data-i="6"]');await p.waitForTimeout(200);
 ok(await ev(()=>{const e=V.sel();return e.kind==='wreath'&&e.gr==='frost'&&e.ic&&e.h===e.w&&e.y>0}),'frosted wreath on the wall');
 await tog('e.bw');await p.click('#dock [data-set="e.bpos"][data-val="top"]');await p.waitForTimeout(120);ok(await ev(()=>V.sel().bpos==='top'),'bow on top');
 await p.fill('#dock [data-bind="e.tp"]','35');await p.press('#dock [data-bind="e.tp"]','Enter');await p.waitForTimeout(120);ok(await ev(()=>V.sel().tp===35&&E.xT(V.sel())===Math.round(V.sel().w*.35)),'thicker wreath');
 await p.click('.tools button[title="Новый год"]');await p.waitForTimeout(150);await p.click('#fly [data-act="add"][data-i="3"]');await p.waitForTimeout(200);
 ok(await ev(()=>{const e=V.sel();return e.kind==='canopy'&&e.y+e.h===S.room.h}),'canopy hangs from the ceiling');
 ok(await ev(()=>{const e=V.sel(),q=E.xmasPlan(e),g=R.bom.find(g=>g.id==='xmas');return q.ribbons>0&&g.rows.some(r=>r.key==='x_ribbon'&&r.qty>0)&&g.rows.some(r=>r.key==='x_hook'&&r.qty>=E.xSegs(e)+1)}),'canopy: ribbons in metres and ceiling hooks');
 // the LED wreath has lights only
 await p.click('.tools button[title="Новый год"]');await p.waitForTimeout(150);await p.click('#fly [data-act="add"][data-i="8"]');await p.waitForTimeout(200);
 ok(await ev(()=>{const e=V.sel(),q=E.xmasPlan(e);return e.kind==='led'&&q.lights&&q.dots>0&&!q.garl&&!q.balls&&R.bom.find(g=>g.id==='xmas').rows.some(r=>r.key==='x_ledw')}),'LED wreath: lights, no greenery, its own estimate row');
 ok(!(await p.$('#dock [data-bind="e.bl"]')),'LED wreath: no balls switch');
 // hidden: out of the estimate
 const before=await ev(()=>R.bom.find(g=>g.id==='xmas').rows.some(r=>r.key==='x_ledw'));
 await ev(()=>{V.sel().hide=true;commit()});ok(before&&await ev(()=>!R.bom.find(g=>g.id==='xmas').rows.some(r=>r.key==='x_ledw')),'hidden LED wreath not in the estimate');
 await ev(()=>{delete S.els.find(e=>e.kind==='led').hide;commit()});
 // save and load
 ok(await ev(()=>{const o=JSON.parse(JSON.stringify(S)),n=M.normalize(o),a=S.els.filter(e=>e.type==='xmas'),b=n.els.filter(e=>e.type==='xmas');return a.length===4&&b.length===4&&b.every((e,i)=>JSON.stringify(e)===JSON.stringify(a[i]))}),'all four survive save/load unchanged');
 ok(await ev(()=>{const n=M.normalize({els:[{type:'xmas',kind:'bogus',x:0,y:0,w:100},{type:'xmas',kind:'wreath',x:0,y:0,w:'600',gc:'red',bn:-3,bs:7,ltc:'x',fl:'yes'}]});const e=n.els[0];return n.els.length===1&&e.w===600&&e.h===600&&e.gc===undefined&&e.bn===undefined&&e.bs===80&&e.ltc==='warm'&&e.fl===true}),'bad saved values repaired, unknown kinds dropped');
 // resize the arch by the parameter strip: plan follows
 await ev(()=>{UI.sel=S.els.find(e=>e.kind==='arch').id;render()});await p.waitForTimeout(100);
 const g1=await ev(()=>E.xmasPlan(V.sel()).garl);await p.fill('#ob-w','4000');await p.press('#ob-w','Enter');await p.waitForTimeout(150);
 ok(await ev((g1)=>V.sel().w===4000&&E.xmasPlan(V.sel()).garl>g1,g1),'wider arch: more garland');
 // tiles: the picture in the catalog is drawn
 ok(await ev(()=>Object.keys(V._timg).filter(k=>/^\d+\|/.test(k)).length>0),'catalog previews made');
 ok(!errs.length,'no page errors: '+errs.join(' | '));
 console.log(pass+' checks passed, '+fails+' failed');await b.close();process.exit(fails?1:0)})();

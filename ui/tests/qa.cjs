// Run with an existing Playwright installation and Edge. No server or download required.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const base=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
require('../sample.js');
require('../evidence.js');
(async()=>{
 assert.equal(QT.sample.pathFen.length,241);
 assert.equal(QT.sample.pathFen[0],0);
 assert.equal(QT.sample.pathFen[240],500);
 assert.ok(QT.sample.pathFen.every(x=>Number.isInteger(x)&&x>=0&&x<800));
 for(let i=0;i<=10;i++)assert.equal(QT.gap(i),500-100*i);
 for(let i=60;i<=80;i++)assert.equal(QT.band(i),i<75?'MID':'LOW');
 assert.equal((await QT.verify(false)).match,true);
 assert.equal((await QT.verify(true)).match,false);
 assert.equal(QT_UPSTREAM.kind,'UPSTREAM_BUILD_TIME_SYNTHETIC');
 assert.equal(QT_UPSTREAM.platform_commit,'853a5aa89ee1ec7a584b732df5f265afa57d3776');
 assert.equal(QT_UPSTREAM.tutorial_commit,'2438f620688096ee38a12a091f91b208d15a72a7');
 assert.deepEqual(QT_UPSTREAM.replay,{equal:true,independent_sample:false,performed:true});
 assert.equal(QT_UPSTREAM.execution_allowed,false);
 assert.equal(QT_UPSTREAM.actual_cost,'UNKNOWN');
 assert.equal(QT_UPSTREAM.axes.filter(a=>a.before!==a.after).length,1);
 assert.equal(QT_UPSTREAM.axes[0].id,'L');
 console.log('PASS synthetic fixture, 11 fee rates, 21 thresholds, two digests');
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const errors=[],requests=[];
 const output=process.argv[2];
 const screen=async(p,name)=>{
   if(!output)return;
   fs.mkdirSync(output,{recursive:true});
   await p.screenshot({path:path.join(output,name+'.png'),fullPage:true,animations:'disabled'});
 };
 const start=async(width,height,extra={})=>{
   const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce',
     isMobile:width<=430,hasTouch:width<=430,...extra});
   p.setDefaultTimeout(4500);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
   p.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url())});
   await p.goto(base);
   await p.waitForSelector('#plot svg');
   return p;
 };
 try{
 console.log('Edge',browser.version());
  const single=await start(390,844);
 await single.goto(pathToFileURL(path.resolve(__dirname,'../Quant_Tutorial.html')).href);
 await single.waitForSelector('#plot svg');
 await single.tap('[data-page="4"]');await single.waitForSelector('#ask:enabled');
 assert.match(await single.innerText('.result'),/摘要一致/);
 await single.tap('#engine-evidence');
 assert.match(await single.innerText('#content'),/浏览器没有运行 Python/);
 assert.match(await single.innerText('#content'),/LIQUIDITY_STRESS → NO_EXTREME/);
 assert.match(await single.innerText('#content'),/UNKNOWN/);
 await single.tap('#close');
 await single.close();
 console.log('PASS standalone HTML, touch navigation and digest');
 const p=await start(1536,1024);
 const at=s=>p.locator(s);
 const tap=s=>at(s).click();
 const read=s=>at(s).innerText();
 const result=async s=>assert.ok((await read('.result')).includes(s),s);
 const section=i=>tap('[data-page="'+i+'"]');
 await screen(p,'desktop');
 console.log('Desktop height',await p.evaluate(()=>document.body.scrollHeight));
 await result('+2.00');
 await at('#plot').press('Home');
 assert.equal(await at('#plot').getAttribute('aria-valuenow'),'0');
 await at('#plot').press('ArrowRight');
 assert.equal(await at('#plot').getAttribute('aria-valuenow'),'0.25');
 await at('#plot').press('End');
 assert.equal(await at('#plot').getAttribute('aria-valuenow'),'60');
 await at('#range').press('End');await result('−5.00');
 await at('#range').press('Home');await result('+5.00');
 await tap('#reset');await result('+2.00');
 await tap('#info');assert.match(await read('#content'),/UNKNOWN/);
 await p.keyboard.press('Escape');assert.equal(await at('dialog').isVisible(),false);
 await tap('#ask');await tap('#grade');assert.match(await read('#feedback'),/请先/);
 await tap('[value="1"]');await tap('#grade');assert.match(await read('#feedback'),/再想/);
 await tap('#close');assert.match(await read('#progress'),/0 \/ 5/);
 for(const [i,answer] of [0,1,2,0,1].entries()){
   assert.equal(await at('[aria-current]').getAttribute('data-page'),String(i));
   if(i===1){
     await tap('[data-bp="5"]');await result('0.00');
     await tap('[data-bp="6"]');await result('−1.00');
     await screen(p,'fees');
   }
   if(i===2){
     await screen(p,'threshold');
     await result('MID');await at('#range').press('End');await result('LOW');
     for(let j=0;j<5;j++)await at('#range').press('ArrowLeft');
     assert.equal(await read('output'),'0.75');await result('LOW');
     await at('#range').press('ArrowLeft');await result('MID');
   }
   if(i===3){
     for(const [j,s] of ['可按计划测试','独立性失效','触发停止条件','还无法判断'].entries()){
       await tap('[data-case="'+j+'"]'); await result(s);
     }
     await screen(p,'protocol');
   }
   if(i===4){
     await p.waitForSelector('#ask:enabled');await result('摘要一致');
     await tap('#engine-evidence');
     assert.match(await read('#content'),/构建期/);
     assert.match(await read('#content'),new RegExp(QT_UPSTREAM.fingerprints.input_sha));
     await screen(p,'upstream-evidence');
     await tap('#close');
     await tap('[data-copy="1"]');await p.waitForSelector('#ask:enabled');
     await result('摘要不同');await screen(p,'evidence');
     await tap('[data-copy="0"]');await tap('#verify');await p.waitForSelector('#ask:enabled');
     await result('摘要一致');
   }
   await tap('#ask');await tap('[value="'+answer+'"]');
   if(i===0)await screen(p,'question');
   await tap('#grade');assert.match(await read('#feedback'),/答对/);
   await tap('#grade');
 }
 assert.match(await read('#dialogTitle'),/5 \/ 5/);
 await screen(p,'notebook');
 const [file]=await Promise.all([p.waitForEvent('download'),tap('#export')]);
 const body=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
 assert.equal(body.completed,5);
 assert.match(body.lessons[0].scenario,/3 bp/);
 assert.match(body.lessons[1].scenario,/6 bp/);
 assert.equal(body.exportChecks.original.match,true);
 assert.equal(body.exportChecks.copy.match,false);
 assert.equal(body.engineReplay,null);
 assert.deepEqual(body.upstreamEvidence,QT_UPSTREAM);
 assert.equal(body.upstreamEvidence.replay.independent_sample,false);
 await p.reload();assert.match(await read('#progress'),/5 \/ 5/);
 await tap('#notes');await tap('#clear');await tap('#back');await tap('#clear');await tap('#confirm');
 assert.match(await read('#progress'),/0 \/ 5/);
 await result('+2.00');
 console.log('PASS plot, keyboard, modals, retries, 5 tasks, 4 scenarios, JSON, persistence, reset');
 for(const [width,height] of [[1536,1024],[1366,768],[1024,768],[912,800],[768,1024],[430,900],[390,844],[360,780],[320,700]]){
   const q=await start(width,height);
   if(width===390)await screen(q,'mobile');
   if(width===1366)await screen(q,'laptop');
   console.log(width,'initial height',await q.evaluate(()=>document.body.scrollHeight));
   for(let lang=0;lang<2;lang++){
     if(lang)await q.click('#lang');
     for(let i=0;i<5;i++){
       await q.click('[data-page="'+i+'"]');
       if(width===390&&lang)await screen(q,'en-'+i);
       if(i===4){await q.click('#engine-evidence');const bad=await q.evaluate(()=>{const d=document.querySelector('dialog');return d.scrollWidth>d.clientWidth+2});assert.equal(bad,false);if(width===390&&lang)await screen(q,'mobile-upstream');await q.click('#close')}
       const problems=await q.evaluate(()=>[...document.querySelectorAll('body,nav,header .wrap,.lab,#paper,aside,button,.track,footer .wrap')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.tagName));
       assert.deepEqual(problems,[],[width,lang,i,problems].join(' '));
     }
   }
   if(width===390){
     await q.tap('[data-page="1"]');await q.tap('[data-bp="6"]');
     assert.match(await q.innerText('.result'),/−1.00/);
     await q.tap('#ask');await q.tap('[value="1"]');await q.tap('#grade');
     assert.match(await q.innerText('#feedback'),/Correct/);
   }
   await q.close();
 }
 await section(0);
 await p.evaluate(()=>localStorage.setItem('quant-tutorial:QT-FIXED-01:v1','{bad json'));
 await p.reload();await result('+2.00');
 await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
 await p.reload();await tap('#notes');assert.match(await read('#content'),/未允许保存/);
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 console.log('PASS 90 layout checks, mobile touch, corrupt and blocked storage, zero external requests and browser errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

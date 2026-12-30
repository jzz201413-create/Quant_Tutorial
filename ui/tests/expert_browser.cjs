const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
require('../expert.js');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'}),errors=[];
 const out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});
 try{
 for(const file of ['index.html','Quant_Tutorial.html']){
 const page=await browser.newPage({offline:true,viewport:{width:1366,height:800}});
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',q=>{if(/^https?:/.test(q.url()))errors.push(q.url())});
 await page.goto(pathToFileURL(path.resolve(__dirname,'..',file)).href+'#lab');
 await page.click('[data-tab="3"]');await page.waitForSelector('#expert-board');
 assert.equal(await page.innerText('#expert-out-scale'),'1,000,000');
 assert.match(await page.innerText('#reading'),/25.[23]%/);
 await page.press('#expert-scale','End');
 assert.equal(await page.innerText('#expert-out-scale'),'100,000,000');
 await page.selectOption('#expert-risk','null');assert.match(await page.innerText('#reading'),/ABSTAIN/);
 await page.click('#expert-riskOn');assert.doesNotMatch(await page.innerText('#reading'),/ABSTAIN/);
 await page.selectOption('#expert-microA','HALT');
 const[d]=await Promise.all([page.waitForEvent('download'),page.click('#downloadExpert')]);const r=JSON.parse(fs.readFileSync(await d.path(),'utf8'));assert.ok(QTExpert.verify(r));if(out)await d.saveAs(path.join(out,file+'.json'));
 await page.click('#restore');
 for(const width of [1366,1024,768,500,390,360,320]){
 await page.setViewportSize({width,height:820});
 for(let lang=0;lang<2;lang++){
 const bad=await page.evaluate(()=>[...document.querySelectorAll('body,header .wrap,#studio,#studio nav,#studio button,.sheet,#expert-board,.expert-legend,.expert-rows,.expert-controls,.expert-curve,#reading,#studio aside')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.className||el.tagName));
 assert.deepEqual(bad,[],[file,width,lang,bad].join(' '));
 if(out&&file==='Quant_Tutorial.html'&&((width===1366&&!lang)||(width===390&&lang)))await page.screenshot({fullPage:true,path:path.join(out,width+'.png')});
 await page.click('#lang');
 }}
 await page.click('[data-tab="0"]');assert.match(await page.innerText('#reading'),/0.118/);
 await page.click('#switchLab');await page.waitForSelector('#plot');await page.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS: 28 expert layout states, keyboard/toggle/abstain/JSON/old route, no HTTP requests or JS errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

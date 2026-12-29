// node ui/tests/lab.cjs firefox|edge [artifact-directory]
const {firefox,chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
require('../panel.js');
const [browserName='firefox',out]=process.argv.slice(2);
(async()=>{
  const browser=await (browserName==='firefox'?firefox:chromium).launch({
    headless:true,...(browserName==='edge'?{channel:'msedge'}:{})});
  console.log(process.platform,browserName,browser.version());
  const errors=[];
  try{
    if(out)fs.mkdirSync(out,{recursive:true});
    for(const file of ['Quant_Tutorial.html','index.html']){
      const page=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1366,height:800}});
      page.setDefaultTimeout(5000);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
      page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
      const click=s=>page.click(s),tab=i=>click('[data-tab="'+i+'"]');
      const expect=async s=>assert.ok((await page.innerText('#reading')).includes(s),s);
      await page.goto(pathToFileURL(path.resolve(__dirname,'..',file)).href+'#lab');
      await page.waitForSelector('#reading');
      await expect('0.118');await expect('-0.585');
      if(out&&file==='Quant_Tutorial.html'){
        const [base]=await Promise.all([page.waitForEvent('download'),click('#downloadLab')]);
        await base.saveAs(path.join(out,browserName+'-default.json'));
        assert.ok(await QTPanel.verify(JSON.parse(fs.readFileSync(await base.path(),'utf8'))));
      }
      await page.press('#shock','Home');await expect('1.000');
      await page.press('#day','End');assert.ok(await page.isDisabled('#shock'));
      await page.press('#weight','End');assert.equal(await page.inputValue('#weight'),'4');
      await click('#lang');assert.equal(await page.inputValue('#day'),'19');
      await click('#restore');await tab(1);await expect('-120 bp');
      await page.press('#weight','ArrowRight');await page.press('#weight','ArrowRight');await expect('-219 bp');
      assert.equal(await page.innerText('#out-weight'),'2');
      await tab(2);await expect('-26 bp');await page.press('#fee','Home');await expect('+94 bp');
      await page.press('#fee','End');await expect('-146 bp');
      await page.press('#interval','End');await expect('+36 bp');
      await click('#restore');await page.press('#interval','ArrowRight');await expect('+11 bp');
      const [download]=await Promise.all([page.waitForEvent('download'),click('#downloadLab')]);
      const record=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
      assert.ok(await QTPanel.verify(record));assert.equal(record.results.fees.net,11);
      if(out&&file==='Quant_Tutorial.html')await download.saveAs(path.join(out,browserName+'.json'));
      await click('#restore');await click('#lang');
      for(const width of [1366,1024,912,768,390,360,320]){
        await page.setViewportSize({width,height:820});
        for(let lang=0;lang<2;lang++){
          for(let i=0;i<3;i++){
            await tab(i);
            const bad=await page.evaluate(()=>[...document.querySelectorAll('body,header .wrap,#studio,#studio nav,#studio button,.sheet,#board,table,.knobs,label,#reading,#studio aside')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.id||el.tagName));
            assert.deepEqual(bad,[],[file,width,lang,i,bad].join(' '));
            if(out&&file==='Quant_Tutorial.html'&&((width===1366&&!lang)||(width===390&&lang))){
              await page.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)});
              await page.screenshot({fullPage:true,path:path.join(out,browserName+'-'+width+'-'+(i+1)+'.png')});
            }
          }
          await click('#lang');
        }
      }
      await page.tap('#switchLab');await page.waitForSelector('#plot');
      await click('[data-page="2"]');await page.press('#range','Home');
      await click('#switchLab');await page.waitForSelector('#reading');
      await click('#switchLab');await page.waitForSelector('#range');
      assert.equal(await page.inputValue('#range'),'60');
      console.log(file,'PASS 42 layouts, sliders, reset, locale, download/replay, touch, return to course');
      await page.close();
    }
    assert.deepEqual(errors,[]);console.log('PASS no page errors or HTTP(S) requests');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

// Offline Edge acceptance using the built-in DevTools protocol. No npm dependencies.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn,spawnSync}=require('node:child_process'),{pathToFileURL}=require('node:url');
const ui=process.argv[2]||path.resolve(__dirname,'..');
const edge=process.env.EDGE_PATH||path.join(process.env['ProgramFiles(x86)']||'C:\\Program Files (x86)','Microsoft','Edge','Application','msedge.exe');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'qt-offline-'));
const single=path.join(tmp,'standalone.html');fs.copyFileSync(path.join(ui,'Quant_Tutorial.html'),single);
const child=spawn(edge,['--headless','--disable-gpu','--no-first-run','--no-default-browser-check',
 '--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions',
 '--remote-debugging-port=0','--remote-debugging-address=127.0.0.1','--user-data-dir='+path.join(tmp,'profile'),'about:blank'],
 {stdio:'ignore',windowsHide:true});
let id=0,session,errors=[],downloads=[],socket;
const pending=new Map();
function receive(data){
  const msg=JSON.parse(data);
  if(msg.id){const p=pending.get(msg.id);if(p){pending.delete(msg.id);clearTimeout(p.timer);msg.error?p.reject(Error(msg.error.message)):p.resolve(msg.result)}}
  if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.text);
  if(msg.method==='Log.entryAdded'&&msg.params.entry.level==='error')errors.push(msg.params.entry.text);
  if(msg.method==='Network.requestWillBeSent'&&/^https?:/i.test(msg.params.request.url))errors.push(msg.params.request.url);
  if(msg.method==='Browser.downloadWillBegin')downloads.push(msg.params);
}
function send(method,params={},sid=session){
 return new Promise((resolve,reject)=>{
  const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(Error('Timeout '+method))},10000);
  pending.set(n,{resolve,reject,timer});
  socket.send(JSON.stringify({id:n,method,params,...(sid?{sessionId:sid}:{})}));
 });
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function ev(expression){
 const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
 return r.result.value;
}
async function wait(expr){for(let i=0;i<100;i++){try{if(await ev(expr))return}catch{}await delay(50)}console.error('Diagnostics',await ev('location.href'),errors);throw Error('Wait '+expr)}
const click=s=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)throw Error('missing '+${JSON.stringify(s)});e.click();return true})()`);
const text=s=>ev(`document.querySelector(${JSON.stringify(s)})?.innerText`);
async function key(sel,key,code,vk){
 await ev(`document.querySelector(${JSON.stringify(sel)}).focus()`);
 await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk});
}
async function size(width){await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:false})}
async function checkDownload(button){
 const count=downloads.length;await click(button);
 for(let i=0;i<100&&downloads.length===count;i++)await delay(50);
 assert.ok(downloads.length>count,'download '+button);
 const file=path.join(tmp,downloads.at(-1).guid);
 for(let i=0;i<100&&!fs.existsSync(file);i++)await delay(50);
 return file;
}
(async()=>{
 try{
 const portFile=path.join(tmp,'profile','DevToolsActivePort');
 for(let i=0;i<200&&!fs.existsSync(portFile);i++)await delay(50);
 if(!fs.existsSync(portFile))throw Error('Edge did not expose local debugging endpoint');
 const [port,endpoint]=fs.readFileSync(portFile,'utf8').trim().split(/\r?\n/);
 socket=new WebSocket('ws://127.0.0.1:'+port+endpoint);
 await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject});
 socket.onmessage=e=>receive(e.data);
 const ver=await send('Browser.getVersion',{},null);console.log(ver.product);
 await send('Browser.setDownloadBehavior',{behavior:'allowAndName',downloadPath:tmp,eventsEnabled:true},null);
 const target=await send('Target.createTarget',{url:'about:blank'},null);
 session=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true},null)).sessionId;
 for(const m of ['Runtime.enable','Page.enable','Network.enable','Log.enable'])await send(m);
 await send('Network.setBlockedURLs',{urls:['http://*','https://*','ws://*','wss://*']});
 for(const file of [path.join(ui,'index.html'),single]){
  try{await ev('localStorage.clear()')}catch{}
  const url=pathToFileURL(file).href;
  await size(1366);await send('Page.navigate',{url});await wait('location.href==='+JSON.stringify(url)+"&&!!document.querySelector('#plot svg')");
  await click('#startGuide');await wait("!!document.querySelector('#shock')");
  assert.match(await text('#reading'),/-0.585/);assert.match(await text('#reading'),/0.118/);
  await key('#shock','Home','Home',36);assert.match(await text('#reading'),/1.000/);
  await click('#walkNext');await wait("!!document.querySelector('#interval')");
  assert.match(await text('#reading'),/-26 bp/);
  await key('#interval','ArrowRight','ArrowRight',39);assert.match(await text('#reading'),/\+11 bp/);
  const panelFile=await checkDownload('#downloadLab'),panel=JSON.parse(fs.readFileSync(panelFile,'utf8'));
  require(path.join(ui,'panel.js'));assert.ok(await QTPanel.verify(panel));assert.equal(panel.results.fees.net,11);
  const replay=(script,file)=>{const r=spawnSync('python',['-B',path.join(ui,'tests',script),file],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);console.log(r.stdout.trim())};
  replay('replay.py',panelFile);
  await click('#walkNext');await click('[data-tab="1"]');assert.match(await text('#reading'),/-120 bp/);
  await key('#weight','ArrowRight','ArrowRight',39);await key('#weight','ArrowRight','ArrowRight',39);
  await click('[data-tab="3"]');await wait("!!document.querySelector('#expert-board')");
  await key('#expert-scale','End','End',35);
  await ev("document.querySelector('#expert-risk').value='null';document.querySelector('#expert-risk').dispatchEvent(new Event('input',{bubbles:true}))");
  assert.match(await text('#reading'),/ABSTAIN/);
  const expertFile=await checkDownload('#downloadExpert'),expert=JSON.parse(fs.readFileSync(expertFile,'utf8'));
  require(path.join(ui,'expert.js'));assert.ok(QTExpert.verify(expert));
  replay('expert_replay.py',expertFile);
  for(const width of [1366,390,320]){
   await size(width);
   for(let lang=0;lang<2;lang++){
    for(let page=0;page<9;page++){
     if(page===0){await click('#switchLab');await wait("!!document.querySelector('#courseSource')")}
     else if(page<5)await click('[data-page="'+page+'"]');
     else if(page===5){await click('#switchLab');await wait("!!document.querySelector('#studio:not([hidden])')");await click('[data-tab="0"]')}
     else await click('[data-tab="'+(page-5)+'"]');
     const card=page<5?'#courseSource .source-card':'#studio .source-card';
     await wait('!!document.querySelector('+JSON.stringify(card)+')');
     await key(card+' summary',' ','Space',32);
     assert.equal(await ev('document.querySelector('+JSON.stringify(card)+').open'),true);
     assert.match(await ev('document.querySelector('+JSON.stringify(card+' a')+').href'),/^https:\/\//);
     assert.equal(await ev('document.querySelectorAll('+JSON.stringify(card+' .source-chain li')+').length'),5);
     const overflow=await ev("[...document.querySelectorAll('body,header .wrap,.lab,.source-card,.source-chain,.walk,nav')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.className||e.tagName)");
     assert.deepEqual(overflow,[],[width,lang,page].join('/'));
     await key(card+' summary',' ','Space',32);
    }
    await click('#lang');
   }
  }
  await click('#switchLab');await wait("!document.body.classList.contains('inLab')");
  for(let i=0;i<5;i++){
   await click('[data-page="'+i+'"]');await wait('document.querySelector("[data-page][aria-current]")?.dataset.page==="'+i+'"');
   await click('#ask');
   await click('input[name="answer"][value="'+[0,1,2,0,1][i]+'"]');
   assert.equal(await ev("document.querySelector('#content input:checked')?.value"),String([0,1,2,0,1][i]));
   await click('#grade');
   assert.match(await text('#feedback'),/答对|Correct/,'lesson '+i);await click('#close');
  }
  await click('#notes');const notebook=JSON.parse(fs.readFileSync(await checkDownload('#export'),'utf8'));
  assert.equal(notebook.completed,5);assert.equal(notebook.exportChecks.original.match,true);
  await click('#close');
  await click('#localFeedback');await wait("!!document.querySelector('#feedbackText')");
  const feedback=fs.readFileSync(await checkDownload('#content .feedback-actions button:last-child'),'utf8');
  assert.ok(feedback.includes('操作步骤')||feedback.includes('Steps'));
  await click('#close');console.log('PASS',path.basename(file),'2 guided exercises, replayed exports, expert abstain, 54 source/layout/keyboard states, local feedback');
 }
 assert.deepEqual(errors,[]);console.log('PASS no external requests or page errors');
 }finally{socket?.close();child.kill();console.log('Temporary browser evidence:',tmp)}
})().catch(e=>{console.error(e);process.exitCode=1});

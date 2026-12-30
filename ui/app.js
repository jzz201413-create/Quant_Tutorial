'use strict';
const key='quant-tutorial:QT-FIXED-01:v1';
const saved = (()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}})();
const valid=(v,min,max,fallback)=>Number.isInteger(v)&&v>=min&&v<=max?v:fallback;
let lang=saved.lang===1?1:0, page=valid(saved.page,0,4,0);
let bp=valid(saved.bp,0,10,3), low=valid(saved.low,60,80,70), caseId=valid(saved.caseId,0,3,0);
let changed=false, digest=null, checkId=0, storageOK=true;
const done=lessons.map((l,i)=>{
  const v=saved.done?.[i];
  return i<2?valid(v,0,10,null):i===2?valid(v,60,80,null):i===3?valid(v,0,3,null):
    ['original','copy'].includes(v)?v:null;
});
const t=(zh,en)=>lang?en:zh;
const L=pair=>pair[lang];
const unit=()=>t('元','CNY');
const count=()=>done.filter(v=>v!==null).length;
const current=()=>[bp,bp,low,caseId,changed?'copy':'original'][page];
function save(){
  try {localStorage.setItem(key,JSON.stringify({lang,page,bp,low,caseId,done}));storageOK=true}
  catch{storageOK=false}
}
const dialog=$('dialog');
function progress(){
  $('nav').setAttribute('aria-label',t('学习路径','Course path'));
  $('nav').innerHTML=lessons.map((l,i)=>`<button data-page="${i}" aria-label="${i+1} ${L(l.name)} ${done[i]!==null?t('已完成','completed'):''}" ${i===page?'aria-current="step"':''}>
    <span>${done[i]!==null?icon('check'):'0'+(i+1)}</span><strong>${L(l.name)}</strong><small>${L(l.short)}</small></button>`).join('<i></i>');
  $('#progress').innerHTML=t('学习进度','Progress')+` <b>${count()} / 5</b><em>${lessons.map((_,i)=>`<i class="${done[i]!==null?'done':''}"></i>`).join('')}</em>`;
  $('#ask').innerHTML=(done[page]!==null?t('复习本节问题','Review question'):t('回答本节问题','Answer question'))+icon('arrow');
}
function render(focus=false){
  document.documentElement.lang=t('zh-CN','en');
  const l=lessons[page];
  document.title=L(l.name)+' · Quant_Tutorial';
  $('#notes').innerHTML=icon('notes')+t('研究记录','Notebook');
  $('#lang').innerHTML=icon('globe')+t('EN','中文');
  $('#lang').setAttribute('aria-label',t('Switch to English','切换为中文'));
  $('#startGuide').textContent=t('新手导览','Quick guide');
  $('#localFeedback').textContent=t('本地反馈','Local feedback');
  $('#courseSource').innerHTML=QTSource.card(page,lang);
  $('#info').innerHTML=icon('data')+t('固定合成样本','Fixed synthetic sample')+icon('info');
  $('#safety').innerHTML=icon('shield')+t('仅供教学 · 无真实行情或交易','Education only · No market data or trading');
  $('h1').textContent=L(l.title);
  $('#lead').textContent=L(l.lead);
  $('#tipTitle').innerHTML=icon('bulb')+t('观察提示','What to notice');
  progress();
  const title=(s,extra='')=>`<div class="paperHead"><h2 id="paperTitle">${s}</h2>${extra}</div>`;
  const range=(label,min,max)=>`<div class="control"><div><label for="range">${label}</label>
    <button id="reset" aria-label="${t('恢复默认值','Reset value')}" title="${t('恢复默认值','Reset value')}">${icon('reset')}</button><output for="range"></output></div>
    <input id="range" type="range" min="${min}" max="${max}" step="1">
    <div class="ticks"><span>${fmt(min)}</span><span>${fmt(max)}</span></div></div>`;
  let html;
  if(page===0)html=title(t('毛收益路径','Gross gain')+' <small>'+unit()+'</small>',
    `<div class="legend"><span>${t('假想毛收益','Gross')}</span><span>${t('单边费用','Fee')}</span></div>`)+
    `<div id="plot" tabindex="0" role="slider" aria-label="${t('合成路径，左右键逐点查看','Synthetic path, use arrow keys to inspect')}" aria-valuemin="0" aria-valuemax="60"></div>`+range(t('单边费率','One-way fee'),0,10);
  if(page===1)html=title(t('扣费后差额','After one fee')+' <small>'+unit()+'</small>','<small>'+t('横轴 · 单边费率','Fee rate')+' (bp)</small>')+
    '<div id="bars"></div>'+range(t('单边费率','One-way fee'),0,10);
  if(page===2)html=title(t('相对金额分位','Amount percentile'))+
    `<div class="ruler"><div class="track"><b>0.75</b><span>LOW</span><span>MID</span><span>HIGH</span>
    <small>0.50</small><small id="edge"></small><small>0.90</small><small>1.00</small></div></div>
    <p class="caption">${t('局部刻度 0.50–1.00 · 低界含等号。分位表示在参考分布中的位置。','Zoomed to 0.50–1.00. LOW includes the boundary. A percentile gives relative rank.')}</p>`+range(t('低界','Low cutoff'),60,80);
  if(page===3)html=title(t('研究流程','Study protocol'))+
    `<ol id="timeline">${[['训练','Train','设定终点和可比基准','Define endpoint and baseline'],['验证','Validate','检验成本假设，记录所有尝试','Check costs and log every attempt'],['冻结','Freeze','锁定规则，隔开标签窗口','Lock rules and separate label windows'],['最终测试','Final test','仅使用未参与调参的数据','Use data untouched by tuning']].map(([a,b,c,d],i)=>`<li><span>0${i+1}</span><b>${t(a,b)}</b>${t(c,d)}</li>`).join('')}</ol>
    <div class="options">${scenarios.map((s,i)=>`<button data-case="${i}">${L(s.label)}</button>`).join('')}</div>`;
  if(page===4)html=title(t('样本指纹','Sample fingerprints'))+`<div class="hashes">
    <b>${t('基准摘要','Expected')} · QT-FIXED-01</b><code>${QT.expected}</code>
    <b>${t('本次计算','Computed')}</b><code id="hash"></code>
    <p class="caption">${t('此处仅核对本地样本。上游构建期快照是另一份固定材料，不是本次页面计算。','Checks the local fixture only. The upstream build-time snapshot is a separate fixed artifact, not a live calculation.')}</p></div>
    <div class="options"><button data-copy="0">${t('固定原样本','Original')}</button><button data-copy="1">${t('副本 +0.01 元','Copy +¥0.01')}</button><button id="verify">${t('重新核对','Recheck')}</button><button id="engine-evidence">${t('上游固定证据','Upstream evidence')}</button></div>`;
  $('#paper').innerHTML=html;
  if(page<=2){
    $('#range').oninput=e=>adjust(Number(e.target.value));
    $('#reset').onclick=()=>adjust(page===2?70:3);
    if(page===0)observer.observe($('#plot'));
  }
  update();
  if(focus){$('h1').focus({preventScroll:true}); window.scrollTo(0,0)}
  save();
}
function fmt(n){return page===2?fraction(n):n+' bp'}
function adjust(n){
  if(page===2) low=n;
  else bp=n;
  update();save();
}
function summary(title,value,suffix,rows,tip){
  $('#summary').innerHTML=`<h2 id="resultTitle">${title}</h2><div class="result ${suffix?'':'phrase'}">${value} <small>${suffix}</small></div>
    <dl>${rows.map(([label,n])=>`<div><dt>${label}</dt><dd>${n}</dd></div>`).join('')}</dl>`;
  $('#tip').textContent=tip;
}
function update(){
  if(page<=2){
    const n=current(),input=$('#range');
    input.value=n;
    input.style.setProperty('--p',((n-input.min)/(input.max-input.min)*100)+'%');
    input.setAttribute('aria-valuetext',fmt(n));
    $('output').textContent=fmt(n);
  }
  if(page<=1){
    if(page===0)drawPath(bp,t);
    else drawBars(bp,t);
    const v=QT.gap(bp);
    const tip=page===0?t('这里只扣了一次费用，退出成本、税费和滑点都还未知。','Only one fee is included. Exit costs, taxes and slippage are unknown.'):
      t('按 10,000 元计算，5 bp 恰好抵消毛收益。','On ¥10,000, 5 bp exactly offsets the gain. ')+
      (v>0?t('再加 '+v/100+' bp，差额就归零。','Another '+v/100+' bp would leave zero.'):v<0?t('当前费用已超过毛收益。','Fees now exceed the gain.'):t('再加 1 bp 就变成负数。','One more bp turns the gap negative.'));
    summary(t('扣费后差额','After one fee'),money(v),unit(),[[t('假想毛收益','Gross gain'),'+5.00 '+unit()],[t('单边费用','One-way fee'),money(-QT.fee(bp))+' '+unit()]],tip);
  }else if(page===2){
    $('.track').style.setProperty('--edge',(low-50)*2+'%');
    $('#edge').textContent=fraction(low);
    $('.track').classList.toggle('low',low>=75);
    summary(t('金额分类','Amount band'),QT.band(low),'',[[t('固定高界','Upper cutoff'),'0.90'],[t('固定冲击分位','Impact percentile'),'0.97']],
      low<75?t('0.75 高于低界，落在中间区间。试着把低界调到 0.75，留意等号归哪一侧。','0.75 is above the low cutoff. Try setting the cutoff to 0.75 to see where equality falls.'):
      t('0.75 小于或等于低界，归入 LOW。变化的是规则，观测值保持不变。','0.75 is at or below the cutoff. The rule changed while the observation stayed fixed.'));
  }else if(page===3){
    const scenario=scenarios[caseId];
    document.querySelectorAll('[data-case]').forEach((b,i)=>b.setAttribute('aria-pressed',i===caseId));
    document.querySelectorAll('li').forEach((li,i)=>li.classList.toggle('active',i===scenario.step));
    summary(t('情景判断','Decision'),L(scenario.result),'',[[t('假想情景','Scenario'),L(scenario.label)],[t('真实成交','Real fills'),'UNKNOWN']],L(scenario.note));
  }else verifySample();
}
async function verifySample(){
  const id=++checkId;
  digest=null;
  document.querySelectorAll('[data-copy]').forEach((b,i)=>b.setAttribute('aria-pressed',!!i===changed));
  $('#hash').textContent='…';
  $('#ask').disabled=true;
  let result;
  try{ result=await QT.verify(changed) }catch{ result=null }
  if(id!==checkId||page!==4)return;
  digest=result;
  $('#ask').disabled=false;
  $('#hash').textContent=result?.hex??t('浏览器不支持本地核对，请通过 localhost 打开。','Digest unavailable. Open on localhost.');
  summary(t('核对结果','Digest check'),!result?t('无法核对','Unavailable'):result.match?t('摘要一致','Match'):t('摘要不同','Mismatch'),'',
    [[t('样本终点','Endpoint'),(changed?'5.01':'5.00')+' '+unit()],[t('独立样本数','Distinct samples'),'1']],
    !result?t('核对未执行，不能报告复现成功。','No check ran. Do not claim a match.'):result.match?t('同一份输入得到相同摘要。重复核对不会多出一个独立样本。','The input matches the reference. Repeating the check adds no independent data.'):
    t('先检查输入差异，再解释结果。副本仅用于对照，原样本没有被改写。','Inspect input differences first. A comparison copy leaves the original untouched.'));
}
const observer=new ResizeObserver(()=>{if(page===0&&$('#plot'))drawPath(bp,t)});
function navigate(i){
  observer.disconnect();checkId++;$('#ask').disabled=false;
  page=i;changed=false;digest=null;
  render(true);
}
$('nav').onclick=e=>{
  const b=e.target.closest('button');
  if(b)navigate(+b.dataset.page);
};
$('#paper').onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-bp')){adjust(+b.dataset.bp);$('#bars [aria-pressed=true]').focus({preventScroll:true})}
  if(b.hasAttribute('data-case')){caseId=+b.dataset.case;update();save()}
  if(b.hasAttribute('data-copy')){changed=!!Number(b.dataset.copy);verifySample()}
  if(b.id==='verify')verifySample();
  if(b.id==='engine-evidence')showUpstream();
};
$('#lang').onclick=()=>{lang=1-lang;observer.disconnect();render()};

function openPanel(title,html){
  $('#dialogTitle').textContent=title;
  $('#close').setAttribute('aria-label',t('关闭','Close'));
  $('#close').innerHTML=icon('close');
  $('#content').innerHTML=html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
$('#close').onclick=()=>dialog.close();

function showUpstream(){
  const e=globalThis.QT_UPSTREAM;
  openPanel(t('上游固定教学证据（构建期）','Fixed upstream teaching evidence (build time)'), '');
  const panel=$('#content');
  const add=(tag,value)=>{const n=document.createElement(tag);n.textContent=String(value);panel.append(n);return n;};
  if(!e || e.kind!=='UPSTREAM_BUILD_TIME_SYNTHETIC' || e.mode!=='SYNTHETIC_ONLY'){
    add('p',t('上游证据缺失，保持 UNKNOWN。','Upstream evidence unavailable; UNKNOWN.'));return;
  }
  add('p',t('以下来自发布版本的 course.py 实际离线输出。浏览器没有运行 Python 或 MarketExpert；本材料独立于 QT-FIXED-01，不是行情、预测或交易。','This fixed artifact was generated offline by the released course.py. The browser did not run Python or MarketExpert. It is separate from QT-FIXED-01; no market data, prediction or trading.'));
  for(const a of e.axes) add('p',a.id+' · '+a.before+' → '+a.after+' · Q='+a.quality);
  add('p',t('只有 L 改变；输入及指标注册表不变。质量不是收益概率，750日参考未满足。','Only L changes; input and registry stay fixed. Quality is not a probability of profit; the 750-day reference is unavailable.'));
  add('p',t('上游重复核验（构建期）','Upstream replay (build time)')+': '+String(e.replay.equal)+' · '+t('不是独立样本','not an independent sample'));
  for(const [label,hash] of Object.entries(e.fingerprints)){add('b',label);add('code',hash);}
  add('p','Quant_Platform '+e.platform_commit+' · '+e.environment.python+' / NumPy '+e.environment.dependencies.numpy+' / scikit-learn '+e.environment.dependencies['scikit-learn']);
  add('p',t('真实费用、未来收益、实际头寸：UNKNOWN；风险覆盖：DISABLED。','Actual costs, future returns and positions: UNKNOWN; risk overlay: DISABLED.'));
}

$('#info').onclick=()=>openPanel(t('固定合成样本','Fixed synthetic sample'),`
<h3>QT-FIXED-01 · SYNTHETIC_ONLY</h3>
<p>${t('基数 10,000 元。横轴为模拟位置 0–60，每 0.25 一点，共 241 点。固定锚点间做线性插值，再用种子 1230 加入扰动。终点固定为 +5 元。','Base ¥10,000. Positions 0–60 at 0.25 intervals give 241 points. Linear interpolation between fixed anchors and noise seeded with 1230 give a fixed endpoint of +¥5.')}</p>
<p>${t('单边费用 = 基数 × 费率 ÷ 10,000。虚线是扣一次费用的参照，沿途不重复扣费。真实费用、成交量和未来收益标签均为 UNKNOWN。','One fee = base × bp ÷ 10,000. The dashed line is a single fee reference, never charged repeatedly. Actual costs, fills and future return labels are UNKNOWN.')}</p>
<h3>${t('如何读课程状态卡','Reading the course axes')}</h3>
<p>${t('L 流动性、T 趋势参与、R 风险、I 行业结构、AR 行业残差共振描述不同侧面。成交额不能辨认净流入，共振无法证明机构同仓。覆盖质量 Q=1 也不代表 100% 会盈利。','L liquidity, T trend participation, R risk, I industry structure and AR residual co-movement are descriptive. Volume does not identify net inflows. Co-movement cannot prove shared holdings. Coverage Q=1 is no probability of profit.')}</p>
<p>${t('第三节仅练习金额分位分类，冲击分位固定为 0.97。第四节为假想流程。此页面不运行 MarketExpert。第五节可查看构建期上游证据，不能判断真实市场效果。','Lesson 3 isolates the amount rank with impact fixed at 0.97. Lesson 4 is hypothetical. This page does not run MarketExpert. Lesson 5 shows fixed build-time upstream evidence, not market effects.')}</p>`);
$('#ask').onclick=()=>{
  const l=lessons[page];
  openPanel(t('本节问题','Lesson question'),`<fieldset><legend>${L(l.question)}</legend>
    ${l.choices.map((pair,i)=>`<label class="choice"><input type="radio" name="answer" value="${i}">${L(pair)}</label>`).join('')}</fieldset>
    <p id="feedback" role="status"></p><button id="grade" class="primary">${t('核对答案','Check answer')}</button>`);
  const btn=$('#grade'), fb=$('#feedback');
  btn.onclick=()=>{
    const choice=$('#content input:checked');
    if(!choice){fb.textContent=t('请先选一个答案。','Select one answer.');$('input[name=answer]').focus();return}
    const correct=+choice.value===l.answer;
    fb.textContent=(correct?t('答对了。','Correct. '):t('再想一想。','Try again. '))+L(l.why);
    if(!correct)return;
    done[page]=current();
    save();progress();
    $('fieldset').disabled=true;
    const next=page<4?page+1:done.indexOf(null);
    btn.innerHTML=(next<0?t('查看研究记录','View notebook'):t('下一节','Continue'))+icon('arrow');
    btn.onclick=()=>{dialog.close();if(next<0)notes();else navigate(next)};
    btn.scrollIntoView({block:'nearest'});
  };
};
function snapshot(i,v){
  if(i<2)return v+' bp · '+money(QT.gap(v))+' '+unit();
  if(i===2)return fraction(v)+' · '+QT.band(v);
  if(i===3)return L(scenarios[v].label);
  return v==='copy'?t('副本 +0.01 元','Copy +¥0.01'):t('固定原样本','Original');
}
function notes(){
  const unavailable=t('浏览器未允许保存，进度仅在本页有效。','Storage blocked. Progress lasts only on this page.');
  openPanel(t('研究记录','Notebook')+' · '+count()+' / 5',`
    <p>${storageOK?t('答对后在本浏览器记录当时的情景。点击章节可重做。','Correct answers save the scenario in this browser. Select a lesson to revisit.'):unavailable}</p>
    ${lessons.map((l,i)=>`<button class="entry" data-goto="${i}"><b>0${i+1}　${L(l.name)}</b><small>${done[i]===null?t('待完成','Pending'):snapshot(i,done[i])}</small></button>
    ${done[i]!==null?'<p>'+L(l.conclusion)+'</p>':''}`).join('')}
    <p>${t('结论仅限合成观察。真实成交、费用与未来标签未知，研究假设未检验。','Synthetic observations only. Real fills, costs and future labels are unknown. The hypothesis remains untested.')}</p>
    <button id="export" class="primary">${t('导出研究记录','Export notebook')} · JSON</button>
    <button id="clear">${t('重置学习进度','Reset progress')}</button>`);
  document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{dialog.close();navigate(+b.dataset.goto)});
  $('#clear').onclick=()=>{
    openPanel(t('重置学习进度？','Reset progress?'),`<p>${t('将清除本浏览器的五节答题记录，恢复默认参数。','Clear answers for all five lessons in this browser and restore defaults.')}</p>
    <button class="primary" id="confirm">${t('确认重置','Confirm reset')}</button><button id="back">${t('取消','Cancel')}</button>`);
    $('#back').onclick=notes;
    $('#confirm').onclick=()=>{done.fill(null);bp=3;low=70;caseId=0;dialog.close();navigate(0)};
  };
  $('#export').onclick=async()=>{
    let original=null,copy=null;
    try{original=await QT.verify(false);copy=await QT.verify(true)}catch{}
    const record={schema:'qt-ui-notes/1',locale:document.documentElement.lang,fixture:QT.sample,
      expected:QT.expected,exportChecks:{original,copy},engineReplay:null,upstreamEvidence:globalThis.QT_UPSTREAM??null,
      conclusion:['DESCRIPTIVE_SYNTHETIC','HYPOTHESIS_UNTESTED'],
      unknown:['real_cost','fills','future_return','positions'],completed:count(),
      lessons:lessons.map((l,i)=>({id:i+1,title:L(l.name),completed:done[i]!==null,
        scenario:done[i]===null?null:snapshot(i,done[i]),conclusion:done[i]===null?null:L(l.conclusion)}))};
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
    a.download='Quant_Tutorial-notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  };
}
$('#notes').onclick=notes;
render();

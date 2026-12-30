'use strict';
globalThis.QTWelcome=(()=>{
 let step=0;
 const end=()=>{step=0};
 function go(n){step=n;window.dispatchEvent(new CustomEvent('qt-walk',{detail:n}))}
 function mount(root,move){
  if(!step)return;
  const box=document.createElement('section');
  box.className='walk';box.setAttribute('aria-label',t('新手导览','Quick guide'));
  box.innerHTML='<div><small>'+t('可选导览','Optional guide')+' · '+step+'/2</small><p>'+
   (step===1?t('将 D1 冲击从 60 调到 0，观察 IC 从 −0.585 到 1，RankIC 从 0.118 到 1。','Move D1 shock from 60 to 0. IC moves from −0.585 to 1 and RankIC from 0.118 to 1.'):
   t('保持单边费率 10 bp，将每日调仓改为隔日。固定本金假想结果从 −26 变为 +11 bp，持有路径也会变化。','Keep the fee at 10 bp and review every two days. The hypothetical fixed-base result moves from −26 to +11 bp; holdings also change.'))+
   '</p></div><div class="walk-actions"><button id="walkNext">'+(step===1?t('下一步 · 换手 →','Next · Turnover →'):t('完成导览','Finish guide'))+'</button><button id="walkClose">'+t('关闭','Close')+'</button></div>';
  root.querySelector('.intro').after(box);
  box.querySelector('#walkNext').onclick=()=>{if(step===1)go(2);else{end();box.remove();root.querySelector('[aria-current]').focus()}};
  box.querySelector('#walkClose').onclick=()=>{end();box.remove();root.querySelector('[aria-current]').focus()};
 }
 $('#startGuide').onclick=()=>go(1);
 $('#localFeedback').onclick=()=>{
  openPanel(t('本地反馈','Local feedback'),'');
  const content=$('#content');
  const p=document.createElement('p');
  p.textContent=t('仅在本地编辑。请勿填写姓名、路径、账号或私人数据。复制或下载由你主动操作，页面不会发送反馈。','Edit locally. Omit names, paths, accounts and private data. Copy or download only when you choose. Nothing is sent.');
  const label=document.createElement('label');label.textContent=t('反馈草稿','Feedback draft');
  const text=document.createElement('textarea');text.id='feedbackText';text.rows=7;
  text.value=t('页面（课程或实验）：\n操作步骤：\n预期结果：\n实际结果：','Page (lesson or lab):\nSteps: \nExpected: \nActual: ');
  label.append(text);content.append(p,label);
  const actions=document.createElement('div');actions.className='feedback-actions';
  const copy=document.createElement('button');copy.textContent=t('复制文本','Copy text');
  const download=document.createElement('button');download.textContent=t('下载文本','Download text');
  const status=document.createElement('p');status.setAttribute('role','status');
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(text.value);status.textContent=t('已复制','Copied')}
   catch{text.focus();text.select();status.textContent=t('请使用复制快捷键。','Use your copy shortcut.')}
  };
  download.onclick=()=>{
   const a=document.createElement('a');a.download='quant-tutorial-feedback.txt';
   a.href=URL.createObjectURL(new Blob([text.value],{type:'text/plain;charset=utf-8'}));a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),10000);
   status.textContent=t('已准备下载','Download started');
  };
  actions.append(copy,download);content.append(actions,status);text.focus();
 };
 return Object.freeze({mount,end});
})();

'use strict';
globalThis.QTExpertView=(()=>{
 const api=QTExpert,p={...api.defaults};
 const fmt=c=>c===null?'—':(c/100).toLocaleString('en-US',{maximumFractionDigits:2});
 const txt=(zh,en)=>t(zh,en);
 const states=()=>[['KNOWN',txt('已知代理','Known proxy')],['UNKNOWN',txt('未知 · 留现金','Unknown · reserve')],['HALT',txt('明确停牌','Confirmed halt')]];
 const status=s=>({KNOWN:txt('已知','Known'),UNKNOWN:txt('未知','Unknown'),HALT:txt('停牌','Halt'),BYPASS:txt('未约束','Bypass')})[s];
 const labels=()=>({allocated:txt('配置意图','Allocation intent'),knownClip:txt('容量裁剪','Capacity clip'),halt:txt('停牌保留','Halt reserve'),unknown:txt('未知保留','Unknown reserve'),global:txt('全局裁剪','Global clip')});
 const colors={allocated:'#167978',knownClip:'#e3a54d',halt:'#a66a69',unknown:'#8292ad',global:'#c6a7d9'};
 function render(root,names,go){
  const input=(k,label,min,max,step=1)=>'<label><span>'+label+' <output id="expert-out-'+k+'"></output></span><input id="expert-'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+p[k]+'" aria-label="'+label+'"></label>';
  const select=(k,label,opts)=>'<label class="expert-select"><span>'+label+'</span><select id="expert-'+k+'">'+opts.map(([v,n])=>'<option value="'+v+'" '+(String(p[k])===String(v)?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
  const toggle=(k,label)=>'<label class="expert-toggle"><input type="checkbox" id="expert-'+k+'" '+(p[k]?'checked':'')+'> '+label+'</label>';
  const limits=()=>[[100,'100%'],[75,'75%'],[50,'50%'],[25,'25%'],[0,'0%'],['null',txt('未知 · 拒答','Unknown · abstain')]];
  root.innerHTML='<nav aria-label="'+txt('实验室','Lab')+'">'+names.map((n,i)=>'<button data-tab="'+i+'" '+(i===3?'aria-current="step"':'')+'><span>0'+(i+1)+'</span><strong>'+n+'</strong><small>'+n+'</small></button>').join('<i></i>')+'</nav>'+
   '<div class="intro"><div><h1 tabindex="-1">'+txt('同一选股，资金规模不同','Same picks, different capacity')+'</h1><p>'+txt('从现金出发，四个虚拟资产各占 25%。试着放大资金规模。专家只能限制配置意图，不能保证实际成交或收益。','Start from cash, with 25% in each of four fictitious assets. Scale the capital. Experts constrain intent only; no fills or returns promised.')+'</p></div><button id="restore">'+txt('↺ 恢复示例','↺ Reset example')+'</button></div>'+
   '<div class="lab"><div class="sheet expert-sheet"><div id="expert-board"></div><div class="knobs expert-knobs">'+input('scale',txt('资金规模（对数）','Capital (log scale)'),5,8)+input('participation',txt('ADV 参与率','ADV participation'),10,500,10)+'</div>'+
   '<div class="expert-controls">'+toggle('capacity',txt('个股容量专家','Capacity expert'))+toggle('riskOn',txt('风险专家','Risk expert'))+toggle('liquidityOn',txt('流动性专家','Liquidity expert'))+select('microA','SYN_MICRO_A',states())+select('microB','SYN_MICRO_B',states())+select('risk',txt('总仓位上限','Gross cap'),limits())+select('liquidity',txt('总换动预算','Turnover budget'),limits())+'</div></div>'+
   '<aside><div id="reading" aria-live="polite"></div><button class="primary" id="downloadExpert">'+txt('导出专家实验','Export expert lab')+' · JSON</button><div id="checkLab" role="status"></div></aside></div>'+
   '<p class="fine">'+txt('合成教学 · 从现金出发 · 无真实行情、成交、费用或收益验证 · 非投资建议。','Synthetic education · From cash only · No real market data, fills, costs or return validation · Not investment advice.')+'</p>';
  root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>go(Number(b.dataset.tab)));
  root.querySelectorAll('input,select').forEach(el=>el.oninput=()=>{const key=el.id.slice(7);p[key]=el.type==='checkbox'?el.checked:el.type==='range'?el.valueAsNumber:['risk','liquidity'].includes(key)?(el.value==='null'?null:Number(el.value)):el.value;update()});
  $('#restore').onclick=()=>{Object.assign(p,api.defaults);render(root,names,go);$('#restore').focus()};
  $('#downloadExpert').onclick=()=>{const record=api.record(p);if(!api.verify(record))return;const a=document.createElement('a');a.download='QT-expert.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);$('#checkLab').textContent=txt('已复算并导出','Recomputed and exported')};
  update();
 }
 function update(){
  const r=api.run(p),v=r.totals,l=labels(),pct=x=>x===null?'—':(100*x/r.nav).toFixed(1)+'%';
  for(const k of ['scale','participation']){const el=$('#expert-'+k),value=k==='scale'?fmt(r.nav): (p[k]/100).toFixed(2)+'%'; el.style.setProperty('--p',100*(p[k]-el.min)/(el.max-el.min)+'%');el.setAttribute('aria-valuetext',value);$('#expert-out-'+k).textContent=value}
  const categories=Object.keys(l);
  const bar=(entries)=>'<div class="expert-stack" role="img" aria-label="'+entries.map(([k,x])=>l[k]+' '+pct(x)).join('; ')+'">'+entries.map(([k,x])=>x>0?'<i style="width:'+100*x/r.nav+'%;background:'+colors[k]+'" title="'+l[k]+' '+fmt(x)+'"></i>':'').join('')+'</div>';
  const known=categories.map(k=>[k,v[k]]);
  $('#expert-board').innerHTML='<h2>'+txt('资金去向（金额单位）','Capital destinations (currency units)')+'</h2><p>OFF · '+txt('等权候选','Equal-weight candidate')+' · '+fmt(v.OFF)+'</p>'+bar([['allocated',v.OFF]])+
   '<p>ON · '+txt('专家限制后的意图','Expert-constrained intent')+'</p>'+(v.cash===null?'<p class="expert-abstain">'+txt('全局证据未知：拒绝给出完整配置。仅展示独立容量证据。','Unknown global evidence: abstain from a complete allocation. Capacity evidence only.')+'</p>':bar(known)+ '<div class="expert-legend">'+known.map(([k,x])=>'<div><i style="background:'+colors[k]+'"></i><span>'+l[k]+'</span><b>'+fmt(x)+'</b></div>').join('')+'</div>')+
   '<h2>'+txt('逐资产证据 · 不再分配','Per-asset evidence · No redistribution')+'</h2><div class="expert-rows">'+r.rows.map(a=>'<article><b>'+a.id.replace('SYN_','')+'</b><small>'+status(a.status)+'</small><span>ADV · '+fmt(a.syntheticADV*100)+'</span><span>'+txt('容量代理','Proxy cap')+' · '+fmt(a.cap)+'</span><span>OFF · '+fmt(a.off)+'</span><span>ON · '+fmt(a.amount)+'</span></article>').join('')+'</div>'+
   '<h2>'+txt('规模曲线 · 已配置比例','Capacity curve · Allocated share')+'</h2><div class="expert-curve">'+api.curve(p).map(c=>'<div><span>'+fmt(10**c.scale*100)+'</span><div><i style="width:'+(c.allocated===null?0:100*c.allocated)+'%"></i></div><b>'+(c.allocated===null?'—':(100*c.allocated).toFixed(1)+'%')+'</b></div>').join('')+'</div>';
  $('#reading').innerHTML='<h2>'+txt('ON 配置占比','ON allocation share')+'</h2><strong>'+pct(v.allocated)+'</strong><dl><div><dt>'+txt('现金保留','Cash retained')+'</dt><dd>'+fmt(v.cash)+'</dd></div><div><dt>'+txt('未知容量保留','Unknown reserve')+'</dt><dd>'+fmt(v.unknown)+'</dd></div><div><dt>'+txt('已知容量裁剪','Known capacity clip')+'</dt><dd>'+fmt(v.knownClip)+'</dd></div></dl><p>'+ (v.cash===null?txt('ABSTAIN · 缺全局证据','ABSTAIN · Global evidence missing'):txt('意图金额 + 现金 = 初始资金。未分配现金不重新分配。','Intent + cash = initial capital. Retained cash is not redistributed.'))+'</p><small>'+txt('未启用的专家是教学对照（不代表通过实盘验证）。从现金时总换动等于拟配置额；风险和流动性限制取较小者，并按原 OFF 总额分配比例。未知容量为 null，不表示真实容量为零。','Disabled experts are teaching counterfactuals, not real clearance. From cash, turnover equals proposed allocation. Risk and liquidity use the smaller budget and scale against the original OFF total. Unknown capacity is null, not true zero.')+'</small>';
  $('#checkLab').textContent='';
 }
 return {render};
})();
